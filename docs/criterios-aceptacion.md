# Criterios de aceptación

Cada criterio se verifica con `node:test`, salvo donde se indica una comprobación manual de la interfaz. Los datos de prueba son ficticios y viven en directorios temporales.

Índice: CA-001 a CA-008 listado, alta y detalle. CA-009 a CA-015 edición y eliminación. CA-016 a CA-022 búsqueda, indicadores y persistencia. CA-023 a CA-031 validación y transición. CA-032 a CA-036 arquitectura y datos.

## Ajuste SC-001 y fase 04

Motivo: la fase 04 implementa el backend sin vencimientos, sin filtros avanzados y sin interfaz. Los identificadores siguientes se conservan.

| Criterio | Estado | Motivo |
|---|---|---|
| CA-019 | Cumplido con SC-001 | Siguen vigentes total, por estado, por criticidad y por área. `vencidos` se calcula con America/Santiago y una fecha de referencia inyectada en la prueba. |
| CA-020 | Verificado en la fase 05 | El panel y la vista Indicadores pintan `GET /api/indicadores`. En la revisión, el total visible fue 12. |
| CA-012 | Verificado en la fase 05 | Cancelar el diálogo no envió `DELETE`. El hallazgo de demostración siguió Pendiente. |
| CA-028 | Verificado en la fase 05 | El formulario asocia cada mensaje al campo, con `role="alert"`, y mueve el foco al primero. |

SC-001 agrega CA-037 a CA-043. El detalle está en `docs/cambios/SC-001.md`.

## CA-001 Listado sin hallazgos

- Requerimiento: RF-01
- Condiciones iniciales: documento de ejecución con `ultimoCorrelativo` 0 y `hallazgos` vacío.
- Acción: `GET /api/hallazgos`.
- Resultado esperado: estado 200 y arreglo vacío.
- Verificación: prueba de integración.

## CA-002 Listado ordenado

- Requerimiento: RF-01
- Condiciones iniciales: dos hallazgos persistidos, insertados de modo que el de código mayor haya quedado primero en el archivo.
- Acción: `GET /api/hallazgos`.
- Resultado esperado: estado 200, ambos registros con todos los campos del modelo, ordenados por código ascendente.
- Verificación: prueba de integración.

## CA-003 Alta válida

- Requerimiento: RF-02
- Condiciones iniciales: documento vacío y cuerpo con título, descripción, área, criticidad, responsable, fechas válidas del mismo día y acción correctiva. Textos ficticios.
- Acción: `POST /api/hallazgos`.
- Resultado esperado: estado 201. `id` es un UUID v4. `codigo` es `H-0001`. `estado` es Pendiente. `evidenciaCierre` y `fechaCierre` son `null`. `fechaCreacion` y `fechaActualizacion` son instantes ISO-8601 iguales. El documento queda con `ultimoCorrelativo` 1.
- Verificación: prueba de integración y prueba unitaria del servicio.

## CA-004 El correlativo no se reutiliza

- Requerimiento: RF-02, RN-02
- Condiciones iniciales: existe `H-0001` en estado Pendiente y `ultimoCorrelativo` es 1.
- Acción: eliminar `H-0001` y registrar otro hallazgo válido.
- Resultado esperado: el nuevo código es `H-0002`. `H-0001` no vuelve a aparecer.
- Verificación: prueba de integración.

## CA-005 El alta no acepta campos de sistema

- Requerimiento: RF-02, RN-01, RN-09
- Condiciones iniciales: documento vacío y cuerpo válido que además envía `codigo`, `estado` Cerrado o `evidenciaCierre`.
- Acción: `POST /api/hallazgos`.
- Resultado esperado: estado 400, mensaje en español, documento sin cambios y correlativo intacto.
- Verificación: prueba de integración.

## CA-006 Detalle existente

- Requerimiento: RF-03
- Condiciones iniciales: un hallazgo persistido.
- Acción: `GET /api/hallazgos/:id` con su `id`.
- Resultado esperado: estado 200 y el mismo hallazgo, incluidos evidencia y fecha de cierre en `null` si no han sido definidos.
- Verificación: prueba de integración.

## CA-007 Detalle inexistente

