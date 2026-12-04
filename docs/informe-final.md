# Informe final

RCC Control – Gestión de hallazgos y acciones correctivas. Trabajo individual del curso *Desarrollo avanzado de aplicaciones con IA utilizando Cursor*, MOP DGOP. Prototipo local, con datos ficticios, sin autenticación y sin publicación en GitHub.

## Recorrido

El proyecto se construyó por fases, con reglas persistentes en `.cursor/rules/` y el alcance descrito en `AGENTS.md`.

1. Esqueleto en Node.js y Express, escuchando solo en `127.0.0.1`.
2. Persistencia JSON, semilla de ejemplo y cola de escritura.
3. Validación y alta en estado Pendiente.
4. Listado, detalle y búsqueda.
5. Edición y paso a En ejecución.
6. Eliminación de pendientes e indicadores.
7. Interfaz con Bootstrap, Chart.js, modo oscuro y uso en teléfono.
8. Línea de calidad. Quedaron abiertos DEF-001 (foco y Escape) y DEF-002 (desborde horizontal).
9. SC-001 incorporó vencimientos con el día civil de America/Santiago, filtros y el panel de atención. DEF-002 se corrigió conteniendo el desplazamiento de la tabla. DEF-001 quedó para el final.
10. Refactorización pequeña (`sustituir` y cabeceras locales), agente revisor y auditoría. `npm audit` no encontró vulnerabilidades. No se usó `npm audit fix --force`.
11. El cierre se especificó en `docs/specs/cierre-controlado.md` antes de programarlo. La skill `validar-spec` lo dejó en No cumple o Parcial, salvo CS-13 y CS-16. Después de implementarlo, los dieciséis criterios quedaron en Cumple.
12. La estabilización corrigió DEF-001. `mostrarDialogo` enfoca el campo al abrir y, si Escape llega durante la animación, cierra el diálogo cuando Bootstrap ya acepta `hide()`. El foco vuelve al botón que lo abrió.

## Decisiones

- El plazo se calcula al responder y no se guarda. Un cerrado queda fuera de vencidos, próximos y porcentajes.
- La fecha de cierre es el instante del servidor. La edición general no puede simular un cierre.
- Los indicadores no cambian cuando el listado está filtrado.
- La semilla y el archivo de ejecución están separados. Las pruebas usan directorios temporales.
- No se agregaron base de datos, autenticación, exportaciones ni dependencias fuera del stack.

## Funcionalidades entregadas

Alta, consulta, edición, eliminación confirmada de pendientes, búsqueda, filtros, indicadores, vencimientos, paso a ejecución y cierre con evidencia. La interfaz incluye panel, listado, detalle, formulario, confirmaciones, modo claro y oscuro, y vista móvil.

## Resultados reales

| Comando | Resultado |
|---|---|
| `npm.cmd run test:all` | Código 0. Node: 72 aprobadas, 0 fallidas, 0 omitidas, 851,2 ms. Playwright: 19 aprobadas, 0 fallidas, 28,9 s. |
| `npm.cmd run test:coverage` | Código 0. 72 aprobadas. Líneas 93,13 %. Ramas 89,86 %. Funciones 95,08 %. `server.js` queda bajo porque el arranque directo no lo ejercita la suite. |
| `npm.cmd audit` | Código 0. `found 0 vulnerabilities`. |

SHA-256 de `data/hallazgos.json` y `data/hallazgos.example.json`: `77C459A9D92D2EA73DE407BFA6593DF51F1AC401833EA2533F10612CDEDB2D14`. Los 12 hallazgos originales no se modificaron.

## Defectos

| Identificador | Estado |
|---|---|
| DEF-001 Foco y Escape del formulario | Corregido en la fase 10. La prueba de teclado aprueba. |
| DEF-002 Desborde en 768 px | Corregido en SC-001. Las cuatro vistas de la prueba aprueban. |

CA-034 sigue parcial: el E2E lee la semilla para copiarla a `tmp/e2e` y no escribe los datos de demostración. No se cambió el criterio.

Quedan como límites del prototipo, no como fallos de una función pedida: sin autenticación, sin Content-Security-Policy y sin límite de frecuencia. El reemplazo del JSON puede quedar a medias solo si `rename` falla y el proceso cae antes de copiar el temporal.

## Evidencias

Capturas de una instancia aislada en `docs/evidencias/capturas/final/`: panel, listado, filtros, formulario, detalle, cierre, modo oscuro y teléfono. El cierre y el teléfono de esa serie usan una copia temporal; el registro extra de la captura no está en `data/hallazgos.json`.

La validación inicial y final de la especificación están en `docs/evidencias/`. El registro de defectos, la matriz, la refactorización, la revisión del agente y la auditoría están en `docs/calidad/`.

## Cómo ejecutarlo

```text
npm.cmd ci
$env:PORT = "3001"
$env:HOST = "127.0.0.1"
npm.cmd start
```

Abrir `http://127.0.0.1:3001/`. El puerto predeterminado del código sigue siendo 3000.

## Entrega

El repositorio local queda en `main`, sin remoto. No se publicó en GitHub. La aplicación de demostración escucha en `http://127.0.0.1:3001/`.
