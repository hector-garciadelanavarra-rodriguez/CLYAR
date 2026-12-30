# CLYAR · Estado del proyecto (leer antes de tocar nada)

Este archivo es el traspaso entre sesiones de trabajo: se carga solo al abrir esta carpeta.
El `README.md` es para las personas (instalar, probar, qué hace cada archivo). Este archivo recoge el estado del trabajo, las decisiones tomadas y lo pendiente.

## ⚠️ Regla obligatoria: mantener este archivo al día
**Cada vez que se cambie algo del proyecto** (código, manifest, reglas, docs, decisiones del usuario), en la misma sesión y antes de terminar:
1. Actualiza este `CLAUDE.md`: estado actual, versión, historial de cambios, pendientes y decisiones nuevas.
2. Actualiza `README.md` si cambia algo visible para el usuario o el equipo (funciones, instalación, archivos).
3. Si el cambio afecta al comportamiento del content script, sube la versión en `manifest.json` (ver «Relevo de versiones»).

No dejes la sesión con cambios sin reflejar aquí. Esta regla también se aplica a las sesiones futuras: mantenla en el archivo.

---

## Qué es
- Extensión de Chrome (Manifest V3) para la práctica de **IPO** de la UFV, curso 2026-2027, **equipo C-02** de 6 personas.
- Sirve para leer textos densos: resume, simplifica a Lectura Fácil, muestra pictogramas ARASAAC y adapta la tipografía, el contraste y el foco.
- **Código en GitHub, en un repositorio privado** (decisión del 30/12/2026, para que el profesor pueda verlo; sustituye a la del 02/12/2026 de no publicar en GitHub): https://github.com/hector-garciadelanavarra-rodriguez/CLYAR. La **Chrome Web Store sigue descartada**.
- Tiene **4 perfiles**: Lectura Fácil, Dislexia, Foco TDAH y Alto Contraste.
- Toda la interfaz está **en español**, y el usuario escribe en español.

## Restricciones y preferencias del usuario (respetarlas siempre)
- Código: **HTML, CSS y JS plano, sin build** (sin npm, bundlers ni frameworks).
- **Coste 0 y sin mantenimiento**:
  - **Regla fija (02-03/12/2026): sin IA.** Ni Gemini Nano, ni Prompt API, ni Summarizer, ni modelos, ni servicios externos de texto. El texto lo procesa el **motor de CLYAR** (algoritmos y reglas, 100 % local). Esta línea es la ÚNICA mención permitida en el proyecto: ni en la interfaz, ni en nombres internos, comentarios, mensajes, README, `docs/` o tests (lo comprueba `node tests/unit.js`). Lo que pida la Práctica 3 sobre cómo se desarrolló el proyecto va solo en la memoria del equipo.
  - Sin servidores, claves, modelos ni listas actualizables. Diccionarios y tablas empaquetados y estáticos. Excepciones documentadas: ARASAAC (red, opcional) y las reglas de anuncios por dominios.
  - **Sin EasyList ni listas externas** (por licencias).
- **Nada se ejecuta sin que el usuario lo pida** (02/12/2026): CLYAR no actúa en una página hasta que se pide en esa pestaña; cada botón ejecuta siempre el mismo algoritmo con parámetros fijos (tabla en `lib/config.js`, Etapa 3).
- **No romper lo que ya funciona.**
- **Avisar** si un cambio pide permisos nuevos en `manifest.json`.
- **Diagnosticar antes de tocar código** («no adivines»): reproducir el fallo y explicar la causa antes de cambiar nada.
- Si pide ver el código o los diffs, mostrarlo completo y literal.
- Hacer commits de git solo si lo pide.
  - Desde el 24/11/2026 la carpeta es un repositorio git (rama `main`). **Desde el 30/12/2026 tiene remoto**: `origin` = https://github.com/hector-garciadelanavarra-rodriguez/CLYAR.git, privado.
    - Subidos: `main` y los 4 tags (`p3-evaluacion`, `p3-evaluacion-2`, `p3-usuarios`, `p3-evaluacion-3`). La rama `cliente` es solo local: no subirla sin que el usuario lo pida.
    - La visibilidad y los colaboradores los lleva **solo el usuario**. Antes de subir, comprobar que sigue siendo privado (sin sesión, la API de GitHub debe dar 404).
    - Revisión previa de todo el historial: sin claves, informe de EcoPantry ni datos de participantes. El usuario aceptó subir tal cual lo que sí hay: su correo de la universidad como autor, 20 commits antiguos con línea de coautoría y estas notas. **Volver a valorarlo antes de hacerlo público.**
  - **Desde el 03/12/2026 el proyecto está en `C:\Users\Administrador\proyectos\proyecto_1`**, fuera de OneDrive, con su `.git` dentro. No hay scripts de copia; la única copia en la nube es la de GitHub (ver «Copia de seguridad»).
  - El usuario autorizó **un commit por fase** del plan 0.5.0 y, el 02/12/2026, **un commit por punto** de cada etapa (0.4.4, 0.4.5, 0.5.0).
  - **Commits sin línea de coautoría** y **nunca reescribir el historial** (03/12/2026).
  - Antes de cada etapa: **plan corto y esperar su OK**. Al terminar: qué cambió, archivos, pruebas, capturas y qué no se pudo verificar.
- Nunca aceptar avisos de cookies o consentimiento en webs de terceros en nombre del usuario.
- No meter datos personales del usuario en peticiones externas.

## Orden de trabajo (03/12/2026, manda sobre lo anterior)
Un plan corto por bloque y **parar tras cada bloque hasta el OK del usuario**. Commits pequeños. Al terminar cada bloque: qué cambió, archivos, resultados y qué NO se pudo verificar.
1. Mover el proyecto fuera de OneDrive — **hecho el 03/12/2026** (ver «Copia de seguridad»).
2. **Etapa 2 (0.4.5)** — **hecha el 03/12/2026** (ver «Versión actual»).
3. **Bloque P3** — **hecho el 03/12/2026**, con el tag `p3-evaluacion` (ver «Bloque P3»). Lo que se pidió, en `docs/p3/`, `demo/usabilidad/` y `usabilidad/`:
   - tareas críticas de P1/P2 (si no están claras, **no inventarlas**: proponer 3 candidatas y esperar confirmación);
   - flujos verificados con CDP (estados vacíos, errores claros con salida, progreso, confirmación, deshacer; teclado, foco, `aria-live`, contraste, tamaño de botones);
   - autoevaluación con las heurísticas de Nielsen (solo previa: no sustituye a los 3 evaluadores expertos);
   - artículos de prueba locales controlados y «Restablecer todo»;
   - herramientas sin red ni dependencias: `plantilla-observacion.csv`, `encuesta.md` (los 20 ítems y 5 abiertas que pegará el usuario, más 5 personalizadas que hay que proponer y esperar OK), `calculadora-sus.html` y `plantilla-informe.md`;
   - **no inventar resultados ni participantes**; participantes como U1..Un; sin telemetría;
   - `docs/p3/alcance-version.md`.
4. **Etapa 3 (0.5.0)**, motor de algoritmos. **Solo cuando el usuario lo diga, y en la rama `etapa-3`.**
5. **Congelar la versión a evaluar** con un tag de git cuando el usuario lo diga. **Hecho el 26/12/2026**: `p3-evaluacion-2` = `f644762` (0.4.9, la que evaluó EcoPantry). Ver la sección siguiente.

## Evaluación EcoPantry y plan 0.4.10 (26/12/2026)
- **Versión que evaluaron en la primera ronda: 0.4.9** (`f644762`, tag anotado `p3-evaluacion-2`, «Versión 0.4.9 evaluada por EcoPantry»). `p3-evaluacion` (0.4.5) no se mueve.
- **Plan**: el PDF «CLYAR · Plan de acción para cerrar la Práctica 3» (26/12/2026) y su versión aprobada con 8 ajustes: `C:\Users\Administrador\.claude\plans\pasted-content-id-979b-sesi-n-silly-kitten-of-74d5eeba-2068-4d52-94e9-10f779100522.md`. El usuario pidió hacer «todo lo que se pueda»: Fase 0 y puntos 1.1-1.6 seguidos, con un commit por punto y dos paradas: en 1.2, solo si el fallo no se reproduce, y en 1.4, plan con capturas y altura del panel antes de programar. Después, borradores de la memoria.
- **Informe de EcoPantry** (14/12/2026): está fuera del repo, en Descargas («CLYAR - Informe de la prueba de usabilidad_completado.docx.pdf»). **Lleva nombres reales: no se copia al proyecto.** Aquí, solo E1-E6. Noticias que usaron:
  - N1 El Periódico: `https://www.elperiodico.com/es/ocio-y-cultura/20261214/sector-editorial-preve-crecer-3-137464953` (tareas 1-4);
  - N2 El Mundo: `https://www.elmundo.es/espana/2026/12/14/6b203448fdddffd2478b4573.html` (tareas 5-6).
- **Hallazgos**. La severidad «propuesta» es del equipo de CLYAR; entre paréntesis, la que dieron los evaluadores:
  | ID | Problema | Quién | Severidad propuesta (evaluadores) | Heurística | Punto |
  |---|---|---|---|---|---|
  | H1 | El título o la cabecera del periódico desaparece con Foco TDAH (E3, N1, tarea 2) o con Alto Contraste (E4, «Título oculto por alto contraste») | E3, E4, tabla 8.6 | 3 (E3: 3; E4: 4; tabla 8.6: 2) | #1, #8 | 1.2 |
  | H2 | Cuesta encontrar los colores personalizados; el panel está muy cargado | E3, tablas 8.2 y 8.5, pregunta 2 | 2 (E3: 2) | #6, #8 | 1.4 |
  | H3 | El tamaño de letra y la regla de lectura no se ven a primera vista | Pregunta 6 | 2 | #6, #7 | 1.4 |
  | H4 | Se confunde «Simplificar selección» con «Resumir selección» | E5 | 2 (E5: 4) | #2, #4 | 1.3 |
  | H5 | Al principio no es intuitiva y los mensajes podrían ser más claros para personas con dificultades | E1, preguntas 5 y 7 | 2 (E1: 4) | #6, #9, #10 | en parte 1.3 y 1.4; el resto, recomendación en la memoria |
  | H6 | El resumen completo parece poco más corto que la noticia | E1 | 1 (E1: 1) | #2 | se mide en 1.5 |
- **Datos que no valen o faltan** (el informe va tal cual como anexo; los números corregidos se escriben aparte):
  - E2: los propios evaluadores lo marcan como «Dato simulado, no medido», así que queda **fuera de todas las medias**;
  - E6 está vacío; E4 solo tiene la tarea 1 y el SUS; E5 solo las tareas 4 y 7;
  - E5 se equivocó con los ítems inversos del SUS (5 en el 6 «inconsistencia» y 5 en el 7 «aprendería rápido») y respondió el 18, que era NA. E4 no respondió los ítems 11-30;
  - el SUS del informe es la suma de las respuestas (27-29 «de 0 a 50»), sin la fórmula;
  - las tablas 8.2, 9.3 y 9.4 mezclan X, minutos y códigos (en la 9.4 aparece «R5»), y la 8.1 lleva nombres reales. **La tabla 9.4 no sirve para decidir nada** (decisión del usuario).
- **SUS recalculado** (comprobado a mano con el Anexo B): E1 37,5 · E3 42,5 · E4 72,5 · E5 47,5 → **media 50** (DE 15,5; mediana 45; rango 37,5-72,5). Queda por debajo de 68; el objetivo era más de 68.
- **Lo que salió bien**: se entienden los nombres de los botones (pregunta 3); se sabe en qué perfil se está y cómo volver (pregunta 4); privacidad 4,7, aviso de contraste 4,7 y originalidad 5 (son medias que incluyen a E2: hay que recalcularlas sin E2 en la hoja limpia).
- **Decisiones** (26/12/2026; el usuario aceptó las recomendadas):
  - D1 enlace público: (a) el prototipo de la P2 si existe; si no, (b) preguntar al profesor si vale la carpeta más un vídeo;
  - D3 sí: pedir a EcoPantry, con fecha límite, que completen E4, E5 y E6 y que E2 haga la prueba de verdad (**sustituida el 27/12/2026**: ver «Versión 0.4.11»);
  - D5 (a): las dos noticias reales, con los escenarios locales de `demo/usabilidad` de reserva;
  - D6: los usuarios prueban la **0.4.10** con su propio tag **`p3-usuarios`** (sustituye a «sesiones con `p3-evaluacion-2`» de la 0.4.6 · E); la memoria da la versión de cada participante. **Sustituida el 27/12/2026**: los usuarios y la segunda ronda de expertos usan la 0.4.11 (tag `p3-evaluacion-3`).
  - **Pendientes**: D2 (¿se ha pasado ya el test a 5 usuarios? lo confirma el equipo) y D4 (fecha de entrega, la da el profesor).
- **Orden**:
  - Fase 0: tag hecho; copia al disco externo hecha por el usuario el 26/12/2026.
  - Fase 1 · 0.4.10: 1.1 banco de pruebas · 1.2 H1 · 1.3 subtítulos de las dos selecciones · 1.4 colores y letra a la vista · 1.5 medir H6 · 1.6 regresiones y docs · 1.7 comprobación del usuario en su Chrome y tag `p3-usuarios`. Sin permisos nuevos y **sin tocar el motor de texto**.
  - Fase 2: usuarios U1-U5.
  - Fase 3: memoria.
  - **La Etapa 3 (0.5.0) sigue fuera**: solo cuando el usuario lo diga, en la rama `etapa-3`.
- **Ajustes del usuario al plan** (mandan):
  - si el fallo de 1.2 no se reproduce en N1, N2 ni marca.com, no se cambia código: se apunta, se enseña lo medido y se para;
  - 1.4: solo plan con capturas de antes y la propuesta; `personalizarAbierto` se propone solo en Lectura Fácil, con la altura del panel; si algún control va dentro de un `<details>`, comprobar que los scripts que lo pulsan siguen funcionando;
  - antes de cada commit, `unit.js` y las pruebas del punto, sin fallos;
  - si 1.2 no cambia código, el manifest sube a 0.4.10 en 1.3;
  - la referencia de `test-igual` se mide con la 0.4.9 y la demo nueva de 1.2 (copiando `demo/` al worktree). Hay que comprobar en el service worker que de verdad se carga la 0.4.9 (`getManifest().version`). La variable es `CLYAR_PROYECTO`.
- **Choques del plan con el proyecto, vistos al revisarlo**:
  - la encuesta: el plan habla de «25 ítems (15 + 5)», pero `usabilidad/encuesta.md` tiene 30 (1-20 cerradas, 21-25 abiertas, 26-30 propias). Resuelto el 27/12/2026: los expertos, 25 a propósito; los usuarios, 30 en el Google Forms (comprobado);
  - el «informe para evaluadores» no está en el repo (es el PDF de Descargas);
  - en 1.5 no había regla para menos del 10 %: se trata igual que el 10-20 % (no se toca el motor; se explica en la memoria);
  - en 1.2, el contraste de 3:1 y 4,5:1 solo se mide con un tema de color; sin tema, el criterio es «visible, ni oculto ni tapado»;
  - lo que la Práctica 3 pide sobre cómo se desarrolló el proyecto va solo en la memoria del equipo, nunca en el repo (regla fija).

## Plan del 02/12/2026
- **Orden**: 0.4.4 arranque a petición → **0.4.5 motor solo de algoritmos** → **0.5.0 motor matemático** (sustituye a las Fases 2-4 del plan 0.5.0 anterior). Plan de la Etapa 1: `C:\Users\Administrador\.claude\plans\pasted-content-id-21a2-trabaj-immutable-boot-of-82dabd57-a9f8-4521-90bf-0aba8194ee17.md`. Las Etapas 2 y 3 están descritas en el mensaje del usuario de esa sesión; cada una necesita su plan y su OK.
- **Etapa 2 (0.4.5)**: hecha el 03/12/2026. Plan: `C:\Users\Administrador\.claude\plans\pasted-content-id-8455-sesi-n-curious-heron-of-e14794e6-41aa-4526-b110-4398105cc106.md` (amplía la Parte 2 del plan de la Etapa 1).
- **Etapa 3 (0.5.0)**: `lib/simplificar.js` por reglas (segmentación con verbo, conectores, ritmo 8-18 palabras, léxico con rasgos, garantía de no invención + `calidad.js`), Snowball español, BM25 en TextRank, `detectarTipo()`, palabras clave tipo YAKE, resumen extractivo con reparación de referencias, tabla acción → algoritmo → parámetros en `lib/config.js`, evaluación con Lead-3/Luhn/TextRank y `tests/REVISION_MANUAL.md`. Documentar que es una adaptación asistida por algoritmos, no Lectura Fácil certificada.

## Bloque P3 (03/12/2026) · evaluación de usabilidad de la 0.4.5
- Plan aprobado: `C:\Users\Administrador\.claude\plans\sesi-n-nueva-en-c-users-admini-polished-wind-of-69b3b01c-7138-46ec-8793-e02b111f399d.md`.
- Commits: `55f05fb` 2 flujos · `2e36e56` 3 autoevaluación · `ad99d69` 4 escenarios y reinicio · `2af36af` 5 herramientas · `4524971` 6 privacidad · «P3 · 7» (alcance y docs). **Tag `p3-evaluacion`** = versión evaluada (0.4.5, **sin cambios de código** de la extensión ni de `manifest.json`).
- **Decisiones del usuario (03/12/2026)**:
  - **Tareas críticas** (de la tabla del README y de `docs/justificacion-pantallas.md`; los PDF de la P1/P2 no están en el repo):
    - T1 = README tarea 1 (Resumir selección);
    - T2 = tarea 3 (Simplificar página);
    - T3 = tarea 5 (Personalizar colores y contraste).

    En todos los documentos de P3 se numeran T1-T3.
  - **Encuesta**:
    - ítems 1-25 del enunciado, **literales**;
    - SUS siempre con los ítems 1-10;
    - **ítem 18** literal con «No aplica (extensión de escritorio)», fuera de la media del bloque C, y una línea en el informe;
    - ítems 26-30 propios, aprobados, con «No aplica» en la 27 y la 28;
    - la nota sobre ARASAAC solo en la guía del moderador (`usabilidad/reiniciar.md`), nunca en la hoja del participante.
  - **Reinicio sin mensajes de la página a la extensión** (una web podría imitarlos y borrar ajustes):
    - «Restablecer todo» de la demo solo limpia su propio almacenamiento y vuelve al índice;
    - CLYAR se reinicia con el guion de 3 pasos de `usabilidad/reiniciar.md`.
  - Los escenarios provocan los mensajes de validación de forma natural y las instrucciones no nombran botones.
  - Privacidad: solo U1..Un. `tests/unit.js` busca correos, teléfonos, DNI/NIE y nombres (nombre de pila frecuente + palabra en mayúscula) en `usabilidad/`, `docs/p3/` y `demo/usabilidad/`.
