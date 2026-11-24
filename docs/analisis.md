# CLYAR · Análisis de algoritmos de resumen y de los perfiles

Documento de apoyo para la memoria de la práctica: qué hacen otros sistemas y qué decisiones de diseño hemos tomado en el prototipo.

## 1. Cómo resumen otros algoritmos

| Familia | Ejemplos | Cómo funciona | Punto fuerte | Problema para nosotros |
|---|---|---|---|---|
| Frecuencia de palabras | Luhn (1958), Edmundson (1969) | Puntúa cada frase por las palabras frecuentes que contiene, su posición y palabras «pista» | Muy simple y rápido | Repite ideas parecidas; ignora la relación entre frases |
| Grafos | **TextRank** (Mihalcea y Tarau, 2004), **LexRank** (Erkan y Radev, 2004) | Cada frase es un nodo; se unen las frases que se parecen y se aplica PageRank: las frases más «centrales» resumen el texto | Sin entrenamiento, funciona en cualquier idioma | Las frases elegidas pueden quedar sueltas o repetirse |
| Reducción de redundancia | **MMR**, Maximal Marginal Relevance (Carbonell y Goldstein, 1998) | Elige la frase más importante que menos se parezca a las ya elegidas | Evita repetir la misma idea | Necesita una puntuación previa (TextRank, etc.) |
| Segmentación por temas | **TextTiling** (Hearst, 1997) | Corta el texto donde cambia el vocabulario entre bloques seguidos | Divide un texto largo en partes con sentido | Solo divide; no resume |
| Abstractivos (redes neuronales y LLM) | BART, PEGASUS, GPT, Gemini, Claude | Escriben un texto nuevo con sus propias palabras | Resúmenes naturales y fáciles de leer | Pueden **inventar datos** («alucinaciones») u omitir cifras |
| Textos largos con LLM | Map-reduce, refinado iterativo | Se resume cada trozo por separado y después se combinan los resúmenes parciales | Supera el límite de contexto del modelo | Cada paso puede perder detalles |
| Densidad controlada | *Chain of Density* (Adams et al., 2023) | Se reescribe el resumen varias veces añadiendo en cada pasada las entidades que faltan | Resúmenes con más datos en el mismo espacio | Más lento: varias llamadas al modelo |
| Verificación de fidelidad | QAGS, SummaC (2020-2022) | Se comprueba que lo que dice el resumen está en el original | Detecta errores e inventos | Necesita modelos extra |

**Conclusión:** ningún método resume a la vez de forma coherente y sin perder nada. Los extractivos no inventan, pero pueden quedar inconexos. Los abstractivos se leen bien, pero pueden perder o inventar datos. La solución habitual es combinar varias técnicas y añadir una verificación al final.

## 2. Qué hace CLYAR (lib/mock.js y lib/ai.js)

**Sin IA (modo demo): resumen extractivo en 4 pasos**
1. **Puntuar las frases**: 60 % centralidad TextRank, 20 % posición (la primera frase suele ser la clave en noticias) y 20 % densidad de datos (cifras y nombres). Se penalizan las frases muy cortas.
2. **Elegir sin repetir**: con MMR (λ = 0,7) se eligen alrededor del 30 % de las frases (entre 2 y 7).
3. **Coherencia**:
   - Se mantiene el orden original de las frases.
   - Si una frase empieza con una referencia a la anterior («Esto», «Dicho», «Ellos»…), se incluye también la anterior.
   - Si empieza con un conector («Además», «Sin embargo»…), se quita el conector.
4. **No perder información**:
   - Se extraen del original todas las cifras con su unidad, las fechas, las siglas y los nombres propios.
   - Los que no aparecen en los puntos se añaden a **«Datos importantes»**.
   - El panel muestra «Se conservan X de Y cifras y nombres del texto original» (requisito 16, transparencia).

Después, cada frase pasa por la simplificación a Lectura Fácil:
- Se cambian las palabras difíciles por un diccionario de equivalencias sencillas.
- Se parten las frases de más de 22 palabras.
- Los gerundios sueltos pasan a frase completa: «conservando una ventaja» → «Así, conserva una ventaja».

**Con la IA de Chrome (Gemini Nano)**
- **Dividir y combinar**: si el texto supera unos 3.000 caracteres, se resume cada trozo y luego se combinan los resúmenes.
- **Instrucciones con reglas fijas**: no inventar; no quitar cifras, fechas, nombres ni negaciones; mantener el orden de los hechos.
- **Salida estructurada** (`responseConstraint` con JSON): `{ idea, puntos[], datos[] }`.
- **Verificación final contra el original**: si falta alguna cifra o nombre, se añade a «Datos importantes». Es la misma garantía que en el modo demo.

**Dividir en partes** (botón «Dividir en partes» / «Ver partes del texto»):
- Se usa la idea de TextTiling: se corta donde dos párrafos seguidos se parecen menos.
- Cada parte tiene un título, una idea principal y un botón para ir a ella en la página.

## 3. Perfiles: necesidades y decisiones de diseño

