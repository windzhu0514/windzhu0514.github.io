import assert from "node:assert/strict";
import test from "node:test";

test("built site serves the homepage through its public HTTP entry", async () => {
  const buildUrl = new URL("../scripts/build.js", import.meta.url);
  buildUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  await import(buildUrl.href);

  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  const response = await worker.fetch(new Request("https://example.test/"));

  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/);
  const html = await response.text();
  assert.match(html, /<div id="app"><\/div>/);
  assert.match(html, /<meta property="og:image" content="https:\/\/example\.test\/og\.png">/);
});
test("built site serves standalone tool pages instead of the homepage fallback", async () => {
  const buildUrl = new URL("../scripts/build.js", import.meta.url);
  buildUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  await import(buildUrl.href);

  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  const response = await worker.fetch(new Request("https://example.test/developer/uuid-generator/", {
    headers: { accept: "text/html" },
  }));

  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /<title>UUID Generator \|/);
});

test("homepage poem background keeps each copy compact and brings the next one in early", async () => {
  const { readFile } = await import("node:fs/promises");
  const appSource = await readFile(new URL("../src/app.js", import.meta.url), "utf8");
  const styles = await readFile(new URL("../src/styles.css", import.meta.url), "utf8");

  assert.match(appSource, /\$\{poemSequence\(\)\}\s*\$\{poemSequence\(\)\}/);
  assert.match(styles, /\.home-poem-track\s*{[^}]*gap:\s*18vw;/s);
  assert.match(styles, /\.home-poem-sequence\s*{[^}]*min-width:\s*100vw;[^}]*justify-content:\s*center;[^}]*gap:\s*1\.5rem;/s);
  assert.match(styles, /from\s*{\s*transform:\s*translateX\(0\);\s*}/);
  assert.match(styles, /to\s*{\s*transform:\s*translateX\(-118vw\);\s*}/);
});