- **Archivos**:
  - `docs/p3/`: `flujos.md`, `autoevaluacion-heuristicas.md` y `alcance-version.md`;
  - `demo/usabilidad/`: `index.html` (hoja de tareas), `escenario-1.html` (biblioteca: T1), `escenario-2.html` (ayudas: T2 y T3, recuadro de colores `FFF8E7` / `8A8A8A` / `4FA3D9` sin «#», contraste 3,3:1 y 2,6:1), `usabilidad.css` y `reiniciar.js`;
  - `usabilidad/`: `plantilla-observacion.csv` (con «;» y BOM), `encuesta.md`, `calculadora-sus.html` (un archivo, sin red ni almacenamiento, ejemplos EJ1-EJ3 marcados como ficticios que no cuentan en la media, más de 68 = bueno), `plantilla-informe.md` y `reiniciar.md`.
- **Hallazgos** (en la autoevaluación; **no se corrigen** en la versión evaluada):
  - **H1-T2, comprobado con CDP**: el contador «Párrafos adaptados» del panel no se actualiza al bajar por la página (4/7 en el panel con 7/7 en la página); solo se repinta al cambiar de pestaña.
  - El aviso del menú contextual dice «simplificarlo» al resumir; el mínimo es de 8 palabras en la página y de 12 en el panel.
  - La tarjeta «Estado del análisis ARASAAC».
  - «Mi tema» se sustituye sin aviso.
  - El error de HEX es un aviso temporal.
  - La sección 1 de Alto Contraste está muy cargada.
- **Lo que el reinicio de 3 pasos no borra** (comprobado con CDP): `temasPropios` («Mi tema»), `guiasVistas` (la guía no vuelve a salir) y `ultimoPerfil`.
- **Decisiones del usuario tras el bloque (03/12/2026)**:
  - **Entre participantes se quita y se vuelve a cargar CLYAR**, en un **perfil de Chrome aparte solo para las pruebas** (nunca el de uso del usuario). Pasos en `usabilidad/reiniciar.md`. Los 3 pasos quedan como opción entre tareas del mismo participante.
    - Comprobado con CDP (`p3-quitar.mjs`): `chrome.management.uninstallSelf()` + volver a cargar → almacenamiento vacío y mismo id. Los clics en `chrome://extensions` no se automatizaron.
  - Escenarios **solo por HTTP local, nunca `file://`**: `usabilidad/servir.js` (Node, 127.0.0.1, solo GET, `.git` prohibido, sin registros, puerto 8080 o el que se pase). Comando en `usabilidad/guia-moderador.md`, que también recoge la nota sobre ARASAAC.
  - **H1-T2 no se corrige antes de la evaluación**: va en una **0.4.6** posterior. (Actualizado: desaparece con la 0.4.6 · F1, al quitar el contador del panel.)
  - **Desde la 0.4.6 · E**: las sesiones se hacen con el tag `p3-evaluacion-2` (se crea tras la comprobación del usuario en Chrome); `p3-evaluacion` queda como registro de la 0.4.5. Ver «Versión 0.4.6» → E.
  - **Etapa 3: no empezar hasta que el usuario lo diga.** Entonces, en una **rama `etapa-3`**: `main` y el tag `p3-evaluacion` quedan intactos, y las pruebas con usuarios se hacen con la versión del tag. Los commits de `main` posteriores al tag solo tocan documentación y herramientas (los archivos de la extensión son idénticos); el tag no se mueve.
- **No verificado**: el perfil de Chrome aparte; los clics de «Quitar» y «Cargar descomprimida»; nada en el Chrome del usuario.

## Versión de cliente 1.0.0 (30/12/2026) · rama `cliente`
- **Pedido del usuario**: dejar la extensión terminada para dársela a un cliente; lo que no esté hecho, fuera. Se hizo **sin tocar `main` ni la versión en evaluación** (tag `p3-evaluacion-3`).
- **Dónde**: rama `cliente` (commit `2e931c7`), en el worktree `C:\Users\Administrador\proyectos\clyar-cliente`. Se entrega el zip `C:\Users\Administrador\Downloads\CLYAR-1.0.0.zip` (`git archive`), no la carpeta: su `.git` es solo un enlace a este repo. La rama no se fusiona con `main`.
- **Mismo comportamiento que la 0.4.11.** Cambia:
  - fuera: `CLAUDE.md`, `docs/`, `usabilidad/`, `tests/`, las demos de prueba y las imágenes sin usar;
  - fuera, opciones apagadas y código sin uso: compresión fase 2, `reparar`, `permitir`, `verbosRepetidos`, `colapsarHuecos`, `tarjetasAcento`, `etiquetaTarjetaVisible`, `embeddings`, `simular`/`distancia`, `ClyarConfig.aplicar`, CSS sin uso y migraciones desde versiones ≤ 0.4.5;
  - `lib/mock.js` → `lib/texto.js` (`ClyarMock` → `ClyarTexto`);
  - comentarios sin historia interna, README para el cliente, `LICENCIAS.md` y `manifest.json` 1.0.0 (número elegido por Claude). Sin permisos nuevos.
- **Comprobado** frente a la 0.4.11: 952 resultados del motor (34 textos × perfiles × tareas) idénticos; `test-igual` 21 casos, 0 diferencias; batería CDP sin fallos; `contrastes.js` y `colores.js` (con las funciones de simulación de `main`) sin fallos; `unit.js` 48/57, y los 9 fallos son de lo quitado y de la huella; el zip en un perfil limpio (`clyar-pruebas\cliente-zip.mjs`): 4 perfiles, resumen, PDF y página idéntica al quitarlo, 0 errores.
- **Ojo**: los pictogramas de ARASAAC son CC BY-NC-SA (sin uso comercial). Si el cliente les da ese uso, hace falta su permiso. No se han incluido las mejoras de velocidad propuestas el 29/12/2026.
- Si cambia algo en `main` que deba llegar al cliente, hay que pasarlo a la rama `cliente` y rehacer el zip.

## Versión 0.4.11 (27/12/2026) · segunda ronda de expertos y usuarios
- **Decisión del usuario (27/12/2026; manda sobre «no tocar código hasta los usuarios»)**: antes de las sesiones con usuarios se hace la 0.4.11 con lo pendiente de los expertos y de la autoevaluación. Va a EcoPantry para una **segunda ronda** y es también la que prueban U1-U5. `p3-usuarios` queda como registro de la 0.4.10. La Etapa 3 (0.5.0) sigue fuera.
- **D3, resuelta (27/12/2026)**: la primera ronda se queda como está, con sus huecos explicados (E2 simulado; E4-E6 incompletos); **no se piden sus datos**. La segunda ronda es una evaluación completa nueva de los 6 (E1-E6) con la 0.4.11.
- Plan: `C:\Users\Administrador\.claude\plans\pasted-content-id-e201-sesi-n-precious-cherny-of-3bf96321-4d3e-41c2-af07-cd8fba36fac8.md`. El usuario lo aprobó **sin paradas intermedias**: Claude decide en A, C y D con sus criterios. Sin permisos nuevos. Comprobada por el usuario en su Chrome el 28/12/2026; tag anotado **`p3-evaluacion-3` = `ad42515`**.
- **A · H6, resumen completo en noticias** (commit «0.4.11 · A»; `ClyarConfig.version` 13 y huella nueva):
  - `lib/config.js` → `resumen.completo.noticia`, solo en textos de menos de 1.000 palabras: `proporcion` 0,28, `minPorApartado` 2, `maxPorApartado` 3, `maxParte` 0,3 (el resumen no pasa del 30 % del texto: se quitan las frases de menos valor de los apartados con 2 o más) y `completarCupo` (`dislexia`, `tdah`: si no llenan el cupo con frases de hasta 30 palabras, lo completan con frases de hasta 45). **Lectura Fácil usa una sola frase de 31-45 palabras, y solo si el apartado se quedaría vacío.** `lib/resumen.js` → `resumirCompleto`. El resumen corto no cambia.
  - Causa de que el mínimo y la proporción solos no bastaran: casi la mitad de las frases de N1 pasan de 30 palabras (y varias más tienen comillas sin cerrar).
  - Medido con `getPageData` real (releído hoy: mismos textos que en la 0.4.10) y el corpus. Palabras del completo, % del texto y veces el corto:
    | Texto | Antes (los 3) | Mín. 2, sin más proporción | 0,25 | **0,28 (elegida)** LF / Dislexia / TDAH |
    |---|---|---|---|---|
    | N1 (854) | 91 · 10,7 % · ×0,86 / 0,92 / 1,36 | 123 · 14,4 % · ×1,16 / 1,24 / 1,84 | 123 · 162 · 162 | **126 · 14,8 % · ×1,19** / 165 · 19,3 % · ×1,67 / 165 · 19,3 % · ×2,46 |
    | N2 (679) | 80 · 11,8 % · ×0,82 / 0,82 / 1,23 | 144 · 21,2 % · ×1,47 / 1,47 / 2,22 | 144 en los 3 | 162 · 23,9 % · ×1,65 / 197 · 29,0 % · ×2,01 / 197 · 29,0 % · ×3,03 |
    | 31 (811) | 125 · 15,4 % · 4 bloques | 28,7 % | 27,3-29,2 % | 27,5 / 28,2 / 28,2 % · 5 bloques |
    | 33 (891) | 143 · 16,0 % · 6 apartados | 28,1 % | 28,1 % | 29,5 % · 6 apartados |
    | 32 (2.768) | 326 · 11,8 % | igual | igual | **idéntico** |
  - Con 0,30 sale lo mismo que con 0,28 (máx. 3) o más largo (máx. 4). Con 0,25, N2 se queda en ×1,47.
  - **No se cumple en un caso**: N1 con Lectura Fácil (×1,19 y 14,8 %, frente a ×1,6 y 15 %). Con la norma de frases cortas solo hay 7 frases aprovechables, y ninguna variante pasa de 126 palabras. Llegar exigiría frases de más de 30 palabras en Lectura Fácil.
  - En los 6 textos resumidos del corpus y en N1 y N2: 0 palabras añadidas, 0 graves, 0 citas, 0 anáforas sin su anterior, todo en orden, 14/14 apartados principales. Tiempo: 4-13 ms en noticias.
  - **La medida cambia** (`tests/resumen.js`, `medirCompleto`): un dato quitado de una frase ya no cuenta como perdido si sale en otra del mismo resumen. Eran falsas alarmas («El Niño» en el 26, «Tudela» en el 31). El margen de longitud de `unit.js` pasa de 8-25 % a 8-30 %, y la columna de `RESUMEN.md`, a «En 10-30 %».
  - Corpus: `34_general_noticia_larga.txt` (ficticia, 761 palabras): completo 144 palabras (18,9 %), corto 69 / 79 / 53. Prueba nueva en `unit.js` (54/54). `REVISION_MANUAL.md` regenerado, con 6 textos y sin puntuar (tampoco lo estaba). `r-ventana` 0 fallos.

- **B · mensajes claros (H5)** (commit «0.4.11 · B»):
  - Regla: qué ha pasado y qué hacer, sin tecnicismos. Los errores escritos por CLYAR llevan la marca `claro` (`aviso()` en `sidepanel.js`); cualquier otro (fallos internos de Chrome) sale como `FALLO`: «Algo ha fallado. Recarga la página y prueba otra vez.» (`explicar()`; en `content.js`, en `alMensaje`).
  - `lib/config.js` → `seleccion: { minResumir: 12, minSimplificar: 8 }`, para el menú y el panel. Fuera de la huella. **Cambia**: resumir desde el menú pide 12 palabras (antes 8) y «Simplificar selección» del panel pide 8 (antes no tenía mínimo).
  - Mismos ids y `data-accion`. Los mensajes que ya eran claros no se tocan («Simplificando la página…», «✗ Se lee mal sobre este fondo…»). `demo/usabilidad/index.html` no citaba ningún texto cambiado.
  - Los docs de `docs/p3/flujos.md` citan el archivo sin número de línea (se quedaban viejos en cada versión).

  | Dónde | Antes | Después |
  |---|---|---|
  | Panel, ventanas: página que no se puede leer | «Esta página no es apta: … páginas internas de Chrome…» / «Página no apta» | «CLYAR no puede leer esta página. Abre una noticia o un artículo y prueba ahí.» |
  | Cualquier fallo interno | El error de Chrome tal cual | «Algo ha fallado. Recarga la página y prueba otra vez.» |
  | Menú, resumir una selección corta | «…muy corto para simplificarlo.» | «⚠️ El texto es muy corto para resumirlo.» + «Selecciona un párrafo entero y prueba otra vez.» |
  | Panel, selección corta | «…para resumirlo («…»). Selecciona al menos un párrafo.» | «…para resumirlo: «…». Selecciona un párrafo entero y prueba otra vez.» (y su versión para simplificar) |
  | Panel, sin selección | «Primero selecciona con el ratón el texto que quieres resumir en la página.» | «Primero selecciona en la página, con el ratón, el texto que quieres resumir. Después pulsa otra vez el botón.» |
  | Panel, texto corto | «…leyéndolo entero. El resumen solo dejaría fuera una o dos frases.» | «Este texto ya es corto: se entiende mejor leyéndolo entero.» (igual en los 3 sitios) |
  | Resumen con pocos puntos | «Este texto tiene frases muy largas: el resumen solo recoge las que se pueden leer de un vistazo.» | «El resumen tiene pocos puntos porque muchas frases del texto son muy largas.» |
  | Página con poco texto | «No hay texto para analizar…» / «no tiene texto suficiente…» | «Esta página tiene muy poco texto… Abre una noticia o un artículo.» |
  | Resultado de otra página | «Este resultado es de otra página («…»).» | «Este resultado es de otra página: «…». Vuelve a ella para ir al texto.» |
  | Alto Contraste, pestaña | «Personalizado (HEX)» | «Elegir mis colores» |
  | Alto Contraste, comprobación | «✓ Cumple / ✗ No cumple WCAG 2.2 · Texto 7.1:1 (AAA)…» | «✓ Se lee bien / ✗ Se lee mal» + en pequeño «(WCAG 2.2, 4,5:1) · Texto 7,1:1 · Enlaces 5,2:1» |
  | Alto Contraste, etiqueta | «WCAG AAA / WCAG AA / Sin nivel» | «Se lee muy bien / Se lee bien / Se lee mal» |
  | Código de color sin «#» | «✗ Color no válido: falta «#» delante. Escribe #…» | «✗ A este código de color le falta «#» delante. Escribe #…» |
  | Código de color mal escrito | «✗ Color no válido. Escribe 6 cifras hexadecimales, por ejemplo #1A2B3C.» | «✗ Este código de color no vale. Escribe # y 6 números o letras de la A a la F, por ejemplo #1A2B3C.» |
  | Color de los enlaces | «Hipervínculos» | «Enlaces» |
  | Guardar colores | «💾 Guardar configuración en el navegador» → «Configuración guardada en el navegador ✓…» | «💾 Guardar mis colores» → «Colores guardados ✓ Los tienes en «Plantillas y daltonismo», con el nombre «Mi tema».» |
  | Dislexia, tarjeta de estado | «Perfil Dislexia Friendly en curso» | «Tu letra ahora» |
  | Quitar CLYAR de la pestaña | «CLYAR quitado de esta pestaña: … su aspecto original» | «CLYAR en pausa en esta pestaña: la página vuelve a verse como antes» |
  | Sin anuncios | «…huecos de anuncios ocultos… Para no descargarlos, recarga las páginas abiertas.» | «Anuncios ocultos en todas las páginas. Si aún ves alguno, recarga la página.» |
  | Copiar | «Copiado al portapapeles ✓» | «Copiado ✓ Ya puedes pegarlo donde quieras.» |
  | Archivos | «Formatos admitidos…», «¿es un PDF escaneado como imagen?», «No se pudo leer el archivo: (error)» | «Usa un archivo PDF, TXT o MD…», «Puede ser un documento escaneado, que es una foto…», «Puede estar dañado o tener contraseña…» |
  | Sin sitio para guardar | «El almacenamiento está lleno…» | «No queda sitio para guardar más resúmenes. Borra alguno de la lista y prueba otra vez.» |
  | Voz | «No hay ninguna voz en español instalada… voces locales…» | «Tu ordenador no tiene ninguna voz en español. Puedes instalar una en…» |
  | Pictogramas | «CLYAR no está aplicado en esta pestaña.», «ARASAAC no ha devuelto pictogramas…» | «CLYAR no está activo en esta pestaña. Pulsa «▶ Usar aquí»…», «No hay pictogramas para las palabras de esta página. Busca otra palabra arriba.» |
  | Versión nueva | «↻ Recarga esta página para aplicar la versión nueva de CLYAR.» | «CLYAR se ha actualizado. Recarga esta página para usar la versión nueva.» |
- **C · el perfil, siempre visible (ítem 11)** (commit «0.4.11 · C»). Decisión: C1, segunda línea en la cabecera fija (`p#perfil-cab`): icono y nombre del perfil, « · en pausa en esta pestaña» si CLYAR no está aplicado en ella, « · no disponible en esta página» en las no aptas y «Sin perfil elegido» sin perfil. La pinta `pintarActivo`.
  - **Sustituye a «cabecera = solo logo + un botón» de la 0.4.6 · C**, que era decisión del usuario; `test-c.mjs` comprueba ya los tres elementos.
  - Sin `aria-live` (el cambio de perfil ya se anuncia en `#toast`). «Perfil:» solo lo lee el lector de pantalla (`.solo-lector`): escrito, no cabía en una línea a 320 px.
  - Medido a 320 y 420 px en las 5 vistas: cabecera de 61-63 a 83-85 px; contraste del texto 7,6:1 o más; sin desborde; el botón sigue ≥ 44×44. `scroll-margin-top` del resultado, de 76 a 100 px.
- **D · panel menos cargado** (commit «0.4.11 · D»). Se aplican los 5 cambios: ninguno alarga un panel ni baja un contraste de 4,5:1. H2, H3 y H4 no se tocan.
  1. Iconos de herramientas y secciones en un solo color neutro; las 4 tarjetas de perfil conservan el suyo.
  2. Herramientas en una lista con separadores (`.lista`), sin tarjeta por cada una; también dentro de «Más ayudas».
  3. Dislexia: «Personalizar la lectura» plegado (`personalizarAbierto: false`), con tamaño de letra y regla a la vista (`letraALaVista: true`), como LF y TDAH. **Sustituye a la excepción de Dislexia de la 0.4.10 · 1.4.**
  4. Alto Contraste: secciones 2-5 en acordeones plegados `con-letra`, `con-bordes`, `con-puntero` y `con-brillo`; la 1 sigue abierta.
  5. Ayudas más cortas y nota «💾 Se guarda solo y vale para los 4 perfiles.». A 320 px siguen en dos líneas las de los dos resúmenes (media columna), la de «Simplificar selección» (H4) en Dislexia y TDAH, la de la regla (H3) y alguna plegada.
  - Chips de Dislexia sin jerga: «Letras separadas / sin separar», «Alineado como la página»; fuera «Sin guiones silábicos». Las etiquetas de las tarjetas de perfil se cambiaron después (ver «Ajustes antes del tag»).
  - Altura del panel en px (`demo/articulo.html`, guía saltada). «Antes» = tras B; «después» incluye los 22 px de C:
    | Perfil | 320 px | 420 px |
    |---|---|---|
    | Lectura Fácil | 1303 → 1255 | 1146 → 1134 |
    | Dislexia | 3088 → 1920 | 2601 → 1671 |
    | Foco TDAH | 1430 → 1407 | 1268 → 1263 |
    | Alto Contraste | 2649 → 1635 | 2227 → 1387 |
  - Contraste mínimo del texto con todo desplegado: 5,17:1 (LF y TDAH), 5,04:1 (Dislexia) y 8,55:1 (Alto Contraste). Sin desborde.
  - Capturas: `clyar-pruebas\capturas\k11-<perfil>-<320|420>-{antes,despues}.png` y `k11-hoja-320.png`. Pruebas nuevas en `unit.js` («0.4.11 · D») y `p14-check.mjs` (contraste mínimo y desborde con todo abierto).
- **E · El Periódico y los iconos de menú** (commit «0.4.11 · E»). Diagnóstico con CDP en N1 (cookies sin decidir; `e11-diag.mjs`, `e11-sus.mjs`):
  - **☰ (arreglado)**: `span.ft-org-masthead__menu-buttonIcon` + `::before`/`::after` blancos de 25×3 px. El tema no pinta los pseudoelementos, `adaptarColoresWeb` no los lee y no son logos: con tema claro, blanco sobre blanco.
    - Arreglo general, sin regla por sitio: `marcarIconosBarras()` en `content.js` (interruptor `estilos.iconosBarras`, fuera de la huella). Elemento vacío dentro de `button, a, label, summary, [role=button]` con `::before` **y** `::after` lisos de 1-6 px de alto y 8-64 de ancho; solo si las dos barras quedan por debajo de 3:1 → `.clyar-icono-barras` (barras en `--clyar-texto`). El color de la web se lee una vez (`barrasOriginal`), porque con una transición CSS se leía el del tema anterior.
    - **La barra central no se toca** (es el propio elemento): el icono queda con dos barras. Al abrir el menú, las webs suelen esconderla para formar una X.
  - **«Suscríbete y accede…» (límite)**: es un iframe de otro origen (piano.io), transparente y con letra oscura. Con tema oscuro no se lee. CLYAR no puede entrar, y poner fondo a todos los iframes dejaría cajas blancas donde no toca.
  - **Icono de usuario (límite)**: `::before` con `icon-user-dark.svg`, blanco pese a su nombre y de otro origen: ni se puede medir ni el nombre sirve de pista.
  - Comprobado (`e11-check.mjs`): demo (`#iconos-barras` de `demo/estilos-test.html`) en los 8 temas, barras ≥ 13,6:1, la raya suelta fuera de un botón no se marca y desactivar deja la página idéntica; N1 en los 8 temas, ≥ 13,6:1. En marca.com y Wikipedia, 0 marcados. **En elmundo.es y N2, 1 marcado en los 6 temas oscuros: su propio ☰, negro sobre oscuro, que tampoco se veía**; en los claros, 0.

- **Cierre** (commit «0.4.11 · cierre», 27/12/2026; **`manifest.json` 0.4.11**):
  - Pruebas, sin fallos: `unit.js` 56/56, `contrastes.js`, `colores.js` 13/13. CDP: test-c 67, d-check 38, a-check 19, b-check 14, f-check 58, b-origen 12, r-ventana 29, w-check 34, c-panel 85, p6-panel 24, p4-panel 29, p14-check 47, p3-escenarios 30, a-iconos 17, t18 22 + 22, h1-check demo 69 y n1 24. `h1-placas`: 0 placas nuevas en marca.com, elmundo.es, N2 y Wikipedia (32 casos); en N1, solo el logo real con claro y crema, como en la 0.4.10.
  - `test-igual` (`046F`) frente a `p3-usuarios` con la demo nueva (worktree ya quitado): 21 casos, 1.631 elementos, **0 diferencias**. No mide pseudoelementos, por eso no aparece el ☰ de E.
  - **Relevo 0.4.10 → 0.4.11** (`relevo-0411.mjs`, `Extensions.loadUnpacked`): mismo id, ajustes conservados, el script nuevo releva al antiguo sin recargar y sin hojas duplicadas. **1 comprobación no pasa y no es de esta versión**: en una pestaña aplicada durante la actualización, al desactivar quedan `class=""` en `<html>` y algún `style` normalizado (mismo aspecto). De la 0.4.9 a la 0.4.10 sale lo mismo. Sin tocar; recargar la página lo evita.
  - `test-igual.mjs` acepta las demos como 4.º argumento: se lanza por partes (1 minuto en vez de 3). `h1-placas.mjs` conviene lanzarlo por sitio (`marca`, `elmundo`, `n2`, `wiki`).
  - **Zip para EcoPantry**: `C:\Users\Administrador\Downloads\CLYAR-0.4.11.zip`, hecho con `git archive` del commit de cierre. Lleva la extensión, `docs/analisis.md`, `docs/justificacion-pantallas.md`, `demo/articulo.html` y un README corto, porque el del repo cuenta los arreglos de la primera ronda. Fuera: `CLAUDE.md`, `docs/p3`, `usabilidad`, `tests` y las demás demos.
  - **Ajustes antes del tag** (pedidos por el usuario, 27/12/2026; commit «0.4.11 · ajustes antes del tag»): tarjeta de Lectura Fácil sin «UNE 153101» (sugería una certificación; se queda sin segunda línea hasta estar activa) y «Alto Contraste» en lugar de «Alto C.» en `lib/profiles.js` (`etiqueta`). Después (28/12/2026, commit «0.4.11 · etiquetas de las tarjetas»): Alto Contraste, sin segunda línea porque repetía el nombre; Dislexia, «Letra y espaciado más claros» en lugar de «OpenDyslexic» (el perfil empieza con Atkinson). «TDAH» se queda (decisión del usuario). Aviso «Después de instalar o actualizar CLYAR, recarga las páginas que tengas abiertas» en el README del zip, la guía del moderador y `reiniciar.md`; los restos al pausar tras actualizar, como límite conocido en `alcance-version.md`. El zip se rehace desde el último de estos commits.
  - **Hecho el 28/12/2026**: el usuario la comprobó en su Chrome («va bien») y se creó el tag anotado `p3-evaluacion-3` sobre `ad42515`, el mismo commit del zip. Los otros tres tags no se han movido. **Hasta la última sesión con expertos y usuarios no se cambia código de la extensión**; los commits posteriores al tag, solo documentación y herramientas.

## Versión 0.4.10 (26/12/2026, `manifest.json` 0.4.10) · arreglos tras la evaluación de EcoPantry
- Plan y orden: ver «Evaluación EcoPantry y plan 0.4.10». Sin permisos nuevos y sin tocar el motor de texto (`ClyarConfig.version` sigue en 12).
- **1.1 · Banco de pruebas** (sin commit: queda fuera del repo). Carpeta estable **`%LOCALAPPDATA%\clyar-pruebas\`**: copia de los scripts de la sesión de la 0.4.9 (`Temp\claude\s\377429986905\scratchpad\`), con los `import` y las rutas apuntando a la carpeta nueva. Las capturas van a `clyar-pruebas\capturas\`. `test-igual.mjs` guarda y escribe ahora la versión que carga de verdad el service worker (`VERSION CARGADA … desde …`; claves `__version` y `__proyecto` en el JSON) y `cmp-igual.mjs` las muestra y se salta esas claves. Comprobado: Chrome for Testing 158 y el Node portable responden; `test-igual` sobre `main` da 21 casos sin errores con la 0.4.9.
- **1.2 · H1, el logo del periódico desaparece** (commit «0.4.10 · 1.2 H1»; manifest 0.4.10 por el relevo de versiones):
  - **Diagnóstico** con CDP (`h1-diag.mjs`, `h1-elem.mjs`, `h1-pseudo.mjs`) en N1, N2 y marca.com, con el aviso de cookies sin tocar y 9 casos: LF, Dislexia, TDAH, TDAH con tema oscuro o claro (personalización compartida) y Alto Contraste en oscuro, claro, amarillo y crema.
    - **N1 (El Periódico)**: el logo es `a.ft-org-masthead__logo-link::before` con `background-image: logo-ep-negativo.svg` (blanco, 200×33), sobre el rojo (245,48,54) de `#normalHeader.ft-org-masthead`. Con un **tema claro** (claro, crema, o Foco TDAH con el tema claro de `personal`), el rojo pasa a la superficie del tema y el logo queda blanco sobre blanco o crema (~1:1). Con los temas oscuros se ve (17,9:1 o más).
    - Con Foco TDAH sin tema no cambia nada. La vía por la que Foco TDAH recibe colores es la personalización compartida: los colores de la tarea 6 (fondo FFF8E7, claro) viajan a los otros perfiles. Lo que vieron E3 y E4 encaja con esto, pero su estado exacto no se conoce.
    - **N2 (El Mundo)** y **marca.com**: logo visible en todos los casos (placa clara en los temas oscuros; Marca ≥ 3,65:1). En los tres sitios el `h1` siempre se ve (≥ 13,6:1).
    - Hipótesis del plan: logo de más de 320×120, no; capa, velo o pasante, no; ocultar distracciones o Modo Teatro, no (apagados); personalización compartida en Foco TDAH, sí (es la vía); `::before` sin ajustar, **sí (causa)**: `marcarLogos` solo miraba `img` y `svg`.
  - **Arreglo** (`content.js`): `logosDeFondo()` + `evaluarLogoFondo()`, llamados desde `marcarLogos` (tema puesto y nodos nuevos).
    - Candidatos: elementos de una zona de cabecera o de logo (`header, [role=banner]`, clases o ids con logo, brand, masthead o cabecera), de 12×8 a 320×120, con `background-image` (en el elemento, `::before` o `::after`) de tipo svg, png, webp, gif o `data:`, y «logo» o «brand» en la URL o en las clases (propias o del padre). Tope de 400 elementos por pasada.
    - Como la imagen suele ser de otro origen y no se puede medir, **solo se decide si el nombre del archivo o las clases dicen qué versión es**: clara (negativo, white, blanco, light, claro, inverso, reverso) u oscura (positivo, dark, black, negro, oscuro). **Sin pista no se toca.** Luego `placaPara` igual que con `img` y `svg` (3:1).
    - CSS: `html.clyar-contraste body .clyar-placa-clara:not(img, svg, #clyar-nunca)` (y `-oscura`), para ganar a la regla general del tema; las `img` y `svg` siguen con la regla de antes. `quitarPlacas` lo limpia todo igual que antes.
  - **Demo**: en `demo/estilos-test.html`, `#cabecera-roja` con `#logo-fondo` (enlace con `::before` y `demo/logo-diario-negativo.svg`, blanco, nombre ficticio) y `#logo-fondo-sin-pista` (de control: un `data:` sin pista, nunca lleva placa).
  - **Comprobado**:
    - `h1-check.mjs demo`: 69/69 en los 8 temas, LF sin tema y TDAH con tema claro. Placa oscura solo en claro, crema y TDAH+claro (logo 14,7:1); ninguna en los oscuros (≥ 17:1); el de control, nunca; `h1` ≥ 4,5:1; al desactivar, la página queda idéntica; 0 errores.
    - `h1-check.mjs n1`: 24/24. En El Periódico, claro, crema y TDAH+claro llevan placa oscura (14,7:1); oscuro y amarillo, sin placa (17,9 y 21:1); TDAH sin tema, igual que sin CLYAR (3,9:1, el rojo de la web); 0 marcas tras desactivar.
    - `test-igual.mjs` (modo `046F`) de la 0.4.9 (worktree del tag con la demo nueva copiada; el service worker dice 0.4.9) frente a la 0.4.10: **21 casos, 1.568 elementos, 1 diferencia**: el fondo de `#logo-fondo` en `contraste/claro` (la placa).
    - `unit.js` 49/49, `contrastes.js` sin fallos, `colores.js` 13/13, `a-check`, `b-check`, `d-check`, `test-c` y `f-check f2,f3` sin fallos.
    - Capturas en `clyar-pruebas\capturas\`: `h1-n1-<caso>-antes|despues.png` (0.4.9), `h1-n1-<caso>-arreglo.png` y `h1-demo-*.png` (0.4.10).
  - Vuelta con la 0.4.10 por El Mundo y marca.com (`h1-diag.mjs`): los mismos resultados que con la 0.4.9 (logo y `h1` visibles en los 9 casos). Los errores que cuenta son de las propias webs: salen igual en LF sin tema.
  - **Visto y sin tocar** (fuera de H1): en El Periódico, con tema claro, el menú (☰) y el icono de usuario (`icon-user-dark.svg`, que se ve blanco) también desaparecen: no tienen «logo» en el nombre ni pista de versión. Con tema oscuro, el texto de «Suscríbete y accede…» queda oscuro sobre oscuro.
- **1.3 · H4, distinguir «Resumir selección» de «Simplificar selección»** (commit «0.4.10 · 1.3 H4»): `sidepanel/vistas.js` → la explicación bajo cada botón pasa a **«Solo las ideas principales»** (resumir; antes «Selecciona un texto en la página y pulsa aquí») y **«El mismo texto, con frases más fáciles»** (simplificar; antes «Pasa a Lectura Fácil el texto seleccionado»). Mismos `data-accion` (`resumir`, `simplificar-seleccion`) e ids. La guía (`GUIAS` de `sidepanel.js`) sigue explicando cómo seleccionar. Ni `unit.js`, ni los docs, ni el README citaban los textos antiguos. Comprobado: `unit.js` 49/49; `c-panel` 85 OK y `p6-panel` 24 OK, sin fallos (sin desborde y controles de 24 px o más a 320 y 420 px); captura `clyar-pruebas\c-lectura-320.png`.
- **1.4 · H2 y H3, letra y colores a la vista** (commit «0.4.10 · 1.4 H2-H3»; decisión del usuario del 27/12/2026: la alternativa ligera en LF y TDAH, la propuesta tal cual en Alto Contraste):
  - `lib/config.js` → `vistas.orden.lectura.letraALaVista` y `tdah.letraALaVista` = `true` (Dislexia no cambia: «Personalizar la lectura» abierto con todo dentro). Fuera de la huella del motor (`ClyarConfig.version` sigue en 12).
  - `sidepanel/vistas.js`: `tamanoLetra()` y `reglaLectura()` se definen una vez. Con `letraALaVista` van en `<section class="tarjeta a-la-vista" id="<pref>-a-la-vista">`, justo bajo las herramientas («Más ayudas») y antes de «Personalizar la lectura», que los deja fuera y sigue plegado. Cada control sale una vez, con los mismos `data-set` (`typo.size`, `ruler`); color y altura de la regla siguen dentro.
  - Alto Contraste, sección 1: pestaña «Personalizado (HEX)» primera y elegida (sus 3 colores a la vista) y «Plantillas y daltonismo» segunda. Color de acento, «Tarjetas de noticia» y «Adaptar colores de la web» van en el acordeón plegado `#con-mas-color` «Más opciones de color». Mismos ids, `data-tab`, `data-paleta` y `data-set`; `sidepanel.js` no cambia.
  - `sidepanel.css`: `.a-la-vista`. `tests/unit.js`: cada ajuste sale una sola vez en cada perfil; pruebas nuevas «0.4.10 · H2» y «0.4.10 · H3» (51/51).
  - Altura del panel (`demo/articulo.html`, guía saltada; `clyar-pruebas\p14-medir.mjs` antes y `p14-check.mjs` después):
    | Perfil | 320 px | 420 px |
    |---|---|---|
    | Lectura Fácil | 1111 → 1303 (tamaño y regla plegados → a la vista en y=847 y 943) | 1006 → 1146 |
    | Dislexia | 3088 → 3088 | 2601 → 2601 |
    | Foco TDAH | 1234 → 1430 (a la vista en y=969 y 1068) | 1126 → 1268 |
    | Alto Contraste | 3085 → 2636 (sección 1: 1104 → 655; colores HEX en y=671, sin pulsar) | 2601 → 2228 (912 → 539) |
  - Comprobado: `p14-check` 39 OK / 0 MAL (sin desborde, controles ≥ 24 px, cada control una vez; pulsar 160 % y la regla guarda y la regla sale en la página; la pestaña «Plantillas», la paleta y «Tarjetas de noticia» dentro de «Más opciones de color» siguen funcionando); `c-panel` 85 OK, `p6-panel` 24 OK y `p3-escenarios` 60 OK (pulsa la pestaña HEX), los tres sin fallos. Capturas `clyar-pruebas\capturas\p14-<perfil>-<ancho>-{antes,despues}.png` y `p14-contraste-320-despues-abierto.png`.
- **1.5 · H6, medir el resumen completo** (sin cambios en el motor; `clyar-pruebas\r15-medir.mjs` → `r15-resultado.json`): se usa `getPageData` de N1 y N2 con el aviso de cookies sin decidir, filtrado igual que la ventana (sin `enlaces` ni `fuera`, con apartados), y después `ClyarResumen.resumirCompleto` y `resumir` en Node, con los mismos scripts.
  | Noticia | Texto | Completo (LF = Dislexia = TDAH) | Corto LF / Dislexia / TDAH |
  |---|---|---|---|
  | N1 El Periódico | 7 párrafos, 854 palabras, 3 grupos con título | 91 palabras = **10,7 %**, 3 apartados de 1 frase, 1 min frente a 4 | 106 (12,4 %) / 99 (11,6 %) / 67 (7,8 %) |
  | N2 El Mundo | 9 párrafos, 679 palabras, sin títulos | 80 palabras = **11,8 %**, 3 bloques de 1 frase, 1 min frente a 3 | 98 (14,4 %) / 98 (14,4 %) / 65 (9,6 %) |
  - **Banda 10-20 %**: según lo acordado, no se toca el motor y se explica en la memoria. El completo **no** es «poco más corto que la noticia»; lo que pasa es lo contrario: en noticias de 700-850 palabras sale **tan corto como el corto, o más**, e igual en los tres perfiles. Probablemente es lo que vio E1: dos resúmenes casi iguales.
  - **Causa** (`lib/config.js` → `resumen.completo`): `proporcion: 0.15` sobre grupos de 6 a 13 frases da `round(…)` = 1, el mínimo. Son 3 grupos de 1 frase más la idea. `maxPorApartado` y `maxTotal` no influyen. El perfil solo cambia el techo de palabras por frase, y aquí todas caben. El completo se pensó para textos largos con apartados (corpus y Wikipedia).
  - Posible arreglo futuro (cambia el motor: necesita OK expreso y subir `ClyarConfig.version`): mínimo de 2 frases por grupo o `proporcion` de 0,25-0,3 en noticias. **Recomendación de prioridad Media** en la memoria (heurística #2, adecuación entre el sistema y el mundo real: en noticias el «Resumen completo» queda casi igual que el corto). Decisión del usuario del 27/12/2026: no tocar el motor.
  - Visto al medir: en la primera carga, N1 solo traía la entradilla (1 párrafo de texto: la página no había terminado de cargar). Tras desplazar, 7. Con la entradilla sola, la ventana dice «ya es corto», que es lo correcto.
- **1.6 · Regresiones y documentación** (commit «0.4.10 · 1.6 regresiones y docs», 27/12/2026):
  - **Pruebas, todas sin fallos**: unit.js 51/51; contrastes.js sin fallos; colores.js 13/13; con CDP: test-c 67, d-check 38, a-check 19, b-check 14, f-check f2,f3 58, b-origen 12, r-ventana 29, w-check 34, c-panel 85, p6-panel 24, p4-panel 29, p3-escenarios 30 y p14-check 39 comprobaciones, todas sin fallos (cuentas sin repetir: algunos scripts escriben cada línea dos veces en su log; batería en `clyar-pruebas\regresiones.sh`). `test-igual.mjs` (modo `046F`) de la 0.4.9 (`igual-ref049.json`: worktree del tag con la demo nueva; el service worker decía 0.4.9) frente a la 0.4.10 final: **21 casos, 1.568 elementos, 1 diferencia**, el fondo de `#logo-fondo` en `contraste/claro` (la placa de H1), 0 errores. **Ojo**: en modo `044` sale distinto (los anuncios de `anuncios-test` y los huecos de las otras demos no se ocultan, porque desde la 0.4.6 · F2 la limpieza depende de `sinAnuncios`); la comparación válida es en `046F`.
  - **Vuelta de 1.2 por webs reales** (`clyar-pruebas\h1-placas.mjs`, Alto Contraste con los 8 temas, aviso de cookies sin tocar): **0 placas nuevas** (elementos que no son `img` ni `svg`) en marca.com, en la portada de elmundo.es, en N2 y en Wikipedia (32 casos; ningún candidato de logo de fondo). Control en N1: 2 candidatos, los dos el logo real (`a.ft-org-masthead__logo-link`, cabecera principal y cabecera compacta fuera de pantalla), con placa oscura solo en claro y crema y descartados en los 6 temas oscuros. Ninguna placa en iconos de redes, flechas ni menús. Capturas en `clyar-pruebas\capturas\placas\`.
  - **Usuarios con las dos noticias reales (D5)**: `demo/usabilidad/index.html` (hoja de tareas): T1 en N1 (la primera parte, los 3 párrafos de antes del primer subtítulo; **no** el apartado «La batalla de…», porque su título tiene una palabra que `unit.js` prohíbe, y se cambió el objetivo en vez de relajar la prueba), T2 y T3 en N2 (párrafo «El motivo que ha alegado Vox…»; colores de la asociación en un recuadro de la hoja), aviso de cookies decidido por el participante, páginas locales de reserva plegadas en `<details class="reserva">` (mismos `#aviso`, `#ultima` y «Restablecer todo»). Comprobado con el motor en Node: la primera parte de N1 (402 palabras) da la idea y 4 puntos en LF y Dislexia y 3 en TDAH (uno de los puntos depende de la frase anterior y otro lleva unas comillas sin abrir: límite del motor, sin tocar). `usabilidad/guia-moderador.md` (versión, comprobar las noticias antes de cada sesión, borrar los datos de los dos sitios, nota de red), `reiniciar.md` (tag `p3-usuarios`, paso 5 nuevo: borrar datos de los dos sitios) y `plantilla-informe.md` (0.4.10, noticias o reserva por participante).
  - **Docs**: README («Arreglos tras la evaluación experta (versión 0.4.10)» y evaluación con versiones y noticias), `docs/p3/flujos.md` (0.4.10, subtítulos, letra y regla a la vista, HEX primero, «Más opciones de color», comprobado), `autoevaluacion-heuristicas.md` («Qué cambió en la 0.4.10» con H1-H6; H8-T3 resuelto en parte, propuesta 2 → 1; resumen por severidad 0.4.10), `alcance-version.md` (0.4.10 con `p3-usuarios`, 0.4.9 de los expertos, noticias reales, límite del resumen completo, comprobado).
  - Worktree `clyar-pruebas\ref-049` quitado (`git worktree list`: solo `main`).
- **1.8 · Errores de color junto al campo y confirmación de «Mi tema»** (commit «0.4.10 · 1.8»; H9-T3 y H3-T3 de la autoevaluación; ítem 14 = 2,7 sin E2, no 2,0). Solo panel; mismos ids y `data-accion`; sin tocar el motor ni `content.js`, así que el manifest sigue en 0.4.10. Plan: `C:\Users\Administrador\.claude\plans\pasted-content-id-e3f2-lee-cl-snazzy-aurora-of-3935b6b8-3e71-4513-93ca-615c5c0a8921.md`.
  - `vistas.js` → `color()`: `p.campo-error#err-contrast-bg|fg|link` (`data-error`, `aria-live="polite"`, siempre en el DOM y vacío sin error), enlazado con `aria-describedby` desde el selector y el campo HEX. `#con-ajuste` pierde su `aria-live` (se leían tres avisos seguidos).
  - `sidepanel.js`: `erroresHex` (ruta → texto escrito y color que había) y `pintarErroresColor()`. Un código mal escrito se conserva con su error hasta corregirlo, usar el selector, elegir plantilla, deshacer o restablecer (antes, al cambiar otro ajuste volvía el valor viejo con el borde rojo puesto). Poco contraste (< 4,5:1): error en texto y enlaces, no en el fondo.
  - **Decisión del usuario (27/12/2026)**: el mensaje de la almohadilla repite lo que escribió la persona con «#» delante; **ningún mensaje da los colores de la T3** (lo vigila `unit.js`).
  - «Guardar» con un código mal escrito no guarda y lleva al campo. Con otro «Mi tema» de colores distintos, `<dialog id="confirmar-tema">` nativo: «Cancelar» (foco inicial) y Escape no cambian nada. `guardarTema()` devuelve el foco al botón.
  - Comprobado: `unit.js` 52/52; `t18-colores.mjs <320|420>` 22 + 22 con teclado real (se lanzan a la vez); `p3-escenarios` 30 (adaptado), `p14-check` 39, `c-panel` 85, sin fallos. Capturas `clyar-pruebas\capturas\t18-<ancho>-{formato,contraste,dialogo}.png`.
- **1.9 · Observación de usuarios** (commit «0.4.10 · 1.9»): `plantilla-observacion.csv` con «qué buscó primero en el panel» (se observa) y «¿sabía en qué perfil estaba?» (se pregunta al final de cada tarea, con el tiempo parado); páginas N1/N2 en vez de escenario-1/2. `guia-moderador.md` y `plantilla-informe.md` (4.1) con esos datos, los criterios de éxito de la tabla 4.1 de EcoPantry y los 3 minutos. La hoja de tareas pide en la T2 «Al terminar, vuelve a dejar el texto como estaba» (el criterio lo exige y no se pedía). `unit.js` 53/53 (columnas del CSV), `p3-escenarios` 30.
- **Fase 3 · borrador de la memoria** (commit «P3 · borradores de la memoria»): `docs/p3/memoria-borrador.md`, solo con códigos E1-E6 y U1-U5. Hoja limpia calculada con `clyar-pruebas\p3-hoja.js` a partir del Anexo B (transcrito a mano, sin E2): SUS E1 37,5 · E3 42,5 · E4 72,5 · E5 47,5, media 50,0 (DE 15,5, mediana 45,0, rango 37,5-72,5); bloques (E1, E3, E5): A 2,1 · B 3,2 · C 2,8 (sin el 18) · D 3,0 · resumen y comprensión 4,0 · original y contraste 4,0 · privacidad 4,7. El informe da a E4 una suma de 28 y sus respuestas suman 27 (se dice en la memoria). No hay tiempos de tarea válidos (solo los de E2). Huecos `[PENDIENTE: …]`: D1, D2, D3, criterios de éxito, usuarios (Fase 2), anexos.
- **3.1 · Memoria corregida** (commit «P3 · 3.1 memoria»): expertos 25 ítems y 8 preguntas; criterios de éxito de la tabla 4.1; tiempos y éxito de las hojas individuales (5.5: **sí** hay algunos válidos de E1, E3, E4 y E5; lo de «no hay tiempos válidos» era falso); apartado 8 «Guías de diseño universal (WCAG)»; el resumen extractivo en Limitaciones; recomendaciones Media nuevas (saturación, E3, ambigua entre color y cantidad de elementos; «dónde se está», ítem 11) que se deciden con los datos de 1.9.
- **Cierre de la tanda 1.8-3.1** (commit «0.4.10 · cierre», 27/12/2026): `unit.js` 53/53, `contrastes.js` sin fallos, `colores.js` 13/13. Con CDP, sin fallos: test-c 67, d-check 38, a-check 19, b-check 14, f-check 58, b-origen 12, r-ventana 29, w-check 34, c-panel 85, p6-panel 24, p4-panel 29, p14-check 39, p3-escenarios 30, t18 22 + 22. `test-igual` (`046F`) frente a `igual-ref049.json`: 21 casos, **1 diferencia**, el fondo de `#logo-fondo` en `contraste/claro` (H1). La batería completa es `clyar-pruebas\regresiones-par.sh` (tandas a la vez, unos 3-5 minutos; `c-panel` y `p6-panel` comparten puerto y van en la misma tanda).
  - Comprobado por el usuario en su Chrome el 27/12/2026. No verificado: ningún lector de pantalla (los anuncios se comprueban por atributos y texto).

## Hoja de ruta hasta terminar el proyecto (aprobada el 27/12/2026)
Detalle en la Parte B del plan de la tanda 1.8 (ruta en «1.8»). Las fases 1-5 son lo imprescindible para la Práctica 3; entre el tag `p3-usuarios` y la última sesión con usuarios **no se cambia código**.
1. **Congelar la 0.4.10**: **hecho el 27/12/2026**. El usuario la comprobó en su Chrome y el tag anotado `p3-usuarios` está en `51971b6`. **Sustituida por la 0.4.11**: comprobada en Chrome y congelada el 28/12/2026 con el tag `p3-evaluacion-3` (`ad42515`). Desde ese tag hasta la última sesión no se cambia código.
2. **Decisiones externas** (en paralelo): D1 enlace público (el enunciado pide prototipo navegable online), D2 y D4 (D3, resuelta).
3. **Segunda ronda de expertos (E1-E6, evaluación nueva) y usuarios, con la 0.4.11**: un ensayo del moderador y U1-U5 (el enunciado pide 5 como mínimo).
4. **Análisis**: éxito, tiempos, errores, SUS, gráficos, severidades y comparación con los expertos.
5. **Memoria final** en PDF accesible → entrega.
6. **0.4.11**: **hecha el 27/12/2026**, antes de los usuarios por decisión del usuario (ver «Versión 0.4.11»). Queda para después de las sesiones reordenar las herramientas según lo que busquen.
7. **Etapa 3 (0.5.0)** en la rama `etapa-3`, **solo cuando el usuario lo diga**: Snowball y BM25; tipo de texto, palabras clave, referencias y H6; `lib/simplificar.js` con garantía de no invención; tabla acción → algoritmo; evaluación con Lead-3 y Luhn y revisión manual.
8. **Cierre**: webs sin probar, docs finales, copia al disco externo y tag de la versión final.

## Versión 0.4.9 (08-09/12/2026, `manifest.json` 0.4.9) · tarjetas de perfil, resumen sin referencias y por apartados, resumen completo
- **Pedido del usuario** (08/12/2026): 1 tarjetas de perfil como antes; 2 fallos del resumen en Wikipedia (referencias, abreviaturas, título); 3 resumen corto por apartados; 4 datos de la página con estructura; 5 resumen completo en una ventana aparte; 6 «📰 Resumen corto» y «📖 Resumen completo» juntos y «Opciones de la página» abajo; 7 pruebas. Plan aprobado con 4 ajustes: `C:\Users\Administrador\.claude\plans\pasted-content-id-cc74-sesi-n-greedy-lake-of-f0bfcbff-97e5-433e-ac74-9c9bbb42d7ba.md`. **Después pidió hacerlo todo seguido, sin la parada del boceto** (el boceto va en el informe final). Sin tag `p3-evaluacion-2`.
- **Estado**: puntos 1-7 y cierre hechos (commits «0.4.9 · 1» … «0.4.9 · 7» y «0.4.9 · cierre»). **Pendiente de la revisión del usuario** (boceto, salidas reales, `tests/REVISION_MANUAL.md` por puntuar) y de su comprobación en Chrome; sin tag `p3-evaluacion-2` hasta que lo diga.
- Scripts de esta sesión en `%LOCALAPPDATA%\Temp\claude\s\377429986905\scratchpad\` (copias de los de la 0.4.8 con las rutas al día; `rep2.js` = sustitución única que respeta CRLF).
- **Punto 1 · las 4 tarjetas de perfil, como antes** (commit «0.4.9 · 1»; deshace solo esa parte de «0.4.8 · C»):
  - `vistas.js` → `perfiles()` vuelve a la de `14b1316`: título, nota «Pulsa otra vez el perfil activo para cerrar sus opciones.» y las 4 tarjetas (`tarjetasPerfil`) siempre a la vista. Fuera `.perfil-fila`, `#perfil-cambiar`, `#perfiles-lista`, `mostrarListaPerfiles`, la acción `perfil-cambiar`, su rama de Escape y su CSS. `elegirPerfil` deja el foco en la tarjeta del perfil elegido.
  - Se queda de C: resultado arriba con «✕ Cerrar resultado», desplazamiento al resultado, `html[data-modo]` y el anillo de «Pausar» solo con teclado.
  - Título del resultado: en Chrome for Testing, tras un clic, no cumplía `:focus-visible` (igual que «Pausar»); arreglo defensivo `.resultado-titulo:focus { outline: none }` + anillo solo con `html[data-modo="teclado"] … :focus-visible`. **Pendiente de ver en el panel lateral real.**
  - `docs/p3`: la H8 «perfiles plegados tras Cambiar ▾» pasa a «desaparece en la 0.4.9» (severidad 1: 12 → 11); flujos y README sin «Cambiar ▾».
  - Comprobado: `unit.js` 42/42 (prueba de estructura al día: 4 tarjetas, sin `perfil-cambiar`); `c-panel.mjs` adaptado (4 tarjetas a la vista a 320 y 420 px, sin desborde, foco en la tarjeta elegida, título con anillo con teclado y sin recuadro con ratón, «Pausar» igual) 0 fallos en LF y TDAH (el resto, en las regresiones del punto 7).
- **Punto 2 · fallos del resumen en Wikipedia** (commit «0.4.9 · 2»; `ClyarConfig.version` 8 y huella nueva):
  - **Diagnóstico con CDP** (`w-diag.mjs`, es.wikipedia «Thibaut Courtois»): 64 de los 101 bloques de `getPageData` estaban dentro de `ol.references` (las 3 frases que vio el usuario: bloques 82, 83 y 85); el primero era el aviso del sitio (`#siteNotice`, «16 días de activismo…»); `ClyarNLP.frases` cortaba tras «C.» porque seguía «F.» en mayúscula; el título salía de `tab.title` (« - Wikipedia, la enciclopedia libre»).
  - a) `content.js` → `datosPagina()` marca `fuera` (los índices de `parrafos()` no cambian: «Ir al texto», simplificar, foco, voz y stats igual):
    - `referencias` si está en `ZONAS_FUERA` (`ol.references, .reflist, .references, .mw-references-wrap, .mw-editsection, .navbox, #toc, .toc, .infobox, .metadata, figcaption`, más `#siteNotice, .sitenotice, .mw-dismissable-notice`, añadido por el diagnóstico);
    - `apartado` si su `h2` (o `h3`) es Referencias / Notas / Bibliografía / Enlaces externos / Véase también / Fuentes;
    - `cita` si es un `li` que empieza por «↑»/«^» o dice «Consultado el» / «Archivado desde», o que termina en dominio o fecha **y** su lista tiene ≥ 50 % de citas (ajuste del usuario).
    
    Campos nuevos: `limpio` (texto sin `sup.reference` ni `.mw-editsection`; `original` no cambia), `titulo`, `apartados`, `indice`, `apartado` y `nivel`. La estructura entra ya aquí porque la regla de apartados la necesita; el punto 4 la conecta con los resúmenes. El panel (resumen y Guardar) filtra `fuera` como `enlaces` y resume `limpio`.
  - b) `ClyarNLP.protegerAbreviaturas` / `restaurar` (carácter U+E000), usadas por `ClyarNLP.frases` y `Mock.frases`:
    - nunca cortan Sr., Dra., art., pág., vol., aprox., p. ej., núm., cap., fig., tel.…;
    - en siglas e iniciales (C. F., S. A., EE. UU., a. C., J. R. R.), los puntos de dentro no cortan; el último solo corta si sigue una palabra que abre frase (`ABREN_FRASE`) o una cifra;
    - límite conocido: «… del grupo B. Courtois…» no se corta.
    
    `pictos.html` y `viewer.html` cargan ahora `lib/nlp.js` antes de `mock.js`. `tests/metricas.js` (el instrumento) no cambia.
  - c) `content.js` → `tituloPagina()`: `h1` visible, si no `og:title` o `document.title`, con `ClyarNLP.sinSufijo` (corta en « - | — – » si lo de la derecha es el sitio: `og:site_name`, núcleo del dominio o «…, la enciclopedia libre»). `getPageData` y `getSelection` lo devuelven; `origenActual(titulo)` lo usa (si no, `tab.title` sin el sufijo).
  - Demo nueva `demo/referencias-test.html` (redactada, nombres ficticios): aviso del sitio, ficha, índice, `[1]` y `[editar]`, «Véase también», «Referencias», «Enlaces externos», navbox, lista de citas sueltas en un apartado normal y una lista normal con un `li` que acaba en fecha (se queda).
  - Comprobado:
    - `w-check.mjs` 0 fallos: en la demo, los 10 bloques que deben quedar fuera salen y los 8 de texto se quedan; título «Lucas Ferrán»; `limpio` sin `[1]`; el resumen sin citas; «Atlético Fresno C. F. de la Primera División» entero; desactivar deja el body idéntico. En Wikipedia, 34 dentro, 64 `referencias` y 3 `apartado`; título «Thibaut Courtois»; idea «… guardameta en el Real Madrid C. F. de la Primera División de España y en la selección de Bélgica.»; sin referencias en LF, Dislexia y TDAH; 0 errores.
    - `unit.js` 44/44 (17 casos de abreviaturas en `ClyarNLP` y `Mock`, y `sinSufijo`).
    - `RESULTADOS.md`: 252 → 251 frases (una ya no se parte), los problemas de revisar() siguen igual. `RESUMEN.md`: la cobertura sube algo (LF 55,2 → 57,3); graves 0 y palabras añadidas 0.
