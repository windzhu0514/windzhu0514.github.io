import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distRoot = path.join(projectRoot, "dist");
const serverRoot = path.join(distRoot, "server");
const standaloneRoots = ["developer", "text"];

const contentTypes = new Map([
  [".css", "text/css; charset=utf-8"],
  [".html", "text/html; charset=utf-8"],
  [".ico", "image/x-icon"],
  [".jpeg", "image/jpeg"],
  [".jpg", "image/jpeg"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".png", "image/png"],
  [".svg", "image/svg+xml; charset=utf-8"],
  [".txt", "text/plain; charset=utf-8"],
  [".webp", "image/webp"],
  [".xml", "application/xml; charset=utf-8"],
]);

function copyDirectory(from, to) {
  if (!fs.existsSync(from)) return;
  fs.cpSync(from, to, { recursive: true, force: true });
}

function collectFiles(directory) {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? collectFiles(file) : [file];
  });
}

function addTree(files, root, prefix = "") {
  for (const file of collectFiles(root)) {
    const relative = path.relative(root, file).split(path.sep).join("/");
    const route = `/${[prefix, relative].filter(Boolean).join("/")}`;
    const record = {
      body: fs.readFileSync(file).toString("base64"),
      type: contentTypes.get(path.extname(file).toLowerCase()) || "application/octet-stream",
    };
    files[route] = record;

    if (relative.endsWith("index.html")) {
      const directoryRoute = route.slice(0, -"index.html".length) || "/";
      files[directoryRoute] = record;
      if (directoryRoute !== "/") files[directoryRoute.slice(0, -1)] = record;
    }
  }
}

fs.rmSync(distRoot, { recursive: true, force: true });
copyDirectory(path.join(projectRoot, "public"), distRoot);
copyDirectory(path.join(projectRoot, "src"), path.join(distRoot, "src"));
for (const root of standaloneRoots) copyDirectory(path.join(projectRoot, root), path.join(distRoot, root));

const files = {};
addTree(files, path.join(projectRoot, "public"));
addTree(files, path.join(projectRoot, "src"), "src");
for (const root of standaloneRoots) addTree(files, path.join(projectRoot, root), root);

const workerSource = `const files = ${JSON.stringify(files)};

function decode(body) {
  const binary = atob(body);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

function addRuntimeMetadata(bytes, url) {
  const html = new TextDecoder().decode(bytes);
  if (html.includes('property="og:image"')) return bytes;
  const tag = '<meta property="og:image" content="' + url.origin + '/og.png">';
  return new TextEncoder().encode(html.replace("</head>", "    " + tag + "\\n  </head>"));
}

const worker = {
  async fetch(request) {
    const url = new URL(request.url);
    let pathname;
    try {
      pathname = decodeURIComponent(url.pathname);
    } catch {
      return new Response("Bad request", { status: 400 });
    }

    const acceptsHtml = (request.headers.get("accept") || "").includes("text/html");
    const file = files[pathname] || (acceptsHtml ? files["/"] : null);
    if (!file) return new Response("Not found", { status: 404 });

    const headers = new Headers({
      "content-type": file.type,
      "cache-control": file.type.startsWith("text/html")
        ? "public, max-age=0, must-revalidate"
        : "public, max-age=31536000, immutable",
      "x-content-type-options": "nosniff",
    });

    let responseBody = decode(file.body);
    if (file.type.startsWith("text/html")) responseBody = addRuntimeMetadata(responseBody, url);

    return new Response(request.method === "HEAD" ? null : responseBody, {
      status: 200,
      headers,
    });
  },
};

export default worker;
`;

fs.mkdirSync(serverRoot, { recursive: true });
fs.writeFileSync(path.join(serverRoot, "index.js"), workerSource);

console.log(`Built deployable site in ${path.relative(projectRoot, distRoot)}`);