// One month at a time: habits down the left, and a string of beads with one for every day.
import { html } from "../html.js";
import { icons, star } from "../icons.js";
import { localDate } from "../rules.js";
import { hijriRange } from "../prayer.js";
import { addHabit, COLORS, daysFrom, editHabit, habitsIn, isDone, mark, monthPercent, removeHabit } from "../habits.js";
import { habitIdeas } from "../ideas.js";
import { isEcho } from "./parts.js";

const LINES = 6; // a short list still looks like a page to fill in
const monthName = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" });
const dayName = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" });
const weekday = new Intl.DateTimeFormat("en-US", { weekday: "short" });

let month = "", drawn = ""; // the month on screen, and the grid as it was last drawn

function daysOf(name) {
  const [year, number] = name.split("-").map(Number);
  return Array.from({ length: new Date(year, number, 0).getDate() }, (_, i) => new Date(year, number - 1, i + 1));
}

function grid(list, ideas, days, today) {
  const now = date => localDate(date) === today && "now";
  const blanks = Array.from({ length: Math.max(1, LINES - list.length) });
  return html`
    <div class="names">
      <p class="muted">Daily</p>
      ${list.map(habit => html`<button data-edit="${habit.id}" data-color="${habit.color}">${star}<span>${habit.name}</span><em></em></button>`)}
      <button data-add>${icons.plus}<span>Add a habit</span></button>
      ${ideas.map(idea => html`<button class="idea" data-idea="${idea}" aria-label="Add the habit ${idea}">${icons.plus}<span>${idea}</span><em>Idea</em></button>`)}
    </div>
    <div class="month">
      <div class="days" aria-hidden="true">${days.map(date => html`<span class="${now(date)} ${date.getDay() === 5 && "friday"}"><small>${weekday.format(date)[0]}<b>${weekday.format(date).slice(1)}</b></small>${date.getDate()}</span>`)}</div>
      ${list.map(habit => html`<div class="string" role="group" aria-label="${habit.name}" data-habit="${habit.id}" data-color="${habit.color}">
        ${days.map(date => html`<input type="checkbox" class="${now(date)}" value="${localDate(date)}" title="${dayName.format(date)}" aria-label="${habit.name}, ${dayName.format(date)}" tabindex="-1" ${localDate(date) > today && "disabled"}>`)}
      </div>`)}
      ${blanks.map(() => html`<div class="string blank" aria-hidden="true">${days.map(date => html`<i class="${now(date)}"></i>`)}</div>`)}
    </div>`;
}

/** Bring the page up to date. The grid is rebuilt only when habits or the month changed, so a tap never loses its place. */
function draw(root, { store, today }) {
  const list = habitsIn(store, month), days = daysOf(month), tracker = root.querySelector(".tracker");
  const ideas = month === localDate(today).slice(0, 7) ? habitIdeas(store) : []; // examples are for now, not for looking back
  const next = String(grid(list, ideas, days, localDate(today)));
  if (next !== drawn) {
    const scrolled = tracker.querySelector(".month")?.scrollLeft;
    tracker.innerHTML = drawn = next;
    // Only when it changes, or a screen reader could repeat the month after every tap.
    root.querySelector("[data-month]").textContent = monthName.format(days[0]);
    root.querySelector("[data-hijri]").textContent = hijriRange(store, days[0], days.at(-1));
    tracker.querySelectorAll(".string[data-habit]").forEach(string => {
      const beads = string.querySelectorAll("input:enabled");
      if (beads.length) beads[beads.length - 1].tabIndex = 0; // Tab goes from habit to habit, arrow keys from day to day
    });
    if (scrolled !== undefined) tracker.querySelector(".month").scrollLeft = scrolled;
  }
  const dates = days.map(localDate);
  list.forEach((habit, i) => {
    const percent = monthPercent(store, habit, dates, localDate(today)), button = tracker.querySelectorAll("[data-edit]")[i];
    button.querySelector("em").textContent = percent === null ? "" : `${percent}%`;
    button.setAttribute("aria-label", `Edit ${habit.name}${percent === null ? "" : `, ${percent}% so far this month`}`);
    tracker.querySelectorAll(".string[data-habit]")[i].querySelectorAll("input").forEach(bead => { bead.checked = isDone(store, habit, bead.value); });
  });
}

/** On small screens, slide to today, with a little of tomorrow showing. */
function showToday(root) {
  const strip = root.querySelector(".month"), now = strip.querySelector(".days .now");
  strip.scrollLeft = 0;
  if (now) strip.scrollLeft = now.getBoundingClientRect().right - strip.getBoundingClientRect().right + now.offsetWidth * 0.4;
}

