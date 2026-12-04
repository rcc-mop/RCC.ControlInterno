# Fase 05 — Interfaz gráfica

## Resultado

La interfaz de RCC Control quedó operable en local. El backend de la fase 04 se conservó. El puerto predeterminado sigue siendo 3000. En este equipo ese puerto está ocupado, así que la instancia de demostración escucha en `127.0.0.1:3001`.

## Dependencias

`npm.cmd ls --depth=0`, resuelto por el lockfile:

- bootstrap 5.3.9
- bootstrap-icons 1.13.2
- chart.js 4.6.2
- express 5.3.0

No se instalaron versiones preliminares ni frameworks de interfaz. `scripts/preparar-recursos.js` copia los archivos usados a `public/vendor`.

## Puerto

`PORT=3001` arrancó con el texto `RCC Control escucha en http://127.0.0.1:3001`. No se cerró el proceso que ocupa el puerto 3000. Un `PORT` inválido termina con «El puerto no es válido. Use un número entero entre 0 y 65535. El valor predeterminado es 3000.»

## Pruebas automatizadas

Línea base de la fase 04: 43 pruebas, 0 fallidas.

Después de la interfaz, `npm.cmd test` terminó con código 0:

- tests 47
- pass 47
- fail 0
- duration_ms 674.911

Las cuatro pruebas nuevas cubren el puerto 3001, los puertos inválidos, el mensaje de puerto inválido y la publicación de la interfaz sin exponer directorios internos. Las 43 anteriores siguen en la misma corrida.

## Recorrido en el navegador

En `http://127.0.0.1:3001/`, con tema oscuro heredado del sistema y luego tema claro:

- Panel: tarjetas 12, 7, 5 y 4. Tres gráficos y resumen textual con los mismos conteos. Sin desborde horizontal en 1920×1080.
- Búsqueda `inventario`: 1 resultado, H-0001. Búsqueda `zzzz`: «La búsqueda no tiene coincidencias.»
- Paginación: página 2 con H-0011 y H-0012.
- Formulario vacío: ocho avisos con `role="alert"` y foco en el título.
- Detalle de H-0001 con código, estado, criticidad, fechas y acción.
- Cancelar eliminación: H-0001 siguió Pendiente y el total siguió en 12.
- Indicadores: la vista muestra los mismos conteos.
- 1366×768 y 1440×900: menú lateral visible y sin desborde.
- 390×844: menú offcanvas, tabla oculta y tarjetas visibles, sin desborde de página.
- `localStorage` `rcc-tema` pasó de `light` a `dark` al usar el botón.

En `http://127.0.0.1:3010/`, con datos temporales:

- Alta de H-0013. Toast «Hallazgo creado».
- Edición del título. Toast «Hallazgo actualizado».
- Inicio de ejecución. Toast «Ejecución iniciada». El listado dejó de ofrecer eliminar e iniciar.
- Alta y eliminación confirmada de H-0014. Toast «Hallazgo eliminado». La búsqueda quedó en «La búsqueda no tiene coincidencias.»

## Datos de demostración

Después del recorrido:

- SHA-256 de `data/hallazgos.example.json`: `77C459A9D92D2EA73DE407BFA6593DF51F1AC401833EA2533F10612CDEDB2D14`
- SHA-256 de `data/hallazgos.json`: el mismo valor
- `GET /api/indicadores` en el puerto 3001: total 12

## Capturas

Archivos reales en `docs/evidencias/capturas/`:

- `panel-oscuro.png`
- `panel-claro.png`
- `listado-oscuro.png`
- `listado-claro.png`
- `formulario-oscuro.png`
- `detalle-oscuro.png`
- `eliminar-oscuro.png`
- `listado-movil.png`

## Correcciones durante la revisión

- El código de la tabla se partía en dos líneas. Quedó en una sola línea y la tabla se desplaza dentro de su contenedor.
- El botón de menú móvil se veía en escritorio porque otra regla de botón lo volvía a mostrar. En 1920 px queda oculto.
- «La descripción es obligatorio» y «La acción correctiva es obligatorio» quedaron en femenino. Una fecha vacía dice que es obligatoria.

## Limitaciones

- No hay prueba automatizada del DOM ni de los gráficos.
- La tecla Tab enviada por la herramienta de revisión no movió el foco. Los controles son botones y enlaces nativos, y el contorno de foco está definido para `:focus-visible`.
- CA-019 sigue parcial: no hay vencidos ni próximos vencimientos.
- No hay filtros avanzados, cierre, evidencia editable, autenticación ni exportación.
- El puerto 3000 no quedó libre. La URL operativa de esta fase es `http://127.0.0.1:3001/`.