- **Punto 3 · resumen corto por apartados** (commit «0.4.9 · 3»; `ClyarConfig.version` 9 y huella nueva):
  - `lib/resumen.js`:
    - `parrafosDe` acepta `{ texto, lista, apartado }`; en un texto con un párrafo por línea, las líneas `## Título` abren un apartado y no se resumen;
    - `agrupar()`: grupo = apartado si hay 2 o más (lo de antes del primer título forma el suyo); si no, bloques de párrafos seguidos de unas `bloqueFrases` (8) frases;
    - `elegir(…, repartir)`: cada punto sale primero del grupo de más peso que aún no tiene ninguno (peso = suma de `base` positiva de sus candidatas; el de la idea, al final); cuando todos tienen uno, MMR libre como antes;
    - la lógica de conectores y anáforas pasa a `elegirUna()`, sin cambios;
    - `ANAFORA` añade aquel/aquella/aquello/aquellos/aquellas, esos/esas y dichos/dichas («Aquella reunión acabó con…» salía como idea del 33).
    
    Lo demás no cambia: idea sin repetir, techo 30/45, compresión de la fase 1, «ya es corto» e «Ir al texto». Los puntos ya salían en el orden del texto (`sort` por `i`).
  - `lib/config.js` → `resumen.apartados: { porApartado: 1, bloqueFrases: 8 }`.
  - Corpus (ajuste 1 del usuario):
    - `32_wiki_courtois.txt`: es.wikipedia, revisión 176546055, CC BY-SA 4.0, 2.768 palabras y 9 apartados, sacado de `getPageData` con `w-corpus.mjs` (bloques que entran y su `limpio`);
    - `33_reportaje_apartados.txt`: redactado, ficticio, 895 palabras y 6 apartados;
    - `FUENTES.md` (33 textos, formato `##`);
    - `tests/resumen.js` lee `##` (`conApartados`) y añade «Puntos en orden» y «Puntos de ≥ 3 apartados»; `tests/evaluar.js` quita las líneas `##`.
  - Medido (`RESUMEN.md`, 34 textos con la demo):
    - puntos en orden 15/15 y puntos de ≥ 3 apartados 2/2 en los 3 perfiles;
    - graves 0, palabras añadidas 0, idea repetida 0, > 30 palabras 0;
    - la cobertura media baja (LF 57,3 → 26,2 %) porque entra el texto 32 (2.768 palabras y muchos nombres); con el reparto por bloques apagado sería 27,2: **el reparto cuesta ~1 punto de cobertura**.
  - **Hallazgo (sin cambiar)**: la idea del 33 es una frase del apartado «El dinero», porque las dos frases de la entradilla pasan de 30 palabras (techo de la idea, decisión de la 0.4.8).
  - `unit.js` 46/46: pruebas nuevas de 32 y 33 (≥ 3 apartados distintos y en orden, en los 3 perfiles; array con `apartado` = texto con `##`) y del 31 sin títulos (≥ 3 zonas). El rótulo «Actualizado al último partido disputado el 26 de agosto de 2026.» del 32 entra en la lista esperada del detector de verbos.
  - Arreglado de paso: en la prueba de estructura del punto 1, una expresión regular tenía 2 caracteres de retroceso (un heredoc de Git Bash convirtió `\\b` en `\b`) y esa parte no comprobaba nada. **Ojo: en este Git Bash, un heredoc con `\\` lo deja en `\`; los scripts con barras se escriben con la herramienta Write.**
- **Punto 4 · datos de la página con estructura** (commit «0.4.9 · 4»):
  - Contrato de `getPageData` (el código está en `content.js` desde el punto 2, porque la regla de apartados de cierre lo necesitaba):
    - `{ title, titulo, url, apartados: [{ titulo, nivel, indice }], parrafos: [{ original, adaptado, enlaces, lista, indice, apartado, nivel, fuera, limpio }] }`;
    - `indice` = posición en `parrafos()`, la de «Ir al texto»;
    - `apartado` = índice en `apartados`, o `null` antes del primer título;
    - `apartados[].indice` = primer bloque del apartado.
    
    Los apartados son los `h2`/`h3` visibles de `raiz()`, fuera de `nav`, `footer`, `aside`, `form`, `.clyar-ui`, la ficha y el índice, y sin «[editar]». Un solo recorrido en orden del documento (`compareDocumentPosition`).
  - Panel: `textosParaResumir()` manda `{ texto: limpio, lista, apartado }` al resumen corto. El resumen completo (punto 5) usa lo mismo. Stats, foco, voz, partes (`esquema` con `original`), Comparar y Guardar (que solo añade `fuera` a lo que no se resume) no cambian.
  - Comprobado (`getpd.mjs` con la 0.4.8 en un worktree temporal de 4fde85e frente al código actual, `cmp-pd.js`), en `demo/articulo.html`, `demo/referencias-test.html`, Wikipedia (Courtois) y un artículo de marca.com: los mismos bloques (10 / 20 / 101 / 107) y **0 diferencias** en `original`, `adaptado`, `enlaces` y `lista`. `title` igual. `titulo` limpio en los 4. Apartados: 1 / 6 / 19 / 51 (en Marca, los títulos de cada producto). Fuera: 0 / 12 / 67 / 0. 0 errores.

- **Punto 5 · resumen completo en una ventana aparte** (commit «0.4.9 · 5»; `ClyarConfig.version` 10 y huella nueva). Hubo una pausa a mitad del punto (08/12/2026, a petición del usuario), y se reanudó cuando lo dijo el usuario.
  - `lib/resumen.js` → `resumirCompleto(entrada, { perfil, apartados })`:
    - devuelve `{ corto, idea, origenIdea, minutos: { original, resumen }, palabras, apartados: [{ titulo, nivel, apartado, p, texto, frases: [{ texto, p }] }], datos }`;
    - la idea es la del resumen corto; si el corto da «ya es corto», el completo también;
    - grupos: los apartados (lo que va antes del primer título es «Introducción»); sin títulos, los bloques de `agrupar()` del corto, que se muestran sin título;
    - apartado principal = el que tiene ≥ `minFrases` (3) frases. Le tocan `round(n × 0,15)` frases (mínimo 1, máximo 3), con `maxTotal` 40 (si se pasa, se recorta primero a los de menos peso);
    - valor de una frase dentro de su apartado: su `base` + `bonusTematica` (0,15) si abre un párrafo + `bonusContinuidad` (0,1) si comparte nombres o raíces con la anterior elegida del apartado; MMR (lambda 0,7) frente a todo lo elegido, idea incluida;
    - una frase con anáfora o conector dependiente entra con su anterior del mismo párrafo o no entra. El conector que sobra se quita (`paraMostrar`), salvo si la frase va pegada a su anterior;
    - techo de 30 palabras (45 si en un apartado no hay ninguna frase de 30 o menos);
    - **también quedan fuera** (solo en el completo): la primera persona sin comillas (en Courtois, «En ese momento era muy joven, me dejé llevar…» abre un párrafo que sigue una cita del anterior) y las frases con comillas sin cerrar;
    - «Datos importantes»: primero lo que quitó la compresión; después, solo los datos que salen ≥ 2 veces en el texto, de más a menos repetidos (máximo 12), sin restos de nombres («FC», «SC», o «Standard» si también está «Standard Lieja»). Antes de este filtro, en Courtois salían 20 fechas sueltas;
    - configuración en `lib/config.js` → `resumen.completo`.
  - Motor: tarea `resumirCompleto` en `lib/motor.js` y en `TAREAS_MOTOR` de `background.js`. La clave de la caché lleva el hash de `opciones.apartados` (los títulos) cuando los hay.
  - **Ventana** `resumen/resumen.html|js|css`:
    - se abre con `ClyarVentanas.abrirVentanaResumen(tabId)` (popup de 520×760, una sola: si ya está abierta, la enfoca y le manda `resumen-cargar`). También existen `ventanaResumenAbierta` y `cerrarVentanaResumen`;
    - pide los datos con `clyar-inyectar` (sin aplicar ajustes) + `getPageData`; usa los mismos bloques que el corto (fuera `enlaces` y `fuera`, texto `limpio`) y los títulos de `apartados`;
    - **calcula en la propia ventana**, nunca en la página. El plan decía «lo largo, en el service worker»; no hace falta, porque la ventana es un proceso aparte;
    - sigue a la pestaña activa (como la de pictogramas) y el resultado va ligado a su página (como el del panel desde la 0.4.8 · B): en otra pestaña, estado neutro «Este resumen es de «título»…» + «▶ Resumir esta página»; si su pestaña navega o se cierra, se borra; «Ir al texto ›» solo actúa en su página (y avisa en las demás);
    - contenido: «De qué trata», «Lectura de X min en lugar de Y min» (200 palabras por minuto), índice con enlaces, un apartado por sección (con su «Ir al texto ›») y «Datos importantes»;
    - pie: Copiar, Escuchar todo (`ClyarVoz`, solo voces locales; pasa a «⏹ Parar»), Guardar (descarga un .html con `ClyarExport`, que ahora acepta `apartados` y `minutos`; el formato de antes no cambia) y Cerrar;
    - aspecto: colores de Alto Contraste si están activos, y letra, tamaño, interlineado y espaciado de `typo`. Lectura Fácil: una frase por línea. Dislexia: «🔊 Escuchar» en cada apartado. Foco TDAH: `<details>` (el primero abierto; marca ▸/▾) y barra de avance con «Apartado n de m»;
    - controles ≥ 44 px.
  - **Arreglado de paso (fallo de la 0.4.7)**: «Ir al texto» (`irAParrafo` de `content.js`) dejaba `class=""` en un párrafo que no tenía el atributo, así que desactivar no dejaba el DOM idéntico. Pasaba también desde el panel. Reproducido con `r-destello.mjs`: 0 → 1 elementos con `class=""`; después del arreglo, 0. Ahora se quita el atributo si antes no estaba.
  - Medido en Node (`completo.js`, perfil LF):
    - 32 Courtois: 9 apartados → 8 con frases (las 3 frases de «Clubes de formación» no llegan a apartado principal), 2.768 → 326 palabras (11,8 %), 14 → 2 min;
    - 33: 6 apartados, 16,0 %;
    - 31 (sin títulos): 5 bloques, 16,3 %;
    - 26: 15,9 %; 24: 23,1 % (texto corto, con el mínimo de 1 frase por apartado).
    - Dislexia y TDAH dan las mismas longitudes. Tiempo: 190-250 ms Courtois en frío, 20-50 ms los demás.
  - Comprobado:
    - `unit.js` 47/47. Prueba nueva con 32, 33 y 31 en los 3 perfiles: misma idea que el corto, todos los apartados principales cubiertos y con título, orden del texto, 0 palabras nuevas por frase frente a su párrafo, anáforas siempre con su anterior, longitud del 8-25 %, array con títulos = texto con `##`, texto corto → corto.
    - CDP `r-ventana.mjs`, 0 fallos:
      - se abre como popup; resumen de `referencias-test` sin referencias ni apartados de cierre, título «Lucas Ferrán», «Ir al texto» por apartado, controles ≥ 44 px, la página no cambia de aspecto;
      - B activa → oculto y avisa; «Ir al texto» con B activa no carga nada en B; vuelta a A → visible; «Ir al texto» → destello en A; desactivar → DOM idéntico;
      - TDAH: primero abierto, los demás plegados, «Apartado 1 de 2»; Dislexia: «Escuchar» por apartado y Atkinson (la letra del perfil); Alto Contraste con los colores del tema; sin desborde a 360 y 520 px; navegar en A → se borra;
      - Wikipedia: con la ventana ya abierta resume la pestaña pedida, 8 apartados y sin referencias;
      - 0 errores del service worker y de la ventana.
    - Capturas `r-*.png` en `capturas/` del scratchpad.
  - **No verificado**: la voz de verdad (Escuchar), la descarga de Guardar y Copiar con el portapapeles real; la ventana abierta desde el panel (punto 6).
- **Punto 6 · resúmenes juntos y «Opciones de la página» abajo** (commit «0.4.9 · 6»; sin cambios del motor):
  - `vistas.js`:
    - herramienta nueva `resumenes` (tipo `propio`, que ahora recibe el perfil): `div.fila-resumenes` (`role="group"`, «Resumir la página») con dos botones de ≥ 44 px:
      - «📰 Resumen corto» con **`data-accion="resumir-pagina"`, la de siempre** (ajuste 3 del usuario), y debajo «Idea principal y …» según el perfil;
      - «📖 Resumen completo» con `data-accion="resumen-completo"` y «Todos los apartados, en una ventana».
    - Rejilla `auto-fit, minmax(130px, 1fr)`: en una fila a 320 y 420 px (si no caben, uno debajo del otro); icono junto al título y la explicación debajo, a todo el ancho.
    - Sustituye a `resumir-pagina` en `vistas.todas` y en las `destacadas` de LF, Dislexia y TDAH (`lib/config.js`; fuera de la huella).
  - `opcionesPagina()` = `section.opciones-pagina` con el título «Opciones de la página» + `anuncios()` + `opciones()`, al final del `main` en las 5 vistas (inicio: tras las tarjetas; Alto Contraste: tras «Deshacer / Restablecer»).
  - `sidepanel.js`:
    - `ACCIONES['resumen-completo']`: desde el resultado del corto, con el `tabId` de `origenResultado`; desde la herramienta, con la pestaña activa (si no es apta, aviso). Llama a `ClyarVentanas.abrirVentanaResumen(tabId)` y avisa en `#toast` (`aria-live`): «Resumen completo abierto en una ventana nueva»;
    - el resultado del corto de la página lleva «📖 Ver resumen completo» (`.ver-completo`);
    - `GUIAS` de LF (paso 2) y TDAH (paso 2) con los dos nombres nuevos.
  - `unit.js` 48/48:
    - `NOMBRES` con «Resumen corto» y «Resumen completo»; acción `resumen-completo` en la paridad; Dislexia destaca `resumenes`; Alto Contraste sin `resumen-completo`;
    - prueba nueva: «Opciones de la página» al final de las 5 vistas, con los anuncios y «Cuándo se aplica CLYAR» dentro y nada de herramientas ni Restablecer después; los dos resúmenes juntos y antes de «Más ayudas».
  - CDP `p6-panel.mjs`, 0 fallos:
    - inicio y los 4 perfiles a 320 y 420 px: «Opciones de la página» última, sin desborde, controles ≥ 24 px;
    - los dos resúmenes en una fila, de 91 a 151 px de alto; Alto Contraste sin resúmenes;
    - «📖 Resumen completo» abre la ventana con la pestaña activa y lo anuncia (`aria-live` polite); «📖 Ver resumen completo» desde el resultado no abre otra ventana: la abierta pasa a esa página, con TDAH plegable;
    - 0 errores en el panel y en el service worker.
    - Capturas `p6-<perfil>-<ancho>.png` en `capturas/` del scratchpad.
  - **No verificado**: el panel lateral real (se probó como ventana) y la ventana emergente sobre el panel en el Chrome del usuario.
