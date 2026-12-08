// CLYAR - algoritmos del motor de texto (los usa lib/motor.js).
// Resumen extractivo (TextRank, MMR, cobertura de datos), Lectura Fácil por reglas, palabras clave,
// vocabulario difícil y esquema. Funciona con cualquier texto en español, sin red.
(function () {
  'use strict';

  // Palabras difíciles -> versión sencilla
  const DICCIONARIO = {
    'certamen': 'concurso',
    'escrutinio': 'recuento de votos',
    'impugnación': 'reclamación',
    'legitimidad': 'validez',
    'protocolaria': 'de las normas',
    'protocolario': 'de las normas',
    'adulteración': 'cambio con trampa',
    'conjetura': 'sospecha',
    'categóricamente': 'con total seguridad',
    'desmintiendo': 'negando',
    'exclusivamente': 'solo',
    'tipográfico': 'de escritura',
    'divulgada': 'publicada',
    'divulgado': 'publicado',
    'rectificación': 'corrección',
    'inadvertencia': 'descuido',
    'consolidada': 'clara',
    'auditora': 'revisora',
    'subsanar': 'corregir',
    'pertinente': 'adecuado',
    'pertinentes': 'adecuados',
    'efectuar': 'hacer',
    'efectuado': 'hecho',
    'mediante': 'con',
    'asimismo': 'también',
    'no obstante': 'pero',
    'sin embargo': 'pero',
    'en consecuencia': 'por eso',
    'posteriormente': 'después',
    'previamente': 'antes',
    'adquirir': 'conseguir',
    'implementar': 'poner en marcha',
    'implementación': 'puesta en marcha',
    'configuración': 'ajustes',
    'autenticación': 'comprobar quién eres',
    'credenciales': 'usuario y contraseña',
    'consentimiento': 'permiso',
    'vulnerabilidad': 'fallo de seguridad',
    'dispositivo': 'aparato',
    'dispositivos': 'aparatos',
    'ejecutar': 'abrir',
    'parámetro': 'ajuste',
    'parámetros': 'ajustes',
    'sincronizar': 'copiar en todos tus aparatos',
    'almacenamiento': 'espacio para guardar',
    'interfaz': 'pantalla',
    'cifrado': 'protegido con clave',
    'terceros': 'otras empresas',
    'finalidad': 'objetivo',
    'prestigioso': 'famoso',
    'detalló': 'explicó',
    'garantizando': 'asegurando',
    'portavoces': 'personas que hablan en nombre',
    'definitiva': 'final',
    'alteraciones': 'cambios',
    'índole': 'tipo',
    'comisión': 'grupo de personas',
    'redactores': 'periodistas',
    'cómputo': 'recuento',
    'acreditar': 'demostrar',
    'aproximadamente': 'más o menos',
    'únicamente': 'solo',
    'determinar': 'decidir',
    'establecer': 'fijar',
    'proporcionar': 'dar',
    'requerir': 'necesitar',
    'requiere': 'necesita',
    'solicitar': 'pedir',
    'utilizar': 'usar',
    'visualizar': 'ver',
    'incidencia': 'problema',
    'incidencias': 'problemas',
    'notificación': 'aviso',
    'notificaciones': 'avisos',
    'deshabilitar': 'apagar',
    'habilitar': 'encender',
    'predeterminado': 'de fábrica',
    'facultativo': 'médico',
    'mencionado': 'dicho',
    'conforme': 'según',
    'otorga': 'da',
    'otorgar': 'dar',
    'veredicto': 'decisión'
  };

  const SOLO_EXPLICAR = new Set(['portavoces', 'índole', 'comisión', 'redactores', 'protocolaria', 'protocolario']);

  // Iconos estándar (emoji) para el modo "iconos normales"
  const EMOJI = {
    'trofeo': '🏆', 'balón': '⚽', 'fútbol': '⚽', 'futbolista': '⚽', 'jugador': '🧍', 'voto': '🗳️', 'votos': '🗳️',
    'votación': '🗳️', 'puntos': '🔢', 'premio': '🏅', 'ganador': '🥇', 'error': '❌', 'fallo': '❌', 'papeles': '📄',
    'documento': '📄', 'documentos': '📄', 'periodistas': '📰', 'prensa': '📰', 'noticia': '📰', 'tabla': '📊',
    'equipo': '👥', 'organización': '🏢', 'oficial': '✅', 'jueces': '⚖️', 'fraude': '🚫', 'dinero': '💶', 'casa': '🏠',
    'ordenador': '💻', 'móvil': '📱', 'correo': '✉️', 'contraseña': '🔑', 'seguridad': '🔒', 'privacidad': '🔒',
    'datos': '🗂️', 'tiempo': '⏰', 'fecha': '📅', 'país': '🌍', 'países': '🌍', 'ciudad': '🏙️', 'salud': '🩺',
    'médico': '🩺', 'escuela': '🏫', 'libro': '📖', 'leer': '📖', 'música': '🎵', 'coche': '🚗', 'agua': '💧'
  };

  const STOP = new Set(('a al algo algunas algunos ante antes como con contra cual cuando de del desde donde durante e el ella ellas ellos en entre era eran es esa esas ese eso esos esta estaba estas este esto estos fue fueron ha había han hasta hay la las le les lo los mas más me mi muy no nos o os otra otras otro otros para pero por porque que qué se sea ser si sí sin sobre su sus también tanto te tiene tienen todo todos tras tu un una uno unos y ya yo cada así son está están puede pueden hace hacer dicho según sido mientras cuyo cuya aunque luego bien tan solo sólo poco mucho nada dos tres primera primer última último gran nuevo nueva además asimismo embargo obstante durante través respecto').split(/\s+/));

  // Palabras que, al empezar una frase, dependen de la frase anterior (anáforas y conectores)
  const DEPENDIENTES = /^«?(esto|esta|este|estos|estas|eso|esa|ese|dicho|dicha|además|asimismo|también|sin embargo|no obstante|por ello|por eso|por tanto|por lo tanto|así|él|ella|ellos|ellas|su|sus)(?![\p{L}])/iu;
  const CONECTORES = /^(además|asimismo|también|sin embargo|no obstante|por ello|por eso|por tanto|por lo tanto|así),?\s+/i;

  // ------------------------------------------------------------ utilidades
  function frases(texto) {
    // corta tras . ! ? solo si sigue un espacio y una mayúscula/comilla (así "1.170" no se parte)
    // (0.4.9) Las abreviaturas e iniciales («Real Madrid C. F.», «EE. UU.», «Sr.») no cortan:
    // ClyarNLP.protegerAbreviaturas (lib/nlp.js se carga antes que este archivo)
    const N = globalThis.ClyarNLP;
    const t = texto.replace(/\s+/g, ' ');
    return (N ? N.protegerAbreviaturas(t) : t)
      .split(/(?<=[.!?…]["»”)]?)\s+(?=[«"“¿¡A-ZÁÉÍÓÚÑ])/u)
      .map((s) => (N ? N.restaurar(s) : s).trim())
      .filter((s) => s.length > 2);
  }

  function palabras(texto) {
    return texto.toLowerCase().match(/[a-záéíóúüñ]+/gi) || [];
  }

  // "Raíz" aproximada: las 5 primeras letras (votación / votaciones -> "votac")
  const raiz = (p) => p.slice(0, 5);

  function bolsa(texto) {
    const b = new Map();
    for (const p of palabras(texto)) {
      if (p.length < 4 || STOP.has(p)) continue;
      const r = raiz(p);
      b.set(r, (b.get(r) || 0) + 1);
    }
    return b;
  }

  function frecuencias(texto) {
    const f = new Map();
    for (const p of palabras(texto)) {
      if (p.length < 4 || STOP.has(p)) continue;
      f.set(p, (f.get(p) || 0) + 1);
    }
    return f;
  }

  // Similitud de TextRank (Mihalcea y Tarau, 2004): palabras comunes / (log|A| + log|B|)
  function similitud(a, b) {
    let comunes = 0;
    for (const k of a.keys()) if (b.has(k)) comunes++;
    const den = Math.log(a.size + 1) + Math.log(b.size + 1);
    return den > 0 ? comunes / den : 0;
  }

  function coseno(a, b) {
    let dot = 0;
    let na = 0;
    let nb = 0;
    for (const [k, v] of a) {
      na += v * v;
      if (b.has(k)) dot += v * b.get(k);
    }
    for (const v of b.values()) nb += v * v;
    return na && nb ? dot / Math.sqrt(na * nb) : 0;
  }

  // PageRank sobre el grafo de frases
  function textRank(bolsas, iter = 30, d = 0.85) {
    const n = bolsas.length;
    const W = bolsas.map((a, i) => bolsas.map((b, j) => (i === j ? 0 : similitud(a, b))));
    const salida = W.map((fila) => fila.reduce((x, y) => x + y, 0));
    let r = new Array(n).fill(1 / Math.max(1, n));
    for (let t = 0; t < iter; t++) {
      r = r.map((_, i) => (1 - d) / n + d * W.reduce((acc, fila, j) => acc + (salida[j] ? (fila[i] / salida[j]) * r[j] : 0), 0));
    }
    const max = Math.max(...r, 1e-9);
    return r.map((x) => x / max);
  }

  // --------------------------------------------- datos que no se pueden perder
  // Cifras (con su unidad), fechas, siglas y nombres propios.
  function entidades(texto) {
    const vistos = new Map();
    const add = (s) => {
      const limpio = s.replace(/[«»"“”()]/g, '').trim().replace(/[.,;:]$/, '');
      const k = limpio.toLowerCase();
      if (limpio.length > 1 && !vistos.has(k)) vistos.set(k, limpio);
    };
    const MESES = 'enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre';
    for (const m of texto.matchAll(new RegExp(`\\b\\d{1,2} de (?:${MESES})(?: de \\d{4})?`, 'giu'))) add(m[0]);
    const reNum = /(?<![\p{L}\d.,])\d+(?:[.,]\d+)*(?:\s?(?:%|por ciento|€|euros?|millones|mil|puntos|votos|años|días|horas|minutos|km|kg|unidades|personas|países))?/giu;
    for (const m of texto.matchAll(reNum)) {
      const s = m[0];
      if (/^\d$/.test(s)) continue; // un dígito suelto no suele ser un dato clave
      const sl = s.toLowerCase();
      let repetido = false;
      for (const k of vistos.keys()) if (k.includes(sl)) { repetido = true; break; }
      if (repetido) continue;
      add(s);
    }
    for (const m of texto.matchAll(/(?<![\p{L}])[A-ZÁÉÍÓÚÑ]{2,}(?![\p{L}])/gu)) add(m[0]);
    for (const f of frases(texto)) {
      const re = /[A-ZÁÉÍÓÚÑ]\p{Ll}+(?:\s+(?:de\s+la\s+|de\s+los\s+|de\s+las\s+|de\s+|del\s+|la\s+)?[A-ZÁÉÍÓÚÑ]\p{Ll}+)*/gu;
      for (const m of f.matchAll(re)) {
        const varias = m[0].includes(' ');
        const alInicio = f.replace(/^[«"“¿¡]/, '').indexOf(m[0]) === 0;
        if (!varias && (alInicio || STOP.has(m[0].toLowerCase()))) continue;
        if (!varias && m[0].length < 4) continue;
        add(m[0]);
      }
    }
    return [...vistos.values()];
  }

  const normal = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ');

  // Qué parte de los datos clave del original aparece en el resumen
  function cobertura(original, resumenTexto) {
    const ents = entidades(original);
    const r = normal(resumenTexto);
    const presentes = ents.filter((e) => r.includes(normal(e)));
    return { total: ents.length, presentes: presentes.length, faltan: ents.filter((e) => !presentes.includes(e)) };
  }

  // ------------------------------------------------------------ simplificar
  // Rendimiento: una sola expresión regular con todas las palabras, compilada una vez.
  // Algunas palabras solo se explican (vocabulario), no se sustituyen, para no romper la concordancia.
  let reDiccionario = null;
  function regexDiccionario() {
    if (!reDiccionario) {
      const claves = Object.keys(DICCIONARIO)
        .filter((k) => !SOLO_EXPLICAR.has(k))
        .sort((a, b) => b.length - a.length);
      reDiccionario = new RegExp(`(^|[^\\p{L}])(${claves.join('|')})(?=[^\\p{L}]|$)`, 'giu');
    }
    reDiccionario.lastIndex = 0;
    return reDiccionario;
  }

  function cambiarPalabras(texto) {
    return texto.replace(regexDiccionario(), (m, pre, w) => {
      const nuevo = DICCIONARIO[w.toLowerCase()];
      if (!nuevo) return m;
      const conMayus = w[0] === w[0].toUpperCase() ? nuevo[0].toUpperCase() + nuevo.slice(1) : nuevo;
      return pre + conMayus;
    });
  }

  // "conservando una ventaja" -> "así, conserva una ventaja" (frase completa en vez de gerundio suelto)
  const IRREGULARES = { desmintiendo: 'desmiente', siguiendo: 'sigue', pidiendo: 'pide', diciendo: 'dice', sintiendo: 'siente', viniendo: 'viene', teniendo: 'tiene', siendo: 'es', yendo: 'va', habiendo: 'ha', consiguiendo: 'consigue', impidiendo: 'impide', refiriendo: 'refiere' };
  function conjugarGerundio(s, n = 1) {
    const m = s.match(/^(\p{L}+)(ando|iendo|endo)(?![\p{L}])/iu);
    if (!m) return s;
    const ger = (m[1] + m[2]).toLowerCase();
    const verbo = IRREGULARES[ger] || m[1].toLowerCase() + (m[2].toLowerCase() === 'ando' ? 'a' : 'e');
    return (n === 1 ? 'así, ' : 'además, ') + verbo + s.slice(ger.length);
  }

  // Corta frases muy largas por punto y coma o por gerundios/conjunciones tras coma
  function partirFrase(f) {
    if (f.split(' ').length <= 22) return [f];
    const trozos = f.split(/;|,\s(?=(?:y|pero|aunque|mientras|\p{L}+(?:ando|iendo|endo))\s)/iu);
    if (trozos.length < 2) return [f];
    return trozos.map((t, i) => {
      let s = t.trim().replace(/^(y|pero)\s/i, '');
      if (i > 0) s = conjugarGerundio(s, i);
      s = s.charAt(0).toUpperCase() + s.slice(1);
      if (!/[.!?…»]$/.test(s)) s += '.';
      return s;
    });
  }

  function simplificar(texto) {
    const t = cambiarPalabras(texto.trim());
    const out = [];
    for (const f of frases(t)) out.push(...partirFrase(f));
    return out.join(' ');
  }

  // ---------------------------------------------------------------- resumir
  // Resumen extractivo en 4 pasos (lo que hacen TextRank/LexRank + MMR):
  //  1. Puntuar cada frase: centralidad en el grafo (TextRank) + posición + densidad de datos.
  //  2. Elegir frases con MMR (Carbonell y Goldstein, 1998) para no repetir ideas.
  //  3. Coherencia: mantener el orden original y no dejar frases "colgando" (anáforas).
  //  4. Cobertura: las cifras y nombres que no entren en los puntos van a "Datos importantes".
  // En textos largos (PDF) TextRank se calcula por bloques de 150 frases:
  // el coste pasa de crecer con el cuadrado del texto a crecer de forma lineal.
  function textRankPorBloques(bolsas) {
    if (bolsas.length <= 200) return textRank(bolsas);
    const out = [];
    for (let i = 0; i < bolsas.length; i += 150) out.push(...textRank(bolsas.slice(i, i + 150)));
    return out;
  }

  function puntuar(texto) {
    const fs = frases(texto);
    const bolsas = fs.map(bolsa);
    const tr = textRankPorBloques(bolsas);
    const ents = fs.map((f) => entidades(f).length);
    const maxEnt = Math.max(1, ...ents);
    return fs.map((s, i) => ({
      s,
      i,
      bolsa: bolsas[i],
      score: 0.6 * tr[i] + 0.2 * (i === 0 ? 1 : i < 3 ? 0.5 : 0) + 0.2 * (ents[i] / maxEnt) - (s.split(' ').length < 6 ? 0.3 : 0)
    }));
  }

  function seleccionarMMR(cands, n, lambda = 0.7) {
    const elegidas = [];
    const resto = [...cands];
    while (elegidas.length < n && resto.length) {
      let mejor = 0;
      let mejorValor = -Infinity;
      resto.forEach((c, k) => {
        const red = elegidas.length ? Math.max(...elegidas.map((e) => coseno(c.bolsa, e.bolsa))) : 0;
        const v = lambda * c.score - (1 - lambda) * red;
        if (v > mejorValor) {
          mejorValor = v;
          mejor = k;
        }
      });
      elegidas.push(resto.splice(mejor, 1)[0]);
    }
    return elegidas;
  }

  // Idea principal en una frase corta: se corta en la primera coma tras 10 palabras
  function acortar(f, max = 25) {
    if (f.split(' ').length <= max) return f;
    const corte = f.indexOf(', ', f.split(' ').slice(0, 10).join(' ').length);
    return corte > 0 ? f.slice(0, corte) + '.' : f;
  }

  function resumirCompleto(texto, opciones = {}) {
    const todas = puntuar(texto);
    if (!todas.length) return { idea: '', puntos: [], datos: [] };
    const n = opciones.max || Math.max(2, Math.min(7, Math.round(todas.length * 0.3)));
    const elegidas = seleccionarMMR(todas, Math.min(n, todas.length));

    // coherencia: si una frase depende de la anterior, se incluye la anterior (o se quita el conector)
    const indices = new Set(elegidas.map((e) => e.i));
    for (const e of [...elegidas]) {
      if (e.i > 0 && DEPENDIENTES.test(e.s) && !CONECTORES.test(e.s) && !indices.has(e.i - 1) && indices.size <= n) {
        indices.add(e.i - 1);
        elegidas.push(todas[e.i - 1]);
      }
    }
    elegidas.sort((a, b) => a.i - b.i);

    const puntos = elegidas.map((e) => {
      let s = e.s.replace(CONECTORES, '');
      s = s.charAt(0).toUpperCase() + s.slice(1);
      return simplificar(s);
    });
    const top = [...todas].sort((a, b) => b.score - a.score)[0];
    let idea = top.s.replace(CONECTORES, '');
    idea = acortar(frases(simplificar(idea.charAt(0).toUpperCase() + idea.slice(1)))[0] || idea);

    // datos importantes: primero los que NO están en los puntos, después el resto
    const cob = cobertura(texto, idea + ' ' + puntos.join(' '));
    const datos = [...cob.faltan, ...entidades(texto).filter((e) => !cob.faltan.includes(e))].slice(0, 12);
    return { idea, puntos, datos };
  }

  function resumir(texto, max = 3) {
    return resumirCompleto(texto, { max }).puntos;
  }

  function ideaPrincipal(texto) {
    return resumirCompleto(texto, { max: 1 }).idea || simplificar(texto.slice(0, 200));
  }

  // ------------------------------------------------------------ palabras clave
  function ideasClave(texto, max = 10) {
    const f = frecuencias(texto);
    // nombres propios cuentan doble
    const propios = texto.match(/(?<!\p{L})[A-ZÁÉÍÓÚÑ][a-záéíóúñ]{3,}(?!\p{L})/gu) || [];
    for (const p of propios) {
      const k = p.toLowerCase();
      if (!STOP.has(k)) f.set(k, (f.get(k) || 0) + 1);
    }
    // adverbios, gerundios y palabras difíciles no son "ideas clave"
    const peso = (w, n) => n - (/(mente|ando|endo|iendo)$/.test(w) ? 1.5 : 0) - (w in DICCIONARIO ? 1 : 0) + (EMOJI[w] ? 0.5 : 0);
    return [...f.entries()]
      .map(([w, n]) => [w, peso(w, n)])
      .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
      .slice(0, max)
      .map(([w]) => w);
  }

  let reVocabulario = null;
  function vocabulario(texto) {
    if (!reVocabulario) {
      reVocabulario = Object.entries(DICCIONARIO).map(([k, v]) => [k, v, new RegExp(`(^|[^\\p{L}])${k}(?=[^\\p{L}]|$)`, 'iu')]);
    }
    const lower = texto.toLowerCase();
    const res = [];
    for (const [k, v, re] of reVocabulario) {
      if (re.test(lower)) res.push({ palabra: k, explicacion: v });
    }
    return res;
  }

  // ------------------------------------------------------ dividir en partes
  // Como TextTiling (Hearst, 1997): se corta donde dos párrafos seguidos se parecen menos.
  function esquema(parrafos) {
    const n = parrafos.length;
    if (!n) return [];
    const k = n <= 2 ? 1 : Math.max(2, Math.min(6, Math.round(n / 3)));
    const bolsas = parrafos.map(bolsa);
    const cortes = [];
    if (k > 1) {
      const sims = [];
      for (let i = 1; i < n; i++) sims.push({ i, s: coseno(bolsas[i - 1], bolsas[i]) });
      sims.sort((a, b) => a.s - b.s);
      for (const c of sims) {
        if (cortes.length >= k - 1) break;
        const bordes = n >= 5 ? c.i >= 2 && n - c.i >= 2 : true;
        if (bordes && cortes.every((x) => Math.abs(x - c.i) >= 2)) cortes.push(c.i);
      }
      cortes.sort((a, b) => a - b);
    }
    const limites = [0, ...cortes, n];
    const partes = [];
    for (let p = 0; p < limites.length - 1; p++) {
      const desde = limites[p];
      const hasta = limites[p + 1] - 1;
      const texto = parrafos.slice(desde, hasta + 1).join(' ');
      const clave = ideasClave(texto, 4).filter((w) => !(w in DICCIONARIO));
      const titulo = clave.slice(0, 2).map((w) => w[0].toUpperCase() + w.slice(1)).join(' y ') || `Parte ${p + 1}`;
      partes.push({ titulo, idea: ideaPrincipal(texto), desde, hasta });
    }
    return partes;
  }

  globalThis.ClyarMock = {
    DICCIONARIO,
    EMOJI,
    simplificar,
    resumir,
    resumirCompleto,
    ideaPrincipal,
    ideasClave,
    vocabulario,
    esquema,
    entidades,
    cobertura,
    frases,
    // (0.4.7) Piezas que reutiliza el resumen por perfil (lib/resumen.js); no cambian nada aquí
    bolsa,
    textRankPorBloques,
    coseno,
    STOP
  };
})();
