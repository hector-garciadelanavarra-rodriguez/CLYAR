#!/usr/bin/env node
// CLYAR - criterios del resumen por perfil (0.4.7) sobre el corpus (tests/corpus).
// Sin dependencias: solo módulos de Node (fs, path, vm).
//
// Uso:
//   node tests/resumen.js                  -> tabla por configuración y perfil
//   node tests/resumen.js --md             -> además reescribe tests/RESUMEN.md
//   node tests/resumen.js --detalle 26,31  -> salida de esos textos con cada perfil
//   node tests/resumen.js --solo actual    -> solo esas configuraciones
//
// Criterios (plan de la Fase 1):
//   - la idea no se repite como punto (solapamiento de palabras de contenido < 60 %);
//   - 0 puntos que empiezan por un conector que necesita la frase anterior;
//   - ≥ 90 % de los puntos dentro del tope de palabras del perfil (en noticias y reportajes;
//     Wikipedia y el resto se dan aparte) y ninguno por encima del techo de 30 palabras (salvo el techo ampliado de 45 de la 0.4.8,
//     solo cuando faltan puntos);
//   - TDAH = 3 puntos exactos (o el aviso «Este texto ya es corto»);
//   - cobertura de cifras y nombres no peor que la 0.4.6;
//   - ClyarCalidad.revisar sin problemas graves (cada punto frente a su trozo del original) y
//     0 palabras que no estén en el original.
// El instrumento de medida es siempre el mismo (entidades y cobertura de la 0.4.6, lib/nlp.js y
// lib/calidad.js), para que las configuraciones se comparen con la misma vara.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const RAIZ = path.join(__dirname, '..');
const leer = (p) => fs.readFileSync(path.join(RAIZ, p), 'utf8');

// Perfiles y topes del plan. Si lib/config.js ya trae resumen.perfiles, mandan sus valores.
const PERFILES = ['lectura', 'dislexia', 'tdah'];
const TOPES_PLAN = { lectura: 18, dislexia: 20, tdah: 18 };
const TECHO = 30;