- **Punto 7 · pruebas y medidas** (commit «0.4.9 · 7»; **`manifest.json` 0.4.9**, relevo de versiones por el `content.js` del punto 5; `ClyarConfig.version` 11 y huella nueva):
  - **Cambios que salieron de las medidas**:
    - `lib/calidad.js` → `NEGACIONES` ya no cuenta «no obstante» (es un conector adversativo). En el resumen completo del 32, «No obstante, el mismo día…» sin el conector salía como `negacion_perdida`. Prueba en `unit.js`: quitar «No obstante,» no es negación perdida; quitar un «no», sí.
    - `resumirCompleto`: con menos de `resumen.completo.minFrasesTexto` (12) frases devuelve `{ corto: true, motivo: 'pocas' }`. En esos textos (5-9 frases) el completo era la idea + 1 frase, más corto que el resumen corto (30-61 % del texto). La ventana dice: «Este texto tiene pocas frases: el «📰 Resumen corto» del panel ya recoge sus ideas.» (`motivo: 'corto'` es el «ya es corto» de siempre). También le pasa a `demo/articulo.html` (10 frases).
    - La ventana y el .html guardado dan las palabras en vez de los minutos cuando los minutos coinciden («72 palabras en lugar de 246.»; antes salía «1 min en lugar de 1 min»).
  - `tests/resumen.js` → `RESUMEN.md`:
    - columnas nuevas en el corto: «Citas o notas» y «Cortes en abreviatura» (idea o puntos que acaban en «Sr.», «art.», «p.» o una inicial sola). El código actual da 0 y 0 en los 3 perfiles; **la 0.4.6 de referencia da 5 cortes**, lo que prueba el arreglo del punto 2;
    - tabla nueva del resumen completo (solo el código actual), en los 3 perfiles: 5 textos resumidos y 29 «ya es corto» o «pocas»; apartados principales cubiertos 14/14; en orden 5/5; anáforas sin su anterior 0; palabras añadidas 0; graves 0; citas 0; cortes 0; longitud media 16,6 % (11,8-23,1); **en el 10-20 %, 4 de 5** (el 24, Wikipedia de 14 frases, queda en 23,1 %);
    - el resumen corto no cambia con el arreglo de `calidad.js`; la 0.4.6 de referencia pasa de 18 a 17 graves, porque el instrumento ya no cuenta «no obstante».
  - `RESULTADOS.md` regenerado: solo cambian «Problemas revisar()» (26 → 25 en LF, en la base y en el código actual, por el instrumento) y los tiempos.
  - `tests/REVISION_MANUAL.md` (nuevo): los 5 resúmenes completos (32, 33, 31, 26 y 24, perfil LF) con casillas del 1 al 5 para «Se entiende» y «Tiene todas las ideas». Lo puntúa el usuario. Se generó con `revision-manual.js` (scratchpad); no se regenera solo.
  - **Hallazgos sin cambiar**:
    - la idea del 26 («No debemos olvidar el enorme flujo de datos…») es floja: la elige el resumen corto, con las reglas de la 0.4.8;
    - en el 26, «estos indicadores» a mitad de frase remite a una frase que no entra;
    - en el 31, «Desde entonces no ha salido del once.» va justo después de la frase del debut (se entiende), pero no está entre las anáforas que se vigilan.
  - **CDP**:
    - `r-perf.mjs` (artículo de 5.000 palabras de la 0.4.5 y Wikipedia Courtois, 3 rondas): **0 tareas de más de 50 ms en la página** al pedir el resumen completo. En la ventana, una tarea de 198-245 ms (artículo) y 110-117 ms (Wikipedia), que es el cálculo, en su propio proceso, con «Resumiendo la página en tu equipo…» a la vista. Listo en 0,4-0,9 s; artículo de 25 → 4 min, Courtois de 14 → 2 min;
    - `r-ventana.mjs` y `p6-panel.mjs`: 0 fallos.
  - **Regresiones, todas sin fallos**: `unit.js` 48/48, `contrastes.js` y `colores.js` 13/13, `test-c` 67, `d-check` 38, `a-check` 19, `b-check` 14, `f-check f2,f3` 58, `b-origen` 12, `c-panel` 85, `p3-escenarios` 30, `p4-panel` 29, `w-check` 34. En los registros, algunos salen duplicados.
    - `test-igual.mjs` (modo `046F`) frente a la 0.4.8 (worktree temporal de 4fde85e): **21 casos, 1.533 elementos, 0 diferencias**, 0 errores. Worktree quitado.
  - **No verificado**: la voz, la descarga y el portapapeles de la ventana; el panel lateral real; nada en el Chrome del usuario.
- **Cierre** (commit «0.4.9 · cierre»; sin código): `docs/p3/flujos.md` (0.4.9, «Opciones de la página», apartado «Con la página entera (0.4.9)» con los mensajes de la ventana, líneas de código al día y «Comprobado … 0.4.9»), `autoevaluacion-heuristicas.md` («Qué cambió en la 0.4.9», H8 de «Cambiar ▾» desaparece, PROPUESTA nueva H6-T1 sin severidad: distinguir «📰 Resumen corto» de «📖 Resumen completo» y la ventana aparte; resumen por severidad 0.4.9: 4 de sev. 2, 11 de sev. 1, 3 sin decidir, 1 resuelta en parte, 3 desaparecen), `alcance-version.md` (0.4.9, commit de referencia «0.4.9 · cierre»), `usabilidad/plantilla-informe.md` y `reiniciar.md` (0.4.9), README (versión evaluada 0.4.9).
- **Comprobada por el usuario en su Chrome (09/12/2026)**. Arreglo final pedido (commit «0.4.9 · anáforas de tiempo y lugar»; `ClyarConfig.version` 12 y huella nueva; sin cambios en `content.js`, así que `manifest.json` sigue en 0.4.9):
  - `lib/resumen.js`: «Desde entonces…», «A partir de entonces…», «Entonces…», «Allí…», «Después de eso…» y «Tras eso…» al principio de frase cuentan como anáfora (`ANAFORA`), y en el resumen corto, como `REMITE`, entran con su frase anterior o no entran (antes, una anáfora podía entrar sola en el corto; «Su…», «Este…» siguen igual). «Aquel/Aquella…» ya contaba desde el punto 3.
  - Texto 31: «Desde entonces no ha salido del once.» abre párrafo y su frase anterior es la de la lesión (otro párrafo), no la del debut; en el resumen completo ya no sale (antes salía sola en su bloque). En un caso inventado de `unit.js` el corto metía «Desde entonces…» sin «En 2015…»; ahora van juntas (LF, Dislexia) o fuera (TDAH).
  - `unit.js` 49/49 (prueba nueva: 31 en los 3 perfiles, todo el corpus en el corto, caso inventado). `RESUMEN.md` idéntico; `RESULTADOS.md` solo cambia tiempos. CDP sin fallos: `r-ventana`, `p6-panel`, `p3-escenarios`, `w-check`, `b-origen`, `c-panel`; `contrastes.js` y `colores.js` 13/13.
  - Lo que el usuario vio fallar en su Chrome: **sin datos** (el punto 2 de su mensaje llegó con el texto de plantilla).
  - Ojo: en una pestaña con CLYAR ya cargado, la tarjeta del menú contextual usa el `lib/resumen.js` viejo hasta recargarla (la versión del manifest no cambia).

## Versión 0.4.8 (08/12/2026, `manifest.json` 0.4.8) · pendientes de la Fase 1 y fallos vistos en Wikipedia
- **Estado**: puntos 1, 2, 3, A, B y C, cierre, «ya es corto» y decisiones hechos (commits «0.4.8 · 1/2/3/A/B/C/cierre/ya es corto/decisiones»). Revisada por el usuario; **pendiente de su comprobación en Chrome**; sin tag `p3-evaluacion-2` hasta que lo diga.
- **Cierre** (commit «0.4.8 · cierre»; sin código): `docs/p3/flujos.md` (0.4.8, fila «Perfil: … Cambiar ▾», resultado arriba con «✕ Cerrar resultado», aviso de «Ir al texto» en otra página, líneas de `sidepanel.js` al día y apartado «Comprobado … 0.4.8»), `autoevaluacion-heuristicas.md` («Qué cambió en la 0.4.8», H8 nueva de severidad 1 propuesta: perfiles plegados tras «Cambiar ▾»; resumen por severidad 0.4.8: 4 de sev. 2, 12 de sev. 1, 2 sin decidir, 1 resuelta en parte, 2 desaparecen), `alcance-version.md` (0.4.8, commit de referencia «0.4.8 · cierre»), `usabilidad/plantilla-informe.md` y `reiniciar.md` (0.4.8), README (versión evaluada 0.4.8). Comprobado: `unit.js` 41/41 (0 palabras prohibidas y 0 datos personales), `contrastes.js` sin fallos, `colores.js` 13/13. Worktree temporal de la 0.4.7 quitado.
- **Decisiones del usuario tras el cierre (08/12/2026)**: OK a la 0.4.8 con 5 decisiones (abajo); `manifest.json` se queda en 0.4.8 (aún no la ha recargado); sin tag `p3-evaluacion-2`.
- **«Ya es corto» sin rótulos** (commit «0.4.8 · ya es corto»; `ClyarConfig.version` 7 y huella nueva; regresiones CDP sin fallos: `p3-escenarios` 30, `test-c` 67, `d-check` 38, `a-check` 19, `b-check` 14, `f-check f2,f3` 58, `c-panel` 85, `b-origen` 12, `p4-panel` 29; `contrastes.js` sin fallos, `colores.js` 13/13): en `lib/resumen.js` → `resumir()`, tras `puntuar()`, si las frases que no son rótulo (`esRotulo`: `esTitulo`, ≤ 5 palabras sin verbo o terminadas en «:») son ≤ puntos + 1 → `corto: true`. `n` no cambia (sigue saliendo del total de frases). Resultado: los textos 11 y 30 dan «Este texto ya es corto» en los 3 perfiles (antes 1 y 2 puntos incompletos también en LF y Dislexia); escenario 1: párrafo suelto → aviso, apartado entero → 3 puntos, igual que antes. `tests/RESUMEN.md`: resumidos 15 → 13, «ya es corto» 17 → 19; graves 0, palabras añadidas 0, conectores sueltos 0, idea repetida 0 (sin cambios); TDAH ≠ 3 puntos 2 → 0; > 30 palabras 2 → 0; «% en tope · otros» LF 61,1 → 73,3, Dislexia 50 → 60, TDAH 61,1 → 73,3; la cobertura media baja algo (LF 56,8 → 55,2) porque se mide sobre otros textos (la referencia de la 0.4.6 en esos mismos textos baja de 68,5 a 63,5). `tests/RESULTADOS.md` regenerado (los textos 11 y 30 se miden ahora con el original). `unit.js` 42/42 (prueba nueva: 3 frases reales + 3 rótulos → corto en los 3 perfiles; con 6 reales, no; textos 11 y 30 en TDAH → corto).
- **Decisiones 2-5 (08/12/2026)** (commit «0.4.8 · decisiones»; sin código):
  - **Compresión fase 2 (aposición y relativa final): se queda APAGADA** (`resumen.compresion.aposicion` y `relativaFinal` en `false`). No volver a proponer encenderla salvo que el usuario lo pida.
  - **Frase de los audiolibros** del escenario 1 (apartado «Préstamo digital», 36 palabras, sin cifras ni nombres): **se queda fuera del resumen**, como límite conocido (también en `docs/p3`: autoevaluación H1-T1, flujos y alcance).
  - **Regla de las 30 palabras con su excepción**: «ninguna frase de más de 30 palabras entra en el resumen, salvo cuando con ese límite no se llega al mínimo de puntos del perfil: entonces sube a 45 solo para los puntos (la idea no cambia)». Así en README, `docs/p3` y aquí.
  - **Severidad 1 confirmada** para «Cambiar ▾» (perfiles plegados; H8 de la autoevaluación y alcance).
- **Pedido del usuario** (08/12/2026): Parte 1 = Dislexia con «Resumir toda la página», techo ampliado a 45 si faltan puntos (T1), ejemplos de la compresión fase 2 sin encenderla. Parte 2 = A iconos con máscara invisibles en Wikipedia con el tema oscuro, B resumen de otra página que sigue en el panel, C panel más corto (fila «Perfil: … Cambiar ▾», resultados arriba con «✕ Cerrar resultado», anillo de «Pausar» solo con teclado). Plan aprobado con el boceto de C: `C:\Users\Administrador\.claude\plans\pasted-content-id-82b9-sesi-n-zazzy-patterson-of-137020c1-8313-471a-9fb3-e5f9f992ce84.md`. Ajustes del usuario: al elegir otro perfil la lista se pliega y el foco vuelve a «Cambiar»; las capturas de Wikipedia solo en el scratchpad; parar solo si el diagnóstico de A descarta la máscara. Sin tag `p3-evaluacion-2`.
- Scripts de esta sesión en `%LOCALAPPDATA%\Temp\claude\s\963770597363\scratchpad\` (copias de los de la 0.4.6 y 0.4.7 con las rutas al día).
- **Punto 1 · Dislexia** (commit «0.4.8 · 1»): `vistas.orden.dislexia.destacadas` = escuchar, resumir selección, **resumir toda la página**, simplificar selección, palabras difíciles (5, como LF; «Más ayudas» 7). `unit.js` comprueba 5 destacadas y que «Resumir toda la página» va antes de «Más ayudas». Comprobado: `unit.js` 39/39; `p4-panel.mjs` 0 fallos (3 perfiles a 320 y 420 px, sin desborde, capturas `p1-*.png` en el scratchpad).
- **Punto 2 · techo ampliado** (commit «0.4.8 · 2»; `ClyarConfig.version` 6 y huella nueva): `resumen.techoAmpliado: 45`. En `lib/resumen.js` → `resumir()`, si con el techo de 30 salen menos puntos que `min` del perfil, los puntos se vuelven a elegir con candidatas de hasta 45 palabras; **la idea no cambia** (se eligió con 30). Nada más cambia (misma penalización por longitud).
  - Escenario 1, apartado «Préstamo digital» entero: de 2 puntos + nota «frases muy largas» a **3 puntos en LF, Dislexia y TDAH, sin nota**: entran 2 de las 3 frases de los cambios (33 y 44 palabras) y la del 1 de febrero (30). **La tercera (audiolibros, 36) sigue fuera**: no tiene cifras ni nombres y vale menos (TextRank 0,52 frente a 0,45 + entidad); quitar la penalización por longitud en el modo ampliado no la mete (probado y descartado).
  - **TDAH en los textos 11 y 30 sigue con menos de 3 puntos** (11: 1 → 1, ahora con la de 37 palabras; 30: 2 → 2): tras quitar los rótulos («Artículo 1.», «Objeto de la ley.», «…tiene por objeto:») solo les quedan 3 frases reales (una de 51 palabras en el 11), y una es la idea. **No es posible de forma extractiva**. (Resuelto con «ya es corto» sin rótulos, decisión del usuario del 08/12/2026: los dos dan el aviso.)
  - `tests/RESUMEN.md` frente a la 0.4.7 (LF / Dislexia / TDAH): puntos 3,0/3,0/2,7 → 3,1/3,1/2,8; cobertura sin datos 50,5/52,3/45,9 → 56,8/58,6/52,3 (mejor; el texto 30 sale de «peor que la 0.4.6»); con datos igual; noticias en tope y Wikipedia igual; **peor**: «% en tope · otros» 68,8/56,3/68,8 → 61,1/50,0/61,1 y «> 30 palabras» 0 → 2 en cada perfil (las de 37 palabras de los textos 11 y 30); graves 0, palabras añadidas 0, idea repetida 0, conectores sueltos 0.
  - `unit.js` 40/40 (prueba nueva: con techo de 30 faltan puntos → con 45 hay 3, alguno > 30, ninguno > 45, misma idea; con puntos suficientes, mismo resultado con y sin techo ampliado). `docs/p3`: la PROPUESTA de T1 sobre las frases largas pasa a «Resuelta en la 0.4.8 (en parte)»; la de «Este texto ya es corto» con un solo párrafo sigue sin decidir.
- **Punto 3 · `tests/EJEMPLOS_COMPRESION2.md`** (commit «0.4.8 · 3»; sin código): las 8 frases del corpus que cambian con la fase 2 (1 aposición, 7 relativa final; ninguna mueve datos), qué se pierde en cada una (en la 3 cómo pedir cita y en la 5 parte de una definición) y el efecto en el resumen (solo LF noticias 4/5 → 5/5). **Siguen apagadas**; decide el usuario.
- **A · iconos con máscara** (commit «0.4.8 · A»):
  - **Diagnóstico con CDP en la Wikipedia real** (`a-diag-wiki.mjs`, capturas `capturas/a-wiki-antes.png`, `a-wiki-tema.png` y `a-wiki-despues.png` solo en el scratchpad): hipótesis **confirmada**. Los 10 iconos visibles de la cabecera (menú, lupa, 5 flechas, idiomas, marcador, tres puntos) son `span.vector-icon` / `.cdx-text-input__icon` vacíos con `mask-image` en el propio elemento; su color es el `background-color` (`rgb(64,66,68)`, `#36c` en idiomas). Con LF + personalización oscura, la regla general del tema les ponía `--clyar-superficie` (`rgb(15,23,42)`, igual que el fondo: 1:1) y solo quedaba el borde del botón.
  - Arreglo (`content.js`): `marcarIconosMascara(raiz)` marca con `.clyar-icono-mascara` los elementos vacíos (sin hijos ni texto, no `svg/img/…`, ≤ 64×64, fuera de `.clyar-ui/.clyar-capa/.clyar-medio`) cuyo `maskImage`/`webkitMaskImage` ≠ `none`. Se llama en `enEspera` al poner el tema (como `marcarLogos`) y con los nodos nuevos de `vigilarMedios`; `desmarcarMedios` la quita. La clase entra en `noPintar` y en las excepciones de `.clyar-pasante`, y `html.clyar-contraste body .clyar-icono-mascara:not(#clyar-nunca) { background-color: var(--clyar-texto) }`. Interruptor `lib/config.js` → `estilos.iconosMascara: true` (fuera de la huella). Las máscaras en `::before` ya se veían (toman `currentColor`, que el tema pone): se dejan.
  - **Arreglo previo encontrado al comprobar** (fallo de la 0.4.3, también en la 0.4.7, comprobado con un worktree de `93df93a`): en Wikipedia, desactivar dejaba reescrito el `style` de las celdas de la ficha con `font-size` en línea («text-align:left;font-size: 92%; width: 37%;;» → otro orden). `soltarEstilo` comparaba `cssText` con el orden incluido; ahora compara las declaraciones sin orden. Con eso, aplicar + desactivar en Wikipedia deja el DOM idéntico.
  - Caso nuevo `#iconos-mascara` en `demo/estilos-test.html`: `#icono-mascara` (menú), `#icono-lupa`, `#icono-idiomas` (azul, dentro de un enlace) y `#icono-antes` (máscara en `::before`, control).
  - Comprobado (`a-iconos.mjs`, 0 fallos): sin CLYAR los 4 iconos ≥ 3:1; los 8 temas de Alto Contraste y LF + oscuro: los 3 marcados y peor contraste 13,6-21:1; desactivar → DOM idéntico; Wikipedia LF + oscuro/claro/amarillo: 10 iconos marcados, 16,3-17,7:1; desactivar → DOM idéntico **sin contar los espacios entre etiquetas y el orden de las clases de `<html>`** (Wikipedia recoloca sus menús fijables y reordena sus propias clases cuando la letra cambia la maquetación; aplicar + desactivar sin cambio de maquetación da el DOM exacto: `a-wiki-dom.mjs`). Coste del barrido en Wikipedia (4.290 elementos, 33 con máscara): 4,6-7,3 ms con los estilos calculados; 15-18 ms la primera vez, que incluye el cálculo de estilos de la página.
  - Regresiones: `test-igual.mjs` frente a la 0.4.7 (worktree temporal con la demo nueva): **21 casos, 1533 elementos, solo difieren los 3 iconos de `#iconos-mascara`** en los 4 temas de la prueba (fondo y color de borde); `a-check` 19, `b-check` 14, `test-c` 67, `d-check` 38, `f-check f2,f3` 58, todos sin fallos; `unit.js` 40/40, `contrastes.js` sin fallos, `colores.js` 13/13.
- **B · resultado ligado a su página** (commit «0.4.8 · B»):
  - **Diagnóstico** (`b-diag.mjs`, código de la 0.4.7): el resultado solo vivía en el DOM del panel (`#resultado`); nada guardaba de qué pestaña o dirección salía, `tabs.onActivated`/`onUpdated` no lo tocaban y `ir-parte` mandaba `irAParrafo` a la pestaña activa del momento. Reproducido: resumen de `demo/articulo.html` → la misma pestaña navega a `escenario-1.html` → el resumen sigue a la vista y «Ir al texto» actúa sobre la página nueva. El caché del motor no influye (la clave lleva el hash del texto). El «Merino» que vio el usuario en Courtois salió así (de otra pestaña o de la misma antes de navegar).
  - Arreglo (`sidepanel.js`): `origenResultado = { tabId, url sin «#», titulo (≤ 60 caracteres) }` (`origenActual()`) en resumen de página y de selección, simplificar selección y «Dividir en partes»; títulos «Resumen de «título»», «Resumen de tu selección en «título»», «Lectura Fácil de tu selección en «título»», «Partes de «título»». `comprobarOrigen()` en `tabs.onActivated` (oculta si la activa no es el origen; lo enseña al volver); `tabs.onUpdated` con `info.url` distinta (sin ancla) en la pestaña de origen → `borrarResultado()`. `ir-parte` comprueba el origen y, si no coincide, avisa «Este resultado es de otra página («título»).» sin enviar nada. «Cerrar» borra el resultado (no vuelve). `montarVista` pone el origen a `null`. Los mensajes de error («Primero selecciona…») no llevan origen.
  - Enganche de prueba nuevo: `?ventana=<id>` en la URL del panel = pestaña activa de esa ventana (como el panel real); `?pestana=` sigue igual.
  - Comprobado (`b-origen.mjs`, 12/12, panel en su propia ventana siguiendo la ventana de las demos): título con la página; B activa → oculto; «Ir al texto» con B activa no carga CLYAR en B ni la marca y avisa; vuelta a A → visible y «Ir al texto» hace el destello en A; ancla `#` → sigue; navegación de A → borrado; cerrado → no vuelve; selección con su página y oculta en B; 0 errores. Regresiones: `test-c` 67, `p3-escenarios` 30 (adaptado al título nuevo de T1), `p4-panel` 29, `f-check f2,f3` 58, sin fallos.
- **C · panel más corto** (commit «0.4.8 · C»; **`manifest.json` 0.4.8**: relevo de versiones por el `content.js` de A). Boceto aprobado por el usuario con el plan.
  - `vistas.js`: con perfil activo, `perfiles(actual)` = fila `.perfil-fila` («Perfil:» + icono + nombre en `p#t-perfil`) + `button#perfil-cambiar` (`data-accion="perfil-cambiar"`, `aria-expanded`, `aria-controls="perfiles-lista"`, «Cambiar ▾/▴», 44 px) + `#perfiles-lista` oculta con el `radiogroup` de siempre (`tarjetasPerfil`). Sin perfil, igual que antes. Orden: perfil → guía → resultado → (tarjeta de Dislexia / «🎯 Tu lectura») → herramientas → «Sin anuncios» → «Cuándo se aplica CLYAR»; Alto Contraste: anuncios y opciones tras «Deshacer / Restablecer». Resultado: `h2#resultado-titulo` (`tabindex="-1"`) + «✕ Cerrar resultado» (`data-accion="res-cerrar"`, 44 px) en la cabecera; `aria-live` pasa del `section` al cuerpo; pie del resultado con «Copiar» y «🔊 Escuchar».
  - `sidepanel.js`: `mostrarListaPerfiles(abrir)` (foco a la tarjeta activa al abrir; a «Cambiar» al cerrar), Escape la pliega; `elegirPerfil` deja el foco en `#perfil-cambiar` (lista plegada, ajuste del usuario); `abrirResultado` guarda el botón que lo pidió, `scrollIntoView({ block: 'start' })` (sin animación con `prefers-reduced-motion`) y foco al título; «Cerrar» devuelve el foco a ese botón. Modo de entrada en `html[data-modo]` (`pointerdown` → `raton`, `keydown` → `teclado`).
  - **«Pausar» con doble borde: no se reprodujo** en Chrome for Testing (`c-foco.mjs`: clic, y tecla + clic): tras un clic `#activo` no cumple `:focus-visible` y no pinta contorno. El doble borde es el borde de 2 px + el `outline` de 3 px de `:focus-visible`; en el panel lateral real Chrome puede dar ese foco por visible. Arreglo defensivo: `html[data-modo="raton"] .btn-activo:focus-visible { outline: none }`; con Tab sí hay anillo. **Pendiente de ver en el Chrome del usuario.**
  - Comprobado (`c-panel.mjs`, 85/85): LF, Dislexia, TDAH y Alto Contraste a 320 y 420 px: fila «Perfil: …», lista plegada (0 tarjetas a la vista), sin desborde, controles ≥ 24 px, «Cambiar» y «Pausar» ≥ 44 px, anuncios y opciones al final; con teclado: Enter en «Cambiar» abre y lleva el foco a la tarjeta activa con anillo visible, Escape pliega y vuelve a «Cambiar»; resumen arriba de las herramientas, desplazado justo bajo la cabecera, foco en el título, Tab a «✕ Cerrar resultado» (≥ 44 px, anillo visible), cerrar devuelve el foco a «Resumir toda la página»; elegir otro perfil con el ratón pliega la lista y deja el foco en «Cambiar»; clic en «Pausar» sin anillo y con Mayús+Tab con anillo de 3 px. Capturas `c-<perfil>-<ancho>.png` y `c-lectura-420-resultado.png` en el scratchpad. Alto (420 px, guía saltada, `c-alto.mjs`): primera herramienta LF 405 → 173 px, Dislexia 618 → 347, TDAH 580 → 344; primera sección de Alto Contraste 465 → 220; alto total LF 941 → 900, Dislexia 2427 → 2355, TDAH 1059 → 935, AC 2569 → 2446.
  - Regresiones: `unit.js` 41/41 (prueba nueva de la estructura), `test-c` 67, `d-check` 38, `f-check f2,f3` 58, `p3-escenarios` 30, `p4-panel` 29, `b-origen` 12, todos sin fallos. Las pruebas antiguas no necesitaron cambios de ids (pulsan las tarjetas de perfil por código, aunque estén plegadas).
  - Ojo para las pruebas: en Git Bash `pgrep` no ve los `node.exe` de Windows; para esperar a pruebas en paralelo, usar `Get-CimInstance Win32_Process` desde PowerShell.

## Versión 0.4.7 (08/12/2026, `manifest.json` 0.4.7) · resumen extractivo por perfil y paridad del panel
- **Pedido del usuario** (08/12/2026): resúmenes consistentes y las mismas funciones en Lectura Fácil, Dislexia y Foco TDAH. Regla: **solo resumen extractivo** (sin frases nuevas, sin modelos, 100 % local). Fase 1 = 0.4.7 en `main`; Fase 2 = Etapa 3 (0.5.0, rama `etapa-3`, **no empezar sin su OK**); Fase 3 = solo propuestas (sin Bionic Reading).
- Plan aprobado (con el diagnóstico del Paso 0 y los 5 ajustes del usuario): `C:UsersAdministrador.claudeplanspasted-content-id-77d6-sesi-n-generic-kettle-of-be6a09fa-394e-4e48-9546-fed5d96b80ae.md`.
- **Paso 0 · diagnóstico** (Node con el corpus y CDP con `getPageData` real en `demo/articulo.html` y marca.com, sin cambiar código):
  - (a) `lib/motor.js:18` descarta las opciones: el perfil no cuenta y TDAH «Resumen en 3 puntos» da hasta 7 (misma acción `resumir-pagina` que LF).
  - (b) la idea es la frase mejor puntuada, fuera del MMR, y se repite como punto en 31 de 31 textos; `acortar` rompe comillas.
  - (c) puntos de 23-70 palabras (91 % > 18); `partirFrase` actúa a partir de 23.
  - (d) `DEPENDIENTES` sin porque/pues/ya que…: cierto en el código, sin casos en el corpus de 30. Matiz: «Aunque/Porque/Ya que X, Y» al principio es una frase completa; solo depende si no trae principal tras la coma.
  - (e) posición fija (+0,2 frase 1, +0,1 frases 2-3), densidad de datos que premia `li` sin verbo (idea de la demo: el podio), raíz de 5 letras.
  - (f) `getPageData`: no entran pies de foto ni firmas; **sí** titulares de enlaces relacionados (marca.com: «Ideas. …», «Ofertas. …», otros titulares) y un resto de subtítulo «: AliExpress…».
  - (g, nuevo) los párrafos se unen con `
` y `frases()` los pega: en marca.com la idea son dos párrafos pegados.
  - (h, nuevo) **el resumen no era extractivo**: los puntos pasaban por `simplificar()` (diccionario y «Así,/Además,» añadidos) en 8 de 30 textos.
