# Informe del detector de verbo conjugado

Generado por `node tests/informe-verbos.js`. Se reescribe en cada ejecución.

- `verboConjugado(frase)` (en `lib/nlp.js`) responde **«sí»**, **«no»** o **«duda»**.
- Solo dice «no» cuando está seguro.
- «Duda» significa que no se puede saber sin un analizador gramatical. Esas frases **se dan por buenas**: no se reparan ni se regenera nada por ellas.
- Los títulos (sin punto final y de 10 palabras o menos) no se evalúan.

## Resumen

| Conjunto | Frases | Sí | No (seguro) | Duda | Títulos |
|---|---|---|---|---|---|
| Frases originales del corpus | 162 | 143 (88.3 %) | 6 (3.7 %) | 13 (8.0 %) | 3 |
| Frases nuevas del motor 0.4.1 (Lectura Fácil + resumen) | 148 | 109 (73.6 %) | 8 (5.4 %) | 31 (20.9 %) | 0 |
| Salidas con fallos típicos (escritas a mano) | 21 | 11 (52.4 %) | 6 (28.6 %) | 4 (19.0 %) | 0 |

## Frases originales marcadas «sin verbo»

Son frases del texto de partida, así que sirven para comprobar si el detector se equivoca: un «no» aquí debería ser de verdad una frase sin verbo.

- «Artículo 1.» _(11_privacidad_lopd_art1.txt)_
- «Objeto de la ley.» _(11_privacidad_lopd_art1.txt)_
- «Artículo 4.» _(12_privacidad_lopd_art4.txt)_
- «Compatibles con dispositivos Android e iOS mediante Bluetooth 5.3.» _(19_ficha_auriculares.txt)_
- «Artículo 5.» _(30_legal_lopd_art5.txt)_
- «Deber de confidencialidad.» _(30_legal_lopd_art5.txt)_

## Frases nuevas del motor 0.4.1 marcadas «sin verbo»

- «Completar sus disposiciones.» _(11_privacidad_lopd_art1.txt)_
- «Completar sus disposiciones.» _(11_privacidad_lopd_art1.txt)_
- «2.» _(12_privacidad_lopd_art4.txt)_
- «Compatibles con aparatos Android e iOS con Bluetooth 5.3.» _(19_ficha_auriculares.txt)_
- «Por ejemplo, la vacuna contra la gripe, la vacuna contra el VPH y la vacuna contra la varicela.» _(23_wiki_vacuna.txt)_
- «2.» _(28_legal_ce_art43.txt)_
- «2.» _(30_legal_lopd_art5.txt)_
- «3.» _(30_legal_lopd_art5.txt)_

## Salidas escritas a mano marcadas «sin verbo»

- «Por hacer historia.» _(ejemplo 1)_
- «Por su trabajo.» _(ejemplo 1)_
- «Por 3-2.» _(ejemplo 3)_
- «En el último minuto.» _(ejemplo 3)_
- «Para gestionar tu cuenta.» _(ejemplo 4)_
- «Con el mismo grosor.» _(ejemplo 5)_

## Frases originales en «duda» (sospechosas)

- «Los servicios de emergencia recomiendan no cruzar cauces ni zonas inundadas, evitar los desplazamientos innecesarios por carretera y retirar los vehículos de los garajes subterráneos situados en zonas inundables.» _(07_general_tiempo.txt)_
- «a) Adaptar el ordenamiento jurídico español al Reglamento (UE) 2016/679 del Parlamento Europeo y el Consejo, de 27 de abril de 2016, relativo a la protección de las personas físicas en lo que respecta al tratamiento de sus datos personales y a la libre circulación de estos datos, y completar sus disposiciones.» _(11_privacidad_lopd_art1.txt)_
- «b) Garantizar los derechos digitales de la ciudadanía conforme al mandato establecido en el artículo 18.4 de la Constitución.» _(11_privacidad_lopd_art1.txt)_
- «Exactitud de los datos.» _(12_privacidad_lopd_art4.txt)_
- «Para finalizar la compra, vuelva a intentarlo y confirme la operación en la aplicación de su banco en un plazo máximo de 5 minutos.» _(16_error_pago.txt)_
- «Tritura todos los ingredientes junto con 50 mililitros de aceite de oliva virgen extra, dos cucharadas de vinagre y sal al gusto, añadiendo agua fría poco a poco hasta conseguir la textura deseada.» _(18_receta_gazpacho.txt)_
- «Los términos vacuna y vacunación derivan de variola vaccinae (viruela de la vaca), término acuñado por Edward Jenner para denotar la viruela bovina.» _(23_wiki_vacuna.txt)_
- «Los científicos trabajan activamente para entender el clima pasado y futuro mediante observaciones y modelos teóricos.» _(26_wiki_cambio_climatico.txt)_
- «Para ello recopilan un registro climático del pasado remoto de la Tierra basado en la evidencia geológica a partir de sondeos geotécnicos de perfiles térmicos, testigos de hielo, registros de la flora y fauna como crecimiento de anillos de árboles y de corales, procesos glaciares y periglaciares, análisis isotópico y otros análisis de las capas de sedimento y registros de los niveles del mar del pasado.» _(26_wiki_cambio_climatico.txt)_
- «El registro instrumental provee datos más recientes.» _(26_wiki_cambio_climatico.txt)_
- «El vulcanismo masivo y constante devuelve a la atmósfera el dióxido de carbono secuestrado en el manto por los procesos de subducción.» _(26_wiki_cambio_climatico.txt)_
- «Estos procesos actúan en periodos geológicos de entre decenas de miles a varios millones de años.» _(26_wiki_cambio_climatico.txt)_
- «2. Compete a los poderes públicos organizar y tutelar la salud pública a través de medidas preventivas y de las prestaciones y servicios necesarios.» _(28_legal_ce_art43.txt)_

