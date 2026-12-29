# CLYAR · Memoria de la Práctica 3 (borrador)

> **Borrador del equipo C-02.** Los huecos **[PENDIENTE: …]** se rellenan con datos reales cuando existan. No se inventan resultados ni participantes. Participantes solo con códigos: E1-E6 (equipo evaluador experto) y U1-U5 (usuarios). Las cifras de la evaluación experta se han calculado a partir del Anexo B del informe del equipo evaluador, sin E2 (ver 5.1).

## 1. Prototipo evaluado
- **CLYAR** es una extensión de Chrome de escritorio que ayuda a leer textos densos: resume, simplifica, muestra pictogramas y adapta la letra, los colores y el foco. Tiene 4 perfiles: Lectura Fácil, Dislexia, Foco TDAH y Alto Contraste. El texto se procesa en el propio equipo con algoritmos y reglas fijas, y no actúa en una página hasta que el usuario lo pide en esa pestaña.
- **Versiones**:
  - **0.4.9** (tag `p3-evaluacion-2`): la que usó el equipo evaluador experto en la primera ronda, el 14/12/2026.
  - **0.4.10** (tag `p3-usuarios`): corrige los problemas H1-H4 de la primera ronda (sección 6) y mejora los avisos de error de los colores. Queda como registro.
  - **0.4.11** (tag `p3-evaluacion-3`): la de la segunda ronda de expertos y la de los usuarios. Trata H5, H6, el ítem 11 y la saturación del panel (secciones 6 y 7).
  - Qué hace y qué no cada versión: [`alcance-version.md`](alcance-version.md).
- **Enlace público al prototipo**: [PENDIENTE: D1. (a) el prototipo de la Práctica 2, si existe; si no, (b) preguntar al profesor si vale la carpeta del proyecto más un vídeo].

## 2. Objetivos de la evaluación
- Comprobar si las 3 tareas críticas se completan sin ayuda: **T1** resumir un texto seleccionado, **T2** simplificar una página completa y volver al original, **T3** poner unos colores propios y guardarlos con un contraste suficiente. Pasos, pantallas y mensajes: [`flujos.md`](flujos.md).
- Medir la satisfacción con el SUS y con los ítems propios de la encuesta.
- Encontrar problemas de usabilidad, clasificarlos con las heurísticas de Nielsen y una severidad de 0 a 4, y decidir cuáles se corrigen.

**Objetivos medibles con usuarios** (propuesta del equipo, fijada antes de las sesiones):

| Qué se mide | Objetivo |
|---|---|
| T1 · Resumir una selección | Al menos 4 de 5 usuarios la completan en 90 s o menos, con 1 error como máximo cada uno |
| T2 · Simplificar y ver el original | Al menos 4 de 5 la completan en 120 s o menos |
| T3 · Colores propios | Al menos 4 de 5 la completan en 180 s o menos, y todos ven el aviso «Se lee mal» antes de corregir los colores |
| SUS | Media de más de 68 |
| Ítems 26-30 | Media de 4 o más, sobre 5, en cada ítem, sin contar «No aplica» |

«Completar» es cumplir el criterio de éxito de la sección 4; en T2 incluye quitar la simplificación. Un éxito parcial no cuenta. Con 5 usuarios, 4 de 5 es el 80 %: un 90 % exigiría que lo lograran los 5.

**Comprobación con lo que ya se sabe.** Las acciones mínimas salen del informe de los expertos (0.4.9), para alguien que ya conoce CLYAR. Los tiempos son los de la primera ronda (sección 5.5); los de E1 están redondeados a minutos.

| Tarea | Acciones mínimas | Tiempos de los expertos | ¿Es razonable el objetivo? |
|---|---|---|---|
| T1 | 3 | E1: 120 s. E5: 40 s, con éxito parcial | Sí, pero es exigente: E1 no lo habría cumplido. El error de E5 fue pulsar «Simplificar selección»; desde la 0.4.10, cada botón explica qué hace |
| T2 | 4 | E1: 120 s | Sí, sin margen: E1 tardó justo el límite |
| T3 | 7 (en la 0.4.11, 6, porque los colores propios ya salen elegidos), y 2 más para corregir el texto y los enlaces | E1: 60 s. E3: 60 s y 12 acciones | Sí, con mucho margen. Los 180 s son también el tiempo máximo de la tarea, así que quien la completa cumple siempre el tiempo |

