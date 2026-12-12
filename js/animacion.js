// Botón «Animación interactiva»: muestra u oculta la escena.
// El código de la escena (js/escena/) se descarga solo la primera vez que se abre,
// para no afectar la carga de la página.
const boton = document.getElementById("anim-open");
const panel = document.getElementById("anim-escena");
const carga = document.getElementById("anim-carga");
let lista = false;
let cargando = false;

if (boton && panel) {
  boton.addEventListener("click", async () => {
    const abrir = panel.hidden;
    if (!abrir) {
      panel.hidden = true;
      boton.setAttribute("aria-expanded", "false");
      return;
    }
    if (!lista) {
      if (cargando) return;
      cargando = true;
      carga.textContent = "Cargando la animación…";
      try {
        const escena = await import("./escena/escena.js");
        escena.iniciar(panel);
        lista = true;
        carga.textContent = "";
      } catch (e) {
        carga.textContent = "No se pudo cargar la animación. Recarga la página e inténtalo de nuevo.";
        return;
      } finally {
        cargando = false;
      }
    }
    panel.hidden = false;
    boton.setAttribute("aria-expanded", "true");
    document.getElementById("anim-next").focus();
  });
}
