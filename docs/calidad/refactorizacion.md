# Refactorización

Cambios pequeños de la fase 08. Los contratos de la API y el comportamiento funcional se conservan.

## Aplicadas

- `sustituir` en `src/services/hallazgoService.js` concentra la búsqueda, la copia y el reemplazo que `editar` y `pasarAEnEjecucion` repetían. La regla de pasar a ejecución sigue dentro de la transformación: solo un hallazgo pendiente cambia de estado.
- `cabecerasLocales` en `src/middleware/cabeceras.js` fija `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options` y `Permissions-Policy`. `crearApp` lo aplica a todas las respuestas. No se agregó dependencia.

## Descartadas

- Un validador compartido entre el navegador y Node. `public/` usa módulos ESM y `src/` CommonJS; unirlo exigiría un empaquetador.
- Un repositorio genérico o partir `hallazgoService` en varios módulos. El servicio sigue siendo el único punto de negocio y la extracción no reducía riesgo.
- Helmet o un limitador de peticiones propio. Helmet es una dependencia nueva. Un limitador casero puede cortar la suite, que dispara varias peticiones seguidas.
- Content-Security-Policy estricta. Chart.js escribe estilos en el canvas y una política `style-src 'self'` puede dejar los gráficos sin dibujar. Queda para la estabilización, con prueba de navegador.
