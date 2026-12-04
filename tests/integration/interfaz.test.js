const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { crearApp } = require("../../src/app");
const { RepositorioHallazgos } = require("../../src/repositories/hallazgoRepository");
const { crearServicioHallazgos } = require("../../src/services/hallazgoService");

const publico = path.join(__dirname, "..", "..", "public");

test("la interfaz y los recursos locales se sirven sin exponer el servidor", async () => {
  assert.equal(fs.existsSync(path.join(publico, "index.html")), true);
  assert.equal(fs.existsSync(path.join(publico, "vendor", "bootstrap", "bootstrap.min.css")), true);
  assert.equal(fs.existsSync(path.join(publico, "vendor", "chart.js", "chart.umd.min.js")), true);
  const directorio = await fs.promises.mkdtemp(path.join(require("node:os").tmpdir(), "rcc-ui-"));
  const repositorio = new RepositorioHallazgos(path.join(directorio, "hallazgos.json"));
  const app = crearApp({
    servicio: crearServicioHallazgos({ repositorio }),
    directorioPublico: publico,
  });
  const servidor = await new Promise((resolve, reject) => {
    const instancia = app.listen(0, "127.0.0.1");
    instancia.once("listening", () => resolve(instancia));
    instancia.once("error", reject);
  });
  try {
    const base = `http://127.0.0.1:${servidor.address().port}`;
    const inicio = await fetch(`${base}/`);
    const html = await inicio.text();
    assert.equal(inicio.status, 200);
    assert.equal(inicio.headers.get("x-powered-by"), null);
    assert.equal(inicio.headers.get("x-content-type-options"), "nosniff");
    assert.equal(inicio.headers.get("x-frame-options"), "DENY");
    assert.equal(inicio.headers.get("referrer-policy"), "no-referrer");
    assert.match(inicio.headers.get("content-type"), /text\/html/);
    assert.match(html, /RCC Control/);
    assert.equal(html.includes("node_modules"), false);
    const estilo = await fetch(`${base}/vendor/bootstrap/bootstrap.min.css`);
    assert.equal(estilo.status, 200);
    const icono = await fetch(`${base}/vendor/bootstrap-icons/bootstrap-icons.min.css`);
    assert.equal(icono.status, 200);
    const grafico = await fetch(`${base}/vendor/chart.js/chart.umd.min.js`);
    assert.equal(grafico.status, 200);
    assert.equal((await fetch(`${base}/node_modules/express/package.json`)).status, 404);
    assert.equal((await fetch(`${base}/data/hallazgos.json`)).status, 404);
    assert.equal((await fetch(`${base}/src/server.js`)).status, 404);
    assert.equal((await fetch(`${base}/package.json`)).status, 404);
    assert.equal(servidor.address().address, "127.0.0.1");
  } finally {
    await new Promise((resolve) => servidor.close(() => resolve()));
    await fs.promises.rm(directorio, { recursive: true, force: true });
  }
});
