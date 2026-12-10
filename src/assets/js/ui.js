/* Small page widgets that are not motion: services rail controls, guide filters, FAQ deep links. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const rtl = () => document.documentElement.dir === "rtl";

/* services rail: arrow buttons + keyboard */
const rail = $("#rail");
if (rail) {
  const step = (dir) => { const c = rail.querySelector(".card"); const w = c ? c.offsetWidth + 18 : 320; rail.scrollBy({ left: dir * w * (rtl() ? -1 : 1), behavior: still ? "auto" : "smooth" }); };
  $("#prev")?.addEventListener("click", () => step(-1));
  $("#next")?.addEventListener("click", () => step(1));
  rail.addEventListener("keydown", (e) => {
    if (e.target !== rail) return;
    if (e.key === "ArrowRight") { e.preventDefault(); step(rtl() ? -1 : 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); step(rtl() ? 1 : -1); }
  });
}

/* guides hub: filter by topic */
const filters = $(".filters");
if (filters) {
  const cards = $$("[data-topic]");
  filters.hidden = false;
  filters.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-f]");
    if (!b) return;
    $$("button", filters).forEach((x) => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
    const f = b.dataset.f;
    cards.forEach((c) => (c.hidden = f !== "all" && c.dataset.topic !== f));
    const live = $("#filter-live");
    if (live) live.textContent = cards.filter((c) => !c.hidden).length + "";
  });
}

/* open an FAQ item when its anchor is targeted */
function openHash() {
  const id = decodeURIComponent(location.hash.slice(1));
  const t = id && document.getElementById(id);
  if (t && t.tagName === "DETAILS") t.open = true;
}
addEventListener("hashchange", openHash);
openHash();
