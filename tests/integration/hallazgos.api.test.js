const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { levantarApi, conectar, solicitar } = require("../helpers/levantarApi");
const { cuerpoValido } = require("../helpers/cuerpoValido");
const { hallazgoDePrueba, documentoDePrueba } = require("../helpers/documentoPrueba");
const { serializarDocumento } = require("../../src/documentoHallazgos");
const { inicializarDatos } = require("../../src/inicializarDatos");
const { crearApp } = require("../../src/app");
const { RepositorioHallazgos } = require("../../src/repositories/hallazgoRepository");
const { crearServicioHallazgos } = require("../../src/services/hallazgoService");

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

test("CA-001 devuelve un listado vacío", async () => {
  await conApi({}, async (api) => {
    const respuesta = await solicitar(api.base, "/api/hallazgos");
    assert.equal(respuesta.estado, 200);
    assert.deepEqual(respuesta.cuerpo, []);
    assert.equal(api.direccion.address, "127.0.0.1");
    assert.equal(api.config.archivoEjecucion.startsWith(os.tmpdir()), true);
  });
});

test("CA-002 ordena el listado por código", async () => {
  const documento = documentoDePrueba([
    hallazgoDePrueba(2, { titulo: "Segundo hallazgo ficticio" }),
    hallazgoDePrueba(1, { titulo: "Primer hallazgo ficticio" }),
  ]);
  await conApi({ ejecucion: serializarDocumento(documento) }, async (api) => {
    const respuesta = await solicitar(api.base, "/api/hallazgos");
    assert.equal(respuesta.estado, 200);
    assert.deepEqual(
      respuesta.cuerpo.map((hallazgo) => hallazgo.codigo),
      ["H-0001", "H-0002"],
    );
    assert.equal(Object.hasOwn(respuesta.cuerpo[0], "evidenciaCierre"), true);
    assert.equal(respuesta.cuerpo[0].fechaCierre, null);
  });
});

test("CA-003 registra un hallazgo pendiente", async () => {
  await conApi({}, async (api) => {
    const respuesta = await solicitar(api.base, "/api/hallazgos", {
      method: "POST",
      cuerpo: cuerpoValido({ fechaDeteccion: "2026-04-01", fechaComprometida: "2026-04-01" }),
    });
    assert.equal(respuesta.estado, 201);
    assert.match(respuesta.cuerpo.id, UUID_V4);
    assert.equal(respuesta.cuerpo.codigo, "H-0001");
    assert.equal(respuesta.cuerpo.estado, "Pendiente");
    assert.equal(respuesta.cuerpo.evidenciaCierre, null);
    assert.equal(respuesta.cuerpo.fechaCierre, null);
    assert.equal(respuesta.cuerpo.fechaCreacion, respuesta.cuerpo.fechaActualizacion);
    const guardado = await leerEjecucion(api);
    assert.equal(guardado.ultimoCorrelativo, 1);
  });
});

test("CA-004 no reutiliza un código eliminado", async () => {
  await conApi({}, async (api) => {
    const primero = await solicitar(api.base, "/api/hallazgos", { method: "POST", cuerpo: cuerpoValido() });
    const borrado = await solicitar(api.base, `/api/hallazgos/${primero.cuerpo.id}`, { method: "DELETE" });
    assert.equal(borrado.estado, 204);
    const segundo = await solicitar(api.base, "/api/hallazgos", {
      method: "POST",
      cuerpo: cuerpoValido({ titulo: "Reemplazo ficticio del registro" }),
    });
    assert.equal(segundo.cuerpo.codigo, "H-0002");
    const listado = await solicitar(api.base, "/api/hallazgos");
    assert.equal(listado.cuerpo.some((hallazgo) => hallazgo.codigo === "H-0001"), false);
  });
});

