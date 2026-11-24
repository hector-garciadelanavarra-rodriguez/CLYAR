# CLYAR · Resultados de la evaluación

Generado por `node tests/evaluar.js --md`. No editar a mano: se reescribe en cada ejecución.

- Corpus: 30 textos de `tests/corpus/` (ver `tests/corpus/FUENTES.md`).
- Todas las configuraciones se miden con el mismo instrumento (`tests/metricas.js` + `lib/nlp.js` y `lib/calidad.js` cuando existen).
- «—» = métrica aún no disponible en esta fase.
- INFLESZ es solo informativo (alarma si empeora), no es criterio de aceptación.
- Naturalidad: objetivo de 8 a 18 palabras por frase y pocas frases de menos de 6 palabras.

### Lectura Fácil (simplificar párrafo a párrafo)

| Configuración | Frases | Palabras/frase | % frases <6 pal. | Inicios repetidos (≥3) | Verbo repetido contiguo | Sin verbo (seguro) | Sospechosas | Cobertura datos % | Textos con menos cobertura que la base | INFLESZ antes → después | INFLESZ empeora (textos) | Problemas revisar() | Tiempo total ms |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Línea base 0.4.1 | 202 | 21.3 | 7.1 | 2 | — | — | — | 100.0 | 0 | — | — | — | 44 |
| Código actual | 202 | 21.3 | 7.1 | 2 | — | — | — | 100.0 | 0 | — | — | — | 6 |

### Resumen (idea + puntos)

| Configuración | Frases | Palabras/frase | % frases <6 pal. | Inicios repetidos (≥3) | Verbo repetido contiguo | Sin verbo (seguro) | Sospechosas | Cobertura datos % | Textos con menos cobertura que la base | INFLESZ antes → después | INFLESZ empeora (textos) | Problemas revisar() | Tiempo total ms |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Línea base 0.4.1 | 117 | 25.0 | 4.2 | 1 | — | — | — | 78.8 | 0 | — | — | — | 76 |
| Código actual | 117 | 25.0 | 4.2 | 1 | — | — | — | 78.8 | 0 | — | — | — | 34 |
