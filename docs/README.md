# Start here

My 2027 Life Planner is a personal planner for one person. It runs in the browser on a phone or laptop, can be installed like an app, and works without internet.

## The project in two minutes

- **Problem:** tasks, habits, goals and notes were scattered across many places.
- **Core idea:** one calm place that shows what's next within a few seconds. Missed days stay quiet, so the planner never makes you feel guilty.
- **How it is built:** plain HTML, CSS and JavaScript. There is no server, no database, no framework and no build step.
- **Where data lives:** in the browser's own storage (Local Storage), on your device only.
- **Main rule in the code:** screens never touch storage directly. Everything goes through one file, `js/store.js`.

## What to read

| I want to know | Read | Time |
|---|---|---|
| How the app is put together | [technical/architecture.md](technical/architecture.md) | 6 min |
| How each feature works | [technical/features.md](technical/features.md) | 6 min |
| What went wrong and how it was solved | [technical/problems-and-solutions.md](technical/problems-and-solutions.md) | 6 min |
| How to build this again with Claude Code | [BUILD-PROMPT.md](BUILD-PROMPT.md) | 10 min |
| Why a choice was made | [DECISIONS.md](DECISIONS.md) | as needed |
| What the app should do | [designs/life-planner-2027.md](designs/life-planner-2027.md) | 5 min |
| What comes next | [plans/implementation-plan.md](plans/implementation-plan.md) | as needed |
| Colors, fonts and components | [../DESIGN.md](../DESIGN.md) | as needed |

## What is ready

| Part | Status |
|---|---|
| Saving, backup and restore, offline use | Built |
| Home: prayers, top three, daily quotes | Built |
| Today: prayers, tasks, habit check-ins | Built |
| Habits: month grid with percentages | Built |
| Goals, Year, Review, Week | Not built; the tabs show a short preview |
| Login and sync between devices | Not built |
| Backup reminder on Home | Switched off until its rule is written (`isBackupDue` in `js/rules.js`) |

## Commands

```bash
npm start        # open the app at http://localhost:4827 (needs Python 3)
npm test         # run the existing tests (needs Node.js)
npm run stamp    # run after changing any app file, so devices notice the update
```

There is nothing to install with npm: the project has no dependencies.
