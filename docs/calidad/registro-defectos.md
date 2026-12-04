# Registro de defectos — Fase 06

Solo se registran defectos reproducidos por una ejecución de esta fase. No se corrige el producto en este documento: la corrección queda para una fase controlada, antes de SC-001.

## DEF-001 El formulario no recibe el foco y Escape no lo cierra

| Campo | Valor |
|---|---|
| Tipo | Defecto de accesibilidad |
| Criticidad | Alta |
| Requerimiento | RF-02, uso del formulario de alta |
| Criterio | CA-028, de forma parcial: el criterio exige mostrar el error y operar el formulario. El mensaje sí aparece; el foco inicial y Escape no. |
| Estado | Corregido en la fase 10 |
| Archivos | `public/assets/js/forms.js`, `public/index.html` (`#modal-hallazgo`) |

Descripción. Al abrir «Nuevo hallazgo» con Enter, el foco permanece en el botón `#nuevo-hallazgo`. Pulsar Escape no cierra el diálogo. La comprobación espera el evento `shown.bs.modal` antes de leer `document.activeElement`.

Pasos. Viewport 1366×768. Abrir `http://127.0.0.1:3011/`. Pulsar Tab hasta «Gestión de hallazgos» y activar con Enter. Enfocar «Nuevo hallazgo» y pulsar Enter. Leer el elemento activo. Pulsar Escape.

Datos. Instancia aislada con la semilla de ejemplo copiada a `tmp/e2e/hallazgos.json`. No se usan los 12 hallazgos de `data/hallazgos.json`.

Resultado esperado. El foco queda dentro de `#modal-hallazgo` y Escape oculta el diálogo, devolviendo el foco a «Nuevo hallazgo».

Resultado obtenido. El foco queda en `BUTTON#nuevo-hallazgo`. El diálogo sigue visible después de Escape.

Evidencia. `npm.cmd run test:e2e`, prueba «el teclado mueve el foco, activa secciones y cierra el formulario», 3 de diciembre de 2026. Salida: «El foco quedó en BUTTON#nuevo-hallazgo Nuevo hallazgo» y el diálogo continuó visible durante el tiempo de espera de 8 segundos. Traza en `test-results/`, excluida del repositorio.

Posible causa. `Modal.show()` se invoca desde el click que dispara Enter, y el foco no queda retenido dentro del diálogo. La navegación por Tab hasta las secciones sí funciona: el fallo aparece al abrir el modal.

Propuesta. Mover el foco al diálogo cuando termina de mostrarse y asegurar que Escape lo cierre aunque la apertura haya sido por teclado. Agregar la regresión en la prueba que hoy falla. No cambiar la regla de negocio.

Corrección en la fase 10. `mostrarDialogo` en `public/assets/js/apoyo.js` mueve el foco al primer campo cuando el diálogo recibe la clase `show` y otra vez al terminar la animación. Si Escape llega durante la apertura, el cierre espera a `shown.bs.modal`, porque Bootstrap ignora `hide()` mientras la transición está en curso. Al ocultarse, el foco vuelve al botón que abrió el diálogo. La misma prueba de teclado quedó verde, sin cambiar sus aserciones.

## DEF-002 La vista de 768 px de ancho desplaza la página en horizontal

| Campo | Valor |
|---|---|
| Tipo | Defecto visual |
| Criticidad | Baja |
| Requerimiento | Presentación responsive de la gestión de hallazgos |
| Criterio | No hay un CA numerado exclusivo. Se relaciona con el uso del listado en ancho intermedio. |
| Estado | Corregido en SC-001 |
| Archivos | `public/assets/css/components.css` (`.tabla-contenedor`) |

Descripción. En 768×1024, después de abrir Gestión de hallazgos, `documentElement.scrollWidth` mide 1024 px y la ventana 768 px. El elemento que más se extiende es el panel de detalle cerrado: `div#detalle.offcanvas.offcanvas-end.detalle-lienzo`, con el borde derecho en 1408 px.

Pasos. Viewport 768×1024. Cargar la aplicación aislada. Abrir Gestión de hallazgos desde el menú offcanvas. Medir `scrollWidth` y `clientWidth`.

Datos. Los mismos de la instancia E2E. El listado de demostración está visible en tabla, porque el corte de tarjetas es menor a 768 px.

Resultado esperado. La página no crece más que la ventana. El desplazamiento horizontal, si hace falta, queda dentro de la tabla.

Resultado obtenido. La página queda 256 px más ancha que la ventana. En 1920×1080, 1366×768 y 390×844 la misma medición no desborda.

Evidencia. Prueba «se presenta sin desborde horizontal en 768×1024». Mensaje: `scroll 1024px, ventana 768px, extremo 1408px en div#detalle.offcanvas.offcanvas-end.detalle-lienzo`. Captura de la ejecución fallida en `test-results/`, no versionada.

Posible causa. El offcanvas de detalle, aunque está cerrado, participa del ancho desplazable en ese viewport. En los otros tres anchos medidos no ocurre.

Propuesta. Sacar el panel cerrado del flujo de desplazamiento sin impedir abrirlo. Conservar la prueba que hoy falla como regresión.

Corrección en SC-001. La causa comprobada fue la tabla de `min-width: 68rem`: el offcanvas cerrado era el extremo visual por su transformación, pero ocultarlo no reducía `scrollWidth`. `.tabla-contenedor` quedó con `contain: paint` y `overflow-x: auto`. Tras el cambio, las pruebas de 1920, 1366, 768 y 390 aprobaron. El detalle sigue abriéndose.

## Observaciones que no son defectos

- `PATCH /api/hallazgos` responde 404 con «El recurso no existe.». El contrato publicado no promete 405. Queda anotado para no inventar ese código.
- Un `Content-Type: text/plain` no se interpreta como hallazgo. La API responde 400 y el error de cuerpo, porque Express solo analiza `application/json`.
- La validación al salir de un campo puede mover el foco si el formulario ya tiene un error. No quedó una prueba fallida que lo aisle de un llenado normal: el alta válida en un formulario recién abierto sí se completa.
