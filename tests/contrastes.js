// CLYAR - comprueba los contrastes de los tokens de cada tema y de cada paleta de acento
// (lib/profiles.js → tokens(), con lib/colores.js cargado como en la extensión).
// Uso: node tests/contrastes.js [--md]   (--md escribe tests/CONTRASTES.md)
// Sale con código 1 si algún mínimo WCAG no se cumple.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const raiz = path.join(__dirname, '..');
const ctx = { structuredClone };
ctx.globalThis = ctx;
vm.createContext(ctx);
// Mismo orden que en la lista de background.js (ARCHIVOS_JS)
for (const f of ['lib/colores.js', 'lib/profiles.js']) vm.runInContext(fs.readFileSync(path.join(raiz, f), 'utf8'), ctx);
const { TEMAS, PALETAS, TEMAS_DALTONISMO, tokens, contraste } = ctx.ClyarPerfiles;
const K = ctx.ClyarColores;

// [nombre, token, fondo, mínimo]. Fondo puede ser un token o un color fijo.
const LOGO_OSCURO = '#010101'; // p. ej. el logo de El Mundo
const LOGO_CLARO = '#ffffff';
const COMPROBACIONES = [
  ['Texto / superficie', 'texto', 'superficie', 4.5],
  ['Texto / superficie alt.', 'texto', 'superficieAlt', 4.5],
  ['Enlace / superficie', 'enlace', 'superficie', 4.5],
  ['Enlace / superficie alt.', 'enlace', 'superficieAlt', 4.5],
  ['Visitado / superficie', 'visitado', 'superficie', 4.5],
  ['Foco / superficie', 'foco', 'superficie', 3],
  ['Borde de control / superficie', 'bordeControl', 'superficie', 3],
  ['Texto / resalte (palabra clave)', 'texto', 'resalte', 4.5],
  ['Acento / superficie', 'acento', 'superficie', 4.5],
  ['Acento / superficie alt.', 'acento', 'superficieAlt', 4.5],
  ['Sobre acento / acento', 'acentoSobreFondo', 'acento', 4.5],
  ['Logo oscuro / placa clara', LOGO_OSCURO, 'placaClara', 3],
  ['Logo claro / placa oscura', LOGO_CLARO, 'placaOscura', 3]
];

// Temas de la extensión + un tema personalizado de ejemplo con un enlace flojo (lo debe corregir)
const temas = { ...TEMAS, personalizado: { nombre: 'Personalizado (prueba: enlace flojo)', bg: '#222222', fg: '#dddddd', link: '#3355aa' } };
const filas = [];
let fallos = 0;
for (const [id, t] of Object.entries(temas)) {
  for (const [pid, p] of Object.entries(PALETAS)) {
    // como en el panel: la paleta pone su enlace, salvo en los temas de daltonismo y en el personalizado
    const c = { ...t, theme: id, paleta: pid };
    if (id !== 'personalizado') c.link = ctx.ClyarPerfiles.enlaceDePaleta(c, pid);
    const k = tokens(c);
    const valores = COMPROBACIONES.map(([, a, b, min]) => {
      const ca = a.startsWith('#') ? a : k[a];
      const cb = b.startsWith('#') ? b : k[b];
      const r = contraste(ca, cb);
      if (r < min) fallos++;
      return { r, min };
    });
    filas.push({ id, pid, nombre: `${t.nombre} · ${p.nombre}`, k, valores });
  }
}

// Colores con significado (error / aviso / correcto) adaptados a cada tema. En los temas de
// daltonismo, tras simular la visión correspondiente, deben seguir distinguiéndose por luminosidad.
const SEMANTICOS = { error: '#dc2626', aviso: '#d97706', correcto: '#16a34a' };
const DIST_MIN = 0.1; // ΔE OKLab mínimo entre dos colores con significado, ya simulada la visión
const filasSem = [];
for (const [id, t] of Object.entries(TEMAS)) {
  const ad = {};
  for (const [tipo, col] of Object.entries(SEMANTICOS)) {
    const r = K.ajustar(col, t.bg, 4.5, { tipo, tema: id });
    if (r.contraste < 4.5) fallos++;
    const matizOk = K.difMatiz(K.oklch(r.color)[2], K.oklch(col)[2]) <= 6;
    if (!matizOk) fallos++;
    ad[tipo] = { ...r, matizOk };
  }
  let dist = null;
  if (TEMAS_DALTONISMO.includes(id)) {
    const sim = (c) => K.simular(c, id);
    dist = Math.min(
      K.distancia(sim(ad.error.color), sim(ad.correcto.color)),
      K.distancia(sim(ad.error.color), sim(ad.aviso.color)),
      K.distancia(sim(ad.aviso.color), sim(ad.correcto.color))
    );
    if (dist < DIST_MIN) fallos++;
  }
  filasSem.push({ id, nombre: t.nombre, ad, dist });
}

