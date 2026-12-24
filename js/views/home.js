import { html } from "../html.js";
import { icons } from "../icons.js";
import { isBackupDue, localDate } from "../rules.js";
import { countItems } from "../backup.js";
import { S } from "../scenes/index.js";
import { play } from "../scenes/player.js";

const PRAYERS = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
const longDate = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" });
const hijriDate = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", { day: "numeric", month: "long", year: "numeric" });

export const home = {
  title: "Home",

  render({ store, today }) {
    const due = isBackupDue(store.get("settings", "backup")?.savedOn, localDate(today), countItems(store.snapshot()));
    return html`
      <header class="head">
        <div><p class="muted">${longDate.format(today)}</p><h1 tabindex="-1">Assalamu alaikum</h1></div>
        <p class="muted">${hijriDate.format(today)}</p>
        <a class="gear circle" href="#settings" aria-label="Backup and settings">${icons.settings}</a>
      </header>
      <section class="glass arcade" aria-label="The five daily prayers">
        <canvas aria-hidden="true"></canvas>
        <ul>${PRAYERS.map(name => html`<li>${name}</li>`)}</ul>
      </section>
      <section class="glass pattern welcome">
        <h2>Bismillah, a fresh start for 2027</h2>
        <p class="muted">Your tasks, prayers and daily quotes come next.</p>
        ${due && html`<p><a class="pill" href="#settings">It's time to save a backup</a></p>`}
      </section>`;
  },

  mount(root) {
    const labels = root.querySelectorAll(".arcade li");
    play(root.querySelector(".arcade canvas"), (context, width, height, progress, seconds) => {
      const middle = width < 500 ? 1 : 1.5; // on phones every name needs the same room
      const places = S.arcade(context, width, height, { w: [1, 1, middle, 1, 1], lit: Array(5).fill(progress), glass: true }, seconds);
      labels.forEach((label, i) => Object.assign(label.style, { left: `${places[i].x}px`, width: `${places[i].w}px` }));
    });
  }
};
