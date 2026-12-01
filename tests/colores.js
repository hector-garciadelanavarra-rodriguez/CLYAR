// CLYAR - pruebas del ajuste de colores por contraste (lib/colores.js).
// Uso: node tests/colores.js   (sale con código 1 si alguna falla)
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ctx = {};
ctx.globalThis = ctx;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'lib/colores.js'), 'utf8'), ctx);
const K = ctx.ClyarColores;

let ok = 0;
let mal = 0;
function prueba(nombre, fn) {
  try {
    fn();
    ok++;
    console.log(`✓ ${nombre}`);
  } catch (e) {
    mal++;
    console.log(`✗ ${nombre}: ${e.message}`);
  }
}
const cierto = (c, msg) => {
  if (!c) throw new Error(msg);
};
const TOL_MATIZ = 3; // grados OKLCH
const matiz = (c) => K.oklch(c)[2];

prueba('rojo oscuro sobre fondo oscuro: se aclara hasta 4,5:1 y conserva el matiz', () => {
  const r = K.ajustar('#8b0000', '#0f172a', 4.5);
  cierto(r.cambio === 'luminosidad', `cambio = ${r.cambio}`);
  cierto(r.contraste >= 4.5, `contraste ${r.contraste}`);
  cierto(K.difMatiz(matiz(r.color), matiz('#8b0000')) <= TOL_MATIZ, `matiz ${matiz(r.color)} vs ${matiz('#8b0000')}`);
  cierto(K.oklch(r.color)[0] > K.oklch('#8b0000')[0], 'debería ser más claro');
});

prueba('rojo de Marca (#e20a16) sobre el tema oscuro: se aclara lo justo', () => {
  const r = K.ajustar('#e20a16', '#0f172a', 4.5);
  cierto(r.contraste >= 4.5 && r.contraste < 4.8, `contraste ${r.contraste} (debe quedarse cerca del mínimo)`);
  cierto(K.difMatiz(matiz(r.color), matiz('#e20a16')) <= TOL_MATIZ, 'matiz cambiado');
});

prueba('rojo claro sobre fondo claro: se oscurece y conserva el matiz', () => {
  const r = K.ajustar('#ff4d5e', '#ffffff', 4.5);
  cierto(r.cambio === 'luminosidad' && r.contraste >= 4.5, `${r.cambio} ${r.contraste}`);
  cierto(K.oklch(r.color)[0] < K.oklch('#ff4d5e')[0], 'debería ser más oscuro');
  cierto(K.difMatiz(matiz(r.color), matiz('#ff4d5e')) <= TOL_MATIZ, 'matiz cambiado');
});

prueba('colores que ya cumplen no cambian (ni un bit)', () => {
  for (const [c, f, m] of [['#c00000', '#ffffff', 4.5], ['#facc15', '#0f172a', 4.5], ['#e20a16', '#0f172a', 3], ['#0465c8', '#ffffff', 4.5]]) {
    const r = K.ajustar(c, f, m);
    cierto(r.cambio === 'ninguno' && r.color === c, `${c} sobre ${f}: ${r.cambio} ${r.color}`);
  }
});

prueba('umbral 3:1 (texto grande, iconos y bordes) pide menos cambio que 4,5:1', () => {
  const a = K.ajustar('#8b0000', '#0f172a', 3);
  const b = K.ajustar('#8b0000', '#0f172a', 4.5);
  cierto(a.contraste >= 3 && K.oklch(a.color)[0] < K.oklch(b.color)[0], `${a.color} vs ${b.color}`);
});

prueba('fondo gris medio inalcanzable: se sustituye por el acento', () => {
  const r = K.ajustar('#e20a16', '#777777', 7, { acento: '#000000' });
  cierto(r.cambio === 'acento' || r.cambio === 'extremo', `cambio = ${r.cambio}`);
  cierto(r.contraste >= 4.5, `contraste ${r.contraste}`);
});

