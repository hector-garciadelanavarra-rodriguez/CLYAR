# CLYAR · Justificación del diseño de cada pantalla

Apartado 2 de la práctica: mockups de la interfaz. Para cada pantalla se explica **qué tiene y por qué**, y por qué algunas funciones aparecen en un perfil y no en otro.

## Idea general: mismas herramientas, distinta presentación
Los cuatro perfiles comparten las mismas herramientas de lectura (resumir, simplificar, vocabulario, pictogramas, archivos, guardar, comparar). Alto Contraste es la excepción: se centra solo en lo visual.

Lo que cambia entre perfiles es **cómo se presentan** y **qué ayudas extra se activan en la página**. Cada perfil responde a una dificultad distinta:

| Perfil | Dificultad principal | Dónde está el problema |
|---|---|---|
| Lectura Fácil | Entender textos complejos o técnicos | En la **comprensión** |
| Dislexia | Descodificar letras y seguir las líneas | En la **lectura mecánica** |
| Foco TDAH | Mantener la atención y no perderse | En la **atención y la memoria de trabajo** |
| Alto Contraste | Ver bien el texto (baja visión, daltonismo, fotofobia) | En la **percepción visual** |

Una ayuda que sirve a un perfil puede **molestar** a otro. Por eso no se activan todas en todos.

## Elementos comunes a todas las pantallas (coherencia)
- **Cabecera fija y mínima** (0.4.6):
  - Logo.
  - Un solo botón, **«▶ Activar» / «⏸ Pausar»**, que aplica o quita CLYAR en la pestaña. La etiqueta dice lo que hará al pulsarlo.
  - **Por qué**: en un panel estrecho la cabecera ocupaba 2 o 3 líneas. Ahora la acción principal se ve sola y grande (44×44 px como mínimo).
- **Pie del panel, mínimo** (0.4.6): en Lectura Fácil, Dislexia y Foco TDAH, **«↺ Restablecer vista»** y la etiqueta **🔒 En tu equipo**; en Alto Contraste y sin perfil, solo la etiqueta.
  - «En tu equipo»: el texto se procesa en el ordenador con el motor de CLYAR y no sale de él; se indica por transparencia (requisito 16).
  - **Por qué se quitó lo demás**: «Compatibilidad WCAG AAA» era una etiqueta fija que no medía nada (la comprobación real está en Alto Contraste); «🔊 Escuchar» repetía la herramienta «Escuchar la página»; «Colapsar panel» repetía el botón de panel lateral de Chrome; «Ayuda y soporte» pasa a **«Ver guía de CLYAR»** en el menú del icono de la extensión (botón derecho), para que el panel quede limpio.
- **Voz**: un apartado **«🔊 Escuchar la página»** en Lectura Fácil y Foco TDAH. Dislexia ya tenía su lector destacado.
- **Las 4 tarjetas de perfil arriba**. Al pulsar una se abren sus opciones y al pulsarla otra vez se cierran.
  - **Por qué**: control y libertad del usuario (heurística de Nielsen). Siempre se puede cambiar o salir.
- **Guía de 4 pasos con "Saltar tutorial"** (requisito 17). Su contenido es distinto en cada perfil. Se vuelve a ver con **«Ver guía de CLYAR»** (botón derecho sobre el icono de CLYAR), desde el paso 1 y con el foco en «Siguiente».
- **"↺ Restablecer vista"** siempre visible (en el pie; en Alto Contraste, junto a «Deshacer») y **"Ver original"** en cada párrafo adaptado.
  - **Por qué**: la mitad de los encuestados abandonaría la herramienta si no pudiera volver al texto original con un botón.
- **Mensajes de confirmación y de error** con el motivo y una solución: "Guardado ✓", "Texto muy corto, selecciona un párrafo"… (requisitos 11 y 12).
- **Accesibilidad básica en todas las pantallas**:
  - Contraste WCAG AA como mínimo.
  - Botones grandes.
  - Todo funciona con teclado y con foco visible.
  - Lectura en voz alta.

---

## Interruptor «Sin anuncios» (en los 4 perfiles)
**Por qué en todos y no solo en TDAH**:
- La publicidad (banners, vídeos que se reproducen solos, recomendaciones patrocinadas) es la mayor fuente de distracción y de carga visual de una página.
- Afecta a todos los perfiles:
  - En Lectura Fácil compite con el texto adaptado.
  - En Dislexia añade movimiento que rompe la lectura línea a línea.
  - En TDAH capta la atención de forma involuntaria.
  - En Alto Contraste los anuncios no respetan los colores elegidos.
