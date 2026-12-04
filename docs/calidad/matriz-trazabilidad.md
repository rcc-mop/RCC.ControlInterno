# Matriz de trazabilidad — Fase 06

Un criterio no se marca Cumple solo porque está escrito. El estado sale de la prueba que lo ejercita y del resultado de esta fase. Los vencimientos, los filtros avanzados y el cierre siguen diferidos a SC-001.

Estados usados: Cumple, Cumple parcialmente, No cumple, No verificado, Diferido.

| Requerimiento | Criterio | Descripción | Verificación | Prueba | Archivo | Evidencia | Estado | Observaciones |
|---|---|---|---|---|---|---|---|---|
| RF-01 | CA-001 | Listado vacío | Integración | CA-001 devuelve un listado vacío | `tests/integration/hallazgos.api.test.js` | `npm.cmd test`, 62 aprobadas | Cumple | Directorio temporal. |
| RF-01 | CA-002 | Orden por código | Integración | CA-002 ordena el listado por código | `tests/integration/hallazgos.api.test.js` | Misma suite | Cumple | También se ve en el E2E de paginación. |
| RF-02 | CA-003 | Alta pendiente | Integración y E2E | CA-003; abre el formulario y crea | `hallazgos.api.test.js`, `tests/e2e/creacion.spec.js` | Suite Node y Playwright | Cumple | El E2E compara el total de la API antes y después. |
| RF-02 | CA-004 | No reutilizar código | Integración y unitaria | CA-004; asigna identificador y no reutiliza | `hallazgos.api.test.js`, `tests/unit/dominio-ampliado.test.js` | Suite Node | Cumple | |
| RF-02 | CA-005 | Rechazo de campos de sistema | Integración | CA-005 | `hallazgos.api.test.js` | Suite Node | Cumple | |
| RF-03 | CA-006 | Detalle existente | Integración y E2E | CA-006 y CA-007; detalle desde recientes | `hallazgos.api.test.js`, `tests/e2e/panel.spec.js` | Suite Node y Playwright | Cumple | CA-006 y CA-007 comparten una prueba HTTP. |
| RF-03 | CA-007 | Detalle inexistente | Integración | CA-006 y CA-007 | `hallazgos.api.test.js` | Suite Node | Cumple | Comprueba el 404. |
| RF-04 | CA-008 | Edición de negocio | Integración y E2E | CA-008; edita y conserva código y estado | `hallazgos.api.test.js`, `tests/e2e/edicion.spec.js` | Ambas suites | Cumple | |
| RF-04 | CA-009 | No reescribe código ni cierra | Integración | CA-009 | `hallazgos.api.test.js` | Suite Node | Cumple | El estado Cerrado también lo rechaza el validador. |
| RF-04 | CA-010 | Edición de id ausente | Integración | CA-010 | `hallazgos.api.test.js` | Suite Node | Cumple | |
| RF-05 | CA-011 | Eliminar pendiente | Integración y E2E | CA-011; confirma eliminación | `hallazgos.api.test.js`, `tests/e2e/eliminacion.spec.js` | Ambas suites | Cumple | El E2E crea su propio pendiente. |
| RF-05 | CA-012 | Cancelar no borra | E2E | cancela la eliminación sin DELETE | `tests/e2e/eliminacion.spec.js` | Playwright, 15 de 17 | Cumple | Antes solo había evidencia manual de la fase 05. |
| RF-05 | CA-013 | No eliminar en ejecución | Integración y E2E | CA-013; oculta la acción | `hallazgos.api.test.js`, `tests/e2e/ejecucion.spec.js` | Ambas suites | Cumple | |
| RF-05 | CA-014 | Eliminar id ausente | Integración | CA-014 | `hallazgos.api.test.js` | Suite Node | Cumple | |
| RF-06 | CA-015 | Búsqueda por código | Integración y E2E | CA-015; busca por código | `hallazgos.api.test.js`, `tests/e2e/listado.spec.js` | Ambas suites | Cumple | |
| RF-06 | CA-016 | Búsqueda por título | Integración y E2E | CA-016; busca por título | `hallazgos.api.test.js`, `tests/e2e/listado.spec.js` | Ambas suites | Cumple | El E2E usa minúsculas sobre el título de H-0001. |
| RF-06 | CA-017 | Búsqueda por responsable | Integración y E2E | CA-017; busca por responsable | `hallazgos.api.test.js`, `tests/e2e/listado.spec.js` | Ambas suites | Cumple | El E2E busca `CARLA SOTO`. |
| RF-06 | CA-018 | Búsqueda sin coincidencias | Integración y E2E | CA-018; búsqueda sin coincidencias | `hallazgos.api.test.js`, `tests/e2e/listado.spec.js` | Ambas suites | Cumple | |
| RF-07 | CA-019 | Indicadores con vencidos | Integración y unitaria | CA-019; indicadores en cero y tras cambios | `hallazgos.api.test.js`, `tests/unit/dominio-ampliado.test.js`, `tests/unit/fechas.test.js` | Suite Node | Cumple | Total, estado, criticidad, área y vencidos. La fecha de referencia va en la prueba. |
| RF-07 | CA-020 | La interfaz usa la API | E2E | carga el panel y muestra indicadores | `tests/e2e/panel.spec.js` | Playwright | Cumple | El número visible se compara con `GET /api/indicadores`, no con un 12 fijo. |
| RF-08 | CA-021 | Sobrevive al reinicio | Integración | CA-021 | `hallazgos.api.test.js` | Suite Node | Cumple | |
| RF-08 | CA-022 | La semilla no cambia | Integración y hash | CA-022; SHA-256 posterior | `hallazgos.api.test.js` | Hash idéntico tras `test:all` | Cumple | Ver `resultados-pruebas.md`. |
| RF-09 | CA-023 | Obligatorios y espacios | Integración y unitaria | CA-023; cadenas vacías y espacios | `hallazgos.api.test.js`, `tests/unit/validacion-ampliada.test.js` | Suite Node | Cumple | |
| RF-09 | CA-024 | Fecha anterior | Integración, unitaria y E2E | CA-024 y CA-025; formulario de fechas | `hallazgos.api.test.js`, `validacion-ampliada.test.js`, `creacion.spec.js` | Ambas suites | Cumple | |
| RF-09 | CA-025 | Misma fecha válida | Integración y unitaria | CA-024 y CA-025; misma fecha | `hallazgos.api.test.js`, `hallazgoValidator.test.js` | Suite Node | Cumple | |
| RF-09 | CA-026 | Catálogos cerrados | Unitaria | rechaza áreas y criticidades | `tests/unit/validacion-ampliada.test.js` y `hallazgoValidator.test.js` | Suite Node | Cumple | No había una prueba con el nombre CA-026. El comportamiento sí está cubierto. |
| RF-09 | CA-027 | Fechas imposibles | Integración y unitaria | CA-027; bisiestos y formatos | `hallazgos.api.test.js`, `validacion-ampliada.test.js` | Suite Node | Cumple | 2024-02-29 se acepta. 2025-02-29 y 2024-02-30 se rechazan. |
| RF-09 | CA-028 | Errores visibles en el formulario | E2E | validación de campos, respuesta HTTP 400 y teclado | `tests/e2e/creacion.spec.js`, `tests/e2e/errores.spec.js`, `tests/e2e/responsive-accesibilidad.spec.js` | Playwright | Cumple | El mensaje queda en el campo. DEF-001 se corrigió en la fase 10: el foco entra al diálogo y Escape lo cierra. |
| RF-10 | CA-029 | Inicio de ejecución | Integración y E2E | CA-029; confirma la transición | `hallazgos.api.test.js`, `tests/e2e/ejecucion.spec.js` | Ambas suites | Cumple | |
| RF-10 | CA-030 | No repetir ni revertir | Integración y unitaria | CA-030; rechaza repetir la transición | `hallazgos.api.test.js`, `dominio-ampliado.test.js` | Suite Node | Cumple | |
| RF-10 | CA-031 | Transición de id ausente | Integración | CA-031 | `hallazgos.api.test.js` | Suite Node | Cumple | |
| Arquitectura | CA-032 | Escucha en loopback | Unitaria | arranque por defecto y rechazo de 0.0.0.0 | `tests/unit/config.test.js` | Suite Node | Cumple | El proceso de demostración usa `PORT=3001` porque el 3000 está ocupado. El predeterminado del código sigue siendo 3000. |
| Arquitectura | CA-033 | Altas concurrentes | Integración y unitaria | CA-033; cola del servicio y del repositorio | `hallazgos.api.test.js`, `hallazgoService.test.js`, `hallazgoRepository.test.js` | Suite Node | Cumple | |
| Arquitectura | CA-034 | Las pruebas no tocan los datos de demostración | Revisión y hash | helpers temporales; E2E en `tmp/e2e` | `tests/helpers/levantarApi.js`, `tests/e2e/servidor-aislado.js` | SHA-256 sin cambios | Cumple parcialmente | `node:test` no abre `data/hallazgos.json`. El E2E lee la semilla solo para copiarla a un temporal. No la modifica. |
| Seguridad | CA-035 | El 500 no filtra rutas | Integración | CA-035 | `hallazgos.api.test.js` | Suite Node | Cumple | Los cuerpos de error nuevos tampoco incluyen `stack`. |
| RF-08 | CA-036 | Copia inicial de la semilla | Integración | CA-036 | `hallazgos.api.test.js` | Suite Node | Cumple | |

