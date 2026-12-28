# CLYAR · Alcance de la versión que se evalúa (Práctica 3)

- **Versión que se evalúa ahora**: 0.4.11 (`manifest.json`), con el tag de git **`p3-evaluacion-3`**: la usan la segunda ronda del equipo evaluador experto (E1-E6) y los usuarios. Tag creado el 28/12/2026 sobre `ad42515`, tras comprobarla el equipo en su Chrome. Para volver a ella: `git checkout p3-evaluacion-3`.
- **Versión anterior**: 0.4.10, tag `p3-usuarios`. Estaba prevista para los usuarios y queda como registro.
  - El tag se creó el 27/12/2026, después de que el equipo comprobara la 0.4.10 en su Chrome: el nombre del periódico visible con los temas claros (El Periódico), los subtítulos de «Resumir selección» y «Simplificar selección», el tamaño de letra y la regla a la vista en Lectura Fácil y Foco TDAH, «Personalizado (HEX)» primero en Alto Contraste, los errores de color junto a su campo y la pregunta antes de sustituir «Mi tema». Es el commit `51971b6` («0.4.10 · cierre»).
- **Versión de la primera ronda de expertos**: 0.4.9, tag **`p3-evaluacion-2`** (14/12/2026). La memoria indica la versión de cada participante.
  - **`p3-evaluacion` queda como registro de la 0.4.5** y no se mueve. Sus materiales (flujos y autoevaluación de la 0.4.5) se pueden ver en ese tag.
  - **Si algún participante usara otra versión**, el informe indica la versión de cada uno (ver `usabilidad/plantilla-informe.md`).
  - La Etapa 3 (0.5.0) se hará en una rama aparte, `etapa-3`, y no toca ni `main` ni los tags.
- **Qué se evalúa**: las 3 tareas críticas de [`flujos.md`](flujos.md):
  - T1 Resumir un texto seleccionado (README, tarea 1);
  - T2 Simplificar una página web completa (README, tarea 3);
  - T3 Personalizar los colores y el contraste (README, tarea 5).
- **Dónde**: en Chrome de escritorio con la extensión cargada, con **las dos noticias reales** que usó el equipo experto (T1 en N1, El Periódico; T2 y T3 en N2, El Mundo). Los escenarios locales de `demo/usabilidad/` quedan de reserva, si una noticia no se abre o ha cambiado (ver `usabilidad/guia-moderador.md`). La encuesta, la calculadora SUS y la plantilla de observación son las mismas que con la 0.4.5.

## Qué hace esta versión
- **Panel lateral** con 4 perfiles: Lectura Fácil, Dislexia, Foco TDAH y Alto Contraste.
  - Cabecera fija con el logo, el perfil elegido (0.4.11; dice «en pausa en esta pestaña» si CLYAR no está activo en ella) y un botón: «▶ Activar» / «⏸ Pausar» CLYAR en la pestaña («— No disponible» donde no puede actuar).
  - Lectura Fácil, Dislexia y Foco TDAH tienen las mismas 12 herramientas con los mismos nombres: arriba, las de cada perfil («Herramientas»); el resto, plegado en «Más ayudas»; y «Personalizar la lectura», igual en los 3. Alto Contraste es solo visual.
  - Cada perfil tiene su vista y una guía de 4 pasos con «Saltar tutorial». La guía se vuelve a ver con «Ver guía de CLYAR» (botón derecho sobre el icono de CLYAR).
  - Pie: «↺ Restablecer vista» y «🔒 En tu equipo» (en Alto Contraste, «↺ Restablecer» y «↶ Deshacer» van en el cuerpo).
  - Las 4 tarjetas de perfil están siempre a la vista; pulsar la del perfil activo lo cierra. (La fila «Perfil: … Cambiar ▾» de la 0.4.8 se quitó en la 0.4.9.)
  - (0.4.8) Los resultados salen arriba de las herramientas, con «✕ Cerrar resultado»; cada resultado recuerda su página (se oculta en otra pestaña y se borra si la pestaña navega). «Sin anuncios» y «Cuándo se aplica CLYAR» van al final; desde la 0.4.9, juntos bajo el título «Opciones de la página», en las 5 vistas.
  - (0.4.9) «Resumir toda la página» pasa a ser una fila con dos botones: «📰 Resumen corto» (idea principal y puntos, en el panel) y «📖 Resumen completo» (un párrafo por apartado, en una ventana aparte).
  - (0.4.10) Debajo de «Resumir selección» dice «Solo las ideas principales», y debajo de «Simplificar selección», «El mismo texto, con frases más fáciles». En Lectura Fácil y Foco TDAH, «Tamaño de letra» y «Regla de lectura» están a la vista bajo las herramientas.
  - (0.4.11) Panel menos cargado: iconos de un solo color, herramientas en lista y ayudas cortas. En Dislexia, la letra y la regla también están a la vista y el resto de «Personalizar la lectura» sale plegado. En Alto Contraste, las secciones 2 a 5 salen plegadas.
  - (0.4.11) Los avisos dicen qué ha pasado y qué hacer, sin palabras técnicas.
