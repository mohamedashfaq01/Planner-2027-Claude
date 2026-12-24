import { html } from "../html.js";
import { BackupError, buildBackup, countItems, readBackup } from "../backup.js";
import { mountPrayerSettings, prayerSettings, updatePrayerSettings } from "./prayer-settings.js";
import { StoreError } from "../store.js";
import { localDate } from "../rules.js";
import { canInstall, canWorkOffline, install, isInstalled, offlineReady } from "../install.js";

const shortDate = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" });
const items = count => `${count} ${count === 1 ? "item" : "items"}`;
const lastBackup = saved => saved ? `Last backup: ${shortDate.format(new Date(`${saved}T12:00`))}` : "No backup yet";
const HOW_TO_INSTALL = "To install it as an app, open your browser's menu and choose Install or Add to Home Screen.";

export const settings = {
  title: "Backup and settings",

  render({ store }) {
    const saved = store.get("settings", "backup")?.savedOn, damaged = store.damaged().length;
    return html`
      <header class="head"><h1 tabindex="-1">Backup and settings</h1></header>
      <div class="grid">
        ${prayerSettings(store)}
        <section class="glass wide stack">
          <h2>Backup</h2>
          <p>Your planner is saved only on this device. A backup file lets you bring it back, or move it to another device.</p>
          <p class="muted" data-last>${lastBackup(saved)}</p>
          <div class="actions">
            <button class="button" data-save>Save a backup</button>
            <button class="pill" data-choose>Restore a backup</button>
            <input type="file" accept=".json,application/json" data-file hidden>
          </div>
          <p role="status" data-status></p>
        </section>
        <section class="glass narrow stack">
          <h2>On this device</h2>
          <p data-count>${items(countItems(store.snapshot()))} saved</p>
          <p data-offline></p>
          <div data-install></div>
          ${damaged > 0 && html`<p>${items(damaged)} couldn't be read. Nothing was thrown away: a copy goes into every backup.</p>`}
        </section>
      </div>
      <dialog class="glass" aria-labelledby="restore-title">
        <h2 id="restore-title">Replace your planner?</h2>
        <p data-question></p>
        <div class="actions">
          <button class="button" data-replace></button>
          <button class="pill" data-cancel autofocus>Cancel</button>
        </div>
      </dialog>`;
  },

  mount(root, context) {
    const { store } = context;
    mountPrayerSettings(root, context);
    const find = name => root.querySelector(`[data-${name}]`), dialog = root.querySelector("dialog"), file = find("file");
    const say = text => { find("status").textContent = text; };
    let chosen = null, mustSave = false;

    /** Save a file. Returns false when the person closed the share sheet. */
    async function saveBackup() {
      if (!await deliver(buildBackup(store), `my-2027-planner-${localDate(new Date())}.json`)) return false;
      try {
        store.put("settings", { id: "backup", savedOn: localDate(new Date()) });
      } catch (error) {
        if (!(error instanceof StoreError)) throw error; // the file itself is fine; only its date was not kept
      }
      return true;
    }

    find("save").onclick = async () => say(await saveBackup() ? "Backup file created. Check that it arrived, and keep it somewhere safe." : "No backup was saved.");
    find("choose").onclick = () => file.click();

    file.onchange = async () => {
      const picked = file.files[0];
      file.value = "";
      if (!picked) return;
      try {
        chosen = readBackup(await picked.text());
      } catch (error) {
        return say(error instanceof BackupError ? error.message : "This file couldn't be opened.");
      }
      mustSave = Object.values(store.snapshot()).some(list => list.some(record => record.deletedAt === null));
      find("question").textContent = `The backup from ${shortDate.format(chosen.savedAt)} has ${items(chosen.count)}. `
        + (mustSave ? "It will replace everything here now, so save that to a file first." : "There is nothing here yet, so nothing will be lost.");
      find("replace").textContent = mustSave ? "Save what's here" : "Restore";
      dialog.showModal();
    };

    find("cancel").onclick = () => dialog.close();
    dialog.onclose = () => { chosen = null; };
    find("replace").onclick = async () => {
      const { records, count, savedAt } = chosen;
      if (mustSave) {
        // A browser doesn't say whether a download arrived, so the person confirms it.
        if (!await saveBackup()) return;
        mustSave = false;
        find("question").textContent = "Is the new backup file in your downloads or files? If so, you can replace your planner now.";
        find("replace").textContent = "Yes, replace it";
        return;
      }
      dialog.close(); // first, so screen readers can hear the result
      try {
        store.replaceAll(records);
      } catch (error) {
        if (!(error instanceof StoreError)) throw error;
        return say("The backup couldn't be saved on this device, so nothing was changed.");
      }
      say(`Done. ${items(count)} restored.`);
      try {
        store.put("settings", { id: "backup", savedOn: localDate(savedAt) });
      } catch (error) {
        if (!(error instanceof StoreError)) throw error; // everything is restored; only the date was not kept
      }
    };

    const installArea = find("install");
    if (isInstalled()) installArea.textContent = "Installed as an app";
    else if (canInstall()) {
      installArea.innerHTML = html`<button class="pill">Install the app</button>`;
      installArea.firstChild.onclick = async () => { installArea.textContent = await install() ? "Installed as an app" : HOW_TO_INSTALL; };
    } else installArea.textContent = HOW_TO_INSTALL;

    const offline = find("offline");
    offline.textContent = canWorkOffline ? "Getting ready to work without internet" : "This browser can't open the planner without internet";
    offlineReady().then(() => { offline.textContent = "Works without internet"; });
  },

  update(root, context) {
    const { store } = context;
    updatePrayerSettings(root, context);
    root.querySelector("[data-count]").textContent = `${items(countItems(store.snapshot()))} saved`;
    root.querySelector("[data-last]").textContent = lastBackup(store.get("settings", "backup")?.savedOn);
  }
};

/** Hand a file to the person: the share sheet on phones, a download elsewhere. */
async function deliver(text, name) {
  const file = new File([text], name, { type: "application/json" });
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return true;
    } catch (error) {
      if (error.name === "AbortError") return false;
    }
  }
  const link = Object.assign(document.createElement("a"), { href: URL.createObjectURL(file), download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
  return true;
}