- Al bloquearse en la red, además, las páginas cargan antes.
- Se puede apagar, o permitir una web concreta, para respetar el control del usuario.
- **Solo título e interruptor** (0.4.6): una sola decisión, sin botones ni textos de más. Encendido, también oculta los huecos que deja la publicidad, sin pedir nada más; «Permitir anuncios en esta web», que se usa poco y solo cuando una web falla, pasa al menú del botón derecho.

**Emojis e iconos de la web**: salen del texto y se ven en la ventana de pictogramas, igual que los pictogramas ARASAAC. El texto queda limpio y el apoyo visual sigue a un clic.

## 1. Pantalla de inicio (sin perfil elegido)
**Qué tiene**: solo las 4 tarjetas de perfil y el texto "Pulsa un perfil para ver sus opciones".

**Por qué**:
- **Configuración cero.** Es el requisito más firme de la encuesta: todos abandonarían una herramienta que pide configurar mucho. Aquí solo hay **una decisión**, y con un clic la página ya se adapta.
- **Ley de Hick**: cuantas menos opciones se ven, antes se decide. Las herramientas aparecen después, ya filtradas por perfil.
- Se quitó la pantalla de bienvenida en una pestaña aparte para no interrumpir. Todo ocurre en el panel lateral, sin salir de la página que se está leyendo.

## 2. Lectura Fácil
**Para quién**: personas sin problemas visuales a las que les cuesta entender textos densos o técnicos (perfiles Rosa y Álvaro).

**Qué tiene y por qué**

| Elemento | Por qué |
|---|---|
| **Las 9 herramientas numeradas** (del 1 al 9), con solo una abierta a la vez | Siguen el orden del análisis de tareas. Los números dan un recorrido claro a usuarios no técnicos y facilitan explicarlo ("pulsa la 3"). Abrir una cierra la anterior para no saturar |
| **Simplificar la página**: párrafos reescritos en Lectura Fácil, con "Ver original" | Es la necesidad principal del perfil: frases cortas y vocabulario sencillo (norma UNE 153101, nivel A2) |
| **Tarjeta "Idea clave de esta sección"** | Da el resumen antes del detalle, para saber de qué trata el texto |
| **Ventana aparte de pictogramas ARASAAC** (herramienta 6, «Iconos ARASAAC y pictogramas») | Un apoyo visual que ayuda a entender, no solo a decorar (conclusión de la encuesta). Va **fuera del texto**: la página y los resúmenes quedan limpios, sin imágenes que corten las frases, y el usuario decide cuándo consultarlos (control). Al pulsar un pictograma, la página baja hasta esa palabra y la ilumina |
| **Negrita en palabras clave** y letra Atkinson al 110 % | Permite localizar los datos rápido, el objetivo más repetido en la encuesta |
| **Herramienta 10 «Escuchar la página»** | Apoyo auditivo opcional, dentro de la lista numerada como las demás herramientas (0.4.6: ya no se repite en el pie) |

**Lo que no tiene y por qué**
- **Sin regla de lectura.** Este usuario no pierde las líneas al leer; su problema es entender el texto. Una banda moviéndose con el ratón sería un elemento visual más sin ningún beneficio.
- **Sin modo foco (atenuar el resto de la página).** Para entender un texto hace falta ver el contexto: el título, los párrafos anteriores y la imagen. Ocultarlos dificultaría la comprensión.
- **Colores estándar** (panel claro y azul). No tiene problemas de visión, así que no hay motivo para cambiarlos.

## 3. Dislexia
**Para quién**: personas que descodifican las letras con esfuerzo, confunden letras parecidas (b/d, p/q), saltan o repiten líneas y se cansan con fondos muy blancos.

**Qué tiene y por qué**

| Elemento | Por qué |
|---|---|
| **El propio panel está adaptado**: fondo crema, texto gris muy oscuro, letra Atkinson u OpenDyslexic, letra más grande, más interlineado y espaciado, títulos sin mayúsculas | Lo recomienda la guía de la British Dyslexia Association. El blanco puro deslumbra, y las MAYÚSCULAS y las cursivas borran la forma de la palabra. No tendría sentido que el panel que adapta la lectura fuera difícil de leer |
| **Regla de lectura** (banda de color que sigue al ratón, con color y altura de 1 a 3 líneas a elegir) | La persona con dislexia **pierde la línea** y se salta o repite renglones. La banda aísla la línea que está leyendo y tapa visualmente las de alrededor, que causan el "apiñamiento visual". El color es elegible porque la sensibilidad a los colores cambia de una persona a otra |
| **Lector por voz destacado arriba**, con su velocidad | Escuchar mientras se lee (lectura bimodal) es una de las ayudas más eficaces para la dislexia: el oído compensa la dificultad para descodificar |
| **Texto alineado a la izquierda**, sin justificar ni cursivas | El texto justificado crea "ríos" de espacio en blanco que despistan. Con el borde izquierdo recto es más fácil encontrar el inicio de la siguiente línea |
| **Espaciado de letras +15 %** e interlineado de 1,9× | Separa letras y líneas para que no se "mezclen" |
| **Fondo cálido antirreflejo** | Reduce el estrés visual del blanco brillante |
| **Chips de "Perfil Dislexia Friendly en curso"** | Muestran de un vistazo qué ajustes están activos, sin tener que abrir menús |
| **Botones de al menos 52 px** | Zonas de clic grandes y fáciles de leer, con menos errores al pulsar |

