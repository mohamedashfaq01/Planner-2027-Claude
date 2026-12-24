# Glass + arches planner: section contract
A personal 2027 planner prototype. Look: aesthetic, calm, premium frosted glass over a softly glowing sky whose colour follows the current prayer; subtle Islamic touches (pointed arches, eight-point stars, lantern gold). SIMPLE: few things per page, generous space, one clear focus. The owner complained that a reference planner "had a lot of things not needed", and that earlier designs were "not engaging": so few elements, but each tactile, animated and beautiful.

Read first: kit/kit.css (classes and tokens), kit/app.js (state + helpers), art/*.js (scenes: S.water, S.gym, S.read, S.sleep, S.focus, S.books, S.journey, S.quran, S.wall, S.tile).
Write ONLY <section>.js and <section>.css in your own folder. Plain script, no dependencies, no network, no emoji, no invented Arabic, no figures of people. Wrap JS in an IIFE. Prefix your CSS classes with your section's letters. Original code only.

VIEWS.<id> = { html(api) -> string, mount(root, api) (attach events; delegate on elements you created inside root, never on root itself, because root is reused between tabs), sync(root, api) (refresh from state; called after every action, must not rebuild focused inputs) }
Change state only via api.act.* or by editing api.S then api.sync(). Escape user text with api.esc. Page starts with <div class="head"><div><p class="mut">small line</p><h1>Title</h1></div>...</div>.
Rules: buttons for actions with clear accessible names and aria-pressed for toggles; tap targets >= 44px; text at least 14px (13px only inside a dense calendar) and contrast >= 4.5:1; keyboard works for drags/sliders; missed days are quiet, never red or scolding; prayers are never scored or counted into percentages; works at 1440, 1024 and 390 wide with no sideways scroll; prefers-reduced-motion respected; normal capitalisation, no dashes as separators.
Copy: plain, warm, short.

Check your work (required, keep it quick: 2 to 3 rounds): from any dir run
 python3 -I GLASS/build.py GLASS GLASS/<yourfolder>/t.html
then make small copies of t.html whose hash opens your view (append <script>location.hash="ID"</script> right after <body ...>) and render:
 bun --no-env-file --config=/dev/null --tsconfig-override=/dev/null run ~/.claude/skills/gstack/bin/gstack-render.ts PAGE.html --screenshot OUT.png --width 1440   (also --width 390)
Read the images, fix what is weak. Do not use the shared browse daemon, do not write elsewhere, do not delete anything outside your folder. Reply in under 100 words: files, checks run, known weaknesses. Do not paste code.
