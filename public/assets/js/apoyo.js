export const AREAS = [
  "Administrativa",
  "Legal",
  "Técnica",
  "Económica",
  "Tecnologías de la Información",
];

export const CRITICIDADES = ["Alta", "Media", "Baja"];

export const ESTADOS = ["Pendiente", "En ejecución", "Cerrado"];

export const VENCIMIENTOS = [
  ["vencido", "Vencido"],
  ["vence-hoy", "Vence hoy"],
  ["proximo", "Próximo a vencer"],
  ["dentro-plazo", "Dentro de plazo"],
  ["proximos-incluye-hoy", "Próximos a vencer, incluido hoy"],
  ["requiere-atencion", "Requieren atención"],
];

export function fechaDia(valor) {
  if (typeof valor !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return "—";
  const [anio, mes, dia] = valor.split("-");
  return `${dia}-${mes}-${anio}`;
}

export function fechaHora(valor) {
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return "—";
  return new Intl.DateTimeFormat("es-CL", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Santiago",
  }).format(fecha);
}

export function claseEstado(estado) {
  if (estado === "En ejecución") return "etiqueta etiqueta-ejecucion";
  if (estado === "Cerrado") return "etiqueta etiqueta-cerrado";
  return "etiqueta etiqueta-pendiente";
}

export function textoPlazo(plazo) {
  if (!plazo) return "Sin plazo";
  if (plazo.condicion === "vencido") {
    return plazo.diasAtraso === 1 ? "Vencido hace 1 día" : `Vencido hace ${plazo.diasAtraso} días`;
  }
  if (plazo.condicion === "vence-hoy") return "Vence hoy";
  if (plazo.condicion === "proximo") {
    return plazo.diasRestantes === 1 ? "Vence mañana" : `Vence en ${plazo.diasRestantes} días`;
  }
  return "Dentro de plazo";
}

export function clasePlazo(condicion) {
  if (condicion === "vencido") return "plazo plazo-vencido";
  if (condicion === "vence-hoy" || condicion === "proximo") return "plazo plazo-proximo";
  if (condicion === "dentro-plazo") return "plazo plazo-ok";
  return "plazo";
}

export function claseCriticidad(criticidad) {
  if (criticidad === "Alta") return "etiqueta etiqueta-alta";
  if (criticidad === "Media") return "etiqueta etiqueta-media";
  return "etiqueta etiqueta-baja";
}

export function validarHallazgoLocal(datos) {
  const errores = [];
  texto(datos.titulo, "titulo", "El título", 3, 150, errores);
  texto(datos.descripcion, "descripcion", "La descripción", 10, 2000, errores, true);
  if (!AREAS.includes(datos.area)) errores.push({ campo: "area", mensaje: "El área no es válida." });
  if (!CRITICIDADES.includes(datos.criticidad)) {
    errores.push({ campo: "criticidad", mensaje: "La criticidad no es válida." });
  }
  texto(datos.responsable, "responsable", "El responsable", 3, 120, errores);
  const deteccion = fecha(datos.fechaDeteccion, "fechaDeteccion", "La fecha de detección", errores);
  const compromiso = fecha(datos.fechaComprometida, "fechaComprometida", "La fecha comprometida", errores);
  if (deteccion && compromiso && compromiso < deteccion) {
    errores.push({
      campo: "fechaComprometida",
      mensaje: "La fecha comprometida no puede ser anterior a la fecha de detección.",
    });
  }
  texto(datos.accionCorrectiva, "accionCorrectiva", "La acción correctiva", 10, 2000, errores, true);
  return errores;
}

function texto(valor, campo, etiqueta, minimo, maximo, errores, femenino = false) {
  const limpio = typeof valor === "string" ? valor.trim() : "";
  if (!limpio) {
    errores.push({ campo, mensaje: `${etiqueta} es obligatori${femenino ? "a" : "o"}.` });
    return;
  }
  if (limpio.length < minimo || limpio.length > maximo) {
    errores.push({ campo, mensaje: `${etiqueta} debe tener entre ${minimo} y ${maximo} caracteres.` });
  }
}

function fecha(valor, campo, etiqueta, errores) {
  if (typeof valor !== "string" || valor.trim() === "") {
    errores.push({ campo, mensaje: `${etiqueta} es obligatoria.` });
    return "";
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor) || !esFechaReal(valor)) {
    errores.push({ campo, mensaje: `${etiqueta} no es una fecha real.` });
    return "";
  }
  return valor;
}

function esFechaReal(valor) {
  const [anio, mes, dia] = valor.split("-").map(Number);
  const fechaValor = new Date(Date.UTC(anio, mes - 1, dia));
  return fechaValor.getUTCFullYear() === anio && fechaValor.getUTCMonth() === mes - 1 && fechaValor.getUTCDate() === dia;
}

export function limpiarErrores(formulario) {
  formulario.querySelectorAll("[data-error]").forEach((nodo) => {
    nodo.textContent = "";
  });
  formulario.querySelectorAll("[aria-invalid]").forEach((campo) => campo.removeAttribute("aria-invalid"));
  formulario.querySelectorAll(".is-invalid").forEach((campo) => campo.classList.remove("is-invalid"));
}

export function mostrarErrores(formulario, errores) {
  limpiarErrores(formulario);
  errores.forEach((error) => {
    const aviso = formulario.querySelector(`[data-error="${error.campo}"]`);
    const campo = formulario.elements.namedItem(error.campo);
    if (aviso) aviso.textContent = error.mensaje;
    if (campo) {
      campo.classList.add("is-invalid");
      campo.setAttribute("aria-invalid", "true");
    }
  });
  const primero = errores[0] && formulario.elements.namedItem(errores[0].campo);
  if (primero && typeof primero.focus === "function") primero.focus();
}

export function mostrarDialogo(modal, disparador, selectorFoco) {
  const instancia = window.bootstrap.Modal.getOrCreateInstance(modal);
  const observador = new MutationObserver(() => {
    if (!modal.classList.contains("show")) return;
    enfocarDentro(modal, selectorFoco);
    observador.disconnect();
  });
  observador.observe(modal, { attributes: true, attributeFilter: ["class"] });
  let abriendo = true;
  const alTecla = (evento) => {
    if (evento.key !== "Escape" || !modal.classList.contains("show")) return;
    if (abriendo) {
      modal.addEventListener("shown.bs.modal", () => instancia.hide(), { once: true });
      return;
    }
    instancia.hide();
  };
  modal.addEventListener("shown.bs.modal", () => {
    abriendo = false;
    enfocarDentro(modal, selectorFoco);
  }, { once: true });
  modal.addEventListener("keydown", alTecla);
  modal.addEventListener("hidden.bs.modal", () => {
    observador.disconnect();
    modal.removeEventListener("keydown", alTecla);
    if (disparador && disparador.isConnected) disparador.focus();
  }, { once: true });
  instancia.show();
}

function enfocarDentro(modal, selectorFoco) {
  const destino = (selectorFoco && modal.querySelector(selectorFoco))
    || modal.querySelector("input, textarea, select, button:not(.btn-close)");
  if (destino) destino.focus();
  else modal.focus();
}

export function elemento(etiqueta, atributos = {}, texto) {
  const nodo = document.createElement(etiqueta);
  Object.entries(atributos).forEach(([clave, valor]) => {
    if (clave === "clase") nodo.className = valor;
    else nodo.setAttribute(clave, valor);
  });
  if (texto !== undefined) nodo.textContent = texto;
  return nodo;
}
