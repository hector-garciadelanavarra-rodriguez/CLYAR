# CLYAR · Lectura Clara (prototipo)

Extensión de Chrome de la práctica de IPO (equipo C-02). Ayuda a leer textos densos: resume, simplifica a Lectura Fácil, añade pictogramas ARASAAC, adapta la tipografía y el contraste, y todo se puede deshacer con un botón.

> **Estado del proyecto:** ver [`CLAUDE.md`](CLAUDE.md) (versión actual, decisiones, pendientes y cómo probar). Se actualiza con cada cambio.

## Instalar desde el repositorio (2 minutos)
1. Descarga el código de [GitHub](https://github.com/hector-garciadelanavarra-rodriguez/CLYAR). Es un repositorio privado: hace falta iniciar sesión con una cuenta que tenga acceso.
   - **Sin git**: elige la versión en el menú de ramas y tags (la actual es `p3-evaluacion-3`), pulsa **Code → Download ZIP** y descomprímelo en una carpeta fija.
   - **Con git**: `git clone https://github.com/hector-garciadelanavarra-rodriguez/CLYAR.git` y, dentro de la carpeta, `git checkout p3-evaluacion-3`.
2. Abre `chrome://extensions` y activa **Modo de desarrollador** (arriba a la derecha).
3. Pulsa **Cargar descomprimida** y elige la carpeta que contiene `manifest.json`.
4. Fija el icono de CLYAR con la chincheta 📌 y púlsalo: se abre el panel lateral con los 4 perfiles.
5. Pulsa un perfil para ver sus opciones; púlsalo otra vez para cerrarlo. Cada perfil tiene una guía corta con *Saltar tutorial*.

Después de instalar o actualizar CLYAR, recarga las páginas que tengas abiertas.

### Qué tag corresponde a cada versión
| Tag | Versión | Para qué |
|---|---|---|
| `p3-evaluacion-3` | **0.4.11** (la actual) | Segunda ronda de expertos y pruebas con usuarios |
| `p3-usuarios` | 0.4.10 | Registro: iba a ser la de los usuarios y la sustituyó la 0.4.11 |
| `p3-evaluacion-2` | 0.4.9 | Primera ronda de expertos (14/12/2026) |
| `p3-evaluacion` | 0.4.5 | Registro: primera versión con los materiales de evaluación |

La rama `main` tiene la misma extensión que `p3-evaluacion-3`, con la documentación más reciente.

Para probar con el artículo de ejemplo (`demo/articulo.html`) abriéndolo como archivo, activa en la tarjeta de la extensión **"Permitir el acceso a URLs de archivo"**: sin ese permiso CLYAR no puede actuar en páginas `file://`. También funciona en cualquier noticia real.

## Cómo se aplica CLYAR (versión 0.4.4: arranque a petición)
- **CLYAR no hace nada en una página hasta que tú lo pides en esa pestaña.** Al abrir una web no se carga ningún script de CLYAR: coste cero. Única excepción, elegida por ti: con **«🚫 Sin anuncios»** encendido se carga en cada página el pequeño módulo que oculta los huecos de anuncios (`content/anuncios.js`, 14,5 KB; ver «Sin anuncios»).
- Formas de pedirlo, siempre disponibles:
  - **Panel lateral** (icono de CLYAR): elegir un perfil, cambiar un ajuste de lectura o visual, el botón de la cabecera («▶ Activar» / «⏸ Pausar», desde la 0.4.6).
  - **Botón derecho** sobre un texto seleccionado: «Simplificar con CLYAR», «Resumir con CLYAR» (solo pone la tarjeta con el resultado, no cambia el resto de la página) y «Ver pictograma de…».
  - **Atajo de teclado Alt+Mayús+L**: si CLYAR está aplicado en la pestaña, lo quita; si no, aplica el último perfil que usaste. Si nunca has elegido perfil, abre el panel. Se puede cambiar en `chrome://extensions/shortcuts`.
- **Cada pestaña va por su cuenta**: tus preferencias se guardan para todo el navegador, pero solo se aplican en la pestaña donde lo pides. Si cambias un ajuste, cambia en la pestaña que estás viendo; las demás pestañas con CLYAR se ponen al día cuando vuelves a ellas.
- Si navegas dentro de una pestaña con CLYAR (otro enlace, otra web), CLYAR se vuelve a aplicar al cargar la página nueva, hasta que lo quites o cierres la pestaña. La página nueva se ve un momento sin adaptar.
- **Quitar CLYAR** («⏸ Pausar» en la cabecera, cerrar el perfil o el atajo) deja la página exactamente como estaba: textos, clases, estilos y observadores.
- El icono de CLYAR lleva un **punto verde** en las pestañas donde está aplicado.
- **«Cuándo se aplica CLYAR»** (en el panel):
  - **📌 Mantener en este sitio** (opcional): CLYAR se aplica solo cada vez que abras una página de ese sitio. Vale con y sin «www.» (`marca.com` y `www.marca.com`), pero no para otros subdominios (`deportes.marca.com`), ni para otro protocolo o puerto. Debajo está la lista de sitios fijados, con «Quitar». Fijar o quitar no cambia las pestañas abiertas: vale desde la próxima carga.
  - **Aplicar CLYAR automáticamente en todas las páginas** (apagado): vuelta atrás al comportamiento anterior a la 0.4.4.

Después de cambiar código: botón ↻ de la extensión en `chrome://extensions` y recarga la página que estés probando.

## Motor de texto: todo en tu equipo (versión 0.4.5)
- **El texto se procesa en el ordenador con el motor de CLYAR**: algoritmos y reglas fijas (resumen extractivo con TextRank y MMR, Lectura Fácil por reglas con un diccionario de palabras difíciles, palabras clave, vocabulario y esquema). No usa la red ni servicios externos: el texto no sale del equipo. El panel lo indica con la etiqueta **🔒 En tu equipo**, en el pie (desde la 0.4.6).
- El mismo texto con el mismo perfil da siempre el mismo resultado. Es una **adaptación asistida por algoritmos**, no un texto de Lectura Fácil certificado.
- **Voz**: CLYAR solo lee con **voces locales** del ordenador (en Windows, por ejemplo Microsoft Helena, Laura o Pablo). No usa las voces «Google…», que envían el texto a un servidor. Si no hay ninguna voz en español instalada, no lee y lo dice: se instala en *Configuración de Windows → Hora e idioma → Voz*. En el panel, la voz está en **«🔊 Escuchar la página»**, igual en Lectura Fácil, Dislexia y Foco TDAH (desde la 0.4.7; en Dislexia, arriba y abierta). Alto Contraste no la tiene porque su vista es solo visual.
- **Pictogramas ARASAAC**: es la **única función que usa internet**, y es opcional (ventana de pictogramas). A ARASAAC solo se le envía **una palabra suelta**, nunca el texto. Los nombres de varias palabras («Real Madrid») no se buscan. Los pictogramas ya vistos se guardan (hasta 500 imágenes) y se ven sin conexión; si falta la conexión, la ventana dice «Sin conexión: los pictogramas de ARASAAC necesitan internet. El resto de CLYAR funciona sin conexión.»

## Pantallas pequeñas (versión 0.4.6)
- **Tamaño de letra ajustado al ancho**: en ventanas estrechas, el aumento de letra de los párrafos se recorta para que quepan unas 8 palabras por línea. Nunca baja del tamaño original de la web. Los títulos no cambian. Se recalcula al cambiar el ancho de la ventana.
  - Ejemplo (Alto Contraste, 130 %, demo `articulo.html`): a 360 y 480 px los párrafos quedan a su tamaño original (de 4 a 5,2 palabras por línea, y de 5,6 a 7); a 900 px, al 109 %; a 1000 px, al 129 %; desde 1100 px, al 130 % como antes.
  - Se apaga con **«Ajustar el tamaño al ancho de la ventana»**, en la sección de tamaño de letra de cada perfil. Apagado, la letra se agranda siempre al tamaño elegido.
  - Constantes en `lib/config.js` → `estilos.ajusteAncho` (8 palabras, 3,6 em por palabra; calibradas con medidas reales).
- **Panel**: la cabecera solo tiene el logo y el botón «▶ Activar» / «⏸ Pausar». Pasa de 137-146 px de alto a 62 px en un panel de 320-360 px. Los enlaces y deslizadores miden al menos 24 px de alto. Con menos de 640 px de alto, el pie deja de estar fijo abajo.

## Nada se hace solo (versión 0.4.6)
- **Elegir un perfil solo cambia cómo se ve la página** (letra, espaciado, colores). No simplifica, no marca palabras ni analiza el texto.
- Empiezan **apagados** y se piden en el panel: simplificar la página, palabras difíciles, subrayar ideas principales, negritas en palabras clave, regla de lectura (Dislexia), Modo Teatro, Ocultar distracciones y Aviso para descansar (Foco TDAH), «Subrayar enlaces» (Alto Contraste), «Quitar emojis del texto» y la ventana de pictogramas.
- **El mismo botón lo quita**: «Simplificar página» pasa a «↺ Quitar simplificación»; «Palabras difíciles», a «↺ Quitar palabras difíciles»; la ventana de pictogramas, a «✕ Cerrar ventana de pictogramas». Al quitarlo, la página queda como antes (los párrafos se devuelven sin recrear vídeos ni tuits incrustados).
- **Datos de la página** (párrafos y tiempo de lectura): solo los muestra la tarjeta «🎯 Tu lectura» de Foco TDAH, y solo mientras hay una simplificación, un resaltado o una lectura enfocada en marcha.
- **Al actualizar desde la 0.4.5 o anterior**, CLYAR apaga una vez en tus ajustes guardados las ayudas que antes venían encendidas (negritas, regla, modo teatro, ocultar distracciones, avisos de pausa, subrayar enlaces y pictogramas). El resto de tu personalización (tamaño, colores, «Sin anuncios») se conserva.

## Panel mínimo (versión 0.4.6)
- **Pie mínimo**: en Lectura Fácil, Dislexia y Foco TDAH, solo «↺ Restablecer vista» y «🔒 En tu equipo»; en Alto Contraste y sin perfil, solo «🔒 En tu equipo». Fuera «Compatibilidad WCAG AAA», «🔊 Escuchar» (la voz está en «Escuchar la página» de cada vista), «Colapsar panel» y «Ayuda y soporte».
- **«Ver guía de CLYAR»**: botón derecho sobre el icono de CLYAR. Abre el panel y vuelve a mostrar la guía del perfil abierto desde el paso 1 (sin perfil, recuerda que hay que elegir uno).
- **Tarjeta «Sin anuncios»**: solo el título y el interruptor. Los huecos se limpian siempre que está encendido (ver «Sin anuncios»); «Permitir anuncios en esta web» está en el menú del botón derecho.
- **Sin tarjeta de estado**: Lectura Fácil y Foco TDAH ya no tienen la tarjeta «Estado del análisis ARASAAC» (nivel, párrafos adaptados, botón de pictogramas). Al simplificar, el panel avisa «Simplificando la página: los párrafos se adaptan según los lees.» y el botón pasa a «↺ Quitar simplificación». La ventana de pictogramas se abre desde «Pictogramas» (desde la 0.4.7, en «Más ayudas»).

## Mejoras para la segunda ronda de evaluación (versión 0.4.11)
- **Resumen completo más completo en noticias**: en textos de menos de 1.000 palabras con partes largas, da 2 o 3 frases por apartado (antes, casi siempre 1). En las dos noticias de la evaluación pasa del 11-12 % del texto al 15-29 %. Sigue copiando solo frases del original.
- **Mensajes más claros**: cada aviso dice qué ha pasado y qué hacer, sin palabras técnicas ni errores internos. «Personalizado (HEX)» se llama ahora «Elegir mis colores», y la comprobación dice «✓ Se lee bien» o «✗ Se lee mal». El mínimo de palabras de una selección es el mismo en el panel y en el botón derecho: 12 para resumir y 8 para simplificar.
- **Siempre se ve en qué perfil estás**: la cabecera del panel, que no se mueve, muestra el perfil elegido y dice «en pausa en esta pestaña» si CLYAR no está activo en ella.
- **Panel menos cargado**: iconos de un solo color (las 4 tarjetas de perfil conservan el suyo), herramientas en una lista, ayudas más cortas y secciones plegadas en Dislexia y Alto Contraste. A 320 px de ancho, Dislexia pasa de 3088 a 1920 px de alto y Alto Contraste, de 2649 a 1635.
- **Icono de menú de las webs visible**: el de El Periódico (tres barras blancas) desaparecía con los temas claros, y el de El Mundo (negras), con los oscuros. Ahora se ven dos de las tres barras en todos los temas. Prueba: `demo/estilos-test.html`, `#iconos-barras`.
- **Límites conocidos**: en El Periódico, con un tema oscuro no se lee «Suscríbete y accede…» (es contenido de otra web) y con un tema claro no se ve el icono de usuario.
- **Si actualizas CLYAR con una página abierta**, recárgala: así, al quitar CLYAR, su código queda exactamente como estaba.

## Arreglos tras la evaluación experta (versión 0.4.10)
- **Logos de los periódicos visibles con los temas claros**: el nombre de El Periódico es una imagen blanca pintada como fondo de la cabecera; con un tema claro quedaba blanco sobre blanco. Ahora esos logos también llevan detrás una placa clara u oscura cuando no se leerían (3:1 o más). Solo se usa con logos (nombre de archivo o clase con pistas como «negativo», «white» o «logo») en la cabecera. Prueba: `demo/estilos-test.html`, cabecera roja `#cabecera-roja`.
- **«Resumir selección» y «Simplificar selección» se distinguen**: debajo de cada nombre dice qué se obtiene: «Solo las ideas principales» y «El mismo texto, con frases más fáciles».
- **Tamaño de letra y regla a la vista**: en Lectura Fácil y Foco TDAH, «Tamaño de letra» y «Regla de lectura» están justo bajo las herramientas, sin desplegar nada. El resto de «Personalizar la lectura» sigue plegado. En la 0.4.10 Dislexia no cambió; desde la 0.4.11 funciona igual que las otras dos. Se configura en `lib/config.js` → `vistas.orden.<perfil>.letraALaVista`.
- **Alto Contraste más corto**: «Elegir mis colores» (en la 0.4.10, «Personalizado (HEX)») es la primera pestaña y ya está elegida al entrar; el color de acento, «Tarjetas de noticia» y «Adaptar colores de la web» van en «Más opciones de color», plegado. La sección 1 pasa de 1104 a 655 px de alto en un panel de 320 px.
- **Errores de color junto a su campo**: en Alto Contraste, un código mal escrito o un color con poco contraste deja su aviso debajo, en texto, hasta que se corrige (antes desaparecía a los 6 segundos). Si solo falta la «#», lo dice. Con un código mal escrito no se guarda.
- **«Mi tema» no se pierde sin querer**: al guardar otros colores, CLYAR pregunta «¿Sustituir «Mi tema»?» y enseña el guardado y el nuevo. «Cancelar» o Escape no cambian nada.
- **Resumen completo en noticias** (medido, sin cambios): en las dos noticias de la evaluación ocupa el 10,7 % y el 11,8 % del texto, y sale casi igual que el resumen corto (una frase por apartado). Se mejoró en la 0.4.11.

## Resúmenes por apartados y resumen completo (versión 0.4.9)
- **Sin referencias**: al resumir una página se dejan fuera las referencias y notas («Consultado el…», «↑ …»), los apartados «Referencias», «Notas», «Bibliografía», «Enlaces externos», «Véase también» y «Fuentes», las fichas, el índice, los cuadros de navegación y los avisos del sitio. El texto va sin las llamadas «[1]» ni «[editar]». Prueba: `demo/referencias-test.html`.
- **Frases enteras**: el corte de frases ya no se para en abreviaturas ni iniciales («Sr.», «art.», «p. ej.», «Real Madrid C. F.», «EE. UU.», «a. C.», «J. R. R. Tolkien»). Límite conocido: «… del grupo B. Courtois…» no se corta.
- **Título de la página sin el nombre del sitio**: «Resumen de «Thibaut Courtois»», no «… - Wikipedia, la enciclopedia libre».
- **Resumen corto por apartados**: si la página tiene títulos (h2/h3), cada punto sale primero de un apartado distinto, empezando por los de más peso; sin títulos, de partes distintas del texto. Los puntos salen en el orden del texto.
- **Resumen completo, en una ventana aparte** (`resumen/`): «De qué trata» (la misma idea que el corto), «Lectura de X min en lugar de Y min», el índice de apartados, un párrafo por apartado (de 1 a 3 frases copiadas del original, en su orden) con «Ir al texto ›», y «Datos importantes». Botones Copiar, Escuchar todo (solo voces locales), Guardar (descarga un .html) y Cerrar. Como el resultado del panel, va ligado a su página: en otra pestaña se oculta, si la página cambia se borra, e «Ir al texto» solo actúa en su página. Se ve con la letra y los colores elegidos. En Lectura Fácil, una frase por línea; en Dislexia, «🔊 Escuchar» en cada apartado; en Foco TDAH, apartados plegables (el primero abierto) y «Apartado n de m». No entran frases en primera persona sin comillas ni citas a medias (el autor de la cita está en otra frase). Con menos de 12 frases no hay resumen completo: la ventana dice que el «📰 Resumen corto» ya recoge sus ideas.

- **Los dos resúmenes, juntos**: en Lectura Fácil, Dislexia y Foco TDAH, la herramienta «Resumir toda la página» pasa a ser una fila con dos botones, **«📰 Resumen corto»** (en el panel, como antes) y **«📖 Resumen completo»** (abre la ventana y lo anuncia: «Resumen completo abierto en una ventana nueva»). El resultado del corto lleva también «📖 Ver resumen completo», de la misma página.
- **«Opciones de la página»**: «Sin anuncios» y «Cuándo se aplica CLYAR» van juntos, con ese título, al final del panel en las 5 vistas.

## Panel más corto (versión 0.4.8)
- ~~Perfil en una fila~~: la fila «Perfil: <nombre> · Cambiar ▾» de la 0.4.8 se quitó en la 0.4.9; las 4 tarjetas vuelven a estar siempre a la vista.
- **Resultados arriba**: el resumen y los demás resultados salen encima de las herramientas, con **«✕ Cerrar resultado»**. Al generarse, el panel se desplaza hasta él y el foco va a su título; al cerrarlo, el foco vuelve al botón que lo pidió.
- **«Sin anuncios» y «Cuándo se aplica CLYAR»** pasan al final, debajo de las herramientas (en Alto Contraste, tras sus 5 secciones). La primera herramienta sube unos 230-270 px.
- **Anillo de foco de «Pausar»**: solo al llegar con el teclado (Tab), no al hacer clic.
- Botones nuevos de 44 px de alto como mínimo; nada depende solo del color (la tarjeta activa dice «Activo ahora» y lleva ✓).

## Resultados ligados a su página (versión 0.4.8)
- Cada resumen, simplificación de una selección o «Dividir en partes» del panel recuerda la página de la que sale (pestaña, dirección y título) y lo dice en el título: «Resumen de «título de la página»».
- Si cambias a otra pestaña, el resultado se oculta; al volver, se ve otra vez. Si esa pestaña va a otra dirección, se borra. «Ir al texto ›» solo actúa en la página de origen; desde otra, avisa «Este resultado es de otra página».

## Resumen extractivo y mismo panel en los 3 perfiles de lectura (versión 0.4.7)
- **El resumen solo copia frases del texto**: no escribe frases nuevas ni cambia palabras. Como mucho quita un paréntesis o un inciso inicial («Nacido en Pamplona (22-6-1996), …, Mikel Merino ha construido…» → «Mikel Merino ha construido…»); lo quitado que tenga cifras o nombres pasa a **«Datos importantes»**. Nunca quita negaciones.
- **Cada perfil da lo que promete**: Lectura Fácil, idea principal y de 3 a 5 puntos de hasta unas 18 palabras; Dislexia, de 3 a 5 de hasta 20 (a igual valor, la frase con palabras más cortas); Foco TDAH, **3 puntos**. La idea principal no se repite como punto. Ninguna frase de más de 30 palabras entra en el resumen, **con una excepción** (0.4.8): si con ese límite no se llega al mínimo de puntos del perfil, el límite sube a 45 solo para los puntos (la idea no cambia).
- **«Este texto ya es corto»**: si el texto tiene pocas frases (las del resumen más una), no se resume. Desde la 0.4.8 no cuentan los rótulos («Artículo 1.», «Objeto de la ley.», «…tiene por objeto:»): un artículo de ley con 3 frases reales también da el aviso.
- **«Ir al texto ›»** en la idea y en cada punto del resumen de la página: lleva al párrafo de donde sale.
- Al resumir una página se dejan fuera los bloques que son casi todo enlaces (titulares de otras noticias, «Ofertas. …»).
- **Mismo panel en Lectura Fácil, Dislexia y Foco TDAH**: las mismas 12 herramientas con los mismos nombres (Resumir selección, Resumir toda la página —desde la 0.4.9, «📰 Resumen corto» y «📖 Resumen completo»—, Dividir en partes, Simplificar selección, Simplificar página, Palabras difíciles, Resaltar ideas clave, Comparar con el original, Escuchar la página, Pictogramas, Leer y resumir archivos, Guardar resúmenes) y la misma sección **«Personalizar la lectura»** (letra, interlineado, espaciado, negritas, alineación, regla de lectura, fondo antirreflejo, Modo Teatro, Ocultar distracciones y aviso de descanso). Cada perfil pone arriba las suyas (Lectura Fácil: simplificar; Dislexia: escuchar, y desde la 0.4.8 también «Resumir toda la página»; Foco TDAH: resumen en 3 puntos y partes) y el resto queda plegado en **«Más ayudas»**. El orden está en `lib/config.js` → `vistas`. Alto Contraste no cambia (solo visual).

## Qué hace cada parte
| Archivo | Qué hace |
|---|---|
| `manifest.json` | Configuración de la extensión (Manifest V3) |
| `background.js` | Inyecta CLYAR en la pestaña donde se pide (única lista de archivos) y lleva el estado de cada pestaña; sitios fijados y arranque automático; atajo de teclado; menú del botón derecho; reglas de anuncios; calcula los textos largos con el motor; busca pictogramas en ARASAAC y guarda sus imágenes |
| `reglas/` | Lista propia de bloqueo de anuncios (97 dominios de 66 redes publicitarias) para el bloqueo de red de Chrome (`declarativeNetRequest`). Ver `reglas/LEEME.md` |
| `lib/ventanas.js` | Abre la ventana de pictogramas (una sola) desde el panel o el menú del botón derecho, y (0.4.9) la del resumen completo |
| `pictos/` | Ventana aparte con los pictogramas ARASAAC de la página que se está leyendo (no se insertan en el texto) |
| `resumen/` | (0.4.9) Ventana aparte con el resumen completo de la página, por apartados |
| `sidepanel/vistas.js` | Plantillas del panel: una vista distinta por perfil (inicio, Lectura Fácil, Dislexia, TDAH, Alto Contraste) |
| `sidepanel/sidepanel.js` | Lógica común del panel: ajustes, acciones, resúmenes, archivos, historial |
| `sidepanel/sidepanel.css` | Estilos, con un tema por perfil |
| `img/` | Logos de CLYAR (versión clara y oscura, fondo transparente) |
| `docs/analisis.md` | Análisis de algoritmos de resumen y de las necesidades de cada perfil |
| `docs/p3/` | Práctica 3: flujos de las 3 tareas críticas, autoevaluación heurística y alcance de la versión evaluada |
| `demo/usabilidad/` | Escenarios locales de la prueba de usabilidad (hoja de tareas y 2 artículos de ejemplo) con «Restablecer todo» |
| `usabilidad/` | Herramientas de evaluación (observación, encuesta, calculadora SUS, plantilla de informe y guion de reinicio). No forman parte de la extensión |
| `content/` | Lo que se hace sobre la página: párrafos adaptados, tarjeta de la selección, resaltado, modo foco, regla, voz, *Restablecer* y *desactivar*. `content/auto.js` solo lo usan los sitios fijados y el arranque automático. `content/anuncios.js` (0.4.6) oculta los huecos de anuncios con «Sin anuncios» encendido, aparte del resto |
| `lib/motor.js` | Motor de texto: la API común (simplificar, resumir, idea principal, palabras clave, vocabulario, esquema) con caché; lo usan la página, el panel y el service worker |
| `lib/mock.js` | Algoritmos del motor de texto (TextRank, MMR, cobertura de datos, reglas de Lectura Fácil) |
| `lib/resumen.js` | (0.4.7) Resumen extractivo por perfil: elige la idea y los puntos entre las frases del texto y solo les quita paréntesis o incisos que sobran. (0.4.9) Reparte los puntos por apartados y hace el resumen completo (`resumirCompleto`) |
| `lib/nlp.js`, `lib/calidad.js` | Frases, sílabas y verbos; revisión de un texto frente a su original (los usa el resumen desde la 0.4.7) |
| `lib/config.js` | Configuración fija del motor y de los temas de color (interruptores y `version`, que hay que subir si cambia el resultado del motor) |
| `lib/voz.js` | Lectura en voz alta solo con voces locales |
| `lib/profiles.js` | Ajustes de los 4 perfiles (Lectura Fácil, Dislexia, Foco TDAH, Alto Contraste), temas de color y paletas de acento |
| `lib/colores.js` | Ajuste de colores por contraste conservando el matiz (OKLCH), colores con significado y simulación de daltonismo para las pruebas |
| `lib/storage.js` | Ajustes e historial en `chrome.storage.local` |
| `viewer/` | Pestaña con el resumen de un archivo/página y la vista **Comparar** original vs. adaptado |
| `fonts/` | Atkinson Hyperlegible y OpenDyslexic (licencia OFL) |
| `lib/pdf.min.js` | pdf.js 3.11 para leer PDF |

## Cómo probar las 9 tareas críticas
| # | Tarea | Cómo probarla | Caso de error |
|---|---|---|---|
| 1 | Resumir texto | Selecciona un párrafo → panel **Resumir selección** / **Simplificar selección**, o botón derecho → *Resumir con CLYAR* | Selecciona 2-3 palabras → aviso "muy corto" (menos de 12 palabras para resumir u 8 para simplificar) |
| 2 | Leer archivos | Panel → *Leer y resumir documentos* → arrastra un PDF o TXT | Sube un `.docx` o `.exe` → aviso con formatos válidos |
| 3 | Simplificar web | Panel → *Simplificar página web completa* → *Simplificar página* (se adapta al bajar; el mismo botón pasa a *↺ Quitar simplificación*) | Ábrelo en `chrome://settings` → "página no apta" |
| 4 | Guardar resumen | Panel → *Guardar resumen de esta página* (historial + descarga .html) | Almacenamiento lleno → aviso |
| 5 | Personalizar configuración | Panel → *Personalizar la lectura* / *Color y contraste* | El contraste insuficiente se marca en rojo |
| 6 | Personalizar fuente actual | Cambia tamaño o fuente: se aplica al momento en la página y en el visor | — |
| 7 | Perfil inicial | Pulsa uno de los 4 perfiles del panel; pulsarlo otra vez lo cierra | Sin perfil elegido → la página no cambia |
| 8 | Comparar | Panel → *Comparar con el texto original* | — |
| 9 | Resaltar palabras | Panel → interruptor *Subrayar ideas principales* (apagado de inicio) y *Volver a analizar* | — |

Siempre: **↺ Restablecer vista** deja la página exactamente como estaba, y cada párrafo adaptado tiene su botón **Ver original**.

## Evaluación de usabilidad (Práctica 3)
- **Versiones**: el equipo evaluador experto usó la 0.4.9 en la primera ronda (tag `p3-evaluacion-2`, 14/12/2026). La **0.4.11** es la de la segunda ronda de expertos y la de los usuarios. Está congelada con el tag `p3-evaluacion-3`, comprobada por el equipo en su Chrome. `p3-usuarios` (0.4.10) y `p3-evaluacion` (0.4.5) se quedan como registro. Ningún tag se mueve. Si un participante usa otra versión, el informe lo indica. Qué hace y qué no: `docs/p3/alcance-version.md`.
- **3 tareas críticas**:
  - T1 Resumir un texto seleccionado (tarea 1 de la tabla de arriba);
  - T2 Simplificar una página web completa (tarea 3);
  - T3 Personalizar los colores y el contraste (tarea 5).

  Pasos, pantallas, validación y mensajes en `docs/p3/flujos.md`. Autoevaluación previa con las heurísticas de Nielsen en `docs/p3/autoevaluacion-heuristicas.md` (no sustituye a los 3 evaluadores expertos).
- **Noticias reales** (0.4.10): las tareas se hacen con las dos noticias que usó el equipo experto (T1 en El Periódico; T2 y T3 en El Mundo), enlazadas desde la hoja de tareas. El aviso de cookies lo decide siempre el participante.
- **Escenarios locales de reserva** (sin internet), **siempre por HTTP local y nunca como `file://`**:
  - arranca el servidor desde la carpeta del proyecto con `& "$env:LOCALAPPDATA\clyar-node\node-v26.13.1-win-x64\node.exe" usabilidad\servir.js`;
  - abre `http://localhost:8080/demo/usabilidad/`. Es la hoja de tareas del participante y no nombra botones; las páginas de reserva están plegadas al final;
  - los escenarios provocan de forma natural los mensajes de validación: selección muy corta (un pie de foto o un titular), código de color sin «#» y colores con poco contraste.

  Detalles en `usabilidad/guia-moderador.md`.
- **Entre participante y participante**: en un perfil de Chrome aparte, solo para las pruebas, se **quita CLYAR y se vuelve a cargar**, para que cada participante empiece como recién instalada. Pasos exactos en `usabilidad/reiniciar.md`.
  - La demo no puede tocar los ajustes de CLYAR, a propósito: una web no debe poder borrarlos.
- **Herramientas** (`usabilidad/`, fuera de la extensión; no se cargan en Chrome):
  - `plantilla-observacion.csv` (separado por «;», para Excel en español);
  - `encuesta.md` (ítems 1-30; el 18 con «No aplica»);
  - `calculadora-sus.html` (un solo archivo, sin red; no guarda nada);
  - `plantilla-informe.md`;
  - `guia-moderador.md` (servidor local, desarrollo de la sesión y nota sobre la red);
  - `reiniciar.md`;
  - `servir.js` (servidor HTTP mínimo, solo en este ordenador y solo de lectura).
- **Privacidad**: participantes solo como U1, U2…, sin nombres ni datos personales. `node tests/unit.js` lo comprueba en `usabilidad/`, `docs/p3/` y `demo/usabilidad/` (correos, teléfonos, DNI/NIE y nombres). Sin telemetría.

## Rendimiento (para no romperlo al cambiar código)
- **Página sin CLYAR**: 0 scripts y 0 KB (antes de la 0.4.4 se cargaban 6 scripts, unos 155 KB, en todas las páginas). Aplicarlo en marca.com cuesta unos 90 ms de inyección, una sola vez.
- **Ajustes en la página** (`content.js`):
  - Cada parte (tipografía, contraste, puntero…) solo se recalcula si su ajuste ha cambiado.
  - Los cambios seguidos se agrupan en un solo fotograma (`requestAnimationFrame`).
  - Las pestañas que no se ven esperan a que el usuario vuelva a ellas.
- **Tamaño de letra**: primero se leen todos los tamaños y luego se escriben. Mezclar lecturas y escrituras de estilos bloquea la página.
- **Motor de texto** (0.4.5):
  - La página calcula ella misma lo corto (un párrafo o una selección: menos de 1 ms por párrafo), sin esperar al panel.
  - Lo largo (más de 4.000 caracteres: la idea clave, las palabras clave o el vocabulario de toda la página) se calcula en el service worker de CLYAR, para no parar la página. En una noticia de Marca de 181 párrafos, la idea clave era una tarea de 60-64 ms en la página; ahora hay 0 tareas de más de 50 ms. En un artículo de 5.000 palabras, 0 antes y después.
  - Caché de 200 resultados (por tarea, perfil, versión de la configuración y texto): el mismo texto no se procesa dos veces.
  - Las expresiones regulares del diccionario se compilan una sola vez, y en textos largos TextRank se calcula por bloques de 150 frases.
- **Simplificar la página**:
  - Un párrafo solo se adapta si se queda en pantalla un momento. Si el usuario pasa de largo haciendo scroll, no se calcula y se adaptará cuando vuelva a él.
  - En pestañas ocultas no se calcula nada.
- **Relevo de versiones** (`window.__clyar`): al recargar la extensión, el script antiguo que sigue en las pestañas abiertas se retira y limpia lo que había insertado. Antes bloqueaba al nuevo.
- **Panel**: el lector de PDF solo se carga cuando se abre un PDF.
- **Pictogramas**: caché de palabras (guardado agrupado cada 2 s; un fallo de red no se guarda) y de imágenes (Cache API, hasta 500), que llegan a la ventana ya guardadas.

## Sin anuncios
- **Desde la 0.4.4 no depende del perfil.** Elegir un perfil ya no enciende nada de anuncios. Al actualizar desde la 0.4.3, el bloqueo se apaga una vez: vuelve a encenderlo en el panel si lo quieres.
- **Un solo interruptor, «🚫 Sin anuncios»** (apagado por defecto). En el panel solo están el título y el interruptor (0.4.6). Encendido, en todas las páginas:
  1. **Red**: Chrome bloquea las peticiones a las redes de publicidad de `reglas/anuncios.json`. El anuncio no llega a descargarse.
  2. **Huecos** (0.4.6, siempre, sin botón): `content/anuncios.js` oculta los huecos que quedan con unos 40 selectores, los de cada sitio (`reglas/cosmeticos.js`) y dos heurísticas: etiquetas «Publicidad» o «Patrocinado» y marcos con tamaño estándar de anuncio. En páginas en directo revisa lo nuevo cada 500 ms. Es un módulo aparte de CLYAR: funciona aunque CLYAR no esté aplicado en la pestaña.
- **Al encenderlo**, los huecos se ocultan al momento también en las pestañas ya abiertas; para que dejen de descargarse los anuncios hay que recargarlas. **Al apagarlo**, cada página abierta queda exactamente como estaba (sin recargar) y deja de cargarse el módulo en las páginas nuevas.
- **Coste medido en marca.com**: el módulo usa 38-41 ms del hilo principal en total, sin ninguna tarea larga (de más de 50 ms). Con el bloqueo de red, la carga de la página usa la mitad de hilo principal (1450 frente a 2706 ms).
- El icono de CLYAR muestra cuántos anuncios se han bloqueado en la página.
- Si una web deja de funcionar: **botón derecho → «Permitir anuncios en esta web»** (casilla; solo aparece con «Sin anuncios» encendido) y recargar. Los huecos vuelven a verse al momento. Para volver a bloquearlos, desmarcar la casilla.
- **Protecciones para no quitar contenido** (versión 0.3.1):
  - Los selectores usan clases exactas, no trozos de texto: antes `ad-container` también ocultaba `head-container` o `video-ad-container`.
  - Nunca se oculta nada dentro de una figura, foto o reproductor de vídeo, ni un bloque que contenga una foto grande.
  - Una imagen que aún no ha cargado no se toma por icono.
  - No se bloquean los archivos de vídeo publicitario, porque eso deja algunos reproductores en negro.
- **Alto contraste**: las zonas de foto y vídeo no reciben color de fondo, para no tapar la imagen con capas opacas.
- **Versión 0.4.0**:
  - Selectores por sitio en `reglas/cosmeticos.js` (Unidad Editorial: Marca, El Mundo, Expansión…).
  - Etiquetas «Publicidad» detectadas también en atributos y en `::before`, porque Marca la pinta con CSS.
  - La etiqueta gana a «contiene una imagen grande».
  - Veto: nunca se oculta lo que es o contiene una figura, un pie de foto, un vídeo o texto del artículo.
  - Los anuncios dentro de un reproductor se hacen invisibles sin parar el vídeo.
  - «Ocultar distracciones» usa clases exactas y no oculta nada con fotos.
  - El enlace «Publicidad» de menús y pies de página ya no se toma por anuncio.
  - Red: 105 dominios, más una regla de rutas publicitarias (`/pagead/`, `/gampad/`…).
- **Versión 0.4.1**: CLYAR ya no recrea los iframes de la página (tuits, vídeos incrustados) al restablecer o al pausar.
  - Antes, Chrome avisaba de «iframe … sandbox … can escape its sandboxing» y el contenido incrustado se recargaba.
  - Los párrafos con contenido incrustado (`iframe`, `video`…) no se adaptan.
  - Al restablecer solo se reescribe el párrafo que se sustituyó por el texto adaptado; las marcas se deshacen sin tocar el resto.
- **Prueba automática**: `demo/anuncios-test.html` reúne los casos que deben ocultarse y los que no.
- Sin listas externas (EasyList): no hay licencias que cumplir y apenas hay mantenimiento.

## Emojis e iconos de la web
Desde la 0.4.6, los emojis (🇪🇸…) y las imágenes pequeñas que la web pone dentro del texto **se quedan en el texto** salvo que actives **«Quitar emojis del texto»** (apartado de pictogramas de Lectura Fácil, Dislexia y Foco TDAH; apagado por defecto). Activado, pasan a la ventana de pictogramas, en «Iconos del texto»; al apagarlo vuelven al texto. «Restablecer» también los devuelve.

## Temas de color (versión 0.4.2)
- **Fotos de las tarjetas**: muchas webs ponen encima de la foto un enlace transparente que cubre toda la tarjeta. Antes el tema le pintaba el fondo y tapaba la foto (pasaba en la columna lateral de marca.com). Ahora esas capas, y los velos semitransparentes de los avisos de cookies y las ventanas modales, conservan los colores de la web.
- **Colores por tokens**: cada tema sale de 3 colores (fondo, texto y enlace) y de ahí se derivan superficie, bordes, enlace visitado, foco y resaltado, todos con contraste WCAG AA comprobado. La tabla de cada tema está en `tests/CONTRASTES.md` (`node tests/contrastes.js --md`).
- **Estilo más limpio**:
  - los bordes de la web pasan a un color sutil del tema (antes, el color del texto: blancos en los temas oscuros);
  - las imágenes ya no llevan marco;
  - los enlaces solo van en color de enlace y subrayados dentro del texto del artículo; en menús y titulares se subrayan al pasar el ratón o al enfocar;
  - con «Subrayar enlaces» (Alto Contraste, apagado por defecto desde la 0.4.6) se subrayan todos, con línea fina fuera del texto; apagado, los enlaces dentro del texto siguen subrayados (WCAG 1.4.1: no se distinguen solo por el color);
  - las negritas son las de la web.
- **Logos**: si un logo transparente no se vería sobre el tema (por ejemplo, el de El Mundo, negro sobre el tema oscuro), lleva detrás una placa clara u oscura. No se usa `filter: invert`, que estropea las fotos.
- **Iconos dibujados con máscara** (0.4.8): algunas webs (Wikipedia, por ejemplo) dibujan los iconos del menú, la búsqueda o los idiomas con `mask-image`, y su color es el fondo del propio elemento. El tema les ponía su fondo y el icono desaparecía (solo quedaba el borde del botón). Ahora esos iconos toman el color del texto del tema. Interruptor en `lib/config.js` → `estilos.iconosMascara`.
- **Sin huecos** (apagado por defecto): oculta el contenedor que queda vacío al quitar un anuncio.
- **Interruptores**: todo esto se apaga punto por punto en `lib/config.js` (`estilos`).
- **Prueba**: `demo/estilos-test.html` reúne los casos (capa sobre foto, logos oscuros y claros, carga diferida, titulares, botones sociales, hueco de anuncio).

## Novedades de los temas de color (versión 0.4.3)
Solo actúan con un tema de color puesto («Aplicar colores a la página»).
- **Tarjetas de noticia**: las noticias relacionadas (foto + titular, en la columna lateral o en «te puede interesar») salen en un recuadro con el fondo alternativo del tema. El recuadro no mueve nada de la página, la foto se sigue viendo entera y el lector de pantalla las anuncia como «Noticia relacionada». La portada de un periódico no se enmarca: solo el contenido relacionado.
- **Colores de la web**: el rojo de un periódico, el verde de «correcto» o el azul de una etiqueta ya no se vuelven del color del texto. Se conservan con su tono y solo se aclaran u oscurecen lo justo para leerse (4,5:1 en el texto; 3:1 en el texto grande, los bordes y los iconos). Los colores con significado (error, correcto, aviso) nunca cambian de tono, y en los temas de daltonismo se distinguen además por lo claros u oscuros que son.
  - No se ajustan: textos sobre degradados o imágenes de fondo, imágenes (llevan placa), canvas, iframes y contenido de otras webs.
- **Color de acento**: en Alto Contraste se elige entre amarillo (por defecto), cian, verde claro, blanco y naranja. Se usa para el foco, los enlaces del texto, las palabras clave (fondo suave) y los colores que no se pueden ajustar. Si eliges a mano un color que no se leería, la página usa uno del mismo tono más claro u oscuro y el panel te lo dice.
- **Interruptores en el panel** (Alto Contraste, sección 1): «Tarjetas de noticia» y «Adaptar colores de la web». Se aplican y se quitan al momento.
- **Cabeceras con capas transparentes**: el logo de marca.com quedaba tapado por la franja de etiquetas, una capa transparente por encima; ahora se ve.
- **Pruebas**: `node tests/colores.js` (ajuste de colores) y `node tests/contrastes.js` (cada tema × paleta, con daltonismo simulado).
- **Letras capitulares** (0.4.6): la primera letra grande de un párrafo (`::first-letter`) y la primera línea con color propio (`::first-line`) se pintan con el color del tema. Antes, en marca.com, la capitular negra desaparecía sobre un tema oscuro y dejaba un hueco de 3 líneas («n el minuto 90…»).
  - Si la capitular tiene color, como una roja, se conserva su tono con contraste de al menos 3:1.
  - El tamaño y la posición son los de la web.
  - Casos de prueba en `demo/estilos-test.html` (sección «Letras capitulares»).

## Personalización compartida
Lo que se cambia en **Alto Contraste** (colores, letra, bordes, puntero, brillo) se guarda solo, en `personal` dentro de `chrome.storage.local`. Se aplica también a Lectura Fácil, Dislexia y Foco TDAH, en la página y en el propio panel. "Restablecer" desde Alto Contraste borra esa personalización.

## Evaluar el motor de texto (`tests/`)
- `tests/corpus/`: 34 textos en español (noticias, un reportaje con entrevista, legal, privacidad, errores, recetas y fichas). Las fuentes y licencias están en `tests/corpus/FUENTES.md`.
- `tests/referencias/`: 10 adaptaciones a Lectura Fácil escritas a mano.
- `node tests/evaluar.js --md`:
  - compara la línea base 0.4.1 con el código actual;
  - mide frases, palabras por frase, frases cortas, repeticiones y cobertura de datos (cifras, fechas y nombres);
  - escribe la tabla en `tests/RESULTADOS.md`.
- `node tests/evaluar.js --detalle 01,02` muestra el original y las salidas de esos textos.
- `node tests/resumen.js --md` → `tests/RESUMEN.md`: criterios del resumen con cada perfil (Lectura Fácil, Dislexia, Foco TDAH) frente al resumen de la 0.4.6 (`tests/baseline/mock-0.4.6.js`): idea repetida como punto, conectores sueltos, puntos dentro del tope de palabras, número de puntos, cobertura de cifras y nombres, problemas graves y palabras que no están en el original. `--detalle 26,31` muestra las salidas; `--fallos`, qué falla en cada texto.
- `tests/EJEMPLOS_COMPRESION2.md` (0.4.8): los 8 ejemplos del corpus de la compresión fase 2 (aposición y relativa final), que siguen **apagadas** en `lib/config.js` (decisión del 08/12/2026: no se encienden).
- `node tests/unit.js`: pruebas unitarias (sílabas, INFLESZ, detector de verbos, revisor y reparación, caso MARCA Leyenda, motor y su caché, voz local, búsqueda de palabras que no deben aparecer en el proyecto y comprobación de que no hay datos personales en los materiales de la evaluación).
  - **Huella del motor** (`tests/huella-motor.json`): si cambias `lib/mock.js`, `lib/motor.js` o la configuración del motor, la prueba falla hasta que subas `version` en `lib/config.js` (así la caché no devuelve resultados antiguos). Después: `node tests/unit.js --actualizar-huella`.
- `node tests/informe-verbos.js` → `tests/INFORME_VERBOS.md`: qué frases marca el detector como «sin verbo» o «dudosas».
- `tests/evaluar.html`: la misma evaluación abriéndola en Chrome, sin instalar nada (solo el código actual).
- Los interruptores de cada mejora están en `lib/config.js`.
- No hace falta instalar nada con npm: solo Node.
- La carpeta `tests/` no se usa en la extensión.

## Depurar
- Errores de la página: F12 en la pestaña (consola del content script). Solo hay content script en las pestañas donde CLYAR está aplicado.
- Errores del panel: clic derecho dentro del panel → *Inspeccionar*.
- Errores del background: enlace *service worker* en `chrome://extensions`.

## Pendiente / fuera del prototipo
- **Chrome Web Store: no se publicará.** El código está en un repositorio privado de GitHub y la extensión se instala a mano.
- Versión móvil (fuera del alcance según el documento).
- Sugerencias de otros usuarios (Req. 13): necesitaría un servidor.
- Hacer preguntas al texto: función posterior.
- Pictogramas: se ven en su propia ventana (apartado «Iconos ARASAAC y pictogramas» de Lectura Fácil, Dislexia y Foco TDAH, o botón derecho → «Ver pictograma de…»), nunca dentro del texto. Son de [ARASAAC](https://arasaac.org) (Gobierno de Aragón), licencia CC BY-NC-SA. Hace falta conexión la primera vez que se ve cada uno; no se empaquetan con la extensión.
