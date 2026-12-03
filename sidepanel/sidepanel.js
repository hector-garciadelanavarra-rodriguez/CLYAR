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
  async function pestana() {
    if (PESTANA_PRUEBA) return chrome.tabs.get(PESTANA_PRUEBA).catch(() => null);
    const [t] = await chrome.tabs.query({ active: true, currentWindow: true });
    return t;
  }

  const NO_APTA = 'Esta página no es apta: CLYAR no puede trabajar en páginas internas de Chrome. Abre una noticia o un artículo.';
  const esApta = (t) => !!(t && t.url && /^(https?|file):/.test(t.url));

  // Órdenes al service worker sobre la pestaña activa (él tiene la única lista de archivos)
  async function ordenar(type, extra = {}) {
    const t = await pestana();
    if (!esApta(t)) throw new Error(NO_APTA);
    const r = await chrome.runtime.sendMessage({ type, tabId: t.id, ...extra });
    if (!r || !r.ok) throw new Error(r && r.error === 'no-apta' ? NO_APTA : (r && r.error) || NO_APTA);
    return r;
  }
  const aplicarAqui = (extra) => ordenar('clyar-aplicar', extra);
  const desactivarAqui = () => ordenar('clyar-desactivar');

  // Envía un mensaje al content script de la pestaña activa. Las acciones que pulsa el usuario
  // (resumir, simplificar, leer…) lo cargan si hace falta, SIN aplicar ajustes; las consultas
  // del panel ({ inyectar: false }) nunca cargan nada en la página.
  async function enviar(msg, { inyectar = true } = {}) {
    const t = await pestana();
    if (!esApta(t)) throw new Error(NO_APTA);
    if (inyectar) await ordenar('clyar-inyectar');
    try {
      return await chrome.tabs.sendMessage(t.id, msg, { frameId: 0 });
    } catch (e) {
      throw new Error(NO_APTA);
    }
  }

  async function conEspera(boton, fn) {
    boton && boton.classList.add('ocupado');
    try {
      return await fn();
    } catch (e) {
      toast(e.message || String(e), 'error');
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
    const v = ClyarVistas[id]({ ajustes, temasPropios, guia: guiaActual(id) });
    vista.innerHTML = v.main;
    pie.innerHTML = v.pie;
    pintarControles();
    pintarHistorial();
    pintarEstado();
    pintarFocoBotones();
    pintarActivo();
    pintarSitioPermitido();
    pintarOpciones();
  }

  // ------------------------------------------------------------- tutorial
  const GUIAS = {
    lectura: [
      'Elige una herramienta de la lista numerada. Solo se abre una a la vez.',
      'Selecciona un texto en la página y pulsa «Resumir selección» o «Simplificar selección» aquí, o usa el botón derecho del ratón.',
      'Pulsa «🧩 Pictogramas» para ver los pictogramas ARASAAC en una ventana aparte.',
      '«↺ Restablecer vista» deja la página como estaba.'
    ],
    dislexia: [
      'La regla visual acompaña cada línea sin fatiga. Mueve el ratón por el texto.',
      'Pulsa «Reproducir» para escuchar el texto mientras lo lees.',
      'En «Personalizar texto» puedes cambiar la fuente, el tamaño y el espacio.',
      '«↺ Restablecer vista» deja la página como estaba.'
    ],
    tdah: [
      'Modo concentración: navega párrafo a párrafo con las flechas ↑ ↓.',
      'Empieza por «Resumen en 3 puntos» para saber de qué va el texto.',
      'Solo se abre un menú a la vez, para no distraerte.',
      'Te avisaremos para hacer pausas cortas. Puedes cambiarlo en «Resaltar ideas clave».'
    ],
    contraste: [
      'Ajusta colores, grosor y tamaño en vivo. Los cambios se ven al momento.',
      'Elige una plantilla (también para daltonismo) o crea tus colores en «Personalizado».',
      'El aviso verde confirma que el contraste cumple WCAG.',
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
      toast(valor ? 'Sin anuncios: Chrome dejará de descargar la publicidad conocida. Recarga las páginas abiertas.' : 'Anuncios permitidos otra vez en todas las páginas. Recarga las páginas abiertas.', 'ok');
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

  function pintarControles() {
    document.querySelectorAll('[data-set]').forEach((el) => {
      const v = leer(ajustes, el.dataset.set);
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
  function pintarContraste() {
    const box = $('con-check');
    if (!box) return;
    const c = ajustes.contrast;
    const rt = ratio(c.bg, c.fg);
    const rl = ratio(c.bg, c.link);
    const nivel = (r) => (r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : 'insuficiente');
    const min = Math.min(rt, rl);
    box.textContent = `${min >= 4.5 ? '✓ Cumple' : '✗ No cumple'} WCAG 2.2 · Texto ${rt.toFixed(1)}:1 (${nivel(rt)}) · Enlaces ${rl.toFixed(1)}:1 (${nivel(rl)})`;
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
      chip.textContent = min >= 7 ? 'WCAG AAA' : min >= 4.5 ? 'WCAG AA' : 'Sin nivel';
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
      t.spacing ? 'Tracking +15%' : 'Tracking normal',
      ajustes.ruler ? `Regla: ${ajustes.regla.color} ${ajustes.regla.lineas} lín.` : 'Sin regla',
      t.align === 'izquierda' ? 'Alineado a la izquierda' : 'Alineación original',
      'Sin guiones silábicos'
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
        el.setAttribute('aria-invalid', 'true');
        toast('Color no válido. Escribe 6 cifras hexadecimales, por ejemplo #1A2B3C.', 'error');
        return;
      }
      el.removeAttribute('aria-invalid');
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
    if (el.type === 'color') ajustes.contrast.theme = 'custom';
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

  async function aplicarTema(id) {
    const t = TEMAS[id] || temasPropios[id];
    if (!t) return;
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
      toast(on ? 'CLYAR aplicado en esta pestaña' : 'CLYAR quitado de esta pestaña: la página vuelve a su aspecto original', 'ok');
    } catch (e) {
      toast(e.message, 'error');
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
        : `${nombreSitio(sitio)} ya no está fijado. Las pestañas abiertas siguen igual hasta que las recargues o quites CLYAR.`,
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
    return e;
  }

  // ============================================================== resultados
  const opcionesMotor = () => ({ perfil: ajustes.profile });
  function abrirResultado(titulo) {
    const r = $('resultado');
    if (!r) return null;
    r.hidden = false;
    $('resultado-titulo').textContent = titulo;
    const c = $('resultado-cuerpo');
    c.innerHTML = '';
    r.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    return c;
  }
  const nodo = (tag, clase, texto) => {
    const n = document.createElement(tag);
    if (clase) n.className = clase;
    if (texto !== undefined) n.textContent = texto;
    return n;
  };

  function mostrarError(titulo, texto) {
    const c = abrirResultado(titulo);
    if (c) c.append(nodo('p', 'error', texto));
    else toast(texto, 'error');
  }

  function mostrarResumen(res, original, titulo) {
    const c = abrirResultado(titulo);
    if (!c) return;
    if (res.idea) {
      const idea = nodo('div', 'res-idea');
      idea.append(nodo('strong', '', '💡 Idea principal'), nodo('p', '', res.idea));
      c.append(idea);
    }
    const ul = nodo('ul');
    (res.puntos || []).forEach((p) => ul.append(nodo('li', '', p)));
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
  }

  function mostrarEsquema(partes) {
    const c = abrirResultado('El texto, dividido en partes');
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
        if (!texto) return mostrarError('Resumen', 'Primero selecciona con el ratón el texto que quieres resumir en la página.');
        if (texto.split(/\s+/).length < 12) return mostrarError('Resumen', `El texto es muy corto para resumirlo («${texto}»). Selecciona al menos un párrafo.`);
        const res = await Motor.resumir(texto, opcionesMotor());
        mostrarResumen(res.resultado, texto, 'Resumen del texto seleccionado');
      }),

    // Simplificar solo el texto seleccionado (sustituye al botón flotante de la página)
    'simplificar-seleccion': (b) =>
      conEspera(b, async () => {
        const r = await enviar({ type: 'getSelection' });
        const texto = (r && r.text) || '';
        if (!texto) return mostrarError('Lectura Fácil', 'Primero selecciona con el ratón el texto que quieres simplificar en la página.');
        const res = await Motor.simplificar(texto, opcionesMotor());
        const c = abrirResultado('Texto seleccionado en Lectura Fácil');
        if (c) c.append(nodo('p', '', res.resultado));
        else toast(res.resultado, 'ok');
      }),

    'resumir-pagina': (b) =>
      conEspera(b, async () => {
        const d = await enviar({ type: 'getPageData' });
        if (!d || !d.parrafos || !d.parrafos.length) throw new Error('Esta página no tiene texto suficiente para resumirla.');
        const texto = d.parrafos.map((p) => p.original).join('\n');
        const res = await Motor.resumir(texto, opcionesMotor());
        mostrarResumen(res.resultado, texto, 'Resumen de la página');
      }),

    esquema: (b) =>
      conEspera(b, async () => {
        const d = await enviar({ type: 'getPageData' });
        if (!d || !d.parrafos || d.parrafos.length < 2) throw new Error('El texto es demasiado corto para dividirlo en partes.');
        const r = await Motor.esquema(d.parrafos.map((p) => p.original), opcionesMotor());
        mostrarEsquema(r.resultado);
      }),

    'ir-parte': (b) => enviar({ type: 'irAParrafo', i: Number(b.dataset.i) }, { inyectar: false }).catch((e) => toast(e.message, 'error')),

    // (0.4.6) El mismo botón pone y quita la simplificación de la página
    simplificar: (b) =>
      conEspera(b, async () => {
        if (estadoAcc.simplificada) {
          await enviar({ type: 'unsimplify' }, { inyectar: false });
          toast('Simplificación quitada: los párrafos vuelven a su texto original.', 'ok');
        } else {
          const r = await enviar({ type: 'simplifyPage' });
          if (!r || !r.ok) throw new Error((r && r.error) || 'No se pudo simplificar la página.');
          toast(`Adaptando ${r.total} párrafos a Lectura Fácil según bajas por la página…`, 'ok');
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
          if (!r || !r.ok) throw new Error((r && r.error) || 'No se pudo analizar el vocabulario.');
          toast(r.total ? `${r.total} palabras difíciles subrayadas. Pasa el ratón por encima.` : 'No hay palabras difíciles en esta página.', 'ok');
        }
        await pintarEstadoYa();
      }),

    // (0.4.6) Contadores de la página (párrafos, minutos): solo cuando el usuario los pide
    'ver-datos': (b) =>
      conEspera(b, async () => {
        const t = await pestana();
        if (t) datosPedidos.add(t.id);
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
          if (r && r.ok === false) throw new Error(r.error);
          hablando = true;
        }
        pintarControles();
      }),

    'res-cerrar': () => ($('resultado').hidden = true),
    'res-copiar': async () => {
      await navigator.clipboard.writeText($('resultado-cuerpo').innerText);
      toast('Copiado al portapapeles ✓', 'ok');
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

    // Ocultado de huecos de anuncios: solo en esta pestaña y con CLYAR ya aplicado en ella
    'limpiar-anuncios': (b) =>
      conEspera(b, async () => {
        const e = await leerEstadoPestana();
        if (!e.apta) throw new Error(NO_APTA);
        if (!e.aplicada) throw new Error('Primero aplica CLYAR en esta pestaña (botón «▶ Activar» de arriba o «Aplicar aquí»).');
        await aplicarAqui({ limpiarAnuncios: !e.limpiarAnuncios });
        toast(e.limpiarAnuncios ? 'Huecos de anuncios visibles otra vez en esta página.' : 'Limpiando los huecos de anuncios de esta página…', 'ok');
        setTimeout(pintarEstado, 1200);
      }),

    // Ventana aparte con los pictogramas ARASAAC (fuera del texto)
    // Se abre directamente desde el panel (antes dependía del background y, si este no
    // estaba actualizado, el botón no hacía nada y no avisaba)
    // (0.4.6) El mismo botón abre y cierra la ventana de pictogramas
    'abrir-pictos': async () => {
      try {
        if (await ClyarVentanas.ventanaPictosAbierta()) await ClyarVentanas.cerrarVentanaPictos();
        else await ClyarVentanas.abrirVentanaPictos();
      } catch (e) {
        toast(`No se pudo abrir la ventana de pictogramas: ${e.message || e}`, 'error');
      }
      pintarBotonesAcciones();
    },

    // Permitir o volver a bloquear los anuncios en la web actual
    'permitir-sitio': async () => {
      const t = await pestana();
      let dominio = '';
      try {
        dominio = new URL(t.url).hostname.replace(/^www\./, '');
      } catch (e) {
        /* sin URL */
      }
      if (!dominio || !/^https?:/.test(t.url)) return toast('Abre una página web para cambiar este ajuste.', 'error');
      const { sitiosPermitidos = [] } = await chrome.storage.local.get('sitiosPermitidos');
      const yaPermitido = sitiosPermitidos.includes(dominio);
      const nueva = yaPermitido ? sitiosPermitidos.filter((d) => d !== dominio) : [...sitiosPermitidos, dominio];
      await chrome.storage.local.set({ sitiosPermitidos: nueva });
      pintarSitioPermitido();
      toast(yaPermitido ? `Anuncios bloqueados otra vez en ${dominio}. Recarga la página.` : `Anuncios permitidos en ${dominio}. Recarga la página.`, 'ok');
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
    colapsar: () => window.close(),

    // --- Alto contraste
    'guardar-tema': async () => {
      const c = ajustes.contrast;
      temasPropios = { personal: { nombre: 'Mi tema', bg: c.bg, fg: c.fg, link: c.link } };
      await chrome.storage.local.set({ temasPropios });
      ajustes.contrast.theme = 'personal';
      await guardar();
      await recordarPersonal({ 'contrast.bg': c.bg, 'contrast.fg': c.fg, 'contrast.link': c.link, 'contrast.theme': 'personal', 'contrast.enabled': true });
      montarVista();
      toast('Configuración guardada en el navegador ✓ Aparece como «Mi tema» en las plantillas.', 'ok');
    },
    deshacer: async () => {
      if (!deshacerPila.length) return toast('No hay más cambios que deshacer.');
      const perfilAntes = ajustes.profile;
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

    // Ayuda: vuelve a mostrar la guía paso a paso del perfil actual
    ayuda: async () => {
      const id = ajustes.profile;
      if (!id) return toast('Pulsa uno de los 4 perfiles para ver sus opciones. Púlsalo otra vez para cerrarlo.');
      delete guiasVistas[id];
      pasoGuia[id] = 0;
      await chrome.storage.local.set({ guiasVistas });
      montarVista();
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

  async function pintarSitioPermitido() {
    const b = $('btn-permitir');
    if (!b) return;
    let dominio = '';
    try {
      dominio = new URL((await pestana()).url).hostname.replace(/^www\./, '');
    } catch (e) {
      /* sin URL */
    }
    const { sitiosPermitidos = [] } = await chrome.storage.local.get('sitiosPermitidos');
    b.textContent = dominio && sitiosPermitidos.includes(dominio) ? `Volver a bloquear anuncios en ${dominio}` : 'Permitir anuncios en esta web';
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
      if (r && r.ok === false) throw new Error(r.error);
      resaltando = on;
      if (on && r.palabras && !silencioso) toast(`Ideas clave: ${r.palabras.slice(0, 6).join(', ')}…`, 'ok');
    } catch (e) {
      resaltando = false;
      if (!silencioso) toast(e.message, 'error');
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
  // (0.4.6) Estado de las acciones en esta pestaña (solo las marcas de CLYAR, sin analizar la página)
  // y pestañas donde el usuario pidió los contadores con «Ver datos de la página»
  let estadoAcc = {};
  const datosPedidos = new Set();
  async function pintarEstadoYa() {
    const caja = $('estado');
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
      // Los contadores recorren la página: solo si el usuario los pidió o si ya hay en marcha una
      // acción que la analiza (simplificar, resaltar, lectura enfocada)
      const t = await pestana();
      const pedidos = t && datosPedidos.has(t.id);
      if (pedidos || estadoAcc.simplificada || estadoAcc.resaltado || estadoAcc.foco) {
        try {
          st = await enviar({ type: 'stats' }, { inyectar: false });
        } catch (e) {
          /* la página se está recargando */
        }
      }
    }
    pintarBotonesAcciones();
    if (caja) {
      const texto = $('estado-texto');
      const chips = $('estado-chips');
      if (!ep.apta) {
        texto.textContent = 'Abre una noticia o un artículo para empezar.';
        chips.innerHTML = '';
      } else if (!ep.aplicada) {
        // estado neutro: sin contadores
        texto.textContent = 'CLYAR no está aplicado en esta pestaña.';
        chips.innerHTML = '<button type="button" class="chip chip-btn" data-accion="aplicar-aqui">▶ Aplicar aquí</button>';
      } else if (!st || !st.ok) {
        // aplicado, sin contar nada: la página no se analiza hasta que se pide
        texto.textContent = 'CLYAR está aplicado. Los datos de la página solo se cuentan si los pides.';
        chips.innerHTML = '<button type="button" class="chip chip-btn" data-accion="ver-datos">📊 Ver datos de la página</button> <button type="button" class="chip chip-btn" data-accion="abrir-pictos">🧩 Ventana de pictogramas</button>';
      } else {
        texto.textContent = st.adaptados
          ? `Texto simplificado a nivel A2.${st.pictos ? ` ${st.pictos} pictogramas disponibles en la ventana de pictogramas.` : ''}`
          : `Página sin adaptar: ${st.parrafos} párrafos, unos ${st.minutos} min de lectura.`;
        chips.innerHTML = `
          <button type="button" class="chip chip-btn" data-accion="abrir-pictos">🧩 Ventana de pictogramas</button>
          <span class="chip chip-suave">Párrafos adaptados: ${st.adaptados}/${st.parrafos}</span>
          ${st.claves ? `<span class="chip chip-suave">Ideas clave: ${st.claves}</span>` : ''}`;
      }
    }
    if ($('tdah-lectura')) pintarFoco(estadoAcc.foco || (st && st.foco), st && st.ok ? st : null);
    pintarEstadoAnuncios(estadoAcc.ok ? estadoAcc : st);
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

  // Cuántos anuncios se han quitado, y aviso si la página sigue con un script antiguo
  function pintarEstadoAnuncios(st) {
    const el = $('anuncios-estado');
    if (!el) return;
    const btn = $('btn-limpiar');
    if (btn) {
      btn.disabled = !estadoPestana.aplicada;
      btn.title = estadoPestana.aplicada ? '' : 'Aplica CLYAR en esta pestaña para poder limpiar sus huecos de anuncios';
      btn.textContent = estadoPestana.limpiarAnuncios ? '↺ Volver a mostrar los huecos de anuncios' : '🧹 Limpiar huecos de anuncios en esta página';
      btn.setAttribute('aria-pressed', String(!!estadoPestana.limpiarAnuncios));
    }
    if (!st || !st.ok) return (el.textContent = '');
    const miVersion = chrome.runtime.getManifest ? chrome.runtime.getManifest().version : '';
    if (st.version !== miVersion) {
      el.textContent = '↻ Recarga esta página para aplicar la versión nueva de CLYAR.';
      el.className = 'anuncios-estado aviso';
      return;
    }
    el.className = 'anuncios-estado';
    el.textContent = estadoPestana.limpiarAnuncios ? `✓ En esta página: ${st.anunciosOcultos} huecos de anuncios ocultos` : '';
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
      return estadoArchivo(`⚠️ «${file.name}» no se puede leer. Formatos admitidos: PDF, TXT y MD. Si es un Word, guárdalo como PDF.`, 'error');
    }
    if (file.size > 20 * 1024 * 1024) return estadoArchivo('⚠️ El archivo pesa más de 20 MB. Prueba con uno más pequeño.', 'error');
    try {
      estadoArchivo('⏳ Leyendo el archivo…');
      const texto = ext === 'pdf' ? await leerPDF(file) : await file.text();
      const ps = aParrafos(texto);
      if (!ps.length) return estadoArchivo('⚠️ No se ha encontrado texto en el archivo (¿es un PDF escaneado como imagen?).', 'error');
      const entrada = await crearEntrada({ title: file.name, url: '', source: 'archivo', textos: ps }, (n, t) =>
        estadoArchivo(`⏳ Simplificando ${n} de ${t} párrafos…`)
      );
      estadoArchivo(`✓ «${file.name}» resumido. Se ha abierto en una pestaña nueva.`, 'ok');
      chrome.tabs.create({ url: chrome.runtime.getURL(`viewer/viewer.html?id=${entrada.id}&mode=resumen`) });
      pintarHistorial();
    } catch (e) {
      estadoArchivo(
        e.message === 'ALMACENAMIENTO_LLENO' ? '⚠️ El almacenamiento está lleno. Borra resúmenes del historial.' : `⚠️ No se pudo leer el archivo: ${e.message}`,
        'error'
      );
    }
  }

  // Crea un resumen completo (idea + puntos + datos + párrafos adaptados) y lo guarda
  const MAX_PARRAFOS = 30;
  async function crearEntrada({ title, url, source, textos, adaptados = [] }, progreso) {
    const res = await Motor.resumir(textos.join('\n'), opcionesMotor());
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
    if (!d || !d.parrafos || !d.parrafos.length) throw new Error('Esta página no tiene texto suficiente para resumirla.');
    return crearEntrada(
      { title: d.title || d.url, url: d.url, source: 'web', textos: d.parrafos.map((p) => p.original), adaptados: d.parrafos.map((p) => p.adaptado) },
      (n, t) => toast(`Preparando resumen: párrafo ${n} de ${t}…`)
    );
  }

  async function guardarResumenPagina() {
    let entrada;
    try {
      entrada = await entradaDePagina();
    } catch (err) {
      if (err.message === 'ALMACENAMIENTO_LLENO') throw new Error('El almacenamiento está lleno. Borra algún resumen del historial e inténtalo otra vez.');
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
    toast('Resumen guardado en el historial y descargado ✓', 'ok');
  }

  async function compararPagina() {
    const t = await pestana();
    const d = await enviar({ type: 'getPageData' });
    if (!d || !d.parrafos || !d.parrafos.length) throw new Error('Esta página no tiene texto que comparar.');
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
            toast('Resumen borrado del historial ✓', 'ok');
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
    pintarSitioPermitido();
    pintarOpciones();
    resaltando = false;
    hablando = false;
    pintarControles();
    pintarEstado();
  });
  chrome.tabs.onUpdated.addListener((id, info, tab) => {
    if (info.status === 'complete' && tab.active) {
      pintarEstado();
      pintarOpciones();
    }
  });

  // Estado de las pestañas (lo cambia el service worker: atajo, sitios fijados, arranque automático)
  chrome.storage.session.onChanged.addListener(() => pintarEstado());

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
})();
