// CLYAR - «Sin anuncios»: oculta los huecos de anuncios que quedan tras el bloqueo de red.
// (0.4.6 · F2) Módulo propio, separado de content.js: con el interruptor «Sin anuncios» encendido,
// background.js lo registra en todas las páginas http(s) (y lo inyecta en las ya abiertas). Lee el
// interruptor y las webs permitidas de chrome.storage y escucha sus cambios: al apagarlo, o al
// permitir los anuncios en esta web, deshace todo y la página queda como antes.
// El bloqueo de red lo hace Chrome (reglas/anuncios.json). Aquí se ocultan los huecos que
// quedan y los anuncios que sirve la propia web:
//  · selectores precisos (clases exactas ~=, prefijos de id de redes publicitarias),
//  · selectores por sitio (reglas/cosmeticos.js, cargado justo antes),
//  · heurísticas: etiqueta «Publicidad» (texto, atributo o ::before/::after) y tamaños IAB.
// Veto: nunca se oculta un elemento que ES o CONTIENE una figura, un pie de foto, un vídeo
// o texto del artículo. La etiqueta de publicidad gana a «contiene una imagen grande».
(() => {
  'use strict';
  const miRuntime = chrome.runtime;
  const version = (() => {
    try {
      return miRuntime.getManifest().version;
    } catch (e) {
      return '';
    }
  })();
  const vivo = () => {
    try {
      return !!(miRuntime && miRuntime.id);
    } catch (e) {
      return false;
    }
  };
  // Selectores por sitio: se guardan aquí y se quita la variable global (no deja nada de CLYAR fuera)
  const COSMETICOS = globalThis.ClyarCosmeticos || {};
  delete globalThis.ClyarCosmeticos;
  // Relevo: si ya hay un módulo igual funcionando no se hace nada; si es de otra versión (o se
  // recargó la extensión y quedó huérfano), se retira y se sigue con este
  const previa = window.__clyarAnuncios;
  if (previa && previa.vivo() && previa.version === version) return;
  if (previa) previa.retirar();
  let retirado = false;

  function estilo(id, css) {
    let s = document.getElementById(id);
    if (css === null) return s && s.remove();
    if (!s) {
      s = document.createElement('style');
      s.id = id;
      (document.head || document.documentElement).append(s);
    }
    s.textContent = css;
  }
  function quitarClase(clase) {
    document.querySelectorAll(`.${clase}`).forEach((e) => {
      e.classList.remove(clase);
      if (!e.classList.length) e.removeAttribute('class');
    });
  }
  // Colapsar contenedores vacíos: apagado salvo que lib/config.js (estilos.colapsarHuecos) lo encienda
  const colapsarActivo = () => !!(globalThis.ClyarConfig && globalThis.ClyarConfig.estilos && globalThis.ClyarConfig.estilos.colapsarHuecos === true);

  const SELECTORES_ANUNCIO = [
    'ins.adsbygoogle', '[id^="div-gpt-ad"]', '[id^="google_ads_iframe"]', '[id^="gpt-ad-"]', '[id^="dfp-ad"]',
    'iframe[src*="doubleclick.net"]', 'iframe[src*="googlesyndication"]', 'iframe[id^="google_ads"]', 'iframe[name^="google_ads"]',
    '[id^="taboola-"]', '.trc_related_container', '.OUTBRAIN', '[id^="outbrain_widget"]',
    '.publicidad', '[id^="publicidad"]', '.ue-c-ad', '.ue-c-ad--label', '[class~="ad-slot"]', '[class~="adslot"]',
    '[class~="ad-container"]', '[class~="ad-wrapper"]', '[class~="ad-banner"]', '[class~="advertisement"]', '[id^="ad-slot"]',
    '[data-ad-slot]', '[data-adunit]', '[data-google-query-id]', '[aria-label="Publicidad"]', '[aria-label="Advertisement"]',
    '[aria-roledescription="Publicidad"]', '.seedtag-container', '[id^="sas_"]', '[id^="teads"]', '[class~="patrocinado"]',
    '[class~="sponsored-content"]'
  ].join(', ');
  // Lo que nunca se oculta (el elemento lo es o lo contiene)
  const VETO = 'figure, figcaption, video, picture';
  // Reproductores de vídeo: lo que haya de anuncio dentro se hace invisible, sin display:none
  const REPRODUCTOR = 'video, [class*="player"], [class*="Player"]';
  // Marcadores inequívocos de anuncio dentro de un reproductor (IMA / VAST / AdChoices)
  const ANUNCIO_EN_REPRODUCTOR = [
    '[class*="ima-ad"]', '.videoAdUi', '[class*="ad-overlay"]', '[class*="adOverlay"]', 'iframe[id^="aswift"]',
    'iframe[src*="googlesyndication"]', 'iframe[src*="doubleclick.net"]', 'iframe[src*="2mdn.net"]',
    '[aria-label*="AdChoices" i]', '[title*="AdChoices" i]'
  ].join(', ');
  // Candidatos para mirar su ::before y sus data-ad* (solo estos, para no recorrer toda la página)
  const CANDIDATOS = '[class*="publi" i], [class*="advert" i], [class*="sponsor" i], [class*="patrocin" i], [class~="ad"], [class*="-ad" i], [class*="ad-" i], [class*="_ad" i], [id*="-ad" i], [id*="ad-" i], [id*="publi" i]';

  function selectoresDelSitio() {
    const h = location.hostname.replace(/^www\./, '');
    const mapa = COSMETICOS;
    return Object.entries(mapa)
      .filter(([d]) => h === d || h.endsWith(`.${d}`))
      .flatMap(([, sel]) => sel);
  }
  function selectorAnuncios() {
    return [SELECTORES_ANUNCIO, ...selectoresDelSitio()].join(', ');
  }
  function cssAnuncios() {
    const sel = selectorAnuncios();
    return `
  :is(${sel}):not(.clyar-ui, ${VETO}, :has(${VETO}), :is(${REPRODUCTOR}) *) { display: none !important; }
  :is(${REPRODUCTOR}) :is(${sel}, ${ANUNCIO_EN_REPRODUCTOR}):not(video, :has(video)) { opacity: 0 !important; pointer-events: none !important; }`;
  }

  const ETIQUETA_ANUNCIO = /^(publicidad|anuncio|anuncios|patrocinado|contenido patrocinado|advertisement|sponsored)$/i;
  const TAMANOS_IAB = [[300, 250], [728, 90], [970, 250], [970, 90], [320, 50], [320, 100], [300, 600], [160, 600], [336, 280], [468, 60], [300, 50]];
  let claveAnuncios = '';
  let observadorAnuncios = null;

  // ¿Contiene una foto o un vídeo de verdad? Entiende la carga diferida: una foto que aún
  // no ha llegado mide 0×0, pero sus atributos (width/height, data-src, srcset…) la delatan.
  function tieneMedioGrande(e) {
    for (const m of e.querySelectorAll('video, img, picture')) {
      const r = m.getBoundingClientRect();
      if (r.width >= 200 && r.height >= 120) return true;
      if (m.tagName !== 'IMG') continue;
      const w = Number(m.getAttribute('width')) || m.naturalWidth;
      const h = Number(m.getAttribute('height')) || m.naturalHeight;
      if (w >= 200 && h >= 120) return true;
      const diferida = m.loading === 'lazy' || m.hasAttribute('data-src') || m.hasAttribute('data-srcset') || m.hasAttribute('srcset') || /lazy/i.test(m.className);
      if (diferida && (!m.complete || m.naturalWidth <= 2)) return true; // foto todavía sin cargar
    }
    return false;
  }

  function tieneTextoArticulo(e) {
    if (e.matches('p') && e.textContent.trim().length > 120) return true;
    for (const p of e.querySelectorAll('p')) if (p.textContent.trim().length > 120) return true;
    return false;
  }

  // porEtiqueta: la etiqueta «Publicidad» es señal fuerte y gana a «contiene imagen grande»
  function ocultarAnuncio(e, porEtiqueta = false) {
    if (!e || e === document.body || e === document.documentElement || e.closest('.clyar-ui')) return;
    if (e.matches(VETO) || e.querySelector(VETO) || tieneTextoArticulo(e)) return; // veto absoluto
    if (!porEtiqueta && (e.matches('img') || tieneMedioGrande(e))) return;
    if (e.matches('video') || e.querySelector('video')) return; // nunca el vídeo ni sus controles
    // dentro de un reproductor: invisible pero sin quitarlo (no se para el vídeo)
    e.classList.add(e.parentElement && e.parentElement.closest(REPRODUCTOR) ? 'clyar-anuncio-invisible' : 'clyar-anuncio-oculto');
  }

  // Menús, pies de página y enlaces: «Publicidad» ahí es el enlace «Anúnciate con nosotros»,
  // no un anuncio (falso positivo encontrado en marca.com y elmundo.es)
  const NO_ES_ETIQUETA = 'a, button, nav, footer, header, menu, [role="navigation"], [role="menu"], [role="menubar"], [role="contentinfo"]';

  // Etiqueta → oculta el contenedor si solo tiene la etiqueta y el hueco del anuncio
  function ocultarPorEtiqueta(et) {
    if (et.closest(NO_ES_ETIQUETA)) return;
    const cont = et.parentElement;
    if (cont && cont !== document.body && cont.textContent.trim().length <= 30 && !cont.querySelector('figcaption')) ocultarAnuncio(cont, true);
    else ocultarAnuncio(et, true);
  }

  // Heurísticas baratas (se ejecutan al momento)
  function buscarAnuncios(raizBusqueda) {
    if (!raizBusqueda || !raizBusqueda.querySelectorAll) return;
    // 1) etiquetas de texto
    const walker = document.createTreeWalker(raizBusqueda, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.nodeValue.length < 40 && ETIQUETA_ANUNCIO.test(n.nodeValue.trim()) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT)
    });
    const etiquetas = [];
    while (walker.nextNode()) etiquetas.push(walker.currentNode.parentElement);
    etiquetas.forEach((et) => et && ocultarPorEtiqueta(et));
    // 2) etiquetas en atributos (aria-roledescription, aria-label, title)
    for (const e of raizBusqueda.querySelectorAll('[aria-roledescription], [aria-label], [title]')) {
      const v = (e.getAttribute('aria-roledescription') || e.getAttribute('aria-label') || e.getAttribute('title') || '').trim();
      if (v.length < 40 && ETIQUETA_ANUNCIO.test(v) && !e.closest(NO_ES_ETIQUETA)) ocultarAnuncio(e, true);
    }
    // 3) marcos con tamaño estándar de anuncio
    for (const f of raizBusqueda.querySelectorAll('iframe')) {
      const w = Number(f.getAttribute('width')) || f.offsetWidth;
      const h = Number(f.getAttribute('height')) || f.offsetHeight;
      if (TAMANOS_IAB.some(([a, b]) => Math.abs(a - w) <= 2 && Math.abs(b - h) <= 2)) ocultarAnuncio(f);
    }
    // 4) lo caro (::before y data-ad*) solo sobre candidatos y cuando el navegador esté libre
    programarCandidatos(raizBusqueda);
  }

  // (lo pendiente no se ejecuta si CLYAR se desactivó entretanto)
  const enEspera = typeof requestIdleCallback === 'function' ? (f) => requestIdleCallback(() => !retirado && f(), { timeout: 2000 }) : (f) => setTimeout(() => !retirado && f(), 200);
  function programarCandidatos(raizBusqueda) {
    enEspera(() => {
      if (claveAnuncios !== 'true' || !raizBusqueda.isConnected) return;
      const lista = [...raizBusqueda.querySelectorAll(CANDIDATOS)];
      if (raizBusqueda.matches && raizBusqueda.matches(CANDIDATOS)) lista.push(raizBusqueda);
      for (const e of lista.slice(0, 400)) {
        if (e.classList.contains('clyar-anuncio-oculto') || e.closest('.clyar-ui')) continue;
        const antes = getComputedStyle(e, '::before').content;
        const despues = getComputedStyle(e, '::after').content;
        const texto = `${antes} ${despues}`.replace(/["']|none|normal/g, '').trim();
        if (texto && ETIQUETA_ANUNCIO.test(texto)) {
          ocultarAnuncio(e, true); // la etiqueta «PUBLICIDAD» la pinta el CSS de la web
          continue;
        }
        if ([...e.attributes].some((a) => /^data-(ad|ads)([-_]|$)/i.test(a.name))) ocultarAnuncio(e);
      }
    });
  }

  // ------------------------------------------------ Sin huecos
  // Al ocultar un anuncio, su contenedor (con altura mínima, fondo o etiqueta) se quedaba como un
  // recuadro vacío. Se sube como mucho 3 niveles mientras el contenedor no tenga nada visible
  // (ni texto, ni medios, ni controles) y se oculta con .clyar-hueco. Nunca body/main/article ni
  // nada que contenga una figura o un vídeo (VETO).
  const NUNCA_HUECO = 'html, body, main, article, [role="main"], .clyar-ui';
  const MEDIO_VISIBLE = 'img, video, iframe, svg, canvas, picture, object, embed, input, button, select, textarea';
  function tieneContenidoVisible(e) {
    const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.nodeValue.trim() && !n.parentElement.closest('script, style, noscript, template') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT)
    });
    while (w.nextNode()) if (w.currentNode.parentElement.getClientRects().length) return true;
    for (const m of e.querySelectorAll(MEDIO_VISIBLE)) {
      const r = m.getBoundingClientRect();
      if (r.width > 2 && r.height > 2) return true;
    }
    return false;
  }
  function colapsarDesde(oculto) {
    let p = oculto.parentElement;
    for (let i = 0; i < 3 && p && !p.matches(NUNCA_HUECO); i++, p = p.parentElement) {
      if (p.classList.contains('clyar-hueco')) continue;
      if (p.matches(VETO) || p.querySelector(VETO) || tieneContenidoVisible(p)) break;
      p.classList.add('clyar-hueco');
    }
  }
  function colapsarHuecos() {
    if (!colapsarActivo() || claveAnuncios !== 'true') return;
    for (const e of document.querySelectorAll(`.clyar-anuncio-oculto, :is(${selectorAnuncios()})`)) {
      if (!e.getClientRects().length) colapsarDesde(e); // solo lo que de verdad quedó oculto
    }
  }
  // Si a un hueco le llega contenido nuevo, deja de serlo (se vuelve a decidir después)
  function reabrirHueco(n) {
    // lo que llega DENTRO de un anuncio oculto (la red publicitaria rellenando el hueco) no cuenta
    if (!n.parentElement || n.parentElement.closest(`.clyar-anuncio-oculto, :is(${selectorAnuncios()})`)) return;
    let h = n.parentElement.closest('.clyar-hueco');
    while (h) {
      h.classList.remove('clyar-hueco');
      h = h.parentElement && h.parentElement.closest('.clyar-hueco');
    }
  }

  // Las clases que pone este módulo (antes estaban en content/content.css)
  const CSS_CLASES = `
  .clyar-anuncio-oculto { display: none !important; }
  .clyar-hueco { display: none !important; }
  .clyar-anuncio-invisible { opacity: 0 !important; pointer-events: none !important; }`;

  function encender() {
    if (claveAnuncios === 'true' || !document.body) return;
    claveAnuncios = 'true';
    estilo('clyar-anuncios-estilo', cssAnuncios() + CSS_CLASES);
    buscarAnuncios(document.body);
    // después de las heurísticas en reposo (programarCandidatos), se colapsan los huecos
    enEspera(() => enEspera(colapsarHuecos));
    // páginas en directo: lo nuevo se revisa agrupado cada 500 ms
    let pendientes = [];
    let temporizador = null;
    observadorAnuncios = new MutationObserver((cambios) => {
      for (const c of cambios) for (const n of c.addedNodes) if (n.nodeType === 1 && !n.classList.contains('clyar-ui')) pendientes.push(n);
      if (temporizador || !pendientes.length) return;
      temporizador = setTimeout(() => {
        if (retirado || !observadorAnuncios) return;
        const lote = pendientes;
        pendientes = [];
        temporizador = null;
        lote.forEach((n) => {
          if (!n.isConnected) return;
          reabrirHueco(n);
          buscarAnuncios(n);
        });
        enEspera(() => enEspera(colapsarHuecos));
      }, 500);
    });
    observadorAnuncios.observe(document.body, { childList: true, subtree: true });
  }

  // Deja la página como estaba: sin hoja, sin clases y sin observador
  function apagar() {
    claveAnuncios = 'false';
    if (observadorAnuncios) observadorAnuncios.disconnect();
    observadorAnuncios = null;
    estilo('clyar-anuncios-estilo', null);
    quitarClase('clyar-hueco');
    document.querySelectorAll('.clyar-anuncio-oculto, .clyar-anuncio-invisible').forEach((e) => {
      e.classList.remove('clyar-anuncio-oculto', 'clyar-anuncio-invisible');
      if (!e.classList.length) e.removeAttribute('class');
    });
  }

  // Webs donde el usuario ha permitido los anuncios (menú contextual «Permitir anuncios en esta web»)
  const dominioActual = () => location.hostname.replace(/^www\./, '');
  async function sincronizar() {
    if (retirado || !vivo()) return;
    let on = false;
    try {
      const { settings = {}, sitiosPermitidos = [] } = await chrome.storage.local.get(['settings', 'sitiosPermitidos']);
      const permitido = sitiosPermitidos.some((d) => dominioActual() === d || dominioActual().endsWith(`.${d}`));
      on = !!settings.sinAnuncios && !permitido;
    } catch (e) {
      on = false;
    }
    if (retirado) return;
    if (on) encender();
    else apagar();
  }
  const alCambiar = (c, zona) => {
    if (zona === 'local' && (c.settings || c.sitiosPermitidos)) sincronizar();
  };
  chrome.storage.onChanged.addListener(alCambiar);

  window.__clyarAnuncios = {
    vivo,
    version,
    // para las pruebas: cuántos elementos tiene ocultos ahora
    ocultos: () => (claveAnuncios === 'true' ? document.querySelectorAll(`.clyar-anuncio-oculto, .clyar-anuncio-invisible, :is(${selectorAnuncios()})`).length : 0),
    retirar: () => {
      retirado = true;
      apagar();
      try {
        chrome.storage.onChanged.removeListener(alCambiar);
      } catch (e) {
        /* extensión recargada: el oyente ya no existe */
      }
    }
  };
  sincronizar();
})();
