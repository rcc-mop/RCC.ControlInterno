const test = require("node:test");
const assert = require("node:assert/strict");
const { fechaCivil, diasEntre, plazoDe } = require("../../src/fechas");
const { calcularIndicadores } = require("../../src/services/hallazgoService");
const { hallazgoDePrueba } = require("../helpers/documentoPrueba");

const HOY = "2026-12-03";

test("clasifica el plazo del ejemplo del 3 de diciembre sin depender del reloj del sistema", () => {
  assert.deepEqual(plazoDe("2026-12-02", HOY), { condicion: "vencido", diasRestantes: null, diasAtraso: 1 });
  assert.deepEqual(plazoDe("2026-12-03", HOY), { condicion: "vence-hoy", diasRestantes: 0, diasAtraso: null });
  assert.deepEqual(plazoDe("2026-12-04", HOY), { condicion: "proximo", diasRestantes: 1, diasAtraso: null });
  assert.deepEqual(plazoDe("2026-12-10", HOY), { condicion: "proximo", diasRestantes: 7, diasAtraso: null });
  assert.deepEqual(plazoDe("2026-12-11", HOY), { condicion: "dentro-plazo", diasRestantes: 8, diasAtraso: null });
});

test("cuenta días de calendario en cambio de mes, de año y en febrero bisiesto", () => {
  assert.equal(diasEntre("2026-01-31", "2026-02-01"), 1);
  assert.equal(diasEntre("2025-12-31", "2026-01-01"), 1);
  assert.equal(diasEntre("2024-02-28", "2024-03-01"), 2);
  assert.equal(diasEntre("2023-02-28", "2023-03-01"), 1);
  assert.equal(plazoDe("2026-12-01", HOY).diasAtraso, 2);
  assert.equal(plazoDe("2026-12-20", HOY).diasRestantes, 17);
});

test("usa el día civil de Chile y no el día UTC junto al cambio de hora de abril de 2024", () => {
  assert.equal(fechaCivil(new Date("2024-04-07T02:30:00.000Z")), "2024-04-06");
  assert.equal(fechaCivil(new Date("2024-04-07T04:30:00.000Z")), "2024-04-07");
  assert.equal(diasEntre("2024-04-06", "2024-04-07"), 1);
  assert.equal(fechaCivil(new Date("2026-06-15T15:00:00.000Z")), "2026-06-15");
  assert.notEqual(fechaCivil(new Date("2026-12-04T02:30:00.000Z")), "2026-12-04");
});

test("las categorías son excluyentes y un cerrado no entra en el denominador", () => {
  const registros = [
    hallazgoDePrueba(1, { fechaComprometida: "2026-12-02" }),
    hallazgoDePrueba(2, { fechaComprometida: "2026-12-03" }),
    hallazgoDePrueba(3, { fechaComprometida: "2026-12-10" }),
    hallazgoDePrueba(4, { fechaComprometida: "2026-12-11" }),
    hallazgoDePrueba(5, { estado: "Cerrado", fechaComprometida: "2026-12-01" }),
  ];
  const indicadores = calcularIndicadores(registros, HOY);
  assert.equal(indicadores.total, 5);
  assert.equal(indicadores.abiertos, 4);
  assert.equal(indicadores.vencidos, 1);
  assert.equal(indicadores.vencenHoy, 1);
  assert.equal(indicadores.proximos, 1);
  assert.equal(indicadores.dentroDePlazo, 1);
  assert.equal(indicadores.proximosIncluyeHoy, 2);
  assert.equal(indicadores.vencidos + indicadores.vencenHoy + indicadores.proximos + indicadores.dentroDePlazo, 4);
  assert.equal(indicadores.porcentajeVencidos, 25);
  assert.equal(indicadores.porcentajeNoVencidos, 75);
});
