const fs = require("node:fs");
const express = require("express");
const { crearRutasHallazgos } = require("./routes/hallazgos");
const { crearRutasIndicadores } = require("./routes/indicadores");
const { cabecerasLocales } = require("./middleware/cabeceras");
const { manejadorErrores } = require("./middleware/manejadorErrores");

function crearApp({ servicio, directorioPublico } = {}) {
  const app = express();
  app.disable("x-powered-by");
  app.use(cabecerasLocales);
  app.use(express.json({ limit: "100kb" }));
  app.use("/api/hallazgos", crearRutasHallazgos(servicio));
  app.use("/api/indicadores", crearRutasIndicadores(servicio));
  app.use("/api", (req, res) => {
    res.status(404).json({ mensaje: "El recurso no existe." });
  });
  if (directorioPublico && fs.existsSync(directorioPublico)) {
    app.use(express.static(directorioPublico, { dotfiles: "deny", index: "index.html" }));
  }
  app.use(manejadorErrores);
  return app;
}

module.exports = { crearApp };
