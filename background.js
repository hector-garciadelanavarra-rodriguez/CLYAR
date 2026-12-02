// CLYAR - service worker
// Abre el panel lateral, crea el menú contextual y busca pictogramas en ARASAAC.

chrome.sidePanel
  .setPanelBehavior({ openPanelOnActionClick: true })
  .catch((e) => console.warn('CLYAR sidePanel:', e));

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: 'clyar-simplificar',
      title: 'Simplificar con CLYAR',
      contexts: ['selection']
    });
    chrome.contextMenus.create({
      id: 'clyar-resumir',
      title: 'Resumir con CLYAR',
      contexts: ['selection']
    });
    chrome.contextMenus.create({
      id: 'clyar-pictograma',
      title: 'Ver pictograma de «%s»',
      contexts: ['selection']
    });
  });
  // Sin pantalla de bienvenida: todo empieza en el panel lateral (icono de CLYAR)
});

// ---------- Ventana de pictogramas ARASAAC (siempre una sola) ----------
importScripts('lib/ventanas.js');
const abrirPictos = (q) => ClyarVentanas.abrirVentanaPictos(q);

// ---------- Arranque a petición (0.4.4) ----------
// CLYAR no carga nada en una página hasta que el usuario lo pide en esa pestaña (panel, menú
// contextual o atajo). Esta es la ÚNICA lista de archivos que se inyectan: el panel y la ventana
// de pictogramas piden la inyección aquí.
const ARCHIVOS_JS = ['lib/config.js', 'lib/mock.js', 'lib/colores.js', 'lib/profiles.js', 'reglas/cosmeticos.js', 'content/content.js'];
const ARCHIVOS_CSS = ['content/content.css'];
const VERSION = chrome.runtime.getManifest().version;
// file:// solo funciona si el usuario activa «Permitir acceso a URLs de archivo» en chrome://extensions
const esApta = (url) => /^(https?|file):/.test(url || '');

// ¿Está ya el content script de esta versión en la pestaña? (marco principal)
async function cargado(tabId) {
  try {
    const r = await chrome.tabs.sendMessage(tabId, { type: 'ping' }, { frameId: 0 });
    return r && r.ok && r.version === VERSION ? r : null;
  } catch (e) {
    return null; // no hay content script (o es de una versión anterior, ya sin conexión)
  }
}

// Inyecta los scripts y el CSS si hace falta. Doble guarda: el ping de aquí y, en content.js,
// window.__clyar con la versión (si coincide, la segunda copia no hace nada). Dos peticiones a la
// vez para la misma pestaña (p. ej. fin de carga + content/auto.js) comparten la misma inyección.
const inyectando = new Map();
function inyectar(tabId) {
  if (!inyectando.has(tabId)) {
    inyectando.set(tabId, inyectarYa(tabId).finally(() => inyectando.delete(tabId)));
  }
  return inyectando.get(tabId);
}
async function inyectarYa(tabId) {
  if (await cargado(tabId)) return;
  const tab = await chrome.tabs.get(tabId);
  if (!esApta(tab.url)) throw new Error('no-apta');
  await chrome.scripting.insertCSS({ target: { tabId }, files: ARCHIVOS_CSS });
  await chrome.scripting.executeScript({ target: { tabId }, files: ARCHIVOS_JS });
}

// ---------- Estado por pestaña ----------
// Las preferencias se guardan para todo el navegador (chrome.storage.local), pero se APLICAN solo
// en las pestañas donde el usuario lo pide. Qué pestañas están aplicadas, y con qué ajustes, va en
// chrome.storage.session (sobrevive a que Chrome duerma el service worker; se borra al cerrar Chrome).
const clavePestana = (tabId) => `pestana:${tabId}`;
async function leerPestana(tabId) {
  const k = clavePestana(tabId);
  return (await chrome.storage.session.get(k))[k] || null;
}
// Huella de lo aplicado: si al volver a una pestaña no coincide, sus ajustes cambiaron
function huella(datos) {
  const s = JSON.stringify(datos);
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}
async function huellaActual(limpiarAnuncios) {
  const { settings = {}, sitiosPermitidos = [] } = await chrome.storage.local.get(['settings', 'sitiosPermitidos']);
  return { settings, h: huella({ settings, sitiosPermitidos, limpiarAnuncios: !!limpiarAnuncios }) };
}