test("CA-005 rechaza campos de sistema en el alta", async () => {
  await conApi({}, async (api) => {
    const antes = await fs.readFile(api.config.archivoEjecucion, "utf8");
    const respuesta = await solicitar(api.base, "/api/hallazgos", {
      method: "POST",
      cuerpo: cuerpoValido({ codigo: "H-0099", estado: "Cerrado", evidenciaCierre: "cierre.pdf" }),
    });
    assert.equal(respuesta.estado, 400);
    assert.equal(Array.isArray(respuesta.cuerpo.errores), true);
    assert.equal(await fs.readFile(api.config.archivoEjecucion, "utf8"), antes);
  });
});

test("CA-006 y CA-007 consultan el detalle", async () => {
  await conApi({}, async (api) => {
    const creado = await solicitar(api.base, "/api/hallazgos", { method: "POST", cuerpo: cuerpoValido() });
    const detalle = await solicitar(api.base, `/api/hallazgos/${creado.cuerpo.id}`);
    assert.equal(detalle.estado, 200);
    assert.equal(detalle.cuerpo.codigo, "H-0001");
    assert.equal(detalle.cuerpo.evidenciaCierre, null);
    const ausente = await solicitar(
      api.base,
      "/api/hallazgos/d4000000-0000-4000-8000-000000000099",
    );
    assert.equal(ausente.estado, 404);
    assert.equal(ausente.cuerpo.mensaje, "El hallazgo no existe.");
    assert.equal(ausente.cuerpo.stack, undefined);
  });
});

test("CA-008 edita solo los campos de negocio", async () => {
  await conApi({}, async (api) => {
    const creado = await solicitar(api.base, "/api/hallazgos", { method: "POST", cuerpo: cuerpoValido() });
    await esperar(15);
    const editado = await solicitar(api.base, `/api/hallazgos/${creado.cuerpo.id}`, {
      method: "PUT",
      cuerpo: cuerpoValido({
        titulo: "Título ficticio corregido",
        descripcion: "La descripción ficticia quedó corregida en la edición.",
        area: "Técnica",
        criticidad: "Alta",
        responsable: "Leo Fuentes (ficticio)",
        fechaDeteccion: "2026-05-02",
        fechaComprometida: "2026-05-20",
        accionCorrectiva: "Actualizar el procedimiento ficticio de archivo.",
      }),
    });
    assert.equal(editado.estado, 200);
    assert.equal(editado.cuerpo.titulo, "Título ficticio corregido");
    assert.equal(editado.cuerpo.area, "Técnica");
    assert.equal(editado.cuerpo.id, creado.cuerpo.id);
    assert.equal(editado.cuerpo.codigo, creado.cuerpo.codigo);
    assert.equal(editado.cuerpo.estado, "Pendiente");
    assert.equal(editado.cuerpo.fechaCreacion, creado.cuerpo.fechaCreacion);
    assert.equal(editado.cuerpo.evidenciaCierre, null);
    assert.equal(editado.cuerpo.fechaCierre, null);
    assert.ok(editado.cuerpo.fechaActualizacion >= creado.cuerpo.fechaActualizacion);
  });
});

test("CA-009 no aplica una edición con campos reservados", async () => {
  await conApi({}, async (api) => {
    const creado = await solicitar(api.base, "/api/hallazgos", { method: "POST", cuerpo: cuerpoValido() });
    const antes = await fs.readFile(api.config.archivoEjecucion, "utf8");
    const respuesta = await solicitar(api.base, `/api/hallazgos/${creado.cuerpo.id}`, {
      method: "PUT",
      cuerpo: cuerpoValido({ codigo: "H-0099", estado: "Cerrado", fechaCierre: "2026-06-01" }),
    });
    assert.equal(respuesta.estado, 400);
    assert.equal(await fs.readFile(api.config.archivoEjecucion, "utf8"), antes);
  });
});

test("CA-010 responde 404 al editar un identificador ausente", async () => {
  await conApi({}, async (api) => {
    const respuesta = await solicitar(api.base, "/api/hallazgos/d4000000-0000-4000-8000-000000000099", {
      method: "PUT",
      cuerpo: cuerpoValido(),
    });
    assert.equal(respuesta.estado, 404);
    assert.equal(respuesta.cuerpo.mensaje, "El hallazgo no existe.");
  });
});

