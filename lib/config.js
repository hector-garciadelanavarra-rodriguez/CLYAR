// CLYAR - configuración del motor de texto.
// TODOS los interruptores y constantes de las mejoras del resumen y de la Lectura Fácil están aquí,
// para poder comparar cada mejora con y sin ella (tests/evaluar.js las enciende y apaga).
// Se carga antes que el resto de lib/. No guarda nada: son valores fijos del programa.
(function () {
  'use strict';

  const CONFIG = {
    // Número de versión de la configuración. Forma parte de la clave de la caché de la IA:
    // al cambiar algo importante aquí, súbelo para que no se reutilicen resultados antiguos.
    version: 1,

    // Mensajes de diagnóstico en la consola (qué comprobación falló, qué se reparó…)
    debug: false,

    // ---------------------------------------------------------------- revisor
    // lib/calidad.js: revisa un texto adaptado frente a su original.
    calidad: {
      activo: true,
      // Frase "corta": menos de estas palabras. Si hay más de "maxCortas" (proporción), es un problema.
      palabrasFraseCorta: 5,
      maxCortas: 0.4,
      // Cuántas frases seguidas pueden empezar con la misma palabra
      maxIniciosIguales: 2,
      // Una frase se considera inventada si MÁS de esta proporción de sus palabras
      // de contenido no está en el original (ni en las tablas de conectores o paráfrasis)
      inventoFrase: 0.5,
      // Prefijo común mínimo para considerar que dos palabras son "la misma" (emocionado ~ emoción)
      prefijoMinimo: 5,
      comprobarInventos: true,
      comprobarConectores: true,
      comprobarNegaciones: true,
      comprobarDatos: true,
      // Similitud semántica con embeddings: no implementada. Se deja el interruptor para una fase futura.
      embeddings: false
    },

    // Reparación determinista (sin IA) cuando revisar() encuentra problemas
    reparar: {
      activo: true,
      quitarFrasesInventadas: true,
      unirFragmentos: true, // "Por hacer historia." se une a la frase anterior
      unirVerboRepetido: true, // "Sintió emoción. Sintió orgullo." -> "Sintió emoción y orgullo."
      unirSubordinadas: true // "Mientras que X." se une a la frase anterior
    },

    // ------------------------------------------------------------- legibilidad
    legibilidad: {
      // Índice INFLESZ (escala de Szigriszt-Pazos). Solo informativo: no decide nada.
      mostrar: true
    }
  };

  // Mezcla profunda de objetos (para los ajustes de las pruebas)
  function mezclar(destino, extra) {
    for (const [k, v] of Object.entries(extra || {})) {
      if (v && typeof v === 'object' && !Array.isArray(v) && destino[k] && typeof destino[k] === 'object') mezclar(destino[k], v);
      else destino[k] = v;
    }
    return destino;
  }

  // Los ajustes se cambian en el mismo objeto: los módulos leen ClyarConfig en cada llamada
  CONFIG.aplicar = (ajustes) => mezclar(CONFIG, ajustes);

  // Mensaje de diagnóstico, solo si debug está encendido
  CONFIG.log = (...args) => {
    if (CONFIG.debug) console.debug('CLYAR:', ...args);
  };

  globalThis.ClyarConfig = CONFIG;
})();
