# Decisions

Newest at the bottom. If a decision changes, add a new row that names the one it replaces.

| # | Date | Decision | Why |
|---|---|---|---|
| 1 | 2026-12-24 | The problem to solve is scattered information | Past systems were spread across too many places |
| 2 | 2026-12-24 | Phone and laptop share the same data | Both are used daily; separate copies would scatter things again |
| 3 | 2026-12-24 | Dashboard merged into Today | The main reason to open the app is to see what's next |
| 4 | 2026-12-24 | Three goal types: number, project, routine | "Become" goals are turned into one of these so progress can be shown |
| 5 | 2026-12-24 | Groceries moves to v1.1 | The only section that can wait |
| 6 | 2026-12-24 | Year Canvas is the signature feature | It gives a reason to return all year |
| 7 | 2026-12-24 | Missed days are shown quietly | Guilt makes people quit trackers |
| 8 | 2026-12-24 | Vanilla HTML, CSS and JS as a PWA; save locally first, then hosted sync | Simplest stack that still meets decision 2 |
| 9 | 2026-12-24 | Habits gets its own tab | History matters, not only daily check-ins |
| 10 | 2026-12-24 | Day color comes from habits and top 3 only | Small errands should not inflate a day |
| 11 | 2026-12-24 | Monthly Review added inside the Review tab, built last | Requested; first needed January 31 |
| 12 | 2026-12-25 | V1 design approved | Reviewed by the owner, including rest days, carried-over tasks and Monday-to-Sunday weeks |
| 13 | 2026-12-25 | Email and password login for sync | Works in the installed app; emailed codes need an extra email service on Supabase's free plan |
| 14 | 2026-12-25 | Host on Cloudflare | Free static hosting; code can stay private |
| 15 | 2026-12-25 | Any past day can be edited | A forgotten tap or a day offline should not leave a permanent gap |
| 16 | 2026-12-25 | Implementation plan approved | Nine steps, one at a time; steps 1 to 4 are the January 1 must-haves |
| 17 | 2026-12-25 | Visual direction: a new color every day, with a mosaic Year Canvas | Looks different each morning; Headline and Sunburst directions dropped |
| 18 | 2026-12-25 | Each weekday shifts the day's color | Without it, consecutive days would look almost identical |
| 19 | 2026-12-25 | Visual style approved: frosted glass, five prayer arches and illustrated scenes. Replaces 17 and 18 | The flat daily-color look was not engaging; the owner chose this from a working prototype |
| 20 | 2026-12-25 | Home is a separate dashboard, and Today is where the day is worked through. Replaces 3 | The owner asked for a proper dashboard |
| 21 | 2026-12-25 | Three daily quotes on Home: Islamic, English and shairi | Requested, for motivation and reflection |
| 22 | 2026-12-25 | Real goals and habits are collected later; sample content until then | The owner postponed the interview |
| 23 | 2026-12-25 | PROPOSED: prayers can be marked but are never scored or counted in the day's tile | Worship should not become a percentage |
| 24 | 2026-12-25 | PROPOSED: add a Week tab, built after Weekly Review | Plans fit around prayer times; it must not delay January 1 |
| 25 | 2026-12-25 | PROPOSED: seven tabs: Home, Today, Week, Habits, Goals, Year, Review. Habits stays, as in 9 | Food, Workouts, Life wheel and similar sections were left out to keep it simple |
| 26 | 2026-12-25 | Updated plan approved, including proposals 23 to 25. Foundation is built on this computer only | Publishing needs a separate OK |
| 27 | 2026-12-25 | Each record is saved under its own Local Storage key | Two open tabs cannot overwrite each other, and damage stays contained |
| 28 | 2026-12-25 | A restore first saves the current planner to a file, then replaces it | Choosing the wrong backup must never cost anything |
| 29 | 2026-12-25 | Habits is a month grid like a paper habit tracker: habits on the left, days across, a color for each. Replaces the 7-day view | The owner chose it from a picture and wants habits to be easy to add, edit and remove |
| 30 | 2026-12-25 | PROPOSED: each habit day is simply done or not done. Would replace partly done habits | Matches the owner's picture; a target can sit in the name, such as "Read 10 pages" |
| 31 | 2026-12-25 | A restore waits for the owner to confirm the safety file arrived | A browser doesn't tell the app whether a download worked |
| 32 | 2026-12-25 | No new test cases. The existing ones stay and are run before each commit; new work is checked in the browser | The owner asked for no more test cases |
| 33 | 2026-12-25 | Prayer times are calculated in the app's own code, on the device | No new technology, works offline, and the location never leaves the device. Compared with a public service in five world cities: within a minute, except one Asr that differed by 2 |
| 34 | 2026-12-25 | City, method and Asr time are chosen in Settings, with minutes to match a mosque's timetable | Only the owner can choose these; nothing is guessed |
| 35 | 2026-12-25 | A prayer day runs from Fajr to Fajr | Isha marked after midnight belongs to the evening before |
| 36 | 2026-12-25 | Each habit shows its percentage for the month so far: days marked out of days passed, from the day it was added | Requested by the owner. Future days don't lower it |
| 37 | 2026-12-25 | Empty sections show up to three examples. Tapping one adds it; nothing is saved before that | Requested by the owner, to make starting easier. Saved samples would lower habit percentages and end up in backups |
| 38 | 2026-12-25 | The greeting uses the owner's name and an animated smiling star, the app's own gold star with a face | Requested by the owner. The name is in `js/views/home.js`, so decide before publishing whether it may be seen publicly |
| 39 | 2026-12-25 | The code is in a public GitHub repository, `Planner-2027-Claude`. The app itself is not published | The owner chose public. Commits use GitHub's private email address, and the font licenses are included |
