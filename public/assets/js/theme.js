const CLAVE = "rcc-tema";

export function iniciarTema() {
  const boton = document.getElementById("tema");
  reflejar(boton, document.documentElement.getAttribute("data-bs-theme") || "light");
  boton.addEventListener("click", () => {
    const actual = document.documentElement.getAttribute("data-bs-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-bs-theme", actual);
    try {
      localStorage.setItem(CLAVE, actual);
    } catch (error) {
      /* La preferencia visual no es indispensable para operar. */
    }
    reflejar(boton, actual);
    document.dispatchEvent(new CustomEvent("rcc-tema"));
  });
}

function reflejar(boton, tema) {
  const oscuro = tema === "dark";
  boton.setAttribute("aria-pressed", oscuro ? "true" : "false");
  boton.setAttribute("aria-label", oscuro ? "Activar modo claro" : "Activar modo oscuro");
  const icono = boton.querySelector("i");
  icono.className = oscuro ? "bi bi-sun" : "bi bi-moon-stars";
}
