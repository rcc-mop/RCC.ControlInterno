# Plan maestro de pruebas — Fase 06

## Objetivo

Dejar una línea base verificable de RCC Control antes de SC-001: requerimientos RF-01 a RF-10, criterios CA-001 a CA-036 y los recorridos de la interfaz ya construida.

## Alcance

Altas, edición, detalle, eliminación de pendientes, inicio de ejecución, búsqueda, indicadores, persistencia JSON, validación, errores HTTP sin trazas, interfaz servida en local, tema claro y oscuro, anchos 1920×1080, 1366×768, 768×1024 y 390×844, y el teclado en el recorrido que las pruebas alcanzan.

## Exclusiones

Vencimientos, próximos vencimientos, filtros avanzados, cierre de hallazgos, autenticación y exportaciones. No se escriben pruebas que exijan esas funciones como si ya existieran.

## Estrategia

`node:test` cubre unidad e integración. Playwright cubre el navegador y no entra en `npm.cmd test`, porque los archivos son `*.spec.js` dentro de `tests/e2e/` y el descubridor de Node no los ejecuta. Cada caso nuevo tiene un identificador PU, PI o PE. Los casos anteriores conservan el CA en el nombre cuando ya lo tenían.

## Entorno

Node.js v22.17.0 y npm 10.9.2. Express 5.3.0. Bootstrap 5.3.9, Bootstrap Icons 1.13.2 y Chart.js 4.6.2, servidos desde `public/vendor`. Playwright 1.65.2 con Chromium 159.0.8154.6. El instalador de Chromium también descargó el shell headless, FFmpeg y Winldd que forman parte de ese navegador. No se instaló Firefox ni WebKit.

La aplicación de uso normal sigue en `http://127.0.0.1:3001/`. Las pruebas de API usan un puerto efímero en `127.0.0.1`. Las de navegador usan `http://127.0.0.1:3011/`, `reuseExistingServer: false` y un solo worker.

## Datos

Ficticios. `node:test` crea directorios temporales. El E2E copia `data/hallazgos.example.json` a `tmp/e2e/hallazgos.json` y borra ese directorio al salir. No escribe la semilla ni `data/hallazgos.json`.

## Pruebas unitarias

Identificadores PU. Validan funciones sin HTTP: configuración, códigos, indicadores, reglas de estado y el validador. Los casos nuevos son PU-V01 a PU-V08 y PU-D01 a PU-D04, en `tests/unit/validacion-ampliada.test.js` y `tests/unit/dominio-ampliado.test.js`.

## Pruebas de integración

Identificadores PI. Levantan Express en loopback con JSON temporal. Los casos de la fase 04 conservan su CA. Los nuevos son PI-C01 a PI-C03 en `tests/integration/contrato-http.test.js`: JSON mal formado, cuerpo mayor de 100 kb, `text/plain`, método no definido, búsquedas con ñ y caracteres reservados, y el recálculo HTTP de indicadores.

## Pruebas de extremo a extremo

Identificadores PE-01 a PE-17 en `tests/e2e/*.spec.js`. El arranque está en `tests/e2e/servidor-aislado.js` y usa `arrancar` del proyecto. El puerto está fijo en 3011 y el proceso termina si alguien lo cambiara a 3000 o 3001.

## Pruebas negativas y de límite

Cuerpo nulo, tipos incorrectos, cadenas vacías o de espacios, largos mínimos y máximos, catálogos inexistentes, 29 de febrero de un año no bisiesto, formatos `29-02-2024` y `2026/04/15`, fecha comprometida anterior, id ausente, archivo corrupto, escritura fallida, consulta repetida y consulta de más de 200 caracteres.

## Accesibilidad y responsive

PE-13 a PE-17. Selectores por rol, nombre y etiqueta. No se declara conformidad WCAG 2.2 AA. El contraste medido es el del texto del `body` frente a su fondo, en ambos temas, con umbral 4.5. DEF-001 y DEF-002 salieron de estas pruebas.

## Entrada y salida

Entrada: fase 05 cerrada, suite inicial en verde y hashes registrados. Salida de esta fase: documentos de `docs/calidad/`, suites ejecutadas y defectos abiertos sin parche de producto. No es criterio de salida dejar la suite E2E en verde a costa de debilitar las dos pruebas que fallan.

## Gestión de defectos

`docs/calidad/registro-defectos.md`. Un fallo de prueba se corrige en la prueba si la prueba estaba mal planteada. Si el producto no cumple el resultado esperado, el defecto queda abierto.

## Evidencias

Resultados en `docs/calidad/resultados-pruebas.md`. Capturas de ejecuciones que terminaron bien: `docs/evidencias/capturas/fase-06/`. Informes HTML de Playwright, trazas y `coverage/` no se versionan.

## Riesgos y limitaciones

La cobertura nativa no incluye el navegador ni `public/`. `src/server.js` queda bajo porque `npm.cmd run test:coverage` no levanta el proceso de consola; el E2E sí lo arranca, fuera de ese informe. Las pruebas E2E comparten una instancia en serie: cada mutación crea o borra su propio registro y no depende del orden para los 12 de la semilla, salvo H-0001 y H-0002, que se usan como datos estables de búsqueda y de estado En ejecución.

## Comandos

```powershell
npm.cmd test
npm.cmd run test:e2e
npm.cmd run test:coverage
npm.cmd run test:all
```

`test:all` es `node --test && playwright test`. Cada suite corre una vez.
