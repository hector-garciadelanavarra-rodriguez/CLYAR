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
    // (0.4.6 · F3) Sustituye a «Ayuda y soporte» del pie del panel
    chrome.contextMenus.create({
      id: 'clyar-guia',
      title: 'Ver guía de CLYAR',
      contexts: ['action']
    });
    // (0.4.6 · F2) Sustituye al enlace del panel; solo se ve con «Sin anuncios» encendido
    chrome.contextMenus.create({
      id: 'clyar-permitir',
      type: 'checkbox',
      title: 'Permitir anuncios en esta web',
      contexts: ['page'],
      documentUrlPatterns: ['http://*/*', 'https://*/*'],
      visible: false
    });
    chrome.storage.local.get('settings').then(({ settings }) => actualizarMenuPermitir(settings && settings.sinAnuncios));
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
const ARCHIVOS_JS = ['lib/config.js', 'lib/nlp.js', 'lib/mock.js', 'lib/calidad.js', 'lib/resumen.js', 'lib/motor.js', 'lib/voz.js', 'lib/colores.js', 'lib/profiles.js', 'content/content.js'];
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
async function huellaActual() {
  const { settings = {} } = await chrome.storage.local.get('settings');
  return { settings, h: huella({ settings }) };
}

// Aplica los ajustes guardados en ESA pestaña (y solo en esa) y la apunta como aplicada.
// (0.4.6 · F2) Los huecos de anuncios ya no van por pestaña: los limpia content/anuncios.js con el
// interruptor «Sin anuncios» (ver sincronizarAnuncios).
async function aplicarEn(tabId) {
  await inyectar(tabId);
  const { settings, h } = await huellaActual();
  await chrome.tabs.sendMessage(tabId, { type: 'aplicar', ajustes: settings }, { frameId: 0 });
  await chrome.storage.session.set({ [clavePestana(tabId)]: { huella: h } });
  await indicador(tabId, true);
}

// Al volver a una pestaña aplicada: si sus ajustes cambiaron mientras no se veía, se actualiza
async function alVolverA(tabId) {
  const reg = await leerPestana(tabId);
  if (!reg) return;
  const { h } = await huellaActual();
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
  return { cargada: !!r, aplicada: !!reg };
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
  await indicador(tabId, false);
}

// ---------- Sin anuncios ----------
// El bloqueo lo hace el propio Chrome con las reglas de reglas/anuncios.json
// (declarativeNetRequest): coste casi nulo y el anuncio ni siquiera se descarga.
// Desde la 0.4.4 depende SOLO del interruptor «Sin anuncios» (settings.sinAnuncios, apagado por
// defecto): ni del perfil ni de si CLYAR está aplicado en alguna pestaña.
// (0.4.6 · F2) Con el interruptor encendido, además, la limpieza de huecos se hace siempre, sin
// botón: content/anuncios.js se registra en todas las páginas http(s) y se inyecta en las que ya
// están abiertas. Al apagarlo se quita el registro; el módulo de cada pestaña abierta oye el cambio
// en chrome.storage y deja la página como estaba.
const ANUNCIOS_JS = ['reglas/cosmeticos.js', 'content/anuncios.js'];
const ID_ANUNCIOS = 'clyar-anuncios';
async function sincronizarAnuncios({ inyectarAbiertas = false } = {}) {
  const { settings } = await chrome.storage.local.get('settings');
  const on = !!(settings && settings.sinAnuncios);
  await chrome.declarativeNetRequest
    .updateEnabledRulesets(on ? { enableRulesetIds: ['anuncios'] } : { disableRulesetIds: ['anuncios'] })
    .catch((e) => console.warn('CLYAR anuncios:', e));
  actualizarMenuPermitir(on);
  enCola(async () => {
    const ya = (await chrome.scripting.getRegisteredContentScripts({ ids: [ID_ANUNCIOS] })).length > 0;
    if (on && !ya) {
      await chrome.scripting.registerContentScripts([{ id: ID_ANUNCIOS, matches: ['http://*/*', 'https://*/*'], js: ANUNCIOS_JS, runAt: 'document_end', allFrames: false, persistAcrossSessions: true }]);
      inyectarAbiertas = true; // recién encendido: también en las pestañas que ya están abiertas
    } else if (!on && ya) {
      await chrome.scripting.unregisterContentScripts({ ids: [ID_ANUNCIOS] });
    }
    if (on && inyectarAbiertas) await anunciosEnAbiertas();
  }, 'anuncios');
}
async function anunciosEnAbiertas() {
  const pestanas = await chrome.tabs.query({ url: ['http://*/*', 'https://*/*'] });
  await Promise.all(pestanas.map((t) => chrome.scripting.executeScript({ target: { tabId: t.id }, files: ANUNCIOS_JS }).catch(() => {})));
}

