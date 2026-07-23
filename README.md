# sandbox-agente

Este es el repositorio de prueba.

## Días hábiles (`lib/dias-habiles.js`)

Utilidades puras para calcular días hábiles. Un **día hábil** es cualquier día
que no sea sábado, domingo ni un festivo presente en `festivosSet`.

Las fechas se representan siempre como strings `YYYY-MM-DD` y se manipulan
internamente usando componentes de fecha en **UTC** (`Date.UTC`, `getUTCDay`,
etc.). Esto evita por completo los errores derivados del horario de verano
(DST) y de la zona horaria del sistema.

Ambas funciones **validan el formato** de la fecha y lanzan un `Error`
descriptivo si es inválido (formato incorrecto o fecha de calendario
inexistente como `2021-02-30`).

### `contarDiasHabiles(fechaInicio, fechaFin, festivosSet?)`

Cuenta los días hábiles en el rango **cerrado** `[fechaInicio, fechaFin]`:
ambos extremos se **incluyen** en el conteo si son días hábiles. Es decir, se
cuentan los días hábiles estrictamente entre inicio y fin, incluyendo ambos
extremos cuando corresponde.

- Si `fechaFin` es anterior a `fechaInicio`, el rango se considera vacío y
  devuelve `0`.
- `festivosSet` puede ser un `Set<string>`, un array de strings `YYYY-MM-DD`,
  o `undefined`/`null` (sin festivos).

```js
const { contarDiasHabiles } = require('./lib/dias-habiles');

contarDiasHabiles('2024-01-01', '2024-01-05');                  // 5 (lun..vie)
contarDiasHabiles('2024-01-01', '2024-01-01');                  // 1 (un lunes)
contarDiasHabiles('2024-01-06', '2024-01-07');                  // 0 (sáb+dom)
contarDiasHabiles('2024-01-01', '2024-01-05', ['2024-01-03']);  // 4 (1 festivo)
contarDiasHabiles('2024-01-10', '2024-01-01');                  // 0 (fin < inicio)
```

### `sumarDiasHabiles(fechaInicio, n, festivosSet?)`

Avanza `n` días hábiles desde `fechaInicio` y devuelve la fecha resultante como
string `YYYY-MM-DD`. La fecha inicial **no** se cuenta como día hábil
consumido; el conteo empieza al día siguiente.

- `n === 0` devuelve `fechaInicio` sin cambios.
- `n > 0` avanza hacia el futuro; `n < 0` retrocede hacia el pasado.
- Salta sábados, domingos y fechas en `festivosSet`.
- `n` debe ser un entero; en caso contrario lanza un `Error`.

```js
const { sumarDiasHabiles } = require('./lib/dias-habiles');

sumarDiasHabiles('2024-01-01', 1);                     // '2024-01-02' (lun->mar)
sumarDiasHabiles('2024-01-05', 1);                     // '2024-01-08' (salta finde)
sumarDiasHabiles('2024-01-04', 3, ['2024-01-08']);     // '2024-01-10' (salta finde+festivo)
sumarDiasHabiles('2024-01-08', -1);                    // '2024-01-05' (retrocede)
```

## Pruebas

```bash
npm test
```

Usa el runner de pruebas nativo de Node (`node --test`), por lo que no requiere
dependencias externas. Node 18+ recomendado.