- Requerimiento: RF-03
- Condiciones iniciales: documento sin ese identificador.
- Acción: `GET /api/hallazgos/:id` con un UUID ausente.
- Resultado esperado: estado 404 y mensaje «El hallazgo no existe.» Sin traza ni ruta de archivo.
- Verificación: prueba de integración.

## CA-008 Edición válida

- Requerimiento: RF-04
- Condiciones iniciales: un hallazgo Pendiente.
- Acción: `PUT /api/hallazgos/:id` con los ocho campos de negocio modificados y fechas coherentes.
- Resultado esperado: estado 200. Cambian solo esos campos y `fechaActualizacion`. Se conservan `id`, `codigo`, `estado`, `fechaCreacion`, `evidenciaCierre` null y `fechaCierre` null.
- Verificación: prueba de integración.

## CA-009 La edición no cierra ni reescribe el código

- Requerimiento: RF-04, RN-08, RN-09
- Condiciones iniciales: un hallazgo Pendiente.
- Acción: `PUT` cuyo cuerpo, además de los campos válidos, incluye `codigo` distinto, `estado` Cerrado, `evidenciaCierre` o `fechaCierre`.
- Resultado esperado: estado 400. El hallazgo almacenado queda igual, byte a byte en sus campos.
- Verificación: prueba de integración.

## CA-010 Edición de un identificador ausente

- Requerimiento: RF-04
- Condiciones iniciales: el `id` no existe.
- Acción: `PUT /api/hallazgos/:id` con campos de negocio válidos.
- Resultado esperado: estado 404 y mensaje «El hallazgo no existe.»
- Verificación: prueba de integración.

## CA-011 Eliminar un pendiente confirmado

- Requerimiento: RF-05
- Condiciones iniciales: un hallazgo Pendiente.
- Acción: `DELETE /api/hallazgos/:id`.
- Resultado esperado: estado 204. Un `GET` posterior de ese `id` responde 404. `ultimoCorrelativo` no disminuye.
- Verificación: prueba de integración.

## CA-012 La confirmación puede cancelarse

- Requerimiento: RF-05
- Condiciones iniciales: la interfaz muestra un hallazgo Pendiente y la persona usuaria eligió eliminar.
- Acción: en el diálogo de confirmación, cancelar.
- Resultado esperado: no se envía `DELETE`. El hallazgo sigue en el listado.
- Estado: verificado en la fase 05 sobre el hallazgo de demostración H-0001. Cancelar cerró el diálogo y el registro siguió Pendiente. La eliminación confirmada se probó en una instancia temporal, no en los 12 registros de demostración.
- Verificación: recorrido manual del diálogo Bootstrap. No hay una prueba `node:test` del diálogo.

## CA-013 Un hallazgo en ejecución no se elimina

- Requerimiento: RF-05, RN-07
- Condiciones iniciales: un hallazgo En ejecución.
- Acción: `DELETE /api/hallazgos/:id`.
- Resultado esperado: estado 409, mensaje «No se puede eliminar un hallazgo en ejecución.» El registro sigue disponible.
- Verificación: prueba de integración.

## CA-014 Eliminar un identificador ausente

- Requerimiento: RF-05
- Condiciones iniciales: el `id` no existe.
- Acción: `DELETE /api/hallazgos/:id`.
- Resultado esperado: estado 404 y mensaje «El hallazgo no existe.»
- Verificación: prueba de integración.

## CA-015 Búsqueda por código

- Requerimiento: RF-06
- Condiciones iniciales: hallazgos `H-0001` y `H-0010`.
- Acción: `GET /api/hallazgos?q=0001`.
- Resultado esperado: estado 200 y solo los hallazgos cuyo código contiene `0001`.
- Verificación: prueba de integración.

## CA-016 Búsqueda por título sin distinguir mayúsculas

- Requerimiento: RF-06
- Condiciones iniciales: un hallazgo cuyo título ficticio contiene «Bodega».
- Acción: `GET /api/hallazgos?q=bodega`.
- Resultado esperado: estado 200 y ese hallazgo en el arreglo.
- Verificación: prueba de integración.

## CA-017 Búsqueda por responsable

