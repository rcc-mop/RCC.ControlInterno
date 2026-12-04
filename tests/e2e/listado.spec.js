const { test, expect } = require("@playwright/test");
const { abrirHallazgos, buscar } = require("./apoyo");

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await abrirHallazgos(page);
});

test("busca por código, título y responsable, y también sin coincidencias", async ({ page }) => {
  await buscar(page, "H-0001");
  await expect(page.locator("#contador-resultados")).toHaveText("1 resultado");
  await expect(page.getByRole("cell", { name: "H-0001", exact: true })).toBeVisible();

  await buscar(page, "documentación incompleta del inventario");
  await expect(page.getByRole("cell", { name: "Documentación incompleta del inventario ficticio" })).toBeVisible();

  await buscar(page, "CARLA SOTO");
  await expect(page.getByRole("cell", { name: "Carla Soto (ficticia)" })).toBeVisible();

  await buscar(page, "zzz-sin-coincidencia");
  await expect(page.getByText("La búsqueda no tiene coincidencias.")).toBeVisible();
  await expect(page.locator("#contador-resultados")).toHaveText("0 resultados");
});

test("pagina y ordena sin perder los controles de la vista", async ({ page, request }) => {
  const registros = await (await request.get("/api/hallazgos")).json();
  const porCodigo = registros.slice().sort((a, b) => Number(a.codigo.slice(2)) - Number(b.codigo.slice(2)));
  const porTitulo = registros
    .slice()
    .sort((a, b) => a.titulo.localeCompare(b.titulo, "es", { sensitivity: "base" }));

  const busqueda = page.getByLabel("Buscar por código, título o responsable");
  await busqueda.fill("H-00");
  await expect(busqueda).toHaveValue("H-00");
  await expect(page.getByRole("button", { name: "Nuevo hallazgo" })).toBeVisible();
  await expect(page.getByLabel("Registros por página")).toBeVisible();

  const limpia = page.waitForResponse((peticion) => {
    const url = new URL(peticion.url());
    return url.pathname === "/api/hallazgos" && peticion.request().method() === "GET" && !url.searchParams.has("q");
  });
  await busqueda.fill("");
  await limpia;
  await page.getByLabel("Registros por página").selectOption("10");
  await page.getByRole("button", { name: "Siguiente" }).click();
  await expect(page.getByRole("cell", { name: porCodigo[10].codigo, exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Anterior" })).toBeEnabled();

  await page.getByRole("button", { name: "Título", exact: true }).click();
  await expect(page.locator("#vista-hallazgos th").filter({ hasText: "Título" })).toHaveAttribute("aria-sort", "ascending");
  await expect(page.locator("#tabla-cuerpo tr").first()).toContainText(porTitulo[0].titulo);
});
