# Resultados de pruebas — Fase 06

Fecha de la ejecución de cierre: 3 de diciembre de 2026. Equipo local. Node.js v22.17.0, npm 10.9.2.

## Línea base, antes de agregar pruebas

`npm.cmd test`

- Pruebas: 47
- Aprobadas: 47
- Fallidas: 0
- Omitidas: 0
- `duration_ms`: 651.2125
- Código de salida: 0

SHA-256 de `data/hallazgos.example.json` y de `data/hallazgos.json` en ese momento: `77C459A9D92D2EA73DE407BFA6593DF51F1AC401833EA2533F10612CDEDB2D14`.

## Suite Node al cierre

`npm.cmd test` y, dentro de `npm.cmd run test:all`, la primera parte.

- Pruebas: 62
- Aprobadas: 62
- Fallidas: 0
- Omitidas: 0
- `duration_ms` en `test:all`: 659.0523
- Código de salida de esta parte: 0

De las 62, 47 son la línea base y 15 son nuevas: 8 de validación, 4 de dominio y 3 de contrato HTTP.

## Extremo a extremo

`playwright test`, también como segunda parte de `test:all`.

- Pruebas: 17
- Aprobadas: 15
- Fallidas: 2
- Omitidas: 0
- Duración informada por Playwright: 35.3 s
- Código de salida: 1

Fallos: «se presenta sin desborde horizontal en 768×1024» y «el teclado mueve el foco, activa secciones y cierra el formulario». Están registrados como DEF-002 y DEF-001. No se relajaron las aserciones.

## Comando combinado

`npm.cmd run test:all`

- Código de salida: 1
- La suite Node terminó en 0 y Playwright en 1. El `&&` no vuelve a ejecutar la suite Node.

## Cobertura nativa

`npm.cmd run test:coverage`

Comando real: `node --test --experimental-test-coverage`, excluyendo `tests/`, `public/`, `scripts/` y `node_modules/`. No se instaló c8 ni nyc.

- Código de salida: 0
- `duration_ms`: 847.8751
- Líneas: 91.52 %
- Ramas: 86.67 %
- Funciones: 93.68 %

Archivos por debajo del conjunto:

| Archivo | Líneas | Ramas | Funciones | Líneas sin cubrir |
|---|---:|---:|---:|---|
| `src/server.js` | 34.33 % | 50.00 % | 16.67 % | Arranque de consola y `escuchar` |
| `src/repositories/hallazgoRepository.js` | 81.52 % | 88.46 % | 91.67 % | 34-35, 67-69, 78-89 |
| `src/inicializarDatos.js` | 85.42 % | 71.43 % | 100 % | 22-24, 33-34, 44-45 |
| `src/middleware/manejadorErrores.js` | 89.66 % | 91.67 % | 100 % | 7-9 |
| `src/codigos.js` | 100 % | 50.00 % | 100 % | Ramas no tomadas |
| `src/documentoHallazgos.js` | 100 % | 64.81 % | 100 % | Ramas no tomadas |

`src/validators/hallazgoValidator.js` y `src/services/hallazgoService.js` quedan en 100 % de líneas. La cobertura no mide `public/` ni sustituye el cumplimiento de un requerimiento. El informe no incluye el E2E.

Escenarios aún sin una prueba que los aísle: el foco que la validación mueve al salir de un campo, el identificador con `..` o barra (líneas 68-69 del controlador) y el proceso de consola de `server.js`.

## Integridad después de `test:all`

SHA-256 de la semilla y de `data/hallazgos.json`: `77C459A9D92D2EA73DE407BFA6593DF51F1AC401833EA2533F10612CDEDB2D14`, igual al valor inicial.

`GET http://127.0.0.1:3001/api/indicadores` respondió `total` 12. La aplicación de demostración seguía disponible. El puerto 3000 no se usó. El servidor de pruebas era el 3011 y Playwright lo cerró al terminar.
