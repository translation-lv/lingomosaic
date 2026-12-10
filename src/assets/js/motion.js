/* Motion layer. Everything here is progressive: without this file every element is visible and every link works.
   Under prefers-reduced-motion nothing moves: no loader, no Lenis, no parallax, content shown at once. */
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const root = document.documentElement;
const isRTL = () => root.dir === "rtl";
const ss = { get: (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) {} } };

if (!still) root.classList.add("mo");

/* ---------- masked word headings ---------- */
function split(el) {
  if (!el || el.dataset.split || el.children.length) return;
  el.dataset.split = 1;
  const words = el.textContent.trim().split(/\s+/);
  el.innerHTML = words.map((w, i) => `<span class="hw"><span style="transition-delay:${(i * 0.07).toFixed(2)}s">${w.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c])}</span></span>`).join(" ");
}
if (!still) {
  split($(".hero h1"));
  split($(".ihero h1"));
  $$(".band h2,.langs h2,.final h2").forEach((h) => { split(h); h.dataset.rv = "h"; });
}

/* ---------- scroll reveals ---------- */
if (!still) {
  $$(".band .sh .lead,.band>.wrap>.lead,.final .lead,.final .cta-row,.contact-line,.lnames,.langs .btn,.clients>p,.stage-wrap,.svc-head .arrows,.feature,.notice,.cta-box,.sumbox,.sample .sdoc-wrap,.panel:not(.grid>.panel),.gbadge").forEach((e) => { if (!e.closest(".stg")) e.dataset.rv = ""; });
  $$("#logos,#rail,.times,.why,.band .grid,.psteps,.faq,.pay:not(.mini),.callouts,.ptable,.flow,.ticks.cols").forEach((e) => { if (!e.closest(".stg")) { e.classList.add("stg"); e.dataset.rv = "s"; } });
  const rvIO = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); rvIO.unobserve(e.target); } }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  $$("[data-rv]").forEach((e) => rvIO.observe(e));
}

/* ---------- living scene details ---------- */
if (!still) {
  $$("[data-stars] circle").forEach((c, i) => { if (i % 4 === 0) { c.classList.add("tw"); c.style.animationDelay = -(i * 37 % 300) / 100 + "s"; c.style.animationDuration = 2 + (i % 5) * 0.6 + "s"; } });
  $$("[data-refl] rect").forEach((r, i) => { r.classList.add("shim"); r.style.animationDelay = -i * 0.37 + "s"; r.style.animationDuration = 2.2 + (i % 4) * 0.5 + "s"; });
  $$('[data-town] rect[fill="#ffc66d"]').forEach((w, i) => { if (i % 9 === 3) { w.classList.add("flick"); w.style.animationDelay = -i * 0.71 + "s"; w.style.animationDuration = 6 + (i % 5) + "s"; } });
  $$('[data-town] circle[fill="#ff6f59"]').forEach((c, i) => { c.classList.add("blink"); c.style.animationDelay = -i * 0.6 + "s"; });
}

/* ---------- giant word: sit its base just behind the rooftops ---------- */
const hero = $("#hero"), word = $("#word");
function placeWord() {
  if (!hero || !word) return;
  const W = hero.clientWidth, H = hero.clientHeight, s = Math.max(W / 1600, H / 900) * 1.03, BASE = 702;
  const bottom = (900 - BASE) * s + (W < 700 ? 170 : 24) * s;
  const copy = $(".hero-copy").getBoundingClientRect();
  const top = copy.bottom - hero.getBoundingClientRect().top + 22;
  const size = Math.max(90, Math.min(W * 0.27, (H - bottom - top) / 0.8));
  word.style.fontSize = size + "px";
  word.style.bottom = bottom + "px";
}
if (word) { new ResizeObserver(placeWord).observe(hero); placeWord(); document.fonts?.ready.then(placeWord); }

/* ---------- loader, then entrance ---------- */
const loader = $("#loader"), bar = $("#ldBar"), shade = $("#heroShade");
let started = false, heroDone = still || !shade;
function start() {
  if (started) return;
  started = true;
  if (shade) shade.classList.add("intro");
  requestAnimationFrame(() => { document.body.classList.add("ready"); if (shade) shade.style.opacity = 0; });
  if (loader) loader.classList.add("out");
  countUp($$(".hero .stat .n"), 900);
  if (shade) setTimeout(() => { shade.classList.remove("intro"); heroDone = true; }, 2100);
  $$(".word span").forEach((s) => s.addEventListener("animationend", () => { s.style.animation = "none"; s.style.opacity = 1; }, { once: true }));
}
if (still) {
  document.body.classList.add("ready");
  if (shade) shade.style.opacity = 0;
  loader?.remove();
} else if (loader && !root.classList.contains("seen")) {
  ss.set("lm-intro", "1");
  const t0 = performance.now();
  const fillBar = () => { const p = Math.min(1, (performance.now() - t0) / 1300); bar.style.transform = `scaleX(${p})`; if (p < 1) requestAnimationFrame(fillBar); };
  fillBar();
  const go = () => setTimeout(start, Math.max(0, 1350 - (performance.now() - t0)));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(go); else addEventListener("load", go);
  setTimeout(start, 3200);
} else {
  loader?.remove();
  requestAnimationFrame(start);
}

