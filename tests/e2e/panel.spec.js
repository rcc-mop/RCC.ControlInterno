const { test, expect } = require("@playwright/test");
const { abrirSeccion } = require("./apoyo");

test("carga el panel y muestra indicadores y gráficos de la API", async ({ page, request }) => {
  const indicadores = await (await request.get("/api/indicadores")).json();
  await page.goto("/");
  await expect(page).toHaveTitle(/Panel general — RCC Control/);
  await expect(page.getByRole("heading", { level: 1, name: "Panel general" })).toBeVisible();

  const total = page.getByRole("article").filter({ hasText: "Total de hallazgos" });
  await expect(total).toContainText(String(indicadores.total));
  await expect(page.getByRole("article").filter({ hasText: "Pendientes" })).toContainText(String(indicadores.porEstado.Pendiente));
  await expect(page.getByRole("article").filter({ hasText: "En ejecución" })).toContainText(String(indicadores.porEstado["En ejecución"]));

  const panel = page.locator("#vista-panel");
  await expect(panel.getByRole("img", { name: "Distribución por estado" })).toBeVisible();
  await expect(panel.getByRole("img", { name: "Hallazgos por criticidad" })).toBeVisible();
  await expect(panel.getByRole("img", { name: "Hallazgos por área" })).toBeVisible();
  await expect(panel.getByRole("listitem").filter({ hasText: `Total: ${indicadores.total}` })).toBeVisible();
});

test("navega entre las secciones y abre el detalle de un hallazgo reciente", async ({ page }) => {
  await page.goto("/");
  await abrirSeccion(page, "Gestión de hallazgos");
  await abrirSeccion(page, "Indicadores");
  await expect(page.locator("#vista-indicadores").getByRole("img", { name: "Distribución por estado" })).toBeVisible();
  await abrirSeccion(page, "Acerca del sistema");
  await expect(page.getByText("Los antecedentes de esta aplicación son ficticios.")).toBeVisible();
  await abrirSeccion(page, "Panel general");

  await page.getByRole("button", { name: "Abrir detalle" }).first().click();
  await expect(page.locator("#detalle-codigo")).not.toBeEmpty();
  await expect(page.locator("#detalle-titulo")).not.toBeEmpty();
  await expect(page.getByRole("button", { name: "Cerrar detalle" })).toBeVisible();
});
