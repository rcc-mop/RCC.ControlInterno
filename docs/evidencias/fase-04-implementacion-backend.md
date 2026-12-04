# Fase 04 — Implementación del backend y persistencia

## Objetivo

Dejar operable la API local de RCC Control: hallazgos, búsqueda, indicadores de cantidad, persistencia JSON y pruebas. Sin interfaz gráfica, sin vencimientos, sin filtros avanzados y sin cierre de hallazgos.

## Ajustes documentales

| Ajuste | Motivo |
|---|---|
| Vencidos y próximos vencimientos quedan en SC-001 | La fase 04 no implementa el calendario de vencimientos |
| Filtros por área, criticidad y estado quedan en SC-001 | La búsqueda vigente es solo el parámetro `q` |
| La lógica futura de vencimientos usará America/Santiago | Queda escrito antes de implementar esa regla |
| Se conserva `POST /api/hallazgos/:id/en-ejecucion` | La transición no forma parte de la edición general |
| Cerrado sigue reservado | No hay especificación funcional de cierre |
| Indicadores publicados en `GET /api/indicadores` | La fase 04 separa ese recurso de `/api/hallazgos/:id` |
| CA-012, CA-020 y CA-028 quedan diferidos a la interfaz | El backend no dibuja páginas ni diálogos |
| CA-019 conserva su identificador y difiere solo la parte de vencidos | No se borra el resultado original |

## Incrementos ejecutados

Del plan: incrementos 1 a 6, limitados al backend. El incremento 7, la interfaz, no se ejecutó.

## Dependencias

| Paquete | Versión | Papel |
|---|---|---|
| Node.js | v22.17.0 | Entorno ya instalado |
| npm | 10.9.2 | Entorno ya instalado |
| express | 5.3.0 | Única dependencia directa. `npm.cmd install express` resolvió la versión actual del registro |

`package-lock.json` fue generado por esa instalación. No se agregó otra dependencia directa. No se modificó la configuración global de npm ni se inicializó Git.

## Endpoints

| Método y camino | Éxito |
|---|---|
| `GET /api/hallazgos` | 200 y arreglo. `q` opcional |
| `GET /api/hallazgos/:id` | 200 y hallazgo |
| `POST /api/hallazgos` | 201, siempre Pendiente |
| `PUT /api/hallazgos/:id` | 200 y hallazgo editado |
| `DELETE /api/hallazgos/:id` | 204 si está Pendiente |
| `POST /api/hallazgos/:id/en-ejecucion` | 200 si estaba Pendiente |
| `GET /api/indicadores` | 200 con total, por estado, por criticidad y por área |

## Decisiones técnicas

- La aplicación se construye con `crearApp` y no escucha un puerto hasta `arrancar`.
- Los identificadores son UUID v4 de `crypto.randomUUID`.
- El código usa `H-` y al menos cuatro dígitos. `ultimoCorrelativo` no retrocede.
- Una entrada con campos reservados, desconocidos o inválidos responde 400 y no escribe.
- Las escrituras del mismo proceso pasan por una cola. El reemplazo usa un archivo temporal.
- Un JSON ilegible o con estructura distinta no se sobrescribe.
- La persistencia sirve a una sola instancia de Node.js. No coordina varios procesos.
- No hay autenticación. El prototipo académico solo acepta `127.0.0.1`.
- La semilla tiene 12 hallazgos ficticios: 7 Pendiente, 5 En ejecución; criticidades 4 Alta, 4 Media y 4 Baja; las cinco áreas. Evidencia y fecha de cierre están en `null`. `ultimoCorrelativo` es 12.

## Comandos y resultados

`npm.cmd test` terminó con código 0:

```text
# tests 43
# pass 43
# fail 0
# cancelled 0
# skipped 0
# duration_ms 652.6936
```

Esa corrida incluye la regresión del puerto ocupado. La corrida anterior, antes de ese ajuste, tuvo 42 pruebas en verde y código 0.

`npm.cmd ls express --depth=0` informó `express@5.3.0`.

