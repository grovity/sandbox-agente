'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const { contarDiasHabiles, sumarDiasHabiles } = require('../lib/dias-habiles');

// ── contarDiasHabiles ──────────────────────────────────────────────────────

test('contarDiasHabiles: rango simple sin festivos (lun..vie = 5)', () => {
  // 2024-01-01 (lun) .. 2024-01-05 (vie)
  assert.equal(contarDiasHabiles('2024-01-01', '2024-01-05'), 5);
});

test('contarDiasHabiles: ambos extremos incluidos cuando son hábiles', () => {
  // Un solo día hábil (lunes) => 1
  assert.equal(contarDiasHabiles('2024-01-01', '2024-01-01'), 1);
});

test('contarDiasHabiles: rango que incluye fin de semana', () => {
  // 2024-01-05 (vie) .. 2024-01-08 (lun) => vie, lun hábiles; sáb, dom no => 2
  assert.equal(contarDiasHabiles('2024-01-05', '2024-01-08'), 2);
  // Sólo el fin de semana => 0
  assert.equal(contarDiasHabiles('2024-01-06', '2024-01-07'), 0);
});

test('contarDiasHabiles: rango que incluye un festivo', () => {
  const festivos = new Set(['2024-01-03']); // miércoles festivo
  // 2024-01-01 (lun) .. 2024-01-05 (vie) => 5 días hábiles - 1 festivo = 4
  assert.equal(contarDiasHabiles('2024-01-01', '2024-01-05', festivos), 4);
});

test('contarDiasHabiles: acepta un array de festivos además de un Set', () => {
  assert.equal(
    contarDiasHabiles('2024-01-01', '2024-01-05', ['2024-01-02', '2024-01-04']),
    3
  );
});

test('contarDiasHabiles: fecha fin anterior a fecha inicio devuelve 0', () => {
  assert.equal(contarDiasHabiles('2024-01-10', '2024-01-01'), 0);
});

test('contarDiasHabiles: rango largo que cruza un cambio de horario de verano', () => {
  // En muchas zonas horarias el DST cambia en marzo; verificamos que el
  // conteo no se ve afectado por ello.
  // 2024-03-08 (vie) .. 2024-03-18 (lun): 2 findes de por medio.
  // Días: vie(8), sáb, dom, lun(11), mar, mié, jue, vie(15), sáb, dom, lun(18)
  // Hábiles: 8,11,12,13,14,15,18 => 7
  assert.equal(contarDiasHabiles('2024-03-08', '2024-03-18'), 7);
});

// ── sumarDiasHabiles ───────────────────────────────────────────────────────

test('sumarDiasHabiles: n = 0 devuelve la misma fecha', () => {
  assert.equal(sumarDiasHabiles('2024-01-01', 0), '2024-01-01');
});

test('sumarDiasHabiles: avanza dentro de la misma semana', () => {
  // lunes + 1 día hábil => martes
  assert.equal(sumarDiasHabiles('2024-01-01', 1), '2024-01-02');
});

test('sumarDiasHabiles: cruza fin de semana', () => {
  // viernes + 1 día hábil => lunes (salta sáb y dom)
  assert.equal(sumarDiasHabiles('2024-01-05', 1), '2024-01-08');
});

test('sumarDiasHabiles: cruza fin de semana y festivo', () => {
  // Empezamos jueves 2024-01-04. Festivo el lunes 2024-01-08.
  // +3 días hábiles: vie(5), [sáb, dom saltados], [lun 8 festivo saltado],
  //                  mar(9), mié(10) => resultado 2024-01-10
  const festivos = new Set(['2024-01-08']);
  assert.equal(sumarDiasHabiles('2024-01-04', 3, festivos), '2024-01-10');
});

test('sumarDiasHabiles: n negativo retrocede días hábiles', () => {
  // lunes 2024-01-08 - 1 día hábil => viernes 2024-01-05
  assert.equal(sumarDiasHabiles('2024-01-08', -1), '2024-01-05');
});

test('sumarDiasHabiles: avance largo cruzando cambio de mes', () => {
  // 2024-01-29 (lun) + 5 días hábiles: mar30, mié31, jue1, vie2, [finde], lun5
  assert.equal(sumarDiasHabiles('2024-01-29', 5), '2024-02-05');
});

// ── Validación de formato ──────────────────────────────────────────────────

test('contarDiasHabiles: lanza error con formato de fecha inválido', () => {
  assert.throws(() => contarDiasHabiles('2024-1-1', '2024-01-05'), /formato inválido/);
  assert.throws(() => contarDiasHabiles('01/01/2024', '2024-01-05'), /formato inválido/);
  assert.throws(() => contarDiasHabiles('2024-01-05', 'no-es-fecha'), /formato inválido/);
});

test('contarDiasHabiles: lanza error con fecha de calendario inexistente', () => {
  assert.throws(() => contarDiasHabiles('2021-02-30', '2021-03-01'), /calendario válida/);
});

test('sumarDiasHabiles: lanza error con formato de fecha inválido', () => {
  assert.throws(() => sumarDiasHabiles('2024-13-01', 1), /calendario válida/);
  assert.throws(() => sumarDiasHabiles('fecha', 1), /formato inválido/);
});

test('sumarDiasHabiles: lanza error si n no es entero', () => {
  assert.throws(() => sumarDiasHabiles('2024-01-01', 1.5), /entero/);
  assert.throws(() => sumarDiasHabiles('2024-01-01', 'dos'), /entero/);
});
