// CLYAR - visor de resúmenes (Tareas 2, 4 y 8)
(async () => {
  'use strict';
  const { esc, exportarHTML } = ClyarExport;
  const params = new URLSearchParams(location.search);
  let modo = params.get('mode') === 'comparar' ? 'comparar' : 'resumen';
  const main = document.getElementById('main');

  // Aplica las preferencias del usuario al contenido generado (Req. 14)
  const aj = await ClyarStorage.leerAjustes();
  const r = document.documentElement.style;
  if (aj.typo.enabled) {
    const fuentes = {
      atkinson: "'Clyar Atkinson', Verdana, sans-serif",
      opendyslexic: "'Clyar OpenDyslexic', 'Comic Sans MS', sans-serif",
      verdana: 'Verdana, sans-serif',
      arial: 'Arial, sans-serif'
    };
    if (fuentes[aj.typo.font]) r.setProperty('--fuente', fuentes[aj.typo.font]);
    r.setProperty('--tam', `${(18 * aj.typo.size) / 100}px`);
    r.setProperty('--lh', aj.typo.lineHeight);
    if (aj.typo.spacing) r.setProperty('--ls', '0.06em');
  }
  if (aj.contrast.enabled) {
    r.setProperty('--bg', aj.contrast.bg);
    r.setProperty('--papel', aj.contrast.bg);
    r.setProperty('--fg', aj.contrast.fg);
    r.setProperty('--fg2', aj.contrast.fg);
    r.setProperty('--link', aj.contrast.link);
    r.setProperty('--borde', aj.contrast.fg);
    if (luminosidad(aj.contrast.bg) < 0.4) document.getElementById('marca').src = '../img/logo-oscuro.png';
  }

  function luminosidad(hex) {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  const e = await ClyarStorage.leerEntrada(params.get('id'));
  if (!e) {
    main.innerHTML = '<div class="error">No se ha encontrado este resumen. Puede que se haya borrado del historial.</div>';
    document.querySelector('.acciones').hidden = true;
    return;
  }
  document.title = `${e.title} · CLYAR`;

  const cabecera = () => `
    <h1>${esc(e.title)}</h1>
    <p class="meta">${e.source === 'archivo' ? '📄 Archivo subido' : `🌐 <a href="${esc(e.url)}" target="_blank" rel="noopener">${esc(e.url)}</a>`}
      · ${esc(new Date(e.fecha).toLocaleString('es-ES'))}
      · <span class="etiqueta">${e.motor === 'ia' ? 'IA de Chrome' : 'Modo demo'}</span></p>`;

  function pintar() {
    document.getElementById('ver-resumen').setAttribute('aria-pressed', String(modo === 'resumen'));
    document.getElementById('ver-comparar').setAttribute('aria-pressed', String(modo === 'comparar'));
    main.classList.toggle('ancho', modo === 'comparar');

    if (modo === 'resumen') {
      main.innerHTML = `<article class="papel">${cabecera()}
        ${e.idea ? `<div class="idea"><span aria-hidden="true">💡</span><div><b>Idea clave (Lectura Fácil)</b>${esc(e.idea)}</div></div>` : ''}
        ${e.resumen && e.resumen.length ? `<h2>Resumen en puntos</h2><ul>${e.resumen.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
        ${e.datos && e.datos.length ? `<h2>Datos importantes</h2><div class="datos">${e.datos.map((d) => `<span>${esc(d)}</span>`).join('')}</div>` : ''}
        <h2>Texto en Lectura Fácil</h2>
        ${e.parrafos.map((p) => `<p>${esc(p.adaptado || p.original)}</p>`).join('')}
      </article>`;
    } else {
      const filas = e.parrafos
        .map(
          (p) => `<div class="celda o">${esc(p.original)}</div>
                  <div class="celda a">${p.adaptado ? esc(p.adaptado) : '<span class="sin">(Párrafo no adaptado: el documento es muy largo)</span>'}</div>`
        )
        .join('');
      main.innerHTML = `<div class="papel">${cabecera()}
        <div class="comparar" role="table" aria-label="Comparación entre texto original y adaptado">
          <div class="cab o">Texto original</div><div class="cab a">Adaptado · Lectura Fácil</div>
          ${filas}
        </div></div>`;
    }
  }

  document.getElementById('ver-resumen').onclick = () => ((modo = 'resumen'), pintar());
  document.getElementById('ver-comparar').onclick = () => ((modo = 'comparar'), pintar());
  document.getElementById('imprimir').onclick = () => print();
  document.getElementById('descargar').onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([exportarHTML(e)], { type: 'text/html' }));
    a.download = `CLYAR - ${e.title.replace(/[\\/:*?"<>|]+/g, '').slice(0, 60)}.html`;
    a.click();
  };
  let hablando = false;
  document.getElementById('escuchar').onclick = (ev) => {
    speechSynthesis.cancel();
    hablando = !hablando;
    ev.target.textContent = hablando ? '■ Parar' : '🔊 Escuchar';
    if (!hablando) return;
    const texto = [e.idea, ...(e.resumen || []), ...e.parrafos.map((p) => p.adaptado || p.original)].filter(Boolean).join(' ');
    const frases = ClyarMock.frases(texto);
    frases.forEach((f, i) => {
      const u = new SpeechSynthesisUtterance(f);
      u.lang = 'es-ES';
      u.rate = aj.voice.rate;
      if (i === frases.length - 1) u.onend = () => ((hablando = false), (ev.target.textContent = '🔊 Escuchar'));
      speechSynthesis.speak(u);
    });
  };

  pintar();
})();
