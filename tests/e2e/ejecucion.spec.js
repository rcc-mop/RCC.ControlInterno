const { test, expect } = require("@playwright/test");
const { abrirHallazgos, buscar, crearPorApi } = require("./apoyo");

test("confirma o cancela el inicio de ejecución y oculta las acciones no permitidas", async ({ page, request }) => {
  const creado = await crearPorApi(request, { titulo: "Hallazgo e2e para ejecución" });
  await page.goto("/");
  await abrirHallazgos(page);
  await buscar(page, creado.codigo);

  await expect(page.getByRole("button", { name: `Iniciar ejecución de ${creado.codigo}` })).toBeVisible();
  await page.getByRole("button", { name: `Iniciar ejecución de ${creado.codigo}` }).click();
  const dialogo = page.getByRole("dialog", { name: "Iniciar ejecución" });
  await expect(dialogo).toContainText("Pendiente");
  await dialogo.getByRole("button", { name: "Cancelar" }).click();
  await expect(dialogo).toBeHidden();

  const sinCambio = await (await request.get(`/api/hallazgos/${creado.id}`)).json();
  expect(sinCambio.estado).toBe("Pendiente");

  await page.getByRole("button", { name: `Iniciar ejecución de ${creado.codigo}` }).click();
  await dialogo.getByRole("button", { name: "Iniciar ejecución", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Ejecución iniciada" })).toBeVisible();

  const enEjecucion = await (await request.get(`/api/hallazgos/${creado.id}`)).json();
  expect(enEjecucion.estado).toBe("En ejecución");
  await expect(page.getByRole("cell", { name: "En ejecución" })).toBeVisible();
  await expect(page.getByRole("button", { name: `Eliminar ${creado.codigo}` })).toHaveCount(0);
  await expect(page.getByRole("button", { name: `Iniciar ejecución de ${creado.codigo}` })).toHaveCount(0);

  await buscar(page, "H-0002");
  await expect(page.getByRole("cell", { name: "En ejecución" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Eliminar H-0002" })).toHaveCount(0);
});
