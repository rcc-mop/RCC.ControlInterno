const path = require("node:path");

const RAIZ = path.join(__dirname, "..");

function leerConfig(env = process.env, rutas = {}) {
  const host = env.HOST === undefined || env.HOST === "" ? "127.0.0.1" : env.HOST;
  if (host !== "127.0.0.1") {
    const error = new Error("Host no permitido.");
    error.codigo = "HOST_NO_PERMITIDO";
    throw error;
  }

  const puerto = env.PORT === undefined || env.PORT === "" ? 3000 : Number(env.PORT);
  if (!Number.isInteger(puerto) || puerto < 0 || puerto > 65535) {
    const error = new Error("Puerto no permitido.");
    error.codigo = "PUERTO_NO_PERMITIDO";
    throw error;
  }

  return {
    host,
    puerto,
    archivoEjecucion: rutas.archivoEjecucion ?? path.join(RAIZ, "data", "hallazgos.json"),
    archivoSemilla: rutas.archivoSemilla ?? path.join(RAIZ, "data", "hallazgos.example.json"),
    directorioPublico: rutas.directorioPublico ?? path.join(RAIZ, "public"),
  };
}

module.exports = { leerConfig, RAIZ };