/* ---------- count up ---------- */
function countUp(list, delay = 0) {
  list.forEach((n, k) => {
    const raw = n.textContent, num = parseInt(raw.replace(/[^\d]/g, ""), 10), suf = raw.replace(/[\d,]/g, "");
    if (!num || still) return;
    const t0 = performance.now() + delay + k * 150, dur = 1800;
    const step = (now) => { const t = clamp((now - t0) / dur, 0, 1), e = 1 - Math.pow(1 - t, 4); n.textContent = Math.round(num * e).toLocaleString("en") + suf; if (t < 1) requestAnimationFrame(step); };
    n.textContent = "0" + suf;
    requestAnimationFrame(step);
  });
}
if (!still) {
  const cIO = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { countUp([e.target]); cIO.unobserve(e.target); } }), { threshold: 0.6 });
  $$(".stat .n").filter((n) => !n.closest(".hero")).forEach((n) => cIO.observe(n));
}

/* ---------- smooth scrolling ---------- */
let lenis = null;
if (!still && window.Lenis && fine) {
  lenis = new window.Lenis({ duration: 1.25, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
  window.__lenis = lenis;
  $$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
    const id = a.getAttribute("href");
    const t = id.length > 1 ? document.getElementById(id.slice(1)) : null;
    if (id === "#top" || t) { e.preventDefault(); lenis.scrollTo(id === "#top" ? 0 : t, { offset: id === "#top" ? 0 : -86 }); if (t && t.id === "main") t.focus({ preventScroll: true }); }
  }));
}

/* ---------- parallax on the scene layers ---------- */
const scene = $("#hero") || $(".ihero");
const layers = scene ? $$("[data-d]", scene) : [];
let mx = 0, my = 0, sy = 0, tick = false;
function paint() { tick = false; layers.forEach((l) => { const d = +l.dataset.d; l.style.transform = `translate3d(${(-mx * d * 28).toFixed(1)}px,${(-my * d * 14 + sy * (1 - d) * 0.35).toFixed(1)}px,0)`; }); }
const ask = () => { if (!tick) { tick = true; requestAnimationFrame(paint); } };
if (!still && scene) {
  if (fine) scene.addEventListener("pointermove", (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; ask(); });
  addEventListener("scroll", () => { if (scrollY < innerHeight * 1.2) { sy = scrollY; ask(); } }, { passive: true });
}

