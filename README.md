# RCC Control

Gestión de hallazgos y acciones correctivas. Prototipo académico local del curso *Desarrollo avanzado de aplicaciones con IA utilizando Cursor* (MOP DGOP). Los datos son ficticios. La aplicación no está preparada para producción y no tiene autenticación.

## Objetivo

Concentrar el seguimiento de hallazgos de control interno: registro, responsable, acción correctiva, compromiso, vencimiento y cierre con evidencia. El servidor valida cada entrada y conserva los datos en un archivo JSON del equipo.

## Funcionalidades

- Alta en estado Pendiente, con código correlativo que no se reutiliza.
- Consulta, edición de campos de negocio y eliminación solo de pendientes, con confirmación.
- Paso de Pendiente a En ejecución.
- Cierre de un hallazgo En ejecución con evidencia obligatoria y fecha asignada por el servidor. Un cerrado no se edita ni se elimina.
- Búsqueda por código, título o responsable.
- Filtros por área, criticidad, estado y condición de plazo. Se combinan entre sí.
- Indicadores y gráficos de estado, criticidad, área y vencimiento. Los cerrados no entran en los vencimientos.
- Panel, detalle, modo claro y oscuro, y uso en escritorio y teléfono.

## Tecnologías

- Node.js 22 o superior y npm.
- Express 5, en el proyecto, escuchando solo en `127.0.0.1`.
- HTML, CSS y JavaScript en módulos. Bootstrap 5.3, Bootstrap Icons y Chart.js se sirven desde `public/vendor`, sin CDN.
- Persistencia JSON.
- Pruebas con `node:test` y Playwright en Chromium, solo para `tests/e2e/`.

## Instalación

```text
npm.cmd ci
```

`postinstall` copia a `public/vendor` los archivos de Bootstrap, Bootstrap Icons y Chart.js que usa la página. Hace falta conexión la primera vez para descargar las dependencias declaradas en `package-lock.json`.

## Ejecución

```text
npm.cmd start
```

El puerto predeterminado es 3000. En este equipo ese puerto puede estar ocupado; la demostración usa el 3001:

```text
$env:PORT = "3001"
$env:HOST = "127.0.0.1"
npm.cmd start
```

Abrir `http://127.0.0.1:3001/`. `HOST` distinto de `127.0.0.1` se rechaza.

Si no existe `data/hallazgos.json` y sí existe la semilla, el arranque copia `data/hallazgos.example.json`. La semilla no se modifica. Los 12 hallazgos de ejemplo son ficticios.

## Arquitectura

| Capa | Ubicación | Responsabilidad |
|---|---|---|
| Presentación | `public/` | HTML, CSS y JavaScript. No lee los JSON del servidor. |
| HTTP | `src/routes`, `src/controllers` | Traduce la petición y el estado HTTP. |
| Dominio | `src/services`, `src/fechas.js` | Hallazgos, transiciones, indicadores y día civil de America/Santiago. |
| Validación | `src/validators` | Reglas de entrada. El controlador las aplica antes de persistir. |
| Persistencia | `src/repositories` | Única capa que conoce la ruta del archivo. Escribe un temporal, valida y renombra. |
| Arranque | `src/server.js` | Crea la aplicación y escucha en `127.0.0.1`. |

El detalle está en `docs/arquitectura.md`.

## API REST

| Método y camino | Resultado |
|---|---|
| `GET /api/hallazgos` | 200 y arreglo. Acepta `q`, `area`, `criticidad`, `estado` y `vencimiento`. |
| `GET /api/hallazgos/:id` | 200 y hallazgo, o 404. |
| `POST /api/hallazgos` | 201 y hallazgo Pendiente. |
| `PUT /api/hallazgos/:id` | 200 y hallazgo editado. No acepta campos de sistema ni un cerrado. |
| `DELETE /api/hallazgos/:id` | 204 si está Pendiente. 409 si está En ejecución o Cerrado. |
| `POST /api/hallazgos/:id/en-ejecucion` | 200. Solo desde Pendiente. |
| `POST /api/hallazgos/:id/cerrar` | 200 con evidencia. Otro método sobre esa ruta responde 405. |
| `GET /api/indicadores` | 200. Los indicadores son globales y no dependen del filtro del listado. |

Un cuerpo inválido responde 400 con `{ "errores": [...] }`. Un conflicto responde 409 con `{ "mensaje": "..." }`. Un error interno responde 500 sin traza ni ruta.

## Modelo de datos

Un documento guarda `ultimoCorrelativo` y `hallazgos`. Cada hallazgo tiene identificador UUID, código `H-0001`, textos de negocio, área, criticidad, fechas de detección y compromiso, acción correctiva, estado, evidencia y fecha de cierre, y fechas de auditoría. `plazo` se calcula al responder y no se guarda. El modelo completo está en `docs/modelo-datos.md`.

## Pruebas

```text
npm.cmd test
npm.cmd run test:e2e
npm.cmd run test:coverage
npm.cmd run test:all
npm.cmd audit
```

`npm.cmd test` no ejecuta Playwright. Las pruebas de navegador usan un servidor aislado en `127.0.0.1:3011` y una copia temporal de la semilla. No escriben `data/hallazgos.json`.

## Resultados de la entrega

`npm.cmd run test:all` terminó con código 0: 72 pruebas de Node aprobadas en 851,2 ms y 19 pruebas de Playwright aprobadas en 28,9 s. La cobertura de `src/` fue 93,13 % de líneas, 89,86 % de ramas y 95,08 % de funciones. `npm.cmd audit` informó 0 vulnerabilidades. Los criterios CS-01 a CS-16 cumplen. DEF-001 y DEF-002 quedaron corregidos. CA-034 sigue parcial porque el E2E copia la semilla a un temporal.

## Metodología con Cursor

El trabajo avanzó por fases autorizadas. Las reglas de `.cursor/rules/` fijan arquitectura, seguridad, pruebas y convenciones. `AGENTS.md` describe el alcance y la forma de trabajo. La solicitud de cambio SC-001 está en `docs/cambios/SC-001.md`. La refactorización, el agente revisor y la auditoría están en `docs/calidad/`. El cierre se especificó antes de implementarlo en `docs/specs/cierre-controlado.md`. La skill `.cursor/skills/validar-spec/SKILL.md` clasifica cada criterio como Cumple, Parcial, No cumple o No verificable sin modificar código. El agente `.cursor/agents/revisor-calidad.md` revisa arquitectura, reglas, seguridad y accesibilidad.

## Limitaciones

- Una sola persona usuaria, sin inicio de sesión ni perfiles.
- Solo el equipo local. No está preparada para publicarse en una red.
- No hay exportación, impresión ni notificaciones.
- No se puede volver de En ejecución a Pendiente ni reabrir un cerrado.
- No hay Content-Security-Policy ni límite de frecuencia. Una política estricta puede impedir que Chart.js dibuje, y un límite casero corta la suite.
- CA-034 queda parcial: el E2E lee la semilla para copiarla a un directorio temporal. No la modifica.
- El reemplazo del JSON, si `rename` falla en Windows, puede quedar a medias si el proceso cae entre el borrado y la copia. El camino habitual no pasa por ahí.

El informe de entrega está en `docs/informe-final.md`.