prueba('colores con significado: nunca cambian de matiz ni pasan al acento', () => {
  for (const [c, tipo] of [['#dc2626', 'error'], ['#16a34a', 'correcto'], ['#d97706', 'aviso']]) {
    for (const f of ['#0f172a', '#ffffff', '#1a1a2e']) {
      const r = K.ajustar(c, f, 4.5, { tipo, acento: '#facc15' });
      cierto(r.cambio !== 'acento', `${c} sobre ${f} → acento`);
      cierto(r.contraste >= 4.5, `${c} sobre ${f}: ${r.contraste}`);
      if (r.cambio === 'luminosidad') cierto(K.difMatiz(matiz(r.color), matiz(c)) <= 6, `${c} sobre ${f}: matiz ${matiz(r.color)} vs ${matiz(c)}`);
    }
  }
});

prueba('daltonismo: error, aviso y correcto quedan en bandas de luminosidad distintas', () => {
  const tema = 'deuteranopia';
  const bg = '#1a1a2e';
  const e = K.ajustar('#dc2626', bg, 4.5, { tipo: 'error', tema });
  const v = K.ajustar('#16a34a', bg, 4.5, { tipo: 'correcto', tema });
  cierto(v.contraste - e.contraste > 4, `error ${e.contraste.toFixed(2)} y correcto ${v.contraste.toFixed(2)} demasiado parecidos`);
  const d = K.distancia(K.simular(e.color, tema), K.simular(v.color, tema));
  cierto(d >= 0.1, `ΔE simulado ${d.toFixed(3)}`);
});

prueba('tipoSemantico: el matiz solo no basta; hace falta una pista en el HTML', () => {
  cierto(K.tipoSemantico('logo marca rojo', '#e20a16') === null, 'rojo de marca tomado por error');
  cierto(K.tipoSemantico('form-error', '#dc2626') === 'error', 'error no detectado');
  cierto(K.tipoSemantico('role=alert', '#b91c1c') === 'error', 'role=alert no detectado');
  cierto(K.tipoSemantico('msg ok', '#16a34a') === 'correcto', 'correcto no detectado');
  cierto(K.tipoSemantico('msg ok', '#dc2626') === null, 'rojo con pista de correcto');
  cierto(K.tipoSemantico('aviso', '#d97706') === 'aviso', 'aviso no detectado');
  cierto(K.tipoSemantico('error', '#777777') === null, 'gris tomado por color con significado');
});

prueba('leer(): rgb, rgba, hex corto y valores que no se pueden ajustar', () => {
  cierto(K.leer('rgb(226, 10, 22)').rgb.join() === '226,10,22', 'rgb()');
  cierto(K.leer('rgba(0, 0, 0, 0.5)').a === 0.5, 'rgba()');
  cierto(K.leer('#f00').rgb.join() === '255,0,0', 'hex corto');
  cierto(K.leer('linear-gradient(red, blue)') === null, 'degradado');
  cierto(K.leer('var(--rojo)') === null, 'variable sin resolver');
  cierto(K.leer('url("#paint0")') === null, 'relleno SVG con url()');
});

prueba('esCromatico: los grises y negros no cuentan como color de marca', () => {
  cierto(!K.esCromatico('#333333') && !K.esCromatico('#010101') && !K.esCromatico('#f1f5f9'), 'gris tomado por cromático');
  cierto(K.esCromatico('#e20a16') && K.esCromatico('#0465c8') && K.esCromatico('#16a34a'), 'color no reconocido');
});

prueba('memoria: la misma pareja devuelve el mismo objeto y tiene tope', () => {
  K.vaciarMemoria();
  const a = K.ajustar('#8b0000', '#0f172a', 4.5);
  const b = K.ajustar('#8b0000', '#0f172a', 4.5);
  cierto(a === b, 'no reutiliza');
  for (let i = 0; i < 700; i++) K.ajustar(`#${(i * 9973).toString(16).padStart(6, '0').slice(0, 6)}`, '#0f172a', 4.5);
  cierto(K.tamMemoria() <= 500, `memoria ${K.tamMemoria()}`);
});

prueba('ajustarVarios: cumple frente a todos los fondos', () => {
  const r = K.ajustarVarios('#3355aa', ['#222222', '#2c2c2c'], 4.5);
  cierto(['#222222', '#2c2c2c'].every((f) => K.contraste(r.color, f) >= 4.5), r.color);
  cierto(K.difMatiz(matiz(r.color), matiz('#3355aa')) <= TOL_MATIZ, 'matiz cambiado');
});

console.log(`\n${ok} pruebas correctas, ${mal} fallidas`);
process.exit(mal ? 1 : 0);
