// CLYAR - lógica del panel lateral (común a todas las vistas de vistas.js)
(async () => {
  'use strict';
  const { PERFILES, TEMAS, PALETAS, DEFAULTS, ajustesDePerfil } = ClyarPerfiles;
  const S = ClyarStorage;
  const Motor = ClyarMotor;
  const $ = (id) => document.getElementById(id);
  const vista = $('vista');
  const pie = $('pie');

  let ajustes = await S.leerAjustes();
  let { temasPropios = {}, guiasVistas = {}, personal = {} } = await chrome.storage.local.get(['temasPropios', 'guiasVistas', 'personal']);
  const pasoGuia = {};
  const deshacerPila = [];
  let resaltando = false;
  let hablando = false;

  // ================================================================ utilidades
  let toastTimer = null;
  function toast(texto, tipo = '') {
    const t = $('toast');
    t.textContent = texto;
    t.className = `toast ${tipo}`;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (t.hidden = true), tipo === 'error' ? 6000 : 3500);
  }

  const leer = (o, p) => p.split('.').reduce((x, k) => (x == null ? x : x[k]), o);
  function escribir(o, p, v) {
    const ks = p.split('.');
    const ult = ks.pop();
    const dest = ks.reduce((x, k) => (x[k] = x[k] && typeof x[k] === 'object' ? x[k] : {}), o);
    dest[ult] = v;
  }

  // Guarda los ajustes y los aplica en la pestaña activa de esta ventana (y solo en ella).
  // { aplicar: false }: ajustes que no tocan la página (anuncios por red, arranque, sitios fijados).
  async function guardar({ aplicar = true } = {}) {
    await S.guardarAjustes(ajustes);
    if (aplicar) await aplicarAqui().catch(() => {});
  }

  // Pestaña sobre la que actúa el panel: la activa de su ventana. (Solo para las pruebas
  // automáticas, con el panel abierto como pestaña: ?pestana=<id> fija otra.)
  const PESTANA_PRUEBA = Number(new URLSearchParams(location.search).get('pestana')) || 0;
  // (0.4.8, solo pruebas) ?ventana=<id>: la pestaña activa de esa ventana, como el panel de verdad
  const VENTANA_PRUEBA = Number(new URLSearchParams(location.search).get('ventana')) || 0;
  async function pestana() {
    if (PESTANA_PRUEBA) return chrome.tabs.get(PESTANA_PRUEBA).catch(() => null);
    if (VENTANA_PRUEBA) return (await chrome.tabs.query({ active: true, windowId: VENTANA_PRUEBA }))[0];
    const [t] = await chrome.tabs.query({ active: true, currentWindow: true });
    return t;
  }

  const NO_APTA = 'CLYAR no puede leer esta página. Abre una noticia o un artículo y prueba ahí.';
  // (0.4.11) Los mensajes escritos por CLYAR se enseñan tal cual; los fallos internos de Chrome
  // (en inglés y con tecnicismos), con esta frase
  const FALLO = 'Algo ha fallado. Recarga la página y prueba otra vez.';
  const aviso = (texto) => Object.assign(new Error(texto), { claro: true });
  const explicar = (e) => (e && e.claro ? e.message : FALLO);
  const esApta = (t) => !!(t && t.url && /^(https?|file):/.test(t.url));

  // Órdenes al service worker sobre la pestaña activa (él tiene la única lista de archivos)
  async function ordenar(type, extra = {}) {
    const t = await pestana();
    if (!esApta(t)) throw aviso(NO_APTA);
    const r = await chrome.runtime.sendMessage({ type, tabId: t.id, ...extra });
    if (!r || !r.ok) throw aviso(NO_APTA);
    return r;
  }
  const aplicarAqui = (extra) => ordenar('clyar-aplicar', extra);
  const desactivarAqui = () => ordenar('clyar-desactivar');

  // Envía un mensaje al content script de la pestaña activa. Las acciones que pulsa el usuario
  // (resumir, simplificar, leer…) lo cargan si hace falta, SIN aplicar ajustes; las consultas
  // del panel ({ inyectar: false }) nunca cargan nada en la página.
  async function enviar(msg, { inyectar = true } = {}) {
    const t = await pestana();
    if (!esApta(t)) throw aviso(NO_APTA);
    if (inyectar) await ordenar('clyar-inyectar');
    try {
      return await chrome.tabs.sendMessage(t.id, msg, { frameId: 0 });
    } catch (e) {
      throw aviso(NO_APTA);
    }
  }

  async function conEspera(boton, fn) {
    boton && boton.classList.add('ocupado');
    try {
      return await fn();
    } catch (e) {
      toast(explicar(e), 'error');
    } finally {
      boton && boton.classList.remove('ocupado');
    }
  }

  // ================================================ avisos del content script
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg && msg.type === 'clyar-estado') pintarFoco(msg.foco);
    return false;
  });

  // ================================================================== vistas
  function montarVista() {
    const id = ajustes.profile && PERFILES[ajustes.profile] ? ajustes.profile : 'inicio';
    document.body.className = `tema-${id}`;
    aplicarTemaPanel(id);
    erroresHex.clear(); // los campos se pintan de nuevo con los colores guardados
    const v = ClyarVistas[id]({ ajustes, temasPropios, guia: guiaActual(id) });
    vista.innerHTML = v.main;
    pie.innerHTML = v.pie;
    origenResultado = null; // la vista nueva no trae el resultado anterior
    pintarControles();
    pintarHistorial();
    pintarEstado();
    pintarFocoBotones();
    pintarActivo();
    pintarOpciones();
  }

  // ------------------------------------------------------------- tutorial
  const GUIAS = {
    lectura: [
      'Arriba tienes las herramientas de Lectura Fácil; el resto está en «Más ayudas». Son las mismas en los 3 perfiles.',
      'Selecciona un texto en la página y pulsa «Resumir selección» o «Simplificar selección» aquí, o usa el botón derecho del ratón. Para la página entera: «📰 Resumen corto» o «📖 Resumen completo».',
      'Para ver los pictogramas ARASAAC en una ventana aparte, abre «Pictogramas» en «Más ayudas».',
      '«↺ Restablecer vista» deja la página como estaba.'
    ],
    dislexia: [
      'Pulsa «Reproducir» para escuchar el texto mientras lo lees.',
      'Debajo de las herramientas puedes cambiar el tamaño de letra y encender la regla de lectura: una banda de color que acompaña cada línea.',
      'En «Personalizar la lectura» puedes cambiar el tipo de letra y el espacio.',
      '«↺ Restablecer vista» deja la página como estaba.'
    ],
    tdah: [
      'Pulsa «▶ Empezar lectura enfocada» para leer párrafo a párrafo con las flechas ↑ ↓.',
      'Empieza por «📰 Resumen corto» (idea principal y 3 puntos) para saber de qué va el texto. «📖 Resumen completo» lo cuenta por apartados, en una ventana aparte.',
      'Lo demás está plegado en «Más ayudas», para no distraerte.',
      'Si quieres un aviso para descansar, actívalo en «Personalizar la lectura».'
    ],
    contraste: [
      'Cambia los colores, el grosor y el tamaño. Los cambios se ven al momento.',
      'Elige una plantilla (también para daltonismo) o pon los tuyos en «Elegir mis colores».',
      '«✓ Se lee bien» quiere decir que el texto se distingue bien del fondo.',
      'Todo lo que cambies se guarda solo y se aplica también a los otros 3 perfiles.'
    ]
  };
  function guiaActual(id) {
    if (!GUIAS[id] || guiasVistas[id]) return null;
    const i = pasoGuia[id] || 0;
    return { paso: i + 1, total: GUIAS[id].length, texto: GUIAS[id][i] };
  }

  // ======================================================== enlace de ajustes
  const GRUPO_ACTIVA = { typo: 'typo.enabled', pictos: 'pictos.enabled', contrast: 'contrast.enabled', regla: 'ruler' };

  function guardarDeshacer() {
    deshacerPila.push(JSON.stringify(ajustes));
    if (deshacerPila.length > 40) deshacerPila.shift();
  }

  // «Sin anuncios» (bloqueo por red) es de todo el navegador y no depende del perfil: se conserva
  // al elegir o cerrar un perfil, al restablecer y al deshacer.
  const conAnuncios = (nuevos) => Object.assign(nuevos, { sinAnuncios: !!ajustes.sinAnuncios });

  async function cambiarAjuste(path, valor) {
    if (path === 'sinAnuncios') {
      // solo toca las reglas de red (background.js): no aplica nada en la pestaña
      ajustes.sinAnuncios = !!valor;
      await guardar({ aplicar: false });
      // (0.4.6 · F2) Los huecos se ocultan y vuelven al momento; lo que ya se descargó, al recargar
      toast(valor ? 'Anuncios ocultos en todas las páginas. Si aún ves alguno, recarga la página.' : 'Los anuncios vuelven a verse. Recarga la página si falta alguno.', 'ok');
      return;
    }
    guardarDeshacer();
    escribir(ajustes, path, valor);
    const grupo = path.split('.')[0];
    if (GRUPO_ACTIVA[grupo] && path !== GRUPO_ACTIVA[grupo]) escribir(ajustes, GRUPO_ACTIVA[grupo], true);
    if (['contrast.bg', 'contrast.fg', 'contrast.link'].includes(path)) ajustes.contrast.theme = 'custom';
    pintarControles();
    await guardar();
    if (RUTAS_PERSONALES.test(path)) {
      const cambios = { [path]: valor };
      if (GRUPO_ACTIVA[grupo] && path !== GRUPO_ACTIVA[grupo]) cambios[GRUPO_ACTIVA[grupo]] = true;
      if (grupo === 'contrast') cambios['contrast.theme'] = ajustes.contrast.theme;
      await recordarPersonal(cambios);
    }
  }

  // ===================== Personalización de Alto Contraste compartida con los demás perfiles
  // Todo lo que se toca en Alto Contraste (colores, letra, bordes, puntero, brillo) se guarda
  // solo y se aplica también a Lectura Fácil, Dislexia y Foco TDAH: en la página y en el panel.
  const RUTAS_PERSONALES = /^(contrast|typo|visual|filtro|estilos)\./;
  async function recordarPersonal(cambios) {
    if (ajustes.profile !== 'contraste') return;
    Object.assign(personal, cambios);
    await chrome.storage.local.set({ personal });
  }
  function conPersonal(a) {
    for (const [p, v] of Object.entries(personal)) escribir(a, p, v);
    return a;
  }

  const FUENTES_PANEL = {
    atkinson: "'Clyar Atkinson', Verdana, sans-serif",
    opendyslexic: "'Clyar OpenDyslexic', 'Clyar Atkinson', sans-serif",
    verdana: 'Verdana, Tahoma, sans-serif',
    arial: 'Arial, Helvetica, sans-serif'
  };
  const VARIABLES_PANEL = ['--fondo', '--tarjeta', '--texto', '--texto-2', '--borde', '--acento', '--azul', '--azul-2', '--azul-claro', '--sobre-acento', '--grosor', '--fuente', '--tam', '--interlineado'];

  // Pinta el panel de los otros perfiles con los colores y la letra elegidos en Alto Contraste
  function aplicarTemaPanel(id) {
    const b = document.body.style;
    VARIABLES_PANEL.forEach((v) => b.removeProperty(v));
    b.removeProperty('letter-spacing');
    b.removeProperty('font-weight');
    let oscuro = id === 'contraste';
    if (id !== 'contraste') {
      const claves = Object.keys(personal);
      if (claves.some((k) => k.startsWith('contrast.')) && ajustes.contrast.enabled) {
        const c = ajustes.contrast;
        b.setProperty('--fondo', c.bg);
        b.setProperty('--tarjeta', `color-mix(in srgb, ${c.fg} 6%, ${c.bg})`);
        b.setProperty('--texto', c.fg);
        b.setProperty('--texto-2', `color-mix(in srgb, ${c.fg} 80%, ${c.bg})`);
        b.setProperty('--borde', `color-mix(in srgb, ${c.fg} 38%, ${c.bg})`);
        ['--acento', '--azul', '--azul-2'].forEach((v) => b.setProperty(v, c.link));
        b.setProperty('--azul-claro', `color-mix(in srgb, ${c.link} 16%, ${c.bg})`);
        b.setProperty('--sobre-acento', luminancia(c.link) > 0.35 ? '#000000' : '#ffffff');
        b.setProperty('--grosor', { normal: '1px', marcado: '2px', ultra: '3px' }[c.border] || '2px');
        document.body.classList.add('tema-personal');
        oscuro = luminancia(c.bg) < 0.35;
      }
      if (['typo.font', 'typo.size', 'typo.weight', 'typo.spacing', 'typo.lineHeight'].some((k) => k in personal) && ajustes.typo.enabled) {
        const t = ajustes.typo;
        if (FUENTES_PANEL[t.font]) b.setProperty('--fuente', FUENTES_PANEL[t.font]);
        b.setProperty('--tam', `${Math.min(19, Math.max(13, (14 * t.size) / 100))}px`);
        if ('typo.lineHeight' in personal) b.setProperty('--interlineado', String(Math.min(t.lineHeight, 2)));
        if (t.spacing) b.setProperty('letter-spacing', '0.04em');
        if (t.weight && t.weight !== 'normal') b.setProperty('font-weight', t.weight === 'negrita' ? '700' : '600');
      }
    }
    $('logo').src = oscuro ? '../img/logo-oscuro.png' : '../img/logo-claro.png';
  }

  const FORMATOS = {
    x: (v) => `${Number(v).toFixed(1)}×`,
    pct: (v) => `${v}%`,
    confort: (v) => `${v}% brillo`
  };

  // (0.4.10) Códigos HEX mal escritos que siguen en su campo: ruta → { texto, base (color que había) }.
  // Lo escrito y su error se quedan hasta corregirlo o hasta que ese color cambie por otro camino.
  const erroresHex = new Map();

  function pintarControles() {
    document.querySelectorAll('[data-set]').forEach((el) => {
      const v = leer(ajustes, el.dataset.set);
      if ('hex' in el.dataset && erroresHex.has(el.dataset.set)) {
        if (erroresHex.get(el.dataset.set).base === v) return;
        erroresHex.delete(el.dataset.set);
      }
      if (el.classList.contains('seg')) {
        el.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(String(b.dataset.v) === String(v))));
      } else if (el.type === 'checkbox') el.checked = !!v;
      else if (document.activeElement !== el) el.value = v ?? '';
    });
    document.querySelectorAll('[data-out]').forEach((el) => {
      const v = leer(ajustes, el.dataset.out);
      el.textContent = (FORMATOS[el.dataset.fmt] || String)(v);
    });
    document.querySelectorAll('[data-perfil]').forEach((b) => b.setAttribute('aria-checked', String(ajustes.profile === b.dataset.perfil)));
    document.querySelectorAll('[data-preset]').forEach((b) => b.setAttribute('aria-pressed', String(ajustes.contrast.theme === b.dataset.preset)));
    // Paletas de acento: grupo de radio (una sola parada de tabulador, flechas para moverse)
    const paletaActual = PALETAS[ajustes.contrast.paleta] ? ajustes.contrast.paleta : 'amarillo';
    const oscuroPanel = luminancia(ajustes.contrast.bg) < 0.35;
    document.querySelectorAll('[data-paleta]').forEach((b) => {
      const activa = b.dataset.paleta === paletaActual;
      b.setAttribute('aria-checked', String(activa));
      b.tabIndex = activa ? 0 : -1;
      const m = b.querySelector('.pal-muestra');
      if (m) m.style.background = PALETAS[b.dataset.paleta][oscuroPanel ? 'oscuro' : 'claro'].acento;
    });
    document.querySelectorAll('[data-accion-toggle="resaltar"]').forEach((c) => (c.checked = resaltando));
    document.querySelectorAll('[data-voz]').forEach((b) => (b.textContent = hablando ? '■ Parar' : 'Reproducir'));
    pintarContraste();
    pintarChipsDislexia();
    document.body.classList.toggle('panel-od', ajustes.profile === 'dislexia' && ajustes.typo.font === 'opendyslexic');
  }

  // Contraste WCAG 2.2 calculado en vivo
  function luminancia(hex) {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  function ratio(a, b) {
    const [l1, l2] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
    return (l1 + 0.05) / (l2 + 0.05);
  }
  const cifraContraste = (r) => (r < 4.5 ? Math.min(r, 4.4) : r).toFixed(1).replace('.', ','); // 4,46 no se enseña como 4,5
  // Error de cada color junto a su campo: primero el código mal escrito; si no, el poco contraste
  function pintarErroresColor() {
    const c = ajustes.contrast;
    const poco = (color) => {
      const r = ratio(c.bg, color);
      if (r >= 4.5) return '';
      const n = cifraContraste(r);
      return `✗ Se lee mal sobre este fondo: ${n}:1. Hace falta 4,5:1 o más: elige un color más ${luminancia(c.bg) > 0.18 ? 'oscuro' : 'claro'}.`;
    };
    document.querySelectorAll('[data-error]').forEach((p) => {
      const path = p.dataset.error;
      const mal = erroresHex.get(path);
      const txt = mal
        ? /^[0-9a-f]{6}$/i.test(mal.texto)
          ? `✗ A este código de color le falta «#» delante. Escribe #${mal.texto.toUpperCase()}.`
          : '✗ Este código de color no vale. Escribe # y 6 números o letras de la A a la F, por ejemplo #1A2B3C.'
        : path === 'contrast.bg' ? '' : poco(leer(ajustes, path));
      if (p.textContent !== txt) p.textContent = txt; // solo se anuncia si cambia
      const campo = document.querySelector(`.hex[data-set="${path}"]`);
      if (txt) campo.setAttribute('aria-invalid', 'true');
      else campo.removeAttribute('aria-invalid');
    });
  }
  function pintarContraste() {
    const box = $('con-check');
    if (!box) return;
    pintarErroresColor();
    const c = ajustes.contrast;
    const rt = ratio(c.bg, c.fg);
    const rl = ratio(c.bg, c.link);
    const min = Math.min(rt, rl);
    box.innerHTML = `${min >= 4.5 ? '✓ Se lee bien' : '✗ Se lee mal'} <small>(WCAG 2.2, 4,5:1) · Texto ${cifraContraste(rt)}:1 · Enlaces ${cifraContraste(rl)}:1</small>`;
    box.className = `contraste-check ${min >= 4.5 ? 'bien' : 'mal'}`;
    // Colores elegidos que la página corrige sola (mismo tono, más claro u oscuro): se avisa
    const aviso = $('con-ajuste');
    if (aviso) {
      const k = ClyarPerfiles.tokens(c);
      const partes = [];
      const describir = (nombre, antes, despues) => `Tu color de ${nombre} (${antes}) no se leería bien sobre este fondo: en la página se usa <span class="pal-muestra" style="background:${despues}" aria-hidden="true"></span> ${despues}, del mismo tono pero ${luminancia(despues) > luminancia(antes) ? 'más claro' : 'más oscuro'}.`;
      if (k.ajustados.includes('enlace')) partes.push(describir('enlaces', c.link, k.enlace));
      if (k.ajustados.includes('texto')) partes.push(describir('texto', c.fg, k.texto));
      aviso.hidden = !partes.length;
      aviso.innerHTML = partes.map((p) => `<p>⚙️ ${p}</p>`).join('');
    }
    const chip = $('con-nivel');
    if (chip) {
      chip.textContent = min >= 7 ? 'Se lee muy bien' : min >= 4.5 ? 'Se lee bien' : 'Se lee mal';
      chip.className = `chip ${min >= 4.5 ? 'chip-ok' : 'chip-off'}`;
    }
    const prev = $('con-preview');
    if (prev) {
      prev.style.background = c.bg;
      prev.style.color = c.fg;
      prev.style.borderColor = c.fg;
      prev.style.borderWidth = { normal: '1px', marcado: '2px', ultra: '4px' }[c.border] || '2px';
      prev.querySelector('u').style.color = c.link;
      const kw = prev.querySelector('.pv-kw');
      if (kw) {
        const k = ClyarPerfiles.tokens(c);
        kw.style.background = k.resalte;
        kw.style.color = k.texto;
      }
    }
  }

  function pintarChipsDislexia() {
    const box = $('chips-dislexia');
    if (!box) return;
    const t = ajustes.typo;
    const fuente = { atkinson: 'Atkinson Hyperlegible', opendyslexic: 'OpenDyslexic', verdana: 'Verdana', arial: 'Arial', original: 'Fuente original' }[t.font];
    const chips = [
      fuente,
      `Interlineado ${Number(t.lineHeight).toFixed(1)}×`,
      t.spacing ? 'Letras separadas' : 'Letras sin separar',
      ajustes.ruler ? `Regla: ${ajustes.regla.color} ${ajustes.regla.lineas} lín.` : 'Sin regla',
      t.align === 'izquierda' ? 'Alineado a la izquierda' : 'Alineado como la página'
    ];
    box.innerHTML = chips.map((c) => `<span class="chip chip-suave">✓ ${c}</span>`).join('');
  }

  // ================================================================ eventos
  document.addEventListener('change', (e) => {
    const el = e.target;
    if (el.id === 'archivo') {
      if (el.files[0]) procesarArchivo(el.files[0]);
      el.value = '';
      return;
    }
    if (el.id === 'arranque-auto') return cambiarArranque(el.checked);
    if (el.id === 'fijar-sitio') return cambiarSitioFijado(el.dataset.sitio, el.checked);
    if (el.dataset.accionToggle === 'resaltar') return accionResaltar(el.checked);
    const path = el.dataset.set;
    if (!path) return;
    let v;
    if (el.type === 'checkbox') v = el.checked;
    else if (el.type === 'range' || el.type === 'number') v = Number(el.value);
    else if ('hex' in el.dataset) {
      if (!/^#[0-9a-f]{6}$/i.test(el.value.trim())) {
        erroresHex.set(path, { texto: el.value.trim(), base: leer(ajustes, path) });
        return pintarErroresColor();
      }
      erroresHex.delete(path);
      v = el.value.trim().toLowerCase();
    } else v = el.value;
    cambiarAjuste(path, v);
  });

  // Vista previa en vivo mientras se arrastra un control
  document.addEventListener('input', (e) => {
    const el = e.target;
    if (!el.dataset.set || el.type === 'checkbox' || 'hex' in el.dataset) return;
    const v = el.type === 'range' ? Number(el.value) : el.value;
    escribir(ajustes, el.dataset.set, v);
    if (el.type === 'color') {
      ajustes.contrast.theme = 'custom';
      erroresHex.delete(el.dataset.set);
    }
    document.querySelectorAll(`[data-out="${el.dataset.set}"]`).forEach((o) => (o.textContent = (FORMATOS[o.dataset.fmt] || String)(v)));
    document.querySelectorAll(`.hex[data-set="${el.dataset.set}"]`).forEach((h) => (h.value = v));
    pintarContraste();
  });

  document.addEventListener('click', (e) => {
    const b = e.target.closest('button, [data-accion]');
    if (!b) return;
    const segEl = b.closest('.seg[data-set]');
    if (segEl && b.dataset.v !== undefined) {
      return cambiarAjuste(segEl.dataset.set, 'num' in segEl.dataset ? Number(b.dataset.v) : b.dataset.v);
    }
    if (b.dataset.perfil) return elegirPerfil(b.dataset.perfil);
    if (b.dataset.preset) return aplicarTema(b.dataset.preset);
    if (b.dataset.paleta) return elegirPaleta(b.dataset.paleta);
    if (b.dataset.tab) return cambiarPestana(b.dataset.tab);
    if (b.dataset.accion && ACCIONES[b.dataset.accion]) {
      e.preventDefault();
      ACCIONES[b.dataset.accion](b);
    }
  });

  // (0.4.8) Cómo se movió el usuario por última vez (ratón o teclado): con ratón, «Pausar» no pinta
  // el anillo de foco aunque Chrome marque ese foco como visible en el panel lateral
  document.addEventListener('pointerdown', () => (document.documentElement.dataset.modo = 'raton'), true);
  document.addEventListener('keydown', (e) => {
    if (!['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) document.documentElement.dataset.modo = 'teclado';
  }, true);

  document.addEventListener('keydown', (e) => {
    // Flechas dentro del grupo de paletas (patrón radiogroup de WAI-ARIA)
    const pal = e.target.closest && e.target.closest('[data-paleta]');
    if (pal && ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
      e.preventDefault();
      const todos = [...pal.parentElement.querySelectorAll('[data-paleta]')];
      const i = todos.indexOf(pal);
      const j = e.key === 'Home' ? 0 : e.key === 'End' ? todos.length - 1 : (i + (/Right|Down/.test(e.key) ? 1 : -1) + todos.length) % todos.length;
      elegirPaleta(todos[j].dataset.paleta).then(() => {
        const nuevo = document.querySelector(`[data-paleta="${todos[j].dataset.paleta}"]`);
        if (nuevo) nuevo.focus();
      });
      return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.id === 'zona') {
      e.preventDefault();
      $('archivo').click();
    }
  });

  // arrastrar y soltar archivos
  document.addEventListener('dragover', (e) => {
    const z = e.target.closest && e.target.closest('.zona');
    if (!z) return;
    e.preventDefault();
    z.classList.add('encima');
  });
  document.addEventListener('dragleave', (e) => {
    const z = e.target.closest && e.target.closest('.zona');
    if (z) z.classList.remove('encima');
  });
  document.addEventListener('drop', (e) => {
    const z = e.target.closest && e.target.closest('.zona');
    if (!z) return;
    e.preventDefault();
    z.classList.remove('encima');
    if (e.dataTransfer.files[0]) procesarArchivo(e.dataTransfer.files[0]);
  });

  function cambiarPestana(tab) {
    document.querySelectorAll('[data-tab]').forEach((t) => t.setAttribute('aria-selected', String(t.dataset.tab === tab)));
    document.querySelectorAll('[data-panel]').forEach((p) => (p.hidden = p.dataset.panel !== tab));
  }

  // ================================================================ perfiles
  async function elegirPerfil(id) {
    // Pulsar otra vez el perfil activo lo cierra: se quitan sus opciones y la página vuelve a su aspecto original
    if (ajustes.profile === id) return cerrarPerfil();
    guardarDeshacer();
    ajustes = conAnuncios(conPersonal(ajustesDePerfil(id)));
    ajustes.active = true;
    await chrome.storage.local.set({ ultimoPerfil: id }); // para el atajo de teclado
    await guardar();
    resaltando = false;
    montarVista();
    // (0.4.9) La vista se vuelve a pintar: el foco va a la tarjeta del perfil elegido
    const tarjeta = document.querySelector(`[data-perfil="${id}"]`);
    if (tarjeta) tarjeta.focus();
    // (0.4.6) Elegir un perfil solo cambia el aspecto: ninguna acción se lanza sola
    toast(`Perfil «${PERFILES[id].nombre}» activado`, 'ok');
    setTimeout(pintarEstado, 1500);
  }

  async function cerrarPerfil() {
    guardarDeshacer();
    const nombre = PERFILES[ajustes.profile].nombre;
    ajustes = conAnuncios(structuredClone(DEFAULTS));
    // cerrar el perfil = la página de esta pestaña vuelve a estar como antes de aplicar CLYAR
    await guardar({ aplicar: false });
    resaltando = false;
    hablando = false;
    await desactivarAqui().catch(() => {});
    montarVista();
    toast(`Perfil «${nombre}» cerrado`, 'ok');
  }

  async function guardarTema() {
    const c = ajustes.contrast;
    temasPropios = { personal: { nombre: 'Mi tema', bg: c.bg, fg: c.fg, link: c.link } };
    await chrome.storage.local.set({ temasPropios });
    ajustes.contrast.theme = 'personal';
    await guardar();
    await recordarPersonal({ 'contrast.bg': c.bg, 'contrast.fg': c.fg, 'contrast.link': c.link, 'contrast.theme': 'personal', 'contrast.enabled': true });
    montarVista();
    document.querySelector('[data-accion="guardar-tema"]')?.focus(); // la vista se vuelve a pintar
    toast('Colores guardados ✓ Los tienes en «Plantillas y daltonismo», con el nombre «Mi tema».', 'ok');
  }

  async function aplicarTema(id) {
    const t = TEMAS[id] || temasPropios[id];
    if (!t) return;
    erroresHex.clear();
    guardarDeshacer();
    Object.assign(ajustes.contrast, { bg: t.bg, fg: t.fg, link: t.link, theme: id, enabled: true });
    pintarControles();
    await guardar();
    await recordarPersonal({ 'contrast.bg': t.bg, 'contrast.fg': t.fg, 'contrast.link': t.link, 'contrast.theme': id, 'contrast.enabled': true });
    toast(`Plantilla «${t.nombre}» aplicada`, 'ok');
  }

  // Paleta de acento: cambia el acento, el foco y las palabras clave; también el color de los
  // enlaces, salvo en los temas de daltonismo (su color de enlace está elegido a propósito).
  // Si luego el usuario cambia el color de los enlaces a mano, manda el suyo.
  async function elegirPaleta(id) {
    if (!PALETAS[id]) return;
    guardarDeshacer();
    const link = ClyarPerfiles.enlaceDePaleta(ajustes.contrast, id);
    Object.assign(ajustes.contrast, { paleta: id, link, enabled: true });
    pintarControles();
    await guardar();
    await recordarPersonal({ 'contrast.paleta': id, 'contrast.link': link, 'contrast.enabled': true, 'contrast.theme': ajustes.contrast.theme });
    toast(`Color de acento: ${PALETAS[id].nombre}`, 'ok');
  }

  // Botón de la cabecera (0.4.6; antes, interruptor): CLYAR aplicado o no en ESTA pestaña (antes era una pausa global)
  async function cambiarActivo(on) {
    try {
      if (on) await aplicarAqui();
      else await desactivarAqui();
      toast(on ? 'CLYAR aplicado en esta pestaña' : 'CLYAR en pausa en esta pestaña: la página vuelve a verse como antes', 'ok');
    } catch (e) {
      toast(explicar(e), 'error');
    }
    await pintarActivo();
    pintarEstado();
  }

  // ------------------------------------------------ Cuándo se aplica CLYAR
  // Solo guarda la preferencia: el service worker registra o quita los scripts. No toca la
  // pestaña abierta (vale desde la próxima página que se cargue).
  async function cambiarArranque(auto) {
    await chrome.storage.local.set({ arranque: auto ? 'automatico' : 'demanda' });
    toast(auto ? 'CLYAR se aplicará solo en las páginas que cargues a partir de ahora.' : 'CLYAR solo se aplicará donde tú lo pidas.', 'ok');
    pintarOpciones();
  }
  // «Mantener en este sitio»: el sitio es protocolo + nombre sin «www.» + puerto, y vale con y sin
  // «www.» (lo registra background.js). Solo guarda la lista: no toca la pestaña abierta.
  function sitioDe(url) {
    try {
      const u = new URL(url);
      if (!/^https?:$/.test(u.protocol)) return null;
      return `${u.protocol}//${u.hostname.replace(/^www\./, '')}${u.port ? `:${u.port}` : ''}`;
    } catch (e) {
      return null;
    }
  }
  const nombreSitio = (s) => s.replace(/^https?:\/\//, '');
  async function cambiarSitioFijado(sitio, fijar) {
    if (!sitio) return;
    const { sitiosFijados = [] } = await chrome.storage.local.get('sitiosFijados');
    const lista = sitiosFijados.filter((s) => s !== sitio);
    if (fijar) lista.push(sitio);
    await chrome.storage.local.set({ sitiosFijados: lista });
    toast(
      fijar
        ? `CLYAR se aplicará solo cada vez que abras ${nombreSitio(sitio)} (también con «www.»).`
        : `${nombreSitio(sitio)} ya no está fijado: CLYAR no se aplicará solo al abrirlo.`,
      'ok'
    );
    pintarOpciones();
  }

  async function pintarOpciones() {
    const caja = $('arranque-auto');
    if (!caja) return;
    const { arranque = 'demanda', sitiosFijados = [] } = await chrome.storage.local.get(['arranque', 'sitiosFijados']);
    caja.checked = arranque === 'automatico';
    const sitio = sitioDe(((await pestana()) || {}).url);
    const zona = $('opciones-sitio');
    if (zona) {
      zona.innerHTML = sitio
        ? `<label class="opcion opcion-switch">
            <span class="opcion-txt">📌 Mantener en este sitio (<span data-nombre></span>)<small>También con «www.». Otros subdominios no. Vale desde la próxima vez que abras una página del sitio.</small></span>
            <span class="switch"><input type="checkbox" id="fijar-sitio"><span aria-hidden="true"></span></span>
          </label>`
        : '<p class="nota">Abre una página web para poder fijar su sitio.</p>';
      if (sitio) {
        zona.querySelector('[data-nombre]').textContent = nombreSitio(sitio);
        const c = $('fijar-sitio');
        c.dataset.sitio = sitio;
        c.checked = sitiosFijados.includes(sitio);
      }
    }
    const ul = $('sitios-fijados');
    if (ul) {
      ul.innerHTML = '';
      ul.hidden = !sitiosFijados.length;
      for (const s of sitiosFijados) {
        const li = document.createElement('li');
        li.innerHTML = '<div class="h-titulo"></div><div class="h-botones"><button type="button" class="btn-link peligro" data-accion="quitar-sitio">Quitar</button></div>';
        li.querySelector('.h-titulo').textContent = `📌 ${nombreSitio(s)}`;
        const b = li.querySelector('button');
        b.dataset.sitio = s;
        b.setAttribute('aria-label', `Quitar ${nombreSitio(s)} de los sitios fijados`);
        ul.append(li);
      }
    }
  }

  // Estado de la pestaña activa según el service worker: { apta, aplicada, ... }
  let estadoPestana = { apta: false, aplicada: false };
  async function leerEstadoPestana() {
    const t = await pestana();
    if (!esApta(t)) return (estadoPestana = { apta: false, aplicada: false });
    try {
      const r = await chrome.runtime.sendMessage({ type: 'clyar-estado-pestana', tabId: t.id });
      estadoPestana = r && r.ok ? { apta: true, ...r } : { apta: true, aplicada: false };
    } catch (e) {
      estadoPestana = { apta: true, aplicada: false };
    }
    return estadoPestana;
  }
  async function pintarActivo() {
    const e = await leerEstadoPestana();
    // Un solo botón: la etiqueta visible dice lo que hará al pulsarlo y el aria-label lo repite
    // (sin aria-pressed, que se anunciaría como «Pausar, pulsado»)
    const b = $('activo');
    const [ico, txt, etiqueta] = !e.apta
      ? ['—', 'No disponible', 'No disponible: CLYAR no se puede usar en esta página']
      : e.aplicada
        ? ['⏸', 'Pausar', 'Pausar CLYAR en esta pestaña']
        : ['▶', 'Activar', 'Activar CLYAR en esta pestaña'];
    b.disabled = !e.apta;
    b.dataset.estado = !e.apta ? 'no-apta' : e.aplicada ? 'aplicada' : 'lista';
    b.innerHTML = `<span aria-hidden="true">${ico}</span> ${txt}`;
    b.setAttribute('aria-label', etiqueta);
    b.title = etiqueta;
    // (0.4.11) El perfil es de todo el navegador, pero se aplica por pestaña: se dicen las dos cosas
    const p = PERFILES[ajustes.profile];
    const enPausa = !e.apta ? ' · no disponible en esta página' : e.aplicada ? '' : ' · en pausa en esta pestaña';
    $('perfil-cab').innerHTML = p ? `<span class="solo-lector">Perfil: </span><span aria-hidden="true">${p.icono}</span> ${p.nombre}${enPausa ? `<span>${enPausa}</span>` : ''}` : 'Sin perfil elegido';
    return e;
  }

  // ============================================================== resultados
  const opcionesMotor = () => ({ perfil: ajustes.profile });

  // (0.4.8) Cada resultado recuerda la página de la que sale (pestaña, dirección sin «#» y título).
  // Si la pestaña activa es otra, se oculta; si se vuelve a ella, se ve otra vez; si esa pestaña
  // navega a otra dirección, se borra. «Ir al texto» solo actúa en la página de origen.
  let origenResultado = null;
  const sinAncla = (u) => String(u || '').split('#')[0];
  const recortar = (s, n = 60) => (s.length > n ? `${s.slice(0, n - 1).trim()}…` : s);
  // (0.4.9) titulo: el de la página (h1 u og:title sin el nombre del sitio, de content.js); si no
  // llega, el de la pestaña sin « - Wikipedia, la enciclopedia libre», « | Marca»…
  async function origenActual(titulo) {
    const t = await pestana();
    if (!t) return null;
    let host = '';
    try {
      host = new URL(t.url).hostname;
    } catch (e) {
      /* dirección rara: sin host */
    }
    const base = (titulo || '').trim() || ClyarNLP.sinSufijo((t.title || '').trim(), { host }) || t.url || '';
    return { tabId: t.id, url: sinAncla(t.url), titulo: recortar(base) };
  }
  const esOrigen = (t) => !!(t && origenResultado && t.id === origenResultado.tabId && sinAncla(t.url) === origenResultado.url);
  async function comprobarOrigen() {
    const r = $('resultado');
    if (!r || !origenResultado) return;
    r.hidden = !esOrigen(await pestana());
  }
  function borrarResultado() {
    origenResultado = null;
    const r = $('resultado');
    if (!r) return;
    r.hidden = true;
    $('resultado-cuerpo').innerHTML = '';
  }

  // origen: { tabId, url, titulo } de la página (null: el resultado no depende de una página)
  // (0.4.8) Botón que generó el resultado: el foco vuelve a él al cerrarlo
  let botonDelResultado = null;
  function abrirResultado(titulo, origen = null) {
    const r = $('resultado');
    if (!r) return null;
    origenResultado = origen;
    const activo = document.activeElement;
    if (activo && activo !== document.body && !r.contains(activo)) botonDelResultado = activo;
    r.hidden = false;
    const t = $('resultado-titulo');
    t.textContent = titulo;
    const c = $('resultado-cuerpo');
    c.innerHTML = '';
    // arriba del todo (bajo la cabecera fija: scroll-margin-top en el CSS) y con el foco en el título
    const suave = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    r.scrollIntoView({ behavior: suave ? 'smooth' : 'auto', block: 'start' });
    t.focus({ preventScroll: true });
    return c;
  }
  const nodo = (tag, clase, texto) => {
    const n = document.createElement(tag);
    if (clase) n.className = clase;
    if (texto !== undefined) n.textContent = texto;
    return n;
  };

  function mostrarError(titulo, texto, origen = null) {
    const c = abrirResultado(titulo, origen);
    if (c) c.append(nodo('p', 'error', texto));
    else toast(texto, 'error');
  }

  // (0.4.7) Mensaje cuando el texto tiene tan pocas frases que el resumen sería casi el texto entero
  const MSG_CORTO = 'Este texto ya es corto: se entiende mejor leyéndolo entero.';
  // Párrafos que entran en el resumen y su posición en la página. Fuera: los bloques de enlaces
  // (0.4.7) y (0.4.9) las referencias, notas, fichas y citas (`fuera`); el texto va sin «[1]».
  function textosParaResumir(parrafos) {
    const textos = [];
    const indices = [];
    parrafos.forEach((p, i) => {
      if (p.enlaces || p.fuera) return;
      const texto = p.limpio !== undefined ? p.limpio : p.original;
      // (0.4.9 · 4) con su apartado (título h2/h3 de la página): el resumen reparte los puntos
      textos.push({ texto, lista: !!p.lista, apartado: p.apartado ?? null });
      indices.push(i);
    });
    return { textos, indices };
  }

  // Botón «Ir al texto»: lleva al párrafo de la página de donde sale el punto
  function botonIrAlTexto(i) {
    const b = nodo('button', 'btn-link', 'Ir al texto ›');
    b.type = 'button';
    b.dataset.accion = 'ir-parte';
    b.dataset.i = i;
    b.setAttribute('aria-label', 'Ir al texto de este punto en la página');
    return b;
  }

  // indices (solo al resumir la página): posición en la página de cada párrafo resumido
  function mostrarResumen(res, original, titulo, indices, origen = null) {
    const c = abrirResultado(titulo, origen);
    if (!c) return;
    if (res.corto) {
      c.append(nodo('p', 'nota', MSG_CORTO));
      return;
    }
    const enPagina = (p) => (indices && p !== null && p !== undefined ? indices[p] : undefined);
    if (res.idea) {
      const idea = nodo('div', 'res-idea');
      idea.append(nodo('strong', '', '💡 Idea principal'), nodo('p', '', res.idea));
      const k = enPagina(res.origen && res.origen.idea);
      if (k !== undefined) idea.append(botonIrAlTexto(k));
      c.append(idea);
    }
    const ul = nodo('ul');
    (res.puntos || []).forEach((p, j) => {
      const li = nodo('li', '', p);
      const k = enPagina(res.origen && res.origen.puntos[j]);
      if (k !== undefined) li.append(' ', botonIrAlTexto(k));
      ul.append(li);
    });
    c.append(ul);
    if (res.datos && res.datos.length) {
      c.append(nodo('strong', 'res-sub', 'Datos importantes'));
      const d = nodo('div', 'estado-chips');
      res.datos.forEach((x) => d.append(nodo('span', 'chip chip-suave', x)));
      c.append(d);
    }
    // transparencia: cuántos datos del original se conservan
    const cob = ClyarMock.cobertura(original, [res.idea, ...(res.puntos || []), ...(res.datos || [])].join(' '));
    if (cob.total) c.append(nodo('p', 'nota ok', `✓ Se conservan ${cob.presentes} de ${cob.total} cifras y nombres del texto original.`));
    // (0.4.7) El resumen no inventa frases: si las demás son muy largas, tiene menos puntos
    if (res.incompleto) c.append(nodo('p', 'nota', 'El resumen tiene pocos puntos porque muchas frases del texto son muy largas.'));
    // (0.4.9) Del resumen corto de la página al completo (de la misma página)
    if (indices) {
      const b = nodo('button', 'btn-link', '📖 Ver resumen completo');
      b.type = 'button';
      b.dataset.accion = 'resumen-completo';
      c.append(nodo('p', 'ver-completo', ''));
      c.lastChild.append(b);
    }
  }

  function mostrarEsquema(partes, origen = null) {
    const c = abrirResultado(origen ? `Partes de «${origen.titulo}»` : 'El texto, dividido en partes', origen);
    if (!c) return;
    const ol = nodo('ol', 'esquema');
    partes.forEach((p) => {
      const li = nodo('li');
      const cab = nodo('div', 'esq-cab');
      cab.append(nodo('strong', '', p.titulo));
      const ir = nodo('button', 'btn-link', 'Ir ›');
      ir.type = 'button';
      ir.dataset.accion = 'ir-parte';
      ir.dataset.i = p.desde;
      cab.append(ir);
      li.append(cab, nodo('p', '', p.idea));
      ol.append(li);
    });
    c.append(ol);
  }

  // ================================================================= acciones
  const ACCIONES = {
    resumir: (b) =>
      conEspera(b, async () => {
        const r = await enviar({ type: 'getSelection' });
        const texto = (r && r.text) || '';
        if (!texto) return mostrarError('Resumen', 'Primero selecciona en la página, con el ratón, el texto que quieres resumir. Después pulsa otra vez el botón.');
        if (texto.split(/\s+/).length < ClyarConfig.seleccion.minResumir) return mostrarError('Resumen', `El texto es muy corto para resumirlo: «${texto}». Selecciona un párrafo entero y prueba otra vez.`);
        const origen = await origenActual(r && r.titulo);
        const res = await Motor.resumir(texto, opcionesMotor());
        mostrarResumen(res.resultado, texto, origen ? `Resumen de tu selección en «${origen.titulo}»` : 'Resumen del texto seleccionado', undefined, origen);
      }),

    // Simplificar solo el texto seleccionado (sustituye al botón flotante de la página)
    'simplificar-seleccion': (b) =>
      conEspera(b, async () => {
        const r = await enviar({ type: 'getSelection' });
        const texto = (r && r.text) || '';
        if (!texto) return mostrarError('Lectura Fácil', 'Primero selecciona en la página, con el ratón, el texto que quieres simplificar. Después pulsa otra vez el botón.');
        if (texto.split(/\s+/).length < ClyarConfig.seleccion.minSimplificar) return mostrarError('Lectura Fácil', `El texto es muy corto para simplificarlo: «${texto}». Selecciona al menos una frase entera y prueba otra vez.`);
        const origen = await origenActual(r && r.titulo);
        const res = await Motor.simplificar(texto, opcionesMotor());
        const c = abrirResultado(origen ? `Lectura Fácil de tu selección en «${origen.titulo}»` : 'Texto seleccionado en Lectura Fácil', origen);
        if (c) c.append(nodo('p', '', res.resultado));
        else toast(res.resultado, 'ok');
      }),

    'resumir-pagina': (b) =>
      conEspera(b, async () => {
        const d = await enviar({ type: 'getPageData' });
        if (!d || !d.parrafos || !d.parrafos.length) throw aviso('Esta página tiene muy poco texto para resumirla. Abre una noticia o un artículo.');
        // (0.4.7) Sin los bloques de enlaces; cada punto recuerda su párrafo para «Ir al texto»
        const { textos, indices } = textosParaResumir(d.parrafos);
        if (!textos.length) throw aviso('Esta página tiene muy poco texto para resumirla. Abre una noticia o un artículo.');
        const origen = await origenActual(d.titulo);
        const res = await Motor.resumir(textos, opcionesMotor());
        mostrarResumen(res.resultado, textos.map((t) => (typeof t === 'string' ? t : t.texto)).join('\n'), origen ? `Resumen de «${origen.titulo}»` : 'Resumen de la página', indices, origen);
      }),

    esquema: (b) =>
      conEspera(b, async () => {
        const d = await enviar({ type: 'getPageData' });
        if (!d || !d.parrafos || d.parrafos.length < 2) throw aviso('Este texto es muy corto para dividirlo en partes. Prueba con uno más largo.');
        const origen = await origenActual(d.titulo);
        const r = await Motor.esquema(d.parrafos.map((p) => p.original), opcionesMotor());
        mostrarEsquema(r.resultado, origen);
      }),

    // (0.4.8) Solo en la página de la que sale el resultado
    'ir-parte': async (b) => {
      if (origenResultado && !esOrigen(await pestana())) return toast(`Este resultado es de otra página: «${origenResultado.titulo}». Vuelve a ella para ir al texto.`, 'error');
      return enviar({ type: 'irAParrafo', i: Number(b.dataset.i) }, { inyectar: false }).catch((e) => toast(explicar(e), 'error'));
    },

    // (0.4.6) El mismo botón pone y quita la simplificación de la página
    simplificar: (b) =>
      conEspera(b, async () => {
        if (estadoAcc.simplificada) {
          await enviar({ type: 'unsimplify' }, { inyectar: false });
          toast('Simplificación quitada: vuelves a ver el texto original.', 'ok');
        } else {
          const r = await enviar({ type: 'simplifyPage' });
          if (!r || !r.ok) throw aviso((r && r.error) || FALLO);
          // (0.4.6 · F1) Sin contador en el panel: la adaptación es perezosa y un «N de M» se quedaría viejo
          toast('Simplificando la página: los párrafos se adaptan según los lees.', 'ok');
        }
        await pintarEstadoYa();
        setTimeout(pintarEstado, 1500);
      }),

    // (0.4.6) El mismo botón subraya y quita las palabras difíciles
    vocab: (b) =>
      conEspera(b, async () => {
        if (estadoAcc.vocab) {
          await enviar({ type: 'vocabOff' }, { inyectar: false });
          toast('Palabras difíciles quitadas.', 'ok');
        } else {
          const r = await enviar({ type: 'vocab' });
          if (!r || !r.ok) throw aviso((r && r.error) || FALLO);
          toast(r.total ? `${r.total} palabras difíciles subrayadas. Pasa el ratón por encima.` : 'No hay palabras difíciles en esta página.', 'ok');
        }
        await pintarEstadoYa();
      }),

    reanalizar: (b) =>
      conEspera(b, async () => {
        const r = await enviar({ type: 'highlight', reanalizar: true });
        resaltando = !!(r && r.ok);
        pintarControles();
        if (resaltando) toast('Texto analizado de nuevo ✓', 'ok');
      }),

    guardar: (b) => conEspera(b, guardarResumenPagina),
    comparar: (b) => conEspera(b, compararPagina),

    voz: (b) =>
      conEspera(null, async () => {
        if (hablando) {
          await enviar({ type: 'ttsStop' }, { inyectar: false });
          hablando = false;
        } else {
          const r = await enviar({ type: 'tts' });
          if (r && r.ok === false) throw aviso(r.error);
          hablando = true;
        }
        pintarControles();
      }),

    'res-cerrar': () => {
      borrarResultado();
      const b = botonDelResultado && botonDelResultado.isConnected ? botonDelResultado : document.querySelector('[data-herramienta], .fila');
      botonDelResultado = null;
      if (b) b.focus();
    },
    'res-copiar': async () => {
      await navigator.clipboard.writeText($('resultado-cuerpo').innerText);
      toast('Copiado ✓ Ya puedes pegarlo donde quieras.', 'ok');
    },
    'res-voz': async () => {
      const r = await ClyarVoz.hablar(ClyarMock.frases($('resultado-cuerpo').innerText.replace(/\n+/g, '. ')), { rate: ajustes.voice.rate });
      if (!r.ok) toast(r.error, 'error');
    },

    'elegir-archivo': () => $('archivo').click(),

    // Estado neutro: aplicar los ajustes guardados en esta pestaña
    'aplicar-aqui': () => cambiarActivo(true),
    // Botón de la cabecera: pausa o activa CLYAR en esta pestaña
    activo: async () => cambiarActivo(!(await leerEstadoPestana()).aplicada),
    'quitar-sitio': (b) => cambiarSitioFijado(b.dataset.sitio, false),

    // Ventana aparte con los pictogramas ARASAAC (fuera del texto)
    // Se abre directamente desde el panel (antes dependía del background y, si este no
    // estaba actualizado, el botón no hacía nada y no avisaba)
    // (0.4.6) El mismo botón abre y cierra la ventana de pictogramas
    // (0.4.9) Resumen completo en una ventana aparte. Desde el resultado del corto, de SU página;
    // desde la herramienta, de la pestaña activa. No carga nada en la página hasta resumir.
    'resumen-completo': async (b) => {
      let tabId = null;
      if (b.closest('#resultado') && origenResultado) tabId = origenResultado.tabId;
      else {
        const t = await pestana();
        if (!esApta(t)) return toast(NO_APTA, 'error');
        tabId = t.id;
      }
      try {
        await ClyarVentanas.abrirVentanaResumen(tabId);
        toast('Resumen completo abierto en una ventana nueva', 'ok');
      } catch (e) {
        toast('No se ha podido abrir la ventana del resumen. Prueba otra vez.', 'error');
      }
    },

    'abrir-pictos': async () => {
      try {
        if (await ClyarVentanas.ventanaPictosAbierta()) await ClyarVentanas.cerrarVentanaPictos();
        else await ClyarVentanas.abrirVentanaPictos();
      } catch (e) {
        toast('No se ha podido abrir la ventana de pictogramas. Prueba otra vez.', 'error');
      }
      pintarBotonesAcciones();
    },

    // --- TDAH: lectura enfocada
    'foco-on': () => cambiarAjuste('focus', true).then(() => setTimeout(pintarEstado, 400)),
    'foco-off': () => cambiarAjuste('focus', false).then(() => pintarFoco(null)),
    'foco-ant': () => enviar({ type: 'focusMove', d: -1 }, { inyectar: false }).then((r) => pintarFoco(r.foco)).catch(() => {}),
    'foco-sig': () => enviar({ type: 'focusMove', d: 1 }, { inyectar: false }).then((r) => pintarFoco(r.foco)).catch(() => {}),
    'foco-leer': () =>
      enviar({ type: 'focusRead' }, { inyectar: false })
        .then((r) => r && r.error && toast(r.error, 'error'))
        .catch(() => {}),

    // --- Alto contraste
    'guardar-tema': () => {
      // con un código mal escrito no se guarda: se lleva a ese campo, que ya dice qué falla
      const [mal] = erroresHex.keys();
      if (mal) {
        cambiarPestana('hex');
        return document.querySelector(`.hex[data-set="${mal}"]`).focus();
      }
      const c = ajustes.contrast;
      const antes = temasPropios.personal;
      if (!antes || ['bg', 'fg', 'link'].every((k) => antes[k] === c[k])) return guardarTema();
      const d = $('confirmar-tema');
      for (const [id, t] of [['tema-antes', antes], ['tema-nuevo', c]]) {
        Object.assign($(id).style, { background: t.bg, color: t.fg, borderColor: t.fg });
        $(id).querySelector('u').style.color = t.link;
      }
      d.returnValue = ''; // con Escape no cambia: cuenta como «Cancelar»
      d.onclose = () => (d.returnValue === 'sustituir' ? guardarTema() : toast('No se ha cambiado «Mi tema».'));
      d.showModal();
    },
    deshacer: async () => {
      if (!deshacerPila.length) return toast('No hay más cambios que deshacer.');
      const perfilAntes = ajustes.profile;
      erroresHex.clear();
      ajustes = conAnuncios(JSON.parse(deshacerPila.pop()));
      await guardar();
      // lo guardado para los otros perfiles sigue al último estado
      if (ajustes.profile === 'contraste') {
        for (const p of Object.keys(personal)) personal[p] = leer(ajustes, p);
        await chrome.storage.local.set({ personal });
      }
      if (ajustes.profile !== perfilAntes) montarVista();
      else pintarControles();
      toast('Último cambio deshecho ↶', 'ok');
    },

    reset: async () => {
      guardarDeshacer();
      const { active, profile } = ajustes;
      // restablecer = la página como al principio: se apagan todos los cambios visuales
      // (se mantiene el perfil elegido para no perder la vista del panel)
      ajustes = conAnuncios(structuredClone(DEFAULTS));
      ajustes.active = active;
      ajustes.profile = profile;
      await guardar();
      // Restablecer desde Alto Contraste borra también la personalización compartida
      if (profile === 'contraste') {
        personal = {};
        await chrome.storage.local.set({ personal });
      }
      resaltando = false;
      hablando = false;
      montarVista();
      try {
        await enviar({ type: 'reset' }, { inyectar: false });
        toast('Vista restablecida: la página está como al principio ✓', 'ok');
      } catch (e) {
        toast('Ajustes restablecidos ✓', 'ok');
      }
    },

    'tuto-sig': async () => {
      const id = ajustes.profile;
      pasoGuia[id] = (pasoGuia[id] || 0) + 1;
      if (pasoGuia[id] >= GUIAS[id].length) return ACCIONES['tuto-saltar']();
      reemplazarGuia(id);
    },
    'tuto-saltar': async () => {
      guiasVistas[ajustes.profile] = true;
      await chrome.storage.local.set({ guiasVistas });
      reemplazarGuia(ajustes.profile);
    }
  };

  // (0.4.6 · F3) «Ver guía de CLYAR» (menú del icono de la extensión, background.js) sustituye a
  // «Ayuda y soporte» del pie: vuelve a mostrar desde el paso 1 la guía del perfil abierto.
  async function verGuia() {
    const id = ajustes.profile;
    if (!id || !GUIAS[id]) return toast('Pulsa uno de los 4 perfiles para ver sus opciones. Púlsalo otra vez para cerrarlo.');
    delete guiasVistas[id];
    pasoGuia[id] = 0;
    await chrome.storage.local.set({ guiasVistas });
    montarVista();
    const g = $('guia');
    if (g) {
      g.scrollIntoView({ block: 'nearest' });
      g.querySelector('[data-accion="tuto-sig"]').focus();
    }
  }
  // El service worker deja el pedido en chrome.storage.session (verGuia): lo atiende el panel abierto,
  // o este al abrirse; el primero que lo lee lo borra
  async function atenderPedidoGuia() {
    const { verGuia: pedido } = await chrome.storage.session.get('verGuia');
    if (!pedido) return;
    await chrome.storage.session.remove('verGuia');
    await verGuia();
  }

  function reemplazarGuia(id) {
    const g = $('guia');
    if (!g) return;
    const nuevo = guiaActual(id);
    if (!nuevo) return g.remove();
    g.querySelector('div').innerHTML = `<strong>Guía ${nuevo.paso}/${nuevo.total}:</strong> ${nuevo.texto}`;
    g.querySelector('[data-accion="tuto-sig"]').textContent = nuevo.paso === nuevo.total ? 'Entendido' : 'Siguiente';
  }

  async function accionResaltar(on, silencioso = false) {
    try {
      const r = await enviar({ type: 'highlight', off: !on }, { inyectar: on });
      if (r && r.ok === false) throw aviso(r.error);
      resaltando = on;
      if (on && r.palabras && !silencioso) toast(`Ideas clave: ${r.palabras.slice(0, 6).join(', ')}…`, 'ok');
    } catch (e) {
      resaltando = false;
      if (!silencioso) toast(explicar(e), 'error');
    }
    pintarControles();
    pintarEstado();
  }

  // ======================================================= estado de la página
  let temporizadorEstado = null;
  function pintarEstado() {
    clearTimeout(temporizadorEstado);
    temporizadorEstado = setTimeout(pintarEstadoYa, 250);
  }
  // (0.4.6) Estado de las acciones en esta pestaña (solo las marcas de CLYAR, sin analizar la página).
  // (0.4.6 · F1) Ya no hay tarjeta de estado: los contadores solo los usa «Tu lectura» de TDAH.
  let estadoAcc = {};
  async function pintarEstadoYa() {
    const ep = await pintarActivo();
    let st = null;
    estadoAcc = {};
    if (ep.aplicada) {
      try {
        estadoAcc = (await enviar({ type: 'estado-acciones' }, { inyectar: false })) || {};
      } catch (e) {
        /* la página se está recargando */
      }
      resaltando = !!estadoAcc.resaltado;
      // Los contadores recorren la página: solo en la vista TDAH y si ya hay en marcha una acción
      // que la analiza (simplificar, resaltar, lectura enfocada)
      if ($('tdah-lectura') && (estadoAcc.simplificada || estadoAcc.resaltado || estadoAcc.foco)) {
        try {
          st = await enviar({ type: 'stats' }, { inyectar: false });
        } catch (e) {
          /* la página se está recargando */
        }
      }
    }
    pintarBotonesAcciones();
    if ($('tdah-lectura')) pintarFoco(estadoAcc.foco || (st && st.foco), st && st.ok ? st : null);
    avisarVersionVieja(estadoAcc);
    pintarControles();
  }

  // (0.4.6) Botones que ponen y quitan una acción: la etiqueta dice lo que hará al pulsarlos
  function etiquetar(b, texto) {
    if (!b.dataset.etiqueta) b.dataset.etiqueta = b.classList.contains('fila') ? b.querySelector('.fila-txt').firstChild.nodeValue : b.textContent;
    const t = texto || b.dataset.etiqueta;
    if (b.classList.contains('fila')) b.querySelector('.fila-txt').firstChild.nodeValue = t;
    else b.textContent = t;
  }
  async function pintarBotonesAcciones() {
    document.querySelectorAll('[data-accion="simplificar"]').forEach((b) => etiquetar(b, estadoAcc.simplificada ? '↺ Quitar simplificación' : null));
    document.querySelectorAll('[data-accion="vocab"]').forEach((b) => etiquetar(b, estadoAcc.vocab ? '↺ Quitar palabras difíciles' : null));
    let abierta = false;
    try {
      abierta = await ClyarVentanas.ventanaPictosAbierta();
    } catch (e) {
      /* sin getContexts */
    }
    document.querySelectorAll('[data-accion="abrir-pictos"]').forEach((b) => etiquetar(b, abierta ? '✕ Cerrar ventana de pictogramas' : null));
  }
  // La ventana de pictogramas se puede cerrar desde su propia barra: el botón se pone al día
  chrome.windows.onRemoved.addListener(() => pintarBotonesAcciones());

  // Si la pestaña sigue con el script de una versión anterior de CLYAR, se avisa una vez
  const avisadasVersion = new Set();
  async function avisarVersionVieja(st) {
    if (!st || !st.ok || !st.version || st.version === chrome.runtime.getManifest().version) return;
    const t = await pestana();
    if (!t || avisadasVersion.has(t.id)) return;
    avisadasVersion.add(t.id);
    toast('CLYAR se ha actualizado. Recarga esta página para usar la versión nueva.');
  }

  // Tarjeta "Tu lectura" del perfil TDAH
  let ultimaStats = null;
  function pintarFoco(foco, st) {
    if (st !== undefined) ultimaStats = st; // null: pestaña sin CLYAR, sin contadores
    if (!$('tdah-lectura')) return;
    const barra = $('foco-barra');
    if (foco) {
      barra.style.width = `${foco.porcentaje}%`;
      $('foco-texto').textContent = `Párrafo ${foco.actual} de ${foco.total}. Usa ↑ ↓ en el teclado o los botones.`;
      $('foco-tiempo').textContent = foco.minutos ? `~${foco.minutos} min` : '¡Último!';
    } else {
      barra.style.width = '0%';
      $('foco-texto').textContent = ultimaStats && ultimaStats.ok ? `${ultimaStats.parrafos} párrafos · unos ${ultimaStats.minutos} min de lectura.` : 'Lee párrafo a párrafo, sin distracciones.';
      $('foco-tiempo').textContent = ultimaStats && ultimaStats.ok ? `~${ultimaStats.minutos} min` : '—';
    }
    pintarFocoBotones(!!foco);
  }
  function pintarFocoBotones(enCurso = ajustes.focus) {
    const caja = $('foco-botones');
    if (!caja) return;
    caja.innerHTML = enCurso
      ? `<div class="botones tres">
           <button type="button" class="btn btn-sec" data-accion="foco-ant" aria-label="Párrafo anterior">↑ Anterior</button>
           <button type="button" class="btn btn-sec" data-accion="foco-leer" aria-label="Leer este párrafo">🔊</button>
           <button type="button" class="btn btn-pri" data-accion="foco-sig" aria-label="Párrafo siguiente">Siguiente ↓</button>
         </div>
         <button type="button" class="btn-link" data-accion="foco-off">Terminar lectura enfocada</button>`
      : `<button type="button" class="btn btn-pri btn-ancho btn-grande" data-accion="foco-on">▶ Empezar lectura enfocada</button>`;
  }

  // =============================================================== archivos
  // El lector de PDF (1,4 MB) solo se carga la primera vez que se abre un PDF,
  // no cada vez que se abre el panel.
  let pdfListo = null;
  function cargarPdfJs() {
    if (!pdfListo) {
      pdfListo = new Promise((ok, mal) => {
        const s = document.createElement('script');
        s.src = '../lib/pdf.min.js';
        s.onload = () => {
          pdfjsLib.GlobalWorkerOptions.workerSrc = '../lib/pdf.worker.min.js';
          ok();
        };
        s.onerror = () => {
          pdfListo = null;
          mal(new Error('El lector de PDF no está disponible.'));
        };
        document.head.append(s);
      });
    }
    return pdfListo;
  }

  function estadoArchivo(texto, tipo = '') {
    const el = $('archivo-estado');
    if (el) {
      el.textContent = texto;
      el.className = `nota ${tipo}`;
    } else if (tipo) toast(texto, tipo === 'ok' ? 'ok' : 'error');
  }

  async function leerPDF(file) {
    await cargarPdfJs();
    const doc = await pdfjsLib.getDocument({ data: await file.arrayBuffer(), isEvalSupported: false }).promise;
    let txt = '';
    for (let i = 1; i <= doc.numPages; i++) {
      const pag = await doc.getPage(i);
      const c = await pag.getTextContent();
      txt += c.items.map((it) => it.str + (it.hasEOL ? '\n' : '')).join('') + '\n\n';
    }
    return txt;
  }

  // Divide en párrafos razonables (los PDF no suelen tener líneas en blanco)
  function aParrafos(texto) {
    const out = [];
    for (const b of texto.split(/\n\s*\n/).map((x) => x.replace(/\s+/g, ' ').trim()).filter((x) => x.length > 30)) {
      if (b.length < 900) out.push(b);
      else {
        const fr = ClyarMock.frases(b);
        for (let i = 0; i < fr.length; i += 4) out.push(fr.slice(i, i + 4).join(' '));
      }
    }
    return out;
  }

  async function procesarArchivo(file) {
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    if (!['pdf', 'txt', 'md'].includes(ext)) {
      return estadoArchivo(`⚠️ CLYAR no puede leer «${file.name}». Usa un archivo PDF, TXT o MD. Si es un Word, guárdalo antes como PDF.`, 'error');
    }
    if (file.size > 20 * 1024 * 1024) return estadoArchivo('⚠️ Este archivo es muy grande (más de 20 MB). Prueba con uno más pequeño.', 'error');
    try {
      estadoArchivo('⏳ Leyendo el archivo…');
      const texto = ext === 'pdf' ? await leerPDF(file) : await file.text();
      const ps = aParrafos(texto);
      if (!ps.length) return estadoArchivo('⚠️ Este archivo no tiene texto que se pueda leer. Puede ser un documento escaneado, que es una foto. Prueba con otro.', 'error');
      const entrada = await crearEntrada({ title: file.name, url: '', source: 'archivo', textos: ps }, (n, t) =>
        estadoArchivo(`⏳ Simplificando ${n} de ${t} párrafos…`)
      );
      estadoArchivo(`✓ «${file.name}» resumido. Se ha abierto en una pestaña nueva.`, 'ok');
      chrome.tabs.create({ url: chrome.runtime.getURL(`viewer/viewer.html?id=${entrada.id}&mode=resumen`) });
      pintarHistorial();
    } catch (e) {
      estadoArchivo(
        e.message === 'ALMACENAMIENTO_LLENO' ? '⚠️ No queda sitio para guardar más resúmenes. Borra alguno de la lista y prueba otra vez.' : '⚠️ No se ha podido leer el archivo. Puede estar dañado o tener contraseña. Prueba con otro.',
        'error'
      );
    }
  }

  // Crea un resumen completo (idea + puntos + datos + párrafos adaptados) y lo guarda
  const MAX_PARRAFOS = 30;
  async function crearEntrada({ title, url, source, textos, adaptados = [], enlaces = [] }, progreso) {
    // (0.4.7) El resumen sin los bloques de enlaces (0.4.9: ni las referencias); los párrafos se guardan todos
    const res = await Motor.resumir(textos.filter((t, i) => !enlaces[i]), opcionesMotor());
    const parrafos = [];
    for (let i = 0; i < textos.length; i++) {
      let adaptado = adaptados[i] || null;
      if (!adaptado && i < MAX_PARRAFOS) {
        progreso && progreso(i + 1, Math.min(textos.length, MAX_PARRAFOS));
        adaptado = (await Motor.simplificar(textos[i], opcionesMotor())).resultado;
      }
      parrafos.push({ original: textos[i], adaptado });
    }
    const r = res.resultado;
    return S.guardarEnHistorial({ title, url, source, idea: r.idea, resumen: r.puntos, datos: r.datos, parrafos });
  }

  async function entradaDePagina() {
    const d = await enviar({ type: 'getPageData' });
    if (!d || !d.parrafos || !d.parrafos.length) throw aviso('Esta página tiene muy poco texto para resumirla. Abre una noticia o un artículo.');
    return crearEntrada(
      { title: d.titulo || d.title || d.url, url: d.url, source: 'web', textos: d.parrafos.map((p) => p.original), adaptados: d.parrafos.map((p) => p.adaptado), enlaces: d.parrafos.map((p) => !!(p.enlaces || p.fuera)) },
      (n, t) => toast(`Preparando resumen: párrafo ${n} de ${t}…`)
    );
  }

  async function guardarResumenPagina() {
    let entrada;
    try {
      entrada = await entradaDePagina();
    } catch (err) {
      if (err.message === 'ALMACENAMIENTO_LLENO') throw aviso('No queda sitio para guardar más resúmenes. Borra alguno de la lista y prueba otra vez.');
      throw err;
    }
    const blob = new Blob([ClyarExport.exportarHTML(entrada)], { type: 'text/html' });
    const nombre = (entrada.title || 'resumen').replace(/[\\/:*?"<>|]+/g, '').slice(0, 60).trim() || 'resumen';
    try {
      await chrome.downloads.download({ url: URL.createObjectURL(blob), filename: `CLYAR - ${nombre}.html` });
    } catch (err) {
      /* si falla la descarga, al menos queda en el historial */
    }
    pintarHistorial();
    toast('Resumen guardado ✓ Está en la lista y en tus descargas.', 'ok');
  }

  async function compararPagina() {
    const t = await pestana();
    const d = await enviar({ type: 'getPageData' });
    if (!d || !d.parrafos || !d.parrafos.length) throw aviso('Esta página no tiene texto para comparar. Abre una noticia o un artículo.');
    let entrada = null;
    if (!d.parrafos.some((p) => p.adaptado)) entrada = (await S.leerHistorial()).find((h) => h.url === t.url);
    if (!entrada) entrada = await entradaDePagina();
    chrome.tabs.create({ url: chrome.runtime.getURL(`viewer/viewer.html?id=${entrada.id}&mode=comparar`) });
    pintarHistorial();
  }

  // ============================================================== historial
  async function pintarHistorial() {
    const ul = $('historial');
    if (!ul) return;
    const lista = await S.leerHistorial();
    ul.innerHTML = '';
    if (!lista.length) {
      ul.innerHTML = '<li class="vacio">Todavía no has guardado ningún resumen.</li>';
      return;
    }
    for (const h of lista) {
      const li = document.createElement('li');
      const fecha = new Date(h.fecha).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' });
      li.innerHTML = `<div class="h-titulo"></div><small></small><div class="h-botones">
        <button type="button" class="btn-link" data-h="abrir">Abrir</button>
        <button type="button" class="btn-link" data-h="comparar">Comparar</button>
        <button type="button" class="btn-link peligro" data-h="borrar">Borrar</button></div>`;
      li.querySelector('.h-titulo').textContent = `${h.source === 'archivo' ? '📄' : '🌐'} ${h.title}`;
      li.querySelector('small').textContent = fecha;
      li.addEventListener('click', async (e) => {
        const a = e.target.dataset.h;
        if (a === 'abrir' || a === 'comparar') {
          chrome.tabs.create({ url: chrome.runtime.getURL(`viewer/viewer.html?id=${h.id}&mode=${a === 'abrir' ? 'resumen' : 'comparar'}`) });
        }
        if (a === 'borrar') {
          if (e.target.dataset.confirmar) {
            await S.borrarEntrada(h.id);
            toast('Resumen borrado de la lista ✓', 'ok');
            pintarHistorial();
          } else {
            e.target.dataset.confirmar = '1';
            e.target.textContent = '¿Seguro? Pulsa otra vez';
          }
        }
      });
      ul.append(li);
    }
  }

  // ======================================================== cambios externos
  chrome.tabs.onActivated.addListener(() => {
    comprobarOrigen();
    pintarOpciones();
    resaltando = false;
    hablando = false;
    pintarControles();
    pintarEstado();
  });
  chrome.tabs.onUpdated.addListener((id, info, tab) => {
    // (0.4.8) La pestaña de origen del resultado ha ido a otra dirección: el resultado ya no vale
    if (origenResultado && id === origenResultado.tabId && info.url && sinAncla(info.url) !== origenResultado.url) borrarResultado();
    if (info.status === 'complete' && tab.active) {
      pintarEstado();
      pintarOpciones();
    }
  });

  // Estado de las pestañas (lo cambia el service worker: atajo, sitios fijados, arranque automático)
  chrome.storage.session.onChanged.addListener((c) => {
    if (c.verGuia && c.verGuia.newValue) return atenderPedidoGuia();
    pintarEstado();
  });

  chrome.storage.onChanged.addListener(async (c, zona) => {
    if (zona !== 'local') return;
    if (c.settings) {
      const nuevo = await S.leerAjustes();
      if (JSON.stringify(nuevo) === JSON.stringify(ajustes)) return;
      const cambioPerfil = nuevo.profile !== ajustes.profile;
      ajustes = nuevo;
      if (cambioPerfil) montarVista();
      else pintarControles();
    }
    if (c.history) pintarHistorial();
    if (c.sitiosFijados || c.arranque) pintarOpciones();
  });

  montarVista();
  atenderPedidoGuia();
})();
