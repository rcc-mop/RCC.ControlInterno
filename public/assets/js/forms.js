import { api } from "./api.js";
import { AREAS, CRITICIDADES, limpiarErrores, mostrarDialogo, mostrarErrores, validarHallazgoLocal } from "./apoyo.js";
import { describirError, notificar } from "./notifications.js";

let modo = "crear";
let identificador = "";
const CAMPOS = ["titulo", "descripcion", "area", "criticidad", "responsable", "fechaDeteccion", "fechaComprometida", "accionCorrectiva"];

export function iniciarFormulario(alGuardar) {
  const formulario = document.getElementById("formulario-hallazgo");
  llenarSelect("area", AREAS);
  llenarSelect("criticidad", CRITICIDADES);
  document.getElementById("nuevo-hallazgo").addEventListener("click", (evento) => abrirCreacion(evento.currentTarget));
  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    guardar(alGuardar);
  });
  CAMPOS.forEach((campo) => {
    formulario.elements.namedItem(campo).addEventListener("blur", () => validarEnVivo(formulario));
  });
  document.addEventListener("click", (evento) => {
    const boton = evento.target.closest("[data-editar]");
    if (!boton) return;
    abrirEdicion(boton.dataset.editar, boton);
  });
}

function llenarSelect(id, opciones) {
  const select = document.getElementById(id);
  select.replaceChildren(new Option("Seleccione", ""));
  opciones.forEach((opcion) => select.append(new Option(opcion, opcion)));
}

function abrirCreacion(disparador) {
  modo = "crear";
  identificador = "";
  const formulario = document.getElementById("formulario-hallazgo");
  formulario.reset();
  limpiarErrores(formulario);
  document.getElementById("titulo-formulario").textContent = "Nuevo hallazgo";
  document.getElementById("referencia-codigo").hidden = true;
  mostrarDialogo(document.getElementById("modal-hallazgo"), disparador, "#titulo");
}

async function abrirEdicion(id, disparador) {
  try {
    const hallazgo = await api.obtener(id);
    if (hallazgo.estado === "Cerrado") {
      notificar({
        tipo: "error",
        titulo: "Operación no permitida",
        mensaje: "Un hallazgo cerrado no puede editarse.",
        persistente: true,
      });
      return;
    }
    modo = "editar";
    identificador = hallazgo.id;
    const formulario = document.getElementById("formulario-hallazgo");
    formulario.reset();
    limpiarErrores(formulario);
    CAMPOS.forEach((campo) => {
      formulario.elements.namedItem(campo).value = hallazgo[campo];
    });
    document.getElementById("titulo-formulario").textContent = "Editar hallazgo";
    const referencia = document.getElementById("referencia-codigo");
    referencia.hidden = false;
    referencia.textContent = `Código ${hallazgo.codigo}. El código y el estado no se modifican en esta pantalla.`;
    mostrarDialogo(document.getElementById("modal-hallazgo"), disparador, "#titulo");
  } catch (error) {
    notificar({ tipo: "error", ...describirError(error) });
  }
}

function leerDatos(formulario) {
  return Object.fromEntries(CAMPOS.map((campo) => [campo, formulario.elements.namedItem(campo).value]));
}

function validarEnVivo(formulario) {
  mostrarErrores(formulario, validarHallazgoLocal(leerDatos(formulario)));
}

async function guardar(alGuardar) {
  const formulario = document.getElementById("formulario-hallazgo");
  const datos = leerDatos(formulario);
  const locales = validarHallazgoLocal(datos);
  if (locales.length) {
    mostrarErrores(formulario, locales);
    return;
  }
  const boton = document.getElementById("guardar-hallazgo");
  boton.disabled = true;
  boton.textContent = "Guardando…";
  try {
    if (modo === "crear") await api.crear(datos);
    else await api.editar(identificador, datos);
    window.bootstrap.Modal.getInstance(document.getElementById("modal-hallazgo")).hide();
    notificar({
      tipo: "exito",
      titulo: modo === "crear" ? "Hallazgo creado" : "Hallazgo actualizado",
      mensaje: modo === "crear" ? "El hallazgo quedó pendiente." : "Los cambios fueron guardados.",
    });
    alGuardar();
  } catch (error) {
    if (error.errores && error.errores.length) mostrarErrores(formulario, error.errores);
    else notificar({ tipo: "error", ...describirError(error) });
  } finally {
    boton.disabled = false;
    boton.textContent = "Guardar hallazgo";
  }
}
