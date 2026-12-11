// Generates the 1200x630 Open Graph images, one per section and language, into src/assets/og/.
// Usage: npm run build, serve _site (node scripts/serve.mjs _site 8081), then: npm run og -- --base http://localhost:8081
// Needs a Chromium-based browser. Set CHROME_PATH if it is not at the default Edge location.
import { chromium } from "playwright-core";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > -1 ? process.argv[i + 1] : d; };
const base = arg("base", "http://localhost:8081");
const exe = process.env.CHROME_PATH || "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const out = new URL("../src/assets/og/", import.meta.url);
fs.mkdirSync(fileURLToPath(out), { recursive: true });

const sections = {
  home: { ar: "ترجمة معتمدة في بورتسودان", en: "Certified translation in Port Sudan" },
  services: { ar: "خدمات الترجمة المعتمدة", en: "Certified translation services" },
  documents: { ar: "مستندك، مترجَم ومعتمد", en: "Your document, translated and certified" },
  embassies: { ar: "السفارات والجهات الرسمية", en: "Embassies and authorities" },
  pricing: { ar: "الأسعار وطرق الدفع", en: "Prices and payment" },
  quote: { ar: "اطلب عرض سعر مجاني", en: "Get a free quote" },
  guides: { ar: "أدلة الترجمة والتوثيق", en: "Guides to translation and attestation" },
  about: { ar: "عن لينقو موزاييك", en: "About LingoMosaic" },
  contact: { ar: "تواصل معنا", en: "Contact us" }
};
const tag = { ar: "حيث تلتقي اللغات · ختم وتوقيع · مراجعة لغويَّين", en: "Where Languages Meet · Stamped and signed · Two-linguist review" };
const brand = { ar: "لينقو موزاييك", en: "LingoMosaic" };

// deterministic skyline and stars
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
let stars = "", town = "", lights = "";
for (let i = 0; i < 120; i++) stars += `<circle cx="${(rnd() * 1200).toFixed(1)}" cy="${(rnd() * 380).toFixed(1)}" r="${(rnd() * 1.4 + .3).toFixed(2)}" fill="#fff" opacity="${(rnd() * .6 + .2).toFixed(2)}"/>`;
for (let x = 0; x < 1200;) { const w = 40 + rnd() * 70, h = 30 + rnd() * 70; town += `<rect x="${x.toFixed(0)}" y="${(560 - h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="#0b1a33"/>`;
  for (let k = 0; k < 3; k++) if (rnd() > .45) lights += `<rect x="${(x + 8 + rnd() * (w - 22)).toFixed(0)}" y="${(560 - h + 14 + rnd() * (h - 30)).toFixed(0)}" width="9" height="12" fill="#ffc66d" opacity=".85"/>`;
  x += w + 4; }

const html = (sec, lang) => `<!DOCTYPE html><html lang="${lang}" dir="${lang === "ar" ? "rtl" : "ltr"}"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@600;800&family=Sora:wght@700;800&family=Inter:wght@500&display=block" rel="stylesheet">
<style>*{margin:0;box-sizing:border-box}html,body{width:1200px;height:630px;overflow:hidden;background:#050d1c;color:#eef4ff}
.c{position:relative;width:1200px;height:630px;font-family:${lang === "ar" ? "Cairo" : "Inter"},sans-serif}
svg{position:absolute;inset:0}.t{position:absolute;inset:0;padding:64px 72px;display:flex;flex-direction:column}
.b{display:flex;align-items:center;gap:14px;font:800 30px ${lang === "ar" ? "Cairo" : "Sora"},sans-serif}.b img{width:62px;height:auto}
h1{margin-top:auto;max-width:15ch;font:800 ${lang === "ar" ? 70 : 66}px/1.15 ${lang === "ar" ? "Cairo" : "Sora"},sans-serif;letter-spacing:${lang === "ar" ? 0 : "-.02em"};text-shadow:0 4px 30px rgba(3,10,24,.8)}
p{margin-top:22px;font-size:24px;color:#dbe6f5;text-shadow:0 2px 14px #050d1c,0 0 4px #050d1c}.bar{margin-top:30px;width:120px;height:6px;border-radius:3px;background:linear-gradient(90deg,#2a7bff,#ff6f59)}
</style></head><body><div class="c">
<svg viewBox="0 0 1200 630" preserveAspectRatio="none"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#061430"/><stop offset=".7" stop-color="#0c2b55"/><stop offset="1" stop-color="#132f5a"/></linearGradient>
<radialGradient id="m"><stop offset="0" stop-color="#ff8a6e"/><stop offset="1" stop-color="#d8452f"/></radialGradient><radialGradient id="g"><stop offset="0" stop-color="#ff6f59" stop-opacity=".35"/><stop offset="1" stop-color="#ff6f59" stop-opacity="0"/></radialGradient></defs>
<rect width="1200" height="630" fill="url(#s)"/>${stars}<circle cx="${lang === "ar" ? 210 : 990}" cy="150" r="190" fill="url(#g)"/><circle cx="${lang === "ar" ? 210 : 990}" cy="150" r="78" fill="url(#m)"/>
${town}${lights}<rect y="560" width="1200" height="70" fill="#071730"/>
<g stroke="#ffc66d" stroke-opacity=".35" stroke-width="3">${[0, 1, 2, 3].map(i => `<path d="M${(lang === "ar" ? 150 : 930) - i * 8} ${578 + i * 12}h${120 + i * 16}"/>`).join("")}</g>
<rect width="1200" height="630" fill="#050d1c" opacity=".28"/></svg>
<div class="t"><div class="b"><img src="${base}/assets/mark.webp" alt="">${brand[lang]}</div><h1>${sections[sec][lang]}</h1><div class="bar"></div><p>${tag[lang]}</p></div></div></body></html>`;

const b = await chromium.launch({ executablePath: exe });
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
for (const sec of Object.keys(sections)) for (const lang of ["ar", "en"]) {
  await p.setContent(html(sec, lang), { waitUntil: "networkidle" });
  await p.evaluate(() => document.fonts.ready);
  const f = new URL(`${sec}-${lang}.png`, out);
  await p.screenshot({ path: fileURLToPath(f) });
  console.log("wrote", `${sec}-${lang}.png`);
}
await b.close();
