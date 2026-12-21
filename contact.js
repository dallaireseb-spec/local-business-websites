(() => {
  /* SENDING: GitHub Pages can't receive forms, so the message is handed to the visitor's
     email app, already filled in, and shown ready to copy in case no app opens. */
  const TO = "jack@wrkflws.ca";
  const form = document.getElementById("form");
  const error = document.getElementById("formError");
  const sent = document.getElementById("sent");
  const sentText = document.getElementById("sentText");


  form.addEventListener("submit", e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    const missing = [...form.querySelectorAll("[required]")].filter(f => !f.value.trim());
    form.querySelectorAll(".field").forEach(f => f.classList.remove("bad"));
    if (missing.length) {
      missing.forEach(f => f.closest(".field").classList.add("bad"));
      error.textContent = "Please fill in every box so Jack can get back to you.";
      missing[0].focus();
      return;
    }
    error.textContent = "";

    const subject = d.subject.trim();
    const body = `${d.message.trim()}\n\n${d.name.trim()}\n${d.reply.trim()}`;
    sentText.textContent = `To: ${TO}\nSubject: ${subject}\n\n${body}`;

    location.href = `mailto:${TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    form.hidden = true;
    sent.hidden = false;
  });

  // clear a box's red border as soon as it's filled in
  form.addEventListener("input", e => {
    const field = e.target.closest(".field");
    if (field && e.target.value.trim()) field.classList.remove("bad");
    if (!form.querySelector(".field.bad")) error.textContent = "";
  });

  document.getElementById("copyMsg").addEventListener("click", e => {
    const b = e.currentTarget;
    (navigator.clipboard?.writeText(sentText.textContent) ?? Promise.reject())
      .then(() => { b.textContent = "Copied"; setTimeout(() => (b.textContent = "Copy message"), 2000); })
      .catch(() => {
        const r = document.createRange(); r.selectNodeContents(sentText);
        const s = getSelection(); s.removeAllRanges(); s.addRange(r);
        b.textContent = "Selected, press Ctrl+C";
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
