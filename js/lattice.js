// Red de puntos de fondo a pantalla completa.
// - Reacciona al mouse (los puntos se apartan) y al tacto (un toque empuja los puntos).
// - Se detiene cuando todo está quieto y cuando la pestaña no está visible.
// - Escucha dos eventos de las demos (solo en escritorio):
//     qs:reshape   { bytes }  -> la red se reacomoda según la clave pública
//     qs:signature { state }  -> 'off' | 'joined' | 'broken': cadena de líneas de la firma
// - Con movimiento reducido: estado final estático, sin reacción al cursor.
(function () {
  const canvas = document.getElementById("bg");
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext("2d");

  const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mqDesktop = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 64rem)");
  const mqSmall = window.matchMedia("(max-width: 47.99rem)");

  // Colores tomados de las variables CSS del tema (:root), para que el cambio de tema
  // también cambie la red. Se vuelven a leer al recibir «qs:theme».
  const INK = { dark: {}, light: {} };
  let AZUFRE = "";
  function readInk() {
    const cs = getComputedStyle(document.documentElement);
    const v = (name) => cs.getPropertyValue(name).trim();
    INK.dark = { dot: v("--a-dot"), line: v("--a-chain"), broken: v("--a-chain-broken") };
    INK.light = { dot: v("--b-dot"), line: v("--b-chain"), broken: v("--b-chain-broken") };
    AZUFRE = v("--noise");
  }
  readInk();

  // Física
  const K = 0.055;        // fuerza del resorte hacia su lugar
  const DAMP = 0.82;      // amortiguación
  const RADIUS = 130;     // radio de influencia del cursor
  const PUSH = 5.5;       // fuerza con la que se apartan
  const TAP = 9;          // impulso de un toque en pantalla táctil

  let W = 0, H = 0, spacing = 40, dotR = 1.6;
  let grid = [];           // todos los puntos de la red: { i, j, hx, hy, x, y, vx, vy, ox, oy }
  let basis = { theta: 0, phi: (68 * Math.PI) / 180, lenB: 1 };
  let regions = [];        // franjas de la página: { top, bottom, dark } en coordenadas del documento
  const pointer = { x: 0, y: 0, active: false };

  let raf = 0;
  let introStart = null;
  let introDone = false;
  let noiseDot = null;

  const chain = { state: "off", dots: [], broken: -1, progress: 0, visible: false };

  // ---------- Geometría ----------

  function basisVectors() {
    const { theta, phi, lenB } = basis;
    return {
      ax: Math.cos(theta), ay: Math.sin(theta),
      bx: Math.cos(theta + phi) * lenB, by: Math.sin(theta + phi) * lenB,
    };
  }

  function buildGrid() {
    const rect = canvas.getBoundingClientRect();
    W = rect.width; H = rect.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    spacing = mqSmall.matches ? 46 : 40;
    dotR = mqSmall.matches ? 1.5 : 1.7;
    const range = Math.ceil(Math.hypot(W, H) / spacing / 0.8 / 2) + 2;
    grid = [];
    for (let i = -range; i <= range; i++) {
      for (let j = -range; j <= range; j++) {
        grid.push({ i, j, hx: 0, hy: 0, x: 0, y: 0, vx: 0, vy: 0, ox: 0, oy: 0 });
      }
    }
    placeHomes(true);
    pickNoiseDot();
    if (chain.state !== "off") pickChain();
  }

  function placeHomes(snap) {
    const v = basisVectors();
    const cx = W / 2, cy = H / 2;
    for (const p of grid) {
      p.hx = cx + (p.i * v.ax + p.j * v.bx) * spacing;
      p.hy = cy + (p.i * v.ay + p.j * v.by) * spacing;
      if (snap) { p.x = p.hx; p.y = p.hy; p.vx = 0; p.vy = 0; }
    }
  }

  const inView = (x, y, m = 40) => x > -m && x < W + m && y > -m && y < H + m;

  function pickNoiseDot() {
    noiseDot = null;
    if (mqSmall.matches) return; // en el celular el texto ocupa la portada
    const tx = W * 0.74, ty = H * 0.42;
    let best = Infinity;
    for (const p of grid) {
      const d = Math.hypot(p.hx - tx, p.hy - ty);
      if (d < best) { best = d; noiseDot = p; }
    }
  }

  function measureRegions() {
    const y0 = window.scrollY;
    regions = Array.from(document.querySelectorAll(".plate")).map((el) => {
      const r = el.getBoundingClientRect();
      return { top: r.top + y0, bottom: r.bottom + y0, dark: el.classList.contains("plate--lapis") };
    });
  }

  function bandsInView() {
    const y0 = window.scrollY;
    return regions
      .map((r) => ({ y0: r.top - y0, y1: r.bottom - y0, dark: r.dark }))
      .filter((b) => b.y1 > 0 && b.y0 < H);
  }

  function isDarkAt(bands, y) {
    for (const b of bands) if (y >= b.y0 && y < b.y1) return b.dark;
    return true;
  }

  // ---------- Cadena de la firma ----------

  function pickChain() {
    for (const p of chain.dots) { p.ox = 0; p.oy = 0; }
    chain.dots = [];
    const sample = document.querySelector("#ml-dsa p");
    const left = sample ? sample.getBoundingClientRect().right + 48 : W * 0.6;
    const right = W - 40;
    if (right - left < spacing * 4) return;
    const targetY = H * 0.5;
    // Fila de la red (mismo j) más cercana al centro vertical, dentro de la zona libre
    let bestJ = null, bestD = Infinity;
    for (const p of grid) {
      if (p.hx < left || p.hx > right) continue;
      const d = Math.abs(p.hy - targetY);
      if (d < bestD) { bestD = d; bestJ = p.j; }
    }
    if (bestJ === null) return;
    const row = grid
      .filter((p) => p.j === bestJ && p.hx >= left && p.hx <= right && inView(p.hx, p.hy, 0))
      .sort((a, b) => a.hx - b.hx)
      .slice(0, 9);
    if (row.length < 5) return;
    chain.dots = row;
    chain.broken = Math.floor(row.length / 2) - 1;
    applyBreak();
  }

  function applyBreak() {
    for (const p of chain.dots) { p.ox = 0; p.oy = 0; }
    if (chain.state !== "broken" || chain.dots.length < 2) return;
    // Los dos extremos del tramo roto se separan un poco
    const a = chain.dots[chain.broken];
    const b = chain.dots[chain.broken + 1];
    const dx = b.hx - a.hx, dy = b.hy - a.hy;
    const len = Math.hypot(dx, dy) || 1;
    const push = spacing * 0.32;
    a.ox = (-dx / len) * push; a.oy = (-dy / len) * push + spacing * 0.18;
    b.ox = (dx / len) * push;  b.oy = (dy / len) * push - spacing * 0.18;
  }

  // ---------- Simulación y dibujo ----------

  function step() {
    let moving = false;
    const r2 = RADIUS * RADIUS;
    for (const p of grid) {
      const tx = p.hx + p.ox, ty = p.hy + p.oy;
      if (!inView(p.x, p.y, 80) && !inView(tx, ty, 80)) {
        p.x = tx; p.y = ty; p.vx = 0; p.vy = 0;
        continue;
      }
      let fx = (tx - p.x) * K;
      let fy = (ty - p.y) * K;
      if (pointer.active) {
        const dx = p.x - pointer.x, dy = p.y - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < r2 && d2 > 0.01) {
          const d = Math.sqrt(d2);
          const f = Math.pow(1 - d / RADIUS, 2) * PUSH;
          fx += (dx / d) * f;
          fy += (dy / d) * f;
        }
      }
      p.vx = (p.vx + fx) * DAMP;
      p.vy = (p.vy + fy) * DAMP;
      p.x += p.vx;
      p.y += p.vy;
      // Con el cursor quieto los puntos quedan apartados en equilibrio: cuenta solo la velocidad
      if (Math.abs(p.vx) > 0.02 || Math.abs(p.vy) > 0.02) moving = true;
      else if (!pointer.active && (Math.abs(tx - p.x) > 0.3 || Math.abs(ty - p.y) > 0.3)) moving = true;
    }
    return moving;
  }

  function draw(now) {
    ctx.clearRect(0, 0, W, H);
    const bands = bandsInView();

    // Revelado inicial desde el centro
    let reveal = 1;
    if (!introDone && introStart !== null) {
      reveal = Math.min(1, (now - introStart) / 1100);
    }
    const maxD = Math.hypot(W, H) / 2;

    const dark = new Path2D();
    const light = new Path2D();
    for (const p of grid) {
      if (p === noiseDot) continue;
      if (!inView(p.x, p.y, 4)) continue;
      if (reveal < 1) {
        const d = Math.hypot(p.hx - W / 2, p.hy - H / 2) / maxD;
        if (d > reveal * 1.15) continue;
      }
      const path = isDarkAt(bands, p.y) ? dark : light;
      path.moveTo(p.x + dotR, p.y);
      path.arc(p.x, p.y, dotR, 0, Math.PI * 2);
    }
    // En el celular la red es más tenue (acordado en la etapa 2)
    ctx.globalAlpha = mqSmall.matches ? 0.6 : 1;
    ctx.fillStyle = INK.dark.dot; ctx.fill(dark);
    ctx.fillStyle = INK.light.dot; ctx.fill(light);
    ctx.globalAlpha = 1;

    drawNoise(now, bands);
    drawChain(bands);
  }

  function drawNoise(now, bands) {
    if (!noiseDot) return;
    // Solo en la portada: se desvanece al bajar
    const hero = regions[0];
    const fade = hero ? 1 - Math.min(1, window.scrollY / ((hero.bottom - hero.top) * 0.6)) : 1;
    if (fade <= 0) return;
    let drift = 1;
    if (!introDone && introStart !== null) {
      drift = Math.min(1, Math.max(0, (now - introStart - 1300) / 900));
      drift = 1 - Math.pow(1 - drift, 3);
    }
    const p = noiseDot;
    ctx.globalAlpha = fade;
    if (drift > 0) {
      ctx.strokeStyle = AZUFRE;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([3, 4]);
      ctx.globalAlpha = fade * drift;
      ctx.beginPath();
      ctx.arc(p.hx, p.hy, dotR * 4.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.globalAlpha = fade;
    ctx.fillStyle = AZUFRE;
    ctx.beginPath();
    ctx.arc(p.x + spacing * 0.34 * drift, p.y - spacing * 0.27 * drift, dotR * 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  function drawChain(bands) {
    if (chain.state === "off" || chain.dots.length < 2 || !chain.visible) return;
    const n = chain.dots.length - 1;
    const shown = chain.progress * n;
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    for (let k = 0; k < n; k++) {
      if (k >= shown) break;
      if (chain.state === "broken" && k === chain.broken) continue;
      const a = chain.dots[k], b = chain.dots[k + 1];
      const t = Math.min(1, shown - k);
      const ink = isDarkAt(bands, (a.y + b.y) / 2) ? INK.dark : INK.light;
      ctx.strokeStyle = ink.line;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
      ctx.stroke();
    }
    // Puntos de la cadena
    for (let k = 0; k <= n; k++) {
      if (k > shown + 0.001) break;
      const p = chain.dots[k];
      const ink = isDarkAt(bands, p.y) ? INK.dark : INK.light;
      const isEnd = chain.state === "broken" && (k === chain.broken || k === chain.broken + 1);
      ctx.fillStyle = isEnd ? ink.broken : ink.line;
      ctx.beginPath();
      ctx.arc(p.x, p.y, isEnd ? dotR * 3 : dotR * 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // ---------- Bucle: solo corre mientras hay algo que mover ----------

  function frame(now) {
    raf = 0;
    if (document.hidden) return;
    if (introStart === null && !mqReduce.matches) introStart = now;
    const moving = mqReduce.matches ? false : step();
    if (chain.state !== "off" && chain.progress < 1) {
      chain.progress = mqReduce.matches ? 1 : Math.min(1, chain.progress + 0.035);
    }
    draw(now);
    const introRunning = !introDone && !mqReduce.matches && now - introStart < 2300;
    if (!introRunning) introDone = true;
    if (moving || introRunning || (chain.state !== "off" && chain.progress < 1)) {
      raf = requestAnimationFrame(frame);
    }
  }

  function kick() {
    if (!raf && !document.hidden) raf = requestAnimationFrame(frame);
  }

  // ---------- Entradas ----------

  function onPointerMove(e) {
    if (mqReduce.matches) return;
    if (e.pointerType === "touch" && e.buttons === 0) return;
    pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true;
    kick();
  }
  function onPointerLeave() { pointer.active = false; kick(); }
  function onPointerDown(e) {
    if (mqReduce.matches || e.pointerType === "mouse") return;
    // Toque: un impulso que aparta los puntos cercanos y luego vuelven
    const r = RADIUS * 1.2;
    for (const p of grid) {
      const dx = p.x - e.clientX, dy = p.y - e.clientY;
      const d = Math.hypot(dx, dy);
      if (d < r && d > 0.01) {
        const f = (1 - d / r) * TAP;
        p.vx += (dx / d) * f; p.vy += (dy / d) * f;
      }
    }
    kick();
  }
  function onPointerUp(e) { if (e.pointerType !== "mouse") { pointer.active = false; kick(); } }

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerdown", onPointerDown, { passive: true });
  window.addEventListener("pointerup", onPointerUp, { passive: true });
  window.addEventListener("pointercancel", onPointerUp, { passive: true });
  document.addEventListener("mouseout", (e) => { if (!e.relatedTarget) onPointerLeave(); });
  window.addEventListener("blur", onPointerLeave);

  // Al hacer scroll cambian las franjas de color bajo la red: un solo redibujado
  window.addEventListener("scroll", kick, { passive: true });

  // Pestaña oculta: se cancela la animación; al volver se reanuda
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      pointer.active = false;
    } else {
      kick();
    }
  });

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { buildGrid(); measureRegions(); kick(); }, 150);
  });
  new ResizeObserver(() => { measureRegions(); kick(); }).observe(document.body);

  // ---------- Eventos de las demos (solo escritorio) ----------

  window.addEventListener("qs:reshape", (e) => {
    if (!mqDesktop.matches) return;
    const b = e.detail.bytes;
    basis = {
      theta: ((b[0] / 255) - 0.5) * 0.9,
      phi: ((60 + (b[1] / 255) * 26) * Math.PI) / 180,
      lenB: 0.9 + (b[2] / 255) * 0.25,
    };
    placeHomes(mqReduce.matches);
    if (chain.state !== "off") pickChain();
    kick();
  });

  // Cambio de tema: se releen los colores y se redibuja una vez
  window.addEventListener("qs:theme", () => { readInk(); kick(); });

  window.addEventListener("qs:signature", (e) => {
    if (!mqDesktop.matches) return;
    const prev = chain.state;
    chain.state = e.detail.state;
    if (chain.state === "off") {
      for (const p of chain.dots) { p.ox = 0; p.oy = 0; }
      chain.dots = [];
    } else if (prev === "off" || chain.dots.length === 0) {
      chain.progress = 0;
      pickChain();
    } else {
      applyBreak();
    }
    kick();
  });

  // La cadena solo se dibuja mientras la sección de firma está en pantalla
  const dsa = document.getElementById("ml-dsa");
  if (dsa) {
    // Umbral 0: la sección es muy alta y en su parte final solo se ve una fracción pequeña
    new IntersectionObserver((entries) => {
      chain.visible = entries[entries.length - 1].isIntersecting;
      kick();
    }).observe(dsa);
  }

  buildGrid();
  measureRegions();
  if (mqReduce.matches) introDone = true;
  kick();
})();
