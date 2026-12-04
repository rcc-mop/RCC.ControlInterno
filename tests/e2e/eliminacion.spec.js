const { test, expect } = require("@playwright/test");
const { abrirHallazgos, buscar, crearPorApi } = require("./apoyo");

test("cancela la eliminación sin DELETE y confirma la de un hallazgo pendiente", async ({ page, request }) => {
  const creado = await crearPorApi(request, { titulo: "Hallazgo e2e para eliminar" });
  const antes = await (await request.get("/api/indicadores")).json();
  let eliminaciones = 0;
  page.on("request", (peticion) => {
    if (peticion.method() === "DELETE") eliminaciones += 1;
  });

  await page.goto("/");
  await abrirHallazgos(page);
  await buscar(page, creado.codigo);
  await page.getByRole("button", { name: `Eliminar ${creado.codigo}` }).click();
  const dialogo = page.getByRole("dialog", { name: "Eliminar hallazgo" });
  await expect(dialogo).toContainText(creado.codigo);
  await dialogo.getByRole("button", { name: "Cancelar" }).click();
  await expect(dialogo).toBeHidden();
  expect(eliminaciones).toBe(0);
  expect((await request.get(`/api/hallazgos/${creado.id}`)).status()).toBe(200);

  await page.getByRole("button", { name: `Eliminar ${creado.codigo}` }).click();
  await dialogo.getByRole("button", { name: "Eliminar", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Hallazgo eliminado" })).toBeVisible();
  expect(eliminaciones).toBe(1);
  await expect(page.getByText("La búsqueda no tiene coincidencias.")).toBeVisible();
  const despues = await (await request.get("/api/indicadores")).json();
  expect(despues.total).toBe(antes.total - 1);
});
