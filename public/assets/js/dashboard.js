import { api } from "./api.js";
import { claseCriticidad, claseEstado, clasePlazo, elemento, fechaDia, fechaHora, textoPlazo } from "./apoyo.js";
import { pintarConjunto } from "./charts.js";
import { aplicarFiltrosExternos } from "./hallazgos.js";
import { describirError, notificar } from "./notifications.js";

let indicadoresActuales = null;

export function iniciarDashboard(bus) {
  document.getElementById("ver-atencion").addEventListener("click", () => {
    aplicarFiltrosExternos({ vencimiento: "requiere-atencion" });
  });
  bus.addEventListener("datos", () => cargar(false));
  document.addEventListener("rcc-tema", () => {
    if (indicadoresActuales) pintarVisibles(indicadoresActuales);
  });
  cargar(true);
}

export function indicadoresEnMemoria() {
  return indicadoresActuales;
}

async function cargar(avisar) {
  const kpis = document.getElementById("kpis");
  kpis.replaceChildren(elemento("div", { clase: "esqueleto" }));
  try {
    const [indicadores, hallazgos] = await Promise.all([api.indicadores(), api.listar("")]);
    indicadoresActuales = indicadores;
    pintarKpis(indicadores);
    pintarVisibles(indicadores);
    pintarAtencion(hallazgos);
    pintarRecientes(hallazgos);
  } catch (error) {
    kpis.replaceChildren(estadoError());
    if (avisar) notificar({ tipo: "error", ...describirError(error) });
  }
}

function pintarVisibles(indicadores) {
  ["graficos-panel", "graficos-indicadores"].forEach((id) => {
    const contenedor = document.getElementById(id);
    if (contenedor.closest("[hidden]")) return;
    pintarConjunto(contenedor, indicadores);
  });
}

export function refrescarGraficosVisibles() {
  if (indicadoresActuales) pintarVisibles(indicadoresActuales);
}

function pintarKpis(indicadores) {
  const datos = [
    ["Total de hallazgos", indicadores.total, "Registros almacenados", "bi-clipboard-data", "", {}],
    ["Pendientes", indicadores.porEstado.Pendiente, "Aún no inician ejecución", "bi-hourglass-split", "", { estado: "Pendiente" }],
    ["En ejecución", indicadores.porEstado["En ejecución"], "Seguimiento activo", "bi-arrow-repeat", "", { estado: "En ejecución" }],
    ["Cerrados", indicadores.porEstado.Cerrado, "Cerrados con evidencia", "bi-check2-circle", "kpi-cerrado", { estado: "Cerrado" }],
    ["Criticidad alta", indicadores.porCriticidad.Alta, "Requieren prioridad por impacto", "bi-exclamation-octagon", "kpi-alta", { criticidad: "Alta" }],
    ["Vencidos", indicadores.vencidos, "Compromiso anterior a hoy", "bi-exclamation-triangle", "kpi-vencido", { vencimiento: "vencido" }],
    ["Próximos a vencer", indicadores.proximosIncluyeHoy, "Hoy y los próximos siete días", "bi-alarm", "kpi-proximo", { vencimiento: "proximos-incluye-hoy" }],
  ];
  const contenedor = document.getElementById("kpis");
  contenedor.replaceChildren();
  datos.forEach(([etiqueta, valor, ayuda, icono, extra, filtro]) => {
    const articulo = elemento("article", { clase: `panel kpi ${extra}`.trim() });
    const boton = elemento("button", { type: "button", clase: "kpi-accion" });
    const figura = elemento("div", { clase: "kpi-icono" });
    figura.append(elemento("i", { clase: `bi ${icono}`, "aria-hidden": "true" }));
    const texto = document.createElement("div");
    texto.append(elemento("span", {}, etiqueta), elemento("strong", {}, String(valor)), elemento("small", {}, ayuda));
    boton.append(figura, texto);
    boton.addEventListener("click", () => aplicarFiltrosExternos(filtro));
    articulo.append(boton);
    contenedor.append(articulo);
  });
}

