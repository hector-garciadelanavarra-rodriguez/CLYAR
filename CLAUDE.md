# CLYAR · Estado del proyecto (leer antes de tocar nada)

Este archivo es el traspaso entre sesiones de Claude. Claude Code lo carga solo al abrir esta carpeta.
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
- Tiene **4 perfiles**: Lectura Fácil, Dislexia, Foco TDAH y Alto Contraste.
- Toda la interfaz está **en español**, y el usuario escribe en español.

## Restricciones y preferencias del usuario (respetarlas siempre)
- Código: **HTML, CSS y JS plano, sin build** (sin npm, bundlers ni frameworks).
- **Coste 0 y sin mantenimiento**:
  - IA: la integrada en Chrome (Gemini Nano: Prompt API y Summarizer) con **«Modo demo»** de respaldo por reglas (`lib/mock.js`).
  - Sin servidores ni claves de API.
  - **Sin EasyList ni listas externas** (por licencias).
- **No romper lo que ya funciona.**
- **Avisar** si un cambio pide permisos nuevos en `manifest.json`.
- **Diagnosticar antes de tocar código** («no adivines»): reproducir el fallo y explicar la causa antes de cambiar nada.
- Si pide ver el código o los diffs, mostrarlo completo y literal.
- Hacer commits de git solo si lo pide.
  - Desde el 24/11/2026 la carpeta es un **repositorio git local** (rama `main`, sin remoto ni push).
  - El usuario autorizó **un commit por fase** del plan 0.5.0.
  - Vigilar que OneDrive no dé conflictos con `.git`. Si los da, avisar y proponer `git init --separate-git-dir` fuera de OneDrive.
- Nunca aceptar avisos de cookies o consentimiento en webs de terceros en nombre del usuario.
- No meter datos personales del usuario en peticiones externas.

## Versión actual: **0.4.3** (01/12/2026)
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
| `background.js` | Service worker, ver detalle abajo |
| `lib/ventanas.js` | `ClyarVentanas.abrirVentanaPictos(q)`: una sola ventana popup. La busca con `chrome.runtime.getContexts` y, si falla, usa `tabs.create` |
| `lib/profiles.js` | `DEFAULTS` (con `contrast.paleta` y `estilos`), los 4 perfiles (todos con `sinAnuncios: true`), `TEMAS` (incluye daltonismo), `PALETAS` (0.4.3), `enlaceDePaleta`, `mezclar`, `ajustesDePerfil`, `tokens(contrast)` (con acento, foco de la paleta y `ajustados`), `luminancia`, `contraste` |
| `lib/colores.js` | `ClyarColores` (0.4.3, puro, sin DOM): `leer`, `contraste`, `oklch`, `ajustar(color, fondo, mínimo, {acento, tipo, tema})` con el matiz fijo, `ajustarVarios`, `tipoSemantico` (matiz + pista en el HTML), bandas de luminosidad en daltonismo, `simular` (Machado 2009) y `distancia` para las pruebas |
| `lib/ai.js` | IA de Chrome con cola de concurrencia 1 y caché LRU; si no hay IA, usa `mock.js` |
| `lib/mock.js` | Modo demo, ver detalle abajo |
| `lib/storage.js`, `lib/export.js` | Ajustes e historial en `chrome.storage.local`; exportar el resumen a .html |
| `content/content.js` | Todo lo que se hace sobre la página, ver la sección siguiente |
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
- `content_scripts`, en este orden: `lib/config.js`, `lib/mock.js`, `lib/colores.js`, `lib/profiles.js`, `reglas/cosmeticos.js` y `content/content.js` (más `content.css`). `sidepanel.js` inyecta la misma lista cuando la pestaña no tiene el content script. `sidepanel.html` carga `lib/colores.js` antes de `profiles.js`.

**`background.js`**
- Menú contextual: simplificar, resumir y «Ver pictograma de «%s»».
- Búsqueda en ARASAAC con caché.
- `sincronizarAnuncios()`: enciende o apaga el ruleset según `settings.sinAnuncios`.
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
- `vistas.js`: plantillas por perfil. Sin pantalla de inicio: solo las 4 tarjetas. Pulsar una abre su vista y pulsarla otra vez la cierra.
- `sidepanel.js`: lógica común.
- `sidepanel.css`: estilos.

