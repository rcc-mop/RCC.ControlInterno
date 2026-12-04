import { api } from "./api.js";
import { mostrarDialogo } from "./apoyo.js";
import { describirError, notificar } from "./notifications.js";

let pendiente = null;

export function iniciarConfirmaciones(alCambiar) {
  document.addEventListener("click", async (evento) => {
    const eliminar = evento.target.closest("[data-eliminar]");
    const ejecutar = evento.target.closest("[data-ejecutar]");
    if (eliminar) await preparar("eliminar", eliminar.dataset.eliminar, eliminar);
    if (ejecutar) await preparar("ejecutar", ejecutar.dataset.ejecutar, ejecutar);
  });
  document.getElementById("confirmar-eliminar").addEventListener("click", () => confirmar(alCambiar, "eliminar"));
  document.getElementById("confirmar-ejecucion").addEventListener("click", () => confirmar(alCambiar, "ejecutar"));
}

async function preparar(tipo, id, disparador) {
  try {
    const hallazgo = await api.obtener(id);
    if (hallazgo.estado !== "Pendiente") {
      notificar({
        tipo: "error",
        titulo: "Operación no permitida",
        mensaje: tipo === "eliminar"
          ? "Solo se puede eliminar un hallazgo pendiente."
          : "Solo un hallazgo pendiente puede pasar a en ejecución.",
        persistente: true,
      });
      return;
    }
    pendiente = hallazgo;
    if (tipo === "eliminar") {
      document.getElementById("eliminar-resumen").textContent = `${hallazgo.codigo}. ${hallazgo.titulo}. Estado actual: ${hallazgo.estado}.`;
      mostrarDialogo(document.getElementById("modal-eliminar"), disparador, "#confirmar-eliminar");
    } else {
      document.getElementById("ejecucion-resumen").textContent = `${hallazgo.codigo}. ${hallazgo.titulo}. Estado actual: ${hallazgo.estado}. Nuevo estado: En ejecución.`;
      mostrarDialogo(document.getElementById("modal-ejecucion"), disparador, "#confirmar-ejecucion");
    }
  } catch (error) {
    notificar({ tipo: "error", ...describirError(error) });
  }
}

async function confirmar(alCambiar, tipo) {
  if (!pendiente || pendiente.estado !== "Pendiente") return;
  const boton = document.getElementById(tipo === "eliminar" ? "confirmar-eliminar" : "confirmar-ejecucion");
  boton.disabled = true;
  try {
    if (tipo === "eliminar") await api.eliminar(pendiente.id);
    else await api.ejecutar(pendiente.id);
    window.bootstrap.Modal.getInstance(document.getElementById(tipo === "eliminar" ? "modal-eliminar" : "modal-ejecucion")).hide();
    window.bootstrap.Offcanvas.getInstance(document.getElementById("detalle"))?.hide();
    notificar({
      tipo: "exito",
      titulo: tipo === "eliminar" ? "Hallazgo eliminado" : "Ejecución iniciada",
      mensaje: tipo === "eliminar"
        ? `${pendiente.codigo} ya no forma parte del listado.`
        : `${pendiente.codigo} quedó en ejecución.`,
    });
    pendiente = null;
    alCambiar();
  } catch (error) {
    notificar({ tipo: "error", ...describirError(error) });
  } finally {
    boton.disabled = false;
  }
}
