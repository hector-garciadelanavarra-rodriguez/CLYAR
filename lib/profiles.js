// CLYAR - ajustes por defecto, perfiles y temas de color.
(function () {
  'use strict';

  const DEFAULTS = {
    active: true,
    profile: null,
    typo: { enabled: false, size: 100, font: 'original', lineHeight: 1.5, spacing: false, boldKeywords: false, align: 'original', weight: 'normal' },
    visual: { cursor: 'normal', anilloFoco: false, subrayarEnlaces: false, grises: false },
    ruler: false,
    regla: { color: 'celeste', lineas: 2 },
    focus: false,
    hideDistractions: false,
    sinAnuncios: false, // bloqueo de anuncios (reglas/anuncios.json + ocultado visual)
    pausas: 0, // minutos entre avisos de descanso (0 = desactivado)
    contrast: { enabled: false, theme: 'oscuro', bg: '#0f172a', fg: '#f1f5f9', link: '#38bdf8', border: 'marcado' },
    filtro: { brillo: 100, antirreflejo: false },
    pictos: { enabled: false, type: 'arasaac', size: 'mediano', density: 'clave' },
    voice: { rate: 0.9 }
  };

  const PERFILES = {
    lectura: {
      nombre: 'Lectura Fácil',
      icono: '📖',
      etiqueta: 'UNE 153101',
      desc: 'Vocabulario claro y oraciones directas',
      ajustes: {
        sinAnuncios: true,
        typo: { enabled: true, size: 110, font: 'atkinson', lineHeight: 1.6, boldKeywords: true },
        pictos: { enabled: true, type: 'arasaac', size: 'mediano', density: 'clave' }
      },
      acciones: ['simplifyPage']
    },
    dislexia: {
      nombre: 'Dislexia',
      icono: '🔤',
      etiqueta: 'OpenDyslexic',
      desc: 'Tipografía adaptada y mayor interlineado',
      // Guía de estilo de la British Dyslexia Association: sans serif, interlineado 1.5+,
      // más espacio entre letras, alineado a la izquierda, sin cursivas, fondo crema.
      ajustes: {
        sinAnuncios: true,
        typo: { enabled: true, size: 115, font: 'atkinson', lineHeight: 1.9, spacing: true, align: 'izquierda' },
        ruler: true,
        regla: { color: 'celeste', lineas: 2 },
        filtro: { brillo: 100, antirreflejo: true }
      },
      acciones: []
    },
    tdah: {
      nombre: 'Foco TDAH',
      icono: '🎯',
      etiqueta: 'Guía visual',
      desc: 'Atenuación de ruido y máscara de lectura',
      ajustes: {
        sinAnuncios: true,
        focus: true,
        hideDistractions: true,
        pausas: 10,
        typo: { enabled: true, size: 105, font: 'atkinson', lineHeight: 1.7, boldKeywords: true }
      },
      acciones: ['highlight']
    },
    contraste: {
      nombre: 'Alto Contraste',
      icono: '🌓',
      etiqueta: 'Alto C.',
      desc: 'Optimización de colores para visión reducida',
      ajustes: {
        sinAnuncios: true,
        contrast: { enabled: true, theme: 'oscuro', bg: '#0f172a', fg: '#f1f5f9', link: '#facc15', border: 'marcado' },
        typo: { enabled: true, size: 130, font: 'atkinson', lineHeight: 1.6 },
        visual: { cursor: 'grande', anilloFoco: true, subrayarEnlaces: true, grises: false }
      },
      acciones: []
    }
  };

  // Plantillas de color. Las de daltonismo evitan los pares de color que se confunden.
  const TEMAS = {
    oscuro: { nombre: 'Oscuro azul', bg: '#0f172a', fg: '#f1f5f9', link: '#38bdf8' },
    claro: { nombre: 'Claro', bg: '#ffffff', fg: '#111827', link: '#1d4ed8' },
    amarillo: { nombre: 'Negro y amarillo', bg: '#000000', fg: '#ffeb3b', link: '#7dd3fc' },
    blanconegro: { nombre: 'Blanco y negro', bg: '#000000', fg: '#ffffff', link: '#ffff00' },
    crema: { nombre: 'Crema suave', bg: '#fdf6e3', fg: '#1f2937', link: '#9a3412' },
    protanopia: { nombre: 'Protanopía (rojo)', bg: '#000000', fg: '#ffffff', link: '#4ea8ff' },
    deuteranopia: { nombre: 'Deuteranopía (verde)', bg: '#1a1a2e', fg: '#f5f5f5', link: '#ffb000' },
    tritanopia: { nombre: 'Tritanopía (azul)', bg: '#000000', fg: '#ffffff', link: '#ff6b9a' }
  };

  function mezclar(base, extra) {
    const out = structuredClone(base);
    for (const [k, v] of Object.entries(extra || {})) {
      out[k] = v && typeof v === 'object' && !Array.isArray(v) ? { ...out[k], ...v } : v;
    }
    return out;
  }

  // Construye los ajustes de un perfil partiendo de los valores por defecto
  function ajustesDePerfil(id) {
    const base = mezclar(DEFAULTS, PERFILES[id].ajustes);
    base.profile = id;
    return base;
  }

  globalThis.ClyarPerfiles = { DEFAULTS, PERFILES, TEMAS, ajustesDePerfil, mezclar };
})();
