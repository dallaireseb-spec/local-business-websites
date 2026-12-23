(() => {
  /* His work. `code` is the Instagram reel; it plays through Instagram's own embed. */
  const TRADES = {
    Framing:       "var(--yellow)",
    Roofing:       "var(--orange)",
    Landscaping:   "var(--green)",
    Hardscaping:   "var(--teal)",
    Concrete:      "var(--sky)",
    Redevelopment: "var(--violet)",
    Ads:           "var(--pink)",
  };

  const FR = document.documentElement.lang.startsWith("fr");
  const TRADES_FR = { Framing: "Charpente", Roofing: "Toiture", Landscaping: "Paysagement", Hardscaping: "Pavage", Ads: "Publicité" };

  /* To add a reel: copy a line, change the code (the part after /reel/ in its Instagram link), and
     check it plays: some reels are blocked by Instagram from playing on other websites. `fr` is the
     description on the French site. */
  const WORK = [
    { code: "C_Qp46lxZL9", client: "Murdock × C.W. Custom Carpentry", title: "We're goin' up", trade: "Framing", year: 2024, len: 40,
      desc: "An addition going up, shot from the air while the crew sets trusses on the second floor.",
      fr: "Un agrandissement qui prend forme, filmé du haut des airs pendant que l'équipe pose les fermes du deuxième étage.", credit: "Drone · Edit" },
    { code: "DdZGPRCOinV", client: "Toitures Cossette", title: "Peu importe les conditions", trade: "Roofing", year: 2026, len: 62,
      desc: "A film about how far this roofing crew goes for its clients. Concept, script, shoot and edit, all produced in French.",
      fr: "Un film sur tout ce que cette équipe de couvreurs fait pour ses clients. Concept, scénario, tournage et montage, le tout en français.", credit: "Concept · Script · Shoot · Edit · French" },
    { code: "DZ-VlryOeqm", client: "KSJ Contracting", title: "Precision at every turn", trade: "Hardscaping", year: 2026, len: 48,
      desc: "Rosebel slabs cut into perfect circles, a natural-finish porch with a ramp built to code, and a custom cedar fence.",
      fr: "Des dalles Rosebel taillées en cercles parfaits, un porche au fini naturel avec une rampe conforme au code et une clôture de cèdre sur mesure.", credit: "Shoot · Edit" },
    { code: "DdbqK9EuJMH", client: "Ottawa Roofing", title: "People are still buying", trade: "Roofing", year: 2026, len: 34,
      desc: "An ad for a tough market. Buyers are hesitant, but they're still buying, and they pick the company that looks the part.",
      fr: "Une pub pour un marché difficile. Les acheteurs hésitent, mais ils achètent encore, et ils choisissent l'entreprise qui a l'air sérieuse.", credit: "Ad · Shoot · Edit" },
    { code: "Ddo3UcsuXLb", client: "CAI × Eardley Landscape", title: "Something different", trade: "Landscaping", year: 2026, len: 44,
      desc: "A six-truck backyard build in Carleton Place: the kind of space most homeowners would kill for.",
      fr: "Une cour aménagée à Carleton Place, six camions sur place : le genre d'espace dont rêvent la plupart des propriétaires.", credit: "Shoot · Edit" },
    { code: "Da8I61IOBVD", client: "Magic Squeegee", title: "Launch ad", trade: "Ads", year: 2026, len: 30,
      desc: "Built from the ground up for Troy's new page: strategy, script, shoot and edit, made to grab attention and build trust.",
      fr: "Créée de A à Z pour la nouvelle page de Troy : stratégie, scénario, tournage et montage, pour capter l'attention et bâtir la confiance.", credit: "Strategy · Script · Shoot · Edit" },
    { code: "DaS_jWNu8QA", client: "Vanity Roofing", title: "The real flex", trade: "Roofing", year: 2026, len: 36,
      desc: "A long-running client. Good people, high standards, and the unsung heroes on the roof.",
      fr: "Un client de longue date. Du bon monde, des standards élevés et les héros méconnus du toit.", credit: "Shoot · Edit" },
    { code: "DMdrRYNRUjZ", client: "Roofing crew", title: "Villains", trade: "Roofing", year: 2025, len: 26,
      desc: "A new look: hard black and white that makes the crew look like movie villains.",
      fr: "Un nouveau style : un noir et blanc tranché qui donne à l'équipe des airs de méchants de cinéma.", credit: "Shoot · Edit · Sound design by Paddy Cartwright" },
    { code: "DCFGt9kxOVE", client: "Develeko", title: "More energy", trade: "Framing", year: 2024, len: 24,
      desc: "You said you wanted more energy.",
      fr: "Vous vouliez plus d'énergie. En voilà.", credit: "Shoot · Edit" },
    { code: "DNGUSamxzlr", client: "Roofing", title: "Just showing off", trade: "Roofing", year: 2025, len: 22,
      desc: "Fast, eye-catching, built to stop the scroll. The other half of the funnel is the slower stuff that builds trust.",
      fr: "Rapide, accrocheur, fait pour arrêter le défilement. Les vidéos plus lentes, elles, bâtissent la confiance.", credit: "Shoot · Edit" },
  ];

  const $ = id => document.getElementById(id);
  const pad = n => String(n).padStart(2, "0");
  const trade = w => (FR && TRADES_FR[w.trade]) || w.trade;
  const colour = w => TRADES[w.trade];

  /* ---------- Instagram players ----------
     A faint corner mark sits over every player and lets clicks through to the video. */
  const MARK = `<span class="mark" aria-hidden="true">© @scaljng</span>`;
  function makeFrame(code) {
    const f = document.createElement("iframe");
    f.allow = "autoplay; encrypted-media; picture-in-picture";
    f.title = FR ? "Vidéo Instagram" : "Reel on Instagram";
    f.setAttribute("scrolling", "no");
    f.dataset.code = code;
    f.src = `https://www.instagram.com/reel/${code}/embed`;
    return f;
  }

  /* One video at a time. The reels live in Instagram's frames; clicking into one moves focus to it,
     which tells us it's playing. We can't press pause on it, so stopping a reel means reloading it. */
  let playing = null;
  let lastFrame = null;
  let onPlay = () => {};
  function stop() {
    if (!playing) return;
    const old = playing;
    playing = null;
    if (old.isConnected) old.replaceWith(makeFrame(old.dataset.code));
    onPlay();
  }
  const checkFocus = () => {
    const el = document.activeElement;
    const f = el && el.tagName === "IFRAME" ? el : null;
    if (f === lastFrame) return;
    lastFrame = f;
    if (!f || f === playing) return;
    stop();
    playing = f;
    onPlay();
    const w = WORK.find(w => w.code === f.dataset.code);
    if (w) window.track?.("play", `${w.title} · ${w.client}`);
  };
  addEventListener("blur", () => setTimeout(checkFocus));
  setInterval(checkFocus, 300); // moving from one reel straight to another sends no event, so look

  /* ---------- the strip of reels ---------- */
  const strip = $("strip");
  WORK.forEach((w, i) => {
    const li = document.createElement("li");
    li.className = "reel";
    li.style.setProperty("--c", colour(w));
    li.innerHTML = `
      <div class="player">
        <div class="player-bar"><span>${w.client}</span><button class="float-close" type="button" aria-label="${FR ? "Remettre la vidéo à sa place" : "Stop following and put the video back"}">×</button></div>
        <div class="screen">${MARK}</div>
      </div>
      <button class="reel-cover" type="button" tabindex="-1" aria-label="${w.title}, ${w.client}"><span>${w.client}</span></button>`;
    strip.appendChild(li);
    w.reelEl = li;
    w.playerEl = li.querySelector(".player");
    w.screenEl = li.querySelector(".screen");
    li.querySelector(".reel-cover").addEventListener("click", () => select(i));
  });

  /* Instagram's players are heavy, and loading them all at once makes every one of them slow.
     So the selected reel goes first, on its own, and the others follow two at a time. */
  const waiting = [];
  let loading = 0, firstDone = false;
  function start(screen, code) {
    if (screen.querySelector("iframe")) return;
    const f = makeFrame(code);
    let done = false;
    const next = () => { if (done) return; done = true; loading--; firstDone = true; pump(); };
    loading++;
    f.addEventListener("load", next);
    setTimeout(next, 3000); // a slow one never holds up the rest
    screen.prepend(f);
  }
  function pump() {
    while (waiting.length && loading < (firstDone ? 2 : 1)) start(...waiting.shift());
  }
  // only the reels near the selected one are loaded
  const loadNear = i => {
    start(WORK[i].screenEl, WORK[i].code);
    const near = [i + 1, i + 2, i + 3, i + 4, i - 1].filter(j => WORK[j]).map(j => [WORK[j].screenEl, WORK[j].code]);
    waiting.unshift(...near);
    pump();
  };

  const stripLeft = i => {
    const el = WORK[i].reelEl;
    const base = WORK[0].reelEl.offsetLeft;
    return el.offsetLeft - base;
  };

  // swiping the strip picks whichever reel it settles on
  let settle = 0, gliding = 0; // gliding: until when the strip is being moved by a click, not a swipe
  const onSettle = () => {
    if (Date.now() < gliding && Math.abs(stripLeft(current) - strip.scrollLeft) > 2) { settle = setTimeout(onSettle, 200); return; }
    let best = 0;
    WORK.forEach((w, i) => {
      if (Math.abs(stripLeft(i) - strip.scrollLeft) < Math.abs(stripLeft(best) - strip.scrollLeft)) best = i;
    });
    select(best, false);
  };
  strip.addEventListener("scroll", () => { clearTimeout(settle); settle = setTimeout(onSettle, 140); }, { passive: true });

  /* ---------- the timeline ----------
     Everything sits on one time scale: PPS pixels per second. */
  const timeline = $("timeline"), playhead = $("playhead"), ruler = $("ruler");
  const GAP = 3, MIN_PPS = 2.6;
  let PPS = MIN_PPS, at = 0;
  WORK.forEach((w, i) => {
    w.in = at; at += w.len;
    // a div acting as a button: some browsers won't let a drag start on a real <button>
    const c = document.createElement("div");
    c.className = "clip";
    c.setAttribute("role", "button");
    c.tabIndex = 0;
    c.setAttribute("aria-label", `${w.title}, ${w.client}`);
    c.style.setProperty("--c", colour(w));
    c.innerHTML = `<b>${w.title}</b><small>${trade(w)} · ${w.year}</small>`;
    c.dataset.i = i;
    $("laneClips").appendChild(c);
    w.clipEl = c;
    const a = document.createElement("div");
    a.className = "wave-clip";
    a.style.setProperty("--c", colour(w));
    $("laneAudio").appendChild(a);
    w.waveEl = a;
  });
  const total = at;

  // waveform: one 2px bar every 4px, louder in the middle of each clip
  function drawWave(w, px) {
    const bars = Math.floor(px / 4);
    if (w.waveEl.childElementCount === bars) return;
    w.waveEl.innerHTML = "";
    for (let b = 0; b < bars; b++) {
      const bar = document.createElement("i");
      const env = Math.sin(((b + 0.5) / bars) * Math.PI);
      bar.style.height = Math.max(2, Math.round(18 * (0.3 + 0.7 * env) * (0.35 + 0.65 * Math.abs(Math.sin(b * 1.7 + w.len))))) + "px";
      w.waveEl.appendChild(bar);
    }
  }

  let current = -1;
  function layout() {
    const inset = ruler.offsetLeft;
    PPS = Math.max((timeline.clientWidth - inset * 2) / total, MIN_PPS);
    const width = Math.floor(total * PPS);
    [$("laneClips"), $("laneAudio"), ruler].forEach(el => (el.style.width = width + "px"));
    WORK.forEach(w => {
      // whole pixels, so the waveform stays crisp while dragging
      const x = Math.round(w.in * PPS), px = Math.max(8, Math.round(w.len * PPS) - GAP);
      [w.clipEl, w.waveEl].forEach(el => { el.style.left = x + "px"; el.style.width = px + "px"; });
      drawWave(w, px);
    });
    ruler.innerHTML = "";
    for (let s = 0; s < total - 8; s += 30) {
      const tick = document.createElement("span");
      tick.style.left = s * PPS + "px";
      tick.textContent = `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
      ruler.appendChild(tick);
    }
    if (current >= 0) {
      placeHead();
      strip.scrollTo({ left: stripLeft(current), behavior: "instant" });
    }
  }
  const placeHead = () => { playhead.style.left = ruler.offsetLeft + Math.round(WORK[current].in * PPS) + "px"; };

  const calm = () => document.documentElement.classList.contains("no-fx");
  function select(i, scroll = true) {
    i = Math.min(WORK.length - 1, Math.max(0, i));
    if (i === current) return;
    const first = current < 0;
    current = i;
    const w = WORK[i];
    if (playing && strip.contains(playing)) stop();
    loadNear(i);
    document.documentElement.style.setProperty("--glow", colour(w));
    $("nowClient").textContent = w.client;
    $("nowTitle").textContent = w.title;
    $("nowDesc").textContent = FR ? w.fr : w.desc;
    WORK.forEach((o, j) => [o.clipEl, o.waveEl, o.reelEl].forEach(el => el.classList.toggle("on", j === i)));
    placeHead();
    if (scroll) gliding = Date.now() + 1500;
    if (scroll) strip.scrollTo({ left: stripLeft(i), behavior: first || calm() ? "instant" : "smooth" });
    // keep the playhead on screen
    const x = playhead.offsetLeft, view = timeline.scrollLeft, tw = timeline.clientWidth;
    if (x < view + 20 || x > view + tw - 80) timeline.scrollTo({ left: Math.max(0, x - tw / 2), behavior: calm() ? "instant" : "smooth" });
  }

  /* Drag anywhere on the timeline to slide it; click to pick the clip under the pointer.
     On phones the browser does the sliding itself; we only listen for taps. */
  const clipUnder = e => {
    const sec = (e.clientX - ruler.getBoundingClientRect().left) / PPS;
    for (let i = WORK.length - 1; i > 0; i--) if (sec >= WORK[i].in) return i;
    return 0;
  };
  let press = null;
  timeline.tabIndex = 0;
  timeline.addEventListener("pointerdown", e => {
    if (e.button !== 0) return;
    const touch = e.pointerType !== "mouse";
    press = { x: e.clientX, left: timeline.scrollLeft, moved: false, touch };
    if (touch) return;
    e.preventDefault(); // no text selection or native drag
    timeline.focus({ preventScroll: true });
    timeline.setPointerCapture(e.pointerId);
  });
  timeline.addEventListener("pointermove", e => {
    if (!press) return;
    const dx = e.clientX - press.x;
    if (Math.abs(dx) >= (press.touch ? 8 : 5)) press.moved = true;
    if (!press.moved || press.touch) return;
    timeline.classList.add("panning");
    timeline.scrollLeft = Math.round(press.left - dx);
  });
  timeline.addEventListener("pointerup", e => {
    if (!press) return;
    const click = !press.moved;
    press = null;
    timeline.classList.remove("panning");
    if (click) select(clipUnder(e));
  });
  timeline.addEventListener("pointercancel", () => { press = null; timeline.classList.remove("panning"); });
  timeline.addEventListener("dragstart", e => e.preventDefault());
  timeline.addEventListener("keydown", e => {
    const clip = e.target.closest(".clip");
    if (clip && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); select(+clip.dataset.i); }
    if (e.key === "ArrowRight") { e.preventDefault(); select(current + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); select(current - 1); }
  });

  /* ---------- the reel follows you ----------
     Once a reel is playing and you scroll past it, it follows you in the corner. The × puts it back
     and stops it following for the rest of the visit. It is only restyled, never moved in the page,
     so it keeps playing. */
  let stageInView = true;
  let noFollow = sessionStorage.getItem("noFollow") === "1";
  function updateFloat() {
    WORK.forEach(w => {
      const on = !!playing && w.screenEl.contains(playing) && !stageInView && !noFollow;
      w.playerEl.classList.toggle("floating", on);
    });
    $("stage").classList.toggle("lifted", !!document.querySelector(".player.floating"));
  }
  onPlay = updateFloat;
  new IntersectionObserver(([e]) => { stageInView = e.isIntersecting; updateFloat(); }, { threshold: 0.25 }).observe($("stage"));
  strip.addEventListener("click", e => {
    if (!e.target.closest(".float-close")) return;
    noFollow = true;
    sessionStorage.setItem("noFollow", "1");
    updateFloat();
  });

  /* ---------- selected work ---------- */
  document.querySelectorAll(".case").forEach(c => c.style.setProperty("--c", TRADES[c.dataset.trade]));
  document.querySelectorAll(".case-player").forEach(p => { p.innerHTML = MARK; });
  // these load as you scroll towards them
  const caseIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    caseIO.unobserve(e.target);
    waiting.unshift([e.target, e.target.dataset.code]);
    pump();
  }), { rootMargin: "500px 0px" });
  document.querySelectorAll(".case-player").forEach(p => caseIO.observe(p));

  // width only: phones also "resize" each time their address bar hides, which would jolt the strip
  let lastWidth = innerWidth;
  addEventListener("resize", () => { if (innerWidth !== lastWidth) { lastWidth = innerWidth; layout(); } });
  layout();
  select(0);
  document.fonts.ready.then(layout);

  /* ---------- quiet fade-in ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { rootMargin: "0px 0px -6% 0px" });
  document.querySelectorAll(".fade").forEach(el => io.observe(el));

  $("year").textContent = new Date().getFullYear();

  // the small name in the top bar appears once the big one has scrolled away
  const bar = document.querySelector(".bar"), wordmark = document.querySelector(".wordmark");
  const shade = () => {
    bar.classList.toggle("scrolled", scrollY > 8);
    bar.classList.toggle("named", wordmark.getBoundingClientRect().bottom < 60);
  };
  addEventListener("scroll", shade, { passive: true }); shade();
})();
