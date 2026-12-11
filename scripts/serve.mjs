// Minimal static server for previewing a built folder: node scripts/serve.mjs [dir] [port]
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const dir = path.resolve(process.argv[2] || "_site");
const port = +(process.argv[3] || 8081);
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml", ".xml": "application/xml", ".txt": "text/plain", ".woff2": "font/woff2" };
const zip = /\.(html|css|js|json|svg|xml|txt)$/;

http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(dir, p);
  if (!f.startsWith(dir)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
  if (!fs.existsSync(f)) {
    const nf = path.join(dir, "404.html");
    res.writeHead(404, { "content-type": types[".html"] });
    return res.end(fs.existsSync(nf) ? fs.readFileSync(nf) : "Not found");
  }
  // gzip and a short cache, like GitHub Pages, so local Lighthouse runs are realistic
  const h = { "content-type": types[path.extname(f)] || "application/octet-stream", "cache-control": "max-age=600" };
  if (zip.test(f) && /gzip/.test(req.headers["accept-encoding"] || "")) {
    res.writeHead(200, { ...h, "content-encoding": "gzip" });
    return fs.createReadStream(f).pipe(zlib.createGzip()).pipe(res);
  }
  res.writeHead(200, h);
  fs.createReadStream(f).pipe(res);
}).listen(port, () => console.log(`Serving ${dir} on http://localhost:${port}`));
