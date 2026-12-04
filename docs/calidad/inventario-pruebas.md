# Inventario de pruebas — Fase 06

La línea base tenía 47 pruebas, todas aprobadas. No se eliminó ninguna. Las 15 de Node y las 17 de navegador se agregaron después de revisar huecos, no para alcanzar una cantidad fija.

## Auditoría de la línea base

Lectura de cada prueba: nombre, archivo, tipo, qué comportamiento mira, qué criterio toca y si el resultado de la línea base fue el esperado. Todas terminaron aprobadas (`duration_ms` 651.2125, salida 0). La limitación común de las pruebas HTTP es que no miran el DOM. Esa parte quedó para Playwright.

| Prueba | Archivo | Tipo | Cubre | Criterio | Limitación |
|---|---|---|---|---|---|
| CA-001 devuelve un listado vacío | `tests/integration/hallazgos.api.test.js` | Integración | `GET` sin registros | CA-001 | No mira la frase de la interfaz. El E2E de estado vacío lo hace con la API interceptada. |
| CA-002 ordena el listado por código | el mismo | Integración | Orden numérico del código | CA-002 | |
| CA-003 registra un hallazgo pendiente | el mismo | Integración | Alta, estado y código | CA-003 | |
| CA-004 no reutiliza un código eliminado | el mismo | Integración | Correlativo tras borrar | CA-004 | |
| CA-005 rechaza campos de sistema en el alta | el mismo | Integración | Campos reservados | CA-005 | |
| CA-006 y CA-007 consultan el detalle | el mismo | Integración | 200 y 404 | CA-006, CA-007 | Un solo `test` cubre los dos criterios. No es una prueba vacía: afirma ambos resultados. |
| CA-008 edita solo los campos de negocio | el mismo | Integración | Edición | CA-008 | |
| CA-009 no aplica una edición con campos reservados | el mismo | Integración | Rechazo de sistema y de Cerrado en la edición | CA-009 | |
| CA-010 responde 404 al editar un identificador ausente | el mismo | Integración | Id ausente | CA-010 | |
| CA-011 elimina un pendiente y conserva el correlativo | el mismo | Integración | `DELETE` 204 | CA-011 | |
| CA-013 rechaza eliminar un hallazgo en ejecución | el mismo | Integración | 409 | CA-013 | |
| CA-014 responde 404 al eliminar un identificador ausente | el mismo | Integración | 404 | CA-014 | |
| CA-015 busca por una parte del código | el mismo | Integración | `q` | CA-015 | |
| CA-016 busca por título sin distinguir mayúsculas | el mismo | Integración | Título | CA-016 | |
| CA-017 busca por responsable | el mismo | Integración | Responsable | CA-017 | |
| CA-018 devuelve un arreglo vacío cuando no hay coincidencias | el mismo | Integración | Sin resultados | CA-018 | |
| CA-019 publica indicadores calculados sin vencimientos | el mismo | Integración | Totales y ausencia de `vencidos` | CA-019 | No calcula vencidos. Eso está diferido. |
| CA-021 conserva los datos al reiniciar el proceso | el mismo | Integración | Segundo proceso, mismo archivo | CA-021 | |
| CA-022 no modifica la semilla | el mismo | Integración | Hash o contenido de la semilla de esa prueba | CA-022 | Usa copia de prueba, no reemplaza el hash manual del cierre. |
| CA-023 rechaza el título en blanco y no avanza el correlativo | el mismo | Integración | Alta inválida | CA-023 | |
| CA-024 y CA-025 validan el orden de las fechas | el mismo | Integración | Anterior y misma fecha | CA-024, CA-025 | Un `test`, dos resultados afirmados. |
| CA-027 rechaza el 31 de febrero | el mismo | Integración | Fecha imposible | CA-027 | No cubría el bisiesto. Lo agrega PU-V07. |
| CA-029 pasa de Pendiente a En ejecución | el mismo | Integración | Transición | CA-029 | |
| CA-030 rechaza repetir la transición o revertirla en la edición | el mismo | Integración | 409 y edición | CA-030 | |
| CA-031 responde 404 al transicionar un identificador ausente | el mismo | Integración | 404 | CA-031 | |
| CA-033 conserva las dos altas disparadas a la vez | el mismo | Integración | Concurrencia HTTP | CA-033 | |
| CA-035 no expone la traza ni la ruta cuando falla la escritura | el mismo | Integración | 500 genérico | CA-035 | |
| CA-036 copia la semilla solo cuando no hay archivo de ejecución | el mismo | Integración | Primer arranque | CA-036 | |
| la interfaz y los recursos locales se sirven sin exponer el servidor | `tests/integration/interfaz.test.js` | Integración | HTML y vendor 200; `node_modules`, `data` y `src` en 404 | Apoyo de CA-035 | No ejecuta JavaScript de la página. |
| el arranque por defecto usa 127.0.0.1 y el puerto 3000 | `tests/unit/config.test.js` | Unitaria | Configuración | CA-032 | No abre el socket. |
| rechaza escuchar fuera de loopback | el mismo | Unitaria | Host | CA-032 | |
| acepta el puerto 3001 indicado en el entorno | el mismo | Unitaria | `PORT` | CA-032 | |
| rechaza un puerto no numérico o fuera de rango | el mismo | Unitaria | Puerto | CA-032 | |
| informa un puerto inválido sin incluir rutas del sistema | el mismo | Unitaria | Mensaje | CA-032, CA-035 | |
| informa el puerto ocupado sin incluir rutas del sistema | el mismo | Unitaria | `EADDRINUSE` | CA-035 | |
| no sobrescribe un archivo corrupto | `tests/unit/hallazgoRepository.test.js` | Unitaria | Persistencia | CA-035, CA-036 | |
| conserva las dos altas concurrentes en el archivo | el mismo | Unitaria | Cola de escritura | CA-033 | |
| rechaza un documento persistido con estructura inválida | el mismo | Unitaria | Documento ilegible | CA-036 | |
| formatea el correlativo con cuatro dígitos y crece después de 9999 | `tests/unit/hallazgoService.test.js` | Unitaria | `H-0001` y `H-10000` | CA-003, CA-004 | |
| calcula indicadores desde los registros y omite vencimientos | el mismo | Unitaria | Indicadores | CA-019 | |
| asigna códigos consecutivos dentro de la misma cola | el mismo | Unitaria | Concurrencia del servicio | CA-033 | |
| acepta un hallazgo con la misma fecha de detección y de compromiso | `tests/unit/hallazgoValidator.test.js` | Unitaria | Fechas iguales | CA-025 | |
| rechaza un hallazgo sin título | el mismo | Unitaria | Obligatorio | CA-023 | PU-V02 lo amplía a nulos y otros campos. No se borró esta. |
| rechaza un título compuesto solo por espacios | el mismo | Unitaria | Espacios | CA-023 | |
| rechaza un área, una criticidad y el estado Cerrado | el mismo | Unitaria | Catálogo y Cerrado | CA-009, CA-026 | |
| rechaza una fecha imposible y una fecha comprometida anterior | el mismo | Unitaria | Fechas | CA-024, CA-027 | |
| rechaza código, evidencia y campos desconocidos | el mismo | Unitaria | Campos de sistema | CA-005, CA-009 | |

