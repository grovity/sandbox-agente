#!/usr/bin/env node
'use strict';

const { cargarFestivos } = require('../lib/festivos');
const { contar, sumar, formatearFecha } = require('../lib/dias-habiles');

const USO = `Uso:
  cli.js contar <fechaInicio> <fechaFin>   Cuenta los días hábiles entre dos fechas (inclusive).
  cli.js sumar  <fecha> <n>                Suma n días hábiles a una fecha.

Las fechas usan el formato YYYY-MM-DD.`;

function fallar(mensaje) {
  process.stderr.write(`Error: ${mensaje}\n`);
  process.stderr.write(`${USO}\n`);
  process.exit(1);
}

function main(argv) {
  const [comando, ...args] = argv;

  if (!comando) {
    fallar('Debe indicar un comando: contar o sumar.');
  }

  let festivos;
  try {
    festivos = cargarFestivos();
  } catch (err) {
    fallar(`No se pudo cargar festivos.json: ${err.message}`);
  }

  switch (comando) {
    case 'contar': {
      if (args.length !== 2) {
        fallar("El comando 'contar' requiere dos argumentos: <fechaInicio> <fechaFin>.");
      }
      const [inicio, fin] = args;
      try {
        const total = contar(inicio, fin, festivos);
        const etiqueta = total === 1 ? 'día hábil' : 'días hábiles';
        process.stdout.write(`Hay ${total} ${etiqueta} entre ${inicio} y ${fin}.\n`);
      } catch (err) {
        fallar(err.message);
      }
      break;
    }

    case 'sumar': {
      if (args.length !== 2) {
        fallar("El comando 'sumar' requiere dos argumentos: <fecha> <n>.");
      }
      const [fecha, n] = args;
      try {
        const resultado = sumar(fecha, n, festivos);
        process.stdout.write(`${formatearFecha(resultado)}\n`);
      } catch (err) {
        fallar(err.message);
      }
      break;
    }

    default:
      fallar(`Comando desconocido: "${comando}".`);
  }

  process.exit(0);
}

main(process.argv.slice(2));
