#!/usr/bin/env node
// CLYAR - pruebas unitarias del motor de texto. Sin dependencias.
//   node tests/unit.js
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const RAIZ = path.join(__dirname, '..');
const leer = (p) => fs.readFileSync(path.join(RAIZ, p), 'utf8');
const ctx = vm.createContext({ console, performance, structuredClone });
for (const s of ['lib/config.js', 'lib/mock.js', 'lib/nlp.js', 'lib/calidad.js']) {
  if (fs.existsSync(path.join(RAIZ, s))) vm.runInContext(leer(s), ctx, { filename: s });
}
const { ClyarNLP: N, ClyarCalidad: Q } = ctx;

// ------------------------------------------------------------- mini arnés
let ok = 0;
const fallos = [];
function prueba(nombre, fn) {
  try {
    fn();
    ok++;
  } catch (e) {
    fallos.push(`✗ ${nombre}\n    ${e.message}`);
  }
}
function igual(real, esperado, msg = '') {
  const a = JSON.stringify(real);
  const b = JSON.stringify(esperado);
  if (a !== b) throw new Error(`${msg} esperado ${b}, real ${a}`);
}
function cierto(v, msg) {
  if (!v) throw new Error(msg || 'esperaba verdadero');
}

const MARCA = leer('tests/corpus/01_deportes_marca_leyenda.txt').trim();
const MALA = 'El seleccionador sintió emoción. Sintió orgullo. Recibió el MARCA Leyenda. Es un premio importante. Por hacer historia. Lideró a España en el fútbol. Por su trabajo.';
const BUENA = 'El seleccionador está muy emocionado y orgulloso. Ha recibido el premio MARCA Leyenda. Se lo han dado por hacer historia con la selección española.';

// ---------------------------------------------------------------- sílabas
prueba('sílabas de palabras con diptongos, hiatos y u muda', () => {
  const casos = {
    seleccionador: 5, emocionado: 5, orgulloso: 4, día: 2, país: 2, ciudad: 2, historia: 3, guerra: 2, que: 1,
    pingüino: 3, rey: 1, leer: 2, aéreo: 4, buey: 1, huevo: 2, maíz: 2, construcción: 3, Leyenda: 3, y: 1, prohibir: 3
  };
  for (const [p, n] of Object.entries(casos)) igual(N.silabas(p), n, p);
});

// ------------------------------------------------------------------ INFLESZ
prueba('INFLESZ: valor y banda del caso MARCA', () => {
  const r = N.inflesz(MARCA);
  cierto(r.valor > 40 && r.valor < 55, `valor ${r.valor}`);
  igual(r.banda, 'algo difícil');
});
prueba('INFLESZ: el ejemplo de calidad es más fácil que el original', () => {
  cierto(N.inflesz(BUENA).valor > N.inflesz(MARCA).valor);
});
prueba('INFLESZ: bandas en sus límites', () => {
  // texto de palabras de 1 sílaba y frases de 1 palabra: muy fácil
  igual(N.inflesz('Sí. No. Ya.').banda, 'muy fácil');
  igual(N.inflesz('').valor, null);
});

// ---------------------------------------------------------------- troceo
prueba('frases: los números de apartado van con su frase', () => {
  igual(N.frases('1. Se reconoce el derecho. 2. Compete a los poderes públicos.'), ['1. Se reconoce el derecho.', '2. Compete a los poderes públicos.']);
});
prueba('frases: no corta cifras con punto', () => {
  igual(N.frases('Había 32.000 personas. Ganó el Ribera.').length, 2);
});

// ---------------------------------------------------- detector de verbos
prueba('verbo: fragmentos sin verbo -> "no"', () => {
  for (const f of ['Por hacer historia.', 'Por su trabajo.', 'Con el mismo grosor.', 'Por 3-2.', 'En el último minuto.', 'Tras la reanudación del partido.', 'Para gestionar tu cuenta.']) {
    igual(N.verboConjugado(f), 'no', f);
  }
});
prueba('verbo: frases con verbo -> "si"', () => {
  for (const f of [
    'El seleccionador sintió emoción.', 'Recibió el MARCA Leyenda.', 'Es un premio importante.', 'El seleccionador se mostró emocionado y orgulloso.',
    'Pela 800 gramos de patatas y córtalas en láminas finas.', 'La operación no ha podido realizarse.', 'No son resistentes al agua.',
    'Se lo han dado por hacer historia con la selección española.', 'Cuela el resultado y sírvelo bien frío.'
  ]) {
    igual(N.verboConjugado(f), 'si', f);
  }
});
prueba('verbo: ante la duda NO dice "no" (imperativos, segunda persona, coma tras infinitivo)', () => {
  for (const f of [
    'Calienta abundante aceite de oliva en una sartén a fuego medio.',
    'Si usas la aplicación, aceptas que la empresa use tus datos personales.',
    'Para preparar el gazpacho, lava un kilo de tomates.',
    'Los científicos trabajan activamente para entender el clima.',
    'Gracias a los avances tecnológicos, el coste baja.'
  ]) {
    cierto(N.verboConjugado(f) !== 'no', f);
  }
});
prueba('verbo: «Artículo 14» es un título, no una frase', () => {
  cierto(N.esTitulo('Artículo 14'));
  cierto(!N.esTitulo('El Ribera ganó.'));
});
prueba('verbo: ninguna frase original del corpus con verbo sale como "no"', () => {
  const dir = path.join(RAIZ, 'tests', 'corpus');
  const marcadas = [];
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.txt'))) {
    for (const s of N.frases(fs.readFileSync(path.join(dir, f), 'utf8'))) if (!N.esTitulo(s) && N.verboConjugado(s) === 'no') marcadas.push(s);
  }
  // Todas son de verdad frases sin verbo (rótulos de artículos y una línea de ficha de producto)
  const esperadas = ['Artículo 1.', 'Objeto de la ley.', 'Artículo 4.', 'Compatibles con dispositivos Android e iOS mediante Bluetooth 5.3.', 'Artículo 5.', 'Deber de confidencialidad.'];
  igual(marcadas.sort(), esperadas.sort());
});
prueba('verbo repetido en frases seguidas', () => {
  igual(N.verbosRepetidos(['El seleccionador sintió emoción.', 'Sintió orgullo.', 'Recibió el MARCA Leyenda.']), 1);
  igual(N.verbosRepetidos(['Es un premio.', 'Es muy famoso.']), 0, 'ser no cuenta');
});