### Lectura Fácil (boceto 3)
- **Para quién**: personas sin problemas visuales que necesitan textos más sencillos (poca experiencia lectora o técnica, segunda lengua…).
- **Base**: norma UNE 153101 EX de Lectura Fácil, nivel A2: frases cortas, una idea por frase, vocabulario cotidiano y apoyo de pictogramas.
- **Diseño del panel**:
  - Las 9 herramientas numeradas en una lista, con solo una abierta a la vez.
  - Tarjeta «Estado del análisis ARASAAC», que muestra cuánto se ha adaptado la página.
  - Botón «Escuchar» siempre visible.

### Dislexia (boceto 1)
- **Qué les afecta**:
  - Descodificar las letras requiere más esfuerzo.
  - Confunden letras con forma parecida (b/d, p/q).
  - Pierden la línea al leer.
  - Se fatigan con fondos blancos brillantes y con textos justificados, porque los «ríos» de espacio en blanco despistan.
- **Base**: guía de estilo de la British Dyslexia Association:
  - Letra sin serifa y de 16 px o más.
  - Interlineado de 1,5 o más.
  - Más espacio entre letras y palabras.
  - Fondo crema y texto gris muy oscuro (no negro puro).
  - Texto alineado a la izquierda, sin cursivas ni MAYÚSCULAS sostenidas.
- **Diseño del panel**:
  - El propio panel aplica esas reglas: fuente Atkinson Hyperlegible (o OpenDyslexic si se elige), fondo crema, títulos sin mayúsculas y zonas de clic grandes.
  - El **lector por voz** está destacado arriba, porque escuchar mientras se lee ayuda mucho.
  - Se muestra en chips qué ajustes están activos.
  - La regla de lectura se puede configurar (color y 1-3 líneas).
  - Opción de alinear el texto a la izquierda y fondo cálido antirreflejo.

### Foco TDAH (boceto 2)
- **Qué les afecta**:
  - Les cuesta mantener la atención y se distraen con facilidad.
  - Tienen menos memoria de trabajo: se pierden en textos largos y en menús con muchas opciones.
  - Les cuesta empezar las tareas y calcular el tiempo.
  - Abandonan si no ven progreso.
- **Base**: guía W3C COGA (*Making Content Usable for People with Cognitive and Learning Disabilities*):
  - Ayudar a centrarse y mostrar una cosa cada vez.
  - Dejar claro dónde está el usuario y cuánto le falta.
  - Evitar distracciones y movimiento.
- **Diseño del panel** (las mismas herramientas, organizadas de otra forma):
  - **«Tu lectura»** arriba, con una sola acción principal grande («Empezar lectura enfocada»), barra de progreso, párrafo actual y minutos que faltan.
  - **«Lo importante primero»**: un resumen en 3 puntos y las partes del texto antes de leer, para reducir la carga de memoria.
  - Los menús son **exclusivos**: al abrir uno se cierra el anterior.
  - El panel no tiene animaciones.
  - En la página:
    - Modo Teatro: un párrafo cada vez y el resto atenuado.
    - Barra flotante con progreso y tiempo.
    - Ocultar anuncios y barras laterales.
    - Negrita en palabras clave para leer «en diagonal».
    - **Avisos de pausa** configurables (10, 15 o 20 minutos).
    - Botón «Colapsar panel» para quedarse solo con el texto.

### Alto Contraste (boceto 4)
- **Para quién**: baja visión, sensibilidad a la luz y daltonismo.
- **Base**: WCAG 2.2:
  - Contraste de 4,5:1 para nivel AA y de 7:1 para nivel AAA.
  - Que el usuario pueda elegir sus propios colores.
- **Diseño del panel**:
  - El panel es oscuro, con bordes gruesos y acento amarillo.
  - Cinco secciones numeradas:
    1. Colores: plantillas predefinidas (también para protanopía, deuteranopía y tritanopía) o colores propios en HEX, con **comprobación WCAG en vivo** y vista previa.
    2. Grosor de bordes.
    3. Tamaño y tipo de letra.
    4. Pictogramas.
    5. Filtro de brillo y tono cálido antirreflejo.
  - «Guardar configuración» crea la plantilla «Mi tema», y «Deshacer» permite volver atrás paso a paso.

## Referencias
- Luhn, H. P. (1958). *The automatic creation of literature abstracts*. IBM Journal.
- Carbonell, J. y Goldstein, J. (1998). *The use of MMR, diversity-based reranking for reordering documents and producing summaries*. SIGIR.
- Hearst, M. (1997). *TextTiling: Segmenting text into multi-paragraph subtopic passages*. Computational Linguistics.
- Mihalcea, R. y Tarau, P. (2004). *TextRank: Bringing order into texts*. EMNLP.
- Erkan, G. y Radev, D. (2004). *LexRank: Graph-based lexical centrality as salience in text summarization*. JAIR.
- Adams, G. et al. (2023). *From Sparse to Dense: GPT-4 Summarization with Chain of Density Prompting*.
- Laban, P. et al. (2022). *SummaC: Re-visiting NLI-based models for inconsistency detection in summarization*. TACL.
- British Dyslexia Association. *Dyslexia Style Guide*.
- W3C (2021). *Making Content Usable for People with Cognitive and Learning Disabilities* (COGA).
- W3C (2023). *Web Content Accessibility Guidelines (WCAG) 2.2*.
- AENOR (2018). *UNE 153101 EX: Lectura Fácil*.
