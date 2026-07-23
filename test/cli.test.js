'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { execFileSync } = require('node:child_process');
const path = require('node:path');

const CLI = path.join(__dirname, '..', 'bin', 'cli.js');

/**
 * Ejecuta la CLI como subproceso y devuelve stdout.
 * Lanza el error de execFileSync (con .status y .stderr) si el proceso
 * termina con un código distinto de 0.
 */
function ejecutar(args) {
  return execFileSync(process.execPath, [CLI, ...args], { encoding: 'utf8' });
}

test("'contar' cuenta los días hábiles de enero 2024 excluyendo festivos", () => {
  const salida = ejecutar(['contar', '2024-01-01', '2024-01-31']);
  // 23 días entre semana - 2 festivos (01-01 Año Nuevo, 01-08 Reyes) = 21.
  assert.match(salida, /\b21\b/);
  assert.match(salida, /días hábiles/);
});

test("'sumar' suma 5 días hábiles saltando fin de semana y festivo", () => {
  const salida = ejecutar(['sumar', '2024-01-01', '5']);
  // 01-02, 01-03, 01-04, 01-05, (fin de semana + 01-08 festivo) -> 01-09.
  assert.strictEqual(salida.trim(), '2024-01-09');
});

test("argumentos faltantes: código de salida 1 y mensaje de error", () => {
  assert.throws(
    () => ejecutar(['contar', '2024-01-01']),
    (err) => {
      assert.strictEqual(err.status, 1);
      assert.match(err.stderr.toString(), /Error:/);
      assert.match(err.stderr.toString(), /requiere dos argumentos/);
      return true;
    },
  );
});

test('comando desconocido: código de salida 1', () => {
  assert.throws(
    () => ejecutar(['bailar', '2024-01-01', '2024-01-31']),
    (err) => {
      assert.strictEqual(err.status, 1);
      assert.match(err.stderr.toString(), /Comando desconocido/);
      return true;
    },
  );
});

test('fecha inválida: código de salida 1', () => {
  assert.throws(
    () => ejecutar(['sumar', 'no-es-fecha', '3']),
    (err) => {
      assert.strictEqual(err.status, 1);
      assert.match(err.stderr.toString(), /inválida/);
      return true;
    },
  );
});
