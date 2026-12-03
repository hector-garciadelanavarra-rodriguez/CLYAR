# Reiniciar CLYAR y la demo entre participantes (guion del moderador)

Úsalo **al terminar con cada participante (U1, U2…)** y antes de que entre el siguiente. Se tarda menos de un minuto.

La demo y CLYAR se reinician por separado. La página de la demo **no puede** tocar los ajustes de CLYAR, y es a propósito: si una web pudiera ordenar a la extensión que borrase sus ajustes, cualquier web podría hacerlo.

## Antes de la primera sesión (una vez)
1. Carga CLYAR descomprimida en Chrome (`chrome://extensions` → Modo de desarrollador → Cargar descomprimida → la carpeta del proyecto).
2. Si vas a abrir la demo como archivo (`file://`): en `chrome://extensions` → CLYAR → Detalles → activa **Permitir acceso a URLs de archivo**.
3. Abre `demo/usabilidad/index.html`. Es la hoja de tareas del participante.

## Entre participantes: 3 pasos
1. **Restablecer en el panel, desde Alto Contraste.** Abre el panel de CLYAR, pulsa la tarjeta **Alto Contraste** y, al final, **↺ Restablecer**.
   - Debe salir «Vista restablecida: la página está como al principio ✓».
   - Hazlo en Alto Contraste aunque el participante terminara en otro perfil: solo desde ahí se borran también los colores que la T3 comparte con los demás perfiles.
2. **Cerrar el perfil.** Pulsa otra vez la tarjeta **Alto Contraste**.
   - Debe salir «Perfil «Alto Contraste» cerrado». La cabecera del panel vuelve a «○ Listo».
3. **F5 en la demo**, o el botón **↺ Restablecer todo** del pie de la demo, que además limpia su propio estado y vuelve a la hoja de tareas con el aviso «Demo restablecida ✓».

Comprobación rápida: la página de la demo se ve como al principio, sin «Ver original» ni tarjetas de CLYAR, y el icono de CLYAR no tiene el punto verde.

## Qué comprobamos (CDP, Chrome for Testing, 03/12/2026, versión 0.4.5)
Después de hacer T1, T2 y T3 en los escenarios y de los 3 pasos:
- La página del escenario 2 queda **idéntica** a como era antes de usar CLYAR (mismo `body`, `<html>` y `<head>`).
- La pestaña deja de estar aplicada y los colores compartidos (`personal`) quedan vacíos.
- «↺ Restablecer todo» de la demo vuelve al índice, deja vacío su almacenamiento y muestra el aviso.

## Lo que los 3 pasos NO borran
CLYAR lo guarda en el navegador y no tiene un botón para borrarlo. Puede influir en el participante siguiente:

| Qué queda | Efecto en el participante siguiente |
|---|---|
| **«Mi tema»** (lo crea «Guardar configuración» en la T3) | Aparece en las plantillas de Alto Contraste. El siguiente participante puede elegirlo en vez de hacer la T3 desde cero. |
| **Guías vistas** | La guía de 4 pasos de cada perfil ya no sale sola: el siguiente participante no la ve, salvo que pulse «Ayuda y soporte». |
| **Último perfil** (para el atajo Alt+Mayús+L) | Si el participante usa el atajo, se aplica el último perfil usado. |
| Historial de resúmenes | Solo si alguien guardó un resumen (no forma parte de las tareas). |

**Para dejarlo todo como recién instalado** (recomendado al empezar cada sesión de pruebas, o si un participante ha guardado «Mi tema»): en `chrome://extensions`, **Quitar** CLYAR y volver a **Cargar descomprimida** la misma carpeta. Al quitar la extensión, Chrome borra todo lo que tenía guardado. Como la carpeta es la misma, el identificador de la extensión no cambia. Si se había cambiado el atajo, hay que volver a asignarlo. *Este paso no se ha comprobado con CDP.*

## Nota para el moderador (no leer al participante)
- Las tareas no necesitan internet: los escenarios son páginas locales y CLYAR procesa el texto en el equipo.
- La única función de CLYAR que usa la red es la **búsqueda de pictogramas ARASAAC**, que envía solo la palabra buscada. Ninguna tarea la usa. Si el participante la abre por su cuenta, anótalo en la observación.
