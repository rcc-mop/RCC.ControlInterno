import { iniciarCierre } from "./cierre.js";
import { iniciarConfirmaciones } from "./confirmaciones.js";
import { iniciarDashboard, refrescarGraficosVisibles } from "./dashboard.js";
import { iniciarDetalle } from "./detalle.js";
import { iniciarFormulario } from "./forms.js";
import { iniciarHallazgos } from "./hallazgos.js";
import { iniciarNavegacion } from "./navigation.js";
import { iniciarTema } from "./theme.js";

const bus = new EventTarget();
const version = document.querySelector('meta[name="rcc-version"]').content;
document.querySelectorAll("[data-version]").forEach((nodo) => {
  nodo.textContent = version;
});

iniciarTema();
iniciarDashboard(bus);
iniciarHallazgos(bus);
iniciarNavegacion(bus);
iniciarDetalle();
iniciarFormulario(() => bus.dispatchEvent(new Event("datos")));
iniciarConfirmaciones(() => bus.dispatchEvent(new Event("datos")));
iniciarCierre(() => bus.dispatchEvent(new Event("datos")));

bus.addEventListener("vista", (evento) => {
  if (evento.detail === "panel" || evento.detail === "indicadores") refrescarGraficosVisibles();
});

document.addEventListener("rcc-tema", () => refrescarGraficosVisibles());
