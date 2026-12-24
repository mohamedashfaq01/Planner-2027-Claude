import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { posix } from "node:path";
import { stamped } from "../tools/stamp.js";

const read = file => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
const list = () => JSON.parse(read("sw.js").match(/const FILES = (\[[^\]]*\]);/)[1]);

test("sw.js is stamped for the current files (if not: npm run stamp)", () => {
  assert.equal(read("sw.js"), stamped());
});

function needed() {
  const files = new Set(["index.html"]);
  const local = (from, path) => posix.join(posix.dirname(from), path);
  const scripts = ["js/app.js"];
  for (const script of scripts) {
    files.add(script);
    for (const [, path] of read(script).matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)["'](\.[^"']+)["']/g)) {
      const next = local(script, path);
      if (!scripts.includes(next)) scripts.push(next);
    }
  }
  for (const [, path] of read("index.html").matchAll(/<(?:link|script)\b[^>]*?\b(?:href|src)="([^"#]+)"/g)) files.add(path);
  for (const [, path] of read("styles.css").matchAll(/url\(\s*["']?(?!data:)([^"')]+)/g)) files.add(path);
  for (const icon of JSON.parse(read("manifest.webmanifest")).icons) files.add(icon.src);
  return [...files];
}

test("every file the app needs exists and is kept for offline use", () => {
  const files = needed(), kept = list().map(file => (file === "./" ? "index.html" : file));
  assert.ok(files.length > 10, "the file search found too little");
  assert.deepEqual(files.filter(file => !existsSync(new URL(`../${file}`, import.meta.url))), [], "missing from disk");
  assert.deepEqual(files.filter(file => !kept.includes(file)), [], "missing from sw.js");
});
