// Red de puntos de la portada. Única animación automática de la página:
// la red aparece desde el centro y un punto se aparta de su lugar (el «ruido»).
(function () {
  const canvas = document.getElementById("lattice");
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext("2d");

  const DOT = "rgba(201, 205, 227, 0.55)"; // calcita claro
  const HIGHLIGHT = "#F2D43D";            // azufre
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Base ligeramente oblicua: las redes de estos algoritmos no son cuadrículas rectas
  const basis = { ax: 1, ay: 0, bx: 0.38, by: 0.92 };
  const noise = { x: 0.34, y: -0.27 };

  let points = [];
  let target = null;
  let spacing = 0;
  let width = 0;
  let height = 0;

  function layout() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    spacing = Math.max(26, Math.min(width, height) / 11);
    const cx = width / 2;
    const cy = height / 2;
    const range = Math.ceil(Math.max(width, height) / spacing) + 2;

    points = [];
    for (let i = -range; i <= range; i++) {
      for (let j = -range; j <= range; j++) {
        const x = cx + (i * basis.ax + j * basis.bx) * spacing;
        const y = cy + (i * basis.ay + j * basis.by) * spacing;
        if (x < -spacing || x > width + spacing || y < -spacing || y > height + spacing) continue;
        points.push({ x, y, d: Math.hypot(x - cx, y - cy), i, j });
      }
    }
    // El punto que recibe el ruido: cerca del centro, algo desplazado
    target = points.reduce((best, p) => {
      const score = Math.hypot(p.x - (cx + spacing * 0.6), p.y - (cy - spacing * 0.4));
      return !best || score < best.score ? { p, score } : best;
    }, null).p;
  }

  function draw(reveal, drift) {
    ctx.clearRect(0, 0, width, height);
    const maxD = Math.hypot(width, height) / 2;
    const r = Math.max(2.2, spacing * 0.075);

    for (const p of points) {
      if (p === target) continue;
      const t = Math.min(1, Math.max(0, reveal * 1.4 - p.d / maxD));
      if (t <= 0) continue;
      ctx.globalAlpha = t;
      ctx.fillStyle = DOT;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (reveal < 0.4) return;

    // Lugar original del punto, marcado con un anillo
    ctx.strokeStyle = HIGHLIGHT;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 4]);
    ctx.globalAlpha = drift;
    ctx.beginPath();
    ctx.arc(target.x, target.y, r * 3.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    // Punto desplazado por el ruido
    const x = target.x + noise.x * spacing * drift;
    const y = target.y + noise.y * spacing * drift;
    ctx.fillStyle = HIGHLIGHT;
    ctx.beginPath();
    ctx.arc(x, y, r * 1.7, 0, Math.PI * 2);
    ctx.fill();
  }

  const ease = (t) => 1 - Math.pow(1 - t, 3);

  function animate() {
    const revealMs = 1100;
    const driftMs = 900;
    const pauseMs = 250;
    let start = null;
    function frame(now) {
      if (start === null) start = now;
      const t = now - start;
      const reveal = ease(Math.min(1, t / revealMs));
      const drift = ease(Math.min(1, Math.max(0, (t - revealMs - pauseMs) / driftMs)));
      draw(reveal, drift);
      if (t < revealMs + pauseMs + driftMs) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  layout();
  if (reduceMotion.matches) draw(1, 1);
  else animate();

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { layout(); draw(1, 1); }, 120);
  });
})();
