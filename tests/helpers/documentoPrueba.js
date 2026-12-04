function hallazgoDePrueba(numero, parcial = {}) {
  return {
    id: `b2000000-0000-4000-8000-${String(numero).padStart(12, "0")}`,
    codigo: `H-${String(numero).padStart(4, "0")}`,
    titulo: parcial.titulo ?? `Hallazgo ficticio ${numero}`,
    descripcion: parcial.descripcion ?? "Descripción ficticia del hallazgo de prueba.",
    area: parcial.area ?? "Legal",
    criticidad: parcial.criticidad ?? "Baja",
    responsable: parcial.responsable ?? "Nico Soler (ficticio)",
    fechaDeteccion: parcial.fechaDeteccion ?? "2026-03-01",
    fechaComprometida: parcial.fechaComprometida ?? "2026-03-15",
    accionCorrectiva: parcial.accionCorrectiva ?? "Revisar el expediente ficticio de prueba.",
    estado: parcial.estado ?? "Pendiente",
    evidenciaCierre: null,
    fechaCierre: null,
    fechaCreacion: "2026-03-01T12:00:00.000Z",
    fechaActualizacion: parcial.fechaActualizacion ?? "2026-03-01T12:00:00.000Z",
  };
}

function documentoDePrueba(hallazgos, ultimoCorrelativo) {
  const maximo = hallazgos.reduce((mayor, hallazgo) => {
    return Math.max(mayor, Number(hallazgo.codigo.slice(2)));
  }, 0);
  return {
    ultimoCorrelativo: ultimoCorrelativo ?? maximo,
    hallazgos,
  };
}

module.exports = { hallazgoDePrueba, documentoDePrueba };