**Lo que no tiene y por qué**
- **Sin modo teatro de TDAH.** La persona con dislexia mantiene bien la atención; su dificultad está dentro de la línea, no en el párrafo. Por eso se ayuda línea a línea (regla), no párrafo a párrafo.
- **Ningún pictograma dentro del texto.** Añadir imágenes dentro de la línea rompe el ritmo de lectura de una persona que ya lee con esfuerzo. Los tiene disponibles en su ventana aparte, cuando los quiera.

## 4. Foco TDAH
**Para quién**: personas que se distraen con facilidad, tienen poca memoria de trabajo (se pierden en textos largos y en menús con muchas opciones), calculan mal el tiempo, les cuesta empezar y abandonan si no ven progreso.

**Qué tiene y por qué**

| Elemento | Por qué |
|---|---|
| **Tarjeta "Tu lectura" arriba**, con **un único botón grande** ("▶ Empezar lectura enfocada") | Ayuda a **empezar la tarea**, una de las mayores dificultades del TDAH. Una sola acción clara, sin tener que decidir entre muchas |
| **Barra de progreso, "Párrafo 2 de 9" y "~2 min"** | La retroalimentación inmediata motiva, y saber cuánto falta compensa la mala percepción del tiempo. Sigue la guía W3C COGA: dejar claro dónde estás y cuánto te queda |
| **"Lo importante primero"**: resumen en 3 puntos y partes del texto | Saber de qué va el texto antes de leerlo reduce la carga de memoria de trabajo |
| **Modo Teatro** en la página: un párrafo cada vez, el resto atenuado, navegación con las flechas ↑ ↓ | Divide el texto en trozos manejables y quita los estímulos de alrededor |
| **Ocultar distracciones**: anuncios, barras laterales y vídeos | Los estímulos que se mueven captan la atención de forma involuntaria |
| **Menús exclusivos**: solo uno abierto a la vez | Menos información en pantalla y menos sensación de estar perdido |
| **Sin animaciones** en el panel | El movimiento es una distracción más |
| **Aviso de pausa** cada 10, 15 o 20 minutos, con un refuerzo positivo ("¡Buen trabajo!") | Las pausas cortas ayudan a mantener la atención sostenida |
| **Negrita en palabras clave** | Permite una lectura "en diagonal" para volver a encontrar el hilo |

**Lo que no tiene y por qué**
- **Sin regla de lectura.** La persona con TDAH no pierde la línea; pierde el **párrafo** y la atención. Una banda moviéndose con el ratón sería justo el tipo de estímulo en movimiento que la distrae. Su ayuda equivalente es el modo teatro, que actúa sobre el párrafo y no se mueve sola.
- **Sin cambios en la letra ni en los colores del panel.** No hay un problema visual ni de descodificación. Cambiar la apariencia no ayuda y añade ruido.

## 5. Alto Contraste
**Para quién**: personas con baja visión, daltonismo o sensibilidad a la luz. **Entienden bien el texto; lo que necesitan es verlo bien.**

**Qué tiene y por qué**

