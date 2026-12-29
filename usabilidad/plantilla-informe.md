# Informe de la evaluación de usabilidad de CLYAR · Práctica 3

> Plantilla. Rellena cada **[…]** con datos reales de las sesiones. No inventes resultados ni participantes. Si un dato no se recogió, escribe «No se recogió» y por qué.

## 1. Qué se evaluó
- **Versión**: CLYAR 0.4.11, congelada con el tag de git `p3-evaluacion-3` (commit `ad42515`). El equipo evaluador experto usó la 0.4.9 en la primera ronda (tag `p3-evaluacion-2`) y la 0.4.11 en la segunda; qué cambió: [`docs/p3/autoevaluacion-heuristicas.md`](../docs/p3/autoevaluacion-heuristicas.md). Alcance: [`docs/p3/alcance-version.md`](../docs/p3/alcance-version.md). El tag `p3-evaluacion` (0.4.5) es solo un registro. Si algún participante usó otra versión, se indica en la tabla de participantes.
- **Tareas críticas** (pasos y mensajes en [`docs/p3/flujos.md`](../docs/p3/flujos.md)):
  - T1 Resumir un texto seleccionado (README, tarea 1);
  - T2 Simplificar una página web completa (README, tarea 3);
  - T3 Personalizar los colores y el contraste (README, tarea 5).
- **Escenarios**: las dos noticias reales de la hoja de tareas (`demo/usabilidad/index.html`): N1 El Periódico (T1) y N2 El Mundo (T2 y T3), con las páginas locales de `demo/usabilidad/` de reserva. Indica, por participante, cuáles usó: [noticias / reserva y por qué]. Reinicio entre participantes: [`reiniciar.md`](reiniciar.md).

## 2. Método
- **Fechas y lugar**: […]
- **Equipo**: [ordenador, sistema operativo, versión de Chrome, tamaño de pantalla].
- **Moderador y observador(es)**: [rol, sin nombres si el informe se comparte fuera del equipo].
- **Protocolo**: [pensar en voz alta sí/no, tiempo máximo por tarea, criterio de abandono, cuándo ayuda el moderador].
- **Instrumentos**: `plantilla-observacion.csv`, `encuesta.md` (ítems 1-30) y `calculadora-sus.html`.
- **Criterio de éxito por tarea**:
  - T1: obtiene un resumen de ese fragmento;
  - T2: la página se simplifica, ve el original de un párrafo y quita la simplificación;
  - T3: guarda unos colores con la comprobación «✓ Se lee bien»;
  - parcial: resultado distinto del pedido o tras varios errores; no: no la completa en 3 minutos o no sabe seguir.
- **Objetivos medibles**: los de la tabla 4.2, propuestos por el equipo antes de las sesiones. Cómo se miden: [`guia-moderador.md`](guia-moderador.md), apartado 3.

## 3. Participantes
Solo con códigos. Sin nombres, correos, teléfonos, DNI ni nada que permita identificar a nadie.

| Código | Perfil general (p. ej. «estudiante, uso diario de Chrome») | Perfil de CLYAR más cercano | Ha usado CLYAR antes (sí/no) | Versión de CLYAR (tag) |
|---|---|---|---|---|
| U1 | […] | […] | […] | […] (p. ej. `p3-evaluacion-3`) |
| U… | […] | […] | […] | […] |

## 4. Resultados por tarea
(De `plantilla-observacion.csv`.)

| Tarea | Éxito (sí / parcial / no) | Tiempo medio (s) | Errores (media) | Vieron el mensaje de validación | Ayudas del moderador |
|---|---|---|---|---|---|
| T1 | […] / […] / […] | […] | […] | […] de […] | […] |
| T2 | […] | […] | […] | […] | […] |
| T3 | […] | […] | […] | […] | […] |

Observaciones destacadas por tarea: […]

### 4.1 Orientación en el panel
Las dos últimas columnas de la hoja de observación. Sirven para decidir si se reordenan las herramientas por frecuencia de uso y para entender el ítem 11.

