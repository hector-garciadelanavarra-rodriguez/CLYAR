// CLYAR - ventana de pictogramas ARASAAC.
// Los pictogramas ya no se meten en el texto de la página: se consultan aquí, aparte.
// La ventana sigue a la pestaña que el usuario está leyendo.
(async () => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const TAMANOS = { pequeno: 64, mediano: 96, grande: 140 };
  const NO_APTA = 'CLYAR no puede leer esta página. Abre una noticia o un artículo y prueba ahí.';

  let ajustes = await ClyarStorage.leerAjustes();
  let pestanaActual = null;
  let pidiendo = 0; // para descartar respuestas de cargas anteriores

  // ------------------------------------------------------------ utilidades
  function toast(texto) {
    const t = $('toast');
    t.textContent = texto;
    t.hidden = false;
    clearTimeout(toast.temporizador);
    toast.temporizador = setTimeout(() => (t.hidden = true), Math.max(3000, texto.length * 60)); // tiempo para leerlo
  }

  function luminancia(hex) {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  // Mismos colores y letra que el usuario eligió en Alto Contraste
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
    if (ajustes.typo.enabled && fuentes[ajustes.typo.font]) r.setProperty('--fuente', fuentes[ajustes.typo.font]);
    else r.removeProperty('--fuente');
    r.setProperty('--img', `${TAMANOS[ajustes.pictos.size] || 96}px`);
    document.querySelectorAll('.seg[data-ajuste]').forEach((s) => {
      s.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === ajustes.pictos[s.dataset.ajuste])));
    });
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

  // (0.4.4) La ventana sigue a la pestaña activa pero NO carga CLYAR en ella: solo lee las
  // pestañas donde el usuario lo ha aplicado. En las demás ofrece «Usar aquí».
  const NO_APLICADO = 'no-aplicado';
  const esApta = (t) => !!(t && t.url && /^(https?|file):/.test(t.url));
  async function estadoPestana(t) {
    try {
      const r = await chrome.runtime.sendMessage({ type: 'clyar-estado-pestana', tabId: t.id });
      return r && r.ok ? r : { aplicada: false };
    } catch (e) {
      return { aplicada: false };
    }
  }
  async function enviar(msg) {
    const t = pestanaActual;
    if (!esApta(t)) throw new Error(NO_APTA);
    if (!(await estadoPestana(t)).aplicada) throw new Error(NO_APLICADO);
    try {
      return await chrome.tabs.sendMessage(t.id, msg, { frameId: 0 });
    } catch (e) {
      throw new Error(NO_APTA);
    }
  }
  async function usarAqui() {
    const t = pestanaActual;
    if (!esApta(t)) return toast(NO_APTA);
    const r = await chrome.runtime.sendMessage({ type: 'clyar-aplicar', tabId: t.id }).catch(() => null);
    if (!r || !r.ok) return toast(NO_APTA);
    cargar();
  }

  // ------------------------------------------------------------- tarjetas
  function crearTarjeta(palabra, explicacion) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'picto';
    b.dataset.palabra = palabra;
    b.setAttribute('aria-label', `${palabra}${explicacion ? `: ${explicacion}` : ''}. Pulsa para verla en la página`);
    const caja = document.createElement('span');
    caja.className = 'picto-img cargando';
    caja.setAttribute('aria-hidden', 'true');
    const nombre = document.createElement('span');
    nombre.className = 'picto-palabra';
    nombre.textContent = palabra;
    b.append(caja, nombre);
    if (explicacion) {
      const exp = document.createElement('span');
      exp.className = 'picto-exp';
      exp.textContent = explicacion;
      b.append(exp);
    }
    return { boton: b, caja };
  }

  // ARASAAC es la única función de CLYAR que usa internet: solo se le envía una palabra suelta
  const NO_AQUI = 'CLYAR no está activo en esta pestaña. Pulsa «▶ Usar aquí» para ver sus pictogramas.';
  const SIN_CONEXION = 'Sin conexión: los pictogramas necesitan internet. Conéctate y pulsa «↻ Actualizar». El resto de CLYAR funciona sin conexión.';
  const SIN_SERVICIO = 'La web de los pictogramas (ARASAAC) no responde. Prueba más tarde. El resto de CLYAR funciona igual.';

  // Rellena la imagen: ARASAAC (vía service worker, con caché; llega como data:) o icono estándar.
  // Devuelve 'si' | 'no' | 'sin-conexion' | 'servicio'
  async function ponerImagen(palabra, caja) {
    caja.classList.remove('cargando');
    if (ajustes.pictos.type === 'estandar') {
      const emoji = ClyarMock.EMOJI[palabra.toLowerCase()];
      if (emoji) caja.innerHTML = `<span class="emoji">${emoji}</span>`;
      else {
        caja.classList.add('vacio');
        caja.textContent = 'Sin icono';
      }
      return emoji ? 'si' : 'no';
    }
    caja.classList.add('cargando');
    let r = null;
    try {
      r = await chrome.runtime.sendMessage({ type: 'arasaac', word: palabra });
    } catch (e) {
      r = { error: 'sin-conexion' };
    }
    caja.classList.remove('cargando');
    if (r && r.url) {
      const img = document.createElement('img');
      img.src = r.url;
      img.alt = '';
      caja.append(img);
      return 'si';
    }
    caja.classList.add('vacio');
    if (r && r.error) {
      caja.textContent = r.error === 'servicio' ? 'Sin respuesta' : 'Sin conexión';
      return r.error;
    }
    caja.textContent = 'Sin pictograma';
    return 'no';
  }

  // Carga las imágenes de 4 en 4 para no saturar ARASAAC. Cuenta cada resultado.
  async function cargarImagenes(lista) {
    const cuenta = { si: 0, no: 0, 'sin-conexion': 0, servicio: 0 };
    for (let i = 0; i < lista.length; i += 4) {
      const res = await Promise.all(lista.slice(i, i + 4).map(([p, caja]) => ponerImagen(p, caja)));
      res.forEach((x) => cuenta[x]++);
    }
    return cuenta;
  }
  const mensajeDeFallo = (cuenta) => (cuenta['sin-conexion'] ? SIN_CONEXION : cuenta.servicio ? SIN_SERVICIO : '');

  // ------------------------------------------------------- palabras de la página
  async function cargar() {
    const id = ++pidiendo;
    const estado = $('estado');
    const rejilla = $('rejilla');
    estado.className = 'estado';
    estado.textContent = 'Cargando los pictogramas de la página…';
    rejilla.innerHTML = '';
    $('rejilla-iconos').innerHTML = '';
    $('rejilla-lugares').innerHTML = '';
    $('sec-iconos').hidden = true;
    $('sec-lugares').hidden = true;
    pestanaActual = await pestanaLectura();
    $('pagina').textContent = pestanaActual ? `Página: ${pestanaActual.title || pestanaActual.url}` : 'No hay ninguna página abierta';
    let r;
    try {
      r = await enviar({ type: 'pictoPalabras', density: ajustes.pictos.density });
    } catch (e) {
      if (id !== pidiendo) return;
      if (e.message === NO_APLICADO) {
        // estado neutro: sin contadores ni pictogramas de la página
        estado.className = 'estado';
        estado.textContent = `${NO_AQUI} `;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn';
        b.textContent = '▶ Usar aquí';
        b.addEventListener('click', usarAqui);
        estado.append(b);
        return;
      }
      estado.className = 'estado error';
      estado.textContent = e.message;
      return;
    }
    if (id !== pidiendo) return; // ya se pidió otra página
    if (!r || !r.ok) {
      estado.className = 'estado error';
      estado.textContent = (r && r.error) || NO_APTA;
      return;
    }
    pintarIconos(r.iconos || []);
    if (!r.palabras.length) {
      estado.textContent = 'No hay palabras con pictograma en esta página. Busca una palabra arriba.';
      return;
    }
    const explicaciones = new Map((r.vocab || []).map((v) => [String(v.palabra).toLowerCase(), v.explicacion]));
    const pendientes = r.palabras.map((p) => {
      const { boton, caja } = crearTarjeta(p, explicaciones.get(p.toLowerCase()));
      rejilla.append(boton);
      return [p, caja];
    });
    // Lugares y nombres propios (p. ej. «España» → bandera de ARASAAC)
    const lugares = r.lugares || [];
    $('sec-lugares').hidden = !lugares.length;
    lugares.forEach((p) => {
      const { boton, caja } = crearTarjeta(p);
      $('rejilla-lugares').append(boton);
      pendientes.push([p, caja]);
    });
    estado.textContent = '';
    const cuenta = await cargarImagenes(pendientes);
    if (id !== pidiendo) return;
    if (mensajeDeFallo(cuenta)) {
      estado.className = 'estado error';
      estado.textContent = cuenta.si ? `${mensajeDeFallo(cuenta)} Se ven los ${cuenta.si} pictogramas que ya estaban guardados.` : mensajeDeFallo(cuenta);
    } else if (!cuenta.si && ajustes.pictos.type === 'arasaac') {
      estado.className = 'estado error';
      estado.textContent = 'No hay pictogramas para las palabras de esta página. Busca otra palabra arriba.';
    }
  }

  // Emojis e iconos que la web tenía dentro del texto (ya no se ven allí)
  function pintarIconos(lista) {
    const rej = $('rejilla-iconos');
    const vistos = new Set();
    lista.forEach((ic, i) => {
      const clave = `${ic.tipo}|${ic.valor}`;
      if (vistos.has(clave)) return; // cada icono una sola vez
      vistos.add(clave);
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'picto picto-icono';
      b.dataset.icono = i;
      b.setAttribute('aria-label', `${ic.alt || ic.valor}. Pulsa para ver dónde estaba en el texto`);
      const caja = document.createElement('span');
      caja.className = 'picto-img';
      caja.setAttribute('aria-hidden', 'true');
      if (ic.tipo === 'emoji') {
        const e = document.createElement('span');
        e.className = 'emoji';
        e.textContent = ic.valor;
        caja.append(e);
      } else {
        const img = document.createElement('img');
        img.src = ic.valor;
        img.alt = '';
        caja.append(img);
      }
      const nombre = document.createElement('span');
      nombre.className = 'picto-palabra';
      nombre.textContent = ic.alt || 'Icono del texto';
      b.append(caja, nombre);
      rej.append(b);
    });
    $('sec-iconos').hidden = !vistos.size;
  }

  // ---------------------------------------------------------------- búsqueda
  // Cada palabra por separado (como mucho 3): a ARASAAC nunca se le envía una frase
  const palabrasDe = (q) => (String(q).normalize('NFC').match(/\p{L}+(?:-\p{L}+)*/gu) || []).map((p) => p.slice(0, 40)).slice(0, 3);
  async function buscar(q) {
    q = String(q || '').trim();
    if (!q) return;
    $('q').value = q;
    const sec = $('busqueda');
    const rejilla = $('rejilla-busqueda');
    sec.hidden = false;
    rejilla.innerHTML = '';
    const palabras = palabrasDe(q);
    if (!palabras.length) return toast('Escribe una palabra, solo con letras.');
    const pendientes = palabras.map((p) => {
      const { boton, caja } = crearTarjeta(p);
      rejilla.append(boton);
      return [p, caja];
    });
    const cuenta = await cargarImagenes(pendientes);
    if (mensajeDeFallo(cuenta)) toast(mensajeDeFallo(cuenta));
    else if (cuenta.no) toast(palabras.length === 1 ? `No hay pictograma para «${palabras[0]}». Prueba con otra palabra.` : 'Alguna palabra no tiene pictograma. Prueba con otra.');
  }

  // ---------------------------------------------------------------- eventos
  // Pulsar un pictograma: la página baja hasta esa palabra y la ilumina
  document.addEventListener('click', async (e) => {
    const icono = e.target.closest('.picto-icono');
    if (icono) {
      try {
        await enviar({ type: 'resaltarIcono', i: Number(icono.dataset.icono) });
      } catch (err) {
        toast(err.message === NO_APLICADO ? NO_AQUI : err.message);
      }
      return;
    }
    const tarjeta = e.target.closest('.picto');
    if (tarjeta) {
      try {
        const r = await enviar({ type: 'resaltarPalabra', palabra: tarjeta.dataset.palabra });
        if (!r || !r.ok) toast(`«${tarjeta.dataset.palabra}» no aparece en esta página.`);
      } catch (err) {
        toast(err.message === NO_APLICADO ? NO_AQUI : err.message);
      }
      return;
    }
    const b = e.target.closest('.seg[data-ajuste] button');
    if (b) {
      const clave = b.closest('.seg').dataset.ajuste;
      ajustes = await ClyarStorage.leerAjustes();
      ajustes.pictos[clave] = b.dataset.v;
      await ClyarStorage.guardarAjustes(ajustes);
      aplicarTema();
      if (clave !== 'size') {
        cargar();
        if ($('q').value) buscar($('q').value);
      }
    }
  });

  $('buscador').addEventListener('submit', (e) => {
    e.preventDefault();
    buscar($('q').value);
  });
  $('recargar').addEventListener('click', cargar);

  // Sigue a la pestaña que se está leyendo
  let temporizador = null;
  const cargarLuego = () => {
    clearTimeout(temporizador);
    temporizador = setTimeout(cargar, 300);
  };
  const miVentana = await chrome.windows.getCurrent();
  chrome.tabs.onActivated.addListener((info) => {
    if (info.windowId !== miVentana.id) cargarLuego();
  });
  chrome.tabs.onUpdated.addListener((id, info, tab) => {
    if (info.status === 'complete' && tab.active && tab.windowId !== miVentana.id) cargarLuego();
  });
  chrome.windows.onFocusChanged.addListener((winId) => {
    if (winId !== chrome.windows.WINDOW_ID_NONE && winId !== miVentana.id) cargarLuego();
  });
  // Colores o letra cambiados desde el panel
  chrome.storage.onChanged.addListener(async (c, zona) => {
    if (zona === 'local' && c.settings) {
      ajustes = await ClyarStorage.leerAjustes();
      aplicarTema();
    }
  });
  // "Ver pictograma de…" desde el menú del botón derecho con la ventana ya abierta
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg && msg.type === 'pictos-buscar') buscar(msg.q);
  });

  aplicarTema();
  cargar();
  const q = new URLSearchParams(location.search).get('q');
  if (q) buscar(q);
})();
