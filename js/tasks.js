// Tasks and the three that matter most. A task keeps the day it was planned for:
// "carried over" is worked out from that day, so nothing is copied and nothing shows twice.

export const TOP = 3;
const byOrder = (a, b) => a.order - b.order;
const byDay = (a, b) => a.plannedOn.localeCompare(b.plannedOn) || byOrder(a, b);

/** Today's list: everything finished today, and everything unfinished that was planned for today or earlier. */
export function tasksOn(store, today) {
  const all = store.all("tasks");
  const mine = all.filter(task => task.doneOn ? task.doneOn === today : task.plannedOn <= today).sort(byOrder);
  const top = mine.filter(task => task.top).slice(0, TOP);
  return {
    top,
    others: mine.filter(task => !top.includes(task)),
    later: all.filter(task => !task.doneOn && task.plannedOn > today).sort(byDay)
  };
}

export const isCarriedOver = (task, today) => !task.doneOn && task.plannedOn < today;

/** Is there still room among the three for that day, leaving out one task? */
export function hasRoom(store, day, today, exceptId) {
  const { top, later } = tasksOn(store, today);
  const taken = day <= today ? top : later.filter(task => task.top && task.plannedOn === day);
  return taken.filter(task => task.id !== exceptId).length < TOP;
}

export function addTask(store, { title, top = false, plannedOn }) {
  const order = Math.max(0, ...store.all("tasks").map(task => task.order)) + 1;
  return store.put("tasks", { title, top, plannedOn, order, doneOn: null });
}

/** Change a task. One that was deleted in another tab stays deleted. */
export function changeTask(store, id, fields) {
  if (store.get("tasks", id)) store.put("tasks", { id, ...fields });
}

export function toggleTask(store, id, today) {
  changeTask(store, id, { doneOn: store.get("tasks", id)?.doneOn ? null : today });
}
