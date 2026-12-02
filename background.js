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
// window.__clyar con la versión (si coincide, la segunda copia no hace nada).
async function inyectar(tabId) {
  if (await cargado(tabId)) return;
  const tab = await chrome.tabs.get(tabId);
  if (!esApta(tab.url)) throw new Error('no-apta');
  await chrome.scripting.insertCSS({ target: { tabId }, files: ARCHIVOS_CSS });
  await chrome.scripting.executeScript({ target: { tabId }, files: ARCHIVOS_JS });
}

// Aplica los ajustes guardados en ESA pestaña (y solo en esa)
async function aplicarEn(tabId, opciones = {}) {
  await inyectar(tabId);
  const { settings = {} } = await chrome.storage.local.get('settings');
  await chrome.tabs.sendMessage(tabId, { type: 'aplicar', ajustes: settings, limpiarAnuncios: !!opciones.limpiarAnuncios }, { frameId: 0 });
}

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

// Estado de una pestaña para el panel: cargada (hay content script) y aplicada (con ajustes)
async function estadoDe(tabId) {
  const r = await cargado(tabId);
  return { cargada: !!r, aplicada: !!(r && r.aplicado) };
}

// Desactivar = la página queda como antes de aplicar CLYAR (lo deshace content.js)
async function desactivarEn(tabId) {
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
async function sincronizarAnuncios() {
  const { settings } = await chrome.storage.local.get('settings');
  const on = !!(settings && settings.active !== false && settings.sinAnuncios);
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
chrome.runtime.onStartup.addListener(() => {
  sincronizarAnuncios();
  aplicarSitiosPermitidos();
  sincronizarArranque().catch(avisar('arranque'));
});
chrome.runtime.onInstalled.addListener(() => {
  sincronizarAnuncios();
  aplicarSitiosPermitidos();
  sincronizarArranque().catch(avisar('arranque'));
});
chrome.storage.onChanged.addListener((c, zona) => {
  if (zona !== 'local') return;
  if (c.settings) sincronizarAnuncios();
  if (c.sitiosPermitidos) aplicarSitiosPermitidos();
  if (c.arranque) sincronizarArranque().catch(avisar('arranque'));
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
