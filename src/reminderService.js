'use strict';

const defaultDataAccess = require('./dataAccess');

/** Milisegundos en una hora. */
const HOUR_MS = 60 * 60 * 1000;
/** Ventana objetivo: recordatorio 24h antes del inicio de la sesion. */
const REMINDER_WINDOW_MS = 24 * HOUR_MS;
/** Tolerancia de +-30 minutos alrededor de la ventana de 24h. */
const TOLERANCE_MS = 30 * 60 * 1000;

/** Destinatarios posibles de un recordatorio, en orden estable. */
const RECIPIENT_TYPES = ['emprendedor', 'mentor'];

/**
 * Indica si una sesion cae dentro de la ventana de 24h (+-30 min de tolerancia)
 * antes de su inicio, respecto al instante `now`.
 *
 * El tiempo restante hasta el inicio debe estar entre 23h30m y 24h30m.
 *
 * @param {string|number|Date} startTime  Inicio de la sesion.
 * @param {Date} now                       Instante de referencia.
 * @returns {boolean}
 */
function isWithinReminderWindow(startTime, now) {
  const start = startTime instanceof Date ? startTime : new Date(startTime);
  const startMs = start.getTime();
  if (Number.isNaN(startMs)) {
    return false;
  }
  const msUntilStart = startMs - now.getTime();
  const lowerBound = REMINDER_WINDOW_MS - TOLERANCE_MS; // 23h30m
  const upperBound = REMINDER_WINDOW_MS + TOLERANCE_MS; // 24h30m
  return msUntilStart >= lowerBound && msUntilStart <= upperBound;
}

/**
 * Construye una clave unica para un par (sesion, destinatario).
 *
 * @param {string|number} sessionId
 * @param {('emprendedor'|'mentor')} recipientType
 * @returns {string}
 */
function reminderKey(sessionId, recipientType) {
  return `${sessionId}::${recipientType}`;
}

/**
 * Obtiene la lista de recordatorios pendientes de envio.
 *
 * Pasos:
 *   1. Consulta las sesiones agendadas (acceso del hito 1).
 *   2. Filtra las que caen en la ventana de 24h (+-30 min) antes de su inicio.
 *   3. Para cada sesion filtrada revisa la tabla `reminders_sent` para saber si
 *      ya se notifico al emprendedor y/o al mentor de ese `session_id`.
 *   4. Retorna la lista de pares (sesion, destinatario) pendientes, SIN enviar
 *      ningun correo. Los destinatarios ya notificados no se duplican.
 *
 * @param {Object} [options]
 * @param {Date} [options.now]         Instante de referencia (por defecto, ahora).
 * @param {Object} [options.dataAccess] Capa de acceso a datos (inyectable para pruebas).
 * @returns {Promise<Array<{session: Object, recipientType: string, recipient: (Object|undefined)}>>}
 */
async function getPendingReminders(options = {}) {
  const { now = new Date(), dataAccess = defaultDataAccess } = options;

  // 1) Sesiones agendadas.
  const sessions = await dataAccess.getScheduledSessions();

  // 2) Filtrar por ventana de 24h +-30 min.
  const sessionsInWindow = (sessions || []).filter((session) =>
    isWithinReminderWindow(session.start_time, now)
  );

  if (sessionsInWindow.length === 0) {
    return [];
  }

  // 3) Consultar recordatorios ya enviados para esas sesiones.
  const sessionIds = sessionsInWindow.map((session) => session.session_id);
  const sentReminders = (await dataAccess.getSentReminders(sessionIds)) || [];

  const alreadySent = new Set(
    sentReminders.map((row) => reminderKey(row.session_id, row.recipient_type))
  );

  // 4) Armar la lista de pares (sesion, destinatario) pendientes.
  const pending = [];
  for (const session of sessionsInWindow) {
    for (const recipientType of RECIPIENT_TYPES) {
      // Solo consideramos destinatarios presentes en la sesion.
      if (!session[recipientType]) {
        continue;
      }
      const key = reminderKey(session.session_id, recipientType);
      if (alreadySent.has(key)) {
        continue; // Evita duplicar destinatarios ya notificados.
      }
      pending.push({
        session,
        recipientType,
        recipient: session[recipientType],
      });
    }
  }

  return pending;
}

module.exports = {
  getPendingReminders,
  isWithinReminderWindow,
  reminderKey,
  HOUR_MS,
  REMINDER_WINDOW_MS,
  TOLERANCE_MS,
  RECIPIENT_TYPES,
};
