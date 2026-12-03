// CLYAR - abrir la ventana de pictogramas (una sola, siempre).
// Se usa desde el panel lateral (directamente, sin depender del background) y
// desde el background (menú del botón derecho).
(function () {
  'use strict';

  async function abrirVentanaPictos(q) {
    const base = chrome.runtime.getURL('pictos/pictos.html');
    const url = q ? `${base}?q=${encodeURIComponent(q)}` : base;

    // ¿Ya está abierta? getContexts conoce todas las páginas de la extensión (Chrome 116+)
    let abierta = null;
    try {
      const ctx = await chrome.runtime.getContexts({ contextTypes: ['TAB'] });
      abierta = ctx.find((c) => (c.documentUrl || '').startsWith(base) && c.windowId >= 0);
    } catch (e) {
      /* sin getContexts: se abre una nueva */
    }
    if (abierta) {
      await chrome.windows.update(abierta.windowId, { focused: true });
      if (q) chrome.runtime.sendMessage({ type: 'pictos-buscar', q }).catch(() => {});
      return 'enfocada';
    }
    try {
      await chrome.windows.create({ url, type: 'popup', width: 440, height: 720 });
      return 'creada';
    } catch (e) {
      // si el sistema no permite ventanas emergentes, se abre como pestaña normal
      await chrome.tabs.create({ url });
      return 'pestana';
    }
  }

  // (0.4.6) Para que el mismo botón del panel abra y cierre la ventana
  async function buscarVentana() {
    const base = chrome.runtime.getURL('pictos/pictos.html');
    const ctx = await chrome.runtime.getContexts({ contextTypes: ['TAB'] });
    return ctx.find((c) => (c.documentUrl || '').startsWith(base)) || null;
  }
  async function ventanaPictosAbierta() {
    return !!(await buscarVentana());
  }
  async function cerrarVentanaPictos() {
    const c = await buscarVentana();
    if (!c) return false;
    if (c.tabId >= 0) await chrome.tabs.remove(c.tabId);
    return true;
  }

  globalThis.ClyarVentanas = { abrirVentanaPictos, ventanaPictosAbierta, cerrarVentanaPictos };
})();
