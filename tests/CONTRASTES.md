# Contrastes de los temas y paletas (tokens de diseño)

Generado por `node tests/contrastes.js --md`. Cada token sale de los 3 colores del tema y de la paleta de acento (`lib/profiles.js`, `tokens()`), corregidos con `lib/colores.js` (OKLCH, se conserva el matiz).
Mínimos WCAG 2.2 AA: texto 4,5:1 (1.4.3) y elementos gráficos, foco y bordes de controles 3:1 (1.4.11). El acento se usa también como color de texto de sustitución, por eso se le pide 4,5:1.
El borde normal (`borde`) es decorativo y sutil a propósito, así que no tiene mínimo.

| Tema · paleta | Texto / superficie (≥4.5) | Texto / superficie alt. (≥4.5) | Enlace / superficie (≥4.5) | Enlace / superficie alt. (≥4.5) | Visitado / superficie (≥4.5) | Foco / superficie (≥3) | Borde de control / superficie (≥3) | Texto / resalte (palabra clave) (≥4.5) | Acento / superficie (≥4.5) | Acento / superficie alt. (≥4.5) | Sobre acento / acento (≥4.5) | Logo oscuro / placa clara (≥3) | Logo claro / placa oscura (≥3) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Oscuro azul · Amarillo | 16.30 | 13.64 | 11.66 | 9.76 | 13.31 | 11.66 | 3.58 | 6.69 | 11.66 | 9.76 | 11.58 | 18.99 | 14.68 |
| Oscuro azul · Cian | 16.30 | 13.64 | 12.32 | 10.31 | 13.77 | 9.88 | 3.58 | 7.12 | 9.88 | 8.27 | 10.42 | 18.99 | 14.68 |
| Oscuro azul · Verde claro | 16.30 | 13.64 | 12.71 | 10.64 | 14.10 | 12.71 | 3.58 | 6.18 | 12.71 | 10.64 | 10.62 | 18.99 | 14.68 |
| Oscuro azul · Blanco | 16.30 | 13.64 | 17.85 | 14.94 | 17.20 | 17.85 | 3.58 | 5.09 | 17.85 | 14.94 | 21.00 | 18.99 | 14.68 |
| Oscuro azul · Naranja | 16.30 | 13.64 | 10.59 | 8.86 | 12.87 | 7.89 | 3.58 | 8.19 | 7.89 | 6.60 | 8.49 | 18.99 | 14.68 |
| Claro · Amarillo | 17.74 | 15.41 | 6.45 | 5.60 | 10.75 | 5.33 | 3.28 | 10.78 | 5.33 | 4.63 | 5.33 | 18.99 | 14.68 |
| Claro · Cian | 17.74 | 15.41 | 6.15 | 5.34 | 10.40 | 5.36 | 3.28 | 10.60 | 5.36 | 4.65 | 5.36 | 18.99 | 14.68 |
| Claro · Verde claro | 17.74 | 15.41 | 6.51 | 5.66 | 10.81 | 5.02 | 3.28 | 10.69 | 5.23 | 4.54 | 5.23 | 18.99 | 14.68 |
| Claro · Blanco | 17.74 | 15.41 | 17.74 | 15.41 | 17.74 | 17.74 | 3.28 | 7.99 | 17.74 | 15.41 | 17.74 | 18.99 | 14.68 |
| Claro · Naranja | 17.74 | 15.41 | 6.00 | 5.21 | 10.66 | 5.18 | 3.28 | 10.41 | 5.21 | 4.53 | 5.21 | 18.99 | 14.68 |
| Negro y amarillo · Amarillo | 17.20 | 15.61 | 13.71 | 12.45 | 15.20 | 13.71 | 3.18 | 7.42 | 13.71 | 12.45 | 11.58 | 18.99 | 14.68 |
| Negro y amarillo · Cian | 17.20 | 15.61 | 14.49 | 13.15 | 14.92 | 11.62 | 3.18 | 8.11 | 11.62 | 10.55 | 10.42 | 18.99 | 14.68 |
| Negro y amarillo · Verde claro | 17.20 | 15.61 | 14.96 | 13.58 | 15.53 | 14.96 | 3.18 | 7.01 | 14.96 | 13.58 | 10.62 | 18.99 | 14.68 |
| Negro y amarillo · Blanco | 17.20 | 15.61 | 21.00 | 19.06 | 18.99 | 21.00 | 3.18 | 5.74 | 21.00 | 19.06 | 21.00 | 18.99 | 14.68 |
| Negro y amarillo · Naranja | 17.20 | 15.61 | 12.45 | 11.30 | 14.38 | 9.28 | 3.18 | 9.06 | 9.28 | 8.42 | 8.49 | 18.99 | 14.68 |
| Blanco y negro · Amarillo | 21.00 | 18.73 | 13.71 | 12.23 | 16.43 | 13.71 | 3.66 | 9.05 | 13.71 | 12.23 | 11.58 | 18.99 | 14.68 |
| Blanco y negro · Cian | 21.00 | 18.73 | 14.49 | 12.92 | 16.84 | 11.62 | 3.66 | 9.91 | 11.62 | 10.37 | 10.42 | 18.99 | 14.68 |
| Blanco y negro · Verde claro | 21.00 | 18.73 | 14.96 | 13.34 | 17.24 | 14.96 | 3.66 | 8.56 | 14.96 | 13.34 | 10.62 | 18.99 | 14.68 |
| Blanco y negro · Blanco | 21.00 | 18.73 | 21.00 | 18.73 | 21.00 | 21.00 | 3.66 | 7.00 | 21.00 | 18.73 | 21.00 | 18.99 | 14.68 |
| Blanco y negro · Naranja | 21.00 | 18.73 | 12.45 | 11.11 | 15.79 | 9.28 | 3.66 | 11.06 | 9.28 | 8.28 | 8.49 | 18.99 | 14.68 |
| Crema suave · Amarillo | 13.61 | 11.97 | 5.98 | 5.26 | 8.98 | 4.94 | 3.18 | 8.35 | 5.15 | 4.53 | 5.56 | 18.99 | 14.68 |
| Crema suave · Cian | 13.61 | 11.97 | 5.70 | 5.02 | 8.58 | 4.97 | 3.18 | 8.19 | 5.12 | 4.50 | 5.52 | 18.99 | 14.68 |
| Crema suave · Verde claro | 13.61 | 11.97 | 6.04 | 5.31 | 8.92 | 4.65 | 3.18 | 8.14 | 5.13 | 4.51 | 5.53 | 18.99 | 14.68 |
| Crema suave · Blanco | 13.61 | 11.97 | 16.45 | 14.47 | 15.18 | 16.45 | 3.18 | 6.17 | 16.45 | 14.47 | 17.74 | 18.99 | 14.68 |
| Crema suave · Naranja | 13.61 | 11.97 | 5.56 | 4.89 | 9.00 | 4.80 | 3.18 | 7.97 | 5.14 | 4.52 | 5.55 | 18.99 | 14.68 |
| Protanopía (rojo) · Amarillo | 21.00 | 18.73 | 8.37 | 7.47 | 12.82 | 13.71 | 3.66 | 9.05 | 13.71 | 12.23 | 11.58 | 18.99 | 14.68 |
| Protanopía (rojo) · Cian | 21.00 | 18.73 | 8.37 | 7.47 | 12.82 | 11.62 | 3.66 | 9.91 | 11.62 | 10.37 | 10.42 | 18.99 | 14.68 |
| Protanopía (rojo) · Verde claro | 21.00 | 18.73 | 8.37 | 7.47 | 12.82 | 14.96 | 3.66 | 8.56 | 14.96 | 13.34 | 10.62 | 18.99 | 14.68 |
| Protanopía (rojo) · Blanco | 21.00 | 18.73 | 8.37 | 7.47 | 12.82 | 21.00 | 3.66 | 7.00 | 21.00 | 18.73 | 21.00 | 18.99 | 14.68 |
| Protanopía (rojo) · Naranja | 21.00 | 18.73 | 8.37 | 7.47 | 12.82 | 9.28 | 3.66 | 11.06 | 9.28 | 8.28 | 8.49 | 18.99 | 14.68 |
| Deuteranopía (verde) · Amarillo | 15.65 | 13.04 | 9.31 | 7.76 | 11.58 | 11.14 | 3.59 | 6.40 | 11.14 | 9.29 | 11.58 | 18.99 | 14.68 |
| Deuteranopía (verde) · Cian | 15.65 | 13.04 | 9.31 | 7.76 | 11.58 | 9.44 | 3.59 | 6.91 | 9.44 | 7.87 | 10.42 | 18.99 | 14.68 |
| Deuteranopía (verde) · Verde claro | 15.65 | 13.04 | 9.31 | 7.76 | 11.58 | 12.15 | 3.59 | 5.97 | 12.15 | 10.13 | 10.62 | 18.99 | 14.68 |
| Deuteranopía (verde) · Blanco | 15.65 | 13.04 | 9.31 | 7.76 | 11.58 | 17.06 | 3.59 | 4.89 | 17.06 | 14.22 | 21.00 | 18.99 | 14.68 |
| Deuteranopía (verde) · Naranja | 15.65 | 13.04 | 9.31 | 7.76 | 11.58 | 7.54 | 3.59 | 7.78 | 7.54 | 6.28 | 8.49 | 18.99 | 14.68 |
| Tritanopía (azul) · Amarillo | 21.00 | 18.73 | 7.82 | 6.98 | 12.13 | 13.71 | 3.66 | 9.05 | 13.71 | 12.23 | 11.58 | 18.99 | 14.68 |
| Tritanopía (azul) · Cian | 21.00 | 18.73 | 7.82 | 6.98 | 12.13 | 11.62 | 3.66 | 9.91 | 11.62 | 10.37 | 10.42 | 18.99 | 14.68 |
| Tritanopía (azul) · Verde claro | 21.00 | 18.73 | 7.82 | 6.98 | 12.13 | 14.96 | 3.66 | 8.56 | 14.96 | 13.34 | 10.62 | 18.99 | 14.68 |
| Tritanopía (azul) · Blanco | 21.00 | 18.73 | 7.82 | 6.98 | 12.13 | 21.00 | 3.66 | 7.00 | 21.00 | 18.73 | 21.00 | 18.99 | 14.68 |
| Tritanopía (azul) · Naranja | 21.00 | 18.73 | 7.82 | 6.98 | 12.13 | 9.28 | 3.66 | 11.06 | 9.28 | 8.28 | 8.49 | 18.99 | 14.68 |
| Personalizado (prueba: enlace flojo) · Amarillo | 11.71 | 9.86 | 5.39 | 4.53 | 7.75 | 10.39 | 3.07 | 4.71 | 10.39 | 8.74 | 11.58 | 18.99 | 14.68 |
| Personalizado (prueba: enlace flojo) · Cian | 11.71 | 9.86 | 5.39 | 4.53 | 7.75 | 8.80 | 3.07 | 5.25 | 8.80 | 7.41 | 10.42 | 18.99 | 14.68 |
| Personalizado (prueba: enlace flojo) · Verde claro | 11.71 | 9.86 | 5.39 | 4.53 | 7.75 | 11.33 | 3.07 | 5.17 | 11.33 | 9.54 | 10.62 | 18.99 | 14.68 |
| Personalizado (prueba: enlace flojo) · Blanco | 11.71 | 9.86 | 5.39 | 4.53 | 7.75 | 15.91 | 3.07 | 5.16 | 15.91 | 13.39 | 21.00 | 18.99 | 14.68 |
| Personalizado (prueba: enlace flojo) · Naranja | 11.71 | 9.86 | 5.39 | 4.53 | 7.75 | 7.03 | 3.07 | 5.83 | 7.03 | 5.92 | 8.49 | 18.99 | 14.68 |

