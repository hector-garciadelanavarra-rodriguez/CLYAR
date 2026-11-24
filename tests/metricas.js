// CLYAR - métricas de evaluación (sirven en Node y en el navegador).
// Miden la salida de cualquier motor con el MISMO instrumento, para comparar configuraciones.
// Si están cargados ClyarNLP (lib/nlp.js) o ClyarCalidad (lib/calidad.js), se usan para las
// métricas que los necesitan (verbos, INFLESZ, problemas); si no, esas métricas salen como null.
(function () {
  'use strict';

  // Frases: corta tras . ! ? … (como Mock.frases) y también en los saltos de línea
  function frasesDe(texto) {
    if (globalThis.ClyarNLP) return globalThis.ClyarNLP.frases(texto); // mismo troceo que el revisor
    return String(texto)
      .split(/\n+/)
      .flatMap((linea) => linea.replace(/\s+/g, ' ').split(/(?<=[.!?…]["»”)]?)\s+(?=[«"“¿¡\p{Lu}\d])/u))
      .map((s) => s.trim())
      .filter((s) => /[\p{L}\d]/u.test(s));
  }

  // Palabras de una frase (se ignoran signos sueltos como «-» o «—»)
  function palabrasDe(frase) {
    return frase.split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w));
  }

  const primera = (f) => (palabrasDe(f)[0] || '').toLowerCase().replace(/[^\p{L}\d]/gu, '');

  // Número de veces que 3 o más frases seguidas empiezan por la misma palabra
  function iniciosRepetidos(fs) {
    let rachas = 0;
    let racha = 1;
    for (let i = 1; i < fs.length; i++) {
      if (primera(fs[i]) && primera(fs[i]) === primera(fs[i - 1])) {
        racha++;
        if (racha === 3) rachas++;
      } else racha = 1;
    }
    return rachas;
  }

  // Mide una salida frente a su original.
  //   h.cobertura(original, salida) -> { total, presentes }   (obligatorio)
  //   h.nlp, h.calidad                                          (opcionales)
  function medir(original, salida, h) {
    const fs = frasesDe(salida);
    const longitudes = fs.map((f) => palabrasDe(f).length);
    const n = fs.length;
    const total = longitudes.reduce((a, b) => a + b, 0);
    const cob = h.cobertura(original, salida);
    const r = {
      frases: n,
      palabrasMedia: n ? total / n : 0,
      pctCortas: n ? (100 * longitudes.filter((l) => l < 6).length) / n : 0,
      iniciosRepetidos: iniciosRepetidos(fs),
      cobPresentes: cob.presentes,
      cobTotal: cob.total,
      sinVerbo: null,
      sospechosas: null,
      verbosRepetidos: null,
      infleszAntes: null,
      infleszDespues: null,
      problemas: null
    };
    if (h.nlp && h.nlp.verboConjugado) {
      // Solo cuentan las frases que ha creado el adaptado: una frase sin verbo copiada tal cual
      // del original (un rótulo de ficha, por ejemplo) no la ha estropeado el motor.
      const deOriginal = new Set(h.nlp.frases(original));
      const cuerpo = fs.filter((f) => !h.nlp.esTitulo(f) && !deOriginal.has(f));
      const v = cuerpo.map((f) => h.nlp.verboConjugado(f));
      r.sinVerbo = v.filter((x) => x === 'no').length;
      r.sospechosas = v.filter((x) => x === 'duda').length;
      r.frasesSinVerbo = cuerpo.filter((f, i) => v[i] === 'no');
      r.frasesDuda = cuerpo.filter((f, i) => v[i] === 'duda');
    }
    if (h.nlp && h.nlp.verbosRepetidos) r.verbosRepetidos = h.nlp.verbosRepetidos(fs);
    if (h.nlp && h.nlp.inflesz) {
      r.infleszAntes = h.nlp.inflesz(original).valor;
      r.infleszDespues = h.nlp.inflesz(salida).valor;
    }
    if (h.calidad && h.calidad.revisar) r.problemas = h.calidad.revisar(original, salida, 'lectura').problemas;
    return r;
  }

  globalThis.ClyarMetricas = { frasesDe, palabrasDe, iniciosRepetidos, medir };
})();
