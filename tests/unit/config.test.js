const test = require("node:test");
const assert = require("node:assert/strict");
const { leerConfig } = require("../../src/config");
const { mensajeDeArranque } = require("../../src/server");

test("el arranque por defecto usa 127.0.0.1 y el puerto 3000", () => {
  const config = leerConfig({});
  assert.equal(config.host, "127.0.0.1");
  assert.equal(config.puerto, 3000);
  assert.equal(config.host.includes("0.0.0.0"), false);
});

test("rechaza escuchar fuera de loopback", () => {
  assert.throws(() => leerConfig({ HOST: "0.0.0.0" }), (error) => error.codigo === "HOST_NO_PERMITIDO");
});

test("acepta el puerto 3001 indicado en el entorno", () => {
  const config = leerConfig({ PORT: "3001" });
  assert.equal(config.puerto, 3001);
  assert.equal(config.host, "127.0.0.1");
});

test("rechaza un puerto no numérico o fuera de rango", () => {
  for (const puerto of ["abc", "3000abc", "-1", "70000", "1.5"]) {
    assert.throws(() => leerConfig({ PORT: puerto }), (error) => error.codigo === "PUERTO_NO_PERMITIDO");
  }
});

test("informa un puerto inválido sin incluir rutas del sistema", () => {
  const mensaje = mensajeDeArranque({ codigo: "PUERTO_NO_PERMITIDO" }, 3000);
  assert.match(mensaje, /número entero entre 0 y 65535/);
  assert.equal(mensaje.includes(":\\"), false);
});

test("informa el puerto ocupado sin incluir rutas del sistema", () => {
  const mensaje = mensajeDeArranque({ code: "EADDRINUSE" }, 3000);
  assert.equal(mensaje, "No se pudo iniciar RCC Control porque el puerto 3000 ya está en uso.");
  assert.equal(mensaje.includes(":\\"), false);
});
