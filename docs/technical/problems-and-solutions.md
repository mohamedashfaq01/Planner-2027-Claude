# Problems and solutions

What went wrong or could have gone wrong while building, and what was done. Most were found by checking in the browser or by a code review before saving to Git.

## Design problems

### Two open tabs could overwrite each other
- **Problem:** with all data in one big JSON, the tab that saves last wipes out the other tab's changes. Java developers know this as a lost update.
- **Solution:** each record has its own key. When one tab saves, the browser tells the others, and they reload that record.
- **Where:** `js/store.js`

### One damaged record could break the planner
- **Problem:** a record that can't be read could stop the app from opening.
- **Solution:** the damaged text is moved aside under another name and kept. Everything else still opens, and Settings shows what happened.
- **Where:** `setAside` in `js/store.js`

### Prayer times without a new library
- **Problem:** times are needed offline, without sending the location anywhere or adding a dependency.
- **Solution:** our own calculation, about 100 lines. It was compared with a public service in world cities: within a minute, except one Asr that differed by 2 minutes. A calculation by hand agreed with ours for that one.
- **Where:** `js/prayer.js`

### Carried-over tasks appearing twice
- **Problem:** copying unfinished tasks to the next day creates duplicates.
- **Solution:** nothing is copied. The list is worked out from the planned day.
- **Where:** `tasksOn` in `js/tasks.js`

## Saving and restoring

### Choosing the wrong backup could lose everything
- **Problem:** a restore replaces the whole planner, and a browser doesn't tell the app whether a download worked.
- **Solution:** the app saves a safety file first, then waits for you to confirm that it arrived.
- **Where:** `js/views/settings.js`

### Undoing a failed restore could run out of space
- **Problem:** if storage filled up halfway, there might be no room to put the old records back.
- **Solution:** remove the newly written records first, then put the old ones back.
- **Where:** `replaceAll` in `js/store.js`

### An old form overwrote restored settings
- **Problem:** Settings was open, a backup was restored, and the prayer form still showed the old city. Changing any field saved the old city again.
- **Solution:** when the saved choices change from outside, the form is drawn again.
- **Where:** `updatePrayerSettings` in `js/views/prayer-settings.js`

### Typed text was lost when saving failed
- **Problem:** the task window closed before saving. If storage was full, the text was gone.
- **Solution:** save first and close only when it worked. Otherwise the window stays open with a message.
- **Where:** `finish` in `js/views/today.js`

## Dates and time

### The date could be one day wrong
- **Problem:** JavaScript's `toISOString()` gives the UTC date. In India, before 5:30 in the morning, that is still yesterday.
- **Solution:** dates are saved as local text, such as `"2027-01-05"`, similar to `LocalDate` in Java.
- **Where:** `localDate` in `js/rules.js`

### A tap was saved on the wrong day
- **Problem:** the screen can be up to 30 seconds old. A tap on last night's Isha just after Fajr was saved for the new day.
- **Solution:** the screen remembers which day it is showing, and the tap uses that day.
- **Where:** `dataset.day` in `js/views/home.js` and `js/views/today.js`

### "Next prayer" was already in the past
- **Problem:** it happened when the chosen city was in a time zone far from the device, for example while traveling.
- **Solution:** the app looks at the dates around today and picks the latest one whose Fajr has come. This was checked for every city in the list, through a year, from four time zones.
- **Where:** `prayerNow` in `js/prayer.js`

## Screens

### Save did nothing
- **Problem:** the browser was still checking a hidden date box with an old date in it, so it blocked the form without a message.
- **Solution:** a hidden box is also switched off (`disabled`), so it isn't checked.
- **Where:** `checkRoom` in `js/views/today.js`

### Looking at a full day removed the star
- **Problem:** choosing a day that already had its three tasks cleared the star. Going back didn't bring it back.
- **Solution:** what you want (`wantsTop`) is kept apart from what is allowed.
- **Where:** `js/views/today.js`

### Removed habits came back
- **Problem:** a habit removed in one tab returned when an old tab edited it.
- **Solution:** before changing a record, the code checks that it still exists.
- **Where:** `editHabit` in `js/habits.js`, `changeTask` in `js/tasks.js`

### Text was hard to read on bright skies
- **Problem:** white text over the bright glow was too faint, down to a contrast of 3.0. The target is 4.5.
- **Solution:** a thin dark layer over the sky, 15% for Maghrib and 30% for the others. It was then measured on all five skies.
- **Where:** `--shade` in `styles.css`

### Commas appeared under the arches
- **Problem:** a list turned straight into text gets commas between its items in JavaScript.
- **Solution:** put the list inside the `html` template, which joins it without commas.
- **Where:** `js/views/home.js`

### A double-click on an example marked the habit as done
- **Problem:** the first click added the habit, and its button moved into the same spot. The second click then landed on it and marked today.
- **Solution:** the rest of a double-click on an example is ignored, wherever it lands.
- **Where:** `isEcho` in `js/views/parts.js`

### The smiling star hopped only once
- **Problem:** CSS doesn't restart an animation when only its timing changes and the name stays the same. The second tap did nothing.
- **Solution:** a class switches the hop on, and it is removed when the hop ends. The next tap can then start it again.
- **Where:** `onanimationend` in `js/views/home.js`

## Offline use

### Changes didn't reach the device
- **Problem:** an offline app keeps showing its saved copy, even after the code changes.
- **Solution:** a fingerprint of all files. When it changes, the app offers the update.
- **Where:** `tools/stamp.js`, `sw.js`

### An older version could delete the newer copy
- **Problem:** while a new version was still being saved, the older one could tidy it away.
- **Solution:** the older version skips tidying while a newer one is being installed.
- **Where:** `activate` in `sw.js`

## Still open

| Item | What is needed |
|---|---|
| Prayer times against your mosque | Compare for a week, then adjust in Settings if needed |
| Real phone and Safari | Not tried yet |
| Two hadith translations | A scholar's check; the app says so beside them |
| Backup reminder | The rule in `isBackupDue`, `js/rules.js` |
| Font licenses | Add the full license texts before publishing |

**Adding to this file:** write the problem, the solution and where the code is, in one or two sentences each.