- **A petición, y nada se hace solo**: CLYAR no cambia ninguna página hasta que se pide en esa pestaña, desde el panel, el menú contextual o el atajo Alt+Mayús+L. Elegir un perfil solo cambia el aspecto; simplificar, resumir o marcar palabras se hace al pulsar su botón, y el mismo botón lo quita. Quitar CLYAR deja la página como estaba.
- **T1 · Resumir la selección**, desde el panel o con el menú contextual:
  - resumen extractivo con la idea principal, los puntos y los datos importantes: solo frases del texto (como mucho sin un paréntesis o un inciso inicial), de 3 a 5 puntos en Lectura Fácil y Dislexia y 3 en Foco TDAH, sin repetir la idea y sin frases de más de 30 palabras, con una excepción (0.4.8): si con ese límite no se llega al mínimo de puntos del perfil, sube a 45 solo para los puntos;
  - «Este texto ya es corto…» si el texto tiene pocas frases (desde la 0.4.8, sin contar los rótulos como «Artículo 1.»), y una nota si tiene frases muy largas;
  - nota de cuántas cifras y nombres del original se conservan;
  - aviso si la selección es muy corta o si falta;
  - (0.4.9) las frases ya no se cortan en abreviaturas ni iniciales («Sr.», «art.», «Real Madrid C. F.», «EE. UU.»), y el título del resultado no lleva el nombre del sitio («Resumen de «Thibaut Courtois»»).
- **T1, con la página entera** (0.4.9; la tarea T1 de la evaluación es con la selección, pero el participante puede encontrar estos botones):
  - «📰 Resumen corto»: sin referencias, notas, fichas, índices ni avisos del sitio; si la página tiene apartados (títulos), cada punto sale primero de un apartado distinto, en el orden del texto;
  - «📖 Resumen completo»: ventana aparte con «De qué trata», «Lectura de X min en lugar de Y min», el índice de apartados, un párrafo por apartado (1 a 3 frases copiadas del original) con «Ir al texto ›», y «Datos importantes»; Copiar, Escuchar todo, Guardar y Cerrar. Con menos de 12 frases, la ventana dice que el resumen corto ya recoge sus ideas. Va ligada a su página, como el resultado del panel.
- **T2 · Simplificar la página** («Simplificar página», la primera de «Herramientas» en Lectura Fácil):
  - adaptación de cada párrafo cuando llega a la pantalla;
  - aviso «Simplificando la página: los párrafos se adaptan según los lees.» y botón «↺ Quitar simplificación»;
  - «Ver original» por párrafo y tarjeta «Idea clave»;
  - aviso en las páginas donde CLYAR no puede actuar.