E4 no anotó tiempos en estas tres tareas. Son muy pocos datos, y de expertos: sirven para ver que los objetivos no son imposibles, no para predecir el resultado. En la primera ronda el SUS medio fue 50,0, y de los ítems 26-30 solo el 27 («pude volver al texto original») quedó por debajo de 4, con 3,3.

## 3. Participantes
- **Evaluación experta, primera ronda** (0.4.9): 6 evaluadores de otro equipo de la asignatura (E1-E6). Datos válidos solo de una parte (ver 5.1). Se dejó así: no se han pedido los datos que faltan.
- **Evaluación experta, segunda ronda** (0.4.11): una evaluación completa nueva de los 6 evaluadores (sección 9). [PENDIENTE: EcoPantry]
- **Usuarios**: [PENDIENTE: Fase 2. U1-U5: perfil general (edad aproximada, uso de Chrome, si tienen alguna dificultad de lectura), sin nombres ni datos personales. D2: confirmar si ya se ha pasado la prueba a algún usuario].

## 4. Plan y escenarios
- **Evaluación experta** (0.4.9): 7 tareas con dos noticias reales, N1 de El Periódico (tareas 1-4) y N2 de El Mundo (tareas 5-6): 1 primera impresión, 2 resumen corto en Foco TDAH, 3 resumen completo e «Ir al texto», 4 resumir una selección en Lectura Fácil, 5 simplificar la página y ver el original, 6 colores propios, 7 dejar la página como al principio. Después, un cuestionario de **25 ítems** (1-20 y 26-30 de [`../../usabilidad/encuesta.md`](../../usabilidad/encuesta.md); las abiertas 21-25 se dejaron fuera a propósito) y **8 preguntas** respondidas en grupo.
- **Usuarios** (0.4.11): las 3 tareas críticas con las mismas dos noticias (T1 en N1; T2 y T3 en N2), en un perfil de Chrome solo para la prueba, con pensamiento en voz alta. Al final responden los **30 ítems** de la encuesta, en un formulario en línea, incluidas las preguntas abiertas 21-25. Además se anota qué buscan primero en el panel y si saben en qué perfil están. Las páginas locales de `demo/usabilidad/` quedan de reserva por si una noticia cambia o no se abre. Guion: [`../../usabilidad/guia-moderador.md`](../../usabilidad/guia-moderador.md); reinicio entre participantes: [`../../usabilidad/reiniciar.md`](../../usabilidad/reiniciar.md).
- **Criterios de éxito** (los de la tabla 4.1 del informe del equipo evaluador, para que las dos evaluaciones se puedan comparar):

| Tarea | Éxito |
|---|---|
| T1 (tarea 4 de los expertos) | Obtiene un resumen de ese fragmento |
| T2 (tarea 5) | La página se simplifica, ve el original de un párrafo y quita la simplificación |
| T3 (tarea 6) | Guarda unos colores con la comprobación «✓ Se lee bien» (hasta la 0.4.10, «✓ Cumple WCAG 2.2») |

  - **Éxito parcial**: completa la tarea con un resultado distinto del pedido (por ejemplo, resume solo un párrafo) o tras varios errores.
  - **Fracaso**: no la completa en 3 minutos o no sabe seguir.

## 5. Resultados de la evaluación experta (0.4.9)

