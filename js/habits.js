// What a habit is and how its days are marked. Months look like "2027-01", dates like "2027-01-05".

/** In the order new habits receive them. The shades themselves are in styles.css. */
export const COLORS = ["teal", "violet", "rose", "gold", "sky", "coral", "mint", "orchid", "lime", "peach"];

const monthOf = date => date.slice(0, 7);
const entryId = (habit, date) => `${habit.id}:${date}`;

/** The habits that belong to a month, in the order they were added. */
export function habitsIn(store, month) {
  return store.all("habits")
    .filter(({ startsOn, removedFrom }) => monthOf(startsOn) <= month && (!removedFrom || month < removedFrom))
    .sort((a, b) => a.order - b.order);
}

/** Add a habit to the month on screen. It starts today, or on the 1st when that is another month. */
export function addHabit(store, { name, color }, month, today) {
  const order = Math.max(0, ...store.all("habits").map(habit => habit.order)) + 1;
  return store.put("habits", { name, color, order, startsOn: monthOf(today) === month ? today : `${month}-01`, removedFrom: null });
}

/** Change a habit's name or color. A habit removed in another tab stays removed. */
export function editHabit(store, habit, { name, color }) {
  if (store.get("habits", habit.id)) store.put("habits", { id: habit.id, name, color });
}

export const isDone = (store, habit, date) => store.get("entries", entryId(habit, date)) !== undefined;

export function mark(store, habit, date, done) {
  const id = entryId(habit, date);
  if (done) store.put("entries", { id, habitId: habit.id, date });
  else store.remove("entries", id);
}

/**
 * The share of days done in a month so far, from 0 to 100, or null before it begins.
 * Days still to come don't count, and neither do days before the habit was added, unless they were marked.
 */
export function monthPercent(store, habit, dates, today) {
  const lived = dates.filter(date => date <= today), first = lived.findIndex(date => date >= habit.startsOn || isDone(store, habit, date));
  if (first < 0) return null;
  const counted = lived.slice(first);
  return Math.round(counted.filter(date => isDone(store, habit, date)).length / counted.length * 100);
}

/** The marked days in a month and every later one. */
export const daysFrom = (store, habit, month) => store.all("entries").filter(entry => entry.habitId === habit.id && monthOf(entry.date) >= month);

/** Take a habit out of a month and every later one. Earlier months keep it, with their marked days. */
export function removeHabit(store, habit, month) {
  const current = store.get("habits", habit.id);
  if (!current || (current.removedFrom && current.removedFrom <= month)) return; // another tab already removed it
  const days = daysFrom(store, habit, month);
  if (month <= monthOf(habit.startsOn)) store.remove("habits", habit.id);
  else store.put("habits", { id: habit.id, removedFrom: month });
  days.forEach(day => store.remove("entries", day.id));
}
