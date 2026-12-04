# Validación de especificación

- Archivo: `docs/specs/cierre-controlado.md`
- Momento: antes de implementar el cierre. La skill `validar-spec` se aplicó sin modificar código.

## Criterios

| Criterio | Estado | Evidencia | Falta |
|---|---|---|---|
| CS-01 | No cumple | `ESTADOS` en `src/catalogos.js` solo tiene Pendiente y En ejecución. `hallazgoEsValido` rechaza otro estado y cualquier evidencia. No existe `cerrar`. | Transición y mensaje 409. |
| CS-02 | No cumple | La acción se valida al crear, en `prepararHallazgo`. El cierre no consulta esa acción. | Comprobación en la transición y prueba con una acción corta. |
| CS-03 | No cumple | `evidenciaCierre` nace `null` en `registrar` y el validador general la rechaza. | Cuerpo exclusivo del cierre y texto de 10 a 2000 caracteres. |
| CS-04 | No cumple | `fechaCierre` se guarda `null`. Ningún reloj la asigna. | Instante del servidor y `plazo` nulo. |
| CS-05 | No cumple | `crearRutasHallazgos` no registra `/cerrar`. | `POST /api/hallazgos/:id/cerrar` con 200. |
| CS-06 | No cumple | Un método no registrado cae en el 404 de `crearApp`. No hay 405 ni `Allow`. | Respuesta 405 de esa ruta. |
| CS-07 | No cumple | `obtener` responde 404 para un GET de detalle. La ruta de cierre no existe, así que ese identificador no responde 404 de cierre. | 404 del POST de cierre. |
| CS-08 | No cumple | Los 409 actuales cubren ejecución repetida y eliminación de un En ejecución, no el cierre. | 409 de transición inválida. |
| CS-09 | No cumple | No hay validador de evidencia de cierre. | 400 sin escritura. |
| CS-10 | No cumple | `eliminar` rechaza todo lo que no es Pendiente con el mensaje de En ejecución. Un cerrado no puede persistirse. | Mensaje propio y prueba. |
| CS-11 | No cumple | `editar` no mira el estado. | 409 al editar un cerrado. |
| CS-12 | Parcial | `RepositorioHallazgos.actualizar` escribe solo si la transformación termina y el documento es válido. No hay operación de cierre que rechazar. | Prueba de archivo idéntico tras 400, 404 y 409. |
| CS-13 | Cumple | `prepararHallazgo` rechaza `estado`, `evidenciaCierre` y `fechaCierre`. Lo cubren CA-009 y «rechaza código, evidencia y campos desconocidos». | Conservar esas pruebas. |
| CS-14 | Parcial | `estaAbierto` excluye `estado !== "Cerrado"` en `presentar`, `filtrarYOrdenar` y `calcularIndicadores`. La prueba de fechas usa un cerrado de memoria. `documentoEsValido` impide guardarlo. | Cierre real excluido de indicadores y del filtro. |
| CS-15 | No cumple | `porEstado` no tiene `Cerrado`. `pintarKpis` no muestra cerrados. `coloresEstado` tiene dos colores. | Indicador, gráfico y filtro. |
| CS-16 | Cumple | Alta, edición, ejecución, eliminación, búsqueda e indicadores tienen pruebas de integración y E2E vigentes. | Volver a ejecutarlas después del cambio. |

## Archivos afectados

`src/catalogos.js`, `src/documentoHallazgos.js`, `src/services/hallazgoService.js`, `src/validators/hallazgoValidator.js`, `src/controllers/hallazgosController.js`, `src/routes/hallazgos.js`, `public/index.html`, `public/assets/js/api.js`, `public/assets/js/apoyo.js`, `public/assets/js/detalle.js`, `public/assets/js/hallazgos.js`, `public/assets/js/dashboard.js`, `public/assets/js/charts.js`, `public/assets/css/components.css`, `public/assets/css/dashboard.css`, las pruebas de indicadores que comparan `porEstado` completo y la documentación de requerimientos, reglas, arquitectura y trazabilidad.

## Cambios y pruebas propuestos

Agregar la transición en el servicio, la validación de la evidencia y la ruta POST con 405 para el resto de métodos. Aceptar un cerrado en el documento solo con evidencia y fecha de cierre. Excluirlo de los vencimientos y contarlo en `porEstado.Cerrado`. En la interfaz, formulario de evidencia, confirmación, indicador y ocultar editar y eliminar.

Pruebas nuevas de integración, una unitaria de la acción inválida y un E2E de confirmación, cancelación y filtro. No cambiar la spec para que un No cumple pase a Cumple.
