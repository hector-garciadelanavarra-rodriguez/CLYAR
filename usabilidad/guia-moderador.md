# Guía del moderador · prueba de usabilidad de CLYAR (Práctica 3)

Solo para el equipo. **No se enseña ni se lee al participante.**

Versión: CLYAR **0.4.11** (tag `p3-evaluacion-3`). Desde la 0.4.10 las tareas se hacen con **las dos noticias reales** que usó el equipo evaluador experto (decisión D5), y los escenarios locales quedan de reserva:
- N1 El Periódico (tarea 1): `https://www.elperiodico.com/es/ocio-y-cultura/20261214/sector-editorial-preve-crecer-3-137464953`
- N2 El Mundo (tareas 2 y 3): `https://www.elmundo.es/espana/2026/12/14/6b203448fdddffd2478b4573.html`

## 1. Servir la hoja de tareas por HTTP local
La hoja de tareas y los escenarios de reserva se abren **siempre** en `http://localhost:8080/demo/usabilidad/`. **No uses `file://`**: CLYAR necesitaría un permiso extra para los archivos, y así no se probó.

Con el Node portable del equipo, sin instalar nada. En una terminal abierta en la carpeta del proyecto:

```powershell
& "$env:LOCALAPPDATA\clyar-node\node-v26.13.1-win-x64\node.exe" usabilidad\servir.js
```

En el Símbolo del sistema (cmd) es lo mismo: `"%LOCALAPPDATA%\clyar-node\node-v26.13.1-win-x64\node.exe" usabilidad\servir.js`.

- Debe responder `Escenarios de usabilidad en http://localhost:8080/demo/usabilidad/`. Deja esa ventana abierta durante toda la sesión. Para pararlo: Ctrl+C.
- Si el puerto 8080 está ocupado, añade otro número al final (`… servir.js 8090`) y usa ese puerto en la dirección.
- El servidor solo escucha en este ordenador, solo lee archivos del proyecto y no guarda registros de visitas.

## 2. Antes de cada participante
Sigue [`reiniciar.md`](reiniciar.md): en el perfil de Chrome «Pruebas CLYAR», quita CLYAR y vuelve a cargarla, abre la hoja de tareas y pulsa «↺ Restablecer todo».

**Después de instalar o actualizar CLYAR, recarga las páginas que tengas abiertas.** Si no, al pausar CLYAR pueden quedar restos en ellas.

Antes de la sesión, en el perfil «Pruebas CLYAR»:
- **Abre las dos noticias** y comprueba que se ve el texto entero, sin muro de suscripción: en N1, los 3 párrafos de antes del primer subtítulo; en N2, el párrafo que empieza «El motivo que ha alegado Vox». Si alguna no se abre o ha cambiado, usa las **páginas de reserva** de la hoja (las tareas son las mismas) y apúntalo en la observación y en el informe.
- **Borra los datos de los dos sitios** (`chrome://settings/content/all`, busca «elperiodico» y «elmundo» y pulsa «Eliminar datos»), para que cada participante empiece igual, también con el aviso de cookies sin decidir.
- **El aviso de cookies lo decide el participante.** El moderador no lo acepta ni lo rechaza por él. Si pregunta, se le dice que haga lo que haría en su casa, y se anota.

Asigna el código del participante (U1, U2…) y apúntalo **solo** así en la hoja de observación y en la encuesta. No se escriben nombres ni datos personales en ningún archivo.

## 3. Durante la sesión
- Tareas, en orden: **T1** (N1, la primera parte, antes del primer subtítulo), **T2** y **T3** (N2). Están en la hoja de tareas, con los colores de la tarea 3 en un recuadro. Con las páginas de reserva: T1 en la noticia de la biblioteca y T2 y T3 en la nota de las ayudas. Léelas tal cual y **no nombres botones**.
- Anota en `plantilla-observacion.csv`, por tarea:
  - éxito (sí, parcial o no);
  - tiempo en segundos;
  - errores;
  - si vio un mensaje de validación;
  - cuántas veces le ayudaste;
  - comentarios;
  - **qué buscó primero en el panel**: se observa, no se pregunta. Escribe el primer botón, tarjeta o apartado que mira de forma clara o que pulsa después de abrir el panel, y si no era el que necesitaba, cuál esperaba encontrar («fue a «Más ayudas»», «buscó los colores en Lectura Fácil»);
  - **¿sabía en qué perfil estaba?** (sí, dudó o no). Se pregunta **al final de cada tarea, con el tiempo ya parado**, sin señalar el panel ni nombrar perfiles: «¿En qué perfil estás ahora?». «Sí» si acierta enseguida; «dudó» si acierta después de buscarlo; «no» si falla o no lo sabe. No se le corrige.