- **Decisiones del usuario (08/12/2026)**:
  - la 0.4.7 va **antes** de las sesiones con usuarios: al final, `docs/p3` al día (T1 y T2) y el tag `p3-evaluacion-2` **sobre la 0.4.7** tras su comprobación en Chrome;
  - **extractivo puro**: idea y puntos sin `simplificar()`; solo frase original + borrados seguros;
  - filtro simple de enlaces en la 0.4.7 (solo para resumir): bloques ≥ 80 % enlace, bloques que empiezan por «:» y rótulos «Ideas.», «Ofertas.» seguidos de enlace;
  - reportaje ficticio en el corpus (`31_reportaje_futbolista.txt`); la frase de Merino solo como caso de `unit.js`;
  - texto con ≤ max+1 frases → aviso «Este texto ya es corto» sin resumen (TDAH con < 3 frases, igual);
  - la selección penaliza la longitud y hay un **techo de 30 palabras**; el «≥ 90 % dentro del tope» se mide en noticias y reportajes (Wikipedia aparte);
  - Dislexia: desempate solo por sílabas (`ClyarNLP`), **sin listas nuevas** (una lista de frecuencias, solo si él la aprueba);
  - compresión por fases: paréntesis e inciso inicial primero y medir; aposición y relativa final solo si hacen falta, enseñando ejemplos antes;
  - **boceto de los 3 paneles antes de programar la paridad**.
- **Punto 0 · corpus y línea base** (commit «0.4.7 · 0»; sin cambios de la extensión):
  - `tests/corpus/31_reportaje_futbolista.txt` (810 palabras, 44 frases, nombres ficticios) y su fila en `FUENTES.md`; `corpus.js` y `RESULTADOS.md` regenerados.
  - `tests/baseline/mock-0.4.6.js`: copia literal de `lib/mock.js` de `f4d70cf`.
  - `tests/resumen.js` → `tests/RESUMEN.md`: criterios por perfil frente a la 0.4.6, con el instrumento fijo (entidades de la 0.4.6, `nlp.js`, `calidad.js`). `revisar()` se aplica a cada punto frente a su trozo del original (1-3 frases seguidas), porque un resumen deja fuera por definición datos y negaciones de lo que no elige; un dato que falta no cuenta si está en «Datos importantes».
  - **Línea base 0.4.6** (igual en los 3 perfiles): 31 textos resumidos, 2,4 puntos de media, idea repetida 31/31, conectores sueltos 0, puntos dentro del tope en noticias 3,7 % (Wikipedia 4,8 %, Dislexia 9,5 %; otros 18,5 %), 40 por encima de 30 palabras, cobertura 74,3 %, 13 graves, 36 palabras añadidas, TDAH ≠ 3 puntos en 29.
- **Punto 1 · motor por perfil** (commit «0.4.7 · 1»; `ClyarConfig.version` 2 y huella nueva):
  - `lib/resumen.js` (`ClyarResumen.resumir(entrada, { perfil })`) es el resumen nuevo; `motor.resumir` lo usa y pasa las opciones. `Mock.resumirCompleto` **no cambia**: lo siguen usando `ideaPrincipal` (idea clave de la página simplificada) y el esquema, que no son el resumen (decisión de Claude: así no cambian; mismo nombre de la API del motor).
  - `lib/config.js` → `resumen`: perfiles (`lectura` 3-5/18, `dislexia` 3-5/20 + desempate por sílabas, `tdah` 3/18), `proporcion` 0,3 y `techo` 30. Sin perfil = `lectura`.
  - Párrafos separados (array o un párrafo por línea, `ClyarNLP.frases` por párrafo); extractivo puro (solo se quita el conector inicial «Además,/Sin embargo,…» y se pone mayúscula y punto); fuera las frases de más de 30 palabras y las preguntas; penalización por longitud sobre el tope del perfil y por «sin verbo»; MMR elige idea + puntos juntos; la idea es la de más valor con verbo seguro que no remite a la anterior, y si no hay, la del primer párrafo (entradilla); conectores que necesitan la anterior: con ella si cabe (hasta `max` + 1), si no fuera; «Este texto ya es corto» (`corto: true`) si frases ≤ puntos + 1. Resultado con `origen` (párrafo de la idea y de cada punto).
  - Se cargan `lib/nlp.js` y `lib/resumen.js` en la página (`ARCHIVOS_JS`), el service worker y el panel. Panel, tarjeta del menú contextual: aviso de texto corto. Visor: «Idea principal» (antes «Idea clave (Lectura Fácil)», ya no es Lectura Fácil).
  - `tests/evaluar.js` mide ya el resumen por perfil (Lectura Fácil; con «ya es corto» mide el original). `tests/unit.js` carga los módulos nuevos; `ARCHIVOS_MOTOR` incluye `resumen.js` y `nlp.js`.
