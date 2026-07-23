'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { cargarFestivos, esFechaValida } = require('../lib/festivos.js');

const RUTA_FESTIVOS = path.join(__dirname, '..', 'festivos.json');

test('carga festivos.json y devuelve un Set con las fechas esperadas', () => {
  const festivos = cargarFestivos(RUTA_FESTIVOS);

  assert.ok(festivos instanceof Set, 'debe devolver un Set');
  assert.ok(festivos.size >= 5, 'debe contener al menos 5 festivos');

  // Contrasta contra el contenido real del archivo.
  const esperados = JSON.parse(fs.readFileSync(RUTA_FESTIVOS, 'utf8'));
  assert.equal(festivos.size, esperados.length);
  for (const fecha of esperados) {
    assert.ok(festivos.has(fecha), `debe incluir ${fecha}`);
  }

  // Lookup rápido de una fecha conocida y ausencia de una no festiva.
  assert.ok(festivos.has('2026-01-01'));
  assert.ok(!festivos.has('2026-01-02'));
});

test('lanza un error claro si el archivo no existe', () => {
  const rutaInexistente = path.join(__dirname, 'no-existe-festivos.json');
  assert.throws(
    () => cargarFestivos(rutaInexistente),
    /No se encontró el archivo de festivos/
  );
});

test('lanza un error si el JSON es inválido', () => {
  const tmp = path.join(os.tmpdir(), `festivos-invalido-${process.pid}.json`);
  fs.writeFileSync(tmp, '{ esto no es json valido');
  try {
    assert.throws(() => cargarFestivos(tmp), /no contiene JSON válido/);
  } finally {
    fs.rmSync(tmp, { force: true });
  }
});

test('lanza un error si el contenido no es un array', () => {
  const tmp = path.join(os.tmpdir(), `festivos-objeto-${process.pid}.json`);
  fs.writeFileSync(tmp, '{"2026-01-01": true}');
  try {
    assert.throws(() => cargarFestivos(tmp), /debe contener un array/);
  } finally {
    fs.rmSync(tmp, { force: true });
  }
});

test('lanza un error si hay una fecha con formato inválido', () => {
  const tmp = path.join(os.tmpdir(), `festivos-mal-formato-${process.pid}.json`);
  fs.writeFileSync(tmp, '["2026-01-01", "01/01/2026"]');
  try {
    assert.throws(() => cargarFestivos(tmp), /Fecha inválida/);
  } finally {
    fs.rmSync(tmp, { force: true });
  }
});

test('esFechaValida valida formato y fechas reales', () => {
  assert.ok(esFechaValida('2026-12-25'));
  assert.ok(!esFechaValida('2026-13-01'));
  assert.ok(!esFechaValida('2026-02-30'));
  assert.ok(!esFechaValida('2026-1-1'));
  assert.ok(!esFechaValida(20260101));
});