- **T3 · Colores y contraste**:
  - colores propios en HEX (desde la 0.4.10, la primera pestaña y ya elegida) y plantillas, incluidas tres de daltonismo; color de acento, «Tarjetas de noticia» y «Adaptar colores de la web» en «Más opciones de color», plegado;
  - (0.4.10) los logos pintados como imagen de fondo (como el de El Periódico) reciben una placa detrás si con el tema no se leerían;
  - comprobación WCAG 2.2 en vivo y vista previa;
  - corrección automática del tono cuando un color no se leería;
  - «Guardar mis colores» (crea «Mi tema»), «Deshacer» y «Restablecer»;
  - los colores se comparten con los otros 3 perfiles.
- **Otras funciones disponibles, fuera de las 3 tareas**: leer y resumir archivos (PDF y TXT), guardar resúmenes e historial, vista «Comparar», palabras difíciles, ideas clave, regla de lectura, modo foco con progreso y pausas, lectura en voz alta con voces locales, ventana de pictogramas ARASAAC, «Sin anuncios» (un interruptor: bloqueo de red y huecos ocultos en todas las páginas) y letra ajustada al ancho de la ventana.
- **Privacidad**: el texto se procesa en el equipo con el motor de CLYAR (algoritmos y reglas fijas). La única función con red es la búsqueda de pictogramas ARASAAC, que envía solo una palabra suelta. No hay telemetría.

## Qué NO hace (o no se evalúa)
- **No es Lectura Fácil certificada**: es una adaptación asistida por algoritmos. La norma UNE 153101 EX pide además la validación con personas lectoras.
- **No funciona en el móvil ni en otros navegadores**: es una extensión de Chrome de escritorio. Por eso el ítem 18 de la encuesta se marca «No aplica».
- **No actúa** en las páginas internas de Chrome (`chrome://`), en la Chrome Web Store ni, sin el permiso de archivos, en `file://`.
- **No ajusta** los textos sobre imágenes o degradados, el contenido de otras webs incrustado (iframes) ni los canvas.
- **No tiene** sugerencias de otros usuarios (necesitaría un servidor) ni preguntas al texto.
- **No hay un borrado total desde el panel**: «Mi tema», las guías vistas y el último perfil se quedan guardados. Por eso, entre participantes, se quita CLYAR y se vuelve a cargar en un perfil de Chrome solo para las pruebas (ver `usabilidad/reiniciar.md`).
- **Problemas conocidos que se dejan sin corregir** para no cambiar el prototipo antes de las pruebas. Vienen de [`autoevaluacion-heuristicas.md`](autoevaluacion-heuristicas.md):
  - ~~el aviso de selección corta del menú contextual dice «simplificarlo» también al resumir~~: **corregido en la 0.4.11**;
  - ~~el mínimo de palabras es distinto en la página (8) y en el panel (12)~~: **corregido en la 0.4.11** (12 para resumir y 8 para simplificar, en los dos);
  - ~~«Guardar configuración» sustituye sin aviso el «Mi tema» anterior~~ y ~~el error de HEX es un aviso temporal~~: **corregidos en la 0.4.10**;
  - la sección 1 de Alto Contraste está muy cargada (**resuelto en parte en la 0.4.10**: lo secundario va plegado en «Más opciones de color»);
  - sin la tarjeta de estado, no hay señal de cuándo está adaptada toda la página, y el motivo de «— No disponible» solo se lee al pulsar;
  - la guía solo se vuelve a ver desde el menú del icono;
  - ~~(0.4.8) con un perfil elegido, las tarjetas de perfil quedan plegadas tras «Cambiar ▾» (severidad 1)~~: **desaparece en la 0.4.9** (vuelven las 4 tarjetas a la vista);
  - **límite conocido de T1** (0.4.8): en el escenario 1, con el apartado entero de «Préstamo digital», la frase de los audiolibros y revistas (36 palabras) no entra en el resumen: no tiene cifras ni nombres y vale menos que las otras. Se deja así (decisión del 08/12/2026);
  - **resumen completo en noticias** (H6 del equipo experto): **mejorado en la 0.4.11**. En las dos noticias pasa del 10,7-11,8 % al 14,8-29,0 % del texto. **Límite conocido**: en la noticia de El Periódico con Lectura Fácil solo es 1,2 veces más largo que el corto, porque casi la mitad de sus frases pasan de 30 palabras y ese perfil las evita;
  - **a observar** (severidad sin decidir): si los participantes encuentran «Simplificar página», ahora que el perfil no simplifica solo; y en T1 (0.4.7), si entienden «Este texto ya es corto» y si el resumen del apartado, sin sus frases más largas, les basta; (0.4.9) si distinguen «📰 Resumen corto» de «📖 Resumen completo» y si la ventana aparte les resulta cómoda.
  - **límites conocidos en El Periódico** (0.4.11): con un tema oscuro no se lee «Suscríbete y accede…», que es contenido de otra web incrustado, y con un tema claro no se ve el icono de usuario, una imagen blanca de otro servidor que CLYAR no puede medir. El icono de menú sí se ve desde la 0.4.11, con dos de sus tres barras.
  - **límite conocido al actualizar** (ya pasaba al menos desde la 0.4.9): si CLYAR se actualiza con una página abierta en la que está activo y después se pausa, la página se ve igual que antes, pero en su código quedan un `class=""` vacío y algún `style` escrito de otra forma. Se evita recargando las páginas abiertas después de instalar o actualizar CLYAR;