| Elemento | Por qué |
|---|---|
| **Solo opciones visuales, en 5 secciones numeradas** (colores, letra, bordes, puntero, brillo) | Sus usuarios no necesitan resumir ni simplificar. Quitar esas herramientas deja un panel más corto y fácil de recorrer con una lupa o con el teclado |
| **El panel también es de alto contraste**: fondo oscuro, acento amarillo, bordes gruesos | El usuario tiene que poder usar el panel antes de configurar nada |
| **Modo claro u oscuro y plantillas**, incluidas tres para **daltonismo** (protanopía, deuteranopía y tritanopía) | Puntos de partida rápidos (configuración cero). Las plantillas de daltonismo evitan los pares de colores que esa persona confunde |
| **Colores personalizados en HEX** con **comprobación WCAG en vivo** y vista previa | Cada caso de baja visión es distinto, así que el usuario elige. El aviso "Cumple WCAG AAA" evita que elija combinaciones ilegibles. Si escribe un código no válido, se le avisa (gestión de errores) |
| **Tamaño hasta el 200 %, tipo y grosor de letra** | El criterio 1.4.4 de WCAG (cambiar el tamaño del texto) pide llegar al 200 %. La seminegrita mejora la legibilidad con baja visión |
| **Puntero grande** | Con baja visión es fácil perder el puntero en la pantalla |
| **Marcar mucho el elemento activo** (borde grueso al usar Tab) | Navegación por teclado (WCAG 2.4.7 y 2.4.11, foco visible), uno de los puntos que pide el enunciado |
| **Subrayar siempre los enlaces** | WCAG 1.4.1: no usar solo el color para dar información. Clave para el daltonismo |
| **Brillo, tono cálido y escala de grises** | Para la fotofobia, para el cansancio visual y para quien se distrae con los colores |
| **Guardar, Deshacer y Restablecer** | Control y libertad: se puede probar sin miedo a estropear nada |
| **Lo que se elige aquí se aplica también a los otros 3 perfiles**, en el panel y en la página | Una persona con baja visión necesita esos colores **siempre**, también si usa Lectura Fácil o TDAH. Configurarlo una vez y que valga para todo cumple la configuración cero y da coherencia |

**Lo que no tiene y por qué**
- **Sin herramientas de comprensión.** No es su necesidad. Si las quiere, cambia de perfil y conserva sus colores.
- **Sin regla de lectura ni modo teatro.** Son ayudas para la descodificación y para la atención, no para la percepción.

---

## Resumen: qué ayuda va en cada perfil

| Ayuda | Lectura Fácil | Dislexia | TDAH | Alto Contraste | Motivo |
|---|:---:|:---:|:---:|:---:|---|
| Simplificar el texto | ✓ botón | ✓ botón | ✓ botón | — | Problema de comprensión. Desde la 0.4.6 nunca se hace solo: el mismo botón lo quita |
| Pictogramas ARASAAC (en ventana aparte, nunca dentro del texto) | ✓ botón | ✓ botón | ✓ botón | menú contextual | Apoyo visual para entender, sin romper el texto |
| Regla de lectura | — | ✓ interruptor (apagado) | — | — | Solo la dislexia pierde la línea; en TDAH distrae |
| Modo teatro (un párrafo) | — | — | ✓ interruptor (apagado) | — | Atención por bloques |
| Ocultar distracciones | — | — | ✓ interruptor (apagado) | — | Estímulos involuntarios |
| Progreso y tiempo restante | — | — | ✓ | — | Percepción del tiempo y motivación |
| Avisos de pausa | — | — | ✓ (apagado: «No») | — | Atención sostenida |
| Voz destacada | apartado y botón abajo | ✓ arriba | apartado y botón por párrafo | — | Lectura bimodal, clave en la dislexia |
| Panel con tipografía adaptada | — | ✓ | — | ✓ | El panel también tiene que poder leerse |
| Colores y bordes personalizables | — | — | — | ✓ y se comparte | Percepción visual |
| Puntero grande y foco grueso | — | — | — | ✓ | Baja visión y teclado |

**Desde la 0.4.6, nada se marca ni se analiza solo.** Elegir un perfil cambia la tipografía, los colores y el espaciado, y nada más. Simplificar, palabras difíciles, resaltar ideas, negritas de palabras clave, regla, modo teatro, ocultar distracciones, avisos de pausa, quitar emojis, la ventana de pictogramas y el recuento de datos de la página empiezan apagados y los pide la persona. Cada uno se quita con el mismo control. Motivo: control y libertad del usuario (heurística 3 de Nielsen), y que la página no cambie sin que se entienda por qué.

## Cómo cubre esto el enunciado
- **Pantalla de inicio o acceso**: las 4 tarjetas de perfil.
- **Pantallas de flujo crítico**:
  - Resumir una selección.
  - Simplificar la página.
  - Leer un archivo.
  - Guardar y comparar.
  - Lectura enfocada (TDAH).
  - Personalizar colores (Alto Contraste).
- **Pantalla de confirmación o cierre**:
  - Tarjeta de resultado con "Ver original".
  - Mensajes "Guardado ✓" y "Perfil cerrado".
  - Visor del resumen guardado y vista "Comparar".
  - "Restablecer vista".
- **Accesibilidad**:
  - Contraste: AA en todo, AAA en Alto Contraste, con comprobación en vivo.
  - Tamaños: letra hasta el 200 % y botones grandes.
  - Teclado: foco visible, Tab y flechas en TDAH.
  - Voz: lectura en voz alta.
- **Coherencia visual**:
  - Misma estructura en todas las pantallas (cabecera, perfiles, bloques Comprensión / Visualización / Archivos, pie con Restablecer).
  - Solo cambia lo que cada perfil necesita.
