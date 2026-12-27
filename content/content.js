// CLYAR - content script: todo lo que se hace sobre la página web.
// Regla de oro: antes de cambiar un párrafo se guarda su HTML original,
// así "Restablecer vista" deja la página exactamente como estaba.
(() => {
  'use strict';
  // Conexión con la extensión de ESTA instancia: al recargar la extensión, la de la
  // instancia antigua deja de ser válida (id vacío) aunque el script siga en la página.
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
  const previa = window.__clyar;
  if (previa && previa.vivo() && previa.version === version) return; // ya hay una instancia igual funcionando
  if (previa) previa.retirar(); // instancia de una versión anterior: se retira
  else if (window.__clyarCargado) {
    // versión muy antigua sin relevo: se quita lo que insertó (p. ej. pictogramas en el texto)
    document.querySelectorAll('.clyar-ui, .clyar-picto').forEach((x) => x.remove());
  }
  window.__clyarCargado = true;
  let retirado = false;
  // Atributo class de <html> antes de CLYAR: si no existía, al apagar no se deja un class="" vacío
  const claseHtmlOriginal = document.documentElement.getAttribute('class');
  // Todos los oyentes que CLYAR pone en la página llevan esta señal: al desactivar se quitan de una vez
  const fin = new AbortController();
  const conSenal = { signal: fin.signal };
  const yo = {
    vivo,
    version,
    // medidas de coste para las pruebas (Chrome for Testing + CDP)
    medidas: () => ({ colores: medidasColores() }),
    // la instancia nueva (otra versión) retira a esta: se deshace todo, pero las librerías ya
    // son las de la versión nueva y no se borran
    retirar: () => {
      retirado = true;
      apagar();
      fin.abort();
    }
  };
  window.__clyar = yo;

  const Mock = globalThis.ClyarMock;
  // Interruptores de estilo (lib/config.js → estilos). Si no hay configuración, todo encendido.
  const opcion = (k) => !(globalThis.ClyarConfig && globalThis.ClyarConfig.estilos && globalThis.ClyarConfig.estilos[k] === false);
  // Interruptor maestro (lib/config.js) Y el del usuario en el panel (ajustes.estilos.*)
  const opcionUsuario = (k, u) => opcion(k) && !(ajustes && ajustes.estilos && ajustes.estilos[u] === false);
  let ajustes = null;
  const originales = new Map(); // elemento -> innerHTML original
  let observador = null;
  let palabrasClave = null; // caché por página
  let ultimoVocab = []; // palabras difíciles ya explicadas (para la ventana de pictogramas)
  const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  // ------------------------------------------------------- Motor de texto
  // El motor de CLYAR (lib/motor.js) funciona en el equipo, sin red y sin necesitar el panel.
  // Los textos cortos (un párrafo, una selección) se calculan aquí mismo. Los largos (la página
  // entera) se calculan en el service worker de CLYAR, para no parar la página; si no responde, aquí.
  // seguirSi: si ya no hace falta (el usuario siguió bajando), no se calcula
  async function calcular(tarea, texto, seguirSi) {
    if (seguirSi && !seguirSi()) return null;
    const opciones = { perfil: ajustes && ajustes.profile };
    const largo = (globalThis.ClyarConfig && ClyarConfig.motor && ClyarConfig.motor.largoSegundoPlano) || Infinity;
    if (texto.length > largo) {
      try {
        const r = await chrome.runtime.sendMessage({ type: 'clyar-motor', tarea, entrada: texto, opciones });
        if (r && r.ok) return { resultado: r.resultado, motor: r.motor };
      } catch (e) {
        /* sin service worker: se calcula aquí */
      }
    }
    return globalThis.ClyarMotor[tarea](texto, opciones);
  }

  // ---------------------------------------------------------- utilidades
  function el(tag, clase, texto) {
    const e = document.createElement(tag);
    if (clase) e.className = clase;
    if (texto !== undefined) e.textContent = texto;
    return e;
  }

  function raiz() {
    return document.querySelector('article') || document.querySelector('main') || document.querySelector('[role="main"]') || document.body;
  }

  function textoLimpio(nodo) {
    // solo se clona si hay elementos de CLYAR o scripts dentro (clonar es caro en páginas grandes)
    if (!nodo.querySelector('.clyar-ui, script, style')) return nodo.textContent.replace(/\s+/g, ' ').trim();
    const c = nodo.cloneNode(true);
    c.querySelectorAll('.clyar-ui, script, style').forEach((x) => x.remove());
    return c.textContent.replace(/\s+/g, ' ').trim();
  }

  // La lista de párrafos se guarda 1,5 s: el panel la pide varias veces seguidas
  let cacheParrafos = null;
  let cacheParrafosT = 0;
  function invalidarParrafos() {
    cacheParrafos = null;
  }
  function parrafos() {
    if (cacheParrafos && performance.now() - cacheParrafosT < 1500 && cacheParrafos.every((p) => p.isConnected)) {
      return cacheParrafos.slice();
    }
    cacheParrafos = calcularParrafos();
    cacheParrafosT = performance.now();
    return cacheParrafos.slice();
  }
  function calcularParrafos() {
    return [...raiz().querySelectorAll('p, li, blockquote, dd')].filter((p) => {
      if (p.closest('nav, footer, aside, form, [contenteditable], .clyar-ui')) return false;
      if (p.querySelector('p, li')) return false;
      // Párrafos con contenido incrustado (tuits, vídeos, anuncios): no son texto de lectura y
      // reescribirlos recrearía sus iframes (Chrome avisa del sandbox y el contenido se recarga)
      if (p.querySelector('iframe, video, audio, object, embed, ins')) return false;
      if (p.offsetParent === null && getComputedStyle(p).position !== 'fixed') return false;
      return textoLimpio(p).length > 60;
    });
  }

  function textoPagina() {
    return parrafos().map(textoLimpio).join('\n');
  }

  function guardarOriginal(p) {
    if (!originales.has(p)) originales.set(p, p.innerHTML);
  }

  function desenvolver(selector) {
    document.querySelectorAll(selector).forEach((m) => m.replaceWith(document.createTextNode(m.textContent)));
    document.querySelectorAll('[data-clyar-p]').forEach((p) => p.normalize());
  }

  // Envuelve palabras sueltas de los nodos de texto de un elemento
  function envolver(contenedor, palabras, crear) {
    if (!palabras.length) return;
    const re = new RegExp(`(^|[^\\p{L}])(${palabras.map(escapeRe).join('|')})(?=[^\\p{L}]|$)`, 'giu');
    const walker = document.createTreeWalker(contenedor, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) =>
        n.parentElement.closest('.clyar-ui, .clyar-kw, .clyar-vocab, script, style, a, button')
          ? NodeFilter.FILTER_REJECT
          : NodeFilter.FILTER_ACCEPT
    });
    const nodos = [];
    while (walker.nextNode()) nodos.push(walker.currentNode);
    for (const n of nodos) {
      const txt = n.nodeValue;
      re.lastIndex = 0;
      let m;
      let ultimo = 0;
      let frag = null;
      while ((m = re.exec(txt))) {
        const ini = m.index + m[1].length;
        frag = frag || document.createDocumentFragment();
        frag.append(txt.slice(ultimo, ini));
        frag.append(crear(m[2]));
        ultimo = ini + m[2].length;
      }
      if (frag) {
        frag.append(txt.slice(ultimo));
        n.replaceWith(frag);
      }
    }
  }

  function aviso(texto, tipo = 'info', ms = 3500) {
    const t = el('div', `clyar-ui clyar-toast clyar-toast-${tipo}`, texto);
    t.setAttribute('role', 'status');
    document.body.append(t);
    setTimeout(() => t.remove(), ms);
  }

  function marcarParrafos(ps) {
    ps.forEach((p) => (p.dataset.clyarP = '1'));
  }

  // ------------------------------------------------ Tarea 3: simplificar página
  async function simplificarPagina() {
    const ps = parrafos();
    if (!ps.length) return { ok: false, error: 'Esta página tiene muy poco texto para simplificarla. Abre una noticia o un artículo.' };
    marcarParrafos(ps);

    if (!document.querySelector('.clyar-idea')) {
      const tarjeta = el('div', 'clyar-ui clyar-idea');
      tarjeta.innerHTML =
        '<div class="clyar-idea-icono" aria-hidden="true">💡</div><div><div class="clyar-idea-titulo">Idea clave de esta sección (Lectura Fácil)</div><div class="clyar-idea-texto">Analizando…</div></div>';
      const destino = ps[0].closest('ul, ol') || ps[0];
      destino.before(tarjeta);
      calcular('ideaPrincipal', ps.map(textoLimpio).join('\n')).then((r) => {
        tarjeta.querySelector('.clyar-idea-texto').textContent = r.resultado;
        tarjeta.title = 'Calculado en tu equipo con el motor de CLYAR';
      });
    }

    if (observador) observador.disconnect();
    // Un párrafo se adapta solo si se queda en pantalla un momento (no al pasar de largo
    // haciendo scroll), así no se calcula lo que nadie va a leer.
    observador = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (e.isIntersecting) {
            enPantalla.add(e.target);
            setTimeout(() => {
              if (enPantalla.has(e.target) && !e.target.dataset.clyarAdaptado) adaptarParrafo(e.target);
            }, 350);
          } else enPantalla.delete(e.target);
        }
      },
      { rootMargin: '150px 0px' }
    );
    ps.forEach((p) => !p.dataset.clyarAdaptado && observador.observe(p));
    return { ok: true, total: ps.length };
  }

  const enPantalla = new Set();
  const esperarVisible = () =>
    document.hidden ? new Promise((r) => document.addEventListener('visibilitychange', r, { once: true, signal: fin.signal })) : null;

  async function adaptarParrafo(p) {
    if (p.dataset.clyarAdaptado || retirado) return;
    p.dataset.clyarAdaptado = 'cargando';
    guardarOriginal(p);
    p.classList.add('clyar-cargando');
    const original = textoLimpio(p);
    await esperarVisible(); // en pestañas ocultas no se calcula nada
    const r = await calcular('simplificar', original, () => enPantalla.has(p) && !retirado);
    p.classList.remove('clyar-cargando');
    if (!r) {
      // ya no estaba en pantalla: se adaptará cuando el usuario vuelva a él
      delete p.dataset.clyarAdaptado;
      if (observador) observador.observe(p);
      return;
    }
    if (!originales.has(p)) return; // se restableció mientras tanto

    p.innerHTML = '';
    const texto = el('span', 'clyar-texto', r.resultado);
    const btn = el('button', 'clyar-ui clyar-ver-original', 'Ver original');
    btn.type = 'button';
    btn.title = 'Cambiar entre el texto adaptado y el original';
    let viendoOriginal = false;
    btn.addEventListener('click', () => {
      viendoOriginal = !viendoOriginal;
      if (viendoOriginal) texto.innerHTML = originales.get(p);
      else texto.textContent = r.resultado;
      btn.textContent = viendoOriginal ? 'Ver adaptado' : 'Ver original';
      p.classList.toggle('clyar-adaptado', !viendoOriginal);
    });
    p.append(texto, btn);
    p.dataset.clyarAdaptado = '1';
    p.dataset.clyarAdaptadoTexto = r.resultado;
    p.classList.add('clyar-adaptado');
    // volver a poner decoraciones que estuvieran activas
    if (document.querySelector('.clyar-kw')) envolverClave([p]);
    // el texto adaptado puede traer de nuevo los emojis del original: también fuera
    if (ajustes && ajustes.iconosFuera) sacarIconosDe(p, parrafos().indexOf(p));
  }

  // ---------------------------------------- Tarea 1: tarjeta sobre la selección
  function bloqueDe(nodo) {
    let e = nodo.nodeType === 1 ? nodo : nodo.parentElement;
    return e.closest('p, li, blockquote, dd, h1, h2, h3, div') || e;
  }

  async function tarjetaSeleccion(tarea, texto, rango) {
    texto = (texto || '').trim();
    const ancla = rango ? bloqueDe(rango.endContainer) : parrafos()[0] || document.body.firstElementChild;
    const t = el('div', 'clyar-ui clyar-tarjeta');
    t.setAttribute('role', 'region');
    t.setAttribute('aria-label', tarea === 'resumir' ? 'Resumen de CLYAR' : 'Texto simplificado por CLYAR');
    t.innerHTML = `
      <div class="clyar-tarjeta-cab">
        <span>${tarea === 'resumir' ? '📝 Resumen' : '✨ Texto simplificado'}</span>
      </div>
      <div class="clyar-tarjeta-cuerpo">Procesando…</div>
      <div class="clyar-tarjeta-pie">
        <button type="button" data-a="original">Ver original</button>
        <button type="button" data-a="voz">🔊 Escuchar</button>
        <button type="button" data-a="cerrar">Cerrar ✕</button>
      </div>`;
    ancla.after(t);
    const cuerpo = t.querySelector('.clyar-tarjeta-cuerpo');

    const nPalabras = texto.split(/\s+/).filter(Boolean).length;
    const { minResumir, minSimplificar } = ClyarConfig.seleccion;
    if (nPalabras < (tarea === 'resumir' ? minResumir : minSimplificar)) {
      cuerpo.innerHTML = '';
      cuerpo.append(
        el('p', 'clyar-error', `⚠️ El texto es muy corto para ${tarea === 'resumir' ? 'resumirlo' : 'simplificarlo'}.`),
        el('p', '', `Has seleccionado: «${texto}». Selecciona ${tarea === 'resumir' ? 'un párrafo entero' : 'al menos una frase entera'} y prueba otra vez.`)
      );
      t.querySelector('[data-a="original"]').remove();
      t.querySelector('[data-a="voz"]').remove();
    } else {
      const r = await calcular(tarea, texto);
      const resultado = r.resultado;
      cuerpo.innerHTML = '';
      if (resultado && typeof resultado === 'object') {
        // resumen: idea + puntos + datos importantes (0.4.7: o el aviso de texto corto)
        if (resultado.corto) cuerpo.append(el('p', '', 'Este texto ya es corto: se entiende mejor leyéndolo entero.'));
        if (resultado.idea) cuerpo.append(el('p', 'clyar-res-idea', `💡 ${resultado.idea}`));
        const ul = el('ul');
        (resultado.puntos || []).forEach((x) => ul.append(el('li', '', x)));
        cuerpo.append(ul);
        if (resultado.datos && resultado.datos.length) {
          const d = el('div', 'clyar-datos');
          d.append(el('span', 'clyar-datos-tit', 'Datos importantes:'));
          resultado.datos.forEach((x) => d.append(el('span', 'clyar-chip', x)));
          cuerpo.append(d);
        }
        t.dataset.texto = [resultado.idea, ...(resultado.puntos || [])].join(' ');
      } else {
        cuerpo.append(el('p', '', resultado));
        t.dataset.texto = resultado;
      }
      const orig = el('blockquote', 'clyar-original', texto);
      orig.hidden = true;
      cuerpo.append(orig);
    }

    t.addEventListener('click', (e) => {
      const a = e.target.dataset.a;
      if (a === 'cerrar') t.remove();
      if (a === 'original') {
        const o = t.querySelector('.clyar-original');
        o.hidden = !o.hidden;
        e.target.textContent = o.hidden ? 'Ver original' : 'Ocultar original';
      }
      if (a === 'voz') leer([t.dataset.texto]);
    });
    t.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // (0.4.4) Ya no hay botón flotante al seleccionar texto: la selección se simplifica o resume
  // desde el menú contextual (botón derecho) o desde los botones del panel.

  // ------------------------------------------- Tarea 9: resaltar ideas clave
  async function obtenerClave() {
    if (!palabrasClave) {
      const r = await calcular('ideasClave', textoPagina());
      palabrasClave = (r.resultado || []).map((w) => String(w).toLowerCase().trim()).filter((w) => w.length > 2);
    }
    return palabrasClave;
  }

  function envolverClave(ps) {
    if (!palabrasClave) return;
    ps.forEach((p) => {
      guardarOriginal(p);
      envolver(p, palabrasClave, (w) => el('mark', 'clyar-kw', w));
    });
  }

  async function resaltar(reanalizar = false) {
    const ps = parrafos();
    if (!ps.length) return { ok: false, error: 'Esta página tiene muy poco texto. Abre una noticia o un artículo.' };
    marcarParrafos(ps);
    desenvolver('.clyar-kw');
    if (reanalizar) palabrasClave = null;
    await obtenerClave();
    envolverClave(ps);
    document.documentElement.classList.add('clyar-kw-marcar');
    return { ok: true, palabras: palabrasClave };
  }

  function quitarResaltado() {
    document.documentElement.classList.remove('clyar-kw-marcar');
    if (!ajustes || !(ajustes.typo.enabled && ajustes.typo.boldKeywords)) desenvolver('.clyar-kw');
    soltarMarcasParrafo();
  }

  // ------------------------------------------ Sinónimos y vocabulario difícil
  let tooltip = null;
  async function vocabulario() {
    const ps = parrafos();
    if (!ps.length) return { ok: false, error: 'Esta página tiene muy poco texto. Abre una noticia o un artículo.' };
    marcarParrafos(ps);
    desenvolver('.clyar-vocab');
    const r = await calcular('vocabulario', textoPagina());
    const lista = (r.resultado || []).filter((x) => x && x.palabra);
    ultimoVocab = lista;
    const mapa = new Map(lista.map((x) => [x.palabra.toLowerCase(), x.explicacion]));
    ps.forEach((p) => {
      guardarOriginal(p);
      envolver(p, [...mapa.keys()], (w) => {
        const s = el('span', 'clyar-vocab', w);
        s.tabIndex = 0;
        s.dataset.exp = mapa.get(w.toLowerCase()) || '';
        return s;
      });
    });
    return { ok: true, total: mapa.size };
  }

  // Solo texto: los pictogramas están en su ventana aparte, no dentro del texto
  function mostrarTooltip(span) {
    ocultarTooltip();
    tooltip = el('div', 'clyar-ui clyar-tooltip');
    tooltip.setAttribute('role', 'tooltip');
    tooltip.innerHTML = '<div><strong></strong><p></p><small>Nivel léxico: básico</small></div>';
    tooltip.querySelector('strong').textContent = span.textContent;
    tooltip.querySelector('p').textContent = span.dataset.exp;
    const r = span.getBoundingClientRect();
    tooltip.style.top = `${window.scrollY + r.bottom + 6}px`;
    tooltip.style.left = `${Math.max(8, window.scrollX + r.left - 20)}px`;
    document.body.append(tooltip);
  }
  function ocultarTooltip() {
    if (tooltip) tooltip.remove();
    tooltip = null;
  }
  document.addEventListener('mouseover', (e) => {
    if (retirado) return;
    const s = e.target.closest && e.target.closest('.clyar-vocab');
    if (s) mostrarTooltip(s);
  }, conSenal);
  document.addEventListener('mouseout', (e) => {
    if (retirado) return;
    if (e.target.closest && e.target.closest('.clyar-vocab')) ocultarTooltip();
  }, conSenal);
  document.addEventListener('focusin', (e) => {
    if (retirado) return;
    if (e.target.classList && e.target.classList.contains('clyar-vocab')) mostrarTooltip(e.target);
  }, conSenal);
  document.addEventListener('focusout', (e) => {
    if (retirado) return;
    if (e.target.classList && e.target.classList.contains('clyar-vocab')) ocultarTooltip();
  }, conSenal);

  // ----------------------------------------------------- Pictogramas ARASAAC
  // Los pictogramas ya NO se meten en el texto: se muestran en su propia ventana
  // (pictos/pictos.html). Aquí solo se dan las palabras y se señala dónde están.
  let claveAmplia = null;
  async function obtenerClaveAmplia() {
    if (!claveAmplia) {
      const base = await obtenerClave();
      claveAmplia = [...new Set([...base, ...Mock.ideasClave(textoPagina(), 30)])];
    }
    return claveAmplia;
  }

  async function palabrasParaPictos(density) {
    const ps = parrafos();
    if (!ps.length) return { ok: false, error: 'Esta página tiene muy poco texto. Abre una noticia o un artículo.' };
    const palabras = density === 'todas' ? await obtenerClaveAmplia() : await obtenerClave();
    // lugares y nombres propios (p. ej. «España»: ARASAAC tiene su bandera)
    const yaEsta = new Set(palabras.map((w) => w.toLowerCase()));
    const lugares = Mock.entidades(textoPagina())
      .filter((e) => !/\d/.test(e) && !/^[A-ZÁÉÍÓÚÑ]{2,}$/.test(e) && !yaEsta.has(e.toLowerCase()))
      .slice(0, 20);
    return { ok: true, title: document.title, palabras, lugares, iconos, vocab: ultimoVocab };
  }

  // Baja hasta el primer párrafo que contiene la palabra y lo ilumina un momento
  function resaltarPalabra(palabra) {
    const re = new RegExp(`(^|[^\\p{L}])${escapeRe(palabra)}(?=[^\\p{L}]|$)`, 'iu');
    const ps = parrafos();
    const p = ps.find((x) => re.test(textoLimpio(x)));
    if (!p) return { ok: false };
    if (foco) {
      const k = foco.ps.indexOf(p);
      if (k >= 0) {
        irA(k);
        return { ok: true };
      }
    }
    p.scrollIntoView({ behavior: 'smooth', block: 'center' });
    p.classList.remove('clyar-destello');
    void p.offsetWidth; // reinicia la animación si se pulsa dos veces
    p.classList.add('clyar-destello');
    setTimeout(() => p.classList.remove('clyar-destello'), 1600);
    return { ok: true };
  }

  // ----------------------------------------------------------- Tipografía
  const FUENTES = {
    atkinson: "'Clyar Atkinson', 'Atkinson Hyperlegible', Verdana, sans-serif",
    opendyslexic: "'Clyar OpenDyslexic', 'OpenDyslexic', 'Comic Sans MS', sans-serif",
    verdana: 'Verdana, Tahoma, sans-serif',
    arial: 'Arial, Helvetica, sans-serif'
  };
  const SELECTOR_TEXTO = 'p, li, blockquote, dd, dt, td, th, figcaption, h1, h2, h3, h4, h5, h6, label';

  function estilo(id, css) {
    let s = document.getElementById(id);
    if (css === null) return s && s.remove();
    if (!s) {
      s = el('style');
      s.id = id;
      (document.head || document.documentElement).append(s);
    }
    s.textContent = css;
  }

  function cargarFuentes() {
    if (document.getElementById('clyar-fuentes')) return;
    estilo(
      'clyar-fuentes',
      `@font-face{font-family:'Clyar Atkinson';src:url('${chrome.runtime.getURL('fonts/AtkinsonHyperlegible-Regular.ttf')}')}
       @font-face{font-family:'Clyar OpenDyslexic';src:url('${chrome.runtime.getURL('fonts/OpenDyslexic-Regular.otf')}')}`
    );
  }

  // Estilo en línea del autor: CLYAR solo añade propiedades (tamaño de letra, variables --clyar-*).
  // Al tocar style, el navegador reescribe el atributo entero en su forma normalizada
  // («color:#ff4d5e» → «color: rgb(255, 77, 94);»). Se guarda el texto original y, al quitar lo
  // de CLYAR, si lo que queda equivale al original, se devuelve tal cual (la página queda idéntica).
  // Si la web cambió su estilo entretanto, se respeta el suyo.
  // Varias funciones pueden tocar el mismo elemento (tamaño de letra y colores de la web): se lleva
  // la cuenta de qué propiedades de CLYAR siguen puestas y el original solo se devuelve cuando ya
  // no queda ninguna (antes, la primera en quitarse borraba el original y la segunda no podía devolverlo).
  const estiloOriginal = new WeakMap(); // elemento -> { orig: texto del atributo o null, props: Set }
  let normalizador = null;
  function tomarEstilo(e, prop) {
    let r = estiloOriginal.get(e);
    if (!r) estiloOriginal.set(e, (r = { orig: e.getAttribute('style'), props: new Set() }));
    r.props.add(prop);
  }
  function soltarEstilo(e, prop) {
    // Chrome escribe en el atributo style los cambios hechos por CSSOM (setProperty/removeProperty)
    // más tarde, al siguiente acceso. Si se quita el atributo antes, esa escritura pendiente vuelve
    // a crear style="". Leerlo aquí la fuerza ahora (comprobado con Chrome 158).
    void e.getAttribute('style');
    const r = estiloOriginal.get(e);
    if (r) {
      r.props.delete(prop);
      if (r.props.size) return; // otra función de CLYAR sigue usando el atributo
      estiloOriginal.delete(e);
      normalizador = normalizador || document.createElement('div');
      normalizador.setAttribute('style', r.orig || '');
      // (0.4.8) Mismas declaraciones aunque en otro orden: al devolver el tamaño de letra en línea,
      // font-size pasa al final y cssText ya no coincidía (Wikipedia: «text-align:left;font-size: 92%;
      // width: 37%» volvía reescrito al desactivar)
      const firma = (st) => [...st].map((p) => `${p}:${st.getPropertyValue(p)}!${st.getPropertyPriority(p)}`).sort().join(';');
      if (firma(e.style) === firma(normalizador.style)) {
        if (r.orig === null) e.removeAttribute('style');
        else e.setAttribute('style', r.orig);
        return;
      }
    }
    if (!e.getAttribute('style')) e.removeAttribute('style');
  }
  function quitarTamanos() {
    document.querySelectorAll('[data-clyar-fs]').forEach((e) => {
      e.style.removeProperty('font-size');
      if (e.dataset.clyarFsInline) e.style.fontSize = e.dataset.clyarFsInline;
      soltarEstilo(e, 'font-size');
      delete e.dataset.clyarFs;
      delete e.dataset.clyarFsInline;
    });
  }

  // Claves de lo último aplicado: si un ajuste no cambia, no se vuelve a calcular
  let claveTypo = '';
  let claveContraste = '';
  let claveVisual = '';
  let claveCalma = '';
  function olvidarClaves() {
    claveTypo = claveContraste = claveVisual = claveCalma = claveIconos = '';
  }

  // Ajuste al ancho (0.4.6): párrafos de lectura cuyo aumento se recorta en ventanas estrechas
  const PARRAFO_AJUSTABLE = /^(P|LI|BLOCKQUOTE|DD)$/;
  // Al cambiar el ancho de la ventana se vuelve a calcular el tamaño (solo si hay aumento)
  let anchoVentana = window.innerWidth;
  let esperaAncho = 0;
  window.addEventListener('resize', () => {
    if (retirado || !ajustes || !ajustes.active || !ajustes.typo || !ajustes.typo.enabled || ajustes.typo.size === 100) return;
    if (window.innerWidth === anchoVentana) return; // solo cambia la altura (barra del navegador…)
    clearTimeout(esperaAncho);
    const aa = (globalThis.ClyarConfig && ClyarConfig.estilos && ClyarConfig.estilos.ajusteAncho) || {};
    esperaAncho = setTimeout(() => {
      if (retirado || !ajustes || !ajustes.active) return;
      anchoVentana = window.innerWidth;
      claveTypo = '';
      try {
        aplicarTipografia();
      } catch (e) {
        console.warn('CLYAR: no se pudo ajustar la letra al ancho', e);
      }
    }, aa.esperaMs || 250);
  }, conSenal);

  function aplicarTipografia() {
    const t = ajustes.typo;
    const clave = JSON.stringify(t);
    if (clave === claveTypo) return;
    claveTypo = clave;
    const html = document.documentElement;
    // tamaño: se escala cada bloque de texto respecto a su tamaño original
    quitarTamanos();
    if (!t.enabled) {
      html.classList.remove('clyar-typo');
      estilo('clyar-typo-estilo', null);
      html.classList.remove('clyar-kw-negrita');
      if (!html.classList.contains('clyar-kw-marcar')) desenvolver('.clyar-kw');
      return;
    }
    cargarFuentes();
    html.classList.add('clyar-typo');
    const fuente = FUENTES[t.font];
    estilo(
      'clyar-typo-estilo',
      `html.clyar-typo :is(${SELECTOR_TEXTO}):not(.clyar-ui):not(.clyar-ui *) {
        ${fuente ? `font-family: ${fuente} !important;` : ''}
        line-height: ${t.lineHeight} !important;
        ${t.spacing ? 'letter-spacing: 0.08em !important; word-spacing: 0.16em !important;' : ''}
        ${t.align === 'izquierda' ? 'text-align: left !important; hyphens: manual !important; font-style: normal !important; max-width: 70ch;' : ''}
      }
      ${t.weight && t.weight !== 'normal' ? `html.clyar-typo :is(p, li, blockquote, dd, dt, td, th, figcaption, label, span, a):not(.clyar-ui):not(.clyar-ui *) { font-weight: ${t.weight === 'negrita' ? 700 : 600} !important; }` : ''}`
    );
    if (t.size !== 100) {
      const cajas = [...raiz().querySelectorAll(SELECTOR_TEXTO)].filter((e) => !e.closest('.clyar-ui') && !e.parentElement.closest(SELECTOR_TEXTO));
      // Ajuste al ancho (0.4.6): solo en los párrafos, nunca por debajo del tamaño original
      const aa = (globalThis.ClyarConfig && ClyarConfig.estilos && ClyarConfig.estilos.ajusteAncho) || {};
      const ajustar = t.size > 100 && aa.activo !== false && t.ajusteAncho !== false;
      const porLinea = (aa.palabrasLinea || 8) * (aa.anchoPalabraEm || 3.6);
      // fase 1: leer todos los tamaños y anchos (un solo cálculo de estilos)
      const tamanos = cajas.map((e) => parseFloat(getComputedStyle(e).fontSize));
      const anchos = cajas.map((e) => (ajustar && PARRAFO_AJUSTABLE.test(e.tagName) ? e.clientWidth : 0));
      // fase 2: escribir todos los tamaños nuevos
      cajas.forEach((e, k) => {
        const actual = tamanos[k];
        let nuevo = (actual * t.size) / 100;
        if (anchos[k] > 0) nuevo = Math.max(actual, Math.min(nuevo, anchos[k] / porLinea));
        e.dataset.clyarFs = actual;
        e.dataset.clyarFsInline = e.style.fontSize || '';
        tomarEstilo(e, 'font-size');
        e.style.setProperty('font-size', `${nuevo}px`, 'important');
      });
    }
    html.classList.toggle('clyar-kw-negrita', !!t.boldKeywords);
    // (0.4.6) Al apagar «Negrita en palabras clave» se quitan también sus marcas (si no las usa el resaltado)
    if (!t.boldKeywords && !html.classList.contains('clyar-kw-marcar') && document.querySelector('.clyar-kw')) {
      desenvolver('.clyar-kw');
      soltarMarcasParrafo();
    }
    if (t.boldKeywords && !document.querySelector('.clyar-kw')) {
      obtenerClave().then(() => {
        const ps = parrafos();
        marcarParrafos(ps);
        envolverClave(ps);
      });
    }
  }

  // --------------------------------------------------------- Alto contraste
  // Zonas de foto y vídeo: el contraste NO les pinta fondo. Si no, las capas transparentes
  // que los reproductores ponen encima de la imagen se volvían opacas y la tapaban.
  const ZONA_MEDIO = 'figure, picture, video, [class*="player"], [class*="Player"], [class*="__media"], [class*="video-"]';
  let observadorMedios = null;
  function marcarMedios(raizBusqueda) {
    if (!raizBusqueda || !raizBusqueda.querySelectorAll) return;
    const zonas = [...raizBusqueda.querySelectorAll(ZONA_MEDIO)];
    if (raizBusqueda.matches && raizBusqueda.matches(ZONA_MEDIO)) zonas.push(raizBusqueda);
    for (const z of zonas) {
      if (z.closest('.clyar-ui')) continue;
      [z, ...z.querySelectorAll('*')].forEach((e) => {
        // los pies de foto sí se colorean (son texto)
        if (!e.closest('figcaption')) e.classList.add('clyar-medio');
      });
    }
  }
  function vigilarMedios() {
    if (observadorMedios) return;
    let pendientes = [];
    let temporizador = null;
    observadorMedios = new MutationObserver((cambios) => {
      for (const c of cambios) for (const n of c.addedNodes) if (n.nodeType === 1) pendientes.push(n);
      if (temporizador || !pendientes.length) return;
      temporizador = setTimeout(() => {
        if (retirado || !observadorMedios) return;
        const lote = pendientes;
        pendientes = [];
        temporizador = null;
        lote.forEach((n) => {
          if (!n.isConnected) return;
          // nodos nuevos dentro de una zona de medio ya marcada, o zonas nuevas
          if (n.parentElement && n.parentElement.closest('.clyar-medio')) [n, ...n.querySelectorAll('*')].forEach((e) => e.classList.add('clyar-medio'));
          else marcarMedios(n);
          // capas sobre fotos: se mira desde la tarjeta (la capa puede llegar antes o después que la foto)
          marcarCapas(n.parentElement && n.parentElement !== document.body ? n.parentElement : n);
          marcarLogos(n);
          marcarIconosMascara(n);
          marcarIconosBarras(n);
          marcarVelos(n);
          marcarPasantes(n);
          marcarTarjetas(n.parentElement && n.parentElement !== document.body ? n.parentElement : n);
        });
        if (lote.length) marcarEnlacesTexto();
        if (cw) lote.forEach((n) => n.isConnected && observarColores(n));
      }, 400);
    });
    observadorMedios.observe(document.body, { childList: true, subtree: true });
  }
  function desmarcarMedios() {
    if (observadorMedios) observadorMedios.disconnect();
    observadorMedios = null;
    quitarClase('clyar-medio');
    quitarClase('clyar-capa');
    quitarClase('clyar-velo-web');
    quitarClase('clyar-pasante');
    quitarClase('clyar-icono-mascara');
    quitarClase('clyar-icono-barras');
    quitarPlacas();
    quitarTarjetas();
    quitarColoresWeb();
  }
  function quitarClase(clase) {
    document.querySelectorAll(`.${clase}`).forEach((e) => {
      e.classList.remove(clase);
      if (!e.classList.length) e.removeAttribute('class');
    });
  }

  // Capas encima de fotos. Muchas webs ponen un enlace transparente con position:absolute que
  // cubre toda la tarjeta (marca.com: a.ue-c-cover-content__link-whole-content, z-index 2). Si el
  // tema le pinta el fondo, tapa la foto: era la imagen «perdida» de la columna lateral de Marca.
  // Estas capas se marcan con .clyar-capa y conservan los colores de la web.
  const MEDIO_CAPA = 'img, picture, video, canvas, [style*="background-image"]';
  function marcarCapas(raizBusqueda) {
    if (!opcion('respetarCapas') || !raizBusqueda || !raizBusqueda.querySelectorAll) return;
    const medios = [...raizBusqueda.querySelectorAll(MEDIO_CAPA)];
    if (raizBusqueda.matches && raizBusqueda.matches(MEDIO_CAPA)) medios.push(raizBusqueda);
    const vistas = new Set();
    for (const m of medios.slice(0, 600)) {
      if (m.closest('.clyar-ui')) continue;
      const rm = m.getBoundingClientRect();
      const area = rm.width * rm.height;
      if (rm.width < 60 || rm.height < 40) continue;
      // La "tarjeta": hasta 4 niveles por encima, mientras no sea mucho mayor que la foto
      let tarjeta = m.parentElement;
      for (let i = 0; i < 4 && tarjeta && tarjeta !== document.body; i++, tarjeta = tarjeta.parentElement) {
        const rt = tarjeta.getBoundingClientRect();
        if (rt.width * rt.height > area * 8) break;
        if (vistas.has(tarjeta)) continue;
        vistas.add(tarjeta);
        for (const c of tarjeta.querySelectorAll('a, div, span, button, i')) {
          if (c === m || c.contains(m) || c.classList.contains('clyar-capa') || c.closest('.clyar-ui')) continue;
          const pos = getComputedStyle(c).position;
          if (pos !== 'absolute' && pos !== 'fixed') continue;
          const rc = c.getBoundingClientRect();
          const ix = Math.max(0, Math.min(rc.right, rm.right) - Math.max(rc.left, rm.left));
          const iy = Math.max(0, Math.min(rc.bottom, rm.bottom) - Math.max(rc.top, rm.top));
          // cubre al menos la mitad de la foto y no es un contenedor enorme
          if (ix * iy >= area * 0.5 && rc.width * rc.height <= area * 4) c.classList.add('clyar-capa');
        }
      }
    }
  }

  // Velos de la web: capas modales (fijas, o absolutas con z-index alto) que cubren media pantalla o más (fondo semitransparente de los
  // avisos de cookies y ventanas modales; en marca.com, .popup-disagreed-cookies con rgba(0,0,0,.6)).
  // Pintadas con el fondo del tema se vuelven opacas y tapan toda la página. Solo el velo se queda
  // sin pintar (.clyar-velo-web); lo que lleva dentro sí recibe el tema.
  // Capas «pasantes»: posicionadas (fixed/absolute) y con pointer-events:none. La web las deja
  // transparentes a propósito para que se vea y se pueda pulsar lo de debajo. En marca.com,
  // div.ue-l-ns__dim--over (la franja de etiquetas «Resultados», «Radio MARCA»…) ocupa toda la
  // cabecera: con el fondo del tema tapaba el logo y el botón de menú (pasaba ya en la 0.4.2).
  // Ni ellas ni lo que llevan dentro reciben fondo; el texto sí toma los colores del tema.
  function marcarPasantes(raizBusqueda) {
    if (!opcion('respetarCapas') || !raizBusqueda || !raizBusqueda.querySelectorAll) return;
    const lista = [...raizBusqueda.querySelectorAll('div, section, aside, nav, header, ul, span')].slice(0, 4000);
    if (raizBusqueda.matches && raizBusqueda.matches('div, section, aside, nav, header, ul, span')) lista.push(raizBusqueda);
    for (const e of lista) {
      if (e.closest('.clyar-pasante, .clyar-ui')) continue;
      const r = e.getBoundingClientRect();
      if (r.width < 60 || r.height < 16) continue; // primero lo barato
      const cs = getComputedStyle(e);
      if (cs.pointerEvents === 'none' && (cs.position === 'fixed' || cs.position === 'absolute')) e.classList.add('clyar-pasante');
    }
  }
  function marcarVelos(raizBusqueda) {
    if (!opcion('respetarCapas') || !raizBusqueda || !raizBusqueda.querySelectorAll) return;
    const minimo = innerWidth * innerHeight * 0.5;
    const lista = [...raizBusqueda.querySelectorAll('div, section, aside, span, a')].slice(0, 4000);
    if (raizBusqueda.matches && raizBusqueda.matches('div, section, aside, span, a')) lista.push(raizBusqueda);
    // Un velo puede estar ya en la página pero oculto (marca.com lo muestra más tarde cambiando una
    // clase): entonces mide 0×0 y se reconoce por su CSS, fijo y estirado a toda la pantalla.
    // capa modal: fija, o absoluta por encima de todo (marca.com: absolute, inset 0, z-index 99999)
    const modal = (cs) => cs.position === 'fixed' || (cs.position === 'absolute' && Number(cs.zIndex) >= 100);
    const total = (v, desde, hasta) => v === '100%' || v === '100vw' || v === '100vh' || (desde === '0px' && hasta === '0px');
    for (const e of lista) {
      if (e.classList.contains('clyar-velo-web') || e.closest('.clyar-ui')) continue;
      const r = e.getBoundingClientRect();
      if (r.width || r.height) {
        if (r.width * r.height < minimo) continue; // primero lo barato: casi nada es tan grande
        if (modal(getComputedStyle(e))) e.classList.add('clyar-velo-web');
        continue;
      }
      const cs = getComputedStyle(e);
      if (modal(cs) && total(cs.width, cs.left, cs.right) && total(cs.height, cs.top, cs.bottom)) e.classList.add('clyar-velo-web');
    }
  }

  // ------------------------------------------------------ Tarjetas de noticia relacionada
  // Foto + titular enlazado en una zona de contenido relacionado (columna lateral, «te puede
  // interesar»…) → recuadro con los colores del tema. Detección prudente: ante la duda, no se enmarca.
  // marca.com (Unidad Editorial): aside.ue-c-cover-content[data-mrf-recirculation] en la columna
  // secundaria, con un enlace transparente que cubre toda la tarjeta. El mismo patrón llena la portada
  // de elmundo.es (article.ue-c-cover-content): ahí NO es contenido relacionado y no se toca.
  const ZONA_RELACIONADA = 'aside, [role="complementary"], .ue-l-article__secondary-column, [class*="related"], [class*="relacionad"], [class*="recirc"], [class*="mas-leido"], [class*="te-puede"], [id*="related"], [id*="relacionad"]';
  // Recomendaciones patrocinadas y zonas de navegación: no son «noticias relacionadas»
  const NO_RELACIONADA = '[class*="trc_"], [id*="taboola"], [class*="taboola"], [class*="OUTBRAIN"], [class*="outbrain"], .clyar-anuncio-oculto, .clyar-anuncio-invisible, nav, header, footer, form, .clyar-ui, .clyar-velo-web';
  // Dentro de una tarjeta sí puede haber header (marca.com: header.ue-c-cover-content__headline-group);
  // lo que no puede haber es publicidad ni recomendaciones patrocinadas
  const NO_DENTRO_TARJETA = '[class*="trc_"], [id*="taboola"], [class*="taboola"], [class*="OUTBRAIN"], [class*="outbrain"], .clyar-anuncio-oculto, .clyar-anuncio-invisible, .clyar-ui, form, nav';
  const MEDIO_TARJETA = 'img, picture, [style*="background-image"]';
  const NUNCA_TARJETA = new Set(['HTML', 'BODY', 'MAIN', 'ARTICLE']);
  const tieneLetras = (s) => /\p{L}/u.test(s || '');
  function esTitular(a) {
    const t = a.textContent.trim().length;
    return (t >= 25 && t <= 200) || !!a.closest('h2, h3, h4');
  }
  function fotoGrande(m) {
    const r = m.getBoundingClientRect();
    return r.width >= 60 && r.height >= 40 ? r : null;
  }
  function tarjetaValida(t, rm, zona) {
    if (!t || NUNCA_TARJETA.has(t.tagName) || t.closest(NO_RELACIONADA) || t.closest('.clyar-tarjeta-noticia')) return false;
    // (un figure sí puede ir dentro: las tarjetas de marca.com llevan la foto en figure.ue-c-cover-content__figure)
    if (t.querySelector('.clyar-tarjeta-noticia, video, iframe, ' + NO_DENTRO_TARJETA)) return false;
    const rt = t.getBoundingClientRect();
    if (rt.width > innerWidth * 0.5 || rt.width * rt.height > rm.width * rm.height * 6) return false;
    // una sola foto: si hay varias, es una lista o un bloque de portada, no una tarjeta
    if ([...t.querySelectorAll(MEDIO_TARJETA)].filter(fotoGrande).length > 1) return false;
    // VETO: texto de artículo dentro
    if ([...t.querySelectorAll('p')].some((p) => !p.matches('[class*="headline"]') && textoLimpio(p).length > 120)) return false;
    return t === zona ? t.matches('.ue-c-cover-content') : true;
  }
  function marcarTarjetas(raizBusqueda) {
    if (!opcionUsuario('tarjetasNoticia', 'tarjetas') || !tokensActuales || !raizBusqueda || !raizBusqueda.querySelectorAll) return;
    const medios = [...raizBusqueda.querySelectorAll(MEDIO_TARJETA)];
    if (raizBusqueda.matches && raizBusqueda.matches(MEDIO_TARJETA)) medios.push(raizBusqueda);
    const nuevas = [];
    for (const m of medios.slice(0, 400)) {
      const zona = m.closest(ZONA_RELACIONADA);
      if (!zona || m.closest('.clyar-tarjeta-noticia') || m.closest(NO_RELACIONADA)) continue;
      const rm = fotoGrande(m);
      if (!rm) {
        // foto con carga diferida: se vuelve a mirar cuando llegue
        if (m.tagName === 'IMG' && !m.complete) m.addEventListener('load', () => marcarTarjetas(m.parentElement || m), { once: true });
        continue;
      }
      let tarjeta = null;
      const ue = m.closest('.ue-c-cover-content');
      if (ue && zona.contains(ue) && ue.querySelector('a.ue-c-cover-content__link-whole-content, [class*="headline"] a, a[href]')) tarjeta = ue;
      else {
        // genérico: el antecesor más cercano (hasta 5 niveles, sin salir de la zona) con un titular enlazado
        let t = m.parentElement;
        for (let i = 0; i < 5 && t && t !== zona.parentElement; i++, t = t.parentElement) {
          if ([...t.querySelectorAll('a[href]')].some(esTitular)) {
            tarjeta = t;
            break;
          }
        }
      }
      if (!tarjetaValida(tarjeta, rm, zona)) continue;
      enmarcar(tarjeta);
      nuevas.push(tarjeta);
    }
    // El recuadro sobresale 7 px por fuera. Si la tarjeta tiene un vecino a menos de 14 px (lista de
    // noticias pegadas), el borde se dibuja por dentro para no pisarlo.
    for (const t of nuevas) {
      const r = t.getBoundingClientRect();
      const cerca = [t.previousElementSibling, t.nextElementSibling].some((v) => {
        if (!v || !v.getClientRects().length) return false;
        const rv = v.getBoundingClientRect();
        return Math.max(rv.top - r.bottom, r.top - rv.bottom) < 14;
      });
      if (cerca) t.classList.add('clyar-tarjeta-junta');
    }
  }
  function enmarcar(t) {
    // Se guarda lo que había para devolverlo al quitar el recuadro
    t.dataset.clyarTarjeta = JSON.stringify({ role: t.getAttribute('role'), label: t.getAttribute('aria-label') });
    t.classList.add('clyar-tarjeta-noticia');
    if (!t.hasAttribute('role')) t.setAttribute('role', 'group');
    // marca.com pone aria-label="." (sin letras): no sirve, se sustituye
    if (!tieneLetras(t.getAttribute('aria-label'))) t.setAttribute('aria-label', 'Noticia relacionada');
    // Etiqueta visible (opcional): necesita que la tarjeta sea contenedor de posición. Si es estática,
    // solo se le pone relative cuando no tiene nada posicionado dentro (así no se mueve nada).
    if (opcion('etiquetaTarjetaVisible')) {
      const pos = getComputedStyle(t).position;
      const libre = pos !== 'static' || ![...t.querySelectorAll('*')].some((e) => /absolute|fixed/.test(getComputedStyle(e).position));
      if (libre) t.classList.add('clyar-tarjeta-etiqueta');
      if (pos === 'static' && libre) t.classList.add('clyar-tarjeta-rel');
    }
  }
  function quitarTarjetas() {
    document.querySelectorAll('[data-clyar-tarjeta]').forEach((t) => {
      let antes = {};
      try {
        antes = JSON.parse(t.dataset.clyarTarjeta);
      } catch (e) {
        /* dato roto: se quitan solo las marcas */
      }
      for (const [attr, v] of [['role', antes.role], ['aria-label', antes.label]]) {
        if (v === null || v === undefined) t.removeAttribute(attr);
        else t.setAttribute(attr, v);
      }
      t.classList.remove('clyar-tarjeta-noticia', 'clyar-tarjeta-etiqueta', 'clyar-tarjeta-rel', 'clyar-tarjeta-junta');
      if (!t.classList.length) t.removeAttribute('class');
      delete t.dataset.clyarTarjeta;
    });
  }

  // ------------------------------------------ Colores de la web adaptados al tema
  // El tema pinta todo el texto con su color: el rojo de una marca, el verde de «correcto» o el
  // azul de una etiqueta se perdían. Con esta función, cada color CROMÁTICO de la web (texto,
  // enlaces, bordes, relleno y trazo de SVG en línea) se conserva con su matiz y solo se aclara u
  // oscurece hasta el contraste mínimo frente al fondo que tiene detrás (lib/colores.js, OKLCH).
  // Los grises y negros siguen tomando el texto del tema.
  //  · Color original: el tema lo tapa con !important. Se lee UNA vez, justo antes de poner el
  //    tema (los estilos ya están calculados: solo es leer), con las mínimas lecturas por elemento,
  //    y se guarda; sirve también al cambiar de tema. Los nodos que llegan después se leen
  //    marcando solo ese nodo con .clyar-sin-tema (el tema no se le aplica): invalidación local.
  //    Si su color viene heredado, vale el original del antecesor más cercano ya leído.
  //    (Antes se apagaba la hoja del tema en cada lote: en marca.com cada lote recalculaba los
  //    estilos de toda la página dos veces, lotes de 70-130 ms. Medido con CDP.)
  //  · Se aplica solo a lo visible o cercano (IntersectionObserver), por lotes en tiempo libre
  //    (requestIdleCallback), con tope de elementos y de tiempo total, y memoria por (color, fondo).
  //  · Reversible: variables --clyar-cw* en el estilo del elemento + clase; quitarColoresWeb() lo
  //    deshace y devuelve el atributo style del autor tal cual.
  // NO se puede ajustar: degradados e imágenes de fondo (se deja el color del tema), variables CSS
  // sin resolver, canvas, iframes y contenido de otro origen, imágenes (llevan placa) y
  // ::before/::after con color propio.
  let cw = null;
  const colorOriginal = new WeakMap(); // elemento -> colores de la web (sin el tema)
  const coloresWebActivo = () => !!globalThis.ClyarColores && opcionUsuario('adaptarColoresWeb', 'coloresWeb');
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const CW_FORMAS = 'path, rect, circle, ellipse, polygon, polyline, line, text';
  // Se excluyen al procesar (closest)…
  const CW_NO = '.clyar-ui, .clyar-medio, .clyar-capa, .clyar-kw, .clyar-vocab, .clyar-enlace-texto, script, style, noscript, template, iframe, canvas, img, video';
  // …y estas ramas ni se recorren al buscar
  const CW_PODAR = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'IFRAME', 'CANVAS', 'VIDEO', 'IMG', 'PICTURE', 'OBJECT', 'EMBED']);
  const CW_CONTROLES = 'a[href], button, input, select, textarea';
  // Contenedores que suelen llevar un borde de marca (la raya roja bajo una cabecera…): de ellos
  // solo se ajusta el borde
  const CW_BORDES = 'hr, header, footer, section, nav, aside, article, li, td, th, fieldset, blockquote';
  const CW_EXTRA = `${CW_BORDES}, button, input, select, textarea, svg ${CW_FORMAS.split(', ').join(', svg ')}`;
  const CW_CLASES = ['clyar-cw', 'clyar-cw-borde', 'clyar-cw-fill', 'clyar-cw-stroke', 'clyar-cw-fl'];
  const CW_VARS = ['--clyar-cw', '--clyar-cw-borde', '--clyar-cw-fill', '--clyar-cw-stroke', '--clyar-cw-fl'];
  // Letras capitulares (0.4.6): el color propio del ::first-letter de la web (p. ej. el #000 de
  // Marca). El tema no pinta los pseudoelementos: una capitular negra se quedaba invisible sobre un
  // tema oscuro, ocupando su hueco. Solo los bloques de texto que pueden llevar capitular.
  const CW_CAPITULAR = 'p, li, blockquote, dd, dt, figcaption, h1, h2, h3, h4, h5, h6';
  const capitularOriginal = new WeakMap(); // elemento -> color de su ::first-letter (si es distinto del suyo)
  function confColores() {
    const c = (globalThis.ClyarConfig && ClyarConfig.estilos && ClyarConfig.estilos.coloresWeb) || {};
    return { maxElementos: c.maxElementos || 1500, loteMs: c.loteMs || 8, margen: c.margenViewport || '600px', topeMs: c.topeMsTotal || 250, maxObservados: c.maxObservados || 6000 };
  }
  // Candidatos: elementos con texto propio (los padres de los nodos de texto), controles,
  // contenedores con borde y formas de SVG en línea. Devuelve Map elemento -> tiene texto propio.
  function candidatosColores(raizBusqueda, max, vistos) {
    const res = new Map();
    const anadir = (e, texto) => {
      if (!e || (vistos && vistos.has(e)) || (e.namespaceURI === SVG_NS && e.tagName.toLowerCase() === 'svg')) return;
      if (res.size < max || res.has(e)) res.set(e, texto || res.get(e) || false);
    };
    if (raizBusqueda.nodeType === 3) {
      anadir(raizBusqueda.parentElement, true);
      return res;
    }
    if (raizBusqueda.nodeType !== 1 || raizBusqueda.closest('.clyar-ui')) return res;
    const w = document.createTreeWalker(raizBusqueda, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => {
        if (n.nodeType === 3) return n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
        return CW_PODAR.has(n.tagName) || (n.classList && n.classList.contains('clyar-ui')) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP;
      }
    });
    for (let t = w.nextNode(); t && res.size < max; t = w.nextNode()) anadir(t.parentElement, true);
    raizBusqueda.querySelectorAll(CW_EXTRA).forEach((e) => anadir(e, false));
    if (raizBusqueda.matches && raizBusqueda.matches(CW_EXTRA)) anadir(raizBusqueda, false);
    return res;
  }
  // Lecturas mínimas: cada propiedad leída de getComputedStyle cuesta
  function leerColor(e, texto) {
    const cs = getComputedStyle(e);
    const esForma = e.namespaceURI === SVG_NS;
    const o = { color: null, borde: null, fill: null, stroke: null, grande: false };
    if (esForma) {
      o.fill = cs.fill;
      o.stroke = cs.stroke;
    } else if (texto || e.matches(CW_CONTROLES)) {
      o.color = cs.color;
      const fs = parseFloat(cs.fontSize);
      o.grande = fs >= 24 || (fs >= 18.66 && Number(cs.fontWeight) >= 700);
    }
    const bs = cs.borderStyle;
    if (bs && bs !== 'none') {
      const lado = ['Top', 'Right', 'Bottom', 'Left'].find((l) => parseFloat(cs[`border${l}Width`]) > 0 && cs[`border${l}Style`] !== 'none');
      if (lado) o.borde = cs[`border${lado}Color`];
    }
    return o;
  }
  // Foto de los colores originales, sin tema: se llama desde aplicarContraste antes de escribir la
  // hoja del tema (una sola tarea; en marca.com, unos 15-25 ms)
  let fotoPrevia = null;
  function fotoColores() {
    if (!globalThis.ClyarColores || !opcion('adaptarColoresWeb')) return;
    const t0 = performance.now();
    let n = 0;
    for (const [e, texto] of candidatosColores(document.body, confColores().maxObservados)) {
      if (colorOriginal.has(e)) continue;
      colorOriginal.set(e, leerColor(e, texto));
      n++;
    }
    leerCapitulares(document.body);
    fotoPrevia = { ms: performance.now() - t0, n };
  }
  // Color propio del ::first-letter, leído sin el tema (antes de escribir su hoja). Devuelve los
  // elementos que lo tienen.
  function leerCapitulares(raizBusqueda) {
    const res = [];
    const lista = raizBusqueda.querySelectorAll(CW_CAPITULAR);
    const max = confColores().maxObservados;
    for (let i = 0; i < lista.length && i < max; i++) {
      const e = lista[i];
      if (capitularOriginal.has(e)) {
        if (capitularOriginal.get(e)) res.push(e);
        continue;
      }
      if (e.closest(CW_NO)) continue;
      const fl = getComputedStyle(e, '::first-letter').color;
      const propio = fl !== getComputedStyle(e).color ? fl : null;
      capitularOriginal.set(e, propio);
      if (propio) res.push(e);
    }
    return res;
  }
  // Se llama desde aplicarContraste después de fotoColores y ANTES de escribir la hoja del tema
  function iniciarColoresWeb(k) {
    quitarColoresWeb();
    if (!coloresWebActivo()) return;
    const t0 = performance.now();
    const conf = confColores();
    const candidatos = candidatosColores(document.body, conf.maxObservados);
    const faltan = [...candidatos].filter(([e]) => !colorOriginal.has(e));
    const tBusqueda = performance.now() - t0;
    let tapado = 0; // nodos leídos quitándoles el tema a ellos solos (ya no se aparta la hoja entera)
    let tRecalculo = 0;
    if (faltan.length) {
      // (medida aparte: el recálculo de estilos que ya estaba pendiente, p. ej. por el tamaño de letra)
      const r0 = performance.now();
      void getComputedStyle(document.body).color;
      tRecalculo = performance.now() - r0;
      const hoja = document.getElementById('clyar-contraste-estilo');
      if (hoja && !hoja.disabled && hoja.textContent) {
        // El tema ya estaba puesto (cambio de tema o «Adaptar colores» encendido en caliente): los
        // colores que aún no se conocen se leen quitando el tema SOLO a esos nodos (.clyar-sin-tema),
        // como los nodos tardíos. Desde la 0.4.4 ya no se desactiva la hoja del tema entera.
        // La primera vez (lo normal al aplicar a petición) aún no hay tema y se leen tal cual.
        const lista = faltan.map(([e, texto]) => {
          if (texto) e.__clyarTexto = true;
          return e;
        });
        leerSinTema(lista, k);
        tapado = lista.length;
      } else {
        faltan.forEach(([e, texto]) => colorOriginal.set(e, leerColor(e, texto)));
      }
    }
    const foto = performance.now() - t0;
    cw = { k, conf, cola: new Set(), vistos: new WeakSet(), observados: 0, n: 0, ms: foto, foto, tBusqueda, tRecalculo, leidos: faltan.length, tapado, tardios: 0, lotes: 0, ajustados: 0, loteMax: 0, tamLote: 80, tamTardios: 10, programado: false, agotado: false, registro: [] };
    cw.io = new IntersectionObserver((entradas) => {
      if (!cw) return;
      for (const en of entradas) {
        if (!en.isIntersecting) continue;
        cw.cola.add(en.target);
        cw.io.unobserve(en.target);
      }
      programarColores();
    }, { rootMargin: conf.margen });
    for (const e of candidatos.keys()) {
      cw.vistos.add(e);
      cw.observados++;
      cw.io.observe(e);
    }
    // capitulares con color propio (leídas en fotoColores, antes del tema)
    for (const e of document.body.querySelectorAll(CW_CAPITULAR)) {
      if (!capitularOriginal.get(e) || cw.vistos.has(e)) continue;
      cw.vistos.add(e);
      cw.observados++;
      cw.io.observe(e);
    }
  }
  // Nodos nuevos (MutationObserver de vigilarMedios): se vigilan; su color se lee al procesarlos
  function observarColores(raizBusqueda) {
    if (!cw || cw.agotado || !raizBusqueda || cw.observados >= cw.conf.maxObservados) return;
    const t0 = performance.now();
    for (const [e, texto] of candidatosColores(raizBusqueda, cw.conf.maxObservados - cw.observados, cw.vistos)) {
      cw.vistos.add(e);
      cw.observados++;
      if (texto) e.__clyarTexto = true; // propiedad de este mundo aislado: la página no la ve
      cw.io.observe(e);
    }
    cw.ms += performance.now() - t0;
  }
  function programarColores() {
    if (!cw || cw.programado || !cw.cola.size) return;
    cw.programado = true;
    const yo = cw;
    enEspera(() => {
      if (cw !== yo) return;
      cw.programado = false;
      procesarColores();
      programarColores();
    });
  }
  // Fondo efectivo (ya con el tema): el primer antecesor con fondo opaco. null si no se puede ajustar.
  function fondoEfectivo(e, memo) {
    // Un degradado o una imagen de fondo en el elemento o cerca (3 niveles) hace el fondo
    // impredecible: no se ajusta. Hay que mirarlo aparte porque el tema pinta un fondo opaco en
    // todos los elementos y el recorrido de abajo se pararía antes de llegar a la imagen.
    for (let x = e, i = 0; x && x.nodeType === 1 && i < 4; x = x.parentElement, i++) {
      const bi = getComputedStyle(x).backgroundImage;
      if (bi && bi !== 'none') return null;
    }
    const camino = [];
    let res; // undefined: aún no se sabe
    for (let x = e; x && x.nodeType === 1; x = x.parentElement) {
      if (memo.has(x)) {
        res = memo.get(x);
        break;
      }
      camino.push(x);
      const c = ClyarColores.leer(getComputedStyle(x).backgroundColor);
      if (c && c.a >= 0.9) {
        res = ClyarColores.aHex(c.rgb);
        break;
      }
    }
    if (res === undefined) res = cw.k.superficie; // ningún fondo opaco: el del tema
    camino.forEach((x) => memo.set(x, res));
    return res;
  }
  function pistasDe(e) {
    let s = '';
    for (let x = e, i = 0; x && i < 3; x = x.parentElement, i++) {
      s += ' ' + ((x.getAttribute && x.getAttribute('class')) || '') + ' ' + (x.id || '');
      const rol = x.getAttribute && x.getAttribute('role');
      if (rol) s += ' role=' + rol;
      if (x.getAttribute && x.getAttribute('aria-invalid') === 'true') s += ' aria-invalid';
    }
    return s;
  }
  // Nodos que no estaban al poner el tema: se les quita el tema solo a ellos un instante
  function leerTardios(lista) {
    leerSinTema(lista, cw.k);
    cw.tardios += lista.length;
  }
  // Lee el color original de unos nodos con el tema puesto: se les quita el tema solo a ellos
  // (.clyar-sin-tema) y se les devuelve el atributo class tal cual
  function leerSinTema(lista, k) {
    const delTema = new Set([k.texto, k.enlace, k.visitado].map((c) => ClyarColores.aHex(ClyarColores.leer(c).rgb)));
    const clases = lista.map((e) => e.getAttribute('class')); // se devuelven tal cual
    lista.forEach((e) => e.classList.add('clyar-sin-tema'));
    let leidos;
    try {
      leidos = lista.map((e) => leerColor(e, !!e.__clyarTexto));
    } finally {
      lista.forEach((e, i) => (clases[i] === null ? e.removeAttribute('class') : e.setAttribute('class', clases[i])));
    }
    lista.forEach((e, i) => {
      const o = leidos[i];
      // sin regla de color propia, el nodo hereda el color del tema: vale el del antecesor ya leído
      const c = o.color && ClyarColores.leer(o.color);
      if (c && delTema.has(ClyarColores.aHex(c.rgb))) {
        o.color = null;
        for (let x = e.parentElement; x; x = x.parentElement) {
          const p = colorOriginal.get(x);
          if (p && p.color) {
            o.color = p.color;
            break;
          }
        }
      }
      colorOriginal.set(e, o);
    });
  }
  function procesarColores() {
    if (!cw || !cw.cola.size) return;
    if (cw.n >= cw.conf.maxElementos || cw.ms >= cw.conf.topeMs) {
      cw.agotado = true;
      cw.cola.clear();
      cw.io.disconnect();
      ClyarConfig.log && ClyarConfig.log('colores de la web: tope alcanzado', cw.n, Math.round(cw.ms));
      return;
    }
    const t0 = performance.now();
    // Los nodos tardíos cuestan más (hay que quitarles el tema para leerlos): tienen su propio cupo por lote
    const lote = [];
    const tardios = [];
    for (const e of cw.cola) {
      const tardio = !colorOriginal.has(e) && !capitularOriginal.get(e);
      if (tardio && tardios.length >= cw.tamTardios) continue;
      cw.cola.delete(e);
      if (!e.isConnected || e.closest(CW_NO)) continue;
      lote.push(e);
      if (tardio) tardios.push(e);
      if (lote.length >= cw.tamLote) break;
    }
    if (!lote.length) return;
    const tt = performance.now();
    if (tardios.length) {
      leerTardios(tardios);
      const mt = performance.now() - tt;
      cw.tamTardios = Math.max(5, Math.min(30, Math.round(mt > cw.conf.loteMs / 2 ? cw.tamTardios / 2 : cw.tamTardios * 1.25)));
    }
    // fondos (con el tema) y decisión
    const memo = new Map();
    const k = cw.k;
    const tema = ajustes.contrast.theme;
    const cambios = [];
    for (const e of lote) {
      const o = colorOriginal.get(e) || {};
      const inicial = capitularOriginal.get(e);
      if (!(o.color || o.borde || o.fill || o.stroke || inicial)) continue;
      // nada que hacer si ningún color es cromático (lo más habitual: texto gris o negro)
      const crom = (v) => {
        const c = v && ClyarColores.leer(v);
        return c && c.a >= 0.5 && ClyarColores.esCromatico(c.rgb) ? c : null;
      };
      const cc = { color: crom(o.color), borde: crom(o.borde), fill: crom(o.fill), stroke: crom(o.stroke), inicial: crom(inicial) };
      if (!(cc.color || cc.borde || cc.fill || cc.stroke || cc.inicial)) continue;
      const svg = e.namespaceURI === SVG_NS ? e.closest('svg') : null;
      if (svg && /clara|oscura/.test(svg.dataset.clyarPlaca || '')) continue; // el logo ya lleva placa
      const fondo = fondoEfectivo(svg || e, memo);
      if (!fondo) continue; // degradado o imagen de fondo: no se ajusta
      const pistas = pistasDe(e);
      const decidir = (c, minimo) => (c ? ClyarColores.ajustar(c.rgb, fondo, minimo, { acento: k.acento, tipo: ClyarColores.tipoSemantico(pistas, c.rgb), tema }).color : null);
      // la capitular es texto grande: 3:1 (una capitular negra o gris no llega aquí y toma el texto del tema)
      const cambio = { e, color: decidir(cc.color, o.grande ? 3 : 4.5), borde: decidir(cc.borde, 3), fill: decidir(cc.fill, 3), stroke: decidir(cc.stroke, 3), inicial: decidir(cc.inicial, 3) };
      if (cw.registro.length < 300) cw.registro.push({ el: e.tagName + (e.id ? '#' + e.id : ''), orig: o.color || o.fill || o.borde || inicial, fondo, color: cambio.color, fill: cambio.fill, borde: cambio.borde, inicial: cambio.inicial });
      cambios.push(cambio);
    }
    // escribir (todo junto, después de leer)
    for (const c of cambios) {
      tomarEstilo(c.e, 'colores');
      [['color', 0], ['borde', 1], ['fill', 2], ['stroke', 3], ['inicial', 4]].forEach(([p, j]) => {
        if (!c[p]) return;
        c.e.style.setProperty(CW_VARS[j], c[p]);
        c.e.classList.add(CW_CLASES[j]);
      });
    }
    const ms = performance.now() - t0;
    cw.ms += ms;
    cw.n += lote.length;
    cw.lotes++;
    cw.ajustados += cambios.length;
    cw.loteMax = Math.max(cw.loteMax, ms);
    // tamaño del lote adaptado al tiempo que ha costado
    cw.tamLote = Math.max(20, Math.min(200, Math.round(ms > cw.conf.loteMs ? cw.tamLote / 2 : cw.tamLote * 1.5)));
  }
  function quitarColoresWeb() {
    if (cw) {
      cw.io.disconnect();
      cw.cola.clear();
    }
    cw = null;
    document.querySelectorAll(CW_CLASES.map((c) => `.${c}`).join(', ')).forEach((e) => {
      CW_VARS.forEach((v) => e.style.removeProperty(v));
      e.classList.remove(...CW_CLASES);
      if (!e.classList.length) e.removeAttribute('class');
      soltarEstilo(e, 'colores');
    });
  }
  // Medidas para las pruebas (window.__clyar.medidas)
  const r1 = (v) => Math.round(v * 10) / 10;
  const medidasColores = () => (cw ? { fotoPrevia: fotoPrevia && { ms: r1(fotoPrevia.ms), n: fotoPrevia.n }, foto: r1(cw.foto), busqueda: r1(cw.tBusqueda), recalculo: r1(cw.tRecalculo), leidos: cw.leidos, tapado: cw.tapado, tardios: cw.tardios, elementos: cw.n, ajustados: cw.ajustados, lotes: cw.lotes, ms: r1(cw.ms), loteMax: r1(cw.loteMax), observados: cw.observados, agotado: cw.agotado, cola: cw.cola.size, registro: cw.registro } : null);

  // Enlaces del texto del artículo: los únicos con color de enlace y subrayado fijo. Un enlace que
  // ocupa casi todo el párrafo es un titular (lista de noticias), no un enlace dentro del texto.
  function marcarEnlacesTexto() {
    if (!opcion('enlacesLimpios')) return;
    for (const p of parrafos()) {
      const largo = textoLimpio(p).length;
      p.querySelectorAll('a[href]').forEach((a) => {
        if (a.textContent.trim().length < largo * 0.8) a.classList.add('clyar-enlace-texto');
      });
    }
  }

  // --------------------------------------- Placa de contraste para logos transparentes
  // Un logo oscuro con fondo transparente (el de El Mundo es un SVG con fill #010101) desaparece
  // sobre un tema oscuro, y uno claro sobre un tema claro. Se mide el color real del logo:
  //  · SVG en la página: color calculado de sus formas;
  //  · imagen del mismo origen o con CORS: canvas de 32 px (si el navegador no deja leerla, se usa
  //    la heurística: un logo de otro origen suele estar pensado para fondo blanco).
  // Solo si el logo no llega a 3:1 frente al tema (WCAG 1.4.11) se le pone detrás una placa
  // (clara u oscura, la que más contraste dé). Nunca filter:invert (estropea las fotos).
  let tokensActuales = null;
  const PISTA_LOGO = /logo|brand/i;
  const IMG_TRANSPARENTE = /\.(svg|png|webp|gif)(\?|#|$)|^data:image\/(svg|png|webp|gif)/i;
  const lumRgb = (rgb) => ClyarPerfiles.luminancia(rgb);
  const ratioLum = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  function colorCss(v) {
    const m = String(v).match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const [r, g, b, a = '1'] = m[1].split(/[\s,/]+/).filter(Boolean);
    return { rgb: [+r, +g, +b], a: parseFloat(a) };
  }
  function lumSvg(svg, soloAcromaticas) {
    const lums = [];
    for (const f of [...svg.querySelectorAll('path, rect, circle, ellipse, polygon, polyline, line, text')].slice(0, 60)) {
      const cs = getComputedStyle(f);
      for (const v of [cs.fill, cs.stroke]) {
        const c = colorCss(v);
        // las formas de color (rojo de una marca) las ajusta «Adaptar colores de la web» conservando el matiz
        if (c && c.a > 0.3 && !(soloAcromaticas && ClyarColores.esCromatico(c.rgb))) lums.push(lumRgb(c.rgb));
      }
    }
    return lums;
  }
  function lumImg(img) {
    if (!opcion('medirLogos') || !img.complete || !img.naturalWidth) return null;
    try {
      const cv = document.createElement('canvas');
      cv.width = cv.height = 32;
      const cx = cv.getContext('2d', { willReadFrequently: true });
      cx.drawImage(img, 0, 0, 32, 32);
      const d = cx.getImageData(0, 0, 32, 32).data; // lanza SecurityError si la imagen es de otro origen sin CORS
      let opacos = 0;
      let suma = 0;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 128) continue;
        opacos++;
        suma += lumRgb([d[i], d[i + 1], d[i + 2]]);
      }
      const total = d.length / 4;
      return { transparente: (total - opacos) / total, lum: opacos ? suma / opacos : 1 };
    } catch (e) {
      return null; // imagen de otro origen: se decide por heurística
    }
  }
  function placaPara(lums, k) {
    const lSup = lumRgb(ClyarPerfiles.hexARgb(k.superficie));
    const malos = lums.filter((l) => ratioLum(l, lSup) < 3);
    if (!lums.length || malos.length / lums.length < 0.5) return 'no';
    const l = malos.reduce((a, b) => a + b, 0) / malos.length;
    const clara = lumRgb(ClyarPerfiles.hexARgb(k.placaClara));
    const oscura = lumRgb(ClyarPerfiles.hexARgb(k.placaOscura));
    return ratioLum(l, clara) >= ratioLum(l, oscura) ? 'clara' : 'oscura';
  }
  function evaluarLogo(e) {
    const k = tokensActuales;
    if (!k || e.dataset.clyarPlaca) return;
    let decision = 'no';
    if (e.tagName.toLowerCase() === 'svg') decision = placaPara(lumSvg(e, coloresWebActivo()), k);
    else {
      const m = lumImg(e);
      if (m) decision = m.transparente < 0.05 ? 'no' : placaPara([m.lum], k);
      else {
        // sin poder medir: solo logos claros (por el nombre o por ser SVG) y en temas oscuros
        const pistas = `${e.className} ${e.alt} ${e.getAttribute('src') || ''} ${(e.parentElement && e.parentElement.className) || ''}`;
        const esLogo = PISTA_LOGO.test(pistas) || /\.svg(\?|#|$)|^data:image\/svg/i.test(e.getAttribute('src') || '');
        decision = esLogo && k.oscuro ? 'clara' : 'no';
      }
    }
    e.dataset.clyarPlaca = decision;
    if (decision !== 'no') e.classList.add(`clyar-placa-${decision}`);
  }
  function marcarLogos(raizBusqueda) {
    if (!opcion('placaLogos') || !tokensActuales || !raizBusqueda || !raizBusqueda.querySelectorAll) return;
    const lista = [...raizBusqueda.querySelectorAll('img, svg')];
    if (raizBusqueda.matches && raizBusqueda.matches('img, svg')) lista.push(raizBusqueda);
    for (const e of lista.slice(0, 400)) {
      if (e.dataset.clyarPlaca || e.closest('.clyar-ui, .clyar-capa')) continue;
      const esSvg = e.tagName.toLowerCase() === 'svg';
      if (esSvg && e.parentElement && e.parentElement.closest('svg')) continue;
      if (!esSvg) {
        const src = e.currentSrc || e.getAttribute('src') || '';
        const pista = PISTA_LOGO.test(`${e.className} ${e.alt}`);
        if (!IMG_TRANSPARENTE.test(src) && !pista) continue;
        if (!e.complete) {
          e.addEventListener('load', () => evaluarLogo(e), { once: true });
          continue;
        }
      }
      const r = e.getBoundingClientRect();
      if (r.width < 12 || r.height < 8 || r.width > 320 || r.height > 120) continue;
      evaluarLogo(e);
    }
    for (const [e, u, clases] of logosDeFondo(raizBusqueda)) evaluarLogoFondo(e, u, clases);
  }
  // (0.4.10) Logos pintados como imagen de fondo, en el elemento o en su ::before/::after (El
  // Periódico: un SVG blanco, «logo-ep-negativo.svg», en el ::before de un enlace, sobre el rojo de
  // la cabecera). El tema cambia ese rojo por su superficie y, con un tema claro, el logo blanco
  // desaparece (hallazgo H1 de la evaluación). La imagen suele ser de otro origen y no se puede
  // medir: solo se decide si el nombre del archivo o la clase dicen qué versión es (clara:
  // negativo, white, blanco, light, inverso…; oscura: positivo, dark, black, negro…). Sin pista,
  // no se toca. Solo en zonas de cabecera o de logo y con el tamaño de un logo.
  const ZONA_LOGO = 'header, [role="banner"], [class*="logo" i], [id*="logo" i], [class*="brand" i], [class*="masthead" i], [class*="cabecera" i]';
  const LOGO_CLARO = /negativ|white|blanc|light|clar[oa]|invers|revers/i;
  const LOGO_OSCURO = /positiv|dark|black|negr[oa]|oscur/i;
  function urlFondo(cs) {
    const b = cs.backgroundImage || '';
    const i = b.indexOf('url(');
    return i < 0 ? '' : b.slice(i + 4).split(')')[0].replace(/["']/g, '');
  }
  function logosDeFondo(raizBusqueda) {
    const res = [];
    if (!raizBusqueda || raizBusqueda.nodeType !== 1) return res;
    const zonas = [...raizBusqueda.querySelectorAll(ZONA_LOGO)];
    if (raizBusqueda.closest(ZONA_LOGO)) zonas.push(raizBusqueda);
    const vistos = new Set();
    for (const z of zonas) {
      for (const e of [z, ...z.querySelectorAll('*')]) {
        if (vistos.size >= 400) return res;
        if (vistos.has(e)) continue;
        vistos.add(e);
        if (e.dataset.clyarPlaca || e instanceof SVGElement || /^(IMG|VIDEO|CANVAS|IFRAME|PICTURE|SCRIPT|STYLE|INPUT|TEXTAREA|SELECT)$/.test(e.tagName)) continue;
        const r = e.getBoundingClientRect();
        if (r.width < 12 || r.height < 8 || r.width > 320 || r.height > 120) continue;
        if (e.closest('.clyar-ui, .clyar-capa, .clyar-medio')) continue;
        const clases = `${e.getAttribute('class') || ''} ${(e.parentElement && e.parentElement.getAttribute('class')) || ''}`;
        for (const ps of [null, '::before', '::after']) {
          const u = urlFondo(getComputedStyle(e, ps));
          if (u && IMG_TRANSPARENTE.test(u) && PISTA_LOGO.test(`${u} ${clases}`)) {
            res.push([e, u, clases]);
            break;
          }
        }
      }
    }
    return res;
  }
  function evaluarLogoFondo(e, url, clases) {
    const k = tokensActuales;
    if (!k || e.dataset.clyarPlaca) return;
    const pistas = `${url.split(/[?#]/)[0].split('/').pop()} ${clases}`; // nombre del archivo y clases
    const lum = LOGO_CLARO.test(pistas) ? 1 : LOGO_OSCURO.test(pistas) ? 0 : null;
    const decision = lum === null ? 'no' : placaPara([lum], k);
    e.dataset.clyarPlaca = decision;
    if (decision !== 'no') e.classList.add(`clyar-placa-${decision}`);
  }

  // (0.4.8) Iconos dibujados con una máscara: el elemento (vacío) se pinta con background-color y la
  // forma del icono la da mask-image (Wikipedia, Vector 2022: menú, lupa, idiomas…). Si el tema les
  // pone su fondo, el icono queda del color del fondo y solo se ve el borde del botón. Se marcan con
  // .clyar-icono-mascara: el tema les pone el color del texto en lugar de la superficie.
  const MAX_ICONO = 64;
  function marcarIconosMascara(raizBusqueda) {
    if (!opcion('iconosMascara') || !tokensActuales || !raizBusqueda || !raizBusqueda.querySelectorAll) return;
    const lista = [...raizBusqueda.querySelectorAll('*')];
    if (raizBusqueda.nodeType === 1 && raizBusqueda !== document.body) lista.push(raizBusqueda);
    for (const e of lista) {
      // solo elementos vacíos (sin hijos ni texto): un icono, no un bloque con contenido
      if (e.firstElementChild || e.classList.contains('clyar-icono-mascara') || (e.textContent && e.textContent.trim())) continue;
      if (e instanceof SVGElement || /^(IMG|VIDEO|CANVAS|IFRAME|PICTURE|INPUT|TEXTAREA|SELECT|BR|HR|SCRIPT|STYLE|LINK|META)$/.test(e.tagName)) continue;
      const cs = getComputedStyle(e);
      if (cs.maskImage === 'none' && cs.webkitMaskImage === 'none') continue;
      if (e.closest('.clyar-ui, .clyar-capa, .clyar-medio')) continue;
      const r = e.getBoundingClientRect();
      if (r.width > MAX_ICONO || r.height > MAX_ICONO) continue;
      e.classList.add('clyar-icono-mascara');
    }
  }

  // (0.4.11) Icono de menú (☰) dibujado con barras: un elemento vacío dentro de un botón o enlace, con
  // ::before y ::after de color liso. El tema no pinta los pseudoelementos, así que unas barras blancas
  // desaparecen con un tema claro (El Periódico) y unas negras con uno oscuro. Solo se marcan si no
  // llegan a 3:1. La barra del centro (el propio elemento) no se toca: al abrir el menú suele
  // desaparecer para formar una X.
  // Los colores de las barras se leen una vez, sin la marca: con una transición CSS de la web, al
  // cambiar de tema se leería aún el color anterior.
  const barrasOriginal = new WeakMap(); // elemento -> [luminancia ::before, ::after] o null
  function marcarIconosBarras(raizBusqueda) {
    if (!opcion('iconosBarras') || !tokensActuales || !raizBusqueda || !raizBusqueda.querySelectorAll) return;
    if (raizBusqueda === document.body) quitarClase('clyar-icono-barras');
    const fondo = ClyarPerfiles.luminancia(tokensActuales.superficie);
    const barra = (e, cual) => {
      const cs = getComputedStyle(e, cual);
      if (cs.content === 'none' || cs.content === 'normal' || cs.backgroundImage !== 'none') return null;
      const alto = parseFloat(cs.height);
      const ancho = parseFloat(cs.width);
      const c = colorCss(cs.backgroundColor);
      return alto >= 1 && alto <= 6 && ancho >= 8 && ancho <= MAX_ICONO && c && c.a >= 0.9 ? lumRgb(c.rgb) : null;
    };
    for (const e of raizBusqueda.querySelectorAll(':is(button, a, label, summary, [role="button"]) :empty')) {
      if (e instanceof SVGElement || e.closest('.clyar-ui, .clyar-capa, .clyar-medio')) continue;
      if (!barrasOriginal.has(e)) {
        const l = [barra(e, '::before'), barra(e, '::after')];
        barrasOriginal.set(e, l.includes(null) ? null : l);
      }
      const l = barrasOriginal.get(e);
      if (l && l.every((x) => ratioLum(x, fondo) < 3)) e.classList.add('clyar-icono-barras');
    }
  }

  function quitarPlacas() {
    document.querySelectorAll('[data-clyar-placa]').forEach((e) => {
      e.classList.remove('clyar-placa-clara', 'clyar-placa-oscura');
      if (!e.classList.length) e.removeAttribute('class');
      delete e.dataset.clyarPlaca;
    });
  }

  function aplicarContraste() {
    const c = ajustes.contrast;
    const clave = JSON.stringify(c) + JSON.stringify(ajustes.estilos || {});
    if (clave === claveContraste) return;
    claveContraste = clave;
    const html = document.documentElement;
    if (!c.enabled) {
      html.classList.remove('clyar-contraste');
      estilo('clyar-contraste-estilo', null);
      desmarcarMedios();
      tokensActuales = null;
      return;
    }
    html.classList.add('clyar-contraste');
    // Tokens del tema; con el interruptor apagado, los colores tal cual (como en la 0.4.1)
    const k = opcion('tokens')
      ? ClyarPerfiles.tokens(c)
      : { superficie: c.bg, superficieAlt: c.bg, borde: c.fg, bordeControl: c.fg, texto: c.fg, enlace: c.link, visitado: c.link, foco: c.link, resalte: c.link, acento: c.link, acentoSobreFondo: c.bg, placaClara: '#f4f4f5', placaOscura: '#1f2937', oscuro: ClyarPerfiles.luminancia(c.bg) < 0.35 };
    quitarPlacas(); // el tema cambió: se vuelve a decidir qué logos necesitan placa
    quitarTarjetas();
    tokensActuales = k;
    marcarMedios(document.body);
    marcarCapas(document.body);
    marcarVelos(document.body);
    enEspera(() => tokensActuales === k && marcarPasantes(document.body));
    marcarEnlacesTexto();
    vigilarMedios();
    enEspera(() => tokensActuales === k && marcarLogos(document.body));
    enEspera(() => tokensActuales === k && marcarIconosMascara(document.body));
    enEspera(() => tokensActuales === k && marcarIconosBarras(document.body));
    enEspera(() => tokensActuales === k && marcarTarjetas(document.body));
    // (0.4.4) La primera vez que se pone el tema, los colores de la web se leen ANTES de escribir su
    // hoja, aunque «Adaptar colores» esté apagado: si luego se enciende en caliente no hay que
    // leer nada con el tema puesto (ni apartar la hoja entera, como hasta la 0.4.3).
    if (!document.getElementById('clyar-contraste-estilo')) fotoColores();
    if (coloresWebActivo()) iniciarColoresWeb(k);
    else quitarColoresWeb();
    const borde = { normal: '1px', marcado: '2px', ultra: '4px' }[c.border] || '2px';
    const sutiles = opcion('bordesSutiles');
    const limpios = opcion('enlacesLimpios');
    // Tarjetas de noticia: fondo alternativo y recuadro con box-shadow (no ocupa sitio: la maquetación
    // no cambia). :not(#clyar-nunca) sube la especificidad por encima de la regla general del tema.
    const bordeTarjeta = opcion('tarjetasAcento') ? 'var(--clyar-acento)' : 'var(--clyar-borde)';
    const T = 'html.clyar-contraste body .clyar-tarjeta-noticia';
    const tarjetasCss = opcionUsuario('tarjetasNoticia', 'tarjetas')
      ? `${T}:not(#clyar-nunca) { background-color: var(--clyar-superficie-alt) !important; border-radius: 6px !important;
           box-shadow: 0 0 0 6px var(--clyar-superficie-alt), 0 0 0 7px ${bordeTarjeta} !important; }
         ${T} :not(img, video, svg, picture, canvas, iframe, .clyar-medio, .clyar-capa, .clyar-capa *) { background-color: var(--clyar-superficie-alt) !important; }
         ${T}.clyar-tarjeta-junta:not(#clyar-nunca) { box-shadow: inset 0 0 0 1px ${bordeTarjeta} !important; border-radius: 0 !important; }
         ${T}.clyar-tarjeta-rel { position: relative !important; }
         ${T}.clyar-tarjeta-etiqueta::before { content: 'Noticia relacionada'; position: absolute; left: -6px; top: -1.9em; z-index: 3;
           padding: 1px 6px; border-radius: 4px 4px 0 0; font: 600 11px/1.5 system-ui, sans-serif; letter-spacing: 0.02em;
           background: var(--clyar-superficie-alt); color: var(--clyar-texto); }`
      : '';
    // Colores de la web adaptados (variables por elemento). :not(#clyar-nunca) gana a las reglas de enlaces.
    const W = 'html.clyar-contraste body';
    const coloresCss = coloresWebActivo()
      ? `${W} .clyar-cw:not(#clyar-nunca) { color: var(--clyar-cw) !important; }
         ${W} .clyar-cw-borde:not(#clyar-nunca) { border-color: var(--clyar-cw-borde) !important; }
         ${W} .clyar-cw-fill:not(#clyar-nunca) { fill: var(--clyar-cw-fill) !important; }
         ${W} .clyar-cw-stroke:not(#clyar-nunca) { stroke: var(--clyar-cw-stroke) !important; }
         ${W} .clyar-cw-fl:not(#clyar-nunca)::first-letter { color: var(--clyar-cw-fl) !important; -webkit-text-fill-color: var(--clyar-cw-fl) !important; }`
      : '';
    // (0.4.8) Iconos con máscara: la forma la da mask-image y el color, background-color
    const iconosCss = opcion('iconosMascara') ? 'html.clyar-contraste body .clyar-icono-mascara:not(#clyar-nunca) { background-color: var(--clyar-texto) !important; }' : '';
    const barrasCss = opcion('iconosBarras') ? 'html.clyar-contraste body .clyar-icono-barras:is(#clyar-nunca, *)::before, html.clyar-contraste body .clyar-icono-barras:is(#clyar-nunca, *)::after { background-color: var(--clyar-texto) !important; }' : '';
    const noPintar = `img, video, svg, picture, canvas, iframe, .clyar-regla, .clyar-velo, .clyar-medio, .clyar-sin-tema${opcion('iconosMascara') ? ', .clyar-icono-mascara' : ''}${opcion('respetarCapas') ? ', .clyar-capa, .clyar-capa *, .clyar-velo-web' : ''}`;
    const A = 'html.clyar-contraste body a:not(.clyar-capa):not(.clyar-sin-tema)';
    const enlaces = limpios
      ? `${A}, ${A} :not(.clyar-sin-tema) { color: var(--clyar-texto) !important; text-decoration-line: none !important; }
       ${A}:is(:hover, :focus-visible), ${A}:is(:hover, :focus-visible) * { text-decoration-line: underline !important; }
       ${A}.clyar-enlace-texto { color: var(--clyar-enlace) !important; text-decoration: underline 1px !important; text-underline-offset: 0.18em !important; }
       ${A}.clyar-enlace-texto :not(.clyar-sin-tema) { color: inherit !important; }
       ${A}.clyar-enlace-texto:visited { color: var(--clyar-visitado) !important; }
       ${A}:focus-visible { outline: 3px solid var(--clyar-foco) !important; outline-offset: 2px !important; }`
      : 'html.clyar-contraste body a:not(.clyar-sin-tema), html.clyar-contraste body a :not(.clyar-sin-tema) { color: var(--clyar-enlace) !important; text-decoration: underline !important; }';
    const controles = sutiles
      ? `html.clyar-contraste :is(input, select, textarea) { outline: ${borde} solid var(--clyar-borde-control) !important; }
       html.clyar-contraste :is(button, input, select, textarea, [tabindex]):focus-visible { outline: 3px solid var(--clyar-foco) !important; outline-offset: 2px !important; }`
      : `html.clyar-contraste img { outline: ${borde} solid var(--clyar-texto); }
       html.clyar-contraste :is(button, input, select, textarea) { outline: ${borde} solid var(--clyar-texto) !important; }`;
    estilo(
      'clyar-contraste-estilo',
      `html.clyar-contraste {
         --clyar-superficie: ${k.superficie}; --clyar-superficie-alt: ${k.superficieAlt}; --clyar-borde: ${k.borde};
         --clyar-borde-control: ${k.bordeControl}; --clyar-texto: ${k.texto}; --clyar-enlace: ${k.enlace};
         --clyar-visitado: ${k.visitado}; --clyar-foco: ${k.foco}; --clyar-resalte: ${k.resalte};
         --clyar-placa-clara: ${k.placaClara}; --clyar-placa-oscura: ${k.placaOscura};
         --clyar-acento: ${k.acento}; --clyar-sobre-acento: ${k.acentoSobreFondo};
       }
       html.clyar-contraste, html.clyar-contraste body,
       html.clyar-contraste body :not(${noPintar}) {
         background-color: var(--clyar-superficie) !important; color: var(--clyar-texto) !important;
         border-color: ${sutiles ? 'var(--clyar-borde)' : 'var(--clyar-texto)'} !important;
         text-shadow: none !important; box-shadow: none !important;
       }
       ${enlaces}
       html.clyar-contraste mark.clyar-kw { background: var(--clyar-resalte) !important; color: var(--clyar-texto) !important; border-radius: 3px !important; }
       ${controles}
       html.clyar-contraste body :is(.clyar-pasante, .clyar-pasante *):not(.clyar-placa-clara, .clyar-placa-oscura, .clyar-tarjeta-noticia, .clyar-velo-web, .clyar-icono-mascara, #clyar-nunca) { background-color: transparent !important; }
       html.clyar-contraste .clyar-placa-clara, html.clyar-contraste body .clyar-placa-clara:not(img, svg, #clyar-nunca) { background-color: var(--clyar-placa-clara) !important; box-shadow: 0 0 0 4px var(--clyar-placa-clara) !important; border-radius: 2px !important; }
       html.clyar-contraste .clyar-placa-oscura, html.clyar-contraste body .clyar-placa-oscura:not(img, svg, #clyar-nunca) { background-color: var(--clyar-placa-oscura) !important; box-shadow: 0 0 0 4px var(--clyar-placa-oscura) !important; border-radius: 2px !important; }
       html.clyar-contraste .clyar-adaptado { border-left-color: var(--clyar-enlace) !important; }
       html.clyar-contraste body :not(.clyar-sin-tema):not(#clyar-nunca)::first-letter,
       html.clyar-contraste body :not(.clyar-sin-tema):not(#clyar-nunca)::first-line { color: inherit !important; -webkit-text-fill-color: currentcolor !important; }
       ${tarjetasCss}
       ${coloresCss}
       ${iconosCss}
       ${barrasCss}`
    );
  }

  // ------------------------------------- Puntero, foco, enlaces y grises
  function cursorSVG(px) {
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${px}' height='${px}' viewBox='0 0 24 24'><path d='M3 2l7 19 2.6-7.4L20 11z' fill='%23facc15' stroke='%23000' stroke-width='1.6' stroke-linejoin='round'/></svg>`;
    return `url("data:image/svg+xml;utf8,${svg}") 2 2, auto`;
  }
  function aplicarVisual() {
    const v = ajustes.visual || {};
    // Anillo de foco: el color de foco de la paleta de acento (ya comprobado a 3:1 con el fondo)
    const color = ajustes.contrast.enabled ? (tokensActuales && tokensActuales.foco) || ajustes.contrast.link : '#facc15';
    const clave = JSON.stringify(v) + color;
    if (clave === claveVisual) return;
    claveVisual = clave;
    const css = [];
    if (v.cursor === 'grande' || v.cursor === 'enorme') css.push(`html, html * { cursor: ${cursorSVG(v.cursor === 'enorme' ? 64 : 44)} !important; }`);
    if (v.anilloFoco) css.push(`html *:focus { outline: 4px solid ${color} !important; outline-offset: 3px !important; box-shadow: 0 0 0 7px #000 !important; }`);
    if (v.subrayarEnlaces && opcion('enlacesLimpios')) {
      // Todos los enlaces siguen subrayados (perfil Alto Contraste), con jerarquía: línea fina en
      // menús y titulares, gruesa en los enlaces del texto. :not(#clyar-nunca) sube la especificidad
      // para ganar a «sin subrayado fuera del texto» del tema de color.
      marcarEnlacesTexto();
      const a = 'html body a:not(.clyar-ui *):not(.clyar-capa):not(#clyar-nunca)';
      css.push(`${a} { text-decoration-line: underline !important; text-decoration-thickness: 1px !important; text-underline-offset: 3px !important; }
        ${a}.clyar-enlace-texto { text-decoration-thickness: 2px !important; }`);
    } else if (v.subrayarEnlaces) css.push('html a:not(.clyar-ui *) { text-decoration: underline !important; text-decoration-thickness: 2px !important; text-underline-offset: 3px !important; }');
    if (v.grises) css.push('html { filter: grayscale(1) !important; }');
    estilo('clyar-visual-estilo', css.length ? css.join('\n') : null);
  }

  // ------------------------------------------------------- Regla de lectura
  let regla = null;
  const COLORES_REGLA = { celeste: '125, 211, 252', amarillo: '250, 204, 21', rosa: '249, 168, 212', verde: '134, 239, 172' };
  let reglaY = 0;
  let reglaPendiente = false;
  const altoRegla = () => 22 + 26 * ((ajustes && ajustes.regla && ajustes.regla.lineas) || 2);
  function moverRegla(e) {
    if (retirado) return;
    reglaY = e.clientY;
    if (reglaPendiente || !regla) return;
    reglaPendiente = true;
    requestAnimationFrame(() => {
      reglaPendiente = false;
      if (regla) regla.style.transform = `translateY(${reglaY - altoRegla() / 2}px)`;
    });
  }
  function aplicarRegla() {
    if (ajustes.ruler && !regla) {
      regla = el('div', 'clyar-ui clyar-regla');
      regla.setAttribute('aria-hidden', 'true');
      document.body.append(regla);
      document.addEventListener('mousemove', moverRegla, conSenal);
    }
    if (ajustes.ruler && regla) {
      const rgb = COLORES_REGLA[ajustes.regla.color] || COLORES_REGLA.celeste;
      regla.style.setProperty('--clyar-regla-rgb', rgb);
      regla.style.height = `${altoRegla()}px`;
    } else if (!ajustes.ruler && regla) {
      regla.remove();
      regla = null;
      document.removeEventListener('mousemove', moverRegla);
    }
  }

  // ---------------------------------------------------- Modo foco (TDAH)
  let foco = null; // { ps, i, barra }
  function aplicarFoco() {
    const html = document.documentElement;
    if (ajustes.focus && !foco) {
      const ps = parrafos();
      if (!ps.length) return;
      marcarParrafos(ps);
      const barra = el('div', 'clyar-ui clyar-foco-barra');
      barra.setAttribute('role', 'toolbar');
      barra.setAttribute('aria-label', 'Lectura enfocada');
      barra.innerHTML = `<div class="clyar-foco-textos"><span class="clyar-foco-info"></span><span class="clyar-foco-tiempo"></span>
        <span class="clyar-foco-progreso" aria-hidden="true"><span></span></span></div>
        <button type="button" data-d="-1" aria-label="Párrafo anterior">↑</button>
        <button type="button" data-d="1" aria-label="Párrafo siguiente">↓</button>
        <button type="button" data-d="0" aria-label="Leer en voz alta este párrafo">🔊</button>`;
      document.body.append(barra);
      foco = { ps, i: 0, barra, palabras: ps.map((p) => textoLimpio(p).split(/\s+/).length) };
      barra.addEventListener('click', (e) => {
        const d = e.target.dataset.d;
        if (d === undefined) return;
        if (d === '0') leer([textoLimpio(foco.ps[foco.i])]);
        else irA(foco.i + Number(d));
      });
      html.classList.add('clyar-foco');
      irA(0);
    } else if (!ajustes.focus && foco) {
      foco.barra.remove();
      document.querySelectorAll('.clyar-foco-actual').forEach((p) => p.classList.remove('clyar-foco-actual'));
      html.classList.remove('clyar-foco');
      foco = null;
      soltarMarcasParrafo();
      chrome.runtime.sendMessage({ type: 'clyar-estado', foco: null }).catch(() => {});
    }
  }
  function irA(i) {
    if (!foco) return;
    foco.i = Math.max(0, Math.min(foco.ps.length - 1, i));
    foco.ps.forEach((p, k) => p.classList.toggle('clyar-foco-actual', k === foco.i));
    foco.ps[foco.i].scrollIntoView({ behavior: 'smooth', block: 'center' });
    const est = estadoFoco();
    foco.barra.querySelector('.clyar-foco-info').textContent = `Párrafo enfocado · ${est.actual} de ${est.total}`;
    foco.barra.querySelector('.clyar-foco-tiempo').textContent = est.minutos > 0 ? `Te quedan ~${est.minutos} min` : '¡Último párrafo!';
    foco.barra.querySelector('.clyar-foco-progreso span').style.width = `${est.porcentaje}%`;
    chrome.runtime.sendMessage({ type: 'clyar-estado', foco: est }).catch(() => {});
  }

  // Lectura media en pantalla: ~200 palabras por minuto
  function estadoFoco() {
    if (!foco) return null;
    const restantes = foco.palabras.slice(foco.i).reduce((a, b) => a + b, 0);
    return {
      actual: foco.i + 1,
      total: foco.ps.length,
      porcentaje: Math.round(((foco.i + 1) / foco.ps.length) * 100),
      minutos: foco.i === foco.ps.length - 1 ? 0 : Math.max(1, Math.round(restantes / 200))
    };
  }

  // ---------------------------------------------------- Pausas (TDAH)
  let temporizadorPausa = null;
  let minutosPausa = 0;
  function aplicarPausas() {
    if (ajustes.pausas === minutosPausa) return;
    minutosPausa = ajustes.pausas;
    clearInterval(temporizadorPausa);
    temporizadorPausa = null;
    if (!minutosPausa) return;
    temporizadorPausa = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      aviso(`⏸️ Llevas ${minutosPausa} minutos leyendo. ¡Buen trabajo! Haz una pausa corta si lo necesitas.`, 'ok', 9000);
    }, minutosPausa * 60000);
  }

  // ---------------------------------------------- Brillo y antirreflejo
  let velo = null;
  function aplicarFiltro() {
    const f = ajustes.filtro || { brillo: 100, antirreflejo: false };
    const necesita = f.brillo < 100 || f.antirreflejo;
    if (!necesita) {
      if (velo) velo.remove();
      velo = null;
      return;
    }
    if (!velo) {
      velo = el('div', 'clyar-ui clyar-velo');
      velo.setAttribute('aria-hidden', 'true');
      document.documentElement.append(velo);
    }
    const oscuridad = (100 - f.brillo) / 100;
    // capa negra para bajar el brillo + tono cálido suave para reducir el reflejo azul
    velo.style.background = f.antirreflejo
      ? `linear-gradient(rgba(255, 170, 60, 0.10), rgba(255, 170, 60, 0.10)), rgba(0, 0, 0, ${oscuridad})`
      : `rgba(0, 0, 0, ${oscuridad})`;
  }

  // ---------------------------------------------- Estadísticas para el panel
  function estadisticas() {
    const ps = parrafos();
    const palabras = ps.map(textoLimpio).join(' ').split(/\s+/).filter(Boolean).length;
    return {
      ok: true,
      parrafos: ps.length,
      adaptados: document.querySelectorAll('[data-clyar-adaptado="1"]').length,
      pictos: (palabrasClave || []).length, // pictogramas disponibles en su ventana
      claves: document.querySelectorAll('.clyar-kw').length,
      version,
      palabras,
      minutos: Math.max(1, Math.round(palabras / 200)),
      foco: estadoFoco()
    };
  }

  function irAParrafo(i) {
    const ps = parrafos();
    const p = ps[Math.max(0, Math.min(ps.length - 1, i))];
    if (!p) return;
    if (foco) {
      const k = foco.ps.indexOf(p);
      if (k >= 0) return irA(k);
    }
    p.scrollIntoView({ behavior: 'smooth', block: 'center' });
    // (0.4.9) sin dejar class="" en un párrafo que no tenía el atributo (la página queda idéntica)
    const sinClase = !p.hasAttribute('class');
    p.classList.add('clyar-destello');
    setTimeout(() => {
      p.classList.remove('clyar-destello');
      if (sinClase && !p.classList.length) p.removeAttribute('class');
    }, 1600);
  }
  document.addEventListener('keydown', (e) => {
    if (retirado) return;
    if (!foco || e.target.closest('input, textarea, [contenteditable]')) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      irA(foco.i + 1);
    }
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      irA(foco.i - 1);
    }
  }, conSenal);

  // «Ocultar distracciones»: clases EXACTAS (~=) en vez de trozos de texto, y nunca se oculta
  // nada que sea o contenga una figura, una foto, un vídeo o texto del artículo.
  const CSS_CALMA = `:is(aside, iframe:not(main iframe, article iframe), [class^="ad-"], [class*=" ad-"], [id^="ad-"],
      [class~="advert"], [class~="advertisement"], [id^="advert"], [class~="banner"], [class~="ad-banner"], [id~="banner"],
      [class~="newsletter"], [class~="newsletter-box"], [class~="sidebar"], [id~="sidebar"], [class~="related"],
      [class~="related-articles"], [class~="related-posts"], [class~="popup"], [class~="modal-popup"])
    :not(.clyar-ui, figure, picture, img, :has(figure, figcaption, picture, img, video)) { display: none !important; }
    video { filter: grayscale(1); }`;
  function aplicarCalma() {
    const on = !!ajustes.hideDistractions;
    const clave = String(on);
    if (clave === claveCalma) return;
    claveCalma = clave;
    document.documentElement.classList.toggle('clyar-calma', on);
    estilo('clyar-calma-estilo', on ? CSS_CALMA : null);
    invalidarParrafos();
  }

  // ------------------------------------------------------- Voz (lectura)
  // Solo con una voz local (lib/voz.js). Devuelve { ok } o { ok: false, error }.
  // avisar: si no hay voz local, lo dice en la página (cuando no hay un panel que lo muestre)
  let leyendo = null;
  async function leer(textos, elementos = [], avisar = true) {
    pararVoz();
    // frases cortas: Chrome corta las locuciones muy largas
    const frases = [];
    const empiezaEn = new Map(); // nº de frase → elemento que se resalta al empezar a leerla
    textos.forEach((t, i) => {
      Mock.frases(t)
        .filter((f) => f.trim())
        .forEach((f, j) => {
          if (elementos[i] && j === 0) empiezaEn.set(frases.length, elementos[i]);
          frases.push(f);
        });
    });
    const r = await ClyarVoz.hablar(frases, {
      rate: (ajustes && ajustes.voice.rate) || 0.9,
      alEmpezar: (k) => {
        const e = empiezaEn.get(k);
        if (!e) return;
        document.querySelectorAll('.clyar-leyendo').forEach((x) => x.classList.remove('clyar-leyendo'));
        e.classList.add('clyar-leyendo');
        e.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
    leyendo = r.ok ? true : null;
    if (!r.ok && avisar) aviso(r.error, 'error', 9000);
    return r;
  }
  function pararVoz() {
    speechSynthesis.cancel();
    document.querySelectorAll('.clyar-leyendo').forEach((x) => x.classList.remove('clyar-leyendo'));
    leyendo = null;
  }

  // ----------------------------------------------------------- Sin anuncios
  // (0.4.6 · F2) La limpieza de huecos de anuncios está en content/anuncios.js: va aparte, con el
  // interruptor «Sin anuncios», y ya no depende de que CLYAR esté aplicado en la pestaña.

  // Fotos y reproductores: para los iconos del texto (no se tocan las imágenes de ahí)
  const PROTEGIDO = 'figure, video, picture, [class*="player"], [class*="Player"], [class*="__media"]';

  // (lo pendiente no se ejecuta si CLYAR se desactivó entretanto)
  const enEspera = typeof requestIdleCallback === 'function' ? (f) => requestIdleCallback(() => !retirado && f(), { timeout: 2000 }) : (f) => setTimeout(() => !retirado && f(), 200);

  // ------------------------------------------------ Emojis e iconos fuera del texto
  // Los emojis e iconos que pone la propia web dentro del texto (p. ej. 🇪🇸) se ocultan
  // del texto y se muestran solo en la ventana de pictogramas.
  const RE_EMOJI = /(?:\p{Regional_Indicator}{2}|[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}](?:️|[\u{1F3FB}-\u{1F3FF}]|‍[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]️?)*)/gu;
  let iconos = [];
  let claveIconos = '';

  function sacarIconosDe(p, idx) {
    // imágenes pequeñas dentro del texto (emojis en imagen, banderas, iconos)
    p.querySelectorAll('img:not(.clyar-icono-oculto)').forEach((img) => {
      if (img.closest(`.clyar-ui, ${PROTEGIDO}`)) return; // fotos de figuras y reproductores: nunca
      const pista = `${img.className} ${img.getAttribute('src') || ''}`;
      const esEmoji = /emoji|emoticon|twemoji/i.test(pista) || RE_EMOJI.test(img.alt || '');
      RE_EMOJI.lastIndex = 0;
      // Una imagen sin cargar todavía (carga diferida) mide 0 o 1 px: NO es un icono,
      // es una foto que aún no ha llegado. Solo cuenta como icono si ya cargó y es pequeña.
      const r = img.getBoundingClientRect();
      const pequena = img.complete && img.naturalWidth > 0 && img.naturalWidth <= 72 && r.width > 0 && r.width <= 48 && r.height <= 48;
      if (esEmoji || pequena) {
        img.classList.add('clyar-icono-oculto');
        iconos.push({ tipo: 'img', valor: img.currentSrc || img.src, alt: img.alt || '', parrafo: idx });
      }
    });
    // emojis escritos como texto
    RE_EMOJI.lastIndex = 0;
    if (!RE_EMOJI.test(p.textContent)) return;
    RE_EMOJI.lastIndex = 0;
    guardarOriginal(p);
    const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.parentElement.closest('.clyar-ui, .clyar-icono-oculto, script, style') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT)
    });
    const nodos = [];
    while (walker.nextNode()) nodos.push(walker.currentNode);
    for (const n of nodos) {
      const txt = n.nodeValue;
      RE_EMOJI.lastIndex = 0;
      if (!RE_EMOJI.test(txt)) continue;
      RE_EMOJI.lastIndex = 0;
      const frag = document.createDocumentFragment();
      let ultimo = 0;
      let m;
      while ((m = RE_EMOJI.exec(txt))) {
        frag.append(txt.slice(ultimo, m.index));
        const s = el('span', 'clyar-icono-oculto', m[0]);
        frag.append(s);
        iconos.push({ tipo: 'emoji', valor: m[0], alt: '', parrafo: idx });
        ultimo = m.index + m[0].length;
      }
      frag.append(txt.slice(ultimo));
      n.replaceWith(frag);
    }
  }

  function aplicarIconos() {
    // (0.4.6) Solo con el interruptor «Quitar emojis del texto»; antes, con cualquier perfil activo
    const clave = ajustes.iconosFuera ? 'fuera' : '';
    if (clave === claveIconos) return;
    claveIconos = clave;
    if (!clave) {
      quitarIconos();
      return soltarMarcasParrafo();
    }
    iconos = [];
    parrafos().forEach((p, i) => sacarIconosDe(p, i));
  }

  function quitarIconos() {
    document.querySelectorAll('img.clyar-icono-oculto').forEach((img) => {
      img.classList.remove('clyar-icono-oculto');
      if (!img.classList.length) img.removeAttribute('class');
    });
    document.querySelectorAll('span.clyar-icono-oculto').forEach((s) => s.replaceWith(document.createTextNode(s.textContent)));
    document.querySelectorAll('[data-clyar-p]').forEach((p) => p.normalize());
    iconos = [];
  }

  // -------------------------------------------------------- Restablecer
  // Devuelve los párrafos adaptados (Simplificar página) a su HTML original. Solo se reescribe el
  // párrafo que se sustituyó por el texto adaptado; las marcas (palabras clave, vocabulario, iconos)
  // se deshacen aparte sin tocar el resto del HTML, para no recrear iframes ni otros elementos vivos.
  // La usan restablecer() (todo) y quitarSimplificacion() (solo la simplificación, 0.4.6).
  function devolverAdaptados({ todos = false } = {}) {
    if (observador) observador.disconnect();
    observador = null;
    enPantalla.clear();
    for (const [p, html] of originales) {
      if (!todos && !p.dataset.clyarAdaptado) continue;
      if (p.dataset.clyarAdaptado && p.innerHTML !== html) p.innerHTML = html;
      p.classList.remove('clyar-adaptado', 'clyar-cargando');
      if (todos) p.classList.remove('clyar-foco-actual');
      delete p.dataset.clyarAdaptado;
      delete p.dataset.clyarAdaptadoTexto;
      if (!todos) {
        if (!p.classList.length) p.removeAttribute('class');
        originales.delete(p); // un párrafo a medio adaptar ve que ya no está y no se escribe
      }
    }
    if (todos) originales.clear();
  }
  // (0.4.6) Quitar solo lo que puso «Simplificar página»: párrafos adaptados y tarjeta de la idea clave
  function quitarSimplificacion() {
    devolverAdaptados();
    document.querySelectorAll('.clyar-idea').forEach((x) => x.remove());
    soltarMarcasParrafo();
    invalidarParrafos();
    return { ok: true };
  }
  // (0.4.6) Quitar las palabras difíciles subrayadas (botón «Buscar palabras difíciles» otra vez)
  function quitarVocabulario() {
    ocultarTooltip();
    desenvolver('.clyar-vocab');
    soltarMarcasParrafo();
    return { ok: true };
  }
  // data-clyar-p solo hace falta mientras alguna acción usa los párrafos marcados
  function soltarMarcasParrafo() {
    if (foco || observador || document.querySelector('.clyar-kw, .clyar-vocab, .clyar-icono-oculto, [data-clyar-adaptado]')) return;
    document.querySelectorAll('[data-clyar-p]').forEach((p) => {
      delete p.dataset.clyarP;
      if (!p.classList.length) p.removeAttribute('class');
    });
  }
  // (0.4.6) Qué acciones están puestas en esta pestaña. Solo mira las marcas de CLYAR: no analiza la página.
  function estadoAcciones() {
    return {
      ok: true,
      version,
      simplificada: !!observador || !!document.querySelector('[data-clyar-adaptado], .clyar-idea'),
      vocab: !!document.querySelector('.clyar-vocab'),
      resaltado: document.documentElement.classList.contains('clyar-kw-marcar'),
      foco: estadoFoco()
    };
  }

  function restablecer() {
    pararVoz();
    ocultarTooltip();
    devolverAdaptados({ todos: true });
    document.querySelectorAll('.clyar-ui').forEach((x) => x.remove());
    desenvolver('.clyar-kw, .clyar-vocab');
    quitarIconos();
    quitarTarjetas();
    quitarClase('clyar-enlace-texto');
    document.querySelectorAll('.clyar-destello').forEach((e) => {
      e.classList.remove('clyar-destello');
      if (!e.classList.length) e.removeAttribute('class');
    });
    document.querySelectorAll('[data-clyar-p]').forEach((p) => {
      delete p.dataset.clyarP;
      p.classList.remove('clyar-adaptado', 'clyar-cargando', 'clyar-foco-actual', 'clyar-leyendo', 'clyar-destello');
      if (!p.classList.length) p.removeAttribute('class');
    });
    document.documentElement.classList.remove('clyar-kw-marcar', 'clyar-kw-negrita', 'clyar-foco');
    olvidarClaves();
    invalidarParrafos();
    foco = null;
    regla = null;
    velo = null;
    document.removeEventListener('mousemove', moverRegla);
  }

  // ------------------------------------------------- Apagar y desactivar
  // Deja la página como estaba antes de aplicar CLYAR (mismo outerHTML): textos, marcas, clases,
  // estilos, variables, observadores y temporizadores.
  function apagar() {
    ajustesPendientes = null;
    tokensActuales = null; // lo pendiente del tema (logos, tarjetas, capas) ya no se aplica
    try {
      if (ajustes) aplicarAjustes({ active: false });
      else restablecer();
    } catch (e) {
      console.warn('CLYAR: no se pudo deshacer todo', e);
    }
    ajustes = null;
    estilo('clyar-fuentes', null);
    const html = document.documentElement;
    if (claseHtmlOriginal === null && html.getAttribute('class') === '') html.removeAttribute('class');
  }
  // Desactivar en esta pestaña (lo pide el panel, el atajo o el service worker): además de apagar,
  // se quitan los oyentes, el canal de mensajes y las variables globales de este mundo aislado.
  // Si el usuario vuelve a pedirlo, se inyecta de nuevo desde cero.
  function desactivar() {
    retirado = true;
    apagar();
    fin.abort();
    chrome.runtime.onMessage.removeListener(alMensaje);
    if (window.__clyar === yo) delete window.__clyar;
    delete window.__clyarCargado;
    ['ClyarConfig', 'ClyarNLP', 'ClyarMock', 'ClyarCalidad', 'ClyarResumen', 'ClyarMotor', 'ClyarVoz', 'ClyarColores', 'ClyarPerfiles'].forEach((k) => delete globalThis[k]);
  }

  // ------------------------------------------------------ Aplicar ajustes
  async function aplicarAjustes(nuevos) {
    ajustes = nuevos;
    if (!ajustes.active) {
      restablecer();
      ['clyar-typo', 'clyar-contraste', 'clyar-foco', 'clyar-calma'].forEach((c) => document.documentElement.classList.remove(c));
      ['clyar-typo-estilo', 'clyar-contraste-estilo', 'clyar-visual-estilo', 'clyar-calma-estilo'].forEach((id) => estilo(id, null));
      olvidarClaves();
      quitarTamanos();
      desmarcarMedios();
      clearInterval(temporizadorPausa);
      minutosPausa = 0;
      return;
    }
    // Cada paso va protegido: si uno falla en una web concreta, los demás se aplican igual
    // (antes un fallo cortaba la cadena y, por ejemplo, «Sin anuncios» no llegaba a aplicarse)
    const pasos = [aplicarTipografia, aplicarContraste, aplicarRegla, aplicarFoco, aplicarCalma, aplicarFiltro, aplicarPausas, aplicarVisual, aplicarIconos];
    for (const paso of pasos) {
      try {
        paso();
      } catch (e) {
        console.warn(`CLYAR: ${paso.name} falló en esta página`, e);
      }
    }
  }

  // ------------------------------------------------------ Datos de la página
  // (0.4.7) Bloques que no son texto del artículo sino enlaces a otras páginas: titulares de noticias
  // relacionadas («Ideas. Adiós a pasar frío…»), listas de enlaces o el resto de un subtítulo que
  // empieza por «:». El resumen no los usa (el resto de funciones, sí, como antes).
  function esBloqueDeEnlaces(p, texto) {
    if (!texto) return false;
    let enlazado = 0;
    p.querySelectorAll('a').forEach((a) => (enlazado += textoLimpio(a).length));
    if (enlazado / texto.length >= 0.8) return true;
    if (/^[:：]/.test(texto)) return true;
    // Rótulo de una palabra con punto («Ideas.», «Ofertas.») seguido de un enlace
    return /^\p{Lu}\p{Ll}+\.\s/u.test(texto) && !!p.querySelector('a');
  }

  // (0.4.9) Bloques que no son texto del artículo y que los resúmenes no usan (referencias, notas,
  // índice, fichas, avisos del sitio…). Genérico: las clases son las de MediaWiki, que usan muchos
  // sitios, y los títulos de apartado valen para cualquier web.
  const ZONAS_FUERA = 'ol.references, .reflist, .references, .mw-references-wrap, .mw-editsection, .navbox, #toc, .toc, .infobox, .metadata, figcaption, #siteNotice, .sitenotice, .mw-dismissable-notice';
  const APARTADO_CIERRE = /^(?:referencias|notas|notas y referencias|referencias y notas|bibliograf[ií]a|enlaces externos|v[eé]ase tambi[eé]n|fuentes)$/i;
  // Un elemento de lista que es una cita: por sí solo, si empieza por «↑»/«^» o dice «Consultado el»
  // o «Archivado desde»; si solo termina en un dominio o una fecha, únicamente cuando la mitad o más
  // de su lista parecen citas (decisión del usuario, 08/12/2026: «… el 30 de abril de 2018.» puede
  // ser el final de una frase normal)
  const CITA_SOLA = /^[↑^]|Consultado el|Archivado desde/;
  const CITA_FINAL = /(?:(?:https?:\/\/)?[\w-]+(?:\.[\w-]+)*\.(?:com|es|org|net|info|gov|edu|eu|int|io|tv|co|uk|fr|de|it|be|pt|mx|ar)(?:\/\S*)?|\d{1,2} de \p{L}+ de \d{4}|\(\d{4}\))\.?\s*$/iu;
  const pareceCita = (t) => CITA_SOLA.test(t) || CITA_FINAL.test(t);
  function listaDeCitas(lista) {
    const lis = [...lista.children].filter((x) => x.tagName === 'LI');
    if (!lis.length) return false;
    return lis.filter((x) => pareceCita(x.textContent.replace(/\s+/g, ' ').trim())).length / lis.length >= 0.5;
  }
  // Texto para resumir: sin las llamadas a nota («[1]») ni «[editar]»
  const SIN_CITAS = 'sup.reference, .mw-editsection, .clyar-ui, script, style';
  function textoSinCitas(nodo) {
    if (!nodo.querySelector(SIN_CITAS)) return nodo.textContent.replace(/\s+/g, ' ').trim();
    const c = nodo.cloneNode(true);
    c.querySelectorAll(SIN_CITAS).forEach((x) => x.remove());
    return c.textContent.replace(/\s+/g, ' ').trim();
  }

  // (0.4.9) Apartados de la página: los títulos h2 y h3 del texto principal, en orden.
  function titulosDeApartado() {
    return [...raiz().querySelectorAll('h2, h3')].filter((h) => {
      if (h.closest('nav, footer, aside, form, .clyar-ui, .navbox, .infobox, #toc, .toc')) return false;
      if (h.offsetParent === null && getComputedStyle(h).position !== 'fixed') return false;
      return !!textoSinCitas(h);
    });
  }
  // Cada bloque con su apartado: un solo recorrido por las dos listas, que ya van en orden del documento
  function estructura(ps) {
    const hs = titulosDeApartado();
    const apartados = [];
    let cierre = false; // dentro de «Referencias», «Enlaces externos»… (también en sus subapartados)
    const delBloque = [];
    let k = 0;
    let actual = null;
    for (const p of ps) {
      while (k < hs.length && hs[k].compareDocumentPosition(p) & Node.DOCUMENT_POSITION_FOLLOWING) {
        const h = hs[k++];
        const nivel = h.tagName === 'H2' ? 2 : 3;
        const titulo = textoSinCitas(h);
        if (nivel === 2) cierre = APARTADO_CIERRE.test(titulo);
        else if (APARTADO_CIERRE.test(titulo)) cierre = true;
        apartados.push({ titulo, nivel, indice: null, cierre });
        actual = apartados.length - 1;
      }
      if (actual !== null && apartados[actual].indice === null) apartados[actual].indice = delBloque.length;
      delBloque.push(actual);
    }
    // títulos que quedan después del último bloque
    while (k < hs.length) {
      const h = hs[k++];
      apartados.push({ titulo: textoSinCitas(h), nivel: h.tagName === 'H2' ? 2 : 3, indice: null, cierre: false });
    }
    return { apartados, delBloque };
  }

  // Por qué un bloque no entra en los resúmenes (o null)
  function motivoFuera(p, apartado) {
    if (p.closest(ZONAS_FUERA)) return 'referencias';
    if (apartado && apartado.cierre) return 'apartado';
    if (p.tagName === 'LI') {
      const t = p.textContent.replace(/\s+/g, ' ').trim();
      if (CITA_SOLA.test(t)) return 'cita';
      if (CITA_FINAL.test(t) && p.parentElement && listaDeCitas(p.parentElement)) return 'cita';
    }
    return null;
  }

  // (0.4.9) Título del artículo: el h1 (o og:title, o el de la pestaña) sin el nombre del sitio
  function tituloPagina() {
    const meta = (n) => (document.querySelector(`meta[property="${n}"]`) || {}).content || '';
    const h1 = [...document.querySelectorAll('h1')].find((h) => !h.closest('nav, header nav, footer, aside, .clyar-ui') && h.offsetParent !== null && textoLimpio(h));
    const t = (h1 && textoSinCitas(h1)) || meta('og:title') || document.title || '';
    const N = globalThis.ClyarNLP;
    return N && N.sinSufijo ? N.sinSufijo(t, { sitio: meta('og:site_name'), host: location.hostname }) : t;
  }

  // getPageData. Lo de siempre (title, url, parrafos[{ original, adaptado, enlaces, lista }]) y,
  // desde la 0.4.9: titulo, apartados [{ titulo, nivel, indice }] y en cada bloque indice (su
  // posición en parrafos(): «Ir al texto»), apartado (índice en apartados, o null antes del primero),
  // nivel (del apartado), fuera (motivo por el que no entra en los resúmenes) y limpio (texto sin
  // «[1]» ni «[editar]»). Los índices de parrafos() no cambian.
  function datosPagina() {
    const ps = parrafos();
    const { apartados, delBloque } = estructura(ps);
    return {
      title: document.title,
      titulo: tituloPagina(),
      url: location.href,
      apartados: apartados.map(({ titulo, nivel, indice }) => ({ titulo, nivel, indice })),
      parrafos: ps.map((p, i) => {
        let original = textoLimpio(p);
        let limpio = textoSinCitas(p);
        if (originales.has(p)) {
          // <template> es inerte: no crea iframes ni carga imágenes al analizar el HTML guardado
          const t = document.createElement('template');
          t.innerHTML = originales.get(p);
          original = textoLimpio(t.content);
          limpio = textoSinCitas(t.content);
        }
        const a = delBloque[i];
        return {
          original,
          adaptado: p.dataset.clyarAdaptadoTexto || null,
          enlaces: esBloqueDeEnlaces(p, textoLimpio(p)),
          lista: p.tagName === 'LI',
          indice: i,
          apartado: a,
          nivel: a === null ? null : apartados[a].nivel,
          fuera: motivoFuera(p, a === null ? null : apartados[a]),
          limpio
        };
      })
    };
  }

  // -------------------------------------------------------------- Mensajes
  // (0.4.4) Los ajustes llegan SOLO por mensaje del service worker (background.js), y solo a la
  // pestaña donde el usuario los pide. La página ya no escucha los cambios de chrome.storage.
  function alMensaje(msg, sender, responder) {
    if (retirado) return false;
    const t = msg && msg.type;
    const async = (p) => {
      Promise.resolve(p).then(responder, (e) => responder({ ok: false, error: 'Algo ha fallado. Recarga la página y prueba otra vez.' }));
      return true;
    };
    switch (t) {
      case 'ping':
        responder({ ok: true, version, aplicado: !!ajustes });
        return false;
      case 'aplicar':
        programarAjustes({ ...mezclarDefecto(msg.ajustes), active: true });
        responder({ ok: true });
        return false;
      case 'desactivar':
        desactivar();
        responder({ ok: true });
        return false;
      case 'simplifyPage':
        return async(simplificarPagina());
      case 'unsimplify':
        responder(quitarSimplificacion());
        return false;
      case 'vocabOff':
        responder(quitarVocabulario());
        return false;
      case 'estado-acciones':
        responder(estadoAcciones());
        return false;
      case 'highlight':
        return async(msg.off ? (quitarResaltado(), { ok: true }) : resaltar(!!msg.reanalizar));
      case 'vocab':
        return async(vocabulario());
      case 'getSelection':
        responder({ ok: true, text: String(window.getSelection() || '').trim(), titulo: tituloPagina() });
        return false;
      case 'getPageData':
        responder({ ok: true, ...datosPagina() });
        return false;
      case 'cardForSelection': {
        const sel = window.getSelection();
        const rango = sel && sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null;
        tarjetaSeleccion(msg.task, msg.text || String(sel || ''), rango);
        responder({ ok: true });
        return false;
      }
      case 'tts': {
        // el panel muestra el error si no hay voz local
        const sel = String(window.getSelection() || '').trim();
        if (sel) return async(leer([sel], [], false));
        const ps = foco ? foco.ps.slice(foco.i) : parrafos();
        if (!ps.length) {
          responder({ ok: false, error: 'Esta página no tiene texto para leer en voz alta. Abre una noticia o un artículo.' });
          return false;
        }
        return async(leer(ps.map(textoLimpio), ps, false));
      }
      case 'ttsStop':
        pararVoz();
        responder({ ok: true });
        return false;
      case 'reset':
        restablecer();
        aviso('La página vuelve a estar como al principio.', 'ok');
        responder({ ok: true });
        return false;
      case 'stats':
        responder(estadisticas());
        return false;
      case 'focusMove':
        if (foco) irA(foco.i + (msg.d || 0));
        responder({ ok: !!foco, foco: estadoFoco() });
        return false;
      case 'focusRead':
        if (!foco) {
          responder({ ok: false });
          return false;
        }
        return async(leer([textoLimpio(foco.ps[foco.i])]));
      case 'pictoPalabras':
        return async(palabrasParaPictos(msg.density));
      case 'resaltarIcono': {
        const ic = iconos[msg.i];
        if (ic) irAParrafo(ic.parrafo);
        responder({ ok: !!ic });
        return false;
      }
      case 'resaltarPalabra':
        responder(resaltarPalabra(String(msg.palabra || '')));
        return false;
      case 'irAParrafo':
        irAParrafo(msg.i || 0);
        responder({ ok: true });
        return false;
      case 'toast':
        aviso(msg.text, msg.kind);
        responder({ ok: true });
        return false;
    }
    return false;
  }
  chrome.runtime.onMessage.addListener(alMensaje);

  // requestAnimationFrame: varios cambios seguidos se aplican una sola vez, y si la pestaña no
  // se está viendo no se ejecuta hasta que el usuario vuelve a ella.
  let ajustesPendientes = null;
  let aplicacionProgramada = false;
  function programarAjustes(s) {
    ajustesPendientes = s;
    if (aplicacionProgramada) return;
    aplicacionProgramada = true;
    requestAnimationFrame(() => {
      aplicacionProgramada = false;
      const x = ajustesPendientes;
      ajustesPendientes = null;
      if (x && !retirado) aplicarAjustes(x);
    });
  }

  const mezclarDefecto = (s) => ClyarPerfiles.mezclar(ClyarPerfiles.DEFAULTS, s);
  // Al cargarse no se aplica nada: se espera al mensaje «aplicar» (o a content/auto.js en los
  // sitios fijados y en el arranque automático).
})();
