# How each feature works

Each part gives the idea first, then the file to open.

## Tasks

Files: `js/tasks.js`, `js/views/today.js`

A task has a planned day (`plannedOn`) and a finished day (`doneOn`, empty until done). Today shows:

- everything finished today, and
- everything unfinished that was planned for today **or earlier**.

In SQL it would be:

```sql
SELECT * FROM tasks
WHERE done_on = :today
   OR (done_on IS NULL AND planned_on <= :today)
```

**Carried-over tasks** come free with this rule. A task from yesterday still matches, so it stays on Today with the label "From yesterday". No nightly job runs and no copy is made, so it can't appear twice.

**Three things that matter:** a task can be marked `top`. Each day has room for three. When a day is full, the star can't be chosen.

## Examples in empty sections

File: `js/ideas.js`

A new planner shows three examples in each empty section: the top three, other tasks and habits. Tapping one adds it as a real task or habit.

- The examples are **not saved data**. They are a fixed list in the code, so they never affect percentages or backups.
- The number shown is 3 minus what you already have in that section. After three of your own, they are gone.
- Prayers and other worship are never suggested as habits, because habits show a percentage.

Goals, Week and Review show three examples too, only to read, until those screens are built.

## Prayer times

Files: `js/prayer.js`, `js/cities.js`, `js/views/prayer-settings.js`

The times come from the sun's position, calculated in our own code:

| Prayer | Starts when |
|---|---|
| Fajr | the sun is a set angle below the horizon, before sunrise |
| Dhuhr | the sun is at its highest point |
| Asr | a shadow reaches a set length: standard, or Hanafi (later) |
| Maghrib | the sun sets |
| Isha | the sun is a set angle below the horizon, or a fixed time after sunset |

The angles depend on the **calculation method**, such as Karachi or Umm al-Qura. You choose the city, method and Asr time in Settings. You can also move each prayer by up to 15 minutes to match your mosque.

Three rules:

- **A prayer day runs from Fajr to Fajr.** Isha marked at 12:30 at night belongs to the evening before.
- **Prayers are never scored.** Marking one lights a lantern, and there is no percentage.
- **The sky follows the current prayer.** The app sets `data-now` on the page, and the CSS changes the colors.

The code checks the time every 30 seconds while the app is open.

## Habits

Files: `js/habits.js`, `js/views/habits.js`

Habits are on the left and the days of the month run across. A marked day is one `entries` record. Unmarking removes it.

**Percentage:** days marked, divided by the days passed so far.

- Example: 20 days marked by the 25th is 20 / 25 = 80%.
- Future days don't count, so they can't lower it.
- A habit added on the 15th counts from the 15th.
- Today counts as a passed day, so the number can rise when you mark it.

**Removing a habit** hides it from the month on screen and later ones. Earlier months keep it, because the record gets a `removedFrom` month.

The same habits appear on Today for quick ticking. Both screens use the same records.

## Daily quotes

File: `js/quotes.js`

There are three lists: Islamic, English and shairi. The day number picks one from each list, using the remainder after division (`%`). The same date always gives the same quotes, on any device, and nothing is saved. "Another three" moves one step ahead.

Each list has 7 quotes today, so they repeat weekly. Every quote shows its source.

## Pictures

Files: `js/scenes/`

The arches and lanterns are drawn with code on a `<canvas>`, similar to `Graphics2D` in Java. `player.js` runs the animation and saves battery:

- only pictures on screen are drawn
- about 30 drawings a second while something moves, and about 6 when it rests
- no movement if the device asks for reduced motion

The five prayer buttons are real HTML buttons placed over the picture, so the keyboard and screen readers can use them.

## Backup and restore

Files: `js/backup.js`, `js/views/settings.js`

A backup is one JSON file with every record. Restore works in this order:

1. Read the whole file and check every record. If anything is wrong, stop. Nothing has changed.
2. Save what is on the device now to a second file, and ask you to confirm it arrived.
3. Write the backup's records, then remove what is left over.
4. If writing fails, put everything back as it was.

It behaves like a database transaction: all or nothing.

## Checking the work

- The 68 existing tests cover saving, backups, dates, safe text, offline files and habits. They run before each commit.
- Tasks, prayer times and the screens are checked by using them in the browser.
- By the owner's choice, no new test cases are added.
