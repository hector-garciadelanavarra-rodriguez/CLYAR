// CLYAR - ventana del resumen completo (0.4.9).
// Resume la página entera por apartados: «De qué trata», un párrafo por apartado y los datos
// importantes. Solo frases copiadas del original (ClyarResumen.resumirCompleto), calculado aquí, en
// la propia ventana: nunca en la página.
// Como la ventana de pictogramas, sigue a la pestaña que el usuario está leyendo, y el resumen
// queda ligado a su página (como el resultado del panel desde la 0.4.8): en otra pestaña se oculta,
// si su pestaña navega se borra, e «Ir al texto» solo actúa en su página.
(async () => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const NO_APTA = 'CLYAR no puede leer esta página. Abre una noticia o un artículo y prueba ahí.';
  const MSG_CORTO = 'Este texto ya es corto: se entiende mejor leyéndolo entero.';
  const MSG_POCAS = 'Este texto tiene pocas frases. Usa el «📰 Resumen corto» del panel: ya recoge sus ideas.';

  let ajustes = await ClyarStorage.leerAjustes();
  let origen = null; // { tabId, windowId, url sin «#», titulo }
  let res = null; // resultado de resumirCompleto
  let indices = []; // posición en la página de cada párrafo resumido
  let pidiendo = 0;

  const sinAncla = (u) => String(u || '').split('#')[0];
  const recortar = (s, n = 60) => (s.length > n ? `${s.slice(0, n - 1).trim()}…` : s);
  const esApta = (t) => !!(t && t.url && /^(https?|file):/.test(t.url));
  const perfil = () => ajustes.profile || 'lectura';
  const nodo = (tag, clase, texto) => {
    const n = document.createElement(tag);
    if (clase) n.className = clase;
    if (texto !== undefined) n.textContent = texto;
    return n;
  };

  function toast(texto) {
    const t = $('toast');
    t.textContent = texto;
    t.hidden = false;
    clearTimeout(toast.temporizador);
    toast.temporizador = setTimeout(() => (t.hidden = true), Math.max(3000, texto.length * 60));
  }

  // ------------------------------------------------------------- aspecto
  function luminancia(hex) {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  // Mismos colores, letra, tamaño e interlineado que el usuario eligió (como la ventana de pictogramas)
  function aplicarTema() {
    const r = document.documentElement.style;
    const c = ajustes.contrast;
    if (c.enabled) {
      r.setProperty('--fondo', c.bg);
      r.setProperty('--tarjeta', `color-mix(in srgb, ${c.fg} 6%, ${c.bg})`);
      r.setProperty('--texto', c.fg);
      r.setProperty('--texto-2', `color-mix(in srgb, ${c.fg} 80%, ${c.bg})`);
      r.setProperty('--borde', `color-mix(in srgb, ${c.fg} 38%, ${c.bg})`);
      r.setProperty('--acento', c.link);
      r.setProperty('--acento-claro', `color-mix(in srgb, ${c.link} 16%, ${c.bg})`);
      r.setProperty('--sobre-acento', luminancia(c.link) > 0.35 ? '#000000' : '#ffffff');
      $('logo').src = luminancia(c.bg) < 0.35 ? '../img/logo-oscuro.png' : '../img/logo-claro.png';
    } else {
      ['--fondo', '--tarjeta', '--texto', '--texto-2', '--borde', '--acento', '--acento-claro', '--sobre-acento'].forEach((v) => r.removeProperty(v));
      $('logo').src = '../img/logo-claro.png';
    }
    const fuentes = { atkinson: "'Clyar Atkinson', Verdana, sans-serif", opendyslexic: "'Clyar OpenDyslexic', sans-serif", verdana: 'Verdana, sans-serif', arial: 'Arial, sans-serif' };
    const ty = ajustes.typo || {};
    if (ty.enabled && fuentes[ty.font]) r.setProperty('--fuente', fuentes[ty.font]);
    else r.removeProperty('--fuente');
    if (ty.enabled) {
      r.setProperty('--tam', `${(17 * (ty.size || 100)) / 100}px`);
      r.setProperty('--interlineado', String(Math.max(1.6, ty.lineHeight || 1.6)));
      r.setProperty('--espaciado', ty.spacing ? '0.05em' : '0');
    } else ['--tam', '--interlineado', '--espaciado'].forEach((v) => r.removeProperty(v));
    document.body.dataset.perfil = perfil();
  }

  // ---------------------------------------- la pestaña que se está leyendo
  async function pestanaLectura() {
    try {
      const win = await chrome.windows.getLastFocused({ windowTypes: ['normal'] });
      const [t] = await chrome.tabs.query({ active: true, windowId: win.id });
      return t || null;
    } catch (e) {
      return null;
    }
  }
  const esOrigen = (t) => !!(t && origen && t.id === origen.tabId && sinAncla(t.url) === origen.url);

  function verEstado(que, texto) {
    $('neutro').hidden = que !== 'neutro';
    $('cargando').hidden = que !== 'cargando';
    $('resumen').hidden = que !== 'resumen';
    $('progreso').hidden = !(que === 'resumen' && perfil() === 'tdah' && res && res.apartados.length > 1);
    if (que === 'neutro') $('neutro-txt').textContent = texto || '';
    const hay = que === 'resumen' && res && !res.corto;
    ['copiar', 'escuchar', 'guardar'].forEach((id) => ($(id).disabled = !hay));
  }

  // Al cambiar de pestaña: el resumen se ve solo en su página
  async function seguir() {
    const t = await pestanaLectura();
    if (res && esOrigen(t)) {
      $('pagina').textContent = `Resumen de «${origen.titulo}»`;
      return verEstado('resumen');
    }
    if (!esApta(t)) {
      $('pagina').textContent = 'CLYAR no puede leer esta página';
      $('resumir').hidden = true;
      return verEstado('neutro', origen ? `Este resumen es de «${origen.titulo}». Vuelve a esa pestaña para verlo. ${NO_APTA}` : NO_APTA);
    }
    $('resumir').hidden = false;
    $('pagina').textContent = recortar(t.title || t.url);
    verEstado('neutro', origen ? `Este resumen es de «${origen.titulo}»: vuelve a esa pestaña para verlo, o resume la página que estás leyendo.` : 'Pulsa el botón para resumir la página que estás leyendo.');
  }

  // ---------------------------------------------------------- resumir
  async function resumirPestana(tabId) {
    const n = ++pidiendo;
    let t;
    try {
      t = await chrome.tabs.get(tabId);
    } catch (e) {
      return seguir();
    }
    if (!esApta(t)) return seguir();
    verEstado('cargando');
    try {
      // carga el lector de la página (sin aplicar ningún ajuste) y le pide el texto
      const r = await chrome.runtime.sendMessage({ type: 'clyar-inyectar', tabId });
      if (!r || !r.ok) throw new Error(NO_APTA);
      const d = await chrome.tabs.sendMessage(tabId, { type: 'getPageData' }, { frameId: 0 });
      if (n !== pidiendo) return;
      const textos = [];
      indices = [];
      (d.parrafos || []).forEach((p, i) => {
        if (p.enlaces || p.fuera) return;
        textos.push({ texto: p.limpio !== undefined ? p.limpio : p.original, lista: !!p.lista, apartado: p.apartado ?? null });
        indices.push(p.indice ?? i);
      });
      const apartados = (d.apartados || []).map((a) => ({ titulo: a.titulo, nivel: a.nivel }));
      const { resultado } = await ClyarMotor.resumirCompleto(textos, { perfil: perfil(), apartados });
      if (n !== pidiendo) return;
      let host = '';
      try {
        host = new URL(t.url).hostname;
      } catch (e) {
        /* sin host */
      }
      const titulo = (d.titulo || '').trim() || ClyarNLP.sinSufijo((t.title || '').trim(), { host }) || t.url;
      origen = { tabId, windowId: t.windowId, url: sinAncla(t.url), titulo: recortar(titulo), tituloEntero: titulo, urlEntera: t.url };
      res = resultado;
      pintar();
      $('pagina').textContent = `Resumen de «${origen.titulo}»`;
      verEstado('resumen');
      $('principal').focus({ preventScroll: true });
      window.scrollTo(0, 0);
    } catch (e) {
      if (n !== pidiendo) return;
      res = null;
      origen = null;
      verEstado('neutro', NO_APTA);
    }
  }

  function botonIr(p) {
    const k = indices[p];
    if (k === undefined) return null;
    const b = nodo('button', 'btn-link', 'Ir al texto ›');
    b.type = 'button';
    b.dataset.i = k;
    b.setAttribute('aria-label', 'Ir a este apartado en la página');
    return b;
  }

  // Lectura Fácil: una frase por línea
  function parrafoApartado(a) {
    const p = nodo('p', 'texto-apartado');
    if (perfil() === 'lectura') a.frases.forEach((f) => p.append(nodo('span', 'frase', f.texto), ' '));
    else p.textContent = a.texto;
    return p;
  }

  function pintar() {
    const cont = $('apartados');
    cont.innerHTML = '';
    $('indice-lista').innerHTML = '';
    $('datos').innerHTML = '';
    if (res.corto) {
      $('idea').textContent = res.motivo === 'pocas' ? MSG_POCAS : MSG_CORTO;
      $('minutos').textContent = '';
      $('indice').hidden = true;
      $('datos-sec').hidden = true;
      return;
    }
    $('idea').textContent = res.idea;
    // con textos de 1-2 minutos los minutos no dicen nada («1 min en lugar de 1 min»): se dan las palabras
    $('minutos').textContent = res.minutos.original > res.minutos.resumen ? `Lectura de ${res.minutos.resumen} min en lugar de ${res.minutos.original} min.` : `${res.palabras.resumen} palabras en lugar de ${res.palabras.original}.`;
    const conTitulos = res.apartados.some((a) => a.titulo);
    $('indice').hidden = !conTitulos || res.apartados.length < 2;
    const tdah = perfil() === 'tdah';
    res.apartados.forEach((a, j) => {
      const id = `ap-${j}`;
      const titulo = a.titulo || `Parte ${j + 1}`;
      if (conTitulos) {
        const li = nodo('li');
        const enl = nodo('a', '', titulo);
        enl.href = `#${id}`;
        li.append(enl);
        $('indice-lista').append(li);
      }
      const cuerpo = [parrafoApartado(a)];
      const acciones = nodo('div', 'acciones');
      const ir = botonIr(a.frases[0].p);
      if (ir) acciones.append(ir);
      // Dislexia: cada apartado se puede escuchar por separado
      if (perfil() === 'dislexia') {
        const oir = nodo('button', 'btn-link', '🔊 Escuchar');
        oir.type = 'button';
        oir.dataset.oir = j;
        oir.setAttribute('aria-label', `Escuchar el apartado «${titulo}»`);
        acciones.append(oir);
      }
      if (acciones.childNodes.length) cuerpo.push(acciones);
      let sec;
      if (tdah) {
        // Foco TDAH: un apartado a la vista; el primero abierto y los demás plegados
        sec = nodo('details', 'apartado');
        sec.id = id;
        if (j === 0) sec.open = true;
        const s = nodo('summary', '', titulo);
        sec.append(s, ...cuerpo);
      } else {
        sec = nodo('section', 'apartado');
        sec.id = id;
        sec.setAttribute('aria-labelledby', `${id}-t`);
        const h = nodo('h2', '', titulo);
        h.id = `${id}-t`;
        sec.append(h, ...cuerpo);
      }
      cont.append(sec);
    });
    if (res.datos.length) {
      res.datos.forEach((x) => $('datos').append(nodo('span', 'chip', x)));
      $('datos-sec').hidden = false;
    } else $('datos-sec').hidden = true;
    progreso();
  }

  // Foco TDAH: barra de avance y «Apartado n de m»
  function progreso() {
    if (!res || res.corto || perfil() !== 'tdah') return;
    const secs = [...document.querySelectorAll('.apartado')];
    const alto = document.documentElement.scrollHeight - innerHeight;
    const avance = alto > 0 ? Math.min(1, scrollY / alto) : 1;
    $('barra').style.width = `${Math.round(avance * 100)}%`;
    let n = 1;
    secs.forEach((s, j) => {
      if (s.getBoundingClientRect().top < innerHeight * 0.4) n = j + 1;
    });
    const abierto = document.activeElement && document.activeElement.closest && document.activeElement.closest('.apartado');
    if (abierto) n = secs.indexOf(abierto) + 1;
    $('progreso-txt').textContent = `Apartado ${n} de ${secs.length}`;
  }

  // -------------------------------------------------------- botones
  const textoPlano = () =>
    [`De qué trata: ${res.idea}`, '', ...res.apartados.flatMap((a) => [a.titulo, a.texto, '']), res.datos.length ? `Datos importantes: ${res.datos.join(' · ')}` : '']
      .filter((x, i, l) => x || (i > 0 && l[i - 1]))
      .join('\n')
      .trim();

  let hablando = false;
  async function escuchar(frases, boton) {
    if (hablando) {
      speechSynthesis.cancel();
      hablando = false;
      $('escuchar').textContent = '🔊 Escuchar todo';
      return;
    }
    const r = await ClyarVoz.hablar(frases, {
      alTerminar: () => {
        hablando = false;
        $('escuchar').textContent = '🔊 Escuchar todo';
      }
    });
    if (!r.ok) return toast(r.error);
    hablando = true;
    if (boton === $('escuchar')) boton.textContent = '⏹ Parar';
  }

  async function irAlTexto(i) {
    const t = await pestanaLectura();
    if (!esOrigen(t)) return toast(`Este resumen es de otra página: «${origen ? origen.titulo : ''}». Vuelve a ella para ir al texto.`);
    try {
      await chrome.runtime.sendMessage({ type: 'clyar-inyectar', tabId: t.id });
      await chrome.tabs.sendMessage(t.id, { type: 'irAParrafo', i }, { frameId: 0 });
      await chrome.windows.update(t.windowId, { focused: true });
    } catch (e) {
      toast(NO_APTA);
    }
  }

  document.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.id === 'resumir') {
      const t = await pestanaLectura();
      if (t) resumirPestana(t.id);
    } else if (b.id === 'cerrar') {
      speechSynthesis.cancel();
      window.close();
    } else if (b.id === 'copiar') {
      try {
        await navigator.clipboard.writeText(textoPlano());
        toast('Copiado ✓ Ya puedes pegarlo donde quieras.');
      } catch (err) {
        toast('No se ha podido copiar. Prueba otra vez.');
      }
    } else if (b.id === 'escuchar') {
      escuchar([res.idea, ...res.apartados.flatMap((a) => [a.titulo, ...a.frases.map((f) => f.texto)])], b);
    } else if (b.id === 'guardar') {
      const e2 = { title: origen.tituloEntero, url: origen.urlEntera, fecha: Date.now(), source: 'pagina', idea: res.idea, apartados: res.apartados, minutos: res.minutos, datos: res.datos };
      const blob = new Blob([ClyarExport.exportarHTML(e2)], { type: 'text/html' });
      const nombre = (origen.tituloEntero || 'resumen').replace(/[\\/:*?"<>|]+/g, '').slice(0, 60).trim() || 'resumen';
      try {
        await chrome.downloads.download({ url: URL.createObjectURL(blob), filename: `CLYAR - Resumen completo - ${nombre}.html` });
        toast('Resumen guardado ✓ Está en tus descargas.');
      } catch (err) {
        toast('No se ha podido guardar. Prueba otra vez.');
      }
    } else if (b.dataset.oir !== undefined) {
      const a = res.apartados[Number(b.dataset.oir)];
      escuchar([a.titulo, ...a.frases.map((f) => f.texto)].filter(Boolean), b);
    } else if (b.dataset.i !== undefined) {
      irAlTexto(Number(b.dataset.i));
    }
  });
  document.addEventListener('toggle', progreso, true);
  addEventListener('scroll', progreso, { passive: true });
  document.addEventListener('focusin', progreso);

  // ------------------------------------------------- seguir a la pestaña
  let temporizador = null;
  const seguirLuego = () => {
    clearTimeout(temporizador);
    temporizador = setTimeout(seguir, 200);
  };
  const miVentana = await chrome.windows.getCurrent();
  chrome.tabs.onActivated.addListener((info) => {
    if (info.windowId !== miVentana.id) seguirLuego();
  });
  chrome.windows.onFocusChanged.addListener((winId) => {
    if (winId !== chrome.windows.WINDOW_ID_NONE && winId !== miVentana.id) seguirLuego();
  });
  chrome.tabs.onUpdated.addListener((id, info, tab) => {
    // si la pestaña del resumen va a otra dirección (no un ancla), el resumen se borra
    if (origen && id === origen.tabId && info.url && sinAncla(info.url) !== origen.url) {
      res = null;
      origen = null;
      speechSynthesis.cancel();
      seguirLuego();
    } else if (info.status === 'complete' && tab.active && tab.windowId !== miVentana.id) seguirLuego();
  });
  chrome.tabs.onRemoved.addListener((id) => {
    if (origen && id === origen.tabId) {
      res = null;
      origen = null;
      seguirLuego();
    }
  });
  chrome.storage.onChanged.addListener(async (c, zona) => {
    if (zona === 'local' && c.settings) {
      const antes = perfil();
      ajustes = await ClyarStorage.leerAjustes();
      aplicarTema();
      if (res && antes !== perfil() && origen) resumirPestana(origen.tabId); // otro perfil, otro resumen
      else if (res) verEstado($('resumen').hidden ? 'neutro' : 'resumen', $('neutro-txt').textContent);
    }
  });
  // Pedido desde el panel con la ventana ya abierta
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg && msg.type === 'resumen-cargar' && msg.tabId) resumirPestana(msg.tabId);
    return false;
  });

  aplicarTema();
  const pedida = Number(new URLSearchParams(location.search).get('pestana'));
  if (pedida) resumirPestana(pedida);
  else seguir();
})();
