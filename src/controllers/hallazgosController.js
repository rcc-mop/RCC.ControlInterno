const { AREAS, CRITICIDADES, ESTADOS, VENCIMIENTOS } = require("../catalogos");
const { prepararEvidenciaCierre, prepararHallazgo } = require("../validators/hallazgoValidator");
const { ErrorValidacion } = require("../errores");

function crearControladorHallazgos(servicio) {
  return {
    listar(req, res, next) {
      return atender(next, async () => {
        const hallazgos = await servicio.listar(filtrosDe(req.query));
        res.status(200).json(hallazgos);
      });
    },
    detalle(req, res, next) {
      return atender(next, async () => {
        asegurarIdentificador(req.params.id);
        res.status(200).json(await servicio.obtener(req.params.id));
      });
    },
    crear(req, res, next) {
      return atender(next, async () => {
        const preparacion = prepararHallazgo(req.body);
        if (preparacion.errores.length > 0) {
          res.status(400).json({ errores: preparacion.errores });
          return;
        }
        res.status(201).json(await servicio.registrar(preparacion.datos));
      });
    },
    actualizar(req, res, next) {
      return atender(next, async () => {
        asegurarIdentificador(req.params.id);
        const preparacion = prepararHallazgo(req.body);
        if (preparacion.errores.length > 0) {
          res.status(400).json({ errores: preparacion.errores });
          return;
        }
        res.status(200).json(await servicio.editar(req.params.id, preparacion.datos));
      });
    },
    eliminar(req, res, next) {
      return atender(next, async () => {
        asegurarIdentificador(req.params.id);
        await servicio.eliminar(req.params.id);
        res.status(204).end();
      });
    },
    cerrar(req, res, next) {
      return atender(next, async () => {
        asegurarIdentificador(req.params.id);
        const preparacion = prepararEvidenciaCierre(req.body);
        if (preparacion.errores.length > 0) {
          res.status(400).json({ errores: preparacion.errores });
          return;
        }
        res.status(200).json(await servicio.cerrar(req.params.id, preparacion.datos.evidenciaCierre));
      });
    },
    pasarAEnEjecucion(req, res, next) {
      return atender(next, async () => {
        asegurarIdentificador(req.params.id);
        res.status(200).json(await servicio.pasarAEnEjecucion(req.params.id));
      });
    },
  };
}

function filtrosDe(consulta) {
  return {
    q: textoConsulta(consulta.q),
    area: valorDeCatalogo(consulta.area, AREAS, "area", "El área no es válida."),
    criticidad: valorDeCatalogo(consulta.criticidad, CRITICIDADES, "criticidad", "La criticidad no es válida."),
    estado: valorDeCatalogo(consulta.estado, ESTADOS, "estado", "El estado no es válido."),
    vencimiento: valorDeCatalogo(consulta.vencimiento, VENCIMIENTOS, "vencimiento", "La condición de vencimiento no es válida."),
  };
}

function valorDeCatalogo(valor, permitidos, campo, mensaje) {
  if (valor === undefined || valor === "") return "";
  if (typeof valor !== "string" || !permitidos.includes(valor)) {
    throw new ErrorValidacion([{ campo, mensaje }]);
  }
  return valor;
}

function textoConsulta(valor) {
  if (valor === undefined) return "";
  if (typeof valor !== "string" || Array.isArray(valor)) {
    throw new ErrorValidacion([{ campo: "q", mensaje: "La búsqueda debe ser un texto." }]);
  }
  if (valor.trim().length > 200) {
    throw new ErrorValidacion([{ campo: "q", mensaje: "La búsqueda admite hasta 200 caracteres." }]);
  }
  return valor;
}

function asegurarIdentificador(id) {
  if (typeof id !== "string" || id.length === 0 || id.length > 80 || id.includes("..") || id.includes("/") || id.includes("\\")) {
    throw new ErrorValidacion([{ campo: "id", mensaje: "El identificador no es válido." }]);
  }
}

function atender(next, operacion) {
  return Promise.resolve()
    .then(operacion)
    .catch(next);
}

module.exports = { crearControladorHallazgos };
