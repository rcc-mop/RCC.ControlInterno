const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");
const { arrancar } = require("../src/server");

const RAIZ = path.join(__dirname, "..");
const DESTINO = path.join(RAIZ, "docs", "evidencias", "capturas", "final");
const TEMPORAL = path.join(RAIZ, "tmp", "capturas");
const PUERTO = 3012;

async function main() {
  if (fs.existsSync(TEMPORAL)) fs.rmSync(TEMPORAL, { recursive: true, force: true });
  fs.mkdirSync(DESTINO, { recursive: true });
  fs.mkdirSync(TEMPORAL, { recursive: true });
  const { servidor } = await arrancar(
    { HOST: "127.0.0.1", PORT: String(PUERTO) },
    {
      archivoEjecucion: path.join(TEMPORAL, "hallazgos.json"),
      archivoSemilla: path.join(RAIZ, "data", "hallazgos.example.json"),
      directorioPublico: path.join(RAIZ, "public"),
    },
  );
  const base = `http://127.0.0.1:${PUERTO}`;
  const navegador = await chromium.launch();
  const pagina = await navegador.newPage({ viewport: { width: 1366, height: 768 } });
  try {
    await pagina.goto(base);
    await pagina.getByRole("heading", { level: 1, name: "Panel general" }).waitFor();
    await pagina.screenshot({ path: path.join(DESTINO, "01-dashboard.png") });

    await pagina.getByRole("button", { name: "Gestión de hallazgos", exact: true }).click();
    await pagina.getByRole("heading", { level: 1, name: "Gestión de hallazgos" }).waitFor();
    await pagina.screenshot({ path: path.join(DESTINO, "02-hallazgos.png") });

    await pagina.getByLabel("Estado", { exact: true }).selectOption("En ejecución");
    await pagina.getByLabel("Condición de plazo").selectOption("vencido");
    await pagina.locator("#contador-resultados").waitFor();
    await pagina.screenshot({ path: path.join(DESTINO, "03-filtros.png") });

    await pagina.getByRole("button", { name: "Limpiar filtros" }).click();
    await pagina.getByRole("button", { name: "Nuevo hallazgo" }).click();
    await pagina.getByRole("dialog", { name: "Nuevo hallazgo" }).waitFor();
    await pagina.screenshot({ path: path.join(DESTINO, "04-formulario.png") });
    await pagina.keyboard.press("Escape");

    await pagina.getByRole("button", { name: "Ver detalle de H-0001" }).first().click();
    await pagina.locator("#detalle-titulo").waitFor();
    await pagina.screenshot({ path: path.join(DESTINO, "05-detalle.png") });
    await pagina.getByRole("button", { name: "Cerrar detalle" }).click();

    const creado = await pagina.request.post(`${base}/api/hallazgos`, {
      data: {
        titulo: "Cierre ficticio para la captura",
        descripcion: "Registro temporal usado solo para fotografiar el diálogo de cierre.",
        area: "Legal",
        criticidad: "Media",
        responsable: "Ana Prueba (ficticia)",
        fechaDeteccion: "2026-03-01",
        fechaComprometida: "2026-04-15",
        accionCorrectiva: "Dejar constancia ficticia del cierre de la captura.",
      },
    });
    const hallazgo = await creado.json();
    await pagina.request.post(`${base}/api/hallazgos/${hallazgo.id}/en-ejecucion`);
    await pagina.getByLabel("Buscar por código, título o responsable").fill(hallazgo.codigo);
    await pagina.getByRole("button", { name: `Cerrar ${hallazgo.codigo}` }).first().click();
    const cierre = pagina.getByRole("dialog", { name: "Cerrar hallazgo" });
    await cierre.waitFor();
    await cierre.locator("#evidenciaCierre").fill("Acta ficticia usada únicamente en la captura de entrega.");
    await pagina.screenshot({ path: path.join(DESTINO, "06-cierre.png") });
    await cierre.getByRole("button", { name: "Cancelar" }).click();

    await pagina.getByRole("button", { name: "Panel general", exact: true }).click();
    await pagina.getByRole("button", { name: "Activar modo oscuro" }).click();
    await pagina.getByRole("heading", { level: 1, name: "Panel general" }).waitFor();
    await pagina.screenshot({ path: path.join(DESTINO, "07-modo-oscuro.png") });

    await pagina.getByRole("button", { name: "Activar modo claro" }).click();
    await pagina.setViewportSize({ width: 390, height: 844 });
    await pagina.getByRole("button", { name: "Abrir menú" }).click();
    const menu = pagina.locator("#menu-movil");
    await menu.getByRole("button", { name: "Gestión de hallazgos" }).click();
    await menu.waitFor({ state: "hidden" });
    await pagina.getByLabel("Buscar por código, título o responsable").fill("");
    await pagina.locator("#tarjetas-hallazgos").getByText("H-0001").waitFor();
    await pagina.screenshot({ path: path.join(DESTINO, "08-movil.png") });
  } finally {
    await navegador.close();
    await new Promise((resolver) => servidor.close(() => resolver()));
    fs.rmSync(TEMPORAL, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error(error && error.message ? error.message : "No se pudieron generar las capturas.");
  process.exit(1);
});
