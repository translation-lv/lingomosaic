/* Header: mega-menu (hover, click, keyboard), mobile drawer with focus trap, solid + hide-on-scroll. */
const nav = document.getElementById("nav");
const drawer = document.getElementById("drawer");
const menuBtn = document.getElementById("menuBtn");
const root = document.documentElement;
const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;

/* ---------- mega-menu ---------- */
const items = [...document.querySelectorAll(".mm-item.has")];
let closeTimer = 0;

function setOpen(item, open, focusFirst) {
  const btn = item.querySelector(".mm-top");
  item.classList.toggle("open", open);
  btn.setAttribute("aria-expanded", open ? "true" : "false");
  if (open) {
    items.forEach((o) => o !== item && setOpen(o, false));
    nav.classList.add("open-mm");
    if (focusFirst) item.querySelector(".mm-panel a")?.focus();
  } else if (!items.some((o) => o.classList.contains("open"))) {
    nav.classList.remove("open-mm");
  }
}
const closeAll = () => items.forEach((i) => setOpen(i, false));

items.forEach((item) => {
  const btn = item.querySelector(".mm-top");
  const links = () => [...item.querySelectorAll(".mm-panel a")];
  btn.addEventListener("click", () => setOpen(item, !item.classList.contains("open")));
  btn.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); e.stopPropagation(); setOpen(item, true, true); }
  });
  item.addEventListener("keydown", (e) => {
    const ls = links();
    const i = ls.indexOf(document.activeElement);
    if (e.key === "Escape") { setOpen(item, false); btn.focus(); }
    else if (i > -1 && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      ls[(i + (e.key === "ArrowDown" ? 1 : -1) + ls.length) % ls.length].focus();
    } else if (i > -1 && (e.key === "Home" || e.key === "End")) {
      e.preventDefault();
      ls[e.key === "Home" ? 0 : ls.length - 1].focus();
    }
  });
  item.addEventListener("focusout", (e) => { if (!item.contains(e.relatedTarget)) setOpen(item, false); });
  if (fine) {
    item.addEventListener("pointerenter", (e) => { if (e.pointerType !== "mouse") return; clearTimeout(closeTimer); setOpen(item, true); });
    item.addEventListener("pointerleave", (e) => { if (e.pointerType !== "mouse") return; closeTimer = setTimeout(() => setOpen(item, false), 180); });
  }
});
document.addEventListener("click", (e) => { if (!e.target.closest(".mm-item")) closeAll(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeAll(); });

/* ---------- drawer ---------- */
let lastFocus = null;
function focusables() {
  return [...drawer.querySelectorAll("a[href],button,summary,[tabindex]:not([tabindex='-1'])")].filter((n) => n.offsetParent !== null);
}
function openDrawer(open) {
  drawer.classList.toggle("open", open);
  drawer.toggleAttribute("inert", !open);
  drawer.setAttribute("aria-hidden", open ? "false" : "true");
  menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  root.classList.toggle("drawer-open", open);
  document.body.style.overflow = open ? "hidden" : "";
  window.__lenis && (open ? window.__lenis.stop() : window.__lenis.start());
  if (open) {
    lastFocus = document.activeElement;
    requestAnimationFrame(() => drawer.querySelector(".drawer-close")?.focus());
  } else lastFocus?.focus();
}
if (drawer && menuBtn) {
  drawer.setAttribute("inert", "");
  menuBtn.addEventListener("click", () => openDrawer(true));
  drawer.querySelector(".drawer-close")?.addEventListener("click", () => openDrawer(false));
  drawer.addEventListener("click", (e) => { if (e.target.closest("a")) openDrawer(false); });
  drawer.addEventListener("keydown", (e) => {
    if (e.key === "Escape") return openDrawer(false);
    if (e.key !== "Tab") return;
    const f = focusables();
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  matchMedia("(min-width:1101px)").addEventListener("change", (m) => m.matches && drawer.classList.contains("open") && openDrawer(false));
}

/* ---------- solid header + hide on scroll down ---------- */
let lastY = scrollY;
function onScroll() {
  const y = scrollY, dy = y - lastY;
  lastY = y;
  nav.classList.toggle("solid", y > 40 || !document.querySelector(".hero,.ihero"));
  if (Math.abs(dy) > 2 && !drawer?.classList.contains("open") && !nav.classList.contains("open-mm")) {
    nav.classList.toggle("hide", dy > 0 && y > innerHeight * 0.6);
  }
}
addEventListener("scroll", onScroll, { passive: true });
onScroll();
nav.addEventListener("focusin", () => nav.classList.remove("hide"));
