const { test, expect } = require("@playwright/test");
const { crearPorApi } = require("./apoyo");

test("muestra el plazo de la API, filtra el listado y abre el seguimiento", async ({ page, request }) => {
  const indicadores = await (await request.get("/api/indicadores")).json();
  const creado = await crearPorApi(request, {
    titulo: "Compromiso futuro de la prueba",
    fechaComprometida: "2027-06-01",
  });

  await page.goto("/");
  await expect(page.getByRole("article").filter({ hasText: "Vencidos" })).toContainText(String(indicadores.vencidos));
  await expect(page.locator("#vista-panel").getByRole("img", { name: "Distribución de compromisos" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Hallazgos que requieren atención" })).toBeVisible();

  await page.getByRole("article").filter({ hasText: "Vencidos" }).getByRole("button").click();
  await expect(page.getByRole("heading", { level: 1, name: "Gestión de hallazgos" })).toBeVisible();
  await expect(page.locator("#filtro-vencimiento")).toHaveValue("vencido");

  await page.locator("#filtro-area").selectOption("Administrativa");
  await expect(page.locator("#tabla-cuerpo")).toContainText("Administrativa");

  await page.getByRole("button", { name: "Limpiar filtros" }).click();
  await expect(page.locator("#filtro-area")).toHaveValue("");
  await expect(page.locator("#filtro-vencimiento")).toHaveValue("");

  await page.locator("#filtro-vencimiento").selectOption("dentro-plazo");
  await expect(page.getByRole("cell", { name: creado.titulo })).toBeVisible();
  await page.getByRole("button", { name: `Ver detalle de ${creado.codigo}` }).click();
  await expect(page.getByRole("heading", { name: "Seguimiento del compromiso" })).toBeVisible();
  await expect(page.locator("#detalle-seguimiento")).toContainText("Dentro de plazo");
});
