const express = require("express");
const { crearControladorHallazgos } = require("../controllers/hallazgosController");

function crearRutasHallazgos(servicio) {
  const router = express.Router();
  const controlador = crearControladorHallazgos(servicio);
  router.get("/", controlador.listar);
  router.post("/", controlador.crear);
  router.get("/:id", controlador.detalle);
  router.put("/:id", controlador.actualizar);
  router.delete("/:id", controlador.eliminar);
  router.post("/:id/en-ejecucion", controlador.pasarAEnEjecucion);
  router.post("/:id/cerrar", controlador.cerrar);
  router.all("/:id/cerrar", (req, res) => {
    res.set("Allow", "POST");
    res.status(405).json({ mensaje: "El método no está permitido." });
  });
  return router;
}

module.exports = { crearRutasHallazgos };
