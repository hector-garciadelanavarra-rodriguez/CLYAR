# CLYAR · Autoevaluación heurística (Nielsen) de las 3 tareas críticas

> **Aviso importante.** Esto es una **autoevaluación previa del equipo**, hecha para preparar la evaluación. **No sustituye a la evaluación heurística de los 3 evaluadores expertos** que exige la Práctica 3. Esos evaluadores deben trabajar por separado, sin ver este documento, y sus resultados se juntan después.

- **Versión revisada**: 0.4.5.
- **Tareas**: T1 Resumir un texto seleccionado (README, tarea 1), T2 Simplificar una página web completa (README, tarea 3) y T3 Personalizar los colores y el contraste (README, tarea 5). Los pasos y los mensajes están en [`flujos.md`](flujos.md).
- **Método**: se recorre cada tarea con las 10 heurísticas de Nielsen (1994). Cada problema se basa en el código o en el comportamiento de la versión 0.4.5. Donde solo se ha visto en el código, se indica.

**Escala de severidad (Nielsen)**

| Valor | Significado |
|---|---|
| 0 | No es un problema de usabilidad |
| 1 | Cosmético: arreglarlo solo si sobra tiempo |
| 2 | Menor: prioridad baja |
| 3 | Mayor: prioridad alta |
| 4 | Catastrófico: hay que arreglarlo antes de entregar |

---

## H1 · Visibilidad del estado del sistema
| Tarea | Observación | Sev. | Recomendación |
|---|---|:-:|---|
| T1 | El panel muestra el resultado en la misma sección y la tarjeta de la página dice «Procesando…» mientras calcula. El botón pulsado se marca como ocupado. | 0 | — |
| T2 | La cabecera dice «● Aplicado en esta pestaña» y cada párrafo muestra que se está adaptando. Pero el contador «Párrafos adaptados X/Y» de la tarjeta de estado se actualiza una vez, 1,5 s después de pulsar, y no a medida que se baja por la página: solo vuelve a contar al cambiar de pestaña. Comprobado con CDP en `demo/usabilidad/escenario-2.html`: tras bajar hasta el final, la página tenía 7 de 7 párrafos adaptados y el panel seguía diciendo «Párrafos adaptados: 4/7». | 2 | Avisar al panel cada vez que se adapta un párrafo, o refrescar el contador mientras la pestaña esté aplicada. **No se corrige antes de la evaluación; la corrección va en la versión 0.4.6.** |
| T3 | La comprobación WCAG, la vista previa y la página cambian en vivo. | 0 | — |

## H2 · Relación entre el sistema y el mundo real
| Tarea | Observación | Sev. | Recomendación |
|---|---|:-:|---|
| T1 | Las etiquetas son de uso cotidiano («Resumir selección», «Idea principal», «Datos importantes»). | 0 | — |
| T2 | La tarjeta de estado se llama «Estado del análisis ARASAAC», pero cuenta los párrafos simplificados: ARASAAC solo da los pictogramas. «Nivel A2» es un término técnico para el público de Lectura Fácil. | 2 | Renombrarla a «Estado de la página» y explicar A2 como «lectura sencilla». |
| T3 | «HEX», «WCAG 2.2» y «AA/AAA» son jerga técnica. Se compensa con la vista previa y con «✓ Cumple / ✗ No cumple». | 1 | Añadir una ayuda corta: «Se lee bien / No se lee bien». |

## H3 · Control y libertad del usuario
| Tarea | Observación | Sev. | Recomendación |
|---|---|:-:|---|
| T1 | El resultado se puede cerrar. En la página hay «Ver original», pero en el resultado del panel no (la selección sigue a la vista en la página). | 1 | Opcional: un «Ver original» también en el panel. |
| T2 | «Ver original» en cada párrafo, «↺ Restablecer vista» y cerrar el perfil devuelven la página tal cual. | 0 | — |
| T3 | «↶ Deshacer», paso a paso, y «↺ Restablecer». «Guardar configuración» sustituye sin preguntar el «Mi tema» guardado antes (solo hay uno). | 2 | Avisar antes de sustituir «Mi tema» o permitir varios temas propios. |

## H4 · Consistencia y estándares
| Tarea | Observación | Sev. | Recomendación |
|---|---|:-:|---|
| T1 | Con el menú contextual, «Resumir con CLYAR» sobre una selección corta responde «El texto seleccionado es muy corto **para simplificarlo**». Además, el mínimo es de 8 palabras en la página y de 12 en el panel. | 2 | Que el mensaje dependa de la acción («para resumirlo») y usar el mismo mínimo en los dos caminos. |
| T2 | El botón se llama «↺ Restablecer vista» en Lectura Fácil y «↺ Restablecer» en Alto Contraste. | 1 | Usar el mismo nombre. |
| T3 | Los colores se aplican también a los otros perfiles. El panel lo dice, pero es distinto de lo que hacen los demás ajustes. | 1 | Mantener el aviso; recordarlo al guardar. |

