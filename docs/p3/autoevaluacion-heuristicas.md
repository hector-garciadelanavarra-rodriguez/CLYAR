# CLYAR · Autoevaluación heurística (Nielsen) de las 3 tareas críticas

> **Aviso importante.** Esto es una **autoevaluación previa del equipo**, hecha para preparar la evaluación. **No sustituye a la evaluación heurística de los 3 evaluadores expertos** que exige la Práctica 3. Esos evaluadores deben trabajar por separado, sin ver este documento, y sus resultados se juntan después.

- **Versión revisada**: 0.4.9 (tag `p3-evaluacion-2`, la que usó el equipo evaluador experto), con lo que cambia en la 0.4.10 (tag `p3-usuarios`) y en la 0.4.11 (la de la segunda ronda de expertos y los usuarios) en los apartados «Qué cambió…». La autoevaluación de la 0.4.5 (tag `p3-evaluacion`) se puede ver en ese tag.
- **Tareas**: T1 Resumir un texto seleccionado (README, tarea 1), T2 Simplificar una página web completa (README, tarea 3) y T3 Personalizar los colores y el contraste (README, tarea 5). Los pasos y los mensajes están en [`flujos.md`](flujos.md).
- **Método**: se recorre cada tarea con las 10 heurísticas de Nielsen (1994). Cada problema se basa en el código o en el comportamiento de la versión 0.4.9 (la 0.4.6 más el resumen y el panel de la 0.4.7, los ajustes de la 0.4.8 y los resúmenes por apartados de la 0.4.9). Donde solo se ha visto en el código, se indica.
- **Severidades**: todas son **propuestas del equipo**. Las marcadas como **PROPUESTA (severidad sin decidir)** las decide el responsable del equipo.

**Escala de severidad (Nielsen)**

| Valor | Significado |
|---|---|
| 0 | No es un problema de usabilidad |
| 1 | Cosmético: arreglarlo solo si sobra tiempo |
| 2 | Menor: prioridad baja |
| 3 | Mayor: prioridad alta |
| 4 | Catastrófico: hay que arreglarlo antes de entregar |

