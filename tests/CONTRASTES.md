# Contrastes de los temas (tokens de diseño)

Generado por `node tests/contrastes.js --md`. Cada token sale de los 3 colores del tema (`lib/profiles.js`, `tokens()`).
Mínimos WCAG 2.2 AA: texto 4,5:1 (1.4.3) y elementos gráficos, foco y bordes de controles 3:1 (1.4.11).
El borde normal (`borde`) es decorativo y sutil a propósito, así que no tiene mínimo.

| Tema | Texto / superficie (≥4.5) | Texto / superficie alt. (≥4.5) | Enlace / superficie (≥4.5) | Enlace / superficie alt. (≥4.5) | Visitado / superficie (≥4.5) | Foco / superficie (≥3) | Borde de control / superficie (≥3) | Texto / resalte (palabra clave) (≥4.5) | Logo oscuro / placa clara (≥3) | Logo claro / placa oscura (≥3) |
|---|---|---|---|---|---|---|---|---|---|---|
| Oscuro azul | 16.30 | 13.64 | 8.33 | 6.97 | 11.11 | 8.33 | 3.58 | 6.06 | 18.99 | 14.68 |
| Claro | 17.74 | 15.41 | 6.70 | 5.82 | 10.93 | 6.70 | 3.28 | 8.20 | 18.99 | 14.68 |
| Negro y amarillo | 17.20 | 15.61 | 12.60 | 11.43 | 14.03 | 12.60 | 3.18 | 5.65 | 18.99 | 14.68 |
| Blanco y negro | 21.00 | 18.73 | 19.56 | 17.45 | 19.80 | 19.56 | 3.66 | 5.02 | 18.99 | 14.68 |
| Crema suave | 13.61 | 11.97 | 6.77 | 5.96 | 9.93 | 6.77 | 3.18 | 6.28 | 18.99 | 14.68 |
| Protanopía (rojo) | 21.00 | 18.73 | 8.37 | 7.47 | 12.82 | 8.37 | 3.66 | 8.93 | 18.99 | 14.68 |
| Deuteranopía (verde) | 15.65 | 13.04 | 9.31 | 7.76 | 11.58 | 9.31 | 3.59 | 5.43 | 18.99 | 14.68 |
| Tritanopía (azul) | 21.00 | 18.73 | 7.82 | 6.98 | 12.13 | 7.82 | 3.66 | 9.38 | 18.99 | 14.68 |
| Personalizado (prueba: enlace flojo) | 11.71 | 9.86 | 5.63 | 4.73 | 8.02 | 5.63 | 3.07 | 5.23 | 18.99 | 14.68 |

## Colores de cada tema

| Tema | superficie | superficieAlt | borde | bordeControl | texto | enlace | visitado | foco | resalte |
|---|---|---|---|---|---|---|---|---|---|
| Oscuro azul | `#0f172a` | `#1f2738` | `#3c4353` | `#69707d` | `#f1f5f9` | `#38bdf8` | `#8bd6f8` | `#38bdf8` | `#216287` |
| Claro | `#ffffff` | `#eeeff0` | `#cfd1d4` | `#8b8e96` | `#111827` | `#1d4ed8` | `#183688` | `#1d4ed8` | `#99afed` |
| Negro y amarillo | `#000000` | `#121004` | `#332f0c` | `#665e18` | `#ffeb3b` | `#7dd3fc` | `#b8dea5` | `#7dd3fc` | `#385f71` |
| Blanco y negro | `#000000` | `#121212` | `#333333` | `#666666` | `#ffffff` | `#ffff00` | `#ffff73` | `#ffff00` | `#737300` |
| Crema suave | `#fdf6e3` | `#ede8d7` | `#d1cdc1` | `#898b89` | `#1f2937` | `#9a3412` | `#632f23` | `#9a3412` | `#d09f85` |
| Protanopía (rojo) | `#000000` | `#121212` | `#333333` | `#666666` | `#ffffff` | `#4ea8ff` | `#9ecfff` | `#4ea8ff` | `#234c73` |
| Deuteranopía (verde) | `#1a1a2e` | `#29293c` | `#464656` | `#72727e` | `#f5f5f5` | `#ffb000` | `#fbcf6e` | `#ffb000` | `#815e19` |
| Tritanopía (azul) | `#000000` | `#121212` | `#333333` | `#666666` | `#ffffff` | `#ff6b9a` | `#ffaec7` | `#ff6b9a` | `#733045` |
| Personalizado (prueba: enlace flojo) | `#222222` | `#2f2f2f` | `#474747` | `#6d6d6d` | `#dddddd` | `#8599cc` | `#adb8d4` | `#8599cc` | `#4f586f` |

Placas para logos: clara `#f4f4f5` y oscura `#1f2937` (las mismas en todos los temas).

**Todas las comprobaciones cumplen el mínimo.**
