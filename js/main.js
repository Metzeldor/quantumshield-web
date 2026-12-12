// Aparición al hacer scroll y tarjetas 3D.
const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
const mqFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

// ---------- Aparición al hacer scroll ----------
// Sin JavaScript o con movimiento reducido, todo está visible desde el principio.
// El CSS solo oculta .reveal cuando <html> tiene la clase «motion», que pone un script
// en <head>; si este archivo (js/main.js) no llega a cargar, ese script la quita a los 2,5 s.
const reveals = document.querySelectorAll(".reveal");
const root = document.documentElement;
window.__revealReady = true;

function show(el) {
  if (el.classList.contains("is-visible")) return;
  el.classList.add("is-visible");
  // Cuando termina la entrada, las tarjetas recuperan sus propias transiciones (luz, sombra, inclinación)
  setTimeout(() => el.classList.add("reveal-done"), 1000);
}

function showAll() {
  root.classList.remove("motion");
  reveals.forEach((el) => el.classList.add("is-visible", "reveal-done"));
}

if (root.classList.contains("motion")) {
  // Umbral 0: algunos bloques con las demos abiertas miden más de 5000 px,
  // y un porcentaje fijo podría no alcanzarse nunca en pantallas bajas.
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      show(entry.target);
      io.unobserve(entry.target); // cada bloque aparece una sola vez
    }
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0 });
  reveals.forEach((el) => {
    io.observe(el);
    // Teclado: si el foco entra en un bloque que aún no apareció, se muestra al momento
    el.addEventListener("focusin", () => { show(el); io.unobserve(el); }, { once: true });
  });
  // Si se activa «reducir movimiento» durante la visita, se muestra todo sin animación
  mqReduce.addEventListener("change", () => { if (mqReduce.matches) showAll(); });
  // Al imprimir se muestra todo
  window.addEventListener("beforeprint", showAll);
}

// ---------- Tarjetas 3D ----------
// Solo con mouse y sin movimiento reducido. Los listeners se activan
// mientras la tarjeta está en pantalla y se quitan cuando sale.
const MAX_TILT = 6; // grados

function attachTilt(card) {
  let frame = 0;
  let last = null;

  function apply() {
    frame = 0;
    if (!last) return;
    const r = card.getBoundingClientRect();
    const px = (last.clientX - r.left) / r.width;   // 0..1
    const py = (last.clientY - r.top) / r.height;   // 0..1
    card.style.setProperty("--ry", `${((px - 0.5) * 2 * MAX_TILT).toFixed(2)}deg`);
    card.style.setProperty("--rx", `${((0.5 - py) * 2 * MAX_TILT).toFixed(2)}deg`);
    card.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
    card.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
  }
  function onMove(e) {
    last = e;
    card.classList.add("is-tilting");
    if (!frame) frame = requestAnimationFrame(apply);
  }
  function onLeave() {
    last = null;
    card.classList.remove("is-tilting");
    card.style.setProperty("--rx", "0deg");
    card.style.setProperty("--ry", "0deg");
  }

  card.addEventListener("pointermove", onMove);
  card.addEventListener("pointerleave", onLeave);
  return () => {
    card.removeEventListener("pointermove", onMove);
    card.removeEventListener("pointerleave", onLeave);
    if (frame) cancelAnimationFrame(frame);
    onLeave();
  };
}

const cards = document.querySelectorAll("[data-tilt]");
const detachers = new Map();

function tiltAllowed() {
  return mqFinePointer.matches && !mqReduce.matches;
}

const cardObserver = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    const card = entry.target;
    if (entry.isIntersecting && tiltAllowed() && !detachers.has(card)) {
      detachers.set(card, attachTilt(card));
    } else if (!entry.isIntersecting && detachers.has(card)) {
      detachers.get(card)();
      detachers.delete(card);
    }
  }
});
cards.forEach((c) => cardObserver.observe(c));

// Si cambia el tipo de puntero o la preferencia de movimiento, se quitan los efectos
for (const mq of [mqFinePointer, mqReduce]) {
  mq.addEventListener("change", () => {
    if (tiltAllowed()) return;
    detachers.forEach((detach) => detach());
    detachers.clear();
  });
}
