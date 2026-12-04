const { ErrorValidacion } = require("../errores");

const MENSAJE_INTERNO = "No se pudo completar la operación.";

function manejadorErrores(error, req, res, next) {
  if (res.headersSent) {
    next(error);
    return;
  }
  if (error && error.type === "entity.parse.failed") {
    res.status(400).json({ mensaje: "El cuerpo no es JSON válido." });
    return;
  }
  if (error && (error.type === "entity.too.large" || error.status === 413)) {
    res.status(413).json({ mensaje: "La solicitud supera el tamaño permitido." });
    return;
  }
  if (error instanceof ErrorValidacion) {
    res.status(400).json({ errores: error.errores });
    return;
  }
  if (error && error.exponer && (error.status === 404 || error.status === 409)) {
    res.status(error.status).json({ mensaje: error.message });
    return;
  }
  res.status(500).json({ mensaje: MENSAJE_INTERNO });
}

module.exports = { manejadorErrores, MENSAJE_INTERNO };