## Diferido a SC-001 y a una especificación futura

| Tema | Estado | Motivo |
|---|---|---|
| Indicador de vencidos y zona America/Santiago | Incorporado en SC-001 | CA-019 y CA-041. El cálculo usa America/Santiago. |
| Filtros por área, criticidad, estado y vencimiento | Incorporado en SC-001 | CA-037 a CA-040 y CA-043. |
| Cierre, evidencia de cierre y fecha de cierre | Incorporado en RF-19 | Criterios CS-01 a CS-16. La spec sigue en `docs/specs/cierre-controlado.md`. |
| Autenticación y exportaciones | Diferido | Fuera del alcance actual. |

No hay criterios CA-001 a CA-036 en estado No cumple ni No verificado. CA-028 queda cumplido tras corregir DEF-001. CA-034 sigue en Cumple parcialmente: las pruebas de navegador leen la semilla solo para copiarla a un temporal y no modifican los 12 hallazgos. CA-019 queda cumplido con SC-001. CA-037 a CA-043 están en `docs/cambios/SC-001.md` y en `docs/criterios-aceptacion.md`.

## Cierre controlado

| Criterio | Verificación | Prueba | Estado |
|---|---|---|---|
| CS-01, CS-03, CS-04, CS-05, CS-08 | Integración | `tests/integration/cierre.test.js` | Cumple |
| CS-02 | Unitaria | `tests/unit/cierre.test.js` | Cumple |
| CS-06, CS-07, CS-09, CS-10, CS-11, CS-12, CS-13, CS-14 | Integración | `tests/integration/cierre.test.js` y las pruebas de campos reservados | Cumple |
| CS-15 | Integración y E2E | `cierre.test.js`, `tests/e2e/cierre.spec.js` | Cumple |
| CS-16 | Suites anteriores | `npm.cmd run test:all` | Cumple |

DEF-001 quedó corregido en la fase 10. DEF-002 permanece corregido desde SC-001.
