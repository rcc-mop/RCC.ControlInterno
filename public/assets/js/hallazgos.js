import { api } from "./api.js";
import { AREAS, CRITICIDADES, ESTADOS, VENCIMIENTOS, claseCriticidad, claseEstado, clasePlazo, elemento, fechaDia, textoPlazo } from "./apoyo.js";
import { describirError, notificar } from "./notifications.js";

const estado = {
  registros: [],
  orden: { campo: "codigo", direccion: 1 },
  pagina: 1,
  tamano: 10,
  filtros: { q: "", area: "", criticidad: "", estado: "", vencimiento: "" },
  ticket: 0,
  temporizador: 0,
};

export function iniciarHallazgos(bus) {
  llenarFiltro("filtro-area", AREAS, "Todas las áreas");
  llenarFiltro("filtro-criticidad", CRITICIDADES, "Todas las criticidades");
  llenarFiltro("filtro-estado", ESTADOS, "Todos los estados");
  const vencimiento = document.getElementById("filtro-vencimiento");
  vencimiento.replaceChildren(new Option("Todas las condiciones de plazo", ""));
  VENCIMIENTOS.forEach(([valor, etiqueta]) => vencimiento.append(new Option(etiqueta, valor)));
  document.getElementById("formulario-busqueda").addEventListener("submit", (evento) => evento.preventDefault());
  document.getElementById("busqueda").addEventListener("input", () => {
    window.clearTimeout(estado.temporizador);
    estado.temporizador = window.setTimeout(() => cargar(leerFiltros()), 300);
  });
  ["filtro-area", "filtro-criticidad", "filtro-estado", "filtro-vencimiento"].forEach((id) => {
    document.getElementById(id).addEventListener("change", () => cargar(leerFiltros()));
  });
  document.getElementById("limpiar-filtros").addEventListener("click", () => {
    escribirFiltros({});
    cargar(leerFiltros());
  });
  document.getElementById("tamano-pagina").addEventListener("change", (evento) => {
    estado.tamano = Number(evento.target.value);
    estado.pagina = 1;
    pintar();
  });
  document.querySelectorAll("[data-orden]").forEach((boton) => {
    boton.addEventListener("click", () => ordenar(boton.dataset.orden));
  });
  bus.addEventListener("datos", () => {
    if (!document.getElementById("vista-hallazgos").hidden) cargar(leerFiltros(), false);
  });
  bus.addEventListener("vista", (evento) => {
    if (evento.detail === "hallazgos") cargar(leerFiltros(), false);
  });
}

export function aplicarFiltrosExternos(valores) {
  escribirFiltros(valores);
  estado.pagina = 1;
  document.querySelector(".lateral [data-vista='hallazgos']").click();
}

export function recargarHallazgos() {
  return cargar(leerFiltros(), false);
}

function llenarFiltro(id, opciones, etiquetaInicial) {
  const select = document.getElementById(id);
  select.replaceChildren(new Option(etiquetaInicial, ""));
  opciones.forEach((opcion) => select.append(new Option(opcion, opcion)));
}

function leerFiltros() {
  return {
    q: document.getElementById("busqueda").value,
    area: document.getElementById("filtro-area").value,
    criticidad: document.getElementById("filtro-criticidad").value,
    estado: document.getElementById("filtro-estado").value,
    vencimiento: document.getElementById("filtro-vencimiento").value,
  };
}

function escribirFiltros(valores) {
  document.getElementById("busqueda").value = valores.q || "";
  document.getElementById("filtro-area").value = valores.area || "";
  document.getElementById("filtro-criticidad").value = valores.criticidad || "";
  document.getElementById("filtro-estado").value = valores.estado || "";
  document.getElementById("filtro-vencimiento").value = valores.vencimiento || "";
}

async function cargar(filtros, reiniciarPagina = true) {
  const ticket = ++estado.ticket;
  estado.filtros = filtros;
  pintarEspera();
  try {
    const registros = await api.listar(filtros);
    if (ticket !== estado.ticket) return;
    estado.registros = registros;
    if (reiniciarPagina) estado.pagina = 1;
    pintar();
  } catch (error) {
    if (ticket !== estado.ticket) return;
    pintarFallo(error);
    notificar({ tipo: "error", ...describirError(error) });
  }
}

