# CLYAR · Flujos de las 3 tareas críticas (Práctica 3)

Versión que prueban los usuarios y la segunda ronda de expertos: **0.4.11** (tag `p3-evaluacion-3`, que se crea cuando el equipo la compruebe en su Chrome). En la primera ronda, el equipo evaluador experto usó la **0.4.9** (tag `p3-evaluacion-2`); la 0.4.10 corrigió H1-H4 y la 0.4.11, H5 y H6 (ver [`autoevaluacion-heuristicas.md`](autoevaluacion-heuristicas.md)). Desde la 0.4.10 las tareas se hacen con las dos noticias reales que usó el equipo experto (T1 en N1, El Periódico; T2 y T3 en N2, El Mundo), con los escenarios locales de `demo/usabilidad/` de reserva. Las tres tareas salen de la tabla «Cómo probar las 9 tareas críticas» del `README.md` y de las «Pantallas de flujo crítico» de `docs/justificacion-pantallas.md`. El equipo las confirmó el 03/12/2026. La versión 0.4.5 (tag `p3-evaluacion`) se queda como registro; qué cambió está en [`autoevaluacion-heuristicas.md`](autoevaluacion-heuristicas.md).

| P3 | Tarea | Número en el README | Perfil donde se prueba |
|---|---|---|---|
| **T1** | Resumir un texto seleccionado | tarea 1 | Lectura Fácil (también en Dislexia y Foco TDAH) |
| **T2** | Simplificar una página web completa | tarea 3 | Lectura Fácil |
| **T3** | Personalizar los colores y el contraste | tarea 5 | Alto Contraste |

Los mensajes de esta página se han copiado del código de la versión 0.4.11 (se indica dónde). Ninguno es inventado. En el panel, los avisos breves salen en una zona `role="status"` con `aria-live="polite"` (`#toast`): los de éxito duran 3,5 s y los de error, 6 s.

**Pantallas que comparten las tres tareas**
- **Panel lateral** (`sidepanel/`):
  - cabecera fija con el logo, el perfil elegido (0.4.11: «📖 Lectura Fácil», «… · en pausa en esta pestaña», «… · no disponible en esta página» o «Sin perfil elegido») y un botón que dice lo que hará al pulsarlo: «▶ Activar» (CLYAR no está aplicado en la pestaña), «⏸ Pausar» (aplicado) o «— No disponible» (página no apta, botón desactivado); su `aria-label` es «Activar CLYAR en esta pestaña», «Pausar CLYAR en esta pestaña» o «No disponible: CLYAR no se puede usar en esta página» (`sidepanel/sidepanel.js`);
  - debajo, las 4 tarjetas de perfil, siempre a la vista (la activa con ✓ «Activo ahora»; al elegir otra, el foco va a su tarjeta; 0.4.9: se quitó la fila «Perfil: … Cambiar ▾» de la 0.4.8); después, la vista del perfil abierto y, al final, «Opciones de la página» (0.4.9) con la tarjeta «🚫 Sin anuncios» (solo el interruptor) y «Cuándo se aplica CLYAR»;
  - (0.4.8) los resultados (resumen, Lectura Fácil de la selección, partes) salen arriba de las herramientas: el panel se desplaza hasta ellos, el foco va a su título y «✕ Cerrar resultado» (arriba a la derecha) los cierra y devuelve el foco al botón que los pidió;
  - pie: en Lectura Fácil, Dislexia y Foco TDAH, «↺ Restablecer vista» y la etiqueta «🔒 En tu equipo»; en Alto Contraste, solo la etiqueta;
  - la primera vez que se abre cada perfil sale una guía de 4 pasos con «Siguiente» y «Saltar tutorial». Se vuelve a ver con «Ver guía de CLYAR» (botón derecho sobre el icono de CLYAR).
