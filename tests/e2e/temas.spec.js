const { test, expect } = require("@playwright/test");

test.use({ colorScheme: "light" });

test("alterna el tema, lo conserva al recargar y mantiene contraste de lectura", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-bs-theme", "light");
  await page.getByRole("button", { name: "Activar modo oscuro" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-bs-theme", "dark");
  await expect(page.getByRole("button", { name: "Activar modo claro" })).toHaveAttribute("aria-pressed", "true");
  expect(await contraste(page)).toBeGreaterThanOrEqual(4.5);

  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-bs-theme", "dark");
  expect(await contraste(page)).toBeGreaterThanOrEqual(4.5);

  await page.getByRole("button", { name: "Activar modo claro" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-bs-theme", "light");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-bs-theme", "light");
  expect(await contraste(page)).toBeGreaterThanOrEqual(4.5);
});

async function contraste(page) {
  const colores = await page.evaluate(() => {
    const estilo = getComputedStyle(document.body);
    return { texto: estilo.color, fondo: estilo.backgroundColor };
  });
  return razon(leer(colores.texto), leer(colores.fondo));
}

function leer(color) {
  const valores = color.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number);
  return valores;
}

function razon(texto, fondo) {
  const luminancia = (canal) => {
    const valor = canal / 255;
    return valor <= 0.03928 ? valor / 12.92 : ((valor + 0.055) / 1.055) ** 2.4;
  };
  const total = ([rojo, verde, azul]) => 0.2126 * luminancia(rojo) + 0.7152 * luminancia(verde) + 0.0722 * luminancia(azul);
  const claro = Math.max(total(texto), total(fondo));
  const oscuro = Math.min(total(texto), total(fondo));
  return (claro + 0.05) / (oscuro + 0.05);
}
