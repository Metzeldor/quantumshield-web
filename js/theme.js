// Botón de tema: alterna entre modo oscuro y modo diurno.
// El tema inicial lo pone un script en <head> (elección guardada o prefers-color-scheme).
// Al cambiar: actualiza data-theme, guarda la elección (si el navegador lo permite),
// actualiza el color de la barra del navegador y avisa a la red de fondo con «qs:theme».
(function () {
  const root = document.documentElement;
  const button = document.getElementById("theme-toggle");
  const meta = document.querySelector('meta[name="theme-color"]');
  const mqLight = window.matchMedia("(prefers-color-scheme: light)");
  if (!button) return;
  const label = button.querySelector(".theme-toggle__label");

  function saved() {
    try { return localStorage.getItem("qs-theme"); } catch (e) { return null; }
  }

  function apply(theme) {
    root.setAttribute("data-theme", theme);
    if (meta) meta.setAttribute("content", getComputedStyle(root).getPropertyValue("--theme-color").trim());
    // La etiqueta dice lo que hace el botón
    label.textContent = theme === "dark" ? "Modo diurno" : "Modo oscuro";
    window.dispatchEvent(new CustomEvent("qs:theme", { detail: { theme } }));
  }

  button.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    try { localStorage.setItem("qs-theme", next); } catch (e) { /* sin almacenamiento: vale solo para esta visita */ }
    apply(next);
  });

  // Sin elección guardada, se sigue el ajuste del sistema también si cambia durante la visita
  mqLight.addEventListener("change", () => {
    const s = saved();
    if (s !== "light" && s !== "dark") apply(mqLight.matches ? "light" : "dark");
  });

  apply(root.getAttribute("data-theme") === "light" ? "light" : "dark");
  button.hidden = false;
})();