- **Página web**: el artículo que se lee, con lo que CLYAR le añade (párrafos adaptados, tarjetas de resultado).
- **Mismo panel en Lectura Fácil, Dislexia y Foco TDAH** (0.4.7): las mismas 12 herramientas con los mismos nombres; cada perfil pone arriba las suyas («Herramientas») y el resto va plegado en «Más ayudas». La letra, la regla, el Modo Teatro y el aviso de descanso están en «Personalizar la lectura», igual en los 3. (0.4.10) En Lectura Fácil y Foco TDAH, «Tamaño de letra» y «Regla de lectura» salen de esa sección y quedan a la vista justo bajo las herramientas; el resto sigue plegado. (0.4.11) En Dislexia, igual: antes salía abierta con todo dentro.
- **Nada se hace solo** (0.4.6): elegir un perfil solo cambia el aspecto (letra, espaciado, colores). Simplificar, resumir o marcar palabras se hace siempre al pulsar su botón.

---

## T1 · Resumir un texto seleccionado (README, tarea 1)

**Objetivo del usuario**: entender de qué trata un fragmento largo sin leerlo entero.

### Pasos
1. Abre el panel de CLYAR (icono de la barra o Alt+Mayús+L) y pulsa la tarjeta **Lectura Fácil**.
   - Mensaje: «Perfil «Lectura Fácil» activado» (`sidepanel/sidepanel.js`). La página no se simplifica: solo cambia la letra.
2. En la página, selecciona con el ratón uno o varios párrafos.
3. Hay dos caminos:
   - **Panel**: «Herramientas» → **«Resumir selección»** (tercera de Lectura Fácil; en Dislexia y Foco TDAH, también entre las de arriba). (0.4.10) Debajo del nombre dice «Solo las ideas principales»; el botón de al lado, «Simplificar selección», dice «El mismo texto, con frases más fáciles» (antes decían «Selecciona un texto en la página y pulsa aquí» y «Pasa a Lectura Fácil el texto seleccionado», y se confundían: H4).
   - **Página**: botón derecho sobre la selección → «Resumir con CLYAR».
4. Lee el resultado. Desde ahí puede copiarlo, escucharlo, cerrarlo o, en la página, ver el original.

### Pantallas
- Panel → vista de Lectura Fácil → sección «Resultado» (`#resultado`; 0.4.8: arriba de «Herramientas», título `h2` con el foco y cuerpo con `aria-live="polite"`).
- Página → tarjeta «📝 Resumen» (`role="region"`, `aria-label="Resumen de CLYAR"`), justo debajo del párrafo donde termina la selección.

### Validación
| Caso | Camino | Mensaje (literal) | Dónde está |
|---|---|---|---|
| Nada seleccionado | Panel | «Primero selecciona en la página, con el ratón, el texto que quieres resumir. Después pulsa otra vez el botón.» | `sidepanel/sidepanel.js` |
| Selección de menos de 12 palabras | Panel | «El texto es muy corto para resumirlo: «…». Selecciona un párrafo entero y prueba otra vez.» | `sidepanel/sidepanel.js` |
| (0.4.7) Texto con pocas frases (las del resumen más una, sin contar los rótulos desde la 0.4.8; en un solo párrafo largo, por ejemplo) | Panel | «Este texto ya es corto: se entiende mejor leyéndolo entero.» | `sidepanel/sidepanel.js` (`MSG_CORTO`) |
| (0.4.7) Texto con pocas frases | Menú contextual | «Este texto ya es corto: se entiende mejor leyéndolo entero.» | `content/content.js` |
| Selección de menos de 12 palabras (8 si se pide simplificar) | Menú contextual | «⚠️ El texto es muy corto para resumirlo.» (o «para simplificarlo.») + «Has seleccionado: «…». Selecciona un párrafo entero y prueba otra vez.» | `content/content.js` (`tarjetaSeleccion`) |
| Página interna de Chrome | Panel | «CLYAR no puede leer esta página. Abre una noticia o un artículo y prueba ahí.» | `sidepanel/sidepanel.js` |

Los errores del panel salen dentro de la propia sección «Resultado», en la misma zona donde se esperaba el resumen, con el motivo y lo que hay que hacer.

