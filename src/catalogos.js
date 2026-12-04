const AREAS = Object.freeze([
  "Administrativa",
  "Legal",
  "Técnica",
  "Económica",
  "Tecnologías de la Información",
]);

const CRITICIDADES = Object.freeze(["Alta", "Media", "Baja"]);

const ESTADOS = Object.freeze(["Pendiente", "En ejecución", "Cerrado"]);

const VENCIMIENTOS = Object.freeze([
  "vencido",
  "vence-hoy",
  "proximo",
  "dentro-plazo",
  "proximos-incluye-hoy",
  "requiere-atencion",
]);

const CAMPOS_NEGOCIO = Object.freeze([
  "titulo",
  "descripcion",
  "area",
  "criticidad",
  "responsable",
  "fechaDeteccion",
  "fechaComprometida",
  "accionCorrectiva",
]);

const CAMPOS_HALLAZGO = Object.freeze([
  "id",
  "codigo",
  "titulo",
  "descripcion",
  "area",
  "criticidad",
  "responsable",
  "fechaDeteccion",
  "fechaComprometida",
  "accionCorrectiva",
  "estado",
  "evidenciaCierre",
  "fechaCierre",
  "fechaCreacion",
  "fechaActualizacion",
]);

module.exports = {
  AREAS,
  CRITICIDADES,
  ESTADOS,
  VENCIMIENTOS,
  CAMPOS_NEGOCIO,
  CAMPOS_HALLAZGO,
};
