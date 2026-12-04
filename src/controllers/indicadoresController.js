function crearControladorIndicadores(servicio) {
  return {
    obtener(req, res, next) {
      return Promise.resolve()
        .then(async () => {
          res.status(200).json(await servicio.indicadores());
        })
        .catch(next);
    },
  };
}

module.exports = { crearControladorIndicadores };
