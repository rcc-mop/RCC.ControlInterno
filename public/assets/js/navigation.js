const VISTAS = {
  panel: { titulo: "Panel general", migas: "RCC Control / Panel general" },
  hallazgos: { titulo: "Gestión de hallazgos", migas: "RCC Control / Gestión de hallazgos" },
  indicadores: { titulo: "Indicadores", migas: "RCC Control / Indicadores" },
  acerca: { titulo: "Acerca del sistema", migas: "RCC Control / Acerca del sistema" },
};

export function iniciarNavegacion(bus) {
  document.querySelectorAll("[data-vista]").forEach((boton) => {
    boton.addEventListener("click", () => mostrar(boton.dataset.vista, bus));
  });
  const movil = document.getElementById("nav-movil");
  document.querySelector(".lateral .nav-app").querySelectorAll("[data-vista]").forEach((boton) => {
    movil.append(boton.cloneNode(true));
  });
  movil.querySelectorAll("[data-vista]").forEach((boton) => {
    boton.addEventListener("click", () => {
      mostrar(boton.dataset.vista, bus);
      window.bootstrap.Offcanvas.getInstance(document.getElementById("menu-movil"))?.hide();
    });
  });
  document.getElementById("contraer-menu").addEventListener("click", () => {
    const contraido = document.body.getAttribute("data-menu") === "contraido";
    document.body.setAttribute("data-menu", contraido ? "abierto" : "contraido");
    document.getElementById("contraer-menu").textContent = contraido ? "Contraer menú" : "Expandir menú";
    try {
      localStorage.setItem("rcc-menu", contraido ? "abierto" : "contraido");
    } catch (error) {
      /* Preferencia visual opcional. */
    }
  });
  try {
    const menu = localStorage.getItem("rcc-menu");
    if (menu === "contraido") {
      document.body.setAttribute("data-menu", "contraido");
      document.getElementById("contraer-menu").textContent = "Expandir menú";
    }
  } catch (error) {
    /* Se mantiene el menú expandido. */
  }
  const inicial = ubicacion();
  mostrar(inicial, bus, false);
  window.addEventListener("hashchange", () => mostrar(ubicacion(), bus, false));
}

function ubicacion() {
  const nombre = window.location.hash.replace("#", "");
  return VISTAS[nombre] ? nombre : "panel";
}

function mostrar(nombre, bus, actualizarHash = true) {
  const vista = VISTAS[nombre] ? nombre : "panel";
  Object.keys(VISTAS).forEach((clave) => {
    document.getElementById(`vista-${clave}`).hidden = clave !== vista;
  });
  document.getElementById("titulo-seccion").textContent = VISTAS[vista].titulo;
  document.getElementById("migas").textContent = VISTAS[vista].migas;
  document.title = `${VISTAS[vista].titulo} — RCC Control`;
  document.querySelectorAll("[data-vista]").forEach((boton) => {
    if (boton.dataset.vista === vista) boton.setAttribute("aria-current", "page");
    else boton.removeAttribute("aria-current");
  });
  if (actualizarHash && window.location.hash !== `#${vista}`) {
    history.pushState(null, "", `#${vista}`);
  }
  bus.dispatchEvent(new CustomEvent("vista", { detail: vista }));
}
