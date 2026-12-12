// Demo de firma digital con ML-DSA-65 (FIPS 204).
// Avisa a la red de fondo (js/lattice.js) con el evento qs:signature.
// API de @noble/post-quantum 0.8.0:
//   keygen() -> { publicKey, secretKey }
//   sign(msg, secretKey) -> firma
//   verify(sig, msg, publicKey) -> true / false
import { ml_dsa65 } from "@noble/post-quantum/ml-dsa.js";
import { drawBytes, toHexSpaced } from "./bytes.js";

const $ = (id) => document.getElementById(id);
const enc = new TextEncoder();

const ui = {
  msg: $("dsa-msg"),
  sign: $("dsa-sign"),
  verify: $("dsa-verify"),
  change: $("dsa-change"),
  restore: $("dsa-restore"),
  outSig: $("dsa-out-sig"),
  outCheck: $("dsa-out-check"),
  signedView: $("dsa-signed-view"),
  currentView: $("dsa-current-view"),
  diffNote: $("dsa-diff-note"),
  verdict: $("dsa-verdict"),
  status: $("dsa-status"),
};

const state = { keys: null, signed: null, sig: null, verified: false };

function announce(text) {
  ui.status.textContent = "";
  setTimeout(() => { ui.status.textContent = text; }, 50);
}

function signal(stateName) {
  window.dispatchEvent(new CustomEvent("qs:signature", { detail: { state: stateName } }));
}

function setVerdict(ok, text) {
  ui.verdict.className = `verdict ${ok ? "verdict--ok" : "verdict--fail"}`;
  const icon = document.createElement("span");
  icon.className = "verdict__icon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = ok ? "✓" : "✕";
  ui.verdict.replaceChildren(icon, document.createTextNode(text));
}

// Muestra el mensaje carácter por carácter y marca solo los que cambiaron
function renderMessage(el, text, reference) {
  el.replaceChildren();
  const a = Array.from(text);
  const b = Array.from(reference);
  const changed = [];
  a.forEach((ch, i) => {
    if (ch !== b[i]) {
      const mark = document.createElement("mark");
      mark.className = "char-diff";
      mark.textContent = ch === " " ? " " : ch;
      el.appendChild(mark);
      changed.push({ pos: i + 1, from: b[i], to: ch });
    } else {
      el.appendChild(document.createTextNode(ch));
    }
  });
  if (b.length > a.length) changed.push({ pos: a.length + 1, from: b.slice(a.length).join(""), to: "" });
  return changed;
}

function verifyNow() {
  const current = ui.msg.value;
  const ok = ml_dsa65.verify(state.sig, enc.encode(current), state.keys.publicKey);
  ui.signedView.textContent = state.signed;
  const changed = renderMessage(ui.currentView, current, state.signed);

  if (changed.length === 0) {
    ui.diffNote.textContent = "El mensaje actual es idéntico al que firmaste.";
  } else if (changed.length === 1 && changed[0].to && changed[0].from) {
    const c = changed[0];
    ui.diffNote.textContent = `Cambió un solo carácter: en la posición ${c.pos}, «${c.from}» pasó a ser «${c.to}».`;
  } else {
    ui.diffNote.textContent = `El mensaje actual tiene ${changed.length} diferencias con el que firmaste.`;
  }

  setVerdict(
    ok,
    ok
      ? "Firma válida. El mensaje es exactamente el que firmaste con tu clave secreta."
      : "Firma no válida. El mensaje ya no es el que firmaste, y la firma no se puede ajustar sin tu clave secreta."
  );
  ui.outCheck.hidden = false;
  ui.restore.disabled = current === state.signed;
  signal(ok ? "joined" : "broken");
  announce(ok ? "Firma válida." : "Firma no válida: el mensaje cambió.");
}

ui.sign.addEventListener("click", () => {
  const text = ui.msg.value;
  if (!text.trim()) {
    ui.msg.focus();
    announce("Escribe un mensaje antes de firmarlo.");
    return;
  }
  state.keys = state.keys || ml_dsa65.keygen();
  state.signed = text;
  state.sig = ml_dsa65.sign(enc.encode(text), state.keys.secretKey);
  state.verified = false;

  $("dsa-sig-len").textContent = state.sig.length;
  $("dsa-pk-len").textContent = state.keys.publicKey.length;
  $("dsa-sig-hex").textContent = toHexSpaced(state.sig);
  ui.outSig.hidden = false;
  drawBytes($("dsa-sig-canvas"), state.sig, "Firma", { cols: 64 });

  ui.outCheck.hidden = true;
  ui.verify.disabled = false;
  ui.change.disabled = true;
  ui.restore.disabled = true;
  ui.sign.textContent = "Firmar de nuevo";
  signal("off");
  announce(`Mensaje firmado. La firma mide ${state.sig.length} bytes. Ahora puedes verificarla.`);
});

ui.verify.addEventListener("click", () => {
  state.verified = true;
  ui.change.disabled = false;
  verifyNow();
});

// Cambia una sola letra del mensaje firmado por otra distinta
ui.change.addEventListener("click", () => {
  const chars = Array.from(state.signed);
  const letters = chars
    .map((ch, i) => ({ ch, i }))
    .filter(({ ch }) => /\p{L}/u.test(ch));
  if (letters.length === 0) return;
  const { ch, i } = letters[Math.floor(Math.random() * letters.length)];
  const pool = "aeiourstlnmcdp";
  let next = ch;
  while (next.toLowerCase() === ch.toLowerCase()) next = pool[Math.floor(Math.random() * pool.length)];
  if (ch === ch.toUpperCase() && ch !== ch.toLowerCase()) next = next.toUpperCase();
  chars[i] = next;
  ui.msg.value = chars.join("");
  verifyNow();
});

ui.restore.addEventListener("click", () => {
  ui.msg.value = state.signed;
  verifyNow();
});

// Si ya verificaste, cualquier edición manual se vuelve a verificar al momento
let timer;
ui.msg.addEventListener("input", () => {
  if (!state.verified) return;
  clearTimeout(timer);
  timer = setTimeout(verifyNow, 200);
});
