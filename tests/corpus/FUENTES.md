# Corpus de evaluación de CLYAR

34 textos en español para medir la calidad del resumen y de la adaptación a Lectura Fácil (`tests/evaluar.js`) y los criterios del resumen por perfil (`tests/resumen.js`).

- **Formato**: un archivo `.txt` en UTF-8 por texto, con un párrafo por línea. (0.4.9) Los textos con apartados (32 y 33) marcan cada título con una línea `## Título` (o `### Título` para un subapartado), como los h2/h3 de una página; las pruebas los leen como apartados y no los resumen ni los adaptan.
- **Referencias**: `tests/referencias/` tiene, para 10 textos, una adaptación a Lectura Fácil escrita a mano. Sirve para comparar, no es la única respuesta buena.
  - La referencia del MARCA Leyenda es el «ejemplo de calidad» que dio el usuario. Añade la palabra «premio», que el motor de CLYAR no puede añadir porque no está en su tabla de paráfrasis: es una referencia, no la salida esperada.
- **Licencias**:
  - Los textos del BOE son de dominio público (art. 13 de la Ley de Propiedad Intelectual).
  - Los de Wikipedia tienen licencia CC BY-SA 4.0; se cita el artículo y la revisión.
  - Los textos redactados por el equipo usan nombres ficticios y no recogen hechos reales.

