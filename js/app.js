// Startup and moving between screens.
import { createStore, openStorage, StoreError } from "./store.js";
import { html } from "./html.js";
import { icons, star } from "./icons.js";
import { localDate } from "./rules.js";
import { startOffline } from "./install.js";
import { prayerNow } from "./prayer.js";
import { showTime } from "./views/parts.js";
import { stopAll } from "./scenes/player.js";
import { home } from "./views/home.js";
import { habits } from "./views/habits.js";
import { settings } from "./views/settings.js";
import { today } from "./views/today.js";
import { week, goals, year, review } from "./views/soon.js";

const TABS = { home, today, week, habits, goals, year, review };
const VIEWS = { ...TABS, settings };

const store = createStore(openStorage());
const main = document.querySelector("main"), notices = document.querySelector("#notices");
let shown = null, shownDate = "", problem = null;

const context = { store, save, get today() { return new Date(); } }; // always the real date, even after midnight

function show({ moveFocus = false } = {}) {
  const id = Object.hasOwn(VIEWS, location.hash.slice(1)) ? location.hash.slice(1) : "home";
  shown = VIEWS[id];
  shownDate = localDate(new Date());
  stopAll();
  main.innerHTML = shown.render(context);
  shown.mount?.(main, context);
  document.title = id === "home" ? "My 2027" : `${shown.title} · My 2027`;
  document.querySelectorAll("#side a").forEach(link => {
    if (link.hash === `#${id}`) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  if (moveFocus) {
    scrollTo(0, 0);
    main.querySelector("h1").focus({ preventScroll: true });
  }
}

/** The sky and the side menu follow the prayers. */
function followPrayers() {
  const { current, next } = prayerNow(store, new Date());
  document.body.dataset.now = current < 0 ? 3 : current;
  document.querySelector("#next").innerHTML = html`${next && html`<b>Next prayer</b>${next.name}, ${showTime(next.time)}`}`;
}

/** Another record changed, or a minute has passed. */
function refresh() {
  followPrayers();
  shown.update?.(main, context);
}

function notice(text, action, onAction) {
  const box = document.createElement("div");
  box.className = "glass notice";
  box.innerHTML = html`<p>${text}</p>${action && html`<button class="pill">${action}</button>`}`;
  if (action) box.querySelector("button").onclick = onAction;
  notices.append(box);
  return box;
}

/** Make a change to saved data. If it can't be saved, say so and return false. */
function save(change) {
  problem?.remove();
  problem = null;
  try {
    change();
    return true;
  } catch (error) {
    if (!(error instanceof StoreError)) throw error;
    problem = error.reason === "full"
      ? notice("This device is out of space, so that change wasn't saved. Save a backup, then free up some space.", "Go to backup", () => { location.hash = "settings"; })
      : notice("That change couldn't be saved on this device.");
    problem.scrollIntoView({ block: "center" });
    return false;
  }
}

document.querySelector("#brand").innerHTML = html`${star}My 2027`;
document.querySelector("nav").innerHTML = html`${Object.entries(TABS).map(([id, view]) => html`<a href="#${id}"><span class="round">${icons[id]}</span>${view.title}</a>`)}`;
document.querySelector("#settings-link").innerHTML = html`${icons.settings}Backup and settings`;

addEventListener("hashchange", () => show({ moveFocus: true }));
addEventListener("storage", event => store.refresh(event.key));
store.subscribe(refresh);
function checkDay() {
  const today = localDate(new Date());
  if (document.hidden || shownDate === today || main.querySelector("dialog[open]")) return;
  if (shown.newDay) shown.newDay(main, context, shownDate);
  else show();
  shownDate = today;
}
function checkTime() {
  checkDay();
  if (!document.hidden) refresh();
}
document.addEventListener("visibilitychange", checkTime);
setInterval(checkTime, 30_000);

if (store.blocked) notice("This browser is blocking storage, so nothing can be saved here. Turn off private browsing or allow site data, then reload.");
if (store.damaged().length) notice("Some saved information couldn't be read. It has been kept safely, and the rest of your planner is fine.", "See details", () => { location.hash = "settings"; });

followPrayers();
show();
startOffline(apply => notice("An update is ready.", "Update now", apply)).catch(error => console.warn("Offline use is not available", error));
