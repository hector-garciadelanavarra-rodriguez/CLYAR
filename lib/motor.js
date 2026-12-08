// CLYAR - motor de texto.
// Todo el texto se procesa en el ordenador del usuario con algoritmos y reglas fijas
// (lib/mock.js y lib/resumen.js): resumen extractivo por perfil, Lectura Fácil por reglas, palabras
// clave, vocabulario y esquema.
// No hay red ni servicios externos: el texto nunca sale del equipo.
//
// API (igual en el panel, el visor y la página):
//   simplificar(texto, opciones), resumir(texto, opciones), ideaPrincipal(texto, opciones),
//   ideasClave(texto, opciones), vocabulario(texto, opciones), esquema(parrafos, opciones),
//   resumirCompleto(texto, { perfil, apartados }) (0.4.9)
//   → Promise<{ resultado, motor: 'clyar' }>
//   opciones = { perfil } (opcional: el perfil activo forma parte de la clave de la caché y, desde
//   la 0.4.7, decide cuántos puntos tiene el resumen y cuánto pueden medir)
(function () {
  'use strict';
  const Mock = globalThis.ClyarMock;

  // Las funciones de lib/mock.js que hacen cada tarea
  const TAREAS = {
    simplificar: (t) => Mock.simplificar(t),
    resumir: (t, o) => globalThis.ClyarResumen.resumir(t, o),
    // (0.4.9) resumen completo por apartados (ventana aparte); opciones.apartados = títulos
    resumirCompleto: (t, o) => globalThis.ClyarResumen.resumirCompleto(t, o),
    ideaPrincipal: (t) => Mock.ideaPrincipal(t),
    ideasClave: (t) => Mock.ideasClave(t),
    vocabulario: (t) => Mock.vocabulario(t),
    esquema: (ps) => Mock.esquema(ps)
  };

  // Versión de la configuración: si cambia algo que afecta al resultado, se sube en lib/config.js
  // y los resultados guardados en la caché dejan de valer.
  const versionConfig = () => (globalThis.ClyarConfig && globalThis.ClyarConfig.version) || 0;

  // Hash FNV-1a de 32 bits (rápido; la longitud va aparte en la clave para evitar choques)
  function hash(texto) {
    let h = 0x811c9dc5;
    for (let i = 0; i < texto.length; i++) {
      h ^= texto.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0).toString(16);
  }

  // Clave: tarea + perfil + versión de la configuración + longitud + hash del texto
  function clave(tarea, entrada, opciones) {
    const texto = typeof entrada === 'string' ? entrada : JSON.stringify(entrada);
    const perfil = (opciones && opciones.perfil) || '';
    // (0.4.9) los títulos de los apartados también cambian el resultado del resumen completo
    const titulos = opciones && opciones.apartados ? `|t${hash(JSON.stringify(opciones.apartados))}` : '';
    return `${tarea}|${perfil}|${versionConfig()}|${texto.length}|${hash(texto)}${titulos}`;
  }

  // Caché LRU: el mismo texto no se procesa dos veces (máx. 200 resultados). Devuelve copias.
  const MAX_CACHE = 200;
  const cache = new Map();
  const copia = (v) => (v && typeof v === 'object' ? structuredClone(v) : v);

  async function calcular(tarea, entrada, opciones) {
    const k = clave(tarea, entrada, opciones);
    if (cache.has(k)) {
      const v = cache.get(k);
      cache.delete(k);
      cache.set(k, v); // lo más usado queda al final
      return { resultado: copia(v), motor: 'clyar' };
    }
    const v = TAREAS[tarea](entrada, opciones || {});
    cache.set(k, v);
    if (cache.size > MAX_CACHE) cache.delete(cache.keys().next().value);
    return { resultado: copia(v), motor: 'clyar' };
  }

  const api = {};
  for (const tarea of Object.keys(TAREAS)) api[tarea] = (entrada, opciones) => calcular(tarea, entrada, opciones);
  // Solo para las pruebas (tests/unit.js)
  api._clave = clave;
  api._tamCache = () => cache.size;

  globalThis.ClyarMotor = api;
})();
