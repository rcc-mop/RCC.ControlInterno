const test = require("node:test");
const assert = require("node:assert/strict");
const { levantarApi } = require("../helpers/levantarApi");
const { cuerpoValido } = require("../helpers/cuerpoValido");

test("rechaza JSON mal formado, un tipo de contenido distinto y un cuerpo demasiado grande", async () => {
  const api = await levantarApi();
  try {
    const malFormado = await enviar(api.base, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{",
    });
    assert.equal(malFormado.estado, 400);
    assert.equal(malFormado.cuerpo.mensaje, "El cuerpo no es JSON válido.");
    assert.equal(JSON.stringify(malFormado.cuerpo).includes("\\"), false);

    const texto = await enviar(api.base, {
      method: "POST",
      headers: { "content-type": "text/plain" },
      body: JSON.stringify(cuerpoValido()),
    });
    assert.equal(texto.estado, 400);
    assert.equal(texto.cuerpo.errores[0].campo, "cuerpo");

    const enorme = await enviar(api.base, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(cuerpoValido({ descripcion: "x".repeat(120 * 1024) })),
    });
    assert.equal(enorme.estado, 413);
    assert.equal(enorme.cuerpo.mensaje, "La solicitud supera el tamaño permitido.");
    assert.equal(Object.hasOwn(enorme.cuerpo, "stack"), false);
  } finally {
    await api.cerrar();
  }
});

test("responde según el contrato a un método no definido y a búsquedas límite", async () => {
  const api = await levantarApi();
  try {
    const creado = await enviar(api.base, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(
        cuerpoValido({
          titulo: "Búsqueda ñandú & <prueba>",
          descripcion: "Texto ficticio con ñ, ampersand y paréntesis angulares.",
          responsable: "Ñandú Pérez (ficticio)",
        }),
      ),
    });
    assert.equal(creado.estado, 201);

    const metodo = await enviar(api.base, { method: "PATCH" });
    assert.equal(metodo.estado, 404);
    assert.equal(metodo.cuerpo.mensaje, "El recurso no existe.");

    const especial = await enviar(api.base, { camino: "/api/hallazgos?q=" + encodeURIComponent("ñandú & <prueba>") });
    assert.equal(especial.estado, 200);
    assert.equal(especial.cuerpo.length, 1);
    assert.equal(especial.cuerpo[0].codigo, "H-0001");

    const mayusculas = await enviar(api.base, { camino: "/api/hallazgos?q=" + encodeURIComponent("ÑANDÚ") });
    assert.equal(mayusculas.estado, 200);
    assert.equal(mayusculas.cuerpo.length, 1);

    const sinResultado = await enviar(api.base, { camino: "/api/hallazgos?q=" + encodeURIComponent("no-existe-###") });
    assert.equal(sinResultado.estado, 200);
    assert.deepEqual(sinResultado.cuerpo, []);

    const repetida = await enviar(api.base, { camino: "/api/hallazgos?q=a&q=b" });
    assert.equal(repetida.estado, 400);
    assert.equal(repetida.cuerpo.errores[0].campo, "q");

    const larga = await enviar(api.base, { camino: "/api/hallazgos?q=" + "a".repeat(201) });
    assert.equal(larga.estado, 400);
    assert.match(larga.cuerpo.errores[0].mensaje, /200/);
  } finally {
    await api.cerrar();
  }
});

test("los indicadores HTTP cambian al crear, transicionar y eliminar", async () => {
  const api = await levantarApi();
  try {
    const vacio = await enviar(api.base, { camino: "/api/indicadores" });
    assert.equal(vacio.estado, 200);
    assert.equal(vacio.cuerpo.total, 0);

    const creado = await enviar(api.base, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(cuerpoValido({ criticidad: "Baja", area: "Económica" })),
    });
    const pendiente = await enviar(api.base, { camino: "/api/indicadores" });
    assert.equal(pendiente.cuerpo.total, 1);
    assert.equal(pendiente.cuerpo.porEstado.Pendiente, 1);
    assert.equal(pendiente.cuerpo.porCriticidad.Baja, 1);
    assert.equal(pendiente.cuerpo.porArea.Económica, 1);

    const transicion = await enviar(api.base, {
      method: "POST",
      camino: `/api/hallazgos/${creado.cuerpo.id}/en-ejecucion`,
    });
    assert.equal(transicion.estado, 200);
    const enEjecucion = await enviar(api.base, { camino: "/api/indicadores" });
    assert.equal(enEjecucion.cuerpo.porEstado["En ejecución"], 1);

    const segundo = await enviar(api.base, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(cuerpoValido({ titulo: "Registro ficticio eliminable" })),
    });
    const borrado = await enviar(api.base, {
      method: "DELETE",
      camino: `/api/hallazgos/${segundo.cuerpo.id}`,
    });
    assert.equal(borrado.estado, 204);
    assert.equal(borrado.cuerpo, null);
    const final = await enviar(api.base, { camino: "/api/indicadores" });
    assert.equal(final.cuerpo.total, 1);
  } finally {
    await api.cerrar();
  }
});

async function enviar(base, opciones = {}) {
  const respuesta = await fetch(`${base}${opciones.camino ?? "/api/hallazgos"}`, {
    method: opciones.method ?? "GET",
    headers: opciones.headers,
    body: opciones.body,
  });
  const texto = await respuesta.text();
  return {
    estado: respuesta.status,
    cuerpo: texto ? JSON.parse(texto) : null,
  };
}
