/* Builds the procedural details of the harbour scene: stars, town, port and moon reflection.
   The seeded sequence is identical to the original page, so the home town renders the same every time.
   Inner pages pass a shorter, lower town through data attributes on [data-scene]. */
const NS = "http://www.w3.org/2000/svg";

function el(tag, attrs, parent) {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  parent.appendChild(n);
  return n;
}

export function buildScene(root) {
  if (root.dataset.built) return;
  root.dataset.built = "1";
  const d = root.dataset;
  const num = (k, def) => (d[k] !== undefined ? +d[k] : def);
  let seed = num("seed", 7);
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  /* stars */
  const stars = root.querySelector("[data-stars]");
  const starCount = num("nstars", 150), starH = num("starH", 480), W = num("w", 1600);
  if (stars) for (let i = 0; i < starCount; i++) el("circle", { cx: (rnd() * W).toFixed(1), cy: (rnd() * starH).toFixed(1), r: (rnd() * 1.5 + 0.3).toFixed(2), opacity: (rnd() * 0.7 + 0.2).toFixed(2) }, stars);

  /* town */
  const town = root.querySelector("[data-town]");
  if (town) {
    const BASE = num("base", 702), HMIN = num("hmin", 70), HR = num("hrange", 150), K = num("k", 1);
    let x = -20;
    while (x < 1000) {
      const w = 60 + rnd() * 90, h = HMIN + rnd() * HR, y = BASE - h;
      el("rect", { x, y, width: w, height: h, fill: rnd() > 0.5 ? "#0d2646" : "#0b2140" }, town);
      el("rect", { x, y, width: w, height: 4, fill: "#3d6aa6", opacity: 0.55 }, town);
      el("rect", { x: x + w - 10, y, width: 10, height: h, fill: "#071830", opacity: 0.8 }, town);
      const cols = Math.max(1, Math.floor(w / 34)), rows = Math.max(1, Math.floor(h / 48));
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        if (rnd() < 0.45) continue;
        const wx = x + 10 + (c * (w - 20)) / cols, wy = y + 16 + r * 44, lit = rnd() < 0.7;
        el("rect", { x: wx.toFixed(1), y: wy.toFixed(1), width: 14, height: 20, rx: 2, fill: lit ? "#ffc66d" : "#183559", opacity: lit ? (0.55 + rnd() * 0.45).toFixed(2) : 1 }, town);
        if (lit) el("rect", { x: (wx - 2).toFixed(1), y: (wy + 20).toFixed(1), width: 18, height: 3, fill: "#5b3a22" }, town);
      }
      if (rnd() < 0.35) el("rect", { x: x + w * 0.3, y: y - 14, width: w * 0.4, height: 14, fill: "#0d2646" }, town);
      x += w - 4;
    }
    /* minaret */
    const mh = 330 * K;
    el("rect", { x: 640, y: BASE - mh, width: 30, height: mh, fill: "#0e2849" }, town);
    el("rect", { x: 632, y: BASE - mh + 70 * K, width: 46, height: 10, fill: "#14345e" }, town);
    el("path", { d: `M640 ${BASE - mh} Q655 ${BASE - mh - 50 * K} 670 ${BASE - mh}Z`, fill: "#0e2849" }, town);
    el("circle", { cx: 655, cy: BASE - mh + 38 * K, r: 5, fill: "#ffc66d" }, town);
    /* port: containers and cranes */
    const cc = ["#8c3b33", "#2a5a8c", "#a1772d", "#3c6e5a", "#6b3f6e"];
    for (let i = 0; i < 26; i++) {
      const cx = 1040 + (i % 13) * 34, cy = BASE - 18 - Math.floor(i / 13) * 18;
      el("rect", { x: cx, y: cy, width: 32, height: 16, fill: cc[Math.floor(rnd() * cc.length)], opacity: 0.55 }, town);
    }
    [[1090, 280], [1300, 320], [1480, 260]].forEach(([cx, h0]) => {
      const h = h0 * K;
      const g = el("g", { stroke: "#11305a", "stroke-width": 7, fill: "none", "stroke-linecap": "round" }, town);
      el("path", { d: `M${cx} ${BASE} V${BASE - h} M${cx + 70} ${BASE} V${BASE - h} M${cx} ${BASE - h * 0.45} H${cx + 70} M${cx - 120} ${BASE - h + 30 * K} H${cx + 150} M${cx + 35} ${BASE - h - 50 * K} L${cx - 120} ${BASE - h + 30 * K} M${cx + 35} ${BASE - h - 50 * K} L${cx + 150} ${BASE - h + 30 * K} M${cx + 35} ${BASE - h - 50 * K} V${BASE - h}` }, g);
      el("circle", { cx: cx + 35, cy: BASE - h - 54 * K, r: 5, fill: "#ff6f59" }, town);
    });
    el("rect", { x: -20, y: BASE - 2, width: 1640, height: 8, fill: "#061630" }, town);
  }

  /* moon reflection */
  const refl = root.querySelector("[data-refl]");
  if (refl) {
    const mx = num("moonx", 1170), ry = num("reflY", 712);
    for (let i = 0; i < 14; i++) {
      const w = 150 - i * 9 + rnd() * 30;
      el("rect", { x: (mx - w / 2 + (rnd() - 0.5) * 30).toFixed(1), y: ry + i * 12, width: w.toFixed(1), height: 3, rx: 1.5, opacity: (0.75 - i * 0.045).toFixed(2) }, refl);
    }
  }
}

document.querySelectorAll("[data-scene]").forEach(buildScene);