- **Punto 2 · «Ir al texto» y filtro de enlaces** (commit «0.4.7 · 2»; `ClyarConfig.version` 3):
  - `content.js` → `esBloqueDeEnlaces(p, texto)`: `getPageData` marca `enlaces: true` en los bloques con ≥ 80 % de texto enlazado, los que empiezan por «:» y los rótulos de una palabra con punto («Ideas.», «Ofertas.») que llevan un enlace. Solo el resumen los deja fuera (`textosParaResumir` del panel y `crearEntrada`); simplificar, esquema, etc. siguen igual.
  - Panel: el resumen de la página pasa un array de párrafos; la idea y cada punto llevan «Ir al texto ›» (`data-accion="ir-parte"`, el de «Ver partes del texto»; `aria-label` «Ir al texto de este punto en la página»), con el índice del párrafo en la página.
  - `lib/resumen.js`: fuera también las frases escritas casi enteras en mayúsculas (en marca.com la idea salía «APLICA EL CUPÓN MARCAES68 Y SALE 355 EUROS.»: cada palabra contaba como sigla).
  - Comprobado con CDP (`p2-panel.mjs`, scratchpad de la sesión del 08/12/2026: `%LOCALAPPDATA%\Temp\claude\s\109613812384\scratchpad\`): demo 0 bloques marcados, TDAH 3 puntos, idea = entradilla, 4 botones «Ir al texto» y destello en la página; marca.com 13 bloques marcados (los 3 del principio, 2 titulares de otra noticia al final y 8 «Puedes comprarlo aquí…»), 0 errores del service worker.
- **Punto 3 · compresión por borrado seguro** (commit «0.4.7 · 3»; `ClyarConfig.version` 4 y huella nueva):
  - `lib/resumen.js` → `comprimir(frase)`: fase 1 **encendida** (`resumen.compresion.parentesis` y `incisoInicial`): paréntesis sin negación (≤ 4 palabras con cifra o mayúscula → dato entero a «Datos importantes»; si no, sus entidades) e inciso inicial de participio/adjetivo hasta la coma previa al sujeto (el resto debe tener verbo seguro). Nunca negaciones ni cifras sin pasarlas a datos; si `ClyarCalidad.revisar` da un grave (salvo datos movidos a «Datos»), se queda la original. La selección puntúa la frase ya comprimida.
  - Fase 2 **programada y APAGADA** (`aposicion`, `relativaFinal`: `false`; **el 08/12/2026 el usuario decidió dejarla apagada**, tras ver `tests/EJEMPLOS_COMPRESION2.md`). Antes: apagada hasta que el usuario viera los ejemplos (8 frases del corpus cambian; con ella LF noticias pasa de 4/5 a 5/5 dentro del tope). La aposición solo quita descripciones en minúscula tras un nombre (no «Así, por ejemplo,», no un nombre de persona) y deja la coma tras un complemento inicial («Según la concejala de Hacienda, Marta Ruiz, la medida…»).
  - Idea: se elige antes del MMR, sin la penalización de longitud, fuera los `li` (`lista: true` desde `getPageData`) y los rótulos (`esTitulo`, ≤ 5 palabras sin verbo, terminados en «:»); verbo de la oración principal (sin la relativa final). `incompleto: true` si hay menos puntos de los pedidos (frases de más de 30 palabras); el panel lo explica.
  - Medido (`tests/RESUMEN.md`, 32 textos con la demo): 15 resumidos y 17 «ya es corto»; idea repetida 0 (0.4.6: 32), conectores sueltos 0, > 30 palabras 0 (41), graves 0 (13), palabras añadidas 0 (46); TDAH ≠ 3 en 2 (textos 11 y 30, frases largas); dentro del tope en noticias y reportajes LF 75 % / Dislexia 62,5 % / TDAH 83,3 % (**no llega al 90 %**), Wikipedia 66,7-76,2 %; cobertura de cifras y nombres con «Datos importantes» 88-92 % frente al 97,3 % de la 0.4.6 (**peor**: la 0.4.6 metía frases de 40-70 palabras).
- **Punto 4 · paridad del panel** (commit «0.4.7 · 4»; `ClyarConfig.version` 5 por «ni» como negación en la compresión). El usuario pidió el 08/12/2026 «hacer todos los pasos posibles y luego vemos qué cambiar»: **el boceto no se le enseñó antes de programar**; se le enseña en el informe final para que pida cambios.
  - `sidepanel/vistas.js`: núcleo común `HERRAMIENTAS` (12: `resumir-seleccion`, `resumir-pagina`, `partes`, `simplificar-seleccion`, `simplificar-pagina`, `palabras`, `resaltar`, `comparar`, `escuchar`, `pictogramas`, `archivos`, `guardar`; mismas acciones `data-accion` que antes) + `personalizar()` («Personalizar la lectura», igual en los 3) + «Más ayudas» plegado con el resto. Ids `lf-|dx-|td-` + nombre (`lf-escuchar`, `td-pictogramas`, `dx-personalizar`, `td-mas`…): **los scripts de CDP antiguos que usaban `lf-6`, `lf-10`, `td-voz`, `dx-texto`… hay que adaptarlos**. Se conservan la tarjeta de chips de Dislexia y «🎯 Tu lectura» de TDAH. «Resumir toda la página» lleva «Idea principal y N puntos» sacado de `resumen.perfiles`.
  - `lib/config.js` → `vistas` (`todas`, `orden.<perfil>.destacadas`, `personalizarAbierto`), **fuera de la huella** (`unit.js` borra `vistas`). LF: simplificar página y selección, resumir selección y página, palabras difíciles; Dislexia: escuchar (abierto), resumir y simplificar selección, palabras difíciles, con «Personalizar la lectura» abierto; TDAH: resumir página, dividir en partes, resumir y simplificar selección.
  - Guías (`GUIAS` de `sidepanel.js`) al día («Más ayudas», «Personalizar la lectura», «Resumir toda la página (idea principal y 3 puntos)»).
  - Comprobado: `unit.js` 39/39 (Merino, paréntesis con cifra, 4 frases que no se tocan, paridad de controles y nombres, destacada de cada perfil, Alto Contraste sin herramientas de texto); CDP `p4-panel.mjs` (scratchpad de la sesión del 08/12/2026) 0 fallos: 3 perfiles a 320 y 420 px sin desborde ni controles < 24 px, mismas acciones y ajustes, resumen de la demo con 3 puntos (LF y Dislexia también 3: la demo tiene 10 frases), idea no repetida, «Simplificar página» ↔ «↺ Quitar simplificación» en la fila, 0 errores del service worker.
- **Punto 5 · pruebas, P3 y versión** (commit «0.4.7 · 5»; **`manifest.json` 0.4.7**):
  - `content.js` → `desactivar()` borra también `ClyarNLP`, `ClyarCalidad` y `ClyarResumen` (lo encontró `f-check.mjs`: quedaban en el mundo aislado al desactivar).
  - Regresiones: `unit.js` 39/39, `contrastes.js` sin fallos, `colores.js` 13/13; CDP: `test-c` 67/67, `a-check` 19/19, `b-check` 14/14, `d-check`, `f-check f2,f3` y `p3-escenarios` adaptados a los ids nuevos (copias en el scratchpad del 08/12/2026) con 0 fallos; `test-igual.mjs` (modo `046F`) frente a `igual-F.json` (0.4.6): **21 casos, 1463 elementos, 0 diferencias**.
  - `docs/p3`: `flujos.md` (0.4.7, caminos nuevos de T1 y T2, mensajes «ya es corto» y «frases muy largas», líneas de código al día), `autoevaluacion-heuristicas.md` («Qué cambió en la 0.4.7», 2 PROPUESTAS nuevas de T1 sin severidad, H6-T2 y H8-T1 al día), `alcance-version.md`; `usabilidad/plantilla-informe.md` y `reiniciar.md` con 0.4.7.
  - **Hallazgo T1 (para decidir el usuario)**: en `demo/usabilidad/escenario-1.html`, un solo párrafo de «Préstamo digital» (4 frases) da «Este texto ya es corto»; el apartado entero da resumen incompleto: las 3 frases de los cambios (33-44 palabras) pasan del techo de 30 y quedan fuera (solo sus cifras, en «Datos importantes»).
  - **No verificado**: nada en el Chrome del usuario; marca.com con el panel nuevo (solo la demo); Dislexia con «Personalizar la lectura» abierto se ve en captura pero no se midió.
  - **Ojo**: las noticias del corpus tienen 3-4 frases; con el aviso «Este texto ya es corto» quedarán sin resumen y el criterio de noticias se medirá casi solo con el reportaje (y la demo por CDP).

## Versión 0.4.6 (en curso, 03/12/2026) · cambios de interfaz (capitular, B, C, D, F) y documentación P3 (E)
- **Nombres** (decisión del usuario, 03/12/2026): «capitular» = el problema de la letra grande de Marca (antes «punto A»; su commit se llama «0.4.6 · A» y no se reescribe); «test-a» = la prueba de la Etapa 1 (`test-a.mjs`, inyección a petición de la 0.4.4).
- **Pedido del usuario** (03/12/2026):
  - capitular (punto A): letra capitular que no se ve en Marca;
  - B: pantallas pequeñas;
  - C: cabecera mínima;
  - D: nada se marca ni se analiza solo;
  - E: actualizar la P3 y proponer el tag `p3-evaluacion-2`, sin mover los anteriores.

  Plan de B y C: `C:\Users\Administrador\.claude\plans\quiero-que-desarrolles-el-lively-toucan-of-75b59292-72cd-4e85-9ceb-f7e166577cee.md`.
- **Orden acordado**: C → B → capitular (diagnóstico con evidencias y luego arreglo) → D → F → E. Cada uno con su plan y el OK del usuario.
- **C · cabecera mínima** (commit «0.4.6 · C»):
  - Contenido: solo el logo y `<button id="activo" data-accion="activo">`.
  - Etiqueta cambiante, **sin `aria-pressed`** (decisión del usuario: se anunciaría «Pausar, pulsado»). El `aria-label` coincide con lo visible:
    - «▶ Activar» → «Activar CLYAR en esta pestaña»;
    - «⏸ Pausar» → «Pausar CLYAR en esta pestaña»;
    - «— No disponible» (desactivado) → «No disponible: CLYAR no se puede usar en esta página».
  - `data-estado` = `lista | aplicada | no-apta`; 44×44 px como mínimo. El manejador es `ACCIONES.activo` → `cambiarActivo(!estado.aplicada)` (lee el estado del service worker en ese momento).
  - **«🔒 En tu equipo»** pasa al pie (`pieInfo()` de `vistas.js`, mismo `id`, `role` y `aria-label`) en las 5 vistas. TDAH no tenía `pieInfo` y ahora lo lleva.
  - **Voz**: apartado «🔊 Escuchar la página» (velocidad + Reproducir con `data-voz`) en Lectura Fácil (`lf-10`, ahora «10 opciones») y en TDAH (`td-voz`). Dislexia ya tenía el lector destacado. **Alto Contraste sin voz ni pictogramas** en el panel (vista solo visual; los pictogramas siguen en el menú contextual).
  - Fuera: `#btn-voz-cab`, el botón de Pictogramas de la cabecera, `#activo-txt`, `.cab-der` y `.switch-activo`.
  - Comprobado con CDP (`test-c.mjs`, 67 OK), en las 5 vistas a 320 y 420 px: cabecera = logo + botón (61-63 px de alto), contraste del botón 10,4-17,9:1, alternar aplicar/quitar con el punto del icono, el foco se queda en el botón, «En tu equipo» una vez y en el pie, sin desborde, la voz arranca desde el apartado nuevo, botón desactivado en una página no apta y 0 errores. Unit 34/34.
  - **Pendiente para E** (hecho en E): `docs/p3/flujos.md` y `autoevaluacion-heuristicas.md` describían la cabecera de la 0.4.5 y, tras D, la simplificación automática de Lectura Fácil (T2) y los contadores que se calculaban solos.
- **Capitular** (commit «0.4.6 · A»; OK del usuario a los puntos 1 y 2 el 03/12/2026). Diagnóstico debajo.
  - **Arreglo** (`content.js`):
    1. **Regla base del tema**: `html.clyar-contraste body :not(.clyar-sin-tema):not(#clyar-nunca)::first-letter, …::first-line { color: inherit !important; -webkit-text-fill-color: currentcolor !important; }`. No toca el tamaño ni el `float`.
    2. **Matiz**:
       - `fotoColores()` → `leerCapitulares()` lee `getComputedStyle(e, '::first-letter').color` de los bloques `CW_CAPITULAR` (`p, li, blockquote, dd, dt, figcaption, h1-h6`) antes de escribir la hoja del tema, y lo guarda en `capitularOriginal` (WeakMap; `null` si coincide con el del elemento).
       - `iniciarColoresWeb` los vigila. `procesarColores` ajusta los cromáticos con `ClyarColores.ajustar` a 3:1 (texto grande) → `--clyar-cw-fl` + `.clyar-cw-fl` (regla después de la base, con la misma especificidad).
       - Negros y grises toman el texto del tema. Con «Adaptar colores» apagado, solo se aplica la regla base.
  - **Casos en `demo/estilos-test.html`** (sección `#capitulares`): `#capitular-negra` (patrón de Marca, con `span`), `#capitular-roja` (`#c00`), `#capitular-degradado` (`background-clip:text`) y `#primera-linea` (`::first-line`).
  - **Comprobado** (`a-check.mjs`, 19 OK):
    - los 8 temas, 4 paletas más, «Adaptar colores» apagado y Lectura Fácil con y sin personalización;
    - capitulares ≥ 3:1 (la negra, 13,6-21:1) y `::first-line` ≥ 4,5:1;
    - la roja con Δmatiz 0°;
    - `float` y proporción del tamaño como en la web;
    - DOM idéntico al desactivar;
    - marca.com: oscuro 16,3:1 y negro y amarillo 17,2:1, sin restos al desactivar.

    `test-igual.mjs` (21 casos, misma demo, frente a `09694b6`): 0 diferencias. Coste en marca.com: la foto de colores pasa de 9-13 a 13,5-14 ms, una sola vez al poner el tema.
  - **Límites conocidos**:
    - una capitular que aparece **después** de poner el tema (carga diferida) toma el color del texto del tema, sin conservar su matiz;
    - una capitular hecha con **imagen** solo se cubre si entra en la placa de logos (12×8 a 320×120);
    - `::before`/`::after` con color propio siguen sin ajustarse.
- **Capitular · diagnóstico (03/12/2026)**
  - Caso: artículo de marca.com «Aunque el Black Friday…» (el de la cafetera; `/regalos-promociones/2026/11/30/6b0d604822601d1e218b4592.html`): `<p class="ue-c-article--first-letter-highlighted"><span class="capital-letter">A</span>unque…`.
  - El artículo «En el minuto 90…» que el usuario citó no tiene dirección guardada: la capitular se midió solo en el de la cafetera y **ese queda sin medir**.
  - **Causa**: la regla de Marca `.ue-l-article--basic.marca-theme-v3 .ue-c-article--first-letter-highlighted::first-letter { float:left; color:#000; font-size:6.25rem/5.25rem… }`.
    - El tema de CLYAR pinta el color en los elementos, pero **no en los pseudoelementos**, y `adaptarColoresWeb` no los lee.
    - Por eso la capitular sigue negra (`rgb(0,0,0)`, también `-webkit-text-fill-color`) sobre el fondo del tema, y sigue flotando y ocupando las 3 líneas de hueco.
  - Contraste de la letra frente al fondo: oscuro 1,18:1, negro y amarillo 1:1 (invisible), claro 21:1. Lo mismo con Lectura Fácil + la personalización compartida de Alto Contraste.
  - **Descartado**: letra como imagen o SVG (es texto en un `span`); degradado recortado al texto (`background-image: none`, `background-clip: border-box`); `opacity` o `visibility`.
  - Sin tema de color (Lectura Fácil, Dislexia y TDAH sin personalización) se ve bien.
- **B · pantallas pequeñas** (commit «0.4.6 · B»; **`manifest.json` 0.4.6**). Decisión del usuario: ajuste automático, con 8 palabras por línea y 3,6 em por palabra (OK del 03/12/2026 tras ver la tabla).
  - **Medido antes**, con CDP (`b-medir.mjs`): en Alto Contraste, palabras por línea a 360 / 480 / 900 / 1000 px:
    - demo `articulo.html`: 4,0 / 5,6 / 7,0 / 7,8 (sin CLYAR: 5,2 / 7 / 8,5 / 10,3);
    - artículo largo: 4,9 a 360 px y 6,7 a 480 px.

    El ancho medido de una palabra es de 3,3-3,8 em. Ningún desborde lo causa CLYAR: la demo desborda a 360 px también sin CLYAR.
  - **Página** (`content.js` → `aplicarTipografia`):
    - en `p, li, blockquote, dd` (`PARRAFO_AJUSTABLE`), letra = `max(original, min(original × tamaño, ancho del bloque / (8 × 3,6)))`; títulos, celdas y etiquetas no cambian;
    - el ancho se lee en la misma fase que los tamaños;
    - el `resize` de `window` (con `conSenal`, 250 ms, solo si cambia el ancho y hay aumento) vacía `claveTypo` y vuelve a aplicar.

    Configuración en `lib/config.js` → `estilos.ajusteAncho` (fuera de la huella del motor). El usuario lo controla con `typo.ajusteAncho` (`true` por defecto en `DEFAULTS`), con el interruptor «Ajustar el tamaño al ancho de la ventana» en las 4 secciones de tamaño de letra; es personal y se comparte.
  - **Medido después**: el artículo queda a 5,2 / 7 / 8,4 / 8,4 palabras (letra al 100 / 100 / 109 / 129 %). A 768 px y a partir de 1100 px no cambia (130 %).
  - **Panel**: no desbordaba a ningún ancho (320-768 px), así que no se reduce la letra.
    - `.btn-link` e `input[type=range]` miden ahora 24 px de alto como mínimo: de 5-7 controles por debajo de 24 px se pasa a 0.
    - `@media (max-height: 640px)` → `.pie { position: static }`. En TDAH, el pie fijo ocupaba el 23 % de un panel de 700 px.
  - **Comprobado** (`b-check.mjs`, 14 OK):
    - recálculo al pasar de 1000 a 1280 y a 480 px;
    - con el interruptor apagado, el aumento es siempre completo;
    - desactivar tras cambiar de ancho deja el DOM idéntico, y cambiar de ancho ya desactivado no toca nada;
    - Lectura Fácil, Dislexia y TDAH: tamaño original a 360 px y el del perfil a 1280 px.

    `b-igual.mjs` a 1280 px frente a la versión anterior (5 demos × 4 perfiles, 1412 elementos): **2 diferencias**. Es el párrafo de entrada de `demo/usabilidad/escenario-1` y `-2` con Alto Contraste: 26 → 24,7 px, por ser un bloque estrecho. Esperado. Las pruebas de la P3 usan el tag `p3-evaluacion`, que no cambia.

    `unit.js` 34/34, contrastes y colores 13/13, `test-c.mjs` 67/67.
  - **Límite**: a 360-480 px quedan 5-7 palabras por línea aun al 100 %, por la maquetación de la propia web. CLYAR nunca baja del tamaño original.
  - **No verificado**: marca.com, el panel lateral real de Chrome y el escalado real de Windows (se simuló con el ancho de la ventana).
  - Scripts de esta sesión en `%LOCALAPPDATA%\Temp\claude\s\220293969738\scratchpad\`: `a-buscar.mjs`, `a-diag.mjs`, `a-elem.mjs` (diagnóstico de A), `test-c.mjs`, `b-medir.mjs` (`b-antes.json`, `b-despues.json`, `b-panel045.json`), `b-check.mjs`, `b-igual.mjs`, `b-pie.mjs`, `a-check.mjs`, `d-check.mjs`, `d-migrar3.mjs` (migración desde la 0.4.5 con `Extensions.loadUnpacked`) y `cmp-igual.mjs` (compara dos JSON de `test-igual.mjs` por caso y campo). Importan `e1.mjs` y `cdp.mjs`, copiados de la carpeta de la 0.4.5. `cdp.mjs` acepta `CLYAR_PERFILES`: ruta de otro `profiles.js` para los ajustes de las pruebas.
- **D · nada se marca ni se analiza solo** (commit «0.4.6 · D»; OK del usuario con 5 ajustes el 03/12/2026).
  - **Decisiones del usuario**:
    - en TDAH, Modo Teatro, Ocultar distracciones y el aviso de descanso empiezan apagados;
    - los emojis se quedan en el texto por defecto; el interruptor «Quitar emojis del texto» (`iconosFuera`, `false` en `DEFAULTS`) los quita;
    - los datos de la página (`stats`) se cuentan **solo al pulsar**;
    - H1-T2 **no** entra en D: va después de las sesiones con usuarios.
  - **Perfiles** (`lib/profiles.js`):
    - se quita `acciones` de todos;
    - Lectura Fácil, sin `boldKeywords` ni `pictos`;
    - Dislexia, sin `ruler`;
    - TDAH, solo tipografía (105 %, Atkinson, interlineado 1,7);
    - Alto Contraste, con `subrayarEnlaces: false`.

    **Los enlaces dentro del texto siguen subrayados** (`.clyar-enlace-texto`, 1 px; 2 px con la opción), por WCAG 1.4.1. **Cambio visible**: en Alto Contraste, los enlaces de menús, titulares y listas de `aside` dejan de ir subrayados; se subrayan al pasar el ratón o al enfocar.
  - **Página** (`content.js`):
    - `devolverAdaptados({ todos })` sale de `restablecer`. Lo usan `restablecer` y `quitarSimplificacion()`, que además quita `.clyar-idea`;
    - `quitarVocabulario()`;
    - `soltarMarcasParrafo()` quita `data-clyar-p` cuando no queda ninguna marca, foco ni observador;
    - `estadoAcciones()` → `{ simplificada, vocab, resaltado, foco, anunciosOcultos }`;
    - mensajes nuevos: `unsimplify`, `vocabOff` y `estado-acciones`;
    - `aplicarIconos` solo quita emojis con `iconosFuera`.
  - **Panel** (`sidepanel.js`):
    - elegir perfil ya no ejecuta acciones;
    - los botones alternan con su versión para quitar:
      - «Simplificar página» ↔ «↺ Quitar simplificación»;
      - «Palabras difíciles» ↔ «↺ Quitar palabras difíciles»;
      - pictogramas ↔ «✕ Cerrar ventana de pictogramas» (`ClyarVentanas.ventanaPictosAbierta` / `cerrarVentanaPictos`, `chrome.windows.onRemoved`);
    - `stats` solo si se pulsó «📊 Ver datos de la página» en esa pestaña (`datosPedidos`) o si hay simplificación, resaltado o foco.
  - **Migración** (`background.js`, `migrarAcciones046`):
    - al actualizar desde ≤ 0.4.5 se ejecuta una vez y pone a `false`/`0` `typo.boldKeywords`, `ruler`, `focus`, `hideDistractions`, `pausas`, `visual.subrayarEnlaces` y `pictos.enabled`;
    - lo hace en `settings` y en `personal` (si existe);
    - `ultimoPerfil` es solo un nombre: no se toca.
  - **Comprobado**:
    - `d-check.mjs` (35 OK):
      - por perfil, 0 marcas y 0 mensajes de análisis al elegirlo;
      - cada acción (simplificar, vocabulario, resaltar, negritas, emojis, ventana de pictogramas, regla, Modo Teatro, Ocultar distracciones) se quita con el mismo control y la página queda idéntica;
      - los enlaces de Alto Contraste, como se describe arriba;
      - en `demo/anuncios-test.html`, el iframe es el mismo elemento y los avisos de sandbox siguen en 1 (el de la carga).
    - `d-migrar3.mjs`:
      - pasos: worktree en `p3-evaluacion` (0.4.5) con ajustes de TDAH con todo encendido → archivos nuevos en la misma carpeta → `Extensions.loadUnpacked` (= ↻);
      - resultado: todo apagado en `settings` y `personal`; `sinAnuncios` y `typo.size` conservados;
      - `pictoCache` borrada, prueba de que corrió `onInstalled` «update»;
      - una segunda recarga con la misma versión no vuelve a migrar.
    - `test-igual.mjs` frente a A (`448b159`):
      - con los perfiles de la 0.4.5 (`CLYAR_PERFILES`), **0 diferencias** en 21 casos;
      - con los nuevos, solo lo esperado: sin `MARK` en Lectura Fácil y TDAH, sin foco ni atenuado en TDAH, y `text-decoration` de los enlaces fuera del texto en Alto Contraste.
    - Regresiones: `unit.js` 34/34, contrastes y colores 13/13, `test-c.mjs` 67/67, `b-check.mjs` 14/14, `a-check.mjs` 19/19.
  - **No verificado**:
    - la migración en el Chrome del usuario (↻ de verdad en `chrome://extensions`);
    - la ventana de pictogramas cerrada por el usuario con la X (se probó con `chrome.windows.remove`);
    - marca.com con D.
- **F · panel minimalista** (03/12/2026). Plan aprobado con 3 ajustes: `C:\Users\Administrador\.claude\plans\pasted-content-id-e2d5-sesi-n-velvet-parasol-of-8662c3f6-2eeb-48fc-aa9e-e98e1228a95f.md`.
  - **Decisiones del usuario**:
    - «🔒 En tu equipo» se queda en el pie;
    - el pie con «solo Restablecer» vale para LF, Dislexia y TDAH (Alto Contraste e inicio no cambian);
    - «Permitir anuncios en esta web» pasa al menú contextual;
    - la tarjeta de estado sale de LF y de TDAH;
    - «Ayuda y soporte» se sustituye por «Ver guía de CLYAR» en el menú del icono;
    - después pidió hacerlo todo seguido, sin parar entre puntos (en F2, la opción la elige Claude con las medidas).
  - **F1 · sin tarjeta «Estado del análisis ARASAAC»** (commit `abeb736`; sus notas de CLAUDE.md van en el commit de F2, porque el de F1 salió sin ellas y no se reescribe el historial):
    - fuera `estado()` de `vistas.js` (LF y TDAH), la acción `ver-datos`, el `Set` `datosPedidos` y su CSS (`.tarjeta-estado`);
    - el chip «▶ Aplicar aquí» del estado neutro sobraba (lo hace la cabecera); la acción `aplicar-aqui` sigue (ventana de pictogramas);
    - `stats` solo se pide con la vista TDAH abierta (tarjeta «🎯 Tu lectura») y con simplificación, resaltado o foco en marcha;
    - acceso a la ventana de pictogramas: herramienta 6 de LF (`lf-6`), `dx-pictos`, `td-pictos` y el menú «Ver pictograma de…»;
    - aviso de T2 en `#toast` (`aria-live`): «Simplificando la página: los párrafos se adaptan según los lees.» (sin «N de M», que se quedaría viejo); el botón sigue alternando a «↺ Quitar simplificación»;
    - **H1-T2 deja de existir** (no hay contador en el panel). No hay corrección en la 0.4.7 por esto.
    - Comprobado: `d-check.mjs` (adaptado a F1) 0 fallos, `test-c.mjs` 0 fallos, `unit.js` 34/34.
  - **F2 · tarjeta «Sin anuncios» = título + interruptor; limpieza siempre con el interruptor encendido** (commit «0.4.6 · F2»):
    - **Medido antes de elegir** (`f2-medir.mjs`, 3 rondas, mediana):
      - (a) CSS registrado sin JS: 2,0-2,3 KB, 9 ms en marca.com (36 ocultos), pero en la demo solo oculta 1 de 5 (sin heurísticas) y **`removeCSS` no quita la hoja registrada de las pestañas abiertas** (comprobado): rompe «al apagar, página idéntica» hasta recargar.
      - (b) JS solo en pestañas aplicadas: 5/5 y DOM idéntico, pero sin limpieza en las pestañas donde CLYAR no se pidió.
      - (c) JS registrado en todas las páginas con el interruptor encendido: 5/5, DOM idéntico al apagar (escucha `storage`), 14,5 KB.
    - **Elegida (c)** por Claude (el usuario pidió hacerlo todo seguido): es la única que limpia siempre y cumple las 3 líneas rojas. Lo que se pierde: el principio «0 scripts en una página sin tocar» deja de valer **mientras «Sin anuncios» está encendido** (solo el módulo de anuncios, sin `content.js` ni globales `Clyar*`).
    - Código: `content/anuncios.js` (nuevo, código movido de `content.js`); `background.js` (`ANUNCIOS_JS`, registro, inyección en abiertas, menú «Permitir anuncios en esta web», `aplicarEn`/`estadoDe`/huella sin `limpiarAnuncios`); `content.js` sin anuncios (`aplicarSinAnuncios`, `anunciosOcultos` de `stats`/`estado-acciones`, `limpiarAnuncios`, `leerSitioPermitido` fuera; `restablecer` ya no toca los anuncios); `content.css` sin las clases de anuncios; panel sin `limpiar-anuncios`, `permitir-sitio`, `pintarSitioPermitido`, `pintarEstadoAnuncios` (el aviso de versión vieja pasa a un `toast` una vez por pestaña: `avisarVersionVieja`). **Sin permisos nuevos**; sin migración (`sitiosPermitidos` sigue valiendo).
    - Comprobado (`f-check.mjs f2`, 25 OK): en `demo/anuncios-test.html`, la pestaña ya abierta se limpia al encender sin recargar (5 ocultos, 10 visibles), solo con el módulo (sin `__clyar` ni `Clyar*`); vídeo avanzando; 0 avisos de sandbox nuevos; carga nueva limpia por el registro; menú «Permitir» guarda el dominio, crea la regla 1000 y los huecos vuelven al momento, y al desmarcar se vuelven a ocultar; con CLYAR aplicado y desactivado los anuncios siguen igual; al apagar, registro y reglas fuera y página idéntica sin recargar.
    - marca.com (`f-check.mjs marca` y `f2-modulo.mjs`): 34 ocultos, 0 figuras ocultas (VETO), 95 fotos de `figure` visibles; módulo aislado 38-41 ms de hilo principal en 4 s y 0 tareas de más de 50 ms; carga completa con el interruptor 1450 ms frente a 2706 sin él (por el bloqueo de red).
    - **No verificado**: la casilla del menú contextual pintada de verdad (se llamó a `alMenu`); iframes de anuncios de otro origen (solo marco principal, igual que antes).
  - **F3 · pie mínimo y «Ver guía de CLYAR»** (commit «0.4.6 · F3»):
    - `pieInfo()` sin «Ayuda y soporte»; pie de LF, Dislexia y TDAH = `restablecer()` + `pieInfo()`. Fuera «Compatibilidad WCAG AAA» y «🔊 Escuchar» (LF) y «⇥ Colapsar panel» (TDAH), sus acciones `ayuda` y `colapsar` y el CSS `.pie-fila`. Alto Contraste e inicio: solo pierden el enlace de ayuda.
    - Qué quedaba solo ahí y a dónde pasa: WCAG AAA (nada: era fijo; la comprobación real sigue en Alto Contraste); Escuchar (`lf-10`, `td-voz`, lector de Dislexia); Colapsar (botón de panel lateral de Chrome); Ayuda = volver a ver la guía → **«Ver guía de CLYAR»**.
    - «Ver guía de CLYAR»: `contextMenus` `clyar-guia`, `contexts: ['action']` (sin permisos nuevos). En `alMenu`: `sidePanel.open({ tabId })` sin esperar antes (gesto) + `chrome.storage.session.set({ verGuia })`. El panel lo atiende en `storage.session.onChanged` o al abrirse (`atenderPedidoGuia` → `verGuia()`): borra la clave, pone la guía del perfil en el paso 1 y lleva el foco a «Siguiente»; sin perfil, `toast` «Pulsa uno de los 4 perfiles…».
    - Textos de `GUIAS` que D dejó falsos: LF paso 3 (herramienta 6), Dislexia (la regla se enciende en «Personalizar texto»), TDAH pasos 1 y 4 («▶ Empezar lectura enfocada»; el aviso de descanso se activa).
    - Comprobado (`f-check.mjs f3`, 35 OK): pie de las 5 vistas a 320 y 420 px, voz en su apartado, sin desborde, Restablecer y Deshacer en el cuerpo de Alto Contraste; guía con el panel abierto (paso 1, foco, pedido borrado), con el panel cerrado (sale al abrirlo) y sin perfil (aviso).
    - **No verificado**: el clic real en el menú del icono y `sidePanel.open` con gesto (en CDP falla sin gesto; se llamó a `alMenu`).
  - **Regresiones tras F** (código final de F3): `unit.js` 34/34, `contrastes.js` sin fallos, `colores.js` 13/13, `d-check.mjs` 38/38, `test-c.mjs` 67/67, `a-check.mjs` 19/19, `b-check.mjs` 14/14, `f-check.mjs f2,f3` 58/58. `test-igual.mjs` (modo nuevo `046F`: «Sin anuncios» encendido en vez de `limpiarAnuncios`) frente a D (`3e0713b`, modo `044`, worktree temporal ya quitado): **21 casos, 1463 elementos, 0 diferencias**, 0 errores.
  - Scripts de esta sesión en `%LOCALAPPDATA%\Temp\claude\s\011715469949\scratchpad\`: `f2-medir.mjs` (a/b/c), `f2-modulo.mjs` (coste aislado del módulo), `f-check.mjs` (`f2`, `f3`, `marca`) con `f3-check.mjs`, y copias de `d-check.mjs` (adaptado a F1), `test-c.mjs`, `a-check.mjs`, `b-check.mjs`, `test-igual.mjs` (con el modo `046F`), `e1.mjs`, `cdp.mjs`, `cmp-igual.mjs` y `rep.js`. Para E: `p3-escenarios.mjs` (adaptado a la 0.4.6).
- **E · documentación P3 de la 0.4.6** (commit «0.4.6 · E»; **sin código** de la extensión ni `manifest.json`).
  - **Decisiones del usuario (03/12/2026)**:
    1. Las sesiones con participantes se hacen con el tag **`p3-evaluacion-2`** (anotado). `p3-evaluacion` (0.4.5, `644c678`) queda como registro y **no se mueve**. Si un participante usara otra versión, el informe da la versión de cada uno (columna «Versión de CLYAR (tag)» en `usabilidad/plantilla-informe.md`).
    2. H1-T2 desaparece con F1 (no hay contador en el panel) y así se marca; no hay corrección en la 0.4.7.
    3. Autoevaluación rehecha para la 0.4.6 con «Qué cambió desde la 0.4.5». La observación nueva de T2 (¿se encuentra la herramienta de simplificar, ahora que nada se hace solo?) es una **PROPUESTA sin severidad**: la decide el usuario. Las demás severidades son propuestas de Claude.
    4. No cambian los textos de `demo/usabilidad/`, `encuesta.md`, `calculadora-sus.html` ni `plantilla-observacion.csv`. Comprobado con grep: las instrucciones de los escenarios siguen sin nombrar botones.
    5. **El tag `p3-evaluacion-2` NO se crea hasta que el usuario confirme en su Chrome** la versión final (cabecera, pie, «Sin anuncios», migración de ajustes y capitular). Entonces: `git tag -a p3-evaluacion-2` sobre el commit que él diga, sin mover los anteriores.
  - **Archivos**:
    - `docs/p3/flujos.md`: rehecho (cabecera de un botón, pie mínimo, sin tarjeta de estado, T2 por la herramienta 3 de Lectura Fácil con el aviso de F1 y «↺ Quitar simplificación», «Sin anuncios» con solo el interruptor, mensajes con su línea de código);
    - `docs/p3/autoevaluacion-heuristicas.md`: rehecha; H1-T2 y H2-T2 «desaparecen con F1»; H6-T2 propuesta con severidad «?». Resumen: 4 de severidad 2, 11 de severidad 1, 1 sin decidir y 2 que desaparecen;
    - `docs/p3/alcance-version.md`: 0.4.6, tag `p3-evaluacion-2` (se crea tras la comprobación en Chrome), `p3-evaluacion` como registro, versión por participante;
    - `usabilidad/plantilla-informe.md` (línea de versión y columna de tag) y `usabilidad/reiniciar.md` (tag nuevo y nota de comprobación de la 0.4.6); README, sección de la Práctica 3.
  - **Comprobado**: `p3-escenarios.mjs` con la 0.4.6, 29/29 (las 3 tareas con sus mensajes, elegir Lectura Fácil no adapta la página, 0 peticiones fuera del servidor local, el reinicio de 3 pasos deja el escenario 2 idéntico); `unit.js` 34/34 (0 palabras prohibidas y 0 datos personales en los documentos nuevos).
  - **No verificado**: nada en el Chrome del usuario (es la condición para el tag); el perfil de Chrome aparte y los clics de «Quitar» / «Cargar descomprimida».

## Versión 0.4.5 (03/12/2026) · motor de texto solo de algoritmos
- Commits: `8acc577` 1 motor local · `f899cc2` 2 interfaz · `6581db2` 3 voz local · `a7221ab` 4 ARASAAC · `22dfd50` 5 pruebas · «0.4.5 · 6» (docs y versión). El commit 1 se corrigió con `--amend` nada más crearlo (había salido sin archivos).
- **Decisiones del usuario (03/12/2026)**:
  - El motor de texto es un **motor de algoritmos**: ver la regla fija de «Restricciones». Se renombraron identificadores, el tipo de mensaje del content script, el valor `motor` y los textos.
  - Etiqueta fija **«🔒 En tu equipo»** en la cabecera del panel (`#en-equipo`, `role="note"`, `aria-label="Procesado en tu equipo"`, emoji con `aria-hidden`). Sin etiqueta de motor en resultados, tarjeta, visor ni exportación.
  - API igual (`simplificar, resumir, ideaPrincipal, ideasClave, vocabulario, esquema`) → `{ resultado, motor: 'clyar' }`; caché LRU con clave perfil + versión de configuración + **longitud** + hash del texto; prueba de que `ClyarConfig.version` se sube cuando cambia el resultado.
  - Voz: solo voces locales. ARASAAC: única función con red, palabras sueltas, sin cachear fallos de red, mensaje «sin conexión», caché de imágenes, **sin empaquetar**.
  - Rendimiento: medir «Resumir página» y «Simplificar página» antes y después; si hay una tarea de más de 50 ms, trocear o sacarla de la página.
- **Qué hay nuevo**:
  - **`lib/motor.js`** (`ClyarMotor`) sustituye a la capa anterior (borrada): envuelve las funciones de `lib/mock.js` (mismos resultados). Clave de caché `tarea|perfil|ClyarConfig.version|longitud|FNV-1a`, LRU de 200, devuelve copias; `_clave` y `_tamCache` solo para las pruebas.
  - **`content.js` → `calcular(tarea, texto, seguirSi)`**: lo corto se calcula en la página; lo de más de `ClyarConfig.motor.largoSegundoPlano` (4000 caracteres) va al service worker con el mensaje `clyar-motor` (`alMotor` en `background.js`, que hace `importScripts` de config, mock y motor); si no responde, se calcula en la página. Ya no hay cola ni mensaje al panel.
  - Panel: carga `config.js`, `motor.js` y `voz.js`; `opcionesMotor()` pasa el perfil; `abrirResultado(titulo)`, `mostrarResumen(res, original, titulo)`, `mostrarEsquema(partes)`. El historial ya no guarda el motor (las entradas antiguas se ven igual).
  - **`lib/voz.js`** (`ClyarVoz`: `elegir`, `voces`, `vozLocal`, `hablar`, `MENSAJE_SIN_VOZ`): solo `localService: true`, es-ES primero, espera a `voiceschanged` ≤ 1 s, voz explícita. En la página, el mensaje `tts` devuelve el error al panel; la barra de foco y la tarjeta avisan en la página. El visor tiene `#aviso-voz` (`role="alert"`).
  - **ARASAAC** (`background.js`): `palabraSuelta` (una sola palabra de letras, ≤ 40; si hay varias no se busca: «Real Madrid» daba el mapa de Ciudad Real); caché de palabras en `chrome.storage.local` → `pictogramas` (`{ id }` o `null` solo si ARASAAC contesta); un fallo de red devuelve `{ error: 'sin-conexion' }` (o `'servicio'` con 5xx) y no se guarda; imágenes en la Cache API (`clyar-pictogramas`, máx. 500) entregadas como `data:`. Al actualizar se borra la caché antigua `pictoCache`. Corregido el menú «Ver pictograma», que partía por la letra «s». La ventana (`pictos.js`) cuenta si / no / sin conexión / servicio y muestra «Sin conexión: los pictogramas de ARASAAC necesitan internet. El resto de CLYAR funciona sin conexión.».
  - `ARCHIVOS_JS`: `lib/config.js, lib/mock.js, lib/motor.js, lib/voz.js, lib/colores.js, lib/profiles.js, reglas/cosmeticos.js, content/content.js`. **Sin permisos nuevos** (la Cache API no los necesita).
  - Pruebas: `tests/unit.js` 32 (motor, caché, huella, voz y buscador de palabras prohibidas; en cola). **Huella del motor** `tests/huella-motor.json`: si cambian `lib/mock.js`, `lib/motor.js` o la configuración del motor (sin `version`, `debug`, `estilos` ni `motor.largoSegundoPlano`), falla hasta subir `version` y ejecutar `node tests/unit.js --actualizar-huella`. En la Etapa 3, añadir los archivos nuevos del motor a `ARCHIVOS_MOTOR` de `unit.js`.
- **Medido** (Chrome for Testing; tareas largas de la página con `PerformanceObserver`; control sin CLYAR: 0):
  | Caso | 0.4.4 | 0.4.5 |
  |---|---|---|
  | Artículo de 5.000 palabras (116 párrafos), simplificar página, panel cerrado / abierto | 0 tareas > 50 ms | 0 |
  | Noticia de Marca (181 párrafos), simplificar página, panel cerrado | 1 tarea de 60-64 ms (la idea clave: TextRank de toda la página) | 0 |
  | Noticia de Marca, resumir página (en el panel) | 0-1 tareas de 55 ms en el panel | 0-1 en el panel; 0 en la página |
  | Idea clave en Marca | 92 ms | 31-71 ms |
- **Comprobado**: textos idénticos a la 0.4.4 (párrafos adaptados, idea clave, vocabulario, palabras clave, tarjetas, resumen y esquema en `demo/articulo.html` y en el artículo largo); estilos calculados idénticos (21 casos, 0 diferencias); `test-a`…`test-g` sin regresiones (en `test-g` solo cambian tiempos y, en marca.com, el número de elementos de la web en directo); voz con voz local real (Helena) y sin voces locales simulado (vacía y solo remota) en panel, página y visor; ARASAAC con y sin conexión (interceptación de CDP en el service worker).
- **CSP estricta** (demo servida con `default-src 'self'; img-src 'self'; style-src 'self'…`): CLYAR se aplica igual (sus estilos y fuentes se ven: el mundo aislado no está sujeto a la CSP de la página), 0 violaciones de CSP y 0 errores nuevos; la página no pide nada a ARASAAC. **Ningún código de CLYAR pone pictogramas dentro de una página** (solo en la ventana, que es de la extensión y no le afecta la CSP de la web). El único error de consola de esa demo es su propio `<style>` en línea, igual sin CLYAR.
- **No verificado**: que se oiga la voz en el Chrome del usuario; la migración (borrado de `pictoCache`) al actualizar de verdad; la Cache API tras reiniciar Chrome; la respuesta 5xx de ARASAAC («ARASAAC no responde»).
- El usuario aún no ha recargado la 0.4.5 en su Chrome.

## Versión 0.4.4 (02/12/2026) · arranque a petición
- Commits: `280edc6` A inyección a petición · `46fa759` B arranque automático · `6f0be65` C estado por pestaña · `6677bd0` D sitios fijados · `f058341` E anuncios independientes · `0b3fb64` F acceso · `d248292` G colores antes del tema · «Versión 0.4.4» (docs).
- **Decisiones del usuario (02/12/2026)**:
  - CLYAR siempre disponible (icono, atajo, menú contextual, panel) pero **no ejecuta nada en una página hasta que se pide en esa pestaña**.
  - **Estado por pestaña**: las preferencias se guardan globalmente pero se aplican solo en la pestaña activa donde se pide. Al navegar dentro de una pestaña aplicada se reinyecta tras la carga, hasta desactivarla o cerrarla.
  - **Solo los ajustes de lectura y visuales aplican CLYAR** en la pestaña activa. «Sin anuncios», «Aplicar automáticamente» y «Mantener en este sitio» **no** llaman a `aplicarEn`.
  - El interruptor de la cabecera del panel pasa a ser **por pestaña** («○ Listo» / «● Aplicado en esta pestaña»); `settings.active` ya no se usa (se envía siempre `true`).
  - Sin la pestaña aplicada, el panel y la ventana de pictogramas muestran un **estado neutro** sin contadores, con «Aplicar aquí» / «Usar aquí».
  - **«Mantener en este sitio»** opcional, por sitio, con y sin «www.» (otros subdominios no).
  - **«Sin anuncios» con interruptor propio**, apagado por defecto e independiente de los perfiles; la parte cosmética es el botón «Limpiar huecos de anuncios en esta página».
  - **Sin burbuja flotante** al seleccionar: menú contextual y botones «Resumir / Simplificar selección» del panel (Lectura Fácil, Dislexia, Foco TDAH).
  - Atajo **Alt+Mayús+L**; si choca con el cambio de idioma de Windows, la alternativa propuesta es **Ctrl+Mayús+Y**.
  - Indicador por **icono con punto verde** + título por pestaña; la insignia sigue siendo el contador de anuncios de Chrome.
  - Paso 2 de A (inyectar por capas): **no se hace** (medido: `mock.js` + `colores.js` cuestan 0-6 ms; cada `executeScript` tiene 5-8 ms fijos).
- **Qué hay nuevo** (detalle en «Arquitectura» y en «content.js: mecanismos»):
  - `manifest.json` sin `content_scripts`; con `commands`. **Sin permisos nuevos.**
  - `background.js`: `ARCHIVOS_JS`/`ARCHIVOS_CSS` (única lista), `inyectar`, `aplicarEn`, `desactivarEn`, `estadoDe`, registros (`sincronizarArranque`, `sincronizarSitios`, en cola), atajo (`alternarEnPestana`), indicador, `alMenu`.
  - `content.js`: mensajes `aplicar` y `desactivar`; `apagar()`/`desactivar()`; sin `storage.onChanged` ni aplicación al cargar; `fotoColores()`.
  - `content/auto.js` (scripts registrados).
- **Medido**:
  - marca.com sin aplicar: 0 scripts de CLYAR (0.4.3: 6 scripts, 155 KB, y 1451 elementos marcados al cargar). Inyectar y aplicar: ~90 + ~70 ms, una vez.
  - Colores (marca.com): foto previa 40 ms (una vez, al poner el tema); «Adaptar colores» en caliente 134 → 20 ms; cambio de tema 128 → 42 ms.
  - **Mismo resultado que la 0.4.3**: estilos calculados de todos los elementos idénticos en `estilos-test`, `anuncios-test` y `articulo` con los 4 perfiles y Alto Contraste en oscuro, claro, amarillo y deuteranopía (21 casos, 0 diferencias, 0 errores).
- **No verificado**: el atajo pulsado de verdad y `sidePanel.open` con gesto (en CDP solo se llama al manejador); el icono con punto en la barra (sin interfaz no se pinta; se comprueba el título); la migración de `sinAnuncios` al actualizar desde 0.4.3 (necesita actualizar la extensión de verdad); las tarjetas BT de marca.com (hoy la portada no las trae al cargar, tampoco con la 0.4.3).
- El usuario aún no ha recargado la 0.4.4 en su Chrome.

## Versión 0.4.3 (01/12/2026)
- Plan aprobado: `C:\Users\Administrador\.claude\plans\pasted-content-id-8139-trabaj-elegant-kite-of-0e993aca-8cb2-4766-bd6a-51b7272aa538.md`.
- Commits: `afd9adf` paletas · `f5b4c12` tarjetas · `4a8bb9a` colores de la web + capas pasantes · «Versión 0.4.3» (docs).
- **Decisiones del usuario (01/12/2026)**:
  - Colores de la web: «conservar el matiz» (los colores cromáticos vuelven a verse, ajustados por contraste; grises y negros siguen tomando el texto del tema).
  - Tarjetas y colores adaptados: **solo con un tema de color activo**.
  - Interruptores en el panel (Alto Contraste, sección 1): «Tarjetas de noticia» (`estilos.tarjetas`) y «Adaptar colores de la web» (`estilos.coloresWeb`), en caliente.
  - Si había parpadeo o tirones en Marca → plan B (leer los colores una vez antes del tema). Los hubo (lotes de 70-130 ms) y se aplicó.
- **Qué hay nuevo** (detalle en «content.js: mecanismos» → «Temas de color»):
  - **Paletas de acento** (`PALETAS` en `profiles.js`): amarillo (por defecto), cian, verde claro, blanco y naranja, con versión para tema oscuro y claro. Acento, foco y fondo suave de palabras clave salen de la paleta. Elegir paleta cambia también `contrast.link`, **salvo en los 3 temas de daltonismo**; si luego el usuario cambia el enlace a mano, manda el suyo. Un color elegido que no llega al contraste se corrige con `lib/colores.js` (mismo matiz) y el panel avisa.
  - **Tarjetas de noticia** (`marcarTarjetas`).
  - **Colores de la web adaptados** (`adaptarColoresWeb`).
  - **Capas pasantes** (`marcarPasantes`): arregla el logo de marca.com, tapado también en la 0.4.2.
  - **Estilo en línea del autor devuelto exacto** (`tomarEstilo`/`soltarEstilo`).
  - `sidepanel.js` inyecta los mismos scripts que el manifest (antes faltaba `lib/config.js`).
- **Rendimiento medido en marca.com** (CDP, 3 rondas, desplazamiento real de 10 s a 60 fps):
  - lectura inicial de colores: 15-23 ms (una tarea, al poner el tema);
  - lote más largo: 8-12 ms (tope propuesto: 16 ms);
  - total en 10 s de desplazamiento: 46-56 ms (tope: 150 ms);
  - 0 fotogramas sin tema ni con la hoja del tema apagada (sin parpadeo);
  - las tareas largas al desplazarse (~50 ms) y el CLS (~0,3-0,4) son de Marca: salen igual con la función apagada.
- **Límites (no se pueden ajustar)**: degradados y `background-image` (en el elemento o hasta 3 antecesores: se deja el color del tema), variables CSS sin resolver, `canvas`, `iframe` y contenido de otro origen, imágenes (llevan placa), `::before`/`::after` con color propio. Solo se procesa lo visible o cercano: al cambiar de tema, lo lejano se reajusta al acercarse.
- **Visto al verificar**: en marca.com, con el aviso de cookies sin decidir, su velo (negro al 60 %) oscurece toda la página; con tema oscuro el logo rojo casi no se distingue *bajo el velo*. Es el aviso de la web; con el velo oculto (solo en la prueba) el logo se ve en todos los temas.
- El usuario aún no ha recargado la 0.4.3 en su Chrome.

## Versión 0.4.2 (30/11/2026)
- Todo lo de abajo funciona y está probado de forma automática (Chrome for Testing + CDP, ver «Pruebas»).
- Último cambio: los temas de color (Alto Contraste y la personalización compartida) ya no tapan fotos, tienen placa para logos y un estilo más limpio.
  - **Causa real de la «imagen perdida» en marca.com** (diagnosticada con CDP):
    - La foto de la tarjeta BT «El futuro de RTVE…» SÍ cargaba (`naturalWidth 300`, sin bloqueo de red).
    - Encima hay un enlace transparente que cubre la tarjeta: `a.ue-c-cover-content__link-whole-content`, con `position:absolute; inset:0; z-index:2`.
    - El tema le ponía `background-color` opaco y tapaba la foto.
    - El borde blanco era el `outline` que el tema ponía a todas las `img`.
    - Contraprueba: dejar transparente solo esa capa devuelve la foto.
    - Descartadas: bloqueo de red (H1), carga diferida (H2) y ocultado cosmético (H4).
  - **Logo de El Mundo**: SVG en línea con `fill="#010101"`; el tema no cambia los `fill`.
  - **Negritas**: son las 9 `<strong>` de Marca, CLYAR no añade ninguna.
  - **El velo del aviso de cookies de Marca** (`.popup-disagreed-cookies`, `position:absolute`, `z-index:99999`, `rgba(0,0,0,.6)`) también se volvía opaco con el tema y tapaba toda la página. Visto al verificar.
  - El usuario aún no ha recargado la 0.4.2 en su Chrome.

## Arquitectura (archivos clave)
| Archivo | Papel |
|---|---|
| `manifest.json` | Configuración MV3, ver detalle abajo |
| `background.js` | Service worker: inyección a petición y estado por pestaña (0.4.4), ver detalle abajo |
| `lib/ventanas.js` | `ClyarVentanas.abrirVentanaPictos(q)`: una sola ventana popup. La busca con `chrome.runtime.getContexts` y, si falla, usa `tabs.create`. (0.4.9) `abrirVentanaResumen(tabId)`, `ventanaResumenAbierta`, `cerrarVentanaResumen` (popup 520×760, una sola) |
| `lib/profiles.js` | `DEFAULTS` (con `contrast.paleta` y `estilos`), los 4 perfiles (todos con `sinAnuncios: true`), `TEMAS` (incluye daltonismo), `PALETAS` (0.4.3), `enlaceDePaleta`, `mezclar`, `ajustesDePerfil`, `tokens(contrast)` (con acento, foco de la paleta y `ajustados`), `luminancia`, `contraste` |
| `lib/colores.js` | `ClyarColores` (0.4.3, puro, sin DOM): `leer`, `contraste`, `oklch`, `ajustar(color, fondo, mínimo, {acento, tipo, tema})` con el matiz fijo, `ajustarVarios`, `tipoSemantico` (matiz + pista en el HTML), bandas de luminosidad en daltonismo, `simular` (Machado 2009) y `distancia` para las pruebas |
| `lib/motor.js` | (0.4.5) `ClyarMotor`: API del motor de texto con caché LRU; lo usan la página, el panel y el service worker |
| `lib/resumen.js` | (0.4.7) `ClyarResumen`: resumen extractivo por perfil (`resumen.perfiles` de `config.js`), compresión por borrado seguro. (0.4.9) Corto por apartados (`resumen.apartados`) y `resumirCompleto` (`resumen.completo`) |
| `lib/mock.js` | Algoritmos del motor de texto, ver detalle abajo |
| `lib/voz.js` | (0.4.5) `ClyarVoz`: lectura en voz alta solo con voces locales |
| `lib/storage.js`, `lib/export.js` | Ajustes e historial en `chrome.storage.local`; exportar el resumen a .html (0.4.9: también con apartados y minutos) |
| `resumen/` | (0.4.9) Ventana del resumen completo: sigue a la pestaña activa, resultado ligado a su página, calcula en la propia ventana; Copiar, Escuchar todo, Guardar y Cerrar; aspecto según el perfil |
| `content/content.js` | Todo lo que se hace sobre la página, ver la sección siguiente |
| `content/auto.js` | (0.4.4) Solo para los scripts registrados (sitios fijados y arranque automático): manda `clyar-autoarranque` al service worker |
| `content/content.css` | Estilos inyectados en la página (clases `clyar-*`) |
| `reglas/anuncios.json` | Regla 1 y regla 2 de bloqueo, ver detalle abajo |
| `reglas/cosmeticos.js` | `globalThis.ClyarCosmeticos`: selectores por sitio para Unidad Editorial (marca, elmundo, expansion, telva, diariomedico) |
| `sidepanel/` | Panel lateral, ver detalle abajo |
| `pictos/` | Ventana aparte de pictogramas ARASAAC, ver detalle abajo |
| `viewer/` | Pestaña de resumen de archivo o página y vista «Comparar» |
| `demo/articulo.html` | Artículo de ejemplo |
| `demo/estilos-test.html` | Casos de los temas de color: capa transparente sobre la foto de una tarjeta, logos SVG/PNG oscuros, logo claro, logo de otro origen, carga diferida, imagen de fondo, titulares, botones sociales, hueco de anuncio. 0.4.3: tarjetas con y sin capa, patrón Unidad Editorial (`#tarjeta-ue`), lista de relacionadas, `#no-tarjeta`, portada que no se enmarca, rojos de marca, `#error`/`#correcto`, `#svg-marca`, `#degradado`, `#fondo-texto-img`, modal con velo, `#logo-raster` y capa pasante en la cabecera |
| `demo/anuncios-test.html` | Casos de «Sin anuncios»: los que deben ocultarse y los que **no** (incluye el párrafo `#texto-embed` con iframe sandbox) |
| `docs/analisis.md` | Análisis de algoritmos de resumen y de los perfiles |
| `docs/justificacion-pantallas.md` | Justificación de los cambios en los mockups |
| `fonts/` | Atkinson Hyperlegible y OpenDyslexic (OFL) |
| `img/` | Logos claro y oscuro |

**`manifest.json`**
- Permisos: `sidePanel, storage, unlimitedStorage, activeTab, scripting, contextMenus, downloads, tabs, declarativeNetRequest`.
- `host_permissions`: `<all_urls>`.
- Ruleset estático `anuncios`, desactivado por defecto: lo enciende `background.js`.
- **Sin `content_scripts`** desde la 0.4.4. La lista de archivos que se inyectan está SOLO en `background.js` (`ARCHIVOS_JS`): `lib/config.js`, `lib/nlp.js` (0.4.7), `lib/mock.js`, `lib/calidad.js` y `lib/resumen.js` (0.4.7), `lib/motor.js`, `lib/voz.js`, `lib/colores.js`, `lib/profiles.js` y `content/content.js` (más `content/content.css`). `tests/evaluar.js` la lee de ahí. Desde la 0.4.6 · F2, `reglas/cosmeticos.js` ya no va ahí: va con `content/anuncios.js` en `ANUNCIOS_JS`. `sidepanel.html` carga `lib/colores.js` antes de `profiles.js`.
- `commands`: `alternar-perfil`, Alt+Shift+L (no es un permiso).

**`background.js`**
- **Arranque a petición (0.4.4)**:
  - `inyectar(tabId)`: `ping` (misma versión) → si no, `insertCSS` + `executeScript`; dos peticiones a la vez comparten la misma (`inyectando`). Solo `http(s)` y `file` (este, con «Permitir acceso a URLs de archivo»).
  - `aplicarEn(tabId)`: inyecta, manda `aplicar` con `settings` y apunta la pestaña en `chrome.storage.session` (`pestana:<id>` → `{ huella }`; la huella es un hash de `settings`). Pone el indicador. (Hasta F2 llevaba también `limpiarAnuncios` y `sitiosPermitidos`.)
  - `desactivarEn(tabId)`: borra el apunte, manda `desactivar`, `removeCSS`, quita el indicador.
  - `estadoDe(tabId)` → `{ cargada, aplicada }` (nunca inyecta).
  - `tabs.onActivated` → `alVolverA`: si la huella cambió, se vuelve a aplicar. `tabs.onUpdated` (`complete`) en una pestaña apuntada → `aplicarEn`. `tabs.onRemoved` → se borra.
  - Mensajes: `clyar-aplicar`, `clyar-desactivar`, `clyar-inyectar`, `clyar-estado-pestana` (todos con `tabId`) y `clyar-autoarranque` (desde `content/auto.js`).
  - Registros (`REGISTRO` = scripts + `content/auto.js`, `persistAcrossSessions`), siempre en cola (`enCola`): `sincronizarArranque` (clave `arranque`: `'demanda'` | `'automatico'`, id `clyar-auto`) y `sincronizarSitios` (clave `sitiosFijados`: lista de `protocolo//host-sin-www[:puerto]`; id `sitio-…`; patrones con y sin `www.`). Se rehacen en `onInstalled`, `onStartup` y al cambiar la clave.
  - Atajo: `perfilAtajo` en memoria (para llamar a `sidePanel.open` sin esperas dentro del gesto); `alternarEnPestana` quita o aplica el último perfil (`ultimoPerfil`, con `personal` mezclado y sin tocar `sinAnuncios`). Importa `lib/profiles.js`.
  - Indicador: icono con punto verde dibujado con `OffscreenCanvas` + título «CLYAR · aplicado en esta pestaña». No toca el texto de la insignia.
  - Migración: al actualizar desde ≤ 0.4.3 se pone `settings.sinAnuncios = false` una vez.
- Menú contextual (`alMenu`): simplificar y resumir inyectan (sin aplicar) y piden la tarjeta; «Ver pictograma de «%s»»; (0.4.6 · F) «Permitir anuncios en esta web» (`clyar-permitir`, página) y «Ver guía de CLYAR» (`clyar-guia`, icono).
- Búsqueda en ARASAAC: palabras sueltas, caché de palabras (`pictogramas`) y de imágenes (Cache API), entregadas como `data:` (0.4.5, ver «Versión actual»).
- Motor para textos largos: mensaje `clyar-motor` → `alMotor` (0.4.5).
- `sincronizarAnuncios({ inyectarAbiertas })`: enciende o apaga el ruleset según `settings.sinAnuncios` (ni perfil ni `active`). Desde F2, además (en `enCola`): registra `clyar-anuncios` (`ANUNCIOS_JS` = `reglas/cosmeticos.js` + `content/anuncios.js`, `http(s)`, `document_end`, solo marco principal, `persistAcrossSessions`) y lo inyecta en las pestañas abiertas al encenderlo y en `onInstalled` (relevo de huérfanos); al apagarlo quita el registro. Muestra u oculta el menú `clyar-permitir` (casilla, `contexts: ['page']`), cuya marca se pone al día en `tabs.onActivated`/`onUpdated` y al cambiar `sitiosPermitidos` (`marcarMenuPermitir`, `cambiarPermitido`).
- `aplicarSitiosPermitidos()`: regla dinámica `allowAllRequests`, id 1000.
- Contador en el icono.

**`lib/mock.js`**
- TextRank por bloques de 150 frases, MMR, cobertura de entidades y esquema tipo TextTiling.
- Diccionario de palabras difíciles con las regex precompiladas.

**`reglas/anuncios.json`**
- Lo genera un script Python (ver «Pruebas»), igual que `reglas/LEEME.md`.
- Regla 1: 105 dominios de terceros, **sin `media`**, porque deja reproductores en negro.
- Regla 2: regex de rutas `/pagead|gampad|adserver|adframe|prebid/` y `/ads.js`.

**`sidepanel/`**
- `vistas.js`: plantillas por perfil. Sin pantalla de inicio: solo las 4 tarjetas (más la tarjeta de anuncios y «Cuándo se aplica CLYAR»). Pulsar una abre su vista y pulsarla otra vez la cierra.
- `sidepanel.js`: lógica común.
  - `guardar({ aplicar })`: guarda y aplica en la pestaña activa (`aplicar: false` para anuncios, arranque y sitios fijados).
  - `enviar(msg, { inyectar })`: las acciones del usuario inyectan (sin aplicar ajustes); las consultas (`stats`, foco, `ttsStop`…) nunca.
  - Cerrar el perfil = `desactivarAqui()`. El interruptor de cabecera aplica o desactiva la pestaña.
  - `conAnuncios()` conserva `sinAnuncios` al elegir/cerrar perfil, restablecer y deshacer.
  - Se repinta con `chrome.storage.session.onChanged` (atajo, sitios fijados).
  - `?pestana=<id>` en la URL del panel: **solo para las pruebas** (panel abierto como pestaña). (0.4.8) `?ventana=<id>`: la pestaña activa de esa ventana, como el panel real.
  - (0.4.8) `origenResultado` (`{ tabId, url, titulo }`): el resultado se oculta en otra pestaña, se borra si su pestaña navega, e «Ir al texto» solo actúa en su página. `mostrarListaPerfiles` maneja «Cambiar ▾»; `html[data-modo]` (ratón/teclado) quita el anillo de «Pausar» tras un clic.
- `sidepanel.css`: estilos.

**`pictos/`**
- Sigue a la pestaña activa, pero **no carga CLYAR en ella**: si no está aplicada, estado neutro y «▶ Usar aquí» (`clyar-aplicar`).
- Secciones: «Iconos del texto», «Palabras de esta página», «Lugares y nombres», buscador y opciones.
- Pulsar un pictograma resalta la palabra en la página.

### `content/content.js`: mecanismos importantes
- **Arranque a petición (0.4.4)**: al cargarse **no aplica nada** ni escucha `chrome.storage`. Mensajes nuevos: `aplicar { ajustes }` (mezcla con `DEFAULTS` y fuerza `active: true`; desde F2 no lee `sitiosPermitidos`) y `desactivar`. `ping` responde `{ ok, version, aplicado }`.
- **`apagar()`**: `aplicarAjustes({ active: false })` + fuentes + estilo de anuncios + fuera el `class=""` vacío (si `<html>` no tenía `class`). **`desactivar()`**: `retirado = true`, `apagar()`, `AbortController` (`conSenal`: todos los oyentes de `document`), quita su `onMessage` y borra `window.__clyar`, `__clyarCargado` y los `globalThis.Clyar*` del mundo aislado. `enEspera` y los temporizadores de los `MutationObserver` no hacen nada con `retirado`. Criterio: `body.outerHTML`, `<html>` y `<head>` idénticos.
- **Relevo de versiones**: `window.__clyar` con `vivo()`, `version` y `retirar()` (= `apagar` + quitar oyentes; **no** borra las librerías, que ya son las de la versión nueva).
  - Al recargar la extensión, el script nuevo retira al antiguo, que sigue huérfano en las pestañas abiertas.
  - Por eso conviene subir `version` en el manifest cuando cambia el content script.
- **Guardas «clave»**: cada paso (tipografía, contraste, visual…) solo se recalcula si su ajuste cambió.
- **Agrupación de cambios**:
  - Los cambios se agrupan en un `requestAnimationFrame`, y las pestañas ocultas esperan.
  - Escalar letra: primero lee todos los tamaños y luego escribe.
- **Motor desde la página** (0.4.5): `calcular()` llama a `ClyarMotor` directamente; lo largo va al service worker. Un párrafo solo se adapta si sigue en pantalla 350 ms.
- **`parrafos()`**:
  - Usa `p, li, blockquote, dd` con más de 60 caracteres, fuera de `nav, footer, aside, form` y `.clyar-ui`. La lista se guarda en caché 1,5 s.
  - **Excluye los que contienen `iframe, video, audio, object, embed, ins`** (0.4.1).
- **`originales`** (`Map` de párrafo a `innerHTML`):
  - `restablecer()` **solo reescribe los párrafos adaptados**.
  - Las marcas (`.clyar-kw`, `.clyar-vocab`, iconos) se deshacen con `desenvolver` o `quitarIconos`, sin `innerHTML`.
  - `datosPagina()` analiza el HTML con `<template>`, que es inerte.
  - **No volver a reescribir párrafos enteros con `innerHTML`**: recrea iframes y vuelve el aviso de sandbox.
- **`aplicarAjustes`**: cada paso va en su propio try/catch.
- **Sin burbuja flotante** (0.4.4): se quitó `.clyar-flotante` y sus oyentes `mouseup`/`mousedown`.
- **Sin anuncios**, con dos capas. **Desde la 0.4.6 · F2 el ocultado cosmético NO está en `content.js`**, sino en `content/anuncios.js` (mismo código, movido; `content.js` solo conserva `PROTEGIDO` y `enEspera`):
  1. Red: `declarativeNetRequest`.
  2. Ocultado cosmético (`content/anuncios.js`, módulo aparte con su relevo `window.__clyarAnuncios` = `{ vivo, version, ocultos(), retirar() }`; guarda `ClyarCosmeticos` y borra la global; sus clases `.clyar-anuncio-*`/`.clyar-hueco` van en su propia hoja `#clyar-anuncios-estilo`, ya no en `content.css`):
     - `SELECTORES_ANUNCIO` exactos, más los cosméticos del sitio.
     - Etiquetas «Publicidad» detectadas en el texto, en atributos y en `::before`/`::after`. Solo se buscan en candidatos, dentro de `requestIdleCallback`.
     - `NO_ES_ETIQUETA` descarta los enlaces de menús y pies de página.
     - **VETO**: nunca se oculta lo que es o contiene `figure`, `figcaption`, `video`, `picture` o texto de artículo (un `p` de más de 120 caracteres). La etiqueta «Publicidad» gana a «contiene una imagen grande».
     - Dentro de un reproductor, el anuncio se hace invisible con `.clyar-anuncio-invisible` (`opacity: 0`), sin pararlo.
     - Un `MutationObserver` agrupa los cambios cada 500 ms.
     - «Permitir anuncios en esta web» se guarda en `sitiosPermitidos` (desde F2 desde el menú contextual).
     - (0.4.6 · F2) El módulo lee `settings.sinAnuncios` y `sitiosPermitidos` de `chrome.storage.local` y escucha sus cambios: encendido y no permitido → `encender()`; si no → `apagar()` (página idéntica). Colapsar huecos solo si `ClyarConfig.estilos.colapsarHuecos === true` (apagado).
- **Alto contraste**: las zonas de foto y vídeo se marcan con `clyar-medio` y no reciben fondo.
- **Temas de color** (0.4.2, `aplicarContraste`). Interruptores en `lib/config.js` → `estilos`: `tokens`, `respetarCapas`, `bordesSutiles`, `enlacesLimpios`, `placaLogos`, `medirLogos` y `colapsarHuecos` (este, apagado). Con uno en `false`, ese punto vuelve a la 0.4.1. `lib/config.js` se carga ahora como primer content script.
  - **Tokens**: `ClyarPerfiles.tokens(contrast)` → variables `--clyar-*` en `html.clyar-contraste`. Todo el CSS del tema y los colores de `content.css` sobre la página las usan, con el color antiguo como respaldo.
  - **`marcarCapas`**: elementos `absolute`/`fixed` que cubren ≥ 50 % de una foto (≥ 60×40) dentro de su tarjeta (hasta 4 niveles, ≤ 8 veces el área de la foto) → `.clyar-capa`. Ni ellos ni sus hijos reciben el tema.
  - **`marcarVelos`**: capas modales (fijas, o absolutas con `z-index ≥ 100`) que cubren ≥ 50 % de la pantalla, también las que aún están ocultas (se reconocen por su CSS) → `.clyar-velo-web`. Solo el velo se queda sin pintar; su contenido sí recibe el tema.
  - **Bordes**: `border-color: var(--clyar-borde)` (sutil). Sin `outline` en las `img`. Los campos de formulario llevan un `outline` del grosor elegido por el usuario en `--clyar-borde-control` (≥ 3:1). El foco va siempre en `--clyar-foco`.
  - **Enlaces**:
    - `marcarEnlacesTexto` pone `.clyar-enlace-texto` a los enlaces de `parrafos()` que no ocupan ≥ 80 % del párrafo (si lo ocupan, son titulares).
    - Solo esos llevan color de enlace, visitado y subrayado; el resto toma el color del texto y se subraya al pasar el ratón o al enfocar.
    - Con «Subrayar enlaces» (Alto Contraste) se subrayan todos: 1 px fuera del texto y 2 px dentro. Usa `:not(#clyar-nunca)` para ganar en especificidad.
    - **Especificidad**: la regla general del tema es (0,2,2). Las de enlaces deben superarla, por eso llevan `a:not(.clyar-capa)`. Desde la 0.4.3 llevan además `:not(.clyar-sin-tema)` (también en los descendientes, en vez de `*`); el orden relativo entre ellas no cambia.
  - **Iconos con máscara** (0.4.8, `marcarIconosMascara`, interruptor `estilos.iconosMascara`): elementos vacíos ≤ 64×64 con `mask-image` → `.clyar-icono-mascara`, pintados con `--clyar-texto` (su color es el `background-color`, que el tema igualaba al fondo). Las máscaras en `::before` no se tocan (usan `currentColor`).
  - **Placa de logos** (`marcarLogos`, en reposo):
    - Candidatos: `img` (svg/png/webp/gif o «logo/brand» en clase o `alt`) y `svg` en línea, de 12×8 a 320×120.
    - Medición: en los SVG, el color calculado de sus formas; en las imágenes, un canvas de 32 px (con `try/catch`; si la imagen es de otro origen, se usa la heurística: logo SVG o con nombre «logo» en tema oscuro → placa clara).
    - Solo se pone placa si el logo queda < 3:1 frente al tema; entonces `.clyar-placa-clara`/`-oscura` (`background` + `box-shadow`, sin cambiar el tamaño). Se recalcula al cambiar de tema.
  - **Tarjetas de noticia** (0.4.3, `marcarTarjetas`, interruptor `tarjetasNoticia` + `ajustes.estilos.tarjetas`):
    - Zona relacionada obligatoria: `aside`, `[role=complementary]`, `.ue-l-article__secondary-column`, clases o ids con related/relacionad/recirc/mas-leido/te-puede. Nunca en Taboola/Outbrain, anuncios, `nav/header/footer/form`.
    - marca.com: `aside.ue-c-cover-content[data-mrf-recirculation]` (lleva `figure` y un `header` dentro: no se vetan). La portada de elmundo.es (`article.ue-c-cover-content` fuera de zona relacionada) **no** se enmarca.
    - Genérico: foto ≥ 60×40 + enlace titular (25-200 caracteres o en h2-h4), ≤ 5 niveles; tarjeta ≤ 50 % del ancho y ≤ 6 veces el área de la foto, una sola foto grande, sin `p` de más de 120 caracteres.
    - Estilo: fondo `--clyar-superficie-alt` y borde con `box-shadow` (6 px de margen + 1 px de borde, o el acento con `tarjetasAcento`): **no ocupa sitio**. Con una vecina a menos de 14 px, `.clyar-tarjeta-junta` (borde por dentro).
    - Accesibilidad: `role="group"` y `aria-label="Noticia relacionada"` (sustituye un `aria-label` sin letras, como el «.» de Marca). Lo anterior se guarda en `data-clyar-tarjeta` y `quitarTarjetas()` lo devuelve.
    - Etiqueta visible opcional (`etiquetaTarjetaVisible`, apagada): `::before`; solo pone `position: relative` si la tarjeta no tiene nada posicionado dentro.
  - **Colores de la web** (0.4.3, `adaptarColoresWeb` + `ajustes.estilos.coloresWeb`, topes en `estilos.coloresWeb`):
    - Candidatos: padres de nodos de texto, controles, contenedores con borde (`hr, header, section, li, td…`) y formas de SVG en línea. Los SVG con placa no se tocan; para decidir la placa, con la función encendida solo cuentan sus formas acromáticas.
    - **Color original** (0.4.4): `fotoColores()` lo lee la primera vez que se pone el tema, **antes** de escribir su hoja y aunque «Adaptar colores» esté apagado (`colorOriginal`, WeakMap; sirve al cambiar de tema y al encenderlo en caliente). Los que falten (nodos aparecidos después) se leen con `leerSinTema`: `.clyar-sin-tema` solo en ellos (las reglas de color del tema la excluyen) y, si su color es el del tema, se hereda el original del antecesor ya leído. Límite conocido: un nodo sin color propio cuyo color venía de un antecesor que no es candidato se queda con el del tema.
    - **Ya no se aparta la hoja del tema en ningún caso** (hasta la 0.4.3 se hacía al cambiar de tema o al encender la función en caliente: 128-134 ms en marca.com; antes aún, en cada lote).
    - Proceso: `IntersectionObserver` (600 px) → cola → `requestIdleCallback`; lotes de 80 (máx. 200) y 10 tardíos (máx. 30) que se adaptan al tiempo. Fondo efectivo = primer antecesor opaco (con el tema); `background-image` en el elemento o 3 antecesores → no se ajusta. Texto grande (≥ 24 px o ≥ 18,66 px en negrita), bordes y SVG: 3:1; resto, 4,5:1.
    - Se escribe `--clyar-cw`, `--clyar-cw-borde`, `--clyar-cw-fill` y `--clyar-cw-stroke` en el estilo del elemento + clases `.clyar-cw*`; reglas con `:not(#clyar-nunca)`. Los enlaces del texto (`.clyar-enlace-texto`) se quedan con el enlace de la paleta.
    - Medidas para las pruebas: `window.__clyar.medidas()` (mundo aislado), con un `registro` de hasta 300 decisiones.
  - **Capas pasantes** (0.4.3, `marcarPasantes`, con `respetarCapas`): `position: fixed/absolute` + `pointer-events: none` → `.clyar-pasante`; ni ellas ni sus hijos reciben fondo (salvo placas, tarjetas y velos). Causa: en marca.com `div.ue-l-ns__dim--tags.ue-l-ns__dim--over` (z-index 15000, todo el ancho) tapaba el logo y el menú. **`elementsFromPoint` no ve los elementos con `pointer-events: none`**: para diagnosticar, buscar por rectángulo.
  - **Estilo en línea del autor** (0.4.3): `tomarEstilo(e, prop)` / `soltarEstilo(e, prop)` llevan la cuenta de las propiedades de CLYAR por elemento (tamaño de letra, colores) y devuelven el atributo `style` **tal cual** cuando no queda ninguna. Chrome escribe en el atributo los cambios de CSSOM más tarde: `soltarEstilo` lo lee antes de quitarlo, si no reaparece `style=""`.
  - **Huecos** (`colapsarHuecos`): tras ocultar anuncios, sube hasta 3 ancestros sin contenido visible → `.clyar-hueco`. Nunca `body/main/article` ni un contenedor con VETO. Si llega contenido nuevo, se reabre.
- **Emojis e iconos**: se quitan del texto mientras hay un perfil activo y se muestran solo en la ventana de pictogramas.
- **Personalización compartida**: lo que se cambia en Alto Contraste se guarda en `personal` y se aplica a los otros 3 perfiles.

## Historial de versiones (resumen)
- **0.1–0.2**: prototipo, 4 perfiles, panel lateral sin pantalla de inicio, logos, algoritmo de resumen, rendimiento.
- **0.3.x**: ventana de pictogramas aparte, emojis fuera del texto, «Sin anuncios» (red y cosmético), relevo de versiones.
- **0.4.0**: «Sin anuncios» rehecho tras el diagnóstico en marca.com:
  - cosméticos por sitio, etiquetas en `::before` y VETO;
  - anuncios en reproductor con `opacity: 0`;
  - 105 dominios más la regla de rutas;
  - `demo/anuncios-test.html`.
- **0.4.1**: sin aviso de iframe sandbox. Los párrafos con incrustados no se adaptan y `restablecer` no reescribe HTML innecesariamente.
- **0.4.2** (30/11/2026): temas de color sin fotos tapadas, con placa para logos, tokens WCAG y estilo limpio. Ver «Versión 0.4.2» y `content.js` → «Temas de color».
- **0.4.3** (01/12/2026): paletas de acento, tarjetas de noticia, colores de la web adaptados conservando el matiz, capas pasantes (logo de Marca) y estilo del autor devuelto exacto. Ver «Versión 0.4.3».
- **0.4.4** (02/12/2026): arranque a petición, estado por pestaña, sitios fijados, arranque automático opcional, anuncios independientes del perfil, atajo e indicador, sin burbuja, colores leídos antes del tema. Ver «Versión 0.4.4».
- **P3** (03/12/2026): materiales de evaluación de usabilidad sobre la 0.4.5, sin cambios de la extensión. Tag `p3-evaluacion`. Ver «Bloque P3».
- **0.4.5** (03/12/2026): motor de texto solo de algoritmos (`lib/motor.js`, textos largos en el service worker), «🔒 En tu equipo», voz solo local, ARASAAC con palabras sueltas y sin conexión, huella del motor y buscador de palabras prohibidas. Ver «Versión actual».
- **0.4.9** (08-09/12/2026): vuelven las 4 tarjetas de perfil, resumen sin referencias ni citas (Wikipedia), sin cortes en abreviaturas, título sin el sufijo del sitio, resumen corto por apartados, datos de página con estructura, resumen completo en una ventana aparte, «📰 Resumen corto» y «📖 Resumen completo» juntos y «Opciones de la página» al final. Ver «Versión 0.4.9».
- **0.4.11** (27/12/2026): para la segunda ronda de expertos y los usuarios: resumen completo más largo en noticias (H6), mensajes claros y mínimos únicos (H5), perfil siempre en la cabecera (ítem 11), panel menos cargado e icono de menú ☰ visible con los temas. Comprobada por el usuario; tag `p3-evaluacion-3` en `ad42515`. Ver «Versión 0.4.11».
- **0.4.10** (26-27/12/2026): arreglos tras la evaluación de EcoPantry: logos pintados como imagen de fondo con placa (H1), subtítulos de las dos selecciones (H4), tamaño de letra y regla a la vista en LF y TDAH y HEX primero con «Más opciones de color» en Alto Contraste (H2-H3), resumen completo medido sin cambios (H6), errores de color junto al campo y confirmación de «Mi tema» (1.8), dos datos nuevos de observación (1.9), materiales de usuarios con las dos noticias reales y borrador de la memoria. Comprobada por el usuario; tag `p3-usuarios` en `51971b6`. Ver «Versión 0.4.10».
- **0.4.8** (08/12/2026): Dislexia con «Resumir toda la página», techo ampliado a 45 si faltan puntos, ejemplos de la compresión fase 2 (apagada), iconos con máscara visibles con los temas (Wikipedia), `soltarEstilo` sin depender del orden, resultado ligado a su página y panel más corto (fila «Perfil: … Cambiar ▾», resultado arriba). Ver «Versión 0.4.8».
- **0.4.7** (08/12/2026): resumen extractivo por perfil (opciones del motor, idea sin repetir, compresión por borrado seguro, filtro de enlaces) y paridad del panel en LF, Dislexia y TDAH. Ver «Versión 0.4.7».
- **0.4.6** (en curso, 03/12/2026): cabecera mínima (C), letra ajustada al ancho (B), letras capitulares visibles con los temas (capitular) y nada se marca ni se analiza solo, con migración de ajustes (D) y panel minimalista (F: sin tarjeta de estado, anuncios con solo el interruptor y limpieza siempre con `content/anuncios.js`, pie mínimo y «Ver guía de CLYAR») y documentación P3 al día (E; tag `p3-evaluacion-2` pendiente de la comprobación del usuario en Chrome). Ver «Versión 0.4.6».

## Plan 0.5.0 anterior «Resumen y Lectura Fácil naturales y fieles» (24/11/2026) · **sustituido el 02/12/2026**
- **Fase 2 CANCELADA** (generación de texto, pasada de fluidez, embeddings: fuera por la regla fija) y Fases 3-4 sustituidas por la Etapa 3 del plan del 02/12/2026. Lo de abajo queda como historia; lo de las Fases 0 y 1 (`nlp.js`, `calidad.js`, corpus, métricas) se reutiliza.
- **Plan completo**: `C:\Users\Administrador\.claude\plans\quiero-que-leas-todos-memoized-brook-of-a24a747f-9204-4ad9-8350-818a0b2584fe.md`.
- **Diagnóstico**:
  - La salida mala del caso MARCA Leyenda («Sintió orgullo. Por hacer historia. Por su trabajo.») venía del sistema de generación anterior, ya retirado: sus instrucciones pedían «máximo 15 palabras» y «una idea por frase», lo que lleva a trocear e inventar.
  - `Mock.simplificar` devuelve esa frase **sin cambios**: tiene 21 palabras y el corte de `partirFrase` es a partir de 22.
- **Orden de fases acordado** (commit en cada una):
  - **0.** Preparación: git, Node portable, línea base y corpus.
  - **1.** `lib/nlp.js` mínimo (sílabas, INFLESZ y detector de verbo) + `lib/calidad.js` (`revisar` / `reparar`).
  - **2.** (cancelada).
  - **3.** `lib/simplificar.js` por reglas.
  - **4.** Stemmer Snowball, BM25, tipo de texto y palabras clave YAKE.
  - **Cierre**: versión 0.5.0.
- **Decisiones del usuario**:
  - **INFLESZ solo informativo**, con alarma si empeora; no es criterio de aceptación.
  - **Métrica principal de naturalidad**: % de frases de menos de 6 palabras, longitud media entre 8 y 18 y repeticiones.
  - **Detector de «sin verbo»**: solo marca con alta confianza. Enseñar al usuario cuántas frases del corpus salen sospechosas antes de usarlo para reparar.
  - **Sin palabras añadidas por el motor** (p. ej. «premio») salvo que estén en la tabla de paráfrasis. Tiempo verbal coherente.
  - **`tests/REVISION_MANUAL.md`**: 10 salidas para que el usuario las puntúe del 1 al 5.
  - **Node portable**: solo desde nodejs.org, con el SHA-256 verificado, en `%LOCALAPPDATA%\clyar-node`.
  - **Corpus**: BOE, Wikipedia (citada) y textos redactados. Fuentes en `tests/corpus/FUENTES.md`.
  - **Todo configurable** desde `lib/config.js`.
- **Estado**:
  - **Fase 0 terminada** (24/11/2026, commit «Fase 0»):
    - Node portable v26.13.1 en `%LOCALAPPDATA%\clyar-node\node-v26.13.1-win-x64\node.exe`, con el SHA-256 verificado contra `SHASUMS256.txt` de nodejs.org. Queda fuera del proyecto.
    - `tests/corpus/`: 30 textos. `FUENTES.md` recoge las licencias: 6 BOE, 6 Wikipedia y 18 redactados con nombres ficticios.
    - `tests/referencias/`: 10 adaptaciones escritas a mano.
    - `tests/baseline/mock-0.4.1.js`: copia literal del motor 0.4.1.
    - `tests/metricas.js` y `tests/evaluar.js` (`--md`, `--detalle 01,02`, `--solo`) → `tests/RESULTADOS.md`.
  - **Diagnóstico confirmado ejecutando el Mock**: `Mock.simplificar(MARCA)` devuelve la frase idéntica.
  - **Fallos de la línea base vistos en el corpus**:
    - «Así, aprovecha…», en presente cuando el original está en pasado;
    - «adelanta la presión y cerrando», con el gerundio suelto;
    - «Mientras que el Sierra Norte…», una subordinada sin oración principal;
    - la «idea» del resumen repite el primer punto;
    - `entidades()` parte «MARCA Leyenda» en dos datos.
  - **Fase 1 terminada** (24/11/2026, commit «Fase 1»). **La extensión aún no carga `nlp.js` ni `calidad.js`**: se añadirán cuando el motor los use (Etapa 3). `lib/config.js` sí se carga desde la 0.4.2, como primer content script (tiene la sección `estilos`). En la Fase 2, poner `nlp.js` y `calidad.js` detrás de él y añadir `config.js` a los HTML del panel. `tests/evaluar.js` y `tests/unit.js` siguen dando lo mismo con este cambio (comprobado).
    - **`lib/config.js`** (`ClyarConfig`):
      - todos los interruptores comentados;
      - `aplicar(ajustes)` hace una mezcla profunda;
      - `log()` escribe solo si `debug` está encendido.
    - **`lib/nlp.js`** (`ClyarNLP`):
      - `frases()`, que pega «1.» y «a)» a su frase;
      - `palabras()`, `silabas()`, `szigriszt()` e `inflesz()` (bandas: <40, 40-55, 55-65, 65-80, >80);
      - `verboConjugado()` → `'si'|'no'|'duda'`, conservador, más `esTitulo()`, `verbosDe()` y `verbosRepetidos()`.
    - **`lib/calidad.js`** (`ClyarCalidad`):
      - `revisar(original, adaptado, perfil)` → `{ ok, problemas[] }`. Los problemas son graves (`sin_verbo`, `invento_frase`, `datos_perdidos`, `negacion_perdida`) o avisos (`subordinada_suelta`, `muchas_cortas`, `inicio_repetido`, `verbo_repetido`, `invento_palabra`, `conector_perdido`, `inflesz_empeora`);
      - `reparar()` aplica, en orden: unir verbo repetido → quitar frases con >50 % de palabras inventadas → unir fragmentos sin verbo → unir subordinadas sueltas;
      - tabla `RELACIONES` (temporal, causal, adversativa, condicional, finalidad) y `permitir()`, que usará la tabla de paráfrasis de la Fase 3.
    - **Pruebas**:
      - `tests/unit.js`: 20 pruebas, todas pasan;
      - `tests/informe-verbos.js` → `tests/INFORME_VERBOS.md`;
      - `tests/evaluar.html`: evaluación en el navegador con `tests/corpus/corpus.js`, que genera `evaluar.js --md`.
    - **Resultado del detector**: 0 falsos «sin verbo» en las 162 frases originales; los 6 que marca son rótulos reales. Sospechosas: 13 de 162.
    - **MARCA MALA tras `reparar()`**: «El seleccionador sintió emoción y orgullo. Recibió el MARCA Leyenda por hacer historia.». Pasa la revisión; queda el aviso de la relación temporal perdida.
  - Regenerar frases con un modelo: **descartado** (regla fija).
  - **Siguiente**: bloque P3 y luego Etapa 3 (0.5.0), cada uno con plan y OK del usuario.