(0.4.11) El mínimo es el mismo en el menú y en el panel: 12 palabras para resumir y 8 para simplificar (`lib/config.js`, `seleccion`), y el aviso del menú dice lo que se pidió. Hasta la 0.4.10 decía «simplificarlo» también al resumir.

### Retroalimentación en el éxito
- **Panel**: título «Resumen de tu selección en «título de la página»» (0.4.8: el resultado va ligado a su página; con otra pestaña activa se oculta y, si la pestaña navega a otra dirección, se borra), «💡 Idea principal», los puntos del resumen (0.4.7: frases copiadas del texto, como mucho sin un paréntesis o un inciso inicial; Lectura Fácil y Dislexia de 3 a 5 puntos, Foco TDAH 3; la idea no se repite como punto), «Datos importantes» (cifras y nombres que no entraron en los puntos o que salían en lo que se quitó) y la nota «✓ Se conservan X de Y cifras y nombres del texto original.». Si con el techo de 30 palabras no se llega al mínimo de puntos del perfil, los puntos se vuelven a elegir con un techo de 45 (0.4.8; la idea no cambia); si aun así faltan, la nota «El resumen tiene pocos puntos porque muchas frases del texto son muy largas.» (`sidepanel/sidepanel.js`). Botones «Copiar» («Copiado ✓ Ya puedes pegarlo donde quieras.») y «🔊 Escuchar» al pie, y «✕ Cerrar resultado» arriba (0.4.8). «Ir al texto ›» de cada punto (resumen de la página) solo actúa en su página; desde otra avisa «Este resultado es de otra página: «título». Vuelve a ella para ir al texto.».
- **Página**: tarjeta con «Procesando…» y, al terminar, la idea, los puntos y «Datos importantes:». Botones «Ver original» / «Ocultar original», «🔊 Escuchar» y «Cerrar ✕».

### Con la página entera (0.4.9)
La tarea T1 se evalúa con la selección, pero en la misma vista el participante encuentra, desde la 0.4.9, una fila con dos botones para la página entera (antes, «Resumir toda la página»):
- **«📰 Resumen corto»** (misma acción que antes, `resumir-pagina`): «Resumen de «título de la página»» (sin el nombre del sitio: «Thibaut Courtois», no «Thibaut Courtois - Wikipedia, la enciclopedia libre»), idea principal y puntos con «Ir al texto ›». No entran referencias, notas, fichas, índices ni avisos del sitio; si la página tiene apartados, cada punto sale primero de un apartado distinto, en el orden del texto. Al pie, «📖 Ver resumen completo».
- **«📖 Resumen completo»**: abre una ventana aparte y el panel lo anuncia: «Resumen completo abierto en una ventana nueva» (`sidepanel/sidepanel.js`, acción `resumen-completo`). En la ventana (`resumen/resumen.js`):
  - mientras calcula: «Resumiendo la página en tu equipo…»;
  - «De qué trata» (la idea del resumen corto), «Lectura de X min en lugar de Y min» (o «N palabras en lugar de M» si el texto es de 1 minuto), «Apartados» (índice con enlaces), un párrafo por apartado con «Ir al texto ›», «Datos importantes» y la nota «Frases copiadas del texto original, sin palabras nuevas. Procesado en tu equipo.»;
  - pie: «📋 Copiar» («Copiado ✓ Ya puedes pegarlo donde quieras.»), «🔊 Escuchar todo» (pasa a «⏹ Parar»), «💾 Guardar» («Resumen guardado ✓ Está en tus descargas.») y «✕ Cerrar»;
  - Lectura Fácil: una frase por línea; Dislexia: «🔊 Escuchar» en cada apartado; Foco TDAH: apartados plegables (el primero abierto) y «Apartado n de m».
- **Mensajes de la ventana**:

