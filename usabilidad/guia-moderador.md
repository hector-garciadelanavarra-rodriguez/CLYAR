# Guía del moderador · prueba de usabilidad de CLYAR (Práctica 3)

Solo para el equipo. **No se enseña ni se lee al participante.**

## 1. Servir los escenarios por HTTP local
Los escenarios se abren **siempre** en `http://localhost:8080/demo/usabilidad/`. **No uses `file://`**: CLYAR necesitaría un permiso extra para los archivos, y así no se probó.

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

Asigna el código del participante (U1, U2…) y apúntalo **solo** así en la hoja de observación y en la encuesta. No se escriben nombres ni datos personales en ningún archivo.

## 3. Durante la sesión
- Tareas, en orden: **T1** (noticia de la biblioteca), **T2** y **T3** (nota de las ayudas). Están en la hoja de tareas. Léelas tal cual y **no nombres botones**.
- Anota en `plantilla-observacion.csv`, por tarea:
  - éxito (sí, parcial o no);
  - tiempo en segundos;
  - errores;
  - si vio un mensaje de validación;
  - cuántas veces le ayudaste;
  - comentarios.
- Mensajes que pueden salir de forma natural (están en [`../docs/p3/flujos.md`](../docs/p3/flujos.md)):
  - T1: «El texto es muy corto para resumirlo…», si selecciona el pie de foto o el titular;
  - T3: «Color no válido…», si escribe el código sin «#»;
  - T3: «✗ No cumple WCAG 2.2…», con los colores de la asociación tal cual.
- Al terminar las tareas, el participante rellena [`encuesta.md`](encuesta.md). El SUS se calcula con [`calculadora-sus.html`](calculadora-sus.html), que también se puede abrir en `http://localhost:8080/usabilidad/calculadora-sus.html`.

## 4. Nota sobre la red (no leer al participante)
- Las tareas no necesitan internet: los escenarios son páginas locales y CLYAR procesa el texto en el equipo.
- La única función de CLYAR que usa la red es la **búsqueda de pictogramas ARASAAC**, que envía solo la palabra buscada. Ninguna tarea la usa. Si el participante la abre por su cuenta, anótalo en la observación.
