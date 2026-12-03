#!/usr/bin/env node
// Sirve el proyecto por HTTP local para la prueba de usabilidad (sin instalar nada, solo Node).
//   node usabilidad/servir.js            → http://localhost:8080/demo/usabilidad/
//   node usabilidad/servir.js 8090       → otro puerto
// Solo escucha en este ordenador (127.0.0.1), solo lectura, sin registros de visitas.
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');

const RAIZ = path.resolve(__dirname, '..');
const PUERTO = Number(process.argv[2]) || 8080;
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.json': 'application/json; charset=utf-8' };

http
  .createServer((pet, res) => {
    let ruta;
    try {
      ruta = decodeURIComponent(new URL(pet.url, 'http://localhost').pathname);
    } catch (e) {
      res.writeHead(400);
      return res.end();
    }
    let archivo = path.join(RAIZ, path.normalize(ruta));
    if (!archivo.startsWith(RAIZ) || pet.method !== 'GET' || /[\\/]\.git([\\/]|$)/.test(archivo)) {
      res.writeHead(403);
      return res.end();
    }
    if (fs.existsSync(archivo) && fs.statSync(archivo).isDirectory()) {
      if (!ruta.endsWith('/')) {
        res.writeHead(301, { Location: ruta + '/' });
        return res.end();
      }
      archivo = path.join(archivo, 'index.html');
    }
    if (!fs.existsSync(archivo)) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('No existe');
    }
    res.writeHead(200, { 'Content-Type': TIPOS[path.extname(archivo).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    fs.createReadStream(archivo).pipe(res);
  })
  .listen(PUERTO, '127.0.0.1', () => {
    console.log(`Escenarios de usabilidad en http://localhost:${PUERTO}/demo/usabilidad/`);
    console.log('Para pararlo: Ctrl+C');
  });
