/* Snow in December. Falls over the page and never blocks a click. Switched on and off with Effects in the
   top menu (prefs.js). Preview it any time with ?snow. */
(() => {
  const root = document.documentElement;
  const wanted = new Date().getMonth() === 11 || /[?&](snow|gift)\b/.test(location.search);
  if (!wanted) return;

  const canvas = document.createElement("canvas");
  canvas.className = "snow";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  let W, H, flakes = [], raf = 0, last = 0;

  function size() {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = W * d; canvas.height = H * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    const count = Math.round(Math.min(110, W / 12));
    flakes = Array.from({ length: count }, () => ({
      x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 2.4,
      v: 18 + Math.random() * 34, s: Math.random() * 6.3, w: 8 + Math.random() * 16,
    }));
  }
  function frame(t) {
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = root.dataset.theme === "light" ? "#8fb4d4" : "#fff"; // white would vanish on the light page
    for (const f of flakes) {
      f.y += f.v * dt;
      f.s += dt;
      if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; }
      ctx.globalAlpha = 0.35 + f.r / 6;
      ctx.beginPath();
      ctx.arc(f.x + Math.sin(f.s) * f.w, f.y, f.r, 0, 6.3);
      ctx.fill();
    }
    raf = requestAnimationFrame(frame);
  }
  function apply() {
    cancelAnimationFrame(raf);
    if (!root.classList.contains("no-fx")) { last = performance.now(); raf = requestAnimationFrame(frame); } else ctx.clearRect(0, 0, W, H);
  }
  addEventListener("prefs", apply);
  let w = innerWidth;
  addEventListener("resize", () => { if (innerWidth !== w || innerHeight > H) { w = innerWidth; size(); } });
  size(); apply();
})();
