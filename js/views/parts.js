// Pieces shared by Home and Today.
import { html } from "../html.js";
import { star } from "../icons.js";
import { addDays, localDate } from "../rules.js";
import { isCarriedOver } from "../tasks.js";

const weekday = new Intl.DateTimeFormat("en-US", { weekday: "long" });
const longDate = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" });
const clock = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" });

/** Noon on a local date, which is safe to format in any time zone. */
export const noon = date => new Date(`${date}T12:00`);
export const showDate = date => longDate.format(noon(date));
export const showTime = time => clock.format(time);

const drawn = new WeakMap();

/** Put content in a section, only if it changed. Returns whether it did. The keyboard stays on the same `data-key`. */
export function fill(section, content) {
  const text = String(content);
  if (drawn.get(section) === text) return false;
  const key = section.contains(document.activeElement) ? document.activeElement.dataset.key : undefined;
  section.innerHTML = text;
  drawn.set(section, text);
  if (key) section.querySelector(`[data-key="${CSS.escape(key)}"]`)?.focus({ preventScroll: true });
  return true;
}

/** Show which buttons are on. Kept apart from `fill`, so a tap can animate instead of redrawing. */
export function press(section, isOn) {
  section.querySelectorAll("[aria-pressed]").forEach(button => {
    const on = String(isOn(button.dataset.key));
    if (button.getAttribute("aria-pressed") !== on) button.setAttribute("aria-pressed", on);
  });
}

export const checkButton = (task, today) => html`<button class="check" data-task data-key="${task.id}" aria-pressed="false">${star}<span>${task.title}${isCarriedOver(task, today) && html`<small>From ${since(task.plannedOn, today)}</small>`}</span></button>`;

const since = (date, today) => date === addDays(today, -1) ? "yesterday" : date > addDays(today, -7) ? weekday.format(noon(date)) : showDate(date);

/** Before Fajr the prayers still belong to the day before, so say which day they are for. */
export const prayerNote = (state, today) => state.date !== localDate(today) && `These are ${weekday.format(noon(state.date))}'s prayers, until Fajr at ${showTime(state.next.time)}.`;