No aparecen CA-012, CA-020, CA-026, CA-028, CA-032 ni CA-034 como nombre de un `test` de la línea base. CA-026 y CA-032 sí tenían comportamiento cubierto por otras pruebas. CA-012, CA-020 y CA-028 tenían evidencia manual de la fase 05. CA-034 se cumple por la forma de los helpers, no por una aserción con ese nombre.

Dependencias. Cada prueba HTTP de `node:test` levanta y cierra su propio servidor. No comparten el archivo de otra prueba. Las de validador no tienen orden entre sí. Ninguna de las 47 se aprueba sin una afirmación del resultado: las que consultan un 200 también miran el cuerpo.

Solapamientos que se conservan. Título vacío, título de espacios, área inválida, fecha imposible y fechas iguales están en el validador original y también, con más bordes, en `validacion-ampliada.test.js`. Se mantuvieron las originales.

## Pruebas nuevas de Node

| Id | Prueba | Archivo | Tipo |
|---|---|---|---|
| PU-V01 | rechaza un cuerpo nulo, un arreglo o un texto | `tests/unit/validacion-ampliada.test.js` | Unitaria |
| PU-V02 | rechaza campos obligatorios omitidos, nulos o de tipo incorrecto | el mismo | Unitaria |
| PU-V03 | rechaza cadenas vacías y cadenas de espacios en los textos obligatorios | el mismo | Unitaria |
| PU-V04 | exige las longitudes mínima y máxima de cada texto | el mismo | Unitaria |
| PU-V05 | acepta tildes, eñe y caracteres reservados de HTML como texto | el mismo | Unitaria |
| PU-V06 | rechaza áreas y criticidades que no están en el catálogo | el mismo | Unitaria |
| PU-V07 | valida fechas reales, años bisiestos y formatos incorrectos | el mismo | Unitaria |
| PU-V08 | rechaza una fecha comprometida anterior y acepta la misma fecha | el mismo | Unitaria |
| PU-D01 | calcula indicadores en cero cuando no hay hallazgos | `tests/unit/dominio-ampliado.test.js` | Unitaria |
| PU-D02 | asigna identificador, código y estado Pendiente, y no reutiliza un código eliminado | el mismo | Unitaria |
| PU-D03 | actualiza los indicadores al crear, transicionar y rechaza repetir la transición | el mismo | Unitaria |
| PU-D04 | la edición no cambia el código ni el estado | el mismo | Unitaria |
| PI-C01 | rechaza JSON mal formado, un tipo de contenido distinto y un cuerpo demasiado grande | `tests/integration/contrato-http.test.js` | Integración |
| PI-C02 | responde según el contrato a un método no definido y a búsquedas límite | el mismo | Integración |
| PI-C03 | los indicadores HTTP cambian al crear, transicionar y eliminar | el mismo | Integración |

