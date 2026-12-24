/* Week calendar and Review. Events: api.S.events = [{n, t, at, len, r?}]; r is a shared id for repeats. */
(() => {
  /* ---------- plain typing parser ---------- */
  const DAY = "(?:(?:sun|mon|tues|wednes|thurs|fri|satur)days?|sun|mon|tues?|weds?|thu(?:rs?)?|fri|sat)", D1 = ["su", "mo", "tu", "we", "th", "fr", "sa"];
  const MON = "(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)", M3 = "jan feb mar apr may jun jul aug sep oct nov dec".split(" ");
  const AP = "([ap]m|[ap]\\.m\\.?)", CLK = "(\\d{1,2})(?:[:.](\\d{2}))?", re = s => new RegExp(s, "gi");
  const RX = {
    run: re(`(?:\\b(every other|every|each|next|this|coming|on)\\s+)?\\b(${DAY}\\b(?:\\s*(?:,\\s*and\\b|,|&|\\+|\\/|\\band\\b|-|\\bto\\b|)\\s*\\b${DAY}\\b)*)`),
    all: /\b(every\s+(?:single\s+)?day|every\s?weekday|(?:on\s+)?weekdays|every\s+weekend|(?:on\s+)?weekends|everyday|daily)\b/gi,
    rel: /\b(day after tomorrow|tomorrow|tomorow|tmrw|today|tonight|next week)\b/gi,
    dm: re(`(?:\\bon\\s+)?(?:\\b${DAY}\\b,?\\s+)?(?:\\bthe\\s+)?(?<![\\d:.])(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?${MON}\\b(?!\\s+(?:be|have|need|not|come)\\b)`),
    md: re(`(?:\\bon\\s+)?(?:\\b${DAY}\\b,?\\s+)?\\b${MON}\\.?\\s+(?:the\\s+)?(\\d{1,2})(?:st|nd|rd|th)?(?!\\d|[:.]\\d|[a-z]|\\s*[ap]\\.?m\\b|\\s*(?:-|–|to)\\s*\\d{1,2}(?::\\d\\d)?\\s*[ap]\\.?m\\b|\\s*(?:km|k|miles?|min|minutes|hours?|pages?|people|%))`),
    nth: /\bon\s+the\s+(\d{1,2})(?:st|nd|rd|th)\b/gi,
    dur: /(?:\bfor\s+)?(?:(?<![\d:.])(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|h)\b(?:\s*(?:and\s+)?(\d{1,2})\s*(?:minutes?|mins?|m)\b)?|(?<![\d:.])(\d{1,3})\s*(?:minutes?|mins?)\b|\b(an hour and a half)\b|\b(half an hour)\b|\b(an hour)\b)/gi,
    span: re(`(?:\\b(from|at)\\s+)?(?<![\\d:.])${CLK}\\s*${AP}?\\s*(?:-|–|\\bto\\b|\\buntil\\b|\\btill\\b)\\s*${CLK}\\s*${AP}?(?![\\d:a-z])`),
    ap: re(`(?:(?:\\bat|@|\\bfrom|\\bby)\\s*)?(?<![\\d:.])${CLK}\\s*${AP}(?![a-z])`),
    h24: /(?:(?:\bat|@|\bfrom|\bby)\s*)?(?<![\d:.])(\d{1,2}):(\d{2})(?![\d:]|\s*[ap]\.?m\b)/gi,
    noon: /(?:\b(at)\s+)?\b(noon|midday|midnight)\b/gi,
    bare: /(?:\bat|@)\s*(\d{1,2})(?!\d|[:.]\d|\s*[ap]\.?m\b)/gi
  };
  /* "sat" and "sun" are also ordinary words, so they need a hint from their neighbours */
  const NOTDAY = { sat: /^(with|in|on|by|down|through|next|beside|exam|exams|prep|test|tests|practice|nav|here|there|for)\b/i, sun: /^(cream|screen|hat|set|rise|salutations?|glasses|lotion|bath|lamp|dress|dried)\b/i };
  const clock = (h, m, ap, late) => { const raw = h; h = +h; m = +(m || 0); if (m > 59) return null; if (ap) return h < 1 || h > 12 ? null : { v: h % 12 + (/^p/i.test(ap) ? 12 : 0) + m / 60 }; if (h > 23) return null; const pm = raw[0] != "0" && h > 0 && h < (late ? 12 : 7); return { v: h + (pm ? 12 : 0) + m / 60, guess: raw[0] != "0" && h > 0 && h < 12 }; };

  function parse(text, a) {
    const s = String(text), N = a.N, masked = /[a-z]/.test(s) ? s.replace(/\b(SAT|SUN)\b(?!\s*(?:at\s*)?\d)/g, "###") : s, find = k => [...(k == "run" ? masked : s).matchAll(RX[k])].map(m => ({ m, a: m.index, b: m.index + m[0].length })), hit = (x, l) => l.some(o => x.a < o.b && o.a < x.b);
    const blank = i => { while (i < s.length && /[\s,]/.test(s[i])) i++; return i; };
    const nextWd = (w, strict) => { const d = (w - a.wd(N) + 7) % 7; return N + (d || (strict ? 7 : 0)); }, doy = (mo, d) => { if (d < 1 || d > a.DM[mo]) return 0; for (let i = 0; i < mo; i++) d += a.DM[i]; return d; };
    /* times and lengths are located first, because a time beside "sat" makes it a day */
    const dates = []; let hint = "";
    for (const k of ["dm", "md"]) for (const x of find(k)) { const [d, mo] = k == "dm" ? [x.m[1], x.m[2]] : [x.m[2], x.m[1]], n = doy(M3.indexOf(mo.slice(0, 3).toLowerCase()), +d); if (n && !hit(x, dates)) dates.push({ ...x, ns: [n], rank: 3 }); }
    for (const x of find("nth")) { if (hit(x, dates)) continue; const d = +x.m[1], [mo, now] = a.md(N); for (let i = mo; i < 12; i++) if ((i > mo || d >= now) && doy(i, d)) { dates.push({ ...x, ns: [doy(i, d)], rank: 3 }); break; } }
    const late = /\btonight\b/i.test(s), durs = find("dur").map(x => { const m = x.m; return { ...x, len: m[4] ? 1.5 : m[5] ? .5 : m[6] ? 1 : m[3] ? m[3] / 60 : +m[1] + (m[2] || 0) / 60 }; }).filter(x => x.len >= 1 / 12 && x.len <= 16), times = [];
    const busy = x => hit(x, dates) || hit(x, durs) || hit(x, times);
    for (const x of find("span")) { const [, pre, h1, m1, p1, h2, m2, p2] = x.m; if (busy(x) || !(p1 || p2 || pre?.toLowerCase() == "from" || m1 && m2)) continue;
      let b = clock(h1, m1, p1 || (+h1 <= 12 && +h1 ? p2 : ""), late), e = clock(h2, m2, p2 || (+h2 <= 12 && +h2 ? p1 : ""), late); if (!b || !e) continue;
      if (!p1 && p2 && b.v >= e.v && b.v >= 12) b = { v: b.v - 12 }; let len = e.v - b.v; if (len <= 0 && !p2 && e.v < 12) len += 12; if (len <= 0) len += 24; times.push({ ...x, at: b.v, len, rank: 3, guess: !p1 && !p2 && b.guess }); }
    for (const x of find("ap")) { const c = clock(x.m[1], x.m[2], x.m[3]); if (c && !busy(x)) times.push({ ...x, at: c.v, rank: 3 }); }
    for (const x of find("h24")) { const c = clock(x.m[1], x.m[2], "", late); if (c && !busy(x)) times.push({ ...x, at: c.v, guess: c.guess, rank: 2 }); }
    /* days */
    for (const x of find("rel")) if (!hit(x, dates)) { const w = x.m[1].toLowerCase(); dates.push({ ...x, ns: [w == "next week" ? a.weekStart(N) + 7 : N + (/^day/.test(w) ? 2 : /^to?m/.test(w) ? 1 : 0)], rank: 1 }); }
    for (const x of find("all")) { const w = x.m[1].toLowerCase(), set = /end/.test(w) ? [0, 6] : /week/.test(w) ? [1, 2, 3, 4, 5] : [0, 1, 2, 3, 4, 5, 6]; dates.push({ ...x, every: set, step: 7, rank: /daily|everyday/.test(w) ? 0 : 4 }); }
    const touching = x => times.some(t => blank(x.b) == t.a || blank(t.b) == x.a);
    for (const x of find("run")) { if (hit(x, dates)) continue; const cue = (x.m[1] || "").toLowerCase(), body = x.m[2], toks = [...body.matchAll(re(`\\b${DAY}\\b`))], idx = t => D1.indexOf(t.slice(0, 2).toLowerCase()), near = touching(x);
      if (toks.length == 1 && /^(sat|sun)$/i.test(body) && !cue) { const w = body.toLowerCase(), prev = s.slice(0, x.a).trim(), next = s.slice(x.b).trim();
        const ok = (near || (!next ? !/(^|\s)(the|a|in|my|your|of|we|he|she|they|i|who|for)$/i.test(prev) : !prev && !NOTDAY[w].test(next))); if (!ok) { hint = w == "sat" ? "saturday" : "sunday"; continue; } }
      const set = new Set; toks.forEach((t, i) => { const w = idx(t[0]); if (i && /^\s*(-|to)\s*$/i.test(body.slice(toks[i - 1].index + toks[i - 1][0].length, t.index))) for (let d = idx(toks[i - 1][0]); d != w; d = (d + 1) % 7) set.add(d); set.add(w); });
      const every = /^(every|each)/.test(cue) || /days$/i.test(toks[toks.length - 1][0]); dates.push({ ...x, ...(every ? { every: [...set], step: cue == "every other" ? 14 : 7 } : { ns: [...set].map(w => nextWd(w, cue == "next")).sort((p, q) => p - q) }), rank: every ? 4 : cue || near ? 2 : 1 }); }
    const best = l => l.reduce((p, x) => !p || x.rank > p.rank || x.rank == p.rank && x.a > p.a ? x : p, null), day = best(dates);
    const closes = x => { const i = blank(x.b); return i >= s.length || dates.some(o => o.a == i) || durs.some(o => o.a == i); };
    for (const x of find("noon")) if (!busy(x) && (x.m[1] || closes(x) || dates.some(o => blank(o.b) == x.a))) times.push({ ...x, at: x.m[2].toLowerCase() == "midnight" ? 0 : 12, rank: 1 });
    for (const x of find("bare")) { const c = clock(x.m[1], "", "", late); if (c && !busy(x) && closes(x)) times.push({ ...x, at: c.v, guess: c.guess, rank: 1 }); }
    const time = best(times), dur = time && !time.len ? best(durs.map(d => ({ ...d, rank: 1 }))) : null;
    let ns = day ? day.ns : [N]; if (day?.every) { ns = []; const first = {}; for (let n = N; n <= 365; n++) { const w = a.wd(n); if (day.every.includes(w)) { first[w] ??= n; if ((n - first[w]) % day.step == 0) ns.push(n); } } }
    ns = ns.filter(n => n >= 1 && n <= 365);
    let title = s; [day, time, dur].filter(Boolean).sort((p, q) => q.a - p.a).forEach(x => title = title.slice(0, x.a) + " " + title.slice(x.b));
    title = title.replace(/\s+/g, " ").replace(/\s+([,;.])/g, "$1").replace(/^[\s,;.@-]+|[\s,;@-]+$/g, "").replace(/\s+(and|from)$/i, "").trim(); title = title.charAt(0).toUpperCase() + title.slice(1);
    return { title, ns, every: day?.every ? { days: [...day.every].sort((p, q) => (p + 6) % 7 - (q + 6) % 7), step: day.step } : null, at: time ? time.at : null, len: time?.len || dur?.len || 1, guess: !!time?.guess, hint: day ? "" : hint, ok: !!title && !!ns.length };
  }

  /* ---------- words ---------- */
  const date = n => new Date(2027, 0, n, 12), range = (a, n) => { const p = date(n), q = date(n + 6); return `${a.MN[p.getMonth()]} ${p.getDate()} to ${p.getMonth() == q.getMonth() ? "" : a.MN[q.getMonth()] + " "}${q.getDate()}`; };
  const T = (v, ap = 1) => { let m = Math.round(v * 60) % 1440; const h = Math.floor(m / 60); m %= 60; return `${h % 12 || 12}${m ? ":" + String(m).padStart(2, "0") : ""}${ap ? h < 12 ? " AM" : " PM" : ""}`; };
  const when = e => { if (e.at == null) return "Any time"; const f = e.at + e.len, same = f < 24 && e.at < 12 == f < 12; return `${T(e.at, !same)} to ${T(f)}`; };
  const list = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1];
  const prayers = a => a.PR.map(([n, t]) => { const [, h, m, p] = t.match(/(\d+):(\d+) (.M)/); return { n, t, v: h % 12 + (p == "PM" ? 12 : 0) + m / 60 }; });
  const arrow = d => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d < 0 ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"}"/></svg>`;

  /* ---------- week ---------- */
  const H0 = 4, H1 = 23, PX = 46, MIN = 44; let ws = null, sel = null, draft = "", undo = null, glow = [], shown = null;
  const tint = t => [...t.toLowerCase()].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 4;
  const timed = e => e.at != null && e.at >= H0 && e.at < H1;
  /* side by side: events whose touch areas meet form a cluster and share its width */
  function layout(evs) {
    const out = []; let group = [], end = -1; const flush = () => { const c = Math.max(0, ...group.map(g => g.col)) + 1; group.forEach(g => g.cols = c); group = []; };
    evs.sort((p, q) => p.at - q.at || q.len - p.len).forEach(e => { const full = (H1 - H0) * PX, real = (e.at - H0) * PX, top = Math.min(real, full - MIN), h = Math.min(full - top, Math.max(MIN, e.len * PX)); if (top >= end - .5) { flush(); end = -1; }
      const used = group.filter(g => g.top + g.h > top + .5).map(g => g.col); let col = 0; while (used.includes(col)) col++; const g = { e, top, h, col, vis: Math.min(h, Math.max(24, e.len * PX - 3)) }; group.push(g); out.push(g); end = Math.max(end, top + h); }); flush(); return out;
  }
  const calendar = a => {
    const days = [0, 1, 2, 3, 4, 5, 6].map(i => ws + i), of = n => a.S.events.filter(e => e.n == n), id = e => a.S.events.indexOf(e), cls = n => `${n == a.N ? " now" : ""}${n == sel ? " sel" : ""}${n < 1 || n > 365 ? " out" : ""}`, name = (n, k) => a.WD[a.wd((n + 7) % 7 + 7)].slice(0, k), num = n => date(n).getDate();
    const label = e => a.esc(`${e.t}, ${a.long(e.n)}, ${when(e)}. Edit`), fresh = e => glow.includes(e) ? " new" : "", loose = days.map(n => of(n).filter(e => !timed(e)));
    const line = p => `style="top:${(p.v - H0) * PX}px"`, P = prayers(a);
    return `<div class="wk-strip" role="group" aria-label="Choose a day">${days.map(n => `<button data-day="${n}" class="${cls(n)}" aria-pressed="${n == sel}" aria-label="${name(n, 9)} ${num(n)}, ${of(n).length} planned"><span>${name(n, 3)}</span><b>${num(n)}</b><i${of(n).length ? ' class="on"' : ""}></i></button>`).join("")}</div>
    <div class="glass wk-cal"><div class="wk-row wk-hd"><span></span>${days.map(n => `<div class="wk-d${cls(n)}"><span>${name(n, 3)}</span><b>${num(n)}</b></div>`).join("")}<span></span></div>
    ${loose.some(l => l.length) ? `<div class="wk-row wk-any${loose[days.indexOf(sel)]?.length ? "" : " none"}"><span class="wk-g">Any time</span>${days.map((n, i) => `<div class="wk-c${cls(n)}">${loose[i].map(e => `<button class="wk-chip t${tint(e.t)}${fresh(e)}" data-e="${id(e)}" aria-label="${label(e)}">${e.at == null ? "" : `<small>${T(e.at)}</small> `}${a.esc(e.t)}</button>`).join("")}</div>`).join("")}<span></span></div>` : ""}
    <div class="wk-row wk-body" style="height:${(H1 - H0) * PX}px;--px:${PX}px"><div class="wk-hrs" aria-hidden="true">${Array.from({ length: H1 - H0 + 1 }, (_, i) => `<span style="top:${i * PX}px">${T(H0 + i)}</span>`).join("")}</div>
    ${days.map(n => `<div class="wk-c${cls(n)}" role="group" aria-label="${name(n, 9)} ${num(n)}">${layout(of(n).filter(timed)).map(g => `<button class="wk-ev${fresh(g.e)}" data-e="${id(g.e)}" aria-label="${label(g.e)}" style="top:${g.top}px;height:${g.h}px;left:${g.col / g.cols * 100}%;width:${100 / g.cols}%"><span class="t${tint(g.e.t)}${g.vis < 40 ? " one" : g.vis < 64 ? " nb" : ""}${g.cols > 1 ? " thin" : ""}" style="height:${g.vis}px"><b>${a.esc(g.e.t)}</b><small>${g.cols > 1 ? T(g.e.at) : when(g.e)}</small></span></button>`).join("")}</div>`).join("")}
    <div class="wk-prn">${P.map(p => `<span ${line(p)}>${p.n}</span>`).join("")}</div><div class="wk-lines" aria-hidden="true">${P.map(p => `<i ${line(p)}></i>`).join("")}</div></div></div>`;
  };
  const describe = (a, p) => {
    if (!draft.trim()) return `<p class="mut sm">Try “gym every mon wed fri 7am” or just “buy flowers”.</p>`;
    const every = p.every && (p.every.days.length == 7 ? "Every day" : `Every ${p.every.step == 14 ? "other " : ""}${list(p.every.days.map(d => a.WD[d]))}`), day = every ? `${every}, from ${a.short(p.ns[0])} to Dec 31` : p.ns.length > 1 ? list(p.ns.map(n => `${a.WD[a.wd(n)].slice(0, 3)} ${a.short(n)}`)) : p.ns.length ? (p.ns[0] == a.N ? "Today, " : p.ns[0] == a.N + 1 ? "Tomorrow, " : "") + a.long(p.ns[0]) : "Outside 2027";
    const pr = p.at == null ? null : prayers(a).find(x => x.v >= p.at && x.v < p.at + p.len);
    const note = !p.title ? "Add a few words to name it." : p.hint ? `Write “${p.hint}” in full if you mean the day.` : p.ns[0] < a.N ? "This day has already passed." : pr ? `${pr.n} is at ${pr.t}, during this plan.` : p.guess ? "Add am or pm if the time is not right." : "";
    return `<p class="wk-got"><b>${a.esc(p.title) || "No name yet"}</b><span>${day}</span><span>${when(p)}</span></p>${note ? `<p class="mut sm">${note}</p>` : ""}`;
  };
  const snap = a => a.S.events.map(e => ({ ...e }));
  const say = (r, text, back) => { undo = back || null; r.querySelector("#wkSay").innerHTML = text ? `<span>${text}</span>${back ? `<button class="pill" data-undo type="button">Undo</button>` : ""}` : ""; };
  const show = (a, n) => { ws = a.weekStart(n); sel = n; };
  const iso = n => { const d = date(n); return `2027-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }, fromIso = s => Math.round((Date.UTC(...s.split("-").map((x, i) => i == 1 ? x - 1 : +x)) - Date.UTC(2027, 0, 1)) / 864e5) + 1;
  const LENS = [.25, .5, .75, 1, 1.5, 2, 3, 4], lenName = l => { const h = Math.floor(l + 1e-6), m = Math.round((l - h) * 60); return [h && `${h} hour${h > 1 ? "s" : ""}`, m && `${m} min`].filter(Boolean).join(" "); };
  function open(r, a, e, from) {
    const d = r.querySelector("#wkDlg"), lens = LENS.some(l => Math.abs(l - e.len) < .01) ? LENS : [...LENS, e.len].sort((p, q) => p - q), at = Math.round((e.at ?? 9) * 60);
    d.innerHTML = `<form method="dialog" class="stack"><div class="sp"><h2 id="wkDt" tabindex="-1"${innerWidth > 760 ? "" : " autofocus"}>Edit plan</h2><button class="wk-x" value="close" formnovalidate aria-label="Close"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
      <label>Title<input class="field" name="t"${innerWidth > 760 ? " autofocus" : ""} required maxlength="80" value="${a.esc(e.t)}"></label><label>Day<input class="field" name="n" type="date" required min="2027-01-01" max="2027-12-31" value="${iso(e.n)}"></label>
      <label class="wk-ck"><input type="checkbox" name="any"${e.at == null ? " checked" : ""}>Any time</label>
      <div class="wk-two"><label>Starts<input class="field" name="at" type="time" required value="${String(Math.floor(at / 60)).padStart(2, "0")}:${String(at % 60).padStart(2, "0")}"></label><label>Length<select class="field" name="len">${lens.map(l => `<option value="${l}"${Math.abs(l - e.len) < .01 ? " selected" : ""}>${lenName(l)}</option>`).join("")}</select></label></div>
      ${e.r ? `<p class="mut sm">This plan repeats. Changes here are for this day only.</p>` : ""}<div class="rowx wk-act"><button class="btn" value="save">Save</button><button class="pill" value="cut" formnovalidate>Remove</button>${e.r ? `<button class="pill" value="all" formnovalidate>Remove all repeats</button>` : ""}</div></form>`;
    const f = d.querySelector("form"), flip = () => { f.at.disabled = f.len.disabled = f.any.checked; f.querySelector(".wk-two").hidden = f.any.checked; }; f.any.onchange = flip; flip();
    f.onsubmit = ev => { ev.preventDefault(); const v = ev.submitter?.value || "save", back = snap(a), L = a.S.events;
      if (v == "save") { const t = f.t.value.trim(); if (!t) { f.t.value = ""; f.t.reportValidity(); return; } e.t = t; e.n = fromIso(f.n.value); if (f.any.checked) e.at = null; else { const [h, m] = f.at.value.split(":"); e.at = +h + m / 60; e.len = +f.len.value; } show(a, e.n); glow = [e]; }
      else if (v == "cut") L.splice(L.indexOf(e), 1); else if (v == "all") for (let i = L.length; i--;) if (L[i].r == e.r) L.splice(i, 1);
      d.close(); if (v == "close") return; say(r, v == "save" ? "Saved" : `Removed ${a.esc(e.t)}`, back); a.sync(); (v == "save" ? r.querySelector(`[data-e="${L.indexOf(e)}"]`) : r.querySelector("[data-undo]"))?.focus({ preventScroll: v != "save" }); };
    d.style.cssText = ""; d.showModal();
    if (innerWidth > 760) { const b = from.getBoundingClientRect(), w = d.offsetWidth, h = d.offsetHeight, x = b.right + 12 + w < innerWidth ? b.right + 12 : Math.max(12, b.left - w - 12); d.style.cssText = `margin:0;left:${x}px;top:${Math.max(12, Math.min(b.top - 20, innerHeight - h - 12))}px`; }
  }
  VIEWS.week = {
    parse,
    html: a => { if (ws == null) show(a, a.N); shown = null; return `<div id="wk"><div class="head"><div><p class="mut" id="wkR" aria-live="polite"></p><h1>My week</h1></div><div class="rowx"><button class="pill wk-ar" data-w="-7" aria-label="Previous week">${arrow(-1)}</button><button class="pill" data-w="0">This week</button><button class="pill wk-ar" data-w="7" aria-label="Next week">${arrow(1)}</button></div></div>
      <form class="glass star wk-add" id="wkF"><div class="wk-in"><input class="field" id="wkI" aria-label="Add a plan in your own words" aria-describedby="wkP" placeholder="dentist tuesday 4pm" autocomplete="off" maxlength="160" enterkeyhint="done" value="${a.esc(draft)}"><button class="btn" id="wkB">Add</button></div><div id="wkP" class="wk-pre" aria-live="polite"></div><div id="wkSay" class="wk-say" role="status"></div></form>
      <div id="wkC"></div><dialog id="wkDlg" class="wk-dlg" aria-labelledby="wkDt"></dialog></div>`; },
    mount(r, a) {
      const I = r.querySelector("#wkI"), pre = () => { const p = parse(draft, a); r.querySelector("#wkP").innerHTML = describe(a, p); r.querySelector("#wkB").disabled = !p.ok; return p; }; pre();
      I.oninput = () => { draft = I.value; if (undo) say(r, ""); pre(); };
      r.querySelector("#wkF").onsubmit = ev => { ev.preventDefault(); const p = parse(draft, a); if (!p.ok) return I.focus(); const back = snap(a), rid = p.every ? "r" + Date.now() : undefined, add = p.ns.map(n => ({ n, t: p.title, at: p.at, len: p.len, ...(rid && { r: rid }) })); a.S.events.push(...add); glow = add; show(a, p.ns[0]); draft = I.value = ""; pre(); say(r, `Added ${a.esc(p.title)}${p.ns.length > 1 ? `, ${p.ns.length} times` : ""}`, back); a.sync(); };
      r.querySelector("#wk").onclick = ev => { const b = ev.target.closest("button"); if (!b) return; const D = b.dataset;
        if (D.w) { const first = a.weekStart(1), end = a.weekStart(365); ws = +D.w ? Math.max(first, Math.min(end, ws + +D.w)) : a.weekStart(a.N); sel = a.N >= ws && a.N < ws + 7 ? a.N : Math.max(1, ws); a.sync(); }
        else if (D.day) { if (+D.day >= 1 && +D.day <= 365) { sel = +D.day; a.sync(); } } else if (D.e) open(r, a, a.S.events[+D.e], b);
        else if ("undo" in D && undo) { a.S.events.splice(0, a.S.events.length, ...undo); say(r, "Undone"); a.sync(); I.focus({ preventScroll: true }); } };
      r.querySelector("#wkDlg").onclick = ev => { const d = ev.currentTarget; if (ev.target != d) return; const b = d.getBoundingClientRect(); if (ev.clientX < b.left || ev.clientX > b.right || ev.clientY < b.top || ev.clientY > b.bottom) d.close(); };
    },
    sync(r, a) {
      const C = r.querySelector("#wkC"); if (!C) return; r.querySelector("#wkDlg").style.cssText = ""; /* back to centre after a resize */ const f = C.contains(document.activeElement) ? document.activeElement.dataset : null, key = f?.day ? `[data-day="${f.day}"]` : f?.e ? `[data-e="${f.e}"]` : "";
      C.innerHTML = calendar(a); C.className = shown === ws ? "" : "wk-in-new"; shown = ws; glow = []; r.querySelector("#wkR").textContent = range(a, ws); if (key) C.querySelector(key)?.focus({ preventScroll: true });
      const at = r.querySelectorAll("[data-w]"); at[0].disabled = ws <= a.weekStart(1); at[1].setAttribute("aria-pressed", ws == a.weekStart(a.N)); at[2].disabled = ws >= a.weekStart(365);
    }
  };

  /* ---------- review ---------- */
  let mode = "week";
  const totals = (a, from, to, word) => {
    const c = k => { let t = 0; for (let n = Math.max(1, from); n <= to; n++) t += +a.got(k, n); return t; }, d = (n, w = "day") => `${n} ${w}${n == 1 ? "" : "s"}`, g = c("gym"), b = c("read"), w = c("water"), s = c("sleep");
    const l = [g && `went to the gym on ${d(g)}`, b && `read on ${d(b)}`, w && `drank all ${a.HB.water[1]} glasses on ${d(w)}`, s && `slept ${a.HB.sleep[1]} hours on ${d(s, "night")}`].filter(Boolean); return l.length ? `You ${list(l)}.` : `A quiet ${word}. The next one is wide open.`;
  };
  const ask = (a, key, q) => `<label class="wk-ask"><span>${q}</span><textarea class="field" data-k="${key}" rows="4" placeholder="A few words are enough">${a.esc(a.S.review[key])}</textarea></label>`;
  const body = a => {
    if (mode == "week") { const s = a.weekStart(a.N + 1) - 7; return `<div class="glass star wk-rw"><ol class="wk-tiles">${[0, 1, 2, 3, 4, 5, 6].map(i => `<li style="--i:${i}"><canvas data-t="${s + i}" aria-hidden="true"></canvas><b>${a.WD[(i + 1) % 7]}</b></li>`).join("")}</ol><p class="wk-sum">${totals(a, s, s + 6, "week")}</p></div><div class="wk-asks">${ask(a, `w${s}good`, "What are you grateful for?")}${ask(a, `w${s}change`, "What would you do differently?")}</div>`; }
    const m = Math.max(0, a.md(a.N)[0] - 1), s = a.DM.slice(0, m).reduce((p, q) => p + q, 0) + 1, len = a.DM[m];
    return `<div class="wk-mo"><div class="glass star"><div class="wk-mg" role="img" aria-label="${a.MN[m]}, one tile for each day">${[1, 2, 3, 4, 5, 6, 0].map(d => `<span class="mut">${a.WD[d].slice(0, 3)}</span>`).join("")}${Array.from({ length: len }, (_, i) => `<div style="--i:${i / 4}${i ? "" : `;grid-column-start:${(a.wd(s) + 6) % 7 + 1}`}"><canvas data-t="${s + i}"></canvas>${i + 1}</div>`).join("")}</div></div><div class="wk-side"><p class="wk-sum">${totals(a, s, s + len - 1, "month")}</p>${ask(a, `m${m}`, "What did this month teach you?")}</div></div>`;
  };
  const paint = (r, a) => {
    const s = a.weekStart(a.N + 1) - 7, wk = mode == "week"; r.querySelector("#rvR").textContent = wk ? range(a, s) : `${a.MN[Math.max(0, a.md(a.N)[0] - 1)]} 2027`; r.querySelector("#rvH").textContent = wk ? "Your week" : "Your month"; r.querySelector("#rvB").innerHTML = body(a);
  };
  const tiles = (r, a) => r.querySelectorAll("#rvB [data-t]").forEach(c => { if (c.clientWidth) a.tile(c, +c.dataset.t); });
  VIEWS.review = {
    html: () => `<div id="rv"><div class="head"><div><p class="mut" id="rvR"></p><h1 id="rvH" aria-live="polite">Your week</h1></div><div class="wk-sw" role="group" aria-label="Review period"><button data-m="week">Week</button><button data-m="month">Month</button></div></div><div id="rvB"></div></div>`,
    mount(r, a) { paint(r, a); const v = r.querySelector("#rv"); v.oninput = e => { const k = e.target.dataset.k; if (k) a.S.review[k] = e.target.value; }; v.onclick = e => { const m = e.target.closest("[data-m]")?.dataset.m; if (m && m != mode) { mode = m; paint(r, a); a.sync(); } }; },
    sync(r, a) { if (!r.querySelector("#rv")) return; r.querySelectorAll("[data-m]").forEach(b => b.setAttribute("aria-pressed", b.dataset.m == mode)); tiles(r, a); }
  };
})();
