# RCC Control — Gestión de hallazgos y acciones correctivas

Proyecto académico individual del curso *Desarrollo avanzado de aplicaciones con IA utilizando Cursor* (MOP DGOP). La aplicación es local y usa exclusivamente información ficticia.

## Qué es

Aplicación web para gestionar hallazgos de control interno, acciones correctivas, responsables, compromisos, vencimientos y evidencias de cierre.

## Stack

- Node.js 22 LTS o superior y npm.
- Express como dependencia local del proyecto (no global).
- HTML5, CSS3 y JavaScript en módulos. Bootstrap 5.3, Bootstrap Icons y Chart.js están autorizados desde la fase 05 y se sirven desde el proyecto, sin CDN.
- `@playwright/test` está autorizado desde la fase 06 solo como dependencia de desarrollo, para las pruebas de navegador en `tests/e2e/`.
- Persistencia en archivos JSON.
- Pruebas con `node:test` y `node:assert`.
- Entrega final en GitHub, solo con autorización explícita.

## Límites de esta aplicación

- Escuchar únicamente en `127.0.0.1`.
- Datos ficticios. No usar información institucional ni de personas reales.
- No publicar secretos, credenciales ni archivos de entorno.
- No incorporar dependencias sin una necesidad concreta del proyecto.
- No instalar Python, Docker, SQL Server ni otros componentes ajenos al stack.
- No generar respaldos ZIP acumulativos.
- No hacer commits ni publicaciones sin autorización.
- No debilitar pruebas ni alterar especificaciones para ocultar incumplimientos.
- Informar el resultado real de cada comando. No inventar salidas.
- Avanzar por fases incrementales y detenerse al cierre de cada fase.

## Arquitectura prevista

Separar presentación, HTTP, dominio, validación y persistencia:

```text
src/            servidor Express, rutas, controladores, servicios, validadores y repositorios JSON
public/         HTML, CSS y JavaScript del navegador
data/           datos locales (ignorados) y archivos *.example.json (versionados)
tests/          pruebas con node:test
specs/          especificaciones del comportamiento esperado
```

La fase 05 deja la interfaz en `public/`. El backend sigue en `src/`. La fase 06 agrega la línea de calidad en `docs/calidad/` y las pruebas de navegador, sin incorporar vencimientos, filtros avanzados ni cierre. No hay `specs/` ni skills del proyecto. El puerto predeterminado es 3000 y puede cambiarse con la variable `PORT`, siempre en `127.0.0.1`.

La especificación vigente está en `docs/`:

- `docs/contexto.md`
- `docs/requerimientos.md` (RF-01 a RF-10)
- `docs/reglas-negocio.md`
- `docs/modelo-datos.md`
- `docs/arquitectura.md`
- `docs/criterios-aceptacion.md` (CA-001 a CA-036)
- `docs/plan-implementacion.md`
- `docs/diseno-ui.md`
- `docs/arquitectura-frontend.md`
- `docs/plan-pruebas-frontend.md`
- `docs/calidad/plan-maestro-pruebas.md`
- `docs/calidad/inventario-pruebas.md`
- `docs/calidad/matriz-trazabilidad.md`
- `docs/calidad/registro-defectos.md`
- `docs/calidad/resultados-pruebas.md`

## Forma de trabajo

1. Leer las reglas de `.cursor/rules/` antes de modificar el área que corresponda.
2. Mantener la documentación alineada con el código cuando el comportamiento cambie.
3. Validar toda entrada en el backend, aunque el frontend también valide.
4. Ejecutar pruebas automatizadas después de cada cambio funcional.
5. Ejecutar pruebas de regresión después de corregir un error.
6. Escribir interfaz, mensajes de error y textos de prueba en español.
7. Cerrar la fase con un resumen de archivos, comandos y resultados reales, y esperar autorización.
