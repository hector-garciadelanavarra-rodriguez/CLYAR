# CLYAR · Criterios del resumen por perfil

Generado por `node tests/resumen.js --md`. No editar a mano: se reescribe en cada ejecución.

- Corpus: 31 textos de `tests/corpus/` (ver `tests/corpus/FUENTES.md`). «Noticias» = noticias y reportajes (`deportes_`, `general_`, `reportaje_`).
- Topes de palabras por punto: Lectura Fácil 18, Dislexia 20, Foco TDAH 18; techo de 30 en todos.
- «Idea repetida»: un punto comparte ≥ 60 % de las palabras de contenido de la idea.
- «Conector suelto»: el punto empieza por «Pues», «De ahí que», «Por lo que», «Lo que», «Sino», «Mientras que», o por «Aunque / Porque / Ya que / Puesto que / Dado que» sin principal tras una coma.
- «Graves revisar()»: cada punto y la idea frente a su trozo del original (1-3 frases seguidas); un dato que falta no cuenta si está en «Datos importantes».
- «Palabras añadidas»: palabras del resumen que no están en el original (un resumen extractivo debe dar 0).
- La cobertura de cifras y nombres se mide siempre con las entidades de la 0.4.6.

### Resumen (idea + puntos) por perfil

| Configuración | Perfil | Textos resumidos | «Ya es corto» | Puntos (media) | TDAH ≠ 3 puntos | Idea repetida | Conector suelto | Anáforas (info) | % en tope · noticias | % en tope · wiki | % en tope · otros | > 30 palabras | Cobertura % | Peor cobertura que 0.4.6 | Graves revisar() | Palabras añadidas |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Resumen 0.4.6 | lectura | 31 | 0 | 2.4 | — | 31 | 0 | 2 | 3.7 | 4.8 | 18.5 | 40 | 74.3 | 0 | 13 | 36 |
| Resumen 0.4.6 | dislexia | 31 | 0 | 2.4 | — | 31 | 0 | 2 | 3.7 | 9.5 | 18.5 | 40 | 74.3 | 0 | 13 | 36 |
| Resumen 0.4.6 | tdah | 31 | 0 | 2.4 | 29 | 31 | 0 | 2 | 3.7 | 4.8 | 18.5 | 40 | 74.3 | 0 | 13 | 36 |
| Código actual | lectura | 31 | 0 | 2.4 | — | 31 | 0 | 2 | 3.7 | 4.8 | 18.5 | 40 | 74.3 | 0 | 13 | 36 |
| Código actual | dislexia | 31 | 0 | 2.4 | — | 31 | 0 | 2 | 3.7 | 9.5 | 18.5 | 40 | 74.3 | 0 | 13 | 36 |
| Código actual | tdah | 31 | 0 | 2.4 | 29 | 31 | 0 | 2 | 3.7 | 4.8 | 18.5 | 40 | 74.3 | 0 | 13 | 36 |
