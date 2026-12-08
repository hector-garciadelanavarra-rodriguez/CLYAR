// CLYAR - resumen por perfil (0.4.7). Lo usa lib/motor.js para «Resumir selección», «Resumir toda
// la página», los archivos y el historial.
//
// Resumen EXTRACTIVO: la idea y los puntos son frases copiadas del original, nunca frases nuevas.
//  1. El texto llega por párrafos (un array o un texto con un párrafo por línea): una frase nunca se
//     pega a la del párrafo siguiente.
//  2. Cada frase se puntúa como en la 0.4.6 (TextRank + posición + datos) y además cuenta menos si
//     es larga para el perfil o no tiene verbo conjugado. Las de más de «techo» palabras y las
//     preguntas y las frases en mayúsculas no entran.
//  3. MMR (Carbonell y Goldstein, 1998) elige la idea y los puntos JUNTOS, así la idea no se repite.
//     La idea es la elegida con más valor que tiene verbo conjugado (ClyarNLP) y no empieza
//     remitiendo a la frase anterior («Su padre…», «Esto…»).
//  4. Una frase que empieza por un conector que necesita la anterior («Pues…», «De ahí que…»,
//     «Aunque…» sin su principal) entra con la anterior si cabe; si no, se descarta.
//  5. Si el texto tiene tan pocas frases que el resumen sería casi el texto entero: { corto: true }.
// Configuración: ClyarConfig.resumen (lib/config.js).
(function () {
  'use strict';
  const M = () => globalThis.ClyarMock;
  const N = () => globalThis.ClyarNLP;
  const POR_DEFECTO = { perfiles: { lectura: { min: 3, max: 5, maxPalabras: 18 } }, proporcion: 0.3, techo: 30 };
  const C = () => (globalThis.ClyarConfig && globalThis.ClyarConfig.resumen) || POR_DEFECTO;

  // Conectores que se pueden quitar del principio sin que la frase deje de tener sentido
  const QUITABLES = /^(?:(?:además|asimismo|también|sin embargo|no obstante|por ello|por eso|por tanto|por lo tanto),?|así,)\s+/iu;
  // La frase solo se entiende con la anterior
  const SIEMPRE_DEP = /^[«"“]?(?:pues|de ahí que|por lo que|lo que|lo cual|sino|mientras que)(?![\p{L}])/iu;
  // «Aunque / Porque / Ya que…» al principio: depende de la anterior solo si no trae su propia
  // principal tras una coma («Aunque nunca pensó en dejarlo, sí dudó…» es una frase completa)
  const DEP_SIN_PRINCIPAL = /^[«"“]?(?:aunque|porque|ya que|puesto que|dado que)(?![\p{L}])/iu;
  // Se refiere a algo de la frase anterior («Esto…», «Su padre…»): mejor con ella, pero se entiende
  const ANAFORA = /^[«"“]?(?:esto|esta|este|estos|estas|eso|esa|ese|dicho|dicha|él|ella|ellos|ellas|su|sus)(?![\p{L}])/iu;

  // Frase escrita casi toda en mayúsculas («APLICA EL CUPÓN…»): botones y avisos, no texto del artículo
  function enMayusculas(s) {
    const letras = s.match(/\p{L}/gu) || [];
    return letras.length >= 12 && (s.match(/\p{Lu}/gu) || []).length / letras.length > 0.6;
  }
  const contarPalabras = (s) => s.split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;
  const necesitaAnterior = (s) => SIEMPRE_DEP.test(s) || (DEP_SIN_PRINCIPAL.test(s) && !s.includes(','));

  // Frase tal cual se muestra: sin el conector inicial que sobra, con mayúscula y punto final.
  // Solo quita: no añade palabras.
  function paraMostrar(s) {
    let t = s.replace(QUITABLES, '');
    const k = t.search(/\p{L}/u);
    if (k >= 0) t = t.slice(0, k) + t.charAt(k).toUpperCase() + t.slice(k + 1);
    if (!/[.!?…»"”)]$/u.test(t)) t += '.';
    return t;
  }

  function silabasMedias(s) {
    const ps = N().palabras(s);
    if (!ps.length) return 0;
    return ps.reduce((a, p) => a + N().silabas(p), 0) / ps.length;
  }

  function perfilDe(opciones) {
    const ps = C().perfiles;
    const id = opciones && ps[opciones.perfil] ? opciones.perfil : 'lectura';
    return { id, ...(ps[id] || POR_DEFECTO.perfiles.lectura) };
  }

  function parrafosDe(entrada) {
    const lista = Array.isArray(entrada) ? entrada : String(entrada || '').split(/\n+/);
    return lista.map((p) => String(p).replace(/\s+/g, ' ').trim());
  }

  // Cuántos puntos da el perfil para un texto de «n» frases
  function cuantosPuntos(perfil, n) {
    return Math.max(perfil.min, Math.min(perfil.max, Math.round(n * C().proporcion)));
  }

  function puntuar(frases, perfil) {
    const bolsas = frases.map((f) => M().bolsa(f.s));
    const tr = M().textRankPorBloques(bolsas);
    const ents = frases.map((f) => M().entidades(f.s).length);
    const maxEnt = Math.max(1, ...ents);
    frases.forEach((f, i) => {
      f.bolsa = bolsas[i];
      f.palabras = contarPalabras(f.s);
      f.verbo = N().verboConjugado(f.s);
      const exceso = Math.max(0, f.palabras - perfil.maxPalabras) / perfil.maxPalabras;
      f.score =
        0.6 * tr[i] +
        0.2 * (i === 0 ? 1 : i < 3 ? 0.5 : 0) +
        0.2 * (ents[i] / maxEnt) -
        (f.palabras < 6 ? 0.3 : 0) -
        (f.verbo === 'no' ? 0.3 : 0) -
        0.3 * Math.min(1, exceso);
      // Dislexia: desempate por palabras más cortas (sílabas). Es un ajuste muy pequeño: solo decide
      // entre frases que valen casi lo mismo.
      if (perfil.desempate === 'silabas') f.score -= 0.01 * silabasMedias(f.s);
    });
  }

  // MMR: valor de la frase menos su parecido con lo ya elegido
  function valorMMR(c, elegidas, lambda = 0.7) {
    const red = elegidas.length ? Math.max(...elegidas.map((e) => M().coseno(c.bolsa, e.bolsa))) : 0;
    return lambda * c.score - (1 - lambda) * red;
  }

  function elegir(frases, candidatas, objetivo, maximo) {
    const elegidas = [];
    const dentro = new Set();
    const resto = [...candidatas];
    const meter = (f) => {
      elegidas.push(f);
      dentro.add(f.i);
    };
    while (elegidas.length < objetivo && resto.length) {
      let k = 0;
      let mejor = -Infinity;
      resto.forEach((c, j) => {
        const v = valorMMR(c, elegidas);
        if (v > mejor) {
          mejor = v;
          k = j;
        }
      });
      const c = resto.splice(k, 1)[0];
      const ant = c.i > 0 ? frases[c.i - 1] : null;
      const anteriorCandidata = ant && candidatas.includes(ant);
      if (necesitaAnterior(c.s) && !(ant && dentro.has(ant.i))) {
        // Con la anterior si caben las dos; si no, fuera
        if (anteriorCandidata && elegidas.length + 2 <= maximo) {
          meter(ant);
          meter(c);
          const r = resto.indexOf(ant);
          if (r >= 0) resto.splice(r, 1);
        }
        continue;
      }
      if (ANAFORA.test(c.s) && ant && !dentro.has(ant.i) && anteriorCandidata && elegidas.length + 2 <= maximo) {
        meter(ant);
        const r = resto.indexOf(ant);
        if (r >= 0) resto.splice(r, 1);
      }
      meter(c);
    }
    return elegidas;
  }

  // entrada: array de párrafos o texto con un párrafo por línea
  // opciones: { perfil: 'lectura' | 'dislexia' | 'tdah', max? }
  // → { idea, puntos: [texto], datos: [texto], origen: { idea, puntos: [nº de párrafo] }, perfil, corto }
  function resumir(entrada, opciones = {}) {
    const perfil = perfilDe(opciones);
    const parrafos = parrafosDe(entrada);
    const frases = [];
    parrafos.forEach((p, k) => {
      if (!p) return;
      for (const s of N().frases(p)) frases.push({ s, p: k, i: frases.length });
    });
    const vacio = { idea: '', puntos: [], datos: [], origen: { idea: null, puntos: [] }, perfil: perfil.id, corto: true };
    if (!frases.length) return vacio;

    const n = opciones.max ? Math.min(opciones.max, perfil.max) : cuantosPuntos(perfil, frases.length);
    // Tan pocas frases que el resumen sería casi el texto: mejor leerlo entero
    if (frases.length <= n + 1) return vacio;

    puntuar(frases, perfil);
    const techo = C().techo;
    const candidatas = frases.filter((f) => f.palabras <= techo && !/\?[»"”]?$/u.test(f.s) && !enMayusculas(f.s));
    const elegidas = elegir(frases, candidatas, n + 1, perfil.max + 1);
    if (!elegidas.length) return { ...vacio, corto: false };

    // La idea: la de más valor que se entiende sola (verbo conjugado y sin remitir a la anterior);
    // si ninguna lo cumple, la de más valor con verbo; si tampoco, la de más valor
    const porValor = [...elegidas].sort((a, b) => b.score - a.score);
    const sola = (f) => !ANAFORA.test(f.s) && !necesitaAnterior(f.s);
    // Si ninguna tiene verbo seguro (el detector es prudente: «concluye» sale como duda), se prefiere
    // la del primer párrafo (la entradilla de una noticia) a un dato suelto como «Rodri (1.170 puntos)»
    const entradilla = porValor.find((f) => f.p === elegidas.reduce((m, e) => Math.min(m, e.p), Infinity) && f.verbo !== 'no' && sola(f));
    const idea =
      porValor.find((f) => f.verbo === 'si' && sola(f)) || entradilla || porValor.find((f) => f.verbo === 'si') || porValor[0];
    const puntos = elegidas.filter((f) => f !== idea).sort((a, b) => a.i - b.i);

    const textoIdea = paraMostrar(idea.s);
    const textosPuntos = puntos.map((f) => paraMostrar(f.s));
    const todo = parrafos.join('\n');
    const cob = M().cobertura(todo, [textoIdea, ...textosPuntos].join(' '));
    const datos = [...cob.faltan, ...M().entidades(todo).filter((e) => !cob.faltan.includes(e))].slice(0, 12);
    return {
      idea: textoIdea,
      puntos: textosPuntos,
      datos,
      origen: { idea: idea.p, puntos: puntos.map((f) => f.p) },
      perfil: perfil.id,
      corto: false
    };
  }

  globalThis.ClyarResumen = { resumir, cuantosPuntos, necesitaAnterior, paraMostrar };
})();
