const ICONOS = {
  exito: "bi-check-circle",
  error: "bi-exclamation-octagon",
  aviso: "bi-info-circle",
};

export function notificar({ tipo = "aviso", titulo, mensaje, persistente = false }) {
  const region = document.getElementById(tipo === "error" ? "alertas" : "toasts");
  const toast = document.createElement("div");
  toast.className = `toast rcc-toast rcc-toast-${tipo}`;
  toast.setAttribute("role", tipo === "error" ? "alert" : "status");
  const cuerpo = document.createElement("div");
  cuerpo.className = "toast-cuerpo";
  const icono = document.createElement("i");
  icono.className = `bi ${ICONOS[tipo] || ICONOS.aviso}`;
  icono.setAttribute("aria-hidden", "true");
  const textos = document.createElement("div");
  const encabezado = document.createElement("p");
  encabezado.className = "toast-titulo";
  encabezado.textContent = titulo;
  const detalle = document.createElement("p");
  detalle.textContent = mensaje;
  textos.append(encabezado, detalle);
  const cerrar = document.createElement("button");
  cerrar.type = "button";
  cerrar.className = "btn-close";
  cerrar.setAttribute("aria-label", "Cerrar notificación");
  cerrar.addEventListener("click", () => instancia.hide());
  cuerpo.append(icono, textos, cerrar);
  toast.append(cuerpo);
  document.getElementById("toasts").append(toast);
  if (tipo === "error" && region) region.textContent = `${titulo}. ${mensaje}`;
  const instancia = window.bootstrap.Toast.getOrCreateInstance(toast, {
    autohide: !persistente,
    delay: persistente ? 60000 : 5000,
  });
  toast.addEventListener("hidden.bs.toast", () => toast.remove());
  instancia.show();
}

export function describirError(error) {
  if (error && error.estado === 0) return { titulo: "Sin conexión", mensaje: "No se pudo conectar con la API.", persistente: true };
  if (error && error.estado === 404) return { titulo: "No encontrado", mensaje: error.message, persistente: true };
  if (error && error.estado === 409) return { titulo: "Operación no permitida", mensaje: error.message, persistente: true };
  if (error && error.estado === 400) return { titulo: "Datos no válidos", mensaje: "Revise los campos indicados.", persistente: true };
  return { titulo: "Error inesperado", mensaje: "No se pudo completar la operación.", persistente: true };
}
