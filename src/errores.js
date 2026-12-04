class ErrorAplicacion extends Error {
  constructor(mensaje, status) {
    super(mensaje);
    this.name = new.target.name;
    this.status = status;
    this.exponer = true;
  }
}

class ErrorValidacion extends ErrorAplicacion {
  constructor(errores) {
    super("Los datos no son válidos.", 400);
    this.errores = errores;
  }
}

class ErrorNoEncontrado extends ErrorAplicacion {
  constructor(mensaje = "El hallazgo no existe.") {
    super(mensaje, 404);
  }
}

class ErrorConflicto extends ErrorAplicacion {
  constructor(mensaje) {
    super(mensaje, 409);
  }
}

class ErrorDocumentoCorrupto extends Error {
  constructor() {
    super("El archivo de ejecución está corrupto.");
    this.name = "ErrorDocumentoCorrupto";
    this.corrupto = true;
  }
}

module.exports = {
  ErrorValidacion,
  ErrorNoEncontrado,
  ErrorConflicto,
  ErrorDocumentoCorrupto,
};
