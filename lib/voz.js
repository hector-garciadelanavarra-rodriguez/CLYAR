// CLYAR - lectura en voz alta solo con voces locales.
// Una voz «local» (localService: true) la genera el propio ordenador; las demás (por ejemplo las
// de Google en Chrome) mandan el texto a un servidor. CLYAR solo usa las locales, para que el texto
// no salga del equipo. Si no hay ninguna en español, no habla y lo dice.
// La usan la página (content.js), el panel y el visor.
(function () {
  'use strict';

  const MENSAJE_SIN_VOZ =
    'No hay ninguna voz en español instalada en este ordenador. CLYAR solo usa voces locales, para que el texto no salga de tu equipo. ' +
    'Puedes instalar una en Configuración de Windows → Hora e idioma → Voz.';

  // Primero es-ES; si no, cualquier otra voz en español. Solo voces locales.
  function elegir(voces) {
    const locales = (voces || []).filter((v) => v && v.localService === true);
    const lang = (v) => String(v.lang || '').replace('_', '-').toLowerCase();
    return locales.find((v) => lang(v) === 'es-es') || locales.find((v) => lang(v) === 'es' || lang(v).startsWith('es-')) || null;
  }

  // Chrome carga la lista de voces tarde: se espera a voiceschanged como mucho «ms»
  async function voces(sintesis = globalThis.speechSynthesis, ms = 1000) {
    const ya = sintesis.getVoices();
    if (ya.length) return ya;
    await new Promise((r) => {
      const t = setTimeout(r, ms);
      sintesis.addEventListener(
        'voiceschanged',
        () => {
          clearTimeout(t);
          r();
        },
        { once: true }
      );
    });
    return sintesis.getVoices();
  }

  const vozLocal = async (sintesis) => elegir(await voces(sintesis));

  // Lee las frases en orden con la voz local. Devuelve { ok: true } o { ok: false, error }.
  // opciones: { rate, alEmpezar(i), alTerminar() }
  async function hablar(frases, opciones = {}, sintesis = globalThis.speechSynthesis) {
    sintesis.cancel();
    const voz = await vozLocal(sintesis);
    if (!voz) return { ok: false, error: MENSAJE_SIN_VOZ };
    const lista = frases.filter((f) => f && String(f).trim());
    lista.forEach((f, i) => {
      const u = new SpeechSynthesisUtterance(f);
      u.voice = voz; // siempre explícita: así Chrome no elige una voz remota por su cuenta
      u.lang = voz.lang;
      u.rate = opciones.rate || 0.9;
      if (opciones.alEmpezar) u.onstart = () => opciones.alEmpezar(i);
      if (opciones.alTerminar && i === lista.length - 1) u.onend = () => opciones.alTerminar();
      sintesis.speak(u);
    });
    return { ok: true };
  }

  globalThis.ClyarVoz = { elegir, voces, vozLocal, hablar, MENSAJE_SIN_VOZ };
})();
