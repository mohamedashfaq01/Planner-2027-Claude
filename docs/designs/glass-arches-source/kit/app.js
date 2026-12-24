/* Shared state and helpers. Views register as VIEWS.<id> = {html(api), mount(root, api), sync(root, api)} */
window.VIEWS ??= {};
const api = (() => {
  const RM = matchMedia("(prefers-reduced-motion:reduce)").matches, DM = [31,28,31,30,31,30,31,31,30,31,30,31], N = 100;
  const MN = "January February March April May June July August September October November December".split(" "), WD = "Sunday Monday Tuesday Wednesday Thursday Friday Saturday".split(" ");
  const R = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
  const wd = n => (n + 4) % 7, md = n => { let m = 0; while (n > DM[m]) n -= DM[m++]; return [m, n]; };
  const HB = { gym: ["Gym", 1, ""], read: ["Read", 1, ""], water: ["Water", 8, "glasses"], sleep: ["Sleep", 8, "hours"] };
  const PR = [["Fajr", "4:48 AM"], ["Dhuhr", "12:22 PM"], ["Asr", "3:44 PM"], ["Maghrib", "6:31 PM"], ["Isha", "7:46 PM"]];
  const S = { tab: "home", now: 3, lit: [1, 1, 1, 0, 0], tasks: [["Send project proposal", 1], ["Study chapter 4", 0], ["Book dentist", 0]], hv: { gym: 0, read: 0, water: 3, sleep: 6 }, past: {}, qi: 0,
    goals: [{ id: "quran", art: "quran", title: "Finish the Qur'an", unit: "juz", done: 8, total: 30, act: "Finished a juz" }, { id: "books", art: "books", title: "Read 24 books", unit: "books", done: 7, total: 24, act: "Finished a book" }, { id: "cert", art: "journey", title: "Get certified", unit: "steps", done: 2, total: 5, act: "Finished a step" }],
    events: [{ n: 95, t: "Team planning", at: 10, len: 1 }, { n: 96, t: "Gym", at: 18, len: 1 }, { n: 97, t: "Study chapter 3", at: 20.5, len: 1.5 }, { n: 98, t: "Client call", at: 15, len: 1 }, { n: 99, t: "Jumu'ah", at: 12.5, len: 1.5 }, { n: 100, t: "Family lunch", at: 13, len: 2 }, { n: 101, t: "Plan the week", at: 20.5, len: 1 }], review: {} };
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const long = n => { const [m, d] = md(n); return `${WD[wd(n)]}, ${MN[m]} ${d}`; }, short = n => { const [m, d] = md(n); return `${MN[m].slice(0, 3)} ${d}`; };
  const hijri = n => { const [m, d] = md(n); return new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", { day: "numeric", month: "long", year: "numeric" }).format(new Date(2027, m, d, 12)); };
  const got = (k, n) => n > N ? false : n == N ? S.hv[k] >= HB[k][1] : S.past[k + n] ?? (R(n, 1) > .09 && R(n, k.charCodeAt(0)) < .66);
  const share = () => { const T = S.tasks.slice(0, 3); return (T.filter(t => t[1]).length + Object.keys(HB).reduce((a, k) => a + S.hv[k] / HB[k][1], 0)) / (T.length + 4); };
  const val = n => n > N ? null : n == N ? share() : R(n, 1) < .09 && !Object.keys(HB).some(k => S.past[k + n]) ? 0 : (Object.keys(HB).filter(k => got(k, n)).length + Math.floor(R(n, 6) * 4)) / 7;
  const weekStart = n => n - (wd(n) + 6) % 7; // Monday
  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.500l3.075 3.075h4.350v4.350L22.500 12l-3.075 3.075v4.350h-4.350L12 22.500l-3.075-3.075h-4.350v-4.350L1.500 12l3.075-3.075v-4.350h4.350z"/></svg>';
  /* canvases */
  const fit = (el, w = el.clientWidth, h = el.clientHeight) => { const q = Math.min(2, devicePixelRatio || 1); if (el.width != Math.round(w * q) || el.height != Math.round(h * q)) { el.width = Math.round(w * q); el.height = Math.round(h * q); } const c = el.getContext("2d"); c.setTransform(q, 0, 0, q, 0, 0); c.clearRect(0, 0, w, h); return [c, w, h]; };
  const tile = (el, n, v = val(n) ?? 0) => { const [c, w, h] = fit(el); window.S.tile(c, w / 2, h / 2, Math.min(w, h) * .44, n, v); };
  const goalOf = a => S.goals.find(g => g.art == a), target = k => k == "focus" ? S.tasks.slice(0, 3).filter(t => t[1]).length / Math.max(1, Math.min(3, S.tasks.length)) : HB[k] ? S.hv[k] / HB[k][1] : goalOf(k) ? goalOf(k).done / goalOf(k).total : 0;
  const scene = k => `<span class="arch"><canvas data-s="${k}" aria-hidden="true"></canvas></span>`;
  const seen = new Set, P = {}, aw = [0, 1, 2, 3, 4].map(i => i == S.now ? 1.9 : 1), al = [...S.lit], io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)), { rootMargin: "60px" }); let last = 0, tick = 0;
  const arches = () => document.querySelectorAll(".arch").forEach(a => { const w = a.clientWidth, h = a.clientHeight, r = Math.min(w * .3, h * .28); a.style.clipPath = `path("M0 ${h - 16}V${r}C0 ${r * .45} ${w * .3} ${r * .36} ${w / 2} 0C${w * .7} ${r * .36} ${w} ${r * .45} ${w} ${r}V${h - 16}Q${w} ${h} ${w - 16} ${h}H16Q0 ${h} 0 ${h - 16}Z")`; });
  function frame(ms) {
    requestAnimationFrame(frame); if (document.hidden || ++tick % 2) return; const dt = Math.min(.08, (ms - last) / 1000), t = RM ? 0 : ms / 1000, e = RM ? 1 : 1 - Math.exp(-dt * 5); last = ms;
    aw.forEach((v, i) => aw[i] += ((i == S.now ? 1.9 : 1) - v) * e); al.forEach((v, i) => al[i] += (S.lit[i] - v) * e); let ix = 0;
    for (const el of seen) { if (!el.isConnected) { seen.delete(el); io.unobserve(el); continue; } const k = el.dataset.s; ix++; if (!el.clientWidth) continue;
      if (k == "arcade") { const rs = window.S.arcade(...fit(el), { w: aw, lit: al, glass: 1 }, t); document.querySelectorAll("[data-pr-at]").forEach((b, i) => Object.assign(b.style, { left: rs[i].x + "px", top: rs[i].y + "px", width: rs[i].w + "px", height: rs[i].h + "px" })); continue; }
      if (el.dataset.ok && Math.abs(target(k) - (P[k] ?? 0)) < .002 && (RM || (tick >> 1) % 5 != ix % 5)) continue; P[k] ??= 0; P[k] += (target(k) - P[k]) * e; el.dataset.ok = 1; window.S[k]?.(...fit(el), P[k], t); }
  }
  const root = () => document.querySelector("#view");
  function sync() { document.body.dataset.now = S.now; VIEWS[S.tab]?.sync?.(root(), A); document.querySelectorAll("[data-next]").forEach(e => { const i = S.lit.indexOf(0); e.textContent = i < 0 ? "All five prayed" : `${PR[i][0]}, ${PR[i][1]}`; }); }
  function go(tab) { S.tab = tab; for (const k in P) delete P[k]; const v = VIEWS[tab], el = root(); el.innerHTML = v ? v.html(A) : ""; scrollTo(0, 0); document.querySelectorAll("#nav button").forEach(b => b.dataset.n == tab ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current")); v?.mount?.(el, A); sync(); arches(); el.querySelectorAll("[data-s]").forEach(c => io.observe(c)); }
  /* actions: change state, then every view refreshes through sync() */
  const act = { task: i => { S.tasks[i][1] = +!S.tasks[i][1]; sync(); }, habit: (k, v) => { S.hv[k] = Math.max(0, Math.min(HB[k][1], v)); sync(); }, pastHabit: (k, n) => { n == N ? S.hv[k] = got(k, n) ? 0 : HB[k][1] : S.past[k + n] = !got(k, n); sync(); }, prayer: i => { if (S.now == i || !S.lit[i]) S.lit[i] = +!S.lit[i]; S.now = i; sync(); }, goal: (id, d = 1) => { const g = S.goals.find(g => g.id == id); g.done = Math.max(0, Math.min(g.total, g.done + d)); sync(); } };
  addEventListener("resize", () => { if (root()?.firstChild) { arches(); sync(); } });
  const A = { S, N, RM, HB, PR, WD, MN, DM, STAR, R, wd, md, esc, long, short, hijri, got, share, val, weekStart, fit, tile, scene, act, go, sync, arches, start: () => { go("home"); requestAnimationFrame(frame); } };
  return A;
})();
