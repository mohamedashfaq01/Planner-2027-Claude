import { test } from "node:test";
import assert from "node:assert/strict";
import { BackupError, buildBackup, countItems, readBackup } from "../js/backup.js";
import { COLLECTIONS, createStore } from "../js/store.js";
import { FakeStorage } from "./helpers/fake-storage.js";

function filled() {
  const store = createStore(new FakeStorage({ "p27:tasks:bad": "half a rec" }));
  store.put("tasks", { id: "a", title: "Read \"Kahf\" — جمعة" });
  store.put("tasks", { id: "gone" });
  store.remove("tasks", "gone");
  store.put("habits", { id: "h", versions: [{ target: 2 }] });
  store.put("settings", { id: "city", name: "Chennai" });
  return store;
}

test("a backup restores every record, including deletion markers", () => {
  const source = filled(), date = new Date("2027-03-01T10:00:00Z");
  const backup = readBackup(buildBackup(source, date));
  const target = createStore(new FakeStorage());
  target.put("goals", { id: "only-here" });
  target.replaceAll(backup.records);
  assert.deepEqual(target.snapshot(), source.snapshot());
  assert.equal(backup.savedAt.getTime(), date.getTime());
  assert.equal(backup.count, 2);
});

test("damaged entries are included in the backup file", () => {
  const file = JSON.parse(buildBackup(filled()));
  assert.deepEqual(file.damaged.map(item => item.text), ["half a rec"]);
});

test("the item count ignores settings and deleted records", () => {
  assert.equal(countItems(filled().snapshot()), 2);
});

const good = () => JSON.parse(buildBackup(filled()));
const changed = change => {
  const file = good();
  change(file);
  return JSON.stringify(file);
};
const refused = message => error => error instanceof BackupError && message.test(error.message);
const notBackup = /isn't a planner backup/, damaged = /is damaged/, newer = /newer version/;

const BAD_FILES = [
  ["ordinary text", "hello", notBackup],
  ["an empty file", "", notBackup],
  ["a cut-off file", JSON.stringify(good()).slice(0, 80), /incomplete/],
  ["another app's file", '{"app":"todo","format":1}', notBackup],
  ["null", "null", notBackup],
  ["a list", "[]", notBackup],
  ["a newer format", changed(file => { file.format = 2; }), newer],
  ["no records", changed(file => { delete file.records; }), damaged],
  ["records as a list", changed(file => { file.records = []; }), damaged],
  ["a missing collection", changed(file => { delete file.records.reviews; }), damaged],
  ["an unknown collection", changed(file => { file.records.recipes = []; }), damaged],
  ["a collection that is not a list", changed(file => { file.records.goals = {}; }), damaged],
  ["a malformed record", changed(file => { delete file.records.tasks[0].updatedAt; }), damaged],
  ["a null record", changed(file => { file.records.tasks.push(null); }), damaged],
  ["a duplicate id", changed(file => { file.records.tasks.push(file.records.tasks[0]); }), damaged],
  ["a bad date", changed(file => { file.savedAt = "yesterday-ish"; }), damaged]
];
for (const [label, text, message] of BAD_FILES) {
  test(`${label} is refused with a clear message`, () => {
    assert.throws(() => readBackup(text), refused(message));
  });
}

test("the unchanged sample file is accepted", () => {
  assert.equal(Object.keys(readBackup(changed(() => {})).records).length, COLLECTIONS.length);
});