**`pictos/`**
- Sigue a la pestaña activa.
- Secciones: «Iconos del texto», «Palabras de esta página», «Lugares y nombres», buscador y opciones.
- Pulsar un pictograma resalta la palabra en la página.

### `content/content.js`: mecanismos importantes
- **Relevo de versiones**: `window.__clyar` con `vivo()`, `version` y `retirar()`.
  - Al recargar la extensión, el script nuevo retira al antiguo, que sigue huérfano en las pestañas abiertas.
  - Por eso conviene subir `version` en el manifest cuando cambia el content script.
- **Guardas «clave»**: cada paso (tipografía, contraste, visual…) solo se recalcula si su ajuste cambió.
- **Agrupación de cambios**:
  - Los cambios se agrupan en un `requestAnimationFrame`, y las pestañas ocultas esperan.
  - Escalar letra: primero lee todos los tamaños y luego escribe.
- **IA desde la página**: como mucho 2 peticiones a la vez (`MAX_IA = 2`). Un párrafo solo se adapta si sigue en pantalla 350 ms.
- **`parrafos()`**:
  - Usa `p, li, blockquote, dd` con más de 60 caracteres, fuera de `nav, footer, aside, form` y `.clyar-ui`. La lista se guarda en caché 1,5 s.
  - **Excluye los que contienen `iframe, video, audio, object, embed, ins`** (0.4.1).
- **`originales`** (`Map` de párrafo a `innerHTML`):
  - `restablecer()` **solo reescribe los párrafos adaptados**.
  - Las marcas (`.clyar-kw`, `.clyar-vocab`, iconos) se deshacen con `desenvolver` o `quitarIconos`, sin `innerHTML`.
  - `datosPagina()` analiza el HTML con `<template>`, que es inerte.
  - **No volver a reescribir párrafos enteros con `innerHTML`**: recrea iframes y vuelve el aviso de sandbox.
- **`aplicarAjustes`**: cada paso va en su propio try/catch.
- **Sin anuncios**, con dos capas:
  1. Red: `declarativeNetRequest`.
  2. Ocultado cosmético:
     - `SELECTORES_ANUNCIO` exactos, más los cosméticos del sitio.
     - Etiquetas «Publicidad» detectadas en el texto, en atributos y en `::before`/`::after`. Solo se buscan en candidatos, dentro de `requestIdleCallback`.
     - `NO_ES_ETIQUETA` descarta los enlaces de menús y pies de página.
     - **VETO**: nunca se oculta lo que es o contiene `figure`, `figcaption`, `video`, `picture` o texto de artículo (un `p` de más de 120 caracteres). La etiqueta «Publicidad» gana a «contiene una imagen grande».
     - Dentro de un reproductor, el anuncio se hace invisible con `.clyar-anuncio-invisible` (`opacity: 0`), sin pararlo.
     - Un `MutationObserver` agrupa los cambios cada 500 ms.
     - «Permitir anuncios en esta web» se guarda en `sitiosPermitidos`.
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
    - **Color original**: se lee una vez en `iniciarColoresWeb`, que se llama desde `aplicarContraste` **antes** de escribir la hoja del tema (guardado en `colorOriginal`, WeakMap; sirve al cambiar de tema). Si el tema ya estaba puesto, se aparta la hoja una sola vez. Nodos nuevos: `.clyar-sin-tema` solo en ellos (las reglas de color del tema la excluyen) y, si su color es el del tema, se hereda el original del antecesor ya leído.
    - **No volver a apagar la hoja del tema por lote**: en marca.com cada lote recalculaba los estilos de toda la página dos veces (70-130 ms).
    - Proceso: `IntersectionObserver` (600 px) → cola → `requestIdleCallback`; lotes de 80 (máx. 200) y 10 tardíos (máx. 30) que se adaptan al tiempo. Fondo efectivo = primer antecesor opaco (con el tema); `background-image` en el elemento o 3 antecesores → no se ajusta. Texto grande (≥ 24 px o ≥ 18,66 px en negrita), bordes y SVG: 3:1; resto, 4,5:1.
    - Se escribe `--clyar-cw`, `--clyar-cw-borde`, `--clyar-cw-fill` y `--clyar-cw-stroke` en el estilo del elemento + clases `.clyar-cw*`; reglas con `:not(#clyar-nunca)`. Los enlaces del texto (`.clyar-enlace-texto`) se quedan con el enlace de la paleta.
    - Medidas para las pruebas: `window.__clyar.medidas()` (mundo aislado), con un `registro` de hasta 300 decisiones.
  - **Capas pasantes** (0.4.3, `marcarPasantes`, con `respetarCapas`): `position: fixed/absolute` + `pointer-events: none` → `.clyar-pasante`; ni ellas ni sus hijos reciben fondo (salvo placas, tarjetas y velos). Causa: en marca.com `div.ue-l-ns__dim--tags.ue-l-ns__dim--over` (z-index 15000, todo el ancho) tapaba el logo y el menú. **`elementsFromPoint` no ve los elementos con `pointer-events: none`**: para diagnosticar, buscar por rectángulo.
  - **Estilo en línea del autor** (0.4.3): `tomarEstilo(e, prop)` / `soltarEstilo(e, prop)` llevan la cuenta de las propiedades de CLYAR por elemento (tamaño de letra, colores) y devuelven el atributo `style` **tal cual** cuando no queda ninguna. Chrome escribe en el atributo los cambios de CSSOM más tarde: `soltarEstilo` lo lee antes de quitarlo, si no reaparece `style=""`.
  - **Huecos** (`colapsarHuecos`): tras ocultar anuncios, sube hasta 3 ancestros sin contenido visible → `.clyar-hueco`. Nunca `body/main/article` ni un contenedor con VETO. Si llega contenido nuevo, se reabre.