| Código | Qué buscó primero (T1 / T2 / T3) | ¿Era lo que necesitaba? | Sabía en qué perfil estaba (T1 / T2 / T3: sí, dudó, no) |
|---|---|---|---|
| U1 | […] / […] / […] | […] | […] / […] / […] |
| U… | […] | […] | […] |

### 4.2 Objetivos medibles
«Completar» es un éxito («sí»); el parcial no cuenta. Si no hubo 5 participantes, usa el 80 % y dilo aquí: […]

| Objetivo | Resultado | ¿Cumplido? (sí / no) |
|---|---|---|
| T1: al menos 4 de 5 la completan en 90 s o menos, con 1 error como máximo cada uno | […] de […] | […] |
| T2: al menos 4 de 5 la completan en 120 s o menos | […] de […] | […] |
| T3: al menos 4 de 5 la completan en 180 s o menos | […] de […] | […] |
| T3: todos ven el aviso «Se lee mal» antes de corregir los colores | […] de […] | […] |
| SUS medio de más de 68 (apartado 5.1) | […] | […] |
| Ítems 26-30: media de 4 o más en cada uno (apartado 5.3) | 26: […] · 27: […] · 28: […] · 29: […] · 30: […] | […] |

## 5. Cuestionario
### 5.1 SUS (ítems 1-10)
Calculado con `calculadora-sus.html`: impares (respuesta − 1), pares (5 − respuesta), suma × 2,5. Más de 68 = bueno.

| Código | SUS |
|---|---|
| U1 | […] |
| U… | […] |
| **Media (desviación típica)** | […] ([…]) |

Interpretación: […]

### 5.2 Ítems 11-20 por bloque (media de 1 a 5)
| Bloque | Ítems | Media |
|---|---|---|
| A. Claridad y navegación | 11-13 | […] |
| B. Feedback y respuesta del sistema | 14-16 | […] |
| C. Accesibilidad y comodidad | 17 y 19 | […] |
| D. Satisfacción global | 20 | […] |

El ítem 18 (diferentes dispositivos) se marcó como «No aplica» y queda fuera de la media del bloque C, porque CLYAR es una extensión de Chrome de escritorio.

### 5.3 Preguntas sobre CLYAR (ítems 26-30)
| Ítem | Media | Respuestas «No aplica» |
|---|---|---|
| 26 · Resumen fiel a ideas y datos (T1) | […] | — |
| 27 · Volver al texto original (T2) | […] | […] |
| 28 · Aviso de contraste útil (T3) | […] | […] |
| 29 · Mejor comprensión del texto adaptado | […] | — |
| 30 · Confianza en que el texto no sale del equipo | […] | — |

### 5.4 Preguntas abiertas (21-25)
Citas literales con el código del participante y agrupadas por tema. Quita cualquier dato que identifique a alguien.
- Lo que más gustó (21): […]
- Lo que menos gustó o costó (22): […]
- Mejoras propuestas (23): […]
- Momentos de frustración o confusión (24): […]
- Funciones que faltan (25): […]

## 6. Problemas de usabilidad encontrados
| Nº | Problema | Tarea | Heurística | Severidad (0-4) | Participantes afectados | Fuente (observación, encuesta, evaluador experto) |
|---|---|---|---|---|---|---|
| 1 | […] | […] | […] | […] | […] | […] |

Comparación con la autoevaluación previa ([`docs/p3/autoevaluacion-heuristicas.md`](../docs/p3/autoevaluacion-heuristicas.md)) y con los 3 evaluadores expertos: qué se confirmó, qué no apareció y qué fue nuevo. […]

## 7. Recomendaciones
Ordenadas por severidad y por esfuerzo: […]

## 8. Limitaciones
- Número de participantes y si representan a los usuarios de los 4 perfiles: […]
- Escenarios controlados (páginas locales) en lugar de webs reales: […]
- Otras: […]
