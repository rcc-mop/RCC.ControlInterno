# Contexto

## Proyecto

RCC Control – Gestión de hallazgos y acciones correctivas es el trabajo académico individual del curso *Desarrollo avanzado de aplicaciones con IA utilizando Cursor*, impartido al MOP DGOP.

La aplicación registra hallazgos de control interno, su acción correctiva, el responsable, el compromiso de fecha y el seguimiento hasta la ejecución. Funciona solo en el equipo local y usa datos ficticios.

## Problema que resuelve

Un registro disperso impide ver cuántos hallazgos siguen pendientes, cuáles están en ejecución y cuáles superaron la fecha comprometida. RCC Control concentra ese seguimiento en una aplicación local, con validación en el servidor y persistencia entre reinicios.

## Alcance de esta versión

Incluye listar, registrar, consultar, editar, eliminar pendientes con confirmación en la interfaz, buscar por texto, calcular indicadores de cantidad y pasar un hallazgo de Pendiente a En ejecución.

Queda fuera de esta versión el cierre formal del hallazgo. El estado Cerrado, la evidencia de cierre y la fecha de cierre se reservan para una especificación posterior. Hasta entonces esos dos campos permanecen vacíos y ninguna operación puede llenarlos.

La solicitud de cambio SC-001 reserva, además, los indicadores de vencimiento, los próximos vencimientos y los filtros avanzados por área, criticidad y estado. Cuando esa lógica se especifique, las fechas de vencimiento se evaluarán en la zona horaria America/Santiago. Esta versión no autentica personas: es un prototipo académico local.

## Usuaria de la aplicación

Una persona usuaria, en un navegador de escritorio o de teléfono, operando ella misma el servidor local. No hay inicio de sesión ni perfiles.

## Restricciones heredadas del proyecto

- Node.js 22 o superior, Express, HTML, CSS y JavaScript nativo.
- Persistencia JSON. Sin base de datos.
- Pruebas con `node:test`.
- Servidor en `127.0.0.1:3000`.
- Interfaz y mensajes en español.
- Datos ficticios. Sin información institucional ni de personas reales.
- Sin dependencias ajenas al stack, sin commits y sin publicación hasta que se autorice.

## Documentos de esta fase

| Documento | Contenido |
|---|---|
| `docs/requerimientos.md` | RF-01 a RF-10 |
| `docs/reglas-negocio.md` | Reglas, catálogos y flujo de estados |
| `docs/modelo-datos.md` | Hallazgo, documento JSON y semilla |
| `docs/arquitectura.md` | Capas, API, concurrencia y diagramas |
| `docs/criterios-aceptacion.md` | CA-001 en adelante |
| `docs/plan-implementacion.md` | Incrementos posteriores, sin ejecutarlos |
