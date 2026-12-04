# Auditoría de seguridad

Prototipo académico local, sin autenticación. No está preparado para producción. Cualquier proceso en la misma máquina puede usar la API.

`npm.cmd audit` terminó con código 0 y el texto `found 0 vulnerabilities`. No se ejecutó `npm audit fix` ni `--force`.

## Revisado

| Tema | Resultado |
|---|---|
| Validación | `prepararHallazgo` exige los campos de negocio, catálogos y fechas. El compromiso no puede ser anterior a la detección. El controlador rechaza catálogos de filtro inválidos. |
| XSS | El JavaScript de `public/assets/js` inserta datos con `textContent`. No hay `innerHTML` ni `eval` en ese código. |
| Campos protegidos | Identificador, código, estado, evidencia, cierre y fechas de auditoría se rechazan en la entrada. `editar` solo reescribe campos de negocio. |
| Errores | El 500 dice «No se pudo completar la operación.» El arranque no imprime la traza. |
| Archivos internos | El estático sirve `public/` con `dotfiles: "deny"`. `/src/server.js`, `/package.json`, `/data/hallazgos.json` y `/node_modules/...` responden 404. El identificador de ruta rechaza `..`, `/` y `\`. |
| Persistencia | Se escribe un temporal, se valida el documento y luego se renombra. Un archivo corrupto no se sobrescribe. |
| Cabeceras | Corregido en esta fase: `nosniff`, `no-referrer`, `X-Frame-Options: DENY` y `Permissions-Policy` sin cámara, micrófono ni geolocalización. `x-powered-by` permanece desactivado. |
| Límite de cuerpo | JSON limitado a 100 kb. |
| Dependencias | `npm.cmd audit`: 0 vulnerabilidades. |
| Secretos | No hay credenciales ni `.env` en el código de la aplicación. |
| Escucha | `leerConfig` rechaza un host distinto de `127.0.0.1`. |

## Pendiente para la estabilización

- No hay Content-Security-Policy. Una política estricta puede impedir que Chart.js pinte el canvas. Hace falta probarla en el navegador antes de activarla.
- No hay límite de frecuencia de peticiones. Un limitador propio puede romper la suite. No corresponde a este prototipo local.
- `reemplazarArchivo` puede borrar el JSON de ejecución si `rename` falla y el proceso cae antes de copiar el temporal. El camino habitual no lo hace.
- DEF-001, el foco y Escape del formulario, se corrigió en la fase 10. No era un control de acceso.
- Sin autenticación ni autorización. Fuera del alcance del prototipo.
