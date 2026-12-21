/* Snow in December. Falls over the page, never blocks a click, and has an off switch in the footer.
   Preview it any time with ?snow. People who ask their device for less motion don't get it. */
(() => {
  const FR = document.documentElement.lang.startsWith("fr");
  const wanted = new Date().getMonth() === 11 || /[?&](snow|gift)\b/.test(location.search);
  const button = document.getElementById("snowSwitch");
  if (!wanted || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const canvas = document.createElement("canvas");
  canvas.className = "snow";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  let W, H, flakes = [], on = localStorage.getItem("snow") !== "off", raf = 0, last = 0;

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
    ctx.fillStyle = "#fff";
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
    if (on) { last = performance.now(); raf = requestAnimationFrame(frame); } else ctx.clearRect(0, 0, W, H);
    button.textContent = on ? (FR ? "Arrêter la neige" : "Turn snow off") : (FR ? "Faire neiger" : "Turn snow on");
  }
  button.hidden = false;
  button.addEventListener("click", () => { on = !on; localStorage.setItem("snow", on ? "on" : "off"); apply(); });
  let w = innerWidth;
  addEventListener("resize", () => { if (innerWidth !== w || innerHeight > H) { w = innerWidth; size(); } });
  size(); apply();
})();
