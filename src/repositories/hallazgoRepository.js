const fs = require("node:fs/promises");
const path = require("node:path");
const { ErrorDocumentoCorrupto } = require("../errores");
const {
  documentoEsValido,
  documentoVacio,
  serializarDocumento,
} = require("../documentoHallazgos");

class RepositorioHallazgos {
  constructor(archivo) {
    this.archivo = archivo;
    this.cola = Promise.resolve();
  }

  encolar(operacion) {
    const resultado = this.cola.then(operacion, operacion);
    this.cola = resultado.then(
      () => undefined,
      () => undefined,
    );
    return resultado;
  }

  leer() {
    return this.encolar(() => this.leerDocumento());
  }

  actualizar(transformar) {
    return this.encolar(async () => {
      const documento = await this.leerDocumento();
      const siguiente = await transformar(structuredClone(documento));
      if (!documentoEsValido(siguiente.documento)) {
        throw new ErrorDocumentoCorrupto();
      }
      await this.escribirDocumento(siguiente.documento);
      return structuredClone(siguiente.resultado);
    });
  }

  async leerDocumento() {
    let contenido;
    try {
      contenido = await fs.readFile(this.archivo, "utf8");
    } catch (error) {
      if (error.code === "ENOENT") return documentoVacio();
      throw error;
    }

    let parseado;
    try {
      parseado = JSON.parse(contenido);
    } catch {
      throw new ErrorDocumentoCorrupto();
    }
    if (!documentoEsValido(parseado)) throw new ErrorDocumentoCorrupto();
    return parseado;
  }

  async escribirDocumento(documento) {
    const directorio = path.dirname(this.archivo);
    const temporal = path.join(directorio, `.${path.basename(this.archivo)}.${process.pid}.tmp`);
    await fs.writeFile(temporal, serializarDocumento(documento), "utf8");
    try {
      await reemplazarArchivo(temporal, this.archivo);
    } catch (error) {
      await fs.rm(temporal, { force: true }).catch(() => undefined);
      throw error;
    }
  }
}

async function reemplazarArchivo(temporal, destino) {
  try {
    await fs.rename(temporal, destino);
    return;
  } catch (error) {
    if (error.code !== "EPERM" && error.code !== "EEXIST") throw error;
  }

  await fs.rm(destino, { force: true });
  try {
    await fs.rename(temporal, destino);
  } catch (error) {
    const contenido = await fs.readFile(temporal);
    await fs.writeFile(destino, contenido);
    await fs.rm(temporal, { force: true });
    if (error) return;
  }
}

module.exports = { RepositorioHallazgos };
