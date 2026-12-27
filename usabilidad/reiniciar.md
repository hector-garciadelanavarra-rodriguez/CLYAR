# Reiniciar CLYAR y la demo entre participantes (guion del moderador)

**Regla:** entre un participante y el siguiente (U1 → U2…), CLYAR se **quita y se vuelve a cargar**. Así cada participante empieza con CLYAR como recién instalada: sin «Mi tema», con las guías de cada perfil y sin el último perfil usado.

Todo se hace en un **perfil de Chrome aparte, solo para las pruebas**. Nunca en el perfil de uso diario: así no se mezclan las pestañas, las extensiones ni los datos personales del equipo con la prueba.

La demo y CLYAR se reinician por separado. La página de la demo **no puede** tocar los ajustes de CLYAR, y es a propósito: si una web pudiera ordenar a la extensión que borrase sus ajustes, cualquier web podría hacerlo.

Los escenarios se abren **siempre por HTTP local** (`http://localhost:8080/…`), **nunca como archivo (`file://`)**. Cómo arrancar el servidor: [`guia-moderador.md`](guia-moderador.md).

## Una vez: preparar el perfil de pruebas
1. En Chrome, pulsa tu foto o el icono de perfil (arriba a la derecha) → **Añadir perfil** (o «Añadir» → «Continuar sin cuenta»).
   - Ponle de nombre «Pruebas CLYAR» y **no inicies sesión** con ninguna cuenta.
   - Se abre una ventana nueva con ese perfil. Todo lo que sigue se hace en esa ventana.
2. En esa ventana, abre `chrome://extensions` y activa **Modo de desarrollador** (arriba a la derecha).
3. Si hay otras extensiones en ese perfil, desactívalas.

## Antes de cada participante (U1, U2…)
1. **Quitar CLYAR**: en `chrome://extensions` (perfil «Pruebas CLYAR»), en la tarjeta de CLYAR, pulsa **Quitar** y confírmalo.
   - Al quitarla, Chrome borra todo lo que CLYAR tenía guardado: ajustes, «Mi tema», guías vistas, último perfil, historial y sitios fijados.
   - Con el primer participante de la sesión, si CLYAR aún no está cargada, empieza en el paso 2.
2. **Volver a cargarla**: pulsa **Cargar descomprimida** y elige la carpeta del proyecto, la que tiene `manifest.json`. Debe ser la versión del tag `p3-evaluacion-3` (0.4.11). Los tags `p3-usuarios` (0.4.10), `p3-evaluacion-2` (0.4.9, la que evaluó el equipo experto) y `p3-evaluacion` (0.4.5) son solo registros.
   - Como la carpeta es la misma, el identificador de la extensión no cambia.
   - **Después de instalar o actualizar CLYAR, recarga las páginas que tengas abiertas.**
3. **Fijar el icono**: menú de extensiones (pieza de puzle) → chincheta 📌 junto a CLYAR.
4. **Comprobar el atajo** (solo si se usa en la prueba): `chrome://extensions/shortcuts` debe mostrar Alt+Mayús+L para CLYAR.
5. **Datos de las noticias** (0.4.10): en `chrome://settings/content/all`, busca «elperiodico» y «elmundo» y pulsa «Eliminar datos» en cada uno. Así el siguiente participante ve el aviso de cookies sin decidir, como el primero. El aviso lo decide siempre el participante.
6. **Demo**: cierra todas las pestañas menos una y abre `http://localhost:8080/demo/usabilidad/`. Pulsa **↺ Restablecer todo** al pie: borra lo que la demo guarda en ese perfil y vuelve a la hoja de tareas con el aviso «Demo restablecida ✓».
7. Comprobación rápida:
   - el icono de CLYAR, sin punto verde;
   - al abrir el panel, las 4 tarjetas de perfil sin ninguna marcada;
   - la página de la demo, sin «Ver original» ni tarjetas de CLYAR;
   - las dos noticias de la hoja se abren con el texto entero (si no, se usan las páginas de reserva; ver [`guia-moderador.md`](guia-moderador.md)).

## Entre tareas del mismo participante (opcional)
Si una tarea deja la página muy cambiada y quieres que la siguiente empiece limpia, sin quitar la extensión:
1. «↺ Restablecer» en la vista de **Alto Contraste**. Solo desde ahí se borran también los colores compartidos con los demás perfiles.
2. Pulsa otra vez la tarjeta **Alto Contraste** para cerrar el perfil.
3. F5 en la noticia (o en la página de reserva).

Esto **no** borra «Mi tema», las guías vistas ni el último perfil: por eso, entre participantes, se quita la extensión.

## Qué se comprobó (CDP, Chrome for Testing, 03/12/2026)
- **Con las versiones 0.4.6, 0.4.7, 0.4.8, 0.4.9, 0.4.10 y 0.4.11**: los 3 pasos «entre tareas» dejan la página del escenario 2 idéntica a como era antes de usar CLYAR y la pestaña sin aplicar.

Con la versión 0.4.5:
- **Quitar y volver a cargar**: con «Mi tema», las guías vistas y el último perfil guardados, después de quitar la extensión y volver a cargarla el almacenamiento de CLYAR quedó vacío y el identificador era el mismo.
  - La prueba quitó la extensión desde la propia extensión y la volvió a cargar al arrancar Chrome. Los clics de «Quitar» y «Cargar descomprimida» en `chrome://extensions` no se automatizaron.
- **Los 3 pasos «entre tareas»**: dejan la página del escenario 2 idéntica a como era antes de usar CLYAR y la pestaña sin aplicar.
- **«↺ Restablecer todo» de la demo**: vuelve al índice, deja vacío su almacenamiento y muestra el aviso.
- **Sin comprobar**: el perfil de Chrome aparte, que se crea a mano.