`npm.cmd start` terminó con código 1 y este mensaje en la salida de error:

```text
No se pudo iniciar RCC Control porque el puerto 3000 ya está en uso.
```

El puerto `127.0.0.1:3000` estaba ocupado por otro proceso local. No se cerró ese proceso. La semilla no cambió: su SHA-256 antes y después del intento fue `77C459A9D92D2EA73DE407BFA6593DF51F1AC401833EA2533F10612CDEDB2D14`.

Como el puerto previsto no pudo abrirse, la comprobación HTTP de los datos reales se hizo con `arrancar` en `127.0.0.1` y un puerto efímero. El proceso de esa comprobación se cerró al terminar. Resultado:

```text
ADDRESS=127.0.0.1
PORT=40793
LISTA_HTTP=200 CANTIDAD=12 PRIMERO=H-0001
INDICADORES_HTTP=200 TOTAL=12 VENCIDOS=false
DETALLE_HTTP=200 CODIGO=H-0001 ESTADO=Pendiente
AUSENTE_HTTP=404
```

## Criterios

Cumplidos por la suite, sobre directorios temporales y puertos efímeros de loopback: CA-001, CA-002, CA-003, CA-004, CA-005, CA-006, CA-007, CA-008, CA-009, CA-010, CA-011, CA-013, CA-014, CA-015, CA-016, CA-017, CA-018, CA-021, CA-022, CA-023, CA-024, CA-025, CA-026, CA-027, CA-029, CA-030, CA-031, CA-033, CA-034, CA-035 y CA-036.

CA-019 está cumplido en total, por estado, por criticidad y por área. La afirmación de vencidos permanece diferida a SC-001 y no se declaró cumplida.

CA-032 está cumplido en la configuración por defecto (`127.0.0.1` y puerto 3000) y en el rechazo de `0.0.0.0`. La escucha real en el puerto 3000 no quedó verificada: el intento de `npm.cmd start` no pudo enlazar el puerto.

Diferidos, con su identificador conservado:

| Criterio | Destino |
|---|---|
| CA-012 | Fase de interfaz. La confirmación visual no está implementada |
| CA-019, parte de vencidos | SC-001. Zona horaria prevista: America/Santiago |
| CA-020 | Fase de interfaz |
| CA-028 | Fase de interfaz |

## Problemas y correcciones

El primer `npm.cmd start` falló porque el puerto 3000 ya estaba ocupado. El mensaje inicial solo decía que el arranque no fue posible. Se agregó un texto en español que nombra el puerto y omite rutas y trazas, con una prueba de regresión. La suite posterior quedó en 43 pruebas superadas y 0 fallidas.

No se modificaron criterios para disimular el puerto ocupado.

## Limitaciones

- Sin interfaz, sin filtros avanzados, sin vencimientos y sin estado Cerrado.
- La cola de escritura no protege dos procesos Node a la vez.
- En esta máquina el puerto 3000 sigue ocupado. Hay que liberarlo antes de usar `npm.cmd start`.
- `data/hallazgos.json` existe, está ignorado por Git y coincide con la semilla. El arranque lo creó antes de intentar escuchar.

## Archivos de esta fase

Código: `src/app.js`, `src/server.js`, `src/config.js`, `src/catalogos.js`, `src/codigos.js`, `src/documentoHallazgos.js`, `src/errores.js`, `src/inicializarDatos.js`, controladores, rutas, servicio, validador, repositorio y middleware.

Datos: `data/hallazgos.example.json` y, como ejecución local ignorada, `data/hallazgos.json`.

Pruebas: `tests/unit/` y `tests/integration/hallazgos.api.test.js`.

Proyecto: `package.json` y `package-lock.json`.

Documentación actualizada: `AGENTS.md`, `docs/contexto.md`, `docs/requerimientos.md`, `docs/reglas-negocio.md`, `docs/modelo-datos.md`, `docs/arquitectura.md`, `docs/criterios-aceptacion.md` y `docs/plan-implementacion.md`.
