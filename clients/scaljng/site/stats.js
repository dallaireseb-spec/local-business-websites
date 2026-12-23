/* The private stats page. The numbers come from site_stats() in the database, which answers only to the
   accounts listed as owners (see ../stats.sql); hiding things here is not what keeps them private. */
(async () => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const num = n => Number(n || 0).toLocaleString("en-CA");
  const people = n => `${num(n)} ${n === 1 ? "person" : "people"}`;
  const day = (d, o) => new Date(d + "T12:00:00").toLocaleDateString("en-CA", o || { month: "short", day: "numeric" });
  const show = id => ["wait", "login", "dash"].forEach(x => ($(x).hidden = x !== id));
  const DB = window.JACK_DB;
  if (!DB.url || !window.supabase) { $("wait").textContent = "The stats aren't connected yet."; return; }
  const db = window.supabase.createClient(DB.url, DB.key, { auth: { persistSession: true, storageKey: "jack-stats" } });

  let days = 30, email = "", ask = 0;
  const OFFLINE = "Couldn't reach the stats. Check your connection and try again. If it keeps happening, tell Seb.";

  async function load() {
    const mine = ++ask;
    document.querySelectorAll("[data-days]").forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.days === days)));
    const { data, error } = await db.rpc("site_stats", { p_days: days });
    if (mine !== ask) return; // a newer period was picked meanwhile
    if (error) {
      if (error.code === "42501") { await signOut(); $("loginError").textContent = "This account can't see the stats."; return; }
      show("dash");
      $("dashError").textContent = OFFLINE;
      return;
    }
    try { localStorage.setItem("jack-notrack", "1"); } catch { /* private mode */ }
    $("dashError").textContent = "";
    render(data);
    show("dash");
    $("signOut").hidden = false;
  }

  function render(d) {
    const a = d.actions || {};
    const change = d.before ? Math.round((100 * (d.visitors - d.before)) / d.before) : null;
    const trend = change === null ? `${num(d.today)} today` : `${num(d.today)} today · ${change === 0 ? "same as" : `${Math.abs(change)}% ${change > 0 ? "more" : "fewer"} than`} the ${days} days before`;
    $("tiles").innerHTML = [
      ["Visitors", d.visitors, trend],
      ["Page views", d.views, d.visitors ? `${(d.views / d.visitors).toFixed(1)} pages per visitor` : "No visits yet"],
      ["Video plays", d.plays, "Clicks into a video"],
      ["Reached out", d.contacts, "People who used the booking form, your email or your phone number"],
    ].map(([t, n, s]) => `<div><dt>${t}</dt><dd>${num(n)}</dd><small>${s}</small></div>`).join("");
    chart(d.daily || []);
    rank("videos", d.videos.map(v => [v.name, v.people, `played ${num(v.n)}×`]), "No plays yet in this period.");
    const names = { book: "Wrote a booking email with the form", email: "Clicked your email", phone: "Clicked your phone number", instagram: "Went to your Instagram" };
    rank("actions", Object.keys(names).filter(k => a[k]).map(k => [names[k], a[k]]).sort((x, y) => y[1] - x[1]), "Nobody yet in this period.");
    rank("sources", d.sources.map(s => [source(s.name), s.people]), "No visitors yet in this period.");
    rank("pages", d.pages.map(p => [page(p.name), p.people, `opened ${num(p.n)}×`]), "No visitors yet in this period.");
  }

  const PAGES = { "/": "Home page", "/contact.html": "Booking page", "/fr/": "Home page (French)", "/fr/contact.html": "Booking page (French)" };
  const page = p => PAGES[p] || p;
  const SOURCES = [[/instagram/, "Instagram"], [/google/, "Google"], [/facebook|^fb/, "Facebook"], [/bing/, "Bing"], [/duckduckgo/, "DuckDuckGo"], [/^t\.co$|twitter|^x\.com/, "X (Twitter)"], [/tiktok/, "TikTok"], [/linkedin/, "LinkedIn"], [/youtube/, "YouTube"]];
  const source = s => (s ? SOURCES.find(([re]) => re.test(s))?.[1] || s : "Straight to the site (typed it, a text or an app)");

  function rank(id, rows, empty) {
    const max = Math.max(1, ...rows.map(r => r[1]));
    $(id).innerHTML = rows.length
      ? rows.map(([name, n, extra]) => `<li><span>${esc(name)}</span><b>${people(n)}${extra ? ` <small>${extra}</small>` : ""}</b><i style="--w:${(100 * n) / max}%"></i></li>`).join("")
      : `<li class="empty">${empty}</li>`;
  }

  function chart(all) {
    // a year of days is too thin to read, so 90 days and up are grouped by week
    const weekly = all.length > 60;
    let bars = all.map(x => ({ label: day(x.day), tip: day(x.day, { weekday: "short", month: "short", day: "numeric" }), visitors: x.visitors, views: x.views }));
    if (weekly) {
      bars = [];
      for (let end = all.length; end > 0; end -= 7) {
        const w = all.slice(Math.max(0, end - 7), end);
        bars.unshift({ label: day(w[0].day), tip: `Week of ${day(w[0].day)}`, visitors: w.reduce((s, x) => s + x.visitors, 0), views: w.reduce((s, x) => s + x.views, 0) });
      }
    }
    $("chart").previousElementSibling.textContent = weekly ? "Visitors per week" : "Visitors per day";
    const top = Math.max(2, ...bars.map(b => b.visitors));
    const raw = top / 2, mag = 10 ** Math.floor(Math.log10(raw));
    const step = Math.max(1, [1, 2, 5, 10].map(m => m * mag).find(m => m >= raw)), max = step * 2;
    const every = Math.ceil(bars.length / (innerWidth < 760 ? 3 : 6));
    const last = bars.length - 1;
    $("chart").innerHTML = `<div class="plot" role="img" aria-label="Visitors over time, highest ${num(top)}. The same numbers are in the table below.">
      ${bars.map((b, i) => `<div class="col${i === 0 ? " first" : i === last ? " last" : ""}" data-i="${i}">${b.visitors ? `<i style="height:${(100 * b.visitors) / max}%"></i>` : ""}${i === last || (i % every === 0 && last - i >= every / 1.5) ? `<b>${esc(b.label)}</b>` : ""}</div>`).join("")}
      </div>`;
    const plot = $("chart").firstElementChild;
    [step, max].forEach(v => {
      const l = document.createElement("div");
      l.className = "line"; l.style.bottom = (100 * v) / max + "%"; l.innerHTML = `<span>${num(v)}</span>`;
      $("chart").firstElementChild.prepend(l);
    });
    const tip = document.createElement("div");
    tip.className = "tip"; tip.hidden = true; plot.append(tip);
    const point = e => {
      const c = e.target.closest(".col");
      if (!c) return;
      const b = bars[c.dataset.i];
      tip.innerHTML = `<strong>${num(b.visitors)} ${b.visitors === 1 ? "visitor" : "visitors"}</strong> · ${num(b.views)} page ${b.views === 1 ? "view" : "views"}<br>${esc(b.tip)}`;
      tip.hidden = false;
      const half = tip.offsetWidth / 2;
      tip.style.left = Math.min(plot.clientWidth - half, Math.max(half - 34, c.offsetLeft + c.offsetWidth / 2)) + "px";
    };
    plot.addEventListener("pointerover", point);
    plot.addEventListener("pointerdown", point);
    plot.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") tip.hidden = true; });
    $("table").innerHTML = `<thead><tr><th>${weekly ? "Week of" : "Day"}</th><th>Visitors</th><th>Page views</th></tr></thead><tbody>${bars.slice().reverse().map(b => `<tr><td>${esc(b.label)}</td><td>${num(b.visitors)}</td><td>${num(b.views)}</td></tr>`).join("")}</tbody>`;
  }

  async function signOut() {
    ask++;
    await db.auth.signOut({ scope: "local" });
    $("signOut").hidden = true;
    ["tiles", "chart", "table", "videos", "actions", "sources", "pages"].forEach(id => ($(id).innerHTML = ""));
    $("login").reset(); $("loginError").textContent = "";
    show("login");
  }

  $("login").addEventListener("submit", async e => {
    e.preventDefault();
    const f = e.currentTarget, b = f.querySelector("button");
    b.disabled = true; $("loginError").textContent = "";
    const { data, error } = await db.auth.signInWithPassword({ email: f.email.value.trim(), password: f.password.value });
    b.disabled = false;
    if (error) {
      $("loginError").textContent = error.status === 400 ? "That email and password don't match." : error.status === 429 ? "Too many tries. Wait a few minutes." : OFFLINE;
      return;
    }
    email = data.user.email; f.password.value = "";
    await load();
  });
  $("signOut").addEventListener("click", signOut);
  document.querySelector(".range").addEventListener("click", e => {
    const b = e.target.closest("[data-days]");
    if (b) { days = +b.dataset.days; load(); }
  });
  $("newPass").addEventListener("submit", async e => {
    e.preventDefault();
    const f = e.currentTarget, msg = $("passMsg"), b = f.querySelector("button");
    b.disabled = true; msg.textContent = "Saving…";
    const check = await db.auth.signInWithPassword({ email, password: f.current.value });
    const { error } = check.error ? check : await db.auth.updateUser({ password: f.password.value, current_password: f.current.value });
    b.disabled = false;
    if (check.error) msg.textContent = check.error.status === 400 ? "The current password isn't right." : OFFLINE;
    else if (error) msg.textContent = "Couldn't save it: " + error.message;
    else { f.reset(); msg.textContent = "Saved. Use the new password next time."; }
  });

  const { data } = await db.auth.getSession();
  if (!data.session) return show("login");
  email = data.session.user.email;
  load();
})();