test("CA-011 elimina un pendiente y conserva el correlativo", async () => {
  await conApi({}, async (api) => {
    const creado = await solicitar(api.base, "/api/hallazgos", { method: "POST", cuerpo: cuerpoValido() });
    const borrado = await solicitar(api.base, `/api/hallazgos/${creado.cuerpo.id}`, { method: "DELETE" });
    assert.equal(borrado.estado, 204);
    assert.equal(borrado.cuerpo, null);
    const detalle = await solicitar(api.base, `/api/hallazgos/${creado.cuerpo.id}`);
    assert.equal(detalle.estado, 404);
    assert.equal((await leerEjecucion(api)).ultimoCorrelativo, 1);
  });
});

test("CA-013 rechaza eliminar un hallazgo en ejecución", async () => {
  await conApi({}, async (api) => {
    const creado = await solicitar(api.base, "/api/hallazgos", { method: "POST", cuerpo: cuerpoValido() });
    await solicitar(api.base, `/api/hallazgos/${creado.cuerpo.id}/en-ejecucion`, { method: "POST" });
    const respuesta = await solicitar(api.base, `/api/hallazgos/${creado.cuerpo.id}`, { method: "DELETE" });
    assert.equal(respuesta.estado, 409);
    assert.equal(respuesta.cuerpo.mensaje, "No se puede eliminar un hallazgo en ejecución.");
    const detalle = await solicitar(api.base, `/api/hallazgos/${creado.cuerpo.id}`);
    assert.equal(detalle.estado, 200);
  });
});

test("CA-014 responde 404 al eliminar un identificador ausente", async () => {
  await conApi({}, async (api) => {
    const respuesta = await solicitar(api.base, "/api/hallazgos/d4000000-0000-4000-8000-000000000099", {
      method: "DELETE",
    });
    assert.equal(respuesta.estado, 404);
    assert.equal(respuesta.cuerpo.mensaje, "El hallazgo no existe.");
  });
});

test("CA-015 busca por una parte del código", async () => {
  const documento = documentoDePrueba([hallazgoDePrueba(1), hallazgoDePrueba(10)], 10);
  await conApi({ ejecucion: serializarDocumento(documento) }, async (api) => {
    const respuesta = await solicitar(api.base, "/api/hallazgos?q=0001");
    assert.equal(respuesta.estado, 200);
    assert.deepEqual(
      respuesta.cuerpo.map((hallazgo) => hallazgo.codigo),
      ["H-0001"],
    );
  });
});

test("CA-016 busca por título sin distinguir mayúsculas", async () => {
  await conApi({}, async (api) => {
    await solicitar(api.base, "/api/hallazgos", { method: "POST", cuerpo: cuerpoValido() });
    const respuesta = await solicitar(api.base, "/api/hallazgos?q=bodega");
    assert.equal(respuesta.estado, 200);
    assert.equal(respuesta.cuerpo.length, 1);
    assert.match(respuesta.cuerpo[0].titulo, /bodega/i);
  });
});

test("CA-017 busca por responsable", async () => {
  await conApi({}, async (api) => {
    await solicitar(api.base, "/api/hallazgos", { method: "POST", cuerpo: cuerpoValido() });
    const consulta = new URLSearchParams({ q: "ana ríos" });
    const respuesta = await solicitar(api.base, `/api/hallazgos?${consulta}`);
    assert.equal(respuesta.estado, 200);
    assert.equal(respuesta.cuerpo.length, 1);
    assert.equal(respuesta.cuerpo[0].responsable, "Ana Ríos (ficticia)");
  });
});

test("CA-018 devuelve un arreglo vacío cuando no hay coincidencias", async () => {
  await conApi({}, async (api) => {
    await solicitar(api.base, "/api/hallazgos", { method: "POST", cuerpo: cuerpoValido() });
    const respuesta = await solicitar(api.base, "/api/hallazgos?q=texto-inexistente");
    assert.equal(respuesta.estado, 200);
    assert.deepEqual(respuesta.cuerpo, []);
  });
});

