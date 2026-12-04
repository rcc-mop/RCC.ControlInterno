# Plan de pruebas de la interfaz

## Automatizadas

`npm.cmd test` cubre la API, el puerto y la publicación estática. La prueba `la interfaz y los recursos locales se sirven sin exponer el servidor` pide `/`, el CSS de Bootstrap, el CSS de los iconos y Chart.js, y comprueba que `node_modules`, `data`, `src` y `package.json` respondan 404.

No hay pruebas `node:test` del DOM. El proyecto no incorpora un navegador ni un DOM de pruebas.

## Manual

Recorrido sobre `http://127.0.0.1:3001/` con los 12 hallazgos de demostración, y operaciones que escriben sobre una segunda instancia en `127.0.0.1:3010` con una copia temporal de la semilla.

1. Carga del panel y cifras de la API.
2. Gráficos y resumen textual.
3. Navegación a hallazgos, indicadores y acerca.
4. Búsqueda `inventario`, búsqueda sin coincidencias y paginación.
5. Formulario vacío, con mensajes por campo.
6. Detalle de H-0001.
7. Cancelar la eliminación de H-0001.
8. Alta, edición, inicio de ejecución y eliminación en la instancia temporal.
9. Ocultar eliminar e iniciar cuando el estado es En ejecución.
10. Tema claro y oscuro, y clave `rcc-tema`.
11. Anchos 1920, 1440, 1366, 768 y 390, sin desborde de la página.
12. Recursos sin respuestas 404.

Las escrituras de prueba no usan `data/hallazgos.json` ni `data/hallazgos.example.json`.
