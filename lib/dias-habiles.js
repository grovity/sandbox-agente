'use strict';

/**
 * Utilidades para el cálculo de días hábiles.
 *
 * Un "día hábil" es cualquier día que NO sea sábado, domingo ni un festivo
 * presente en `festivosSet`.
 *
 * ── Manejo de zona horaria ──────────────────────────────────────────────
 * Todas las fechas se manipulan usando componentes de fecha en UTC
 * (`Date.UTC`, `getUTCDay`, `getUTCDate`, ...). Nunca se usan los getters/
 * setters locales. Esto evita por completo los errores derivados del horario
 * de verano (DST): un `Date` construido en UTC a medianoche no "salta" horas
 * al sumar días, por lo que avanzar de día en día siempre produce la fecha
 * calendario esperada, independientemente de la zona horaria del sistema.
 */

const FORMATO_FECHA = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Valida que `fecha` sea un string con formato YYYY-MM-DD y que represente
 * una fecha de calendario real (p. ej. rechaza "2021-02-30").
 *
 * @param {string} fecha
 * @param {string} nombreParametro  Nombre usado en el mensaje de error.
 * @returns {number} Timestamp UTC (ms) a medianoche del día indicado.
 * @throws {Error} Si el formato o el valor de la fecha es inválido.
 */
function parsearFecha(fecha, nombreParametro) {
  if (typeof fecha !== 'string') {
    throw new Error(
      `${nombreParametro} debe ser un string con formato YYYY-MM-DD, se recibió: ${typeof fecha}`
    );
  }
  if (!FORMATO_FECHA.test(fecha)) {
    throw new Error(
      `${nombreParametro} tiene un formato inválido: "${fecha}". Se espera YYYY-MM-DD.`
    );
  }

  const [anio, mes, dia] = fecha.split('-').map(Number);
  // Construimos siempre en UTC para evitar cualquier ajuste por zona horaria.
  const timestamp = Date.UTC(anio, mes - 1, dia);
  const d = new Date(timestamp);

  // Verificamos que la fecha exista realmente (evita "2021-02-30" -> 2 de marzo).
  if (
    d.getUTCFullYear() !== anio ||
    d.getUTCMonth() !== mes - 1 ||
    d.getUTCDate() !== dia
  ) {
    throw new Error(
      `${nombreParametro} no es una fecha de calendario válida: "${fecha}".`
    );
  }

  return timestamp;
}

/** Un día en milisegundos (los días UTC siempre duran exactamente esto). */
const MS_POR_DIA = 24 * 60 * 60 * 1000;

/**
 * Devuelve el string YYYY-MM-DD correspondiente a un timestamp UTC.
 * @param {number} timestamp
 * @returns {string}
 */