// ------------------------------------------------------------------ revisar
prueba('revisar: la salida MALA del MARCA no pasa', () => {
  const r = Q.revisar(MARCA, MALA);
  cierto(!r.ok);
  const tipos = r.problemas.map((p) => p.tipo);
  igual(r.problemas.filter((p) => p.tipo === 'sin_verbo').map((p) => p.frase), ['Por hacer historia.', 'Por su trabajo.']);
  cierto(tipos.includes('verbo_repetido'), 'verbo repetido');
  cierto(tipos.includes('muchas_cortas'), 'muchas cortas');
  const inventadas = r.problemas.filter((p) => p.tipo === 'invento_frase').map((p) => p.frase);
  for (const f of ['Es un premio importante.', 'Lideró a España en el fútbol.', 'Por su trabajo.']) cierto(inventadas.includes(f), f);
});
prueba('revisar: el ejemplo de calidad pasa', () => {
  const r = Q.revisar(MARCA, BUENA);
  cierto(r.ok, JSON.stringify(r.problemas));
});
prueba('revisar: detecta negación perdida y datos perdidos', () => {
  const o = 'No se ha efectuado ningún cargo en su tarjeta de 50 euros.';
  const r = Q.revisar(o, 'Se ha hecho un cargo en su tarjeta.');
  const tipos = r.problemas.map((p) => p.tipo);
  cierto(tipos.includes('negacion_perdida'));
  cierto(tipos.includes('datos_perdidos'));
  cierto(!r.ok);
});
prueba('revisar: detecta la subordinada suelta y la relación perdida', () => {
  const o = 'El Ribera suma 41 puntos, mientras que el Sierra Norte encadena cuatro jornadas sin ganar porque no marca.';
  const r = Q.revisar(o, 'El Ribera suma 41 puntos. Mientras que el Sierra Norte encadena cuatro jornadas sin ganar. No marca.');
  const tipos = r.problemas.map((p) => p.tipo);
  cierto(tipos.includes('subordinada_suelta'));
  cierto(tipos.includes('conector_perdido'));
});

// ------------------------------------------------------------------ reparar
prueba('reparar: la salida MALA del MARCA queda sin fragmentos ni inventos', () => {
  const { texto } = Q.reparar(MARCA, MALA);
  cierto(!/Por su trabajo/.test(texto), texto);
  cierto(!/premio importante|fútbol/.test(texto), texto);
  cierto(/orgullo/.test(texto) && /MARCA Leyenda/.test(texto) && /por hacer historia/.test(texto), texto);
  for (const f of N.frases(texto)) igual(N.verboConjugado(f) === 'no', false, f);
  cierto(Q.revisar(MARCA, texto).ok, texto);
});
prueba('reparar: une la subordinada suelta', () => {
  const o = 'El Ribera suma 41 puntos, mientras que el Sierra Norte encadena cuatro jornadas sin ganar.';
  const { texto } = Q.reparar(o, 'El Ribera suma 41 puntos. Mientras que el Sierra Norte encadena cuatro jornadas sin ganar.');
  igual(texto, 'El Ribera suma 41 puntos, mientras que el Sierra Norte encadena cuatro jornadas sin ganar.');
});
prueba('reparar: no toca un texto correcto', () => {
  igual(Q.reparar(MARCA, BUENA).texto, BUENA);
});
prueba('reparar: respeta los interruptores de ClyarConfig', () => {
  ctx.ClyarConfig.aplicar({ reparar: { activo: false } });
  igual(Q.reparar(MARCA, MALA).texto, MALA);
  ctx.ClyarConfig.aplicar({ reparar: { activo: true } });
});

// ------------------------------------------------------------------ informe
console.log(`${ok} pruebas correctas, ${fallos.length} fallidas`);
if (fallos.length) {
  console.log(fallos.join('\n'));
  process.exit(1);
}
