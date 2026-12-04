const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const { levantarApi, solicitar } = require("../helpers/levantarApi");
const { cuerpoValido } = require("../helpers/cuerpoValido");

const RELOJ = () => new Date("2026-06-15T15:00:00.000Z");
const EVIDENCIA = "Acta ficticia de verificación del expediente de ejemplo.";

test("CS-01 a CS-16 cierran solo un hallazgo en ejecución y conservan el resto del contrato", async () => {
  const api = await levantarApi({ reloj: RELOJ });
  try {
    const creado = await solicitar(api.base, "/api/hallazgos", {
      method: "POST",
      cuerpo: cuerpoValido({ fechaComprometida: "2026-06-01" }),
    });
    assert.equal(creado.estado, 201);
    const id = creado.cuerpo.id;
    const camino = `/api/hallazgos/${id}/cerrar`;

    const pendiente = await solicitar(api.base, camino, { method: "POST", cuerpo: { evidenciaCierre: EVIDENCIA } });
    assert.equal(pendiente.estado, 409);
    assert.equal(pendiente.cuerpo.mensaje, "Solo un hallazgo en ejecución puede cerrarse.");
    assert.equal((await archivo(api)).includes("Cerrado"), false);

    await solicitar(api.base, `/api/hallazgos/${id}/en-ejecucion`, { method: "POST" });
    const antes = await archivo(api);

    const eludido = await solicitar(api.base, `/api/hallazgos/${id}`, {
      method: "PUT",
      cuerpo: cuerpoValido({ estado: "Cerrado", evidenciaCierre: EVIDENCIA, fechaCierre: "2026-06-15T15:00:00.000Z" }),
    });
    assert.equal(eludido.estado, 400);
    assert.equal(await archivo(api), antes);

    const corta = await solicitar(api.base, camino, { method: "POST", cuerpo: { evidenciaCierre: "corta" } });
    assert.equal(corta.estado, 400);
    assert.equal(corta.cuerpo.errores[0].campo, "evidenciaCierre");
    const ajena = await solicitar(api.base, camino, {
      method: "POST",
      cuerpo: { evidenciaCierre: EVIDENCIA, fechaCierre: "2026-06-15" },
    });
    assert.equal(ajena.estado, 400);
    assert.equal(ajena.cuerpo.errores.some((error) => error.campo === "fechaCierre"), true);
    assert.equal(await archivo(api), antes);

    for (const method of ["GET", "PUT", "PATCH", "DELETE"]) {
      const respuesta = await fetch(`${api.base}${camino}`, { method });
      const cuerpo = await respuesta.json();
      assert.equal(respuesta.status, 405);
      assert.equal(respuesta.headers.get("allow"), "POST");
      assert.equal(cuerpo.mensaje, "El método no está permitido.");
    }
    assert.equal(await archivo(api), antes);

    const ausente = await solicitar(api.base, "/api/hallazgos/d4000000-0000-4000-8000-000000000099/cerrar", {
      method: "POST",
      cuerpo: { evidenciaCierre: EVIDENCIA },
    });
    assert.equal(ausente.estado, 404);
    assert.equal(ausente.cuerpo.mensaje, "El hallazgo no existe.");
    const invalido = await solicitar(api.base, "/api/hallazgos/abc..def/cerrar", {
      method: "POST",
      cuerpo: { evidenciaCierre: EVIDENCIA },
    });
    assert.equal(invalido.estado, 400);

    const cerrado = await solicitar(api.base, camino, {
      method: "POST",
      cuerpo: { evidenciaCierre: `  ${EVIDENCIA}  ` },
    });
    assert.equal(cerrado.estado, 200);
    assert.equal(cerrado.cuerpo.estado, "Cerrado");
    assert.equal(cerrado.cuerpo.codigo, creado.cuerpo.codigo);
    assert.equal(cerrado.cuerpo.evidenciaCierre, EVIDENCIA);
    assert.equal(cerrado.cuerpo.fechaCierre, "2026-06-15T15:00:00.000Z");
    assert.equal(cerrado.cuerpo.fechaActualizacion, "2026-06-15T15:00:00.000Z");
    assert.equal(cerrado.cuerpo.fechaCreacion, creado.cuerpo.fechaCreacion);
    assert.equal(cerrado.cuerpo.plazo, null);
    const guardado = await archivo(api);

    const repetido = await solicitar(api.base, camino, { method: "POST", cuerpo: { evidenciaCierre: EVIDENCIA } });
    assert.equal(repetido.estado, 409);
    assert.equal(repetido.cuerpo.mensaje, "Solo un hallazgo en ejecución puede cerrarse.");
    const editado = await solicitar(api.base, `/api/hallazgos/${id}`, {
      method: "PUT",
      cuerpo: cuerpoValido({ titulo: "Título que no debe guardarse" }),
    });
    assert.equal(editado.estado, 409);
    assert.equal(editado.cuerpo.mensaje, "Un hallazgo cerrado no puede editarse.");
    const borrado = await solicitar(api.base, `/api/hallazgos/${id}`, { method: "DELETE" });
    assert.equal(borrado.estado, 409);
    assert.equal(borrado.cuerpo.mensaje, "No se puede eliminar un hallazgo cerrado.");
    assert.equal(await archivo(api), guardado);

    const indicadores = await solicitar(api.base, "/api/indicadores");
    assert.equal(indicadores.cuerpo.total, 1);
    assert.equal(indicadores.cuerpo.porEstado.Cerrado, 1);
    assert.equal(indicadores.cuerpo.abiertos, 0);
    assert.equal(indicadores.cuerpo.vencidos, 0);
    assert.equal(indicadores.cuerpo.porcentajeVencidos, 0);
    const filtro = await solicitar(api.base, "/api/hallazgos?vencimiento=vencido");
    assert.deepEqual(filtro.cuerpo, []);
    const porEstado = await solicitar(api.base, "/api/hallazgos?estado=Cerrado");
    assert.equal(porEstado.cuerpo.length, 1);
    assert.equal(porEstado.cuerpo[0].id, id);

    const otro = await solicitar(api.base, "/api/hallazgos", {
      method: "POST",
      cuerpo: cuerpoValido({ titulo: "Seguimiento ficticio que permanece operable" }),
    });
    assert.equal(otro.estado, 201);
    assert.equal(otro.cuerpo.estado, "Pendiente");
    const corregido = await solicitar(api.base, `/api/hallazgos/${otro.cuerpo.id}`, {
      method: "PUT",
      cuerpo: cuerpoValido({ titulo: "Seguimiento ficticio ya corregido" }),
    });
    assert.equal(corregido.estado, 200);
    assert.equal(corregido.cuerpo.estado, "Pendiente");
    const ejecutado = await solicitar(api.base, `/api/hallazgos/${otro.cuerpo.id}/en-ejecucion`, { method: "POST" });
    assert.equal(ejecutado.estado, 200);
    const busqueda = await solicitar(api.base, "/api/hallazgos?q=" + encodeURIComponent("ya corregido"));
    assert.equal(busqueda.cuerpo.length, 1);
    assert.equal(busqueda.cuerpo[0].estado, "En ejecución");
  } finally {
    await api.cerrar();
  }
});

function archivo(api) {
  return fs.readFile(api.config.archivoEjecucion, "utf8");
}
