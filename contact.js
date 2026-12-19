(() => {
  /* SENDING
     With FORM_ENDPOINT empty, the form hands the message to the visitor's email app,
     already filled in, and shows it ready to copy as a fallback.
     When the site is hosted: make a free form at https://formspree.io with Jack's
     email, paste its link below (looks like "https://formspree.io/f/abcdwxyz"),
     and the form sends straight to his inbox from the page. */
  const FORM_ENDPOINT = "";
  const TO = "jack@wrkflws.ca";
  const form = document.getElementById("form");
  const error = document.getElementById("formError");
  const sent = document.getElementById("sent");
  const sentText = document.getElementById("sentText");

  const button = form.querySelector("button[type=submit]");
  const done = document.getElementById("done");

  form.addEventListener("submit", async e => {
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

    if (FORM_ENDPOINT) {
      button.disabled = true;
      button.textContent = "Sending…";
      try {
        const res = await fetch(FORM_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ name: d.name, reply: d.reply, _subject: subject, message: d.message }),
        });
        if (!res.ok) throw new Error(res.status);
        form.hidden = true;
        done.hidden = false;
        return;
      } catch {
        // the service is down or blocked: fall through to the email app
      } finally {
        button.disabled = false;
        button.textContent = "Send message";
      }
    }

    location.href = `mailto:${TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    form.hidden = true;
    sent.hidden = false;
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