/* ---------- process steps drive the stage (home) ---------- */
const stage = $("#stage"), bigN = $("#bigN"), steps = $$(".step");
if (stage && steps.length) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { const s = e.target.dataset.s; stage.dataset.s = s; bigN.textContent = "0" + s; steps.forEach((x) => x.classList.toggle("on", x === e.target)); } }), { rootMargin: "-45% 0px -45% 0px" });
  steps.forEach((s) => io.observe(s));
  if (!still && bigN.animate) new MutationObserver(() => {
    bigN.animate([{ transform: "translateY(40%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 700, easing: "cubic-bezier(.16,1,.3,1)" });
  }).observe(stage, { attributes: true, attributeFilter: ["data-s"] });
}

/* ---------- scroll-driven effects in one loop ---------- */
const copy = $(".hero-copy"), wordSpans = $$(".word span"), prog = $(".progress");
const stepsEl = $(".steps"), pfill = $("#pfill"), fmoon = $(".final .moon"), final = $(".final");
const readProg = $(".read-prog"), article = $(".prose[data-article]");
const mqs = $$(".mq");
let mqX = mqs.map(() => 0), lastY = scrollY, vel = 0;
if (!still) mqs.forEach((m) => (m.style.animation = "none"));
function frame(time) {
  if (lenis) lenis.raf(time);
  const y = scrollY, H = innerHeight, max = document.documentElement.scrollHeight - H;
  const dy = y - lastY;
  lastY = y;
  vel += (dy - vel) * 0.12;
  if (prog) prog.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  if (readProg && article) { const r = article.getBoundingClientRect(); readProg.style.transform = `scaleX(${clamp((H * 0.3 - r.top) / (r.height - H * 0.5), 0, 1).toFixed(4)})`; }
  if (!still) {
    if (copy && hero) {
      const h = clamp(y / hero.offsetHeight, 0, 1);
      copy.style.transform = `translate3d(0,${(-h * 120).toFixed(1)}px,0)`;
      copy.style.opacity = (1 - h * 1.6).toFixed(3);
      if (heroDone && shade) { shade.style.opacity = (h * 0.75).toFixed(3); wordSpans.forEach((s, i) => { s.style.transform = `translate3d(${((i - 2) * h * 80).toFixed(1)}px,${(h * 30 * (i % 2 ? 1 : -1)).toFixed(1)}px,0)`; }); }
    }
    if (stepsEl && pfill) { const r = stepsEl.getBoundingClientRect(); pfill.style.transform = `scaleY(${clamp((H * 0.5 - r.top) / r.height, 0, 1).toFixed(3)})`; }
    if (final && fmoon) { const r = final.getBoundingClientRect(); if (r.top < H * 1.2) { const f = clamp(1 - r.top / H, 0, 1.4); fmoon.style.transform = `translate3d(0,${((1 - f) * 90).toFixed(1)}px,0) scale(${(0.85 + f * 0.15).toFixed(3)})`; } }
    mqs.forEach((m, i) => {
      const half = m.scrollWidth / 2 || 1, dir = i ? 1 : -1;
      mqX[i] += dir * (0.45 + Math.min(Math.abs(vel) * 0.35, 14));
      if (mqX[i] <= -half) mqX[i] += half;
      if (mqX[i] > 0) mqX[i] -= half;
      m.style.transform = `translate3d(${mqX[i].toFixed(1)}px,0,0) skewX(${clamp(-vel * 0.25, -10, 10).toFixed(2)}deg)`;
    });
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* ---------- magnetic buttons, tilting cards, stage ---------- */
if (fine && !still) {
  $$(".btn,.arrows button,.fab").forEach((b) => {
    b.addEventListener("pointermove", (e) => { const r = b.getBoundingClientRect(); const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; b.style.transition = "transform .2s ease-out"; b.style.transform = `translate(${(x * 0.22).toFixed(1)}px,${(y * 0.32).toFixed(1)}px)`; });
    b.addEventListener("pointerleave", () => { b.style.transition = "transform .6s cubic-bezier(.16,1,.3,1)"; b.style.transform = ""; });
  });
  document.addEventListener("pointermove", (e) => {
    const c = e.target.closest?.(".card");
    if (!c || c.closest(".rail.drag")) return;
    const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    c.classList.add("tilting");
    c.style.setProperty("--mx", px * 100 + "%");
    c.style.setProperty("--my", py * 100 + "%");
    c.style.transform = `translateY(-6px) rotateX(${((0.5 - py) * 10).toFixed(2)}deg) rotateY(${((px - 0.5) * 12).toFixed(2)}deg)`;
  });
  document.addEventListener("pointerout", (e) => { const c = e.target.closest?.(".card"); if (c && !c.contains(e.relatedTarget)) { c.classList.remove("tilting"); c.style.transform = ""; } });
  const rail = $("#rail");
  if (rail) {
    let down = false, sx = 0, sl = 0, moved = 0;
    rail.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; down = true; moved = 0; sx = e.clientX; sl = rail.scrollLeft; });
    addEventListener("pointermove", (e) => { if (!down) return; const d = e.clientX - sx; moved = Math.max(moved, Math.abs(d)); if (moved > 6) { rail.classList.add("drag"); rail.scrollLeft = sl - d; } });
    addEventListener("pointerup", () => { if (!down) return; down = false; setTimeout(() => rail.classList.remove("drag"), 0); });
  }
  if (stage) {
    stage.parentElement.addEventListener("pointermove", (e) => { const r = stage.getBoundingClientRect(); const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5; stage.style.transform = `perspective(1000px) rotateX(${(-py * 8).toFixed(2)}deg) rotateY(${(px * 10).toFixed(2)}deg)`; });
    stage.parentElement.addEventListener("pointerleave", () => (stage.style.transform = ""));
  }
}

/* ---------- table of contents highlighting (guides) ---------- */
const tocLinks = $$(".toc a");
if (tocLinks.length) {
  const map = new Map(tocLinks.map((a) => [a.getAttribute("href").slice(1), a]));
  const tIO = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { tocLinks.forEach((a) => a.classList.remove("on")); map.get(e.target.id)?.classList.add("on"); } }), { rootMargin: "-20% 0px -70% 0px" });
  $$(".prose h2[id]").forEach((h) => tIO.observe(h));
}

/* ---------- page transitions ----------
   Browsers with cross-document View Transitions get the CSS version (motion.css).
   Others get a navy curtain that wipes up before navigating and wipes down on arrival. */
const curtain = $(".curtain");
const vt = "CSSViewTransitionRule" in window;
if (curtain) {
  if (root.classList.contains("curtain-in")) {
    requestAnimationFrame(() => requestAnimationFrame(() => { curtain.classList.add("leave"); root.classList.remove("curtain-in"); setTimeout(() => curtain.classList.remove("leave"), 800); }));
  }
  addEventListener("pageshow", (e) => { if (e.persisted) curtain.classList.remove("cover", "leave"); });
  if (!still && !vt) {
    document.addEventListener("click", (e) => {
      const a = e.target.closest("a[href]");
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if ((a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const href = a.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || /\.(pdf|png|jpe?g|webp|xml|txt|zip)$/i.test(url.pathname)) return;
      if (url.pathname === location.pathname && url.search === location.search) return;
      e.preventDefault();
      ss.set("lm-curtain", "1");
      curtain.classList.add("cover");
      setTimeout(() => (location.href = url.href), 480);
    });
  }
}

export { split, isRTL };
