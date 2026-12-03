# CLYAR · Alcance de la versión que se evalúa (Práctica 3)

- **Versión**: 0.4.5 (`manifest.json`), sin cambios de código respecto al commit `ffbafd0`.
- **Congelada con el tag de git `p3-evaluacion`**. Para volver a ella: `git checkout p3-evaluacion`. Las pruebas con usuarios se hacen con la extensión de ese tag.
  - Después del tag, `main` solo ha cambiado en las guías del moderador (`usabilidad/`, `docs/p3/`, README y CLAUDE.md): los archivos de la extensión son idénticos.
  - La Etapa 3 (0.5.0) se hará en una rama aparte, `etapa-3`, y no toca ni `main` ni el tag.
- **Qué se evalúa**: las 3 tareas críticas de [`flujos.md`](flujos.md):
  - T1 Resumir un texto seleccionado (README, tarea 1);
  - T2 Simplificar una página web completa (README, tarea 3);
  - T3 Personalizar los colores y el contraste (README, tarea 5).
- **Dónde**: los escenarios locales de `demo/usabilidad/`, en Chrome de escritorio con la extensión cargada.

## Qué hace esta versión
- **Panel lateral** con 4 perfiles: Lectura Fácil, Dislexia, Foco TDAH y Alto Contraste.
  - Cada perfil tiene su vista, una guía de 4 pasos con «Saltar tutorial» y «↺ Restablecer».
  - Pulsar otra vez la tarjeta del perfil lo cierra.
- **A petición**: CLYAR no cambia ninguna página hasta que se pide en esa pestaña, desde el panel, el menú contextual o el atajo Alt+Mayús+L. Quitarlo deja la página como estaba.
- **T1 · Resumir la selección**, desde el panel o con el menú contextual:
  - resumen extractivo con la idea principal, los puntos y los datos importantes;
  - nota de cuántas cifras y nombres del original se conservan;
  - aviso si la selección es muy corta o si falta.
- **T2 · Simplificar la página**:
  - adaptación de cada párrafo cuando llega a la pantalla;
  - «Ver original» por párrafo y tarjeta «Idea clave»;
  - estado en el panel;
  - aviso en las páginas donde CLYAR no puede actuar.
- **T3 · Colores y contraste**:
  - plantillas, incluidas tres de daltonismo, y colores propios en HEX;
  - comprobación WCAG 2.2 en vivo y vista previa;
  - corrección automática del tono cuando un color no se leería;
  - «Guardar configuración» (crea «Mi tema»), «Deshacer» y «Restablecer»;
  - los colores se comparten con los otros 3 perfiles.
- **Otras funciones disponibles, fuera de las 3 tareas**: leer y resumir archivos (PDF y TXT), guardar resúmenes e historial, vista «Comparar», palabras difíciles, ideas clave, regla de lectura, modo foco con progreso y pausas, lectura en voz alta con voces locales, ventana de pictogramas ARASAAC y «Sin anuncios».
- **Privacidad**: el texto se procesa en el equipo con el motor de CLYAR (algoritmos y reglas fijas). La única función con red es la búsqueda de pictogramas ARASAAC, que envía solo una palabra suelta. No hay telemetría.

## Qué NO hace (o no se evalúa)
- **No es Lectura Fácil certificada**: es una adaptación asistida por algoritmos. La norma UNE 153101 EX pide además la validación con personas lectoras.
- **No funciona en el móvil ni en otros navegadores**: es una extensión de Chrome de escritorio. Por eso el ítem 18 de la encuesta se marca «No aplica».
- **No actúa** en las páginas internas de Chrome (`chrome://`), en la Chrome Web Store ni, sin el permiso de archivos, en `file://`.
- **No ajusta** los textos sobre imágenes o degradados, el contenido de otras webs incrustado (iframes) ni los canvas.
- **No tiene** sugerencias de otros usuarios (necesitaría un servidor) ni preguntas al texto.
- **No hay un borrado total desde el panel**: «Mi tema», las guías vistas y el último perfil se quedan guardados. Por eso, entre participantes, se quita CLYAR y se vuelve a cargar en un perfil de Chrome solo para las pruebas (ver `usabilidad/reiniciar.md`).
- **Problemas conocidos que se dejan sin corregir** para no cambiar el prototipo antes de las pruebas. Vienen de [`autoevaluacion-heuristicas.md`](autoevaluacion-heuristicas.md):
  - el contador «Párrafos adaptados» del panel no se actualiza al bajar por la página;
  - la tarjeta de estado se llama «Estado del análisis ARASAAC»;
  - el aviso de selección corta del menú contextual dice «simplificarlo» también al resumir;
  - el mínimo de palabras es distinto en la página (8) y en el panel (12);
  - «Guardar configuración» sustituye sin aviso el «Mi tema» anterior;
  - el error de HEX es un aviso temporal;
  - la sección 1 de Alto Contraste está muy cargada.

## Comprobado antes de congelar (03/12/2026)
- `node tests/unit.js`: 34 de 34 (incluye 0 palabras prohibidas y 0 datos personales en los materiales de evaluación).
- Con CDP (Chrome for Testing):
  - las 3 tareas en los escenarios, con sus mensajes de éxito y de error;
  - 0 peticiones fuera del servidor local;
  - el reinicio de 3 pasos deja la página idéntica a como era sin CLYAR;
  - la calculadora SUS da 50 con todo a 3, 100 en el mejor caso y 0 en el peor, y funciona con teclado y `aria-live`.
- **No comprobado**:
  - la prueba en el Chrome del equipo de evaluación;
  - los clics de «Quitar» y «Cargar descomprimida» en `chrome://extensions`. Con CDP se comprobó el efecto: quitar la extensión desde ella misma y volver a cargarla deja vacío su almacenamiento y mantiene el mismo identificador;
  - el perfil de Chrome aparte para las pruebas.

  Los escenarios se usan solo por HTTP local (`usabilidad/servir.js`), nunca como `file://`.