// Aplica los ajustes guardados en ESA pestaña (y solo en esa) y la apunta como aplicada.
// opciones.limpiarAnuncios: true/false lo cambia; sin indicar, se mantiene el de la pestaña.
async function aplicarEn(tabId, opciones = {}) {
  await inyectar(tabId);
  const previo = await leerPestana(tabId);
  const limpiar = typeof opciones.limpiarAnuncios === 'boolean' ? opciones.limpiarAnuncios : !!(previo && previo.limpiarAnuncios);
  const { settings, h } = await huellaActual(limpiar);
  await chrome.tabs.sendMessage(tabId, { type: 'aplicar', ajustes: settings, limpiarAnuncios: limpiar }, { frameId: 0 });
  await chrome.storage.session.set({ [clavePestana(tabId)]: { huella: h, limpiarAnuncios: limpiar } });
}

// Al volver a una pestaña aplicada: si sus ajustes cambiaron mientras no se veía, se actualiza
async function alVolverA(tabId) {
  const reg = await leerPestana(tabId);
  if (!reg) return;
  const { h } = await huellaActual(reg.limpiarAnuncios);
  if (h !== reg.huella) await aplicarEn(tabId);
}
chrome.tabs.onActivated.addListener(({ tabId }) => {
  alVolverA(tabId).catch(avisar('pestaña'));
});
// Navegar dentro de una pestaña aplicada: al terminar de cargar se vuelve a aplicar, hasta que el
// usuario la desactive o la cierre (también si cambia de web: el estado es de la pestaña).
// En una navegación sin recarga (SPA) el script sigue vivo y solo se le reenvían los ajustes.
chrome.tabs.onUpdated.addListener((tabId, info) => {
  if (info.status !== 'complete') return;
  leerPestana(tabId)
    .then((reg) => reg && aplicarEn(tabId))
    .catch(() => {}); // p. ej. ha ido a chrome:// o a la Chrome Web Store: queda apuntada
});
chrome.tabs.onRemoved.addListener((tabId) => {
  chrome.storage.session.remove(clavePestana(tabId)).catch(() => {});
});

// ---------- Scripts registrados: arranque automático y sitios fijados ----------
// Vuelta atrás: con arranque = 'automatico' CLYAR se carga y se aplica solo en todas las páginas,
// como hasta la 0.4.3 (pero sin tocar el manifest). Por defecto, 'demanda': no se registra nada.
// content/auto.js va detrás de content.js y pide aquí que se apliquen los ajustes.
const REGISTRO = { js: [...ARCHIVOS_JS, 'content/auto.js'], css: ARCHIVOS_CSS, runAt: 'document_idle', allFrames: false, persistAcrossSessions: true };
const ID_AUTO = 'clyar-auto';

async function sincronizarArranque() {
  const { arranque = 'demanda' } = await chrome.storage.local.get('arranque');
  const ya = await chrome.scripting.getRegisteredContentScripts({ ids: [ID_AUTO] });
  if (ya.length) await chrome.scripting.unregisterContentScripts({ ids: [ID_AUTO] });
  if (arranque === 'automatico') {
    await chrome.scripting.registerContentScripts([{ id: ID_AUTO, matches: ['http://*/*', 'https://*/*', 'file:///*'], ...REGISTRO }]);
  }
}

