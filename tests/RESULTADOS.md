# CLYAR · Resultados de la evaluación

Generado por `node tests/evaluar.js --md`. No editar a mano: se reescribe en cada ejecución.

- Corpus: 33 textos de `tests/corpus/` (ver `tests/corpus/FUENTES.md`).
- Todas las configuraciones se miden con el mismo instrumento (`tests/metricas.js` + `lib/nlp.js` y `lib/calidad.js` cuando existen).
- «—» = métrica aún no disponible en esta fase.
- INFLESZ es solo informativo (alarma si empeora), no es criterio de aceptación.
- Naturalidad: objetivo de 8 a 18 palabras por frase y pocas frases de menos de 6 palabras.

### Lectura Fácil (simplificar párrafo a párrafo)

| Configuración | Frases | Palabras/frase | % frases <6 pal. | Inicios repetidos (≥3) | Verbo repetido contiguo | Sin verbo (seguro) | Sospechosas | Cobertura datos % | Textos con menos cobertura que la base | INFLESZ antes → después | INFLESZ empeora (textos) | Problemas revisar() | Tiempo total ms |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Línea base 0.4.1 | 429 | 21.1 | 6.8 | 3 | 5 | 6 | 33 | 100.0 | 0 | 44.7 → 50.4 | 0 | 26 | 34 |
| Código actual | 429 | 21.1 | 6.8 | 3 | 5 | 6 | 33 | 100.0 | 0 | 44.7 → 50.4 | 0 | 26 | 8 |

### Resumen (idea + puntos)

| Configuración | Frases | Palabras/frase | % frases <6 pal. | Inicios repetidos (≥3) | Verbo repetido contiguo | Sin verbo (seguro) | Sospechosas | Cobertura datos % | Textos con menos cobertura que la base | INFLESZ antes → después | INFLESZ empeora (textos) | Problemas revisar() | Tiempo total ms |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Línea base 0.4.1 | 151 | 24.8 | 4.3 | 1 | 7 | 10 | 15 | 47.0 | 0 | 44.7 → 47.7 | 12 | 91 | 85 |
| Código actual | 130 | 23.1 | 5.3 | 1 | 0 | 0 | 1 | 41.4 | 22, 24, 26, 31, 32, 33 | 44.7 → 46.9 | 2 | 42 | 120 |