## H5 · Prevención de errores
| Tarea | Observación | Sev. | Recomendación |
|---|---|:-:|---|
| T1 | No se puede resumir sin selección: se explica antes de procesar nada. | 0 | — |
| T2 | En páginas internas de Chrome el interruptor está desactivado y se dice por qué. | 0 | — |
| T3 | El campo HEX solo se comprueba al salir de él (evento `change`) y admite 7 caracteres. El selector de color, al lado, impide los códigos no válidos. Un color con poco contraste se corrige solo en la página (mismo tono) y se avisa. | 1 | Comprobar el formato mientras se escribe, sin mostrar el error hasta salir del campo. |

## H6 · Reconocer antes que recordar
| Tarea | Observación | Sev. | Recomendación |
|---|---|:-:|---|
| T1 | Hay que recordar que primero se selecciona y después se pulsa. La nota del acordeón y la guía lo dicen, pero la guía solo sale la primera vez. | 1 | Dejar la nota visible en el propio botón (por ejemplo, desactivado con el texto «Selecciona primero un texto»). |
| T2 | Las herramientas están numeradas y visibles. | 0 | — |
| T3 | Los colores HEX están en una pestaña aparte; las plantillas se ven primero. | 0 | — |

## H7 · Flexibilidad y eficiencia de uso
| Tarea | Observación | Sev. | Recomendación |
|---|---|:-:|---|
| T1 | Dos caminos: el panel y el menú contextual (en Windows, también con Mayús+F10 o la tecla de menú desde el teclado). | 0 | — |
| T2 | Lectura Fácil simplifica la página al elegir el perfil. El atajo Alt+Mayús+L aplica el último perfil. | 0 | — |
| T3 | Plantillas para empezar rápido, selector de color y campo de texto para quien sabe el código. | 0 | — |

## H8 · Diseño estético y minimalista
| Tarea | Observación | Sev. | Recomendación |
|---|---|:-:|---|
| T1 | La vista de Lectura Fácil tiene 9 herramientas, con solo una abierta a la vez. | 1 | Vigilar en la prueba si los participantes encuentran la herramienta 1. |
| T2 | La tarjeta «Idea clave» y el botón «Ver original» se añaden al texto sin taparlo. | 0 | — |
| T3 | La sección 1 junta muchas cosas: plantillas, HEX, comprobación, aviso de ajuste, vista previa, paleta de acento y dos interruptores. | 2 | Llevar la paleta y los interruptores a un apartado «Más opciones». |

## H9 · Ayudar a reconocer, diagnosticar y recuperarse de los errores
| Tarea | Observación | Sev. | Recomendación |
|---|---|:-:|---|
| T1 | Los errores dicen el motivo y qué hacer, y repiten lo que se seleccionó. | 0 | — |
| T2 | «Página no apta» explica el motivo y qué hacer («Abre una noticia o un artículo»). | 0 | — |
| T3 | «Color no válido…» da un ejemplo, pero es un aviso temporal (6 s), en la misma zona `aria-live="polite"` que los avisos de éxito. El campo queda con borde rojo y `aria-invalid`. | 2 | Dejar el mensaje junto al campo hasta que se corrija (`aria-describedby`) y anunciar los errores con `role="alert"`. |

## H10 · Ayuda y documentación
| Tarea | Observación | Sev. | Recomendación |
|---|---|:-:|---|
| T1-T3 | Guía de 4 pasos por perfil con «Saltar tutorial» y «Ayuda y soporte» para volver a verla. No hay ayuda contextual en cada herramienta, salvo las notas cortas. | 1 | Añadir un «?» por herramienta con una frase de ayuda. |

---

## Resumen por severidad
| Severidad | Nº | Problemas |
|---|:-:|---|
| 4 | 0 | — |
| 3 | 0 | — |
| 2 | 6 | H1-T2 contador que no se actualiza; H2-T2 nombre «ARASAAC» en la tarjeta de estado; H3-T3 «Mi tema» sustituido sin aviso; H4-T1 mensaje «simplificarlo» y mínimos distintos; H8-T3 sección 1 muy cargada; H9-T3 error de HEX temporal |
| 1 | 8 | H2-T3, H3-T1, H4-T2, H4-T3, H5-T3, H6-T1, H8-T1, H10 |

**Qué hacer con esto**: los problemas de severidad 2 se dejan **sin arreglar en la versión que se evalúa**, para no cambiar el prototipo antes de las pruebas. Sirven para contrastarlos con lo que encuentren los evaluadores expertos y los participantes. Lo que se decida corregir irá después, con su propio plan.
