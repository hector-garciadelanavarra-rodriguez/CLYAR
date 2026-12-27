// CLYAR - configuración del motor de texto.
// TODOS los interruptores y constantes de las mejoras del resumen y de la Lectura Fácil están aquí,
// para poder comparar cada mejora con y sin ella (tests/evaluar.js las enciende y apaga).
// Se carga antes que el resto de lib/. No guarda nada: son valores fijos del programa.
(function () {
  'use strict';

  const CONFIG = {
    // Número de versión de la configuración. Forma parte de la clave de la caché del motor
    // (lib/motor.js): súbelo cuando cambie algo que afecte al resultado (aquí, en lib/mock.js o en
    // lib/motor.js), para que no se reutilicen resultados antiguos. tests/unit.js lo comprueba.
    version: 13,

    // Mensajes de diagnóstico en la consola (qué comprobación falló, qué se reparó…)
    debug: false,

    // ---------------------------------------------------------------- motor
    // lib/motor.js. Los textos más largos que esto (caracteres) se calculan en el service worker de
    // CLYAR y no en la página: así una página larga no se queda parada mientras se calcula
    // (p. ej. la idea clave de una noticia de 181 párrafos tarda ~60 ms en una sola tarea).
    // No cambia el resultado: es el mismo motor.
    motor: {
      largoSegundoPlano: 4000
    },

    // ------------------------------------------------------------- selección
    // (0.4.11) Palabras mínimas de un texto seleccionado. Las mismas en el menú del botón derecho
    // (content.js) y en los botones del panel. No cambian el resultado: fuera de la huella.
    seleccion: {
      minResumir: 12,
      minSimplificar: 8
    },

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

    // Reparación determinista cuando revisar() encuentra problemas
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
    },

    // ---------------------------------------------------------------- resumen
    // lib/resumen.js (0.4.7): resumen EXTRACTIVO de la selección, la página o un archivo. Solo copia
    // frases del original (y, como mucho, les quita partes que sobran): nunca escribe frases nuevas.
    resumen: {
      // Por perfil: cuántos puntos (además de la idea principal) y cuántas palabras por punto.
      //  - puntos: entre min y max; dentro de ese margen, proporcion × frases del texto.
      //  - maxPalabras: tope deseado; una frase más larga cuenta menos al elegir.
      //  - desempate (Dislexia): a igual valor, gana la frase de palabras con menos sílabas.
      // Sin perfil (p. ej. la tarjeta del menú contextual sin perfil elegido) se usa «lectura».
      perfiles: {
        lectura: { min: 3, max: 5, maxPalabras: 18 },
        dislexia: { min: 3, max: 5, maxPalabras: 20, desempate: 'silabas' },
        tdah: { min: 3, max: 3, maxPalabras: 18 }
      },
      proporcion: 0.3,
      // Cuánto resta al valor de una frase pasarse del tope del perfil (por la proporción del exceso,
      // como mucho una vez este peso). Medido en el corpus (08/12/2026): con 0,3 entraban puntos de
      // 22 palabras con tope 18; con 1 TDAH queda 3 de 3 dentro del tope; con 1,5 se pierde cobertura.
      pesoLongitud: 1,
      // Compresión por borrado seguro (lib/resumen.js → comprimir): qué partes se pueden quitar.
      // aposicion y relativaFinal, APAGADAS hasta que el usuario vea ejemplos (decisión del 08/12/2026).
      compresion: {
        parentesis: true, // «Nacido en Pamplona (22-6-1996), …»: el dato pasa a «Datos importantes»
        incisoInicial: true, // «Nacido en Pamplona, …, Mikel Merino ha construido…»
        aposicion: false, // «Vidal, ahora seleccionador sub-21, lo explica» → «Vidal lo explica»
        relativaFinal: false // «…en Primera División, una cifra que solo superan siete…» → «…en Primera División.»
      },
      // Ninguna frase de más de estas palabras entra en el resumen (techo duro, en todos los perfiles)
      techo: 30,
      // (0.4.8) Solo cuando con el techo salen menos puntos que el «min» del perfil (el resto del texto
      // son frases muy largas): los puntos se vuelven a elegir aceptando frases de hasta estas palabras.
      // La idea principal se sigue eligiendo con el techo de 30.
      techoAmpliado: 45,
      // (0.4.9) Reparto de los puntos: uno por apartado (títulos h2/h3 de la página) empezando por los
      // de más peso; sin títulos, por bloques de párrafos seguidos de unas «bloqueFrases» frases.
      apartados: {
        porApartado: 1, // en la primera ronda (solo se usa 1)
        bloqueFrases: 8
      },
      // (0.4.9) Resumen completo (ventana aparte, ClyarResumen.resumirCompleto): la idea del corto y,
      // por cada apartado con ≥ minFrases frases, un párrafo con proporcion × sus frases (mín. 1,
      // máx. maxPorApartado), maxTotal en todo el resumen. Dentro del apartado: valor de la frase +
      // bonusTematica si abre un párrafo + bonusContinuidad si comparte nombres o raíces con la
      // anterior elegida; lambda = peso del valor frente a lo repetido (MMR). Lectura a ppm palabras
      // por minuto. «Datos importantes»: lo quitado al comprimir y los datos que salen ≥ minRepeticiones
      // veces en el texto (máx. maxDatos).
      completo: {
        proporcion: 0.15,
        minFrases: 3,
        maxPorApartado: 3,
        maxTotal: 40,
        ppm: 200,
        bonusTematica: 0.15,
        bonusContinuidad: 0.1,
        lambda: 0.7,
        maxDatos: 12,
        minRepeticiones: 2,
        minFrasesTexto: 12, // con menos frases no hay resumen completo: el corto ya recoge sus ideas
        introduccion: 'Introducción',
        // (0.4.11) Textos con menos de «palabras» palabras (noticias): más frases por apartado, para que
        // el completo no salga igual que el corto. completarCupo: perfiles que, si no llenan el cupo con
        // frases de hasta «techo» palabras, lo completan con frases de hasta «techoAmpliado»; en los
        // demás (Lectura Fácil), solo si el apartado se quedaría vacío. maxParte: tope del resumen
        // sobre las palabras del texto.
        noticia: { palabras: 1000, proporcion: 0.28, minPorApartado: 2, maxPorApartado: 3, maxParte: 0.3, completarCupo: ['dislexia', 'tdah'] }
      }
    },

    // ---------------------------------------------------------------- panel
    // sidepanel/vistas.js (0.4.7): Lectura Fácil, Dislexia y Foco TDAH tienen LAS MISMAS herramientas,
    // con los mismos nombres y acciones. Cada perfil solo cambia cuáles se ven arriba («destacadas»,
    // en este orden); las demás van plegadas en «Más ayudas», en el orden común de «todas».
    // «personalizarAbierto»: la sección «Personalizar la lectura» sale abierta al entrar.
    // «letraALaVista» (0.4.10, H2 de EcoPantry): «Tamaño de letra» y «Regla de lectura» salen de
    // «Personalizar la lectura» y van justo bajo las herramientas, a la vista (cada control una vez).
    // No cambia el motor de texto: fuera de la huella (tests/unit.js).
    vistas: {
      todas: ['resumir-seleccion', 'resumenes', 'partes', 'simplificar-seleccion', 'simplificar-pagina', 'palabras', 'resaltar', 'comparar', 'escuchar', 'pictogramas', 'archivos', 'guardar'],
      orden: {
        lectura: { destacadas: ['simplificar-pagina', 'simplificar-seleccion', 'resumir-seleccion', 'resumenes', 'palabras'], personalizarAbierto: false, letraALaVista: true },
        dislexia: { destacadas: ['escuchar', 'resumir-seleccion', 'resumenes', 'simplificar-seleccion', 'palabras'], personalizarAbierto: false, letraALaVista: true },
        tdah: { destacadas: ['resumenes', 'partes', 'resumir-seleccion', 'simplificar-seleccion'], personalizarAbierto: false, letraALaVista: true }
      }
    },

    // ------------------------------------------------------------- estilos de la página
    // content/content.js: cómo se pintan los temas de color sobre la web. Con un interruptor a
    // false, ese punto vuelve a comportarse como en la versión 0.4.1.
    estilos: {
      // Colores derivados del tema (superficie, bordes, enlaces, foco…) en variables --clyar-*
      tokens: true,
      // Capas transparentes encima de fotos (p. ej. el enlace que cubre toda una tarjeta) sin fondo
      // del tema: si se pintan, tapan la foto (causa de la imagen «perdida» en marca.com)
      respetarCapas: true,
      // Bordes de la web en un color sutil del tema (antes: el color del texto, blanco en los oscuros)
      bordesSutiles: true,
      // Enlaces: color de enlace y subrayado solo en el texto del artículo; en menús y titulares,
      // color del texto y subrayado al pasar el ratón o al enfocar
      enlacesLimpios: true,
      // Placa de contraste detrás de logos e imágenes transparentes que no se verían sobre el tema
      placaLogos: true,
      // Medir la luminancia real del logo con canvas cuando la imagen lo permite (mismo origen o CORS)
      medirLogos: true,
      // (0.4.8) Iconos dibujados con mask-image + background-color (Wikipedia, Vector 2022): el tema les
      // pone el color del texto en vez del fondo; si no, el icono queda del color del fondo (invisible)
      iconosMascara: true,
      // (0.4.11) Iconos de menú (☰) hechos con barras de color en ::before y ::after: si no se verían
      // sobre el tema (barras blancas con un tema claro), toman el color del texto
      iconosBarras: true,
      // Ocultar el contenedor que queda vacío tras ocultar un anuncio (sin huecos raros).
      // APAGADO hasta probarlo en una segunda web con otra maquetación (decisión del usuario):
      // en marca.com solo colapsa contenedores vacíos (scripts de anuncios), pero 20minutos,
      // wordreference y elmundotoday no muestran anuncios antes del consentimiento y no sirvieron de prueba.
      colapsarHuecos: false,
      // ---- 0.4.3. Estos dos tienen además un interruptor del usuario en el panel (ajustes.estilos):
      // aquí se apagan para todos; allí, cada persona.
      // Tarjetas de noticia relacionada (foto + titular enlazado en la columna lateral, «te puede
      // interesar»…): recuadro con el fondo alternativo del tema. Sin padding: el borde es un
      // box-shadow, así que la maquetación no se mueve.
      tarjetasNoticia: true,
      // Borde de la tarjeta con el color de acento de la paleta (si no, el borde sutil del tema)
      tarjetasAcento: false,
      // Etiqueta visible «Noticia relacionada» encima de la tarjeta (para el lector de pantalla
      // siempre está: role="group" + aria-label)
      etiquetaTarjetaVisible: false,
      // Colores de la web adaptados al tema: el rojo de una marca, el verde de «correcto»… se
      // conservan con su matiz y solo se aclaran u oscurecen hasta 4,5:1 (texto) o 3:1 (texto grande,
      // bordes, iconos y SVG). Los colores con significado nunca cambian de matiz. lib/colores.js.
      adaptarColoresWeb: true,
      // ---- 0.4.6. Tamaño de letra ajustado al ancho: en los párrafos (p, li, blockquote, dd) el
      // aumento se recorta para que quepan unas «palabrasLinea» por línea, sin bajar nunca del
      // tamaño original de la web. Se recalcula al cambiar el ancho de la ventana. El usuario lo
      // apaga con ajustes.typo.ajusteAncho. Calibrado con CDP (03/12/2026): 3,3-3,8 em por palabra
      // en español; con 8 palabras, un portátil de 1000 px conserva el 129 % de Alto Contraste.
      ajusteAncho: {
        activo: true,
        palabrasLinea: 8,
        anchoPalabraEm: 3.6, // ancho medio de una palabra con su espacio, en em
        esperaMs: 250 // espera tras el último cambio de tamaño de la ventana
      },
      // Topes de coste (el content script va en todas las páginas). Al llegar a un tope se deja de
      // adaptar en esa página; lo ya hecho se queda.
      coloresWeb: {
        maxElementos: 1500, // elementos procesados por página
        maxObservados: 6000, // candidatos vigilados con IntersectionObserver
        loteMs: 8, // tiempo objetivo de cada lote (el tamaño del lote se adapta)
        topeMsTotal: 250, // tiempo total máximo en el hilo principal por página
        margenViewport: '600px' // se procesa lo visible y lo que está a menos de esta distancia
      }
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