function formatearFecha(timestamp) {
  const d = new Date(timestamp);
  const anio = String(d.getUTCFullYear()).padStart(4, '0');
  const mes = String(d.getUTCMonth() + 1).padStart(2, '0');
  const dia = String(d.getUTCDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

/**
 * Indica si el timestamp UTC dado cae en un día hábil.
 * @param {number} timestamp
 * @param {Set<string>} festivosSet
 * @returns {boolean}
 */
function esDiaHabil(timestamp, festivosSet) {
  const diaSemana = new Date(timestamp).getUTCDay(); // 0 = domingo, 6 = sábado
  if (diaSemana === 0 || diaSemana === 6) {
    return false;
  }
  return !festivosSet.has(formatearFecha(timestamp));
}

/**
 * Normaliza `festivosSet` a un Set de strings. Acepta un Set, un array o
 * `undefined`/`null` (que se interpretan como "sin festivos").
 * @param {Set<string>|string[]|null|undefined} festivosSet
 * @returns {Set<string>}
 */
function normalizarFestivos(festivosSet) {
  if (festivosSet == null) {
    return new Set();
  }
  if (festivosSet instanceof Set) {
    return festivosSet;
  }
  if (Array.isArray(festivosSet)) {
    return new Set(festivosSet);
  }
  throw new Error(
    'festivosSet debe ser un Set<string>, un array de strings o null/undefined.'
  );
}

/**
 * Cuenta los días hábiles en el rango [fechaInicio, fechaFin].
 *
 * ── Semántica de los extremos ───────────────────────────────────────────
 * El rango es CERRADO en ambos extremos: tanto `fechaInicio` como `fechaFin`
 * se incluyen en el conteo si resultan ser días hábiles. Es decir, se cuentan
 * los días hábiles estrictamente entre inicio y fin, incluyendo ambos
 * extremos cuando son hábiles.
 *
 * Ejemplos (sin festivos):
 *   contarDiasHabiles('2024-01-01', '2024-01-01') === 1  (lunes)
 *   contarDiasHabiles('2024-01-06', '2024-01-07') === 0  (sáb + dom)
 *   contarDiasHabiles('2024-01-01', '2024-01-05') === 5  (lun..vie)
 *
 * Si `fechaFin` es anterior a `fechaInicio`, se devuelve 0 (el rango está
 * vacío). Esta es la semántica documentada y elegida para este caso.
 *
 * @param {string} fechaInicio  Fecha inicial en formato YYYY-MM-DD.
 * @param {string} fechaFin     Fecha final en formato YYYY-MM-DD.
 * @param {Set<string>|string[]} [festivosSet]  Festivos como strings YYYY-MM-DD.
 * @returns {number} Cantidad de días hábiles en el rango (>= 0).
 * @throws {Error} Si alguna fecha tiene formato o valor inválido.
 */
function contarDiasHabiles(fechaInicio, fechaFin, festivosSet) {
  const inicio = parsearFecha(fechaInicio, 'fechaInicio');
  const fin = parsearFecha(fechaFin, 'fechaFin');
  const festivos = normalizarFestivos(festivosSet);

  // fechaFin anterior a fechaInicio => rango vacío => 0 días hábiles.
  if (fin < inicio) {
    return 0;
  }

  let total = 0;
  for (let t = inicio; t <= fin; t += MS_POR_DIA) {
    if (esDiaHabil(t, festivos)) {
      total += 1;
    }
  }
  return total;
}

/**
 * Avanza `n` días hábiles desde `fechaInicio` y devuelve la fecha resultante.
 *
 * ── Semántica ───────────────────────────────────────────────────────────
 * `fechaInicio` NO se cuenta como día hábil consumido; el conteo empieza al
 * día siguiente. Se avanzan `n` días hábiles saltando sábados, domingos y
 * fechas presentes en `festivosSet`.
 *
 *   n === 0  devuelve `fechaInicio` sin cambios (incluso si es fin de semana).
 *   n > 0    avanza hacia el futuro.
 *   n < 0    avanza hacia el pasado (retrocede |n| días hábiles).
 *
 * Ejemplos (sin festivos):
 *   sumarDiasHabiles('2024-01-01', 1) === '2024-01-02'  (lun -> mar)
 *   sumarDiasHabiles('2024-01-05', 1) === '2024-01-08'  (vie -> lun, salta finde)
 *
 * @param {string} fechaInicio  Fecha inicial en formato YYYY-MM-DD.
 * @param {number} n            Número de días hábiles a avanzar (entero).
 * @param {Set<string>|string[]} [festivosSet]  Festivos como strings YYYY-MM-DD.
 * @returns {string} Fecha resultante en formato YYYY-MM-DD.
 * @throws {Error} Si la fecha es inválida o `n` no es un entero.
 */
function sumarDiasHabiles(fechaInicio, n, festivosSet) {
  let t = parsearFecha(fechaInicio, 'fechaInicio');
  const festivos = normalizarFestivos(festivosSet);

  if (typeof n !== 'number' || !Number.isInteger(n)) {
    throw new Error(`n debe ser un número entero, se recibió: ${n}`);
  }

  const paso = n >= 0 ? MS_POR_DIA : -MS_POR_DIA;
  let restantes = Math.abs(n);

  while (restantes > 0) {
    t += paso;
    if (esDiaHabil(t, festivos)) {
      restantes -= 1;
    }
  }

  return formatearFecha(t);
}

module.exports = {
  contarDiasHabiles,
  sumarDiasHabiles,
};
