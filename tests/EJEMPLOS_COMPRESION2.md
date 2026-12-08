# CLYAR · Ejemplos de la compresión fase 2 (aposición y relativa final)

Para que el responsable del equipo decida si se encienden. **Las dos siguen APAGADAS** en `lib/config.js` → `resumen.compresion` (`aposicion: false`, `relativaFinal: false`). Este documento no cambia nada de la extensión.

- Qué hace cada una (`lib/resumen.js` → `comprimir`): solo **quita** partes de una frase; nunca añade ni cambia palabras.
  - **Aposición**: una descripción en minúscula entre comas tras un nombre («Vidal, ahora seleccionador sub-21, lo explica» → «Vidal lo explica»). No se quita si es un nombre de persona, si tiene cifras o negaciones, o si lo que queda se queda sin verbo conjugado.
  - **Relativa final**: la explicación que cierra la frase tras una coma («…en Primera División, una cifra que solo superan siete futbolistas» → «…en Primera División.»). Mismas condiciones, y lo que queda tiene que tener al menos 6 palabras.
  - En las dos, si la revisión de calidad encuentra un problema grave en el resultado, se deja la frase original.
- Corpus: los 31 textos de `tests/corpus/` (ver `FUENTES.md`), frase a frase, con la fase 1 ya aplicada (paréntesis e inciso inicial, encendidos desde la 0.4.7). Cambian **8 frases** (1 por la aposición y 7 por la relativa final). Ninguna mueve datos a «Datos importantes»: lo que se quita no tiene cifras.
- Generado el 08/12/2026 con el motor de la 0.4.8 (`ClyarConfig.version` 6). Las medidas pueden cambiar si cambia el motor.

## Los 8 ejemplos

| Nº | Texto del corpus | Qué se quita | Frase con la fase 1 (como hoy) | Con la fase 2 | Qué se pierde (para decidir) |
|:-:|---|---|---|---|---|
| 1 | `05_deportes_maraton` | relativa final | Más de 14.000 corredores participaron ayer en la Maratón de la Ciudad, una prueba que se disputó con temperaturas inusualmente altas para la época y que obligó a la organización a instalar seis puntos de avituallamiento adicionales. (36 palabras) | Más de 14.000 corredores participaron ayer en la Maratón de la Ciudad. (11) | El calor y los seis puntos de avituallamiento de más (la cifra «seis» va en letra: no pasa a «Datos importantes»). |
| 2 | `06_general_ayuntamiento` | relativa final | Según la concejala de Hacienda, Marta Ruiz, la medida beneficiará a unas 48.000 viviendas y tendrá un coste aproximado de 3,2 millones de euros para las arcas municipales, que se compensará con el incremento de la recaudación por actividades económicas. (39) | Según la concejala de Hacienda, Marta Ruiz, la medida beneficiará a unas 48.000 viviendas y tendrá un coste aproximado de 3,2 millones de euros para las arcas municipales. (29) | Cómo se paga el coste. |
| 3 | `08_general_sanidad` | relativa final | La consejería de Sanidad ha puesto en marcha una campaña de vacunación contra la gripe dirigida a las personas mayores de 60 años, a las embarazadas y a los pacientes con enfermedades crónicas, que podrán pedir cita a través de la aplicación móvil o llamando a su centro de salud. (49) | La consejería de Sanidad ha puesto en marcha una campaña de vacunación contra la gripe dirigida a las personas mayores de 60 años, a las embarazadas y a los pacientes con enfermedades crónicas. (32) | **Cómo pedir cita**: es información práctica, no un añadido. |
| 4 | `09_general_transporte` | relativa final | La línea 4 del metro permanecerá cerrada entre las estaciones de Puerta Norte y Avenida del Parque desde el 1 de julio hasta el 15 de septiembre por las obras de renovación de la vía y de mejora de la accesibilidad, que incluyen la instalación de nueve ascensores. (47) | La línea 4 del metro permanecerá cerrada entre las estaciones de Puerta Norte y Avenida del Parque desde el 1 de julio hasta el 15 de septiembre por las obras de renovación de la vía y de mejora de la accesibilidad. (40) | Los nueve ascensores (en letra). La frase sigue pasando de 30 palabras. |
| 5 | `26_wiki_cambio_climatico` | relativa final | Un cambio climático se define como la variación en el estado del sistema climático terrestre, formado por la atmósfera, la hidrosfera, la criosfera, la litosfera y la biosfera, que perdura durante periodos de tiempo suficientemente largos hasta alcanzar un nuevo equilibrio. (40) | Un cambio climático se define como la variación en el estado del sistema climático terrestre, formado por la atmósfera, la hidrosfera, la criosfera, la litosfera y la biosfera. (27) | **Parte de la definición** («que perdura… hasta alcanzar un nuevo equilibrio»): sin ella, la definición dice menos de lo que dice el original. |
| 6 | `31_reportaje_futbolista` | aposición | Un torneo juvenil en Logroño, organizado por la federación riojana, reunió a 24 equipos y a más de 400 jugadores. (20) | Un torneo juvenil en Logroño reunió a 24 equipos y a más de 400 jugadores. (15) | Quién organizó el torneo. |
| 7 | `31_reportaje_futbolista` | relativa final | En siete temporadas ha disputado 199 partidos oficiales, ha marcado 23 goles y ha dado 41 asistencias, unas cifras que lo sitúan entre los cinco centrocampistas más decisivos de la historia reciente del club. (34) | En siete temporadas ha disputado 199 partidos oficiales, ha marcado 23 goles y ha dado 41 asistencias. (17) | La valoración de esas cifras. |
| 8 | `31_reportaje_futbolista` | relativa final | Este sábado, cuando salte al campo frente a la Unión Deportiva Costa Azul, Larrañeta se convertirá en el decimotercer jugador de la historia del Ribera que alcanza los 200 partidos en Primera División, una cifra que solo superan siete futbolistas en activo de la liga. (46) | Este sábado, cuando salte al campo frente a la Unión Deportiva Costa Azul, Larrañeta se convertirá en el decimotercer jugador de la historia del Ribera que alcanza los 200 partidos en Primera División. (34) | Cuántos futbolistas en activo superan la cifra. |

