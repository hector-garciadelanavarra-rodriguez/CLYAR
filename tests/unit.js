#!/usr/bin/env node
// CLYAR - pruebas unitarias del motor de texto, la voz y el repositorio. Sin dependencias.
//   node tests/unit.js
//   node tests/unit.js --actualizar-huella   (tras subir ClyarConfig.version: guarda la huella nueva)
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');

const RAIZ = path.join(__dirname, '..');
const leer = (p) => fs.readFileSync(path.join(RAIZ, p), 'utf8');
// La síntesis de voz no existe en Node: SpeechSynthesisUtterance mínimo para lib/voz.js
class SpeechSynthesisUtterance {
  constructor(texto) {
    this.text = texto;
  }
}
const ctx = vm.createContext({ console, performance, structuredClone, setTimeout, clearTimeout, SpeechSynthesisUtterance });
for (const s of ['lib/config.js', 'lib/nlp.js', 'lib/mock.js', 'lib/resumen.js', 'lib/motor.js', 'lib/voz.js', 'lib/calidad.js']) {
  if (fs.existsSync(path.join(RAIZ, s))) vm.runInContext(leer(s), ctx, { filename: s });
}
const { ClyarNLP: N, ClyarCalidad: Q } = ctx;

// ------------------------------------------------------------- mini arnés
// Una prueba puede ser asíncrona (devuelve una promesa). Se ejecutan en cola, de una en una,
// para que no se pisen (p. ej. dos pruebas que miran la caché del motor).
let ok = 0;
const fallos = [];
let cola = Promise.resolve();
function prueba(nombre, fn) {
  cola = cola.then(async () => {
    try {
      await fn();
      ok++;
    } catch (e) {
      fallos.push(`✗ ${nombre}\n    ${e.message}`);
    }
  });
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
  const esperadas = ['Artículo 1.', 'Objeto de la ley.', 'Artículo 4.', 'Compatibles con dispositivos Android e iOS mediante Bluetooth 5.3.', 'Artículo 5.', 'Deber de confidencialidad.', 'Actualizado al último partido disputado el 26 de agosto de 2026.'];  // (0.4.9) rótulo de una tabla del texto 32 (Wikipedia)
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

// ------------------------------------------------------------------ motor (lib/motor.js)
const M = ctx.ClyarMotor;
const Mock = ctx.ClyarMock;
prueba('motor: devuelve { resultado, motor: "clyar" } con el mismo resultado que los algoritmos', async () => {
  const largo = leer('tests/corpus/26_wiki_cambio_climatico.txt').trim();
  const casos = [
    ['simplificar', MARCA, Mock.simplificar(MARCA)],
    ['resumir', largo, ctx.ClyarResumen.resumir(largo, { perfil: 'lectura' })],
    ['ideaPrincipal', largo, Mock.ideaPrincipal(largo)],
    ['ideasClave', largo, Mock.ideasClave(largo)],
    ['vocabulario', largo, Mock.vocabulario(largo)],
    ['esquema', largo.split('\n').filter(Boolean), Mock.esquema(largo.split('\n').filter(Boolean))]
  ];
  for (const [tarea, entrada, esperado] of casos) {
    const r = await M[tarea](entrada, { perfil: 'lectura' });
    igual(r.motor, 'clyar', tarea);
    igual(r.resultado, esperado, tarea);
  }
});
prueba('motor: la caché da el mismo resultado, no crece y devuelve copias', async () => {
  const t = leer('tests/corpus/24_wiki_energia_solar.txt').trim();
  const a = await M.resumir(t, { perfil: 'tdah' });
  const n = M._tamCache();
  a.resultado.puntos.push('cambiado fuera');
  const b = await M.resumir(t, { perfil: 'tdah' });
  igual(M._tamCache(), n, 'tamaño');
  cierto(!b.resultado.puntos.includes('cambiado fuera'), 'la caché devolvió el mismo objeto');
  igual(b.resultado, ctx.ClyarResumen.resumir(t, { perfil: 'tdah' }));
});
prueba('motor: la clave cambia con la versión de la configuración, el perfil, la longitud y el texto', () => {
  const k = (t, o) => M._clave('resumir', t, o);
  const base = k('Un texto de prueba.', { perfil: 'lectura' });
  igual(k('Un texto de prueba.', { perfil: 'lectura' }), base, 'misma entrada');
  cierto(k('Un texto de prueba.', { perfil: 'dislexia' }) !== base, 'perfil');
  cierto(k('Un texto de prueba. ', { perfil: 'lectura' }) !== base, 'longitud');
  cierto(k('Un texto de pruebo.', { perfil: 'lectura' }) !== base, 'texto');
  cierto(/\|19\|[0-9a-f]+$/.test(base), `la clave lleva la longitud y el hash: ${base}`);
  const v = ctx.ClyarConfig.version;
  ctx.ClyarConfig.version = v + 1;
  const otra = k('Un texto de prueba.', { perfil: 'lectura' });
  ctx.ClyarConfig.version = v;
  cierto(otra !== base, 'versión');
});
prueba('motor: caché LRU de 200 como mucho', async () => {
  for (let i = 0; i < 230; i++) await M.simplificar(`Frase número ${i} para llenar la caché del motor.`);
  igual(M._tamCache(), 200);
});

// ------------------------------------------------------------------ huella del motor
// Si cambia algo que afecta al resultado del motor (lib/mock.js, lib/motor.js o la configuración que
// usan), hay que subir ClyarConfig.version para que la caché no devuelva resultados antiguos.
// tests/huella-motor.json guarda { version, huella }. Excluidos de la huella: version, debug, estilos
// (colores de la página), vistas (orden del panel) y motor.largoSegundoPlano (dónde se calcula, no qué sale).
const ARCHIVOS_MOTOR = ['lib/mock.js', 'lib/motor.js', 'lib/resumen.js', 'lib/nlp.js', 'lib/calidad.js'];
function huellaMotor(textos, config) {
  const c = JSON.parse(JSON.stringify(config));
  delete c.version;
  delete c.debug;
  delete c.estilos;
  delete c.vistas;
  delete c.seleccion;
  if (c.motor) delete c.motor.largoSegundoPlano;
  const h = crypto.createHash('sha256');
  for (const t of textos) h.update(t.replace(/\r\n/g, '\n'));
  h.update(JSON.stringify(c));
  return h.digest('hex').slice(0, 16);
}
// 'ok' | 'subir-version' (cambió el motor y no la versión) | 'actualizar-huella' (versión nueva)
function comprobarHuella(actual, guardado) {
  if (actual.version !== guardado.version) return 'actualizar-huella';
  return actual.huella === guardado.huella ? 'ok' : 'subir-version';
}
const RUTA_HUELLA = path.join(RAIZ, 'tests', 'huella-motor.json');
const huellaActual = { version: ctx.ClyarConfig.version, huella: huellaMotor(ARCHIVOS_MOTOR.map(leer), ctx.ClyarConfig) };
if (process.argv.includes('--actualizar-huella')) {
  fs.writeFileSync(RUTA_HUELLA, JSON.stringify(huellaActual, null, 2) + '\n');
  console.log(`Huella guardada: ${JSON.stringify(huellaActual)}`);
}
prueba('huella: un cambio del motor sin subir la versión se detecta', () => {
  const cfg = { version: 3, debug: false, estilos: { a: 1 }, calidad: { activo: true }, motor: { largoSegundoPlano: 4000 } };
  const g = { version: 3, huella: huellaMotor(['codigo'], cfg) };
  igual(comprobarHuella({ version: 3, huella: huellaMotor(['codigo'], cfg) }, g), 'ok');
  igual(comprobarHuella({ version: 3, huella: huellaMotor(['codigo cambiado'], cfg) }, g), 'subir-version', 'código');
  igual(comprobarHuella({ version: 3, huella: huellaMotor(['codigo'], { ...cfg, calidad: { activo: false } }) }, g), 'subir-version', 'configuración');
  igual(comprobarHuella({ version: 3, huella: huellaMotor(['codigo'], { ...cfg, estilos: { a: 2 }, debug: true, motor: { largoSegundoPlano: 9 } }) }, g), 'ok', 'lo que no afecta al resultado');
  igual(comprobarHuella({ version: 4, huella: huellaMotor(['codigo cambiado'], cfg) }, g), 'actualizar-huella', 'versión subida');
  igual(huellaMotor(['a\r\nb'], cfg), huellaMotor(['a\nb'], cfg), 'finales de línea');
});
prueba('huella: ClyarConfig.version está al día con el motor (tests/huella-motor.json)', () => {
  cierto(fs.existsSync(RUTA_HUELLA), 'falta tests/huella-motor.json: node tests/unit.js --actualizar-huella');
  const guardado = JSON.parse(fs.readFileSync(RUTA_HUELLA, 'utf8'));
  const r = comprobarHuella(huellaActual, guardado);
  if (r === 'subir-version') throw new Error(`el motor ha cambiado (huella ${huellaActual.huella}, guardada ${guardado.huella}): sube version en lib/config.js y luego ejecuta node tests/unit.js --actualizar-huella`);
  if (r === 'actualizar-huella') throw new Error(`versión ${huellaActual.version} nueva (guardada ${guardado.version}): ejecuta node tests/unit.js --actualizar-huella`);
});

// ------------------------------------------------------------------ voz (lib/voz.js)
const V = ctx.ClyarVoz;
const voz = (name, lang, localService) => ({ name, lang, localService });
prueba('voz: elige solo voces locales, primero es-ES', () => {
  const remota = voz('Google español', 'es-ES', false);
  igual(V.elegir([remota, voz('Microsoft Zira', 'en-US', true), voz('Microsoft Sabina', 'es-MX', true), voz('Microsoft Helena', 'es-ES', true)]).name, 'Microsoft Helena');
  igual(V.elegir([remota, voz('Microsoft Sabina', 'es-MX', true)]).name, 'Microsoft Sabina', 'otra voz en español');
  igual(V.elegir([voz('X', 'es_ES', true)]).name, 'X', 'lang con guion bajo');
  igual(V.elegir([remota]), null, 'solo remota');
  igual(V.elegir([voz('Microsoft Zira', 'en-US', true)]), null, 'solo en inglés');
  igual(V.elegir([]), null, 'sin voces');
});
function sintesisFalsa(voces) {
  const s = { habladas: [], getVoices: () => voces, cancel() {}, speak: (u) => s.habladas.push(u), addEventListener() {} };
  return s;
}
prueba('voz: sin voces locales no habla y devuelve el mensaje claro', async () => {
  const s = sintesisFalsa([voz('Google español', 'es-ES', false)]);
  const r = await V.hablar(['Hola.', 'Adiós.'], {}, s);
  igual(r.ok, false);
  cierto(/no tiene ninguna voz en español/.test(r.error) && /voces de tu ordenador/.test(r.error), r.error);
  igual(s.habladas.length, 0);
});
prueba('voz: con voz local, cada frase lleva esa voz de forma explícita', async () => {
  const helena = voz('Microsoft Helena', 'es-ES', true);
  const s = sintesisFalsa([voz('Google español', 'es-ES', false), helena]);
  const r = await V.hablar(['Hola.', 'Adiós.'], { rate: 1.2 }, s);
  igual(r.ok, true);
  igual(s.habladas.map((u) => [u.text, u.voice.name, u.lang, u.rate]), [['Hola.', 'Microsoft Helena', 'es-ES', 1.2], ['Adiós.', 'Microsoft Helena', 'es-ES', 1.2]]);
});
prueba('voz: espera a voiceschanged si la lista aún está vacía (máx. 1 s)', async () => {
  let oyente = null;
  let voces = [];
  const s = { getVoices: () => voces, addEventListener: (ev, f) => (oyente = f) };
  const p = V.voces(s, 1000);
  setTimeout(() => {
    voces = [voz('Microsoft Pablo', 'es-ES', true)];
    oyente();
  }, 20);
  igual((await p).length, 1);
  igual((await V.voces({ getVoices: () => [], addEventListener() {} }, 30)).length, 0, 'sin evento: vacía tras esperar');
});

// ---------------------------------------------------------- palabras prohibidas
// El motor de CLYAR es un motor de algoritmos: ni la interfaz, ni el código, ni los comentarios, ni
// la documentación hablan de otra tecnología. Se busca en la extensión, README.md, docs/ y tests/
// (sin tests/corpus/, que son textos de prueba de terceros). CLAUDE.md guarda una sola regla que la
// nombra, por eso no entra. Las palabras se montan por partes para que este archivo no dé positivo.
const P = (...xs) => xs.join('');
const PALABRAS = [P('I', 'A'), P('A', 'I'), P('Gem', 'ini'), P('Na', 'no'), P('Language', 'Model'), P('Summa', 'rizer'), P('L', 'LM'), P('G', 'PT'), P('Clau', 'de')];
const LIMITE_ANTES = '(?<![\\p{L}\\p{N}_])';
const LIMITE_DESPUES = '(?![\\p{L}\\p{N}_])';
const PROHIBIDAS = [
  new RegExp(`${LIMITE_ANTES}(${PALABRAS.join('|')})${LIMITE_DESPUES}`, 'u'), // mayúsculas exactas
  new RegExp(P('modo', ' ', 'demo'), 'iu'),
  new RegExp(`[\\p{L}\\p{N}_]-${P('i', 'a')}${LIMITE_DESPUES}`, 'u') // ids o clases acabados en «-ia»
];
const NO_MIRAR = new Set(['.git', '_metadata', 'node_modules', 'CLAUDE.md', path.join('tests', 'corpus'), path.join('tests', 'salida')]);
const DE_TEXTO = /\.(js|mjs|html|css|json|md|txt|csv)$/i;
function archivos(dir, rel = '') {
  const out = [];
  for (const e of fs.readdirSync(path.join(dir, rel), { withFileTypes: true })) {
    const r = path.join(rel, e.name);
    if (NO_MIRAR.has(r)) continue;
    if (e.isDirectory()) out.push(...archivos(dir, r));
    else if (DE_TEXTO.test(e.name)) out.push(r);
  }
  return out;
}
function buscarProhibidas(texto) {
  const malas = [];
  texto.split(/\r?\n/).forEach((l, i) => {
    for (const re of PROHIBIDAS) {
      const m = l.match(re);
      if (m) malas.push(`${i + 1}: «${m[0]}»`);
    }
  });
  return malas;
}
prueba('palabras prohibidas: el buscador las encuentra (límites de palabra y mayúsculas)', () => {
  igual(buscarProhibidas(`usa ${PALABRAS[0]} local`).length, 1, 'palabra sola');
  igual(buscarProhibidas(`(${PALABRAS[0]})`).length, 1, 'entre paréntesis');
  igual(buscarProhibidas('Necesita la VÍA DE ALTA Y LA GUÍA, MEDIA hora y la tía'), [], 'no dentro de otras palabras ni en minúsculas');
  igual(buscarProhibidas(`id="activar${'-'}${P('i', 'a')}"`).length, 1, 'id con -ia');
  igual(buscarProhibidas(`Es el ${P('Modo', ' ', 'Demo')}`).length, 1, 'cualquier mayúscula');
});
prueba('palabras prohibidas: 0 en la extensión, README.md, docs/ y tests/', () => {
  const lista = archivos(RAIZ);
  cierto(lista.includes('README.md') && lista.includes(path.join('content', 'content.js')) && lista.some((f) => f.startsWith('docs')), 'faltan archivos en la búsqueda');
  const malas = lista.flatMap((f) => buscarProhibidas(leer(f)).map((m) => `${f}:${m}`));
  if (malas.length) throw new Error(`${malas.length} coincidencias:\n      ${malas.slice(0, 30).join('\n      ')}`);
});

// ---------------------------------------------------------- privacidad (Práctica 3)
// Los materiales de la evaluación de usabilidad solo pueden nombrar a los participantes con
// códigos U1..Un. Se buscan correos, teléfonos, DNI/NIE y nombres propios evidentes (un nombre
// de pila frecuente seguido de una palabra en mayúscula, como un apellido).
const CARPETAS_PRIVADAS = ['usabilidad', path.join('docs', 'p3'), path.join('demo', 'usabilidad')];
const NOMBRES_PILA = 'María|José|Juan|Antonio|Manuel|Francisco|David|Javier|Daniel|Carlos|Jesús|Alejandro|Miguel|Rafael|Pablo|Sergio|Pedro|Ángel|Fernando|Luis|Jorge|Alberto|Álvaro|Diego|Adrián|Raúl|Iván|Rubén|Óscar|Hugo|Martín|Lucas|Mateo|Carmen|Ana|Isabel|Laura|Lucía|Cristina|Marta|Elena|Paula|Sara|Andrea|Raquel|Pilar|Rosa|Sofía|Irene|Alba|Nuria|Silvia|Patricia|Beatriz|Julia|Claudia|Héctor|Teresa|Mercedes';
const DATOS_PERSONALES = [
  ['correo', /[\p{L}\p{N}._%+-]+@[\p{L}\p{N}-]+\.[\p{L}.]{2,}/u],
  ['teléfono', /(?<![\p{N}.,])(?:(?:\+|00)34[\s.-]?)?[6-9](?:[\s.-]?\d){8}(?![\p{N}])/u],
  ['DNI', /(?<![\p{L}\p{N}])\d{8}[\s-]?[A-HJ-NP-TV-Z](?![\p{L}\p{N}])/u],
  ['NIE', /(?<![\p{L}\p{N}])[XYZ][\s-]?\d{7}[\s-]?[A-HJ-NP-TV-Z](?![\p{L}\p{N}])/u],
  ['nombre', new RegExp(`(?<![\\p{L}])(?:${NOMBRES_PILA})\\s+\\p{Lu}\\p{Ll}+`, 'u')]
];
function buscarDatosPersonales(texto) {
  const malas = [];
  texto.split(/\r?\n/).forEach((l, i) => {
    for (const [tipo, re] of DATOS_PERSONALES) {
      const m = l.match(re);
      if (m) malas.push(`${i + 1}: ${tipo} «${m[0]}»`);
    }
  });
  return malas;
}
prueba('privacidad: el buscador encuentra correos, teléfonos, DNI/NIE y nombres', () => {
  const positivos = ['escribe a alguien@ejemplo.es', 'llama al 612 345 678', 'tel. +34 912345678', 'DNI 12345678Z', 'NIE X1234567L', 'participante: Laura Gómez', 'lo dijo María Pérez'];
  for (const t of positivos) igual(buscarDatosPersonales(t).length, 1, `debería detectar: ${t}`);
  const negativos = ['U1;T1 Resumir selección', 'renta de 14.500 euros', 'de 4.000 a más de 11.000 títulos', 'color #1A2B3C', 'Rosa y la tarjeta', 'SUS 72,5 (U12)', 'abre a las 9:00 y cierra a las 21:00', 'commit ffbafd0'];
  for (const t of negativos) igual(buscarDatosPersonales(t), [], `no debería detectar: ${t}`);
});
prueba('privacidad: 0 datos personales en usabilidad/, docs/p3/ y demo/usabilidad/', () => {
  const lista = CARPETAS_PRIVADAS.filter((c) => fs.existsSync(path.join(RAIZ, c))).flatMap((c) => archivos(RAIZ, c));
  cierto(lista.some((f) => f.startsWith('usabilidad')) && lista.some((f) => f.startsWith(path.join('docs', 'p3'))), 'faltan las carpetas de la evaluación');
  const malas = lista.flatMap((f) => buscarDatosPersonales(leer(f)).map((m) => `${f}:${m}`));
  if (malas.length) throw new Error(`${malas.length} posibles datos personales:\n      ${malas.slice(0, 30).join('\n      ')}`);
});

// ------------------------------------------------- compresión del resumen (0.4.7)
// Solo borra partes que sobran; nunca negaciones ni cifras sin pasarlas a «Datos importantes».
prueba('compresión: el ejemplo de Merino (paréntesis e inciso inicial)', () => {
  const r = ctx.ClyarResumen.comprimir('Nacido en Pamplona (22-6-1996), en una casa en la que el fútbol era conversación cotidiana por la huella de su padre, Mikel Merino ha construido una carrera que parece escrita con la estructura clásica de los héroes que tanto admira.', 'lectura');
  igual(r.texto, 'Mikel Merino ha construido una carrera que parece escrita con la estructura clásica de los héroes que tanto admira.');
  cierto(r.datos.includes('Pamplona') && r.datos.includes('22-6-1996'), `Pamplona y la fecha deben ir a «Datos importantes»: ${r.datos}`);
});
prueba('compresión: un paréntesis con una cifra la pasa a «Datos importantes»', () => {
  const r = ctx.ClyarResumen.comprimir('El presupuesto (12 millones de euros) se aprobó ayer en el pleno.', 'lectura');
  igual(r.texto, 'El presupuesto se aprobó ayer en el pleno.');
  igual(r.datos, ['12 millones de euros']);
});
prueba('compresión: no toca negaciones, cifras en incisos ni frases sin nada que quitar', () => {
  for (const s of [
    'El equipo no ganó ningún partido (ni siquiera en casa) durante la temporada pasada.',
    'Sin dinero, la asociación cerró el local que tenía en el barrio desde 2004.',
    'Cansado de esperar, en 2019, el jugador pidió salir del club tras siete años.',
    'El alcalde inauguró ayer la nueva biblioteca municipal del barrio.'
  ]) {
    const r = ctx.ClyarResumen.comprimir(s, 'lectura');
    igual(r.texto, s, 'no debía cambiar');
    igual(r.datos, []);
  }
});

// ------------------------------------------------------ techo ampliado (0.4.8)
prueba('techo ampliado: solo cuando faltan puntos, y la idea no cambia', () => {
  const R = ctx.ClyarResumen;
  const largas = [
    'El cambio más importante de este año afecta al préstamo digital de la biblioteca.',
    'Hasta ahora cada persona socia podía tener a la vez un máximo de dos libros electrónicos durante catorce días sin posibilidad de renovarlos y muchas novedades tenían listas de espera de varios meses.',
    'Con el nuevo contrato el catálogo pasará de unos 4.000 a más de 11.000 títulos y se podrán tener hasta cinco préstamos digitales al mismo tiempo durante veintiún días seguidos.',
    'Por primera vez se incluyen audiolibros y revistas que se podrán leer en el móvil en una tableta o en un lector de libros electrónicos sin instalar ningún programa adicional.',
    'Para usar el servicio hará falta el carné de la biblioteca y una contraseña que se puede pedir en el mostrador o desde la sede electrónica del ayuntamiento cuando se quiera.',
    'Las personas que ya tengan cuenta no tendrán que hacer nada porque sus préstamos activos se mantendrán y el nuevo límite se aplicará de forma automática desde el 1 de febrero.'
  ];
  const cfg = ctx.ClyarConfig.resumen;
  const sinAmpliar = (e, perfil) => {
    const antes = cfg.techoAmpliado;
    cfg.techoAmpliado = 0;
    try { return R.resumir(e, { perfil }); } finally { cfg.techoAmpliado = antes; }
  };
  const r = R.resumir(largas, { perfil: 'tdah' });
  const r30 = sinAmpliar(largas, 'tdah');
  cierto(r30.puntos.length < 3, 'con el techo de 30 debían faltar puntos');
  igual(r.puntos.length, 3);
  igual(r.incompleto, false);
  cierto(r.puntos.some((p) => p.split(/\s+/).length > 30), 'debía entrar alguna frase de más de 30 palabras');
  cierto(r.puntos.every((p) => p.split(/\s+/).length <= 45), 'ninguna de más de 45');
  igual(r.idea, r30.idea);
  // con puntos suficientes, el resultado es el mismo con y sin techo ampliado
  const t = leer('tests/corpus/26_wiki_cambio_climatico.txt').trim();
  for (const perfil of ['lectura', 'dislexia', 'tdah']) igual(R.resumir(t, { perfil }), sinAmpliar(t, perfil), perfil);
});

prueba('«ya es corto» se decide sin contar los rótulos', () => {
  const R = ctx.ClyarResumen;
  const reales = [
    'La biblioteca municipal amplía su horario de apertura durante los meses de exámenes.',
    'Las salas de estudio abrirán de ocho de la mañana a once de la noche todos los días.',
    'El servicio de préstamo mantiene su horario habitual de lunes a sábado por la tarde.'
  ];
  // 3 frases reales y 3 rótulos (6 frases): antes de la 0.4.8 · cierre daba un resumen de 1-2 puntos
  const conRotulos = ['Artículo 1.', 'Horario de verano.', 'Lo que cambia:', ...reales];
  for (const perfil of ['lectura', 'dislexia', 'tdah']) igual(R.resumir(conRotulos, { perfil }).corto, true, perfil);
  // con 3 frases reales más ya no es corto
  const largo = [...reales,
    'La cafetería del edificio también ampliará su horario para atender a los estudiantes.',
    'El ayuntamiento contratará a dos personas más para reforzar la vigilancia de las salas.',
    'La medida se aplicará desde el uno de mayo y terminará a finales del mes de junio.'];
  igual(R.resumir(largo, { perfil: 'tdah' }).corto, false);
  // corpus: Foco TDAH en los textos 11 y 30 (3 frases reales tras los rótulos) da el aviso
  for (const f of ['11_privacidad_lopd_art1.txt', '30_legal_lopd_art5.txt']) {
    igual(R.resumir(leer('tests/corpus/' + f).trim(), { perfil: 'tdah' }).corto, true, f);
  }
});

// ------------------------------------------------------ paridad del panel (0.4.7)
// Lectura Fácil, Dislexia y Foco TDAH: mismas herramientas, nombres y ajustes; solo cambia el orden.
const ctxPanel = vm.createContext({ console });
for (const s of ['lib/config.js', 'lib/colores.js', 'lib/profiles.js', 'sidepanel/vistas.js']) vm.runInContext(leer(s), ctxPanel, { filename: s });
const controles = (html) => {
  const set = (re) => [...new Set([...html.matchAll(re)].map((m) => m[1]))].sort();
  return { acciones: set(/data-accion="([^"]+)"/g), ajustes: set(/data-set="([^"]+)"/g), alternos: set(/data-accion-toggle="([^"]+)"/g) };
};
const NOMBRES = ['Resumir selección', 'Resumen corto', 'Resumen completo', 'Dividir en partes', 'Simplificar selección', 'Simplificar página', 'Palabras difíciles', 'Resaltar ideas clave', 'Comparar con el original', 'Escuchar la página', 'Pictogramas', 'Leer y resumir archivos', 'Guardar resúmenes', 'Personalizar la lectura', 'Más ayudas'];
prueba('paridad: los 3 perfiles de lectura tienen los mismos controles y nombres', () => {
  const V = ctxPanel.ClyarVistas;
  const vistas = { lectura: V.lectura({}).main, dislexia: V.dislexia({}).main, tdah: V.tdah({}).main };
  const base = controles(vistas.lectura);
  for (const [id, html] of Object.entries(vistas)) {
    igual(controles(html), base, `${id} frente a lectura`);
    for (const n of NOMBRES) cierto(html.includes(n), `${id}: falta «${n}»`);
  }
  for (const a of ['resumir', 'resumir-pagina', 'resumen-completo', 'esquema', 'simplificar-seleccion', 'simplificar', 'vocab', 'comparar', 'voz', 'abrir-pictos', 'elegir-archivo', 'guardar']) cierto(base.acciones.includes(a), `falta la acción ${a}`);
  for (const a of ['typo.size', 'typo.font', 'typo.lineHeight', 'typo.spacing', 'typo.boldKeywords', 'typo.align', 'ruler', 'filtro.antirreflejo', 'focus', 'hideDistractions', 'pausas']) cierto(base.ajustes.includes(a), `falta el ajuste ${a}`);
  igual(base.alternos, ['resaltar']);
  // (0.4.10) Cada ajuste sale una sola vez en cada perfil (sin controles duplicados)
  for (const [id, html] of Object.entries(vistas)) {
    for (const a of base.ajustes) {
      const n = (html.match(new RegExp(`data-set="${a.replace(/\./g, '\\.')}"`, 'g')) || []).length;
      cierto(n === 1, `${id}: «${a}» sale ${n} veces`);
    }
  }
});
prueba('0.4.10 · H2: tamaño de letra y regla a la vista en LF y TDAH (0.4.11: también en Dislexia)', () => {
  const V = ctxPanel.ClyarVistas;
  const partes = (html, pref) => {
    const acc = html.slice(html.indexOf(`id="${pref}-personalizar"`), html.indexOf('</details>', html.indexOf(`id="${pref}-personalizar"`)));
    const vista = html.includes(`id="${pref}-a-la-vista"`) ? html.slice(html.indexOf(`id="${pref}-a-la-vista"`), html.indexOf('</section>', html.indexOf(`id="${pref}-a-la-vista"`))) : '';
    return { acc, vista, k: (t) => html.indexOf(t) };
  };
  for (const [id, pref] of [['lectura', 'lf'], ['dislexia', 'dx'], ['tdah', 'td']]) {
    const html = V[id]({}).main;
    const { acc, vista, k } = partes(html, pref);
    for (const a of ['typo.size', 'ruler']) {
      cierto(vista.includes(`data-set="${a}"`), `${id}: «${a}» a la vista`);
      cierto(!acc.includes(`data-set="${a}"`), `${id}: «${a}» ya no va en «Personalizar la lectura»`);
    }
    cierto(k(`id="${pref}-mas"`) < k(`id="${pref}-a-la-vista"`) && k(`id="${pref}-a-la-vista"`) < k(`id="${pref}-personalizar"`), `${id}: bajo las herramientas y antes de «Personalizar la lectura»`);
    cierto(!/id="[a-z]+-personalizar" open/.test(html), `${id}: «Personalizar la lectura» sigue plegado`);
    for (const a of ['typo.font', 'typo.lineHeight', 'regla.color', 'regla.lineas', 'pausas']) cierto(acc.includes(`data-set="${a}"`), `${id}: «${a}» sigue en «Personalizar la lectura»`);
  }
});
prueba('0.4.11: tarjetas de perfil sin normas ni abreviaturas', () => {
  const t = require('fs').readFileSync(require('path').join(__dirname, '../lib/profiles.js'), 'utf8');
  const et = [...t.matchAll(/etiqueta: '([^']*)'/g)].map((m) => m[1]);
  if (et.length !== 4) throw new Error('etiquetas: ' + et.length);
  const esperadas = ['', 'Letra y espaciado más claros', 'Guía visual', '']; // lectura, dislexia, tdah, contraste
  if (et.join('|') !== esperadas.join('|')) throw new Error('etiquetas: ' + et.join(' | '));
  const mal = et.filter((x) => /UNE|\d|\./.test(x));
  if (mal.length) throw new Error('norma o abreviatura: ' + mal.join(', '));
});

prueba('0.4.11 · D: iconos de un solo color, herramientas en lista y secciones 2-5 de Alto Contraste plegadas', () => {
  const V = ctxPanel.ClyarVistas;
  for (const id of ['inicio', 'lectura', 'dislexia', 'tdah', 'contraste']) cierto(!/ico-(azul|verde|naranja|rojo|morado|rosa)|undefined/.test(V[id]({ temasPropios: {} }).main), `${id}: iconos sin color propio`);
  for (const id of ['lectura', 'dislexia', 'tdah']) cierto((V[id]({}).main.match(/class="lista"/g) || []).length === 2, `${id}: dos listas (arriba y en «Más ayudas»)`);
  const c = V.contraste({ temasPropios: {} }).main;
  for (const x of ['con-letra', 'con-bordes', 'con-puntero', 'con-brillo']) cierto(new RegExp(`<details class="acordeon" id="${x}"  ?>`).test(c), `${x} plegada`);
  cierto(c.indexOf('data-set="contrast.bg"') < c.indexOf('id="con-letra"'), 'la sección 1 (colores) sigue a la vista');
});
prueba('0.4.10 · H3: Alto Contraste, «Elegir mis colores» primero y lo secundario plegado', () => {
  const html = ctxPanel.ClyarVistas.contraste({ temasPropios: {} }).main;
  const sec1 = html.slice(html.indexOf('1. Esquema de color'), html.indexOf('2. Tamaño y tipo de letra'));
  cierto(sec1.indexOf('data-tab="hex" aria-selected="true"') >= 0 && sec1.indexOf('data-tab="hex"') < sec1.indexOf('data-tab="plantillas"'), 'HEX primero y elegida');
  cierto(/data-tab="plantillas" aria-selected="false"/.test(sec1) && /data-panel="plantillas" class="temas-grid" hidden/.test(sec1) && /data-panel="hex">/.test(sec1), 'paneles: HEX visible, plantillas oculto');
  const mas = sec1.slice(sec1.indexOf('id="con-mas-color"'));
  cierto(sec1.includes('id="con-mas-color" ') && !/id="con-mas-color" open/.test(sec1), '«Más opciones de color» plegado');
  for (const t of ['data-paleta=', 'data-set="estilos.tarjetas"', 'data-set="estilos.coloresWeb"']) cierto(mas.includes(t), `«${t}» dentro de «Más opciones de color»`);
  for (const t of ['contrast.bg', 'contrast.fg', 'contrast.link']) cierto(sec1.indexOf(`data-set="${t}"`) < sec1.indexOf('id="con-mas-color"'), `«${t}» a la vista`);
});
prueba('0.4.11 · B: mensajes sin tecnicismos ni errores internos, y un solo mínimo de palabras', () => {
  const panel = leer('sidepanel/sidepanel.js');
  const pagina = leer('content/content.js');
  const vistas = leer('sidepanel/vistas.js');
  for (const [n, t] of [['panel', panel], ['página', pagina]]) {
    cierto(t.includes('ClyarConfig.seleccion'), `${n}: el mínimo sale de lib/config.js`);
    cierto(!/length < 12|nPalabras < 8/.test(t), `${n}: sin mínimos sueltos`);
  }
  cierto(ctxPanel.ClyarConfig.seleccion.minResumir > ctxPanel.ClyarConfig.seleccion.minSimplificar, 'mínimos');
  cierto(/tarea === 'resumir' \? 'resumirlo' : 'simplificarlo'/.test(pagina), 'el aviso dice lo que se pidió');
  cierto(!/toast\([^)]*e\.message|\$\{e\.message/.test(panel), 'ningún error interno llega a la persona');
  cierto(/>Elegir mis colores</.test(vistas) && !/HEX\)|hexadecimal|Hipervínculos|AAA/.test(vistas.replace(/\/\/.*/g, '')), 'panel sin jerga de color');
  for (const f of ['sidepanel/sidepanel.js', 'resumen/resumen.js', 'pictos/pictos.js', 'content/content.js']) {
    const t = leer(f).replace(/\/\/.*/g, '');
    cierto(!/no es apta|no apta'|insuficiente|portapapeles|páginas internas/i.test(t), `${f}: sin textos antiguos`);
  }
});
prueba('0.4.10 · 1.9: hoja de observación con las mismas columnas en todas las filas', () => {
  const filas = leer('usabilidad/plantilla-observacion.csv').replace(/^\uFEFF/, '').trim().split(/\r?\n/).map((l) => l.split(';'));
  igual(filas.length, 16, 'cabecera y 5 participantes × 3 tareas');
  filas.forEach((f, i) => igual(f.length, filas[0].length, `fila ${i + 1}`));
  igual(filas[0].slice(-2).join('|'), 'qué buscó primero en el panel|¿sabía en qué perfil estaba? (sí/dudó/no)');
});
prueba('0.4.10 · 1.8: error de cada color junto a su campo y confirmación de «Mi tema»', () => {
  const html = ctxPanel.ClyarVistas.contraste({ temasPropios: {} }).main;
  for (const t of ['contrast.bg', 'contrast.fg', 'contrast.link']) {
    const id = `err-${t.replace('.', '-')}`;
    igual(html.split(`aria-describedby="${id}"`).length - 1, 2, `${t}: selector y campo HEX descritos por su error`);
    cierto(html.includes(`id="${id}" data-error="${t}" aria-live="polite"></p>`), `${t}: párrafo de error vacío y anunciado`);
  }
  const dlg = html.slice(html.indexOf('<dialog'), html.indexOf('</dialog>'));
  for (const id of ['confirmar-tit', 'confirmar-txt']) cierto(dlg.includes(`id="${id}"`), `diálogo: falta ${id}`);
  cierto(/value="cancelar" autofocus>Cancelar</.test(dlg) && /value="sustituir">Sustituir</.test(dlg), 'diálogo: Cancelar (con el foco) y Sustituir');
  for (const a of ['guardar-tema', 'deshacer', 'reset']) cierto(html.includes(`data-accion="${a}"`), `falta la acción «${a}»`);
  const js = fs.readFileSync(path.join(RAIZ, 'sidepanel', 'sidepanel.js'), 'utf8');
  cierto(!/FFF8E7|8A8A8A|4FA3D9/i.test(js + html), 'los mensajes no dan los colores de la tarea T3');
});
prueba('paridad: cada perfil destaca lo suyo y Alto Contraste sigue siendo solo visual', () => {
  const V = ctxPanel.ClyarVistas;
  const primera = (html) => (html.split('Herramientas</span>')[1].match(/data-accion="([^"]+)"|<details class="acordeon" id="[a-z]+-([a-z-]+)"/) || []).slice(1).find(Boolean);
  igual(primera(V.lectura({}).main), 'simplificar');
  igual(primera(V.dislexia({}).main), 'escuchar');
  igual(primera(V.tdah({}).main), 'resumir-pagina');
  cierto(V.tdah({}).main.includes('Idea principal y 3 puntos'), 'TDAH: «Idea principal y 3 puntos»');
  cierto(V.lectura({}).main.includes('Idea principal y de 3 a 5 puntos'), 'LF: «de 3 a 5 puntos»');
  // (0.4.8) Dislexia destaca 5 herramientas, como Lectura Fácil, con «Resumir toda la página»
  const O = ctxPanel.ClyarConfig.vistas.orden;
  igual(O.dislexia.destacadas.length, 5);
  igual(O.lectura.destacadas.length, 5);
  cierto(O.dislexia.destacadas.includes('resumenes'), 'Dislexia: faltan los resúmenes arriba');
  const antesDeMas = (html) => html.split('Más ayudas')[0];
  cierto(antesDeMas(V.dislexia({}).main).includes('data-herramienta="resumenes"'), 'Dislexia: los resúmenes deben ir antes de «Más ayudas»');
  const ac = controles(V.contraste({ temasPropios: {} }).main);
  for (const a of ['resumir', 'resumir-pagina', 'resumen-completo', 'simplificar', 'vocab', 'voz', 'abrir-pictos']) cierto(!ac.acciones.includes(a), `Alto Contraste no debe tener ${a}`);
});

// ------------------------------------------------------ panel (0.4.8 · C, 0.4.9 · 1)
prueba('panel 0.4.9: las 4 tarjetas a la vista, resultado arriba y anuncios al final', () => {
  const V = ctxPanel.ClyarVistas;
  const vistas = { lectura: V.lectura({}).main, dislexia: V.dislexia({}).main, tdah: V.tdah({}).main, contraste: V.contraste({ temasPropios: {} }).main };
  for (const [id, html] of Object.entries(vistas)) {
    // (0.4.9) Sin la fila «Perfil: … Cambiar ▾»: las 4 tarjetas, siempre a la vista
    cierto(!html.includes('perfil-cambiar') && !html.includes('perfiles-lista') && !/<div[^>]*\bhidden\b[^>]*>\s*(?:<p[^>]*>[^<]*<\/p>\s*)?<div class="perfiles"/.test(html), `${id}: sin «Cambiar» ni lista plegada`);
    igual((html.match(/data-perfil="/g) || []).length, 4, `${id}: las 4 tarjetas`);
    cierto(new RegExp(`data-perfil="${id}" aria-checked="true"`).test(html) && html.includes('Activo ahora'), `${id}: tarjeta activa con «Activo ahora»`);
    const k = (t) => html.indexOf(t);
    cierto(k('tarjeta-anuncios') > k('role="radiogroup"') && k('id="opciones-arranque"') > k('tarjeta-anuncios'), `${id}: anuncios y «Cuándo se aplica» después`);
    if (id !== 'contraste') {
      cierto(k('id="resultado"') < k('Herramientas</span>'), `${id}: resultado antes de las herramientas`);
      cierto(k('tarjeta-anuncios') > k(`-personalizar"`), `${id}: anuncios después de «Personalizar la lectura»`);
      cierto(/data-accion="res-cerrar">✕ Cerrar resultado</.test(html), `${id}: «✕ Cerrar resultado»`);
    }
  }
  const ini = V.inicio().main;
  cierto(!ini.includes('perfil-cambiar') && (ini.match(/data-perfil="/g) || []).length === 4, 'inicio: las 4 tarjetas a la vista, sin «Cambiar»');
});

// ------------------------------------------------------ abreviaturas y título (0.4.9 · 2)
prueba('frases: las abreviaturas e iniciales no cortan; el final de frase sí', () => {
  const casos = [
    ['Courtois juega en el Real Madrid C. F. de la Primera División de España.', 1],
    ['Fichó por el Real Madrid C. F. En 2018 llegó al club.', 2],
    ['Jugó en el Real Madrid C. F. Courtois paró dos penaltis.', 1],
    ['El Sr. García habló. La Dra. Pérez también. El Dr. Gil no.', 3],
    ['Lo dice el art. 14 de la Constitución. Es claro.', 2],
    ['Vive en EE. UU. desde 2010. Es feliz.', 2],
    ['Vive en EE. UU. Allí trabaja.', 2],
    ['Roma se fundó en el 753 a. C. según la tradición. Luego creció.', 2],
    ['Nació en el año 30 d. C. En Roma vivió.', 2],
    ['J. R. R. Tolkien escribió libros. Fue profesor.', 2],
    ['Tomó vitamina C. En 2018 mejoró.', 2],
    ['Algunas frutas, p. ej. la naranja, tienen vitamina. Otras no.', 2],
    ['Lo firmó D.ª Juana Pérez con el n.º 5. Fue ayer.', 2],
    ['Ver la pág. 12 y el vol. 3 del informe. Fin.', 2],
    ['La empresa Ejemplo S. A. presentó cuentas. Ganó dinero.', 2],
    ['Es la UE. Bruselas decide.', 2],
    ['Llegó a las 9. Se fue a las 10.', 2]
  ];
  for (const [t, n] of casos) {
    igual(N.frases(t).length, n, `ClyarNLP: «${t}» → ${JSON.stringify(N.frases(t))}`);
    igual(ctx.ClyarMock.frases(t).length, n, `Mock: «${t}»`);
    igual(N.frases(t).join(' '), t, `sin cambiar el texto: «${t}»`);
  }
});

prueba('título: sin el nombre del sitio al final', () => {
  igual(N.sinSufijo('Thibaut Courtois - Wikipedia, la enciclopedia libre', { host: 'es.wikipedia.org' }), 'Thibaut Courtois');
  igual(N.sinSufijo('El Madrid gana la Liga | Marca', { host: 'www.marca.com' }), 'El Madrid gana la Liga');
  igual(N.sinSufijo('Noticia del día — El País', { sitio: 'El País', host: 'elpais.com' }), 'Noticia del día');
  igual(N.sinSufijo('Spider-Man - Cine y series', { host: 'www.ejemplo.es' }), 'Spider-Man - Cine y series');
  igual(N.sinSufijo('Sin sufijo', { host: 'marca.com' }), 'Sin sufijo');
});

// ------------------------------------------------------ resumen por apartados (0.4.9 · 3)
// Apartado de cada párrafo de un texto con líneas «## Título» (null antes del primero)
function apartadosDe(txt) {
  const entrada = [];
  let ap = null;
  let n = -1;
  for (const l of txt.split(/\n+/)) {
    if (/^#{1,6}\s/.test(l)) ap = ++n;
    else if (l.trim()) entrada.push({ texto: l.trim(), apartado: ap });
  }
  return entrada;
}
prueba('resumen corto: los puntos se reparten entre los apartados y salen en orden', () => {
  const R = ctx.ClyarResumen;
  for (const archivo of ['tests/corpus/33_reportaje_apartados.txt', 'tests/corpus/32_wiki_courtois.txt']) {
    const txt = leer(archivo);
    const entrada = apartadosDe(txt);
    for (const perfil of ['lectura', 'dislexia', 'tdah']) {
      const r = R.resumir(txt, { perfil });
      cierto(!r.corto && r.puntos.length >= 3, `${archivo} ${perfil}: resumen con puntos`);
      const distintos = new Set(r.origen.puntos.map((p) => entrada[p].apartado));
      cierto(distintos.size >= 3, `${archivo} ${perfil}: puntos de ${distintos.size} apartados (≥ 3)`);
      cierto(r.origen.puntos.every((p, i, a) => i === 0 || a[i - 1] <= p), `${archivo} ${perfil}: en el orden del texto`);
    }
    // Lo mismo con el formato del panel (array con apartado) que con las líneas «## Título»
    igual(R.resumir(entrada, { perfil: 'lectura' }).puntos, R.resumir(txt, { perfil: 'lectura' }).puntos, `${archivo}: array con apartado = texto con «##»`);
  }
});

prueba('resumen corto: sin títulos, se reparte por bloques de párrafos', () => {
  const R = ctx.ClyarResumen;
  // El reportaje 31 no tiene títulos: sus párrafos se agrupan en bloques de unas 8 frases
  const txt = leer('tests/corpus/31_reportaje_futbolista.txt');
  const r = R.resumir(txt, { perfil: 'lectura' });
  const ini = [];
  let k = 0;
  for (const l of txt.split(/\n+/).filter((x) => x.trim())) {
    ini.push(k);
    k += N.frases(l).length;
  }
  const zona = (p) => Math.floor(ini[p] / 8);
  cierto(new Set(r.origen.puntos.map(zona)).size >= 3, `puntos de al menos 3 zonas del texto: ${r.origen.puntos.join(', ')}`);
  cierto(r.origen.puntos.every((p, i, a) => i === 0 || a[i - 1] <= p), 'en el orden del texto');
});

prueba('panel 0.4.9: resúmenes juntos y «Opciones de la página» al final de las 5 vistas', () => {
  const V = ctxPanel.ClyarVistas;
  const vistas = { inicio: V.inicio({}).main, lectura: V.lectura({}).main, dislexia: V.dislexia({}).main, tdah: V.tdah({}).main, contraste: V.contraste({ temasPropios: {} }).main };
  for (const [id, html] of Object.entries(vistas)) {
    const k = html.indexOf('Opciones de la página');
    cierto(k > 0, `${id}: falta «Opciones de la página»`);
    const despues = html.slice(k);
    cierto(despues.includes('data-set="sinAnuncios"') && despues.includes('id="opciones-arranque"'), `${id}: anuncios y «Cuándo se aplica CLYAR» dentro de «Opciones de la página»`);
    cierto(!/data-herramienta=|data-accion="(reset|deshacer)"/.test(despues), `${id}: nada de herramientas ni Restablecer después de «Opciones de la página»`);
  }
  for (const id of ['lectura', 'dislexia', 'tdah']) {
    const fila = (vistas[id].match(/<div class="fila-resumenes"[\s\S]*?<\/div>/) || [''])[0];
    cierto(/data-accion="resumir-pagina"[\s\S]*Resumen corto/.test(fila) && /data-accion="resumen-completo"[\s\S]*Resumen completo/.test(fila), `${id}: «Resumen corto» y «Resumen completo» juntos`);
    cierto(vistas[id].indexOf('fila-resumenes') < vistas[id].indexOf('Más ayudas'), `${id}: los resúmenes antes de «Más ayudas»`);
  }
});

prueba('resumen completo: todos los apartados, en orden, extractivo y sin anáforas sueltas', () => {
  const R = ctx.ClyarResumen;
  const palabras = (s) => s.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
  const ANAF = /^(desde entonces|a partir de entonces|después de eso|tras eso|entonces|allí|su|sus|este|esta|esto|estos|estas|él|ella|ellos|ellas|aquel|aquella|dicho|dicha|ese|esa|eso)(?![\p{L}])/iu;
  for (const archivo of ['tests/corpus/32_wiki_courtois.txt', 'tests/corpus/33_reportaje_apartados.txt', 'tests/corpus/31_reportaje_futbolista.txt']) {
    const txt = leer(archivo);
    const entrada = apartadosDe(txt);
    const conTitulos = entrada.some((p) => p.apartado !== null);
    for (const perfil of ['lectura', 'dislexia', 'tdah']) {
      const r = R.resumirCompleto(txt, { perfil });
      const et = `${archivo} ${perfil}`;
      cierto(!r.corto && r.apartados.length >= 3, `${et}: resumen con apartados`);
      igual(r.idea, R.resumir(txt, { perfil }).idea, `${et}: la idea es la del resumen corto`);
      if (conTitulos) {
        // apartados principales = los de ≥ 3 frases
        const frasesPor = new Map();
        entrada.forEach((p) => frasesPor.set(p.apartado, (frasesPor.get(p.apartado) || 0) + N.frases(p.texto).length));
        const principales = [...frasesPor].filter(([, n]) => n >= 3).map(([a]) => a ?? -1);
        const cubiertos = new Set(r.apartados.map((a) => a.apartado));
        cierto(principales.every((a) => cubiertos.has(a)), `${et}: los ${principales.length} apartados principales cubiertos (${cubiertos.size})`);
        cierto(r.apartados.every((a) => a.titulo), `${et}: cada apartado con su título`);
      }
      const ps = r.apartados.flatMap((a) => a.frases.map((f) => f.p));
      cierto(ps.every((p, i) => i === 0 || ps[i - 1] <= p), `${et}: en el orden del texto`);
      for (const a of r.apartados) {
        a.frases.forEach((f, j) => {
          const orig = new Set(palabras(entrada[f.p].texto));
          const nuevas = palabras(f.texto).filter((w) => !orig.has(w));
          cierto(!nuevas.length, `${et}: sin palabras nuevas («${nuevas.join(', ')}» en «${f.texto.slice(0, 60)}»)`);
          if (ANAF.test(f.texto)) cierto(j > 0 && a.frases[j - 1].p === f.p, `${et}: anáfora con su anterior («${f.texto.slice(0, 50)}»)`);
        });
      }
      const pct = (100 * r.palabras.resumen) / r.palabras.original;
      // (0.4.11) Los de menos de 1.000 palabras (31 y 33) dan más frases por apartado: hasta el 30 %
      cierto(pct >= 8 && pct <= 30, `${et}: longitud ${pct.toFixed(1)} % (8-30 %)`);
    }
  }
  // El formato de la ventana (array con apartado + títulos) da lo mismo que el texto con «##»
  const txt = leer('tests/corpus/32_wiki_courtois.txt');
  const titulos = txt.split(/\n+/).filter((l) => /^#{1,6}\s/.test(l)).map((l) => ({ titulo: l.replace(/^#+\s*/, ''), nivel: l.match(/^#+/)[0].length }));
  igual(R.resumirCompleto(apartadosDe(txt), { perfil: 'lectura', apartados: titulos }).apartados, R.resumirCompleto(txt, { perfil: 'lectura' }).apartados, 'array con apartado y títulos = texto con «##»');
  // Texto corto: también corto para el completo
  cierto(R.resumirCompleto('Una frase corta con verbo. Otra frase más.', { perfil: 'lectura' }).corto, 'texto corto → corto');
  // Con menos de 12 frases el completo sería la idea y una frase: «pocas» (el corto ya lo recoge)
  const ficha = R.resumirCompleto(leer('tests/corpus/19_ficha_auriculares.txt'), { perfil: 'lectura' });
  cierto(ficha.corto && ficha.motivo === 'pocas', `texto de 5 frases → pocas (${ficha.motivo})`);
  // «No obstante» no es una negación: quitarlo no es «negación perdida»; quitar un «no», sí
  const C = ctx.ClyarCalidad;
  cierto(!C.revisar('No obstante, el club fichó al portero en 2011.', 'El club fichó al portero en 2011.', 'lectura').problemas.some((p) => p.tipo === 'negacion_perdida'), '«No obstante» no cuenta como negación');
  cierto(C.revisar('El club no fichó al portero en 2011.', 'El club fichó al portero en 2011.', 'lectura').problemas.some((p) => p.tipo === 'negacion_perdida'), 'un «no» quitado sí es negación perdida');
});

prueba('0.4.11 · H6: en una noticia, el resumen completo es claramente más largo que el corto', () => {
  const R = ctx.ClyarResumen;
  const contar = (s) => s.split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;
  const palabras = (s) => s.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
  const txt = leer('tests/corpus/34_general_noticia_larga.txt');
  const entrada = txt.trim().split(/\n+/);
  const n = ctx.ClyarConfig.resumen.completo.noticia;
  for (const perfil of ['lectura', 'dislexia', 'tdah']) {
    const c = R.resumirCompleto(txt, { perfil });
    const r = R.resumir(txt, { perfil });
    const corto = contar([r.idea, ...r.puntos].join(' '));
    cierto(c.palabras.original < n.palabras, 'el texto es una noticia (menos de 1.000 palabras)');
    cierto(c.palabras.resumen >= 1.6 * corto, `${perfil}: completo ${c.palabras.resumen}, corto ${corto} (≥ 1,6 veces)`);
    const parte = c.palabras.resumen / c.palabras.original;
    cierto(parte >= 0.15 && parte <= n.maxParte, `${perfil}: ${(100 * parte).toFixed(1)} % de la noticia (15-30 %)`);
    igual(c.idea, r.idea, `${perfil}: misma idea que el corto`);
    for (const a of c.apartados) {
      for (const f of a.frases) {
        const orig = new Set(palabras(entrada[f.p]));
        cierto(palabras(f.texto).every((w) => orig.has(w)), `${perfil}: sin palabras nuevas en «${f.texto.slice(0, 50)}»`);
        cierto(contar(f.texto) <= ctx.ClyarConfig.resumen.techoAmpliado, `${perfil}: ninguna frase de más de 45 palabras`);
      }
      // Lectura Fácil: una frase de más de 30 palabras solo si es la única del apartado
      if (perfil === 'lectura') cierto(a.frases.length === 1 || a.frases.every((f) => contar(f.texto) <= ctx.ClyarConfig.resumen.techo), 'Lectura Fácil: frases de 30 palabras o menos');
    }
  }
});

prueba('«Desde entonces…», «Entonces…», «Allí…», «Después de eso…»: con su frase anterior o fuera', () => {
  const R = ctx.ClyarResumen;
  const REMITE = /^(desde entonces|a partir de entonces|después de eso|tras eso|entonces|allí)(?![\p{L}])/iu;
  // Texto 31: «Desde entonces no ha salido del once.» abre párrafo; su anterior es la frase de la lesión
  // (otro párrafo), así que en el completo no entra sola
  const t31 = leer('tests/corpus/31_reportaje_futbolista.txt');
  for (const perfil of ['lectura', 'dislexia', 'tdah']) {
    const r = R.resumirCompleto(t31, { perfil });
    for (const a of r.apartados) {
      a.frases.forEach((f, j) => {
        if (REMITE.test(f.texto)) cierto(j > 0 && a.frases[j - 1].p === f.p, `31 ${perfil}: «${f.texto.slice(0, 40)}» con su anterior`);
      });
    }
    cierto(!r.apartados.some((a) => /^Desde entonces/.test(a.texto)), `31 ${perfil}: ningún apartado empieza por «Desde entonces»`);
  }
  // Corto, en todo el corpus y los 3 perfiles: idea nunca; punto solo justo detrás de su frase anterior
  const sinEspacios = (s) => s.replace(/\s+/g, ' ');
  for (const f of fs.readdirSync(path.join(RAIZ, 'tests/corpus')).filter((a) => /^\d+_.*\.txt$/.test(a))) {
    const txt = sinEspacios(leer('tests/corpus/' + f).replace(/^#+\s.*$/gm, ''));
    for (const perfil of ['lectura', 'dislexia', 'tdah']) {
      const r = R.resumir(leer('tests/corpus/' + f), { perfil });
      if (r.corto) continue;
      cierto(!REMITE.test(r.idea), `${f} ${perfil}: la idea no empieza por «${r.idea.slice(0, 20)}»`);
      r.puntos.forEach((p, j) => {
        if (!REMITE.test(p)) return;
        const prev = j > 0 ? r.puntos[j - 1] : '';
        const fin = txt.indexOf(prev.slice(-25).replace(/\.$/, ''));
        const ini = txt.indexOf(p.slice(0, 30));
        cierto(j > 0 && fin >= 0 && ini > fin && ini - fin < 40, `${f} ${perfil}: «${p.slice(0, 40)}» justo detrás de su anterior`);
      });
    }
  }
  // Una frase así, sola en un texto donde vale mucho, no entra sin la anterior
  const caso = [
    'La biblioteca municipal de Valdecillo abrió sus puertas en 1987 con 3.000 libros donados por los vecinos.',
    'Durante años fue un edificio pequeño y frío, con una sola sala de lectura.',
    'En 2015 el ayuntamiento aprobó una reforma completa del edificio con fondos europeos.',
    'Desde entonces la biblioteca de Valdecillo recibe más de 40.000 visitas al año y presta 25.000 libros.',
    'Los vecinos pueden pedir libros por internet y recogerlos en el mostrador.',
    'Los sábados por la mañana hay cuentacuentos para niños de 3 a 8 años.',
    'El club de lectura se reúne el primer martes de cada mes.',
    'La sala de estudio abre hasta las diez de la noche en época de exámenes.',
    'El carné es gratuito para las personas empadronadas en Valdecillo.',
  ].join('\n');
  for (const perfil of ['lectura', 'dislexia', 'tdah']) {
    const r = R.resumir(caso, { perfil });
    const j = r.puntos.findIndex((p) => /^Desde entonces/.test(p));
    if (j >= 0) cierto(j > 0 && /^En 2015/.test(r.puntos[j - 1]), `caso ${perfil}: «Desde entonces…» va detrás de «En 2015…»`);
    cierto(!/^Desde entonces/.test(r.idea), `caso ${perfil}: «Desde entonces…» no es la idea`);
  }
});

// ------------------------------------------------------------------ informe
(async () => {
  await cola;
  console.log(`${ok} pruebas correctas, ${fallos.length} fallidas`);
  if (fallos.length) {
    console.log(fallos.join('\n'));
    process.exit(1);
  }
})();
