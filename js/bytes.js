// Utilidades para mostrar bytes en las demos.
// Las claves, cápsulas y firmas se dibujan en grises neutros; el color se reserva
// para lo que cambia (bytes distintos) y para los resultados.

export function toHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

// Hexadecimal agrupado de 2 en 2 caracteres para que pueda partirse en líneas
export function toHexSpaced(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join(" ");
}

export function preview(bytes, n = 8) {
  return toHexSpaced(bytes.slice(0, n));
}

// Gris neutro (sin tinte) según el valor del byte: de 38 % a 90 % de luminosidad
function grey(value) {
  const l = 38 + (value / 255) * 52;
  return `hsl(0 0% ${l.toFixed(1)}%)`;
}

// Dibuja los bytes como una trama de celdas grises en un canvas.
// options.cols: columnas de la trama (32 por defecto; más para datos grandes como las firmas)
export function drawBytes(canvas, bytes, label, options = {}) {
  const cols = options.cols || 32;
  const rows = Math.ceil(bytes.length / cols);
  const gap = 1;

  function paint() {
    const width = canvas.clientWidth || canvas.parentElement.clientWidth;
    const cell = Math.max(3, Math.floor((width + gap) / cols) - gap);
    const w = cols * (cell + gap) - gap;
    const h = rows * (cell + gap) - gap;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.style.height = `${h}px`;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    bytes.forEach((b, i) => {
      ctx.fillStyle = grey(b);
      ctx.fillRect((i % cols) * (cell + gap), Math.floor(i / cols) * (cell + gap), cell, cell);
    });
  }

  canvas.setAttribute(
    "aria-label",
    `${label}: ${bytes.length} bytes representados como una trama de cuadros grises. Empieza por ${preview(bytes)}.`
  );
  paint();
  // Redibujar si cambia el ancho disponible
  if (canvas._resizeObserver) canvas._resizeObserver.disconnect();
  canvas._resizeObserver = new ResizeObserver(() => paint());
  canvas._resizeObserver.observe(canvas.parentElement);
}

// Compara filas de bytes con una fila de referencia y resalta solo los bytes distintos.
// rows: [{ label, bytes }]; la primera fila es la referencia.
// Devuelve el número de bytes distintos de la última fila respecto a la referencia.
export function renderCompare(container, rows) {
  const ref = rows[0].bytes;
  container.replaceChildren();
  let diffCount = 0;

  rows.forEach((row, r) => {
    const wrap = document.createElement("div");
    wrap.className = "compare__row";

    const label = document.createElement("p");
    label.className = "compare__label";
    label.textContent = row.label;

    const cells = document.createElement("div");
    cells.className = "compare__bytes";
    cells.setAttribute("aria-hidden", "true");

    let diffs = 0;
    row.bytes.forEach((b, i) => {
      const cell = document.createElement("span");
      cell.className = "byte";
      cell.textContent = b.toString(16).padStart(2, "0");
      if (r > 0 && b !== ref[i]) {
        cell.classList.add("is-diff");
        diffs++;
      }
      cells.appendChild(cell);
    });
    if (r > 0) diffCount = diffs;

    const sr = document.createElement("p");
    sr.className = "sr-only";
    sr.textContent =
      `${row.label}: ${toHexSpaced(row.bytes)}.` +
      (r > 0 ? (diffs === 0 ? " Igual byte por byte." : ` ${diffs} de ${row.bytes.length} bytes son distintos.`) : "");

    wrap.append(label, cells, sr);
    container.appendChild(wrap);
  });
  return diffCount;
}