// «Permitir anuncios en esta web» (0.4.6 · F2): en el menú del botón derecho, solo con «Sin
// anuncios» encendido. Es una casilla: marcada si la web de la pestaña activa está permitida.
const dominioDe = (url) => {
  try {
    const u = new URL(url);
    return /^https?:$/.test(u.protocol) ? u.hostname.replace(/^www\./, '') : '';
  } catch (e) {
    return '';
  }
};
function actualizarMenuPermitir(on) {
  chrome.contextMenus.update('clyar-permitir', { visible: !!on }, () => void chrome.runtime.lastError);
}
async function marcarMenuPermitir(url) {
  const dominio = dominioDe(url);
  if (!dominio) return;
  const { sitiosPermitidos = [] } = await chrome.storage.local.get('sitiosPermitidos');
  chrome.contextMenus.update('clyar-permitir', { checked: sitiosPermitidos.includes(dominio) }, () => void chrome.runtime.lastError);
}
async function cambiarPermitido(url, permitir) {
  const dominio = dominioDe(url);
  if (!dominio) return;
  const { sitiosPermitidos = [] } = await chrome.storage.local.get('sitiosPermitidos');
  const nueva = permitir ? [...new Set([...sitiosPermitidos, dominio])] : sitiosPermitidos.filter((d) => d !== dominio);
  await chrome.storage.local.set({ sitiosPermitidos: nueva });
}
chrome.tabs.onActivated.addListener(({ tabId }) => {
  chrome.tabs.get(tabId).then((t) => marcarMenuPermitir(t.url)).catch(() => {});
});
chrome.tabs.onUpdated.addListener((tabId, info, tab) => {
  if (info.url && tab.active) marcarMenuPermitir(info.url).catch(() => {});
});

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
// Valores apagados de la 0.4.6 (los mismos que los nuevos ajustes por defecto, lib/profiles.js)
const APAGADOS_046 = { 'typo.boldKeywords': false, ruler: false, focus: false, hideDistractions: false, pausas: 0, 'visual.subrayarEnlaces': false, 'pictos.enabled': false };
async function migrarAcciones046() {
  const { settings, personal } = await chrome.storage.local.get(['settings', 'personal']);
  const cambios = {};
  if (settings) {
    const s = structuredClone(settings);
    for (const [ruta, v] of Object.entries(APAGADOS_046)) {
      const partes = ruta.split('.');
      let o = s;
      for (const p of partes.slice(0, -1)) o = o[p] = o[p] && typeof o[p] === 'object' ? o[p] : {};
      o[partes[partes.length - 1]] = v;
    }
    cambios.settings = s;
  }
  if (personal && typeof personal === 'object') {
    const p = { ...personal };
    for (const [ruta, v] of Object.entries(APAGADOS_046)) if (ruta in p) p[ruta] = v;
    cambios.personal = p;
  }
  if (Object.keys(cambios).length) await chrome.storage.local.set(cambios);
}
chrome.runtime.onInstalled.addListener(async ({ reason, previousVersion }) => {
  // Hasta la 0.4.3 «Sin anuncios» se encendía al elegir cualquier perfil. Desde la 0.4.4 es un
  // interruptor propio y apagado por defecto: al actualizar se apaga una vez; el usuario lo
  // vuelve a encender en el panel si lo quiere.
  if (reason === 'update' && /^0\.([0-3]\.|4\.[0-3]$)/.test(previousVersion || '')) {
    const { settings } = await chrome.storage.local.get('settings');
    if (settings && settings.sinAnuncios) await chrome.storage.local.set({ settings: { ...settings, sinAnuncios: false } });
  }
  // (0.4.6) Hasta la 0.4.5 los perfiles encendían solos acciones que marcan, analizan u ocultan.
  // Desde la 0.4.6 empiezan apagadas: al actualizar se apagan una vez en los ajustes guardados
  // (settings) y en la personalización compartida (personal). ultimoPerfil es solo el nombre del
  // perfil: el atajo usa los perfiles nuevos y no hace falta tocarlo.
  if (reason === 'update' && /^0\.([0-3]\.|4\.[0-5]$)/.test(previousVersion || '')) await migrarAcciones046().catch(() => {});
  // Hasta la 0.4.4 un fallo de red se guardaba como «no hay pictograma» (pictoCache): se descarta
  // esa caché y se empieza otra («pictogramas») que solo guarda lo que ARASAAC contesta.
  if (reason === 'update') chrome.storage.local.remove('pictoCache').catch(() => {});
  // (al recargar la extensión, el módulo de anuncios de las pestañas abiertas queda huérfano: se releva)
  sincronizarAnuncios({ inyectarAbiertas: true });
  aplicarSitiosPermitidos();
  enCola(sincronizarArranque, 'arranque');
  enCola(sincronizarSitios, 'sitios fijados');
});
chrome.storage.onChanged.addListener((c, zona) => {
  if (zona !== 'local') return;
  if (c.settings) sincronizarAnuncios();
  if (c.settings || c.ultimoPerfil) leerPerfilAtajo().catch(() => {});
  if (c.sitiosPermitidos) {
    aplicarSitiosPermitidos();
    chrome.tabs.query({ active: true, lastFocusedWindow: true }).then(([t]) => t && marcarMenuPermitir(t.url)).catch(() => {});
  }
  if (c.arranque) enCola(sincronizarArranque, 'arranque');
  if (c.sitiosFijados) enCola(sincronizarSitios, 'sitios fijados');
});

