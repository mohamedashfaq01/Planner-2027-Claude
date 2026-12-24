import { test } from "node:test";
import assert from "node:assert/strict";
import { createStore, openStorage, StoreError } from "../js/store.js";
import { FakeStorage } from "./helpers/fake-storage.js";

const clock = (start = 1000) => {
  const time = { value: start };
  time.now = () => time.value;
  return time;
};
const record = (id, fields = {}) => JSON.stringify({ id, updatedAt: 1, deletedAt: null, ...fields });
const failsBecause = reason => error => error instanceof StoreError && error.reason === reason;

test("a saved task is still there after reopening", () => {
  const storage = new FakeStorage();
  const saved = createStore(storage).put("tasks", { title: "Read" });
  assert.deepEqual(createStore(storage).get("tasks", saved.id), saved);
});

test("changing one field keeps the others", () => {
  const storage = new FakeStorage(), store = createStore(storage);
  store.put("tasks", { id: "a", title: "Read", priority: 1 });
  store.put("tasks", { id: "a", priority: 2 });
  const found = createStore(storage).get("tasks", "a");
  assert.equal(found.title, "Read");
  assert.equal(found.priority, 2);
});

test("a deleted task stays deleted after reopening, and its marker is kept", () => {
  const storage = new FakeStorage(), store = createStore(storage);
  store.put("tasks", { id: "a", title: "Read" });
  store.remove("tasks", "a");
  const again = createStore(storage);
  assert.equal(again.get("tasks", "a"), undefined);
  assert.deepEqual(again.all("tasks"), []);
  assert.equal(typeof again.snapshot().tasks[0].deletedAt, "number");
});

test("adding a deleted id again gives a fresh record with a later time", () => {
  const time = clock(), store = createStore(new FakeStorage(), { now: time.now });
  store.put("tasks", { id: "a", title: "Old", priority: 1 });
  store.remove("tasks", "a");
  const marker = store.snapshot().tasks[0];
  time.value = 5;
  const saved = store.put("tasks", { id: "a", title: "New" });
  assert.equal(saved.priority, undefined);
  assert.equal(saved.deletedAt, null);
  assert.ok(saved.updatedAt > marker.updatedAt);
});

test("the change time moves forward even when the device clock goes back", () => {
  const storage = new FakeStorage(), time = clock(5000);
  const first = createStore(storage, { now: time.now }).put("tasks", { id: "a", title: "1" });
  time.value = 10;
  const later = createStore(storage, { now: time.now });
  const second = later.put("tasks", { id: "a", title: "2" });
  assert.ok(second.updatedAt > first.updatedAt);
  later.remove("tasks", "a");
  assert.ok(later.snapshot().tasks[0].updatedAt > second.updatedAt);
});

test("records handed out cannot be changed behind the store's back", () => {
  const storage = new FakeStorage(), store = createStore(storage);
  const saved = store.put("habits", { id: "a", name: "Walk", versions: [{ target: 1 }] });
  for (const held of [saved, store.get("habits", "a"), store.all("habits")[0], createStore(storage).get("habits", "a")]) {
    assert.throws(() => { held.name = "Run"; }, TypeError);
    assert.throws(() => { held.versions[0].target = 9; }, TypeError);
  }
});

for (const [label, errorName, reason] of [["full", "QuotaExceededError", "full"], ["blocked", "SecurityError", "blocked"]]) {
  test(`when storage is ${label}, no change is shown as saved`, () => {
    const storage = new FakeStorage(), store = createStore(storage);
    store.put("tasks", { id: "a", title: "Kept" });
    const before = storage.contents(), shown = store.snapshot();
    let told = 0;
    store.subscribe(() => told++);
    storage.writeError = errorName;
    assert.throws(() => store.put("tasks", { id: "a", title: "Changed" }), failsBecause(reason));
    assert.throws(() => store.put("tasks", { id: "b", title: "New" }), failsBecause(reason));
    assert.throws(() => store.remove("tasks", "a"), failsBecause(reason));
    assert.deepEqual(store.snapshot(), shown);
    assert.deepEqual(storage.contents(), before);
    assert.equal(told, 0);
  });
}

