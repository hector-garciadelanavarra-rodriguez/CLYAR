# CLYAR · Criterios del resumen por perfil

Generado por `node tests/resumen.js --md`. No editar a mano: se reescribe en cada ejecución.

- Corpus: 32 textos de `tests/corpus/` (ver `tests/corpus/FUENTES.md`). «Noticias» = noticias y reportajes (`deportes_`, `general_`, `reportaje_`).
- Topes de palabras por punto: Lectura Fácil 18, Dislexia 20, Foco TDAH 18; techo de 30 en todos; desde la 0.4.8, si salen menos puntos que el mínimo del perfil, los puntos se eligen con el techo ampliado de 45 (la columna «> 30 palabras» los cuenta).
- «Idea repetida»: un punto comparte ≥ 60 % de las palabras de contenido de la idea.
- «Conector suelto»: el punto empieza por «Pues», «De ahí que», «Por lo que», «Lo que», «Sino», «Mientras que», o por «Aunque / Porque / Ya que / Puesto que / Dado que» sin principal tras una coma.
- «Graves revisar()»: cada punto y la idea frente a su trozo del original (1-3 frases seguidas); un dato que falta no cuenta si está en «Datos importantes».
- «Palabras añadidas»: palabras del resumen que no están en el original (un resumen extractivo debe dar 0).
- La cobertura de cifras y nombres («Cobertura»: solo idea y puntos; «Cob. con datos»: además «Datos importantes», como la nota «Se conservan X de Y» del panel) se mide siempre con las entidades de la 0.4.6 y solo en los textos que se resumen; «Cobertura 0.4.6 %» es la de la 0.4.6 en esos mismos textos.

### Resumen (idea + puntos) por perfil

| Configuración | Perfil | Textos resumidos | «Ya es corto» | Puntos (media) | TDAH ≠ 3 puntos | Idea repetida | Conector suelto | Anáforas (info) | % en tope · noticias | % en tope · wiki | % en tope · otros | > 30 palabras | Cobertura % | Cobertura 0.4.6 % | Cob. con datos % | Cob. con datos 0.4.6 % | Peor cobertura que 0.4.6 | Graves revisar() | Palabras añadidas |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Resumen 0.4.6 | lectura | 32 | 0 | 2.4 | — | 32 | 0 | 2 | 6.7 | 4.8 | 18.5 | 41 | 73.8 | 73.8 | 98.4 | 98.4 | 0 | 13 | 46 |
| Resumen 0.4.6 | dislexia | 32 | 0 | 2.4 | — | 32 | 0 | 2 | 6.7 | 9.5 | 18.5 | 41 | 73.8 | 73.8 | 98.4 | 98.4 | 0 | 13 | 46 |
| Resumen 0.4.6 | tdah | 32 | 0 | 2.4 | 29 | 32 | 0 | 2 | 6.7 | 4.8 | 18.5 | 41 | 73.8 | 73.8 | 98.4 | 98.4 | 0 | 13 | 46 |
| Código actual | lectura | 15 | 17 | 3.1 | — | 0 | 0 | 1 | 75.0 | 66.7 | 61.1 | 2 | 56.8 | 68.5 | 91.9 | 97.3 | 11, 22, 24, 26, 31 | 0 | 0 |
| Código actual | dislexia | 15 | 17 | 3.1 | — | 0 | 0 | 1 | 62.5 | 76.2 | 50.0 | 2 | 58.6 | 68.5 | 90.1 | 97.3 | 11, 22, 24, 31 | 0 | 0 |
| Código actual | tdah | 15 | 17 | 2.8 | 2 | 0 | 0 | 1 | 83.3 | 66.7 | 61.1 | 2 | 52.3 | 68.5 | 88.3 | 97.3 | 11, 22, 24, 26, 31 | 0 | 0 |
