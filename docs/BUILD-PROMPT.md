# Build prompt

Everything needed to build this planner again with Claude Code, collected from the whole project: the idea, the answers, the design changes, the rules and the lessons learned.

- **Part 1** is how to use it.
- **Part 2** is the prompt to copy.
- **Part 3** is the story: the original requests in order, and what each one changed.

## Part 1: How to use it

**If you want exactly the same app,** copy this repository. That is the only way to get an identical result.

**If you want Claude Code to build it for you,** use the prompt in Part 2. You will get the same features, rules and style. The drawings and small details will differ, because Claude writes new code each time.

1. Make an empty folder and open Claude Code in it.
2. Save the prompt from Part 2 there as `PROMPT.md`.
3. Replace the words in `[BRACKETS]`.
4. Type: `Read PROMPT.md. Give me a plan for step 1 and wait for my OK.`
5. Try each step yourself before you say "go on".

Tips:

- You need Python 3 (to open the app locally) and Node.js (to run the tests).
- Use a stronger model for design, planning and hard bugs, and a faster one for everyday coding.
- Work in one step per session. A long session is slower and forgets details.
- If you already have a picture of a look you like, attach it. Pictures explain taste better than words.

## Part 2: The prompt

````text
# Build a personal life planner

You are building a personal planner for one person, called "My [YEAR]".
Owner's name: [YOUR NAME]. I am a [YOUR JOB OR EXPERIENCE], so explain things at that level, in simple English.

## The problem and the idea
My tasks, habits, goals and notes are scattered across many places. I want one calm, beautiful place on my phone and laptop. The most important moment: I open it for 20 seconds on a busy day and see what's next.

Principles:
1. Few things per screen, each made with care. If a screen feels crowded, remove something.
2. Nothing is entered twice.
3. Missed days stay quiet: no red, no crosses, no broken-streak warnings.
4. Worship is never scored. Prayers can be marked, but never counted, ranked or turned into a percentage.
5. It should feel inspiring every time I open it. Avoid flat, generic card layouts.

## How to work with me
- Ask me one question at a time, in plain words, with examples. Recommend an answer.
- Build one step at a time. Show me a short plan, wait for my OK, build, check it, then stop so I can try it.
- Before each commit: run the tests, use the new feature in a real browser at phone and laptop sizes, and have a separate reviewer agent read the changes. Fix what it finds.
- Commit small and often on this computer. Never push, publish, deploy, add a dependency or use a paid service without my OK.
- Never put passwords, keys or personal data in Git or in chat.
- Tests: write a small set for saving, backups, dates, safe text and offline files. Don't add more unless I ask.
- Say plainly what you did not check.
- Keep these files current: CLAUDE.md (short working rules), DESIGN.md (the look), docs/DECISIONS.md (one row per decision: number, date, decision, why), docs/README.md (start here) and docs/technical/ (architecture, features, problems and solutions).

Create two agents in .claude/agents/:
- qa (faster model): runs the tests and uses the app in the browser. Never edits code.
- reviewer (stronger model): reads changes before each commit. Looks for lost or wrong data first, then safety, broken behavior, broken promises and needless code. Proves each problem with exact steps. Never edits code.