- **Emojis e iconos**: se quitan del texto mientras hay un perfil activo y se muestran solo en la ventana de pictogramas.
- **Personalización compartida**: lo que se cambia en Alto Contraste se guarda en `personal` y se aplica a los otros 3 perfiles.

## Historial de versiones (resumen)
- **0.1–0.2**: prototipo, 4 perfiles, panel lateral sin pantalla de inicio, logos, algoritmo de resumen (modo demo), rendimiento.
- **0.3.x**: ventana de pictogramas aparte, emojis fuera del texto, «Sin anuncios» (red y cosmético), relevo de versiones.
- **0.4.0**: «Sin anuncios» rehecho tras el diagnóstico en marca.com:
  - cosméticos por sitio, etiquetas en `::before` y VETO;
  - anuncios en reproductor con `opacity: 0`;
  - 105 dominios más la regla de rutas;
  - `demo/anuncios-test.html`.
- **0.4.1**: sin aviso de iframe sandbox. Los párrafos con incrustados no se adaptan y `restablecer` no reescribe HTML innecesariamente.
- **0.4.2** (30/11/2026): temas de color sin fotos tapadas, con placa para logos, tokens WCAG y estilo limpio. Ver «Versión 0.4.2» y `content.js` → «Temas de color».
- **0.4.3** (01/12/2026): paletas de acento, tarjetas de noticia, colores de la web adaptados conservando el matiz, capas pasantes (logo de Marca) y estilo del autor devuelto exacto. Ver «Versión actual».

## En curso: plan 0.5.0 «Resumen y Lectura Fácil naturales y fieles» (aprobado el 24/11/2026)
- **Plan completo**: `C:\Users\Administrador\.claude\plans\quiero-que-leas-todos-memoized-brook-of-a24a747f-9204-4ad9-8350-818a0b2584fe.md`.
- **Diagnóstico**:
  - La salida mala del caso MARCA Leyenda («Sintió orgullo. Por hacer historia. Por su trabajo.») viene de **Gemini Nano**. Su `SISTEMA` en `lib/ai.js` pide «máximo 15 palabras» y «una idea por frase», lo que lleva a trocear e inventar.
  - `Mock.simplificar` devuelve esa frase **sin cambios**: tiene 21 palabras y el corte de `partirFrase` es a partir de 22.