## Qué cambió en la 0.4.11 (desde la 0.4.10)
- **H6 · Resumen completo en noticias** (#2): 2 o 3 frases por apartado en textos de menos de 1.000 palabras. En las dos noticias pasa del 10,7-11,8 % al 14,8-29,0 % del texto, y es entre 1,2 y 3 veces más largo que el corto. Con Lectura Fácil en El Periódico la diferencia sigue siendo pequeña (1,2).
- **H5 · Mensajes claros** (#2, #9): qué ha pasado y qué hacer, sin «HEX», «WCAG» en primer plano ni errores internos. Resuelve H2-T3 y H4-T1.
- **Perfil siempre a la vista** (#1; ítem 11 del cuestionario, media 1,7): la cabecera fija muestra el perfil y si está en pausa en la pestaña.
- **Panel menos cargado** (#8): un solo color de icono, herramientas en lista, ayudas cortas y secciones plegadas en Dislexia y Alto Contraste. A 320 px, Dislexia pasa de 3088 a 1920 px de alto y Alto Contraste, de 2649 a 1635.
- **Icono de menú de las webs** (#1, #8): se ve en todos los temas en El Periódico y El Mundo.

## Qué cambió en la 0.4.10 (desde la 0.4.9
La evaluación del equipo experto (14/12/2026) encontró 6 problemas (H1-H6 de la memoria). La 0.4.10 corrige H1-H4; H5 se trata en parte y H6 se deja como recomendación:
- **H1 · El nombre del periódico desaparecía** con un tema claro (Alto Contraste, o Foco TDAH con los colores compartidos): el logo era una imagen blanca pintada como fondo de la cabecera y quedaba blanco sobre blanco. Ahora esos logos también reciben una placa oscura detrás cuando no se leerían (contraste de 3:1 o más). Problema de visibilidad: heurísticas #1 y #8.
- **H2 · Colores propios difíciles de encontrar**: en Alto Contraste, «Personalizado (HEX)» es la primera pestaña y ya está elegida al entrar; el color de acento, «Tarjetas de noticia» y «Adaptar colores de la web» van en «Más opciones de color», plegado. La sección 1 pasa de 1104 a 655 px de alto en un panel de 320 px. Esto **resuelve en parte H8-T3** (sección 1 muy cargada) y cambia H6-T3: ahora se ven primero los colores HEX y las plantillas están en la segunda pestaña.
- **H3 · Letra y regla poco visibles**: en Lectura Fácil y Foco TDAH, «Tamaño de letra» y «Regla de lectura» están a la vista justo bajo las herramientas (antes, dentro de «Personalizar la lectura», plegado). Cada control sale una sola vez. Dislexia no cambia.
- **H4 · «Resumir selección» y «Simplificar selección» se confundían**: debajo de cada nombre se dice ahora qué se obtiene: «Solo las ideas principales» y «El mismo texto, con frases más fáciles».
- **H5 · Poco intuitiva al principio**: H2-H4 la mejoran en parte; el resto (mensajes más claros para personas con dificultades) queda como recomendación.
- **Errores de color y «Mi tema»** (H9-T3 y H3-T3 de esta autoevaluación; ítem 14 del cuestionario experto, media 2,7): el error de un código mal escrito o con poco contraste se queda junto a su campo, en texto, hasta corregirlo; antes de sustituir «Mi tema» se pregunta, y «Cancelar» no cambia nada.
- **H6 · Resumen completo**: medido en las dos noticias, ocupa el 10,7 % y el 11,8 % de la noticia. No es demasiado largo: en noticias sale casi igual que el resumen corto. Se deja como recomendación (prioridad Media, heurística #2) sin cambiar el motor de resumen.

## Qué cambió en la 0.4.9 (desde la 0.4.8)
- **Perfiles**: vuelven las 4 tarjetas de perfil siempre a la vista; la fila «Perfil: … Cambiar ▾» de la 0.4.8 desaparece (y con ella su observación de H8).
- **T1 · Resumen sin referencias**: en páginas como Wikipedia, las notas y citas («↑ …», «Consultado el …»), los apartados de cierre (Referencias, Notas, Bibliografía, Enlaces externos, Véase también), el índice, la ficha, el aviso del sitio y las llamadas «[1]» quedan fuera del resumen.
- **T1 · Frases enteras**: el resumen ya no corta en abreviaturas ni siglas («Sr.», «art.», «C. F.», «EE. UU.»).
- **T1 · Título sin el nombre del sitio**: «Resumen de «Thibaut Courtois»» en vez de «… - Wikipedia, la enciclopedia libre».
- **T1 · Resumen corto por apartados**: cada punto sale de un apartado distinto, empezando por los de más peso, y los puntos van en el orden del texto.
- **T1 · Dos resúmenes juntos**: «📰 Resumen corto» (el de siempre) y «📖 Resumen completo» en una fila. El completo se abre en una ventana aparte: «De qué trata», tiempo de lectura, índice, un párrafo por apartado con frases del original, «Ir al texto» y «Datos importantes». Con menos de 12 frases, la ventana remite al resumen corto.
- **Opciones de la página** (anuncios y «Cuándo se aplica CLYAR») al final del panel en las 5 vistas.

## Qué cambió en la 0.4.8 (desde la 0.4.7)
- ~~**Perfil en una fila**~~ (0.4.8): con un perfil elegido, arriba solo quedaba «Perfil: 📖 Lectura Fácil» y el botón «Cambiar ▾». **Se quitó en la 0.4.9**: las 4 tarjetas vuelven a estar siempre a la vista.
- **T1 · Resultado arriba**: el resumen sale encima de las herramientas, el panel se desplaza hasta él y el foco va a su título («Resumen de tu selección en «título de la página»»). Se cierra con «✕ Cerrar resultado», arriba a la derecha, y el foco vuelve al botón que lo pidió. «Sin anuncios» y «Cuándo se aplica CLYAR» pasan al final.
- **T1 · Resultado ligado a su página**: si se cambia de pestaña, el resultado se oculta (vuelve al regresar); si la pestaña navega a otra dirección, se borra; «Ir al texto» no actúa en otra página.
- **T1 · Excepción a la regla de las 30 palabras**: ninguna frase de más de 30 palabras entra, salvo cuando con ese límite no se llega al mínimo de puntos del perfil: entonces sube a 45 solo para los puntos (ver H1).
- **T1 · «Este texto ya es corto» sin contar rótulos**: los rótulos («Artículo 1.», «Objeto de la ley.», «…tiene por objeto:») no cuentan como frases. Un texto con 3 frases reales y varios rótulos da el aviso en lugar de un resumen incompleto de 1-2 puntos. En los escenarios no cambia nada (el párrafo suelto sigue dando el aviso y el apartado entero, el resumen).
- **Dislexia**: «Resumir toda la página» pasa a las herramientas destacadas.
- Sin efecto en las tareas: los iconos de Wikipedia dibujados con máscara se ven con los temas de color; «⏸ Pausar» no pinta el anillo de foco tras un clic (sí con el teclado).

## Qué cambió en la 0.4.7 (desde la 0.4.6)
- **T1 · Resumen extractivo por perfil**: los puntos son frases copiadas del texto (como mucho sin un paréntesis o un inciso inicial; lo quitado con cifras o nombres pasa a «Datos importantes»). Lectura Fácil y Dislexia dan de 3 a 5 puntos; Foco TDAH, 3. La idea principal ya no se repite como punto y ninguna frase de más de 30 palabras entra (desde la 0.4.8, con la excepción del límite de 45 cuando faltan puntos). Con pocas frases sale «Este texto ya es corto…» en lugar del resumen, y con frases muy largas, una nota.
- **T1 y T2 · Mismo panel en Lectura Fácil, Dislexia y Foco TDAH**: 12 herramientas con los mismos nombres; arriba, las del perfil («Herramientas»; en Lectura Fácil, «Simplificar página» es la primera y «Resumir selección» la tercera); el resto, plegado en «Más ayudas»; «Personalizar la lectura» común. Ya no hay herramientas numeradas.

## Qué cambió desde la 0.4.5
- **Cabecera mínima**: solo el logo y un botón que dice lo que hará al pulsarlo («▶ Activar», «⏸ Pausar» o «— No disponible»). Antes mostraba el estado («○ Listo», «● Aplicado en esta pestaña») con un interruptor y la etiqueta «🔒 En tu equipo», que pasa al pie.
- **Nada se hace solo**: elegir Lectura Fácil ya no simplifica la página; hay que pulsar «Simplificar página» (herramienta 3). Cada ayuda se quita con el mismo botón («↺ Quitar simplificación»).
- **Sin tarjeta «Estado del análisis ARASAAC»** (ni nivel A2 ni contador «Párrafos adaptados»). Al simplificar, el aviso «Simplificando la página: los párrafos se adaptan según los lees.». **Los hallazgos H1-T2 y H2-T2 de la 0.4.5 desaparecen** con este cambio; no hay corrección pendiente por ellos.
- **Pie mínimo**: «↺ Restablecer vista» y «🔒 En tu equipo». «Ayuda y soporte» pasa a «Ver guía de CLYAR», en el menú del icono de la extensión (botón derecho).
- **Tarjeta «Sin anuncios»**: solo el interruptor; «Permitir anuncios en esta web» pasa al menú del botón derecho. No afecta a las 3 tareas.
- Otros cambios sin efecto en las tareas: letra ajustada al ancho de la ventana y letras capitulares visibles con los temas de color.

---

## H1 · Visibilidad del estado del sistema
| Tarea | Observación | Sev. | Recomendación |
|---|---|:-:|---|
| T1 | El panel muestra el resultado en la misma sección y la tarjeta de la página dice «Procesando…» mientras calcula. El botón pulsado se marca como ocupado. | 0 | — |
| T1 | **PROPUESTA (severidad sin decidir, 0.4.7).** Un solo párrafo de pocas frases (en el escenario 1, el primero de «Préstamo digital», 4 frases) responde «Este texto ya es corto: se entiende mejor leyéndolo entero…» en lugar de un resumen. ¿El participante lo entiende como una respuesta o cree que ha fallado? | ? | Observarlo en la prueba. Si confunde: decir cuántas frases tiene y sugerir seleccionar el apartado entero. |
| T1 | **Resuelta en la 0.4.8 (en parte).** En la 0.4.7, con el apartado entero, las 3 frases que cuentan los cambios (33-44 palabras) pasaban del techo de 30 y no entraban (2 puntos y la nota «Este texto tiene frases muy largas…»). Desde la 0.4.8, si salen menos puntos que el mínimo del perfil, el techo sube a 45 solo en ese caso: el resumen tiene 3 puntos en los 3 perfiles y sin la nota, con 2 de las 3 frases de los cambios (la de los dos libros electrónicos y la del nuevo contrato, con 4.000 y 11.000) y la del 1 de febrero. La tercera frase de los cambios (audiolibros y revistas) sigue fuera: no tiene cifras ni nombres y vale menos que la del 1 de febrero. **Límite conocido** que se deja así (decisión del 08/12/2026). | — | Observar si el participante da la tarea por cumplida sin la frase de los audiolibros. |
| T2 | ~~0.4.5: el contador «Párrafos adaptados X/Y» no se actualizaba al bajar por la página.~~ **Desaparece con la 0.4.6** (ya no hay contador). | — | — |
| T2 | Sin tarjeta de estado, lo que se ve es el aviso «Simplificando la página…» (temporal, 3,5 s), el botón «↺ Quitar simplificación» y cada párrafo mientras se adapta. No hay ninguna señal de cuándo está adaptada toda la página. | 1 | Vigilar en la prueba si alguien se queda esperando a que «termine». |
| T1-T3 | La cabecera decía la **acción** («⏸ Pausar») y no el estado. **Resuelta en la 0.4.11**: muestra también el perfil elegido y «en pausa en esta pestaña» cuando CLYAR no está activo en ella. | 1 → 0 (propuesta) | Comprobar con los usuarios si saben en qué perfil están. |
| T3 | La comprobación WCAG, la vista previa y la página cambian en vivo. | 0 | — |

## H2 · Relación entre el sistema y el mundo real
| Tarea | Observación | Sev. | Recomendación |
|---|---|:-:|---|
| T1 | Las etiquetas son de uso cotidiano («Resumir selección», «Idea principal», «Datos importantes»). | 0 | — |
| T2 | ~~0.4.5: la tarjeta «Estado del análisis ARASAAC» y «Nivel A2».~~ **Desaparece con la 0.4.6** (ya no hay tarjeta). | — | — |
| T3 | «HEX», «WCAG 2.2» y «AA/AAA» son jerga técnica. Se compensaba con la vista previa y con «✓ Cumple / ✗ No cumple». **Resuelta en la 0.4.11**: la pestaña se llama «Elegir mis colores» y la comprobación dice «✓ Se lee bien / ✗ Se lee mal»; la norma queda en letra pequeña. | 1 → 0 (propuesta) | — |

## H3 · Control y libertad del usuario
| Tarea | Observación | Sev. | Recomendación |
|---|---|:-:|---|
| T1 | El resultado se puede cerrar («✕ Cerrar resultado», arriba, en la 0.4.8; el foco vuelve al botón que lo pidió). En la página hay «Ver original», pero en el resultado del panel no (la selección sigue a la vista en la página). | 1 | Opcional: un «Ver original» también en el panel. |
| T2 | «Ver original» en cada párrafo, el mismo botón («↺ Quitar simplificación»), «↺ Restablecer vista», «⏸ Pausar» y cerrar el perfil devuelven la página tal cual. | 0 | — |
| T3 | «↶ Deshacer», paso a paso, y «↺ Restablecer». Hasta la 0.4.9, «Guardar configuración» sustituía sin preguntar el «Mi tema» guardado antes (solo hay uno). **Resuelta en la 0.4.10**: pregunta con los dos temas a la vista; «Cancelar» y Escape no cambian nada. | 2 → 0 (propuesta) | — |

## H4 · Consistencia y estándares
| Tarea | Observación | Sev. | Recomendación |
|---|---|:-:|---|
| T1 | Con el menú contextual, «Resumir con CLYAR» sobre una selección corta responde «El texto seleccionado es muy corto **para simplificarlo**». Además, el mínimo es de 8 palabras en la página y de 12 en el panel. **Resuelta en la 0.4.11**: el aviso dice lo que se pidió y el mínimo es el mismo en los dos caminos (12 para resumir, 8 para simplificar). | 2 → 0 (propuesta) | — |
| T2 | El botón se llama «↺ Restablecer vista» en el pie de Lectura Fácil y «↺ Restablecer» en el cuerpo de Alto Contraste. | 1 | Usar el mismo nombre. |
| T3 | Los colores se aplican también a los otros perfiles. El panel lo dice, pero es distinto de lo que hacen los demás ajustes. | 1 | Mantener el aviso; recordarlo al guardar. |

## H5 · Prevención de errores
| Tarea | Observación | Sev. | Recomendación |
|---|---|:-:|---|
| T1 | No se puede resumir sin selección: se explica antes de procesar nada. | 0 | — |
| T2 | En páginas internas de Chrome el botón de la cabecera está desactivado («— No disponible») y su nombre accesible dice por qué. | 0 | — |
| T3 | El campo HEX solo se comprueba al salir de él (evento `change`) y admite 7 caracteres. El selector de color, al lado, impide los códigos no válidos. Un color con poco contraste se corrige solo en la página (mismo tono) y se avisa. (0.4.10) Con un código mal escrito no se guarda. | 1 | Aceptar el código sin «#» en lugar de pedirlo. |

## H6 · Reconocer antes que recordar
| Tarea | Observación | Sev. | Recomendación |
|---|---|:-:|---|
| T1 | Hay que recordar que primero se selecciona y después se pulsa. La nota del acordeón y la guía lo dicen, pero la guía solo sale la primera vez (o con «Ver guía de CLYAR»). | 1 | Dejar la nota visible en el propio botón (por ejemplo, desactivado con el texto «Selecciona primero un texto»). |
| T2 | **PROPUESTA (severidad sin decidir).** Desde la 0.4.6, elegir Lectura Fácil no simplifica la página: el participante tiene que **encontrar** «Simplificar página». En la 0.4.7 es la primera fila de «Herramientas» en Lectura Fácil (en la 0.4.6 era la herramienta 3 de 10, plegada). En la 0.4.5 bastaba con elegir el perfil. ¿La encuentra sin ayuda? | ? | Observarlo en la prueba (tiempo hasta pulsar «Simplificar página», ayudas del moderador). Si cuesta: la guía podría nombrarla en el paso 1. |
| T3 | Los colores HEX están en una pestaña aparte; las plantillas se ven primero. (0.4.10: al revés, la pestaña HEX sale primero y elegida, porque al equipo experto le costó encontrarla: H2.) | 0 | — |
| T1 | **PROPUESTA (0.4.9, severidad sin decidir).** Con la página entera hay dos botones, «📰 Resumen corto» y «📖 Resumen completo», y el completo se abre en una ventana aparte. ¿El participante distingue cuál le sirve para la tarea? ¿Le resulta cómoda la ventana aparte (encontrarla, volver al panel, cerrarla)? | ? | Observarlo en la prueba (qué botón pulsa primero, si se pierde entre ventanas). Si cuesta: el subtítulo de cada botón podría decir cuánto ocupa el resultado. |

## H7 · Flexibilidad y eficiencia de uso
| Tarea | Observación | Sev. | Recomendación |
|---|---|:-:|---|
| T1 | Dos caminos: el panel y el menú contextual (en Windows, también con Mayús+F10 o la tecla de menú desde el teclado). | 0 | — |
| T2 | El mismo botón «Simplificar página» en los 3 perfiles de lectura (0.4.7: arriba en Lectura Fácil, en «Más ayudas» en Dislexia y Foco TDAH). El atajo Alt+Mayús+L aplica el último perfil, pero no simplifica. | 0 | — |
| T3 | Plantillas para empezar rápido, selector de color y campo de texto para quien sabe el código. | 0 | — |

## H8 · Diseño estético y minimalista
| Tarea | Observación | Sev. | Recomendación |
|---|---|:-:|---|
| T1 | La vista de Lectura Fácil (0.4.7) muestra 5 herramientas arriba y 7 plegadas en «Más ayudas», más «Personalizar la lectura». La 0.4.6 quitó la tarjeta de estado y dejó el pie y la tarjeta de anuncios en lo mínimo. En la 0.4.9 vuelven las 4 tarjetas de perfil a la vista (la fila de la 0.4.8 se quitó). | 1 | Vigilar en la prueba si los participantes encuentran «Resumir selección». |
| T1-T3 | ~~(0.4.8, severidad 1) Para cambiar de perfil hay que pulsar «Cambiar ▾»: las 4 tarjetas no están a la vista con un perfil elegido.~~ **Desaparece en la 0.4.9**: las 4 tarjetas vuelven a estar siempre a la vista. | — | — |
| T2 | La tarjeta «Idea clave» y el botón «Ver original» se añaden al texto sin taparlo. | 0 | — |
| T3 | La sección 1 junta muchas cosas: plantillas, HEX, comprobación, aviso de ajuste, vista previa, paleta de acento y dos interruptores. **Resuelto en parte en la 0.4.10**: la paleta y los dos interruptores van en «Más opciones de color», plegado, y la pestaña HEX sale primero. En la 0.4.11, las secciones 2 a 5 salen plegadas. | 2 → 1 (propuesta) | Comprobar con los usuarios si la sección 1 se entiende ahora. |

## H9 · Ayudar a reconocer, diagnosticar y recuperarse de los errores
| Tarea | Observación | Sev. | Recomendación |
|---|---|:-:|---|
| T1 | Los errores dicen el motivo y qué hacer, y repiten lo que se seleccionó. | 0 | — |
| T2 | En una página interna de Chrome, el motivo («Esta página no es apta… Abre una noticia o un artículo.») solo se lee al pulsar una herramienta; a la vista solo queda el botón desactivado «— No disponible» (el motivo completo va en su nombre accesible). En la 0.4.5 lo decía la tarjeta de estado. **Resuelta en parte en la 0.4.11**: bajo el logo se lee «no disponible en esta página», y al pulsar una herramienta, «CLYAR no puede leer esta página. Abre una noticia o un artículo y prueba ahí.» | 1 | Vigilar si se entiende. |
| T3 | Hasta la 0.4.9, «Color no válido…» era un aviso temporal (6 s) en la misma zona que los avisos de éxito. **Resuelta en la 0.4.10**: el error se queda junto al campo hasta corregirlo (`aria-describedby`, `aria-invalid`, `aria-live="polite"`), dice si falta la «#», y el poco contraste también se avisa en su color con lo que hay que hacer. | 2 → 0 (propuesta) | — |

## H10 · Ayuda y documentación
| Tarea | Observación | Sev. | Recomendación |
|---|---|:-:|---|
| T1-T3 | Guía de 4 pasos por perfil con «Saltar tutorial». Para volver a verla, «Ver guía de CLYAR» está en el menú del icono de la extensión (botón derecho), fuera del panel: es poco visible y hay que saber que existe. No hay ayuda contextual en cada herramienta, salvo las notas cortas. | 1 | Mencionar «Ver guía de CLYAR» en el último paso de cada guía; opcional, un «?» por herramienta. |

---

## Resumen por severidad (0.4.11)
| Severidad | Nº | Problemas |
|---|:-:|---|
| 4, 3 y 2 | 0 | — |
| 1 | 10 | H1-T2 sin señal de fin; H3-T1; H4-T2; H4-T3; H5-T3; H6-T1; H8-T1; H8-T3 sección 1 de Alto Contraste; H9-T2 motivo de «No disponible» (resuelto en parte); H10 guía en el menú del icono |
| Sin decidir | 3 | H1-T1 «Este texto ya es corto» con un solo párrafo; H6-T1 distinguir «📰 Resumen corto» de «📖 Resumen completo»; H6-T2 encontrar «Simplificar página» |
| Resueltas en la 0.4.11 | 3 | H1 cabecera sin el estado; H2-T3 jerga; H4-T1 «simplificarlo» y mínimos distintos |

Las severidades son propuestas del equipo. Que no quede ninguna de 2 o más no quiere decir que no haya problemas: lo dirán la segunda ronda de expertos y los usuarios.

## Resumen por severidad (0.4.10)
Respecto a la 0.4.9: H8-T3 baja de severidad 2 a 1 (propuesta), al quedar resuelto en parte; H3-T3 («Mi tema») y H9-T3 (error de HEX) bajan de 2 a 0 (propuesta), resueltos. De severidad 2 queda uno: H4-T1. El resto no cambia. Los problemas H1-H4 del equipo experto no estaban en esta autoevaluación y se corrigieron en la 0.4.10 (ver arriba).

## Resumen por severidad (0.4.9)
| Severidad | Nº | Problemas |
|---|:-:|---|
| 4 | 0 | — |
| 3 | 0 | — |
| 2 | 4 | H3-T3 «Mi tema» sustituido sin aviso; H4-T1 mensaje «simplificarlo» y mínimos distintos; H8-T3 sección 1 muy cargada; H9-T3 error de HEX temporal |
| 1 | 11 | H1-T2 sin señal de fin; H1 cabecera con la acción y no el estado; H2-T3; H3-T1; H4-T2; H4-T3; H5-T3; H6-T1; H8-T1; H9-T2 motivo de «No disponible» poco visible; H10 guía en el menú del icono |
| Sin decidir | 3 | **H6-T2 (PROPUESTA)**: encontrar «Simplificar página» ahora que el perfil no simplifica solo; **H1-T1 (PROPUESTA, 0.4.7)**: «Este texto ya es corto» con un solo párrafo; **H6-T1 (PROPUESTA, 0.4.9)**: distinguir «📰 Resumen corto» de «📖 Resumen completo» y la ventana aparte |
| Resueltas en la 0.4.8 | 1 | H1-T1 resumen del apartado sin las frases largas que cuentan los cambios (en parte: entran 2 de las 3) |
| Desaparecen | 3 | H1-T2 (contador que no se actualizaba) y H2-T2 (nombre «ARASAAC» en la tarjeta de estado), de la 0.4.5: la tarjeta ya no existe; H8 (0.4.8) perfiles plegados tras «Cambiar ▾»: vuelven las 4 tarjetas en la 0.4.9 |

**Qué hacer con esto**: los problemas se dejaron **sin arreglar en la versión que evaluó el equipo experto** (tag `p3-evaluacion-2`), para no cambiar el prototipo antes de esa evaluación. En la 0.4.10 se corrigió lo que encontraron los expertos (H1-H4), más H3-T3 y H9-T3; el resto de esta tabla sigue igual en la versión de los usuarios (tag `p3-usuarios`). Sirven para contrastarlos con lo que encuentren los evaluadores expertos y los participantes. Lo que se decida corregir irá después, con su propio plan.