// Menú contextual (función aparte para poder probarla)
function alMenu(info, tab) {
  if (info.menuItemId === 'clyar-guia') {
    // sidePanel.open solo vale dentro del gesto del usuario y antes de esperar a nada
    const abrir = tab && tab.id ? chrome.sidePanel.open({ tabId: tab.id }).catch(avisar('panel')) : Promise.resolve();
    return Promise.all([abrir, chrome.storage.session.set({ verGuia: Date.now() })]);
  }
  if (info.menuItemId === 'clyar-permitir') return cambiarPermitido((tab && tab.url) || info.pageUrl, !!info.checked);
  if (info.menuItemId === 'clyar-pictograma') {
    // la ventana busca cada palabra por separado (como mucho 3)
    return abrirPictos(String(info.selectionText || '').trim().split(/\s+/).slice(0, 3).join(' '));
  }
  if (!tab || !tab.id) return Promise.resolve();
  const task = info.menuItemId === 'clyar-resumir' ? 'resumir' : 'simplificar';
  // En una página nunca tocada el content script aún no está: se inyecta (sin aplicar ajustes:
  // solo aparece la tarjeta con el resultado) y luego se le pide la tarjeta.
  return inyectar(tab.id)
    .then(() => chrome.tabs.sendMessage(tab.id, { type: 'cardForSelection', task, text: info.selectionText }, { frameId: 0 }))
    .catch((e) => console.warn('CLYAR menú contextual:', e.message || e));
}
chrome.contextMenus.onClicked.addListener(alMenu);

