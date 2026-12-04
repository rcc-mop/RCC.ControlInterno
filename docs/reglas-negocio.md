# Reglas de negocio

## RN-01 Código generado, único e inmutable

El sistema asigna el código al registrar. El formato es `H-` seguido del correlativo, con al menos cuatro dígitos: `H-0001`, `H-0002`. Desde `H-10000` el ancho crece y el código sigue siendo único.

La persona usuaria no envía el código. Una edición no puede cambiarlo.

## RN-02 Los códigos eliminados no se reutilizan

El documento JSON guarda `ultimoCorrelativo`. Cada alta válida lo incrementa en uno y persiste hallazgo y correlativo en la misma escritura. Eliminar un hallazgo no disminuye el correlativo.

Una alta rechazada por validación no consume código.

## RN-03 Campos obligatorios

Son obligatorios, después de recortar espacios extremos:

| Campo | Regla |
|---|---|
| Título | Entre 3 y 150 caracteres |
| Descripción | Entre 10 y 2000 caracteres |
| Área | Un valor del catálogo |
| Criticidad | Un valor del catálogo |
| Responsable | Entre 3 y 120 caracteres |
| Fecha de detección | Fecha civil real `AAAA-MM-DD` |
| Fecha comprometida | Fecha civil real, igual o posterior a la detección |
| Acción correctiva | Entre 10 y 2000 caracteres |

Un texto que queda vacío al recortarlo se rechaza.

## RN-04 Fecha comprometida

La fecha comprometida no puede ser anterior a la fecha de detección. El mismo día es válido. La comparación usa las fechas civiles, sin hora ni zona horaria.

## RN-05 Catálogos

Áreas:

- Administrativa
- Legal
- Técnica
- Económica
- Tecnologías de la Información

Criticidades:

- Alta
- Media
- Baja

Estados de esta versión:

- Pendiente
- En ejecución

Los valores deben coincidir con el texto, incluidos acentos y mayúsculas. Cualquier otro valor, incluido Cerrado, se rechaza.

## RN-06 Estado inicial y transición

El alta fija el estado Pendiente. La única transición permitida es:

```mermaid
stateDiagram-v2
  [*] --> Pendiente: Alta válida
  Pendiente --> EnEjecucion: RF-10 Pasar a en ejecución
  EnEjecucion --> Cerrado: RF-19 Cerrar con evidencia
  Pendiente --> [*]: Eliminar con confirmación
  state "En ejecución" as EnEjecucion
```

En ejecución no vuelve a Pendiente y no se elimina. Cerrado no vuelve a un estado anterior, no se edita y no se elimina. El paso a En ejecución renueva la fecha de actualización y deja la evidencia y la fecha de cierre vacías.

## RN-07 Eliminación

Solo un hallazgo Pendiente puede eliminarse. Un En ejecución y un Cerrado responden 409, cada uno con su mensaje. La interfaz muestra una confirmación en español. Cancelar no envía la eliminación. Confirmar envía la petición, y el servidor vuelve a comprobar el estado.

## RN-08 Edición general

La edición puede cambiar únicamente los campos obligatorios de RN-03. Si el cuerpo incluye identificador, código, estado, evidencia de cierre, fecha de cierre, fecha de creación o fecha de última actualización, el servidor rechaza la operación completa y no modifica el registro.

Así, una edición general no puede establecer Cerrado ni simular un cierre.

## RN-09 Cierre controlado

`evidenciaCierre` y `fechaCierre` nacen vacíos y siguen vacíos después de registrar, editar o pasar a En ejecución. La edición general no acepta esas claves ni el estado.

El cierre usa `POST /api/hallazgos/:id/cerrar`. Solo un hallazgo En ejecución, con acción correctiva de 10 a 2000 caracteres, puede cerrarse. La evidencia es obligatoria, de 10 a 2000 caracteres. La fecha de cierre es el instante del servidor. Otro método sobre esa ruta responde 405. Un identificador ausente responde 404. Una transición inválida responde 409 y una evidencia inválida responde 400. Ningún rechazo modifica el archivo.

## RN-10 Indicadores

Los indicadores se calculan al consultarlos, a partir de los hallazgos almacenados. No se guardan por separado.

| Indicador | Cálculo |
|---|---|
| Total | Cantidad de hallazgos |
| Por estado | Cantidad en Pendiente, En ejecución y Cerrado |
| Por criticidad | Cantidad en Alta, Media y Baja |
| Por área | Cantidad en cada área del catálogo |

Con cero hallazgos, todos los indicadores valen cero y cada categoría del catálogo aparece con cero. La respuesta no guarda estos totales.

El plazo usa el día civil de America/Santiago. No se usa la fecha UTC ni la zona del sistema operativo. Los días se cuentan entre fechas civiles, no dividiendo marcas locales por 24 horas.

| Condición | Regla |
|---|---|
| Vencido | Abierto y fecha comprometida anterior a hoy |
| Vence hoy | Abierto y fecha comprometida igual a hoy |
| Próximo a vencer | Abierto y fecha comprometida entre mañana y siete días, inclusive |
| Dentro de plazo | Abierto y fecha comprometida posterior a esos siete días |

El indicador Próximos a vencer suma vence hoy y próximo a vencer. Las cuatro condiciones no se solapan. Su suma es la cantidad de abiertos. Un hallazgo Cerrado queda fuera de estos conteos. Vencer no cambia el estado y no cierra el hallazgo.

`diasRestantes` es cero si vence hoy y es positivo si la fecha es futura. `diasAtraso` solo se informa cuando la fecha ya pasó, siempre como entero positivo. Ninguno de esos valores se almacena.

## RN-11 Búsqueda

El parámetro de búsqueda, ya recortado, se compara en minúsculas con código, título y responsable. Si viene vacío, el listado no se filtra por texto. Si nadie coincide, la respuesta es un listado vacío.

Los parámetros `area`, `criticidad`, `estado` y `vencimiento` son opcionales y se aplican junto con `q` mediante AND. Un valor fuera de catálogo responde 400. `proximo` no incluye el día de hoy. `proximos-incluye-hoy` sí. `requiere-atencion` reúne vencido, vence hoy y próximo.

## RN-12 Datos ficticios

Títulos, descripciones, responsables, acciones y evidencias futuras son ficticios. El sistema no se conecta a fuentes institucionales.

## Mensajes

Los rechazos de validación identifican el campo y explican el motivo en español. Los rechazos de negocio usan un mensaje en español, por ejemplo: «No se puede eliminar un hallazgo en ejecución.» y «Solo un hallazgo pendiente puede pasar a en ejecución.»