- **Orden de fases acordado** (commit en cada una):
  - **0.** Preparación: git, Node portable, línea base y corpus.
  - **1.** `lib/nlp.js` mínimo (sílabas, INFLESZ y detector de verbo) + `lib/calidad.js` (`revisar` / `reparar`).
  - **2.** Prompt nuevo de Lectura Fácil en `lib/ai.js`, probado con un `LanguageModel` simulado.
  - **3.** `lib/simplificar.js` para el modo demo.
  - **4.** Stemmer Snowball, BM25, tipo de texto y palabras clave YAKE.
  - **Cierre**: versión 0.5.0.
- **Decisiones del usuario**:
  - **INFLESZ solo informativo**, con alarma si empeora; no es criterio de aceptación.
  - **Métrica principal de naturalidad**: % de frases de menos de 6 palabras, longitud media entre 8 y 18 y repeticiones.
  - **Detector de «sin verbo»**: solo marca con alta confianza. Antes de activar la regeneración con IA, enseñar al usuario cuántas frases del corpus salen sospechosas.
  - **Sin palabras añadidas en el modo demo** (p. ej. «premio») salvo que estén en la tabla de paráfrasis. Tiempo verbal coherente.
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
  - **Fase 1 terminada** (24/11/2026, commit «Fase 1»). **La extensión aún no carga `nlp.js` ni `calidad.js`**: se añadirán al manifest y a los HTML en la Fase 2, cuando `ai.js` los use. `lib/config.js` sí se carga desde la 0.4.2, como primer content script (tiene la sección `estilos`). En la Fase 2, poner `nlp.js` y `calidad.js` detrás de él y añadir `config.js` a los HTML del panel. `tests/evaluar.js` y `tests/unit.js` siguen dando lo mismo con este cambio (comprobado).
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
  - **Pendiente de decisión del usuario**: activar la regeneración con IA (`ia.regenerar`, apagada) tras ver `tests/INFORME_VERBOS.md`.
  - **Siguiente**: Fase 2, prompt nuevo de Lectura Fácil en `lib/ai.js` con un `LanguageModel` simulado.

## Pendiente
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
- **Parte B del plan de anuncios**, sin hacer:
  - El anuncio superpuesto de Marca está **dentro del iframe de Dailymotion** (otro origen) y el content script no llega a él. Opción prevista: un content script `all_frames` **solo para Dailymotion** (YouTube no).
  - Decidir si se bloquea `imasdk.googleapis.com` y `media`, comprobando que el vídeo no quede en negro ni sonando.
- **Funding Choices** (`fundingchoicesmessages.google.com`, bloqueado): falta comprobarlo en una web que lo use como aviso de cookies, para ver que no rompe el consentimiento.
- **Prioridad C**, solo si quedan huecos: puntuación de anuncios y barridos extra.
- **Manual del usuario en Marca**, con el consentimiento dado por él: anuncios ocultos, fotos visibles y vídeo reproduciéndose.
- **Publicación**, solo conceptual. El usuario pidió un plan, no ejecutarlo: subir a GitHub (rama main) y a la Chrome Web Store. No se ha creado ningún repo.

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
  - Los antiguos scripts de Python (`cdp.py`, `reglas.py`…) ya no existen.
- Si hacen falta, se recrean así (**lecciones de Chrome 158**):
  - Lanzar Chrome for Testing con `--remote-debugging-port`, `--load-extension=<proyecto>`, `--disable-extensions-except=<proyecto>` y un perfil temporal.
  - Esperar unos 3 s tras arrancar: si no, el content script no se inyecta en la primera página.
  - **Escribir los ajustes desde el contexto aislado del content script** (el contexto llamado «CLYAR - Lectura Clara»): `Runtime.evaluate` con su `contextId` y `chrome.storage.local.set(...)`.
    - Desde CDP, las páginas de la extensión y el service worker no exponen `chrome.*`.
    - `Extensions.setStorageItems` no reconoce las extensiones cargadas con `--load-extension`.
  - Servir las demos por HTTP local (en `file://` el content script necesita el permiso de archivos).
  - El `clip` de `Page.captureScreenshot` va en coordenadas del documento: hay que sumar `scrollY`.
- **Criterios que deben seguir cumpliéndose**:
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
- **Prueba manual rápida**:
  1. ↻ en `chrome://extensions` y recargar la pestaña.
  2. Recorrer los 4 perfiles, la pausa y «Restablecer».
  3. Mirar que no aparezca el botón «Errores».