test("CA-019 publica indicadores calculados, con vencidos según la fecha de referencia", async () => {
  const documento = documentoDePrueba([
    hallazgoDePrueba(1, { estado: "Pendiente", criticidad: "Alta", area: "Legal", fechaComprometida: "2026-06-14" }),
    hallazgoDePrueba(2, { estado: "En ejecución", criticidad: "Media", area: "Técnica", fechaComprometida: "2026-06-15" }),
    hallazgoDePrueba(3, { estado: "Pendiente", criticidad: "Baja", area: "Económica", fechaComprometida: "2026-06-20" }),
  ]);
  await conApi({
    ejecucion: serializarDocumento(documento),
    reloj: () => new Date("2026-06-15T15:00:00.000Z"),
  }, async (api) => {
    const respuesta = await solicitar(api.base, "/api/indicadores");
    assert.equal(respuesta.estado, 200);
    assert.equal(respuesta.cuerpo.total, 3);
    assert.equal(respuesta.cuerpo.porEstado.Pendiente, 2);
    assert.equal(respuesta.cuerpo.porEstado["En ejecución"], 1);
    assert.equal(respuesta.cuerpo.porCriticidad.Alta, 1);
    assert.equal(respuesta.cuerpo.porArea.Económica, 1);
    assert.equal(respuesta.cuerpo.vencidos, 1);
    assert.equal(respuesta.cuerpo.vencenHoy, 1);
    assert.equal(respuesta.cuerpo.proximos, 1);
    assert.equal(respuesta.cuerpo.proximosIncluyeHoy, 2);
    assert.equal(respuesta.cuerpo.dentroDePlazo, 0);
    assert.equal(respuesta.cuerpo.abiertos, 3);
    const detalle = await solicitar(api.base, `/api/hallazgos/${documento.hallazgos[0].id}`);
    assert.notEqual(detalle.cuerpo.estado, "Cerrado");
    assert.equal(detalle.cuerpo.plazo.condicion, "vencido");
  });
});

test("CA-021 conserva los datos al reiniciar el proceso", async () => {
  const api = await levantarApi();
  try {
    const creado = await solicitar(api.base, "/api/hallazgos", { method: "POST", cuerpo: cuerpoValido() });
    await api.cerrarServidor();
    await inicializarDatos(api.config);
    const segunda = await conectar(api.config);
    try {
      const listado = await solicitar(segunda.base, "/api/hallazgos");
      assert.equal(listado.cuerpo.length, 1);
      assert.equal(listado.cuerpo[0].id, creado.cuerpo.id);
      assert.equal((await leerEjecucion(api)).ultimoCorrelativo, 1);
    } finally {
      await segunda.cerrarServidor();
    }
  } finally {
    await fs.rm(api.directorio, { recursive: true, force: true });
  }
});

test("CA-022 no modifica la semilla", async () => {
  const semilla = serializarDocumento(documentoDePrueba([hallazgoDePrueba(1)]));
  await conApi({ semilla }, async (api) => {
    const antes = await fs.readFile(api.config.archivoSemilla, "utf8");
    await solicitar(api.base, "/api/hallazgos", {
      method: "POST",
      cuerpo: cuerpoValido({ titulo: "Alta ficticia posterior a la semilla" }),
    });
    assert.equal(await fs.readFile(api.config.archivoSemilla, "utf8"), antes);
    const ejecucion = await leerEjecucion(api);
    assert.equal(ejecucion.hallazgos.length, 2);
    assert.equal(ejecucion.hallazgos.some((hallazgo) => hallazgo.codigo === "H-0002"), true);
  });
});