- Requerimiento: RF-06
- Condiciones iniciales: un hallazgo con responsable ficticio «Ana Ríos (ficticia)».
- Acción: `GET /api/hallazgos?q=ana ríos`.
- Resultado esperado: estado 200 y ese hallazgo.
- Verificación: prueba de integración.

## CA-018 Búsqueda sin coincidencias

- Requerimiento: RF-06
- Condiciones iniciales: uno o más hallazgos que no contienen el texto.
- Acción: `GET /api/hallazgos?q=texto-inexistente`.
- Resultado esperado: estado 200 y arreglo vacío.
- Verificación: prueba de integración.

## CA-019 Indicadores calculados con los registros

- Requerimiento: RF-07, RN-10
- Estado: parcialmente diferido a SC-001. El identificador se conserva.
- Condiciones iniciales: tres hallazgos ficticios de estados, criticidades y áreas conocidas. Uno con fecha comprometida anterior a la fecha de referencia y otro con fecha comprometida igual a esa fecha. La prueba inyecta la fecha de referencia.
- Acción: consultar los indicadores. El camino vigente es `GET /api/indicadores`.
- Resultado esperado: total 3. Los conteos por estado, criticidad y área coinciden con esos tres registros. Con la fecha de referencia del 15 de junio de 2026, `vencidos` es 1, `vencenHoy` es 1 y `proximos` es 1. El compromiso del mismo día no cuenta como vencido. Ningún estado cambia a Cerrado.
- Verificación: prueba de integración con reloj fijo y prueba unitaria del servicio.

## CA-020 Los indicadores no están fijos en la interfaz

- Requerimiento: RF-07
- Estado: verificado en la fase 05. El identificador se conserva.
- Condiciones iniciales: la API de indicadores responde un total conocido.
- Acción: la página solicita `GET /api/indicadores` y pinta la respuesta. El camino `GET /api/hallazgos/indicadores` quedó reemplazado en la fase 04.
- Resultado esperado: las cifras visibles son las del JSON recibido. No hay totales escritos en el HTML.
- Verificación: recorrido manual del panel. Con los 12 hallazgos de demostración, las tarjetas mostraron 12, 7, 5 y 4. No se agregó una prueba `node:test` del pintado, porque el proyecto no incorpora un DOM de pruebas.

## CA-021 La información sobrevive al reinicio

- Requerimiento: RF-08
- Condiciones iniciales: un alta válida ya respondió 201 y el proceso se detuvo.
- Acción: iniciar de nuevo el servidor apuntando al mismo archivo de ejecución y listar.
- Resultado esperado: el hallazgo y `ultimoCorrelativo` son los que quedaron escritos.
- Verificación: prueba de integración que reutiliza el directorio temporal entre dos instancias.

## CA-022 La semilla no se modifica

- Requerimiento: RF-08
- Condiciones iniciales: existe `hallazgos.example.json` y no existe el archivo de ejecución.
- Acción: arrancar, registrar un hallazgo y detener.
- Resultado esperado: el archivo de ejemplo conserva su contenido original. El hallazgo nuevo está solo en el archivo de ejecución.
- Verificación: prueba de integración.

## CA-023 Obligatorios y espacios en blanco

- Requerimiento: RF-09, RN-03
- Condiciones iniciales: documento vacío.
- Acción: `POST` al que le falta el título, o cuyo título es solo espacios.
- Resultado esperado: estado 400, `errores` con `campo` `titulo` y mensaje en español. No se crea hallazgo ni avanza el correlativo.
- Verificación: prueba unitaria del validador y prueba de integración.

## CA-024 Fecha comprometida anterior

- Requerimiento: RF-09, RN-04
- Condiciones iniciales: cuerpo válido salvo `fechaComprometida` un día antes de `fechaDeteccion`.
- Acción: `POST /api/hallazgos`.
- Resultado esperado: estado 400 y error en `fechaComprometida`. No persiste.
- Verificación: prueba de integración.

## CA-025 La misma fecha de detección y de compromiso es válida

- Requerimiento: RF-09, RN-04
- Condiciones iniciales: cuerpo válido con ambas fechas en `2026-04-01`.
- Acción: `POST /api/hallazgos`.
- Resultado esperado: estado 201 y esas dos fechas almacenadas.
- Verificación: prueba de integración.

## CA-026 Catálogos cerrados

