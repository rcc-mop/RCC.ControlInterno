const { test, expect } = require("@playwright/test");
const { abrirHallazgos, abrirSeccion, buscar, crearPorApi } = require("./apoyo");

test("confirma el cierre, rechaza una evidencia corta y excluye el cerrado de los vencidos", async ({ page, request }) => {
  const creado = await crearPorApi(request, {
    titulo: "Hallazgo e2e para cierre",
    fechaDeteccion: "2026-01-01",
    fechaComprometida: "2026-01-15",
    accionCorrectiva: "Completar la evidencia ficticia del cierre de prueba.",
  });
  const ejecucion = await request.post(`/api/hallazgos/${creado.id}/en-ejecucion`);
  expect(ejecucion.status()).toBe(200);

  await page.goto("/");
  await abrirHallazgos(page);
  await buscar(page, creado.codigo);

  await page.getByRole("button", { name: `Cerrar ${creado.codigo}` }).first().click();
  const dialogo = page.getByRole("dialog", { name: "Cerrar hallazgo" });
  await expect(dialogo).toBeVisible();
  await dialogo.getByRole("button", { name: "Cancelar" }).click();
  await expect(dialogo).toBeHidden();
  const sinCambio = await (await request.get(`/api/hallazgos/${creado.id}`)).json();
  expect(sinCambio.estado).toBe("En ejecución");
  expect(sinCambio.evidenciaCierre).toBeNull();

  await page.getByRole("button", { name: `Cerrar ${creado.codigo}` }).first().click();
  await dialogo.locator("#evidenciaCierre").fill("corta");
  await dialogo.getByRole("button", { name: "Cerrar hallazgo", exact: true }).click();
  await expect(dialogo.locator("#evidenciaCierre-error")).toContainText("entre 10 y 2000");
  const sigueAbierto = await (await request.get(`/api/hallazgos/${creado.id}`)).json();
  expect(sigueAbierto.estado).toBe("En ejecución");

  const evidencia = "Acta ficticia de verificación del expediente de ejemplo.";
  await dialogo.locator("#evidenciaCierre").fill(evidencia);
  await dialogo.getByRole("button", { name: "Cerrar hallazgo", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Hallazgo cerrado" })).toBeVisible();

  const cerrado = await (await request.get(`/api/hallazgos/${creado.id}`)).json();
  expect(cerrado.estado).toBe("Cerrado");
  expect(cerrado.evidenciaCierre).toBe(evidencia);
  expect(cerrado.fechaCierre).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  expect(cerrado.plazo).toBeNull();

  await expect(page.getByRole("button", { name: `Editar ${creado.codigo}` })).toHaveCount(0);
  await expect(page.getByRole("button", { name: `Eliminar ${creado.codigo}` })).toHaveCount(0);
  await expect(page.getByRole("button", { name: `Cerrar ${creado.codigo}` })).toHaveCount(0);

  const filtrado = page.waitForResponse((respuesta) =>
    respuesta.url().includes("vencimiento=vencido") && respuesta.request().method() === "GET");
  await page.getByLabel("Condición de plazo").selectOption("vencido");
  await filtrado;
  await expect(page.locator("#tabla-cuerpo")).not.toContainText(creado.codigo);

  await abrirSeccion(page, "Panel general");
  const indicadores = await (await request.get("/api/indicadores")).json();
  await expect(page.getByRole("article").filter({ hasText: "Cerrados" })).toContainText(String(indicadores.porEstado.Cerrado));
  await expect(page.locator("#vista-panel").getByRole("img", { name: "Distribución por estado" })).toBeVisible();
});