test("CA-023 rechaza el título en blanco y no avanza el correlativo", async () => {
  await conApi({}, async (api) => {
    const respuesta = await solicitar(api.base, "/api/hallazgos", {
      method: "POST",
      cuerpo: cuerpoValido({ titulo: "   " }),
    });
    assert.equal(respuesta.estado, 400);
    assert.equal(respuesta.cuerpo.errores.some((error) => error.campo === "titulo"), true);
    assert.match(respuesta.cuerpo.errores.find((error) => error.campo === "titulo").mensaje, /título/i);
    assert.equal((await leerEjecucion(api)).ultimoCorrelativo, 0);
  });
});

test("CA-024 y CA-025 validan el orden de las fechas", async () => {
  await conApi({}, async (api) => {
    const anterior = await solicitar(api.base, "/api/hallazgos", {
      method: "POST",
      cuerpo: cuerpoValido({ fechaDeteccion: "2026-05-10", fechaComprometida: "2026-05-09" }),
    });
    assert.equal(anterior.estado, 400);
    assert.equal(anterior.cuerpo.errores.some((error) => error.campo === "fechaComprometida"), true);
    const mismoDia = await solicitar(api.base, "/api/hallazgos", {
      method: "POST",
      cuerpo: cuerpoValido({ fechaDeteccion: "2026-04-01", fechaComprometida: "2026-04-01" }),
    });
    assert.equal(mismoDia.estado, 201);
    assert.equal(mismoDia.cuerpo.fechaDeteccion, "2026-04-01");
    assert.equal(mismoDia.cuerpo.fechaComprometida, "2026-04-01");
  });
});

test("CA-027 rechaza el 31 de febrero", async () => {
  await conApi({}, async (api) => {
    const respuesta = await solicitar(api.base, "/api/hallazgos", {
      method: "POST",
      cuerpo: cuerpoValido({ fechaDeteccion: "2026-02-31" }),
    });
    assert.equal(respuesta.estado, 400);
    assert.equal(respuesta.cuerpo.errores.some((error) => error.campo === "fechaDeteccion"), true);
  });
});

test("CA-029 pasa de Pendiente a En ejecución", async () => {
  await conApi({}, async (api) => {
    const creado = await solicitar(api.base, "/api/hallazgos", { method: "POST", cuerpo: cuerpoValido() });
    const respuesta = await solicitar(api.base, `/api/hallazgos/${creado.cuerpo.id}/en-ejecucion`, {
      method: "POST",
    });
    assert.equal(respuesta.estado, 200);
    assert.equal(respuesta.cuerpo.estado, "En ejecución");
    assert.equal(respuesta.cuerpo.titulo, creado.cuerpo.titulo);
    assert.equal(respuesta.cuerpo.evidenciaCierre, null);
    assert.equal(respuesta.cuerpo.fechaCierre, null);
    assert.ok(respuesta.cuerpo.fechaActualizacion >= creado.cuerpo.fechaActualizacion);
  });
});

test("CA-030 rechaza repetir la transición o revertirla en la edición", async () => {
  await conApi({}, async (api) => {
    const creado = await solicitar(api.base, "/api/hallazgos", { method: "POST", cuerpo: cuerpoValido() });
    await solicitar(api.base, `/api/hallazgos/${creado.cuerpo.id}/en-ejecucion`, { method: "POST" });
    const repetida = await solicitar(api.base, `/api/hallazgos/${creado.cuerpo.id}/en-ejecucion`, {
      method: "POST",
    });
    assert.equal(repetida.estado, 409);
    assert.equal(repetida.cuerpo.mensaje, "Solo un hallazgo pendiente puede pasar a en ejecución.");
    const revertida = await solicitar(api.base, `/api/hallazgos/${creado.cuerpo.id}`, {
      method: "PUT",
      cuerpo: cuerpoValido({ estado: "Pendiente" }),
    });
    assert.equal(revertida.estado, 400);
    const detalle = await solicitar(api.base, `/api/hallazgos/${creado.cuerpo.id}`);
    assert.equal(detalle.cuerpo.estado, "En ejecución");
  });
});

