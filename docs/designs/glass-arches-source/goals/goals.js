/* Goals (gl-) and Year (yr-) views */
(() => {
  const DAYS = 365, q = (r, s) => r.querySelector(s), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const join = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l.at(-1);
  const STARP = (api.STAR.match(/<path[^>]*>/) || [""])[0];

  /* ---------- goals: words and arithmetic ---------- */
  const one = u => /^(series|news)$|(ss|us|is)$/i.test(u) ? u : /^(movies|cookies|ties|pies)$/i.test(u) ? u.slice(0, -1) : /ies$/i.test(u) ? u.slice(0, -3) + "y" : /(ss|x|ch|sh)es$/i.test(u) ? u.slice(0, -2) : /s$/i.test(u) ? u.slice(0, -1) : u;
  const units = (n, u) => `${n} ${n == 1 ? one(u) : u}`;
  // rounded towards the safe side, so keeping this rhythm always gets there by December 31
  const rate = (left, days) => { if (days < 1) return "today is the last day"; const per = days / left; if (per < 1) return `about ${Math.ceil(left / days)} a day from here`; const k = Math.floor(per); return k == 1 ? "about 1 a day from here" : k > 30 ? `about 1 every ${Math.floor(k / 7)} weeks from here` : `about 1 every ${k} days from here`; };
  const pace = (g, N) => { const left = g.total - g.done; if (left <= 0) return `All ${units(g.total, g.unit)} done, with ${units(DAYS - N, "days")} to spare`;
    const from = g.from || 0, exp = g.total * (N - from) / Math.max(1, DAYS - from), behind = Math.floor(exp) - g.done, ahead = g.done - Math.ceil(exp), r = rate(left, DAYS - N);
    return `${behind > 0 ? units(behind, g.unit) + " behind pace" : ahead > 0 ? units(ahead, g.unit) + " ahead of pace" : from == N && !g.done ? "A fresh start" : "On pace"}, ${r}`; };

  /* ---------- goals: pieces ---------- */
  const ringN = g => Math.min(24, g.total);
  const ring = g => { const n = ringN(g), s = Math.min(1.15, 2 * Math.PI * 70 / n * .92 / 24);
    return `<span class="arch gl-ring"><svg viewBox="0 0 300 200" aria-hidden="true"><g class="gl-mid" transform="translate(150 109) scale(3.100) translate(-12 -12)">${STARP}</g><g class="gl-core" transform="translate(150 109) scale(2) translate(-12 -12)">${STARP}</g>${Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI - Math.PI / 2; return `<g transform="translate(${(150 + 70 * Math.cos(a)).toFixed(2)} ${(109 + 70 * Math.sin(a)).toFixed(2)}) scale(${s.toFixed(3)}) translate(-12 -12)"><g class="gl-off">${STARP}</g><g class="gl-on">${STARP}</g></g>`; }).join("")}</svg></span>`; };
  const owns = (g, a) => a.S.goals.find(x => x.art == g.art) == g; // only the first goal with a scene may use its progress
  const segN = g => Math.min(30, g.total);
  const card = (g, a) => { const own = owns(g, a); return `<article class="glass star gl-g" data-g="${a.esc(g.id)}" style="view-transition-name:gl-${a.esc(g.id)}">
    <button class="gl-pick" data-pick aria-label="Make ${a.esc(g.title)} the main goal"></button>${own ? a.scene(g.art) : ring(g)}
    <div class="gl-b"><h2 tabindex="-1">${a.esc(g.title)}</h2><p class="gl-n"><span class="num" data-num></span><span data-of></span></p>
    ${own ? `<div class="segs" aria-hidden="true">${"<i></i>".repeat(segN(g))}</div>` : ""}<p class="gl-pace" data-pace></p>
    <div class="gl-act"><button class="btn" data-add="1">${a.esc(g.act)}</button>${g.total > 60 ? '<button class="pill" data-add="10">Add 10</button>' : ""}<button class="gl-undo" data-undo>Undo</button></div></div>
    <span class="gl-fin" aria-hidden="true">${Array.from({ length: 9 }, (_, i) => `<i style="--i:${i}">${a.STAR}</i>`).join("")}</span></article>`; };
  let lead = null; const hist = {};
  const leadOf = a => a.S.goals.find(g => g.id == lead) || a.S.goals[0];

  const place = (r, a) => { const L = leadOf(a), top = q(r, "#glLead"), rest = q(r, "#glRest");
    for (const g of a.S.goals) { const el = q(r, `[data-g="${g.id}"]`), to = g == L ? top : rest; el.classList.toggle("lead", g == L); to.append(el); el.querySelectorAll("canvas").forEach(c => delete c.dataset.ok); } };
  const choose = (r, a, id, before) => { lead = id; const side = document.querySelector("#side");
    const run = () => { before?.(); place(r, a); a.sync(); a.arches(); };
    const after = () => q(r, `[data-g="${id}"] h2`)?.focus({ preventScroll: true });
    const top = () => { const y = q(r, "#glLead").getBoundingClientRect().top; if (y < 0) scrollBy({ top: y - 20, behavior: "instant" }); };
    if (a.RM || !document.startViewTransition) { run(); top(); return after(); }
    side.style.viewTransitionName = "side"; const v = document.startViewTransition(() => { run(); top(); after(); }); v.finished.finally(() => side.style.viewTransitionName = ""); };

  const dialog = `<dialog id="glDlg" aria-labelledby="glDT"><form method="dialog" id="glF"><h2 id="glDT">Add a goal</h2>
    <label>What would you like to do?<input class="field" name="title" required maxlength="60" autocomplete="off" placeholder="Walk 200 km"></label>
    <fieldset><legend>How will you measure it?</legend><div class="gl-seg"><label><input type="radio" name="kind" value="count" checked><span>Count up</span></label><label><input type="radio" name="kind" value="steps"><span>Steps</span></label></div></fieldset>
    <div class="gl-two"><label><span data-tl>Target</span><input class="field" name="total" type="number" inputmode="numeric" required min="1" max="100000" step="1" placeholder="200"></label><label data-unit>Counted in<input class="field" name="unit" required maxlength="20" autocomplete="off" placeholder="km"></label></div>
    <p class="mut gl-hint" aria-live="polite"></p><div class="gl-act"><button class="btn">Add goal</button><button class="pill" type="button" data-close>Cancel</button></div></form></dialog>`;

  VIEWS.goals = {
    html: a => `<div id="gl"><div class="head"><div><p class="mut">Small steps, all year</p><h1>Goals</h1></div><button class="pill" data-new>Add a goal</button></div>
      <div id="glLead"></div><div id="glRest"></div><p class="gl-sr" role="status"></p>${dialog}</div>`,
    mount(r, a) { const box = q(r, "#gl"), dlg = q(r, "#glDlg"), f = q(r, "#glF"), el = f.elements, say = t => q(r, ".gl-sr").textContent = t;
      q(r, "#glRest").innerHTML = a.S.goals.map(g => card(g, a)).join(""); place(r, a);
      const hint = () => { const steps = el.kind.value == "steps", n = Math.floor(+el.total.value); q(r, "[data-unit]").hidden = steps; el.unit.disabled = steps; q(r, "[data-tl]").textContent = steps ? "How many steps?" : "Target"; el.total.placeholder = steps ? "5" : "200"; q(r, ".gl-hint").textContent = n > 0 ? "That is " + rate(n, DAYS - a.N) + "." : "You can take it one at a time."; };
      f.oninput = hint;
      f.onsubmit = e => { e.preventDefault(); const title = el.title.value.trim(), steps = el.kind.value == "steps", unit = steps ? "steps" : el.unit.value.trim(), total = Math.floor(+el.total.value);
        const bad = !title ? el.title : !unit ? el.unit : null; if (bad) { bad.value = ""; return bad.reportValidity(); }
        let i = a.S.goals.length + 1; while (a.S.goals.some(g => g.id == "g" + i)) i++;
        const g = { id: "g" + i, art: "journey", title, unit, done: 0, total, from: a.N, act: steps ? "Finished a step" : `Add 1 ${one(unit)}` };
        dlg.close(); choose(r, a, g.id, () => { a.S.goals.push(g); q(r, "#glRest").insertAdjacentHTML("beforeend", card(g, a)); }); say(title + " added"); };
      dlg.onclick = e => { if (e.target == dlg) dlg.close(); };
      box.onclick = e => { const b = e.target.closest("button"); if (!b) return; const D = b.dataset, c = b.closest("[data-g]"), g = c && a.S.goals.find(g => g.id == c.dataset.g);
        if ("new" in D) { f.reset(); hint(); dlg.showModal(); el.title.focus(); }
        else if ("close" in D) dlg.close();
        else if ("pick" in D) choose(r, a, g.id);
        else if (D.add || "undo" in D) { const was = g.done, h = hist[g.id] ??= []; a.act.goal(g.id, D.add ? +D.add : -(h.pop() || 1)); if (D.add && g.done > was) h.push(g.done - was);
          const fin = g.done == g.total; say(fin ? `${g.title} is finished` : `${g.done} of ${units(g.total, g.unit)}`);
          if (fin && was < g.done) { c.classList.add("fresh"); setTimeout(() => c.classList.remove("fresh"), 4200); q(c, "h2").focus({ preventScroll: true }); }
          else if (!g.done) q(c, "[data-add]").focus({ preventScroll: true });
          if (!a.RM && g.done != was) q(c, "[data-num]").animate([{ transform: `translateY(${D.add ? 14 : -10}px)`, opacity: .2 }, { transform: "none", opacity: 1 }], { duration: 420, easing: "cubic-bezier(.2,.8,.2,1)" }); } }; },
    sync(r, a) { for (const g of a.S.goals) { const c = q(r, `[data-g="${g.id}"]`); if (!c) continue; const p = g.done / g.total, fin = g.done >= g.total;
      c.classList.toggle("done", fin); q(c, "[data-num]").textContent = g.done; q(c, "[data-of]").textContent = `of ${units(g.total, g.unit)}`; q(c, "[data-pace]").textContent = pace(g, a.N);
      c.querySelectorAll(".segs i").forEach((s, i) => s.classList.toggle("on", i < Math.floor(p * segN(g) + 1e-9)));
      c.querySelectorAll(".gl-on").forEach((s, i) => s.style.opacity = clamp(p * ringN(g) - i, 0, 1)); const core = q(c, ".gl-core"); if (core) core.style.opacity = .1 + .9 * p;
      c.querySelectorAll("[data-add]").forEach(b => b.hidden = fin); q(c, "[data-undo]").hidden = !g.done; } }
  };

  /* ---------- year ---------- */
  let sel = 0, preview = false, sig = "", days = [], hits = null, cols = 1; const hij = new Map();
  const sample = (a, k, n) => a.R(n, 3) > .05 && a.R(n, k.charCodeAt(0) + 9) < .74;
  const sampleVal = (a, n) => (Object.keys(a.HB).filter(k => sample(a, k, n)).length + Math.floor(a.R(n, 8) * 4)) / 7;
  const SAID = { gym: "went to the gym", read: "read", water: "drank 8 glasses of water", sleep: "slept 8 hours" };
  const clock = t => { const h = Math.floor(t), m = Math.round((t - h) * 60); return `${h % 12 || 12}${m ? ":" + String(m).padStart(2, "0") : ""} ${h < 12 ? "AM" : "PM"}`; };
  const story = (a, n) => { const K = Object.keys(a.HB);
    if (n > a.N) { if (preview) { const l = K.filter(k => sample(a, k, n)).map(k => SAID[k]); return l.length ? `You ${join(l)}.` : "A quiet day."; }
      const ev = a.S.events.filter(e => e.n == n).sort((x, y) => x.at - y.at); return ev.length ? `Planned: ${join(ev.map(e => `${e.t} at ${clock(e.at)}`))}.` : "Still to come."; }
    const l = K.filter(k => a.got(k, n)).map(k => SAID[k]);
    if (n == a.N) { const T = a.S.tasks.slice(0, 3), t = T.filter(x => x[1]).length; if (t) l.push(`finished ${units(t, "tasks")}`); return l.length ? `So far you ${join(l)}.` : "The day is still open."; }
    return l.length ? `You ${join(l)}.` : a.val(n) > 0 ? "A few small things got done." : "A quiet day."; };
  const refresh = a => { const s = JSON.stringify([preview, a.S.past, a.S.hv, a.S.tasks.slice(0, 3).map(t => t[1])]); if (s == sig) return; sig = s; days = Array.from({ length: DAYS }, (_, i) => i + 1 > a.N ? preview ? sampleVal(a, i + 1) : null : a.val(i + 1)); };
  const paint = (r, a) => { const cv = q(r, "#yrW"); if (!cv?.clientWidth) return; const [c, w, h] = a.fit(cv); hits = window.S.wall(c, w, h, { days, sel }, 0); const y = hits.rect(1).y; cols = 2; while (cols < DAYS && hits.rect(cols + 1).y == y) cols++;
    a.tile(q(r, "#yrT"), sel, days[sel - 1]); const long = a.long(sel); if (!hij.has(sel)) hij.set(sel, a.hijri(sel));
    q(r, "#yrD").textContent = long; q(r, "#yrH").textContent = hij.get(sel); q(r, "#yrS").textContent = story(a, sel);
    const tag = q(r, "#yrTag"); tag.textContent = sel == a.N ? "Today" : sel < a.N ? "" : preview ? "Sample day" : "Ahead"; tag.classList.toggle("on", !!tag.textContent);
    const s = q(r, "#yrSl"); s.setAttribute("aria-valuenow", sel); s.setAttribute("aria-valuetext", `${long}. ${preview && sel > a.N ? "Sample day. " : ""}${story(a, sel)}`);
    for (const [k, off] of [["-1", sel == 1], ["1", sel == DAYS], ["0", sel == a.N]]) q(r, `[data-by="${k}"]`).setAttribute("aria-disabled", off); };
  const move = (r, a, n, spin) => { n = clamp(n, 1, DAYS); if (n == sel) return; const d = n > sel ? 1 : -1; sel = n; paint(r, a); if (spin && !a.RM) q(r, "#yrT").animate([{ transform: `rotate(${d * -45}deg) scale(.86)`, opacity: .5 }, { transform: "none", opacity: 1 }], { duration: 460, easing: "cubic-bezier(.2,.8,.2,1)" }); };

  VIEWS.year = {
    html: a => `<div id="yr"><div class="head"><div><p class="mut">One tile for every day</p><h1>Your year</h1></div><p class="yr-fig" id="yrF"></p></div><div class="grid">
      <div class="glass c8 yr-wall"><div id="yrSl" role="slider" tabindex="0" aria-label="Day of the year" aria-valuemin="1" aria-valuemax="365"><canvas id="yrW" aria-hidden="true"></canvas></div>
        <div class="yr-under"><p class="sm" id="yrP"></p><button class="pill" data-prev>${a.STAR}Preview a finished year</button></div></div>
      <div class="glass star c4 yr-day"><canvas id="yrT" aria-hidden="true"></canvas><div class="yr-txt"><p id="yrTag"></p><h2 id="yrD"></h2><p class="mut" id="yrH"></p><p id="yrS"></p></div>
        <div class="yr-nav"><button class="pill" data-by="-1">Earlier</button><button class="pill" data-by="0">Today</button><button class="pill" data-by="1">Later</button></div></div><p class="gl-sr" role="status"></p></div></div>`,
    mount(r, a) { sel ||= a.N; const sl = q(r, "#yrSl"), cv = q(r, "#yrW"); let down = false, raf = 0, last = null;
      const at = e => { const b = cv.getBoundingClientRect(); return hits?.hit(e.clientX - b.left, e.clientY - b.top) || 0; };
      const drop = () => { cancelAnimationFrame(raf); raf = 0; };
      const step = () => { raf = 0; const n = last && at(last); if (n) move(r, a, n); };
      sl.onpointerdown = e => { if (e.button) return; down = true; last = e; if (e.pointerType != "touch") { step(); sl.setPointerCapture(e.pointerId); } };
      sl.onpointermove = e => { if (!down) return; last = e; raf ||= requestAnimationFrame(step); };
      sl.onpointerup = e => { if (!down) return; down = false; drop(); last = e; step(); };
      sl.onpointercancel = () => { down = false; drop(); };
      sl.onkeydown = e => { if (e.ctrlKey || e.metaKey || e.altKey) return; const to = { ArrowLeft: sel - 1, ArrowRight: sel + 1, ArrowUp: sel - cols, ArrowDown: sel + cols, PageUp: sel - 30, PageDown: sel + 30, Home: 1, End: DAYS }[e.key]; if (to == null) return; e.preventDefault(); if (/Arrow(Up|Down)/.test(e.key) && (to < 1 || to > DAYS)) return; move(r, a, to); };
      q(r, "#yr").onclick = e => { const b = e.target.closest("button"); if (!b) return;
        if (b.dataset.by) { if (b.getAttribute("aria-disabled") == "true") return; move(r, a, +b.dataset.by ? sel + +b.dataset.by : a.N, true); q(r, ".gl-sr").textContent = q(r, "#yrSl").getAttribute("aria-valuetext"); }
        else if ("prev" in b.dataset) { sl.querySelector(".yr-old")?.remove(); let old = null;
          if (!a.RM) { old = document.createElement("canvas"); old.className = "yr-old"; old.width = cv.width; old.height = cv.height; old.getContext("2d").drawImage(cv, 0, 0); sl.append(old); }
          preview = !preview; a.sync(); old?.animate([{ clipPath: "inset(0 0 0 0)" }, { clipPath: "inset(100% 0 0 0)" }], { duration: 1100, easing: "cubic-bezier(.5,0,.2,1)", fill: "forwards" }).finished.finally(() => old.remove()); } }; },
    sync(r, a) { refresh(a); let any = 0, gym = 0, read = 0; for (let n = 1; n <= a.N; n++) { any += a.val(n) > 0; gym += a.got("gym", n); read += a.got("read", n); }
      q(r, "#yrF").innerHTML = [[any, any == 1 ? "active day" : "active days"], [gym, gym == 1 ? "gym day" : "gym days"], [read, read == 1 ? "day read" : "days read"]].map(([n, t]) => `<span><b>${n}</b> ${t}</span>`).join("");
      q(r, "[data-prev]").setAttribute("aria-pressed", preview); q(r, "#yrP").innerHTML = preview ? `<b class="gold">Preview.</b> Days after ${a.short(a.N)} are samples.` : `<span class="mut">Drag across the tiles to look back.</span>`; paint(r, a); }
  };
})();
