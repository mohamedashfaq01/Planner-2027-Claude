// Startup and moving between screens.
import { createStore, openStorage } from "./store.js";
import { html } from "./html.js";
import { icons, star } from "./icons.js";
import { localDate } from "./rules.js";
import { startOffline } from "./install.js";
import { stopAll } from "./scenes/player.js";
import { home } from "./views/home.js";
import { settings } from "./views/settings.js";
import { today, week, habits, goals, year, review } from "./views/soon.js";

const TABS = { home, today, week, habits, goals, year, review };
const VIEWS = { ...TABS, settings };

const store = createStore(openStorage());
const main = document.querySelector("main"), notices = document.querySelector("#notices");
let shown = null, shownDate = "";

const context = () => ({ store, today: new Date() });

function show({ moveFocus = false } = {}) {
  const id = Object.hasOwn(VIEWS, location.hash.slice(1)) ? location.hash.slice(1) : "home";
  shown = VIEWS[id];
  shownDate = localDate(new Date());
  stopAll();
  main.innerHTML = shown.render(context());
  shown.mount?.(main, context());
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

function notice(text, action, onAction) {
  const box = document.createElement("div");
  box.className = "glass notice";
  box.innerHTML = html`<p>${text}</p>${action && html`<button class="pill">${action}</button>`}`;
  if (action) box.querySelector("button").onclick = onAction;
  notices.append(box);
}

document.querySelector("#brand").innerHTML = html`${star}My 2027`;
document.querySelector("nav").innerHTML = html`${Object.entries(TABS).map(([id, view]) => html`<a href="#${id}"><span class="round">${icons[id]}</span>${view.title}</a>`)}`;
document.querySelector("#settings-link").innerHTML = html`${icons.settings}Backup and settings`;

addEventListener("hashchange", () => show({ moveFocus: true }));
addEventListener("storage", event => store.refresh(event.key));
store.subscribe(() => shown.update?.(main, context()));
function checkDay() {
  if (!document.hidden && shownDate !== localDate(new Date()) && !main.querySelector("dialog[open]")) show(); // a new day has begun
}
document.addEventListener("visibilitychange", checkDay);
setInterval(checkDay, 60_000);

if (store.blocked) notice("This browser is blocking storage, so nothing can be saved here. Turn off private browsing or allow site data, then reload.");
if (store.damaged().length) notice("Some saved information couldn't be read. It has been kept safely, and the rest of your planner is fine.", "See details", () => { location.hash = "settings"; });

show();
startOffline(apply => notice("An update is ready.", "Update now", apply)).catch(error => console.warn("Offline use is not available", error));
