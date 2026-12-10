// Checks every internal link, image and script in the built site (_site) and every in-page #fragment.
// Also fails if a raw "TODO-LM" marker leaked into visible HTML. Usage: npm run build && npm run check
import fs from "node:fs";
import path from "node:path";

const root = path.resolve("_site");
if (!fs.existsSync(root)) { console.error("Build first: npm run build"); process.exit(1); }

const files = [];
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); fs.statSync(p).isDirectory() ? walk(p) : p.endsWith(".html") && files.push(p); } })(root);

const idsCache = new Map();
const idsOf = (file) => {
  if (!idsCache.has(file)) idsCache.set(file, new Set([...fs.readFileSync(file, "utf8").matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  return idsCache.get(file);
};
const resolve = (url) => {
  let p = path.join(root, decodeURIComponent(url));
  if (url.endsWith("/")) p = path.join(p, "index.html");
  if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, "index.html");
  return fs.existsSync(p) ? p : null;
};

let broken = 0, checked = 0, todo = 0;
for (const file of files) {
  const html = fs.readFileSync(file, "utf8");
  const rel = "/" + path.relative(root, file).replace(/\\/g, "/");
  for (const m of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const url = m[1];
    if (/^(https?:|mailto:|tel:|data:|javascript:)/.test(url) || url.startsWith("//")) continue;
    checked++;
    const [p, frag] = url.split("#");
    let target = file;
    if (p) {
      if (!p.startsWith("/")) { console.log(`relative link ${url} in ${rel}`); broken++; continue; }
      target = resolve(p);
      if (!target) { console.log(`404  ${url}  (in ${rel})`); broken++; continue; }
    }
    if (frag && target.endsWith(".html") && !idsOf(target).has(frag)) { console.log(`#?   ${url}  (in ${rel})`); broken++; }
  }
  const visible = html.replace(/<script[\s\S]*?<\/script>/g, "");
  if (visible.includes("TODO-LM")) { console.log(`TODO-LM visible in ${rel}`); todo++; }
}
console.log(`${files.length} pages, ${checked} internal links checked, ${broken} broken, ${todo} pages with raw TODO-LM`);
process.exit(broken || todo ? 1 : 0);
