# CLYAR · Flujos de las 3 tareas críticas (Práctica 3)

Versión evaluada: **0.4.5**. Las tres tareas salen de la tabla «Cómo probar las 9 tareas críticas» del `README.md` y de las «Pantallas de flujo crítico» de `docs/justificacion-pantallas.md`. El equipo las confirmó el 03/12/2026.

| P3 | Tarea | Número en el README | Perfil donde se prueba |
|---|---|---|---|
| **T1** | Resumir un texto seleccionado | tarea 1 | Lectura Fácil (también en Dislexia y Foco TDAH) |
| **T2** | Simplificar una página web completa | tarea 3 | Lectura Fácil |
| **T3** | Personalizar los colores y el contraste | tarea 5 | Alto Contraste |

Los mensajes de esta página se han copiado del código de la versión 0.4.5 (se indica dónde). Ninguno es inventado. En el panel, los avisos breves salen en una zona `role="status"` con `aria-live="polite"` (`#toast`): los de éxito duran 3,5 s y los de error, 6 s.

**Pantallas que comparten las tres tareas**
- **Panel lateral** (`sidepanel/`):
  - cabecera con el logo, la etiqueta «🔒 En tu equipo» y el estado de la pestaña («○ Listo», «● Aplicado en esta pestaña» o «— Página no apta»);
  - debajo, las 4 tarjetas de perfil y la vista del perfil abierto;
  - la primera vez que se abre cada perfil sale una guía de 4 pasos con «Siguiente» y «Saltar tutorial».
- **Página web**: el artículo que se lee, con lo que CLYAR le añade (párrafos adaptados, tarjetas de resultado).

---

## T1 · Resumir un texto seleccionado (README, tarea 1)

**Objetivo del usuario**: entender de qué trata un fragmento largo sin leerlo entero.

### Pasos
1. Abre el panel de CLYAR (icono de la barra o Alt+Mayús+L) y pulsa la tarjeta **Lectura Fácil**.
   - Mensaje: «Perfil «Lectura Fácil» activado».
2. En la página, selecciona con el ratón uno o varios párrafos.
3. Hay dos caminos:
   - **Panel**: herramienta **1 · Resumir o simplificar texto seleccionado** → «Resumir selección».
   - **Página**: botón derecho sobre la selección → «Resumir con CLYAR».
4. Lee el resultado. Desde ahí puede copiarlo, escucharlo, cerrarlo o, en la página, ver el original.

### Pantallas
- Panel → vista de Lectura Fácil → acordeón 1 → sección «Resultado» (`#resultado`, `aria-live="polite"`).
- Página → tarjeta «📝 Resumen» (`role="region"`, `aria-label="Resumen de CLYAR"`), justo debajo del párrafo donde termina la selección.

### Validación
| Caso | Camino | Mensaje (literal) | Dónde está |
|---|---|---|---|
| Nada seleccionado | Panel | «Primero selecciona con el ratón el texto que quieres resumir en la página.» | `sidepanel/sidepanel.js:687` |
| Selección de menos de 12 palabras | Panel | «El texto es muy corto para resumirlo («…»). Selecciona al menos un párrafo.» | `sidepanel/sidepanel.js:688` |
| Selección de menos de 8 palabras | Menú contextual | «⚠️ El texto seleccionado es muy corto para simplificarlo.» + «Has seleccionado: «…». Selecciona al menos una frase completa y vuelve a probar.» | `content/content.js` (`tarjetaSeleccion`) |
| Página interna de Chrome | Panel | «Esta página no es apta: CLYAR no puede trabajar en páginas internas de Chrome. Abre una noticia o un artículo.» | `sidepanel/sidepanel.js:53` |

Los errores del panel salen dentro de la propia sección «Resultado», en la misma zona donde se esperaba el resumen, con el motivo y lo que hay que hacer.

Inconsistencia detectada: con el menú contextual, el aviso de «muy corto» dice «para simplificarlo» aunque se haya pedido resumir. Se recoge en la autoevaluación (`autoevaluacion-heuristicas.md`).

### Retroalimentación en el éxito
- **Panel**: título «Resumen del texto seleccionado», «💡 Idea principal», los puntos del resumen, «Datos importantes» (cifras y nombres que no entraron en los puntos) y la nota «✓ Se conservan X de Y cifras y nombres del texto original.». Botones «Copiar» («Copiado al portapapeles ✓»), «🔊 Escuchar» y «Cerrar».
- **Página**: tarjeta con «Procesando…» y, al terminar, la idea, los puntos y «Datos importantes:». Botones «Ver original» / «Ocultar original», «🔊 Escuchar» y «Cerrar ✕».

---

## T2 · Simplificar una página web completa (README, tarea 3)

**Objetivo del usuario**: leer un artículo entero con frases más cortas y palabras más sencillas, y poder volver al texto original.

### Pasos
1. Con un artículo abierto, abre el panel y pulsa la tarjeta **Lectura Fácil**.
   - Este perfil ya simplifica la página al elegirlo (`lib/profiles.js`, `acciones: ['simplifyPage']`).
   - Si no, en la herramienta **3 · Simplificar página web completa** → «Simplificar página».
2. Baja por la página: cada párrafo se adapta cuando lleva 350 ms en pantalla.
3. Para comparar un párrafo, pulsa «Ver original» a su lado («Ver adaptado» para volver).
4. Para dejar la página como estaba, pulsa «↺ Restablecer vista» en el pie del panel, o vuelve a pulsar la tarjeta del perfil para cerrarlo.

