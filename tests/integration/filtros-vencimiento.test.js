const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const { levantarApi, solicitar } = require("../helpers/levantarApi");
const { hallazgoDePrueba, documentoDePrueba } = require("../helpers/documentoPrueba");
const { serializarDocumento } = require("../../src/documentoHallazgos");

const RELOJ = () => new Date("2026-12-03T15:00:00.000Z");

function documento() {
  return documentoDePrueba([
    hallazgoDePrueba(1, { area: "Legal", criticidad: "Alta", estado: "Pendiente", responsable: "Ana Ríos (ficticia)", fechaComprometida: "2026-12-02", titulo: "Compromiso ya vencido" }),
    hallazgoDePrueba(2, { area: "Legal", criticidad: "Media", estado: "En ejecución", fechaComprometida: "2026-12-03", titulo: "Compromiso de hoy" }),
    hallazgoDePrueba(3, { area: "Técnica", criticidad: "Baja", estado: "Pendiente", fechaComprometida: "2026-12-04", titulo: "Compromiso de mañana" }),
    hallazgoDePrueba(4, { area: "Técnica", criticidad: "Alta", estado: "Pendiente", fechaComprometida: "2026-12-20", titulo: "Compromiso holgado" }),
  ]);
}

async function conApi(prueba) {
  const api = await levantarApi({ ejecucion: serializarDocumento(documento()), reloj: RELOJ });
  try {
    await prueba(api);
  } finally {
    await api.cerrar();
  }
}

test("CA-037 y CA-038 filtran por catálogo y por vencimiento, también combinados con la búsqueda", async () => {
  await conApi(async (api) => {
    const sinFiltro = await solicitar(api.base, "/api/hallazgos");
    assert.equal(sinFiltro.cuerpo.length, 4);

    const area = await solicitar(api.base, "/api/hallazgos?area=Legal");
    assert.deepEqual(area.cuerpo.map((item) => item.codigo), ["H-0001", "H-0002"]);

    const criticidad = await solicitar(api.base, "/api/hallazgos?criticidad=Alta&estado=Pendiente");
    assert.deepEqual(criticidad.cuerpo.map((item) => item.codigo), ["H-0001", "H-0004"]);

    const vencido = await solicitar(api.base, "/api/hallazgos?vencimiento=vencido");
    assert.deepEqual(vencido.cuerpo.map((item) => item.codigo), ["H-0001"]);
    assert.equal(vencido.cuerpo[0].plazo.diasAtraso, 1);

    const hoy = await solicitar(api.base, "/api/hallazgos?vencimiento=vence-hoy");
    assert.deepEqual(hoy.cuerpo.map((item) => item.codigo), ["H-0002"]);
    assert.equal(hoy.cuerpo[0].plazo.diasRestantes, 0);

    const proximo = await solicitar(api.base, "/api/hallazgos?vencimiento=proximo");
    assert.deepEqual(proximo.cuerpo.map((item) => item.codigo), ["H-0003"]);

    const incluyeHoy = await solicitar(api.base, "/api/hallazgos?vencimiento=proximos-incluye-hoy");
    assert.deepEqual(incluyeHoy.cuerpo.map((item) => item.codigo), ["H-0002", "H-0003"]);

    const atencion = await solicitar(api.base, "/api/hallazgos?vencimiento=requiere-atencion&area=Técnica");
    assert.deepEqual(atencion.cuerpo.map((item) => item.codigo), ["H-0003"]);

    const busqueda = await solicitar(api.base, "/api/hallazgos?q=ana%20ríos&vencimiento=vencido");
    assert.equal(busqueda.cuerpo.length, 1);
    assert.equal(busqueda.cuerpo[0].codigo, "H-0001");
  });
});

test("CA-039 y CA-040 rechazan un filtro inválido y responden vacío sin coincidencias", async () => {
  await conApi(async (api) => {
    const antes = await fs.readFile(api.config.archivoEjecucion, "utf8");
    const invalido = await solicitar(api.base, "/api/hallazgos?vencimiento=atrasado");
    assert.equal(invalido.estado, 400);
    assert.equal(invalido.cuerpo.errores[0].campo, "vencimiento");
    const area = await solicitar(api.base, "/api/hallazgos?area=Inexistente");
    assert.equal(area.estado, 400);
    assert.equal(await fs.readFile(api.config.archivoEjecucion, "utf8"), antes);

    const vacio = await solicitar(api.base, "/api/hallazgos?area=Legal&vencimiento=dentro-plazo");
    assert.equal(vacio.estado, 200);
    assert.deepEqual(vacio.cuerpo, []);
  });
});

test("CA-041 y CA-042 mantienen indicadores globales y no persisten el plazo", async () => {
  await conApi(async (api) => {
    const antes = await fs.readFile(api.config.archivoEjecucion, "utf8");
    const indicadores = await solicitar(api.base, "/api/indicadores");
    assert.equal(indicadores.cuerpo.total, 4);
    assert.equal(indicadores.cuerpo.vencidos, 1);
    assert.equal(indicadores.cuerpo.vencenHoy, 1);
    assert.equal(indicadores.cuerpo.proximos, 1);
    assert.equal(indicadores.cuerpo.dentroDePlazo, 1);
    assert.equal(indicadores.cuerpo.abiertos, 4);
    assert.equal(indicadores.cuerpo.porcentajeVencidos, 25);
    assert.equal(indicadores.cuerpo.porcentajeNoVencidos, 75);
    assert.equal(antes.includes("\"plazo\""), false);
    assert.equal(await fs.readFile(api.config.archivoEjecucion, "utf8"), antes);

    const filtrado = await solicitar(api.base, "/api/hallazgos?vencimiento=vencido");
    const despues = await solicitar(api.base, "/api/indicadores");
    assert.equal(filtrado.cuerpo.length, 1);
    assert.equal(despues.cuerpo.total, indicadores.cuerpo.total);
    assert.equal(despues.cuerpo.vencidos, 1);
  });
});
