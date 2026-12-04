# Arquitectura

RCC Control es una aplicación local de una sola persona usuaria. El navegador habla con Express en el mismo origen. Express sirve la interfaz y la API. El dominio no conoce HTTP. El repositorio es el único que conoce la ruta del JSON.

```mermaid
flowchart LR
  navegador[Navegador]
  subgraph proceso [Proceso Node en 127.0.0.1:3000]
    estaticos[public]
    rutas[rutas]
    controladores[controladores]
    validadores[validadores]
    servicios[servicios]
    repositorio[repositorio JSON]
  end
  semilla["data/hallazgos.example.json"]
  ejecucion["data/hallazgos.json"]

  navegador --> estaticos
  navegador --> rutas
  rutas --> controladores
  controladores --> validadores
  controladores --> servicios
  servicios --> repositorio
  semilla -.->|copia solo al arrancar, si falta la ejecución| ejecucion
  repositorio --> ejecucion
```

## Capas

| Módulo previsto | Responsabilidad |
|---|---|
| `src/server.js` | Arranque, copia inicial de la semilla y escucha en `127.0.0.1` |
| `src/app.js` | Express, JSON, estáticos y montaje de rutas |
| `src/config.js` | Host `127.0.0.1` y puerto `3000` por defecto |
| `src/routes/hallazgos.js` | Verbos y caminos de hallazgos |
| `src/routes/indicadores.js` | `GET /api/indicadores` |
| `src/controllers/hallazgosController.js` | Traduce petición y estado HTTP. Sin reglas de negocio |
| `src/controllers/indicadoresController.js` | Traduce la consulta de indicadores |
| `src/validators/hallazgoValidator.js` | RN-03, RN-04 y RN-05 sobre el cuerpo recibido |
| `src/services/hallazgoService.js` | Códigos, estados, búsqueda, indicadores y transiciones |
| `src/repositories/hallazgoRepository.js` | Lectura y escritura del documento JSON |
| `src/middleware/manejadorErrores.js` | Respuestas de error en español, sin trazas |
| `src/inicializarDatos.js` | Copia la semilla solo si falta el archivo de ejecución |
| `public/` | HTML, CSS, módulos y recursos de Bootstrap, Bootstrap Icons y Chart.js. Consume `/api` del mismo origen |
| `tests/unit/` | Validadores, servicio y repositorio con directorio temporal |
| `tests/integration/` | API HTTP sobre un puerto efímero y datos temporales |

Express, Bootstrap 5.3, Bootstrap Icons y Chart.js son dependencias locales. No hay React, Angular, Vue, jQuery, Tailwind ni un compilador de interfaz. La cola de escritura usa promesas de Node. `scripts/preparar-recursos.js` copia a `public/vendor` solo el CSS, el JavaScript y las fuentes que la página usa. Express no publica `node_modules`.

## Arranque

El valor por defecto es `127.0.0.1:3000`. `PORT` acepta un entero entre 0 y 65535. Un valor vacío usa 3000. Un valor inválido detiene el arranque con un mensaje en español y el código `PUERTO_NO_PERMITIDO`. `HOST` distinto de `127.0.0.1` se rechaza. Si el puerto ya está ocupado, el proceso termina e informa el número, sin mostrar rutas ni la traza, y no elige otro puerto.

La interfaz se abre en `http://127.0.0.1:<puerto>/`. No está previsto abrir `public/index.html` como archivo local, porque la página debe consumir la API del mismo origen.

El cuerpo JSON aceptado tiene un límite de 100 KB.

## API REST

| Método y camino | Uso | Éxito |
|---|---|---|
| `GET /api/hallazgos` | Listar. `q` opcional aplica RN-11 | 200 y arreglo |
| `GET /api/indicadores` | Indicadores vigentes de RN-10 | 200 y objeto |
| `GET /api/hallazgos/:id` | Detalle | 200 y hallazgo |
| `POST /api/hallazgos` | Alta en Pendiente | 201 y hallazgo |
| `PUT /api/hallazgos/:id` | Edición de campos de negocio | 200 y hallazgo |
| `DELETE /api/hallazgos/:id` | Eliminar si está Pendiente | 204 sin cuerpo |
| `POST /api/hallazgos/:id/en-ejecucion` | RF-10 | 200 y hallazgo |
| `POST /api/hallazgos/:id/cerrar` | RF-19. Otro método responde 405 | 200 y hallazgo cerrado |