### Pantallas
- Panel → vista de Lectura Fácil: tarjeta «Estado del análisis ARASAAC» (`#estado`, `aria-live="polite"`), acordeón 3 y pie con «↺ Restablecer vista».
- Página → tarjeta «💡 Idea clave de esta sección (Lectura Fácil)» antes del primer párrafo; párrafos adaptados, cada uno con su botón «Ver original».

### Validación
| Caso | Mensaje (literal) | Dónde está |
|---|---|---|
| Página interna de Chrome (`chrome://…`) | Cabecera «— Página no apta» (interruptor desactivado); estado «Abre una noticia o un artículo para empezar.»; al pulsar, «Esta página no es apta: CLYAR no puede trabajar en páginas internas de Chrome. Abre una noticia o un artículo.» | `sidepanel/sidepanel.js:53, 610, 962` |
| Página sin párrafos de texto | «Esta página no tiene texto suficiente para adaptarla. Prueba en un artículo o noticia.» | `content/content.js` (`simplificarPagina`) |
| CLYAR no aplicado en la pestaña | Estado «CLYAR no está aplicado en esta pestaña.» con el botón «▶ Aplicar aquí» | `sidepanel/sidepanel.js:965` |

### Retroalimentación en el éxito
- Aviso: «Adaptando N párrafos a Lectura Fácil según bajas por la página…».
- Cabecera: «● Aplicado en esta pestaña». El icono de CLYAR lleva un punto verde y su título es «CLYAR · aplicado en esta pestaña».
- Mientras se calcula, el párrafo lleva la clase `clyar-cargando`. Al terminar, el texto adaptado y «Ver original».
- Tarjeta de estado: «Texto simplificado a nivel A2.» y «Párrafos adaptados: X/Y».
- Al restablecer: «Vista restablecida: la página está como al principio ✓».
- Al cerrar el perfil: «Perfil «Lectura Fácil» cerrado».

---

## T3 · Personalizar los colores y el contraste (README, tarea 5)

**Objetivo del usuario**: leer con unos colores propios (por ejemplo, los de su institución o los que le cansan menos) y que se lean bien.

### Pasos
1. Abre el panel y pulsa la tarjeta **Alto Contraste**.
2. En **1. Esquema de color y contraste**, pestaña «Personalizado (HEX)».
3. Cambia «Color de fondo», «Texto principal» o «Hipervínculos». Puede usar el selector de color o escribir el código en el campo de texto (6 cifras hexadecimales).
4. Mira la comprobación en vivo y la vista previa.
5. Si le gusta, pulsa «💾 Guardar configuración en el navegador». Si no, «↶ Deshacer» o «↺ Restablecer».

### Pantallas
- Panel → vista de Alto Contraste → sección 1: pestañas «Plantillas y daltonismo» / «Personalizado (HEX)», comprobación `#con-check` (`aria-live="polite"`), aviso de ajuste `#con-ajuste` (`aria-live="polite"`) y vista previa `#con-preview`.
- Página: se repinta con los colores elegidos.

### Validación
| Caso | Mensaje (literal) | Dónde está |
|---|---|---|
| Código HEX mal escrito (p. ej. «#12345» o «azul») | Aviso de error «Color no válido. Escribe 6 cifras hexadecimales, por ejemplo #1A2B3C.»; el campo queda con `aria-invalid="true"` y el color no cambia | `sidepanel/sidepanel.js:364` |
| Contraste por debajo de 4,5:1 | Comprobación en rojo: «✗ No cumple WCAG 2.2 · Texto X:1 (insuficiente) · Enlaces Y:1 (…)»; la etiqueta de la sección pasa a «Sin nivel» | `sidepanel/sidepanel.js:294, 309` |
| Color que la página tiene que corregir para que se lea | «⚙️ Tu color de texto (…) no se leería bien sobre este fondo: en la página se usa … , del mismo tono pero más claro/más oscuro.» | `sidepanel/sidepanel.js:301` |
| «Deshacer» sin cambios pendientes | «No hay más cambios que deshacer.» | `sidepanel/sidepanel.js:842` |

### Retroalimentación en el éxito
- Comprobación en verde: «✓ Cumple WCAG 2.2 · Texto X:1 (AA o AAA) · Enlaces Y:1 (…)», con la etiqueta «WCAG AA» o «WCAG AAA».
- La vista previa y la página cambian al momento.
- Guardar: «Configuración guardada en el navegador ✓ Aparece como «Mi tema» en las plantillas.»
- Deshacer: «Último cambio deshecho ↶». Restablecer: «Vista restablecida: la página está como al principio ✓» (o «Ajustes restablecidos ✓» si la página no responde).
- Los colores elegidos se aplican también a los otros 3 perfiles. El panel lo avisa: «💾 Lo que elijas aquí se guarda solo y se aplica también a Lectura Fácil, Dislexia y Foco TDAH (en la página y en este panel).»

---

## Salidas comunes (control y libertad)
- Volver a pulsar la tarjeta del perfil lo cierra: la pestaña vuelve a su aspecto original («Perfil «…» cerrado»).
- El interruptor de la cabecera quita CLYAR de la pestaña: «CLYAR quitado de esta pestaña: la página vuelve a su aspecto original».
- «Ayuda y soporte» vuelve a mostrar la guía del perfil.