## Colores de cada tema y paleta

| Tema · paleta | superficie | superficieAlt | borde | bordeControl | texto | enlace | visitado | foco | resalte | acento | sobre acento |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Oscuro azul · Amarillo | `#0f172a` | `#1f2738` | `#3c4353` | `#69707d` | `#f1f5f9` | `#facc15` | `#f6de7c` | `#facc15` | `#615623` | `#facc15` | `#111827` |
| Oscuro azul · Cian | `#0f172a` | `#1f2738` | `#3c4353` | `#69707d` | `#f1f5f9` | `#67e8f9` | `#a5eef9` | `#22d3ee` | `#16596f` | `#22d3ee` | `#0b1120` |
| Oscuro azul · Verde claro | `#0f172a` | `#1f2738` | `#3c4353` | `#69707d` | `#f1f5f9` | `#86efac` | `#b6f2cf` | `#86efac` | `#396358` | `#86efac` | `#052e16` |
| Oscuro azul · Blanco | `#0f172a` | `#1f2738` | `#3c4353` | `#69707d` | `#f1f5f9` | `#ffffff` | `#f9fbfc` | `#ffffff` | `#636875` | `#ffffff` | `#000000` |
| Oscuro azul · Naranja | `#0f172a` | `#1f2738` | `#3c4353` | `#69707d` | `#f1f5f9` | `#fdba74` | `#f8d5b0` | `#fb923c` | `#624230` | `#fb923c` | `#1c0a00` |
| Claro · Amarillo | `#ffffff` | `#eeeff0` | `#cfd1d4` | `#8b8e96` | `#111827` | `#7a5900` | `#4b3c12` | `#8a6500` | `#d6c9a6` | `#8a6500` | `#ffffff` |
| Claro · Cian | `#ffffff` | `#eeeff0` | `#cfd1d4` | `#8b8e96` | `#111827` | `#0e6a84` | `#0f455a` | `#0e7490` | `#abced8` | `#0e7490` | `#ffffff` |
| Claro · Verde claro | `#ffffff` | `#eeeff0` | `#cfd1d4` | `#8b8e96` | `#111827` | `#146c34` | `#13462e` | `#15803d` | `#abd2ba` | `#107d3b` | `#ffffff` |
| Claro · Blanco | `#ffffff` | `#eeeff0` | `#cfd1d4` | `#8b8e96` | `#111827` | `#111827` | `#111827` | `#111827` | `#acaeb3` | `#111827` | `#ffffff` |
| Claro · Naranja | `#ffffff` | `#eeeff0` | `#cfd1d4` | `#8b8e96` | `#111827` | `#b23a0a` | `#6a2b17` | `#c2410c` | `#e9bdaa` | `#c1410b` | `#ffffff` |
| Negro y amarillo · Amarillo | `#000000` | `#121004` | `#332f0c` | `#665e18` | `#ffeb3b` | `#facc15` | `#fcda26` | `#facc15` | `#584707` | `#facc15` | `#111827` |
| Negro y amarillo · Cian | `#000000` | `#121004` | `#332f0c` | `#665e18` | `#ffeb3b` | `#67e8f9` | `#abe9a4` | `#22d3ee` | `#0c4a53` | `#22d3ee` | `#0b1120` |
| Negro y amarillo · Verde claro | `#000000` | `#121004` | `#332f0c` | `#665e18` | `#ffeb3b` | `#86efac` | `#bced79` | `#86efac` | `#2f543c` | `#86efac` | `#052e16` |
| Negro y amarillo · Blanco | `#000000` | `#121004` | `#332f0c` | `#665e18` | `#ffeb3b` | `#ffffff` | `#fff6a7` | `#ffffff` | `#595959` | `#ffffff` | `#000000` |
| Negro y amarillo · Naranja | `#000000` | `#121004` | `#332f0c` | `#665e18` | `#ffeb3b` | `#fdba74` | `#fed05a` | `#fb923c` | `#583315` | `#fb923c` | `#1c0a00` |
| Blanco y negro · Amarillo | `#000000` | `#121212` | `#333333` | `#666666` | `#ffffff` | `#facc15` | `#fce37e` | `#facc15` | `#584707` | `#facc15` | `#111827` |
| Blanco y negro · Cian | `#000000` | `#121212` | `#333333` | `#666666` | `#ffffff` | `#67e8f9` | `#abf2fc` | `#22d3ee` | `#0c4a53` | `#22d3ee` | `#0b1120` |
| Blanco y negro · Verde claro | `#000000` | `#121212` | `#333333` | `#666666` | `#ffffff` | `#86efac` | `#bcf6d1` | `#86efac` | `#2f543c` | `#86efac` | `#052e16` |
| Blanco y negro · Blanco | `#000000` | `#121212` | `#333333` | `#666666` | `#ffffff` | `#ffffff` | `#ffffff` | `#ffffff` | `#595959` | `#ffffff` | `#000000` |
| Blanco y negro · Naranja | `#000000` | `#121212` | `#333333` | `#666666` | `#ffffff` | `#fdba74` | `#fed9b3` | `#fb923c` | `#583315` | `#fb923c` | `#1c0a00` |
| Crema suave · Amarillo | `#fdf6e3` | `#ede8d7` | `#d1cdc1` | `#898b89` | `#1f2937` | `#7a5900` | `#514319` | `#8a6500` | `#d4c294` | `#876200` | `#ffffff` |
| Crema suave · Cian | `#fdf6e3` | `#ede8d7` | `#d1cdc1` | `#898b89` | `#1f2937` | `#0e6a84` | `#164d61` | `#0e7490` | `#a7c8c5` | `#08728d` | `#ffffff` |
| Crema suave · Verde claro | `#fdf6e3` | `#ede8d7` | `#d1cdc1` | `#898b89` | `#1f2937` | `#146c34` | `#194e35` | `#15803d` | `#a7caa7` | `#067937` | `#ffffff` |
| Crema suave · Blanco | `#fdf6e3` | `#ede8d7` | `#d1cdc1` | `#898b89` | `#1f2937` | `#111827` | `#17202e` | `#111827` | `#aaa8a1` | `#111827` | `#ffffff` |
| Crema suave · Naranja | `#fdf6e3` | `#ede8d7` | `#d1cdc1` | `#898b89` | `#1f2937` | `#b23a0a` | `#70321e` | `#c2410c` | `#e6b594` | `#bc3c01` | `#ffffff` |
| Protanopía (rojo) · Amarillo | `#000000` | `#121212` | `#333333` | `#666666` | `#ffffff` | `#4ea8ff` | `#9ecfff` | `#facc15` | `#584707` | `#facc15` | `#111827` |
| Protanopía (rojo) · Cian | `#000000` | `#121212` | `#333333` | `#666666` | `#ffffff` | `#4ea8ff` | `#9ecfff` | `#22d3ee` | `#0c4a53` | `#22d3ee` | `#0b1120` |
| Protanopía (rojo) · Verde claro | `#000000` | `#121212` | `#333333` | `#666666` | `#ffffff` | `#4ea8ff` | `#9ecfff` | `#86efac` | `#2f543c` | `#86efac` | `#052e16` |
| Protanopía (rojo) · Blanco | `#000000` | `#121212` | `#333333` | `#666666` | `#ffffff` | `#4ea8ff` | `#9ecfff` | `#ffffff` | `#595959` | `#ffffff` | `#000000` |
| Protanopía (rojo) · Naranja | `#000000` | `#121212` | `#333333` | `#666666` | `#ffffff` | `#4ea8ff` | `#9ecfff` | `#fb923c` | `#583315` | `#fb923c` | `#1c0a00` |
| Deuteranopía (verde) · Amarillo | `#1a1a2e` | `#29293c` | `#464656` | `#72727e` | `#f5f5f5` | `#ffb000` | `#fbcf6e` | `#facc15` | `#685825` | `#facc15` | `#111827` |
| Deuteranopía (verde) · Cian | `#1a1a2e` | `#29293c` | `#464656` | `#72727e` | `#f5f5f5` | `#ffb000` | `#fbcf6e` | `#22d3ee` | `#1d5b71` | `#22d3ee` | `#0b1120` |
| Deuteranopía (verde) · Verde claro | `#1a1a2e` | `#29293c` | `#464656` | `#72727e` | `#f5f5f5` | `#ffb000` | `#fbcf6e` | `#86efac` | `#40655a` | `#86efac` | `#052e16` |
| Deuteranopía (verde) · Blanco | `#1a1a2e` | `#29293c` | `#464656` | `#72727e` | `#f5f5f5` | `#ffb000` | `#fbcf6e` | `#ffffff` | `#6a6a77` | `#ffffff` | `#000000` |
| Deuteranopía (verde) · Naranja | `#1a1a2e` | `#29293c` | `#464656` | `#72727e` | `#f5f5f5` | `#ffb000` | `#fbcf6e` | `#fb923c` | `#694433` | `#fb923c` | `#1c0a00` |
| Tritanopía (azul) · Amarillo | `#000000` | `#121212` | `#333333` | `#666666` | `#ffffff` | `#ff6b9a` | `#ffaec7` | `#facc15` | `#584707` | `#facc15` | `#111827` |
| Tritanopía (azul) · Cian | `#000000` | `#121212` | `#333333` | `#666666` | `#ffffff` | `#ff6b9a` | `#ffaec7` | `#22d3ee` | `#0c4a53` | `#22d3ee` | `#0b1120` |
| Tritanopía (azul) · Verde claro | `#000000` | `#121212` | `#333333` | `#666666` | `#ffffff` | `#ff6b9a` | `#ffaec7` | `#86efac` | `#2f543c` | `#86efac` | `#052e16` |
| Tritanopía (azul) · Blanco | `#000000` | `#121212` | `#333333` | `#666666` | `#ffffff` | `#ff6b9a` | `#ffaec7` | `#ffffff` | `#595959` | `#ffffff` | `#000000` |
| Tritanopía (azul) · Naranja | `#000000` | `#121212` | `#333333` | `#666666` | `#ffffff` | `#ff6b9a` | `#ffaec7` | `#fb923c` | `#583315` | `#fb923c` | `#1c0a00` |
| Personalizado (prueba: enlace flojo) · Amarillo | `#222222` | `#2f2f2f` | `#474747` | `#6d6d6d` | `#dddddd` | `#6c94ee` | `#9fb5e6` | `#facc15` | `#6e5e1d` | `#facc15` | `#111827` |
| Personalizado (prueba: enlace flojo) · Cian | `#222222` | `#2f2f2f` | `#474747` | `#6d6d6d` | `#dddddd` | `#6c94ee` | `#9fb5e6` | `#22d3ee` | `#226069` | `#22d3ee` | `#0b1120` |
| Personalizado (prueba: enlace flojo) · Verde claro | `#222222` | `#2f2f2f` | `#474747` | `#6d6d6d` | `#dddddd` | `#6c94ee` | `#9fb5e6` | `#86efac` | `#40604b` | `#86efac` | `#052e16` |
| Personalizado (prueba: enlace flojo) · Blanco | `#222222` | `#2f2f2f` | `#474747` | `#6d6d6d` | `#dddddd` | `#6c94ee` | `#9fb5e6` | `#ffffff` | `#595959` | `#ffffff` | `#000000` |
| Personalizado (prueba: enlace flojo) · Naranja | `#222222` | `#2f2f2f` | `#474747` | `#6d6d6d` | `#dddddd` | `#6c94ee` | `#9fb5e6` | `#fb923c` | `#6e492b` | `#fb923c` | `#1c0a00` |

