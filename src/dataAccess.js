'use strict';

/**
 * Capa de acceso a datos (definida en el hito 1).
 *
 * Este modulo encapsula todas las consultas a la base de datos. En este
 * repositorio de prueba las funciones no tienen una conexion real: sirven como
 * contrato/interfaz que el servicio consume y que las pruebas unitarias
 * reemplazan con mocks. En un entorno real cada funcion ejecutaria la consulta
 * SQL correspondiente contra la base de datos.
 *
 * @typedef {Object} Session
 * @property {string|number} session_id  Identificador de la sesion.
 * @property {string} start_time          Fecha/hora de inicio en ISO 8601.
 * @property {Object} [emprendedor]       Datos del emprendedor (ej. email, nombre).
 * @property {Object} [mentor]            Datos del mentor (ej. email, nombre).
 *
 * @typedef {Object} SentReminder
 * @property {string|number} session_id  Sesion a la que corresponde el recordatorio.
 * @property {('emprendedor'|'mentor')} recipient_type  Destinatario ya notificado.
 */

/**
 * Consulta las sesiones agendadas.
 *
 * En produccion esto seria algo como:
 *   SELECT session_id, start_time, emprendedor, mentor FROM sessions
 *   WHERE status = 'scheduled';
 *
 * @returns {Promise<Session[]>}
 */
async function getScheduledSessions() {
  throw new Error(
    'dataAccess.getScheduledSessions no esta implementada: conecte la base de datos real o inyecte un mock en las pruebas.'
  );
}

/**
 * Consulta la tabla reminders_sent para saber que destinatarios ya fueron
 * notificados. Si se pasa `sessionIds` se filtra por esas sesiones.
 *
 * En produccion esto seria algo como:
 *   SELECT session_id, recipient_type FROM reminders_sent
 *   WHERE session_id IN (:sessionIds);
 *
 * @param {(string|number)[]} [sessionIds]
 * @returns {Promise<SentReminder[]>}
 */
async function getSentReminders(sessionIds) {
  throw new Error(
    'dataAccess.getSentReminders no esta implementada: conecte la base de datos real o inyecte un mock en las pruebas.'
  );
}

module.exports = {
  getScheduledSessions,
  getSentReminders,
};
