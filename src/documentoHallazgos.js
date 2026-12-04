const { AREAS, CRITICIDADES, ESTADOS, CAMPOS_HALLAZGO } = require("./catalogos");
const { numeroCodigo } = require("./codigos");

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const INSTANTE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;

function esFechaCivil(valor) {
  if (typeof valor !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const [anio, mes, dia] = valor.split("-").map(Number);
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  return (
    fecha.getUTCFullYear() === anio &&
    fecha.getUTCMonth() === mes - 1 &&
    fecha.getUTCDate() === dia
  );
}

function esInstante(valor) {
  return typeof valor === "string" && INSTANTE.test(valor) && !Number.isNaN(Date.parse(valor));
}

function mismasClaves(objeto, claves) {
  const propias = Object.keys(objeto);
  return propias.length === claves.length && claves.every((clave) => propias.includes(clave));
}

function hallazgoEsValido(hallazgo, ids, codigos) {
  if (!hallazgo || typeof hallazgo !== "object" || Array.isArray(hallazgo)) return false;
  if (!mismasClaves(hallazgo, CAMPOS_HALLAZGO)) return false;
  if (typeof hallazgo.id !== "string" || !UUID_V4.test(hallazgo.id) || ids.has(hallazgo.id)) return false;
  const numero = numeroCodigo(hallazgo.codigo);
  if (numero === null || codigos.has(hallazgo.codigo)) return false;
  if (!textoValido(hallazgo.titulo, 3, 150)) return false;
  if (!textoValido(hallazgo.descripcion, 10, 2000)) return false;
  if (!AREAS.includes(hallazgo.area)) return false;
  if (!CRITICIDADES.includes(hallazgo.criticidad)) return false;
  if (!textoValido(hallazgo.responsable, 3, 120)) return false;
  if (!esFechaCivil(hallazgo.fechaDeteccion) || !esFechaCivil(hallazgo.fechaComprometida)) return false;
  if (hallazgo.fechaComprometida < hallazgo.fechaDeteccion) return false;
  if (!textoValido(hallazgo.accionCorrectiva, 10, 2000)) return false;
  if (!ESTADOS.includes(hallazgo.estado)) return false;
  if (!cierreCoherente(hallazgo)) return false;
  if (!esInstante(hallazgo.fechaCreacion) || !esInstante(hallazgo.fechaActualizacion)) return false;
  ids.add(hallazgo.id);
  codigos.add(hallazgo.codigo);
  return true;
}

function cierreCoherente(hallazgo) {
  if (hallazgo.estado === "Cerrado") {
    return textoValido(hallazgo.evidenciaCierre, 10, 2000) && esInstante(hallazgo.fechaCierre);
  }
  return hallazgo.evidenciaCierre === null && hallazgo.fechaCierre === null;
}

function textoValido(valor, minimo, maximo) {
  return typeof valor === "string" && valor.trim() === valor && valor.length >= minimo && valor.length <= maximo;
}

function documentoEsValido(documento) {
  if (!documento || typeof documento !== "object" || Array.isArray(documento)) return false;
  if (!mismasClaves(documento, ["ultimoCorrelativo", "hallazgos"])) return false;
  if (!Number.isInteger(documento.ultimoCorrelativo) || documento.ultimoCorrelativo < 0) return false;
  if (!Array.isArray(documento.hallazgos)) return false;

  const ids = new Set();
  const codigos = new Set();
  for (const hallazgo of documento.hallazgos) {
    if (!hallazgoEsValido(hallazgo, ids, codigos)) return false;
    if (numeroCodigo(hallazgo.codigo) > documento.ultimoCorrelativo) return false;
  }
  return true;
}

function documentoVacio() {
  return { ultimoCorrelativo: 0, hallazgos: [] };
}

function serializarDocumento(documento) {
  return `${JSON.stringify(documento, null, 2)}\n`;
}

module.exports = {
  esFechaCivil,
  documentoEsValido,
  documentoVacio,
  serializarDocumento,
};