## Copia de seguridad
- **Qué copiar**: la carpeta `C:\Users\Administrador\proyectos\proyecto_1` **completa**. Incluye `.git`, es decir, todo el historial. La copia la hace el usuario a mano, a un disco externo, cuando quiere. No hay scripts. GitHub (privado) guarda `main` y los 4 tags, pero no la rama `cliente`: no sustituye a esta copia.
- **Restaurar**: copiar la carpeta de vuelta (a la misma ruta u otra) y abrirla en VS Code; `git log` y `git status` funcionan tal cual.
  - Si cambia la ruta, al cargar la extensión en Chrome cambia su ID: se pierden los datos guardados de CLYAR (ajustes, historial…) y hay que volver a asignar el atajo.
- **Copias antiguas que el usuario borrará a mano cuando lo decida** (no tocarlas):
  - la carpeta original en OneDrive (`…\OneDrive - UFV\Documentos\3_ING_INFORMATICA\IPO_2026_2027\proyecto_1`);
  - `C:\Users\Administrador\repos-git\` (copia de `.git` y bundle del 03/12/2026, de un intento anterior).

## Pendiente
- **Comprobación del usuario en su Chrome de la 0.4.4** (↻ en `chrome://extensions`):
  - una página recién abierta no cambia hasta pedirlo; el interruptor de cabecera, «Aplicar aquí», cerrar perfil y el punto verde del icono;
  - **atajo**: `chrome://extensions/shortcuts` debe mostrar Alt+Mayús+L (si sale vacío, hubo choque: elegir otro); pulsarlo en una noticia aplica el último perfil y otra vez lo quita; comprobar que no cambia el idioma del teclado de Windows (si lo hace: Ctrl+Mayús+Y); sin perfil nunca elegido, abre el panel;
  - «Sin anuncios» apagado tras actualizar (migración) y que elegir perfil no lo enciende;
  - «Mantener en este sitio» en marca.com y www.marca.com.
