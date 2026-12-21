/* Phone and email links, on every page.
   On a phone, tel: opens the dialer and mailto: opens the mail app, as usual.
   On a computer those often do nothing (no phone, or no default mail app because people use
   Gmail or Outlook in the browser). So every click also copies the address or number and shows
   a small note, with one-click links to write the email in Gmail or Outlook on the web. */
(() => {
  const FR = document.documentElement.lang.startsWith("fr");
  const t = (en, fr) => (FR ? fr : en);
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.setAttribute("role", "status");
  document.body.appendChild(toast);
  let timer = 0;
  const show = (html, ms) => {
    toast.innerHTML = html;
    toast.classList.add("show");
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove("show"), ms);
  };
  toast.addEventListener("mouseenter", () => clearTimeout(timer));
  toast.addEventListener("mouseleave", () => { timer = setTimeout(() => toast.classList.remove("show"), 2000); });
  const copy = text => navigator.clipboard?.writeText(text) ?? Promise.reject();
  const isPhone = matchMedia("(pointer: coarse)").matches && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

  document.querySelectorAll('a[href^="mailto:"]').forEach(a => {
    a.addEventListener("click", () => {
      const addr = a.getAttribute("href").slice(7).split("?")[0];
      if (isPhone) return; // the phone's mail app handles it
      const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(addr)}`;
      const outlook = `https://outlook.live.com/mail/0/deeplink/compose?to=${encodeURIComponent(addr)}`;
      const links = `<span class="toast-links">${t("Write in", "Écrire dans")} <a href="${gmail}" target="_blank" rel="noopener">Gmail</a> · <a href="${outlook}" target="_blank" rel="noopener">Outlook</a></span>`;
      copy(addr)
        .then(() => show(`${t("Email copied:", "Courriel copié :")} <b>${addr}</b>${links}`, 6000))
        .catch(() => show(`${t("Email Jack at", "Écrivez à Jack :")} <b>${addr}</b>${links}`, 6000));
    });
  });

  document.querySelectorAll('a[href^="tel:"]').forEach(a => {
    a.addEventListener("click", e => {
      if (isPhone) return; // the phone dials
      e.preventDefault(); // a computer can't call: copy the number instead
      const num = a.textContent.trim();
      copy(num)
        .then(() => show(`${t("Number copied:", "Numéro copié :")} <b>${num}</b>`, 4000))
        .catch(() => show(`${t("Call or text Jack at", "Appelez ou textez Jack :")} <b>${num}</b>`, 5000));
    });
  });
})();