test("with no storage at all, saving says it is blocked", () => {
  const store = createStore(null);
  assert.equal(store.blocked, true);
  assert.throws(() => store.put("tasks", { id: "a" }), failsBecause("blocked"));
  assert.throws(() => store.replaceAll({}), failsBecause("blocked"));
  assert.deepEqual(store.all("tasks"), []);
  assert.deepEqual(store.damaged(), []);
});

test("a full storage is still opened and read; a blocked or full empty one is not", t => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  t.after(() => Object.defineProperty(globalThis, "localStorage", original));
  const use = get => Object.defineProperty(globalThis, "localStorage", { configurable: true, get });

  const full = new FakeStorage({ "p27:tasks:a": record("a") });
  full.writeError = "QuotaExceededError";
  use(() => full);
  assert.equal(openStorage(), full);
  full.items.clear();
  assert.equal(openStorage(), null);
  use(() => { throw new Error("SecurityError"); });
  assert.equal(openStorage(), null);
});

const DAMAGED_ENTRIES = {
  "broken text": '{"id":"bad","title":"Half',
  "the wrong shape": '{"id":"bad","title":"No times"}',
  "an id that does not match its key": record("someone-else")
};
for (const [label, text] of Object.entries(DAMAGED_ENTRIES)) {
  test(`an entry with ${label} is kept word for word and the rest still loads`, () => {
    const storage = new FakeStorage({ "p27:tasks:bad": text, "p27:tasks:good": record("good") });
    const store = createStore(storage);
    assert.deepEqual(store.all("tasks").map(item => item.id), ["good"]);
    assert.deepEqual(store.damaged().map(item => item.text), [text]);
    store.put("tasks", { id: "bad", title: "Written later" });
    const again = createStore(storage);
    assert.deepEqual(again.damaged().map(item => item.text), [text]);
  });
}

test("a planner where everything is damaged does not look like a new one", () => {
  const store = createStore(new FakeStorage({ "p27:tasks:bad": "nonsense" }));
  assert.equal(store.damaged().length, 1);
});

test("a damaged entry that cannot be moved stays untouched and cannot be written over", () => {
  const storage = new FakeStorage({ "p27:tasks:bad": "nonsense", "p27:tasks:good": record("good") });
  storage.limit = storage.used;
  const store = createStore(storage);
  assert.deepEqual(store.damaged(), [{ key: "p27:tasks:bad", text: "nonsense" }]);
  assert.equal(store.all("tasks").length, 1);
  storage.limit = Infinity;
  assert.throws(() => store.put("tasks", { id: "bad", title: "x" }), failsBecause("damaged"));
  store.remove("tasks", "bad");
  assert.throws(() => store.replaceAll({ tasks: [JSON.parse(record("bad"))] }), failsBecause("damaged"));
  assert.deepEqual(createStore(storage).damaged().map(item => item.text), ["nonsense"]);
});

test("a stuck damaged entry that gets moved later is listed once, with its text", () => {
  const storage = new FakeStorage({ "p27:tasks:bad": "nonsense" });
  storage.limit = storage.used;
  const store = createStore(storage);
  storage.limit = Infinity; // room has been freed
  store.refresh(null);
  assert.deepEqual(store.damaged().map(item => item.text), ["nonsense"]);
  store.put("tasks", { id: "bad", title: "Written after the move" });
});

test("two tabs changing different records lose nothing", () => {
  const storage = new FakeStorage(), one = createStore(storage), two = createStore(storage);
  one.put("tasks", { id: "a", title: "From one" });
  two.put("tasks", { id: "b", title: "From two" });
  assert.deepEqual(createStore(storage).all("tasks").map(item => item.id).sort(), ["a", "b"]);
});

