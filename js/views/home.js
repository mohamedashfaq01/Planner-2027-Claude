import { html } from "../html.js";
import { icons, smiley } from "../icons.js";
import { isBackupDue, localDate } from "../rules.js";
import { countItems } from "../backup.js";
import { hijri, isPrayed, PRAYERS, prayerNow, togglePrayer } from "../prayer.js";
import { quotesFor } from "../quotes.js";
import { topIdeas } from "../ideas.js";
import { addTask, tasksOn, toggleTask } from "../tasks.js";
import { S } from "../scenes/index.js";
import { aim, play } from "../scenes/player.js";
import { checkButton, fill, ideaRows, isEcho, prayerNote, press, showDate, showTime } from "./parts.js";

const lines = text => text.split("\n").map((line, i) => html`${i > 0 && html`<br>`}${line}`);
const arabicSize = text => text.length > 110 ? "long" : text.length > 60 && "medium";

const OWNER = "Ashfaq";

let more = 0; // how many times "Another three" was pressed

function quotes(date) {
  const { islamic, shairi, english } = quotesFor(date, more);
  return html`
    <section class="glass pattern wide ayah" aria-label="Qur'an or hadith">
      <p class="arabic ${arabicSize(islamic.arabic)}" lang="ar" dir="rtl">${islamic.arabic}</p>
      <p class="large">${islamic.english}</p>
      <p class="muted small">${islamic.reference}. ${islamic.checked === false ? "Plain English meaning, not yet checked by a scholar" : `Translation: ${islamic.translator}`}</p>
    </section>
    <section class="glass narrow shairi" aria-label="Shairi">
      <p class="urdu" lang="ur" dir="rtl">${lines(shairi.urdu)}</p>
      <p class="roman">${lines(shairi.roman)}</p>
      <p class="muted small">${shairi.meaning}</p>
      <p class="small">${shairi.poet}${shairi.work && `, ${shairi.work}`}</p>
    </section>
    <section class="glass full english" aria-label="English quote">
      <div><p class="saying">${lines(english.text)}</p><p class="muted small">${english.author}, ${english.work}</p></div>
      <button class="pill" data-more data-key="more">Another three</button>
    </section>`;
}

/** The arches: a lantern is lit for each prayer marked, and the current prayer stands widest. */
function archState(root, store, state) {
  const wide = root.querySelector(".arcade canvas").clientWidth < 500 ? 1.3 : 1.8;
  return [...PRAYERS.map((_, i) => i === state.current ? wide : 1), ...PRAYERS.map((_, i) => isPrayed(store, state.date, i) ? 1 : 0)];
}

function draw(root, { store, today }) {
  const find = name => root.querySelector(`[data-${name}]`);
  const date = localDate(today), state = prayerNow(store, today), { top, others } = tasksOn(store, date);
  find("date").textContent = showDate(date);
  find("hijri").textContent = hijri(store, today);

  find("prayers").dataset.day = state.date; // a tap belongs to the day on screen, even just after Fajr
  const replaced = fill(find("prayers"), html`${PRAYERS.map((name, i) => html`<button data-key="${i}" aria-pressed="false" ${i === state.current && "aria-current=time"}><b>${name}</b><span data-time="${state.times ? showTime(state.times[i]) : ""}"></span></button>`)}`);
  press(find("prayers"), i => isPrayed(store, state.date, i));
  find("prayers").querySelectorAll("[data-time]").forEach((label, i) => { label.textContent = isPrayed(store, state.date, i) ? "Prayed" : label.dataset.time; });
  aim(root.querySelector(".arcade canvas"), archState(root, store, state), replaced); // drawing also puts the buttons over their arches
  const note = prayerNote(state, today);
  fill(find("note"), html`${note && html`<p class="muted">${note}</p>`}${!store.get("settings", "prayer") && html`<p><a class="pill" href="#settings">Choose your city to see prayer times</a></p>`}`);

  const ideas = topIdeas(store), open = others.filter(task => !task.doneOn).length;
  fill(find("top"), html`
    <h2>Three things that matter</h2>
    ${top.length ? html`<div class="checks">${top.map(task => checkButton(task, date))}</div>` : html`<p class="muted">What would make today a good day? Choose up to three things.</p>`}
    ${ideas.length > 0 && html`<div class="checks">${ideaRows(ideas)}</div>`}
    <a class="pill" href="#today" data-key="open">${top.length || open ? `Open Today${open ? `, ${open} more` : ""}` : "Plan today"}</a>`);
  press(find("top"), id => Boolean(store.get("tasks", id)?.doneOn));

  fill(find("quotes"), quotes(date));
  const due = isBackupDue(store.get("settings", "backup")?.savedOn, date, countItems(store.snapshot()));
  fill(find("backup"), html`${due && html`<a class="pill" href="#settings">It's time to save a backup</a>`}`);
}

export const home = {
  title: "Home",

  render: () => html`
    <header class="head">
      <div><p class="muted" data-date></p><h1 tabindex="-1">Assalamu alaikum, <span class="owner">${OWNER} ${smiley}</span></h1></div>
      <p class="muted" data-hijri></p>
      <a class="gear circle" href="#settings" aria-label="Backup and settings">${icons.settings}</a>
    </header>
    <div class="grid">
      <section class="glass main" aria-label="The five daily prayers">
        <div class="arcade"><canvas aria-hidden="true"></canvas><div data-prayers></div></div>
        <div class="note" data-note></div>
      </section>
      <section class="glass pattern aside top" data-top></section>
      <div class="grid full" data-quotes></div>
      <div class="full" data-backup></div>
    </div>`,

  mount(root, context) {
    const { store, save } = context, prayers = root.querySelector("[data-prayers]");
    more = 0;
    play(root.querySelector(".arcade canvas"), (canvas, width, height, shown, seconds) => {
      const places = S.arcade(canvas, width, height, { w: shown.slice(0, 5), lit: shown.slice(5), glass: true }, seconds);
      [...prayers.children].forEach((button, i) => Object.assign(button.style, { left: `${places[i].x}px`, top: `${places[i].y}px`, width: `${places[i].w}px`, height: `${places[i].h}px` }));
    }, archState(root, store, prayerNow(store, context.today)));
    draw(root, context);

    const face = root.querySelector(".smiley");
    face.onclick = () => face.classList.add("happy");
    face.onanimationend = event => {
      if (event.animationName === "arrive") face.classList.add("happy");
      if (event.animationName === "hop") face.classList.remove("happy");
    };

    root.querySelector(".grid").onclick = event => {
      const button = event.target.closest("button"), today = context.today;
      if (isEcho(event, button) || !button) return;
      if (button.closest("[data-prayers]")) save(() => togglePrayer(store, prayers.dataset.day, Number(button.dataset.key)));
      else if ("task" in button.dataset) save(() => toggleTask(store, button.dataset.key, localDate(today)));
      else if ("idea" in button.dataset) {
        let added;
        if (save(() => { added = addTask(store, { title: button.dataset.idea, top: true, plannedOn: localDate(today) }); })) root.querySelector(`[data-key="${added.id}"]`)?.focus();
      }
      else if ("more" in button.dataset) { more++; draw(root, context); }
    };
  },

  update: draw,
  newDay: draw
};
