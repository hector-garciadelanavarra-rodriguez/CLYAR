// CLYAR - capa de IA.
// 1º intenta la IA integrada de Chrome (Gemini Nano: Prompt API y Summarizer API).
// 2º si no está disponible, usa el motor simulado (lib/mock.js).
// En los dos casos el resumen pasa por una verificación de cobertura: ninguna cifra,
// fecha o nombre del original puede desaparecer (si falta, va a "Datos importantes").
(function () {
  'use strict';
  const Mock = globalThis.ClyarMock;

  const LANG = {
    expectedInputs: [{ type: 'text', languages: ['es'] }],
    expectedOutputs: [{ type: 'text', languages: ['es'] }]
  };

  const SISTEMA =
    'Eres CLYAR, un asistente de Lectura Fácil. Reescribes textos en español para personas con poca ' +
    'experiencia lectora o técnica: frases cortas (máximo 15 palabras), vocabulario cotidiano, sin tecnicismos, ' +
    'voz activa, una idea por frase. Reglas que nunca rompes: no inventas nada, no quitas ninguna cifra, fecha, ' +
    'nombre propio ni negación, y mantienes el orden de los hechos. Respondes solo con lo pedido, sin introducciones.';

  let base = null; // sesión base del Prompt API
  let estadoCache = null;

  async function disponibilidadLM() {
    if (!('LanguageModel' in globalThis)) return 'unavailable';
    try {
      return await LanguageModel.availability(LANG);
    } catch (e) {
      return 'unavailable';
    }
  }

  // 'ia' | 'descargable' | 'descargando' | 'demo'
  async function estado(refrescar = false) {
    if (estadoCache && !refrescar) return estadoCache;
    const a = await disponibilidadLM();
    estadoCache = a === 'available' ? 'ia' : a === 'downloadable' ? 'descargable' : a === 'downloading' ? 'descargando' : 'demo';
    return estadoCache;
  }

  // Necesita un clic del usuario si el modelo aún no está descargado
  async function activarIA(onProgreso) {
    base = await LanguageModel.create({
      ...LANG,
      initialPrompts: [{ role: 'system', content: SISTEMA }],
      monitor(m) {
        m.addEventListener('downloadprogress', (e) => onProgreso && onProgreso(e.loaded));
      }
    });
    estadoCache = 'ia';
    return true;
  }

  async function sesion() {
    if ((await estado()) !== 'ia') return null;
    if (!base) base = await LanguageModel.create({ ...LANG, initialPrompts: [{ role: 'system', content: SISTEMA }] });
    return base.clone();
  }

  function conTiempo(promesa, ms = 90000) {
    return Promise.race([promesa, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
  }

  // Gemini Nano atiende una petición cada vez: se ponen en cola en lugar de lanzarlas
  // todas juntas (así no se acumulan sesiones en memoria ni se bloquea el navegador).
  let cola = Promise.resolve();
  function enCola(fn) {
    const p = cola.then(fn, fn);
    cola = p.catch(() => {});
    return p;
  }

  async function preguntar(prompt, opciones) {
    return enCola(async () => {
      const s = await sesion();
      if (!s) return null;
      try {
        return await conTiempo(s.prompt(prompt, opciones));
      } finally {
        s.destroy();
      }
    });
  }

  // Caché de resultados: el mismo texto no se procesa dos veces (máx. 200 resultados)
  const cache = new Map();
  async function conCache(tarea, entrada, fn) {
    const clave = `${tarea}|${estadoCache}|${typeof entrada === 'string' ? entrada : JSON.stringify(entrada)}`;
    if (cache.has(clave)) {
      const v = cache.get(clave);
      cache.delete(clave);
      cache.set(clave, v); // lo más usado queda al final
      return structuredClone(v);
    }
    const r = await fn();
    cache.set(clave, r);
    if (cache.size > 200) cache.delete(cache.keys().next().value);
    return structuredClone(r);
  }

  // Cada función devuelve { resultado, motor: 'ia' | 'demo' }
  async function intentar(fnIA, fnDemo) {
    try {
      const r = await fnIA();
      if (r !== null && r !== undefined && r !== '') return { resultado: r, motor: 'ia' };
    } catch (e) {
      console.warn('CLYAR: la IA falló, uso modo demo:', e);
    }
    return { resultado: fnDemo(), motor: 'demo' };
  }

  const recorta = (t, n = 6000) => (t.length > n ? t.slice(0, n) : t);

  // Trocea por párrafos sin pasar de ~n caracteres (para el "dividir y combinar")
  function trocear(texto, n = 3000) {
    const trozos = [];
    let actual = '';
    for (const p of texto.split(/\n+/)) {
      if (actual && actual.length + p.length > n) {
        trozos.push(actual);
        actual = '';
      }
      actual += (actual ? '\n' : '') + p;
    }
    if (actual) trozos.push(actual);
    return trozos;
  }

  // Comprueba que el resumen no ha perdido datos del original
  function verificar(obj, original) {
    const r = {
      idea: String(obj.idea || '').trim(),
      puntos: (obj.puntos || []).map(String).filter(Boolean),
      datos: (obj.datos || []).map(String).filter(Boolean)
    };
    const cob = Mock.cobertura(original, [r.idea, ...r.puntos, ...r.datos].join(' '));
    r.datos = [...r.datos, ...cob.faltan].slice(0, 15);
    return r;
  }

  const ESQUEMA_RESUMEN = {
    type: 'object',
    properties: {
      idea: { type: 'string' },
      puntos: { type: 'array', items: { type: 'string' }, maxItems: 7 },
      datos: { type: 'array', items: { type: 'string' }, maxItems: 15 }
    },
    required: ['idea', 'puntos', 'datos']
  };

  // ------------------------------------------------------------------ tareas
  async function simplificar(texto) {
    return conCache('simplificar', texto, () => simplificarSinCache(texto));
  }
  async function simplificarSinCache(texto) {
    return intentar(
      () => preguntar('Reescribe este texto en Lectura Fácil, sin quitar ningún dato:\n\n' + recorta(texto)),
      () => Mock.simplificar(texto)
    );
  }

  // Devuelve { idea, puntos[], datos[] }
  async function resumir(texto) {
    return conCache('resumir', texto, () => resumirSinCache(texto));
  }
  async function resumirSinCache(texto) {
    return intentar(
      async () => {
        if ((await estado()) !== 'ia') {
          // Sin Prompt API, prueba con la Summarizer API para los puntos
          if (!('Summarizer' in globalThis)) return null;
          const a = await Summarizer.availability({ expectedInputLanguages: ['es'], outputLanguage: 'es' });
          if (a !== 'available') return null;
          const sm = await Summarizer.create({
            type: 'key-points', format: 'plain-text', length: 'medium',
            expectedInputLanguages: ['es'], outputLanguage: 'es',
            sharedContext: 'Resumen en Lectura Fácil para personas no técnicas. Conserva cifras y nombres.'
          });
          const out = await enCola(() => conTiempo(sm.summarize(recorta(texto, 12000))));
          sm.destroy();
          return verificar({ idea: Mock.ideaPrincipal(texto), puntos: limpiarLista(out), datos: [] }, texto);
        }

        // 1) Dividir: si el texto es largo, se resume cada trozo por separado (map)
        let base = texto;
        const trozos = trocear(texto);
        if (trozos.length > 1) {
          const parciales = [];
          for (const t of trozos) {
            parciales.push(await preguntar('Resume este fragmento en 3-5 frases. Conserva TODAS las cifras, fechas y nombres:\n\n' + t));
          }
          base = parciales.join('\n');
        }
        // 2) Combinar (reduce) con salida estructurada
        const r = await preguntar(
          'Resume el texto en Lectura Fácil. Devuelve: "idea" (la idea más importante en una frase), ' +
            '"puntos" (3 a 6 frases cortas en el orden del texto, sin repetir ideas) y ' +
            '"datos" (cifras, fechas y nombres importantes que aparecen en el texto, tal cual).\n\n' + recorta(base),
          { responseConstraint: ESQUEMA_RESUMEN }
        );
        // 3) Verificar cobertura frente al ORIGINAL
        return r ? verificar(JSON.parse(r), texto) : null;
      },
      () => Mock.resumirCompleto(texto)
    );
  }

  async function ideaPrincipal(texto) {
    return conCache('idea', texto, () => ideaPrincipalSinCache(texto));
  }
  async function ideaPrincipalSinCache(texto) {
    return intentar(
      () => preguntar('Escribe en una sola frase sencilla la idea más importante de este texto:\n\n' + recorta(texto)),
      () => Mock.ideaPrincipal(texto)
    );
  }

  async function ideasClave(texto) {
    return conCache('clave', texto, () => ideasClaveSinCache(texto));
  }
  async function ideasClaveSinCache(texto) {
    return intentar(
      async () => {
        const r = await preguntar(
          'Devuelve las 10 palabras más importantes del texto (palabras sueltas que aparecen tal cual en el texto):\n\n' + recorta(texto),
          { responseConstraint: { type: 'array', items: { type: 'string' }, maxItems: 12 } }
        );
        return r ? JSON.parse(r) : null;
      },
      () => Mock.ideasClave(texto)
    );
  }

  async function vocabulario(texto) {
    return conCache('vocab', texto, () => vocabularioSinCache(texto));
  }
  async function vocabularioSinCache(texto) {
    return intentar(
      async () => {
        const r = await preguntar(
          'Busca las palabras difíciles de este texto y explica cada una con 2-5 palabras sencillas. ' +
            'Usa la palabra exactamente como aparece en el texto:\n\n' + recorta(texto, 4000),
          {
            responseConstraint: {
              type: 'array',
              maxItems: 15,
              items: { type: 'object', properties: { palabra: { type: 'string' }, explicacion: { type: 'string' } }, required: ['palabra', 'explicacion'] }
            }
          }
        );
        return r ? JSON.parse(r) : null;
      },
      () => Mock.vocabulario(texto)
    );
  }

  // Dividir en partes: recibe un array de párrafos, devuelve [{ titulo, idea, desde, hasta }]
  async function esquema(parrafos) {
    return conCache('esquema', parrafos, () => esquemaSinCache(parrafos));
  }
  async function esquemaSinCache(parrafos) {
    return intentar(
      async () => {
        if ((await estado()) !== 'ia') return null;
        const numerados = parrafos.map((p, i) => `[${i}] ${p}`).join('\n');
        const r = await preguntar(
          'Divide el texto en 2-6 partes seguidas según el tema. Para cada parte da un "titulo" de 2-4 palabras, ' +
            'su "idea" en una frase sencilla y los números de párrafo "desde" y "hasta":\n\n' + recorta(numerados, 8000),
          {
            responseConstraint: {
              type: 'array',
              maxItems: 6,
              items: {
                type: 'object',
                properties: { titulo: { type: 'string' }, idea: { type: 'string' }, desde: { type: 'integer' }, hasta: { type: 'integer' } },
                required: ['titulo', 'idea', 'desde', 'hasta']
              }
            }
          }
        );
        return r ? JSON.parse(r) : null;
      },
      () => Mock.esquema(parrafos)
    );
  }

  function limpiarLista(txt) {
    return String(txt)
      .split('\n')
      .map((l) => l.replace(/^\s*([-*•]|\d+[.)])\s*/, '').trim())
      .filter(Boolean);
  }

  globalThis.ClyarAI = { estado, activarIA, simplificar, resumir, ideaPrincipal, ideasClave, vocabulario, esquema };
})();
