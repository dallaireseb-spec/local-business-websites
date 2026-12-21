/* The gift opening: only shows on index.html?gift. Change the words here. */
(() => {
  const TO = "Jack";
  const FROM = "your buddy";
  const TITLE = "Merry Christmas, Jack";
  const MESSAGE = "You spend all year telling other people's stories. This one's yours.";

  const root = document.documentElement;
  if (!root.classList.contains("gift")) return;
  const box = document.createElement("div");
  box.className = "present";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-label", TITLE);
  box.innerHTML = `
    <div class="wrap-half wrap-left"></div><div class="wrap-half wrap-right"></div>
    <div class="ribbon"></div>
    <button class="gift-tag" type="button"><span>To: ${TO}</span><span>From: ${FROM}</span><b>Open it</b></button>
    <div class="gift-card" hidden><h2>${TITLE}</h2><p>${MESSAGE}</p><button class="btn btn-dark btn-big" type="button">See your site</button></div>`;
  document.body.appendChild(box);
  const page = [...document.body.children].filter(el => el !== box && el.tagName !== "SCRIPT");
  page.forEach(el => (el.inert = true)); // nothing behind the paper can be clicked or tabbed to
  root.classList.add("gift-ready");

  const tag = box.querySelector(".gift-tag"), card = box.querySelector(".gift-card");
  tag.focus({ preventScroll: true });
  tag.addEventListener("click", () => {
    box.classList.add("open");
    card.hidden = false;
    card.querySelector("button").focus({ preventScroll: true });
  });
  card.querySelector("button").addEventListener("click", () => {
    page.forEach(el => (el.inert = false));
    root.classList.remove("gift", "gift-ready");
    box.classList.add("gone");
    history.replaceState(null, "", location.pathname); // a refresh shows the normal site
    setTimeout(() => box.remove(), 900);
  });
})();
