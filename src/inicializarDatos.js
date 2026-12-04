const fs = require("node:fs/promises");
const path = require("node:path");
const { ErrorDocumentoCorrupto } = require("./errores");
const { documentoEsValido, documentoVacio, serializarDocumento } = require("./documentoHallazgos");

async function inicializarDatos({ archivoEjecucion, archivoSemilla }) {
  if (await existe(archivoEjecucion)) {
    await assertDocumentoLegible(archivoEjecucion);
    return;
  }

  await fs.mkdir(path.dirname(archivoEjecucion), { recursive: true });
  if (!(await existe(archivoSemilla))) {
    await fs.writeFile(archivoEjecucion, serializarDocumento(documentoVacio()), "utf8");
    return;
  }

  await fs.copyFile(archivoSemilla, archivoEjecucion);
  try {
    await assertDocumentoLegible(archivoEjecucion);
  } catch (error) {
    await fs.rm(archivoEjecucion, { force: true });
    throw error;
  }
}

async function assertDocumentoLegible(archivo) {
  const contenido = await fs.readFile(archivo, "utf8");
  let parseado;
  try {
    parseado = JSON.parse(contenido);
  } catch {
    throw new ErrorDocumentoCorrupto();
  }
  if (!documentoEsValido(parseado)) throw new ErrorDocumentoCorrupto();
}

async function existe(archivo) {
  try {
    await fs.access(archivo);
    return true;
  } catch (error) {
    if (error.code === "ENOENT") return false;
    throw error;
  }
}

module.exports = { inicializarDatos };
