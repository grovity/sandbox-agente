# sandbox-agente

Repositorio de utilidades de calendario para **Pantera Makers**. Este módulo
inicial gestiona la carga de días festivos desde un archivo JSON.

## Estructura

```
.
├── package.json        # Metadatos y script de test (node --test)
├── festivos.json       # Lista de festivos en formato YYYY-MM-DD
├── lib/                # Código de librería
│   └── festivos.js     # cargarFestivos(rutaArchivo)
├── bin/                # Utilidades de línea de comandos
│   └── festivos.js     # Imprime los festivos cargados
└── test/               # Pruebas (node:test)
    └── festivos.test.js
```

## Uso

```js
const path = require('node:path');
const { cargarFestivos } = require('./lib/festivos.js');

const festivos = cargarFestivos(path.join(__dirname, 'festivos.json'));
// festivos es un Set<string> para lookup O(1):
festivos.has('2026-09-18'); // true
```

También hay una CLI de ejemplo:

```bash
node bin/festivos.js            # usa festivos.json en la raíz
node bin/festivos.js otros.json # usa otra ruta
```

## Personalizar los festivos

El archivo `festivos.json` contiene un **array de strings** en formato
`YYYY-MM-DD`. Los valores incluidos por defecto corresponden a festivos
nacionales de **Chile para el año 2026** y se ofrecen como ejemplo: puedes
editar libremente este archivo para reflejar los festivos oficiales del año en
curso, festivos regionales, o los días no laborables propios de tu equipo.

Requisitos de formato (validados al cargar):

- Debe ser un array JSON.
- Cada elemento debe ser una fecha real en formato `YYYY-MM-DD`
  (con ceros a la izquierda, p. ej. `2026-01-01`).

Cualquier valor con formato inválido, JSON malformado o archivo inexistente
produce un error con un mensaje descriptivo.

## Pruebas

```bash
npm test
```
