// Writes the list of app files, and a fingerprint of their contents, into sw.js.
import { createHash } from "node:crypto";
import { globSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const worker = `${root}sw.js`;

/** The text sw.js should have for the app files as they are now. */
export function stamped() {
  const files = globSync(["index.html", "styles.css", "manifest.webmanifest", "{fonts,icons,js}/**/*.{js,png,svg,woff2}"], { cwd: root }).sort();
  const hash = createHash("sha256");
  for (const file of files) hash.update(`${file}\n`).update(readFileSync(root + file));
  const list = files.map(file => (file === "index.html" ? "./" : file));
  return readFileSync(worker, "utf8")
    .replace(/const VERSION = .*;/, `const VERSION = "${hash.digest("hex").slice(0, 12)}";`)
    .replace(/const FILES = \[[^\]]*\];/, `const FILES = ${JSON.stringify(list, null, 2)};`);
}

if (import.meta.main) {
  writeFileSync(worker, stamped());
  console.log("sw.js is up to date");
}
