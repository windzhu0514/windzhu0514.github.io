import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const publicRoot = path.join(projectRoot, "public");
const sourceRoot = path.join(projectRoot, "src");
const port = Number(process.env.PORT || 4173);
const types = new Map([[".html", "text/html; charset=utf-8"], [".css", "text/css; charset=utf-8"], [".js", "text/javascript; charset=utf-8"], [".json", "application/json; charset=utf-8"], [".txt", "text/plain; charset=utf-8"], [".xml", "application/xml; charset=utf-8"], [".svg", "image/svg+xml; charset=utf-8"], [".png", "image/png"], [".jpg", "image/jpeg"], [".jpeg", "image/jpeg"], [".webp", "image/webp"], [".ico", "image/x-icon"]]);

function inside(root, file) {
  const relative = path.relative(root, file);
  return relative === "" || (!relative.startsWith("..") && !path.isAbsolute(relative));
}

function resolveUrl(url) {
  const clean = decodeURIComponent(new URL(url, "http://local").pathname);
  const base = clean.startsWith("/src/") ? sourceRoot : publicRoot;
  const requestedPath = clean.startsWith("/src/") ? clean.replace(/^\/src\/?/, "") : clean;
  let file = path.join(base, requestedPath);
  if (!inside(base, file)) return null;
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
  if (!fs.existsSync(file)) file = path.join(publicRoot, "index.html");
  return file;
}

http.createServer((req, res) => {
  const file = resolveUrl(req.url || "/");
  if (!file) { res.writeHead(403); res.end("Forbidden"); return; }
  fs.readFile(file, (error, data) => {
    if (error) { res.writeHead(404); res.end("Not found"); return; }
    res.writeHead(200, { "content-type": types.get(path.extname(file)) || "application/octet-stream" });
    res.end(data);
  });
}).listen(port, () => console.log(`Everyday Tools running at http://localhost:${port}`));

