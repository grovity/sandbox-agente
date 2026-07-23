'use strict';

const fs = require('node:fs');
const path = require('node:path');

const RUTA_POR_DEFECTO = path.join(__dirname, '..', 'festivos.json');

/**
 * Carga el archivo de festivos y devuelve un Set con las fechas (YYYY-MM-DD).
 * El archivo debe contener un arreglo de objetos con la propiedad `fecha`
 * o directamente un arreglo de cadenas con las fechas.
 *
 * @param {string} [ruta] Ruta al archivo JSON de festivos.
 * @returns {Set<string>} Conjunto de fechas festivas.
 */
function cargarFestivos(ruta = RUTA_POR_DEFECTO) {
  const contenido = fs.readFileSync(ruta, 'utf8');
  const datos = JSON.parse(contenido);

  if (!Array.isArray(datos)) {
    throw new Error('El archivo de festivos debe contener un arreglo.');
  }

  const fechas = datos.map((item) => {
    if (typeof item === 'string') return item;
    if (item && typeof item.fecha === 'string') return item.fecha;
    throw new Error('Cada festivo debe ser una cadena o un objeto con la propiedad "fecha".');
  });

  return new Set(fechas);
}

module.exports = { cargarFestivos, RUTA_POR_DEFECTO };
