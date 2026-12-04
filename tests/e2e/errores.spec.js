const { test, expect } = require("@playwright/test");
const { abrirHallazgos, completarFormulario } = require("./apoyo");

test("informa un corte de conexión y se recupera al recargar", async ({ page }) => {
  await page.route("**/api/**", (ruta) => ruta.abort());
  await page.goto("/");
  await expect(page.getByText("Sin conexión", { exact: true })).toBeVisible();
  await expect(page.getByText("No fue posible conectar con la API.")).toBeVisible();

  await page.unroute("**/api/**");
  await page.reload();
  await expect(page.getByRole("article").filter({ hasText: "Total de hallazgos" })).toBeVisible();
  await expect(page.locator("#vista-panel").getByRole("img", { name: "Distribución por estado" })).toBeVisible();
});

test("muestra la validación HTTP, un error inesperado y el estado vacío", async ({ page }) => {
  await page.goto("/");
  await abrirHallazgos(page);
  await page.route("**/api/hallazgos", async (ruta) => {
    if (ruta.request().method() !== "POST") return ruta.continue();
    await ruta.fulfill({
      status: 400,
      contentType: "application/json",
      body: JSON.stringify({ errores: [{ campo: "titulo", mensaje: "El título debe tener entre 3 y 150 caracteres." }] }),
    });
  });
  await page.getByRole("button", { name: "Nuevo hallazgo" }).click();
  await completarFormulario(page);
  await page.getByRole("dialog").getByRole("button", { name: "Guardar hallazgo" }).click();
  await expect(page.locator("#titulo-error")).toContainText("entre 3 y 150");
  await page.getByRole("dialog").getByRole("button", { name: "Cancelar" }).click();
  await page.unroute("**/api/hallazgos");

  await page.route("**/api/hallazgos", async (ruta) => {
    if (ruta.request().method() !== "POST") return ruta.continue();
    await ruta.fulfill({
      status: 500,
      contentType: "application/json",
      body: JSON.stringify({ mensaje: "No se pudo completar la operación." }),
    });
  });
  await page.getByRole("button", { name: "Nuevo hallazgo" }).click();
  await completarFormulario(page);
  await page.getByRole("dialog").getByRole("button", { name: "Guardar hallazgo" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Error inesperado" })).toBeVisible();
  await expect(page.locator("#alertas")).toContainText("No se pudo completar la operación.");
  await page.unroute("**/api/hallazgos");

  await page.route("**/api/hallazgos**", async (ruta) => {
    if (ruta.request().method() !== "GET") return ruta.continue();
    await ruta.fulfill({ status: 200, contentType: "application/json", body: "[]" });
  });
  await page.route("**/api/indicadores", async (ruta) => {
    await ruta.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        total: 0,
        porEstado: { Pendiente: 0, "En ejecución": 0, Cerrado: 0 },
        porCriticidad: { Alta: 0, Media: 0, Baja: 0 },
        porArea: {
          Administrativa: 0,
          Técnica: 0,
          Económica: 0,
          Legal: 0,
          "Tecnologías de la Información": 0,
        },
      }),
    });
  });
  await page.reload();
  await abrirHallazgos(page);
  await expect(page.locator("#vista-hallazgos").getByText("No existen hallazgos.")).toBeVisible();
});
