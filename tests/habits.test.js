import { test } from "node:test";
import assert from "node:assert/strict";
import { createStore, StoreError } from "../js/store.js";
import { addHabit, editHabit, habitsIn, isDone, mark, removeHabit } from "../js/habits.js";
import { FakeStorage } from "./helpers/fake-storage.js";

const setup = () => {
  const storage = new FakeStorage();
  return { storage, store: createStore(storage) };
};
const add = (store, name, month = "2027-01", today = `${month}-05`) => addHabit(store, { name, color: "teal" }, month, today);
const names = (store, month) => habitsIn(store, month).map(habit => habit.name);
const reopen = storage => createStore(storage);

test("habits are listed in the order added, whatever order storage returns them", () => {
  const { storage, store } = setup();
  ["Fajr", "Read", "Walk"].forEach(name => add(store, name));
  const shuffled = new FakeStorage(Object.fromEntries([...storage.items].reverse()));
  assert.deepEqual(names(reopen(shuffled), "2027-01"), ["Fajr", "Read", "Walk"]);
});

test("a habit starts today in the current month, and on the 1st in any other month", () => {
  const { store } = setup();
  assert.equal(add(store, "now", "2026-12", "2026-12-31").startsOn, "2026-12-31");
  assert.equal(add(store, "next", "2027-01", "2026-12-31").startsOn, "2027-01-01");
  assert.equal(add(store, "past", "2026-11", "2026-12-31").startsOn, "2026-11-01");
  assert.equal(add(store, "same month, other year", "2027-12", "2026-12-31").startsOn, "2027-12-01");
});

test("a habit shows from its starting month until the month it was removed from, across a year end", () => {
  const { store } = setup();
  const habit = add(store, "Read", "2026-12", "2026-12-31");
  assert.deepEqual(names(store, "2026-11"), []);
  assert.deepEqual(names(store, "2027-01"), ["Read"]);
  removeHabit(store, habit, "2027-02");
  assert.deepEqual(names(store, "2026-12"), ["Read"]);
  assert.deepEqual(names(store, "2027-01"), ["Read"]);
  assert.deepEqual(names(store, "2027-02"), []);
  assert.deepEqual(names(store, "2028-01"), []);
});

test("marks and unmarks survive reopening, one entry per marked day", () => {
  const { storage, store } = setup();
  const habit = add(store, "Read");
  mark(store, habit, "2027-01-31", true);
  mark(store, habit, "2027-01-31", true);
  mark(store, habit, "2027-02-01", true);
  assert.equal(reopen(storage).all("entries").length, 2);
  mark(store, habit, "2027-01-31", false);
  const again = reopen(storage);
  assert.equal(isDone(again, habit, "2027-01-31"), false);
  assert.equal(isDone(again, habit, "2027-02-01"), true);
  assert.equal(again.all("entries").length, 1);
});

test("renaming and recoloring keep the marks, the start and the place in the list", () => {
  const { storage, store } = setup();
  const habit = add(store, "Read");
  add(store, "Walk");
  mark(store, habit, "2027-01-06", true);
  // The same call the Edit dialog makes.
  store.put("habits", { id: habit.id, name: "Read Quran", color: "rose" });
  const again = reopen(storage);
  assert.deepEqual(names(again, "2027-01"), ["Read Quran", "Walk"]);
  assert.equal(habitsIn(again, "2027-01")[0].color, "rose");
  assert.equal(isDone(again, habit, "2027-01-06"), true);
});

test("removing from January keeps December and leaves other habits alone", () => {
  const { storage, store } = setup();
  const gone = add(store, "Read", "2026-12", "2026-12-01"), stays = add(store, "Walk", "2026-12", "2026-12-01");
  const dates = ["2026-12-31", "2027-01-01", "2027-03-15"];
  for (const habit of [gone, stays]) dates.forEach(date => mark(store, habit, date, true));
  removeHabit(store, gone, "2027-01");
  const again = reopen(storage);
  assert.deepEqual(dates.map(date => isDone(again, gone, date)), [true, false, false]);
  assert.deepEqual(dates.map(date => isDone(again, stays, date)), [true, true, true]);
  assert.deepEqual(names(again, "2026-12"), ["Read", "Walk"]);
  assert.deepEqual(names(again, "2027-01"), ["Walk"]);
});

test("removing in the starting month deletes the habit and its marks", () => {
  const { storage, store } = setup();
  const habit = add(store, "Read", "2027-01", "2027-01-20");
  mark(store, habit, "2027-01-02", true);
  mark(store, habit, "2027-02-02", true);
  removeHabit(store, habit, "2027-01");
  const again = reopen(storage);
  assert.deepEqual(again.all("habits"), []);
  assert.deepEqual(again.all("entries"), []);
});

test("when storage refuses a write, nothing is reported as marked, added or removed", () => {
  const { storage, store } = setup();
  const habit = add(store, "Read");
  mark(store, habit, "2027-01-05", true);
  storage.writeError = "QuotaExceededError";
  assert.throws(() => mark(store, habit, "2027-01-06", true), StoreError);
  assert.throws(() => mark(store, habit, "2027-01-05", false), StoreError);
  assert.throws(() => add(store, "Walk"), StoreError);
  assert.throws(() => removeHabit(store, habit, "2027-02"), StoreError);
  for (const seen of [store, reopen(storage)]) {
    assert.equal(isDone(seen, habit, "2027-01-06"), false);
    assert.equal(isDone(seen, habit, "2027-01-05"), true);
    assert.deepEqual(names(seen, "2027-02"), ["Read"]);
  }
});

// Two tabs: the second one removes a habit while the first still has its dialog open.
const removedElsewhere = () => {
  const { storage, store } = setup();
  const habit = add(store, "Read");
  const other = reopen(storage);
  removeHabit(other, habit, "2027-01");
  store.refresh(`p27:habits:${habit.id}`);
  return { storage, store, habit };
};

test("confirming Remove for a habit another tab already removed does not break the Habits screen", () => {
  const { storage, store, habit } = removedElsewhere();
  removeHabit(store, habit, "2027-02");
  assert.deepEqual(habitsIn(reopen(storage), "2027-02"), []);
});

test("saving an edit to a habit another tab already removed does not break the Habits screen", () => {
  const { storage, store, habit } = removedElsewhere();
  editHabit(store, habit, { name: "Read more", color: "rose" });
  assert.deepEqual(habitsIn(reopen(storage), "2027-01"), []);
});

test("removing a habit from a later month never brings it back in the months between", () => {
  const { store } = setup(), habit = add(store, "Read");
  removeHabit(store, habit, "2027-02");
  removeHabit(store, habit, "2027-04"); // an older question, answered in another tab
  assert.deepEqual(names(store, "2027-01"), ["Read"]);
  assert.deepEqual(names(store, "2027-03"), []);
});
