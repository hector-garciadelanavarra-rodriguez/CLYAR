// CLYAR - selectores de anuncios por sitio (como "sitio##selector" en EasyList, pero lista propia).
// Se aplican solo en ese dominio y sus subdominios, cuando «Sin anuncios» está activo.
// Cómo añadir un sitio: inspeccionar el hueco de anuncio (F12) y copiar una clase o atributo
// que SOLO tengan los anuncios. Nunca selectores genéricos que puedan coincidir con fotos.
(function () {
  'use strict';

  // Grupo Unidad Editorial: mismo maquetador (clases ue-c-ad / huecos SelectorBased-slot-N)
  const UNIDAD_EDITORIAL = [
    '.ue-c-ad', // contenedor del anuncio (su etiqueta «PUBLICIDAD» es un ::before)
    '[aria-roledescription="Publicidad"]',
    '[data-ads-slot-id]', // hueco que rellena Google Ad Manager
    '.publicidad.ue-autorefresh-bind',
    '[id^="SelectorBased-slot-"]'
  ];

  globalThis.ClyarCosmeticos = {
    'marca.com': UNIDAD_EDITORIAL,
    'elmundo.es': UNIDAD_EDITORIAL,
    'expansion.com': UNIDAD_EDITORIAL,
    'telva.com': UNIDAD_EDITORIAL,
    'diariomedico.com': UNIDAD_EDITORIAL
  };
})();