- **Ya no aplican** (eran de la 0.4.5): el contador «Párrafos adaptados» que no se actualizaba y el nombre «Estado del análisis ARASAAC» de la tarjeta de estado. La tarjeta ya no existe.

## Comprobado (27/12/2026, versión 0.4.11)
- `unit.js` 56 de 56, `contrastes.js` sin fallos y `colores.js` 13 de 13.
- Con CDP (Chrome for Testing), sin fallos: las 3 tareas en los escenarios de reserva, el panel de los 4 perfiles a 320 y 420 px, los colores con teclado, la ventana del resumen completo, los anuncios y los iconos y logos con los 8 temas.
- Las páginas de prueba se ven igual que con la 0.4.10 (21 casos, 1.631 elementos, 0 diferencias). Esa medida no mira los pseudoelementos: el cambio del icono de menú se comprueba aparte.
- Actualización de la 0.4.10 a la 0.4.11 con una pestaña abierta: los ajustes se conservan y el código nuevo releva al antiguo sin recargar. Al quitar CLYAR en esa pestaña, la página se ve igual, pero quedan un `class=""` vacío y algún `style` escrito de otra forma. Ya pasaba de la 0.4.9 a la 0.4.10, y recargar la página lo evita.
- **No comprobado**: las tareas con las noticias reales hechas por una persona, el panel lateral real de Chrome y un lector de pantalla.

## Comprobado antes de congelar (27/12/2026, versión 0.4.10)
- `node tests/unit.js`: todas correctas (incluye que cada ajuste sale una sola vez en cada perfil, la letra y la regla a la vista en Lectura Fácil y Foco TDAH, «Personalizado (HEX)» primero y «Más opciones de color» plegado, 0 palabras prohibidas y 0 datos personales); `contrastes.js` sin fallos; `colores.js` 13 de 13.
- Con CDP (Chrome for Testing), versión 0.4.10: las 3 tareas en los escenarios de reserva con 0 fallos (30 comprobaciones; la hoja de tareas no hace peticiones fuera del servidor local); panel de los 4 perfiles a 320 y 420 px sin desborde y con controles de 24 px o más (85, y 39 de los cambios de esta versión); logo de El Periódico con placa oscura en los temas claros y sin placa en los oscuros, y 0 placas nuevas en marca.com, elmundo.es y Wikipedia con los 8 temas; estilos calculados de las demos iguales a la 0.4.9 salvo la placa del logo de prueba nuevo (21 casos, 1568 elementos, 1 diferencia).
- Errores de color y «Mi tema» (0.4.10 · 1.8): 22 comprobaciones a 320 px y 22 a 420 px, con teclado, sin fallos.
- **No comprobado**: las tareas con las noticias reales hechas por una persona.

