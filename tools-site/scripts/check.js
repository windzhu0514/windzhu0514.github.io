import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

function collectJsFiles(directory) {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) return collectJsFiles(file);
    return entry.isFile() && file.endsWith(".js") ? [file] : [];
  });
}

const files = ["src", "scripts", "tests"].flatMap(collectJsFiles);
let failed = false;

for (const file of files) {
  const result = spawnSync(process.execPath, ["--check", file], { stdio: "inherit" });
  if (result.status !== 0) failed = true;
}

process.exit(failed ? 1 : 0);
