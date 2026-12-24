// Keeps a copy of the app on this device, so it opens without internet.
// `npm run stamp` fills in VERSION and FILES. Run it after changing any app file:
// a new VERSION is how devices notice an update.

const VERSION = "351548158b64";
const FILES = [
  "fonts/amiri-quran.woff2",
  "fonts/hanken-grotesk.woff2",
  "fonts/noto-nastaliq-urdu.woff2",
  "fonts/reem-kufi.woff2",
  "icons/icon-180.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "icons/icon.svg",
  "./",
  "js/app.js",
  "js/backup.js",
  "js/cities.js",
  "js/habits.js",
  "js/html.js",
  "js/icons.js",
  "js/ideas.js",
  "js/install.js",
  "js/prayer.js",
  "js/quotes.js",
  "js/rules.js",
  "js/scenes/arches.js",
  "js/scenes/habits.js",
  "js/scenes/index.js",
  "js/scenes/player.js",
  "js/scenes/registry.js",
  "js/scenes/year.js",
  "js/store.js",
  "js/tasks.js",
  "js/views/habits.js",
  "js/views/home.js",
  "js/views/parts.js",
  "js/views/prayer-settings.js",
  "js/views/settings.js",
  "js/views/soon.js",
  "js/views/today.js",
  "manifest.webmanifest",
  "styles.css"
];

const CACHE = `planner-${VERSION}`;
const START = new URL("./", location).pathname;

addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES.map(file => new Request(file, { cache: "reload" })))));
});

addEventListener("activate", event => {
  event.waitUntil((async () => {
    if (registration.installing) return; // a newer version is filling its copy; it will tidy up
    const old = (await caches.keys()).filter(name => name.startsWith("planner-") && name !== CACHE);
    await Promise.all(old.map(name => caches.delete(name)));
    await clients.claim();
  })());
});

// Sent when the person chooses "Update now". Until then, the version they are using stays.
addEventListener("message", event => {
  if (event.data === "update") skipWaiting();
});

addEventListener("fetch", event => {
  const { request } = event, { origin, pathname } = new URL(request.url);
  if (request.method === "GET" && origin === location.origin) event.respondWith(answer(request, pathname));
});

async function answer(request, pathname) {
  const cache = await caches.open(CACHE);
  const isStart = pathname === START || pathname === `${START}index.html`;
  return await cache.match(isStart ? START : request, { ignoreSearch: true }) ?? fetch(request);
}
