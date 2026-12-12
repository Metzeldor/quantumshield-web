// Demo de intercambio de clave con ML-KEM-768 (FIPS 203).
// Avisa a la red de fondo (js/lattice.js) con el evento qs:reshape.
// API de @noble/post-quantum 0.8.0:
//   keygen() -> { publicKey, secretKey }
//   encapsulate(publicKey) -> { cipherText, sharedSecret }
//   decapsulate(cipherText, secretKey) -> sharedSecret
import { ml_kem768 } from "@noble/post-quantum/ml-kem.js";
import { drawBytes, toHexSpaced, renderCompare } from "./bytes.js";

const $ = (id) => document.getElementById(id);

const ui = {
  keygen: $("kem-keygen"),
  encap: $("kem-encap"),
  decap: $("kem-decap"),
  attack: $("kem-attack"),
  encapHint: $("kem-encap-hint"),
  decapHint: $("kem-decap-hint"),
  outKeys: $("kem-out-keys"),
  outCapsule: $("kem-out-capsule"),
  outShared: $("kem-out-shared"),
  outAttack: $("kem-out-attack"),
  status: $("kem-status"),
};

const state = { keys: null, capsule: null, shared: null };

// Marca solo el resultado del último paso como «nuevo»
function markNew(output) {
  for (const el of document.querySelectorAll("#demo-kem .flow__output")) {
    el.classList.toggle("is-new", el === output);
  }
}

function announce(text) {
  ui.status.textContent = "";
  // Pequeña espera para que los lectores de pantalla anuncien aunque el texto se repita
  setTimeout(() => { ui.status.textContent = text; }, 50);
}

function enable(button, hint, on) {
  button.disabled = !on;
  if (hint) hint.hidden = on;
}

function resetFrom(step) {
  if (step <= 2) {
    state.capsule = null;
    ui.outCapsule.hidden = true;
    enable(ui.decap, ui.decapHint, false);
  }
  if (step <= 3) {
    state.shared = null;
    ui.outShared.hidden = true;
    ui.attack.disabled = true;
  }
  ui.outAttack.hidden = true;
}

function setVerdict(el, ok, text) {
  el.className = `verdict ${ok ? "verdict--ok" : "verdict--fail"}`;
  el.replaceChildren();
  const icon = document.createElement("span");
  icon.className = "verdict__icon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = ok ? "✓" : "✕";
  el.append(icon, document.createTextNode(text));
}

ui.keygen.addEventListener("click", () => {
  state.keys = ml_kem768.keygen();
  const { publicKey, secretKey } = state.keys;
  $("kem-pk-len").textContent = publicKey.length;
  $("kem-sk-len").textContent = secretKey.length;
  $("kem-pk-hex").textContent = toHexSpaced(publicKey);
  ui.outKeys.hidden = false;
  drawBytes($("kem-pk-canvas"), publicKey, "Tu clave pública");
  ui.keygen.textContent = "Generar claves nuevas";
  resetFrom(2);
  enable(ui.encap, ui.encapHint, true);
  markNew(ui.outKeys);
  // La red de fondo se reacomoda según la clave pública (solo en escritorio; lo decide js/lattice.js)
  window.dispatchEvent(new CustomEvent("qs:reshape", { detail: { bytes: publicKey } }));
  announce(`Claves generadas. Clave pública de ${publicKey.length} bytes. Ahora el servidor puede preparar la cápsula.`);
});

ui.encap.addEventListener("click", () => {
  state.capsule = ml_kem768.encapsulate(state.keys.publicKey);
  const { cipherText } = state.capsule;
  $("kem-ct-len").textContent = cipherText.length;
  $("kem-ct-hex").textContent = toHexSpaced(cipherText);
  ui.outCapsule.hidden = false;
  drawBytes($("kem-ct-canvas"), cipherText, "Cápsula");
  ui.encap.textContent = "Preparar otra cápsula";
  resetFrom(3);
  enable(ui.decap, ui.decapHint, true);
  markNew(ui.outCapsule);
  announce(`El servidor preparó una cápsula de ${cipherText.length} bytes. Ahora puedes abrirla.`);
});

ui.decap.addEventListener("click", () => {
  state.shared = ml_kem768.decapsulate(state.capsule.cipherText, state.keys.secretKey);
  const diffs = renderCompare($("kem-compare"), [
    { label: "Secreto del servidor", bytes: state.capsule.sharedSecret },
    { label: "Tu secreto, al abrir la cápsula", bytes: state.shared },
  ]);
  const ok = diffs === 0;
  setVerdict(
    $("kem-verdict"),
    ok,
    ok
      ? "Los dos secretos coinciden. El secreto nunca viajó por internet: solo viajaron la clave pública y la cápsula."
      : `Los secretos no coinciden: ${diffs} bytes son distintos.`
  );
  ui.outShared.hidden = false;
  ui.outAttack.hidden = true;
  ui.attack.disabled = false;
  markNew(ui.outShared);
  announce(ok ? "Los dos secretos coinciden." : "Los secretos no coinciden.");
});

ui.attack.addEventListener("click", () => {
  // Otra persona con su propio par de claves intenta abrir la misma cápsula.
  // ML-KEM no da error: devuelve un secreto distinto que no sirve de nada.
  const intruder = ml_kem768.keygen();
  const wrong = ml_kem768.decapsulate(state.capsule.cipherText, intruder.secretKey);
  const diffs = renderCompare($("kem-attack-compare"), [
    { label: "Secreto del servidor", bytes: state.capsule.sharedSecret },
    { label: "Lo que obtiene el intruso", bytes: wrong },
  ]);
  setVerdict(
    $("kem-attack-verdict"),
    false,
    `No coincide: ${diffs} de ${wrong.length} bytes son distintos. Sin tu clave secreta, la cápsula no revela el secreto.`
  );
  ui.outAttack.hidden = false;
  markNew(ui.outAttack);
  announce(`El intruso obtuvo un secreto distinto: ${diffs} de ${wrong.length} bytes no coinciden.`);
});