// «Mantener en este sitio»: un registro por sitio. Un sitio es protocolo + nombre sin «www.» +
// puerto (p. ej. «https://marca.com»), y vale con y sin «www.» (marca.com y www.marca.com).
// Otros subdominios (deportes.marca.com), otro protocolo u otro puerto son sitios distintos.
// Fijar o quitar un sitio no toca las pestañas abiertas: vale desde la próxima carga.
const PREFIJO_SITIO = 'sitio-';
const esIP = (host) => /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes(':') || host.startsWith('[');
function patronesDeSitio(sitio) {
  const u = new URL(sitio);
  const puerto = u.port ? `:${u.port}` : '';
  const host = u.hostname.replace(/^www\./, '');
  const hosts = esIP(host) ? [host] : [host, `www.${host}`];
  return hosts.map((h) => `${u.protocol}//${h}${puerto}/*`);
}
const idDeSitio = (sitio) => PREFIJO_SITIO + sitio.replace(/^https?:\/\//, (p) => p.slice(0, -3) + '_').replace(/[^a-z0-9_]/gi, '_');

async function sincronizarSitios() {
  const { sitiosFijados = [] } = await chrome.storage.local.get('sitiosFijados');
  const ya = (await chrome.scripting.getRegisteredContentScripts()).filter((r) => r.id.startsWith(PREFIJO_SITIO));
  if (ya.length) await chrome.scripting.unregisterContentScripts({ ids: ya.map((r) => r.id) });
  const nuevos = [];
  for (const sitio of new Set(sitiosFijados)) {
    try {
      nuevos.push({ id: idDeSitio(sitio), matches: patronesDeSitio(sitio), ...REGISTRO });
    } catch (e) {
      console.warn('CLYAR: sitio fijado no válido', sitio);
    }
  }
  if (nuevos.length) await chrome.scripting.registerContentScripts(nuevos);
}

// Estado de una pestaña para el panel: aplicada (apuntada en la sesión) y cargada (hay content
// script; p. ej. solo para una tarjeta del menú contextual, sin ajustes aplicados)
async function estadoDe(tabId) {
  const [reg, r] = await Promise.all([leerPestana(tabId), cargado(tabId)]);
  return { cargada: !!r, aplicada: !!reg, limpiarAnuncios: !!(reg && reg.limpiarAnuncios) };
}

// Desactivar = la página queda como antes de aplicar CLYAR (lo deshace content.js)
async function desactivarEn(tabId) {
  await chrome.storage.session.remove(clavePestana(tabId));
  try {
    await chrome.tabs.sendMessage(tabId, { type: 'desactivar' }, { frameId: 0 });
  } catch (e) {
    /* no estaba cargado */
  }
  await chrome.scripting.removeCSS({ target: { tabId }, files: ARCHIVOS_CSS }).catch(() => {});
}

// ---------- Sin anuncios ----------
// El bloqueo lo hace el propio Chrome con las reglas de reglas/anuncios.json
// (declarativeNetRequest): coste casi nulo y el anuncio ni siquiera se descarga.
// Desde la 0.4.4 depende SOLO del interruptor «Sin anuncios» (settings.sinAnuncios, apagado por
// defecto): ni del perfil ni de si CLYAR está aplicado en alguna pestaña.
async function sincronizarAnuncios() {
  const { settings } = await chrome.storage.local.get('settings');
  const on = !!(settings && settings.sinAnuncios);
  await chrome.declarativeNetRequest
    .updateEnabledRulesets(on ? { enableRulesetIds: ['anuncios'] } : { disableRulesetIds: ['anuncios'] })
    .catch((e) => console.warn('CLYAR anuncios:', e));
}

// Webs donde el usuario permite anuncios (por si una web deja de funcionar con el bloqueo)
async function aplicarSitiosPermitidos() {
  const { sitiosPermitidos = [] } = await chrome.storage.local.get('sitiosPermitidos');
  const previas = await chrome.declarativeNetRequest.getDynamicRules();
  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: previas.map((r) => r.id),
    addRules: sitiosPermitidos.length
      ? [{
          id: 1000,
          priority: 100,
          action: { type: 'allowAllRequests' },
          condition: { requestDomains: sitiosPermitidos, resourceTypes: ['main_frame', 'sub_frame'] }
        }]
      : []
  });
}

// Número de anuncios bloqueados en el icono de CLYAR
chrome.declarativeNetRequest.setExtensionActionOptions?.({ displayActionCountAsBadgeText: true }).catch(() => {});
// Los registros se rehacen al instalar o actualizar (así siempre llevan la lista de archivos
// de esta versión) y al arrancar Chrome
const avisar = (que) => (e) => console.warn(`CLYAR ${que}:`, e);
// Los registros se cambian de uno en uno (dos eventos seguidos chocarían con «id duplicado»)
let colaRegistros = Promise.resolve();
const enCola = (f, que) => (colaRegistros = colaRegistros.then(f).catch(avisar(que)));
chrome.runtime.onStartup.addListener(() => {
  sincronizarAnuncios();
  aplicarSitiosPermitidos();
  enCola(sincronizarArranque, 'arranque');
  enCola(sincronizarSitios, 'sitios fijados');
});
chrome.runtime.onInstalled.addListener(async ({ reason, previousVersion }) => {
  // Hasta la 0.4.3 «Sin anuncios» se encendía al elegir cualquier perfil. Desde la 0.4.4 es un
  // interruptor propio y apagado por defecto: al actualizar se apaga una vez; el usuario lo
  // vuelve a encender en el panel si lo quiere.
  if (reason === 'update' && /^0\.([0-3]\.|4\.[0-3]$)/.test(previousVersion || '')) {
    const { settings } = await chrome.storage.local.get('settings');
    if (settings && settings.sinAnuncios) await chrome.storage.local.set({ settings: { ...settings, sinAnuncios: false } });
  }
  sincronizarAnuncios();
  aplicarSitiosPermitidos();
  enCola(sincronizarArranque, 'arranque');
  enCola(sincronizarSitios, 'sitios fijados');
});
chrome.storage.onChanged.addListener((c, zona) => {
  if (zona !== 'local') return;
  if (c.settings) sincronizarAnuncios();
  if (c.sitiosPermitidos) aplicarSitiosPermitidos();
  if (c.arranque) enCola(sincronizarArranque, 'arranque');
  if (c.sitiosFijados) enCola(sincronizarSitios, 'sitios fijados');
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'clyar-pictograma') {
    abrirPictos(String(info.selectionText || '').trim().split(/\s+/).slice(0, 3).join(' '));
    return;
  }
  if (!tab || !tab.id) return;
  const task = info.menuItemId === 'clyar-resumir' ? 'resumir' : 'simplificar';
  // En una página nunca tocada el content script aún no está: se inyecta (sin aplicar ajustes:
  // solo aparece la tarjeta con el resultado) y luego se le pide la tarjeta.
  inyectar(tab.id)
    .then(() => chrome.tabs.sendMessage(tab.id, { type: 'cardForSelection', task, text: info.selectionText }, { frameId: 0 }))
    .catch((e) => console.warn('CLYAR menú contextual:', e.message || e));
});

