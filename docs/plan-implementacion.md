# Plan de implementación

Este plan no se ejecuta en la fase de requerimientos. Cada incremento espera autorización, agrega pruebas de los criterios que cubre y deja la documentación alineada si el comportamiento acordado cambia.

No incluye instalar herramientas ajenas al stack, inicializar el repositorio ni publicar.

## Incremento 1 — Esqueleto ejecutable

- Crear `package.json`, la dependencia local Express y los directorios `src/`, `public/`, `data/` y `tests/`.
- Arrancar `src/server.js` en `127.0.0.1:3000` por defecto y servir `public/`.
- Dejar una página estática en español, todavía sin operaciones de hallazgos.
- Verificar CA-032.

## Incremento 2 — Persistencia y semilla

- Implementar el documento JSON, el repositorio y la cola de escritura dentro del proceso.
- Separar `data/hallazgos.example.json` de `data/hallazgos.json`.
- Copiar la semilla solo al arrancar, cuando falte el archivo de ejecución.
- Redactar la semilla con hallazgos ficticios, un Pendiente y uno En ejecución.
- Verificar CA-021, CA-022, CA-033, CA-034 y CA-036.

## Incremento 3 — Validación y alta

- Implementar el validador y `POST /api/hallazgos`.
- Asignar UUID, código, estado Pendiente, auditoría y campos de cierre vacíos.
- Rechazar campos de sistema, catálogos inválidos y fechas imposibles o invertidas.
- Verificar CA-003, CA-004, CA-005, CA-023, CA-024, CA-025, CA-026 y CA-027.

## Incremento 4 — Listado, detalle y búsqueda

- Implementar `GET /api/hallazgos`, el parámetro `q` y `GET /api/hallazgos/:id`.
- Ordenar por código y responder 404 cuando el identificador no existe.
- Verificar CA-001, CA-002, CA-006, CA-007, CA-015, CA-016, CA-017 y CA-018.

## Incremento 5 — Edición y paso a ejecución

- Implementar `PUT /api/hallazgos/:id` y `POST /api/hallazgos/:id/en-ejecucion`.
- Rechazar el cierre, el cambio de código y la transición repetida.
- Verificar CA-008, CA-009, CA-010, CA-029, CA-030 y CA-031.

## Incremento 6 — Eliminación e indicadores

- Implementar `DELETE` solo para Pendiente y `GET /api/indicadores`.
- Calcular total, por estado, por criticidad y por área. No calcular vencidos: quedan en SC-001.
- Verificar CA-011, CA-013, CA-014, la parte vigente de CA-019, y CA-035.

## Incremento 7 — Interfaz

- Completar la página: indicadores, búsqueda, listado, detalle, formulario y acciones.
- Pedir confirmación antes de eliminar. Mostrar los `errores` de la API junto a cada campo.
- Cumplir teclado, etiquetas visibles, foco visible y uso en ancho de teléfono.
- Verificar CA-012, CA-020 y CA-028, más un recorrido manual.

## Estado después de la fase 05

Los incrementos 1 a 7 quedaron implementados. La interfaz vive en `public/` y consume la API existente. Siguen pendientes los vencimientos, los filtros avanzados y el cierre. `GET /api/indicadores` sigue siendo el camino de indicadores.

En este equipo el puerto 3000 está ocupado por otro proceso local. La aplicación verificada escucha en `127.0.0.1:3001` mediante `PORT`. El valor predeterminado del código sigue siendo 3000 y el proceso no cambia de puerto por su cuenta.

## Estado después de la fase 06

La línea de calidad está en `docs/calidad/`. `npm.cmd test` ejecuta 62 pruebas de `node:test`. `npm.cmd run test:e2e` ejecuta 17 pruebas de Playwright contra `127.0.0.1:3011` y un JSON temporal. Quedan abiertos dos defectos de la interfaz, DEF-001 y DEF-002, sin corrección de producto en esta fase. Siguen pendientes los vencimientos, los filtros avanzados y el cierre.

## Cierre de la versión

- Ejecutar la suite completa y registrar el resultado real.
- Recorrer CA-001 a CA-036 y anotar cualquiera que no se cumpla, sin modificar el criterio para disimular el fallo.
- Revisar que `docs/` siga describiendo el comportamiento construido.

## Después de esta versión

El estado Cerrado, la evidencia de cierre y la fecha de cierre requieren una especificación nueva, con sus reglas y criterios, antes de implementarse. Hasta esa autorización permanecen vacíos.
