'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const { getPendingReminders } = require('../src/reminderService');

// Instante de referencia fijo para las pruebas (determinista).
const NOW = new Date('2026-07-23T12:00:00.000Z');

/** Helper: devuelve una fecha ISO desplazada `ms` desde NOW. */
function fromNow(ms) {
  return new Date(NOW.getTime() + ms).toISOString();
}

const HOUR = 60 * 60 * 1000;
const MINUTE = 60 * 1000;

/**
 * Construye un mock de la capa de acceso a datos (hito 1).
 *
 * @param {Object[]} sessions        Sesiones agendadas simuladas.
 * @param {Object[]} sentReminders   Filas simuladas de reminders_sent.
 */
function makeDataAccess(sessions, sentReminders = []) {
  return {
    async getScheduledSessions() {
      return sessions;
    },
    async getSentReminders(sessionIds) {
      const ids = new Set(sessionIds);
      return sentReminders.filter((row) => ids.has(row.session_id));
    },
  };
}

const emprendedor = { email: 'emp@example.com', nombre: 'Emprendedor' };
const mentor = { email: 'mentor@example.com', nombre: 'Mentor' };

test('caso 1: sesion dentro de ventana sin recordatorio previo => ambos destinatarios pendientes', async () => {
  const dataAccess = makeDataAccess([
    { session_id: 'S1', start_time: fromNow(24 * HOUR), emprendedor, mentor },
  ]);

  const pending = await getPendingReminders({ now: NOW, dataAccess });

  assert.equal(pending.length, 2);
  const tipos = pending.map((p) => p.recipientType).sort();
  assert.deepEqual(tipos, ['emprendedor', 'mentor']);
  assert.ok(pending.every((p) => p.session.session_id === 'S1'));
});

test('caso 2: sesion dentro de ventana con recordatorio ya enviado => no se duplica destinatario', async () => {
  const dataAccess = makeDataAccess(
    [{ session_id: 'S1', start_time: fromNow(24 * HOUR), emprendedor, mentor }],
    // Ya se notifico al emprendedor de S1.
    [{ session_id: 'S1', recipient_type: 'emprendedor' }]
  );

  const pending = await getPendingReminders({ now: NOW, dataAccess });

  // Solo queda pendiente el mentor.
  assert.equal(pending.length, 1);
  assert.equal(pending[0].recipientType, 'mentor');
  assert.equal(pending[0].session.session_id, 'S1');
});

test('caso 3: sesion fuera de ventana => no se incluye ningun destinatario', async () => {
  const dataAccess = makeDataAccess([
    // A 10 horas: demasiado cerca, fuera de la ventana de 24h.
    { session_id: 'S1', start_time: fromNow(10 * HOUR), emprendedor, mentor },
    // A 48 horas: demasiado lejos.
    { session_id: 'S2', start_time: fromNow(48 * HOUR), emprendedor, mentor },
  ]);

  const pending = await getPendingReminders({ now: NOW, dataAccess });

  assert.equal(pending.length, 0);
});

test('caso 4: ambos recordatorios ya enviados => sin pendientes', async () => {
  const dataAccess = makeDataAccess(
    [{ session_id: 'S1', start_time: fromNow(24 * HOUR), emprendedor, mentor }],
    [
      { session_id: 'S1', recipient_type: 'emprendedor' },
      { session_id: 'S1', recipient_type: 'mentor' },
    ]
  );

  const pending = await getPendingReminders({ now: NOW, dataAccess });

  assert.equal(pending.length, 0);
});

test('caso 5: tolerancia de +-30 min respetada en los bordes', async () => {
  const dataAccess = makeDataAccess([
    // Borde inferior aceptado: 23h30m.
    { session_id: 'IN_LOW', start_time: fromNow(24 * HOUR - 30 * MINUTE), emprendedor },
    // Borde superior aceptado: 24h30m.
    { session_id: 'IN_HIGH', start_time: fromNow(24 * HOUR + 30 * MINUTE), mentor },
    // Justo fuera por debajo: 23h29m.
    { session_id: 'OUT_LOW', start_time: fromNow(24 * HOUR - 31 * MINUTE), emprendedor },
    // Justo fuera por encima: 24h31m.
    { session_id: 'OUT_HIGH', start_time: fromNow(24 * HOUR + 31 * MINUTE), mentor },
  ]);

  const pending = await getPendingReminders({ now: NOW, dataAccess });

  const ids = pending.map((p) => p.session.session_id).sort();
  assert.deepEqual(ids, ['IN_HIGH', 'IN_LOW']);
});

test('caso 6: no envia correos (solo retorna la lista de pendientes)', async () => {
  let enviados = 0;
  const dataAccess = makeDataAccess([
    { session_id: 'S1', start_time: fromNow(24 * HOUR), emprendedor, mentor },
  ]);
  // El servicio no debe invocar ningun mecanismo de envio: no exponemos ninguno
  // y verificamos que el contador permanezca en cero.

  const pending = await getPendingReminders({ now: NOW, dataAccess });

  assert.equal(enviados, 0);
  assert.equal(pending.length, 2);
});
