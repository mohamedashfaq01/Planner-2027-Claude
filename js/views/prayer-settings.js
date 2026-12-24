// The prayer times part of Settings: where you are, and how your mosque calculates.
import { html } from "../html.js";
import { CITIES } from "../cities.js";
import { METHODS, PRAYERS, prayerTimes } from "../prayer.js";
import { localDate } from "../rules.js";
import { showTime } from "./parts.js";

const option = (value, name, chosen) => html`<option value="${value}" ${value === chosen && "selected"}>${name}</option>`;
const minutes = count => count === 0 ? "No change" : `${Math.abs(count)} min ${count < 0 ? "earlier" : "later"}`;
const days = count => count === 0 ? "No change" : `${Math.abs(count)} ${Math.abs(count) === 1 ? "day" : "days"} ${count < 0 ? "earlier" : "later"}`;
const around = limit => Array.from({ length: 2 * limit + 1 }, (_, i) => i - limit);

export function prayerSettings(store) {
  const saved = store.get("settings", "prayer"), here = saved && `${saved.lat},${saved.lng}`;
  const listed = Object.values(CITIES).flat().some(([, lat, lng]) => `${lat},${lng}` === here);
  return html`
    <section class="glass full stack" id="prayer-settings">
      <h2>Prayer times</h2>
      <p>Times are worked out on this device. Compare them with your mosque's timetable, then adjust them below if they differ.</p>
      <form class="fields">
        <label>City
          <select name="place" required>
            ${option("", "Choose a city", here ?? "")}
            ${saved && !listed && option(here, saved.name, here)}
            ${Object.entries(CITIES).map(([region, cities]) => html`<optgroup label="${region}">${cities.map(([name, lat, lng]) => option(`${lat},${lng}`, name, here))}</optgroup>`)}
          </select>
        </label>
        <label>Calculation method
          <select name="method" required>${option("", "Choose a method", saved?.method ?? "")}${Object.entries(METHODS).map(([id, { name }]) => option(id, name, saved?.method))}</select>
        </label>
        <label>Asr time
          <select name="asr" required>${option("", "Choose one", saved ? String(saved.asr) : "")}${option("1", "Standard (Shafi'i, Maliki, Hanbali)", String(saved?.asr))}${option("2", "Hanafi (later)", String(saved?.asr))}</select>
        </label>
        <label>Islamic date
          <select name="hijriShift">${around(2).map(count => option(String(count), days(count), String(saved?.hijriShift ?? 0)))}</select>
        </label>
        <details class="full">
          <summary>Match your mosque's timetable</summary>
          <div class="fields five">${PRAYERS.map((name, i) => html`<label>${name}<select name="adjust${i}">${around(15).map(count => option(String(count), minutes(count), String(saved?.adjust[i] ?? 0)))}</select></label>`)}</div>
        </details>
      </form>
      <div class="actions"><button class="pill" data-locate>Use my location</button></div>
      <p role="status" data-times></p>
    </section>`;
}

let seen, saving = false; // the saved choices this form shows, and whether it is saving new ones

/** Another tab or a restored backup may have changed the choices. Then show those, so an old form can't overwrite them. */
export function updatePrayerSettings(root, context) {
  if (saving || JSON.stringify(context.store.get("settings", "prayer")) === seen) return;
  root.querySelector("#prayer-settings").outerHTML = prayerSettings(context.store);
  mountPrayerSettings(root, context);
}

export function mountPrayerSettings(root, context) {
  const { store, save } = context;
  const section = root.querySelector("#prayer-settings"), form = section.querySelector("form"), result = section.querySelector("[data-times]");

  function showTimes() {
    const saved = store.get("settings", "prayer"), day = saved && prayerTimes(localDate(context.today), saved);
    result.textContent = !saved ? "" : day
      ? `Today: ${PRAYERS.map((name, i) => `${name} ${showTime(day.list[i])}`).join(", ")}`
      : "The sun doesn't rise and set there today, so times can't be worked out.";
  }

  seen = JSON.stringify(store.get("settings", "prayer"));
  form.onsubmit = event => event.preventDefault();
  form.onchange = () => {
    if (!form.checkValidity()) return void (result.textContent = "Choose a city, a method and an Asr time to see your prayer times.");
    const [lat, lng] = form.place.value.split(",").map(Number);
    const choices = {
      id: "prayer", name: form.place.selectedOptions[0].textContent, lat, lng,
      method: form.method.value, asr: Number(form.asr.value), hijriShift: Number(form.hijriShift.value),
      adjust: PRAYERS.map((_, i) => Number(form[`adjust${i}`].value))
    };
    saving = true;
    save(() => store.put("settings", choices));
    saving = false;
    seen = JSON.stringify(store.get("settings", "prayer"));
    showTimes();
  };

  section.querySelector("[data-locate]").onclick = () => {
    if (!navigator.geolocation) return void (result.textContent = "This browser can't find your location. Please choose a city.");
    result.textContent = "Finding your location";
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      // About a kilometer is exact enough for prayer times, and more private.
      const here = `${coords.latitude.toFixed(2)},${coords.longitude.toFixed(2)}`;
      form.place.querySelector("[data-here]")?.remove();
      const added = Object.assign(new Option("My location", here), { selected: true });
      added.dataset.here = "";
      form.place.options[0].after(added);
      form.place.value = here;
      form.onchange();
    }, () => { result.textContent = "Your location wasn't available. Please choose the nearest city."; }, { timeout: 15_000 });
  };

  showTimes();
}
