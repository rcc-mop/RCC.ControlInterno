import { api } from "./api.js";
import { limpiarErrores, mostrarDialogo, mostrarErrores } from "./apoyo.js";
import { describirError, notificar } from "./notifications.js";

let pendiente = null;

export function iniciarCierre(alCambiar) {
  document.addEventListener("click", (evento) => {
    const boton = evento.target.closest("[data-cerrar]");
    if (!boton) return;
    preparar(boton.dataset.cerrar, boton);
  });
  document.getElementById("formulario-cierre").addEventListener("submit", (evento) => {
    evento.preventDefault();
    confirmar(alCambiar);
  });
}

async function preparar(id, disparador) {
  try {
    const hallazgo = await api.obtener(id);
    if (hallazgo.estado !== "En ejecución") {
      notificar({
        tipo: "error",
        titulo: "Operación no permitida",
        mensaje: "Solo un hallazgo en ejecución puede cerrarse.",
        persistente: true,
      });
      return;
    }
    pendiente = hallazgo;
    const formulario = document.getElementById("formulario-cierre");
    formulario.reset();
    limpiarErrores(formulario);
    document.getElementById("cierre-resumen").textContent = `${hallazgo.codigo}. ${hallazgo.titulo}. Estado actual: En ejecución.`;
    mostrarDialogo(document.getElementById("modal-cierre"), disparador, "#evidenciaCierre");
  } catch (error) {
    notificar({ tipo: "error", ...describirError(error) });
  }
}

async function confirmar(alCambiar) {
  if (!pendiente || pendiente.estado !== "En ejecución") return;
  const formulario = document.getElementById("formulario-cierre");
  const evidencia = formulario.elements.namedItem("evidenciaCierre").value.trim();
  const errores = [];
  if (!evidencia) errores.push({ campo: "evidenciaCierre", mensaje: "La evidencia de cierre es obligatoria." });
  else if (evidencia.length < 10 || evidencia.length > 2000) {
    errores.push({ campo: "evidenciaCierre", mensaje: "La evidencia de cierre debe tener entre 10 y 2000 caracteres." });
  }
  if (errores.length) {
    mostrarErrores(formulario, errores);
    return;
  }
  const boton = document.getElementById("confirmar-cierre");
  boton.disabled = true;
  try {
    await api.cerrar(pendiente.id, evidencia);
    window.bootstrap.Modal.getInstance(document.getElementById("modal-cierre")).hide();
    window.bootstrap.Offcanvas.getInstance(document.getElementById("detalle"))?.hide();
    notificar({
      tipo: "exito",
      titulo: "Hallazgo cerrado",
      mensaje: `${pendiente.codigo} quedó cerrado.`,
    });
    pendiente = null;
    alCambiar();
  } catch (error) {
    if (error.errores && error.errores.length) mostrarErrores(formulario, error.errores);
    notificar({ tipo: "error", ...describirError(error) });
  } finally {
    boton.disabled = false;
  }
}