- Para qué sirven esos dos datos: el primero, para decidir si se reordenan las herramientas por frecuencia de uso; el segundo, para entender por qué los expertos puntuaron bajo «pude identificar dónde estaba» (ítem 11: 1,7 de 5) y a la vez dijeron que sabían en qué perfil estaban.
- **Criterios de éxito** (los mismos que usó el equipo experto):
  - T1: obtiene un resumen de ese fragmento;
  - T2: la página se simplifica, ve el original de un párrafo y quita la simplificación;
  - T3: guarda unos colores con la comprobación «✓ Se lee bien»;
  - **parcial**: completa la tarea con un resultado distinto del pedido (por ejemplo, resume solo un párrafo) o tras varios errores;
  - **no** (fracaso): no la completa en **3 minutos** o no sabe seguir. A los 3 minutos se para y se pasa a la siguiente.
- **Objetivos medibles** (propuesta del equipo; no se leen al participante):
  - T1: al menos 4 de 5 usuarios la completan en **90 s** o menos, con **1 error** como máximo cada uno;
  - T2: al menos 4 de 5 en **120 s** o menos;
  - T3: al menos 4 de 5 en **180 s** o menos, y **todos** ven el aviso «Se lee mal» antes de corregir los colores;
  - SUS medio de más de 68, e ítems 26-30 con una media de 4 o más cada uno.
- **Cómo medirlos**:
  - no pares la tarea al llegar a 90 o 120 s: el máximo sigue siendo 3 minutos. Si la completa después, es un éxito, pero no cuenta para el objetivo;
  - el tiempo empieza cuando termina de leer la tarea y acaba cuando la da por terminada, como con los expertos. Para el reloj mientras carga la noticia y mientras decide sobre el aviso de cookies;
  - cuenta como error pulsar algo que no sirve para la tarea o recibir un aviso porque falta algo (por ejemplo, texto sin seleccionar). En T3, «Se lee mal» no es un error: los colores están elegidos para que salga;
  - en T3, escribe en comentarios «vio Se lee mal: sí» o «no». La columna del mensaje de validación no basta, porque también vale para el aviso de la «#». Si elige una plantilla sin escribir los colores, el aviso no sale: anota «no» y por qué.
- Mensajes que pueden salir de forma natural (están en [`../docs/p3/flujos.md`](../docs/p3/flujos.md)):
  - T1: «El texto es muy corto para resumirlo…», si selecciona el pie de foto, el titular o un solo párrafo corto;
  - T3: «✗ A este código de color le falta «#» delante…», si escribe el código sin «#». Se queda junto al campo hasta que lo corrige;
  - T3: «✗ Se lee mal sobre este fondo…» junto al texto y a los enlaces, y «✗ Se lee mal (WCAG 2.2, 4,5:1)…» bajo los tres colores, con los colores de la asociación tal cual;
  - T3: «¿Sustituir «Mi tema»?», si guarda por segunda vez con otros colores.
- Al terminar las tareas, el participante rellena [`encuesta.md`](encuesta.md). El SUS se calcula con [`calculadora-sus.html`](calculadora-sus.html), que también se puede abrir en `http://localhost:8080/usabilidad/calculadora-sus.html`.

## 4. Nota sobre la red (no leer al participante)
- Las noticias necesitan internet para cargarse, y las webs de los periódicos cargan sus propios anuncios y contadores (no son de CLYAR). CLYAR procesa el texto en el equipo y no envía nada. Las páginas de reserva no necesitan internet.
- La única función de CLYAR que usa la red es la **búsqueda de pictogramas ARASAAC**, que envía solo la palabra buscada. Ninguna tarea la usa. Si el participante la abre por su cuenta, anótalo en la observación.
