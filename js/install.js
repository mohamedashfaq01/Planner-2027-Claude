// Installing the app, working offline, and updating only when the person chooses.

let prompt = null;

addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  prompt = event;
});

export const canInstall = () => prompt !== null;
export const isInstalled = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

/** Ask to install. Returns true when the person agreed. */
export async function install() {
  const answer = await prompt?.prompt();
  prompt = null; // a browser lets each prompt be used once
  return answer?.outcome === "accepted";
}

export const canWorkOffline = "serviceWorker" in navigator;

/** Resolves once the app can open without internet. */
export const offlineReady = () => navigator.serviceWorker?.ready ?? new Promise(() => {});

/** Start the offline worker. `onUpdate(apply)` is called when a new version is waiting. */
export async function startOffline(onUpdate) {
  if (!canWorkOffline) return;
  let updating = false, newest = null;
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (updating) location.reload(); });

  const registration = await navigator.serviceWorker.register("sw.js");
  const offer = worker => {
    const alreadyOffered = newest !== null;
    newest = worker;
    if (!alreadyOffered) onUpdate(() => {
      if (newest.state !== "installed") return location.reload(); // another tab has already updated
      updating = true;
      newest.postMessage("update");
    });
  };

  if (registration.waiting && navigator.serviceWorker.controller) offer(registration.waiting);
  registration.addEventListener("updatefound", () => {
    const worker = registration.installing;
    worker.addEventListener("statechange", () => {
      if (worker.state === "installed" && navigator.serviceWorker.controller) offer(worker);
    });
  });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) registration.update().catch(() => {}); });
}
