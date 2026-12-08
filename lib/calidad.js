// CLYAR - revisor automático de calidad de un texto adaptado (Lectura Fácil o resumen).
//   revisar(original, adaptado, perfil) -> { ok, problemas: [{ tipo, grave, detalle, frase? }] }
//   reparar(original, adaptado)          -> { texto, cambios: [] }   (reglas fijas)
// Revisa la salida del motor de CLYAR frente al texto original.
// Necesita lib/config.js, lib/nlp.js y lib/mock.js (para la cobertura de datos).
(function () {
  'use strict';
  const C = () => globalThis.ClyarConfig;
  const N = () => globalThis.ClyarNLP;
  const M = () => globalThis.ClyarMock;

  // --------------------------------------------- relaciones entre ideas (conectores)
  // Si el original expresa una de estas relaciones, el adaptado también debe expresarla.
  //   original: marcas que la indican en el texto de partida
  //   sencillo: formas sencillas que la mantienen en el adaptado
  const RELACIONES = {
    temporal: {
      original: /\b(?:tras|después de|antes de|cuando|mientras|una vez que|hasta que|desde que)\b/i,
      // el pretérito perfecto ("ha recibido") ya indica que algo pasó antes
      sencillo: /\b(?:tras|después|antes|cuando|mientras|luego|primero|desde|hasta|al final|entonces)\b|\b(?:ha|han|había|habían|he|hemos)\s+\p{L}+(?:ado|ido|to|cho)\b/iu
    },
    causal: {
      original: /\b(?:porque|ya que|puesto que|debido a|gracias a|a causa de|por (?:lo que|eso|ello)|por\s+\p{L}+(?:ar|er|ir))\b/iu,
      sencillo: /\b(?:porque|por eso|por ello|por esto|así que|gracias a|debido a|ya que)\b|\bpor\s+\p{L}+(?:ar|er|ir)\b/iu
    },
    adversativa: {
      original: /\b(?:pero|aunque|sin embargo|no obstante|a pesar de|en cambio|sino)\b/i,
      sencillo: /\b(?:pero|aunque|sin embargo|en cambio|sino|a pesar de)\b/i
    },
    condicional: {
      original: /\b(?:si|salvo (?:que|si)|a menos que|en caso de|siempre que)\b/i,
      sencillo: /\b(?:si|salvo|en caso de|siempre que|a menos que)\b/i
    },
    finalidad: {
      original: /\b(?:para que|a fin de|con el fin de|con el objetivo de|para\s+\p{L}+(?:ar|er|ir))\b/iu,
      sencillo: /\bpara\b|\bcon el (?:fin|objetivo) de\b/i
    }
  };

  // Palabras que se pueden añadir aunque no estén en el original: conectores sencillos y verbos de apoyo
  // ("Se lo han dado por…"). Las de la tabla de paráfrasis del motor se suman más adelante.
  const PERMITIDAS_BASE = (
    'después antes luego primero entonces porque pero aunque además también cuando mientras así eso esto ello ' +
    'ser estar haber tener hacer dar decir poder deber ir poner seguir quedar llegar ' +
    'dado dada dados dadas hecho hecha dicho dicha puesto tenido sido estado habido ido ' +
    'muy mucho mucha muchos muchas poco poca bien mal más menos otra otro otras otros cosa cosas parte vez veces ' +
    'persona personas gente forma manera momento ahora tiempo'
  ).split(/\s+/);

  let permitidasCache = null;
  function permitidas() {
    if (permitidasCache) return permitidasCache;
    const s = new Set(PERMITIDAS_BASE.map((w) => N().sinTildes(w)));
    // explicaciones del diccionario de palabras difíciles (lib/mock.js)
    const dic = (M() && M().DICCIONARIO) || {};
    for (const v of Object.values(dic)) for (const w of N().palabras(v)) s.add(N().sinTildes(w.toLowerCase()));
    permitidasCache = s;
    return s;
  }
  // La tabla de paráfrasis del motor puede añadir palabras permitidas
  function permitir(lista) {
    const s = permitidas();
    for (const w of lista) s.add(N().sinTildes(String(w).toLowerCase()));
  }

  // ---------------------------------------------------------------- utilidades
  // (0.4.9) «No obstante» es un conector adversativo, no una negación: quitarlo al principio de una
  // frase no cambia lo que dice (en el texto 32, «No obstante, el mismo día…» salía como grave)
  const NEGACIONES = /\b(?:no(?!\s+obstante\b)|nunca|jamás|nadie|nada|ningún|ninguna|ninguno|ningunos|ningunas|tampoco)\b/giu;
  const contar = (re, t) => (String(t).match(re) || []).length;
  const primeraPalabra = (f) => (N().palabras(f)[0] || '').toLowerCase();

  // Palabras de contenido (sin tildes, en minúsculas): ni gramaticales, ni cortas, ni cifras
  function contenido(texto) {
    return N()
      .palabras(texto)
      .map((w) => w.toLowerCase())
      .filter((w) => w.length >= 4 && !N().FUNCION.has(w) && !N().FORMAS.has(w))
      .map((w) => N().sinTildes(w));
  }

  // ¿Aparece la palabra en el original? Vale la misma palabra o una de su familia,
  // con un prefijo común largo (emocionado ~ emoción, orgullo ~ orgulloso, España ~ española).
  function prefijoComun(a, b) {
    let i = 0;
    while (i < a.length && i < b.length && a[i] === b[i]) i++;
    return i;
  }
  function enOriginal(w, vocab) {
    if (vocab.has(w) || permitidas().has(w)) return true;
    const min = C().calidad.prefijoMinimo;
    for (const o of vocab) {
      const p = prefijoComun(w, o);
      if (p >= min && p >= 0.6 * Math.min(w.length, o.length)) return true;
    }
    return false;
  }

  // Palabras de la frase que no salen del original (posible invención)
  function inventadas(frase, vocab) {
    return contenido(frase).filter((w) => !enOriginal(w, vocab));
  }

  // ---------------------------------------------------------------- revisar
  function revisar(original, adaptado, perfil = 'lectura') {
    const cfg = C().calidad;
    const problemas = [];
    const add = (tipo, grave, detalle, frase) => problemas.push({ tipo, grave, detalle, frase });
    if (!cfg.activo) return { ok: true, problemas };

    const fs = N().frases(adaptado);
    const cuerpo = fs.filter((f) => !N().esTitulo(f));
    const fsOriginal = new Set(N().frases(original));

    // 1. Frases sin verbo conjugado (solo las seguras) que no estaban ya así en el original
    for (const f of cuerpo) {
      if (N().verboConjugado(f) === 'no' && !fsOriginal.has(f)) add('sin_verbo', true, 'Frase sin verbo', f);
    }
    // 1b. Subordinada suelta: "Mientras que el equipo perdió."
    for (const f of cuerpo) {
      if (/^(?:mientras que|ya que|puesto que|dado que|de modo que|de manera que|lo que|lo cual)\b/i.test(f)) {
        add('subordinada_suelta', false, 'Empieza como una parte de otra frase', f);
      }
    }

    // 2. Demasiadas frases muy cortas (estilo telegráfico)
    if (cuerpo.length >= 3) {
      const cortas = cuerpo.filter((f) => N().palabras(f).length < cfg.palabrasFraseCorta).length;
      if (cortas / cuerpo.length > cfg.maxCortas) add('muchas_cortas', false, `${cortas} de ${cuerpo.length} frases tienen menos de ${cfg.palabrasFraseCorta} palabras`);
    }

    // 3. Inicio repetido y mismo verbo en frases seguidas
    let racha = 1;
    for (let i = 1; i < cuerpo.length; i++) {
      const igual = primeraPalabra(cuerpo[i]) && primeraPalabra(cuerpo[i]) === primeraPalabra(cuerpo[i - 1]);
      racha = igual ? racha + 1 : 1;
      if (racha === cfg.maxIniciosIguales + 1) add('inicio_repetido', false, `Varias frases seguidas empiezan por «${primeraPalabra(cuerpo[i])}»`, cuerpo[i]);
    }
    for (let i = 1; i < cuerpo.length; i++) {
      const a = new Set(N().verbosDe(cuerpo[i - 1]).filter((v) => !N().AUXILIARES.has(v)));
      const rep = N().verbosDe(cuerpo[i]).find((v) => a.has(v));
      if (rep) add('verbo_repetido', false, `El verbo «${rep}» se repite en frases seguidas`, cuerpo[i]);
    }

    // 4. Posible invención: palabras de contenido que no están en el original
    if (cfg.comprobarInventos) {
      const vocab = new Set(contenido(original));
      for (const f of cuerpo) {
        const cont = contenido(f);
        const inv = inventadas(f, vocab);
        if (!inv.length) continue;
        if (inv.length / Math.max(1, cont.length) > cfg.inventoFrase) add('invento_frase', true, `Frase que no sale del original (${inv.join(', ')})`, f);
        else add('invento_palabra', false, `Palabras que no están en el original: ${inv.join(', ')}`, f);
      }
    }

    // 5. Datos perdidos: cifras, fechas, nombres y negaciones
    if (cfg.comprobarDatos && M() && M().cobertura) {
      const cob = M().cobertura(original, adaptado);
      if (cob.faltan.length) add('datos_perdidos', true, `Faltan datos del original: ${cob.faltan.join(', ')}`);
    }
    if (cfg.comprobarNegaciones && contar(NEGACIONES, adaptado) < contar(NEGACIONES, original)) {
      add('negacion_perdida', true, 'El original tiene más negaciones que el texto adaptado');
    }

    // 6. Relaciones entre ideas perdidas (causa, tiempo, contraste, condición, finalidad)
    if (cfg.comprobarConectores) {
      for (const [rel, re] of Object.entries(RELACIONES)) {
        if (re.original.test(original) && !re.sencillo.test(adaptado)) add('conector_perdido', false, `Se ha perdido una relación ${rel}`);
      }
    }

    // 7. Legibilidad: solo una alarma si el adaptado es más difícil que el original
    const antes = N().inflesz(original).valor;
    const despues = N().inflesz(adaptado).valor;
    if (antes !== null && despues !== null && despues < antes - 0.5) {
      add('inflesz_empeora', false, `INFLESZ baja de ${antes.toFixed(1)} a ${despues.toFixed(1)}`);
    }

    const ok = !problemas.some((p) => p.grave);
    if (problemas.length) C().log('revisar', perfil, problemas);
    return { ok, problemas };
  }

  // ---------------------------------------------------------------- reparar
  const sinPunto = (f) => f.replace(/[.!?…]+\s*$/, '');
  const minuscula = (f) => (/^\p{Lu}\p{Ll}/u.test(f) ? f[0].toLowerCase() + f.slice(1) : f);
  const mayuscula = (f) => f.charAt(0).toUpperCase() + f.slice(1);
  const conPunto = (f) => (/[.!?…»"”)]$/.test(f) ? f : f + '.');

  // Reparación con reglas fijas, en este orden:
  //  1. unir frases seguidas con el mismo verbo ("Sintió emoción. Sintió orgullo." -> "Sintió emoción y orgullo.");
  //  2. quitar frases inventadas: más de la mitad de sus palabras no están en el original
  //     ("Es un premio importante.", "Por su trabajo.");
  //  3. unir los fragmentos sin verbo a la frase anterior ("Recibió el premio. Por hacer historia.");
  //  4. unir las subordinadas sueltas ("…del liderato. Mientras que el Sierra Norte…").
  // Trabaja párrafo a párrafo (líneas) para no mezclar párrafos.
  function reparar(original, adaptado) {
    const cfg = C().reparar;
    const cambios = [];
    if (!cfg.activo) return { texto: adaptado, cambios };
    const vocab = new Set(contenido(original));
    const fsOriginal = new Set(N().frases(original));

    const parrafos = String(adaptado)
      .split(/\n+/)
      .map((linea) => {
        let fs = N().frases(linea);

        if (cfg.unirVerboRepetido) {
          const out = [];
          for (const f of fs) {
            const prev = out[out.length - 1];
            const v = (N().verbosDe(f)[0] || '').toLowerCase();
            // la frase empieza por el mismo verbo que ya tiene la anterior: se suma lo que sigue al verbo
            const empiezaPorVerbo = v && primeraPalabra(f) === v && !N().AUXILIARES.has(v);
            if (prev && empiezaPorVerbo && N().verbosDe(prev).includes(v)) {
              const resto = sinPunto(f).slice(f.toLowerCase().indexOf(v) + v.length).trim();
              if (resto) {
                out[out.length - 1] = conPunto(sinPunto(prev) + ' y ' + resto);
                cambios.push(`Unida por repetir «${v}»: «${f}»`);
                continue;
              }
            }
            out.push(f);
          }
          fs = out;
        }
        if (cfg.quitarFrasesInventadas && C().calidad.comprobarInventos) {
          fs = fs.filter((f) => {
            const cont = contenido(f);
            const inv = inventadas(f, vocab);
            const fuera = cont.length && inv.length / cont.length > C().calidad.inventoFrase;
            if (fuera) cambios.push(`Quitada (no está en el original): «${f}»`);
            return !fuera;
          });
        }

        if (cfg.unirFragmentos) {
          const out = [];
          for (const f of fs) {
            const fragmento = !N().esTitulo(f) && N().verboConjugado(f) === 'no' && !fsOriginal.has(f);
            if (fragmento && out.length) {
              out[out.length - 1] = conPunto(sinPunto(out[out.length - 1]) + ' ' + minuscula(sinPunto(f)));
              cambios.push(`Unida a la frase anterior: «${f}»`);
            } else out.push(f);
          }
          fs = out;
        }

        if (cfg.unirSubordinadas) {
          const out = [];
          for (const f of fs) {
            if (out.length && /^(?:mientras que|ya que|puesto que|dado que|de modo que|de manera que)\b/i.test(f)) {
              out[out.length - 1] = conPunto(sinPunto(out[out.length - 1]) + ', ' + minuscula(sinPunto(f)));
              cambios.push(`Subordinada unida a la frase anterior: «${f}»`);
            } else out.push(f);
          }
          fs = out;
        }

        return fs.map((f) => (N().esTitulo(f) ? f : conPunto(mayuscula(f)))).join(' ');
      })
      .filter(Boolean);

    if (cambios.length) C().log('reparar', cambios);
    return { texto: parrafos.join('\n'), cambios };
  }

  globalThis.ClyarCalidad = { revisar, reparar, RELACIONES, permitir, contenido, enOriginal };
})();