## Frases nuevas del motor 0.4.1 en «duda»

- «Así, adelanta la presión y cerrando los espacios por las bandas.» _(02_deportes_cronica_liga.txt)_
- «Mientras que el Sierra Norte encadena cuatro jornadas sin ganar.» _(02_deportes_cronica_liga.txt)_
- «Así, evita así la competencia de otros dos equipos europeos interesados en su contratación.» _(03_deportes_fichaje.txt)_
- «Así, evita así la competencia de otros dos equipos europeos interesados en su contratación.» _(03_deportes_fichaje.txt)_
- «A) Adaptar el ordenamiento jurídico español al Reglamento (UE) 2016/679 del Parlamento Europeo y el Consejo, de 27 de abril de 2016, relativo a la protección de las personas físicas en lo que respecta al tratamiento de sus datos personales y a la libre circulación de estos datos.» _(11_privacidad_lopd_art1.txt)_
- «b) Garantizar los derechos digitales de la ciudadanía según al mandato establecido en el artículo 18.4 de la Constitución.» _(11_privacidad_lopd_art1.txt)_
- «Así, cua los datos inexactos:.» _(12_privacidad_lopd_art4.txt)_
- «Así, acompaña una copia de su documento de identidad.» _(13_privacidad_app.txt)_
- «En ese caso, solicite la autorización correspondiente.» _(15_error_conexion.txt)_
- «Calienta abundante aceite de oliva en una sartén a fuego medio y fríe las patatas junto con una cebolla picada durante unos 20 minutos.» _(17_receta_tortilla.txt)_
- «Así, deja reposar la mezcla durante cinco minutos antes de cuajarla.» _(17_receta_tortilla.txt)_
- «Cuaja la tortilla a fuego medio-bajo y.» _(17_receta_tortilla.txt)_
- «Calienta abundante aceite de oliva en una sartén a fuego medio y fríe las patatas junto con una cebolla picada durante unos 20 minutos.» _(17_receta_tortilla.txt)_
- «Para preparar el gazpacho, lava un kilo de tomates maduros, un pimiento verde, medio pepino y un diente de ajo.» _(18_receta_gazpacho.txt)_
- «Tritura todos los ingredientes junto con 50 mililitros de aceite de oliva virgen extra, dos cucharadas de vinagre y sal al gusto.» _(18_receta_gazpacho.txt)_
- «Así, añadie agua fría poco a poco hasta conseguir la textura deseada.» _(18_receta_gazpacho.txt)_
- «Tritura todos los ingredientes junto con 50 mililitros de aceite de oliva virgen extra, dos cucharadas de vinagre y sal al gusto.» _(18_receta_gazpacho.txt)_
- «Así, añadie agua fría poco a poco hasta conseguir la textura deseada.» _(18_receta_gazpacho.txt)_
- «Así, elimina barreras para la comprensión, el aprendizaje y la participación.» _(21_wiki_lectura_facil.txt)_
- «Así, elimina barreras para la comprensión, el aprendizaje y la participación.» _(21_wiki_lectura_facil.txt)_
- «La dislexia (del latín científico dyslexia.» _(22_wiki_dislexia.txt)_
- «La dislexia (del latín científico dyslexia.» _(22_wiki_dislexia.txt)_
- «Además, alcanza la paridad de red.» _(24_wiki_energia_solar.txt)_
- «Paella mixta.» _(25_wiki_paella.txt)_
- «Los científicos trabajan activamente para entender el clima pasado y futuro con observaciones y modelos teóricos.» _(26_wiki_cambio_climatico.txt)_
- «Así, disminuye la cantidad de gases de efecto invernadero y disminuyendo por tanto la temperatura global.» _(26_wiki_cambio_climatico.txt)_
- «Así, disminuye la cantidad de gases de efecto invernadero y disminuyendo por tanto la temperatura global.» _(26_wiki_cambio_climatico.txt)_
- «Compete a los poderes públicos organizar y tutelar la salud pública a través de medidas preventivas y de las prestaciones y servicios necesarios.» _(28_legal_ce_art43.txt)_
- «Compete a los poderes públicos organizar y tutelar la salud pública a través de medidas preventivas y de las prestaciones y servicios necesarios.» _(28_legal_ce_art43.txt)_
- «Así, regula la utilización del suelo de acuerdo con el interés general para impedir la especulación.» _(29_legal_ce_art47.txt)_
- «Así, regula la utilización del suelo de acuerdo con el interés general para impedir la especulación.» _(29_legal_ce_art47.txt)_

## Revisión completa de las salidas escritas a mano

**Ejemplo 1** · no pasa la revisión

> El seleccionador sintió emoción. Sintió orgullo. Recibió el MARCA Leyenda. Es un premio importante. Por hacer historia. Lideró a España en el fútbol. Por su trabajo.

- **grave** `sin_verbo`: Frase sin verbo — «Por hacer historia.»
- **grave** `sin_verbo`: Frase sin verbo — «Por su trabajo.»
- aviso `muchas_cortas`: 6 de 7 frases tienen menos de 5 palabras
- aviso `verbo_repetido`: El verbo «sintió» se repite en frases seguidas — «Sintió orgullo.»
- **grave** `invento_frase`: Frase que no sale del original (premio, importante) — «Es un premio importante.»
- **grave** `invento_frase`: Frase que no sale del original (lidero, futbol) — «Lideró a España en el fútbol.»
- **grave** `invento_frase`: Frase que no sale del original (trabajo) — «Por su trabajo.»
- aviso `conector_perdido`: Se ha perdido una relación temporal

**Ejemplo 2** · pasa la revisión

> El seleccionador está muy emocionado y orgulloso. Ha recibido el premio MARCA Leyenda. Se lo han dado por hacer historia con la selección española.

- aviso `invento_palabra`: Palabras que no están en el original: premio — «Ha recibido el premio MARCA Leyenda.»

**Ejemplo 3** · no pasa la revisión

> El Ribera ganó el partido. Por 3-2. En el último minuto. Ante 32.000 personas.

- **grave** `sin_verbo`: Frase sin verbo — «Por 3-2.»
- **grave** `sin_verbo`: Frase sin verbo — «En el último minuto.»
- aviso `muchas_cortas`: 3 de 4 frases tienen menos de 5 palabras
- aviso `invento_palabra`: Palabras que no están en el original: gano — «El Ribera ganó el partido.»
- **grave** `datos_perdidos`: Faltan datos del original: El Club Atlético Ribera, Deportivo Sierra Norte

**Ejemplo 4** · no pasa la revisión

> La empresa usa tus datos. Para gestionar tu cuenta. Sin dárselos a otras empresas. Salvo si lo obliga la ley.

- **grave** `sin_verbo`: Frase sin verbo — «Para gestionar tu cuenta.»
- aviso `invento_palabra`: Palabras que no están en el original: darselos — «Sin dárselos a otras empresas.»
- **grave** `negacion_perdida`: El original tiene más negaciones que el texto adaptado
- aviso `conector_perdido`: Se ha perdido una relación temporal

**Ejemplo 5** · no pasa la revisión

> Pela las patatas. Córtalas en láminas finas. Con el mismo grosor.

- **grave** `sin_verbo`: Frase sin verbo — «Con el mismo grosor.»
- aviso `muchas_cortas`: 3 de 3 frases tienen menos de 5 palabras
- aviso `invento_palabra`: Palabras que no están en el original: mismo — «Con el mismo grosor.»
- **grave** `datos_perdidos`: Faltan datos del original: 800
- aviso `conector_perdido`: Se ha perdido una relación finalidad
