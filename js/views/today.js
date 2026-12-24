import { html } from "../html.js";
import { icons, lantern, star } from "../icons.js";
import { addDays, localDate } from "../rules.js";
import { addHabit, COLORS, habitsIn, isDone, mark } from "../habits.js";
import { hijri, isPrayed, PRAYERS, prayerNow, togglePrayer } from "../prayer.js";
import { addTask, changeTask, hasRoom, TOP, tasksOn, toggleTask } from "../tasks.js";
import { habitIdeas, taskIdeas, topIdeas } from "../ideas.js";
import { S } from "../scenes/index.js";
import { aim, play } from "../scenes/player.js";
import { checkButton, fill, ideaRows, isEcho, prayerNote, press, showDate, showTime } from "./parts.js";

const row = (task, date) => html`<div class="row">${checkButton(task, date)}<button class="more" data-edit="${task.id}" data-key="edit-${task.id}" aria-label="Change ${task.title}">${icons.more}</button></div>`;

/** How brightly the three lanterns burn. */
const share = top => top.filter(task => task.doneOn).length / TOP;

function draw(root, { store, today }) {
  const find = name => root.querySelector(`[data-${name}]`);
  const date = localDate(today), state = prayerNow(store, today), { top, others, later } = tasksOn(store, date);
  const ideas = { top: topIdeas(store), tasks: taskIdeas(store), habits: habitIdeas(store) };
  find("date").textContent = showDate(date);
  find("hijri").textContent = hijri(store, today);

  const note = prayerNote(state, today);
  find("prayers").dataset.day = state.date; // a tap belongs to the day on screen, even just after Fajr or midnight
  fill(find("prayers"), html`${PRAYERS.map((name, i) => html`<button data-key="${i}" aria-pressed="false" ${i === state.current && "aria-current=time"}>${lantern}<span><b>${name}</b><small>${state.times && showTime(state.times[i])}</small></span></button>`)}${note && html`<p class="muted">${note}</p>`}`);
  press(find("prayers"), i => isPrayed(store, state.date, i));

  fill(find("top"), html`${top.map(task => row(task, date))}${top.length < TOP && html`<button class="check empty" data-new data-key="new">${icons.plus}<span>${ideas.top.length ? "Write your own" : top.length ? "Add another" : "Add something that matters"}</span></button>`}${ideaRows(ideas.top)}`);
  fill(find("others"), html`${others.map(task => row(task, date))}${ideaRows(ideas.tasks)}`);
  for (const list of [find("top"), find("others")]) press(list, id => Boolean(store.get("tasks", id)?.doneOn));
  aim(root.querySelector("canvas"), share(top));

  find("later").hidden = !later.length;
  find("later").querySelector("summary").textContent = `Coming up (${later.length})`;
  fill(find("later").querySelector("div"), html`${later.map(task => html`<button class="coming" data-edit="${task.id}" data-key="edit-${task.id}"><span>${task.title}</span><small>${task.plannedOn === addDays(date, 1) ? "Tomorrow" : showDate(task.plannedOn)}</small></button>`)}`);

  const habits = habitsIn(store, date.slice(0, 7)).filter(habit => habit.startsOn <= date);
  find("habits").dataset.day = date;
  find("habits").hidden = !habits.length && !ideas.habits.length;
  fill(find("habits").querySelector("div"), html`${habits.map(habit => html`<button class="bead" data-habit data-key="${habit.id}" data-color="${habit.color}" aria-pressed="false"><i></i><span>${habit.name}</span></button>`)}${ideas.habits.map(idea => html`<button class="bead empty" data-idea="${idea}" data-key="${idea}" aria-label="Add the habit ${idea}">${icons.plus}<span>${idea}</span></button>`)}`);
  press(find("habits"), id => isDone(store, { id }, date));
}