| Caso | Mensaje (literal) |
|---|---|
| Texto con pocas frases (las del resumen más una) | «Este texto ya es corto: se entiende mejor leyéndolo entero.» |
| Menos de 12 frases | «Este texto tiene pocas frases. Usa el «📰 Resumen corto» del panel: ya recoge sus ideas.» |
| Otra pestaña activa | «Este resumen es de «título»: vuelve a esa pestaña para verlo, o resume la página que estás leyendo.» + «▶ Resumir esta página» |
| «Ir al texto ›» con otra pestaña activa | «Este resumen es de otra página: «título». Vuelve a ella para ir al texto.» |
| Página interna de Chrome, PDF o pestaña vacía | «CLYAR no puede leer esta página. Abre una noticia o un artículo y prueba ahí.» |
| Sin voz en español instalada | el mensaje de siempre de `lib/voz.js` (solo voces locales) |

---

## T2 · Simplificar una página web completa (README, tarea 3)

**Objetivo del usuario**: leer un artículo entero con frases más cortas y palabras más sencillas, y poder volver al texto original.

### Pasos
1. Con un artículo abierto, abre el panel y pulsa la tarjeta **Lectura Fácil**.
   - **Desde la 0.4.6 el perfil no simplifica la página al elegirlo**: hay que pedirlo.
2. «Herramientas» → **«Simplificar página»** (0.4.7: la primera de Lectura Fácil; antes, herramienta 3 de 10).
3. Baja por la página: cada párrafo se adapta cuando lleva 350 ms en pantalla.
4. Para comparar un párrafo, pulsa «Ver original» a su lado («Ver adaptado» para volver).
5. Para dejar la página como estaba: el mismo botón, que ahora dice «↺ Quitar simplificación»; o «↺ Restablecer vista» en el pie del panel; o «⏸ Pausar» en la cabecera; o volver a pulsar la tarjeta del perfil para cerrarlo.

### Pantallas
- Panel → vista de Lectura Fácil: «Herramientas» → «Simplificar página» y pie con «↺ Restablecer vista». **Ya no hay tarjeta de estado** («Estado del análisis ARASAAC») ni contador de párrafos.
- Página → tarjeta «💡 Idea clave de esta sección (Lectura Fácil)» antes del primer párrafo; párrafos adaptados, cada uno con su botón «Ver original».

### Validación
| Caso | Mensaje (literal) | Dónde está |
|---|---|---|
| Página interna de Chrome (`chrome://…`) | Cabecera «— No disponible» (botón desactivado); al pulsar «Simplificar página», «CLYAR no puede leer esta página. Abre una noticia o un artículo y prueba ahí.» | `sidepanel/sidepanel.js` |
| Página sin párrafos de texto | «Esta página tiene muy poco texto para simplificarla. Abre una noticia o un artículo.» | `content/content.js` (`simplificarPagina`) |
| Fallo al simplificar (sin motivo concreto) | «Algo ha fallado. Recarga la página y prueba otra vez.» | `sidepanel/sidepanel.js` |

Si CLYAR no está aplicado en la pestaña, «Simplificar página» funciona igual: carga CLYAR en ella solo para simplificar, sin cambiar la letra ni los colores. La cabecera sigue diciendo «▶ Activar».

### Retroalimentación en el éxito
- Aviso (`aria-live`): «Simplificando la página: los párrafos se adaptan según los lees.» (`sidepanel/sidepanel.js`). No da un número: la adaptación se hace al leer, y un «N de M» tomado al pulsar se quedaría viejo.
- El botón pasa a «↺ Quitar simplificación».
- Mientras se calcula, el párrafo lleva la clase `clyar-cargando`. Al terminar, el texto adaptado y «Ver original».
- Al quitar la simplificación: «Simplificación quitada: vuelves a ver el texto original.» (`sidepanel/sidepanel.js`) y el botón vuelve a «Simplificar página».
- Al restablecer: «Vista restablecida: la página está como al principio ✓» (`sidepanel/sidepanel.js`).
- Al cerrar el perfil: «Perfil «Lectura Fácil» cerrado» (`sidepanel/sidepanel.js`).

---

## T3 · Personalizar los colores y el contraste (README, tarea 5)

**Objetivo del usuario**: leer con unos colores propios (por ejemplo, los de su institución o los que le cansan menos) y que se lean bien.

