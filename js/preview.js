// Prototipo v2: aparición al hacer scroll, tarjetas 3D y conexión de la demo ML-KEM con la red.
const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
const mqFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

// ---------- Aparición al hacer scroll ----------
// Sin JavaScript o con movimiento reducido, todo está visible desde el principio.
// El CSS solo oculta .reveal cuando <html> tiene la clase «motion», que pone un script
// en <head>; si este archivo no llega a cargar, ese script la quita a los 2,5 s.
const reveals = document.querySelectorAll(".reveal");
window.__revealReady = true;
if (document.documentElement.classList.contains("motion")) {
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("is-visible");
      io.unobserve(entry.target); // cada bloque aparece una sola vez
    }
  }, { rootMargin: "0px 0px -10% 0px", threshold: 0.08 });
  reveals.forEach((el) => io.observe(el));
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

// ---------- Demo ML-KEM -> red ----------
// Prototipo: se lee la clave pública que demo-kem.js ya mostró en la página,
// sin modificar demo-kem.js. En la versión final, demo-kem.js emitirá el evento directamente.
const keygen = document.getElementById("kem-keygen");
if (keygen) {
  keygen.addEventListener("click", () => {
    const hex = document.getElementById("kem-pk-hex").textContent.replace(/\s+/g, "");
    if (hex.length < 6) return;
    const bytes = new Uint8Array(3);
    for (let i = 0; i < 3; i++) bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
    window.dispatchEvent(new CustomEvent("qs:reshape", { detail: { bytes } }));
  });
}
