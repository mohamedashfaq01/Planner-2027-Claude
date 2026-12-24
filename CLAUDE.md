# My 2027 Life Planner

A personal planner for one person, on phone and laptop, with an Islamic theme. Installable, works offline.

**Status:** Foundation (step 2), Home and Today (step 3) and the Habits grid (part of step 4) are built on the owner's computer and wait for their try-out. The code is in a public GitHub repository, so never commit personal data. The app itself is not published.

## Read first

- `docs/plans/implementation-plan.md`: build steps, data, tests
- `docs/designs/life-planner-2027.md`: what the app does and its rules
- `DESIGN.md`: colors, type, components
- `docs/README.md` and `docs/technical/`: how the code works, for the owner (a Java developer). Keep them current, in simple English
- `docs/DECISIONS.md`: every decision and why. Add a row when one changes
- `docs/designs/prototype-glass-arches.html`: the approved look, with sample content

## Stack

HTML, CSS and vanilla JavaScript modules. No framework, no build step, no CDN at runtime. Local Storage first; sync comes later. Discuss any new technology with the owner before adding it.

- `npm start`: open the app at http://localhost:4827
- `npm test`: run the existing tests
- `npm run stamp`: run after changing any app file, so devices notice the update

## Working with the owner

- Ask one question at a time, in plain words, with examples.
- **Don't add new test cases.** The owner doesn't want them. Run the existing ones, and check new work by using it in the browser.
- Build one feature at a time. Check it, let the owner try it, then wait for their OK before the next.
- Keep screens simple. The owner dislikes flat, generic designs and clutter.

## Never do without the owner's OK

- Push, deploy, or touch a live database.
- Add a dependency or a paid service.

Never put secrets (`.env`, keys, passwords) in Git or in chat.

## Models and agents

- **Opus decides, Sonnet builds.** `/model opusplan` plans with Opus and codes with Sonnet. By hand: `/model opus` for design and tricky bugs, `/model sonnet` for everyday coding.
- **Plan first on anything big.** Plan mode (Shift+Tab) changes nothing until the owner approves.
- **The main session is the orchestrator.** It plans the feature, hands out the work, and reports back. Independent jobs can run in parallel.
- Agents live in `.claude/agents/`, one file per role. Each works in its own fresh context.

| Agent | Model | Job | When |
|---|---|---|---|
| qa | Sonnet | Runs the existing tests and checks the app in the browser. Never adds test cases or edits app code | Start with this |
| reviewer | Opus | Checks the code before each commit | Start with this |
| developer | Sonnet | Builds the approved feature | Add later |
| product-owner | Opus | Reviews features and writes tasks | Add later |

## Habits

- One feature per session. `/clear` between unrelated tasks.
- Run the existing tests before every commit. Commit small and often.
- Keep this file short and current. Update it after correcting Claude twice on the same thing.
