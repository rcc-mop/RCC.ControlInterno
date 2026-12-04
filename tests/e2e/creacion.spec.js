const { test, expect } = require("@playwright/test");
const { abrirHallazgos, completarFormulario } = require("./apoyo");

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await abrirHallazgos(page);
});

test("abre el formulario, valida campos y fechas, y crea un hallazgo", async ({ page, request }) => {
  const antes = await (await request.get("/api/indicadores")).json();
  await page.getByRole("button", { name: "Nuevo hallazgo" }).click();
  let dialogo = page.getByRole("dialog", { name: "Nuevo hallazgo" });
  await expect(dialogo).toBeVisible();

  await dialogo.getByRole("button", { name: "Guardar hallazgo" }).click();
  await expect(page.locator("#titulo-error")).toContainText("El título es obligatorio.");
  await expect(page.locator("#fechaDeteccion-error")).toContainText("La fecha de detección es obligatoria.");
  await dialogo.getByRole("button", { name: "Cancelar" }).click();
  await expect(dialogo).toBeHidden();

  await page.getByRole("button", { name: "Nuevo hallazgo" }).click();
  dialogo = page.getByRole("dialog", { name: "Nuevo hallazgo" });
  await completarFormulario(page, {
    titulo: "Fecha comprometida anterior",
    descripcion: "Descripción ficticia para comprobar el orden de las fechas.",
    area: "Técnica",
    criticidad: "Baja",
    responsable: "Luis Prueba (ficticio)",
    fechaDeteccion: "2026-05-10",
    fechaComprometida: "2026-05-01",
    accionCorrectiva: "Corregir la fecha comprometida del registro ficticio.",
  });
  await dialogo.getByRole("button", { name: "Guardar hallazgo" }).click();
  await expect(page.locator("#fechaComprometida-error")).toContainText("anterior");
  await dialogo.getByRole("button", { name: "Cancelar" }).click();

  await page.getByRole("button", { name: "Nuevo hallazgo" }).click();
  dialogo = page.getByRole("dialog", { name: "Nuevo hallazgo" });
  const datos = await completarFormulario(page);
  await dialogo.getByRole("button", { name: "Guardar hallazgo" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Hallazgo creado" })).toBeVisible();
  await expect(dialogo).toBeHidden();

  const despues = await (await request.get("/api/indicadores")).json();
  expect(despues.total).toBe(antes.total + 1);
  await buscarCodigo(page, datos.titulo);
  await expect(page.getByRole("cell", { name: datos.titulo })).toBeVisible();
});

test("deshabilita el guardado mientras la creación está en curso", async ({ page }) => {
  let envios = 0;
  await page.route("**/api/hallazgos", async (ruta) => {
    if (ruta.request().method() !== "POST") return ruta.fallback();
    envios += 1;
    await new Promise((resolver) => setTimeout(resolver, 800));
    await ruta.fallback();
  });

  await page.getByRole("button", { name: "Nuevo hallazgo" }).click();
  await completarFormulario(page);
  const guardar = page.locator("#guardar-hallazgo");
  await Promise.all([
    expect(guardar).toBeDisabled(),
    expect(guardar).toHaveText("Guardando…"),
    guardar.click(),
  ]);
  await expect(page.getByRole("status").filter({ hasText: "Hallazgo creado" })).toBeVisible();
  expect(envios).toBe(1);
});

async function buscarCodigo(page, titulo) {
  const respuesta = page.waitForResponse(
    (peticion) => peticion.url().includes("/api/hallazgos?q=") && peticion.request().method() === "GET",
  );
  await page.getByLabel("Buscar por código, título o responsable").fill(titulo);
  await respuesta;
}
