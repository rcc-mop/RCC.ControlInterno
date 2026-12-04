const { test, expect } = require("@playwright/test");
const { abrirHallazgos, buscar, crearPorApi } = require("./apoyo");

test("edita un hallazgo y conserva el código y el estado", async ({ page, request }) => {
  const creado = await crearPorApi(request, { titulo: "Hallazgo e2e para editar" });
  await page.goto("/");
  await abrirHallazgos(page);
  await buscar(page, creado.codigo);

  await page.getByRole("button", { name: `Editar ${creado.codigo}` }).click();
  const dialogo = page.getByRole("dialog", { name: "Editar hallazgo" });
  await expect(dialogo).toBeVisible();
  await expect(page.getByLabel(/^Título\b/)).toHaveValue(creado.titulo);
  await expect(page.locator("#referencia-codigo")).toContainText(creado.codigo);
  await expect(page.locator("#referencia-codigo")).toContainText("estado");

  const titulo = `${creado.titulo} corregido`;
  await page.getByLabel(/^Título\b/).fill("ab");
  await dialogo.getByRole("button", { name: "Guardar hallazgo" }).click();
  await expect(page.locator("#titulo-error")).toContainText("entre 3 y 150");

  await page.getByLabel(/^Título\b/).fill(titulo);
  await dialogo.getByRole("button", { name: "Guardar hallazgo" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Hallazgo actualizado" })).toBeVisible();

  const actualizado = await (await request.get(`/api/hallazgos/${creado.id}`)).json();
  expect(actualizado.codigo).toBe(creado.codigo);
  expect(actualizado.estado).toBe("Pendiente");
  expect(actualizado.titulo).toBe(titulo);

  await expect(page.getByRole("cell", { name: titulo })).toBeVisible();
  await page.getByRole("button", { name: `Ver detalle de ${creado.codigo}` }).click();
  await expect(page.locator("#detalle-titulo")).toHaveText(titulo);
  await expect(page.locator("#detalle-codigo")).toHaveText(creado.codigo);
  await expect(page.locator("#detalle-etiquetas")).toContainText("Pendiente");
});
