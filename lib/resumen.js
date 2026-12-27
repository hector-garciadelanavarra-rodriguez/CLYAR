// CLYAR - resumen por perfil (0.4.7). Lo usa lib/motor.js para «Resumir selección», «Resumir toda
// la página», los archivos y el historial.
//
// Resumen EXTRACTIVO: la idea y los puntos son frases copiadas del original, nunca frases nuevas.
//  1. El texto llega por párrafos (un array o un texto con un párrafo por línea): una frase nunca se
//     pega a la del párrafo siguiente.
//  2. Cada frase se puntúa como en la 0.4.6 (TextRank + posición + datos) y además cuenta menos si
//     es larga para el perfil o no tiene verbo conjugado. Las de más de «techo» palabras y las
//     preguntas y las frases en mayúsculas no entran.
//  3. Primero la idea: la frase de más valor que se entiende sola (verbo conjugado en la oración
//     principal según ClyarNLP, sin remitir a la anterior: «Su padre…», «Esto…»), sin mirar el tope
//     de palabras. Después MMR (Carbonell y Goldstein, 1998) elige los puntos con la idea ya dentro
//     del conjunto, así ningún punto la repite.
//  4. Una frase que empieza por un conector que necesita la anterior («Pues…», «De ahí que…»,
//     «Aunque…» sin su principal) entra con la anterior si cabe; si no, se descarta.
//  5. Si el texto tiene tan pocas frases que el resumen sería casi el texto entero: { corto: true }.
//  6. (0.4.9) Cobertura por apartados: los puntos se reparten entre los apartados de la página (sus
//     títulos h2/h3) o, si no los hay, entre bloques de párrafos seguidos. Primero uno por apartado,
//     empezando por los de más peso (suma del valor de sus frases) y dejando para el final el de la
//     idea; si quedan puntos, MMR sobre todo el texto como antes. Los puntos salen en el orden del texto.
// Configuración: ClyarConfig.resumen (lib/config.js).
(function () {
  'use strict';
  const M = () => globalThis.ClyarMock;
  const N = () => globalThis.ClyarNLP;
  const POR_DEFECTO = { perfiles: { lectura: { min: 3, max: 5, maxPalabras: 18 } }, proporcion: 0.3, techo: 30 };
  const C = () => (globalThis.ClyarConfig && globalThis.ClyarConfig.resumen) || POR_DEFECTO;

  // Conectores que se pueden quitar del principio sin que la frase deje de tener sentido
  const QUITABLES = /^(?:(?:además|asimismo|también|sin embargo|no obstante|por ello|por eso|por tanto|por lo tanto),?|así,)\s+/iu;
  // La frase solo se entiende con la anterior
  const SIEMPRE_DEP = /^[«"“]?(?:pues|de ahí que|por lo que|lo que|lo cual|sino|mientras que)(?![\p{L}])/iu;
  // «Aunque / Porque / Ya que…» al principio: depende de la anterior solo si no trae su propia
  // principal tras una coma («Aunque nunca pensó en dejarlo, sí dudó…» es una frase completa)
  const DEP_SIN_PRINCIPAL = /^[«"“]?(?:aunque|porque|ya que|puesto que|dado que)(?![\p{L}])/iu;
  // Se refiere a algo de la frase anterior («Esto…», «Su padre…»): mejor con ella, pero se entiende
  // (0.4.9) también «Aquel / Aquella…» («Aquella reunión acabó con…») y los que remiten a un momento
  // o lugar de la anterior: «Desde entonces…», «Entonces…», «A partir de entonces…», «Allí…»,
  // «Después de eso…» («Desde entonces no ha salido del once.» va con la frase del debut)
  // Estas, también en el corto, entran con su anterior o no entran (sin ella no se sabe qué momento o lugar es)
  const REMITE = /^[«"“]?(?:desde entonces|a partir de entonces|después de eso|tras eso|entonces|allí)(?![\p{L}])/iu;
  const ANAFORA = /^[«"“]?(?:desde entonces|a partir de entonces|después de eso|tras eso|entonces|allí|esto|esta|este|estos|estas|eso|esa|ese|esos|esas|aquel|aquella|aquello|aquellos|aquellas|dicho|dicha|dichos|dichas|él|ella|ellos|ellas|su|sus)(?![\p{L}])/iu;

  // Frase escrita casi toda en mayúsculas («APLICA EL CUPÓN…»): botones y avisos, no texto del artículo
  function enMayusculas(s) {
    const letras = s.match(/\p{L}/gu) || [];
    return letras.length >= 12 && (s.match(/\p{Lu}/gu) || []).length / letras.length > 0.6;
  }
  // Rótulos («Artículo 1.», «Objeto de la ley.») y frases que abren una lista («…tiene por objeto:»):
  // no se entienden solas como punto de un resumen
  const esRotulo = (f) => N().esTitulo(f.s) || (f.palabras <= 5 && f.verbo === 'no') || /:\s*$/.test(f.s);
  const contarPalabras = (s) => s.split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;
  const necesitaAnterior = (s) => SIEMPRE_DEP.test(s) || (DEP_SIN_PRINCIPAL.test(s) && !s.includes(','));

  // Frase tal cual se muestra: sin el conector inicial que sobra, con mayúscula y punto final.
  // Solo quita: no añade palabras.
  function paraMostrar(s) {
    let t = s.replace(QUITABLES, '');
    const k = t.search(/\p{L}/u);
    // la letra de un apartado («b) Garantizar…») se deja como está
    if (k >= 0 && !/^[«"“]?[a-z]\)/.test(t)) t =t.slice(0, k) + t.charAt(k).toUpperCase() + t.slice(k + 1);
    if (!/[.!?…»"”)]$/u.test(t)) t += '.';
    return t;
  }

  // ------------------------------------------------ compresión por borrado seguro
  // Solo QUITA partes de la frase; nunca añade ni cambia palabras. Fase 1 (0.4.7):
  //  a) paréntesis completos: «Nacido en Pamplona (22-6-1996), …» → su dato va a «Datos importantes»;
  //  b) inciso inicial de participio o adjetivo hasta la coma que precede al sujeto, si lo que queda
  //     empieza por el sujeto y tiene verbo conjugado seguro: «Nacido en Pamplona, en una casa…,
  //     Mikel Merino ha construido…» → «Mikel Merino ha construido…».
  // Nunca se quitan negaciones ni cifras de un inciso. Si ClyarCalidad.revisar encuentra un problema
  // grave en el resultado, se usa la frase original.
  const NEGACION = /(?<![\p{L}])(?:no|ni|nunca|jamás|nadie|nada|ningún|ninguna|ninguno|ningunos|ningunas|tampoco|sin)(?![\p{L}])/iu;
  const PARTICIPIO = /^(?:\p{L}+(?:ado|ada|ados|adas|ido|ida|idos|idas)|hecho|hecha|dicho|dicha|puesto|puesta|escrito|escrita|vuelto|vuelta|visto|vista|abierto|abierta|cubierto|cubierta|muerto|muerta)$/iu;
  const INICIO_SUJETO = new Set('el la los las un una unos unas su sus este esta estos estas ese esa esos esas aquel aquella aquellos aquellas mi mis tu tus nuestro nuestra nuestros nuestras'.split(' '));
  const ordenar = (s) => s.replace(/\s+([,.;:])/g, '$1').replace(/\s{2,}/g, ' ').replace(/,\s*,/g, ',').trim();

  function quitarParentesis(s, datos) {
    return s.replace(/\s*\(([^()]{1,80})\)/g, (m, dentro) => {
      if (NEGACION.test(dentro)) return m;
      // un dato corto con cifra o nombre («22-6-1996», «Real Madrid») va entero; si no, sus entidades
      const corto = dentro.split(/\s+/).length <= 4 && /[\d\p{Lu}]/u.test(dentro);
      if (corto) datos.push(dentro.trim());
      else datos.push(...M().entidades(dentro));
      return '';
    });
  }

  function quitarIncisoInicial(s, datos) {
    const primera = (s.match(/^[«"“]?(\p{L}+)/u) || [])[1];
    if (!primera || !PARTICIPIO.test(primera)) return s;
    for (let k = s.indexOf(','); k > 0; k = s.indexOf(',', k + 1)) {
      const inciso = s.slice(0, k);
      const resto = s.slice(k + 1).trim();
      if (/\d/.test(inciso) || NEGACION.test(inciso)) return s;
      const palabra = (resto.match(/^\p{L}+/u) || [''])[0];
      const esSujeto = /^\p{Lu}/u.test(palabra) && !N().PREPOSICIONES.has(palabra.toLowerCase()) ? true : INICIO_SUJETO.has(palabra.toLowerCase());
      if (!esSujeto) continue;
      if (N().verboConjugado(resto) !== 'si') continue;
      datos.push(...M().entidades(inciso));
      return resto;
    }
    return s;
  }

  // Fase 2 (apagada en lib/config.js hasta que el usuario vea ejemplos):
  //  c) aposición entre comas tras un nombre propio, sin verbo: «Vidal, ahora seleccionador sub-21,
  //     lo explica» → «Vidal lo explica» (sus nombres pasan a «Datos importantes»);
  //  d) relativa explicativa al final, tras coma: «…200 partidos en Primera División, una cifra que solo
  //     superan siete futbolistas» → «…200 partidos en Primera División.».
  // En las dos: nada con cifras ni negaciones, y lo que queda tiene que tener verbo conjugado seguro.
  const limpio = (x) => !/\d/.test(x) && !NEGACION.test(x);
  function quitarAposicion(s, datos) {
    // Solo aposiciones descriptivas (empiezan en minúscula): si la aposición es un nombre
    // («El base del Costa Azul, Iván Herrero, estará…»), quitarla borraría a la persona
    const re = /(\p{Lu}\p{Ll}+(?:\s+\p{Lu}\p{Ll}+)*),\s+(\p{Ll}[^,;:«»"]{1,59}?),\s+/gu;
    return s.replace(re, (m, nombre, apos, k) => {
      // «Así, por ejemplo,»: una palabra corriente con mayúscula por ir al principio no es un nombre
      if (k === 0 && !nombre.includes(' ') && (M().STOP.has(nombre.toLowerCase()) || QUITABLES.test(nombre + ', '))) return m;
      if (!limpio(apos) || N().verboConjugado(apos) === 'si') return m;
      // Tras un complemento inicial («Según la concejala de Hacienda, …, la medida») se deja la coma
      const coma = /^(?:según|en|para|tras|durante|desde|con|sin|ante|sobre|por)\s/iu.test(s.slice(0, k + nombre.length)) ? ', ' : ' ';
      const resto = s.slice(0, k) + nombre + coma + s.slice(k + m.length);
      if (N().verboConjugado(resto) !== 'si') return m;
      datos.push(...M().entidades(apos));
      return nombre + coma;
    });
  }
  const RELATIVA_EXPLICATIVA = /,\s+(?:(?:una|un|unos|unas|la|el|los|las)\s+\p{L}+\s+)?(?:que|quien|quienes|donde|cuyo|cuya|el cual|la cual|los cuales|las cuales)(?![\p{L}])[^,;:]*?([.!?…]?[»"”]?)$/iu;
  function quitarRelativaFinal(s) {
    const m = RELATIVA_EXPLICATIVA.exec(s);
    if (!m || !limpio(m[0])) return s;
    const resto = s.slice(0, m.index) + (m[1] || '.');
    // no quitar si se queda sin cierre de comillas que abrió antes
    if ((resto.match(/«/g) || []).length !== (resto.match(/»/g) || []).length) return s;
    return N().verboConjugado(resto) === 'si' && contarPalabras(resto) >= 6 ? resto : s;
  }

  // → { texto, datos } (datos: lo que se quitó y no se puede perder)
  function comprimir(s, perfil) {
    const cfg = C().compresion || { parentesis: true, incisoInicial: true };
    const datos = [];
    let t = cfg.parentesis ? quitarParentesis(s, datos) : s;
    if (cfg.incisoInicial) t = quitarIncisoInicial(ordenar(t), datos);
    if (cfg.aposicion) t = quitarAposicion(ordenar(t), datos);
    if (cfg.relativaFinal) t = quitarRelativaFinal(ordenar(t));
    t = ordenar(t);
    if (t === s) return { texto: s, datos: [] };
    const k = t.search(/\p{L}/u);
    if (k >= 0) t = t.slice(0, k) + t.charAt(k).toUpperCase() + t.slice(k + 1);
    const Q = globalThis.ClyarCalidad;
    if (Q) {
      const quitados = new Set(datos.map((d) => d.toLowerCase()));
      const graves = Q.revisar(s, t, perfil).problemas.filter((p) => {
        if (!p.grave) return false;
        // un dato quitado no se pierde: pasa a «Datos importantes»
        if (p.tipo === 'datos_perdidos') return M().cobertura(s, t).faltan.some((e) => ![...quitados].some((q) => q.includes(e.toLowerCase()) || e.toLowerCase().includes(q)));
        return true;
      });
      if (graves.length) return { texto: s, datos: [] };
    }
    return { texto: t, datos };
  }

  function silabasMedias(s) {
    const ps = N().palabras(s);
    if (!ps.length) return 0;
    return ps.reduce((a, p) => a + N().silabas(p), 0) / ps.length;
  }

  function perfilDe(opciones) {
    const ps = C().perfiles;
    const id = opciones && ps[opciones.perfil] ? opciones.perfil : 'lectura';
    return { id, ...(ps[id] || POR_DEFECTO.perfiles.lectura) };
  }

  // Cada párrafo puede llegar como texto o como { texto, lista: true, apartado } (lista: un elemento
  // de lista de la página, que puede ser un punto pero no la idea; apartado: índice del título h2/h3
  // bajo el que está, o null antes del primero). (0.4.9) En un texto con un párrafo por línea, las
  // líneas «## Título» (estilo Markdown) abren un apartado y no se resumen.
  function parrafosDe(entrada) {
    const enTexto = !Array.isArray(entrada);
    const lista = enTexto ? String(entrada || '').split(/\n+/) : entrada;
    const out = [];
    const titulos = [];
    let apartado = null;
    let n = -1;
    for (const p of lista) {
      const esObjeto = p && typeof p === 'object';
      const t = String(esObjeto ? p.texto || '' : p).replace(/\s+/g, ' ').trim();
      if (enTexto && /^#{1,6}\s/.test(t)) {
        apartado = ++n;
        titulos.push({ titulo: t.replace(/^#+\s*/, ''), nivel: t.match(/^#+/)[0].length });
        continue;
      }
      out.push({ t, lista: !!(esObjeto && p.lista), apartado: esObjeto ? (p.apartado ?? null) : apartado });
    }
    // títulos de los apartados (solo en un texto con «## Título»; desde la página llegan aparte)
    out.titulos = titulos;
    return out;
  }

  // (0.4.9) Grupo de cada frase para repartir los puntos: su apartado (los párrafos de antes del
  // primer título forman el suyo) si hay 2 o más; si no, bloques de párrafos seguidos de unas
  // «bloqueFrases» frases. Con un solo grupo, no se reparte (MMR como antes).
  function agrupar(frases, parrafos) {
    const cfg = C().apartados || { bloqueFrases: 8 };
    const claves = new Set(frases.map((f) => parrafos[f.p].apartado ?? 'intro'));
    if (claves.size >= 2) {
      frases.forEach((f) => (f.g = parrafos[f.p].apartado ?? -1));
      return claves.size;
    }
    let g = 0;
    let enBloque = 0;
    let ultimo = -1;
    for (const f of frases) {
      if (f.p !== ultimo && enBloque >= (cfg.bloqueFrases || 8)) {
        g++;
        enBloque = 0;
      }
      ultimo = f.p;
      f.g = g;
      enBloque++;
    }
    return g + 1;
  }
  // Orden de los grupos: de más peso a menos (suma del valor positivo de sus frases candidatas); el
  // de la idea, al final (ya está cubierto por ella)
  function ordenGrupos(candidatas, idea) {
    const peso = new Map();
    for (const f of candidatas) peso.set(f.g, (peso.get(f.g) || 0) + Math.max(0, f.base));
    return [...peso.keys()].sort((a, b) => (a === idea.g) - (b === idea.g) || peso.get(b) - peso.get(a));
  }

  // Cuántos puntos da el perfil para un texto de «n» frases
  function cuantosPuntos(perfil, n) {
    return Math.max(perfil.min, Math.min(perfil.max, Math.round(n * C().proporcion)));
  }

  function puntuar(frases, perfil) {
    const bolsas = frases.map((f) => M().bolsa(f.s));
    const tr = M().textRankPorBloques(bolsas);
    const ents = frases.map((f) => M().entidades(f.s).length);
    const maxEnt = Math.max(1, ...ents);
    frases.forEach((f, i) => {
      f.bolsa = bolsas[i];
      // La longitud y el verbo se miden en la frase ya comprimida: a igual contenido gana la corta
      const comp = comprimir(f.s, perfil.id);
      f.c = comp.texto;
      f.quitados = comp.datos;
      f.palabras = contarPalabras(f.c);
      f.verbo = verboPrincipal(f.c);
      const exceso = Math.max(0, f.palabras - perfil.maxPalabras) / perfil.maxPalabras;
      // base: lo que vale la frase; score: además, cuánto se pasa del tope del perfil (para los puntos)
      f.base =
        0.6 * tr[i] +
        0.2 * (i === 0 ? 1 : i < 3 ? 0.5 : 0) +
        0.2 * (ents[i] / maxEnt) -
        (f.palabras < 6 ? 0.3 : 0) -
        (f.verbo === 'no' ? 0.3 : 0);
      f.score = f.base - (C().pesoLongitud ?? 0.3) * Math.min(1, exceso);
      // Dislexia: desempate por palabras más cortas (sílabas). Es un ajuste muy pequeño: solo decide
      // entre frases que valen casi lo mismo.
      if (perfil.desempate === 'silabas') f.score -= 0.01 * silabasMedias(f.s);
    });
  }

  // Verbo de la oración principal: en «Jude Bellingham, que completó el podio…» el único verbo está
  // en la relativa y la frase no tiene principal
  const RELATIVA_FINAL = /,\s*(?:que|quien|quienes|donde|cuyo|cuya|cuyos|cuyas|el cual|la cual|los cuales|las cuales)(?![\p{L}]).*$/iu;
  function verboPrincipal(s) {
    const v = N().verboConjugado(s);
    if (v !== 'si') return v;
    const principal = s.replace(RELATIVA_FINAL, '');
    return principal === s ? v : N().verboConjugado(principal);
  }

  // La frase se entiende sola: no remite a la anterior ni depende de ella
  const sola = (f) => !ANAFORA.test(f.s) && !necesitaAnterior(f.s);

  // La idea principal se elige ANTES que los puntos y sin mirar el tope de palabras (solo el techo):
  // la de más valor que se entiende sola y tiene verbo (seguro +0,1; del primer párrafo, la
  // entradilla de una noticia, +0,1). El detector de verbos es prudente («concluye» sale como duda).
  function elegirIdea(candidatas) {
    const primerParrafo = Math.min(...candidatas.map((f) => f.p));
    const texto = candidatas.filter((f) => !f.lista);
    const aptas = (texto.length ? texto : candidatas).filter((f) => sola(f) && f.verbo !== 'no');
    const lista = aptas.length ? aptas : candidatas;
    let mejor = null;
    let valor = -Infinity;
    for (const f of lista) {
      const v = f.base + (f.verbo === 'si' ? 0.1 : 0) + (f.p === primerParrafo ? 0.1 : 0);
      if (v > valor) {
        valor = v;
        mejor = f;
      }
    }
    return mejor;
  }

  // MMR: valor de la frase menos su parecido con lo ya elegido
  function valorMMR(c, elegidas, lambda = 0.7) {
    const red = elegidas.length ? Math.max(...elegidas.map((e) => M().coseno(c.bolsa, e.bolsa))) : 0;
    return lambda * c.score - (1 - lambda) * red;
  }

  // Puntos con MMR, con la idea ya elegida (así ningún punto la repite). objetivo y maximo cuentan
  // solo los puntos. (0.4.9) Con «repartir», cada punto sale primero del grupo (apartado) de más
  // peso que aún no tiene ninguno; cuando todos tienen uno, de cualquier sitio.
  function elegir(frases, candidatas, objetivo, maximo, idea, repartir = false) {
    const elegidas = [idea];
    const dentro = new Set([idea.i]);
    const resto = candidatas.filter((f) => f !== idea);
    const meter = (f) => {
      elegidas.push(f);
      dentro.add(f.i);
    };
    const orden = repartir ? ordenGrupos(candidatas, idea) : [];
    const cubiertos = new Set(repartir ? [idea.g] : []);
    objetivo += 1;
    maximo += 1;
    while (elegidas.length < objetivo && resto.length) {
      const g = orden.find((x) => !cubiertos.has(x) && resto.some((c) => c.g === x));
      let k = 0;
      let mejor = -Infinity;
      resto.forEach((c, j) => {
        if (g !== undefined && c.g !== g) return;
        const v = valorMMR(c, elegidas);
        if (v > mejor) {
          mejor = v;
          k = j;
        }
      });
      const c = resto.splice(k, 1)[0];
      const antes = elegidas.length;
      elegirUna(c);
      if (g !== undefined && elegidas.length > antes) cubiertos.add(g);
    }
    return elegidas.slice(1);

    function elegirUna(c) {
      const ant = c.i > 0 ? frases[c.i - 1] : null;
      const anteriorCandidata = ant && candidatas.includes(ant);
      if ((necesitaAnterior(c.s) || REMITE.test(c.s)) && !(ant && dentro.has(ant.i))) {
        // Con la anterior si caben las dos; si no, fuera
        if (anteriorCandidata && elegidas.length + 2 <= maximo) {
          meter(ant);
          meter(c);
          const r = resto.indexOf(ant);
          if (r >= 0) resto.splice(r, 1);
        }
        return;
      }
      if (ANAFORA.test(c.s) && ant && !dentro.has(ant.i) && anteriorCandidata && elegidas.length + 2 <= maximo) {
        meter(ant);
        const r = resto.indexOf(ant);
        if (r >= 0) resto.splice(r, 1);
      }
      meter(c);
    }
  }

  // entrada: array de párrafos o texto con un párrafo por línea
  // opciones: { perfil: 'lectura' | 'dislexia' | 'tdah', max? }
  // → { idea, puntos: [texto], datos: [texto], origen: { idea, puntos: [nº de párrafo] }, perfil, corto }
  function resumir(entrada, opciones = {}) {
    const perfil = perfilDe(opciones);
    const parrafos = parrafosDe(entrada);
    const frases = [];
    parrafos.forEach((p, k) => {
      if (!p.t) return;
      for (const s of N().frases(p.t)) frases.push({ s, p: k, i: frases.length, lista: p.lista });
    });
    const vacio = { idea: '', puntos: [], datos: [], origen: { idea: null, puntos: [] }, perfil: perfil.id, corto: true };
    if (!frases.length) return vacio;

    const n = opciones.max ? Math.min(opciones.max, perfil.max) : cuantosPuntos(perfil, frases.length);
    // Tan pocas frases que el resumen sería casi el texto: mejor leerlo entero
    if (frases.length <= n + 1) return vacio;

    puntuar(frases, perfil);
    // (0.4.8) Lo mismo contando solo las frases que no son rótulos («Artículo 1.», «Objeto de la ley.»,
    // «…tiene por objeto:»): un texto de 3 frases reales y 3 rótulos también es corto
    if (frases.filter((f) => !esRotulo(f)).length <= n + 1) return vacio;
    const aptas = (tope) => frases.filter((f) => f.palabras <= tope && !/\?[»"”]?$/u.test(f.s) && !enMayusculas(f.s) && !esRotulo(f));
    let candidatas = aptas(C().techo);
    if (!candidatas.length) return { ...vacio, corto: false };
    const repartir = agrupar(frases, parrafos) >= 2;
    const idea = elegirIdea(candidatas);
    let puntos = elegir(frases, candidatas, n, perfil.max, idea, repartir);
    // (0.4.8) Si con el techo salen menos puntos que el mínimo del perfil (el resto son frases muy
    // largas), los puntos se vuelven a elegir con el techo ampliado. La idea no cambia.
    const ampliado = C().techoAmpliado || 0;
    if (puntos.length < perfil.min && ampliado > C().techo) {
      candidatas = aptas(ampliado);
      puntos = elegir(frases, candidatas, n, perfil.max, idea, repartir);
    }
    puntos.sort((a, b) => a.i - b.i);

    const textoIdea = paraMostrar(idea.c);
    const textosPuntos = puntos.map((f) => paraMostrar(f.c));
    const todo = parrafos.map((p) => p.t).join('\n');
    const cob = M().cobertura(todo, [textoIdea, ...textosPuntos].join(' '));
    // Datos importantes: primero lo que la compresión quitó de las frases elegidas, después los datos
    // que no están en la idea ni en los puntos, y después el resto (sin repetir)
    const vistos = new Set();
    const datos = [...[idea, ...puntos].flatMap((f) => f.quitados), ...cob.faltan, ...M().entidades(todo)]
      .filter((d) => {
        const k = d.toLowerCase();
        if (!d || [...vistos].some((v) => v.includes(k))) return false; // «1997» ya va en «14-3-1997»
        vistos.add(k);
        return true;
      })
      .slice(0, 12);
    return {
      idea: textoIdea,
      puntos: textosPuntos,
      datos,
      origen: { idea: idea.p, puntos: puntos.map((f) => f.p) },
      perfil: perfil.id,
      corto: false,
      // menos puntos de los que pide el perfil: el resto de frases pasa del techo de palabras
      incompleto: puntos.length < n
    };
  }

  // ================================================================ RESUMEN COMPLETO (0.4.9)
  // Para leer «todas las ideas» en una ventana aparte. Sigue siendo EXTRACTIVO: solo frases copiadas
  // del original (con los borrados seguros de comprimir()), nunca palabras nuevas.
  //  1. «De qué trata»: la misma idea que el resumen corto.
  //  2. Por cada apartado principal (≥ minFrases frases), un párrafo con 1-3 de sus frases, en el
  //     orden original. Presupuesto: proporcion × frases del apartado (mín. 1, máx. maxPorApartado) y
  //     maxTotal en todo el resumen (si sobra, se quita a los apartados de menos peso).
  //  3. Dentro del apartado, la frase vale: su valor en el motor + bonus si abre un párrafo (frase
  //     temática) + bonus si comparte nombres o raíces con la anterior elegida del apartado
  //     (continuidad, como la «entity grid» de Barzilay y Lapata, 2008) − parecido con lo ya elegido
  //     en todo el resumen (MMR).
  //  4. Una frase que empieza por anáfora («Su…», «Este…», «Él…») o por un conector que necesita la
  //     anterior entra junto con su anterior del mismo párrafo (cuentan como 2) o no entra. El
  //     conector inicial que sobra fuera de contexto (QUITABLES) se quita, salvo si la frase va pegada
  //     a su anterior.
  // → { corto, idea, origenIdea, minutos: { original, resumen }, palabras: { original, resumen },
  //     apartados: [{ titulo, nivel, apartado, p, texto, frases: [{ texto, p }] }], datos }
  const COMPLETO = { proporcion: 0.15, minFrases: 3, maxPorApartado: 3, maxTotal: 40, ppm: 200, bonusTematica: 0.15, bonusContinuidad: 0.1, lambda: 0.7, maxDatos: 12, minRepeticiones: 2, minFrasesTexto: 12, introduccion: 'Introducción' };
  const CC = () => ({ ...COMPLETO, ...(C().completo || {}) });

  function resumirCompleto(entrada, opciones = {}) {
    const cfg = CC();
    const perfil = perfilDe(opciones);
    const parrafos = parrafosDe(entrada);
    const titulos = opciones.apartados || parrafos.titulos || [];
    const frases = [];
    parrafos.forEach((p, k) => {
      if (!p.t) return;
      N().frases(p.t).forEach((s, j) => frases.push({ s, p: k, i: frases.length, lista: p.lista, primera: j === 0 }));
    });
    const palabrasOriginal = frases.reduce((a, f) => a + contarPalabras(f.s), 0);
    // motivo: «corto» (el texto ya es corto: se lee entero) o «pocas» (con menos de minFrasesTexto
    // frases, el completo sería la idea y una frase: el resumen corto ya lo recoge)
    const vacio = { corto: true, motivo: 'corto', idea: '', origenIdea: null, minutos: { original: 0, resumen: 0 }, palabras: { original: palabrasOriginal, resumen: 0 }, apartados: [], datos: [], perfil: perfil.id };
    if (!frases.length) return vacio;
    // La idea, la del resumen corto (y si el texto ya es corto, también lo es para el completo)
    const corto = resumir(entrada, opciones);
    if (corto.corto) return vacio;
    if (frases.length < cfg.minFrasesTexto) return { ...vacio, motivo: 'pocas' };
    puntuar(frases, perfil);
    const ideaF = frases.find((f) => paraMostrar(f.c) === corto.idea) || null;

    // Grupos: los apartados (lo de antes del primer título, «Introducción»); sin títulos, bloques de
    // párrafos seguidos (los mismos que el resumen corto: agrupar), que se muestran sin título
    const conTitulos = new Set(frases.map((f) => parrafos[f.p].apartado ?? 'intro')).size >= 2;
    agrupar(frases, parrafos);
    const grupos = [];
    for (const f of frases) {
      let g = grupos.find((x) => x.g === f.g);
      if (!g) {
        const t = conTitulos && f.g >= 0 && titulos[f.g] ? titulos[f.g] : null;
        g = { g: f.g, titulo: t ? t.titulo : conTitulos ? cfg.introduccion : '', nivel: t ? t.nivel : 2, frases: [], p: f.p };
        grupos.push(g);
      }
      g.frases.push(f);
    }
    // Fuera también la primera persona sin comillas: es una cita cuyo autor está en otra frase
    // («En ese momento era muy joven, me dejé llevar…» en Wikipedia)
    const PRIMERA = /(^|[^\p{L}])(yo|me|mí|mi|mis|conmigo|nos|nosotros|nosotras|nuestro|nuestra|nuestros|nuestras)(?=[^\p{L}]|$)/iu;
    const citaSuelta = (s) => !/[«"“]/u.test(s) && PRIMERA.test(s);
    // …y las comillas sin cerrar (la cita sigue en otra frase)
    const cuenta = (s, re) => (s.match(re) || []).length;
    const comillasAbiertas = (s) => cuenta(s, /«/gu) !== cuenta(s, /»/gu) || cuenta(s, /“/gu) !== cuenta(s, /”/gu) || cuenta(s, /"/gu) % 2 === 1;
    const apta = (f, tope) => f !== ideaF && f.palabras <= tope && !/\?[»"”]?$/u.test(f.s) && !enMayusculas(f.s) && !esRotulo(f) && !citaSuelta(f.s) && !comillasAbiertas(f.s);
    const principales = grupos.filter((g) => g.frases.length >= cfg.minFrases);
    // (0.4.11) En una noticia (texto con menos de noticia.palabras) cada apartado da más frases: con una
    // sola, el completo salía igual de corto que el resumen corto (hallazgo H6 de la evaluación).
    const nt = cfg.noticia && palabrasOriginal < cfg.noticia.palabras ? cfg.noticia : null;
    const { proporcion, minPorApartado = 1, maxPorApartado } = nt || cfg;
    for (const g of principales) {
      g.cupo = Math.min(maxPorApartado, Math.max(minPorApartado, Math.round(g.frases.length * proporcion)));
      g.peso = g.frases.reduce((a, f) => a + Math.max(0, f.base), 0);
    }
    // Tope total: se quita primero a los apartados de menos peso (hasta 1; después, el apartado entero)
    let total = principales.reduce((a, g) => a + g.cupo, 0);
    const porPeso = [...principales].sort((a, b) => a.peso - b.peso);
    for (const g of porPeso) {
      while (total > cfg.maxTotal && g.cupo > 1) {
        g.cupo--;
        total--;
      }
    }
    for (const g of porPeso) {
      if (total <= cfg.maxTotal) break;
      total -= g.cupo;
      g.cupo = 0;
    }

    const elegidas = ideaF ? [ideaF] : [];
    const dentro = new Set(elegidas.map((f) => f.i));
    const ents = (f) => (f.ents = f.ents || new Set(M().entidades(f.s).map((e) => e.toLowerCase())));
    const comparte = (a, b) => [...ents(a)].some((e) => ents(b).has(e)) || M().coseno(a.bolsa, b.bolsa) >= 0.2;
    const mismoParrafoAnterior = (f) => (f.i > 0 && frases[f.i - 1].p === f.p ? frases[f.i - 1] : null);
    const dependiente = (f) => ANAFORA.test(f.s) || necesitaAnterior(f.s);

    for (const g of principales) {
      if (!g.cupo) continue;
      g.elegidas = [];
      const tope = nt || g.frases.some((f) => apta(f, C().techo)) ? C().techo : C().techoAmpliado || C().techo;
      llenar(g, g.frases.filter((f) => apta(f, tope)));
      // (0.4.11) Noticias: segunda vuelta con frases de hasta techoAmpliado palabras, solo si el apartado
      // se queda vacío (entonces, una sola) o, en los perfiles de noticia.completarCupo, si no ha
      // llenado su cupo
      if (nt && !nt.completarCupo.includes(perfil.id)) g.cupo = g.elegidas.length || 1;
      if (nt && g.elegidas.length < g.cupo)
        llenar(g, g.frases.filter((f) => !dentro.has(f.i) && f.palabras > tope && apta(f, C().techoAmpliado || C().techo)));
      g.elegidas.sort((a, b) => a.i - b.i);
    }

    // (0.4.11) Noticias: el resumen no pasa de noticia.maxParte del texto. Se quita la frase de menos
    // valor de un apartado con 2 o más, nunca la anterior de una que depende de ella.
    if (nt) {
      const largo = () => contarPalabras(corto.idea) + principales.reduce((a, g) => a + (g.elegidas || []).reduce((n, f) => n + contarPalabras(f.c), 0), 0);
      while (largo() > nt.maxParte * palabrasOriginal) {
        const sobran = principales
          .filter((g) => g.elegidas && g.elegidas.length > 1)
          .flatMap((g) => g.elegidas.filter((f, j) => !(g.elegidas[j + 1] && g.elegidas[j + 1].i === f.i + 1 && dependiente(g.elegidas[j + 1]))).map((f) => ({ g, f })))
          .sort((a, b) => a.f.base - b.f.base);
        if (!sobran.length) break;
        const { g, f } = sobran[0];
        g.elegidas.splice(g.elegidas.indexOf(f), 1);
        elegidas.splice(elegidas.indexOf(f), 1);
      }
    }

    // Elige frases de «cand» para el apartado hasta llenar su cupo
    function llenar(g, cand) {
      while (g.elegidas.length < g.cupo && cand.length) {
        const ultima = g.elegidas[g.elegidas.length - 1];
        let k = -1;
        let mejor = -Infinity;
        cand.forEach((f, j) => {
          const red = elegidas.length ? Math.max(...elegidas.map((e) => M().coseno(f.bolsa, e.bolsa))) : 0;
          const v = f.base + (f.primera ? cfg.bonusTematica : 0) + (ultima && comparte(f, ultima) ? cfg.bonusContinuidad : 0);
          const valor = cfg.lambda * v - (1 - cfg.lambda) * red;
          if (valor > mejor) {
            mejor = valor;
            k = j;
          }
        });
        const f = cand.splice(k, 1)[0];
        const ant = mismoParrafoAnterior(f);
        const meter = (x) => {
          g.elegidas.push(x);
          elegidas.push(x);
          dentro.add(x.i);
          const r = cand.indexOf(x);
          if (r >= 0) cand.splice(r, 1);
        };
        if (dependiente(f) && !(ant && dentro.has(ant.i) && g.elegidas.includes(ant))) {
          // con su anterior del mismo párrafo (que se entienda sola) si caben las dos; si no, fuera
          if (ant && ant !== ideaF && !dentro.has(ant.i) && !dependiente(ant) && apta(ant, C().techoAmpliado || C().techo) && g.elegidas.length + 2 <= g.cupo + 1) {
            meter(ant);
            meter(f);
          }
          continue;
        }
        meter(f);
      }
    }

    // Texto de cada apartado: sus frases en el orden original. Una frase pegada a su anterior elegida
    // conserva su conector; las demás, sin el conector que sobra (paraMostrar).
    const mostrar = (f, g) => {
      const ant = mismoParrafoAnterior(f);
      if (ant && g.elegidas.includes(ant)) {
        let t = f.c;
        if (!/[.!?…»"”)]$/u.test(t)) t += '.';
        return t;
      }
      return paraMostrar(f.c);
    };
    const apartados = principales
      .filter((g) => g.elegidas && g.elegidas.length)
      .map((g) => {
        const fs = g.elegidas.map((f) => ({ texto: mostrar(f, g), p: f.p }));
        return { titulo: g.titulo, nivel: g.nivel, apartado: g.g, p: g.p, texto: fs.map((x) => x.texto).join(' '), frases: fs };
      });
    const idea = corto.idea;
    const palabrasResumen = contarPalabras(idea) + apartados.reduce((a, x) => a + contarPalabras(x.texto), 0);
    const todo = parrafos.map((p) => p.t).join('\n');
    const salida = [idea, ...apartados.map((a) => a.texto)].join(' ');
    const cob = M().cobertura(todo, salida);
    // Datos importantes: lo que la compresión quitó de las frases elegidas y, de los demás, solo los
    // que se repiten en el texto (≥ minRepeticiones veces), de más a menos repetidos
    const vistos = new Set();
    const bajo = todo.toLowerCase();
    const veces = (k) => bajo.split(k).length - 1;
    const nuevo = (d) => {
      const k = d.toLowerCase();
      if (!d || [...vistos].some((v) => v.includes(k)) || salida.toLowerCase().includes(k)) return false;
      vistos.add(k);
      return true;
    };
    const quitados = elegidas.flatMap((f) => f.quitados || []).filter(nuevo);
    // (sin restos de nombres: «FC», «SC» o «Standard» si también está «Standard Lieja»)
    const candidatos = [...new Set([...cob.faltan, ...M().entidades(todo)])].filter((d) => /\d/.test(d) || d.length >= 4);
    const palabraEn = (corto, largo) => corto !== largo && largo.length > corto.length && largo.toLowerCase().includes(corto.toLowerCase()) && new RegExp(`(^|[^\\p{L}])${corto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=[^\\p{L}]|$)`, 'iu').test(largo);
    const repetidos = candidatos
      .filter((d) => !candidatos.some((o) => palabraEn(d, o)))
      .map((d, n) => ({ d, n, v: veces(d.toLowerCase()) }))
      .filter((x) => x.v >= cfg.minRepeticiones)
      .sort((a, b) => b.v - a.v || a.n - b.n)
      .map((x) => x.d)
      .filter(nuevo);
    const datos = [...quitados, ...repetidos].slice(0, cfg.maxDatos);
    const min = (n) => Math.max(1, Math.round(n / cfg.ppm));
    return {
      corto: false,
      idea,
      origenIdea: corto.origen.idea,
      minutos: { original: min(palabrasOriginal), resumen: min(palabrasResumen) },
      palabras: { original: palabrasOriginal, resumen: palabrasResumen },
      apartados,
      datos,
      perfil: perfil.id
    };
  }

  globalThis.ClyarResumen = { resumir, resumirCompleto, comprimir, cuantosPuntos, necesitaAnterior, paraMostrar };
})();
