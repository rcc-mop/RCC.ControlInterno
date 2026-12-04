const fs = require("node:fs");
const path = require("node:path");
const { arrancar } = require("../../src/server");

const PUERTO = 3011;
const RAIZ = path.join(__dirname, "..", "..");
const DIRECTORIO = path.join(RAIZ, "tmp", "e2e");

if (PUERTO === 3000 || PUERTO === 3001) {
  console.error("El servidor de pruebas no puede usar el puerto 3000 ni el 3001.");
  process.exit(1);
}

fs.rmSync(DIRECTORIO, { recursive: true, force: true });
fs.mkdirSync(DIRECTORIO, { recursive: true });

const archivoEjecucion = path.join(DIRECTORIO, "hallazgos.json");

function limpiar() {
  fs.rmSync(DIRECTORIO, { recursive: true, force: true });
}

process.on("exit", limpiar);
process.on("SIGTERM", () => process.exit(0));
process.on("SIGINT", () => process.exit(0));

arrancar(
  { HOST: "127.0.0.1", PORT: String(PUERTO) },
  {
    archivoEjecucion,
    archivoSemilla: path.join(RAIZ, "data", "hallazgos.example.json"),
    directorioPublico: path.join(RAIZ, "public"),
  },
)
  .then(({ config }) => {
    if (config.host !== "127.0.0.1" || config.puerto !== PUERTO) {
      console.error("La instancia de pruebas no quedó aislada.");
      process.exit(1);
    }
    console.log(`RCC Control de pruebas escucha en http://${config.host}:${config.puerto}`);
  })
  .catch((error) => {
    console.error(error && error.message ? error.message : "No se pudo iniciar la instancia de pruebas.");
    process.exit(1);
  });
