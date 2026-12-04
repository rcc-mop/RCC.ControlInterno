# Validación de especificación

- Archivo: `docs/specs/cierre-controlado.md`
- Momento: después de implementar el cierre. La skill `validar-spec` se aplicó leyendo el código y el resultado de `npm.cmd run test:all`. No se cambió la especificación.

## Criterios

| Criterio | Estado | Evidencia | Falta |
|---|---|---|---|
| CS-01 | Cumple | `cerrar` en `hallazgoService.js` responde 409 si el estado no es En ejecución. La prueba de integración cubre Pendiente y un segundo cierre. | |
| CS-02 | Cumple | La misma función exige `accionValida`. `tests/unit/cierre.test.js` usa una acción «corta» y comprueba que el registro no cambia. | |
| CS-03 | Cumple | `prepararEvidenciaCierre` exige la única clave y un texto de 10 a 2000 caracteres. La integración guarda el texto recortado. | |
| CS-04 | Cumple | `fechaCierre` y `fechaActualizacion` salen de un solo `reloj()`. Con el reloj fijo quedan en `2026-06-15T15:00:00.000Z`. `plazo` es `null`. | |
| CS-05 | Cumple | `crearRutasHallazgos` registra `POST /:id/cerrar`. La integración espera 200 y conserva código y fecha de creación. | |
| CS-06 | Cumple | `router.all` responde 405 y `Allow: POST`. La integración lo comprueba con GET, PUT, PATCH y DELETE. | |
| CS-07 | Cumple | Un UUID ausente responde 404. `abc..def` responde 400 por `asegurarIdentificador`. | |
| CS-08 | Cumple | Los 409 de cierre, edición y eliminación de un cerrado están en la misma prueba de integración. | |
| CS-09 | Cumple | Evidencia corta y `fechaCierre` ajena responden 400. El archivo queda igual. | |
| CS-10 | Cumple | `eliminar` distingue el mensaje del cerrado. La prueba de En ejecución anterior sigue esperando el suyo. | |
| CS-11 | Cumple | `editar` lanza «Un hallazgo cerrado no puede editarse.» La interfaz no muestra Editar. | |
| CS-12 | Cumple | `RepositorioHallazgos.actualizar` escribe después de la transformación. La integración compara el archivo tras 400, 404 y 409. | |
| CS-13 | Cumple | `prepararHallazgo` sigue rechazando estado, evidencia y fecha. CA-009 y el PUT de la prueba de cierre no modifican el archivo. | |
| CS-14 | Cumple | `estaAbierto` excluye Cerrado. Tras el cierre, `abiertos` y `vencidos` quedan en 0 y el filtro `vencido` responde vacío. El E2E no muestra ese código en la tabla. | |
| CS-15 | Cumple | `porEstado.Cerrado` existe. El panel tiene el artículo «Cerrados» y el gráfico de estado usa tres colores. El E2E compara el número con la API. | |
| CS-16 | Cumple | `npm.cmd run test:all`: Node 72 aprobadas, 0 fallidas, 755,5 ms. Playwright 18 aprobadas y 1 fallida ya conocida, 37,5 s. Alta, edición, ejecución, eliminación, búsqueda, filtros y panel siguen verdes. | |

## Diferencia con la validación inicial

| Criterio | Inicial | Final |
|---|---|---|
| CS-01 a CS-11 y CS-15 | No cumple | Cumple |
| CS-12 y CS-14 | Parcial | Cumple |
| CS-13 y CS-16 | Cumple | Cumple |

La spec no se modificó para cambiar un resultado. DEF-001 sigue fallando en la prueba de teclado y no es una regresión del cierre.

## Archivos afectados

Servicio, validador, controlador, rutas, documento, catálogo, interfaz del cierre y del panel, pruebas nuevas y la documentación de requerimientos, reglas, modelo, arquitectura y matriz.

## Cambios y pruebas propuestos

Ninguno pendiente para estos criterios. La ausencia de autenticación sigue fuera del prototipo.

## Revalidación en la entrega

Se volvió a aplicar la skill después de corregir DEF-001, sin modificar la especificación. CS-01 a CS-16 siguen en Cumple. La evidencia nueva de CS-16 es `npm.cmd run test:all` con código 0: 72 pruebas de Node y 19 de Playwright, incluida la de teclado que antes fallaba. La cobertura de `src/` fue 93,13 % de líneas. `npm.cmd audit` informó 0 vulnerabilidades.
