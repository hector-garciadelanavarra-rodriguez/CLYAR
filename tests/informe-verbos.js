#!/usr/bin/env node
// CLYAR - informe del detector de verbo conjugado (lib/nlp.js) sobre el corpus.
// Sirve para comprobar que el detector es fiable antes de usarlo para revisar y reparar adaptaciones.
//   node tests/informe-verbos.js   -> escribe tests/INFORME_VERBOS.md
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const RAIZ = path.join(__dirname, '..');
const ctx = vm.createContext({ console });
for (const s of ['lib/config.js', 'lib/mock.js', 'lib/nlp.js', 'lib/calidad.js']) {
  vm.runInContext(fs.readFileSync(path.join(RAIZ, s), 'utf8'), ctx, { filename: s });
}
const N = ctx.ClyarNLP;
const Q = ctx.ClyarCalidad;
const base = vm.createContext({ console });
vm.runInContext(fs.readFileSync(path.join(RAIZ, 'tests/baseline/mock-0.4.1.js'), 'utf8'), base);
const B = base.ClyarMock;

const dir = path.join(RAIZ, 'tests', 'corpus');
const textos = fs
  .readdirSync(dir)
  .filter((f) => f.endsWith('.txt'))
  .sort()
  .map((f) => ({ f, t: fs.readFileSync(path.join(dir, f), 'utf8').trim() }));

// Salidas con fallos típicos, escritas a mano (la del caso real del MARCA Leyenda y otras)
const EJEMPLOS = [
  'El seleccionador sintió emoción. Sintió orgullo. Recibió el MARCA Leyenda. Es un premio importante. Por hacer historia. Lideró a España en el fútbol. Por su trabajo.',
  'El seleccionador está muy emocionado y orgulloso. Ha recibido el premio MARCA Leyenda. Se lo han dado por hacer historia con la selección española.',
  'El Ribera ganó el partido. Por 3-2. En el último minuto. Ante 32.000 personas.',
  'La empresa usa tus datos. Para gestionar tu cuenta. Sin dárselos a otras empresas. Salvo si lo obliga la ley.',
  'Pela las patatas. Córtalas en láminas finas. Con el mismo grosor.'
];
// Texto de partida de cada ejemplo (para revisar() completo)
const leerCorpus = (n) => fs.readFileSync(path.join(RAIZ, 'tests', 'corpus', n), 'utf8').trim();
const EJEMPLOS_ORIGINALES = [
  leerCorpus('01_deportes_marca_leyenda.txt'),
  leerCorpus('01_deportes_marca_leyenda.txt'),
  leerCorpus('02_deportes_cronica_liga.txt').split('\n')[0],
  leerCorpus('13_privacidad_app.txt').split('\n').slice(0, 2).join('\n'),
  leerCorpus('17_receta_tortilla.txt').split('\n')[0]
];

function clasificar(lista) {
  const r = { si: [], no: [], duda: [], titulo: [] };
  for (const { f, origen } of lista) {
    if (N.esTitulo(f)) r.titulo.push({ f, origen });
    else r[N.verboConjugado(f)].push({ f, origen });
  }
  return r;
}

const originales = clasificar(textos.flatMap(({ f, t }) => N.frases(t).map((x) => ({ f: x, origen: f }))));
const baseline = clasificar(
  textos.flatMap(({ f, t }) => {
    const orig = new Set(N.frases(t));
    const lf = t.split(/\n+/).map((p) => B.simplificar(p)).join('\n');
    const r = B.resumirCompleto(t);
    return [...N.frases(lf), ...r.puntos.flatMap((p) => N.frases(p))].filter((x) => !orig.has(x)).map((x) => ({ f: x, origen: f }));
  })
);
const ejemplos = clasificar(EJEMPLOS.flatMap((s, i) => N.frases(s).map((x) => ({ f: x, origen: `ejemplo ${i + 1}` }))));

const total = (r) => r.si.length + r.no.length + r.duda.length;
const pct = (n, d) => (d ? ((100 * n) / d).toFixed(1) : '0.0');
const lista = (xs) => (xs.length ? xs.map(({ f, origen }) => `- «${f}» _(${origen})_`).join('\n') : '- (ninguna)');

const md = [
  '# Informe del detector de verbo conjugado',
  '',
  'Generado por `node tests/informe-verbos.js`. Se reescribe en cada ejecución.',
  '',
  '- `verboConjugado(frase)` (en `lib/nlp.js`) responde **«sí»**, **«no»** o **«duda»**.',
  '- Solo dice «no» cuando está seguro.',
  '- «Duda» significa que no se puede saber sin un analizador gramatical. Esas frases **se dan por buenas**: no se reparan ni se regenera nada por ellas.',
  '- Los títulos (sin punto final y de 10 palabras o menos) no se evalúan.',
  '',
  '## Resumen',
  '',
  '| Conjunto | Frases | Sí | No (seguro) | Duda | Títulos |',
  '|---|---|---|---|---|---|',
  ...[
    ['Frases originales del corpus', originales],
    ['Frases nuevas del motor 0.4.1 (Lectura Fácil + resumen)', baseline],
    ['Salidas con fallos típicos (escritas a mano)', ejemplos]
  ].map(([n, r]) => `| ${n} | ${total(r)} | ${r.si.length} (${pct(r.si.length, total(r))} %) | ${r.no.length} (${pct(r.no.length, total(r))} %) | ${r.duda.length} (${pct(r.duda.length, total(r))} %) | ${r.titulo.length} |`),
  '',
  '## Frases originales marcadas «sin verbo»',
  '',
  'Son frases del texto de partida, así que sirven para comprobar si el detector se equivoca: un «no» aquí debería ser de verdad una frase sin verbo.',
  '',
  lista(originales.no),
  '',
  '## Frases nuevas del motor 0.4.1 marcadas «sin verbo»',
  '',
  lista(baseline.no),
  '',
  '## Salidas escritas a mano marcadas «sin verbo»',
  '',
  lista(ejemplos.no),
  '',
  '## Frases originales en «duda» (sospechosas)',
  '',
  lista(originales.duda),
  '',
  '## Frases nuevas del motor 0.4.1 en «duda»',
  '',
  lista(baseline.duda),
  '',
  '## Revisión completa de las salidas escritas a mano',
  '',
  ...EJEMPLOS.flatMap((s, i) => {
    const r = Q.revisar(EJEMPLOS_ORIGINALES[i], s);
    return [
      `**Ejemplo ${i + 1}** · ${r.ok ? 'pasa' : 'no pasa'} la revisión`,
      '',
      `> ${s}`,
      '',
      ...(r.problemas.length ? r.problemas.map((p) => `- ${p.grave ? '**grave**' : 'aviso'} \`${p.tipo}\`: ${p.detalle}${p.frase ? ` — «${p.frase}»` : ''}`) : ['- sin problemas']),
      ''
    ];
  })
];

fs.writeFileSync(path.join(RAIZ, 'tests', 'INFORME_VERBOS.md'), md.join('\n'), 'utf8');
console.log('Escrito tests/INFORME_VERBOS.md');
console.log(`originales: ${total(originales)} frases, no=${originales.no.length}, duda=${originales.duda.length}`);
console.log(`motor 0.4.1: ${total(baseline)} frases nuevas, no=${baseline.no.length}, duda=${baseline.duda.length}`);
console.log(`escritas a mano: ${total(ejemplos)} frases, no=${ejemplos.no.length}, duda=${ejemplos.duda.length}`);
