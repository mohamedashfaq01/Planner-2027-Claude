// Examples for sections that are still empty. They are not saved until one is tapped,
// and they make room as the owner adds things, so three of one's own means no more examples.
// Habits show a percentage, so worship is never suggested as one.

const IDEAS = {
  top: ["Finish the hardest work task", "Learn for 30 minutes", "Call someone in the family"],
  tasks: ["Pay a bill", "Reply to messages", "Buy groceries"],
  habits: ["Drink more water", "Walk 20 minutes", "Read 10 pages"]
};

/** Three examples, less the `count` things the owner has in that section, and none that is already among `names`. */
const ideasFor = (section, count, names) => IDEAS[section].filter(idea => !names.includes(idea)).slice(0, Math.max(0, 3 - count));

function forTasks(store, section, top) {
  const tasks = store.all("tasks");
  return ideasFor(section, tasks.filter(task => task.top === top).length, tasks.map(task => task.title));
}

export const topIdeas = store => forTasks(store, "top", true);
export const taskIdeas = store => forTasks(store, "tasks", false);

export function habitIdeas(store) {
  const habits = store.all("habits");
  return ideasFor("habits", habits.length, habits.map(habit => habit.name));
}
