# Requerimientos

Identificador del sistema: RCC Control. Esta versión cubre RF-01 a RF-19.

## RF-01 Listar hallazgos

El sistema muestra todos los hallazgos persistidos, con sus campos almacenados, ordenados por código ascendente.

## RF-02 Registrar hallazgos

La persona usuaria registra un hallazgo. El sistema asigna el identificador, el código correlativo, el estado Pendiente y las fechas de auditoría. La evidencia de cierre y la fecha de cierre quedan vacías.

## RF-03 Consultar el detalle

La persona usuaria abre un hallazgo por su identificador y ve todos los campos almacenados.

## RF-04 Editar hallazgos

La persona usuaria corrige título, descripción, área, criticidad, responsable, fecha de detección, fecha comprometida y acción correctiva. El sistema conserva identificador, código, estado, evidencia, fecha de cierre y fecha de creación, y renueva la fecha de última actualización.

## RF-05 Eliminar hallazgos pendientes previa confirmación

La persona usuaria puede eliminar un hallazgo en estado Pendiente. La interfaz pide confirmación y, si se cancela, el hallazgo permanece. Un hallazgo En ejecución no se elimina.

## RF-06 Buscar por código, título o responsable

Un texto de búsqueda reduce el listado a los hallazgos cuyo código, título o responsable contiene ese texto, sin distinguir mayúsculas de minúsculas.

## RF-07 Visualizar indicadores generales

El sistema muestra totales calculados con los registros persistidos: cantidad total, cantidad por estado, por criticidad y por área. El camino es `GET /api/indicadores`. Esos totales no cambian al filtrar el listado.

También informa abiertos, vencidos, los que vencen hoy, los próximos a vencer sin incluir hoy, los próximos a vencer incluyendo hoy, los que están dentro de plazo y los porcentajes de abiertos vencidos y no vencidos. El denominador es la cantidad de abiertos. Un no vencido no es una acción correctiva cumplida.

## RF-08 Mantener la información después de reiniciar

Al detener y volver a iniciar el servidor, los hallazgos y el correlativo siguen disponibles. La semilla de ejemplo no se altera.

## RF-09 Validar los datos ingresados

El servidor rechaza datos incompletos, fechas imposibles, una fecha comprometida anterior a la detección, y áreas, criticidades o estados fuera de catálogo. La interfaz muestra los mensajes de error del servidor.

## RF-10 Cambiar un hallazgo de Pendiente a En ejecución

Una operación distinta de la edición general pasa un hallazgo Pendiente a En ejecución. No modifica el resto de los campos de negocio ni llena la evidencia o la fecha de cierre.

## RF-11 Filtrar por área

`GET /api/hallazgos` acepta `area` con un valor del catálogo. Sin el parámetro, no filtra por área.

## RF-12 Filtrar por criticidad

El mismo listado acepta `criticidad` con Alta, Media o Baja.

## RF-13 Filtrar por estado

El mismo listado acepta `estado` con Pendiente, En ejecución o Cerrado.

## RF-14 Identificar vencidos

Un hallazgo abierto cuya fecha comprometida es anterior al día civil de America/Santiago queda vencido. La condición se calcula y no se guarda.

## RF-15 Identificar próximos vencimientos

Vence hoy si la fecha comprometida es el día civil actual. Próximo a vencer si cae entre mañana y siete días corridos, inclusive. El indicador general Próximos a vencer suma ambas categorías.

## RF-16 Visualizar el cumplimiento de plazos

Los indicadores incluyen las cantidades y porcentajes de plazo. El panel muestra esos valores, un gráfico de las cuatro categorías exclusivas y un listado breve de los que requieren atención.

## RF-17 Filtrar por vencimiento

El parámetro `vencimiento` acepta `vencido`, `vence-hoy`, `proximo`, `dentro-plazo`, `proximos-incluye-hoy` y `requiere-atencion`. Se combina en AND con los demás filtros y con `q`.

## RF-18 Abrir el listado desde un indicador

Cada indicador principal del panel abre Gestión de hallazgos con el filtro que ese indicador representa. El total abre el listado sin filtros.

## RF-19 Cerrar un hallazgo en ejecución

La persona usuaria confirma el cierre de un hallazgo En ejecución e informa la evidencia. El sistema exige una acción correctiva válida, guarda la evidencia, asigna la fecha de cierre y deja el estado Cerrado. Un cerrado no se edita, no se elimina y no entra en los vencimientos. El panel lo cuenta.

El comportamiento detallado está en `docs/specs/cierre-controlado.md`.

## Fuera de alcance

- Volver de En ejecución a Pendiente o de Cerrado a un estado anterior.
- Usuarios, autenticación, roles y auditoría de personas.
- Catálogo persistente de responsables o de áreas editable por la interfaz.
- Exportación, impresión y notificaciones.
- Acceso desde otra máquina de la red.
- Autenticación y perfiles. El prototipo académico escucha solo en el equipo local.

## Ambigüedades resueltas en esta fase

Estas decisiones quedan vigentes para la implementación. Si una fase posterior las cambia, debe actualizar este documento y los criterios afectados.

| Tema no definido en el encargo | Decisión |
|---|---|
| Qué campos son obligatorios | Título, descripción, área, criticidad, responsable, fecha de detección, fecha comprometida y acción correctiva. El resto lo asigna el sistema o permanece vacío. |
| Si el alta puede nacer En ejecución | El alta siempre crea el estado Pendiente. En ejecución solo se alcanza por RF-10. |
| Si la edición puede cambiar el estado | La edición general no acepta el campo estado. Pendiente pasa a En ejecución por RF-10 y En ejecución pasa a Cerrado por RF-19. |
| Cómo se confirma una eliminación | La confirmación ocurre en la interfaz. La API elimina de inmediato y solo si el estado es Pendiente. |
| Cómo busca RF-06 | Coincidencia parcial, sin distinguir mayúsculas, sobre código, título y responsable. |
| Qué indicadores son «generales» | Total, por estado, por criticidad y por área. Vencidos y próximos vencimientos quedan diferidos a SC-001, con zona horaria America/Santiago. |
| Qué ocurre con un código eliminado | El correlativo no retrocede. El siguiente alta continúa desde el último valor emitido. |
| Responsable como entidad | Es un texto del hallazgo. No hay otra entidad en esta versión. |