| Archivo | Tipo | Palabras | Referencia | Fuente |
|---|---|---|---|---|
| `01_deportes_marca_leyenda.txt` | Noticia deportiva | 21 | sí | Frase real aportada por el usuario (caso del MARCA Leyenda). |
| `02_deportes_cronica_liga.txt` | Noticia deportiva | 117 | sí | Redactado por el equipo imitando el estilo real. Nombres, clubes y cifras ficticios. |
| `03_deportes_fichaje.txt` | Noticia deportiva | 97 | sí | Redactado por el equipo imitando el estilo real. Nombres, clubes y cifras ficticios. |
| `04_deportes_lesion.txt` | Noticia deportiva | 95 |  | Redactado por el equipo imitando el estilo real. Nombres, clubes y cifras ficticios. |
| `05_deportes_maraton.txt` | Noticia deportiva | 92 |  | Redactado por el equipo imitando el estilo real. Nombres, clubes y cifras ficticios. |
| `06_general_ayuntamiento.txt` | Noticia general | 124 | sí | Redactado por el equipo imitando el estilo real. Nombres, clubes y cifras ficticios. |
| `07_general_tiempo.txt` | Noticia general | 92 | sí | Redactado por el equipo imitando el estilo real. Nombres, clubes y cifras ficticios. |
| `08_general_sanidad.txt` | Noticia general | 114 |  | Redactado por el equipo imitando el estilo real. Nombres, clubes y cifras ficticios. |
| `09_general_transporte.txt` | Noticia general | 119 |  | Redactado por el equipo imitando el estilo real. Nombres, clubes y cifras ficticios. |
| `10_general_educacion.txt` | Noticia general | 106 |  | Redactado por el equipo imitando el estilo real. Nombres, clubes y cifras ficticios. |
| `11_privacidad_lopd_art1.txt` | Privacidad / protección de datos | 122 |  | Ley Orgánica 3/2018 (LOPDGDD), artículo 1. BOE, texto consolidado BOE-A-2018-16673, https://www.boe.es/buscar/act.php?id=BOE-A-2018-16673. Dominio público (art. 13 de la Ley de Propiedad Intelectual). |
| `12_privacidad_lopd_art4.txt` | Privacidad / protección de datos | 226 |  | Ley Orgánica 3/2018 (LOPDGDD), artículo 4. BOE, texto consolidado BOE-A-2018-16673, https://www.boe.es/buscar/act.php?id=BOE-A-2018-16673. Dominio público (art. 13 de la Ley de Propiedad Intelectual). |
| `13_privacidad_app.txt` | Privacidad / protección de datos | 130 | sí | Redactado por el equipo imitando el estilo real. Nombres, clubes y cifras ficticios. |
| `14_error_actualizacion.txt` | Mensaje de error técnico | 87 | sí | Redactado por el equipo imitando el estilo real. Nombres, clubes y cifras ficticios. |
| `15_error_conexion.txt` | Mensaje de error técnico | 70 |  | Redactado por el equipo imitando el estilo real. Nombres, clubes y cifras ficticios. |
| `16_error_pago.txt` | Mensaje de error técnico | 85 |  | Redactado por el equipo imitando el estilo real. Nombres, clubes y cifras ficticios. |
| `17_receta_tortilla.txt` | Receta | 120 | sí | Redactado por el equipo imitando el estilo real. Nombres, clubes y cifras ficticios. |
| `18_receta_gazpacho.txt` | Receta | 93 |  | Redactado por el equipo imitando el estilo real. Nombres, clubes y cifras ficticios. |
| `19_ficha_auriculares.txt` | Ficha de producto | 97 | sí | Redactado por el equipo imitando el estilo real. Nombres, clubes y cifras ficticios. |
| `20_ficha_lavadora.txt` | Ficha de producto | 103 |  | Redactado por el equipo imitando el estilo real. Nombres, clubes y cifras ficticios. |
| `21_wiki_lectura_facil.txt` | Texto divulgativo | 118 |  | Wikipedia, «Lectura fácil», introducción. https://es.wikipedia.org/wiki/Lectura_f%C3%A1cil (revisión 167912024). Licencia CC BY-SA 4.0. |
| `22_wiki_dislexia.txt` | Texto divulgativo | 139 |  | Wikipedia, «Dislexia», introducción. https://es.wikipedia.org/wiki/Dislexia (revisión 175793683). Licencia CC BY-SA 4.0. |
| `23_wiki_vacuna.txt` | Texto divulgativo | 303 |  | Wikipedia, «Vacuna», introducción. https://es.wikipedia.org/wiki/Vacuna (revisión 174693757). Licencia CC BY-SA 4.0. |
| `24_wiki_energia_solar.txt` | Texto divulgativo | 372 |  | Wikipedia, «Energía solar», introducción. https://es.wikipedia.org/wiki/Energ%C3%ADa_solar (revisión 176144336). Licencia CC BY-SA 4.0. |
| `25_wiki_paella.txt` | Texto divulgativo | 324 |  | Wikipedia, «Paella», introducción. https://es.wikipedia.org/wiki/Paella (revisión 176162457). Licencia CC BY-SA 4.0. |
| `26_wiki_cambio_climatico.txt` | Texto divulgativo | 761 |  | Wikipedia, «Cambio climático», introducción. https://es.wikipedia.org/wiki/Cambio_clim%C3%A1tico (revisión 176282197). Licencia CC BY-SA 4.0. |
| `27_legal_ce_art14.txt` | Texto legal | 32 | sí | Constitución Española, artículo 14. BOE, texto consolidado BOE-A-1978-31229, https://www.boe.es/buscar/act.php?id=BOE-A-1978-31229. Dominio público (art. 13 de la Ley de Propiedad Intelectual). |
| `28_legal_ce_art43.txt` | Texto legal | 69 |  | Constitución Española, artículo 43. BOE, texto consolidado BOE-A-1978-31229, https://www.boe.es/buscar/act.php?id=BOE-A-1978-31229. Dominio público (art. 13 de la Ley de Propiedad Intelectual). |
| `29_legal_ce_art47.txt` | Texto legal | 62 |  | Constitución Española, artículo 47. BOE, texto consolidado BOE-A-1978-31229, https://www.boe.es/buscar/act.php?id=BOE-A-1978-31229. Dominio público (art. 13 de la Ley de Propiedad Intelectual). |
| `30_legal_lopd_art5.txt` | Texto legal | 91 |  | Ley Orgánica 3/2018 (LOPDGDD), artículo 5. BOE, texto consolidado BOE-A-2018-16673, https://www.boe.es/buscar/act.php?id=BOE-A-2018-16673. Dominio público (art. 13 de la Ley de Propiedad Intelectual). |
| `31_reportaje_futbolista.txt` | Reportaje con entrevista | 810 |  | Redactado por el equipo (0.4.7) imitando un reportaje deportivo real: incisos iniciales, paréntesis con fechas, aposiciones, citas, preguntas y frases que empiezan por «Aunque», «Porque», «Ya que», «Pues» o «De ahí que». Nombres, clubes y cifras ficticios. |
| `32_wiki_courtois.txt` | Artículo largo con apartados | 2768 |  | Wikipedia, «Thibaut Courtois», texto del artículo con sus apartados (sin referencias, notas, fichas ni tablas), tal como lo toma CLYAR de la página. https://es.wikipedia.org/wiki/Thibaut_Courtois (revisión 176546055, 08/12/2026). Licencia CC BY-SA 4.0. Es el caso real del fallo del resumen visto en la 0.4.8. |
| `33_reportaje_apartados.txt` | Reportaje con apartados | 895 |  | Redactado por el equipo (0.4.9) con 6 apartados («## Título»), cifras, fechas, citas, anáforas («Su…», «Aquella…», «Este dato…») y conectores («Sin embargo», «Por eso», «Aunque»). Nombres, lugares y cifras ficticios. |
| `34_general_noticia_larga.txt` | Noticia larga | 761 |  | Redactado por el equipo (0.4.11) imitando una noticia de periódico de unas 800 palabras sin apartados, con frases cortas y frases de más de 30 palabras: mide si el resumen completo se diferencia del corto. Nombres, lugares y cifras ficticios. |
