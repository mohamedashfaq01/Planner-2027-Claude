import { html } from "./html.js";

const STAR_PATH = "M12 1.5l3.075 3.075h4.35v4.35L22.5 12l-3.075 3.075v4.35h-4.35L12 22.5l-3.075-3.075h-4.35v-4.35L1.5 12l3.075-3.075v-4.35h4.35z";
const icon = content => html`<svg viewBox="0 0 24 24" aria-hidden="true">${content}</svg>`;

export const star = icon(html`<path d="${STAR_PATH}"/>`);

export const icons = {
  home: icon(html`<path d="M4 21V11c0-4 5-5 8-8.5 3 3.5 8 4.5 8 8.5v10M2.5 21h19M9.5 21v-5a2.5 2.5 0 0 1 5 0v5"/>`),
  today: icon(html`<path d="M12 2v2.5M8.5 8.5L12 4.5l3.5 4M7.5 8.5h9l1.5 5-2.5 5.5h-7L6 13.5zM6 13.5h12M12 8.5V19M10 19v2.5h4V19"/>`),
  week: icon(html`<path d="M4 5.5h16v15H4zM4 10h16M9.3 10v10.5M14.7 10v10.5M8 3v4M16 3v4"/>`),
  habits: icon(html`<path d="M7 3.5v17M12 3.5v17M17 3.5v17M4 3.5h16M4 20.5h16"/><circle cx="7" cy="8" r="2"/><circle cx="12" cy="15" r="2"/><circle cx="17" cy="10" r="2"/>`),
  goals: icon(html`<path d="M2.5 20.5L10 9l4 5.5 2-2.5 5.5 8.5zM10 9V2.8l5 1.9-5 1.9"/>`),
  year: icon(html`<path d="${STAR_PATH}"/><circle cx="12" cy="12" r="3"/>`),
  review: icon(html`<path d="M18.5 15.5A8 8 0 1 1 10 4a6.5 6.5 0 0 0 8.5 11.5zM17.5 3.5v5M15 6h5"/>`),
  settings: icon(html`<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.5"/><circle cx="8" cy="17" r="2.5"/>`),
  previous: icon(html`<path d="M14.5 5.5L8 12l6.5 6.5"/>`),
  next: icon(html`<path d="M9.5 5.5L16 12l-6.5 6.5"/>`),
  more: icon(html`<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>`),
  plus: icon(html`<path d="M12 5v14M5 12h14"/>`)
};

export const lantern = html`<svg class="lantern" viewBox="0 0 40 60" aria-hidden="true"><path d="M20 1v5M20 6a2.6 2.6 0 1 0 .01 0M10.5 21c0-5 6.5-5.5 9.5-10 3 4.5 9.5 5 9.5 10zM9 21h22M10.5 21L6.5 35l5 13h17l5-13-4-14M11 48h18M15 48c.5 4 3 5 5 8 2-3 4.5-4 5-8"/><path class="pane" d="M14.5 44V31c0-3.5 3.5-4.5 5.5-7.5 2 3 5.5 4 5.5 7.5v13z"/><path class="flame" d="M20 30.5c3.6 4 4 6 4 7.5a4 4 0 0 1-8 0c0-1.5.4-3.5 4-7.5z"/></svg>`;
