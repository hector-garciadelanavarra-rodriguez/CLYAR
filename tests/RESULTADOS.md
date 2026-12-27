# CLYAR · Resultados de la evaluación

Generado por `node tests/evaluar.js --md`. No editar a mano: se reescribe en cada ejecución.

- Corpus: 34 textos de `tests/corpus/` (ver `tests/corpus/FUENTES.md`).
- Todas las configuraciones se miden con el mismo instrumento (`tests/metricas.js` + `lib/nlp.js` y `lib/calidad.js` cuando existen).
- «—» = métrica aún no disponible en esta fase.
- INFLESZ es solo informativo (alarma si empeora), no es criterio de aceptación.
- Naturalidad: objetivo de 8 a 18 palabras por frase y pocas frases de menos de 6 palabras.

### Lectura Fácil (simplificar párrafo a párrafo)

| Configuración | Frases | Palabras/frase | % frases <6 pal. | Inicios repetidos (≥3) | Verbo repetido contiguo | Sin verbo (seguro) | Sospechosas | Cobertura datos % | Textos con menos cobertura que la base | INFLESZ antes → después | INFLESZ empeora (textos) | Problemas revisar() | Tiempo total ms |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Línea base 0.4.1 | 465 | 21.1 | 6.6 | 6 | 5 | 6 | 33 | 100.0 | 0 | 45.2 → 50.7 | 0 | 28 | 40 |
| Código actual | 465 | 21.1 | 6.6 | 6 | 5 | 6 | 33 | 100.0 | 0 | 45.2 → 50.7 | 0 | 28 | 14 |

### Resumen (idea + puntos)

| Configuración | Frases | Palabras/frase | % frases <6 pal. | Inicios repetidos (≥3) | Verbo repetido contiguo | Sin verbo (seguro) | Sospechosas | Cobertura datos % | Textos con menos cobertura que la base | INFLESZ antes → después | INFLESZ empeora (textos) | Problemas revisar() | Tiempo total ms |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Línea base 0.4.1 | 160 | 25.0 | 4.2 | 1 | 8 | 10 | 15 | 46.2 | 0 | 45.2 → 47.9 | 13 | 95 | 95 |
| Código actual | 136 | 22.7 | 5.1 | 1 | 0 | 0 | 1 | 38.9 | 22, 24, 26, 31, 32, 33, 34 | 45.2 → 47.5 | 2 | 46 | 220 |
