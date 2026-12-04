const express = require("express");
const { crearControladorIndicadores } = require("../controllers/indicadoresController");

function crearRutasIndicadores(servicio) {
  const router = express.Router();
  const controlador = crearControladorIndicadores(servicio);
  router.get("/", controlador.obtener);
  return router;
}

module.exports = { crearRutasIndicadores };