export const today = {
  title: "Today",

  render: () => html`
    <header class="head">
      <div><p class="muted" data-date></p><h1 tabindex="-1">Today</h1></div>
      <p class="muted" data-hijri></p>
    </header>
    <div class="grid" data-page>
      <section class="glass full strip" aria-label="Prayers" data-prayers></section>
      <section class="glass pattern wide">
        <h2>Three things that matter</h2>
        <div class="focus"><span class="arch"><canvas aria-hidden="true"></canvas></span><div class="checks" data-top></div></div>
      </section>
      <section class="glass narrow">
        <h2>Other tasks</h2>
        <form class="quick"><input name="title" maxlength="120" autocomplete="off" aria-label="New task" placeholder="Your own task"><button class="pill">Add</button></form>
        <p class="unseen" role="status" data-said></p>
        <div class="checks quiet" data-others></div>
        <details data-later hidden><summary></summary><div></div></details>
      </section>
      <section class="glass full" data-habits hidden><h2>Habits</h2><div class="beads"></div></section>
    </div>
    <dialog class="glass" aria-labelledby="task-title">
      <form method="dialog">
        <h2 id="task-title"></h2>
        <label for="task-name">What is it?</label>
        <input id="task-name" name="title" maxlength="120" autocomplete="off" placeholder="For example: Send the proposal" required>
        <fieldset class="choices">
          <legend>When?</legend>
          <label><input type="radio" name="when" value="today"><span>Today</span></label>
          <label><input type="radio" name="when" value="tomorrow"><span>Tomorrow</span></label>
          <label><input type="radio" name="when" value="other"><span>Another day</span></label>
          <input type="date" name="day" aria-label="Which day" required>
        </fieldset>
        <label class="tick"><input type="checkbox" name="top">${star}<span>One of the three things that matter</span></label>
        <p class="muted small" data-full></p>
        <p role="alert" data-problem></p>
        <div class="actions">
          <button class="button" data-ok></button>
          <button class="pill" type="button" data-cancel>Cancel</button>
          <button class="pill" type="button" data-delete>Delete</button>
        </div>
      </form>
    </dialog>`,

  mount(root, context) {
    const { store, save } = context, dialog = root.querySelector("dialog"), form = dialog.querySelector("form"), quick = root.querySelector(".quick");
    const find = name => dialog.querySelector(`[data-${name}]`), dateNow = () => localDate(context.today);
    let task = null, wantsTop = false;

    play(root.querySelector("canvas"), S.focus, share(tasksOn(store, dateNow()).top));
    draw(root, context);

    root.querySelector("[data-page]").onclick = event => {
      const button = event.target.closest("button");
      if (isEcho(event, button) || !button) return;
      const { dataset } = button;
      if (button.closest("[data-prayers]")) save(() => togglePrayer(store, button.closest("[data-prayers]").dataset.day, Number(dataset.key)));
      else if ("task" in dataset) save(() => toggleTask(store, dataset.key, dateNow()));
      else if ("habit" in dataset) {
        const habit = { id: dataset.key }, { day } = button.closest("[data-habits]").dataset;
        save(() => mark(store, habit, day, !isDone(store, habit, day)));
      }
      else if ("idea" in dataset) addIdea(button);
      else if ("edit" in dataset) open(store.get("tasks", dataset.edit));
      else if ("new" in dataset) open(null);
    };

    /** Turn an example into a real task or habit, in the section it was shown in. */
    function addIdea(button) {
      const { idea } = button.dataset, day = dateNow(), inHabits = button.closest("[data-habits]"), top = Boolean(button.closest("[data-top]"));
      let added;
      const saved = save(() => {
        added = inHabits ? addHabit(store, { name: idea, color: COLORS[store.all("habits").length % COLORS.length] }, day.slice(0, 7), day) : addTask(store, { title: idea, top, plannedOn: day });
      });
      if (saved) root.querySelector(`[data-key="${added.id}"]`)?.focus();
    }

    quick.onsubmit = event => {
      event.preventDefault();
      const title = quick.title.value.trim();
      quick.title.focus();
      if (!title || !save(() => addTask(store, { title, plannedOn: dateNow() }))) return;
      quick.title.value = "";
      root.querySelector("[data-said]").textContent = `Added: ${title}`;
    };

    /** The day chosen in the dialog. A carried-over task left on "Today" keeps its first day. */
    function chosenDay() {
      const today = dateNow();
      if (form.when.value === "tomorrow") return addDays(today, 1);
      if (form.when.value === "other") return form.day.value;
      return task && task.plannedOn < today ? task.plannedOn : today;
    }

    /** Only three things can matter on one day. */
    function checkRoom() {
      form.day.hidden = form.when.value !== "other";
      form.day.disabled = form.day.hidden; // a hidden box with an old date must not stop the form
      const day = chosenDay() || dateNow(), room = (task?.top && day === task.plannedOn) || hasRoom(store, day, dateNow(), task?.id);
      form.top.checked = room && wantsTop;
      form.top.disabled = !room;
      find("full").textContent = room ? "" : "That day already has its three.";
    }

    function open(chosen) {
      const today = dateNow(), tomorrow = addDays(today, 1);
      task = chosen;
      form.title.value = task?.title ?? "";
      form.when.value = !task || task.plannedOn <= today ? "today" : task.plannedOn === tomorrow ? "tomorrow" : "other";
      form.day.min = today;
      form.day.value = form.when.value === "other" ? task.plannedOn : addDays(today, 2);
      wantsTop = task ? task.top : true;
      checkRoom();
      find("problem").textContent = "";
      dialog.querySelector("h2").textContent = task ? "Change task" : "Add something that matters";
      find("ok").textContent = task ? "Save" : "Add";
      find("delete").hidden = !task;
      find("delete").textContent = "Delete";
      dialog.showModal();
    }

    form.onchange = event => {
      if (event.target === form.top) wantsTop = form.top.checked;
      checkRoom();
    };

    /** Save, then close. If it can't be saved, everything typed stays. */
    function finish(change) {
      let id = task?.id;
      if (!save(() => { id = change()?.id ?? id; })) return void (find("problem").textContent = "This couldn't be saved on this device. What you typed is still here.");
      dialog.close();
      // The lists were redrawn, so return the keyboard to the task, or to the nearest place to go on.
      const button = root.querySelector(`[data-page] [data-edit="${id}"]`);
      button?.focus();
      if (!button || document.activeElement !== button) (root.querySelector("[data-new]") ?? quick.querySelector("button")).focus();
    }

    find("cancel").onclick = () => dialog.close();
    find("delete").onclick = () => {
      if (find("delete").textContent === "Delete") find("delete").textContent = "Yes, delete it";
      else finish(() => store.remove("tasks", task.id));
    };
    form.onsubmit = event => {
      event.preventDefault();
      const title = form.title.value.trim();
      if (!title) { form.title.value = ""; return void form.reportValidity(); }
      const fields = { title, top: form.top.checked, plannedOn: chosenDay() };
      finish(() => task ? changeTask(store, task.id, fields) : addTask(store, fields));
    };
  },

  update: draw,
  newDay: draw
};
