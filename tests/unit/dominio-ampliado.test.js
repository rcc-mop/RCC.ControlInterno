const test = require("node:test");
const assert = require("node:assert/strict");
const { calcularIndicadores, crearServicioHallazgos } = require("../../src/services/hallazgoService");
const { ErrorConflicto } = require("../../src/errores");
const { cuerpoValido } = require("../helpers/cuerpoValido");

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

test("calcula indicadores en cero cuando no hay hallazgos", () => {
  const indicadores = calcularIndicadores([]);
  assert.equal(indicadores.total, 0);
  assert.deepEqual(indicadores.porEstado, { Pendiente: 0, "En ejecución": 0, Cerrado: 0 });
  assert.deepEqual(indicadores.porCriticidad, { Alta: 0, Media: 0, Baja: 0 });
  assert.equal(indicadores.porArea.Administrativa, 0);
  assert.equal(indicadores.porArea["Tecnologías de la Información"], 0);
  assert.equal(indicadores.abiertos, 0);
  assert.equal(indicadores.vencidos, 0);
  assert.equal(indicadores.vencenHoy, 0);
  assert.equal(indicadores.proximos, 0);
  assert.equal(indicadores.proximosIncluyeHoy, 0);
  assert.equal(indicadores.dentroDePlazo, 0);
  assert.equal(indicadores.porcentajeVencidos, 0);
  assert.equal(indicadores.porcentajeNoVencidos, 0);
});

test("asigna identificador, código y estado Pendiente, y no reutiliza un código eliminado", async () => {
  const servicio = servicioMemoria();
  const primero = await servicio.registrar(cuerpoValido());
  assert.match(primero.id, UUID);
  assert.equal(primero.codigo, "H-0001");
  assert.equal(primero.estado, "Pendiente");
  assert.equal(primero.evidenciaCierre, null);
  assert.equal(primero.fechaCierre, null);

  await servicio.eliminar(primero.id);
  const segundo = await servicio.registrar(cuerpoValido({ titulo: "Segundo registro ficticio" }));
  assert.equal(segundo.codigo, "H-0002");
  const indicadores = await servicio.indicadores();
  assert.equal(indicadores.total, 1);
  assert.equal(indicadores.porEstado.Pendiente, 1);
});

test("actualiza los indicadores al crear, transicionar y rechaza repetir la transición", async () => {
  const servicio = servicioMemoria();
  assert.equal((await servicio.indicadores()).total, 0);

  const creado = await servicio.registrar(cuerpoValido({ criticidad: "Alta", area: "Técnica" }));
  let indicadores = await servicio.indicadores();
  assert.equal(indicadores.total, 1);
  assert.equal(indicadores.porEstado.Pendiente, 1);
  assert.equal(indicadores.porCriticidad.Alta, 1);
  assert.equal(indicadores.porArea.Técnica, 1);

  const enEjecucion = await servicio.pasarAEnEjecucion(creado.id);
  assert.equal(enEjecucion.estado, "En ejecución");
  assert.equal(enEjecucion.codigo, creado.codigo);
  indicadores = await servicio.indicadores();
  assert.equal(indicadores.porEstado.Pendiente, 0);
  assert.equal(indicadores.porEstado["En ejecución"], 1);

  await assert.rejects(() => servicio.pasarAEnEjecucion(creado.id), ErrorConflicto);
  await assert.rejects(() => servicio.eliminar(creado.id), ErrorConflicto);
  assert.equal((await servicio.indicadores()).total, 1);
});

test("la edición no cambia el código ni el estado", async () => {
  const servicio = servicioMemoria();
  const creado = await servicio.registrar(cuerpoValido());
  const editado = await servicio.editar(
    creado.id,
    cuerpoValido({ titulo: "Título ficticio corregido", criticidad: "Baja" }),
  );
  assert.equal(editado.codigo, creado.codigo);
  assert.equal(editado.estado, "Pendiente");
  assert.equal(editado.id, creado.id);
  assert.equal(editado.titulo, "Título ficticio corregido");
});

function servicioMemoria() {
  return crearServicioHallazgos({
    repositorio: repositorioMemoria({ ultimoCorrelativo: 0, hallazgos: [] }),
    reloj: () => new Date("2026-04-01T15:00:00.000Z"),
  });
}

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
