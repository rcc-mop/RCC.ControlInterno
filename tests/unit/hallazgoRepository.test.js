const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { RepositorioHallazgos } = require("../../src/repositories/hallazgoRepository");
const { documentoEsValido, serializarDocumento } = require("../../src/documentoHallazgos");
const { hallazgoDePrueba, documentoDePrueba } = require("../helpers/documentoPrueba");

test("no sobrescribe un archivo corrupto", async () => {
  const directorio = await fs.mkdtemp(path.join(os.tmpdir(), "rcc-repo-"));
  const archivo = path.join(directorio, "hallazgos.json");
  const contenido = "{ esto no es json";
  await fs.writeFile(archivo, contenido, "utf8");
  const repositorio = new RepositorioHallazgos(archivo);

  await assert.rejects(() => repositorio.leer(), (error) => error.corrupto === true);
  assert.equal(await fs.readFile(archivo, "utf8"), contenido);
  await fs.rm(directorio, { recursive: true, force: true });
});

test("conserva las dos altas concurrentes en el archivo", async () => {
  const directorio = await fs.mkdtemp(path.join(os.tmpdir(), "rcc-repo-"));
  const repositorio = new RepositorioHallazgos(path.join(directorio, "hallazgos.json"));
  const primero = hallazgoDePrueba(1);
  const segundo = hallazgoDePrueba(2);

  const agregar = (hallazgo) =>
    repositorio.actualizar(async (documento) => ({
      documento: documentoDePrueba(
        [...documento.hallazgos, hallazgo],
        Math.max(documento.ultimoCorrelativo, Number(hallazgo.codigo.slice(2))),
      ),
      resultado: hallazgo,
    }));

  await Promise.all([agregar(primero), agregar(segundo)]);

  const guardado = await repositorio.leer();
  assert.equal(documentoEsValido(guardado), true);
  assert.equal(guardado.hallazgos.length, 2);
  assert.equal(guardado.ultimoCorrelativo, 2);
  await fs.rm(directorio, { recursive: true, force: true });
});

test("rechaza un documento persistido con estructura inválida", async () => {
  const directorio = await fs.mkdtemp(path.join(os.tmpdir(), "rcc-repo-"));
  const archivo = path.join(directorio, "hallazgos.json");
  await fs.writeFile(archivo, serializarDocumento({ ultimoCorrelativo: 0, hallazgos: [{ id: "x" }] }), "utf8");
  const repositorio = new RepositorioHallazgos(archivo);
  await assert.rejects(() => repositorio.leer(), (error) => error.corrupto === true);
  await fs.rm(directorio, { recursive: true, force: true });
});