Los nombres de personas, equipos y lugares de los textos redactados son ficticios (ver `tests/corpus/FUENTES.md`).

## Qué cambia en el resumen (puntos dentro del tope de palabras del perfil)

Puntos con el tope del perfil (Lectura Fácil 18, Dislexia 20, Foco TDAH 18) sobre el total de puntos, en los textos que se resumen (14 de 31; los demás dan «Este texto ya es corto»). «Noticias» = `deportes_`, `general_` y `reportaje_`.

| Perfil | Noticias · fase 1 | Noticias · fase 1 + 2 | Wikipedia · fase 1 | Wikipedia · fase 1 + 2 | Otros · fase 1 | Otros · fase 1 + 2 |
|---|:-:|:-:|:-:|:-:|:-:|:-:|
| Lectura Fácil | 4/5 | **5/5** | 14/21 | 14/21 | 11/18 | 11/18 |
| Dislexia | 3/5 | 3/5 | 16/21 | 16/21 | 9/18 | 9/18 |
| Foco TDAH | 3/3 | 3/3 | 12/18 | 12/18 | 11/18 | 11/18 |

Solo cambia un punto de Lectura Fácil en las noticias (el reportaje). En el resto de perfiles y tipos de texto, la fase 2 no cambia el resultado del corpus.

## Para decidir

- A favor: frases más cortas (ejemplos 1, 7 y 8 bajan de 34-46 a 11-34 palabras) sin quitar cifras ni nombres.
- En contra: en 2 de los 8 ejemplos (3 y 5) lo que se quita es información que el lector puede necesitar (cómo pedir cita; parte de una definición). En el 4, la frase sigue siendo larga.
- Opciones: dejar las dos apagadas (como ahora); encender solo la aposición (1 ejemplo, el 6); o encender las dos. Cualquier cambio sube `ClyarConfig.version` y la huella del motor.
