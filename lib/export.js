// CLYAR - genera un archivo .html independiente con un resumen guardado
(function () {
  'use strict';

  const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function exportarHTML(e) {
    const fecha = new Date(e.fecha).toLocaleString('es-ES');
    const puntos = (e.resumen || []).map((p) => `<li>${esc(p)}</li>`).join('');
    const datos = (e.datos || []).map((d) => `<span>${esc(d)}</span>`).join(' ');
    const parrafos = (e.parrafos || []).map((p) => `<p>${esc(p.adaptado || p.original)}</p>`).join('\n');
    // (0.4.9) resumen completo: un párrafo por apartado, con su título
    const apartados = (e.apartados || []).map((a) => `${a.titulo ? `<h3>${esc(a.titulo)}</h3>` : ''}<p>${esc(a.texto)}</p>`).join('\n');
    return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(e.title)} - Resumen CLYAR</title>
<style>
body{font:18px/1.7 Verdana,Arial,sans-serif;color:#0f172a;background:#f8fafc;margin:0;padding:24px}
main{max-width:760px;margin:auto;background:#fff;padding:28px;border-radius:14px;border:1px solid #e2e8f0}
h1{font-size:26px;line-height:1.3}.meta{color:#475569;font-size:14px}
.idea{background:#eef2ff;border:1px solid #c7d2fe;border-radius:12px;padding:14px 18px;margin:18px 0}
.idea b{color:#1e3a8a;display:block;font-size:14px}
h2{font-size:18px;color:#1e3a8a;margin-top:28px}
.datos span{display:inline-block;margin:2px;padding:2px 10px;border-radius:999px;background:#eef2ff;color:#1e3a8a;font-size:15px}
</style></head><body><main>
<h1>${esc(e.title)}</h1>
<p class="meta">${e.source === 'archivo' ? 'Archivo' : `Página: <a href="${esc(e.url)}">${esc(e.url)}</a>`} · Guardado el ${esc(fecha)} · Generado por CLYAR en tu equipo</p>
${e.idea ? `<div class="idea"><b>💡 Idea clave</b>${esc(e.idea)}</div>` : ''}
${puntos ? `<h2>Resumen</h2><ul>${puntos}</ul>` : ''}
${apartados ? `<h2>Resumen completo</h2>${e.minutos && e.minutos.original > e.minutos.resumen ? `<p class="meta">Lectura de ${esc(e.minutos.resumen)} min en lugar de ${esc(e.minutos.original)} min</p>` : ''}\n${apartados}` : ''}
${datos ? `<h2>Datos importantes</h2><p class="datos">${datos}</p>` : ''}
${parrafos || !apartados ? `<h2>Texto en Lectura Fácil</h2>\n${parrafos}` : ''}
</main></body></html>`;
  }

  globalThis.ClyarExport = { exportarHTML, esc };
})();