// Scripts de lib/ que se inyectan en la página (misma lista que la extensión: background.js)
function scriptsDeLaExtension() {
  const m = /const ARCHIVOS_JS = (\[[^\]]*\])/.exec(leer('background.js'));
  if (!m) throw new Error('No se encuentra ARCHIVOS_JS en background.js');
  return JSON.parse(m[1].replace(/'/g, '"')).filter((s) => s.startsWith('lib/'));
}

const CONFIGURACIONES = [
  {
    id: 'base046',
    nombre: 'Resumen 0.4.6',
    scripts: ['lib/config.js', 'tests/baseline/mock-0.4.6.js'],
    // En la 0.4.6 el motor no pasaba las opciones: el perfil no cambiaba nada
    resumir: async (ctx, t) => ctx.ClyarMock.resumirCompleto(t.texto)
  },
  {
    id: 'actual',
    nombre: 'Código actual',
    scripts: scriptsDeLaExtension(),
    // Como el panel: el texto de la página con un párrafo por línea, a través del motor
    resumir: async (ctx, t, perfil) => (await ctx.ClyarMotor.resumir(t.entrada || t.texto, { perfil })).resultado
  }
];

function nuevoContexto(scripts) {
  const ctx = vm.createContext({ console, performance, structuredClone, setTimeout, clearTimeout });
  for (const s of scripts) vm.runInContext(leer(s), ctx, { filename: s });
  return ctx;
}

// ---------------------------------------------------------- instrumento
const INST = nuevoContexto(['lib/config.js', 'tests/baseline/mock-0.4.6.js', 'lib/nlp.js', 'lib/calidad.js']);
const cobertura = (o, s) => INST.ClyarMock.cobertura(o, s);
const frasesNLP = (t) => INST.ClyarNLP.frases(t);
const normal = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

// Un resumen deja fuera, por definición, datos y negaciones de las frases que no elige: por eso
// cada punto se revisa frente a SU trozo del original (1 a 3 frases seguidas que más lo cubren).
// Un dato que falta en el punto no cuenta si está en «Datos importantes».
function fuenteDe(punto, frasesOriginal) {
  const tp = tokens(punto);
  if (!tp.length) return '';
  let mejor = { cob: -1, n: 9, ventana: '' };
  for (let i = 0; i < frasesOriginal.length; i++) {
    for (let n = 1; n <= 3 && i + n <= frasesOriginal.length; n++) {
      const ventana = frasesOriginal.slice(i, i + n).join(' ');
      const tv = new Set(tokens(ventana));
      const cob = tp.filter((w) => tv.has(w)).length / tp.length;
      // gana la que más cubre; a igual cobertura, la más corta
      if (cob > mejor.cob + 1e-9 || (Math.abs(cob - mejor.cob) <= 1e-9 && n < mejor.n)) mejor = { cob, n, ventana };
    }
  }
  return mejor.ventana;
}
function revisarPunto(punto, frasesOriginal, datos, perfil) {
  const fuente = fuenteDe(punto, frasesOriginal);
  if (!fuente) return [];
  const enDatos = new Set(datos.map(normal));
  return INST.ClyarCalidad.revisar(fuente, punto, perfil).problemas.filter((p) => {
    if (!p.grave) return false;
    if (p.tipo !== 'datos_perdidos') return true;
    return INST.ClyarMock.cobertura(fuente, punto).faltan.some((e) => ![...enDatos].some((d) => d.includes(normal(e))));
  });
}

const tokens = (s) => (String(s).toLowerCase().match(/[\p{L}]+|\d+/gu) || []);
const contarPalabras = (s) => String(s).split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;
const VACIAS = new Set('para pero porque como cuando donde desde hasta entre sobre tras según durante mientras aunque este esta estos estas ese esa esos esas aquel aquella todo todos toda todas otro otra otros otras sido había habían están está tiene tienen hace hacer puede pueden también además muy más menos solo sólo cada unos unas'.split(' '));
const contenido = (s) => new Set(tokens(s).filter((w) => w.length >= 4 && !VACIAS.has(w)));
function solapamiento(a, b) {
  const A = contenido(a);
  const B = contenido(b);
  if (!A.size || !B.size) return 0;
  let comunes = 0;
  for (const w of A) if (B.has(w)) comunes++;
  return comunes / Math.min(A.size, B.size);
}

// Conectores que dejan la frase sin su principal si se lee sola.
//  - Siempre dependientes: «Pues…», «De ahí que…», «Por lo que…», «Lo que…», «Sino…», «Mientras que…».
//  - «Aunque / Porque / Ya que / Puesto que / Dado que» al principio solo dependen de la anterior
//    si la frase no trae su propia principal tras una coma («Aunque nunca pensó en dejarlo, sí dudó…»
//    es una frase completa).
const SIEMPRE_DEP = /^[«"“]?(pues|de ahí que|por lo que|lo que|lo cual|sino|mientras que)(?![\p{L}])/iu;
const DEP_SIN_PRINCIPAL = /^[«"“]?(aunque|porque|ya que|puesto que|dado que)(?![\p{L}])/iu;
const conectorSuelto = (p) => SIEMPRE_DEP.test(p) || (DEP_SIN_PRINCIPAL.test(p) && !p.includes(','));
// Anáforas (informativo): «Esto…», «Su padre…», «Él…»
const ANAFORA = /^[«"“]?(esto|esta|este|estos|estas|eso|esa|ese|dicho|dicha|él|ella|ellos|ellas|su|sus)(?![\p{L}])/iu;

const tipoDe = (archivo) => (/_(deportes|general|reportaje)_/.test(archivo) ? 'noticia' : /_wiki_/.test(archivo) ? 'wiki' : 'otros');

function corpus() {
  const dir = path.join(RAIZ, 'tests', 'corpus');
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.txt'))
    .sort()
    .map((f) => conApartados({ id: f.slice(0, 2), archivo: f, tipo: tipoDe(f), texto: fs.readFileSync(path.join(dir, f), 'utf8').trim() }))
    .concat([demo('D1', 'demo/articulo.html')]);
}

// (0.4.9) Un texto con líneas «## Título» tiene apartados: se manda como lo manda el panel (cada
// párrafo con el índice de su apartado) y se mide sin los títulos
function conApartados(t) {
  const lineas = t.texto.split(/\n+/);
  if (!lineas.some((l) => /^#{1,6}\s/.test(l))) return t;
  const entrada = [];
  let ap = null;
  let n = -1;
  for (const l of lineas) {
    if (/^#{1,6}\s/.test(l)) ap = ++n;
    else if (l.trim()) entrada.push({ texto: l.trim(), apartado: ap });
  }
  return { ...t, entrada, apartados: n + 1, texto: entrada.map((e) => e.texto).join('\n') };
}

// La noticia de la demo, con los mismos bloques que toma la página (p, li, blockquote de más de 60
// caracteres): las noticias del corpus son de 3-4 frases y casi todas reciben «Este texto ya es corto»
function demo(id, archivo) {
  const html = leer(archivo);
  const bloques = [];
  for (const m of html.matchAll(/<(p|li|blockquote|dd)\b[^>]*>([\s\S]*?)<\/\1>/g)) {
    const t = m[2].replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
    if (t.length > 60) bloques.push(m[1] === 'li' ? { texto: t, lista: true } : t);
  }
  // texto: como lo manda el panel (los elementos de lista, marcados); plano: para las medidas
  return { id, archivo, tipo: 'noticia', entrada: bloques, texto: bloques.map((b) => (typeof b === 'string' ? b : b.texto)).join('\n') };
}

const textoPunto = (p) => (typeof p === 'string' ? p : p && p.texto) || '';

// (0.4.9) Restos de referencias y notas («Consultado el…», «↑», «[1]», «[editar]», «Archivado desde»)
const CITA = /Consultado el|Archivado desde|↑|\[\d+\]|\[editar\]/;
// (0.4.9) Frase que acaba en una abreviatura o en una inicial sola: posible corte en mal sitio
// («… del Real Madrid C.»). Algunas son finales de frase de verdad («la vitamina C.»): se listan.
const CORTE_ABREV = /(^|[^\p{L}])(Sr|Sra|Srta|Dr|Dra|Dña|Ud|Uds|Vd|art|pág|págs|vol|aprox|núm|cap|fig|tel|ej|p|\p{Lu})\.$/u;

// ------------------------------------------------------------- medir
function medirUno(t, r, perfil, tope) {
  const corto = !!(r && r.corto);
  const idea = (r && r.idea) || '';
  const puntos = ((r && r.puntos) || []).map(textoPunto);
  const salida = [idea, ...puntos].filter(Boolean).join('\n');
  const original = new Set(tokens(t.texto));
  const anadidas = tokens(salida).filter((w) => !original.has(w));
  const cob = cobertura(t.texto, salida);
  const cobD = cobertura(t.texto, [salida, ...((r && r.datos) || [])].join(' '));
  const fo = frasesNLP(t.texto);
  const datos = (r && r.datos) || [];
  const graves = [idea, ...puntos].filter(Boolean).flatMap((p) => revisarPunto(p, fo, datos, perfil));
  const largos = puntos.map(contarPalabras);
  return {
    corto,
    puntos: puntos.length,
    ideaRepetida: puntos.some((p) => solapamiento(idea, p) >= 0.6),
    conectores: puntos.filter(conectorSuelto).length + (conectorSuelto(idea) ? 1 : 0),
    anaforas: puntos.filter((p) => ANAFORA.test(p)).length,
    dentro: largos.filter((n) => n <= tope).length,
    sobreTecho: largos.filter((n) => n > TECHO).length + (contarPalabras(idea) > TECHO ? 1 : 0),
    palabrasPunto: largos,
    ideaPalabras: contarPalabras(idea),
    cobP: cob.presentes,
    cobT: cob.total,
    cobDP: cobD.presentes,
    graves,
    anadidas,
    // (0.4.9) puntos en el orden del texto y apartados de los que salen (solo con apartados)
    conOrigen: !!(r && r.origen),
    enOrden: !!(r && r.origen && r.origen.puntos.every((p, i, a) => i === 0 || a[i - 1] <= p)),
    apartadosTexto: t.apartados || 0,
    apartadosPuntos: t.apartados && r && r.origen ? new Set(r.origen.puntos.map((p) => t.entrada[p].apartado)).size : 0,
    citas: [idea, ...puntos].filter((p) => CITA.test(p)).length,
    cortes: [idea, ...puntos].filter((p) => CORTE_ABREV.test(p.trim())),
    salida: { idea, puntos, datos: (r && r.datos) || [] }
  };
}

async function ejecutar(conf, textos) {
  const ctx = nuevoContexto(conf.scripts);
  const topes = (ctx.ClyarConfig && ctx.ClyarConfig.resumen && ctx.ClyarConfig.resumen.perfiles) || null;
  const out = {};
  for (const perfil of PERFILES) {
    const tope = (topes && topes[perfil] && topes[perfil].maxPalabras) || TOPES_PLAN[perfil];
    out[perfil] = [];
    for (const t of textos) {
      const r = await conf.resumir(ctx, t, perfil);
      out[perfil].push({ id: t.id, tipo: t.tipo, ...medirUno(t, r, perfil, tope), tope });
    }
  }
  return out;
}

// ------------------------------------------------------------- tablas
const pct = (a, b) => (b ? ((100 * a) / b).toFixed(1) : '—');
const sumar = (xs, f) => xs.reduce((a, x) => a + f(x), 0);

function agregar(filas, perfil, base) {
  const con = filas.filter((f) => !f.corto);
  const grupo = (tipo) => {
    const g = con.filter((f) => f.tipo === tipo);
    return pct(sumar(g, (f) => f.dentro), sumar(g, (f) => f.puntos));
  };
  // La cobertura solo se compara en los textos que se resumen: con «Este texto ya es corto» se lee el
  // texto entero y no se pierde nada
  const resumidos = filas.map((f, i) => [f, base ? base[i] : null]).filter(([f]) => !f.corto);
  const peores = base ? resumidos.filter(([f, b]) => f.cobP < b.cobP).map(([f]) => f.id) : [];
  return {
    'Textos resumidos': String(con.length),
    '«Ya es corto»': String(filas.length - con.length),
    'Puntos (media)': (sumar(con, (f) => f.puntos) / Math.max(1, con.length)).toFixed(1),
    'TDAH ≠ 3 puntos': perfil === 'tdah' ? String(con.filter((f) => f.puntos !== 3).length) : '—',
    'Idea repetida': String(con.filter((f) => f.ideaRepetida).length),
    'Conector suelto': String(sumar(con, (f) => f.conectores)),
    'Anáforas (info)': String(sumar(con, (f) => f.anaforas)),
    '% en tope · noticias': grupo('noticia'),
    '% en tope · wiki': grupo('wiki'),
    '% en tope · otros': grupo('otros'),
    '> 30 palabras': String(sumar(con, (f) => f.sobreTecho)),
    'Cobertura %': pct(sumar(con, (f) => f.cobP), sumar(con, (f) => f.cobT)),
    'Cobertura 0.4.6 %': base ? pct(sumar(resumidos, ([, b]) => b.cobP), sumar(resumidos, ([, b]) => b.cobT)) : '—',
    'Cob. con datos %': pct(sumar(con, (f) => f.cobDP), sumar(con, (f) => f.cobT)),
    'Cob. con datos 0.4.6 %': base ? pct(sumar(resumidos, ([, b]) => b.cobDP), sumar(resumidos, ([, b]) => b.cobT)) : '—',
    'Peor cobertura que 0.4.6': peores.length ? peores.join(', ') : '0',
    'Graves revisar()': String(sumar(filas, (f) => f.graves.length)),
    'Palabras añadidas': String(sumar(filas, (f) => f.anadidas.length)),
    // (0.4.9) Solo tiene sentido en el código actual (la 0.4.6 no da el origen de los puntos)
    'Puntos en orden': con.some((f) => f.conOrigen) ? `${con.filter((f) => f.enOrden).length}/${con.length}` : '—',
    'Puntos de ≥ 3 apartados': con.some((f) => f.conOrigen) ? `${con.filter((f) => f.apartadosTexto >= 3 && f.apartadosPuntos >= 3).length}/${con.filter((f) => f.apartadosTexto >= 3).length}` : '—',
    'Citas o notas': String(sumar(con, (f) => f.citas)),
    'Cortes en abreviatura': String(sumar(con, (f) => f.cortes.length))
  };
}

// ------------------------------------------------------------- resumen completo (0.4.9)
// Cada texto con el resumen completo del código actual: apartados principales cubiertos (los de
// ≥ 3 frases), orden, anáforas sin su anterior, palabras que no están en su párrafo, graves de
// revisar() frente a las frases del original, citas, cortes en abreviatura y longitud.
const ANAFORA_C = /^[«"“]?(esto|esta|este|estos|estas|eso|esa|ese|dicho|dicha|él|ella|ellos|ellas|su|sus|aquel|aquella)(?![\p{L}])/iu;
function medirCompleto(t, r, perfil) {
  const entrada = t.entrada || t.texto.split(/\n+/).filter((l) => l.trim()).map((texto) => ({ texto }));
  const parrafo = (p) => (typeof entrada[p] === 'string' ? entrada[p] : entrada[p].texto);
  if (!r || r.corto) return { corto: true };
  // apartados principales del texto (sin títulos: no se mide la cobertura)
  let principales = null;
  if (t.apartados) {
    const n = new Map();
    entrada.forEach((e) => n.set(e.apartado ?? -1, (n.get(e.apartado ?? -1) || 0) + frasesNLP(e.texto).length));
    principales = [...n].filter(([, k]) => k >= 3).map(([a]) => a);
  }
  const cubiertos = new Set(r.apartados.map((a) => a.apartado));
  const frases = r.apartados.flatMap((a) => a.frases.map((f, j) => ({ ...f, ant: j > 0 ? a.frases[j - 1] : null })));
  const ps = frases.map((f) => f.p);
  const fo = frasesNLP(t.texto);
  const anadidas = frases.flatMap((f) => {
    const orig = new Set(tokens(parrafo(f.p)));
    return tokens(f.texto).filter((w) => !orig.has(w));
  });
  const textos = [r.idea, ...frases.map((f) => f.texto)];
  // (0.4.11) Un dato quitado de una frase no se pierde si sale en otra del resumen («El Niño», «Tudela»)
  const queda = [...r.datos, textos.join('\n')];
  return {
    corto: false,
    principales: principales ? principales.length : 0,
    cubiertos: principales ? principales.filter((a) => cubiertos.has(a)).length : 0,
    enOrden: ps.every((p, i) => i === 0 || ps[i - 1] <= p),
    anaforas: frases.filter((f) => ANAFORA_C.test(f.texto) && !(f.ant && f.ant.p === f.p)).length,
    anadidas,
    graves: textos.flatMap((p) => revisarPunto(p, fo, queda, perfil)),
    citas: textos.filter((p) => CITA.test(p)).length,
    cortes: textos.filter((p) => CORTE_ABREV.test(p.trim())),
    pct: (100 * r.palabras.resumen) / r.palabras.original,
    minutos: r.minutos,
    apartados: r.apartados.length
  };
}
function agregarCompleto(filas) {
  const con = filas.filter((f) => !f.corto);
  const conAp = con.filter((f) => f.principales);
  const pcts = con.map((f) => f.pct);
  return {
    'Textos resumidos': String(con.length),
    '«Ya es corto»': String(filas.length - con.length),
    'Apartados principales cubiertos': conAp.length ? `${sumar(conAp, (f) => f.cubiertos)}/${sumar(conAp, (f) => f.principales)}` : '—',
    'En orden': `${con.filter((f) => f.enOrden).length}/${con.length}`,
    'Anáforas sin su anterior': String(sumar(con, (f) => f.anaforas)),
    'Palabras añadidas': String(sumar(con, (f) => f.anadidas.length)),
    'Graves revisar()': String(sumar(con, (f) => f.graves.length)),
    'Citas o notas': String(sumar(con, (f) => f.citas)),
    'Cortes en abreviatura': String(sumar(con, (f) => f.cortes.length)),
    'Longitud media %': (sumar(con, (f) => f.pct) / Math.max(1, con.length)).toFixed(1),
    'Longitud mín.-máx. %': pcts.length ? `${Math.min(...pcts).toFixed(1)}-${Math.max(...pcts).toFixed(1)}` : '—',
    'En 10-30 %': `${pcts.filter((p) => p >= 10 && p <= 30).length}/${con.length}`
  };
}

function tablaMd(titulo, filas) {
  const cab = ['Configuración', 'Perfil', ...Object.keys(filas[0].a)];
  return [
    `### ${titulo}`,
    '',
    `| ${cab.join(' | ')} |`,
    `|${cab.map(() => '---').join('|')}|`,
    ...filas.map(({ c, perfil, a }) => `| ${[c.nombre, perfil, ...Object.values(a)].join(' | ')} |`),
    ''
  ].join('\n');
}

async function main() {
  const args = process.argv.slice(2);
  const valor = (k) => {
    const i = args.indexOf(k);
    return i >= 0 ? args[i + 1] : null;
  };
  const solo = valor('--solo') ? valor('--solo').split(',') : null;
  const confs = CONFIGURACIONES.filter((c) => !solo || solo.includes(c.id) || c.id === 'base046');
  const textos = corpus();
  const resultados = [];
  for (const c of confs) resultados.push({ c, r: await ejecutar(c, textos) });
  const base = resultados.find((x) => x.c.id === 'base046');

  const filas = [];
  for (const { c, r } of resultados) {
    if (solo && !solo.includes(c.id)) continue;
    for (const perfil of PERFILES) filas.push({ c, perfil, a: agregar(r[perfil], perfil, base && base.r[perfil]) });
  }
  console.log(`\n== Resumen por perfil · ${textos.length} textos (noticias y reportajes: ${textos.filter((t) => t.tipo === 'noticia').length}, Wikipedia: ${textos.filter((t) => t.tipo === 'wiki').length}, otros: ${textos.filter((t) => t.tipo === 'otros').length})`);
  console.table(Object.fromEntries(filas.map(({ c, perfil, a }) => [`${c.id}·${perfil}`, a])));

  // (0.4.9) Resumen completo, solo con el código actual
  const actual = CONFIGURACIONES.find((c) => c.id === 'actual');
  const ctxC = nuevoContexto(actual.scripts);
  const filasC = [];
  const detalleC = {};
  for (const perfil of PERFILES) {
    const medidas = [];
    for (const t of textos) {
      const r = (await ctxC.ClyarMotor.resumirCompleto(t.entrada || t.texto, { perfil })).resultado;
      const m = medirCompleto(t, r, perfil);
      medidas.push(m);
      if (!m.corto) detalleC[`${perfil}·${t.id}`] = m;
    }
    filasC.push({ c: actual, perfil, a: agregarCompleto(medidas) });
  }
  console.log('\n== Resumen completo (código actual)');
  console.table(Object.fromEntries(filasC.map(({ perfil, a }) => [perfil, a])));
  const avisos = Object.entries(detalleC).filter(([, m]) => m.cortes.length || m.anadidas.length || m.graves.length || m.anaforas || m.citas);
  for (const [k, m] of avisos) console.log(`  ${k}: cortes ${m.cortes.join(' / ')} · añadidas ${m.anadidas.join(' ')} · graves ${m.graves.map((g) => g.tipo).join(', ')} · anáforas ${m.anaforas} · citas ${m.citas}`);
  for (const { c, r } of resultados.filter((x) => x.c.id === 'actual'))
    for (const perfil of PERFILES) for (const f of r[perfil]) if (f.cortes && f.cortes.length) console.log(`  corto ${perfil}·${f.id}: posible corte: ${f.cortes.join(' / ')}`);

  // Detalle de lo que falla en la configuración actual
  const act = resultados.find((x) => x.c.id === 'actual');
  if (act && args.includes('--fallos')) {
    for (const perfil of PERFILES) {
      for (const f of act.r[perfil]) {
        const motivos = [];
        if (f.graves.length) motivos.push('graves: ' + f.graves.map((g) => g.tipo).join(', '));
        if (f.anadidas.length) motivos.push('añadidas: ' + f.anadidas.join(' '));
        if (f.conectores) motivos.push('conector suelto');
        if (!f.corto && f.ideaRepetida) motivos.push('idea repetida');
        if (motivos.length) console.log(`  ${perfil} ${f.id}: ${motivos.join(' · ')}`);
      }
    }
  }

  const detalle = valor('--detalle');
  if (detalle) {
    for (const id of detalle.split(',')) {
      const t = textos.find((x) => x.id === id.padStart(2, '0'));
      if (!t) continue;
      console.log(`\n================ ${t.archivo}`);
      for (const { c, r } of resultados) {
        for (const perfil of PERFILES) {
          const f = r[perfil].find((x) => x.id === t.id);
          console.log(`\n--- ${c.nombre} · ${perfil}${f.corto ? ' · «Este texto ya es corto»' : ''}`);
          console.log(`IDEA (${f.ideaPalabras}): ${f.salida.idea}`);
          f.salida.puntos.forEach((p, i) => console.log(`  ${i + 1} (${f.palabrasPunto[i]}): ${p}`));
          if (f.salida.datos.length) console.log(`  datos: ${f.salida.datos.join(' | ')}`);
        }
      }
    }
  }

  if (args.includes('--md')) {
    const destino = path.join(RAIZ, 'tests', 'RESUMEN.md');
    const cab = [
      '# CLYAR · Criterios del resumen por perfil',
      '',
      'Generado por `node tests/resumen.js --md`. No editar a mano: se reescribe en cada ejecución.',
      '',
      `- Corpus: ${textos.length} textos de \`tests/corpus/\` (ver \`tests/corpus/FUENTES.md\`). «Noticias» = noticias y reportajes (\`deportes_\`, \`general_\`, \`reportaje_\`).`,
      `- Topes de palabras por punto: Lectura Fácil ${TOPES_PLAN.lectura}, Dislexia ${TOPES_PLAN.dislexia}, Foco TDAH ${TOPES_PLAN.tdah}; techo de ${TECHO} en todos; desde la 0.4.8, si salen menos puntos que el mínimo del perfil, los puntos se eligen con el techo ampliado de 45 (la columna «> 30 palabras» los cuenta).`,
      '- «Idea repetida»: un punto comparte ≥ 60 % de las palabras de contenido de la idea.',
      '- «Conector suelto»: el punto empieza por «Pues», «De ahí que», «Por lo que», «Lo que», «Sino», «Mientras que», o por «Aunque / Porque / Ya que / Puesto que / Dado que» sin principal tras una coma.',
      '- «Graves revisar()»: cada punto y la idea frente a su trozo del original (1-3 frases seguidas); un dato que falta no cuenta si está en «Datos importantes».',
      '- «Palabras añadidas»: palabras del resumen que no están en el original (un resumen extractivo debe dar 0).',
      '- (0.4.9) «Puntos en orden»: textos resumidos cuyos puntos van en el orden del texto. «Puntos de ≥ 3 apartados»: de los textos con 3 o más apartados (líneas «## Título» en el corpus), cuántos tienen puntos de al menos 3 apartados distintos.',
      '- La cobertura de cifras y nombres («Cobertura»: solo idea y puntos; «Cob. con datos»: además «Datos importantes», como la nota «Se conservan X de Y» del panel) se mide siempre con las entidades de la 0.4.6 y solo en los textos que se resumen; «Cobertura 0.4.6 %» es la de la 0.4.6 en esos mismos textos.',
      '- (0.4.9) «Citas o notas»: idea o puntos con «Consultado el», «Archivado desde», «↑», «[1]» o «[editar]». «Cortes en abreviatura»: idea o puntos que acaban en una abreviatura («Sr.», «art.», «p.») o una inicial sola («C.»); algunas son finales de verdad.',
      '- (0.4.9) Resumen completo (`ClyarResumen.resumirCompleto`, solo el código actual): «Apartados principales cubiertos» = apartados con ≥ 3 frases que tienen párrafo en el resumen (textos con «## Título»); «Anáforas sin su anterior» = frases que empiezan por «Este», «Su», «Él»… sin la frase anterior de su párrafo delante; «Palabras añadidas» = palabras de una frase que no están en su párrafo; «Graves revisar()» = idea y cada frase frente al original; longitud = palabras del resumen (idea + apartados) / palabras del texto.',
      ''
    ];
    fs.writeFileSync(destino, [...cab, tablaMd('Resumen (idea + puntos) por perfil', filas), tablaMd('Resumen completo por perfil', filasC)].join('\n'), 'utf8');
    console.log('\nEscrito', path.relative(RAIZ, destino));
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