### 5.1 Datos que valen y datos que no
- **E2 queda fuera de todas las medias**: el propio informe marca sus respuestas como «dato simulado, no medido».
- **E6** no tiene datos. **E4** solo respondió el SUS (ítems 1-10) y la tarea 1. **E5** solo tiene las tareas 4 y 7.
- **E3** solo tiene las tareas 2 y 6, además del cuestionario.
- **Tiempos de las tareas**: la tabla común de tiempos solo tiene los de E2 (simulados). En las hojas individuales sí hay algunos tiempos de E1, E3, E4 y E5 (ver 5.5), pero son 1 o 2 por tarea y los de E1 y E4 están redondeados a minutos: no se calculan medias. [PENDIENTE: D3. Se pidió al equipo evaluador que completen E4, E5 y E6 y que E2 haga la prueba de verdad; fecha límite: …].
- **E5** marcó 5 en el ítem 6 («encontré demasiada inconsistencia») y 5 en el 7 («la mayoría aprendería rápido»), y respondió el 18, que no aplica a una extensión de escritorio. Puede que confundiera los ítems inversos del SUS. Su SUS se da tal cual, con esta nota, y su respuesta al 18 no se cuenta.
- **El SUS del informe** es la suma de las 10 respuestas (27-29), sin la fórmula del SUS. Además, para E4 da 28 y sus respuestas suman 27. Aquí se recalcula con la fórmula de Brooke (0-100).
- Algunas tablas del informe mezclan marcas, minutos y códigos. La de frecuencia de uso de cada opción no se usa para decidir nada.

### 5.2 SUS (0-100, sin E2)
| Evaluador | SUS |
|---|---:|
| E1 | 37,5 |
| E3 | 42,5 |
| E4 | 72,5 |
| E5 | 47,5 |
| **Media (n = 4)** | **50,0** |
| Desviación típica | 15,5 |
| Mediana | 45,0 |
| Rango | 37,5-72,5 |

La media queda **por debajo de 68**, el objetivo. Con 4 evaluadores y uno de ellos con dudas en los ítems inversos, la cifra solo orienta.

### 5.3 Ítems 11-20 y 26-30 (media de 1 a 5; E1, E3 y E5)
| Bloque | Ítems | Media |
|---|---|---:|
| A. Claridad y navegación | 11-13 | 2,1 |
| B. Feedback y respuesta | 14-16 | 3,2 |
| C. Accesibilidad y comodidad | 17 y 19 (el 18 no aplica) | 2,8 |
| D. Satisfacción global | 20 | 3,0 |
| Resumen fiel y comprensión | 26 y 29 | 4,0 |
| Volver al original y aviso de contraste | 27 y 28 | 4,0 |
| Confianza en la privacidad | 30 | 4,7 |

- Lo más bajo: **saber dónde se está** (ítem 11: 1,7) y **etiquetas e iconos claros** (ítem 12: 2,3) y **no perderse** (ítem 13: 2,3). Les siguen **informar de los errores** (ítem 14: 2,7) y **feedback suficiente** (ítem 15: 2,7).
- Lo más alto: **privacidad** (ítem 30: 4,7), **aviso de contraste** (ítem 28: 4,7) y **tiempos de respuesta** (ítem 16: 4,3).
- El ítem 27 («pude volver al texto original») va de 1 (E1) a 5 (E3): no hay acuerdo.

### 5.4 Respuestas abiertas (resumen del equipo evaluador)
(Resumen de las 8 preguntas que contestaron en grupo.)
- **Bien**: se entiende qué es CLYAR y que no forma parte de la página; los nombres y subtítulos de los botones dicen qué va a pasar (con la excepción de H4); se sabe en qué perfil se está y cómo volver.
- **Mal**: las herramientas de arriba no son las que esperaban primero (piden reorganizar); al principio no es intuitiva para alguien con dificultades; los mensajes podrían ser más claros.

- **Dos datos que no encajan**: en grupo dicen que saben en qué perfil están, pero el ítem 11 («pude identificar dónde estaba») es el más bajo (1,7). Con los usuarios se pregunta al final de cada tarea.

### 5.5 Éxito y tiempo por tarea (hojas individuales, sin E2)
Tal como lo escribió cada evaluador. «—»: sin datos.

