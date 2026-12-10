// Screenshot pages with the system Edge/Chrome via playwright-core.
// node scripts/shots.mjs --base http://localhost:8081 --out ./shots --widths 1440,768,390 --paths /ar/,/en/ [--full] [--reduce] [--wait 3500]
// Also reports horizontal overflow and console errors for every page.
import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";

const args = Object.fromEntries(process.argv.slice(2).join(" ").split("--").filter(Boolean).map((a) => { const [k, ...v] = a.trim().split(" "); return [k, v.join(" ") || true]; }));
const base = args.base || "http://localhost:8081";
const out = path.resolve(args.out || "shots");
const widths = String(args.widths || "1440,768,390").split(",").map(Number);
const paths = String(args.paths || "/ar/,/en/").split(",");
const wait = +(args.wait || 600);
const heights = { 1440: 900, 1024: 768, 768: 1024, 390: 844, 360: 740 };
const exe = [process.env.CHROME_PATH, "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe"].find((p) => p && fs.existsSync(p));

fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: exe });
let problems = 0;
for (const w of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: heights[w] || 900 }, reducedMotion: args.reduce ? "reduce" : "no-preference", deviceScaleFactor: 1, hasTouch: w < 800, isMobile: w < 800 });
  for (const p of paths) {
    const page = await ctx.newPage();
    const errors = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.goto(base + p, { waitUntil: "networkidle" }).catch((e) => errors.push(String(e)));
    await page.waitForTimeout(wait);
    if (args.scroll) { await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } window.scrollTo(0, 0); }); await page.waitForTimeout(800); }
    const over = await page.evaluate(() => {
      const W = document.documentElement.clientWidth;
      const bad = [...document.querySelectorAll("body *")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > W + 1 || r.left < -1) && !e.closest(".layer,.mq,.rail,.hero,.ihero,.drawer,.mm-panel,.vh,.skip,.word,.langs,.grain,.curtain,.loader"); }).slice(0, 5).map((e) => e.tagName.toLowerCase() + "." + [...e.classList].join("."));
      return { sw: document.documentElement.scrollWidth, W, bad };
    });
    const name = `${p.replace(/\//g, "_").replace(/^_|_$/g, "") || "root"}-${w}.png`;
    await page.screenshot({ path: path.join(out, name), fullPage: !!args.full });
    const flag = over.sw > over.W || over.bad.length || errors.length;
    if (flag) problems++;
    console.log(`${flag ? "!!" : "ok"} ${w} ${p}${over.sw > over.W ? ` overflow ${over.sw}>${over.W}` : ""}${over.bad.length ? " wide:" + over.bad.join(",") : ""}${errors.length ? " errors:" + errors.join(" | ").slice(0, 300) : ""}`);
    await page.close();
  }
  await ctx.close();
}
await browser.close();
console.log(problems ? `${problems} page(s) need attention` : "all clear");
