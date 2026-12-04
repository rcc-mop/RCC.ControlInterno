# Cierre controlado de hallazgos

Especificación de comportamiento. El cierre es una transición propia: un hallazgo En ejecución pasa a Cerrado con una evidencia escrita por la persona usuaria y una fecha generada por el servidor. La edición general y la eliminación no pueden producir ese estado.

Los 12 hallazgos de la semilla no se modifican. No hay autenticación ni carga de archivos.

## Criterios

### CS-01 Solo un hallazgo En ejecución puede cerrarse

Un Pendiente o un Cerrado que recibe un cierre válido responde 409 y el mensaje «Solo un hallazgo en ejecución puede cerrarse.» El registro no cambia.

### CS-02 Debe existir una acción correctiva válida

La acción almacenada tiene entre 10 y 2000 caracteres, sin espacios al inicio ni al final. Si no los cumple, el cierre responde 409 y el mensaje «La acción correctiva no permite el cierre.»

### CS-03 La evidencia de cierre es obligatoria

El cuerpo es un objeto JSON cuya única clave es `evidenciaCierre`. El valor es un texto que, ya recortado, tiene entre 10 y 2000 caracteres. La respuesta guarda ese texto recortado.

### CS-04 La fecha de cierre es generada por el servidor

`fechaCierre` es el instante ISO-8601 UTC del reloj del servidor, el mismo que `fechaActualizacion`. El cliente no envía esa fecha. `plazo` de un cerrado es `null`.

### CS-05 El cierre utiliza POST /api/hallazgos/:id/cerrar

Éxito: 200 y el hallazgo. `estado` es `Cerrado`. Se conservan identificador, código, campos de negocio y `fechaCreacion`.

Ejemplo:

```http
POST /api/hallazgos/3f1c2a40-7b0e-4d2a-9c11-6a0e5b7d1001/cerrar
Content-Type: application/json

{ "evidenciaCierre": "Acta ficticia de verificación del expediente de ejemplo." }
```

### CS-06 Los métodos HTTP no permitidos sobre esa ruta responden 405

GET, PUT, PATCH y DELETE sobre `/api/hallazgos/:id/cerrar` responden 405, cuerpo `{ "mensaje": "El método no está permitido." }` y cabecera `Allow: POST`.

### CS-07 Un identificador inexistente responde 404

Un identificador bien formado que no está almacenado responde 404 y «El hallazgo no existe.» Un identificador vacío, de más de 80 caracteres o con `..`, `/` o `\` responde 400, igual que el resto de la API.

### CS-08 Una transición inválida responde 409

Cubre CS-01 y CS-02. También cubre editar o eliminar un cerrado cuando el cuerpo o la petición son válidos en lo demás: la edición responde «Un hallazgo cerrado no puede editarse.» y la eliminación «No se puede eliminar un hallazgo cerrado.»

### CS-09 Una evidencia inválida responde 400

Faltante, de otro tipo, vacía, fuera de 10 a 2000 caracteres, o acompañada de otra clave —incluida `fechaCierre`— responde 400 con `errores`. No se escribe el archivo.

### CS-10 Un hallazgo cerrado no puede eliminarse

DELETE responde 409 con «No se puede eliminar un hallazgo cerrado.» Un En ejecución sigue respondiendo «No se puede eliminar un hallazgo en ejecución.»

### CS-11 Un hallazgo cerrado no puede editarse mediante el endpoint general

PUT con un cuerpo de negocio válido responde 409 y «Un hallazgo cerrado no puede editarse.»

### CS-12 Una operación rechazada no modifica la persistencia

Tras un 400, 404 o 409 de cierre, edición o eliminación, el JSON almacenado es idéntico al anterior.

### CS-13 No se puede eludir el cierre mediante una edición general

POST o PUT que incluya `estado`, `evidenciaCierre` o `fechaCierre` responde 400 y no cambia el registro. Esas claves siguen reservadas en la edición general.

### CS-14 Los hallazgos cerrados se excluyen de los vencimientos

No entran en `abiertos`, `vencidos`, `vencenHoy`, `proximos`, `proximosIncluyeHoy`, `dentroDePlazo` ni en los porcentajes. Un filtro `vencimiento` no los devuelve. El denominador de los porcentajes sigue siendo la cantidad de abiertos.

### CS-15 El dashboard incorpora los hallazgos cerrados

`porEstado` incluye `Cerrado`. El panel muestra el indicador «Cerrados» y, al activarlo, abre el listado filtrado por ese estado. El gráfico «Distribución por estado» y el resumen textual cuentan los cerrados. El filtro de estado ofrece Cerrado.

### CS-16 Las funcionalidades anteriores deben mantenerse operativas

Alta en Pendiente, edición de un hallazgo no cerrado, paso a En ejecución, eliminación de un pendiente, búsqueda, filtros y los indicadores ya existentes siguen respondiendo como hasta ahora.

## Interfaz

- En ejecución muestra «Cerrar hallazgo». Pendiente y Cerrado no la muestran.
- El formulario pide la evidencia, anuncia el error en el campo y exige confirmación. Cancelar no envía la petición.
- Un cerrado no ofrece editar ni eliminar. El detalle muestra la evidencia y la fecha de cierre.
- Se mantienen Bootstrap, los gráficos, el modo oscuro y el diseño responsive.

## Pruebas necesarias

| Criterio | Prueba |
|---|---|
| CS-01, CS-03, CS-04, CS-05, CS-08 | Integración: Pendiente y Cerrado reciben 409; En ejecución cierra con reloj fijo. |
| CS-02 | Unitaria del servicio con una acción almacenada demasiado corta. |
| CS-06, CS-07, CS-09, CS-12 | Integración HTTP y comparación del archivo. |
| CS-10, CS-11, CS-13 | Integración. La edición general con campos reservados conserva las pruebas ya existentes. |
| CS-14, CS-15 | Integración de indicadores y filtro; el panel muestra «Cerrados». |
| CS-16 | Las suites anteriores más una comprobación de alta, edición, ejecución y búsqueda. |
| Interfaz | E2E: confirmación, cancelación, evidencia corta, ausencia de editar y eliminar, y exclusión del filtro de vencidos. |