| Tarea de los expertos | E1 | E3 | E4 | E5 |
|---|---|---|---|---|
| 1. Primera impresión (no se cronometra) | Buena, 2 min | — | Buena, 1 min | — |
| 2. Resumen corto (Foco TDAH) | Buena, 2 min | Sí, 20 s, 6 acciones | — | — |
| 3. Resumen completo e ir al texto | No muy buena, 2 min | — | — | — |
| 4. Resumir una selección (**T1**) | Buena, 2 min | — | — | Parcial, 40 s, 4 acciones |
| 5. Simplificar y ver el original (**T2**) | Buena, 2 min | — | — | — |
| 6. Colores propios (**T3**) | Muy buena, 1 min | Sí, 60 s, 12 acciones | — | — |
| 7. Dejar la página como estaba | — | — | — | Completa, 10 s, 1 acción |

Ningún evaluador con datos válidos dejó una tarea sin completar, pero cada tarea la hicieron como mucho dos personas.

## 6. Problemas encontrados y qué se hizo
La severidad «propuesta» es la del equipo de CLYAR; entre paréntesis, la que dieron los evaluadores.

| ID | Problema | Quién | Severidad propuesta (evaluadores) | Heurística | Estado en la 0.4.11 |
|---|---|---|---|---|---|
| H1 | El nombre del periódico desaparece con Foco TDAH o con Alto Contraste | E3, E4 | 3 (E3: 3; E4: 4) | #1 visibilidad del estado, #8 diseño estético | **Corregido**: el logo de El Periódico es una imagen blanca pintada como fondo de la cabecera; con un tema claro quedaba blanco sobre blanco. Ahora esos logos llevan detrás una placa oscura (contraste 14,7:1 con el tema claro). Comprobado en la noticia y en la página de pruebas con los 8 temas |
| H2 | Cuesta encontrar los colores personalizados; el panel está muy cargado | E3 | 2 (E3: 2) | #6 reconocer mejor que recordar, #8 | **Corregido**: «Personalizado (HEX)» sale primero y elegido; el color de acento y dos interruptores, plegados en «Más opciones de color». La sección pasa de 1104 a 655 px de alto en un panel de 320 px |
| H3 | El tamaño de letra y la regla de lectura no se ven a primera vista | Preguntas abiertas | 2 | #6, #7 flexibilidad y eficiencia | **Corregido**: en Lectura Fácil y Foco TDAH están a la vista bajo las herramientas (antes, dentro de una sección plegada) |
| H4 | Se confunde «Simplificar selección» con «Resumir selección» | E5 | 2 (E5: 4) | #2 relación con el mundo real, #4 consistencia | **Corregido**: el subtítulo dice qué se obtiene: «Solo las ideas principales» y «El mismo texto, con frases más fáciles» |
| H5 | Al principio no es intuitiva; los mensajes podrían ser más claros para personas con dificultades | E1 | 2 (E1: 4) | #6, #9 ayudar con los errores, #10 ayuda | **Corregido en parte**: H2-H4 (0.4.10) y los mensajes, que en la 0.4.11 dicen qué ha pasado y qué hacer, sin palabras técnicas. La primera vez sigue igual (guía de 4 pasos) |
| H6 | El resumen completo parece poco más corto que la noticia | E1 | 1 (E1: 1) | #2 | **Corregido** en la 0.4.11, salvo en N1 con Lectura Fácil, donde la mejora es pequeña (ver abajo) |

**H6, medida** (0.4.10, con el texto que la ventana del resumen completo toma de cada noticia):

| Noticia | Texto | Resumen completo (igual en los 3 perfiles) | Resumen corto (Lectura Fácil / Dislexia / Foco TDAH) |
|---|---|---|---|
| N1 El Periódico | 7 párrafos, 854 palabras, 3 partes con título | 91 palabras (**10,7 %**), 1 frase por parte; 1 min de lectura en vez de 4 | 106 (12,4 %) / 99 (11,6 %) / 67 (7,8 %) |
| N2 El Mundo | 9 párrafos, 679 palabras, sin títulos | 80 palabras (**11,8 %**), 1 frase por bloque; 1 min en vez de 3 | 98 (14,4 %) / 98 (14,4 %) / 65 (9,6 %) |

