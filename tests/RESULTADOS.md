# CLYAR · Resultados de la evaluación

Generado por `node tests/evaluar.js --md`. No editar a mano: se reescribe en cada ejecución.

- Corpus: 31 textos de `tests/corpus/` (ver `tests/corpus/FUENTES.md`).
- Todas las configuraciones se miden con el mismo instrumento (`tests/metricas.js` + `lib/nlp.js` y `lib/calidad.js` cuando existen).
- «—» = métrica aún no disponible en esta fase.
- INFLESZ es solo informativo (alarma si empeora), no es criterio de aceptación.
- Naturalidad: objetivo de 8 a 18 palabras por frase y pocas frases de menos de 6 palabras.

### Lectura Fácil (simplificar párrafo a párrafo)

| Configuración | Frases | Palabras/frase | % frases <6 pal. | Inicios repetidos (≥3) | Verbo repetido contiguo | Sin verbo (seguro) | Sospechosas | Cobertura datos % | Textos con menos cobertura que la base | INFLESZ antes → después | INFLESZ empeora (textos) | Problemas revisar() | Tiempo total ms |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Línea base 0.4.1 | 252 | 21.1 | 7.1 | 2 | 2 | 4 | 24 | 100.0 | 0 | 43.7 → 49.5 | 0 | 16 | 19 |
| Código actual | 252 | 21.1 | 7.1 | 2 | 2 | 4 | 24 | 100.0 | 0 | 43.7 → 49.5 | 0 | 16 | 3 |

### Resumen (idea + puntos)

| Configuración | Frases | Palabras/frase | % frases <6 pal. | Inicios repetidos (≥3) | Verbo repetido contiguo | Sin verbo (seguro) | Sospechosas | Cobertura datos % | Textos con menos cobertura que la base | INFLESZ antes → después | INFLESZ empeora (textos) | Problemas revisar() | Tiempo total ms |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Línea base 0.4.1 | 129 | 24.9 | 4.6 | 1 | 7 | 9 | 13 | 74.3 | 0 | 43.7 → 46.7 | 12 | 83 | 26 |
| Código actual | 110 | 23.7 | 3.2 | 1 | 0 | 0 | 1 | 70.2 | 11, 22, 24, 26, 30, 31 | 43.7 → 44.3 | 4 | 38 | 35 |
