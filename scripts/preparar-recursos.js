const fs = require("node:fs");
const path = require("node:path");

const raiz = path.join(__dirname, "..");
const destino = path.join(raiz, "public", "vendor");

const recursos = [
  {
    destino: "bootstrap/bootstrap.min.css",
    origenes: ["node_modules/bootstrap/dist/css/bootstrap.min.css"],
  },
  {
    destino: "bootstrap/bootstrap.bundle.min.js",
    origenes: ["node_modules/bootstrap/dist/js/bootstrap.bundle.min.js"],
  },
  {
    destino: "bootstrap-icons/bootstrap-icons.min.css",
    origenes: ["node_modules/bootstrap-icons/font/bootstrap-icons.min.css"],
  },
  {
    destino: "bootstrap-icons/fonts/bootstrap-icons.woff2",
    origenes: ["node_modules/bootstrap-icons/font/fonts/bootstrap-icons.woff2"],
  },
  {
    destino: "bootstrap-icons/fonts/bootstrap-icons.woff",
    origenes: ["node_modules/bootstrap-icons/font/fonts/bootstrap-icons.woff"],
  },
  {
    destino: "chart.js/chart.umd.min.js",
    origenes: ["node_modules/chart.js/dist/chart.umd.min.js", "node_modules/chart.js/dist/chart.umd.js"],
  },
];

function prepararRecursos() {
  for (const recurso of recursos) {
    const origen = recurso.origenes
      .map((relativo) => path.join(raiz, relativo))
      .find((absoluto) => fs.existsSync(absoluto));
    if (!origen) {
      throw new Error(
        `No se encontró ${recurso.destino}. Ejecute npm.cmd install antes de preparar la interfaz.`,
      );
    }
    const archivoDestino = path.join(destino, recurso.destino);
    fs.mkdirSync(path.dirname(archivoDestino), { recursive: true });
    fs.copyFileSync(origen, archivoDestino);
  }
}

if (require.main === module) {
  try {
    prepararRecursos();
    console.log("Recursos de interfaz preparados en public/vendor.");
  } catch (error) {
    console.error(error instanceof Error ? error.message : "No se pudieron preparar los recursos.");
    process.exitCode = 1;
  }
}

module.exports = { prepararRecursos };
