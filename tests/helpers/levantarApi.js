const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { crearApp } = require("../../src/app");
const { inicializarDatos } = require("../../src/inicializarDatos");
const { RepositorioHallazgos } = require("../../src/repositories/hallazgoRepository");
const { crearServicioHallazgos } = require("../../src/services/hallazgoService");

async function levantarApi(opciones = {}) {
  const directorio = await fs.mkdtemp(path.join(os.tmpdir(), "rcc-control-"));
  const config = {
    host: "127.0.0.1",
    puerto: 0,
    archivoEjecucion: path.join(directorio, "hallazgos.json"),
    archivoSemilla: path.join(directorio, "hallazgos.example.json"),
  };
  if (opciones.semilla !== undefined) {
    await fs.writeFile(config.archivoSemilla, opciones.semilla, "utf8");
  }
  if (opciones.ejecucion !== undefined) {
    await fs.writeFile(config.archivoEjecucion, opciones.ejecucion, "utf8");
  }
  if (opciones.inicializar !== false) {
    await inicializarDatos(config);
  }

  const sesion = await conectar(config, opciones);

  return {
    directorio,
    config,
    ...sesion,
    async cerrar() {
      await sesion.cerrarServidor();
      await fs.rm(directorio, { recursive: true, force: true });
    },
  };
}

async function conectar(config, opciones = {}) {
  const repositorio = opciones.repositorio ?? new RepositorioHallazgos(config.archivoEjecucion);
  const servicio = crearServicioHallazgos({
    repositorio,
    ...(opciones.reloj ? { reloj: opciones.reloj } : {}),
  });
  const app = crearApp({ servicio });
  const servidor = await new Promise((resolve, reject) => {
    const instancia = app.listen(0, "127.0.0.1");
    instancia.once("listening", () => resolve(instancia));
    instancia.once("error", reject);
  });
  const direccion = servidor.address();
  let cerrado = false;

  return {
    direccion,
    base: `http://127.0.0.1:${direccion.port}`,
    async cerrarServidor() {
      if (cerrado) return;
      cerrado = true;
      await new Promise((resolve, reject) => {
        servidor.close((error) => (error ? reject(error) : resolve()));
      });
    },
  };
}

async function solicitar(base, camino, opciones = {}) {
  const respuesta = await fetch(`${base}${camino}`, {
    method: opciones.method ?? "GET",
    headers: opciones.cuerpo === undefined ? undefined : { "content-type": "application/json" },
    body: opciones.cuerpo === undefined ? undefined : JSON.stringify(opciones.cuerpo),
  });
  const texto = await respuesta.text();
  return {
    estado: respuesta.status,
    cuerpo: texto ? JSON.parse(texto) : null,
  };
}

module.exports = { levantarApi, conectar, solicitar };
