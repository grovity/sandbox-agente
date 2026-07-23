#!/usr/bin/env node
'use strict';

// CLI simple: imprime los festivos cargados desde festivos.json (o la ruta
// que se pase como primer argumento).
//
// Uso:
//   node bin/festivos.js [ruta-al-json]

const path = require('node:path');
const { cargarFestivos } = require('../lib/festivos.js');

function main() {
  const ruta =
    process.argv[2] || path.join(__dirname, '..', 'festivos.json');

  try {
    const festivos = cargarFestivos(ruta);
    const ordenados = [...festivos].sort();
    console.log(`Festivos cargados (${ordenados.length}):`);
    for (const fecha of ordenados) {
      console.log(`  ${fecha}`);
    }
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exitCode = 1;
  }
}

main();
