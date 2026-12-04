const { leerConfig } = require("./config");
const { crearApp } = require("./app");
const { inicializarDatos } = require("./inicializarDatos");
const { RepositorioHallazgos } = require("./repositories/hallazgoRepository");
const { crearServicioHallazgos } = require("./services/hallazgoService");

async function arrancar(env = process.env, rutas) {
  const config = leerConfig(env, rutas ?? {});
  await inicializarDatos(config);
  const repositorio = new RepositorioHallazgos(config.archivoEjecucion);
  const servicio = crearServicioHallazgos({ repositorio });
  const app = crearApp({
    servicio,
    directorioPublico: config.directorioPublico,
  });
  const servidor = await escuchar(app, config.host, config.puerto);
  return { app, config, servicio, servidor };
}

function mensajeDeArranque(error, puerto) {
  if (error && error.corrupto) {
    return "El archivo de ejecución está corrupto. No se sobrescribe.";
  }
  if (error && error.codigo === "HOST_NO_PERMITIDO") {
    return "El servidor solo puede escuchar en 127.0.0.1.";
  }
  if (error && error.codigo === "PUERTO_NO_PERMITIDO") {
    return "El puerto no es válido. Use un número entero entre 0 y 65535. El valor predeterminado es 3000.";
  }
  if (error && error.code === "EADDRINUSE") {
    return `No se pudo iniciar RCC Control porque el puerto ${puerto} ya está en uso.`;
  }
  return "No se pudo iniciar RCC Control.";
}

function escuchar(app, host, puerto) {
  return new Promise((resolve, reject) => {
    const servidor = app.listen(puerto, host);
    servidor.once("listening", () => resolve(servidor));
    servidor.once("error", (error) => {
      servidor.close(() => undefined);
      reject(error);
    });
  });
}

if (require.main === module) {
  arrancar()
    .then(({ config }) => {
      console.log(`RCC Control escucha en http://${config.host}:${config.puerto}`);
    })
    .catch((error) => {
      const config = leerConfigSeguro();
      console.error(mensajeDeArranque(error, config.puerto));
      process.exitCode = 1;
    });
}

function leerConfigSeguro() {
  try {
    return leerConfig();
  } catch {
    return { puerto: 3000 };
  }
}

module.exports = { arrancar, mensajeDeArranque };
