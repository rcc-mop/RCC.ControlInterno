# Arquitectura frontend

La página es una sola, `public/index.html`. Las secciones se muestran con el hash `#panel`, `#hallazgos`, `#indicadores` y `#acerca`. No hay un compilador ni un enrutador externo.

## Módulos

| Archivo | Responsabilidad |
|---|---|
| `tema-inicial.js` | Aplica el tema antes del primer pintado |
| `app.js` | Ordena el arranque y el evento `datos` |
| `api.js` | `fetch` relativo y errores HTTP |
| `navigation.js` | Vistas, menú y migas |
| `dashboard.js` | KPI y recientes |
| `charts.js` | Dona, barras y resumen textual |
| `hallazgos.js` | Búsqueda, orden y paginación |
| `forms.js` | Alta y edición |
| `detalle.js` | Offcanvas de detalle |
| `confirmaciones.js` | Eliminar e iniciar ejecución |
| `notifications.js` | Toasts |
| `theme.js` | Preferencia claro u oscuro |
| `apoyo.js` | Fechas, catálogos y errores de formulario |

`localStorage` guarda solo `rcc-tema` y `rcc-menu`. Los hallazgos no se guardan en el navegador. Los textos de la API se asignan con `textContent`.

## Recursos de terceros

`npm.cmd install` deja Bootstrap 5.3.9, Bootstrap Icons 1.13.2 y Chart.js 4.6.2 en `node_modules`. `scripts/preparar-recursos.js` corre en `postinstall` y `prestart` y copia a `public/vendor` el CSS, el bundle, el UMD de Chart.js y las fuentes `.woff` y `.woff2`. La página no llama a un CDN. Express publica `public/` y responde 404 a `node_modules`, `data`, `src` y `package.json`.

## Contrato usado

La interfaz no cambia la API. Usa `GET` y `POST /api/hallazgos`, `GET`, `PUT` y `DELETE /api/hallazgos/:id`, `POST /api/hallazgos/:id/en-ejecucion` y `GET /api/indicadores`. La búsqueda envía `q`. El orden y la paginación ocurren en el navegador. Una respuesta antigua de búsqueda no reemplaza una posterior.

El cambio de backend de esta fase está en la lectura de `PORT`: entero de 0 a 65535, predeterminado 3000, sin cambio silencioso de puerto.
