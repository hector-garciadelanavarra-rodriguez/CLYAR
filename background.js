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
chrome.runtime.onStartup.addListener(() => {
  sincronizarAnuncios();
  aplicarSitiosPermitidos();
});
chrome.runtime.onInstalled.addListener(() => {
  sincronizarAnuncios();
  aplicarSitiosPermitidos();
});
chrome.storage.onChanged.addListener((c, zona) => {
  if (zona !== 'local') return;
  if (c.settings) sincronizarAnuncios();
  if (c.sitiosPermitidos) aplicarSitiosPermitidos();
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'clyar-pictograma') {
    abrirPictos(String(info.selectionText || '').trim().split(/\s+/).slice(0, 3).join(' '));
    return;
  }
  if (!tab || !tab.id) return;
  const task = info.menuItemId === 'clyar-resumir' ? 'resumir' : 'simplificar';
  chrome.tabs.sendMessage(tab.id, { type: 'cardForSelection', task, text: info.selectionText }).catch(() => {});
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

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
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