- Requerimiento: RF-09, RN-05
- Condiciones iniciales: cuerpos válidos salvo un área «Otra», una criticidad «Crítica» o un estado «Cerrado».
- Acción: `POST /api/hallazgos` por cada variante.
- Resultado esperado: estado 400 en cada una, con el campo correspondiente. No persiste ninguno.
- Verificación: prueba unitaria del validador.

## CA-027 Fechas imposibles

- Requerimiento: RF-09
- Condiciones iniciales: `fechaDeteccion` igual a `2026-02-31`.
- Acción: `POST /api/hallazgos`.
- Resultado esperado: estado 400 y error en `fechaDeteccion`.
- Verificación: prueba unitaria del validador.

## CA-028 La interfaz muestra los errores del servidor

- Requerimiento: RF-09
- Condiciones iniciales: la API respondió 400 con un error de `titulo`.
- Acción: la página recibe esa respuesta.
- Resultado esperado: el mensaje queda en el elemento asociado al título, con `role="alert"`, y el foco puede llegar al campo.
- Estado: verificado en la fase 05. Un formulario vacío mostró «El título es obligatorio.» en el aviso del título, con `role="alert"`, y el foco quedó en ese campo. La misma función pinta los `errores` que devuelve la API.
- Verificación: recorrido manual. No hay una prueba `node:test` del DOM.

## CA-029 Pasar de Pendiente a En ejecución

- Requerimiento: RF-10, RN-06
- Condiciones iniciales: un hallazgo Pendiente con evidencia y fecha de cierre en `null`.
- Acción: `POST /api/hallazgos/:id/en-ejecucion`.
- Resultado esperado: estado 200. `estado` es En ejecución. `fechaActualizacion` es posterior o igual a la anterior. El resto de los campos, incluida la evidencia vacía, no cambia.
- Verificación: prueba de integración.

## CA-030 La transición no se repite ni se revierte

- Requerimiento: RF-10, RN-06
- Condiciones iniciales: un hallazgo En ejecución.
- Acción: `POST /api/hallazgos/:id/en-ejecucion` y, por separado, un `PUT` que intenta enviar `estado` Pendiente.
- Resultado esperado: la transición responde 409 con el mensaje «Solo un hallazgo pendiente puede pasar a en ejecución.» El `PUT` responde 400. El estado almacenado sigue siendo En ejecución.
- Verificación: prueba de integración.

## CA-031 Transición de un identificador ausente

- Requerimiento: RF-10
- Condiciones iniciales: el `id` no existe.
- Acción: `POST /api/hallazgos/:id/en-ejecucion`.
- Resultado esperado: estado 404 y mensaje «El hallazgo no existe.»
- Verificación: prueba de integración.

## CA-032 Escucha local en el puerto previsto

- Requerimiento: arquitectura
- Condiciones iniciales: `HOST` y `PORT` sin definir.
- Acción: iniciar el servidor.
- Resultado esperado: acepta conexiones en `127.0.0.1` puerto `3000` y no queda declarado en `0.0.0.0`.
- Verificación: prueba de integración del arranque por defecto, o inspección del enlace que reporta el servidor. Las demás pruebas de API pueden usar un puerto efímero en loopback.

## CA-033 Escrituras seguidas dentro del proceso

- Requerimiento: arquitectura
- Condiciones iniciales: documento vacío y dos altas válidas disparadas sin esperar entre sí, dentro del mismo proceso.
- Acción: esperar ambas respuestas.
- Resultado esperado: los dos hallazgos quedan almacenados, con códigos `H-0001` y `H-0002`, sin que uno reemplace al otro. `ultimoCorrelativo` es 2.
- Verificación: prueba de integración.

## CA-034 Las pruebas no usan los datos de ejecución del proyecto

- Requerimiento: arquitectura
- Condiciones iniciales: la suite usa el repositorio y la API de prueba.
- Acción: ejecutar la suite.
- Resultado esperado: no se leen ni se escriben `data/hallazgos.json` ni `data/hallazgos.example.json`.
- Verificación: prueba de integración con directorio temporal y revisión de que la configuración de pruebas apunta a ese directorio.

## CA-035 El error interno no filtra el sistema

