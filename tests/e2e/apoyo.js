const { expect } = require("@playwright/test");

function hallazgoFicticio(parcial = {}) {
  const marca = `${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  return {
    titulo: `Hallazgo e2e ${marca}`,
    descripcion: "Descripción ficticia usada por una prueba de extremo a extremo.",
    area: "Legal",
    criticidad: "Media",
    responsable: "Ana Prueba (ficticia)",
    fechaDeteccion: "2026-03-01",
    fechaComprometida: "2026-04-15",
    accionCorrectiva: "Registrar la evidencia ficticia de la prueba automatizada.",
    ...parcial,
  };
}

async function abrirSeccion(page, nombre) {
  await page.getByRole("navigation", { name: "Secciones" }).getByRole("button", { name: nombre, exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: nombre })).toBeVisible();
}

async function abrirHallazgos(page) {
  await abrirSeccion(page, "Gestión de hallazgos");
  await expect(page.locator("#contador-resultados")).toContainText("resultado");
}

async function buscar(page, texto) {
  const respuesta = page.waitForResponse(
    (peticion) => peticion.url().includes("/api/hallazgos?q=") && peticion.request().method() === "GET",
  );
  await page.getByLabel("Buscar por código, título o responsable").fill(texto);
  await respuesta;
}

async function crearPorApi(request, parcial = {}) {
  const datos = hallazgoFicticio(parcial);
  const respuesta = await request.post("/api/hallazgos", { data: datos });
  expect(respuesta.status()).toBe(201);
  return respuesta.json();
}

async function completarFormulario(page, datos = hallazgoFicticio()) {
  const formulario = page.locator("#formulario-hallazgo");
  await formulario.locator("#titulo").fill(datos.titulo);
  await formulario.locator("#descripcion").fill(datos.descripcion);
  await formulario.locator("#area").selectOption(datos.area);
  await formulario.locator("#criticidad").selectOption(datos.criticidad);
  await formulario.locator("#responsable").fill(datos.responsable);
  await formulario.locator("#fechaDeteccion").fill(datos.fechaDeteccion);
  await formulario.locator("#fechaComprometida").fill(datos.fechaComprometida);
  await formulario.locator("#accionCorrectiva").fill(datos.accionCorrectiva);
  await expect(formulario.locator("#titulo")).toHaveValue(datos.titulo);
  await expect(formulario.locator("#fechaComprometida")).toHaveValue(datos.fechaComprometida);
  return datos;
}

module.exports = {
  abrirHallazgos,
  abrirSeccion,
  buscar,
  completarFormulario,
  crearPorApi,
  hallazgoFicticio,
};