El resumen completo no es largo: en noticias de este tamaño sale **casi igual que el corto**, o más corto. Es probable que eso sea lo que vio E1: dos resúmenes que apenas se diferencian. **Causa**: el resumen completo elige el 15 % de las frases de cada parte (parámetro `proporcion: 0.15` de `lib/config.js`), con un mínimo de una frase. En partes de 6 a 13 frases, eso es una frase por parte. Se diseñó para textos largos con muchos apartados.

**Cambio en la 0.4.11**: en textos de menos de 1.000 palabras, el resumen completo toma el 28 % de las frases de cada parte, con un mínimo de 2 y un máximo de 3, sin pasar del 30 % del texto. Medido con las mismas noticias (Lectura Fácil / Dislexia / Foco TDAH):

| Noticia | Resumen completo, palabras y % del texto | Veces el resumen corto |
|---|---|---|
| N1 El Periódico | 126 (14,8 %) / 165 (19,3 %) / 165 (19,3 %) | 1,2 / 1,7 / 2,5 |
| N2 El Mundo | 162 (23,9 %) / 197 (29,0 %) / 197 (29,0 %) | 1,7 / 2,0 / 3,0 |

En N1 con Lectura Fácil la diferencia es pequeña porque casi la mitad de las frases de la noticia pasan de 30 palabras, y ese perfil las evita. Los textos largos, como los de Wikipedia, no cambian.

**Además, los errores de color** (ítem 14: 2,7; H9-T3 y H3-T3 de la autoevaluación): en la 0.4.9, el aviso de un código de color mal escrito desaparecía a los 6 segundos, y guardar sustituía «Mi tema» sin preguntar. En la 0.4.10 el error se queda junto a su campo, en texto, hasta que se corrige, también cuando el color tiene poco contraste, y antes de sustituir «Mi tema» se pide confirmación.

**Comparación con la autoevaluación previa del equipo** ([`autoevaluacion-heuristicas.md`](autoevaluacion-heuristicas.md)): la autoevaluación ya señalaba la sección de colores muy cargada (H8-T3, severidad 2), que coincide con H2. H1, H3 y H4 no estaban: el equipo no había probado los temas claros en cabeceras con el logo pintado como fondo, ni la confusión entre los dos botones de la selección.

## 7. Recomendaciones
| Prioridad | Recomendación | Heurística | Estado |
|---|---|---|---|
| Alta | Que ningún tema de color oculte el nombre o la cabecera del sitio (H1) | #1, #8 | Corregida en la 0.4.10 |
| Media | Colores propios a la vista y sección de colores más corta (H2) | #6, #8 | Corregida en la 0.4.10 |
| Media | Tamaño de letra y regla de lectura a la vista (H3) | #6, #7 | Corregida en la 0.4.10 |
| Media | Distinguir «Resumir selección» de «Simplificar selección» (H4) | #2, #4 | Corregida en la 0.4.10 |
| Media | **En noticias, que el «Resumen completo» se diferencie del corto** (H6): por ejemplo, un mínimo de 2 frases por parte, o una proporción del 25-30 % en textos de menos de 1.000 palabras | #2 | Corregida en la 0.4.11, con el límite de N1 en Lectura Fácil |
| Media | Mensajes más claros para personas con dificultades y una primera vez más guiada (H5) | #6, #9, #10 | **Corregida en parte** en la 0.4.11: los mensajes. La primera vez guiada, [PENDIENTE: ver qué dicen los usuarios] |
| Media | Informar mejor de los errores (ítem 14: 2,7): dejar el error de un color junto a su campo (H9-T3) y preguntar antes de sustituir «Mi tema» (H3-T3) | #3, #9 | **Corregida en parte** en la 0.4.10: colores y «Mi tema». En la 0.4.11, todos los errores dicen qué hacer; los que no son de color siguen siendo avisos breves |
| Media | Que se sepa siempre dónde se está (ítem 11: 1,7): por ejemplo, el nombre del perfil activo siempre visible en la cabecera del panel | #1 | Corregida en la 0.4.11: el perfil está siempre en la cabecera. Se comprueba con el dato «¿sabía en qué perfil estaba?» de los usuarios |
| Media | Bajar la saturación del panel en los cuatro perfiles (E3, tarea 6). E3 lo escribió al no encontrar los colores personalizados, así que puede referirse al color o a la cantidad de elementos | #8 | Corregida en la 0.4.11 en los dos sentidos: un solo color de icono, y menos elementos a la vista (a 320 px, Dislexia pasa de 3088 a 1920 px de alto, y Alto Contraste, de 2649 a 1635). [PENDIENTE: ver si lo confirma la segunda ronda] |
| Baja | En El Periódico, con un tema claro, el icono de menú y el de usuario también desaparecen | #8 | **Corregida en parte** en la 0.4.11: el icono de menú (barras blancas) se ve en todos los temas. Quedan como límite el icono de usuario (una imagen de otro servidor, que no se puede medir) y, con un tema oscuro, el texto «Suscríbete y accede…» (contenido de otra web incrustado) |
| Baja | Reorganizar las herramientas de arriba de cada perfil según lo que usen los usuarios (respuesta abierta 2) | #7, #8 | Pendiente: decidirlo con el dato «qué buscó primero en el panel» de los usuarios, no con la tabla de frecuencias del informe |

