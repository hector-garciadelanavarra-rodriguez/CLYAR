// CLYAR - plantillas HTML del panel, una por perfil.
// Solo generan HTML. Toda la lógica está en sidepanel.js y funciona con atributos:
//   data-accion="x"   -> botón que ejecuta una acción
//   data-set="a.b"    -> control enlazado al ajuste ajustes.a.b
//   data-perfil="id"  -> cambia de perfil
//   data-preset="id"  -> aplica una plantilla de color
(function () {
  'use strict';
  const { PERFILES, TEMAS, PALETAS } = ClyarPerfiles;
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ------------------------------------------------------------ componentes
  const titulo = (texto, extra = '') => `<h2 class="titulo-bloque"><span>${texto}</span>${extra}</h2>`;

  const fila = (accion, ico, color, tit, sub = '', extra = '') => `
    <button type="button" class="fila" data-accion="${accion}" ${extra}>
      <span class="ico ico-${color}" aria-hidden="true">${ico}</span>
      <span class="fila-txt">${tit}${sub ? `<small>${sub}</small>` : ''}</span>
      <span class="flecha" aria-hidden="true">›</span>
    </button>`;

  const interruptor = (attr, tit, sub = '') => `
    <label class="opcion opcion-switch">
      <span class="opcion-txt">${tit}${sub ? `<small>${sub}</small>` : ''}</span>
      <span class="switch"><input type="checkbox" ${attr}><span aria-hidden="true"></span></span>
    </label>`;
  const toggle = (path, tit, sub) => interruptor(`data-set="${path}"`, tit, sub);

  const seg = (path, opciones, tit, { num = false, sub = '' } = {}) => `
    <div class="opcion col">
      ${tit ? `<span class="opcion-txt">${tit}${sub ? `<small>${sub}</small>` : ''}</span>` : ''}
      <div class="seg" data-set="${path}" ${num ? 'data-num' : ''} role="group" aria-label="${esc(tit || path)}">
        ${opciones.map(([v, l]) => `<button type="button" data-v="${v}">${l}</button>`).join('')}
      </div>
    </div>`;

  const rango = (path, min, max, step, tit, fmt) => `
    <div class="opcion col">
      <label class="opcion-txt" for="r-${path}">${tit}: <strong data-out="${path}" data-fmt="${fmt}"></strong></label>
      <input type="range" id="r-${path}" data-set="${path}" min="${min}" max="${max}" step="${step}">
    </div>`;

  // (0.4.10) El error de un color (código mal escrito o poco contraste) se queda bajo su fila hasta
  // que se corrige. El párrafo está siempre en la página, vacío, para que se anuncie al rellenarse.
  const idError = (path) => `err-${path.replace('.', '-')}`;
  const color = (path, tit, sub) => `
    <div class="color-fila">
      <input type="color" data-set="${path}" aria-label="${tit}" aria-describedby="${idError(path)}">
      <span class="opcion-txt">${tit}<small>${sub}</small></span>
      <input type="text" class="hex" data-set="${path}" data-hex maxlength="7" spellcheck="false" aria-label="${tit} en hexadecimal" aria-describedby="${idError(path)}">
    </div>
    <p class="campo-error" id="${idError(path)}" data-error="${path}" aria-live="polite"></p>`;

  const acordeon = (id, ico, col, tit, cuerpo, { open = false, num = '', grupo = '', badge = '' } = {}) => `
    <details class="acordeon" id="${id}" ${open ? 'open' : ''} ${grupo ? `name="${grupo}"` : ''}>
      <summary>
        ${num ? `<span class="num" aria-hidden="true">${num}.</span>` : ''}
        <span class="ico ico-${col}" aria-hidden="true">${ico}</span>
        <span class="fila-txt">${tit}</span>${badge}
      </summary>
      <div class="acc-cuerpo">${cuerpo}</div>
    </details>`;

  const boton = (accion, texto, clase = 'btn-pri', extra = '') => `<button type="button" class="btn ${clase}" data-accion="${accion}" ${extra}>${texto}</button>`;

  const tarjetasPerfil = (actual, etiquetado) => `
      <div class="perfiles" role="radiogroup" ${etiquetado}>
        ${Object.entries(PERFILES)
          .map(
            ([id, p]) => `
          <button type="button" class="perfil" role="radio" data-perfil="${id}" aria-checked="${actual === id}">
            <span class="p-nombre"><span aria-hidden="true">${p.icono}</span>${p.nombre}</span>
            <small>${actual === id ? 'Activo ahora' : p.etiqueta}</small>
          </button>`
          )
          .join('')}
      </div>`;

  // Las 4 tarjetas, siempre a la vista (0.4.9: vuelven como en la 0.4.7; la fila «Cambiar ▾» de la
  // 0.4.8 se quitó). La activa lleva ✓ «Activo ahora»; pulsarla otra vez cierra el perfil.
  const perfiles = (actual, etiqueta = 'Perfil de accesibilidad activo') => `
    <section aria-labelledby="t-perfil">
      ${titulo(`<span id="t-perfil">${etiqueta}</span>`)}
      <p class="nota nota-perfiles">${actual ? 'Pulsa otra vez el perfil activo para cerrar sus opciones.' : 'Pulsa un perfil para ver sus opciones.'}</p>
      ${tarjetasPerfil(actual, 'aria-labelledby="t-perfil"')}
    </section>`;

  const guia = (g) =>
    g
      ? `<div class="banner banner-guia" id="guia">
          <div><strong>Guía ${g.paso}/${g.total}:</strong> ${g.texto}</div>
          <div class="tuto-botones">
            <button type="button" class="btn-link" data-accion="tuto-sig">${g.paso === g.total ? 'Entendido' : 'Siguiente'}</button>
            <button type="button" class="btn-link" data-accion="tuto-saltar">Saltar tutorial</button>
          </div>
        </div>`
      : '';

  // (0.4.8) Arriba de las herramientas, con «✕ Cerrar resultado» en la cabecera. Al generarse, el
  // panel se desplaza hasta él y el foco va a su título (tabindex="-1"); el cuerpo se anuncia.
  const resultado = () => `
    <section id="resultado" class="resultado" hidden aria-labelledby="resultado-titulo">
      <div class="resultado-cab">
        <h2 id="resultado-titulo" class="resultado-titulo" tabindex="-1">Resumen</h2>
        <button type="button" class="btn-cerrar-res" data-accion="res-cerrar">✕ Cerrar resultado</button>
      </div>
      <div id="resultado-cuerpo" aria-live="polite"></div>
      <div class="resultado-pie">
        <button type="button" class="btn-link" data-accion="res-copiar">Copiar</button>
        <button type="button" class="btn-link" data-accion="res-voz">🔊 Escuchar</button>
      </div>
    </section>`;

  const zona = () => `
    <div class="zona" id="zona" role="button" tabindex="0" data-accion="elegir-archivo" aria-describedby="zona-ayuda">
      <span class="zona-ico" aria-hidden="true">☁️</span>
      <strong>Arrastra tu PDF o TXT aquí</strong>
      <small id="zona-ayuda">Archivos permitidos: PDF, TXT y MD (hasta 20 MB)</small>
      <span class="btn btn-pri">Explorar archivo</span>
    </div>
    <p class="nota">🔒 Tus documentos se procesan en tu equipo con privacidad segura.</p>
    <div id="archivo-estado" class="nota" aria-live="polite"></div>`;

  const historial = () => `
    ${boton('guardar', '💾 Guardar resumen de esta página')}
    <p class="nota">Se guarda en el historial y se descarga como archivo.</p>
    <ul id="historial" class="historial"></ul>`;

  // Ajuste al ancho (0.4.6): el aumento de letra se recorta en ventanas estrechas
  const ajusteAncho = () => toggle('typo.ajusteAncho', 'Ajustar el tamaño al ancho de la ventana', 'En ventanas estrechas aumenta menos, para que quepan más palabras por línea');

  // Los pictogramas ya no van dentro del texto: se consultan en su propia ventana
  const pictogramas = () => `
    <p class="nota">Los pictogramas de las palabras clave se muestran en una <strong>ventana aparte</strong>, para que el texto quede limpio. Pulsa un pictograma y la página te lleva a esa palabra.</p>
    ${boton('abrir-pictos', '🧩 Abrir ventana de pictogramas')}
    ${toggle('iconosFuera', 'Quitar emojis del texto', 'Los emojis e iconos de la página pasan a la ventana de pictogramas; al apagarlo vuelven al texto')}
    <p class="nota">También con el botón derecho sobre una palabra: «Ver pictograma de…». Pictogramas de <a href="https://arasaac.org" target="_blank" rel="noopener">ARASAAC</a> (Gobierno de Aragón), CC BY-NC-SA.</p>`;

  // Escuchar la página (0.4.6): sustituye al botón «Voz TTS» que había en la cabecera
  const escuchar = () => `
    <p class="nota">Lee en voz alta el texto principal de la página con una voz de tu ordenador.</p>
    ${rango('voice.rate', 0.6, 1.4, 0.1, 'Velocidad', 'x')}
    <div class="botones">${boton('voz', 'Reproducir', 'btn-pri', 'data-voz')}</div>`;

  // Anuncios, igual en todas las vistas y sin depender del perfil (0.4.6 · F2: solo título e
  // interruptor). Encendido: Chrome no descarga la publicidad conocida y content/anuncios.js oculta
  // los huecos en todas las páginas. «Permitir anuncios en esta web» está en el botón derecho.
  const anuncios = () => `
    <section class="tarjeta tarjeta-anuncios">
      ${toggle('sinAnuncios', '🚫 Sin anuncios')}
    </section>`;

  // Cuándo se aplica CLYAR (0.4.4). Estos ajustes no tocan la página abierta: valen desde la
  // próxima vez que se cargue. Los rellena sidepanel.js (pintarOpciones).
  const opciones = () => `
    <details class="acordeon acordeon-opciones" id="opciones-arranque">
      <summary><span class="ico ico-azul" aria-hidden="true">⚙️</span><span class="fila-txt">Cuándo se aplica CLYAR</span></summary>
      <div class="acc-cuerpo">
        <p class="nota">CLYAR solo cambia una página cuando tú lo pides en esa pestaña.</p>
        <div id="opciones-sitio"></div>
        <ul id="sitios-fijados" class="historial"></ul>
        ${interruptor('id="arranque-auto"', 'Aplicar CLYAR automáticamente en todas las páginas', 'Como antes de la versión 0.4.4. Vale desde la próxima página que cargues.')}
      </div>
    </details>`;

  // (0.4.9) «Opciones de la página»: anuncios y «Cuándo se aplica CLYAR», juntos y al final del panel
  // en las 5 vistas (en Alto Contraste, tras «Deshacer / Restablecer»; en el inicio, tras las tarjetas)
  const opcionesPagina = () => `
    <section class="opciones-pagina" aria-labelledby="t-opciones-pagina">
      ${titulo('<span id="t-opciones-pagina">Opciones de la página</span>')}
      ${anuncios()}
      ${opciones()}
    </section>`;

  const restablecer = () => `<button type="button" class="btn btn-reset" data-accion="reset">↺ Restablecer vista</button>`;
  // «En tu equipo» (0.4.5) vive en el pie desde la 0.4.6: sale en todas las vistas.
  // (0.4.6 · F3) Sin «Ayuda y soporte»: la guía se vuelve a abrir con «Ver guía de CLYAR» en el menú
  // del icono de la extensión (botón derecho).
  const pieInfo = () => `
    <div class="pie-info"><span id="en-equipo" role="note" aria-label="Procesado en tu equipo" title="El texto se procesa en tu ordenador con el motor de CLYAR. No sale de tu equipo."><span aria-hidden="true">🔒</span> En tu equipo</span></div>`;

  // ================================================================ NÚCLEO COMÚN (0.4.7)
  // Lectura Fácil, Dislexia y Foco TDAH tienen las MISMAS herramientas, con los mismos nombres y
  // acciones. El perfil solo decide cuáles se ven arriba (lib/config.js → vistas.orden); el resto va
  // plegado en «Más ayudas», en el orden común (vistas.todas).
  const VISTAS = () => (globalThis.ClyarConfig && ClyarConfig.vistas) || { todas: [], orden: {} };

  // «Idea principal y 3 puntos» / «… y de 3 a 5 puntos», según la tabla del resumen de cada perfil
  function puntosDe(perfil) {
    const r = globalThis.ClyarConfig && ClyarConfig.resumen && ClyarConfig.resumen.perfiles[perfil];
    if (!r) return 'Idea principal y los puntos más importantes';
    return `Idea principal y ${r.min === r.max ? r.min : `de ${r.min} a ${r.max}`} puntos`;
  }

  const resaltar = () => `
    <div class="fila fila-switch">
      <span class="ico ico-rojo" aria-hidden="true">🖍️</span>
      ${interruptor('data-accion-toggle="resaltar"', 'Resaltar ideas clave', 'Marca las palabras importantes de la página')}
    </div>
    <div class="botones"><button type="button" class="btn-link" data-accion="reanalizar">Volver a analizar</button></div>`;

  // (0.4.9) Los dos resúmenes de la página, juntos en una fila: el corto (en el panel; sigue con la
  // acción «resumir-pagina» de siempre) y el completo (por apartados, en una ventana aparte)
  const resumenes = (perfil) => `
    <div class="fila-resumenes" role="group" aria-label="Resumir la página" data-herramienta="resumenes">
      <button type="button" class="fila fila-doble" data-accion="resumir-pagina">
        <span class="fila-cab"><span class="ico ico-azul" aria-hidden="true">📰</span><span class="fila-txt">Resumen corto</span></span>
        <small>${puntosDe(perfil)}</small>
      </button>
      <button type="button" class="fila fila-doble" data-accion="resumen-completo">
        <span class="fila-cab"><span class="ico ico-morado" aria-hidden="true">📖</span><span class="fila-txt">Resumen completo</span></span>
        <small>Todos los apartados, en una ventana</small>
      </button>
    </div>`;

  // tipo «fila»: un botón; «acordeon»: abre su contenido; «propio»: HTML propio (recibe el perfil)
  const HERRAMIENTAS = {
    'resumir-seleccion': { fila: ['resumir', '📝', 'azul', 'Resumir selección', 'Solo las ideas principales'] },
    resumenes: { propio: resumenes },
    partes: { fila: ['esquema', '🗂️', 'morado', 'Dividir en partes', 'Las partes del texto, cada una con su título'] },
    'simplificar-seleccion': { fila: ['simplificar-seleccion', '✂️', 'verde', 'Simplificar selección', 'El mismo texto, con frases más fáciles'] },
    'simplificar-pagina': { fila: ['simplificar', '✨', 'verde', 'Simplificar página', 'Adapta cada párrafo según lo vas leyendo'] },
    palabras: { fila: ['vocab', '📚', 'naranja', 'Palabras difíciles', 'Las subraya; pasa el ratón para ver qué significan'] },
    resaltar: { propio: resaltar },
    comparar: { fila: ['comparar', '⇆', 'verde', 'Comparar con el original', 'El texto original y el adaptado, lado a lado'] },
    escuchar: { acordeon: ['🔊', 'morado', 'Escuchar la página', escuchar] },
    pictogramas: { acordeon: ['🧩', 'azul', 'Pictogramas', pictogramas] },
    archivos: { acordeon: ['📄', 'morado', 'Leer y resumir archivos', zona] },
    guardar: { acordeon: ['💾', 'rosa', 'Guardar resúmenes', historial] }
  };

  function herramienta(id, pref, perfil, { destacada = false, grupo = '' } = {}) {
    const h = HERRAMIENTAS[id];
    if (!h) return '';
    if (h.propio) return h.propio(perfil);
    if (h.fila) {
      const [accion, ico, col, tit, sub] = h.fila;
      return fila(accion, ico, col, tit, typeof sub === 'function' ? sub(perfil) : sub, `data-herramienta="${id}"`);
    }
    const [ico, col, tit, cuerpo] = h.acordeon;
    // Destacada: abierta y fuera del grupo exclusivo (se ve su contenido sin pulsar)
    return acordeon(`${pref}-${id}`, ico, col, tit, cuerpo(), destacada ? { open: true } : { grupo });
  }

  // (0.4.10) «Tamaño de letra» y «Regla de lectura»: dentro de «Personalizar la lectura» o, con
  // letraALaVista (lib/config.js), a la vista bajo las herramientas. Cada control sale una sola vez.
  const tamanoLetra = () => seg('typo.size', [[100, '100%'], [115, '115%'], [130, '130%'], [160, '160%'], [200, '200%']], 'Tamaño de letra', { num: true });
  const reglaLectura = () => toggle('ruler', 'Regla de lectura', 'Una banda de color acompaña la línea');
  const aLaVista = (pref) => `
    <section class="tarjeta a-la-vista" id="${pref}-a-la-vista" aria-label="Tamaño de letra y regla de lectura">
      ${tamanoLetra()}
      ${reglaLectura()}
    </section>`;

  // «Personalizar la lectura»: lo mismo en los 3 perfiles (cada perfil trae sus valores al elegirlo)
  const personalizar = (pref, abierto, fuera = false) =>
    acordeon(`${pref}-personalizar`, 'Tт', 'verde', 'Personalizar la lectura', `
      ${toggle('typo.enabled', 'Aplicar la letra a la página')}
      ${fuera ? '' : tamanoLetra()}
      ${ajusteAncho()}
      ${seg('typo.font', [['original', 'Original'], ['atkinson', 'Atkinson'], ['opendyslexic', 'OpenDyslexic'], ['verdana', 'Verdana']], 'Tipo de letra')}
      ${rango('typo.lineHeight', 1.2, 2.4, 0.1, 'Interlineado', 'x')}
      ${toggle('typo.spacing', 'Espaciado de letras amplio', 'Letras y palabras más separadas')}
      ${toggle('typo.boldKeywords', 'Negrita en palabras clave', 'Ayuda a leer «en diagonal»')}
      ${seg('typo.align', [['izquierda', 'Alinear a la izquierda'], ['original', 'Como la página']], 'Alineación', { sub: 'Sin justificar' })}
      ${fuera ? '' : reglaLectura()}
      ${seg('regla.color', [['celeste', '<i class="mues" style="background:#7dd3fc"></i>Celeste'], ['amarillo', '<i class="mues" style="background:#facc15"></i>Amarillo'], ['rosa', '<i class="mues" style="background:#f9a8d4"></i>Rosa'], ['verde', '<i class="mues" style="background:#86efac"></i>Verde']], 'Color de la regla')}
      ${seg('regla.lineas', [[1, '1 línea'], [2, '2 líneas'], [3, '3 líneas']], 'Altura de la regla', { num: true })}
      ${toggle('filtro.antirreflejo', 'Fondo cálido antirreflejo', 'Reduce el brillo del blanco puro')}
      ${toggle('focus', 'Modo Teatro', 'Atenúa el resto del artículo')}
      ${toggle('hideDistractions', 'Ocultar distracciones', 'Anuncios, barras laterales y vídeos')}
      ${seg('pausas', [[0, 'No'], [10, '10 min'], [15, '15 min'], [20, '20 min']], 'Aviso para descansar', { num: true })}`, { open: abierto });

  // Herramientas: las destacadas del perfil arriba y el resto en «Más ayudas»
  function herramientas(perfil, pref) {
    const v = VISTAS();
    const o = v.orden[perfil] || { destacadas: [] };
    const destacadas = o.destacadas.filter((id) => HERRAMIENTAS[id]);
    const resto = (v.todas.length ? v.todas : Object.keys(HERRAMIENTAS)).filter((id) => HERRAMIENTAS[id] && !destacadas.includes(id));
    return `
      ${titulo('Herramientas')}
      ${destacadas.map((id) => herramienta(id, pref, perfil, { destacada: true })).join('')}
      ${acordeon(`${pref}-mas`, '➕', 'azul', 'Más ayudas', resto.map((id) => herramienta(id, pref, perfil, { grupo: `${pref}-mas-g` })).join(''), { badge: `<span class="titulo-extra">${resto.length}</span>` })}
      ${o.letraALaVista ? aLaVista(pref) : ''}
      ${personalizar(pref, !!o.personalizarAbierto, !!o.letraALaVista)}`;
  }

  // ================================================================ VISTAS

  // ---------- Sin perfil: solo las 4 tarjetas. Al pulsar una se abren sus opciones.
  function inicio() {
    return {
      main: perfiles(null, 'Elige tu perfil de accesibilidad') + opcionesPagina(),
      pie: pieInfo()
    };
  }

  // ---------- Lectura Fácil: simplificar primero
  function lectura(ctx) {
    return {
      main: `
        ${perfiles('lectura')}
        ${guia(ctx.guia)}
        ${resultado()}
        ${herramientas('lectura', 'lf')}
        ${opcionesPagina()}`,
      pie: `${restablecer()}${pieInfo()}`
    };
  }

  // ---------- Dislexia: escuchar primero y la letra a mano
  function dislexia(ctx) {
    return {
      main: `
        ${perfiles('dislexia')}
        ${guia(ctx.guia)}
        ${resultado()}
        <section class="tarjeta perfil-en-curso">
          <strong>Perfil Dislexia Friendly en curso</strong>
          <div class="estado-chips" id="chips-dislexia"></div>
        </section>
        ${herramientas('dislexia', 'dx')}
        ${opcionesPagina()}`,
      pie: `${restablecer()}${pieInfo()}`
    };
  }

  // ---------- Foco TDAH: lo importante primero (resumen en 3 puntos y partes) y lectura enfocada
  function tdah(ctx) {
    return {
      main: `
        ${perfiles('tdah')}
        ${guia(ctx.guia)}
        ${resultado()}
        <section class="tarjeta tarjeta-foco" id="tdah-lectura" aria-live="polite">
          <div class="estado-cab"><strong>🎯 Tu lectura</strong><span class="chip chip-suave" id="foco-tiempo">—</span></div>
          <div class="progreso" aria-hidden="true"><span id="foco-barra"></span></div>
          <p class="estado-texto" id="foco-texto">Lee párrafo a párrafo, sin distracciones.</p>
          <div id="foco-botones"></div>
        </section>
        ${herramientas('tdah', 'td')}
        ${opcionesPagina()}`,
      pie: `${restablecer()}${pieInfo()}`
    };
  }

  // ---------- Alto contraste (boceto 4): SOLO personalización visual (colores, letra, bordes, brillo).
  // No incluye herramientas de comprensión: el objetivo es ver bien la página.
  function contraste(ctx) {
    const temas = { ...TEMAS, ...ctx.temasPropios };
    const muestra = ([id, t]) => `
      <button type="button" class="tema-muestra" data-preset="${id}" aria-pressed="false" title="${esc(t.nombre)}">
        <span class="tm-caja" style="background:${t.bg};color:${t.fg};border-color:${t.fg}">Aa <u style="color:${t.link}">enlace</u></span>
        <span class="tm-nombre">${esc(t.nombre)}</span>
      </button>`;
    return {
      main: `
        ${perfiles('contraste')}
        ${guia(ctx.guia)}
        <p class="nota nota-caja">💾 Lo que elijas aquí se guarda solo y se aplica también a Lectura Fácil, Dislexia y Foco TDAH (en la página y en este panel).</p>
        <section class="tarjeta seccion-num">
          <h2 class="sec-tit"><span>1. Esquema de color y contraste</span><span class="chip" id="con-nivel">AAA</span></h2>
          ${toggle('contrast.enabled', 'Aplicar colores a la página')}
          <div class="botones dos">
            <button type="button" class="btn btn-sec" data-preset="claro">☀️ Modo claro</button>
            <button type="button" class="btn btn-sec" data-preset="oscuro">🌙 Modo oscuro</button>
          </div>
          <div class="pestanas" role="tablist">
            <button type="button" role="tab" data-tab="hex" aria-selected="true">Personalizado (HEX)</button>
            <button type="button" role="tab" data-tab="plantillas" aria-selected="false">Plantillas y daltonismo</button>
          </div>
          <div data-panel="plantillas" class="temas-grid" hidden>${Object.entries(temas).map(muestra).join('')}</div>
          <div data-panel="hex">
            ${color('contrast.bg', 'Color de fondo', 'Superficie de lectura')}
            ${color('contrast.fg', 'Texto principal', 'Cuerpo del contenido')}
            ${color('contrast.link', 'Hipervínculos', 'Enlaces y referencias')}
          </div>
          <div class="contraste-check" id="con-check" aria-live="polite"></div>
          <div class="nota-ajuste" id="con-ajuste" hidden></div>
          <div class="vista-previa" id="con-preview">Vista previa: <u>enlace resaltado</u> <mark class="pv-kw">palabra clave</mark> <span class="chip">En vivo</span></div>
          ${acordeon('con-mas-color', '🎨', 'morado', 'Más opciones de color', `
          <div class="opcion col">
            <span class="opcion-txt" id="t-paleta">Color de acento<small>Foco, enlaces del texto, palabras clave y colores que no se pueden ajustar</small></span>
            <div class="paletas" role="radiogroup" aria-labelledby="t-paleta">
              ${Object.entries(PALETAS).map(([id, p]) => `<button type="button" role="radio" class="paleta" data-paleta="${id}" aria-checked="false" tabindex="-1"><span class="pal-muestra" style="background:${p.oscuro.acento}" aria-hidden="true"></span>${esc(p.nombre)}</button>`).join('')}
            </div>
          </div>
          ${toggle('estilos.tarjetas', 'Tarjetas de noticia', 'Enmarca las noticias relacionadas (foto y titular) con un recuadro')}
          ${toggle('estilos.coloresWeb', 'Adaptar colores de la web', 'Conserva los colores de la web (p. ej. el rojo de un periódico) con contraste suficiente')}`)}
        </section>
        <section class="tarjeta seccion-num">
          <h2 class="sec-tit">2. Tamaño y tipo de letra</h2>
          ${seg('typo.size', [[100, '100%'], [130, '130%'], [160, '160%'], [200, '200%']], 'Tamaño', { num: true })}
          ${ajusteAncho()}
          ${seg('typo.font', [['original', 'Original'], ['atkinson', 'Atkinson'], ['arial', 'Sans legible'], ['opendyslexic', 'Dyslexic']], 'Tipo de letra')}
          ${seg('typo.weight', [['normal', 'Normal'], ['semi', 'Seminegrita'], ['negrita', 'Negrita']], 'Grosor de la letra')}
          ${rango('typo.lineHeight', 1.2, 2.4, 0.1, 'Interlineado', 'x')}
          ${toggle('typo.spacing', 'Espaciado amplio', 'Letras y palabras más separadas')}
        </section>
        <section class="tarjeta seccion-num">
          <h2 class="sec-tit">3. Grosor de líneas y bordes</h2>
          ${seg('contrast.border', [['normal', 'Normal'], ['marcado', 'Marcado'], ['ultra', 'Ultra reforzado']])}
        </section>
        <section class="tarjeta seccion-num">
          <h2 class="sec-tit">4. Puntero y navegación</h2>
          ${seg('visual.cursor', [['normal', 'Normal'], ['grande', 'Grande'], ['enorme', 'Muy grande']], 'Tamaño del puntero del ratón')}
          ${toggle('visual.anilloFoco', 'Marcar mucho el elemento activo', 'Borde grueso al navegar con el teclado (Tab)')}
          ${toggle('visual.subrayarEnlaces', 'Subrayar siempre los enlaces', 'Para distinguirlos sin depender del color')}
        </section>
        <section class="tarjeta seccion-num">
          <h2 class="sec-tit"><span>5. Filtro antirreflejo y brillo</span><span class="chip" data-out="filtro.brillo" data-fmt="confort"></span></h2>
          <input type="range" data-set="filtro.brillo" min="50" max="100" step="5" aria-label="Brillo de la página">
          <div class="rango-leyenda"><span>50% (más oscuro)</span><span>100% (brillo normal)</span></div>
          ${toggle('filtro.antirreflejo', 'Tono cálido antirreflejo', 'Reduce la luz azul')}
          ${toggle('visual.grises', 'Escala de grises', 'Quita los colores de imágenes y fondos')}
        </section>
        ${boton('guardar-tema', '💾 Guardar configuración en el navegador', 'btn-pri btn-ancho')}
        <dialog class="confirmar" id="confirmar-tema" aria-labelledby="confirmar-tit" aria-describedby="confirmar-txt">
          <h2 id="confirmar-tit">¿Sustituir «Mi tema»?</h2>
          <p id="confirmar-txt">Ya tienes un «Mi tema» guardado. Si lo sustituyes, se pierden sus colores.</p>
          <div class="confirmar-muestras">
            <div><span class="tm-nombre">Guardado</span><span class="tm-caja" id="tema-antes">Aa <u>enlace</u></span></div>
            <div><span class="tm-nombre">Nuevo</span><span class="tm-caja" id="tema-nuevo">Aa <u>enlace</u></span></div>
          </div>
          <form method="dialog" class="botones dos">
            <button class="btn btn-sec" value="cancelar" autofocus>Cancelar</button>
            <button class="btn btn-pri" value="sustituir">Sustituir</button>
          </form>
        </dialog>
        <div class="botones dos">${boton('deshacer', '↶ Deshacer', 'btn-sec')}${boton('reset', '↺ Restablecer', 'btn-sec')}</div>
        ${opcionesPagina()}`,
      pie: pieInfo()
    };
  }

  globalThis.ClyarVistas = { inicio, lectura, dislexia, tdah, contraste };
})();