// ---------- Atajo de teclado (commands → «alternar-perfil», Alt+Mayús+L por defecto) ----------
// En la pestaña actual: si CLYAR está aplicado, lo quita; si no, aplica el último perfil usado.
// Si nunca se eligió un perfil, abre el panel. sidePanel.open solo funciona dentro del gesto del
// usuario y antes de esperar a nada: por eso el perfil se tiene ya leído en memoria.
let perfilAtajo; // undefined: aún sin leer; null: nunca se eligió perfil
function leerPerfilAtajo() {
  return chrome.storage.local.get(['settings', 'ultimoPerfil']).then(({ settings, ultimoPerfil }) => {
    perfilAtajo = (settings && settings.profile) || ultimoPerfil || null;
    return perfilAtajo;
  });
}
leerPerfilAtajo().catch(() => {});

importScripts('lib/profiles.js');

// ---------- Motor de texto para textos largos ----------
// La página calcula ella misma los textos cortos (un párrafo, una selección). Los largos (la página
// entera) los manda aquí para no bloquear su hilo principal. Mismo motor, mismo resultado, sin red.
importScripts('lib/config.js', 'lib/nlp.js', 'lib/mock.js', 'lib/calidad.js', 'lib/resumen.js', 'lib/motor.js');
const TAREAS_MOTOR = new Set(['simplificar', 'resumir', 'resumirCompleto', 'ideaPrincipal', 'ideasClave', 'vocabulario', 'esquema']);
function alMotor(msg, sendResponse) {
  if (!TAREAS_MOTOR.has(msg.tarea)) {
    sendResponse({ ok: false, error: 'tarea desconocida' });
    return false;
  }
  ClyarMotor[msg.tarea](msg.entrada, msg.opciones || {}).then(
    (r) => sendResponse({ ok: true, ...r }),
    (e) => sendResponse({ ok: false, error: String((e && e.message) || e) })
  );
  return true;
}
// Ajustes de un perfil con la personalización compartida de Alto Contraste (como conPersonal del
// panel) y sin tocar el interruptor de anuncios
async function ajustesParaPerfil(id, actuales) {
  const { personal = {} } = await chrome.storage.local.get('personal');
  const a = ClyarPerfiles.ajustesDePerfil(id);
  for (const [ruta, v] of Object.entries(personal)) {
    const ks = ruta.split('.');
    const ult = ks.pop();
    const dest = ks.reduce((x, k) => (x[k] = x[k] && typeof x[k] === 'object' ? x[k] : {}), a);
    dest[ult] = v;
  }
  a.sinAnuncios = !!(actuales && actuales.sinAnuncios);
  return a;
}

async function alternarEnPestana(tab) {
  if (!tab || !tab.id) return 'sin-pestana';
  if (await leerPestana(tab.id)) {
    await desactivarEn(tab.id);
    return 'desactivada';
  }
  const perfil = perfilAtajo === undefined ? await leerPerfilAtajo() : perfilAtajo;
  if (!perfil) return 'sin-perfil';
  const { settings = {} } = await chrome.storage.local.get('settings');
  if (settings.profile !== perfil) await chrome.storage.local.set({ settings: await ajustesParaPerfil(perfil, settings) });
  await aplicarEn(tab.id);
  return 'aplicada';
}
chrome.commands.onCommand.addListener((orden, tab) => {
  if (orden !== 'alternar-perfil' || !tab) return;
  // dentro del gesto y sin esperas: si se sabe que nunca hubo perfil, se abre el panel
  if (perfilAtajo === null) {
    chrome.sidePanel.open({ tabId: tab.id }).catch(avisar('panel'));
    return;
  }
  alternarEnPestana(tab)
    .then((r) => r === 'sin-perfil' && chrome.sidePanel.open({ tabId: tab.id }).catch(avisar('panel')))
    .catch(avisar('atajo'));
});

