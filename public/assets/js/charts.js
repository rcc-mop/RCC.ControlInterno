import { elemento } from "./apoyo.js";

const graficos = new WeakMap();

export function pintarConjunto(contenedor, indicadores) {
  contenedor.replaceChildren();
  const resumen = elemento("div", { clase: "resumen-textual panel bloque" });
  const titulo = elemento("h2", {}, "Resumen textual");
  const lista = document.createElement("ul");
  resumen.append(titulo, lista);
  if (!indicadores || indicadores.total === 0) {
    lista.append(elemento("li", {}, "No hay hallazgos para calcular indicadores."));
    contenedor.append(resumen);
    return;
  }
  agregarConteo(lista, "Total", indicadores.total);
  Object.entries(indicadores.porEstado).forEach(([nombre, valor]) => agregarConteo(lista, nombre, valor));
  Object.entries(indicadores.porCriticidad).forEach(([nombre, valor]) => agregarConteo(lista, `Criticidad ${nombre}`, valor));
  Object.entries(indicadores.porArea).forEach(([nombre, valor]) => agregarConteo(lista, nombre, valor));
  agregarConteo(lista, "Abiertos", indicadores.abiertos);
  agregarConteo(lista, "Vencidos", indicadores.vencidos);
  agregarConteo(lista, "Vence hoy", indicadores.vencenHoy);
  agregarConteo(lista, "Próximos a vencer, sin incluir hoy", indicadores.proximos);
  agregarConteo(lista, "Próximos a vencer, incluido hoy", indicadores.proximosIncluyeHoy);
  agregarConteo(lista, "Dentro de plazo", indicadores.dentroDePlazo);
  lista.append(elemento("li", {}, `Porcentaje de abiertos vencidos: ${indicadores.porcentajeVencidos}. El complemento ${indicadores.porcentajeNoVencidos} no significa que la acción correctiva esté cumplida.`));

  const estado = tarjeta("Distribución por estado");
  const criticidad = tarjeta("Hallazgos por criticidad");
  const compromisos = tarjeta("Distribución de compromisos");
  const area = tarjeta("Hallazgos por área");
  area.classList.add("grafico-ancho");
  contenedor.append(estado, criticidad, compromisos, area, resumen);
  crear(estado.querySelector("canvas"), "doughnut", Object.keys(indicadores.porEstado), Object.values(indicadores.porEstado), coloresEstado());
  crear(criticidad.querySelector("canvas"), "bar", Object.keys(indicadores.porCriticidad), Object.values(indicadores.porCriticidad), coloresCriticidad(), true);
  crear(
    compromisos.querySelector("canvas"),
    "doughnut",
    ["Vencidos", "Vence hoy", "Próximos a vencer", "Dentro de plazo"],
    [indicadores.vencidos, indicadores.vencenHoy, indicadores.proximos, indicadores.dentroDePlazo],
    coloresPlazo(),
  );
  crear(area.querySelector("canvas"), "bar", Object.keys(indicadores.porArea), Object.values(indicadores.porArea), Array(5).fill(colorTextoGrafico()));
}

function agregarConteo(lista, nombre, valor) {
  lista.append(elemento("li", {}, `${nombre}: ${valor}`));
}

function tarjeta(titulo) {
  const seccion = elemento("section", { clase: "panel grafico" });
  seccion.append(elemento("h2", {}, titulo));
  const lienzo = elemento("div", { clase: "lienzo" });
  const canvas = document.createElement("canvas");
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", titulo);
  lienzo.append(canvas);
  seccion.append(lienzo);
  return seccion;
}

function crear(canvas, tipo, etiquetas, valores, colores, horizontal = false) {
  const previo = graficos.get(canvas);
  if (previo) previo.destroy();
  const grafico = new window.Chart(canvas, {
    type: tipo,
    data: {
      labels: etiquetas,
      datasets: [{
        label: "Hallazgos",
        data: valores,
        backgroundColor: colores,
        borderWidth: 0,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: horizontal ? "y" : "x",
      plugins: {
        legend: { display: tipo === "doughnut", labels: { color: colorTexto() } },
        tooltip: {
          callbacks: {
            label(contexto) {
              return `${contexto.label}: ${contexto.raw} hallazgos`;
            },
          },
        },
      },
      scales: tipo === "doughnut" ? {} : {
        x: { ticks: { color: colorTexto() }, grid: { color: colorGrilla() } },
        y: { ticks: { color: colorTexto(), precision: 0 }, grid: { color: colorGrilla() }, beginAtZero: true },
      },
    },
  });
  graficos.set(canvas, grafico);
}

function colorTexto() {
  return getComputedStyle(document.documentElement).getPropertyValue("--rcc-texto").trim() || "#1e293b";
}

function colorGrilla() {
  return getComputedStyle(document.documentElement).getPropertyValue("--rcc-borde").trim() || "#e2e8f0";
}

function colorTextoGrafico() {
  return "#245b91";
}

function coloresEstado() {
  return ["#c4841d", "#245b91", "#2f7d4a"];
}

function coloresCriticidad() {
  return ["#d74946", "#c4841d", "#3d6f99"];
}

function coloresPlazo() {
  return ["#d74946", "#c4841d", "#e0a100", "#2f7d4a"];
}
