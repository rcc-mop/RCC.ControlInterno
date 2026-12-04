import { api } from "./api.js";
import { claseCriticidad, claseEstado, clasePlazo, elemento, fechaDia, fechaHora, textoPlazo } from "./apoyo.js";
import { describirError, notificar } from "./notifications.js";

export function iniciarDetalle() {
  document.addEventListener("click", (evento) => {
    const boton = evento.target.closest("[data-detalle]");
    if (!boton) return;
    abrir(boton.getAttribute("data-detalle"));
  });
}

export async function abrirDetalle(id) {
  return abrir(id);
}

async function abrir(id) {
  try {
    const hallazgo = await api.obtener(id);
    document.getElementById("detalle-codigo").textContent = hallazgo.codigo;
    document.getElementById("detalle-titulo").textContent = hallazgo.titulo;
    const etiquetas = document.getElementById("detalle-etiquetas");
    etiquetas.replaceChildren(
      elemento("span", { clase: claseEstado(hallazgo.estado) }, hallazgo.estado),
      elemento("span", { clase: claseCriticidad(hallazgo.criticidad) }, hallazgo.criticidad),
    );
    const datos = document.getElementById("detalle-datos");
    datos.replaceChildren();
    [
      ["Descripción", hallazgo.descripcion, true],
      ["Área", hallazgo.area, false],
      ["Responsable", hallazgo.responsable, false],
      ["Fecha de creación", fechaHora(hallazgo.fechaCreacion), false],
      ["Fecha de actualización", fechaHora(hallazgo.fechaActualizacion), false],
    ].forEach(([etiqueta, valor, ancho]) => {
      const bloque = elemento("div", { clase: ancho ? "dato dato-ancho" : "dato" });
      bloque.append(elemento("span", {}, etiqueta), elemento("p", {}, valor));
      datos.append(bloque);
    });
    const seguimiento = document.getElementById("detalle-seguimiento");
    seguimiento.replaceChildren(elemento("h3", {}, "Seguimiento del compromiso"));
    const cerrado = hallazgo.estado === "Cerrado";
    const plazo = elemento(
      "p",
      { clase: cerrado ? "plazo plazo-ok" : clasePlazo(hallazgo.plazo && hallazgo.plazo.condicion) },
      cerrado ? "Cerrado" : textoPlazo(hallazgo.plazo),
    );
    const dias = hallazgo.plazo && hallazgo.plazo.diasAtraso != null
      ? `Días de atraso: ${hallazgo.plazo.diasAtraso}`
      : `Días restantes: ${hallazgo.plazo ? hallazgo.plazo.diasRestantes : "—"}`;
    seguimiento.append(
      plazo,
      elemento("p", { clase: "mb-1" }, `Fecha de detección: ${fechaDia(hallazgo.fechaDeteccion)}`),
      elemento("p", { clase: "mb-1" }, `Fecha comprometida: ${fechaDia(hallazgo.fechaComprometida)}`),
    );
    if (cerrado) {
      seguimiento.append(
        elemento("p", { clase: "mb-1" }, `Fecha de cierre: ${fechaHora(hallazgo.fechaCierre)}`),
        elemento("p", { clase: "mb-1" }, hallazgo.evidenciaCierre),
      );
    } else {
      seguimiento.append(elemento("p", { clase: "mb-1" }, dias));
    }
    seguimiento.append(elemento("p", { clase: "mb-0" }, hallazgo.accionCorrectiva));
    const acciones = document.getElementById("detalle-acciones");
    acciones.replaceChildren();
    if (!cerrado) {
      acciones.append(elemento("button", { type: "button", clase: "btn btn-secundario", "data-editar": hallazgo.id }, "Editar"));
    }
    if (hallazgo.estado === "Pendiente") {
      acciones.append(elemento("button", { type: "button", clase: "btn btn-principal", "data-ejecutar": hallazgo.id }, "Iniciar ejecución"));
      acciones.append(elemento("button", { type: "button", clase: "btn btn-peligro", "data-eliminar": hallazgo.id }, "Eliminar"));
    }
    if (hallazgo.estado === "En ejecución") {
      acciones.append(elemento("button", { type: "button", clase: "btn btn-principal", "data-cerrar": hallazgo.id }, "Cerrar hallazgo"));
    }
    window.bootstrap.Offcanvas.getOrCreateInstance(document.getElementById("detalle")).show();
  } catch (error) {
    notificar({ tipo: "error", ...describirError(error) });
  }
}
