(() => {
  /* SENDING: GitHub Pages can't receive forms, so the message is handed to the visitor's
     email app, already filled in, and shown ready to copy in case no app opens. */
  const FR = document.documentElement.lang.startsWith("fr");
  const TO = "jack@wrkflws.ca";
  const form = document.getElementById("form");
  const error = document.getElementById("formError");
  const sent = document.getElementById("sent");
  const sentText = document.getElementById("sentText");


  form.addEventListener("submit", e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    const missing = [...form.querySelectorAll("[required]")].filter(f => f.type === "radio" ? !d[f.name] : !f.value.trim());
    form.querySelectorAll(".field").forEach(f => f.classList.remove("bad"));
    if (missing.length) {
      missing.forEach(f => f.closest(".field").classList.add("bad"));
      error.textContent = FR ? "Il manque quelques réponses, encadrées en rouge." : "A few answers are missing, marked in red.";
      missing[0].focus();
      return;
    }
    error.textContent = "";

    // the answers become a ready-to-send message
    const when = d.when.trim(), more = d.message.trim();
    const subject = FR ? `Tournage : ${d.kind} (${d.trade})` : `Shoot: ${d.kind} (${d.trade})`;
    const body = [
      FR ? "Salut Jack," : "Hi Jack,", "",
      `${FR ? "Chantier :" : "Job:"} ${d.trade}`,
      `${FR ? "Vidéo :" : "Video:"} ${d.kind}`,
      when && `${FR ? "Sur le chantier :" : "On site:"} ${when}`,
      more && `\n${more}`, "",
      d.name.trim(), d.reply.trim(),
    ].filter((l, i, all) => l || (l === "" && all[i - 1] !== "")).join("\n");
    sentText.textContent = `${FR ? "À :" : "To:"} ${TO}\n${FR ? "Objet :" : "Subject:"} ${subject}\n\n${body}`;

    location.href = `mailto:${TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.track?.("book");
    form.hidden = true;
    sent.hidden = false;
  });

  // clear a box's red border as soon as it's filled in
  form.addEventListener("input", e => {
    const field = e.target.closest(".field");
    if (field && (e.target.type === "radio" || e.target.value.trim())) field.classList.remove("bad");
    if (!form.querySelector(".field.bad")) error.textContent = "";
  });

  document.getElementById("copyMsg").addEventListener("click", e => {
    const b = e.currentTarget;
    (navigator.clipboard?.writeText(sentText.textContent) ?? Promise.reject())
      .then(() => { b.textContent = (FR ? "Copié" : "Copied"); setTimeout(() => (b.textContent = (FR ? "Copier le message" : "Copy message")), 2000); })
      .catch(() => {
        const r = document.createRange(); r.selectNodeContents(sentText);
        const s = getSelection(); s.removeAllRanges(); s.addRange(r);
        b.textContent = (FR ? "Sélectionné, faites Ctrl+C" : "Selected, press Ctrl+C");
      });
  });
  document.getElementById("editMsg").addEventListener("click", () => {
    sent.hidden = true;
    form.hidden = false;
  });

  document.getElementById("year").textContent = new Date().getFullYear();

  // once the page scrolls, the top bar gets a solid backing so text doesn't show through it
  const bar = document.querySelector(".bar");
  const shade = () => bar.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", shade, { passive: true }); shade();
})();
