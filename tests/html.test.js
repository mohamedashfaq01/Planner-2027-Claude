import { test } from "node:test";
import assert from "node:assert/strict";
import { html } from "../js/html.js";

const typed = `<img src=x onerror="alert('hi')"> & &amp;`;
const shown = "&lt;img src=x onerror=&quot;alert(&#39;hi&#39;)&quot;&gt; &amp; &amp;amp;";

test("typed text is shown as text", () => {
  assert.equal(String(html`<p>${typed}</p>`), `<p>${shown}</p>`);
});

test("typed text cannot break out of an attribute", () => {
  assert.equal(String(html`<a title="${typed}" alt='${typed}'></a>`), `<a title="${shown}" alt='${shown}'></a>`);
});

test("typed text is safe inside lists and nested templates, without double escaping", () => {
  const list = html`<ul>${[typed, [typed]].map(item => html`<li>${item}</li>`)}</ul>`;
  assert.equal(String(list), `<ul><li>${shown}</li><li>${shown}</li></ul>`);
  assert.equal(String(html`${[typed]}`), shown);
});

test("missing values show nothing and zero shows 0", () => {
  assert.equal(String(html`[${false}${null}${undefined}]`), "[]");
  assert.equal(String(html`${0} of ${""}${3}`), "0 of 3");
});
