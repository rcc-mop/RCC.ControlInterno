function cuerpoValido(parcial = {}) {
  return {
    titulo: "Registro ficticio de bodega",
    descripcion: "Falta el inventario ficticio de la bodega de ejemplo.",
    area: "Administrativa",
    criticidad: "Media",
    responsable: "Ana Ríos (ficticia)",
    fechaDeteccion: "2026-04-01",
    fechaComprometida: "2026-04-15",
    accionCorrectiva: "Completar el inventario ficticio y dejar constancia.",
    ...parcial,
  };
}

module.exports = { cuerpoValido };