// ---------- Indicador de la pestaña ----------
// Icono con un punto verde y título propio en las pestañas donde CLYAR está aplicado. No se usa
// el texto de la insignia: allí Chrome muestra el contador de anuncios bloqueados.
const ICONOS = { 16: 'icons/icon16.png', 32: 'icons/icon32.png' };
let iconosConPunto = null;
async function dibujarIconosConPunto() {
  const out = {};
  for (const [tam, ruta] of Object.entries(ICONOS)) {
    const n = Number(tam);
    const bmp = await createImageBitmap(await (await fetch(chrome.runtime.getURL(ruta))).blob());
    const c = new OffscreenCanvas(n, n);
    const x = c.getContext('2d');
    x.drawImage(bmp, 0, 0, n, n);
    const r = n * 0.25;
    x.beginPath();
    x.arc(n - r, n - r, r, 0, Math.PI * 2);
    x.fillStyle = '#16a34a';
    x.fill();
    x.lineWidth = Math.max(1, n / 16);
    x.strokeStyle = '#ffffff';
    x.stroke();
    out[tam] = x.getImageData(0, 0, n, n);
  }
  return out;
}
async function indicador(tabId, aplicada) {
  try {
    if (aplicada) {
      iconosConPunto = iconosConPunto || (await dibujarIconosConPunto());
      await chrome.action.setIcon({ tabId, imageData: iconosConPunto });
      await chrome.action.setTitle({ tabId, title: 'CLYAR · aplicado en esta pestaña' });
    } else {
      await chrome.action.setIcon({ tabId, path: ICONOS });
      await chrome.action.setTitle({ tabId, title: 'Abrir CLYAR' });
    }
  } catch (e) {
    /* la pestaña se cerró */
  }
}

// ---------- ARASAAC ----------
// La única función de CLYAR que usa la red, y es opcional (ventana de pictogramas). A ARASAAC solo se
// envía UNA palabra suelta, nunca el texto de la página. Lo ya visto funciona sin conexión:
//  - qué pictograma corresponde a cada palabra se guarda en chrome.storage.local («pictogramas»);
//  - las imágenes se guardan con la Cache API (hasta MAX_IMAGENES) y se entregan como data:, así
//    quien las muestra no pide nada a static.arasaac.org.
// Un fallo de red NO se guarda: la palabra se vuelve a buscar cuando haya conexión.
const pictoCache = new Map(); // palabra → { id } (hay pictograma) | null (ARASAAC dice que no hay)
const CACHE_IMAGENES = 'clyar-pictogramas';
const MAX_IMAGENES = 500;
const urlImagen = (id) => `https://static.arasaac.org/pictograms/${id}/${id}_300.png`;

// Una sola palabra (solo letras, con guion si lo lleva), como mucho 40 caracteres. Si llegan varias
// (un nombre como «Real Madrid»), no se busca: con una sola de sus palabras saldría un pictograma
// engañoso (el mapa de Ciudad Real). El buscador y el menú ya piden cada palabra por separado.
function palabraSuelta(texto) {
  const m = String(texto || '').normalize('NFC').match(/\p{L}+(?:-\p{L}+)*/gu);
  return m && m.length === 1 ? m[0].slice(0, 40) : '';
}

function candidates(word) {
  const w = word.toLowerCase();
  const list = [w];
  if (w.endsWith('es') && w.length > 4) list.push(w.slice(0, -2));
  if (w.endsWith('s') && w.length > 3) list.push(w.slice(0, -1));
  return list;
}

// La caché guardada se lee una sola vez y se escribe agrupada
let cacheCargada = null;
function cargarCache() {
  if (!cacheCargada) {
    cacheCargada = chrome.storage.local.get('pictogramas').then(({ pictogramas: c }) => {
      for (const [k, v] of Object.entries(c || {})) if (!pictoCache.has(k)) pictoCache.set(k, v);
    });
  }
  return cacheCargada;
}
let temporizadorGuardado = null;
function guardarCacheLuego() {
  clearTimeout(temporizadorGuardado);
  temporizadorGuardado = setTimeout(() => {
    chrome.storage.local.set({ pictogramas: Object.fromEntries(pictoCache) }).catch(() => {});
  }, 2000);
}
const buscando = new Map(); // la misma palabra pedida a la vez solo se busca una vez