### Pasos
1. Abre el panel y pulsa la tarjeta **Alto Contraste**.
2. En **1. Esquema de color y contraste**, la única sección abierta al entrar (0.4.11: las secciones 2 a 5 salen plegadas), pestaña «Elegir mis colores». (0.4.10) Es la primera y ya está elegida al entrar: los tres colores se ven sin pulsar nada. «Plantillas y daltonismo» es la segunda pestaña.
3. Cambia «Color de fondo», «Texto principal» o «Enlaces». Puede usar el selector de color o escribir el código en el campo de texto (6 cifras hexadecimales).
4. Mira la comprobación en vivo y la vista previa.
5. Si le gusta, pulsa «💾 Guardar mis colores». Si no, «↶ Deshacer» o «↺ Restablecer».

### Pantallas
- Panel → vista de Alto Contraste → sección 1: pestañas «Elegir mis colores» / «Plantillas y daltonismo» (en este orden desde la 0.4.10), comprobación `#con-check` (`aria-live="polite"`), error de cada color bajo su fila (`#err-contrast-bg`, `-fg` y `-link`, con `aria-live="polite"` y enlazado con `aria-describedby`; 0.4.10), aviso de ajuste `#con-ajuste` y vista previa `#con-preview`. (0.4.10) Color de acento, «Tarjetas de noticia» y «Adaptar colores de la web» van en «Más opciones de color» (`#con-mas-color`), plegado.
- Página: se repinta con los colores elegidos.

