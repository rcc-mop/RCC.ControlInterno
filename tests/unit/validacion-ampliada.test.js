const test = require("node:test");
const assert = require("node:assert/strict");
const { validarHallazgo } = require("../../src/validators/hallazgoValidator");
const { cuerpoValido } = require("../helpers/cuerpoValido");

function campo(errores, nombre) {
  return errores.find((error) => error.campo === nombre);
}

test("rechaza un cuerpo nulo, un arreglo o un texto", () => {
  for (const entrada of [null, [], "hallazgo"]) {
    const errores = validarHallazgo(entrada);
    assert.equal(campo(errores, "cuerpo")?.mensaje, "El cuerpo debe ser un objeto JSON.");
  }
});

test("rechaza campos obligatorios omitidos, nulos o de tipo incorrecto", () => {
  const omitido = { ...cuerpoValido() };
  delete omitido.titulo;
  delete omitido.descripcion;
  assert.ok(campo(validarHallazgo(omitido), "titulo"));
  assert.ok(campo(validarHallazgo(omitido), "descripcion"));
  assert.ok(campo(validarHallazgo(cuerpoValido({ titulo: null, responsable: 15 })), "titulo"));
  assert.ok(campo(validarHallazgo(cuerpoValido({ responsable: 15 })), "responsable"));
  assert.ok(campo(validarHallazgo(cuerpoValido({ fechaDeteccion: 20260401 })), "fechaDeteccion"));
});

test("rechaza cadenas vacías y cadenas de espacios en los textos obligatorios", () => {
  for (const valor of ["", "   ", "\t"]) {
    assert.ok(campo(validarHallazgo(cuerpoValido({ titulo: valor })), "titulo"));
    assert.ok(campo(validarHallazgo(cuerpoValido({ descripcion: valor })), "descripcion"));
    assert.ok(campo(validarHallazgo(cuerpoValido({ responsable: valor })), "responsable"));
    assert.ok(campo(validarHallazgo(cuerpoValido({ accionCorrectiva: valor })), "accionCorrectiva"));
  }
});

test("exige las longitudes mínima y máxima de cada texto", () => {
  assert.ok(campo(validarHallazgo(cuerpoValido({ titulo: "ab" })), "titulo"));
  assert.equal(validarHallazgo(cuerpoValido({ titulo: "abc" })).length, 0);
  assert.ok(campo(validarHallazgo(cuerpoValido({ titulo: "a".repeat(151) })), "titulo"));
  assert.equal(validarHallazgo(cuerpoValido({ titulo: "a".repeat(150) })).length, 0);

  assert.ok(campo(validarHallazgo(cuerpoValido({ descripcion: "a".repeat(9) })), "descripcion"));
  assert.equal(validarHallazgo(cuerpoValido({ descripcion: "a".repeat(10) })).length, 0);
  assert.ok(campo(validarHallazgo(cuerpoValido({ descripcion: "a".repeat(2001) })), "descripcion"));

  assert.ok(campo(validarHallazgo(cuerpoValido({ responsable: "ab" })), "responsable"));
  assert.equal(validarHallazgo(cuerpoValido({ responsable: "abc" })).length, 0);
  assert.ok(campo(validarHallazgo(cuerpoValido({ responsable: "a".repeat(121) })), "responsable"));

  assert.ok(campo(validarHallazgo(cuerpoValido({ accionCorrectiva: "a".repeat(9) })), "accionCorrectiva"));
  assert.equal(validarHallazgo(cuerpoValido({ accionCorrectiva: "a".repeat(10) })).length, 0);
  assert.ok(campo(validarHallazgo(cuerpoValido({ accionCorrectiva: "a".repeat(2001) })), "accionCorrectiva"));
});

test("acepta tildes, eñe y caracteres reservados de HTML como texto", () => {
  const errores = validarHallazgo(
    cuerpoValido({
      titulo: "Gestión de la ñ y <script>",
      descripcion: "Descripción con áéíóú, ñ y símbolos & \" '.",
      responsable: "Ñandú Pérez (ficticio)",
      accionCorrectiva: "Registrar el símbolo & y la cita «ejemplo».",
    }),
  );
  assert.deepEqual(errores, []);
});

test("rechaza áreas y criticidades que no están en el catálogo", () => {
  assert.equal(campo(validarHallazgo(cuerpoValido({ area: "Financiera" })), "area")?.mensaje, "El área no es válida.");
  assert.equal(campo(validarHallazgo(cuerpoValido({ area: "administrativa" })), "area")?.mensaje, "El área no es válida.");
  assert.equal(
    campo(validarHallazgo(cuerpoValido({ criticidad: "Urgente" })), "criticidad")?.mensaje,
    "La criticidad no es válida.",
  );
  assert.equal(
    campo(validarHallazgo(cuerpoValido({ criticidad: null })), "criticidad")?.mensaje,
    "La criticidad no es válida.",
  );
});

test("valida fechas reales, años bisiestos y formatos incorrectos", () => {
  assert.deepEqual(
    validarHallazgo(cuerpoValido({ fechaDeteccion: "2024-02-29", fechaComprometida: "2024-02-29" })),
    [],
  );
  assert.ok(campo(validarHallazgo(cuerpoValido({ fechaDeteccion: "2025-02-29" })), "fechaDeteccion"));
  assert.ok(campo(validarHallazgo(cuerpoValido({ fechaDeteccion: "2024-02-30" })), "fechaDeteccion"));
  assert.ok(campo(validarHallazgo(cuerpoValido({ fechaDeteccion: "29-02-2024" })), "fechaDeteccion"));
  assert.ok(campo(validarHallazgo(cuerpoValido({ fechaComprometida: "2026/04/15" })), "fechaComprometida"));
  assert.ok(campo(validarHallazgo(cuerpoValido({ fechaComprometida: "" })), "fechaComprometida"));
});

test("rechaza una fecha comprometida anterior y acepta la misma fecha", () => {
  const anterior = validarHallazgo(
    cuerpoValido({ fechaDeteccion: "2026-06-02", fechaComprometida: "2026-06-01" }),
  );
  assert.match(campo(anterior, "fechaComprometida").mensaje, /anterior/);
  assert.deepEqual(
    validarHallazgo(cuerpoValido({ fechaDeteccion: "2026-06-02", fechaComprometida: "2026-06-02" })),
    [],
  );
});
