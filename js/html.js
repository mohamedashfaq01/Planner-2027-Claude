// Builds page content. Anything placed in a template is shown as text, never run as code.

const ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

class Html {
  constructor(text) { this.text = text; }
  toString() { return this.text; }
}

function show(value) {
  if (value instanceof Html) return value.text;
  if (Array.isArray(value)) return value.map(show).join("");
  if (value === null || value === undefined || value === false) return "";
  return String(value).replace(/[&<>"']/g, character => ENTITIES[character]);
}

export const html = (parts, ...values) => new Html(parts.reduce((text, part, i) => text + show(values[i - 1]) + part));