## 8. Guías de diseño universal (WCAG)
Además de las heurísticas de Nielsen, el panel y los cambios de color se han comprobado con estos criterios de WCAG 2.2. Son comprobaciones del equipo, en su mayoría automáticas en Chrome: **no es una auditoría completa** ni se ha probado con un lector de pantalla.

| Criterio | Qué se comprobó | Resultado | Fuente |
|---|---|---|---|
| 1.4.3 Contraste (mínimo) | Texto, enlaces y palabras clave en cada tema de color con cada color de acento | 4,5:1 o más en todas las combinaciones | `tests/contrastes.js`, `tests/CONTRASTES.md` |
| 1.4.11 Contraste de lo que no es texto | Foco y bordes de los controles en los temas; logos de cabecera | 3:1 o más; un logo que no llega recibe una placa detrás | `tests/contrastes.js`, [`alcance-version.md`](alcance-version.md) |
| 1.4.1 Uso del color | Enlaces del texto, comprobación de contraste, errores y perfil activo | Enlaces subrayados; «✓ Se lee bien / ✗ Se lee mal»; errores en texto; perfil activo con «✓ Activo ahora» | [`flujos.md`](flujos.md) |
| 1.4.10 Reajuste | Panel de los 4 perfiles a 320 y 420 px de ancho | Sin desplazamiento horizontal | [`flujos.md`](flujos.md) |
| 2.1.1 Teclado, 2.4.3 Orden y 2.4.7 Foco visible | Elegir perfil, abrir y cerrar un resultado, colores y diálogo de «Mi tema» solo con teclado | Se completan; el foco se ve y vuelve al botón que abrió cada cosa | [`flujos.md`](flujos.md) |
| 2.5.8 Tamaño del objetivo (mínimo) | Botones, campos y barras del panel | 24 px de alto o más; los botones principales, 44 px | [`flujos.md`](flujos.md) |
| 3.3.1 Identificación de errores y 3.3.3 Sugerencias | Código de color mal escrito y colores con poco contraste | El error dice qué falla y cómo arreglarlo, junto a su campo (`aria-invalid`, `aria-describedby`) | [`flujos.md`](flujos.md) |
| 4.1.3 Mensajes de estado | Avisos breves, errores de color y resultados | Los avisos y los errores se anuncian con `aria-live` sin mover el foco; al abrir un resultado, el foco va a su título | [`flujos.md`](flujos.md) |

