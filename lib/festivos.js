'use strict';

const fs = require('node:fs');

// Formato estricto YYYY-MM-DD (año-mes-día con ceros a la izquierda).
const FORMATO_FECHA = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Valida que una cadena tenga formato YYYY-MM-DD y represente una fecha real.
 * @param {string} valor
 * @returns {boolean}
 */
function esFechaValida(valor) {
  if (typeof valor !== 'string' || !FORMATO_FECHA.test(valor)) {
    return false;
  }
  const [anio, mes, dia] = valor.split('-').map(Number);
  if (mes < 1 || mes > 12 || dia < 1 || dia > 31) {
    return false;
  }
  // Verifica que la fecha exista realmente (p.ej. rechaza 2026-02-30).
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  return (
    fecha.getUTCFullYear() === anio &&
    fecha.getUTCMonth() === mes - 1 &&
    fecha.getUTCDate() === dia
  );
}

/**
 * Carga un archivo JSON de festivos y devuelve un Set de fechas para lookup O(1).
 *
 * El archivo debe contener un array de strings en formato YYYY-MM-DD.
 *
 * @param {string} rutaArchivo Ruta al archivo JSON de festivos.
 * @returns {Set<string>} Set con las fechas de festivos.
 * @throws {Error} Si el archivo no existe, el JSON es inválido o el contenido
 *   no cumple el formato esperado.
 */
function cargarFestivos(rutaArchivo) {
  if (typeof rutaArchivo !== 'string' || rutaArchivo.trim() === '') {
    throw new Error('cargarFestivos: se requiere una ruta de archivo válida.');
  }

  let contenido;
  try {
    contenido = fs.readFileSync(rutaArchivo, 'utf8');
  } catch (err) {
    if (err.code === 'ENOENT') {
      throw new Error(`No se encontró el archivo de festivos: "${rutaArchivo}".`);
    }
    throw new Error(
      `No se pudo leer el archivo de festivos "${rutaArchivo}": ${err.message}`
    );
  }

  let datos;
  try {
    datos = JSON.parse(contenido);
  } catch (err) {
    throw new Error(
      `El archivo de festivos "${rutaArchivo}" no contiene JSON válido: ${err.message}`
    );
  }

  if (!Array.isArray(datos)) {
    throw new Error(
      `El archivo de festivos "${rutaArchivo}" debe contener un array de fechas.`
    );
  }

  const festivos = new Set();
  datos.forEach((fecha, indice) => {
    if (!esFechaValida(fecha)) {
      throw new Error(
        `Fecha inválida en "${rutaArchivo}" (posición ${indice}): ` +
          `${JSON.stringify(fecha)}. Se esperaba el formato YYYY-MM-DD.`
      );
    }
    festivos.add(fecha);
  });

  return festivos;
}

module.exports = { cargarFestivos, esFechaValida };
