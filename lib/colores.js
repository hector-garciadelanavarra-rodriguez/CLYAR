// CLYAR - ajuste de colores por contraste conservando el matiz.
// Módulo puro (sin DOM): lo usan el content script (colores de la web adaptados al tema),
// lib/profiles.js (tokens y paletas), el panel lateral y las pruebas de tests/.
//
// Espacio de color: OKLCH (Björn Ottosson, 2020), perceptual. Al subir o bajar la luminosidad L
// con el matiz h fijo, un rojo sigue siendo rojo: solo se aclara u oscurece. Si el color se sale
// de la gama sRGB, se reduce la croma C lo justo (nunca el matiz).
(function () {
  'use strict';

  // ---------------------------------------------------------------- utilidades
  const recortar = (v, a, b) => Math.min(b, Math.max(a, v));
  const aLineal = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  const aGamma = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);

  // '#rgb', '#rrggbb', 'rgb(…)', 'rgba(…)', [r, g, b] → { rgb: [0-255 ×3], a } o null
  function leer(v) {
    if (Array.isArray(v)) return { rgb: v.slice(0, 3), a: 1 };
    const s = String(v || '').trim();
    if (s[0] === '#') {
      let h = s.slice(1);
      if (h.length === 3 || h.length === 4) h = h.replace(/./g, (c) => c + c);
      if (!/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(h)) return null;
      const n = parseInt(h.slice(0, 6), 16);
      return { rgb: [(n >> 16) & 255, (n >> 8) & 255, n & 255], a: h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1 };
    }
    const m = s.match(/^rgba?\(([^)]+)\)$/i);
    if (!m) return null; // degradados, url(), currentcolor, var() sin resolver… no se ajustan
    const p = m[1].split(/[\s,/]+/).filter(Boolean);
    if (p.length < 3) return null;
    const num = (x, max) => (x.endsWith('%') ? (parseFloat(x) / 100) * max : parseFloat(x));
    const rgb = p.slice(0, 3).map((x) => num(x, 255));
    const a = p[3] !== undefined ? num(p[3], 1) : 1;
    return rgb.some(Number.isNaN) ? null : { rgb, a };
  }
  const aHex = (rgb) => `#${rgb.map((v) => Math.round(recortar(v, 0, 255)).toString(16).padStart(2, '0')).join('')}`;
  const rgbDe = (c) => (Array.isArray(c) ? c : (leer(c) || { rgb: [0, 0, 0] }).rgb);

  // Luminancia relativa y contraste WCAG 2.x
  function luminancia(c) {
    const [r, g, b] = rgbDe(c).map((v) => aLineal(v / 255));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  function contraste(a, b) {
    const l1 = luminancia(a);
    const l2 = luminancia(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }

  // ---------------------------------------------------------------- OKLab / OKLCH
  function linealAOklab([r, g, b]) {
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [
      0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
      1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
      0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
    ];
  }
  function oklabALineal([L, a, b]) {
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
    ];
  }
  // [L 0-1, C ≥ 0, h 0-360]
  function oklch(c) {
    const [L, a, b] = linealAOklab(rgbDe(c).map((v) => aLineal(v / 255)));
    const h = (Math.atan2(b, a) * 180) / Math.PI;
    return [L, Math.hypot(a, b), h < 0 ? h + 360 : h];
  }
  const dentroDeGama = (lin) => lin.every((v) => v >= -1e-4 && v <= 1 + 1e-4);
  function linealDeLch(L, C, h) {
    const r = (h * Math.PI) / 180;
    return oklabALineal([L, C * Math.cos(r), C * Math.sin(r)]);
  }
  const rgbDeLineal = (lin) => lin.map((v) => Math.round(recortar(aGamma(recortar(v, 0, 1)), 0, 1) * 255));
  // Color de luminosidad L y matiz h con la mayor croma ≤ C que cabe en sRGB
  function desdeOklch(L, C, h) {
    if (dentroDeGama(linealDeLch(L, C, h))) return { rgb: rgbDeLineal(linealDeLch(L, C, h)), C };
    let lo = 0;
    let hi = C;
    for (let i = 0; i < 14; i++) {
      const mid = (lo + hi) / 2;
      if (dentroDeGama(linealDeLch(L, mid, h))) lo = mid;
      else hi = mid;
    }
    return { rgb: rgbDeLineal(linealDeLch(L, lo, h)), C: lo };
  }
  const difMatiz = (a, b) => {
    const d = Math.abs(a - b) % 360;
    return d > 180 ? 360 - d : d;
  };

  // Un color es "de marca" (cromático) si tiene croma suficiente; los grises y negros no
  const CROMA_MINIMA = 0.04;
  const esCromatico = (c, minimo = CROMA_MINIMA) => oklch(c)[1] >= minimo;

  // ---------------------------------------------------------------- colores con significado
  // Rojo de error, verde de correcto y ámbar de aviso. Solo cuenta si el matiz cuadra Y hay una
  // pista en el HTML (rol, aria-invalid, clase o atributo). Por el color solo no basta: el rojo
  // de una marca no es un error.
  const PISTAS = {
    error: /\b(error|errores|danger|invalid[oa]?|incorrect[oa]?|alert|fail(ed|ure)?|negativ[oa])\b|aria-invalid|role=alert/i,
    correcto: /\b(success|ok|valid[oa]?|correct[oa]?|exito|éxito|positiv[oa]|done)\b/i,
    aviso: /\b(warning|warn|aviso|advertencia|caution|atencion|atención)\b/i
  };
  function matizSemantico(h) {
    if (h < 50 || h >= 345) return 'error'; // rojos (OKLCH ~29°)
    if (h >= 50 && h < 110) return 'aviso'; // naranjas y ámbar (~55-90°)
    if (h >= 115 && h < 175) return 'correcto'; // verdes (~142°)
    return null;
  }
  function tipoSemantico(pistas, color) {
    const [, C, h] = oklch(color);
    if (C < CROMA_MINIMA) return null;
    const tipo = matizSemantico(h);
    // "aviso" se cuela con pistas de error si el rojo tira a naranja: se acepta cualquiera de los dos
    if (tipo && PISTAS[tipo].test(pistas)) return tipo;
    if (tipo === 'aviso' && PISTAS.error.test(pistas)) return 'error';
    return null;
  }

  // En los temas de daltonismo, rojo, ámbar y verde se distinguen por la luminosidad: el error queda
  // en el mínimo que cumple, el aviso por encima y el correcto aún más. Así se diferencian aunque
  // el matiz no se perciba (protanopía y deuteranopía confunden rojo y verde; la tritanopía, ámbar y rosa).
  // Bandas de contraste con el fondo (mín., máx.): un color que ya cumplía pero cae en la banda de
  // otro tipo se acerca a la suya, siempre con el mismo matiz.
  const TEMAS_DALTONISMO = ['protanopia', 'deuteranopia', 'tritanopia'];
  const BANDAS = { error: [4.5, 5.5], aviso: [7.5, 9], correcto: [11.5, 21] };

  // ---------------------------------------------------------------- ajuste
  const memoria = new Map();
  const MAX_MEMORIA = 500;

  // Sube o baja la luminosidad (matiz fijo) hasta llegar a "minimo" frente a "fondo".
  // Devuelve { color '#rrggbb', cambio: 'ninguno' | 'luminosidad' | 'acento' | 'extremo', contraste, perdidaCroma }
  function ajustar(color, fondo, minimo = 4.5, opciones = {}) {
    const { acento = null, tipo = null, tema = '', maxPerdidaCroma = 0.6 } = opciones;
    const fondoHex = aHex(rgbDe(fondo));
    const colorHex = aHex(rgbDe(color));
    const clave = `${colorHex}|${fondoHex}|${minimo}|${acento}|${tipo}|${tema}|${maxPerdidaCroma}`;
    const guardado = memoria.get(clave);
    if (guardado) return guardado;

    let r = null;
    // En daltonismo, cada tipo de color con significado va a su banda de contraste
    if (tipo && TEMAS_DALTONISMO.includes(tema)) r = aBanda(colorHex, fondoHex, BANDAS[tipo]);
    if (!r || r.contraste < minimo) r = ajustarSinMemoria(colorHex, fondoHex, minimo, { acento, tipo, maxPerdidaCroma });
    if (memoria.size >= MAX_MEMORIA) memoria.delete(memoria.keys().next().value);
    memoria.set(clave, r);
    return r;
  }

  function ajustarSinMemoria(colorHex, fondoHex, minimo, { acento, tipo, maxPerdidaCroma }) {
    const actual = contraste(colorHex, fondoHex);
    if (actual >= minimo) return { color: colorHex, cambio: 'ninguno', contraste: actual, perdidaCroma: 0 };
    const [L0, C0, h] = oklch(colorHex);
    // Hacia dónde: el extremo (blanco o negro) que más contraste da con el fondo
    const haciaClaro = contraste('#ffffff', fondoHex) >= contraste('#000000', fondoHex);
    const extremo = haciaClaro ? 1 : 0;
    const prueba = (L) => {
      const { rgb, C } = desdeOklch(L, C0, h);
      return { rgb, C, ok: contraste(rgb, fondoHex) >= minimo };
    };
    let mejor = null;
    if (prueba(extremo).ok) {
      // búsqueda binaria de la L más cercana a la original que cumple
      let lo = L0;
      let hi = extremo;
      for (let i = 0; i < 18; i++) {
        const mid = (lo + hi) / 2;
        if (prueba(mid).ok) hi = mid;
        else lo = mid;
      }
      mejor = prueba(hi);
      // por redondeo a 8 bits puede quedarse justo debajo: un paso más
      for (let i = 0; i < 20 && !mejor.ok; i++) {
        hi += (extremo - hi) * 0.1 + (haciaClaro ? 0.002 : -0.002);
        mejor = prueba(recortar(hi, 0, 1));
      }
    }
    const perdida = mejor && C0 > 0 ? 1 - mejor.C / C0 : 0;
    // Con significado: nunca se cambia el matiz ni se sustituye por el acento. Si la croma se pierde
    // mucho, se acepta igual (sigue siendo legible y del mismo matiz nominal).
    if (mejor && mejor.ok && (tipo || perdida <= maxPerdidaCroma || C0 < CROMA_MINIMA)) {
      return { color: aHex(mejor.rgb), cambio: 'luminosidad', contraste: contraste(mejor.rgb, fondoHex), perdidaCroma: perdida, matiz: h };
    }
    if (tipo) {
      // Último recurso para un color con significado: el extremo (blanco o negro)
      const e = haciaClaro ? '#ffffff' : '#000000';
      return { color: e, cambio: 'extremo', contraste: contraste(e, fondoHex), perdidaCroma: 1 };
    }
    if (acento) {
      const a = aHex(rgbDe(acento));
      if (contraste(a, fondoHex) >= minimo) return { color: a, cambio: 'acento', contraste: contraste(a, fondoHex), perdidaCroma: 1 };
    }
    const e = haciaClaro ? '#ffffff' : '#000000';
    return { color: e, cambio: 'extremo', contraste: contraste(e, fondoHex), perdidaCroma: 1 };
  }

  // Lleva el contraste del color con el fondo dentro de [lo, hi] moviendo solo L (matiz fijo).
  // null si la banda no se puede alcanzar con este fondo.
  function aBanda(colorHex, fondoHex, [lo, hi]) {
    const [L0, C0, h] = oklch(colorHex);
    const ct = (L) => contraste(desdeOklch(L, C0, h).rgb, fondoHex);
    const actual = contraste(colorHex, fondoHex);
    if (actual >= lo && actual <= hi) return { color: colorHex, cambio: 'ninguno', contraste: actual, perdidaCroma: 0 };
    const Lfondo = oklch(fondoHex)[0];
    const lejos = contraste('#ffffff', fondoHex) >= contraste('#000000', fondoHex) ? 1 : 0; // extremo de más contraste
    // Si falta contraste, hacia el extremo; si sobra, hacia el fondo
    const [desde, hasta, cumple] = actual < lo ? [L0, lejos, (L) => ct(L) >= lo] : [L0, Lfondo, (L) => ct(L) <= hi];
    if (!cumple(hasta)) return null;
    let a = desde;
    let b = hasta;
    for (let i = 0; i < 20; i++) {
      const m = (a + b) / 2;
      if (cumple(m)) b = m;
      else a = m;
    }
    const { rgb, C } = desdeOklch(b, C0, h);
    const c = contraste(rgb, fondoHex);
    if (c < lo - 0.05 || c > hi + 0.05) return null;
    return { color: aHex(rgb), cambio: 'luminosidad', contraste: c, perdidaCroma: C0 > 0 ? 1 - C / C0 : 0, matiz: h };
  }

  // Ajusta frente a varios fondos a la vez (el más exigente manda). Para los tokens del tema.
  function ajustarVarios(color, fondos, minimo, opciones) {
    let c = aHex(rgbDe(color));
    let cambio = 'ninguno';
    for (let i = 0; i < 3; i++) {
      const peor = fondos.reduce((p, f) => (contraste(c, f) < contraste(c, p) ? f : p), fondos[0]);
      if (contraste(c, peor) >= minimo) break;
      const r = ajustar(c, peor, minimo, opciones);
      c = r.color;
      cambio = r.cambio;
    }
    return { color: c, cambio };
  }

  // ---------------------------------------------------------------- simulación de daltonismo
  // Matrices de Machado, Oliveira y Fernandes (2009), severidad 1.0, en sRGB lineal. Solo para las pruebas.
  const MACHADO = {
    protanopia: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
    deuteranopia: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
    tritanopia: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]]
  };
  function simular(color, tipo) {
    const m = MACHADO[tipo];
    if (!m) return aHex(rgbDe(color));
    const lin = rgbDe(color).map((v) => aLineal(v / 255));
    const out = m.map((f) => f[0] * lin[0] + f[1] * lin[1] + f[2] * lin[2]);
    return aHex(out.map((v) => aGamma(recortar(v, 0, 1)) * 255));
  }
  // Distancia perceptual (ΔE OKLab, 0-~1)
  function distancia(a, b) {
    const x = linealAOklab(rgbDe(a).map((v) => aLineal(v / 255)));
    const y = linealAOklab(rgbDe(b).map((v) => aLineal(v / 255)));
    return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
  }

  globalThis.ClyarColores = {
    leer, aHex, luminancia, contraste, oklch, desdeOklch, difMatiz, esCromatico, tipoSemantico, ajustar, ajustarVarios,
    simular, distancia, TEMAS_DALTONISMO, CROMA_MINIMA, vaciarMemoria: () => memoria.clear(), tamMemoria: () => memoria.size
  };
})();
