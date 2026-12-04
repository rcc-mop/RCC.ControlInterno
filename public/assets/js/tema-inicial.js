(function aplicarTemaInicial() {
  var tema = "light";
  try {
    var guardado = localStorage.getItem("rcc-tema");
    if (guardado === "light" || guardado === "dark") {
      tema = guardado;
    } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
      tema = "dark";
    }
  } catch (error) {
    tema = "light";
  }
  document.documentElement.setAttribute("data-bs-theme", tema);
})();
