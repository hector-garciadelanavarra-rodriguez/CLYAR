// CLYAR - ajustes por defecto, perfiles y temas de color.
(function () {
  'use strict';

  const DEFAULTS = {
    active: true,
    profile: null,
    typo: { enabled: false, size: 100, font: 'original', lineHeight: 1.5, spacing: false, boldKeywords: false, align: 'original', weight: 'normal', ajusteAncho: true },
    visual: { cursor: 'normal', anilloFoco: false, subrayarEnlaces: false, grises: false },
    ruler: false,
    regla: { color: 'celeste', lineas: 2 },
    focus: false,
    hideDistractions: false,
    sinAnuncios: false, // bloqueo de anuncios por red (reglas/anuncios.json), para todo el navegador. NO depende del perfil (0.4.4)
    pausas: 0, // minutos entre avisos de descanso (0 = desactivado)
    contrast: { enabled: false, theme: 'oscuro', bg: '#0f172a', fg: '#f1f5f9', link: '#38bdf8', border: 'marcado', paleta: 'amarillo' },
    // Interruptores del usuario para los temas de color (el panel los muestra en Alto Contraste).
    // Los maestros están en lib/config.js → estilos: si uno está apagado allí, este no hace nada.
    estilos: { tarjetas: true, coloresWeb: true },
    filtro: { brillo: 100, antirreflejo: false },
    pictos: { enabled: false, type: 'arasaac', size: 'mediano', density: 'clave' },
    iconosFuera: false, // (0.4.6) quitar emojis e iconos del texto: solo si el usuario lo pide
    voice: { rate: 0.9 }
  };

  // (0.4.6) Un perfil SOLO cambia el aspecto (tipografía, contraste, cursor, foco, brillo). Todo lo
  // que marca, analiza u oculta (simplificar, resumir, palabras clave, negritas, vocabulario,
  // pictogramas, subrayar enlaces, regla, modo teatro, ocultar distracciones, avisos de descanso,
  // emojis) empieza apagado y solo corre cuando el usuario pulsa su botón. Por eso ya no hay
  // «acciones» por perfil. background.js migra una vez los ajustes guardados con la 0.4.5 o antes.

  const PERFILES = {
    lectura: {
      nombre: 'Lectura Fácil',
      icono: '📖',
      etiqueta: '', // sin norma: CLYAR no da Lectura Fácil certificada
      desc: 'Vocabulario claro y oraciones directas',
      ajustes: {
        typo: { enabled: true, size: 110, font: 'atkinson', lineHeight: 1.6 }
      }
    },
    dislexia: {
      nombre: 'Dislexia',
      icono: '🔤',
      etiqueta: 'Letra y espaciado más claros',
      desc: 'Tipografía adaptada y mayor interlineado',
      // Guía de estilo de la British Dyslexia Association: sans serif, interlineado 1.5+,
      // más espacio entre letras, alineado a la izquierda, sin cursivas, fondo crema.
      ajustes: {
        typo: { enabled: true, size: 115, font: 'atkinson', lineHeight: 1.9, spacing: true, align: 'izquierda' },
        regla: { color: 'celeste', lineas: 2 }, // la regla de lectura empieza apagada (ruler)
        filtro: { brillo: 100, antirreflejo: true }
      }
    },
    tdah: {
      nombre: 'Foco TDAH',
      icono: '🎯',
      etiqueta: 'Guía visual',
      desc: 'Atenuación de ruido y máscara de lectura',
      ajustes: {
        typo: { enabled: true, size: 105, font: 'atkinson', lineHeight: 1.7 }
      }
    },
    contraste: {
      nombre: 'Alto Contraste',
      icono: '🌓',
      etiqueta: '', // el nombre ya lo dice todo
      desc: 'Optimización de colores para visión reducida',
      ajustes: {
        contrast: { enabled: true, theme: 'oscuro', bg: '#0f172a', fg: '#f1f5f9', link: '#facc15', border: 'marcado', paleta: 'amarillo' },
        typo: { enabled: true, size: 130, font: 'atkinson', lineHeight: 1.6 },
        // «Subrayar siempre los enlaces» empieza apagado: los enlaces del texto del artículo ya
        // llevan su subrayado con el tema (no se distinguen solo por el color, WCAG 1.4.1)
        visual: { cursor: 'grande', anilloFoco: true, subrayarEnlaces: false, grises: false }
      }
    }
  };

  // Plantillas de color. Las de daltonismo evitan los pares de color que se confunden.
  const TEMAS = {
    oscuro: { nombre: 'Oscuro azul', bg: '#0f172a', fg: '#f1f5f9', link: '#38bdf8' },
    claro: { nombre: 'Claro', bg: '#ffffff', fg: '#111827', link: '#1d4ed8' },
    amarillo: { nombre: 'Negro y amarillo', bg: '#000000', fg: '#ffeb3b', link: '#7dd3fc' },
    blanconegro: { nombre: 'Blanco y negro', bg: '#000000', fg: '#ffffff', link: '#ffff00' },
    crema: { nombre: 'Crema suave', bg: '#fdf6e3', fg: '#1f2937', link: '#9a3412' },
    protanopia: { nombre: 'Protanopía (rojo)', bg: '#000000', fg: '#ffffff', link: '#4ea8ff' },
    deuteranopia: { nombre: 'Deuteranopía (verde)', bg: '#1a1a2e', fg: '#f5f5f5', link: '#ffb000' },
    tritanopia: { nombre: 'Tritanopía (azul)', bg: '#000000', fg: '#ffffff', link: '#ff6b9a' }
  };

  // ------------------------------------------------------------ Tokens de diseño
  // Cada tema se define con 3 colores (fondo, texto, enlace). De ellos salen todos los colores que
  // usa el CSS inyectado, también para «Mi tema» y los colores personalizados. Cada token se ajusta
  // hasta cumplir WCAG AA: texto y enlaces 4,5:1, foco y bordes de controles 3:1.
  const hexARgb = (hex) => {
    let h = String(hex || '').trim().replace('#', '');
    if (h.length === 3) h = h.replace(/./g, (c) => c + c);
    const n = parseInt(h.slice(0, 6), 16);
    return Number.isNaN(n) ? [0, 0, 0] : [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const rgbAHex = (rgb) => `#${rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')}`;
  // Luminancia relativa WCAG de un color [r, g, b] (0-255) o '#rrggbb'
  function luminancia(c) {
    const rgb = Array.isArray(c) ? c : hexARgb(c);
    const [r, g, b] = rgb.map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  function contraste(a, b) {
    const [l1, l2] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
    return (l1 + 0.05) / (l2 + 0.05);
  }
  // Mezcla a → b (t = 0 da a, t = 1 da b)
  const mezclarColor = (a, b, t) => rgbAHex(hexARgb(a).map((v, i) => v + (hexARgb(b)[i] - v) * t));
  // Acerca "color" hacia "hacia" lo justo para llegar al contraste mínimo frente a todos los fondos
  function asegurar(color, fondos, minimo, hacia) {
    for (let t = 0; t <= 1.0001; t += 0.05) {
      const c = mezclarColor(color, hacia, t);
      if (fondos.every((f) => contraste(c, f) >= minimo)) return c;
    }
    return hacia;
  }

  // Paletas de acento. El acento sirve para: el color que sustituye a uno de la web que no se puede
  // ajustar, el borde de las tarjetas (con estilos.tarjetasAcento), el foco, los enlaces del texto y
  // el fondo suave de las palabras clave. Cada paleta tiene versión para tema oscuro y para tema
  // claro (en un fondo claro, el amarillo y el blanco no se leerían: se usan un ámbar oscuro y el negro).
  // tokens() comprueba y corrige cada color frente al fondo real (tests/contrastes.js lo verifica).
  const PALETAS = {
    amarillo: { nombre: 'Amarillo', oscuro: { acento: '#facc15', acentoSobreFondo: '#111827', enlace: '#facc15', foco: '#facc15' }, claro: { acento: '#8a6500', acentoSobreFondo: '#ffffff', enlace: '#7a5900', foco: '#8a6500' } },
    cian: { nombre: 'Cian', oscuro: { acento: '#22d3ee', acentoSobreFondo: '#0b1120', enlace: '#67e8f9', foco: '#22d3ee' }, claro: { acento: '#0e7490', acentoSobreFondo: '#ffffff', enlace: '#0e6a84', foco: '#0e7490' } },
    verdeClaro: { nombre: 'Verde claro', oscuro: { acento: '#86efac', acentoSobreFondo: '#052e16', enlace: '#86efac', foco: '#86efac' }, claro: { acento: '#15803d', acentoSobreFondo: '#ffffff', enlace: '#146c34', foco: '#15803d' } },
    blanco: { nombre: 'Blanco', oscuro: { acento: '#ffffff', acentoSobreFondo: '#000000', enlace: '#ffffff', foco: '#ffffff' }, claro: { acento: '#111827', acentoSobreFondo: '#ffffff', enlace: '#111827', foco: '#111827' } },
    naranja: { nombre: 'Naranja', oscuro: { acento: '#fb923c', acentoSobreFondo: '#1c0a00', enlace: '#fdba74', foco: '#fb923c' }, claro: { acento: '#c2410c', acentoSobreFondo: '#ffffff', enlace: '#b23a0a', foco: '#c2410c' } }
  };
  // Los temas de daltonismo eligen su color de enlace a propósito: la paleta no lo cambia
  const TEMAS_DALTONISMO = ['protanopia', 'deuteranopia', 'tritanopia'];
  function paletaDe(c) {
    const p = PALETAS[c.paleta] || PALETAS.amarillo;
    return p[luminancia(c.bg || '#ffffff') < 0.35 ? 'oscuro' : 'claro'];
  }
  // Color de enlace que pone el panel al elegir una paleta (en daltonismo, se queda el de la plantilla)
  function enlaceDePaleta(c, paleta) {
    if (TEMAS_DALTONISMO.includes(c.theme)) return c.link;
    return paletaDe({ ...c, paleta }).enlace;
  }

  // Placas para logos e imágenes transparentes: una clara (para logos oscuros) y una oscura (para logos claros)
  const PLACA_CLARA = '#f4f4f5';
  const PLACA_OSCURA = '#1f2937';

  // Con lib/colores.js cargado, los colores elegidos (enlace, acento, foco) se corrigen conservando
  // el matiz (OKLCH); sin él (otras páginas de la extensión), mezclando hacia blanco o negro como antes.
  function corregir(color, fondos, minimo, extremo) {
    const K = globalThis.ClyarColores;
    if (!K) return asegurar(color, fondos, minimo, extremo);
    const r = K.ajustarVarios(color, fondos, minimo);
    return fondos.every((f) => contraste(r.color, f) >= minimo) ? r.color : asegurar(color, fondos, minimo, extremo);
  }

  function tokens(c) {
    const bg = c.bg || '#ffffff';
    const fg = c.fg || '#111111';
    const oscuro = luminancia(bg) < 0.35;
    const extremo = oscuro ? '#ffffff' : '#000000';
    const superficieAlt = mezclarColor(bg, fg, 0.07);
    const fondos = [bg, superficieAlt];
    const texto = asegurar(fg, fondos, 4.5, extremo);
    const enlace = corregir(c.link || fg, fondos, 4.5, extremo);
    const pal = paletaDe(c);
    // El acento hace también de color de texto de sustitución: 4,5:1, no solo 3:1
    const acento = corregir(pal.acento, fondos, 4.5, extremo);
    const acentoSobreFondo = asegurar(pal.acentoSobreFondo, [acento], 4.5, luminancia(acento) > 0.18 ? '#000000' : '#ffffff');
    // Visitado: el enlace mezclado con el texto (se distingue sin cambiar de familia de color)
    const visitado = asegurar(mezclarColor(enlace, texto, 0.45), fondos, 4.5, extremo);
    const foco = corregir(pal.foco, fondos, 3, extremo);
    const borde = mezclarColor(bg, fg, 0.2); // decorativo: sutil a propósito
    const bordeControl = asegurar(mezclarColor(bg, fg, 0.4), [bg], 3, fg);
    // Fondo de las palabras clave: un tinte suave del acento (nunca un bloque macizo) sobre el que
    // el texto sigue teniendo 4,5:1
    let resalte = bg;
    for (let t = 0.35; t >= 0; t -= 0.05) {
      const r = mezclarColor(bg, acento, t);
      if (contraste(texto, r) >= 4.5) {
        resalte = r;
        break;
      }
    }
    // Qué colores elegidos por el usuario se han tenido que corregir (el panel lo avisa)
    const ajustados = [];
    if (texto.toLowerCase() !== fg.toLowerCase()) ajustados.push('texto');
    if (c.link && enlace.toLowerCase() !== c.link.toLowerCase()) ajustados.push('enlace');
    return { superficie: bg, superficieAlt, borde, bordeControl, texto, enlace, visitado, foco, resalte, acento, acentoSobreFondo, placaClara: PLACA_CLARA, placaOscura: PLACA_OSCURA, oscuro, ajustados };
  }

  function mezclar(base, extra) {
    const out = structuredClone(base);
    for (const [k, v] of Object.entries(extra || {})) {
      out[k] = v && typeof v === 'object' && !Array.isArray(v) ? { ...out[k], ...v } : v;
    }
    return out;
  }

  // Construye los ajustes de un perfil partiendo de los valores por defecto
  function ajustesDePerfil(id) {
    const base = mezclar(DEFAULTS, PERFILES[id].ajustes);
    base.profile = id;
    return base;
  }

  globalThis.ClyarPerfiles = { DEFAULTS, PERFILES, TEMAS, PALETAS, TEMAS_DALTONISMO, ajustesDePerfil, mezclar, tokens, paletaDe, enlaceDePaleta, luminancia, contraste, hexARgb };
})();
