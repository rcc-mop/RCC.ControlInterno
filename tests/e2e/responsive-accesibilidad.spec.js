const fs = require("node:fs");
const path = require("node:path");
const { test, expect } = require("@playwright/test");

fs.mkdirSync(path.join("docs", "evidencias", "capturas", "fase-06"), { recursive: true });

const VISTAS = [
  { ancho: 1920, alto: 1080, escritorio: true },
  { ancho: 1366, alto: 768, escritorio: true },
  { ancho: 768, alto: 1024, escritorio: false },
  { ancho: 390, alto: 844, escritorio: false },
];

for (const vista of VISTAS) {
  test(`se presenta sin desborde horizontal en ${vista.ancho}×${vista.alto}`, async ({ page }) => {
    await page.setViewportSize({ width: vista.ancho, height: vista.alto });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: "Panel general" })).toBeVisible();
    const panel = await medirDesborde(page);
    expect(panel.desborda, panel.detalle).toBe(false);

    if (vista.escritorio) {
      await expect(page.locator("aside.lateral")).toBeVisible();
      await expect(page.getByRole("button", { name: "Abrir menú" })).toBeHidden();
      await page.getByRole("button", { name: "Gestión de hallazgos", exact: true }).click();
    } else {
      await expect(page.locator("aside.lateral")).toBeHidden();
      await page.getByRole("button", { name: "Abrir menú" }).click();
      const menu = page.locator("#menu-movil");
      await expect(menu.getByRole("button", { name: "Gestión de hallazgos" })).toBeVisible();
      await menu.getByRole("button", { name: "Gestión de hallazgos" }).click();
      await expect(menu).toBeHidden();
    }

    await expect(page.getByRole("heading", { level: 1, name: "Gestión de hallazgos" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Nuevo hallazgo" })).toBeVisible();
    const desborde = await medirDesborde(page);
    expect(desborde.desborda, desborde.detalle).toBe(false);

    if (vista.ancho < 768) {
      await expect(page.locator(".tabla-escritorio")).toBeHidden();
      await expect(page.locator("#tarjetas-hallazgos")).toBeVisible();
    } else {
      await expect(page.locator("#tabla-cuerpo")).toBeVisible();
      await expect(page.locator("#tarjetas-hallazgos")).toBeHidden();
    }

    if (vista.ancho === 1366 || vista.ancho === 390) {
      await page.screenshot({
        path: path.join("docs", "evidencias", "capturas", "fase-06", `hallazgos-${vista.ancho}x${vista.alto}.png`),
      });
    }
  });
}

test("el teclado mueve el foco, activa secciones y cierra el formulario", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Saltar al contenido" })).toBeFocused();
  const contorno = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
  expect(contorno).not.toBe("none");

  await enfocar(page, "Gestión de hallazgos");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { level: 1, name: "Gestión de hallazgos" })).toBeVisible();

  await page.getByRole("button", { name: "Nuevo hallazgo" }).focus();
  await page.keyboard.press("Enter");
  const dialogo = page.getByRole("dialog", { name: "Nuevo hallazgo" });
  await expect(dialogo).toBeVisible();
  await expect(page.locator("#titulo")).toHaveAttribute("id", "titulo");
  const etiqueta = await page.locator("label[for='titulo']").textContent();
  expect(etiqueta).toContain("Título");
  await expect(page.getByRole("button", { name: "Activar modo oscuro" })).toHaveAccessibleName("Activar modo oscuro");

  await page.locator("#modal-hallazgo").evaluate((modal) => new Promise((resolver) => {
    if (modal.classList.contains("show")) resolver();
    modal.addEventListener("shown.bs.modal", () => resolver(), { once: true });
  }));
  const foco = await page.evaluate(() => {
    const activo = document.activeElement;
    return {
      dentro: document.getElementById("modal-hallazgo").contains(activo),
      id: activo && activo.id ? activo.id : "",
      etiqueta: activo ? activo.tagName : "",
      texto: (activo && (activo.getAttribute("aria-label") || activo.textContent) || "").replace(/\s+/g, " ").trim().slice(0, 80),
    };
  });
  expect.soft(foco.dentro, `El foco quedó en ${foco.etiqueta}#${foco.id} ${foco.texto}`).toBe(true);
  await page.keyboard.press("Escape");
  await expect(dialogo).toBeHidden();
  await expect(page.getByRole("button", { name: "Nuevo hallazgo" })).toBeFocused();
});

async function medirDesborde(page) {
  return page.evaluate(() => {
    const html = document.documentElement;
    let extremo = 0;
    let origen = "ninguno";
    document.body.querySelectorAll("*").forEach((nodo) => {
      const rect = nodo.getBoundingClientRect();
      if (rect.right <= extremo) return;
      extremo = rect.right;
      origen = `${nodo.tagName.toLowerCase()}${nodo.id ? `#${nodo.id}` : ""}${typeof nodo.className === "string" && nodo.className ? `.${nodo.className.trim().split(/\s+/).join(".")}` : ""}`;
    });
    return {
      desborda: html.scrollWidth > html.clientWidth + 1,
      detalle: `scroll ${html.scrollWidth}px, ventana ${html.clientWidth}px, extremo ${Math.round(extremo)}px en ${origen}`,
    };
  });
}

async function enfocar(page, nombre) {
  for (let intento = 0; intento < 12; intento += 1) {
    const actual = await page.evaluate(() => document.activeElement?.textContent?.replace(/\s+/g, " ").trim());
    if (actual === nombre) return;
    await page.keyboard.press("Tab");
  }
  throw new Error(`No se pudo enfocar ${nombre} con Tab.`);
}
