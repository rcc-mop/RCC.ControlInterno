const test = require("node:test");
const assert = require("node:assert/strict");
const { calcularIndicadores, crearServicioHallazgos } = require("../../src/services/hallazgoService");
const { formatearCodigo } = require("../../src/codigos");
const { hallazgoDePrueba } = require("../helpers/documentoPrueba");
const { cuerpoValido } = require("../helpers/cuerpoValido");

test("formatea el correlativo con cuatro dígitos y crece después de 9999", () => {
  assert.equal(formatearCodigo(1), "H-0001");
  assert.equal(formatearCodigo(10000), "H-10000");
});

test("calcula indicadores desde los registros y el plazo con fecha fija", () => {
  const indicadores = calcularIndicadores([
    hallazgoDePrueba(1, { estado: "Pendiente", criticidad: "Alta", area: "Legal" }),
    hallazgoDePrueba(2, { estado: "En ejecución", criticidad: "Media", area: "Técnica" }),
    hallazgoDePrueba(3, { estado: "Pendiente", criticidad: "Alta", area: "Legal" }),
  ], "2026-03-10");

  assert.equal(indicadores.total, 3);
  assert.deepEqual(indicadores.porEstado, { Pendiente: 2, "En ejecución": 1, Cerrado: 0 });
  assert.equal(indicadores.porCriticidad.Alta, 2);
  assert.equal(indicadores.porCriticidad.Media, 1);
  assert.equal(indicadores.porCriticidad.Baja, 0);
  assert.equal(indicadores.porArea.Legal, 2);
  assert.equal(indicadores.porArea.Técnica, 1);
  assert.equal(indicadores.porArea.Administrativa, 0);
  assert.equal(indicadores.abiertos, 3);
  assert.equal(indicadores.proximos, 3);
  assert.equal(indicadores.vencidos, 0);
  assert.equal(indicadores.vencidos + indicadores.vencenHoy + indicadores.proximos + indicadores.dentroDePlazo, indicadores.abiertos);
});

test("asigna códigos consecutivos dentro de la misma cola", async () => {
  const repositorio = repositorioMemoria({ ultimoCorrelativo: 0, hallazgos: [] });
  let secuencia = 0;
  const servicio = crearServicioHallazgos({
    repositorio,
    reloj: () => new Date("2026-04-01T12:00:00.000Z"),
    identificador: () => {
      secuencia += 1;
      return `c3000000-0000-4000-8000-${String(secuencia).padStart(12, "0")}`;
    },
  });

  const [primero, segundo] = await Promise.all([
    servicio.registrar(cuerpoValido()),
    servicio.registrar(cuerpoValido({ titulo: "Segundo registro ficticio" })),
  ]);

  assert.deepEqual([primero.codigo, segundo.codigo].sort(), ["H-0001", "H-0002"]);
  const documento = await repositorio.leer();
  assert.equal(documento.ultimoCorrelativo, 2);
  assert.equal(documento.hallazgos.length, 2);
});

function repositorioMemoria(inicial) {
  let documento = structuredClone(inicial);
  let cola = Promise.resolve();
  const encolar = (operacion) => {
    const resultado = cola.then(operacion, operacion);
    cola = resultado.then(
      () => undefined,
      () => undefined,
    );
    return resultado;
  };
  return {
    leer() {
      return encolar(async () => structuredClone(documento));
    },
    actualizar(transformar) {
      return encolar(async () => {
        const siguiente = await transformar(structuredClone(documento));
        documento = siguiente.documento;
        return structuredClone(siguiente.resultado);
      });
    },
  };
}