## Comprobado antes de congelar (09/12/2026, versión 0.4.9)
- `node tests/unit.js`: 48 de 48 (4 tarjetas de perfil, abreviaturas, título sin el sitio, resumen por apartados, resumen completo, «Opciones de la página», 0 palabras prohibidas y 0 datos personales); `contrastes.js` sin fallos; `colores.js` 13 de 13.
- Resumen (`tests/RESUMEN.md`): 0 citas y 0 cortes en abreviatura en los dos resúmenes; el completo cubre los 14 apartados principales del corpus, en orden, sin palabras añadidas, sin anáforas sueltas y sin problemas graves, con una longitud media del 16,6 %. Los 5 resúmenes completos para revisar a mano están en `tests/REVISION_MANUAL.md`.
- Con CDP (Chrome for Testing), versión 0.4.9: las 3 tareas en los escenarios con 0 fallos (30 comprobaciones); panel de los 4 perfiles a 320 y 420 px (85); resultado ligado a su página (12); ventana del resumen completo con 2 pestañas, los perfiles y Wikipedia; 0 tareas de más de 50 ms en la página al pedir el resumen completo (artículo de 5.000 palabras y Wikipedia); estilos calculados de las demos iguales a la 0.4.8 (21 casos, 1533 elementos, 0 diferencias).

## Comprobado antes de congelar (08/12/2026, versión 0.4.8)
- `node tests/unit.js`: 41 de 41 (techo ampliado, estructura del panel, 0 palabras prohibidas y 0 datos personales); `contrastes.js` sin fallos; `colores.js` 13 de 13.
- Con CDP (Chrome for Testing), versión 0.4.8: las 3 tareas en los escenarios con 0 fallos (30 comprobaciones); fila de perfil, resultado arriba y foco con teclado en los 4 perfiles a 320 y 420 px (85 comprobaciones); resultado ligado a su página (12); iconos de máscara en la demo y en Wikipedia; estilos calculados de las demos iguales a la 0.4.7 salvo los 3 iconos de máscara nuevos de la demo (21 casos, 1533 elementos).

## Comprobado antes de congelar (08/12/2026, versión 0.4.7)
- `node tests/unit.js`: 39 de 39 (compresión del resumen, paridad del panel, 0 palabras prohibidas y 0 datos personales).
- Con CDP (Chrome for Testing), versión 0.4.7: las 3 tareas en los escenarios con 0 fallos (T1 con el apartado entero y con un solo párrafo, que da «Este texto ya es corto»); los 3 perfiles de lectura con las mismas herramientas a 320 y 420 px; estilos calculados de las demos idénticos a la 0.4.6 (21 casos, 1463 elementos).

## Comprobado antes de congelar (03/12/2026, versión 0.4.6)
- `node tests/unit.js`: 34 de 34 (incluye 0 palabras prohibidas y 0 datos personales en los materiales de evaluación).
- Con CDP (Chrome for Testing), versión 0.4.6:
  - las 3 tareas en los escenarios, con sus mensajes de éxito y de error; elegir Lectura Fácil no adapta la página;
  - 0 peticiones fuera del servidor local;
  - el reinicio de 3 pasos deja la página idéntica a como era sin CLYAR;
  - la calculadora SUS da 50 con todo a 3, 100 en el mejor caso y 0 en el peor, y funciona con teclado y `aria-live` (no ha cambiado desde la 0.4.5).
- **No comprobado**:
  - la versión final en el Chrome del equipo (se hace antes de crear el tag `p3-evaluacion-2`);
  - los clics de «Quitar» y «Cargar descomprimida» en `chrome://extensions`. Con CDP se comprobó el efecto en la 0.4.5: quitar la extensión desde ella misma y volver a cargarla deja vacío su almacenamiento y mantiene el mismo identificador;
  - el perfil de Chrome aparte para las pruebas.

  Los escenarios se usan solo por HTTP local (`usabilidad/servir.js`), nunca como `file://`.