// → { id, url: 'data:…' } | null (no hay pictograma) | { error: 'sin-conexion' | 'servicio' }
async function searchArasaac(word) {
  const palabra = palabraSuelta(word);
  if (!palabra) return null;
  const key = palabra.toLowerCase();
  await cargarCache();
  let info;
  if (pictoCache.has(key)) info = pictoCache.get(key);
  else {
    if (!buscando.has(key)) buscando.set(key, buscarEnArasaac(palabra, key).finally(() => buscando.delete(key)));
    info = await buscando.get(key);
  }
  if (!info || info.error) return info;
  const url = await imagenDe(info.id);
  return url ? { id: info.id, url } : { id: info.id, error: 'sin-conexion' };
}

async function buscarEnArasaac(word, key) {
  let result = null;
  let fallo = null;
  buscar: for (const c of candidates(word)) {
    for (const kind of ['bestsearch', 'search']) {
      let r;
      try {
        r = await fetch(`https://api.arasaac.org/v1/pictograms/es/${kind}/${encodeURIComponent(c)}`);
      } catch (e) {
        fallo = 'sin-conexion'; // sin red: no se sigue probando
        break buscar;
      }
      if (r.status >= 500) {
        fallo = 'servicio';
        continue;
      }
      if (!r.ok) continue; // 404: ARASAAC no tiene esa palabra
      const data = await r.json().catch(() => null);
      if (Array.isArray(data) && data.length) {
        result = { id: data[0]._id };
        break buscar;
      }
    }
  }
  // Solo se guarda lo que ARASAAC ha contestado: un pictograma, o «no hay» sin ningún fallo
  if (!result && fallo) return { error: fallo };
  pictoCache.set(key, result);
  guardarCacheLuego();
  return result;
}

function base64(buf) {
  const b = new Uint8Array(buf);
  let s = '';
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
  return btoa(s);
}

// La imagen del pictograma como data:, desde la caché o (si hay red) desde ARASAAC
async function imagenDe(id) {
  const cache = await caches.open(CACHE_IMAGENES);
  const url = urlImagen(id);
  let resp = await cache.match(url);
  if (!resp) {
    try {
      const r = await fetch(url);
      if (!r.ok) return null;
      await cache.put(url, r.clone());
      resp = r;
      recortarImagenes(cache);
    } catch (e) {
      return null; // sin conexión y aún no vista
    }
  }
  const tipo = resp.headers.get('content-type') || 'image/png';
  return `data:${tipo};base64,${base64(await resp.arrayBuffer())}`;
}

// Como mucho MAX_IMAGENES: se borran las más antiguas
async function recortarImagenes(cache) {
  const claves = await cache.keys();
  for (const k of claves.slice(0, Math.max(0, claves.length - MAX_IMAGENES))) await cache.delete(k);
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
  if (t === 'clyar-aplicar') return responderCon(aplicarEn(msg.tabId), sendResponse);
  if (t === 'clyar-desactivar') return responderCon(desactivarEn(msg.tabId), sendResponse);
  if (t === 'clyar-inyectar') return responderCon(inyectar(msg.tabId), sendResponse);
  // Consulta: nunca inyecta nada
  if (t === 'clyar-estado-pestana') return responderCon(estadoDe(msg.tabId), sendResponse);
  // content/auto.js (sitios fijados y arranque automático)
  if (t === 'clyar-autoarranque' && sender.tab && sender.frameId === 0) return responderCon(aplicarEn(sender.tab.id), sendResponse);
  if (t === 'clyar-motor') return alMotor(msg, sendResponse);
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
