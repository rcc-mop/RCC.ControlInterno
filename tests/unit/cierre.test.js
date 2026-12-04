const test = require("node:test");
const assert = require("node:assert/strict");
const { crearServicioHallazgos } = require("../../src/services/hallazgoService");
const { documentoEsValido } = require("../../src/documentoHallazgos");
const { ErrorConflicto } = require("../../src/errores");
const { hallazgoDePrueba } = require("../helpers/documentoPrueba");

test("CS-02 rechaza cerrar cuando la acción correctiva almacenada no es válida", async () => {
  const hallazgo = hallazgoDePrueba(1, { estado: "En ejecución", accionCorrectiva: "corta" });
  const documento = { ultimoCorrelativo: 1, hallazgos: [hallazgo] };
  const servicio = crearServicioHallazgos({
    repositorio: repositorioFijo(documento),
    reloj: () => new Date("2026-06-15T15:00:00.000Z"),
  });

  await assert.rejects(
    () => servicio.cerrar(hallazgo.id, "Evidencia ficticia suficiente para el cierre."),
    (error) => {
      assert.equal(error instanceof ErrorConflicto, true);
      assert.equal(error.message, "La acción correctiva no permite el cierre.");
      return true;
    },
  );
  assert.equal(documento.hallazgos[0].estado, "En ejecución");
  assert.equal(documento.hallazgos[0].evidenciaCierre, null);
  assert.equal(documento.hallazgos[0].fechaCierre, null);
});

test("el documento acepta un cerrado con evidencia y fecha, y rechaza combinaciones incoherentes", () => {
  const cerrado = hallazgoDePrueba(4, { estado: "Cerrado" });
  assert.equal(documentoEsValido({ ultimoCorrelativo: 4, hallazgos: [cerrado] }), false);
  cerrado.evidenciaCierre = "Evidencia ficticia de cierre de la prueba.";
  cerrado.fechaCierre = "2026-06-15T15:00:00.000Z";
  assert.equal(documentoEsValido({ ultimoCorrelativo: 4, hallazgos: [cerrado] }), true);

  const abierto = hallazgoDePrueba(5);
  abierto.evidenciaCierre = "Evidencia ficticia que no corresponde a un pendiente.";
  assert.equal(documentoEsValido({ ultimoCorrelativo: 5, hallazgos: [abierto] }), false);
});

function repositorioFijo(documento) {
  return {
    actualizar(transformar) {
      return Promise.resolve()
        .then(() => transformar(structuredClone(documento)))
        .then((siguiente) => {
          documento.ultimoCorrelativo = siguiente.documento.ultimoCorrelativo;
          documento.hallazgos = siguiente.documento.hallazgos;
          return structuredClone(siguiente.resultado);
        });
    },
  };
}
