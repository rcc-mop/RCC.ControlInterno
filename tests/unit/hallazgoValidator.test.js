const test = require("node:test");
const assert = require("node:assert/strict");
const { validarHallazgo } = require("../../src/validators/hallazgoValidator");
const { cuerpoValido } = require("../helpers/cuerpoValido");

test("acepta un hallazgo con la misma fecha de detección y de compromiso", () => {
  const errores = validarHallazgo(
    cuerpoValido({ fechaDeteccion: "2026-04-01", fechaComprometida: "2026-04-01" }),
  );
  assert.deepEqual(errores, []);
});

test("rechaza un hallazgo sin título", () => {
  const errores = validarHallazgo(cuerpoValido({ titulo: "" }));
  assert.ok(errores.some((error) => error.campo === "titulo"));
});

test("rechaza un título compuesto solo por espacios", () => {
  const errores = validarHallazgo(cuerpoValido({ titulo: "   " }));
  assert.equal(errores.some((error) => error.campo === "titulo"), true);
  assert.match(errores.find((error) => error.campo === "titulo").mensaje, /título/i);
});

test("rechaza un área, una criticidad y el estado Cerrado", () => {
  const area = validarHallazgo(cuerpoValido({ area: "Otra" }));
  const criticidad = validarHallazgo(cuerpoValido({ criticidad: "Crítica" }));
  const cerrado = validarHallazgo(cuerpoValido({ estado: "Cerrado" }));
  assert.equal(area.some((error) => error.campo === "area"), true);
  assert.equal(criticidad.some((error) => error.campo === "criticidad"), true);
  assert.equal(cerrado.some((error) => error.campo === "estado"), true);
});

test("rechaza una fecha imposible y una fecha comprometida anterior", () => {
  const imposible = validarHallazgo(cuerpoValido({ fechaDeteccion: "2026-02-31" }));
  const anterior = validarHallazgo(
    cuerpoValido({ fechaDeteccion: "2026-05-10", fechaComprometida: "2026-05-09" }),
  );
  assert.equal(imposible.some((error) => error.campo === "fechaDeteccion"), true);
  assert.equal(anterior.some((error) => error.campo === "fechaComprometida"), true);
});

test("rechaza código, evidencia y campos desconocidos", () => {
  const errores = validarHallazgo(
    cuerpoValido({ codigo: "H-0099", evidenciaCierre: "archivo.pdf", origen: "externo" }),
  );
  assert.equal(errores.some((error) => error.campo === "codigo"), true);
  assert.equal(errores.some((error) => error.campo === "evidenciaCierre"), true);
  assert.equal(errores.some((error) => error.campo === "origen"), true);
});
