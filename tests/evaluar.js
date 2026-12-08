#!/usr/bin/env node
// CLYAR - evaluación del motor de texto sobre el corpus (tests/corpus).
// Sin dependencias: solo módulos de Node (fs, path, vm).
//
// Uso:
//   node tests/evaluar.js                 -> tabla resumen por configuración
//   node tests/evaluar.js --md            -> además reescribe tests/RESULTADOS.md
//   node tests/evaluar.js --detalle 01,02 -> muestra original y salidas de esos textos
//   node tests/evaluar.js --solo baseline,actual  -> solo esas configuraciones
//
// Cada configuración se ejecuta en su propio contexto aislado (vm), así la versión
// antigua del motor (tests/baseline/mock-0.4.1.js) y la actual no se mezclan.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const RAIZ = path.join(__dirname, '..');
const leer = (p) => fs.readFileSync(path.join(RAIZ, p), 'utf8');
const existe = (p) => fs.existsSync(path.join(RAIZ, p));

// ----------------------------------------------------------- configuraciones
// Scripts de lib/ que la extensión inyecta en las páginas, en su orden. Desde la 0.4.4 la lista
// está en background.js (ARCHIVOS_JS: se inyecta a petición), no en content_scripts del manifest.
function scriptsDelManifest() {
  const m = /const ARCHIVOS_JS = (\[[^\]]*\])/.exec(leer('background.js'));
  if (!m) throw new Error('No se encuentra ARCHIVOS_JS en background.js');
  return JSON.parse(m[1].replace(/'/g, '"')).filter((s) => s.startsWith('lib/'));
}

// "ajustes" se mezcla sobre ClyarConfig (lib/config.js) para encender o apagar mejoras.
const CONFIGURACIONES = [
  { id: 'baseline', nombre: 'Línea base 0.4.1', scripts: ['tests/baseline/mock-0.4.1.js'], ajustes: null },
  { id: 'actual', nombre: 'Código actual', scripts: scriptsDelManifest(), ajustes: null }
];

// ------------------------------------------------------------- contextos vm
function nuevoContexto(scripts, ajustes) {
  const ctx = vm.createContext({ console, performance, structuredClone, setTimeout, clearTimeout });
  for (const s of scripts) {
    vm.runInContext(leer(s), ctx, { filename: s });
    // Tras cargar config.js se aplican los ajustes de la configuración
    if (s === 'lib/config.js' && ajustes) vm.runInContext(`ClyarConfig.aplicar(${JSON.stringify(ajustes)})`, ctx);
  }
  return ctx;
}

// Instrumento de medida: siempre el mismo para todas las configuraciones
function instrumento() {
  const scripts = ['lib/config.js', 'lib/mock.js', 'lib/nlp.js', 'lib/calidad.js', 'tests/metricas.js'].filter(existe);
  const ctx = nuevoContexto(scripts, null);
  return {
    medir: (o, s) =>
      ctx.ClyarMetricas.medir(o, s, { cobertura: ctx.ClyarMock.cobertura, nlp: ctx.ClyarNLP || null, calidad: ctx.ClyarCalidad || null })
  };
}

// ------------------------------------------------------------------ corpus
function corpus() {
  const dir = path.join(RAIZ, 'tests', 'corpus');
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.txt'))
    .sort()
    // (0.4.9) Sin las líneas «## Título» de los textos con apartados (no son texto que adaptar)
    .map((f) => ({ id: f.slice(0, 2), archivo: f, texto: fs.readFileSync(path.join(dir, f), 'utf8').trim().split(/\n/).filter((l) => !/^#{1,6}\s/.test(l)).join('\n') }));
}

// ------------------------------------------------------------- ejecución
// Lectura Fácil: como en la página, se adapta párrafo a párrafo.
// Resumen: el texto entero, como el panel lateral.
function ejecutar(conf, textos, inst) {
  const ctx = nuevoContexto(conf.scripts, conf.ajustes);
  const M = ctx.ClyarMock;
  return textos.map((t) => {
    let t0 = performance.now();
    const lf = t.texto
      .split(/\n+/)
      .map((p) => M.simplificar(p))
      .join('\n');
    const msLf = performance.now() - t0;
    t0 = performance.now();
    // (0.4.7) Como la extensión: el resumen por perfil (Lectura Fácil). Si el texto es tan corto que
    // no se resume («Este texto ya es corto»), se lee entero: se mide el original.
    const r = ctx.ClyarResumen ? ctx.ClyarResumen.resumir(t.texto, { perfil: 'lectura' }) : M.resumirCompleto(t.texto);
    const msRes = performance.now() - t0;
    const resumen = r.corto ? t.texto : [r.idea, ...r.puntos].join('\n');
    return {
      id: t.id,
      lf: { salida: lf, ms: msLf, ...inst.medir(t.texto, lf) },
      res: { salida: resumen, ms: msRes, ...inst.medir(t.texto, resumen) }
    };
  });
}

// ---------------------------------------------------------------- tablas
const media = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const f1 = (x) => (x === null || x === undefined || Number.isNaN(x) ? '—' : x.toFixed(1));
const suma = (xs) => (xs.some((x) => x === null) ? null : xs.reduce((a, b) => a + b, 0));

function agregar(filas, modo, base) {
  const m = filas.map((f) => f[modo]);
  const peores = base ? filas.filter((f, i) => f[modo].cobPresentes < base[i][modo].cobPresentes).map((f) => f.id) : [];
  const conInflesz = m.filter((x) => x.infleszAntes !== null);
  return {
    frases: suma(m.map((x) => x.frases)),
    palabrasMedia: media(m.map((x) => x.palabrasMedia)),
    pctCortas: media(m.map((x) => x.pctCortas)),
    iniciosRepetidos: suma(m.map((x) => x.iniciosRepetidos)),
    verbosRepetidos: suma(m.map((x) => x.verbosRepetidos)),
    sinVerbo: suma(m.map((x) => x.sinVerbo)),
    sospechosas: suma(m.map((x) => x.sospechosas)),
    cobertura: (100 * suma(m.map((x) => x.cobPresentes))) / Math.max(1, suma(m.map((x) => x.cobTotal))),
    peorCobertura: peores,
    infleszAntes: conInflesz.length ? media(conInflesz.map((x) => x.infleszAntes)) : null,
    infleszDespues: conInflesz.length ? media(conInflesz.map((x) => x.infleszDespues)) : null,
    infleszEmpeora: conInflesz.filter((x) => x.infleszDespues < x.infleszAntes - 0.5).length,
    problemas: m[0].problemas === null ? null : suma(m.map((x) => x.problemas.length)),
    ms: suma(m.map((x) => x.ms))
  };
}

const COLUMNAS = [
  ['Configuración', (a, c) => c.nombre],
  ['Frases', (a) => String(a.frases)],
  ['Palabras/frase', (a) => f1(a.palabrasMedia)],
  ['% frases <6 pal.', (a) => f1(a.pctCortas)],
  ['Inicios repetidos (≥3)', (a) => String(a.iniciosRepetidos)],
  ['Verbo repetido contiguo', (a) => (a.verbosRepetidos === null ? '—' : String(a.verbosRepetidos))],
  ['Sin verbo (seguro)', (a) => (a.sinVerbo === null ? '—' : String(a.sinVerbo))],
  ['Sospechosas', (a) => (a.sospechosas === null ? '—' : String(a.sospechosas))],
  ['Cobertura datos %', (a) => f1(a.cobertura)],
  ['Textos con menos cobertura que la base', (a) => (a.peorCobertura.length ? a.peorCobertura.join(', ') : '0')],
  ['INFLESZ antes → después', (a) => (a.infleszAntes === null ? '—' : `${f1(a.infleszAntes)} → ${f1(a.infleszDespues)}`)],
  ['INFLESZ empeora (textos)', (a) => (a.infleszAntes === null ? '—' : String(a.infleszEmpeora))],
  ['Problemas revisar()', (a) => (a.problemas === null ? '—' : String(a.problemas))],
  ['Tiempo total ms', (a) => a.ms.toFixed(0)]
];

function tablaMd(titulo, filas) {
  const cab = COLUMNAS.map((c) => c[0]);
  return [
    `### ${titulo}`,
    '',
    `| ${cab.join(' | ')} |`,
    `|${cab.map(() => '---').join('|')}|`,
    ...filas.map(({ a, c }) => `| ${COLUMNAS.map((col) => col[1](a, c)).join(' | ')} |`),
    ''
  ].join('\n');
}

// ------------------------------------------------------------------ main
function main() {
  const args = process.argv.slice(2);
  const valor = (k) => {
    const i = args.indexOf(k);
    return i >= 0 ? args[i + 1] : null;
  };
  const solo = valor('--solo') ? valor('--solo').split(',') : null;
  const confs = CONFIGURACIONES.filter((c) => !solo || solo.includes(c.id));
  const textos = corpus();
  const inst = instrumento();

  const resultados = confs.map((c) => ({ c, filas: ejecutar(c, textos, inst) }));
  const base = resultados.find((r) => r.c.id === 'baseline');

  const md = [];
  for (const [modo, titulo] of [
    ['lf', 'Lectura Fácil (simplificar párrafo a párrafo)'],
    ['res', 'Resumen (idea + puntos)']
  ]) {
    const filas = resultados.map((r) => ({ c: r.c, a: agregar(r.filas, modo, base && base.filas) }));
    console.log(`\n== ${titulo} · ${textos.length} textos`);
    console.table(Object.fromEntries(filas.map(({ a, c }) => [c.id, Object.fromEntries(COLUMNAS.slice(1).map((col) => [col[0], col[1](a, c)]))])));
    md.push(tablaMd(titulo, filas));
  }

  const detalle = valor('--detalle');
  if (detalle) {
    for (const id of detalle.split(',')) {
      const t = textos.find((x) => x.id === id.padStart(2, '0'));
      if (!t) continue;
      console.log(`\n================ ${t.archivo}\nORIGINAL:\n${t.texto}`);
      for (const r of resultados) {
        const f = r.filas.find((x) => x.id === t.id);
        console.log(`\n--- ${r.c.nombre} · Lectura Fácil:\n${f.lf.salida}`);
        if (f.lf.frasesSinVerbo && f.lf.frasesSinVerbo.length) console.log('    sin verbo:', f.lf.frasesSinVerbo);
        if (f.lf.problemas && f.lf.problemas.length) console.log('    problemas:', f.lf.problemas.map((p) => p.tipo + ': ' + p.detalle));
        console.log(`--- ${r.c.nombre} · Resumen:\n${f.res.salida}`);
      }
    }
  }

  if (args.includes('--md')) {
    const destino = path.join(RAIZ, 'tests', 'RESULTADOS.md');
    const cab = [
      '# CLYAR · Resultados de la evaluación',
      '',
      'Generado por `node tests/evaluar.js --md`. No editar a mano: se reescribe en cada ejecución.',
      '',
      `- Corpus: ${textos.length} textos de \`tests/corpus/\` (ver \`tests/corpus/FUENTES.md\`).`,
      '- Todas las configuraciones se miden con el mismo instrumento (`tests/metricas.js` + `lib/nlp.js` y `lib/calidad.js` cuando existen).',
      '- «—» = métrica aún no disponible en esta fase.',
      '- INFLESZ es solo informativo (alarma si empeora), no es criterio de aceptación.',
      '- Naturalidad: objetivo de 8 a 18 palabras por frase y pocas frases de menos de 6 palabras.',
      ''
    ];
    fs.writeFileSync(destino, [...cab, ...md].join('\n'), 'utf8');
    console.log('\nEscrito', path.relative(RAIZ, destino));
    // Copia del corpus para tests/evaluar.html (el navegador no puede leer la carpeta desde file://)
    const js = `// Generado por tests/evaluar.js --md. No editar.\nglobalThis.CLYAR_CORPUS = ${JSON.stringify(textos.map(({ archivo, texto }) => ({ archivo, texto })), null, 1)};\n`;
    fs.writeFileSync(path.join(RAIZ, 'tests', 'corpus', 'corpus.js'), js, 'utf8');
    console.log('Escrito tests/corpus/corpus.js');
  }
}

main();