`GET /api/indicadores` está separado de `/api/hallazgos/:id`. La fase 04 fija ese camino para que el recurso de indicadores no se interprete como un identificador. No se ofrece `GET /api/hallazgos/indicadores`.

La transición Pendiente → En ejecución se conserva en `POST /api/hallazgos/:id/en-ejecucion`. El cierre no comparte esa ruta ni la edición general. El controlador valida la evidencia y el servicio decide si el estado permite cerrar.

### Cuerpos de error

Validación, estado 400:

```json
{
  "errores": [
    { "campo": "fechaComprometida", "mensaje": "La fecha comprometida no puede ser anterior a la fecha de detección." }
  ]
}
```

Regla de negocio que choca con el estado actual, estado 409:

```json
{ "mensaje": "No se puede eliminar un hallazgo en ejecución." }
```

Identificador inexistente, estado 404:

```json
{ "mensaje": "El hallazgo no existe." }
```

Fallo interno, estado 500, con un mensaje genérico en español. La respuesta no incluye la traza, la ruta del disco ni el contenido del archivo.

Un cuerpo que intenta fijar Cerrado, en el alta o en la edición, responde 400 y no escribe.

## Flujo de un alta

```mermaid
sequenceDiagram
  participant N as Navegador
  participant C as Controlador
  participant V as Validador
  participant S as Servicio
  participant P as Repositorio
  N->>C: POST /api/hallazgos
  C->>V: validar campos de negocio
  alt hay errores
    V-->>C: errores
    C-->>N: 400
  else datos válidos
    C->>S: registrar
    S->>P: encolar lectura y escritura
    P-->>S: hallazgo con id, código y Pendiente
    S-->>C: hallazgo
    C-->>N: 201
  end
```

## Concurrencia dentro del proceso

Toda lectura-modificación-escritura del documento entra en una cola de promesas del repositorio. La siguiente operación espera a que la anterior termine, tanto si tuvo éxito como si falló.

Dentro de la cola, el repositorio:

1. Lee el documento de ejecución, o usa el documento vacío si el archivo no está.
2. Aplica el cambio en memoria, incluido el correlativo cuando corresponde.
3. Serializa el documento completo, con sangría de dos espacios.
4. Lo escribe en un archivo temporal del mismo directorio.
5. Renombra el temporal al archivo de ejecución. En Windows, si el destino existe, lo quita y completa el renombrado antes de atender la siguiente operación de la cola.

La cola no coordina dos procesos Node distintos. La persistencia JSON está diseñada para una única instancia de Node.js y no es una solución de concurrencia distribuida.

Una caída entre borrar el destino y terminar el renombrado puede perder el archivo. El arranque siguiente vuelve a copiar la semilla solo si el archivo de ejecución sigue ausente. Ese riesgo queda aceptado para esta aplicación local.

Si el archivo de ejecución existe y no se puede interpretar, o no cumple la estructura del modelo, el proceso lo considera corrupto. No lo sobrescribe con la semilla ni con un documento vacío. El arranque se detiene y las peticiones posteriores, si el archivo se corrompe con el servidor ya iniciado, responden 500 sin devolver la traza, la ruta ni el contenido.

No hay autenticación. El prototipo académico solo acepta conexiones en `127.0.0.1`. El cuerpo JSON se limita a 100 KB. Los identificadores recibidos no se usan como rutas de archivo y se rechaza cualquier segmento `..`.

## Interfaz

Una página en `public/index.html`, con CSS propio y JavaScript nativo, organizada en regiones: indicadores, búsqueda, listado, formulario y detalle. En un ancho de teléfono las regiones se apilan y los controles siguen siendo operables con teclado.

Cada campo del formulario tiene etiqueta visible. Los errores de la API se muestran en texto junto al campo, no solo con color. Eliminar pide confirmación explícita. La acción «Pasar a en ejecución» queda separada del botón de guardar.

## Pruebas

- Unitarias: validador, correlativo, transición, indicadores, búsqueda y repositorio sobre un directorio temporal.
- Integración: la API completa, con `HOST` loopback y `PORT` efímero, sin tocar `data/hallazgos.json` ni la semilla.
- Regresión: cada corrección de defecto agrega o conserva un caso que reproduce el fallo.

Los criterios de `docs/criterios-aceptacion.md` definen el resultado que esas pruebas deben comprobar.
