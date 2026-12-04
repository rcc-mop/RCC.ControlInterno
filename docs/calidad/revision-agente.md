# Revisión del agente revisor-calidad

El agente está en `.cursor/agents/revisor-calidad.md`. Esta sesión no puede adoptar ese archivo como identidad propia: Cursor lo ofrece al elegir el agente en la interfaz. La revisión se ejecutó en un contexto independiente, con las mismas instrucciones y sin permiso para modificar archivos. Identificador de esa ejecución: `e16aba16-d70c-435a-9632-73cf37c42c32`.

No se reejecutó Playwright en esa revisión. Los hallazgos salen del código y de las pruebas leídas.

## Hallazgos

| Criticidad | Dónde | Evidencia | Efecto |
|---|---|---|---|
| Alta | `public/assets/js/forms.js`, `abrirCreacion` y `abrirEdicion` | Ambas llaman a `Modal.getOrCreateInstance(...).show()` y no mueven el foco al diálogo. DEF-001 sigue abierto. | Abrir con Enter puede dejar el foco en «Nuevo hallazgo». Escape no cierra el diálogo si el foco está fuera. |
| Media | `validarEnVivo` en `forms.js` y `mostrarErrores` en `apoyo.js` | Cada desenfoque valida todo el formulario y, si hay errores, enfoca el primer campo inválido. | Con el título vacío, Tab puede volver al primer campo. Observación ya anotada; no hay una prueba que la aísle. |
| Baja | `reemplazarArchivo` en `src/repositories/hallazgoRepository.js` | Si `rename` falla con `EPERM` o `EEXIST`, borra el destino y luego copia el temporal. | Una caída entre el borrado y la copia deja el JSON de ejecución ausente. El `rename` exitoso no pasa por ese camino. |

`public/assets/js/confirmaciones.js` abre sus diálogos con el mismo `Modal.show()` sin devolver el foco. La prueba de teclado no los cubre. Queda como riesgo de regresión al corregir DEF-001.

## Lo que no es defecto

- `leerConfig` solo admite `127.0.0.1`. No hay `0.0.0.0`.
- El 500 de `manejadorErrores` no incluye traza ni ruta. El JSON está limitado a 100 kb.
- Las cabeceras de `cabecerasLocales` están activas y `x-powered-by` está desactivado. El estático niega dotfiles.
- `asegurarIdentificador` rechaza vacío, longitud excesiva, `..`, `/` y `\`.
- `prepararHallazgo` rechaza identificador, código, estado, evidencia, cierre y fechas de auditoría.
- El plazo se calcula en el servidor con el día civil de `America/Santiago` y no se persiste.
- La interfaz revisada inserta texto con `textContent`. No se declara conformidad WCAG.

## Criterios

- CA-019 está cubierto por la prueba de integración con reloj fijo.
- CA-028 sigue parcial por DEF-001.
- CA-034 sigue parcial: el E2E copia `data/hallazgos.example.json` hacia `tmp/e2e/` y no escribe `data/hallazgos.json`.

## Riesgo de regresión

Corregir el foco del modal puede chocar con el desenfoque que vuelve al primer error. Los nombres de plazo (`vence-hoy`, `proximo`, `proximos-incluye-hoy`, `requiere-atencion`) y el umbral de 7 días están repetidos entre `fechas.js`, el servicio, el controlador, `apoyo.js` y el panel. Cambiar uno solo desalinea API, filtro y tarjetas.

## Limitación

Prototipo académico local, sin autenticación. Cualquier proceso de la máquina puede llamar a la API. No está preparado para producción.
