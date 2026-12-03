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

  const color = (path, tit, sub) => `
    <div class="color-fila">
      <input type="color" data-set="${path}" aria-label="${tit}">
      <span class="opcion-txt">${tit}<small>${sub}</small></span>
      <input type="text" class="hex" data-set="${path}" data-hex maxlength="7" spellcheck="false" aria-label="${tit} en hexadecimal">
    </div>`;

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

  const perfiles = (actual, etiqueta = 'Perfil de accesibilidad activo') => `
    <section aria-labelledby="t-perfil">
      ${titulo(`<span id="t-perfil">${etiqueta}</span>`)}
      <p class="nota nota-perfiles">${actual ? 'Pulsa otra vez el perfil activo para cerrar sus opciones.' : 'Pulsa un perfil para ver sus opciones.'}</p>
      <div class="perfiles" role="radiogroup" aria-labelledby="t-perfil">
        ${Object.entries(PERFILES)
          .map(
            ([id, p]) => `
          <button type="button" class="perfil" role="radio" data-perfil="${id}" aria-checked="${actual === id}">
            <span class="p-nombre"><span aria-hidden="true">${p.icono}</span>${p.nombre}</span>
            <small>${actual === id ? 'Activo ahora' : p.etiqueta}</small>
          </button>`
          )
          .join('')}
      </div>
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

  const estado = () => `
    <section class="tarjeta tarjeta-estado" id="estado" aria-live="polite">
      <div class="estado-cab"><strong>Estado del análisis ARASAAC</strong><span class="chip chip-suave" id="estado-nivel">Nivel A2</span></div>
      <p id="estado-texto" class="estado-texto">Comprobando esta pestaña…</p>
      <div class="estado-chips" id="estado-chips"></div>
    </section>`;

  const resultado = () => `
    <section id="resultado" class="resultado" hidden aria-live="polite">
      <div class="resultado-cab"><strong id="resultado-titulo">Resumen</strong></div>
      <div id="resultado-cuerpo"></div>
      <div class="resultado-pie">
        <button type="button" class="btn-link" data-accion="res-copiar">Copiar</button>
        <button type="button" class="btn-link" data-accion="res-voz">🔊 Escuchar</button>
        <button type="button" class="btn-link" data-accion="res-cerrar">Cerrar</button>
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

  const tipografia = (fuentes) => `
    ${toggle('typo.enabled', 'Aplicar a la página')}
    ${seg('typo.size', [[100, '100%'], [115, '115%'], [130, '130%'], [160, '160%'], [200, '200%']], 'Tamaño de letra', { num: true })}
    ${ajusteAncho()}
    ${seg('typo.font', fuentes, 'Tipo de letra')}
    ${rango('typo.lineHeight', 1.2, 2.4, 0.1, 'Interlineado', 'x')}
    ${toggle('typo.spacing', 'Espaciado de letras amplio', 'Letras y palabras más separadas')}
    ${toggle('typo.boldKeywords', 'Negrita en palabras clave')}`;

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

  // Anuncios (0.4.4), igual en todas las vistas y sin depender del perfil:
  //  · «Sin anuncios»: bloqueo por red para todo el navegador (apagado por defecto);
  //  · «Limpiar huecos»: solo en esta pestaña y solo con CLYAR aplicado en ella.
  const anuncios = () => `
    <section class="tarjeta tarjeta-anuncios">
      ${toggle('sinAnuncios', '🚫 Sin anuncios', 'Chrome no descarga la publicidad de las redes conocidas, en todas las páginas. No depende del perfil.')}
      <div class="anuncios-pie">
        <button type="button" class="btn btn-sec btn-peq" data-accion="limpiar-anuncios" id="btn-limpiar">🧹 Limpiar huecos de anuncios en esta página</button>
        <button type="button" class="btn-link mini" data-accion="permitir-sitio" id="btn-permitir">Permitir anuncios en esta web</button>
        <small>Si una web deja de funcionar, permítela y recárgala.</small>
        <strong class="anuncios-estado" id="anuncios-estado" aria-live="polite"></strong>
      </div>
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

  const restablecer = () => `<button type="button" class="btn btn-reset" data-accion="reset">↺ Restablecer vista</button>`;
  // «En tu equipo» (0.4.5) vive en el pie desde la 0.4.6: sale en todas las vistas
  const pieInfo = () => `
    <div class="pie-info"><span id="en-equipo" role="note" aria-label="Procesado en tu equipo" title="El texto se procesa en tu ordenador con el motor de CLYAR. No sale de tu equipo."><span aria-hidden="true">🔒</span> En tu equipo</span><button type="button" class="btn-link" data-accion="ayuda">Ayuda y soporte</button></div>`;

  // ================================================================ VISTAS

  // ---------- Sin perfil: solo las 4 tarjetas. Al pulsar una se abren sus opciones.
  function inicio() {
    return {
      main: perfiles(null, 'Elige tu perfil de accesibilidad') + anuncios() + opciones(),
      pie: pieInfo()
    };
  }

  // ---------- Lectura Fácil (boceto 3): todas las herramientas numeradas
  function lectura(ctx) {
    const g = 'lf';
    return {
      main: `
        ${perfiles('lectura')}
        ${anuncios()}
        ${opciones()}
        ${guia(ctx.guia)}
        ${estado()}
        ${resultado()}
        ${titulo('Herramientas de lectura fácil', '<span class="titulo-extra">10 opciones</span>')}
        ${acordeon('lf-1', '📝', 'azul', 'Resumir o simplificar texto seleccionado', `
          <p class="nota">Selecciona un texto en la página con el ratón y pulsa un botón (o usa el botón derecho del ratón). También puedes resumir la página entera.</p>
          <div class="botones">${boton('resumir', 'Resumir selección')}${boton('simplificar-seleccion', 'Simplificar selección')}</div>
          <div class="botones">${boton('resumir-pagina', 'Resumir toda la página', 'btn-sec')}</div>`, { num: 1, grupo: g })}
        ${acordeon('lf-2', '📄', 'morado', 'Leer y resumir archivos', zona(), { num: 2, grupo: g, open: true })}
        ${acordeon('lf-3', '✨', 'verde', 'Simplificar página web completa', `
          <p class="nota">Reescribe cada párrafo en Lectura Fácil según vas bajando por la página.</p>
          <div class="botones">${boton('simplificar', 'Simplificar página')}${boton('esquema', 'Dividir en partes', 'btn-sec')}</div>`, { num: 3, grupo: g })}
        ${acordeon('lf-4', '💾', 'rosa', 'Guardar y recuperar resúmenes', historial(), { num: 4, grupo: g })}
        ${acordeon('lf-5', 'Tт', 'verde', 'Personalizar texto y tipografía', tipografia([['original', 'Original'], ['atkinson', 'Atkinson'], ['verdana', 'Verdana'], ['arial', 'Arial']]), { num: 5, grupo: g })}
        ${acordeon('lf-6', '🧩', 'azul', 'Iconos ARASAAC y pictogramas', pictogramas(), { num: 6, grupo: g })}
        ${acordeon('lf-7', '📚', 'naranja', 'Sinónimos y simplificación', `
          <p class="nota">Subraya las palabras difíciles. Pasa el ratón por encima para ver su significado con un pictograma.</p>
          ${boton('vocab', 'Buscar palabras difíciles')}`, { num: 7, grupo: g })}
        ${acordeon('lf-8', '🖍️', 'rojo', 'Subrayar y resaltar ideas clave', `
          ${interruptor('data-accion-toggle="resaltar"', 'Resaltar ideas clave')}
          <button type="button" class="btn-link" data-accion="reanalizar">Volver a analizar</button>`, { num: 8, grupo: g })}
        ${acordeon('lf-9', '⇆', 'verde', 'Comparar con el original', `
          <p class="nota">Abre el texto original y el adaptado lado a lado.</p>${boton('comparar', 'Comparar')}`, { num: 9, grupo: g })}
        ${acordeon('lf-10', '🔊', 'morado', 'Escuchar la página', escuchar(), { num: 10, grupo: g })}`,
      pie: `<div class="pie-fila"><span class="chip chip-suave">Compatibilidad WCAG AAA</span>${boton('voz', '🔊 Escuchar', 'btn-pri btn-peq')}</div>${restablecer()}${pieInfo()}`
    };
  }

  // ---------- Dislexia (boceto 1): tipografía legible, voz destacada, menos texto
  function dislexia(ctx) {
    return {
      main: `
        ${perfiles('dislexia')}
        ${anuncios()}
        ${opciones()}
        <section class="tarjeta perfil-en-curso">
          <strong>Perfil Dislexia Friendly en curso</strong>
          <div class="estado-chips" id="chips-dislexia"></div>
        </section>
        ${guia(ctx.guia)}
        <section class="tarjeta voz-destacada">
          <span class="ico ico-morado ico-grande" aria-hidden="true">🔊</span>
          <div class="fila-txt">Lector por voz asistido<small>Velocidad <strong data-out="voice.rate" data-fmt="x"></strong></small>
            <input type="range" data-set="voice.rate" min="0.6" max="1.4" step="0.1" aria-label="Velocidad de lectura"></div>
          ${boton('voz', 'Reproducir', 'btn-pri', 'data-voz')}
        </section>
        ${resultado()}
        ${titulo('Bloque de comprensión')}
        ${fila('resumir', '📝', 'azul', 'Resumir texto seleccionado')}
        ${fila('simplificar-seleccion', '✂️', 'verde', 'Simplificar texto seleccionado')}
        ${fila('simplificar', '✨', 'verde', 'Simplificar página web completa')}
        ${fila('vocab', '📚', 'naranja', 'Sinónimos y vocabulario difícil')}
        <div class="fila fila-switch">
          <span class="ico ico-rojo" aria-hidden="true">🖍️</span>
          ${interruptor('data-accion-toggle="resaltar"', 'Subrayar ideas principales')}
        </div>
        ${titulo('Bloque de visualización')}
        ${acordeon('dx-texto', 'Tт', 'verde', 'Personalizar texto y tipografía', `
          ${seg('typo.font', [['atkinson', 'Atkinson Hyperlegible'], ['opendyslexic', 'OpenDyslexic'], ['verdana', 'Verdana']], 'Fuente', { sub: 'Diferenciación clara de cada letra' })}
          ${seg('typo.size', [[100, '100%'], [115, '115%'], [130, '130%'], [160, '160%']], 'Tamaño', { num: true })}
          ${ajusteAncho()}
          ${rango('typo.lineHeight', 1.4, 2.4, 0.1, 'Interlineado amplio', 'x')}
          ${toggle('typo.spacing', 'Espaciado de letras (+15%)', 'Evita apiñamiento y solapamiento')}
          ${toggle('ruler', 'Regla de región activa', 'Una banda de color acompaña la línea')}
          ${seg('regla.color', [['celeste', '<i class="mues" style="background:#7dd3fc"></i>Celeste'], ['amarillo', '<i class="mues" style="background:#facc15"></i>Amarillo'], ['rosa', '<i class="mues" style="background:#f9a8d4"></i>Rosa'], ['verde', '<i class="mues" style="background:#86efac"></i>Verde']], 'Color de la regla')}
          ${seg('regla.lineas', [[1, '1 línea'], [2, '2 líneas'], [3, '3 líneas']], 'Altura de la regla', { num: true })}
          ${seg('typo.align', [['izquierda', 'Alinear a la izquierda'], ['original', 'Como la página']], 'Alineación', { sub: 'Sin justificar ni cursivas' })}
          ${toggle('filtro.antirreflejo', 'Fondo cálido antirreflejo', 'Reduce el brillo del blanco puro')}`, { open: true })}
        ${acordeon('dx-pictos', '🧩', 'azul', 'Pictogramas y apoyos visuales', pictogramas())}
        ${fila('comparar', '⇆', 'verde', 'Comparar con texto original')}
        ${titulo('Bloque de archivos')}
        ${acordeon('dx-arch', '📄', 'morado', 'Leer y resumir documentos', zona())}
        ${acordeon('dx-guardar', '💾', 'rosa', 'Guardar y recuperar resúmenes', historial())}`,
      pie: `${restablecer()}${pieInfo()}`
    };
  }

  // ---------- TDAH (boceto 2): una cosa cada vez, lo importante primero, progreso visible
  function tdah(ctx) {
    const g = 'tdah'; // acordeones exclusivos: solo uno abierto a la vez
    return {
      main: `
        ${perfiles('tdah')}
        ${anuncios()}
        ${opciones()}
        ${guia(ctx.guia)}
        <section class="tarjeta tarjeta-foco" id="tdah-lectura" aria-live="polite">
          <div class="estado-cab"><strong>🎯 Tu lectura</strong><span class="chip chip-suave" id="foco-tiempo">—</span></div>
          <div class="progreso" aria-hidden="true"><span id="foco-barra"></span></div>
          <p class="estado-texto" id="foco-texto">Lee párrafo a párrafo, sin distracciones.</p>
          <div id="foco-botones"></div>
        </section>
        <section class="tarjeta">
          <strong>⚡ Lo importante primero</strong>
          <p class="nota">Antes de leer, mira de qué va el texto.</p>
          <div class="botones">${boton('resumir-pagina', 'Resumen en 3 puntos')}${boton('esquema', 'Ver partes del texto', 'btn-sec')}</div>
        </section>
        ${resultado()}
        ${estado()}
        ${titulo('Bloque de comprensión', '<span class="titulo-extra">4 herramientas</span>')}
        ${fila('resumir', '📝', 'azul', 'Resumir texto seleccionado')}
        ${fila('simplificar-seleccion', '✂️', 'verde', 'Simplificar texto seleccionado')}
        ${acordeon('td-arch', '📄', 'morado', 'Leer y resumir archivos', zona(), { grupo: g })}
        ${fila('simplificar', '✨', 'verde', 'Simplificar página web completa')}
        ${acordeon('td-voz', '🔊', 'morado', 'Escuchar la página', escuchar(), { grupo: g })}
        ${acordeon('td-guardar', '💾', 'rosa', 'Guardar y recuperar resúmenes', historial(), { grupo: g })}
        ${titulo('Bloque de visualización', '<span class="titulo-extra titulo-ok">Adaptación activa</span>')}
        ${acordeon('td-texto', 'Tт', 'verde', 'Personalizar texto y tipografía', `
          ${seg('typo.size', [[100, '100%'], [115, '115%'], [130, '130%'], [160, '160%']], 'Tamaño', { num: true })}
          ${ajusteAncho()}
          ${seg('typo.font', [['original', 'Original'], ['atkinson', 'Atkinson'], ['verdana', 'Verdana']], 'Tipo de letra')}
          ${toggle('typo.boldKeywords', 'Negrita en palabras clave', 'Ayuda a leer «en diagonal»')}`, { grupo: g })}
        ${acordeon('td-pictos', '🧩', 'azul', 'Iconos ARASAAC y pictogramas', pictogramas(), { grupo: g })}
        ${acordeon('td-vocab', '📚', 'naranja', 'Sinónimos y simplificación', `
          <p class="nota">Subraya las palabras difíciles para no perder el hilo.</p>${boton('vocab', 'Buscar palabras difíciles')}`, { grupo: g })}
        ${acordeon('td-foco', '🖍️', 'rojo', 'Resaltar ideas clave', `
          ${toggle('focus', 'Modo Teatro', 'Atenúa el resto del artículo')}
          ${toggle('hideDistractions', 'Ocultar distracciones', 'Anuncios, barras laterales y vídeos')}
          ${interruptor('data-accion-toggle="resaltar"', 'Resaltar ideas clave', 'Marca las palabras importantes')}
          ${seg('pausas', [[0, 'No'], [10, '10 min'], [15, '15 min'], [20, '20 min']], 'Aviso para descansar', { num: true })}`, { grupo: g, open: true })}
        ${fila('comparar', '⇆', 'verde', 'Comparar con el original')}`,
      pie: `<div class="pie-fila">${boton('colapsar', '⇥ Colapsar panel (dejar solo texto)', 'btn-sec btn-ancho')}</div>${restablecer()}${pieInfo()}`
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
        ${anuncios()}
        ${opciones()}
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
            <button type="button" role="tab" data-tab="plantillas" aria-selected="true">Plantillas y daltonismo</button>
            <button type="button" role="tab" data-tab="hex" aria-selected="false">Personalizado (HEX)</button>
          </div>
          <div data-panel="plantillas" class="temas-grid">${Object.entries(temas).map(muestra).join('')}</div>
          <div data-panel="hex" hidden>
            ${color('contrast.bg', 'Color de fondo', 'Superficie de lectura')}
            ${color('contrast.fg', 'Texto principal', 'Cuerpo del contenido')}
            ${color('contrast.link', 'Hipervínculos', 'Enlaces y referencias')}
          </div>
          <div class="contraste-check" id="con-check" aria-live="polite"></div>
          <div class="nota-ajuste" id="con-ajuste" aria-live="polite" hidden></div>
          <div class="vista-previa" id="con-preview">Vista previa: <u>enlace resaltado</u> <mark class="pv-kw">palabra clave</mark> <span class="chip">En vivo</span></div>
          <div class="opcion col">
            <span class="opcion-txt" id="t-paleta">Color de acento<small>Foco, enlaces del texto, palabras clave y colores que no se pueden ajustar</small></span>
            <div class="paletas" role="radiogroup" aria-labelledby="t-paleta">
              ${Object.entries(PALETAS).map(([id, p]) => `<button type="button" role="radio" class="paleta" data-paleta="${id}" aria-checked="false" tabindex="-1"><span class="pal-muestra" style="background:${p.oscuro.acento}" aria-hidden="true"></span>${esc(p.nombre)}</button>`).join('')}
            </div>
          </div>
          ${toggle('estilos.tarjetas', 'Tarjetas de noticia', 'Enmarca las noticias relacionadas (foto y titular) con un recuadro')}
          ${toggle('estilos.coloresWeb', 'Adaptar colores de la web', 'Conserva los colores de la web (p. ej. el rojo de un periódico) con contraste suficiente')}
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
        <div class="botones dos">${boton('deshacer', '↶ Deshacer', 'btn-sec')}${boton('reset', '↺ Restablecer', 'btn-sec')}</div>`,
      pie: pieInfo()
    };
  }

  globalThis.ClyarVistas = { inicio, lectura, dislexia, tdah, contraste };
})();
