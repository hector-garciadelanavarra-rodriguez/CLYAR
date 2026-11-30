// CLYAR - comprueba los contrastes de los tokens de cada tema (lib/profiles.js → tokens()).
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
vm.runInContext(fs.readFileSync(path.join(raiz, 'lib/profiles.js'), 'utf8'), ctx);
const { TEMAS, tokens, contraste } = ctx.ClyarPerfiles;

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
  ['Logo oscuro / placa clara', LOGO_OSCURO, 'placaClara', 3],
  ['Logo claro / placa oscura', LOGO_CLARO, 'placaOscura', 3]
];

// Temas de la extensión + un tema personalizado de ejemplo con un enlace flojo (lo debe corregir)
const temas = { ...TEMAS, personalizado: { nombre: 'Personalizado (prueba: enlace flojo)', bg: '#222222', fg: '#dddddd', link: '#3355aa' } };
const filas = [];
let fallos = 0;
for (const [id, t] of Object.entries(temas)) {
  const k = tokens(t);
  const valores = COMPROBACIONES.map(([, a, b, min]) => {
    const ca = a.startsWith('#') ? a : k[a];
    const cb = b.startsWith('#') ? b : k[b];
    const r = contraste(ca, cb);
    if (r < min) fallos++;
    return { r, min };
  });
  filas.push({ id, nombre: t.nombre, k, valores });
}

const fmt = ({ r, min }) => `${r.toFixed(2)}${r < min ? ' ✗' : ''}`;
const cab = ['Tema', ...COMPROBACIONES.map(([n, , , m]) => `${n} (≥${m})`)];
const lineas = [
  '# Contrastes de los temas (tokens de diseño)',
  '',
  'Generado por `node tests/contrastes.js --md`. Cada token sale de los 3 colores del tema (`lib/profiles.js`, `tokens()`).',
  'Mínimos WCAG 2.2 AA: texto 4,5:1 (1.4.3) y elementos gráficos, foco y bordes de controles 3:1 (1.4.11).',
  'El borde normal (`borde`) es decorativo y sutil a propósito, así que no tiene mínimo.',
  '',
  `| ${cab.join(' | ')} |`,
  `|${cab.map(() => '---').join('|')}|`,
  ...filas.map((f) => `| ${f.nombre} | ${f.valores.map(fmt).join(' | ')} |`),
  '',
  '## Colores de cada tema',
  '',
  '| Tema | superficie | superficieAlt | borde | bordeControl | texto | enlace | visitado | foco | resalte |',
  '|---|---|---|---|---|---|---|---|---|---|',
  ...filas.map((f) => `| ${f.nombre} | ${['superficie', 'superficieAlt', 'borde', 'bordeControl', 'texto', 'enlace', 'visitado', 'foco', 'resalte'].map((x) => '`' + f.k[x] + '`').join(' | ')} |`),
  '',
  `Placas para logos: clara \`${filas[0].k.placaClara}\` y oscura \`${filas[0].k.placaOscura}\` (las mismas en todos los temas).`,
  '',
  fallos ? `**${fallos} comprobaciones por debajo del mínimo.**` : '**Todas las comprobaciones cumplen el mínimo.**',
  ''
];

if (process.argv.includes('--md')) fs.writeFileSync(path.join(__dirname, 'CONTRASTES.md'), lineas.join('\n'));
console.table(Object.fromEntries(filas.map((f) => [f.id, Object.fromEntries(COMPROBACIONES.map(([n], i) => [n, fmt(f.valores[i])]))])));
console.log(fallos ? `${fallos} FALLOS` : 'Todos los contrastes cumplen el mínimo');
process.exit(fallos ? 1 : 0);