// ---------- ARASAAC ----------
const pictoCache = new Map();

function candidates(word) {
  const w = word.toLowerCase().normalize('NFC');
  const list = [w];
  if (w.endsWith('es') && w.length > 4) list.push(w.slice(0, -2));
  if (w.endsWith('s') && w.length > 3) list.push(w.slice(0, -1));
  return list;
}

// La caché guardada se lee una sola vez y se escribe agrupada (antes: lectura y
// escritura completa en cada palabra)
let cacheCargada = null;
function cargarCache() {
  if (!cacheCargada) {
    cacheCargada = chrome.storage.local.get('pictoCache').then(({ pictoCache: c }) => {
      for (const [k, v] of Object.entries(c || {})) if (!pictoCache.has(k)) pictoCache.set(k, v);
    });
  }
  return cacheCargada;
}
let temporizadorGuardado = null;
function guardarCacheLuego() {
  clearTimeout(temporizadorGuardado);
  temporizadorGuardado = setTimeout(() => {
    chrome.storage.local.set({ pictoCache: Object.fromEntries(pictoCache) }).catch(() => {});
  }, 2000);
}
const buscando = new Map(); // la misma palabra pedida a la vez solo se busca una vez

async function searchArasaac(word) {
  const key = word.toLowerCase();
  await cargarCache();
  if (pictoCache.has(key)) return pictoCache.get(key);
  if (buscando.has(key)) return buscando.get(key);
  const p = buscarEnArasaac(word, key).finally(() => buscando.delete(key));
  buscando.set(key, p);
  return p;
}

async function buscarEnArasaac(word, key) {

  let result = null;
  for (const c of candidates(word)) {
    for (const kind of ['bestsearch', 'search']) {
      try {
        const r = await fetch(`https://api.arasaac.org/v1/pictograms/es/${kind}/${encodeURIComponent(c)}`);
        if (!r.ok) continue;
        const data = await r.json();
        if (Array.isArray(data) && data.length) {
          const id = data[0]._id;
          result = { id, url: `https://static.arasaac.org/pictograms/${id}/${id}_300.png` };
          break;
        }
      } catch (e) {
        // sin conexión: se devuelve null
      }
    }
    if (result) break;
  }

  pictoCache.set(key, result);
  guardarCacheLuego();
  return result;
}

// Respuesta común de las órdenes sobre una pestaña: { ok } o { ok: false, error }
const responderCon = (p, sendResponse) => {
  p.then(
    (r) => sendResponse({ ok: true, ...(r || {}) }),
    (e) => sendResponse({ ok: false, error: e && e.message === 'no-apta' ? 'no-apta' : String((e && e.message) || e) })
  );
  return true;
};

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  const t = msg && msg.type;
  // Órdenes del panel y de la ventana de pictogramas, siempre con la pestaña indicada
  if (t === 'clyar-aplicar') return responderCon(aplicarEn(msg.tabId, msg), sendResponse);
  if (t === 'clyar-desactivar') return responderCon(desactivarEn(msg.tabId), sendResponse);
  if (t === 'clyar-inyectar') return responderCon(inyectar(msg.tabId), sendResponse);
  // Consulta: nunca inyecta nada
  if (t === 'clyar-estado-pestana') return responderCon(estadoDe(msg.tabId), sendResponse);
  // content/auto.js (sitios fijados y arranque automático)
  if (t === 'clyar-autoarranque' && sender.tab && sender.frameId === 0) return responderCon(aplicarEn(sender.tab.id), sendResponse);
  if (msg && msg.type === 'arasaac') {
    searchArasaac(msg.word).then(sendResponse);
    return true;
  }
  if (msg && msg.type === 'abrirPictos') {
    abrirPictos(msg.q).then(() => sendResponse({ ok: true }), () => sendResponse({ ok: false }));
    return true;
  }
  if (msg && msg.type === 'openViewer') {
    chrome.tabs.create({ url: chrome.runtime.getURL(`viewer/viewer.html?id=${msg.id}&mode=${msg.mode || 'resumen'}`) });
    return false;
  }
  return false;
});