function ordenar(campo) {
  if (estado.orden.campo === campo) estado.orden.direccion *= -1;
  else estado.orden = { campo, direccion: 1 };
  estado.pagina = 1;
  pintar();
}

function pintarEspera() {
  document.getElementById("estado-hallazgos").replaceChildren(elemento("div", { clase: "esqueleto" }));
  document.getElementById("tabla-cuerpo").replaceChildren();
  document.getElementById("tarjetas-hallazgos").replaceChildren();
}

function pintarFallo(error) {
  const mensaje = error.estado === 0 ? "No fue posible conectar con la API." : error.message;
  document.getElementById("estado-hallazgos").replaceChildren(elemento("p", { clase: "estado-error" }, mensaje));
  document.getElementById("contador-resultados").textContent = "";
}

function pintar() {
  document.getElementById("estado-hallazgos").replaceChildren();
  const ordenados = estado.registros.slice().sort(comparar);
  const total = ordenados.length;
  const paginas = Math.max(1, Math.ceil(total / estado.tamano));
  estado.pagina = Math.min(estado.pagina, paginas);
  const inicio = (estado.pagina - 1) * estado.tamano;
  const pagina = ordenados.slice(inicio, inicio + estado.tamano);
  document.getElementById("contador-resultados").textContent = total === 1 ? "1 resultado" : `${total} resultados`;
  const cuerpo = document.getElementById("tabla-cuerpo");
  const tarjetas = document.getElementById("tarjetas-hallazgos");
  cuerpo.replaceChildren();
  tarjetas.replaceChildren();
  if (!total) {
    const vacio = hayFiltro(estado.filtros)
      ? "La búsqueda no tiene coincidencias."
      : "No existen hallazgos.";
    document.getElementById("estado-hallazgos").append(elemento("p", { clase: "estado-vacio" }, vacio));
  }
  pagina.forEach((hallazgo) => {
    cuerpo.append(fila(hallazgo));
    tarjetas.append(tarjeta(hallazgo));
  });
  marcarOrden();
  pintarPaginacion(paginas, inicio, pagina.length, total);
}

function fila(hallazgo) {
  const tr = document.createElement("tr");
  tr.append(elemento("td", { clase: "codigo" }, hallazgo.codigo));
  tr.append(elemento("td", { clase: "titulo-corto" }, hallazgo.titulo));
  tr.append(elemento("td", {}, hallazgo.area));
  tr.append(elemento("td", {}, hallazgo.responsable));
  const criticidad = document.createElement("td");
  criticidad.append(elemento("span", { clase: claseCriticidad(hallazgo.criticidad) }, hallazgo.criticidad));
  tr.append(criticidad);
  tr.append(elemento("td", {}, fechaDia(hallazgo.fechaComprometida)));
  const plazo = document.createElement("td");
  plazo.append(elemento("span", { clase: claseDelPlazo(hallazgo) }, textoDelPlazo(hallazgo)));
  tr.append(plazo);
  const estadoCelda = document.createElement("td");
  estadoCelda.append(elemento("span", { clase: claseEstado(hallazgo.estado) }, hallazgo.estado));
  tr.append(estadoCelda);
  const celda = document.createElement("td");
  celda.append(acciones(hallazgo));
  tr.append(celda);
  return tr;
}

function tarjeta(hallazgo) {
  const articulo = elemento("article", { clase: "tarjeta-hallazgo" });
  articulo.append(elemento("p", { clase: "codigo mb-0" }, hallazgo.codigo));
  articulo.append(elemento("h3", { clase: "h6 mb-0" }, hallazgo.titulo));
  articulo.append(elemento("p", { clase: "mb-0" }, `${hallazgo.area} · ${hallazgo.responsable}`));
  const etiquetas = elemento("div", { clase: "d-flex gap-2" });
  etiquetas.append(elemento("span", { clase: claseCriticidad(hallazgo.criticidad) }, hallazgo.criticidad));
  etiquetas.append(elemento("span", { clase: claseEstado(hallazgo.estado) }, hallazgo.estado));
  articulo.append(etiquetas);
  articulo.append(elemento("p", { clase: "mb-0" }, `Compromiso ${fechaDia(hallazgo.fechaComprometida)}`));
  articulo.append(elemento("p", { clase: `${claseDelPlazo(hallazgo)} mb-0` }, textoDelPlazo(hallazgo)));
  articulo.append(acciones(hallazgo));
  return articulo;
}

