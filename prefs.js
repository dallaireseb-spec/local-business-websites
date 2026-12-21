/* Light / dark, language and effects, all in one menu in the top bar.
   Loaded in <head> so the right colours are there before the page draws. Choices are kept in this
   browser. Effects = snow, fade-ins and other motion; they start off for anyone whose device asks
   for less motion. */
(() => {
  const root = document.documentElement;
  const FR = root.lang.startsWith("fr");
  const T = (en, fr) => (FR ? fr : en);
  const load = k => { try { return localStorage.getItem("jack-" + k); } catch { return null; } };
  const save = (k, v) => { try { localStorage.setItem("jack-" + k, v); } catch { /* private mode */ } };
  const lightDevice = matchMedia("(prefers-color-scheme: light)");
  const lessMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let theme = load("theme") || "dark"; // light, dark or auto (match the device)
  let fx = load("fx");
  const fxOn = () => (fx ? fx === "on" : !lessMotion.matches);
  let sync = () => {};

  function apply() {
    const light = theme === "light" || (theme === "auto" && lightDevice.matches);
    root.dataset.theme = light ? "light" : "dark";
    root.classList.toggle("no-fx", !fxOn());
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", light ? "#faf7f0" : "#0e0e10");
    sync();
    dispatchEvent(new Event("prefs"));
  }
  lightDevice.addEventListener?.("change", apply);
  lessMotion.addEventListener?.("change", apply);
  addEventListener("storage", e => { // changed in another tab
    if (e.key === "jack-theme") theme = e.newValue || "dark";
    else if (e.key === "jack-fx") fx = e.newValue;
    else return;
    apply();
  });
  apply();

  const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const SUN = icon('<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>');
  const MOON = icon('<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>');
  const DEVICE = icon('<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8"/>');

  document.addEventListener("DOMContentLoaded", () => {
    const link = document.querySelector(".bar-nav .lang");
    if (!link) return;
    const box = document.createElement("div");
    box.className = "prefs";
    box.innerHTML = `
      <button type="button" class="prefs-btn" aria-expanded="false" aria-controls="prefsMenu" aria-label="${T("Display, language and effects", "Affichage, langue et effets")}">
        <span class="when-light">${SUN}</span><span class="when-dark">${MOON}</span><b aria-hidden="true">${T("EN", "FR")}</b></button>
      <div class="prefs-menu" id="prefsMenu" hidden>
        <div class="prefs-modes" role="group" aria-label="${T("Light or dark", "Clair ou sombre")}">
          <button type="button" data-mode="light">${SUN}${T("Light", "Clair")}</button>
          <button type="button" data-mode="dark">${MOON}${T("Dark", "Sombre")}</button>
          <button type="button" data-mode="auto">${DEVICE}Auto</button>
        </div>
        <button type="button" class="prefs-row" role="switch" data-fx><span>${T("Effects", "Effets")}<small>${T("Snow and motion", "Neige et animations")}</small></span><i class="prefs-switch" aria-hidden="true"></i></button>
      </div>`;
    link.before(box);
    const btn = box.querySelector(".prefs-btn"), menu = box.querySelector(".prefs-menu"), sw = box.querySelector("[data-fx]");
    link.removeAttribute("aria-label");
    link.className = "prefs-row lang";
    link.innerHTML = `<span>${T("Français", "English")}</span><span aria-hidden="true">→</span>`;
    menu.append(link);

    sync = () => {
      box.querySelectorAll("[data-mode]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.mode === theme)));
      sw.setAttribute("aria-checked", String(fxOn()));
    };
    sync();
    const open = on => { menu.hidden = !on; btn.setAttribute("aria-expanded", String(on)); };
    btn.addEventListener("click", () => open(menu.hidden));
    menu.addEventListener("click", e => {
      const mode = e.target.closest("[data-mode]");
      if (mode) { theme = mode.dataset.mode; save("theme", theme); apply(); }
      else if (e.target.closest("[data-fx]")) { fx = fxOn() ? "off" : "on"; save("fx", fx); apply(); }
    });
    document.addEventListener("click", e => { if (!box.contains(e.target)) open(false); });
    addEventListener("blur", () => open(false)); // tapping a video doesn't send the page a click
    box.addEventListener("focusout", e => { if (e.relatedTarget && !box.contains(e.relatedTarget)) open(false); });
    box.addEventListener("keydown", e => { if (e.key === "Escape" && !menu.hidden) { open(false); btn.focus(); } });
  });
})();
