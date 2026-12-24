# Architecture

## The core idea

**The browser is the whole application.** In a normal full stack project, the browser calls a server, and the server calls a database. Here, all three layers live inside the browser.

```text
Typical Java project                This project
--------------------                ------------
React or JSP page                   js/views/*.js        screens
Spring @Service                     js/tasks.js          rules
                                    js/habits.js
                                    js/prayer.js
Spring @Repository                  js/store.js          saving and loading
MySQL or PostgreSQL                 Local Storage        data on the device
```

Why this way: the app has one user, must open fast and must work offline. A server would add cost, login and hosting before it was needed. Login and sync come later, on top of this.

## The layers

```text
index.html
    |
js/app.js            starts the app, switches screens, follows the clock
    |
js/views/            draws screens and handles taps
    |          \
    |           js/scenes/      draws the pictures (arches, lanterns)
    |
js/tasks.js  js/habits.js  js/prayer.js  js/quotes.js      business rules
    |
js/store.js          the only planner code that reads or writes saved records
    |
Local Storage
```

| File | Job | Closest Java idea |
|---|---|---|
| `js/app.js` | Startup, moving between screens, messages | `main` class and front controller |
| `js/views/*.js` | One file per screen | Controller and template together |
| `js/tasks.js`, `js/habits.js`, `js/prayer.js` | Rules for each topic | `@Service` |
| `js/rules.js` | Small date functions | Utility class with static methods |
| `js/store.js` | Save, load, delete | `@Repository` |
| `js/backup.js` | Build and check backup files | Export and import service |
| `js/html.js` | Build page text safely | Template engine that escapes output |
| `sw.js` | Keep a copy of the app for offline use | Local cache or proxy |
| `styles.css` | All styling | |

## What happens when you tick a task

```text
1. You tap the star           js/views/today.js   click handler
2. save(() => toggleTask())   js/app.js           handles a failed save
3. toggleTask()               js/tasks.js         sets doneOn to today
4. store.put()                js/store.js         writes to Local Storage
5. store tells listeners      js/store.js         "something changed"
6. the screen updates         js/views/today.js   update()
```

This is the **observer pattern**. A screen never updates itself after a tap. It saves, the store announces the change, and the screen redraws from saved data. So the screen shows what was really saved.

## A screen

There is no React or Angular. Each screen is an object with a few functions:

```js
export const today = {
  title: "Today",
  render: () => html`...`,        // the first HTML
  mount(root, context) { },       // connect clicks, once
  update(root, context) { },      // data changed, or time passed
  newDay(root, context) { }       // midnight passed while it was open
};
```

`context` is passed in and holds `store`, `save` and `today`. It works like dependency injection, done by hand. Screens change by the part of the address after `#`, such as `#today` or `#habits`.

## Data

Each record is one JSON text under its own key:

```text
key    p27:tasks:6f1c...
value  { "id": "6f1c...", "title": "Buy milk", "top": false,
         "plannedOn": "2027-01-05", "doneOn": null, "order": 4,
         "updatedAt": 1798761600000, "deletedAt": null }
```

| Collection | Holds | ID |
|---|---|---|
| `tasks` | title, planned day, one of the top three or not, order, day finished | random |
| `habits` | name, color, order, start date, month it was removed from | random |
| `entries` | one record for each habit done on a day | habit + date |
| `prayers` | one record for each prayer marked on a day | date + prayer |
| `settings` | prayer choices, date of the last backup | fixed name |

`goals`, `milestones`, `progress`, `events` and `reviews` are reserved for later steps.

Four choices to know:

1. **One key per record**, not one big JSON. Two open tabs can't overwrite each other's work, and one damaged record can't spoil the rest.
2. **IDs built from the content** for entries and prayers, like a composite key in SQL. The same day can't be saved twice.
3. **Soft delete.** Deleting keeps a small marker with `deletedAt` and removes the content. Later, sync can tell another device about the deletion.
4. **Calculated, not saved.** "Carried over", habit percentages and prayer times are worked out each time. Nothing can go out of date.

Records are frozen after loading, like immutable objects in Java. To change one, call `store.put`.

## Working offline

`sw.js` is a **service worker**: a script the browser runs between the app and the network.

1. On the first visit it saves a copy of every app file.
2. After that, the app opens from this copy, with or without internet.
3. `npm run stamp` calculates a fingerprint (SHA-256) of all app files and writes it into `sw.js`.
4. When the fingerprint changes, the browser fetches the new version and the app offers "Update now". It never updates in the middle of your work.

If you change a file and forget to stamp, a test fails and reminds you.

## Safety

- **Typed text is never run as code.** `js/html.js` escapes every value, which protects against XSS (script injection).
- **Only the app's own files can load.** A Content Security Policy in `index.html` blocks outside scripts.
- **Location stays on the device.** Prayer times are calculated locally, and a location from the device is rounded to about 1 km.
- **Not encrypted.** Anyone who can use your unlocked device and browser profile can read the planner. The same goes for a backup file.

## Limits today

- Data is on one device. Clearing the browser's site data removes the planner, so save backups.
- Browsers usually allow about 5 MB. The plan estimates about 1 MB for a year.