function pintarAtencion(hallazgos) {
  const destino = document.getElementById("atencion");
  const orden = { vencido: 0, "vence-hoy": 1, proximo: 2 };
  const relevantes = hallazgos
    .filter((hallazgo) => hallazgo.plazo && Object.hasOwn(orden, hallazgo.plazo.condicion))
    .sort((a, b) => {
      const categoria = orden[a.plazo.condicion] - orden[b.plazo.condicion];
      if (categoria) return categoria;
      if (a.fechaComprometida !== b.fechaComprometida) return a.fechaComprometida < b.fechaComprometida ? -1 : 1;
      return a.codigo < b.codigo ? -1 : a.codigo > b.codigo ? 1 : 0;
    })
    .slice(0, 5);
  destino.replaceChildren();
  if (!relevantes.length) {
    destino.append(elemento("p", { clase: "estado-vacio" }, "No hay compromisos vencidos ni próximos a vencer."));
    return;
  }
  const lista = elemento("ul", { clase: "atencion-lista" });
  relevantes.forEach((hallazgo) => {
    const item = document.createElement("li");
    const boton = elemento("button", { type: "button", clase: "atencion-abrir", "data-detalle": hallazgo.id });
    boton.append(elemento("span", { clase: "codigo" }, hallazgo.codigo));
    boton.append(elemento("strong", {}, hallazgo.titulo));
    boton.append(elemento("span", {}, `${hallazgo.responsable} · ${hallazgo.criticidad} · ${fechaDia(hallazgo.fechaComprometida)}`));
    boton.append(elemento("span", { clase: clasePlazo(hallazgo.plazo.condicion) }, textoPlazo(hallazgo.plazo)));
    item.append(boton);
    lista.append(item);
  });
  destino.append(lista);
}

function pintarRecientes(hallazgos) {
  const destino = document.getElementById("recientes");
  destino.replaceChildren();
  if (!hallazgos.length) {
    destino.append(elemento("p", { clase: "estado-vacio" }, "No existen hallazgos."));
    return;
  }
  const recientes = hallazgos
    .slice()
    .sort((a, b) => b.fechaCreacion.localeCompare(a.fechaCreacion))
    .slice(0, 5);
  const tabla = elemento("table", { clase: "tabla-hallazgos" });
  const encabezado = document.createElement("thead");
  const filaEncabezado = document.createElement("tr");
  ["Código", "Título", "Estado", "Actualización", "Acción"].forEach((texto) => {
    filaEncabezado.append(elemento("th", {}, texto));
  });
  encabezado.append(filaEncabezado);
  const cuerpo = document.createElement("tbody");
  recientes.forEach((hallazgo) => {
    const fila = document.createElement("tr");
    fila.append(elemento("td", { clase: "codigo" }, hallazgo.codigo));
    fila.append(elemento("td", {}, hallazgo.titulo));
    const estado = document.createElement("td");
    estado.append(elemento("span", { clase: claseEstado(hallazgo.estado) }, hallazgo.estado));
    const criticidad = document.createElement("span");
    criticidad.className = claseCriticidad(hallazgo.criticidad);
    criticidad.textContent = hallazgo.criticidad;
    estado.append(document.createTextNode(" "), criticidad);
    fila.append(estado);
    fila.append(elemento("td", {}, fechaHora(hallazgo.fechaCreacion)));
    const accion = document.createElement("td");
    const boton = elemento("button", { type: "button", clase: "btn btn-secundario btn-sm", "data-detalle": hallazgo.id }, "Abrir detalle");
    accion.append(boton);
    fila.append(accion);
    cuerpo.append(fila);
  });
  tabla.append(encabezado, cuerpo);
  destino.append(elemento("p", { clase: "visually-hidden" }, `Se muestran ${recientes.length} hallazgos recientes, ordenados por fecha de creación.`), tabla);
}

function estadoError() {
  return elemento("p", { clase: "estado-error" }, "No fue posible conectar con la API.");
}