function acciones(hallazgo) {
  const grupo = elemento("div", { clase: "acciones-fila" });
  grupo.append(boton("bi-eye", `Ver detalle de ${hallazgo.codigo}`, "detalle", hallazgo.id));
  if (hallazgo.estado !== "Cerrado") {
    grupo.append(boton("bi-pencil", `Editar ${hallazgo.codigo}`, "editar", hallazgo.id));
  }
  if (hallazgo.estado === "Pendiente") {
    grupo.append(boton("bi-play-circle", `Iniciar ejecución de ${hallazgo.codigo}`, "ejecutar", hallazgo.id));
    grupo.append(boton("bi-trash", `Eliminar ${hallazgo.codigo}`, "eliminar", hallazgo.id));
  }
  if (hallazgo.estado === "En ejecución") {
    grupo.append(boton("bi-check2-circle", `Cerrar ${hallazgo.codigo}`, "cerrar", hallazgo.id));
  }
  return grupo;
}

function boton(icono, etiqueta, accion, id) {
  const control = elemento("button", {
    type: "button",
    clase: "btn btn-icono",
    "aria-label": etiqueta,
    [`data-${accion}`]: id,
  });
  control.append(elemento("i", { clase: `bi ${icono}`, "aria-hidden": "true" }));
  return control;
}

function textoDelPlazo(hallazgo) {
  return hallazgo.estado === "Cerrado" ? "Cerrado" : textoPlazo(hallazgo.plazo);
}

function claseDelPlazo(hallazgo) {
  return hallazgo.estado === "Cerrado" ? "plazo plazo-ok" : clasePlazo(hallazgo.plazo && hallazgo.plazo.condicion);
}

function hayFiltro(filtros) {
  return Object.values(filtros).some((valor) => String(valor).trim());
}

function comparar(a, b) {
  const campo = estado.orden.campo;
  const direccion = estado.orden.direccion;
  if (campo === "codigo") return (Number(a.codigo.slice(2)) - Number(b.codigo.slice(2))) * direccion;
  if (campo === "plazo") return (urgencia(a) - urgencia(b)) * direccion;
  return String(a[campo]).localeCompare(String(b[campo]), "es", { sensitivity: "base" }) * direccion;
}

function urgencia(hallazgo) {
  if (!hallazgo.plazo) return 99999;
  if (hallazgo.plazo.diasAtraso != null) return -hallazgo.plazo.diasAtraso;
  return hallazgo.plazo.diasRestantes ?? 99999;
}

function marcarOrden() {
  document.querySelectorAll("[data-orden]").forEach((boton) => {
    const th = boton.closest("th");
    th.setAttribute("aria-sort", boton.dataset.orden === estado.orden.campo
      ? (estado.orden.direccion === 1 ? "ascending" : "descending")
      : "none");
  });
}

function pintarPaginacion(paginas, inicio, cantidad, total) {
  const nav = document.getElementById("paginacion");
  nav.replaceChildren();
  if (!total) return;
  const texto = elemento("span", { clase: "me-3" }, `${inicio + 1}–${inicio + cantidad} de ${total}`);
  const anterior = elemento("button", { type: "button", clase: "btn btn-secundario btn-sm me-2" }, "Anterior");
  const siguiente = elemento("button", { type: "button", clase: "btn btn-secundario btn-sm" }, "Siguiente");
  anterior.disabled = estado.pagina === 1;
  siguiente.disabled = estado.pagina === paginas;
  anterior.addEventListener("click", () => { estado.pagina -= 1; pintar(); });
  siguiente.addEventListener("click", () => { estado.pagina += 1; pintar(); });
  nav.append(texto, anterior, siguiente);
}