PI-C02 registra que `PATCH` responde 404. No se afirmó un 405 que el contrato no define.

## Pruebas de navegador

| Id | Prueba | Archivo | Resultado |
|---|---|---|---|
| PE-01 | carga el panel y muestra indicadores y gráficos de la API | `tests/e2e/panel.spec.js` | Aprobada |
| PE-02 | navega entre las secciones y abre el detalle de un hallazgo reciente | el mismo | Aprobada |
| PE-03 | busca por código, título y responsable, y también sin coincidencias | `tests/e2e/listado.spec.js` | Aprobada |
| PE-04 | pagina y ordena sin perder los controles de la vista | el mismo | Aprobada |
| PE-05 | abre el formulario, valida campos y fechas, y crea un hallazgo | `tests/e2e/creacion.spec.js` | Aprobada |
| PE-06 | deshabilita el guardado mientras la creación está en curso | el mismo | Aprobada |
| PE-07 | edita un hallazgo y conserva el código y el estado | `tests/e2e/edicion.spec.js` | Aprobada |
| PE-08 | confirma o cancela el inicio de ejecución y oculta las acciones no permitidas | `tests/e2e/ejecucion.spec.js` | Aprobada |
| PE-09 | cancela la eliminación sin DELETE y confirma la de un hallazgo pendiente | `tests/e2e/eliminacion.spec.js` | Aprobada |
| PE-10 | alterna el tema, lo conserva al recargar y mantiene contraste de lectura | `tests/e2e/temas.spec.js` | Aprobada |
| PE-11 | informa un corte de conexión y se recupera al recargar | `tests/e2e/errores.spec.js` | Aprobada |
| PE-12 | muestra la validación HTTP, un error inesperado y el estado vacío | el mismo | Aprobada |
| PE-13 | se presenta sin desborde horizontal en 1920×1080 | `tests/e2e/responsive-accesibilidad.spec.js` | Aprobada |
| PE-14 | se presenta sin desborde horizontal en 1366×768 | el mismo | Aprobada |
| PE-15 | se presenta sin desborde horizontal en 768×1024 | el mismo | Fallida. DEF-002 |
| PE-16 | se presenta sin desborde horizontal en 390×844 | el mismo | Aprobada |
| PE-17 | el teclado mueve el foco, activa secciones y cierra el formulario | el mismo | Fallida. DEF-001 |

PE-17 sí comprueba, antes de fallar, que Tab mueve el foco, que el contorno no es `none` y que Enter abre Gestión de hallazgos. El fallo es el foco del diálogo y Escape.