## 9. Segunda ronda de expertos (0.4.11)
[PENDIENTE: EcoPantry]
- Evaluación completa nueva de los 6 evaluadores, con las mismas tareas, noticias y cuestionario que la primera ronda. No se mezclan los datos de las dos rondas.
- SUS de cada evaluador y media [PENDIENTE: EcoPantry]. Primera ronda: media 50,0 con 4 evaluadores.
- Ítem 11, «dónde estoy» [PENDIENTE: EcoPantry]. Primera ronda: 1,7 con 3 evaluadores.
- Ítem 14, mensajes de error [PENDIENTE: EcoPantry]. Primera ronda: 2,7 con 3 evaluadores.
- H1-H6: si se repiten, y problemas nuevos con su heurística y severidad [PENDIENTE: EcoPantry].
- Límite de la comparación: son las mismas personas, que ya conocen la extensión. Una mejora puede deberse en parte a eso.

## 10. Resultados con usuarios (0.4.11)
[PENDIENTE: Fase 2]
- Participantes y versión de cada uno (todos con el tag `p3-evaluacion-3`, salvo que se indique).
- Por tarea: éxito (sí / parcial / no), tiempo, errores, mensajes de validación vistos, ayudas del moderador. Plantilla: [`../../usabilidad/plantilla-informe.md`](../../usabilidad/plantilla-informe.md).
- Cada objetivo de la sección 2: cumplido o no, con su dato.
- SUS de cada usuario (calculadora: [`../../usabilidad/calculadora-sus.html`](../../usabilidad/calculadora-sus.html)), media, mediana y rango.
- Problemas nuevos y si se repiten H1-H6.
- Si se usaron las páginas de reserva, con quién y por qué.

## 11. Limitaciones
- **Pocos datos válidos de la primera ronda de expertos**: SUS de 4 evaluadores, ítems 11-20 y 26-30 de 3, y solo 1 o 2 tiempos por tarea.
- **El resumen es extractivo por regla**: copia frases del texto y no lo dice con otras palabras. Así no puede inventar datos, pero no parafrasea. Eso explica el comentario de E1 en la tarea 3 («no está muy acortado y para parafrasearlo no es un resumen»).
- **Los evaluadores no son usuarios con dificultades de lectura**: sus respuestas sobre Lectura Fácil o Dislexia son de expertos en usabilidad, no de lectores con esas necesidades.
- **Noticias reales**: pueden cambiar, pedir suscripción o mostrar un aviso de cookies distinto en cada visita. Por eso hay páginas de reserva y el moderador comprueba las noticias antes de cada sesión.
- **Solo Chrome de escritorio**: no se prueba en el móvil ni en otros navegadores (ítem 18).
- **No es Lectura Fácil certificada**: es una adaptación asistida por algoritmos. La norma UNE 153101 EX pide además la validación con personas lectoras.
- La medida de H6 se hizo con dos noticias. En textos largos con apartados (por ejemplo, artículos de Wikipedia) el resumen completo se comporta de otra forma.

## 12. Anexos
- A. Informe del equipo evaluador experto (tal cual, fuera del repositorio porque lleva nombres reales) [PENDIENTE: decidir cómo se entrega sin datos personales].
- B. Hoja limpia de la evaluación experta (las tablas de 5.2 y 5.3).
- C. Encuesta ([`../../usabilidad/encuesta.md`](../../usabilidad/encuesta.md)): el formulario en línea de los usuarios tiene los mismos 30 ítems (**comprobado**); la versión de los expertos, 25.
- D. Flujos de las tareas críticas ([`flujos.md`](flujos.md)) y autoevaluación previa ([`autoevaluacion-heuristicas.md`](autoevaluacion-heuristicas.md)).
- E. Hoja de tareas ([`../../demo/usabilidad/index.html`](../../demo/usabilidad/index.html)), guía del moderador y reinicio.
- F. Hojas de observación y encuestas de los usuarios [PENDIENTE: Fase 2].
- G. Capturas de antes y después de H1-H4 [PENDIENTE: elegir las que van en la memoria].
