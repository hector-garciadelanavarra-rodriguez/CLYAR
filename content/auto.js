// CLYAR - solo lo cargan los scripts registrados («Mantener en este sitio» y el arranque
// automático), detrás de content/content.js. Pide al service worker que aplique los ajustes
// en esta pestaña, igual que si el usuario lo hubiera pedido desde el panel.
chrome.runtime.sendMessage({ type: 'clyar-autoarranque' }).catch(() => {});
