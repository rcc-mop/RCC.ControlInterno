const ZONA = "America/Santiago";
const DIA_MS = 86400000;

const CONDICIONES = Object.freeze(["vencido", "vence-hoy", "proximo", "dentro-plazo"]);

function fechaCivil(instante, zona = ZONA) {
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: zona,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(instante);
  const valor = (tipo) => partes.find((parte) => parte.type === tipo).value;
  return `${valor("year")}-${valor("month")}-${valor("day")}`;
}

function diasEntre(desde, hasta) {
  const [anioDesde, mesDesde, diaDesde] = desde.split("-").map(Number);
  const [anioHasta, mesHasta, diaHasta] = hasta.split("-").map(Number);
  const origen = Date.UTC(anioDesde, mesDesde - 1, diaDesde);
  const destino = Date.UTC(anioHasta, mesHasta - 1, diaHasta);
  return Math.round((destino - origen) / DIA_MS);
}

function plazoDe(fechaComprometida, hoy) {
  const dias = diasEntre(hoy, fechaComprometida);
  let condicion = "dentro-plazo";
  if (dias < 0) condicion = "vencido";
  else if (dias === 0) condicion = "vence-hoy";
  else if (dias <= 7) condicion = "proximo";
  return {
    condicion,
    diasRestantes: dias >= 0 ? dias : null,
    diasAtraso: dias < 0 ? -dias : null,
  };
}

function estaAbierto(hallazgo) {
  return hallazgo.estado !== "Cerrado";
}

function cumpleVencimiento(plazo, filtro) {
  if (!plazo) return false;
  if (filtro === "proximos-incluye-hoy") {
    return plazo.condicion === "vence-hoy" || plazo.condicion === "proximo";
  }
  if (filtro === "requiere-atencion") {
    return plazo.condicion === "vencido" || plazo.condicion === "vence-hoy" || plazo.condicion === "proximo";
  }
  return plazo.condicion === filtro;
}

module.exports = {
  ZONA,
  CONDICIONES,
  fechaCivil,
  diasEntre,
  plazoDe,
  estaAbierto,
  cumpleVencimiento,
};