- Requerimiento: arquitectura y regla de seguridad
- Condiciones iniciales: el repositorio falla al escribir, por ejemplo por un directorio de prueba inaccesible.
- Acción: `POST /api/hallazgos` válido.
- Resultado esperado: estado 500 y un mensaje genérico en español. El cuerpo no contiene stack, rutas absolutas ni JSON interno.
- Verificación: prueba de integración.

## CA-036 Primer arranque con semilla

- Requerimiento: RF-08 y modelo de datos
- Condiciones iniciales: hay semilla con dos hallazgos ficticios y no hay archivo de ejecución.
- Acción: arrancar y listar.
- Resultado esperado: el listado devuelve esos dos hallazgos. El archivo de ejecución existe. La semilla permanece igual a su contenido previo al arranque.
- Verificación: prueba de integración.

## CA-037 Filtros combinados

- Requerimiento: RF-11, RF-12, RF-13 y RF-06
- Condiciones iniciales: hallazgos de áreas, criticidades y estados distintos, con reloj fijo.
- Acción: consultar por área, por criticidad junto con estado, y por texto junto con vencimiento.
- Resultado esperado: cada respuesta contiene solo la intersección. Sin los parámetros nuevos, el listado sigue completo.
- Caso negativo: un área inexistente responde 400.
- Verificación: `tests/integration/filtros-vencimiento.test.js`.

## CA-038 Filtro de vencimiento

- Requerimiento: RF-15 y RF-17
- Condiciones iniciales: un vencido, uno que vence en la fecha de referencia, uno de mañana y uno posterior a siete días.
- Acción: consultar `vencido`, `vence-hoy`, `proximo`, `proximos-incluye-hoy` y `requiere-atencion`.
- Resultado esperado: `proximo` no incluye hoy. `proximos-incluye-hoy` incluye hoy y mañana. `requiere-atencion` no incluye el que está dentro de plazo.
- Verificación: `tests/integration/filtros-vencimiento.test.js`.

## CA-039 Filtro inválido

- Requerimiento: RF-17
- Condiciones iniciales: hay hallazgos almacenados.
- Acción: `GET /api/hallazgos?vencimiento=atrasado`.
- Resultado esperado: estado 400, error en `vencimiento`. El archivo no cambia.
- Verificación: `tests/integration/filtros-vencimiento.test.js`.

## CA-040 Filtro sin coincidencias

- Requerimiento: RF-11 y RF-17
- Condiciones iniciales: ningún hallazgo Legal está dentro de plazo.
- Acción: `area=Legal` y `vencimiento=dentro-plazo`.
- Resultado esperado: estado 200 y arreglo vacío.
- Verificación: `tests/integration/filtros-vencimiento.test.js`.

## CA-041 Indicadores de plazo

- Requerimiento: RF-14 y RF-16
- Condiciones iniciales: cuatro abiertos, uno en cada categoría, y reloj fijo. Otro caso no tiene hallazgos.
- Acción: `GET /api/indicadores`, también después de filtrar el listado.
- Resultado esperado: la suma de las cuatro categorías es `abiertos`. El porcentaje usa ese denominador. Filtrar el listado no cambia los indicadores. Sin hallazgos, los porcentajes son cero.
- Verificación: `tests/unit/fechas.test.js`, `tests/unit/dominio-ampliado.test.js` y `tests/integration/filtros-vencimiento.test.js`.

## CA-042 El plazo no se persiste

- Requerimiento: RF-14
- Condiciones iniciales: archivo de ejecución sin la clave `plazo`.
- Acción: consultar indicadores y el listado.
- Resultado esperado: el archivo queda idéntico.
- Verificación: `tests/integration/filtros-vencimiento.test.js`.

## CA-043 La interfaz usa el plazo calculado

- Requerimiento: RF-16, RF-17 y RF-18
- Condiciones iniciales: instancia aislada con la semilla y un alta temporal de fecha futura.
- Acción: comparar el indicador Vencidos con la API, filtrar, limpiar filtros y abrir el detalle.
- Resultado esperado: el filtro visible coincide con la navegación, el alta futura aparece como dentro de plazo y el detalle muestra el seguimiento del compromiso.
- Verificación: `tests/e2e/vencimientos.spec.js`.
