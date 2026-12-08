// CLYAR - utilidades de lenguaje en español, sin dependencias.
//  - frases() y palabras(): troceo del texto.
//  - silabas(), szigriszt(), inflesz(): legibilidad (Szigriszt-Pazos, 1993; escala INFLESZ, Barrio-Cantalejo, 2008).
//  - verboConjugado(): ¿la frase tiene un verbo conjugado? Responde 'si', 'no' o 'duda'.
//    Es CONSERVADOR: solo dice 'no' cuando está muy seguro. Ante la duda, la frase se da por buena.
// Todo se calcula bajo demanda: cargar este archivo no hace ningún trabajo.
(function () {
  'use strict';

  // ------------------------------------------------------------------ troceo
  // Frases: corta tras . ! ? … y en los saltos de línea (cada línea es un párrafo o un título).
  // Los números de apartado ("1.", "a)") no son frases: se pegan a la frase que les sigue.
  // (0.4.9) Las abreviaturas e iniciales no cortan la frase: ver protegerAbreviaturas()
  function frases(texto) {
    return String(texto)
      .split(/\n+/)
      .flatMap((linea) => pegarApartados(protegerAbreviaturas(linea.replace(/\s+/g, ' ')).split(/(?<=[.!?…]["»”)]?)\s+(?=[«"“¿¡\p{Lu}\d])/u).map(restaurar)))
      .map((s) => s.trim())
      .filter((s) => /[\p{L}\d]/u.test(s));
  }

  // ------------------------------------------------------- abreviaturas (0.4.9)
  // El punto de una abreviatura se cambia por un carácter de uso privado antes de cortar y se
  // devuelve después (restaurar). Sin esto, «… juega en el Real Madrid C. F. de la Primera División»
  // se partía en «… Real Madrid C.» y «F. de la Primera División».
  //  1. Abreviaturas que nunca acaban una frase (detrás va un nombre o una cifra): Sr., Dra., art.,
  //     pág., vol., aprox., p. ej., núm., cap., fig., tel.… («D.ª», «n.º» no llevan el punto al final).
  //  2. Siglas con puntos e iniciales: «C. F.», «S. A.», «EE. UU.», «a. C.», «J. R. R.». Los puntos de
  //     dentro no cortan nunca. El último solo corta si la palabra siguiente suele abrir una frase
  //     (artículo, preposición, pronombre, conector: «El», «En», «Tras», «Su»…) o es una cifra:
  //     «… Real Madrid C. F. Courtois…» sigue junto y «… la vitamina C. En 2018…» se corta.
  //     Límite conocido: «… del grupo B. Courtois ganó…» no se corta.
  const PROTEGIDO = '\uE000';
  const NUNCA_FINAL = /(?<![\p{L}\d])(Sr|Sra|Srta|Sres|Dr|Dra|Dres|Dña|Ud|Uds|Vd|Vds|núm|nros?|art|arts|pág|págs|vol|vols|aprox|cap|caps|fig|figs|tel|ej|Excmo|Excma|Ilmo|Ilma|Prof|Profa|Lic|Ing|Avda|Pza|Sto|Sta)\.(?=\s)/gu;
  const P_EJ = /(?<![\p{L}\d])([pP])\.\s?(ej)\./gu;
  const ERA = /(?<![\p{L}\d])([ad])\.\s?(C)\./gu;
  // Inicial seguida de otra inicial: el punto de en medio no corta («C. F.», «EE. UU.», «J. R. R.»)
  const INICIAL_EN_MEDIO = /(?<![\p{L}\d])(\p{Lu}{1,2})\.(?=\s?\p{Lu}{1,2}\.)/gu;
  // Última inicial de una serie (o una letra mayúscula sola), con la palabra que la sigue
  const INICIAL_FINAL = /(?<![\p{L}\d])((?:\p{Lu}{1,2}\uE000\s?)*)(\p{Lu}{1,2})\.(?=\s+([«"“¿¡]?[\p{L}\d]+))/gu;
  const ABREN_FRASE = new Set(
    ('el la los las lo un una unos unas al del a ante bajo con contra de desde durante en entre hacia hasta para por según sin sobre tras ' +
      'su sus mi mis tu tus este esta estos estas ese esa esos esas eso esto aquel aquella aquello ' +
      'yo tú él ella ellos ellas nosotros nosotras usted ustedes se le les me te nos ' +
      'y e o u ni pero aunque sino además así también tampoco luego después antes entonces hoy ayer mañana ' +
      'cuando mientras si no ya que como donde cada todo toda todos todas otro otra otros otras hay es era fue son fueron está están ' +
      'sin embargo por eso esto allí aquí').split(/\s+/)
  );
  function protegerAbreviaturas(texto) {
    let t = String(texto)
      .replace(NUNCA_FINAL, `$1${PROTEGIDO}`)
      .replace(P_EJ, `$1${PROTEGIDO} $2${PROTEGIDO}`)
      .replace(ERA, `$1${PROTEGIDO} $2.`)
      .replace(INICIAL_EN_MEDIO, `$1${PROTEGIDO}`);
    t = t.replace(INICIAL_FINAL, (m, antes, letras, siguiente) => {
      // Una sigla de 2 letras sin serie («UE.», «EL.») es una palabra normal: corta como siempre
      if (!antes && letras.length > 1) return m;
      const w = siguiente.replace(/^[«"“¿¡]/, '');
      if (/^\d/.test(w) || ABREN_FRASE.has(w.toLowerCase())) return m;
      return `${antes}${letras}${PROTEGIDO}`;
    });
    return t;
  }
  const restaurar = (s) => s.replace(/\uE000/g, '.');

  // ------------------------------------------------------- título de la página (0.4.9)
  // Quita el nombre del sitio del final del título: «Thibaut Courtois - Wikipedia, la enciclopedia
  // libre» → «Thibaut Courtois». Corta en el último « - », « | », « — » o « – » si lo de la derecha
  // es el nombre del sitio (og:site_name, el nombre del dominio o «…, la enciclopedia libre»).
  function sinSufijo(titulo, { sitio = '', host = '' } = {}) {
    const t = String(titulo || '').replace(/\s+/g, ' ').trim();
    const m = t.match(/^(.*\S)\s+[-|—–]\s+([^-|—–]+)$/u);
    if (!m) return t;
    const derecha = m[2].trim();
    const norm = (s) => sinTildes(String(s).toLowerCase()).replace(/[^a-z0-9]/g, '');
    const d = norm(derecha);
    const nucleo = norm(String(host).replace(/^www\./, '').split('.').slice(-2, -1)[0] || '');
    const esSitio =
      (sitio && (d === norm(sitio) || d.includes(norm(sitio)) || norm(sitio).includes(d))) ||
      (nucleo.length >= 3 && d.includes(nucleo)) ||
      /la enciclopedia libre$/i.test(derecha);
    return esSitio && m[1].length >= 3 ? m[1].trim() : t;
  }
  function pegarApartados(trozos) {
    const out = [];
    for (const t of trozos) {
      if (out.length && /^(?:\d{1,3}|[a-z])[.)]$/.test(out[out.length - 1].trim())) out[out.length - 1] += ' ' + t;
      else out.push(t);
    }
    return out;
  }

  // Palabras con letras (conserva mayúsculas y tildes). Las cifras van aparte.
  function palabras(texto) {
    return String(texto).match(/\p{L}+(?:[-'’]\p{L}+)*/gu) || [];
  }

  // Tokens con su forma original, en minúsculas y su posición (para el detector de verbos)
  function tokens(frase) {
    const out = [];
    for (const m of String(frase).matchAll(/\p{L}+|\d+(?:[.,:]\d+)*/gu)) {
      out.push({ txt: m[0], min: m[0].toLowerCase(), num: /^\d/.test(m[0]) });
    }
    return out;
  }

  const sinTildes = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');

  // -------------------------------------------------------------- sílabas
  // Cuenta los núcleos vocálicos: dos vocales fuertes seguidas (a, e, o, o una débil con tilde)
  // forman hiato y suman dos sílabas; una débil sin tilde (i, u, ü) forma diptongo.
  const FUERTE = /[aeoáéóíú]/;
  function silabas(palabra) {
    let w = String(palabra).toLowerCase().replace(/[^a-záéíóúüñ]/g, '');
    if (!w) return 0;
    if (w === 'y') return 1;
    w = w.replace(/qu(?=[eiéí])/g, 'q').replace(/gu(?=[eiéí])/g, 'g'); // la u de que/qui/gue/gui no suena
    w = w.replace(/y(?![aeiouáéíóú])/g, 'i'); // "rey", "hoy": la y final suena como i
    let n = 0;
    for (const g of w.match(/[aeiouáéíóúü]+/g) || []) {
      n++;
      for (let k = 1; k < g.length; k++) if (FUERTE.test(g[k - 1]) && FUERTE.test(g[k])) n++;
    }
    return Math.max(1, n);
  }

  // ---------------------------------------------------------- legibilidad
  // Índice de perspicuidad de Szigriszt-Pazos: 206,835 − 62,3 × (sílabas/palabras) − (palabras/frases)
  function szigriszt(texto) {
    const ps = palabras(texto);
    if (!ps.length) return null;
    const sil = ps.reduce((a, p) => a + silabas(p), 0);
    const nf = Math.max(1, frases(texto).length);
    return 206.835 - (62.3 * sil) / ps.length - ps.length / nf;
  }

  // Escala INFLESZ (Barrio-Cantalejo et al., 2008) sobre el índice de Szigriszt-Pazos
  const BANDAS = [
    [40, 'muy difícil'],
    [55, 'algo difícil'],
    [65, 'normal'],
    [80, 'bastante fácil'],
    [Infinity, 'muy fácil']
  ];
  function inflesz(texto) {
    const v = szigriszt(texto);
    if (v === null) return { valor: null, banda: '' };
    return { valor: v, banda: BANDAS.find(([max]) => v < max)[1] };
  }

  // ------------------------------------------------------- verbo conjugado
  // Formas conjugadas muy frecuentes (verbos auxiliares e irregulares). Ninguna es un sustantivo habitual.
  const FORMAS = new Set(
    (
      'soy eres es somos son era eras éramos eran fui fuiste fue fuimos fueron seré será seremos serán sería serían sea seas sean fuera fueran fuese fuesen ' +
      'estoy estás está estamos están estaba estaban estuvo estuvieron estará estarán estaría estarían esté estén ' +
      'he has ha hemos han había habían hubo hubieron habrá habrán habría habrían haya hayan hubiera hubieran hubiese hubiesen hay ' +
      'tengo tienes tiene tenemos tienen tenía tenían tuvo tuvieron tendrá tendrán tendría tendrían tenga tengan ' +
      'voy vas va vamos van iba iban irá irán iría vaya vayan ' +
      'puedo puedes puede podemos pueden podía podían pudo pudieron podrá podrán podría podrían pueda puedan ' +
      'debo debes debe debemos deben debía debían debió deberá deberán debería deberían ' +
      'hago haces hace hacemos hacen hacía hacían hizo hicieron hará harán haría harían haga hagan ' +
      'digo dices dice decimos dicen decía decían dijo dijeron dirá dirán diría diga digan ' +
      'doy das da damos dan daba daban dio dieron dará darán daría dé den ' +
      'sé sabes sabe sabemos saben sabía supo sabrá quiero quieres quiere queremos quieren quería quiso querrá ' +
      'vengo viene vienen venía vino vinieron vendrá pongo pone ponen puso pusieron pondrá salgo sale salen saldrá ' +
      'sigo sigue siguen seguía seguirá ve ven veía vio vieron verá siente sienten sintió pide piden pidió ' +
      'parece parecen permite permiten existe existen incluye incluyen supone suponen ofrece ofrecen reduce reducen ' +
      'necesita necesitan consiste consisten depende dependen recibe reciben cumple cumplen dispone disponen ' +
      'afecta afectan utiliza utilizan contiene contienen obtiene obtienen mantiene mantienen produce producen ' +
      'conviene convienen significa significan aumenta aumentan sirve sirven'
    ).split(/\s+/)
  );

  // Formas que no cuentan como "verbo repetido" (son demasiado comunes para que repetirlas suene mal)
  const AUXILIARES = new Set(
    'es son era eran fue fueron será serán sea está están estaba estaban ha han había habían hay he hemos tiene tienen puede pueden debe deben va van'.split(' ')
  );

  // Palabras gramaticales: no son verbos ni nombres (artículos, preposiciones, conjunciones, pronombres, adverbios…)
  const FUNCION = new Set(
    (
      'el la los las lo un una unos unas al del a ante bajo cabe con contra de desde durante en entre hacia hasta mediante para por según sin so sobre tras ' +
      'y e ni o u pero sino aunque porque pues que si como cuando donde mientras quien quienes cual cuales cuyo cuya cuyos cuyas ' +
      'mi mis tu tus su sus nuestro nuestra nuestros nuestras vuestro vuestra ' +
      'este esta estos estas ese esa esos esas aquel aquella aquellos aquellas esto eso aquello ' +
      'yo tú él ella ellos ellas usted ustedes nosotros nosotras me te se nos os le les ' +
      'no sí muy más menos tan tanto también tampoco ya aún todavía solo sólo bien mal así aquí allí ahí hoy ayer siempre nunca jamás ' +
      'después antes luego entonces además casi incluso apenas quizá quizás acaso ' +
      'todo toda todos todas cada otro otra otros otras mucho mucha muchos muchas poco poca pocos pocas varios varias algún alguna algunos algunas ningún ninguna ninguno ' +
      'uno dos tres cuatro cinco seis siete ocho nueve diez once doce veinte treinta cien mil millones primer primero primera segundo segunda último última'
    ).split(/\s+/)
  );

  // Determinantes: la palabra que les sigue es un nombre (o un adjetivo), no un verbo
  const DETERMINANTES = new Set(
    'el la los las un una unos unas al del mi mis tu tus su sus nuestro nuestra nuestros nuestras este esta estos estas ese esa esos esas aquel aquella cada otro otra otros otras mucho mucha muchos muchas poco poca pocos pocas varios varias algún alguna algunos algunas ningún ninguna dos tres cuatro cinco seis siete ocho nueve diez'.split(
      ' '
    )
  );

  const PREPOSICIONES = new Set('a ante con contra de desde en entre hacia hasta para por según sin sobre tras durante mediante'.split(' '));
  const CLITICOS_PREVIOS = new Set('se me te nos os le les'.split(' ')); // "se mostró", "le gusta"

  // Terminaciones que, en la práctica, solo tienen los verbos conjugados
  const TERMINACION_VERBAL = [
    /\p{L}{2,}ó$/u, // pretérito: remontó, mostró, recibió
    /\p{L}{2,}(?:aron|ieron|yeron)$/u, // pretérito plural: ganaron, cumplieron
    /\p{L}{2,}(?:aba|aban|ábamos)$/u, // imperfecto: jugaba, estaban
    /\p{L}{2,}ían$/u, // imperfecto o condicional plural: tenían, podrían
    /\p{L}{2,}(?:rá|rán|remos)$/u, // futuro: llegará, podrán
    /\p{L}{2,}(?:iera|ieran|iese|iesen|ase|asen)$/u, // subjuntivo imperfecto: hubiese, fuesen
    /\p{L}*[áéíó]\p{L}*(?:lo|la|los|las)$/u // imperativo con pronombre: córtalas, sírvelo
  ];
  // Nombres con la misma forma que "córtalo": artículo, vehículo, fórmula, película…
  const FALSO_IMPERATIVO = /(?:ul|íl)[oa]s?$/;

  // Terminaciones de palabras que no son verbos conjugados (nombres, adjetivos, adverbios, formas no personales)
  const NO_VERBAL = /(?:ción|ciones|sión|siones|dad|dades|tad|tades|miento|mientos|mente|ismo|ismos|ista|istas|aje|ajes|ez|logía|logías|grafía|ario|aria|arios|arias|or|ores|ivo|iva|ivos|ivas|oso|osa|osos|osas|al|ales|ble|bles|ico|icos|ente|entes|ante|antes|eo|eos|o|os|ón|ones|ín|ines|és|eses)$/;
  const NO_FINITO = /(?:ar|er|ir|ír|ando|iendo|yendo|ado|ada|ados|adas|ido|ida|idos|idas)(?:me|te|se|nos|os|lo|la|los|las|le|les)?$/;
  const PRIMERA_PERSONA = new Set('creo pienso digo tengo hago voy estoy soy sé quiero puedo debo necesito espero'.split(' '));

  function esFormaVerbal(t) {
    const w = t.min;
    if (FORMAS.has(w)) return true;
    if (w.length < 4) return false;
    if (/ndo(?:me|te|se|nos|lo|la|los|las|le|les)$/.test(sinTildes(w))) return false; // gerundio con pronombre: dándole
    if (FALSO_IMPERATIVO.test(w)) return TERMINACION_VERBAL.slice(0, -1).some((re) => re.test(w));
    return TERMINACION_VERBAL.some((re) => re.test(w));
  }

  // Un título o un rótulo: sin punto final y corto ("Artículo 14", "Ingredientes")
  function esTitulo(frase) {
    const f = String(frase).trim();
    return !/[.!?…:;»"”)]$/.test(f) && palabras(f).length <= 10;
  }

  // ¿Tiene la frase un verbo conjugado?
  //  'si'   -> hay una prueba clara (una forma conocida, una terminación verbal, "se/le/no" + verbo…)
  //  'no'   -> seguro que no: todas las palabras son gramaticales, nombres, cifras o formas no personales,
  //            o la frase es un fragmento "preposición + infinitivo" ("Por hacer historia.")
  //  'duda' -> no se puede saber sin un analizador gramatical. Se da por buena.
  function verboConjugado(frase) {
    const ts = tokens(frase);
    if (!ts.length) return 'duda';
    for (let i = 0; i < ts.length; i++) {
      const t = ts[i];
      if (t.num) continue;
      if (esFormaVerbal(t)) return 'si';
      const sig = ts[i + 1];
      if (sig && !sig.num && !FUNCION.has(sig.min)) {
        // "se mostró", "le gusta", "no encontró"
        if (CLITICOS_PREVIOS.has(t.min) && !PREPOSICIONES.has(sig.min)) return 'si';
        if (t.min === 'no' && !DETERMINANTES.has(sig.min) && !NO_FINITO.test(sig.min)) return 'si';
      }
      if (t.min === 'se' && sig && /^(?:lo|la|los|las|le|les)$/.test(sig.min)) return 'si'; // "se lo han dado"
    }

    // Fragmento "preposición (+ pronombre) + infinitivo" sin "que" ni verbo: "Por hacer historia."
    // Si hay una coma, detrás puede venir la oración principal ("Para preparar el gazpacho, lava…"): no se decide.
    const p0 = ts[0].min;
    const p1 = ts[1] && ts[1].min;
    const sinPausas = !/[,;:]/.test(frase);
    if (PREPOSICIONES.has(p0) && p1 && /(?:ar|er|ir|ír)(?:me|te|se|nos|lo|la|los|las|le|les)?$/.test(p1) && ts.length <= 10 && sinPausas && !ts.some((t) => t.min === 'que')) {
      return 'no';
    }

    // ¿Queda alguna palabra que podría ser un verbo?
    let ambiguas = 0;
    ts.forEach((t, i) => {
      if (t.num || FUNCION.has(t.min)) return;
      const previa = i > 0 ? ts[i - 1].min : '';
      if (DETERMINANTES.has(previa)) return; // "su trabajo", "el premio"
      if (i > 0 && /^\p{Lu}/u.test(t.txt)) return; // nombre propio dentro de la frase
      if (PRIMERA_PERSONA.has(t.min)) {
        ambiguas++;
        return;
      }
      if (NO_FINITO.test(t.min) || NO_VERBAL.test(t.min)) return;
      ambiguas++;
    });
    return ambiguas === 0 ? 'no' : 'duda';
  }

  // Verbos conjugados reconocibles de una frase (en minúsculas)
  function verbosDe(frase) {
    const ts = tokens(frase);
    const out = [];
    ts.forEach((t, i) => {
      if (t.num) return;
      if (esFormaVerbal(t)) out.push(t.min);
      else if (i > 0 && CLITICOS_PREVIOS.has(ts[i - 1].min) && !FUNCION.has(t.min)) out.push(t.min);
    });
    return out;
  }

  // Número de pares de frases seguidas que repiten el mismo verbo (sin contar ser, estar, haber…)
  function verbosRepetidos(fs) {
    let n = 0;
    for (let i = 1; i < fs.length; i++) {
      const a = new Set(verbosDe(fs[i - 1]).filter((v) => !AUXILIARES.has(v)));
      if (verbosDe(fs[i]).some((v) => a.has(v))) n++;
    }
    return n;
  }

  globalThis.ClyarNLP = {
    frases,
    protegerAbreviaturas,
    restaurar,
    sinSufijo,
    palabras,
    tokens,
    sinTildes,
    silabas,
    szigriszt,
    inflesz,
    esTitulo,
    verboConjugado,
    verbosDe,
    verbosRepetidos,
    FUNCION,
    FORMAS,
    AUXILIARES,
    PREPOSICIONES
  };
})();
