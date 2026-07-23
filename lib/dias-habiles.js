'use strict';

const FORMATO_FECHA = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Convierte una cadena YYYY-MM-DD en un objeto Date en UTC.
 * Lanza un error si el formato o la fecha no son válidos.
 *
 * @param {string} texto
 * @returns {Date}
 */
function parsearFecha(texto) {
  if (typeof texto !== 'string' || !FORMATO_FECHA.test(texto)) {
    throw new Error(`Fecha inválida: "${texto}". Use el formato YYYY-MM-DD.`);
  }

  const [anio, mes, dia] = texto.split('-').map(Number);
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));

  // Verifica que la fecha exista (p. ej. rechaza 2024-02-31).
  if (
    fecha.getUTCFullYear() !== anio ||
    fecha.getUTCMonth() !== mes - 1 ||
    fecha.getUTCDate() !== dia
  ) {
    throw new Error(`Fecha inválida: "${texto}".`);
  }

  return fecha;
}

/**
 * Formatea un objeto Date (UTC) como YYYY-MM-DD.
 *
 * @param {Date} fecha
 * @returns {string}
 */
function formatearFecha(fecha) {
  const anio = String(fecha.getUTCFullYear()).padStart(4, '0');
  const mes = String(fecha.getUTCMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getUTCDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

function esFinDeSemana(fecha) {
  const dia = fecha.getUTCDay();
  return dia === 0 || dia === 6; // domingo o sábado
}

/**
 * Indica si la fecha es un día hábil (no fin de semana ni festivo).
 *
 * @param {Date} fecha
 * @param {Set<string>} festivos
 * @returns {boolean}
 */
function esHabil(fecha, festivos) {
  return !esFinDeSemana(fecha) && !festivos.has(formatearFecha(fecha));
}

function sumarDiasCalendario(fecha, n) {
  const copia = new Date(fecha.getTime());
  copia.setUTCDate(copia.getUTCDate() + n);
  return copia;
}

function aFecha(valor) {
  return valor instanceof Date ? valor : parsearFecha(valor);
}

/**
 * Cuenta los días hábiles entre dos fechas, ambas inclusive.
 *
 * @param {string|Date} fechaInicio
 * @param {string|Date} fechaFin
 * @param {Set<string>} [festivos]
 * @returns {number}
 */
function contar(fechaInicio, fechaFin, festivos = new Set()) {
  const inicio = aFecha(fechaInicio);
  const fin = aFecha(fechaFin);

  if (inicio.getTime() > fin.getTime()) {
    throw new Error('fechaInicio no puede ser posterior a fechaFin.');
  }

  let total = 0;
  let actual = new Date(inicio.getTime());
  while (actual.getTime() <= fin.getTime()) {
    if (esHabil(actual, festivos)) total++;
    actual = sumarDiasCalendario(actual, 1);
  }
  return total;
}

/**
 * Suma `n` días hábiles a una fecha. Acepta valores negativos para restar.
 * La fecha de partida no se cuenta; se avanza hasta acumular `n` días hábiles.
 *
 * @param {string|Date} fecha
 * @param {number|string} n
 * @param {Set<string>} [festivos]
 * @returns {Date}
 */
function sumar(fecha, n, festivos = new Set()) {
  const base = aFecha(fecha);
  const cantidad = Number(n);

  if (!Number.isInteger(cantidad)) {
    throw new Error(`n debe ser un número entero. Recibido: "${n}".`);
  }

  const paso = cantidad < 0 ? -1 : 1;
  let restantes = Math.abs(cantidad);
  let actual = new Date(base.getTime());

  while (restantes > 0) {
    actual = sumarDiasCalendario(actual, paso);
    if (esHabil(actual, festivos)) restantes--;
  }

  return actual;
}

module.exports = {
  contar,
  sumar,
  parsearFecha,
  formatearFecha,
  esHabil,
};
