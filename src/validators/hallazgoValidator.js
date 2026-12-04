const { AREAS, CRITICIDADES, CAMPOS_NEGOCIO } = require("../catalogos");
const { esFechaCivil } = require("../documentoHallazgos");

const MENSAJES_RESERVADOS = {
  id: "El identificador lo asigna el sistema.",
  codigo: "El código no se puede modificar.",
  estado: "El estado no se puede modificar en esta operación.",
  evidenciaCierre: "La evidencia de cierre no está disponible.",
  fechaCierre: "La fecha de cierre no está disponible.",
  fechaCreacion: "La fecha de creación la asigna el sistema.",
  fechaActualizacion: "La fecha de actualización la asigna el sistema.",
};

function validarHallazgo(cuerpo) {
  return prepararHallazgo(cuerpo).errores;
}

function prepararHallazgo(cuerpo) {
  if (!esObjeto(cuerpo)) {
    return {
      errores: [{ campo: "cuerpo", mensaje: "El cuerpo debe ser un objeto JSON." }],
      datos: null,
    };
  }

  const errores = [];
  for (const campo of Object.keys(cuerpo)) {
    if (!CAMPOS_NEGOCIO.includes(campo)) {
      errores.push({
        campo,
        mensaje: MENSAJES_RESERVADOS[campo] ?? "El campo no forma parte del hallazgo.",
      });
    }
  }

  const datos = {
    titulo: leerTexto(cuerpo.titulo, "titulo", "El título", 3, 150, errores),
    descripcion: leerTexto(cuerpo.descripcion, "descripcion", "La descripción", 10, 2000, errores),
    area: leerCatalogo(cuerpo.area, "area", AREAS, "El área no es válida.", errores),
    criticidad: leerCatalogo(
      cuerpo.criticidad,
      "criticidad",
      CRITICIDADES,
      "La criticidad no es válida.",
      errores,
    ),
    responsable: leerTexto(cuerpo.responsable, "responsable", "El responsable", 3, 120, errores),
    fechaDeteccion: leerFecha(cuerpo.fechaDeteccion, "fechaDeteccion", "La fecha de detección", errores),
    fechaComprometida: leerFecha(
      cuerpo.fechaComprometida,
      "fechaComprometida",
      "La fecha comprometida",
      errores,
    ),
    accionCorrectiva: leerTexto(
      cuerpo.accionCorrectiva,
      "accionCorrectiva",
      "La acción correctiva",
      10,
      2000,
      errores,
    ),
  };

  if (datos.fechaDeteccion && datos.fechaComprometida && datos.fechaComprometida < datos.fechaDeteccion) {
    errores.push({
      campo: "fechaComprometida",
      mensaje: "La fecha comprometida no puede ser anterior a la fecha de detección.",
    });
  }

  return { errores, datos: errores.length === 0 ? datos : null };
}

function esObjeto(valor) {
  return valor !== null && typeof valor === "object" && !Array.isArray(valor);
}

function leerTexto(valor, campo, etiqueta, minimo, maximo, errores) {
  if (typeof valor !== "string") {
    errores.push({ campo, mensaje: `${etiqueta} es obligatorio.` });
    return "";
  }
  const texto = valor.trim();
  if (!texto) {
    errores.push({ campo, mensaje: `${etiqueta} es obligatorio.` });
    return "";
  }
  if (texto.length < minimo || texto.length > maximo) {
    errores.push({
      campo,
      mensaje: `${etiqueta} debe tener entre ${minimo} y ${maximo} caracteres.`,
    });
  }
  return texto;
}

function leerCatalogo(valor, campo, catalogo, mensaje, errores) {
  if (typeof valor !== "string" || !catalogo.includes(valor)) {
    errores.push({ campo, mensaje });
    return "";
  }
  return valor;
}

function leerFecha(valor, campo, etiqueta, errores) {
  if (!esFechaCivil(valor)) {
    errores.push({ campo, mensaje: `${etiqueta} no es una fecha real.` });
    return "";
  }
  return valor;
}

function prepararEvidenciaCierre(cuerpo) {
  if (!esObjeto(cuerpo)) {
    return {
      errores: [{ campo: "cuerpo", mensaje: "El cuerpo debe ser un objeto JSON." }],
      datos: null,
    };
  }

  const errores = [];
  for (const campo of Object.keys(cuerpo)) {
    if (campo !== "evidenciaCierre") {
      errores.push({
        campo,
        mensaje: campo === "fechaCierre"
          ? "La fecha de cierre la asigna el sistema."
          : "El campo no forma parte del cierre.",
      });
    }
  }

  const evidenciaCierre = leerTexto(
    cuerpo.evidenciaCierre,
    "evidenciaCierre",
    "La evidencia de cierre",
    10,
    2000,
    errores,
  );
  return { errores, datos: errores.length === 0 ? { evidenciaCierre } : null };
}

module.exports = { validarHallazgo, prepararHallazgo, prepararEvidenciaCierre };
