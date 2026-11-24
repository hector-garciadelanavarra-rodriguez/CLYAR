// CLYAR - guardado de ajustes e historial en chrome.storage.local
(function () {
  'use strict';
  const { DEFAULTS, mezclar } = globalThis.ClyarPerfiles;

  async function leerAjustes() {
    const { settings } = await chrome.storage.local.get('settings');
    return mezclar(DEFAULTS, settings);
  }

  async function guardarAjustes(s) {
    await chrome.storage.local.set({ settings: s });
  }

  async function leerHistorial() {
    const { history } = await chrome.storage.local.get('history');
    return history || [];
  }

  // entrada: { title, url, source: 'web'|'archivo', idea, resumen[], datos[], parrafos[{original, adaptado}], motor }
  async function guardarEnHistorial(entrada) {
    const lista = await leerHistorial();
    const item = { id: 'r' + Date.now(), fecha: new Date().toISOString(), ...entrada };
    lista.unshift(item);
    try {
      await chrome.storage.local.set({ history: lista.slice(0, 50) });
    } catch (e) {
      throw new Error('ALMACENAMIENTO_LLENO');
    }
    return item;
  }

  async function leerEntrada(id) {
    return (await leerHistorial()).find((e) => e.id === id);
  }

  async function borrarEntrada(id) {
    const lista = (await leerHistorial()).filter((e) => e.id !== id);
    await chrome.storage.local.set({ history: lista });
  }

  globalThis.ClyarStorage = { leerAjustes, guardarAjustes, leerHistorial, guardarEnHistorial, leerEntrada, borrarEntrada };
})();