test("a tab picks up the other tab's change, deletion and clearing", () => {
  const storage = new FakeStorage(), one = createStore(storage), two = createStore(storage);
  let told = 0;
  two.subscribe(() => told++);
  one.put("tasks", { id: "a", title: "First" });
  two.refresh("p27:tasks:a");
  assert.equal(two.get("tasks", "a").title, "First");
  one.remove("tasks", "a");
  two.refresh("p27:tasks:a");
  assert.equal(two.get("tasks", "a"), undefined);
  one.put("tasks", { id: "b" });
  two.refresh(null);
  assert.ok(two.get("tasks", "b"));
  storage.items.clear();
  two.refresh(null);
  assert.deepEqual(two.all("tasks"), []);
  assert.equal(told, 4);
  two.refresh("someone-elses-key");
  assert.equal(told, 4);
});

const OTHER_KEYS = { "another-app": "keep", "p27:recipes:1": "from a later version" };

test("restoring replaces every record and leaves other keys alone", () => {
  const storage = new FakeStorage(OTHER_KEYS), store = createStore(storage);
  store.put("tasks", { id: "old" });
  store.put("habits", { id: "old" });
  let told = 0;
  store.subscribe(() => told++);
  store.replaceAll({ tasks: [JSON.parse(record("new"))] });
  assert.deepEqual(store.all("tasks").map(item => item.id), ["new"]);
  assert.deepEqual(store.all("habits"), []);
  assert.deepEqual(storage.contents(), { ...OTHER_KEYS, "p27:tasks:new": record("new") });
  assert.equal(told, 1);
});

test("a restore that does not fit changes nothing", () => {
  const storage = new FakeStorage(OTHER_KEYS), store = createStore(storage);
  store.put("tasks", { id: "old", title: "Precious" });
  const before = storage.contents(), shown = store.snapshot();
  storage.limit = storage.used + 50;
  const tooBig = [record("first"), record("huge", { title: "x".repeat(500) })].map(text => JSON.parse(text));
  assert.throws(() => store.replaceAll({ tasks: tooBig }), failsBecause("full"));
  assert.deepEqual(storage.contents(), before);
  assert.deepEqual(store.snapshot(), shown);
});

test("the screen is told once per change and can stop listening", () => {
  const store = createStore(new FakeStorage());
  let told = 0;
  const stop = store.subscribe(() => told++);
  store.put("tasks", { id: "a" });
  store.put("tasks", { id: "a", title: "x" });
  store.remove("tasks", "a");
  store.remove("tasks", "a");
  assert.equal(told, 3);
  stop();
  store.put("tasks", { id: "b" });
  assert.equal(told, 3);
});

test("a deleted record leaves only a marker, so its text is really gone", () => {
  const storage = new FakeStorage(), store = createStore(storage);
  store.put("tasks", { id: "a", title: "private words" });
  store.remove("tasks", "a");
  assert.ok(!Object.values(storage.contents()).join().includes("private words"));
  assert.deepEqual(Object.keys(store.snapshot().tasks[0]).sort(), ["deletedAt", "id", "updatedAt"]);
});

test("a restore that doesn't fit is fully undone, even when storage is nearly full", () => {
  const entries = {};
  for (const id of ["a", "b", "c"]) entries[`p27:tasks:${id}`] = record(id, { title: "x".repeat(id === "a" ? 10 : 200) });
  const storage = new FakeStorage(entries), before = storage.contents(), store = createStore(storage);
  storage.limit = storage.used + 60;
  // "b" shrinks, "a" and "new" grow into its room, then the rest does not fit.
  const next = [["b", 1], ["a", 200], ["new", 5], ["more", 900]].map(([id, size]) => JSON.parse(record(id, { title: "y".repeat(size) })));
  assert.throws(() => store.replaceAll({ tasks: next }), failsBecause("full"));
  assert.deepEqual(storage.contents(), before);
});