test("CA-031 responde 404 al transicionar un identificador ausente", async () => {
  await conApi({}, async (api) => {
    const respuesta = await solicitar(
      api.base,
      "/api/hallazgos/d4000000-0000-4000-8000-000000000099/en-ejecucion",
      { method: "POST" },
    );
    assert.equal(respuesta.estado, 404);
    assert.equal(respuesta.cuerpo.mensaje, "El hallazgo no existe.");
  });
});

test("CA-033 conserva las dos altas disparadas a la vez", async () => {
  await conApi({}, async (api) => {
    const [primera, segunda] = await Promise.all([
      solicitar(api.base, "/api/hallazgos", { method: "POST", cuerpo: cuerpoValido() }),
      solicitar(api.base, "/api/hallazgos", {
        method: "POST",
        cuerpo: cuerpoValido({ titulo: "Alta ficticia simultánea" }),
      }),
    ]);
    assert.equal(primera.estado, 201);
    assert.equal(segunda.estado, 201);
    assert.deepEqual([primera.cuerpo.codigo, segunda.cuerpo.codigo].sort(), ["H-0001", "H-0002"]);
    assert.equal((await leerEjecucion(api)).ultimoCorrelativo, 2);
    assert.equal((await leerEjecucion(api)).hallazgos.length, 2);
  });
});

test("CA-035 no expone la traza ni la ruta cuando falla la escritura", async () => {
  const directorio = await fs.mkdtemp(path.join(os.tmpdir(), "rcc-error-"));
  const bloqueo = path.join(directorio, "bloqueo");
  await fs.writeFile(bloqueo, "x", "utf8");
  const repositorio = new RepositorioHallazgos(path.join(bloqueo, "hallazgos.json"));
  const app = crearApp({ servicio: crearServicioHallazgos({ repositorio }) });
  const servidor = await new Promise((resolve, reject) => {
    const instancia = app.listen(0, "127.0.0.1");
    instancia.once("listening", () => resolve(instancia));
    instancia.once("error", reject);
  });
  try {
    const base = `http://127.0.0.1:${servidor.address().port}`;
    const respuesta = await solicitar(base, "/api/hallazgos", { method: "POST", cuerpo: cuerpoValido() });
    assert.equal(respuesta.estado, 500);
    assert.deepEqual(respuesta.cuerpo, { mensaje: "No se pudo completar la operación." });
    assert.equal(JSON.stringify(respuesta.cuerpo).includes("bloqueo"), false);
    assert.equal(await fs.readFile(bloqueo, "utf8"), "x");
  } finally {
    await new Promise((resolve) => servidor.close(() => resolve()));
    await fs.rm(directorio, { recursive: true, force: true });
  }
});

test("CA-036 copia la semilla solo cuando no hay archivo de ejecución", async () => {
  const semilla = serializarDocumento(
    documentoDePrueba([
      hallazgoDePrueba(1, { estado: "Pendiente" }),
      hallazgoDePrueba(2, { estado: "En ejecución" }),
    ]),
  );
  await conApi({ semilla }, async (api) => {
    const listado = await solicitar(api.base, "/api/hallazgos");
    assert.equal(listado.estado, 200);
    assert.equal(listado.cuerpo.length, 2);
    assert.equal(await fs.readFile(api.config.archivoSemilla, "utf8"), semilla);
    const ejecucion = await fs.readFile(api.config.archivoEjecucion, "utf8");
    assert.equal(ejecucion.includes("H-0001"), true);
    assert.equal(ejecucion.includes("H-0002"), true);
  });
});

async function conApi(opciones, prueba) {
  const api = await levantarApi(opciones);
  try {
    await prueba(api);
  } finally {
    await api.cerrar();
  }
}

async function leerEjecucion(api) {
  return JSON.parse(await fs.readFile(api.config.archivoEjecucion, "utf8"));
}

function esperar(milisegundos) {
  return new Promise((resolve) => {
    setTimeout(resolve, milisegundos);
  });
}