const fmt = ({ r, min }) => `${r.toFixed(2)}${r < min ? ' ✗' : ''}`;
const cab = ['Tema · paleta', ...COMPROBACIONES.map(([n, , , m]) => `${n} (≥${m})`)];
const lineas = [
  '# Contrastes de los temas y paletas (tokens de diseño)',
  '',
  'Generado por `node tests/contrastes.js --md`. Cada token sale de los 3 colores del tema y de la paleta de acento (`lib/profiles.js`, `tokens()`), corregidos con `lib/colores.js` (OKLCH, se conserva el matiz).',
  'Mínimos WCAG 2.2 AA: texto 4,5:1 (1.4.3) y elementos gráficos, foco y bordes de controles 3:1 (1.4.11). El acento se usa también como color de texto de sustitución, por eso se le pide 4,5:1.',
  'El borde normal (`borde`) es decorativo y sutil a propósito, así que no tiene mínimo.',
  '',
  `| ${cab.join(' | ')} |`,
  `|${cab.map(() => '---').join('|')}|`,
  ...filas.map((f) => `| ${f.nombre} | ${f.valores.map(fmt).join(' | ')} |`),
  '',
  '## Colores de cada tema y paleta',
  '',
  '| Tema · paleta | superficie | superficieAlt | borde | bordeControl | texto | enlace | visitado | foco | resalte | acento | sobre acento |',
  '|---|---|---|---|---|---|---|---|---|---|---|---|',
  ...filas.map((f) => `| ${f.nombre} | ${['superficie', 'superficieAlt', 'borde', 'bordeControl', 'texto', 'enlace', 'visitado', 'foco', 'resalte', 'acento', 'acentoSobreFondo'].map((x) => '`' + f.k[x] + '`').join(' | ')} |`),
  '',
  `Placas para logos: clara \`${filas[0].k.placaClara}\` y oscura \`${filas[0].k.placaOscura}\` (las mismas en todos los temas).`,
  '',
  '## Colores con significado adaptados a cada tema',
  '',
  `Error \`${SEMANTICOS.error}\`, aviso \`${SEMANTICOS.aviso}\` y correcto \`${SEMANTICOS.correcto}\` ajustados con \`ClyarColores.ajustar(…, { tipo, tema })\`: solo cambia la luminosidad (matiz ±6°).`,
  `En los temas de daltonismo se separan por luminosidad (error al mínimo, aviso ×1,4, correcto ×1,9) y, tras simular la visión del tema (Machado 2009), la distancia ΔE OKLab mínima entre ellos debe ser ≥ ${DIST_MIN}.`,
  '',
  '| Tema | error | aviso | correcto | ΔE mínima (simulada) |',
  '|---|---|---|---|---|',
  ...filasSem.map((f) => `| ${f.nombre} | ${['error', 'aviso', 'correcto'].map((t) => `\`${f.ad[t].color}\` ${f.ad[t].contraste.toFixed(2)}${f.ad[t].matizOk ? '' : ' ✗ matiz'}`).join(' | ')} | ${f.dist === null ? '—' : f.dist.toFixed(3) + (f.dist < DIST_MIN ? ' ✗' : '')} |`),
  '',
  fallos ? `**${fallos} comprobaciones por debajo del mínimo.**` : '**Todas las comprobaciones cumplen el mínimo.**',
  ''
];

if (process.argv.includes('--md')) fs.writeFileSync(path.join(__dirname, 'CONTRASTES.md'), lineas.join('\n'));
const malas = filas.filter((f) => f.valores.some((v) => v.r < v.min));
for (const f of malas) console.log('✗', f.nombre, COMPROBACIONES.map(([n], i) => (f.valores[i].r < f.valores[i].min ? `${n}=${f.valores[i].r.toFixed(2)}` : '')).filter(Boolean).join(', '));
for (const f of filasSem) console.log(`${f.id.padEnd(13)} error ${f.ad.error.color} aviso ${f.ad.aviso.color} correcto ${f.ad.correcto.color}${f.dist === null ? '' : ` ΔE ${f.dist.toFixed(3)}`}`);
console.log(`${filas.length} combinaciones tema × paleta, ${COMPROBACIONES.length} comprobaciones cada una`);
console.log(fallos ? `${fallos} FALLOS` : 'Todos los contrastes cumplen el mínimo');
process.exit(fallos ? 1 : 0);