## Technology
- Plain HTML, CSS and JavaScript modules. No framework, no build step, no npm packages, nothing loaded from other websites while the app runs.
- An installable app (PWA) that works offline.
- Data stays in the browser's Local Storage. Sync between devices is the last step.
- Commands: `npm start` (a simple local server on port 4827), `npm test` (Node's own test runner), `npm run stamp`.

## Structure
index.html          page frame with a strict Content Security Policy
styles.css          all styling
sw.js               offline copy of the app
js/app.js           startup, moving between screens by the # in the address, messages, clock
js/store.js         the ONLY code that reads or writes saved records
js/rules.js         small date functions
js/tasks.js, js/habits.js, js/prayer.js, js/quotes.js, js/ideas.js, js/cities.js   rules and content
js/backup.js        build and check backup files
js/html.js          builds page content and escapes every value
js/install.js       installing and updating
js/views/           one file per screen, each with render, mount, update and newDay
js/scenes/          drawings on canvas, plus player.js that animates them
tools/stamp.js      writes the file list and a fingerprint into sw.js
fonts/              fonts with their full license texts

A screen never changes itself after a tap. It saves, the store tells listeners, and the screen redraws from saved data.

## Data rules
- One Local Storage key per record, for example "p27:tasks:<id>". Two open tabs must never overwrite each other.
- Every record has id, updatedAt and deletedAt. Deleting keeps only that small marker, so sync can be added later.
- Habit marks and prayer marks use IDs built from their content (habit + date, date + prayer), so duplicates are impossible.
- A record that can't be read is moved aside and kept. The rest must still open.
- Calculate, don't save: carried-over tasks, percentages and prayer times are worked out each time.
- Dates are local text such as "2027-01-05". Never use the UTC date.
- Backup is one JSON file. Restore checks the whole file first, saves a safety copy of what is there now, waits for me to confirm that it arrived, then replaces everything. If it fails, everything goes back as it was.

## The look
Frosted glass panels floating over a softly glowing night-to-day sky, with an Islamic feel: pointed arches, lanterns, eight-point stars and a very faint star pattern.

- The sky follows the current prayer. Each has a base color and three soft glows (top left, bottom, top right):
  Fajr #1a1c52 / #6377dd #b8688c #4650bd
  Dhuhr #07344f / #2a93b8 #2a6fc4 #2b9a8c
  Asr #3a1f45 / #bd6a4a #a8485f #5a49ad
  Maghrib #2f1445 / #bd5450 #93357a #4d45b5 (also used before a city is chosen)
  Isha #0c1546 / #3f5fe0 #1b8f96 #6b4fd0
  Put a dark layer over the sky so text stays readable: 15% for Maghrib, 30% for the others.
- Text white, quiet text #d5dcf7, one accent: lantern gold #ffd98c for things done, lit or sacred. White is for the main button and the selected tab.
- Glass panels: see-through white gradient, thin light border, 26px corners.
- Fonts, all stored in the project: Reem Kufi for headings, Hanken Grotesk for text, Amiri Quran only for Qur'an and hadith in Arabic, Noto Nastaliq Urdu only for Urdu poetry.
- Laptop: glass side menu on the left (Home, Today, Week, Habits, Goals, Year, Review), with the next prayer and Settings at its foot. Phone: one column with a bottom menu.
- No people in the artwork, no emoji, confetti, badges or streaks. All artwork is drawn in code and original.
- Must work: 320px wide without sideways scrolling, text contrast of at least 4.5:1 on all five skies, tap areas of 44px, keyboard and screen readers, and no movement when the device asks for reduced motion.
- Save battery: draw only what is on screen, about 30 times a second while moving and 6 at rest.

## Screens

### Home: the whole picture
- "Assalamu alaikum, [YOUR NAME]" with the date and the Hijri date. Beside the name, a gold eight-point star with a smiling face, drawn in the app's style. It pops in and hops, blinks and tilts for half a minute, then rests. A tap makes it hop again.
- Five tall pointed arches side by side, one per prayer. Each has its own sky (dawn, bright day, golden afternoon, sunset, night with a crescent), a mosque skyline and a hanging lantern. The current prayer's arch is wider. Tapping an arch marks the prayer and lights its lantern. Real buttons sit over the drawing.
- "Three things that matter": today's top three, ready to tick.
- Three daily quotes: an ayah or hadith in gold Arabic with its English meaning and source; an Urdu couplet with Roman Urdu, meaning and poet; an English quote with author and work. A button shows another three.

### Today: where the day is worked through
- Five lanterns with prayer times. Tap to mark.
- "Three things that matter": at most three a day, beside a drawing of three lanterns that light up as they are finished.
- Other tasks: a quick box to add one, and a "Coming up" list. Each task can be changed, moved to another day or deleted (ask first).
- Ticking a task turns its eight-point star gold.
- Unfinished tasks stay on Today, marked "From yesterday", until done, moved or deleted. Never copy them; work it out from the planned day.
- Today's habits, ready to tick.

### Habits: one month, like a paper habit tracker
- Habit names down the left and days 1 to 31 across the top under small arches. Each habit is a string of beads in its own color: a glowing bead when done, a ring when not. Today is lit and Fridays are gold.
- Any past day can be changed. Future days can't be marked.
- Add, rename, recolor and remove. Removing hides a habit from that month on, and earlier months keep it.
- A percentage beside each name: days marked divided by days so far, from the day it was added. Future days never lower it. Example: 20 marked by the 25th is 80%.
- On a phone, the days slide sideways and open at today.

### Settings
- City (built-in list) or "Use my location", calculation method, Asr time, Hijri date adjustment, and up to 15 minutes earlier or later for each prayer to match my mosque. Never guess these; ask me to choose.
- Save and restore a backup.

### Examples in empty sections
- Show up to three examples in the top three, other tasks and habits. One tap adds an example. Nothing is saved before that.
- Show 3 minus what I already have in that section, so they disappear as I add my own.
- Never suggest worship as a habit, because habits show a percentage.

## Prayer times
Calculate them in our own code from the sun's position (declination and equation of time). No library and no online service, so it works offline and my location never leaves the device.
- Methods (Fajr angle / Isha angle, or minutes after Maghrib): Karachi 18/18, Muslim World League 18/17, Umm al-Qura 18.5/90 min (120 in Ramadan), Egypt 19.5/17.5, North America 15/15, Dubai 18.2/18.2, Qatar 18/90 min, Singapore and Malaysia 20/18.
- Asr: standard or Hanafi. Sunrise and sunset use 0.833 degrees. In places where the sky never gets fully dark, limit Fajr and Isha to a share of the night.
- A prayer day runs from Fajr to Fajr, so Isha marked after midnight belongs to the evening before.
- Between sunrise and Dhuhr, treat Dhuhr as current.
- Compare the results with a trusted public timetable for several world cities, using city locations only, never mine.

## Quotes
Use only real quotes with exact sources. Never invent or retype Arabic from memory: copy it from a trusted source and check it. Always show the reference and the translator. Mark any meaning that a scholar has not checked.
- Qur'an 94:5, 2:153, 33:3, 2:152 and 29:69 (Pickthall translation, 1930); hadith: Sahih Muslim 2999, Sahih al-Bukhari 6465.
- English: Thoreau (Walden), Booker T. Washington (Up from Slavery), Louisa May Alcott (Little Women), George Eliot (Middlemarch), Longfellow (A Psalm of Life), Emerson (Circles), Marcus Aurelius (Meditations IV.17).
- Urdu: four by Allama Iqbal, one by Mirza Ghalib, two by Mir Taqi Mir.
Choose by day number and remainder, so the same date always gives the same three.

## Mistakes to avoid
We met these while building. Handle them from the start.
1. The screen can be 30 seconds old. A tap just after Fajr or midnight must be saved for the day shown on screen.
2. If saving fails (storage full), keep everything the person typed and say so.
3. An open form must follow changes made by a restore or another tab, or it will overwrite them.
4. Editing something that was removed in another tab must not bring it back.
5. A hidden date box must be disabled, or it can silently block Save.
6. If a day already has its three tasks, don't erase the person's choice when they only look at that day.
7. After a list redraws, put the keyboard back where it was.
8. After a double-click on an example, ignore the second click, because another button may have moved there.
9. When the chosen city is in another time zone, the next prayer must still be in the future.
10. An offline app keeps its old copy. Put a fingerprint of all files in sw.js, offer "Update now", and never update in the middle of work. An older version must not delete the newer copy.
11. Undoing a failed restore must free space first.
12. A list placed directly into text adds commas in JavaScript.
13. A CSS animation doesn't restart unless its class or name changes.

## Steps
Do one, then stop and wait for me.
1. Design: show me one clickable prototype of Home, Today and Habits with sample content. Change it until I love it. Then write DESIGN.md, the plan and CLAUDE.md. No app code before I approve.
2. Foundation: saving, backup and restore, page frame, the five skies, drawings, offline use and installing.
3. Home and Today: prayers, tasks, top three, quotes, examples, greeting.
4. Habits: the month grid with percentages.
5. Goals: number goals (7 of 24 books), project goals (milestones) and routine goals filled in by habits. A habit moves a goal only when both count the same thing.
6. Year: all 365 days as a wall of patterned tiles. A tile fills in five steps, by the share of that day's habits and top three that were done. Tasks outside the top three and prayers don't count.
7. Weekly review: facts filled in automatically, then what went well, what didn't, and the next top three. Weeks run Monday to Sunday.
8. Week: a calendar with prayer times. Add plans by typing, such as "dentist tuesday 4pm". Plans can repeat.
9. Sync: email and password login with a small hosted database. Save on the device first. If both devices change the same item, the newest change wins. Explain cost and safety before starting.
10. Monthly review.

Start now: ask me anything you truly need for step 1, one question at a time. Then show me the plan and wait.
````

## Part 3: How the project came to be

These are the original requests, shortened and in order. Personal details are left out.

| # | What was asked or answered | What it led to |
|---|---|---|
| 1 | Install gstack, a set of Claude Code skills for planning and review | A guided process: discovery, plan, design, then code |
| 2 | "Build a premium personal life planner." Six sections: Dashboard, Today, Habits, Goals, Weekly Review, Groceries. Plain HTML, CSS and JavaScript, Local Storage, installable. Interview me one question at a time, and don't code yet | The working style of the whole project |
| 3 | Interview: my old systems were too scattered; I need the same data on phone and laptop; I open it to see what's next | One home for everything, sync planned from the start |
| 4 | Interview: number, project, routine and "become" goals; Groceries can wait; the Year Canvas is the signature idea | A smaller first version |
| 5 | Habits need their own tab; add a monthly review | Seven tabs in the end |
| 6 | Approve the design and plan. Email and password login, Cloudflare hosting, any past day can be edited | An approved plan in small steps |
| 7 | Style: creative, inspiring, powerful, motivating every time I open it | First style: a new color every day |
| 8 | "Not happy with the design. It isn't engaging or creative enough" | That style was dropped, and new prototypes were made |
| 9 | Two video references. Mix them with an Islamic theme. Add three daily quotes: English, Islamic and shairi. Use several agents to go faster | The five arches and the daily quotes |
| 10 | Another planner as inspiration, but "not exactly like that". A proper dashboard, simple, with a little Islamic texture | The frosted glass look, with all code and artwork original |
| 11 | Postpone the interview about real goals. Add working rules for agents and models to `CLAUDE.md` | Placeholder content; qa and reviewer agents |
| 12 | "Approve, build it", on this computer only | Step 2, Foundation |
| 13 | A picture of a paper habit tracker: habits on the left, days 1 to 31 across. Editable and removable | The month grid |
| 14 | No new test cases | A lasting rule; new work is checked in the browser |
| 15 | "Do step 3, then stop": Home and Today | Prayers, tasks, carried-over tasks and quotes |
| 16 | Calculate a percentage for each habit as the days go by | The number beside each habit |
| 17 | Technical documents in simple English for a Java developer | `docs/README.md` and `docs/technical/` |
| 18 | Three examples in each empty section, my name in the greeting, and an animated smiley | Tap-to-add examples and the smiling star |
| 19 | Push to a public GitHub repository | Private email in commits, font licenses added |
| 20 | One file with all the prompts, so others can build it too | This file |

### What made the biggest difference

- **Saying "I don't like it" early.** Two styles were dropped before any app code existed, so it cost very little.
- **Pictures over words.** The habit grid was right almost at once, because it came from a picture.
- **One step, then stop.** Each part was tried before the next one began.
- **A separate reviewer.** It found real problems that the tests had missed, such as a prayer saved on the wrong day.

Steps 5 to 10 of the prompt describe the plan. They are not built yet in this repository.
