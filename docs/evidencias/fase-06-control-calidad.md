# Fase 06 — Control de calidad

Informe de cierre. La fase se detiene aquí. No se inicia SC-001.

## 1. Resumen ejecutivo

La línea base de 47 pruebas se conservó y se amplió con 15 pruebas de Node y 17 de navegador. `npm.cmd test` termina en 62 aprobadas y salida 0. `npm.cmd run test:e2e` termina en 15 aprobadas, 2 fallidas y salida 1. Esos dos fallos son defectos del producto, DEF-001 y DEF-002, y quedan abiertos. La semilla y los 12 hallazgos de demostración no cambiaron. La aplicación de uso normal sigue en `http://127.0.0.1:3001/`.

## 2. Línea base de 47 pruebas

`npm.cmd test` antes de los archivos de esta fase: 47 aprobadas, 0 fallidas, 0 omitidas, `duration_ms` 651.2125, salida 0. El inventario de cada una está en `docs/calidad/inventario-pruebas.md`.

## 3. Dependencias instaladas

`@playwright/test` 1.65.2, solo en `devDependencies`. Chromium 159.0.8154.6. El mismo instalador trajo el shell headless, FFmpeg y Winldd propios de ese Chromium. No hay Firefox ni WebKit. Node v22.17.0 acepta esa versión: la instalación y la ejecución terminaron sin error de compatibilidad. `package-lock.json` quedó actualizado. Las reglas de `pruebas.mdc` y `convenciones.mdc` autorizan Playwright únicamente para el E2E.

## 4. Estructura de pruebas

```text
tests/
├── unit/
├── integration/
├── e2e/
│   └── servidor-aislado.js
├── helpers/
playwright.config.js
```

El directorio real es `tests/`, no `test/`. El servidor aislado escucha solo en `127.0.0.1:3011`, copia la semilla a `tmp/e2e/` y no reutiliza el proceso del puerto 3001.

## 5. Pruebas nuevas

PU-V01 a PU-V08, PU-D01 a PU-D04, PI-C01 a PI-C03 y PE-01 a PE-17. El detalle está en el inventario.

## 6. Resultados por tipo

| Suite | Aprobadas | Fallidas | Omitidas | Duración | Salida |
|---|---:|---:|---:|---|---:|
| Línea base Node | 47 | 0 | 0 | 651.2125 ms | 0 |
| Node al cierre, dentro de `test:all` | 62 | 0 | 0 | 659.0523 ms | 0 |
| E2E, dentro de `test:all` | 15 | 2 | 0 | 35.3 s | 1 |
| `npm.cmd run test:all` | 77 en total, contadas una vez | 2 | 0 | la suma de las dos partes | 1 |
| `npm.cmd run test:coverage` | 62 | 0 | 0 | 847.8751 ms | 0 |

## 7. Cobertura de código

Líneas 91.52 %, ramas 86.67 %, funciones 93.68 %, con el informe nativo de Node 22. El archivo más bajo es `src/server.js` (34.33 % de líneas) porque el arranque de consola no entra en `node:test`. El E2E sí ejecuta `arrancar`, pero esa corrida no alimenta el informe de cobertura. La tabla completa está en `docs/calidad/resultados-pruebas.md`.

## 8. Criterios cumplidos

CA-001 a CA-018, CA-020 a CA-027, CA-029 a CA-033, CA-035 y CA-036. Son 33 criterios.

## 9. Criterios parcialmente cumplidos

CA-019: los indicadores vigentes se calculan y `vencidos` sigue diferido. CA-028: el error se muestra en el campo; el foco inicial del diálogo y Escape fallan (DEF-001). CA-034: las pruebas no modifican los datos de demostración; el E2E lee la semilla para copiarla a un temporal.

## 10. Criterios no verificados

Ninguno de CA-001 a CA-036 quedó sin una ejecución o una revisión de hash en esta fase.

## 11. Criterios diferidos

La parte de vencidos de CA-019. Filtros avanzados, cierre, autenticación y exportaciones, que no tienen CA propio y no se implementaron.

## 12. Defectos

DEF-001, accesibilidad, criticidad alta: el modal de alta no toma el foco al abrirse con teclado y Escape no lo cierra. DEF-002, visual, criticidad baja: en 768×1024 la página mide 1024 px de ancho desplazable por el offcanvas de detalle cerrado. No hay defectos funcionales de las reglas de negocio ni defectos de seguridad nuevos. No se corrigió el producto.

## 13. Accesibilidad

Tab llega a «Saltar al contenido» y a «Gestión de hallazgos», el foco visible no usa contorno `none` y Enter cambia de sección. Las etiquetas de Título, los nombres «Activar modo oscuro» y los botones con icono de las filas se localizan por nombre accesible. No se reclama WCAG 2.2 AA. DEF-001 impide dar por cerrado el uso del formulario solo con teclado.

## 14. Responsive

1920×1080 y 1366×768 muestran el menú lateral y ocultan «Abrir menú», sin desborde de página. 390×844 usa el offcanvas, las tarjetas y no desborda la página. 768×1024 abre el menú móvil y muestra la tabla; la página sí desborda (DEF-002). Capturas de las ejecuciones aprobadas: `docs/evidencias/capturas/fase-06/hallazgos-1366x768.png` y `hallazgos-390x844.png`.

## 15. Integridad de los datos

Antes y después de `test:all`, ambos archivos tienen SHA-256 `77C459A9D92D2EA73DE407BFA6593DF51F1AC401833EA2533F10612CDEDB2D14`. El total en `http://127.0.0.1:3001/api/indicadores` sigue siendo 12.

## 16. Documentos generados

- `docs/calidad/plan-maestro-pruebas.md`
- `docs/calidad/inventario-pruebas.md`
- `docs/calidad/matriz-trazabilidad.md`
- `docs/calidad/registro-defectos.md`
- `docs/calidad/resultados-pruebas.md`
- `docs/evidencias/fase-06-control-calidad.md`
- `docs/evidencias/capturas/fase-06/` (dos capturas de corridas reales)

`.gitignore` excluye `playwright-report/`, `test-results/`, `coverage/`, `tmp/` y los datos generados. `coverage/` ya estaba ignorado.

## 17. Limitaciones

La cobertura no incluye el frontend. El contraste medido es solo el del texto de `body`. Las pruebas E2E comparten una instancia en serie. No se ejercitó un lector de pantalla ni el conjunto WCAG.

## 18. Recomendaciones

Corregir DEF-001 y DEF-002 con una regresión cada uno, antes de abrir SC-001. No ampliar el producto mientras esas dos pruebas sigan rojas por el comportamiento actual.

## 19. Comandos

```powershell
npm.cmd test
npm.cmd run test:e2e
npm.cmd run test:coverage
npm.cmd run test:all
```

## 20. Preparación para SC-001

El backend de hallazgos, acciones, búsqueda e indicadores queda con pruebas repetibles y los datos de demostración intactos. El proyecto no está listo para incorporar SC-001 todavía: DEF-001 deja el formulario incompleto por teclado y la fase 06 no autoriza vencimientos, filtros ni cierre. Esas funciones siguen a la espera de una autorización explícita, después de resolver los defectos abiertos.
