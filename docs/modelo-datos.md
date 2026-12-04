# Modelo de datos

Hay una sola entidad de negocio: el hallazgo. El archivo de ejecución también guarda el correlativo, que no es un hallazgo.

```mermaid
erDiagram
  DOCUMENTO ||--|{ HALLAZGO : contiene
  DOCUMENTO {
    int ultimoCorrelativo
  }
  HALLAZGO {
    string id
    string codigo
    string titulo
    string descripcion
    string area
    string criticidad
    string responsable
    string fechaDeteccion
    string fechaComprometida
    string accionCorrectiva
    string estado
    string evidenciaCierre
    string fechaCierre
    string fechaCreacion
    string fechaActualizacion
  }
```

## Hallazgo

Los nombres JSON usan camelCase.

| Campo | Tipo | Origen | Editable |
|---|---|---|---|
| `id` | Cadena UUID v4 en minúsculas | Sistema, `crypto.randomUUID()` | No |
| `codigo` | Cadena `H-` + correlativo | Sistema | No |
| `titulo` | Texto | Persona usuaria | Sí |
| `descripcion` | Texto | Persona usuaria | Sí |
| `area` | Catálogo de áreas | Persona usuaria | Sí |
| `criticidad` | Alta, Media o Baja | Persona usuaria | Sí |
| `responsable` | Texto ficticio | Persona usuaria | Sí |
| `fechaDeteccion` | `AAAA-MM-DD` | Persona usuaria | Sí |
| `fechaComprometida` | `AAAA-MM-DD` | Persona usuaria | Sí |
| `accionCorrectiva` | Texto | Persona usuaria | Sí |
| `estado` | Pendiente, En ejecución o Cerrado | Sistema | Solo por RF-10 o RF-19 |
| `evidenciaCierre` | `null` hasta el cierre; después, texto de 10 a 2000 caracteres | Persona usuaria, solo en el cierre | No por edición general |
| `fechaCierre` | `null` hasta el cierre; después, instante ISO-8601 UTC | Sistema, al cerrar | No |
| `fechaCreacion` | Instante ISO-8601 UTC | Sistema, al crear | No |
| `fechaActualizacion` | Instante ISO-8601 UTC | Sistema, al crear, editar o transicionar | No |

En Pendiente y En ejecución, `evidenciaCierre` y `fechaCierre` son `null`. En Cerrado, la evidencia es texto y la fecha es el instante del servidor. Un documento que mezcle esas combinaciones se rechaza antes de escribir.

## Documento de persistencia

```json
{
  "ultimoCorrelativo": 1,
  "hallazgos": []
}
```

Invariante: `ultimoCorrelativo` es un entero mayor o igual que cero y mayor o igual que el sufijo numérico de cualquier código presente o ya eliminado en esa secuencia.

El alta válida hace las dos cosas en una sola escritura: agrega el hallazgo y guarda el correlativo nuevo. El orden de `hallazgos` en el archivo es el orden de inserción. El listado se ordena por código al responder.

## Ejemplo ilustrativo

El siguiente objeto muestra la forma. El identificador es ilustrativo; el sistema real genera un UUID v4. Los textos son ficticios.

```json
{
  "id": "3f1c2a40-7b0e-4d2a-9c11-6a0e5b7d1001",
  "codigo": "H-0001",
  "titulo": "Acta ficticia sin firma de recepción",
  "descripcion": "El expediente de ejemplo no tiene constancia de recepción del informe.",
  "area": "Legal",
  "criticidad": "Alta",
  "responsable": "Ana Ríos (ficticia)",
  "fechaDeteccion": "2026-03-02",
  "fechaComprometida": "2026-03-20",
  "accionCorrectiva": "Completar el registro de recepción en el expediente de ejemplo.",
  "estado": "Pendiente",
  "evidenciaCierre": null,
  "fechaCierre": null,
  "fechaCreacion": "2026-03-02T15:00:00.000Z",
  "fechaActualizacion": "2026-03-02T15:00:00.000Z"
}
```

## Separación entre semilla y ejecución

| Archivo | Rol | Git |
|---|---|---|
| `data/hallazgos.example.json` | Semilla ficticia reproducible. La aplicación no lo modifica. | Versionado |
| `data/hallazgos.json` | Datos de ejecución y correlativo vigente. | Ignorado |

Al arrancar, si no existe el archivo de ejecución y sí existe la semilla, el arranque copia la semilla hacia el archivo de ejecución. El repositorio no inventa hallazgos: si falta el archivo durante una lectura, responde el documento vacío `{ "ultimoCorrelativo": 0, "hallazgos": [] }`. Si faltan ambos archivos al arrancar, el arranque crea ese documento vacío como archivo de ejecución.

La copia de semilla ocurre una vez, al inicio del proceso. Las pruebas usan un directorio temporal propio y no leen ni escriben estos dos archivos.

`data/hallazgos.example.json` contiene 12 hallazgos ficticios, con las cinco áreas, las tres criticidades y los dos estados operables. Sus identificadores son UUID fijos de demostración. `ultimoCorrelativo` es 12. La aplicación no regenera ese archivo.

## Campos derivados

La respuesta de un hallazgo puede incluir `plazo`, con `condicion`, `diasRestantes` y `diasAtraso`. Los indicadores pueden incluir cantidades y porcentajes de vencimiento. Esos valores se calculan al consultar, con el día civil de America/Santiago, y no forman parte del JSON persistido.
