# CLYAR · Criterios del resumen por perfil

Generado por `node tests/resumen.js --md`. No editar a mano: se reescribe en cada ejecución.

- Corpus: 31 textos de `tests/corpus/` (ver `tests/corpus/FUENTES.md`). «Noticias» = noticias y reportajes (`deportes_`, `general_`, `reportaje_`).
- Topes de palabras por punto: Lectura Fácil 18, Dislexia 20, Foco TDAH 18; techo de 30 en todos.
- «Idea repetida»: un punto comparte ≥ 60 % de las palabras de contenido de la idea.
- «Conector suelto»: el punto empieza por «Pues», «De ahí que», «Por lo que», «Lo que», «Sino», «Mientras que», o por «Aunque / Porque / Ya que / Puesto que / Dado que» sin principal tras una coma.
- «Graves revisar()»: cada punto y la idea frente a su trozo del original (1-3 frases seguidas); un dato que falta no cuenta si está en «Datos importantes».
- «Palabras añadidas»: palabras del resumen que no están en el original (un resumen extractivo debe dar 0).
- La cobertura de cifras y nombres («Cobertura»: solo idea y puntos; «Cob. con datos»: además «Datos importantes», como la nota «Se conservan X de Y» del panel) se mide siempre con las entidades de la 0.4.6 y solo en los textos que se resumen; «Cobertura 0.4.6 %» es la de la 0.4.6 en esos mismos textos.

### Resumen (idea + puntos) por perfil

| Configuración | Perfil | Textos resumidos | «Ya es corto» | Puntos (media) | TDAH ≠ 3 puntos | Idea repetida | Conector suelto | Anáforas (info) | % en tope · noticias | % en tope · wiki | % en tope · otros | > 30 palabras | Cobertura % | Cobertura 0.4.6 % | Cob. con datos % | Cob. con datos 0.4.6 % | Peor cobertura que 0.4.6 | Graves revisar() | Palabras añadidas |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Código actual | lectura | 14 | 17 | 3.4 | — | 1 | 0 | 1 | 60.0 | 47.6 | 61.9 | 0 | 61.6 | 68.7 | 93.9 | 97.0 | 11, 22, 30, 31 | 0 | 0 |
| Código actual | dislexia | 14 | 17 | 3.4 | — | 1 | 0 | 2 | 40.0 | 52.4 | 66.7 | 0 | 61.6 | 68.7 | 93.9 | 97.0 | 11, 22, 30, 31 | 0 | 0 |
| Código actual | tdah | 14 | 17 | 3.0 | 0 | 1 | 0 | 1 | 66.7 | 50.0 | 61.9 | 0 | 51.5 | 68.7 | 89.9 | 97.0 | 11, 22, 24, 26, 30, 31 | 0 | 0 |
