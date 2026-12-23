/* Anonymous visit counter for the private stats page (stats.html). No cookies and nothing personal:
   a random id that is replaced every day, the page, which site linked here, and which video or contact link was used.
   Skipped for robots, for browsers that ask not to be tracked, and on any browser an owner signed in on. */
window.JACK_DB = {
  url: "https://whmtevxldfygobkzwjoc.supabase.co",
  key: "sb_publishable_Qs3V8i-iYUyf1_rN3XC_vA_M4zopXbP", // the publishable key: public by design. Never the secret one.
};
(() => {
  const DB = window.JACK_DB, ua = navigator.userAgent;
  const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };
  const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !/[?&]track\b/.test(location.search);
  const off = () => !DB.url || local || navigator.globalPrivacyControl === true || navigator.doNotTrack === "1" ||
    navigator.webdriver || get("jack-notrack") === "1" || / Claude\//.test(ua) || /bot|crawl|spider|slurp|headless|lighthouse/i.test(ua);

  let memory = "";
  function visitor() {
    const day = new Date().toLocaleDateString("en-CA");
    const [d, id] = (get("jack-visit") || memory).split("|");
    if (d === day && id) return id;
    const fresh = crypto.randomUUID();
    memory = day + "|" + fresh;
    set("jack-visit", memory);
    return fresh;
  }
  // links Jack posts can end in ?from=instagram, since apps often hide where a visitor came from
  function source() {
    const from = new URLSearchParams(location.search).get("from");
    if (/^[a-z0-9-]{2,30}$/i.test(from || "")) return from.toLowerCase();
    try {
      const h = new URL(document.referrer).hostname;
      return h === location.hostname ? "same site" : h.replace(/^www\./, "");
    } catch { return null; }
  }
  const seen = new Set();
  window.track = (kind, detail = null) => {
    try {
      const once = kind + "|" + detail; // each thing counts once per page load
      if (off() || seen.has(once)) return;
      seen.add(once);
      const path = location.pathname.replace(/^\/local-business-websites/, "").replace(/index\.html$/, "") || "/";
      fetch(DB.url + "/rest/v1/rpc/track", {
        method: "POST", keepalive: true,
        headers: { apikey: DB.key, "Content-Type": "application/json" },
        body: JSON.stringify({ p_visitor: visitor(), p_kind: kind, p_path: path, p_detail: detail }),
      }).catch(() => {});
    } catch { /* counting must never break the site */ }
  };
  if (document.documentElement.hasAttribute("data-owner")) return; // the stats page itself
  track("view", source());
  document.addEventListener("click", e => {
    const href = e.target.closest?.("a[href]")?.getAttribute("href") || "";
    if (href.startsWith("mailto:")) track("email");
    else if (href.startsWith("tel:")) track("phone");
    else if (href.includes("instagram.com/")) track("instagram");
  });
})();
