# CLYAR · Criterios del resumen por perfil

Generado por `node tests/resumen.js --md`. No editar a mano: se reescribe en cada ejecución.

- Corpus: 34 textos de `tests/corpus/` (ver `tests/corpus/FUENTES.md`). «Noticias» = noticias y reportajes (`deportes_`, `general_`, `reportaje_`).
- Topes de palabras por punto: Lectura Fácil 18, Dislexia 20, Foco TDAH 18; techo de 30 en todos; desde la 0.4.8, si salen menos puntos que el mínimo del perfil, los puntos se eligen con el techo ampliado de 45 (la columna «> 30 palabras» los cuenta).
- «Idea repetida»: un punto comparte ≥ 60 % de las palabras de contenido de la idea.
- «Conector suelto»: el punto empieza por «Pues», «De ahí que», «Por lo que», «Lo que», «Sino», «Mientras que», o por «Aunque / Porque / Ya que / Puesto que / Dado que» sin principal tras una coma.
- «Graves revisar()»: cada punto y la idea frente a su trozo del original (1-3 frases seguidas); un dato que falta no cuenta si está en «Datos importantes».
- «Palabras añadidas»: palabras del resumen que no están en el original (un resumen extractivo debe dar 0).
- (0.4.9) «Puntos en orden»: textos resumidos cuyos puntos van en el orden del texto. «Puntos de ≥ 3 apartados»: de los textos con 3 o más apartados (líneas «## Título» en el corpus), cuántos tienen puntos de al menos 3 apartados distintos.
- La cobertura de cifras y nombres («Cobertura»: solo idea y puntos; «Cob. con datos»: además «Datos importantes», como la nota «Se conservan X de Y» del panel) se mide siempre con las entidades de la 0.4.6 y solo en los textos que se resumen; «Cobertura 0.4.6 %» es la de la 0.4.6 en esos mismos textos.

### Resumen (idea + puntos) por perfil

| Configuración | Perfil | Textos resumidos | «Ya es corto» | Puntos (media) | TDAH ≠ 3 puntos | Idea repetida | Conector suelto | Anáforas (info) | % en tope · noticias | % en tope · wiki | % en tope · otros | > 30 palabras | Cobertura % | Cobertura 0.4.6 % | Cob. con datos % | Cob. con datos 0.4.6 % | Peor cobertura que 0.4.6 | Graves revisar() | Palabras añadidas | Puntos en orden | Puntos de ≥ 3 apartados |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Resumen 0.4.6 | lectura | 34 | 0 | 2.7 | — | 34 | 0 | 2 | 8.1 | 3.6 | 18.5 | 49 | 47.3 | 47.3 | 65.0 | 65.0 | 0 | 18 | 48 | — | — |
| Resumen 0.4.6 | dislexia | 34 | 0 | 2.7 | — | 34 | 0 | 2 | 10.8 | 7.1 | 18.5 | 49 | 47.3 | 47.3 | 65.0 | 65.0 | 0 | 18 | 48 | — | — |
| Resumen 0.4.6 | tdah | 34 | 0 | 2.7 | 31 | 34 | 0 | 2 | 8.1 | 3.6 | 18.5 | 49 | 47.3 | 47.3 | 65.0 | 65.0 | 0 | 18 | 48 | — | — |
| Código actual | lectura | 15 | 19 | 3.6 | — | 0 | 0 | 1 | 61.5 | 73.1 | 73.3 | 0 | 26.2 | 36.4 | 45.0 | 55.0 | 22, 24, 26, 31, 32, 33 | 0 | 0 | 15/15 | 2/2 |
| Código actual | dislexia | 15 | 19 | 3.6 | — | 0 | 0 | 1 | 69.2 | 76.9 | 60.0 | 0 | 29.5 | 36.4 | 46.7 | 55.0 | 22, 24, 31, 32, 33 | 0 | 0 | 15/15 | 2/2 |
| Código actual | tdah | 15 | 19 | 3.0 | 0 | 0 | 0 | 0 | 55.6 | 71.4 | 73.3 | 0 | 23.8 | 36.4 | 43.0 | 55.0 | 22, 24, 26, 31, 32, 33 | 0 | 0 | 15/15 | 2/2 |