### Validación
| Caso | Mensaje (literal) | Dónde está |
|---|---|---|
| Código HEX mal escrito (p. ej. «#12345» o «azul») | (0.4.10 · 1.8) Junto al campo, hasta que se corrige: «✗ Este código de color no vale. Escribe # y 6 números o letras de la A a la F, por ejemplo #1A2B3C.»; el campo queda con `aria-invalid="true"`, lo escrito se conserva y el color no cambia. Hasta la 0.4.9 era un aviso de 6 s | `sidepanel/sidepanel.js` |
| Código HEX sin la almohadilla | Junto al campo, hasta que se corrige: «✗ A este código de color le falta «#» delante. Escribe #» y lo que escribió la persona | `sidepanel/sidepanel.js` |
| Texto o enlaces con menos de 4,5:1 sobre el fondo | Junto a ese color: «✗ Se lee mal sobre este fondo: X:1. Hace falta 4,5:1 o más: elige un color más oscuro.» (o «más claro»), hasta que se corrige. Se puede guardar igual: el error sigue a la vista | `sidepanel/sidepanel.js` |
| Guardar con un código mal escrito | No guarda y lleva el foco a ese campo, que ya dice qué falla | `sidepanel/sidepanel.js` |
| Guardar con otro «Mi tema» ya guardado | Diálogo «¿Sustituir «Mi tema»?» con los colores guardados y los nuevos. «Cancelar» (foco inicial) y Escape no cambian nada: «No se ha cambiado «Mi tema».»; «Sustituir» guarda. Con los mismos colores no pregunta | `sidepanel/vistas.js` (`#confirmar-tema`), `sidepanel/sidepanel.js` |
| Contraste por debajo de 4,5:1 | Comprobación en rojo: «✗ Se lee mal (WCAG 2.2, 4,5:1) · Texto X:1 · Enlaces Y:1»; la etiqueta de la sección pasa a «Se lee mal» | `sidepanel/sidepanel.js` |
| Color que la página tiene que corregir para que se lea | «⚙️ Tu color de texto (…) no se leería bien sobre este fondo: en la página se usa … , del mismo tono pero más claro/más oscuro.» | `sidepanel/sidepanel.js` |
| «Deshacer» sin cambios pendientes | «No hay más cambios que deshacer.» | `sidepanel/sidepanel.js` |

### Retroalimentación en el éxito
- Comprobación en verde: «✓ Se lee bien (WCAG 2.2, 4,5:1) · Texto X:1 · Enlaces Y:1», con la etiqueta «Se lee bien» o, desde 7:1, «Se lee muy bien».
- La vista previa y la página cambian al momento.
- Guardar: «Colores guardados ✓ Los tienes en «Plantillas y daltonismo», con el nombre «Mi tema».» (`sidepanel/sidepanel.js`)
- Deshacer: «Último cambio deshecho ↶». Restablecer: «Vista restablecida: la página está como al principio ✓» (o «Ajustes restablecidos ✓» si la página no responde).
- Los colores elegidos se aplican también a los otros 3 perfiles. El panel lo avisa: «💾 Se guarda solo y vale para los 4 perfiles.»

---

## Salidas comunes (control y libertad)
- Volver a pulsar la tarjeta del perfil lo cierra: la pestaña vuelve a su aspecto original («Perfil «…» cerrado»).
- El botón de la cabecera, «⏸ Pausar», quita CLYAR de la pestaña: «CLYAR en pausa en esta pestaña: la página vuelve a verse como antes» (`sidepanel/sidepanel.js`). El foco se queda en el botón, que pasa a «▶ Activar».
- Cada ayuda se quita con el mismo botón que la puso («↺ Quitar simplificación», «↺ Quitar palabras difíciles», «✕ Cerrar ventana de pictogramas»).
- «Ver guía de CLYAR» (botón derecho sobre el icono de CLYAR) vuelve a mostrar la guía del perfil abierto desde el paso 1.

## Comprobado con CDP (Chrome for Testing, 27/12/2026, versión 0.4.11)
- `p3-escenarios.mjs`: 30 comprobaciones, 0 fallos: las 3 tareas en los escenarios de reserva con los mensajes de esta página.
- Panel (`c-panel.mjs` 85, `p14-check.mjs` 47, `test-c.mjs` 67, `p6-panel.mjs` 24, `p4-panel.mjs` 29): a 320 y 420 px, el perfil siempre en la cabecera, sin desborde, controles de 24 px o más y texto a 5:1 o más con todo desplegado.
- Colores de T3 (`t18-colores.mjs`): 22 comprobaciones a 320 px y 22 a 420 px, con teclado, 0 fallos.

## Comprobado con CDP (Chrome for Testing, 03/12/2026, versión 0.4.6)
- Las 3 tareas en `demo/usabilidad/`, con sus mensajes de éxito y de error (los de esta página), 0 peticiones fuera del servidor local y 0 errores (`p3-escenarios.mjs`, 29 comprobaciones).
- Elegir Lectura Fácil no adapta ningún párrafo; «Simplificar página» da el aviso de arriba, el botón pasa a «↺ Quitar simplificación», el párrafo de requisitos se adapta y «Ver original» muestra el texto original; el panel no tiene tarjeta de estado ni contador.
- El reinicio de 3 pasos de `usabilidad/reiniciar.md` deja el escenario 2 idéntico a como era sin CLYAR.

## Comprobado con CDP (Chrome for Testing, 08/12/2026, versión 0.4.7)
- `p3-escenarios.mjs` adaptado a la 0.4.7: 0 fallos. Las 3 tareas con sus mensajes, 0 peticiones fuera del servidor local, reinicio de 3 pasos con el escenario 2 idéntico.
- **T1, cambio que hay que observar**: en el escenario 1, seleccionar **solo el primer párrafo** de «Préstamo digital: qué cambia» (4 frases) da ahora «Este texto ya es corto…». Seleccionar **el apartado entero** (2 párrafos) da, desde la 0.4.8 (techo ampliado a 45 porque con el de 30 solo salían 2 puntos), la idea «El cambio más importante afecta al préstamo digital.» y 3 puntos en los 3 perfiles, sin la nota de frases muy largas: «Hasta ahora, cada persona socia podía tener…» (33 palabras), «Con el nuevo contrato, el catálogo pasará de unos 4.000 a más de 11.000 títulos…» (44) y «Las personas que ya tengan cuenta… desde el 1 de febrero.» (30). La frase de los audiolibros y revistas (36) no entra: es un **límite conocido** que se deja así (decisión del 08/12/2026). En la 0.4.7 salían 2 puntos y la nota.
- T2: «Simplificar página» está la primera en «Herramientas» de Lectura Fácil y alterna con «↺ Quitar simplificación» en la misma fila.

## Comprobado con CDP (Chrome for Testing, 08/12/2026, versión 0.4.8)
- `p3-escenarios.mjs`: 30 comprobaciones, 0 fallos (T1 con el título nuevo «Resumen de tu selección en «…»»).
- Panel (`c-panel.mjs`, 85 comprobaciones): Lectura Fácil, Dislexia, Foco TDAH y Alto Contraste a 320 y 420 px con la fila «Perfil: … Cambiar ▾», la lista plegada, sin desborde, «Cambiar», «✕ Cerrar resultado» y «Pausar» de 44 px; con teclado, Enter en «Cambiar» abre la lista con el foco en la tarjeta activa y Escape la pliega; el resumen sale arriba, el foco va a su título y al cerrarlo vuelve a «Resumir toda la página»; tras un clic, «Pausar» no pinta el anillo de foco, y con el teclado sí.
- Resultado ligado a su página (`b-origen.mjs`, 12): se oculta en otra pestaña y vuelve al regresar; se borra si la pestaña navega; «Ir al texto» no actúa en otra página.

## Comprobado con CDP (Chrome for Testing, 27/12/2026, versión 0.4.10)
- `p3-escenarios.mjs`: 30 comprobaciones, 0 fallos (escenarios de reserva; la hoja de tareas nueva, con las dos noticias, no hace peticiones fuera del servidor local).
- Panel (`c-panel.mjs` 85, `p6-panel.mjs` 24, `p14-check.mjs` 39): a 320 y 420 px, sin desborde y con controles de 24 px o más; «Tamaño de letra» y «Regla de lectura» a la vista en Lectura Fácil y Foco TDAH, cada uno una sola vez, y al pulsarlos se guardan y la regla sale en la página; en Alto Contraste, los tres colores HEX a la vista al entrar; la pestaña «Plantillas», la paleta y «Tarjetas de noticia» dentro de «Más opciones de color» funcionan.
- Colores de T3 (`t18-colores.mjs`, 22 comprobaciones a 320 px y 22 a 420 px, con teclado): con FFF8E7, 8A8A8A y 4FA3D9, el código sin «#» deja su error hasta corregirlo (sigue a los 7 s y tras cambiar otro ajuste); el texto (3,3:1) y los enlaces (2,6:1) avisan junto a su campo; con colores más oscuros, «✓ Cumple»; el diálogo de «Mi tema» se maneja con Tab, Intro y Escape, y cancelar deja lo guardado idéntico; texto del error a 8,5:1 y sin desborde.
- No se ha hecho con CDP ninguna tarea en las noticias reales: el aviso de cookies no se toca en nombre de nadie y el contenido puede cambiar. Lo hacen las personas en la prueba.

## Comprobado con CDP (Chrome for Testing, 09/12/2026, versión 0.4.9)
- `p3-escenarios.mjs`: 30 comprobaciones, 0 fallos (las 3 tareas con sus mensajes, 0 peticiones fuera del servidor local, reinicio de 3 pasos con el escenario 2 idéntico).
- Panel (`c-panel.mjs`, 85; `p6-panel.mjs`): las 4 tarjetas de perfil a la vista; «📰 Resumen corto» y «📖 Resumen completo» juntos (≥ 44 px) en Lectura Fácil, Dislexia y Foco TDAH a 320 y 420 px; «Opciones de la página» al final de las 5 vistas; sin desborde; «📖 Resumen completo» abre la ventana y lo anuncia.
- Ventana del resumen completo (`r-ventana.mjs`): sin referencias ni apartados de cierre; se oculta en otra pestaña y avisa; «Ir al texto» solo en su página; se borra si la pestaña navega; Foco TDAH con el primer apartado abierto; Dislexia con «Escuchar» por apartado; sin desborde a 360 px; desactivar deja la página idéntica.
- Rendimiento (`r-perf.mjs`): 0 tareas de más de 50 ms en la página al pedir el resumen completo (artículo de 5.000 palabras y Wikipedia).
