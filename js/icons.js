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

/** The app's star with a happy face, for the greeting. */
export const smiley = html`<svg class="smiley" viewBox="0 0 64 64" aria-hidden="true"><g class="sparks"><path d="M10 6v8M6 10h8"/><path d="M55 5v8M51 9h8"/><path d="M57 50v8M53 54h8"/><path d="M7 48v8M3 52h8"/></g><g class="hop"><polygon points="32.0 10.0 38.7 15.7 47.6 16.4 48.3 25.3 54.0 32.0 48.3 38.7 47.6 47.6 38.7 48.3 32.0 54.0 25.3 48.3 16.4 47.6 15.7 38.7 10.0 32.0 15.7 25.3 16.4 16.4 25.3 15.7"/><g class="eyes"><ellipse cx="25.5" cy="28.5" rx="2.6" ry="3.6"/><ellipse cx="38.5" cy="28.5" rx="2.6" ry="3.6"/></g><path class="cheeks" d="M20.5 35.5h.01M43.5 35.5h.01"/><path class="mouth" d="M24.5 35.5c1.5 9 13.5 9 15 0z"/></g></svg>`;