Placas para logos: clara `#f4f4f5` y oscura `#1f2937` (las mismas en todos los temas).

## Colores con significado adaptados a cada tema

Error `#dc2626`, aviso `#d97706` y correcto `#16a34a` ajustados con `ClyarColores.ajustar(…, { tipo, tema })`: solo cambia la luminosidad (matiz ±6°).
En los temas de daltonismo se separan por luminosidad (error al mínimo, aviso ×1,4, correcto ×1,9) y, tras simular la visión del tema (Machado 2009), la distancia ΔE OKLab mínima entre ellos debe ser ≥ 0.1.

| Tema | error | aviso | correcto | ΔE mínima (simulada) |
|---|---|---|---|---|
| Oscuro azul | `#ee3b36` 4.52 | `#d97706` 5.60 | `#16a34a` 5.42 | — |
| Claro | `#dc2626` 4.83 | `#b46100` 4.52 | `#00893a` 4.53 | — |
| Negro y amarillo | `#df2a29` 4.50 | `#d97706` 6.59 | `#16a34a` 6.37 | — |
| Blanco y negro | `#df2a29` 4.50 | `#d97706` 6.59 | `#16a34a` 6.37 | — |
| Crema suave | `#db2526` 4.52 | `#ac5d00` 4.51 | `#008338` 4.52 | — |
| Protanopía (rojo) | `#df2a29` 4.50 | `#e5821f` 7.54 | `#5dd87b` 11.57 | 0.181 |
| Deuteranopía (verde) | `#f24039` 4.52 | `#f89438` 7.54 | `#73ed8f` 11.57 | 0.107 |
| Tritanopía (azul) | `#df2a29` 4.50 | `#e5821f` 7.54 | `#5dd87b` 11.57 | 0.119 |

**Todas las comprobaciones cumplen el mínimo.**