- **Comprobación del usuario en su Chrome de la 0.4.5** (↻ en `chrome://extensions`): ver la lista en «Versión actual» → «No verificado» y el resumen de la sesión del 03/12/2026 (etiqueta «🔒 En tu equipo», «Escuchar» con una voz Microsoft, pictogramas sin conexión).
- **Cierre de la Práctica 3** (plan del 26/12/2026; ver «Evaluación EcoPantry y plan 0.4.10»):
  - Fase 1 · 0.4.10: **terminada el 27/12/2026** (1.1-1.9 y la corrección 3.1 de la memoria). 1.7: comprobada por el usuario en su Chrome (H1 en El Periódico; El Mundo y marca.com igual que antes; letra y regla a la vista; subtítulos; errores de color y diálogo de «Mi tema»; «Pausar»). Tag anotado **`p3-usuarios` = `51971b6`**; `p3-evaluacion` (`644c678`) y `p3-evaluacion-2` (`f644762`) no se han movido. Después se hizo la 0.4.11;
  - **0.4.11: comprobada y congelada** (28/12/2026, tag `p3-evaluacion-3` = `ad42515`). Siguiente: enviar el zip a EcoPantry (segunda ronda) y las sesiones con usuarios. Entre ese tag y la última sesión no se cambia código;
  - antes de las sesiones: abrir la hoja de tareas nueva (`demo/usabilidad/index.html`) y las dos noticias, (los criterios de éxito ya están fijados: memoria, sección 4, y guía del moderador);
  - D2 (¿test con usuarios ya hecho?) y D4 (fecha de entrega): las decide el equipo o el profesor;
  - D1: preguntar al profesor por el enlace público si no hay prototipo de la P2;
  - D3: **resuelta**. La primera ronda se queda como está; falta la segunda, completa y nueva, de E1-E6 con la 0.4.11;
  - encuesta: **hecho**. El Google Forms de los usuarios tiene los mismos 30 ítems que `usabilidad/encuesta.md` (comprobado por el usuario); los 25 de los expertos son a propósito (sin las abiertas 21-25);
  - **Objetivos medibles con usuarios** (29/12/2026, propuesta del equipo; memoria, sección 2, guía del moderador y plantilla del informe, 4.2): T1 ≥ 4 de 5 en ≤ 90 s con ≤ 1 error; T2 ≥ 4 de 5 en ≤ 120 s; T3 ≥ 4 de 5 en ≤ 180 s y todos ven «Se lee mal» antes de corregir; SUS > 68; ítems 26-30 con media ≥ 4.
    - Comprobado con el camino mínimo (3, 4 y 7 acciones) y los tiempos de la primera ronda: ninguno es imposible. T1 es exigente (E1, 120 s; E5, 40 s con éxito parcial); T2, sin margen (E1, 120 s); T3, holgado (E1 y E3, 60 s), y sus 180 s coinciden con el máximo por tarea, así que el tiempo no añade nada al éxito.
    - Lo que precisó Claude (por confirmar): los ítems 26-30, cada uno por separado (en la primera ronda el 27 dio 3,3); el reloj se para con la carga y el aviso de cookies; qué cuenta como error; «vio Se lee mal» se anota en comentarios (el CSV no cambia);
  - Fase 2: 5 usuarios U1-U5 con `p3-evaluacion-3`, o el número real explicado;
  - Fase 3: borrador en `docs/p3/memoria-borrador.md` (commit «P3 · borradores de la memoria»), con huecos `[PENDIENTE: …]` (D1, D2, segunda ronda, usuarios, anexos). La memoria final, en PDF accesible; la revisa alguien del equipo que no la escribió. Lo que la práctica pide sobre cómo se desarrolló el proyecto va solo en la memoria del equipo, nunca en el repo;
  - El Periódico: el icono de menú, arreglado en la 0.4.11; el de usuario (tema claro) y «Suscríbete…» (tema oscuro), límites documentados.
- **Bloque P3**: hecho (tag `p3-evaluacion`, 0.4.5). **Tag `p3-evaluacion-2` creado el 26/12/2026** sobre `f644762` (0.4.9). La evaluación de expertos la hizo EcoPantry el 14/12/2026.
- **0.4.6 en curso** (ver «Versión 0.4.6»; `manifest.json` ya en 0.4.6): C, B, capitular, D, F y E hechos. Falta la comprobación del usuario en su Chrome (cabecera, pie, «Ver guía de CLYAR», «Sin anuncios» y su menú «Permitir», migración de ajustes desde la 0.4.5 y capitular en Marca), que se hará ya con la 0.4.7.
- **0.4.9 hecha** (08-09/12/2026; ver «Versión 0.4.9»): comprobada por el usuario en su Chrome el 09/12/2026, evaluada por EcoPantry el 14/12/2026 y etiquetada como `p3-evaluacion-2` el 26/12/2026. Queda pendiente puntuar `tests/REVISION_MANUAL.md` (regenerado en la 0.4.11). Las líneas de la 0.4.6-0.4.8 de abajo que piden comprobarlas en Chrome se dan por cubiertas con la comprobación de la 0.4.9.
- **0.4.8 hecha** (08/12/2026; ver «Versión 0.4.8»), revisada por el usuario (OK con 5 decisiones, ya aplicadas: «ya es corto» sin rótulos, fase 2 apagada, audiolibros fuera, excepción de 45 documentada, severidad 1 de «Cambiar ▾»); **pendiente de su comprobación en Chrome**: «Este texto ya es corto» con un artículo de ley (pocas frases y rótulos), iconos de Wikipedia con tema oscuro, resultado ligado a su página (cambiar de pestaña, navegar, «Ir al texto»), fila «Perfil: … Cambiar ▾» con ratón y teclado, resultado arriba con «✕ Cerrar resultado», «Pausar» sin doble borde tras un clic en el panel lateral real, Dislexia con «Resumir toda la página». La comprobación en Chrome se hace ya con la 0.4.8 (incluye lo pendiente de la 0.4.6 y la 0.4.7); después, tag `p3-evaluacion-2` sobre el commit que diga.
- **0.4.7 hecha** (puntos 0-5, 08/12/2026; ver «Versión 0.4.7»), **pendiente de la revisión del usuario** (la 0.4.8 resolvió en parte el hallazgo de T1 y escribió los ejemplos de la fase 2): boceto de los 3 paneles (ya programado), ejemplos de la compresión fase 2 (aposición y relativa final, apagadas), el hallazgo de T1 (techo de 30 y «ya es corto» en el escenario 1), el criterio «≥ 90 % dentro del tope» que no se alcanza (LF 75 %, Dislexia 62,5 %, TDAH 83,3 % en noticias y reportajes) y la cobertura de cifras y nombres por debajo de la 0.4.6. Después, comprobación en su Chrome (0.4.6 + 0.4.7) y tag `p3-evaluacion-2` sobre el commit que diga. Etapa 3 solo con su OK.
- **Etapa 3 (0.5.0)**: **esperar a que el usuario lo diga**. Se hará en la rama `etapa-3` (no en `main`), con plan y OK.
- **Comprobación del usuario en su Chrome de la 0.4.3** (recargar la extensión): tarjeta de Marca enmarcada, logo de Marca visible, rojo de Marca y colores de error/correcto, selector de paleta y los dos interruptores del panel.
- **Tarjetas y colores de la web en otras webs**: solo probados en marca.com, elmundo.es (portada: nada enmarcado) y Wikipedia. Los umbrales de la detección genérica de tarjetas no se han probado en otra maquetación.
- **Comprobación del usuario en su Chrome** de la 0.4.2 (recargar la extensión):
  - que no vuelva a salir el botón «Errores» en `chrome://extensions` tras usar los perfiles, la pausa y la recarga en Marca;
  - que con tema oscuro se vea la foto de la tarjeta «El futuro de RTVE…» y el logo de El Mundo.
- **Marca con el consentimiento decidido (aceptado y rechazado)**: sin probar.
  - `consent.mjs` abre una ventana visible y espera a que el usuario pulse en el aviso; el 30/11/2026 nadie pulsó y se agotó el tiempo.
  - Hay que repetirlo con el usuario delante (comprobar si, ya con anuncios cargados, se bloquea alguna imagen editorial).
- **`colapsarHuecos`** (`lib/config.js`, apagado): encenderlo solo tras probarlo en una segunda web con otra maquetación.
  - En marca.com solo colapsa contenedores vacíos (scripts de anuncios).
  - 20minutos, wordreference y elmundotoday no muestran anuncios antes del consentimiento, así que no sirvieron de prueba.
- **Huecos que no son de CLYAR**: 20minutos reserva bajo el menú un espacio de anuncio que ninguna regla reconoce (0 ocultos). No se toca.
- **Parte B del plan de anuncios**, sin hacer (desde la 0.4.6 · F2 la parte cosmética corre en todas las páginas con «Sin anuncios» encendido, solo en el marco principal):
  - El anuncio superpuesto de Marca está **dentro del iframe de Dailymotion** (otro origen) y el content script no llega a él. Opción prevista: un content script `all_frames` **solo para Dailymotion** (YouTube no).
  - Decidir si se bloquea `imasdk.googleapis.com` y `media`, comprobando que el vídeo no quede en negro ni sonando.
- **Funding Choices** (`fundingchoicesmessages.google.com`, bloqueado): falta comprobarlo en una web que lo use como aviso de cookies, para ver que no rompe el consentimiento.
- **Prioridad C**, solo si quedan huecos: puntuación de anuncios y barridos extra.
- **Manual del usuario en Marca**, con el consentimiento dado por él: anuncios ocultos, fotos visibles y vídeo reproduciéndose.
- **GitHub**: hecho el 30/12/2026, en privado; falta que el usuario invite al profesor. **Chrome Web Store: no se hará.**

## Pruebas
- **Motor de texto, dentro del proyecto, en `tests/`** (desde 0.5.0 en curso):
  - Node no está en el PATH. Se usa `"$LOCALAPPDATA/clyar-node/node-v26.13.1-win-x64/node.exe" tests/evaluar.js --md`.
  - `evaluar.js` carga cada configuración en un contexto `vm` aislado.
    - Los scripts de `lib/` salen del manifest, en el mismo orden.
    - La línea base es `tests/baseline/mock-0.4.1.js`.
  - Todas las configuraciones se miden con el mismo instrumento: `tests/metricas.js`, más `lib/nlp.js` y `lib/calidad.js` cuando existen.
- **Las herramientas de prueba de la extensión en Chrome están fuera del proyecto** y pueden haberse borrado:
  - **Chrome for Testing 158** en `%LOCALAPPDATA%\clyar-cft\chrome-win64\chrome.exe` (descargado de `storage.googleapis.com/chrome-for-testing-public`, 30/11/2026).
  - **CDP con el Node portable** (trae `WebSocket` de serie, no hace falta Python ni pip). Scripts de la sesión del 30/11/2026, en su scratchpad:
    - `cdp.mjs` (clases `Navegador` y `Pestana`);
    - `diag1-3.mjs` (diagnóstico de la tarjeta de Marca);
    - `consent.mjs` (ventana visible: el usuario pulsa en el aviso de cookies);
    - `demo-base.mjs` (capturas de las demos por tema y perfil);
    - `check-estilos.mjs` y `check-anuncios.mjs` (criterios automáticos);
    - `web-despues.mjs` (webs reales).
  - Scripts de la sesión del 01/12/2026 (0.4.3), en `%LOCALAPPDATA%\Temp\claude\25fc93ca61845b1e\0e993aca-8cb2-4766-bd6a-51b7272aa538\scratchpad\`: `check-tarjetas.mjs`, `check-colores.mjs`, `check-tardios.mjs`, `check-pasante.mjs`, `check-marca.mjs`, `perf-marca.mjs` (parpadeo y tiempos), `panel.mjs` (panel abierto como pestaña; el id de la extensión se saca con `chrome.runtime.id` desde el content script), `capturas.mjs`, `webs.mjs`, `check-anuncios2.mjs` (cuenta los avisos de sandbox frente a la página sin CLYAR).
  - Scripts de la sesión del 02/12/2026 (0.4.4), en `%LOCALAPPDATA%\Temp\claude\25fc93ca61845b1e\82dabd57-a9f8-4521-90bf-0aba8194ee17\scratchpad\`: `e1.mjs` (banco: `lanzar` encuentra el service worker de CLYAR y da `nav.sw(expr)`, `nav.tabId(url)`, `nav.guardar(obj)`; `HUELLA_DOM`, `diferencias`), `test-a.mjs` … `test-g.mjs` (un punto cada uno; «test-a» = la prueba de la Etapa 1, inyección a petición), `test-igual.mjs` (estilos calculados 0.4.3 frente a 0.4.4, 21 casos), `test-marca.mjs`, `test-pictos.mjs`, `capas.mjs`. `cdp.mjs` acepta `CLYAR_PROYECTO` para cargar otra versión (p. ej. un `git worktree` de un commit anterior, que luego se quita con `git worktree remove`).
  - Los antiguos scripts de Python (`cdp.py`, `reglas.py`…) ya no existen.
- Si hacen falta, se recrean así (**lecciones de Chrome 158**):
  - Lanzar Chrome for Testing con `--remote-debugging-port`, `--load-extension=<proyecto>`, `--disable-extensions-except=<proyecto>` y un perfil temporal.
  - Esperar unos 3 s tras arrancar: si no, el content script no se inyecta en la primera página.
  - **Manejar CLYAR desde su service worker** (0.4.4: ya no hay content script al cargar). **Chrome 158 trae otros service workers de extensión propios de Chrome**: hay que elegir el de CLYAR por `chrome.runtime.getManifest().name`. El de CLYAR **sí** expone `chrome.scripting`, `chrome.storage` y las funciones de `background.js` (`aplicarEn`, `desactivarEn`, `estadoDe`, `alMenu`, `alternarEnPestana`…). La nota antigua («el service worker no expone `chrome.*`») era por haber mirado otro.
    - Las páginas de la extensión abiertas por CDP no exponen `chrome.*` a `Runtime.evaluate`, pero su propio código sí funciona: el panel se prueba abriéndolo como pestaña con `?pestana=<id>` y pulsando sus botones.
    - `Extensions.setStorageItems` no reconoce las extensiones cargadas con `--load-extension`.
    - **Recargar la extensión en una prueba** (= ↻ de `chrome://extensions`):
      - usar `Extensions.loadUnpacked { path }` con la misma carpeta: mismo id, y dispara `onInstalled` «update»;
      - `chrome.runtime.reload()` **no** sirve: en Chrome for Testing, una extensión pasada con `--load-extension` no vuelve a cargarse;
      - reiniciar Chrome tampoco dispara «update».
    - DevTools puede volver a crear un mundo aislado **vacío** de CLYAR en un proceso donde ya lo hubo: para «sin CLYAR» hay que mirar que no tenga `__clyar` ni `Clyar*`, no que no exista.
    - Una pestaña en segundo plano no ejecuta `requestAnimationFrame`: CLYAR aplica al verse (traerla con `Target.activateTarget`), y `captureScreenshot` falla en una pestaña oculta.
    - Si una prueba se cuelga, su Chrome for Testing puede quedar abierto en su puerto: usar otro puerto. **No matar `chrome.exe` en bloque** (cerraría también el Chrome del usuario).
  - Servir las demos por HTTP local (en `file://` el content script necesita el permiso de archivos).
  - El `clip` de `Page.captureScreenshot` va en coordenadas del documento: hay que sumar `scrollY`.
  - Scripts de la sesión del 03/12/2026 (0.4.5), en `%LOCALAPPDATA%\Temp\claude\s\965507291412\scratchpad\` (copias de los de la 0.4.4 más): `perf.mjs <etiqueta> largo,marca` (tareas largas antes/después; `perf-antes.json`, `perf-despues.json`), `hacer-largo.mjs` (artículo de 5.000 palabras con el corpus, en `web/`; no va al proyecto por las licencias), `bench-node.mjs`, `diag-tarea.mjs` (Profiler de CDP: qué hay dentro de una tarea larga), `test-ui.mjs`, `test-voz.mjs`, `test-voz2.mjs` (voces simuladas), `test-arasaac.mjs` (sin conexión con `Fetch.failRequest` en el service worker, y CSP estricta), `csp-sonda.mjs`, `texto-igual.mjs` (texto de dos versiones), `rep.js` (sustitución única que respeta CRLF). Ojo: al escribir código desde plantillas de JS se pierden las barras de `\p{L}` o `\s`: comprobar con `node --check`.
- Scripts de la sesión del 03/12/2026 (bloque P3), en `%LOCALAPPDATA%\Temp\claude\s\750334413710\scratchpad\`. Importan `e1.mjs` y `cdp.mjs` de la carpeta de la 0.4.5.
  - `p3-escenarios.mjs`: las 3 tareas, los mensajes, 0 peticiones externas, el reinicio de 3 pasos y lo que queda guardado.
  - `p3-contador.mjs`: el hallazgo H1-T2.
  - `p3-sus.mjs`: la calculadora.
  - `p3-quitar.mjs`: quitar y volver a cargar la extensión borra su almacenamiento.
- **Criterios que deben seguir cumpliéndose**:
  - (P3) `node tests/unit.js` 34 de 34 (con la privacidad); los escenarios de `demo/usabilidad/` sin peticiones fuera del servidor local; el reinicio de 3 pasos deja el escenario 2 idéntico a como era sin CLYAR.
  - (0.4.5) `node tests/unit.js` 32 de 32 (incluye 0 palabras prohibidas y la huella del motor); 0 tareas de más de 50 ms en la página al simplificar una noticia larga; textos idénticos a la versión anterior si el motor no cambia; sin conexión, los pictogramas ya vistos se ven y un fallo de red no se guarda.
  - (0.4.4) Página sin tocar: 0 scripts de CLYAR y sin marcas `clyar` (desde F2, con «Sin anuncios» apagado; encendido, solo `content/anuncios.js`); `getRegisteredContentScripts()` vacío en `'demanda'`; elegir perfil no cambia `getEnabledRulesets()`; desactivar deja `body.outerHTML`, `<html>` y `<head>` idénticos y sin globales; dos pestañas independientes; estilos calculados idénticos a la 0.4.3 (`test-igual.mjs`).
  - En `demo/anuncios-test.html`:
    - se ocultan `#ad-texto, #ad-data, #ad-before, #ad-grande, #ad-en-video`;
    - siguen visibles `#menu-publicidad, #foto-editorial, #texto-1, #texto-2, #reproductor, #video, #controles, #foto-banner, #relacionadas, #editorial-sticky`;
    - el vídeo sigue avanzando;
    - al desactivar, la página queda idéntica;
    - 0 avisos de sandbox **causados por CLYAR**, y el `#embed` no se recrea.
      - Ojo: Chrome da 1 aviso de sandbox al cargar la propia demo, que tiene ese iframe. Sale igual sin la extensión; hay que contar solo los avisos posteriores a la carga.
  - En `demo/estilos-test.html`, con cualquier tema:
    - la foto de `#tarjeta-capa` se ve (`#capa-tarjeta` con `.clyar-capa` y fondo transparente);
    - los logos oscuros llevan placa clara en los temas oscuros y el logo claro, placa oscura en los claros;
    - las `img` no llevan `outline`;
    - solo hay 1 negrita (la `<strong>` original).
  - En marca.com:
    - 0 errores atribuibles a CLYAR y las fotos editoriales visibles;
    - la foto de la tarjeta BT de la columna lateral se ve con tema oscuro;
    - el velo del aviso de cookies sigue translúcido (`.clyar-velo-web`).
  - Contrastes: `node tests/contrastes.js` sin fallos (cada tema × paleta y colores con significado en daltonismo, ΔE ≥ 0,1 tras simular). `node tests/colores.js`: 13 de 13.
  - En `demo/estilos-test.html` (0.4.3), con oscuro, claro, deuteranopía, Alto Contraste y las 5 paletas:
    - enmarcadas `#tarjeta-capa, #tarjeta-sin-capa, #tarjeta-ue, #rel-1, #rel-2`; **no** `#no-tarjeta, #portada-1, #portada-2, #columna, #articulo`; rectángulos idénticos con el interruptor encendido y apagado;
    - `#rojo-marca-*`, `#error`, `#correcto`, `#svg-marca` y el kicker de la portada ≥ mínimo con Δmatiz ≤ 8° (≤ 6° los de significado); `#texto-degradado` y `#texto-sobre-imagen` sin ajustar;
    - `#capa-pasante` y su hija con fondo transparente;
    - apagar en caliente deja 0 elementos con color adaptado y al desactivar CLYAR el `body` queda **idéntico** (`outerHTML`).
  - En marca.com (0.4.3): 3 tarjetas BT enmarcadas, foto con píxeles idénticos con y sin recuadro, logo de Marca visible (sin el velo del aviso), lote más largo ≤ 16 ms y 0 fotogramas sin tema.
  - Ojo al medir: la rueda simulada (`Input.dispatchMouseEvent` mouseWheel) **no desplaza** en Chrome for Testing sin interfaz; usar `scrollTo` en cada fotograma.
  - En elmundo.es: ninguna foto de `figure` oculta.
  - En Wikipedia: nada cambia.
- **Desde el 26/12/2026 (0.4.10), los scripts de CDP están en una carpeta estable: `%LOCALAPPDATA%\clyar-pruebas\`** (capturas en `capturas\`). Se usan desde ahí; ya no hace falta buscarlos en las carpetas Temp de cada sesión.
- Los scripts de CDP (`cdp.mjs`) cargan la extensión desde `C:/Users/Administrador/proyectos/proyecto_1` (o desde `CLYAR_PROYECTO`). El ID de la extensión descomprimida depende de la ruta: en la carpeta nueva es `dnghphlilgcmdmjlhddlafapklajbcgn`. Se calcula con SHA-256 de la ruta en UTF-16LE; las 32 primeras cifras hexadecimales se pasan a las letras a-p.
- **Prueba manual rápida**:
  1. ↻ en `chrome://extensions` y recargar la pestaña.
  2. Recorrer los 4 perfiles, la pausa y «Restablecer».
  3. Mirar que no aparezca el botón «Errores».