export const habits = {
  title: "Habits",

  render({ today }) {
    month = localDate(today).slice(0, 7);
    drawn = "";
    return html`
      <header class="head">
        <h1 tabindex="-1">Habits</h1>
        <div class="switcher">
          <button class="circle" data-step="-1" aria-label="Previous month">${icons.previous}</button>
          <div aria-live="polite"><h2 data-month></h2><p class="muted" data-hijri></p></div>
          <button class="circle" data-step="1" aria-label="Next month">${icons.next}</button>
        </div>
      </header>
      <section class="glass pattern tracker" aria-label="Daily habits"></section>
      <dialog class="glass" aria-labelledby="habit-title">
        <form method="dialog">
          <h2 id="habit-title"></h2>
          <div data-fields>
            <label for="habit-name">Name</label>
            <input id="habit-name" name="name" maxlength="40" autocomplete="off" placeholder="For example: Read 10 pages" required>
            <fieldset>
              <legend>Color</legend>
              ${COLORS.map(color => html`<input type="radio" name="color" value="${color}" data-color="${color}" aria-label="${color}">`)}
            </fieldset>
          </div>
          <p data-warning></p>
          <div class="actions">
            <button class="button" data-ok></button>
            <button class="pill" type="button" data-cancel>Cancel</button>
            <button class="pill" type="button" data-remove>Remove</button>
          </div>
        </form>
      </dialog>`;
  },

  mount(root, context) {
    const { store, save } = context;
    const tracker = root.querySelector(".tracker"), dialog = root.querySelector("dialog"), form = dialog.querySelector("form");
    const find = name => dialog.querySelector(`[data-${name}]`);
    let habit = null, removing = false;

    draw(root, context);
    showToday(root);

    root.querySelectorAll("[data-step]").forEach(button => {
      button.onclick = () => {
        const [year, number] = month.split("-").map(Number);
        month = localDate(new Date(year, number - 1 + Number(button.dataset.step), 1)).slice(0, 7);
        draw(root, context);
        showToday(root);
      };
    });

    tracker.onchange = ({ target: bead }) => {
      const chosen = store.get("habits", bead.parentElement.dataset.habit);
      if (!save(() => mark(store, chosen, bead.value, bead.checked))) bead.checked = !bead.checked;
    };

    tracker.onkeydown = event => {
      const bead = event.target, string = bead.closest(".string"), sideways = { ArrowLeft: -1, ArrowRight: 1 }[event.key], down = { ArrowUp: -1, ArrowDown: 1 }[event.key];
      if (!string || !(sideways || down)) return;
      event.preventDefault();
      const strings = [...tracker.querySelectorAll(".string[data-habit]")], place = [...string.children].indexOf(bead);
      const next = sideways ? string.children[place + sideways] : strings[strings.indexOf(string) + down]?.children[place];
      if (next && !next.disabled) next.focus();
    };
    tracker.addEventListener("focusin", ({ target: bead }) => {
      if (!bead.matches(".string input")) return;
      bead.parentElement.querySelector("[tabindex='0']").tabIndex = -1;
      bead.tabIndex = 0;
    });

    tracker.onclick = event => {
      const button = event.target.closest(".names button");
      if (isEcho(event, button) || !button) return;
      if (!("idea" in button.dataset)) return edit(store.get("habits", button.dataset.edit ?? ""));
      let added;
      const color = COLORS[store.all("habits").length % COLORS.length];
      if (save(() => { added = addHabit(store, { name: button.dataset.idea, color }, month, localDate(context.today)); })) tracker.querySelector(`[data-edit="${added.id}"]`).focus();
    };

    function edit(chosen) {
      habit = chosen;
      removing = false;
      form.name.value = habit?.name ?? "";
      form.color.value = habit?.color ?? COLORS[store.all("habits").length % COLORS.length];
      find("fields").hidden = false;
      find("remove").hidden = !habit;
      find("warning").textContent = "";
      dialog.querySelector("h2").textContent = habit ? "Edit habit" : "Add a habit";
      find("ok").textContent = habit ? "Save" : "Add";
      dialog.showModal();
    }

    find("cancel").onclick = () => dialog.close();
    find("remove").onclick = () => {
      const count = daysFrom(store, habit, month).length, name = monthName.format(daysOf(month)[0]);
      const kept = habit.startsOn.slice(0, 7) < month;
      removing = true;
      form.name.value = habit.name; // an emptied name would stop the form from closing
      find("fields").hidden = find("remove").hidden = true;
      dialog.querySelector("h2").textContent = `Remove "${habit.name}"?`;
      find("warning").textContent = `It will be gone from ${name} on`
        + (count ? `, along with ${count === 1 ? "the 1 day" : `the ${count} days`} you marked.` : ".")
        + (kept ? " Earlier months keep it." : "");
      find("ok").textContent = "Remove it";
      find("cancel").focus();
    };

    form.onsubmit = event => {
      event.preventDefault();
      const fields = { name: form.name.value.trim(), color: form.color.value };
      if (!removing && !fields.name) { form.name.value = ""; return void form.reportValidity(); }
      dialog.close();
      save(() => {
        if (removing) removeHabit(store, habit, month);
        else if (habit) editHabit(store, habit, fields);
        else addHabit(store, fields, month, localDate(new Date()));
      });
      // The page was redrawn, so return the keyboard to where it was.
      (tracker.querySelector(`[data-edit="${habit?.id}"]`) ?? tracker.querySelector("[data-add]")).focus();
    };
  },

  update: draw,

  /** After midnight, follow today into a new month, but stay put when an earlier month is open. */
  newDay(root, context, yesterday) {
    if (month === yesterday.slice(0, 7)) month = localDate(context.today).slice(0, 7);
    draw(root, context);
  }
};
