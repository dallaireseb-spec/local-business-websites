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

  const WORK = [
    { code: "C_Qp46lxZL9", client: "Murdock × C.W. Custom Carpentry", title: "We're goin' up", trade: "Framing", year: 2024, len: 40,
      desc: "An addition going up, shot from the air while the crew sets trusses on the second floor.", credit: "Drone · Edit" },
    { code: "DdZGPRCOinV", client: "Toitures Cossette", title: "Peu importe les conditions", trade: "Roofing", year: 2026, len: 62,
      desc: "A film about how far this roofing crew goes for its clients. Concept, script, shoot and edit, all produced in French.", credit: "Concept · Script · Shoot · Edit · French" },
    { code: "DZ-VlryOeqm", client: "KSJ Contracting", title: "Precision at every turn", trade: "Hardscaping", year: 2026, len: 48,
      desc: "Rosebel slabs cut into perfect circles, a natural-finish porch with a ramp built to code, and a custom cedar fence.", credit: "Shoot · Edit" },
    { code: "DdbqK9EuJMH", client: "Ottawa Roofing", title: "People are still buying", trade: "Roofing", year: 2026, len: 34,
      desc: "An ad for a tough market. Buyers are hesitant, but they're still buying, and they pick the company that looks the part.", credit: "Ad · Shoot · Edit" },
    { code: "Ddo3UcsuXLb", client: "CAI × Eardley Landscape", title: "Something different", trade: "Landscaping", year: 2026, len: 44,
      desc: "A six-truck backyard build in Carleton Place: the kind of space most homeowners would kill for.", credit: "Shoot · Edit" },
    { code: "Da8I61IOBVD", client: "Magic Squeegee", title: "Launch ad", trade: "Ads", year: 2026, len: 30,
      desc: "Built from the ground up for Troy's new page: strategy, script, shoot and edit, made to grab attention and build trust.", credit: "Strategy · Script · Shoot · Edit" },
    { code: "DMaerekgtPS", client: "Custom home build", title: "The first pour", trade: "Concrete", year: 2025, len: 28,
      desc: "The first pour of something permanent. Clean lines, perfect timing, and a crew that knows what it's doing.", credit: "Shoot · Edit" },
    { code: "DaS_jWNu8QA", client: "Vanity Roofing", title: "The real flex", trade: "Roofing", year: 2026, len: 36,
      desc: "A long-running client. Good people, high standards, and the unsung heroes on the roof.", credit: "Shoot · Edit" },
    { code: "DMdrRYNRUjZ", client: "Roofing crew", title: "Villains", trade: "Roofing", year: 2025, len: 26,
      desc: "A new look: hard black and white that makes the crew look like movie villains.", credit: "Shoot · Edit · Sound design by Paddy Cartwright" },
    { code: "DJRhUrwxSBE", client: "3G Property Group", title: "Three generations on the river", trade: "Redevelopment", year: 2025, len: 50,
      desc: "Months of planning coming together on an Ottawa riverfront redevelopment, on land the family has lived on for three generations.", credit: "Shoot · Edit" },
    { code: "DCFGt9kxOVE", client: "Develeko", title: "More energy", trade: "Framing", year: 2024, len: 24,
      desc: "You said you wanted more energy.", credit: "Shoot · Edit" },
    { code: "DNGUSamxzlr", client: "Roofing", title: "Just showing off", trade: "Roofing", year: 2025, len: 22,
      desc: "Fast, eye-catching, built to stop the scroll. The other half of the funnel is the slower stuff that builds trust.", credit: "Shoot · Edit" },
  ];

  const embed = code =>
    `<iframe src="https://www.instagram.com/reel/${code}/embed" loading="lazy" scrolling="no" allowtransparency="true" allow="autoplay; encrypted-media; picture-in-picture" title="Reel on Instagram"></iframe>`;

  /* ---------- timecode helpers (24 fps, like his timeline) ---------- */
  const pad = n => String(n).padStart(2, "0");
  const tc = sec => `00:${pad(Math.floor(sec / 60))}:${pad(sec % 60)}:00`;
  let at = 0;
  WORK.forEach(w => { w.in = at; at += w.len; });
  const total = at;

  /* ---------- build the timeline ---------- */
  const lanes = {
    titles: document.getElementById("laneTitles"),
    clips: document.getElementById("laneClips"),
    audio: document.getElementById("laneAudio"),
    strip: document.getElementById("laneStrip"),
  };
  const ruler = document.getElementById("ruler");
  /* Everything on the timeline sits on one time scale: PPS pixels per second.
     Clips, titles, waveform, ruler and playhead all use the same seconds -> px. */
  const timeline = document.getElementById("timeline");
  const playhead = document.getElementById("playhead");
  const HEAD = 44;          // width of the V1/V2/A1 labels
  const GAP = 3;            // space between clips
  let PPS = 2.6;

  WORK.forEach((w, i) => {
    const t = document.createElement("div");
    t.className = "t-title";
    t.textContent = w.client;
    lanes.titles.appendChild(t);
    w.titleEl = t;

    // a div acting as a button: some browsers (Firefox, Safari) won't let a drag start on a real <button>
    const c = document.createElement("div");
    c.className = "clip";
    c.setAttribute("role", "button");
    c.tabIndex = 0;
    c.setAttribute("aria-label", `${w.title}, ${w.client}`);
    c.style.setProperty("--c", TRADES[w.trade]);
    c.innerHTML = `<b>${w.title}</b><small>${w.trade} · ${w.year}</small>`;
    c.dataset.i = i;
    lanes.clips.appendChild(c);
    w.clipEl = c;

    // audio for this clip: a waveform, louder in the middle
    const a = document.createElement("div");
    a.className = "wave-clip";
    a.style.setProperty("--c", TRADES[w.trade]);
    lanes.audio.appendChild(a);
    w.waveEl = a;

    // colour strip directly under the clip
    const s = document.createElement("i");
    s.style.setProperty("--c", TRADES[w.trade]);
    lanes.strip.appendChild(s);
    w.stripEl = s;
  });

  // waveform: one 2px bar every 4px, sized to the clip, louder in the middle
  function drawWave(w, px) {
    const bars = Math.floor(px / 4);
    if (w.waveEl.childElementCount === bars) return;
    w.waveEl.innerHTML = "";
    for (let b = 0; b < bars; b++) {
      const bar = document.createElement("i");
      const env = Math.sin(((b + 0.5) / bars) * Math.PI);
      const h = Math.max(2, Math.round(18 * (0.3 + 0.7 * env) * (0.35 + 0.65 * Math.abs(Math.sin(b * 1.7 + w.len)))));
      bar.style.height = h + "px";
      w.waveEl.appendChild(bar);
    }
  }

  function layout() {
    // fill the visible width, but never squeeze clips below a readable size
    const avail = timeline.clientWidth - HEAD - 12;
    PPS = Math.max(avail / total, 2.6);
    const width = Math.ceil(total * PPS);
    [lanes.titles, lanes.clips, lanes.audio, lanes.strip, ruler].forEach(el => (el.style.width = width + "px"));
    WORK.forEach(w => {
      // whole pixels, so thin details (the waveform) stay crisp instead of shimmering while dragging
      const x = Math.round(w.in * PPS), px = Math.max(8, Math.round(w.len * PPS) - GAP);
      [w.titleEl, w.clipEl, w.waveEl, w.stripEl].forEach(el => { el.style.left = x + "px"; el.style.width = px + "px"; });
      drawWave(w, px);
    });
    // the timeline box can start part-way into a screen pixel; nudge the waveform onto the pixel grid
    lanes.audio.style.transform = "";
    const dpr = devicePixelRatio || 1;
    const frac = ((lanes.audio.getBoundingClientRect().left + timeline.scrollLeft) * dpr) % 1;
    if (frac) lanes.audio.style.transform = `translateX(${-frac / dpr}px)`;
    ruler.innerHTML = "";
    for (let s = 0; s <= total; s += 30) {
      const tick = document.createElement("span");
      tick.style.left = s * PPS + "px";
      tick.textContent = tc(s).slice(3, 8);
      ruler.appendChild(tick);
    }
    setHead(headSec, false);
  }

  /* ---------- the monitor + playhead ---------- */
  const screen = document.getElementById("screen");
  const root = document.documentElement;
  let current = -1;
  let headSec = 0;
  let loadTimer = 0;
  let mainPlaying = false;   // set once a visitor clicks into the reel (see "floating monitor")
  let onReelChange = () => {};

  const clipAt = sec => {
    for (let i = WORK.length - 1; i >= 0; i--) if (sec >= WORK[i].in) return i;
    return 0;
  };

  // put the playhead at a time; `animate` for jumps, "snap" for a quick hop while dragging
  function setHead(sec, animate) {
    headSec = Math.min(Math.max(sec, 0), total - 0.01);
    playhead.classList.toggle("glide", animate === true);
    playhead.classList.toggle("snap", animate === "snap");
    playhead.style.left = HEAD + headSec * PPS + "px";
    document.getElementById("monTc").textContent = tc(Math.floor(headSec));
    select(clipAt(headSec));
  }

  // keep the playhead on screen inside the scrolling timeline
  function follow() {
    const x = HEAD + headSec * PPS;
    const view = timeline.scrollLeft, w = timeline.clientWidth;
    if (x < view + HEAD + 20 || x > view + w - 40) {
      timeline.scrollTo({ left: Math.max(0, x - w / 2), behavior: "smooth" });
    }
  }

  function select(i) {
    if (i === current) return;
    current = i;
    mainPlaying = false; // a fresh reel isn't playing until it's clicked
    onReelChange();
    const w = WORK[i];
    root.style.setProperty("--glow", TRADES[w.trade]);
    document.getElementById("nowClient").textContent = w.client;
    document.getElementById("nowTitle").textContent = w.title;
    document.getElementById("nowDesc").textContent = w.desc;
    document.getElementById("monTitle").textContent = w.trade;
    WORK.forEach((o, j) => {
      o.clipEl.classList.toggle("on", j === i);
      o.stripEl.classList.toggle("on", j === i);
      o.waveEl.classList.toggle("on", j === i);
    });
    // load the reel once the playhead settles, not on every clip it passes while scrubbing
    clearTimeout(loadTimer);
    screen.innerHTML = `<div class="loading">Loading reel…</div>`;
    loadTimer = setTimeout(() => { if (current === i) screen.innerHTML += embed(w.code); }, scrubbing ? 400 : 0);
  }

  /* Drag anywhere on the timeline: slide it left and right to see later videos.
     Click without dragging: the playhead jumps to the start of the video under the pointer
     (the reels can't start mid-way, so it never stops in the middle of a clip). */
  const scrubbing = false;
  const secFromPointer = e => {
    const sec = (e.clientX - timeline.getBoundingClientRect().left + timeline.scrollLeft - HEAD) / PPS;
    return WORK[clipAt(Math.max(0, sec))].in + 0.01;
  };

  let press = null; // { x, left, moved }
  timeline.addEventListener("pointerdown", e => {
    if (e.button !== 0 || e.target.closest(".track-name")) return;
    if (e.pointerType === "mouse") {
      e.preventDefault(); // no native drag or text selection
      timeline.focus({ preventScroll: true }); // keep arrow keys working
    }
    press = { x: e.clientX, left: timeline.scrollLeft, moved: false };
    timeline.setPointerCapture(e.pointerId);
  });
  timeline.addEventListener("pointermove", e => {
    if (!press) return;
    const dx = e.clientX - press.x;
    if (!press.moved && Math.abs(dx) < 5) return; // a small wobble is still a click
    if (!press.moved) { press.moved = true; timeline.classList.add("panning"); }
    timeline.scrollLeft = Math.round(press.left - dx);
  });
  timeline.addEventListener("pointerup", e => {
    if (!press) return;
    const clicked = !press.moved;
    press = null;
    timeline.classList.remove("panning");
    if (clicked) { setHead(secFromPointer(e), true); follow(); }
  });
  timeline.addEventListener("pointercancel", () => { press = null; timeline.classList.remove("panning"); });
  // Enter/Space on a focused clip picks it too
  timeline.addEventListener("keydown", e => {
    const clip = e.target.closest(".clip");
    if (!clip || (e.key !== "Enter" && e.key !== " ")) return;
    e.preventDefault();
    setHead(WORK[+clip.dataset.i].in + 0.01, true); follow();
  });
  // stop the browser's own drag-and-drop from hijacking a drag on the timeline
  timeline.addEventListener("dragstart", e => e.preventDefault());

  // arrow keys step clip to clip, like an edit
  timeline.tabIndex = 0;
  timeline.addEventListener("keydown", e => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const i = Math.min(WORK.length - 1, Math.max(0, current + (e.key === "ArrowRight" ? 1 : -1)));
    setHead(WORK[i].in + 0.01, true);
    follow();
  });

  addEventListener("resize", layout);
  layout();
  setHead(0.01, false);

  /* ---------- floating monitor ----------
     Once a reel is playing and you scroll past it, the monitor follows you in the corner.
     The × puts it back and stops it following for the rest of the visit.
     It is only restyled, never moved in the page, so the reel keeps playing. */
  const monitor = document.getElementById("monitor");
  const slot = document.getElementById("monitorSlot");
  const bayMain = document.querySelector(".bay-main");
  let slotInView = true;
  let noFollow = sessionStorage.getItem("noFollow") === "1";

  function setFloating(on) {
    if (on === monitor.classList.contains("floating")) return;
    // hold the monitor's space so the page doesn't jump
    slot.style.minHeight = on ? monitor.offsetHeight + "px" : "";
    slot.style.minWidth = on ? monitor.offsetWidth + "px" : "";
    monitor.classList.toggle("floating", on);
    bayMain.classList.toggle("lifted", on);
  }
  const updateFloat = () => setFloating(mainPlaying && !slotInView && !noFollow);
  onReelChange = updateFloat;

  new IntersectionObserver(([e]) => { slotInView = e.isIntersecting; updateFloat(); },
    { threshold: 0.25 }).observe(slot);

  // the reel lives in Instagram's frame; clicking into it moves focus there, which tells us it's playing
  addEventListener("blur", () => {
    setTimeout(() => {
      const f = document.activeElement;
      if (f && f.tagName === "IFRAME" && screen.contains(f)) { mainPlaying = true; updateFloat(); }
    });
  });

  // reload the main reel to stop its sound (used when another video opens)
  const stopMain = () => { if (!mainPlaying) return; const i = current; current = -1; select(i); };

  document.getElementById("floatClose").addEventListener("click", () => {
    noFollow = true;
    sessionStorage.setItem("noFollow", "1");
    setFloating(false);
  });

  /* ---------- work list ---------- */

  /* cards, newest first (same-year projects keep their order) */
  const grid = document.getElementById("grid");
  const gridMore = document.getElementById("gridMore");
  const drawer = document.getElementById("drawer");
  const more = document.getElementById("more");
  const SHOW = 4;
  const newest = [...WORK].sort((a, b) => b.year - a.year);
  newest.forEach((w, n) => {
    // a div, not a button: it holds the preview iframe, which a button can't
    const c = document.createElement("div");
    c.className = "card fade";
    c.setAttribute("role", "button");
    c.tabIndex = 0;
    c.setAttribute("aria-label", `Play ${w.title}, ${w.client}`);
    const first = n < SHOW;
    if (!first) c.classList.remove("fade"); // the drawer animates these instead
    c.style.setProperty("--c", TRADES[w.trade]);
    c.innerHTML = `
      <div class="card-thumb" aria-hidden="true">${first ? embed(w.code) : ""}</div>
      <span class="tag">${w.trade} · ${w.year}</span>
      <span class="card-title">${w.title}</span>
      <span class="card-client">${w.client}</span>`;
    c.dataset.code = w.code;
    c.addEventListener("click", () => openViewer(w));
    c.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openViewer(w); } });
    (first ? grid : gridMore).appendChild(c);
  });

  // scale the reel to cover the card. The video sits at x51 y54, 239x425, inside the embed;
  // we use 3px inside that (x54 y57, 233x419) so Instagram's white frame never peeks in.
  const work = document.getElementById("work");
  const VX = 54, VY = 57, VW = 233, VH = 419;
  const sizeThumbs = () => {
    const card = grid.querySelector(".card");
    if (!card) return;
    const W = card.clientWidth, H = card.clientHeight;
    const s = Math.max(W / VW, H / VH);
    work.style.setProperty("--ts", s);
    work.style.setProperty("--tx", -VX * s - (VW * s - W) / 2 + "px");
    work.style.setProperty("--ty", -VY * s - (VH * s - H) / 2 + "px");
  };
  new ResizeObserver(sizeThumbs).observe(grid);

  // "See all" drops the rest down; the hidden reels only load the first time it opens
  const moreText = document.getElementById("moreText");
  const rest = newest.length - SHOW;
  if (rest <= 0) { more.remove(); drawer.remove(); }
  moreText.textContent = `See ${rest} more projects`;
  drawer.inert = true;
  more.addEventListener("click", () => {
    const open = !drawer.classList.contains("open");
    if (open) {
      gridMore.querySelectorAll(".card-thumb:empty").forEach(t => { t.innerHTML = embed(t.parentElement.dataset.code); t.firstChild.tabIndex = -1; });
    }
    drawer.classList.toggle("open", open);
    drawer.inert = !open;
    more.setAttribute("aria-expanded", open);
    moreText.textContent = open ? "Show less" : `See ${rest} more projects`;
    if (!open) work.scrollIntoView({ behavior: "smooth" });
  });
  grid.querySelectorAll("iframe").forEach(f => (f.tabIndex = -1));

  /* email links: open the mail app if there is one, and always copy the address,
     since many people (Gmail in a browser) have no mail app and the click does nothing */
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.setAttribute("role", "status");
  document.body.appendChild(toast);
  let toastTimer = 0;
  document.querySelectorAll('a[href^="mailto:"]').forEach(a => {
    a.addEventListener("click", () => {
      const addr = a.getAttribute("href").slice(7);
      const show = msg => {
        toast.innerHTML = msg;
        toast.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove("show"), 3500);
      };
      (navigator.clipboard?.writeText(addr) ?? Promise.reject())
        .then(() => show(`Email copied: <b>${addr}</b>`))
        .catch(() => show(`Email Jack at <b>${addr}</b>`));
    });
  });

  /* pop-up player */
  const viewer = document.getElementById("viewer");
  const vPlayer = document.getElementById("viewerPlayer");
  function openViewer(w) {
    stopMain(); // one video at a time
    viewer.style.setProperty("--c", TRADES[w.trade]);
    document.getElementById("viewerTag").textContent = `${w.trade} · ${w.year}`;
    document.getElementById("viewerTitle").textContent = w.title;
    document.getElementById("viewerClient").textContent = w.client;
    document.getElementById("viewerDesc").textContent = w.desc;
    document.getElementById("viewerCredit").textContent = w.credit;
    document.getElementById("viewerIg").href = `https://www.instagram.com/reel/${w.code}/`;
    vPlayer.innerHTML = embed(w.code);
    viewer.showModal();
  }
  document.getElementById("viewerClose").addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", e => { if (e.target === viewer) viewer.close(); }); // click outside
  viewer.addEventListener("close", () => { vPlayer.innerHTML = ""; }); // stop the reel

  document.fonts.ready.then(layout);

  /* ---------- quiet fade-in ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { rootMargin: "0px 0px -6% 0px" });
  document.querySelectorAll(".fade").forEach(el => io.observe(el));

  document.getElementById("year").textContent = new Date().getFullYear();

  // once the page scrolls, the top bar gets a solid backing so text doesn't show through it
  const bar = document.querySelector(".bar");
  const shade = () => bar.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", shade, { passive: true }); shade();
})();
