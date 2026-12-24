/* Today: prayers, three things that matter, four habits, last seven days */
(() => {
  const LANTERN = `<svg class="td-lan" viewBox="0 0 40 60" aria-hidden="true"><circle class="gl" cx="20" cy="34" r="19" fill="url(#tdGlow)"/><path class="ln" d="M20 1v5M20 6a2.600 2.600 0 1 0 .01 0M10.500 21c0-5 6.500-5.500 9.500-10 3 4.500 9.500 5 9.500 10zM9 21h22M10.500 21L6.500 35l5 13h17l5-13-4-14M11 48h18M15 48c.5 4 3 5 5 8 2-3 4.500-4 5-8"/><path class="pn" d="M14.500 44V31c0-3.500 3.500-4.500 5.500-7.500 2 3 5.500 4 5.500 7.500v13z"/><path class="fl" d="M20 30.500c3.600 4 4 6 4 7.500a4 4 0 0 1-8 0c0-1.500.4-3.500 4-7.500z"/></svg>`;
  const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><radialGradient id="tdGlow"><stop offset="0" stop-color="#ffd98c" stop-opacity=".75"/><stop offset="1" stop-color="#ffd98c" stop-opacity="0"/></radialGradient><linearGradient id="tdWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d3f7ff" stop-opacity=".95"/><stop offset=".35" stop-color="#7fd2f7" stop-opacity=".88"/><stop offset="1" stop-color="#4d8cf0" stop-opacity=".85"/></linearGradient><linearGradient id="tdSide"><stop offset="0" stop-color="#fff" stop-opacity=".4"/><stop offset=".16" stop-color="#fff" stop-opacity=".06"/><stop offset=".84" stop-color="#fff" stop-opacity=".03"/><stop offset="1" stop-color="#fff" stop-opacity=".3"/></linearGradient><linearGradient id="tdArc"><stop offset="0" stop-color="#b9c8ff"/><stop offset="1" stop-color="#ffd98c"/></linearGradient></defs></svg>`;
  /* water glass: inside runs from y 168 (empty) to y 36 (full) */
  const CUP = "M17 16L31 166Q32 176 42 176H108Q118 176 119 166L133 16Z", level = v => 168 - v / 8 * 132;
  const star8 = (x, y, r) => `<path d="M${Array.from({ length: 16 }, (_, i) => { const q = i % 2 ? r * .765 : r, a = i * Math.PI / 8; return `${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`; }).join("L")}Z"/>`;
  const wave = (y, k) => `M-20 ${y}${Array.from({ length: 6 }, () => `q15 ${-k} 30 0t30 0`).join("")}V230H-20Z`;
  const GLASS = `<svg viewBox="0 -14 150 204" aria-hidden="true"><defs><clipPath id="tdCup"><path d="${CUP}"/></clipPath></defs><ellipse cx="75" cy="180" rx="56" ry="7" fill="rgba(4,6,30,.35)"/><path d="${CUP}" fill="rgba(255,255,255,.07)"/>
    <g clip-path="url(#tdCup)"><g class="td-lev"><path class="w2" d="${wave(-4, 6)}" fill="#c4f0ff" opacity=".4"/><path class="w1" d="${wave(0, 5)}" fill="url(#tdWater)"/></g></g>
    <g class="td-eng">${star8(75, 104, 23)}${star8(75, 104, 11)}</g><path d="${CUP}" fill="url(#tdSide)" stroke="rgba(255,255,255,.75)" stroke-width="1.6"/><path d="M36 171Q75 178 114 171" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="3" stroke-linecap="round"/><ellipse cx="75" cy="16" rx="58" ry="6.500" fill="rgba(255,255,255,.1)" stroke="#fff" stroke-width="1.8"/><path d="M29 34L39 146" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/><path class="td-drop" d="M75-12c5 7 7 10 7 13a7 7 0 0 1-14 0c0-3 2-6 7-13z" fill="#d3f7ff" opacity="0"/></svg>`;
  /* sleep dial: half circle, centre 150 150, radius 120 */
  const at = (h, r) => { const a = Math.PI * (1 - h / 8); return [150 + Math.cos(a) * r, 150 - Math.sin(a) * r]; };
  const DIAL = `<svg viewBox="0 0 300 180" aria-hidden="true"><path class="trk" d="M30 150A120 120 0 0 1 270 150"/><path class="prg" pathLength="8" d="M30 150A120 120 0 0 1 270 150"/>${[1, 2, 3, 4, 5, 6, 7, 8].map(h => `<g class="st">${star8(...at(h, 93), 5)}</g>`).join("")}</svg>`;
  const moon = v => { const k = .16 + .84 * v / 8; return `M0-17A17 17 0 0 1 0 17A${Math.abs(1 - 2 * k) * 17} 17 0 0 ${k > .5 ? 1 : 0} 0-17Z`; };
  const hrs = v => `${v} ${v == 1 ? "hour" : "hours"}`;
  const put = (a, el, v) => { v = String(v); if (el.textContent == v) return; const first = !el.textContent; el.textContent = v; if (!first && !a.RM) el.animate([{ transform: "translateY(7px)", opacity: .35 }, { transform: "none", opacity: 1 }], { duration: 320, easing: "cubic-bezier(.2,.8,.2,1)" }); };
  const row = (a, t, i, quiet) => `<button class="chk${quiet ? " td-q" : ""}" data-task="${i}">${a.STAR}<span>${a.esc(t[0])}</span></button>`;
  const lists = (r, a) => { const T = a.S.tasks; r.querySelector("#tdTop").innerHTML = T.slice(0, 3).map((t, i) => row(a, t, i)).join(""); r.querySelector("#tdAlso").innerHTML = T.slice(3).map((t, i) => row(a, t, i + 3, 1)).join(""); r.querySelector("#tdAlsoBox").hidden = T.length < 4; r.querySelector("#tdTop").dataset.n = T.length; };
  const days = a => [6, 5, 4, 3, 2, 1, 0].map(d => a.N - d);
  const once = (a, k, line, flip) => `<div class="glass c7 td-once${flip ? " flip" : ""}"><div class="td-sc">${a.scene(k)}</div><div class="td-tx"><h2>${a.HB[k][0]}</h2><p class="td-fig"><span class="num" data-cnt="${k}"></span><span class="mut">${line}</span></p><button class="btn td-done" data-done="${k}" aria-label="Mark ${k == "gym" ? "gym" : "reading"} done">${a.STAR}<span></span></button></div></div>`;

  VIEWS.today = {
    html: a => `${DEFS}<div class="head"><div><p class="mut">${a.long(a.N)}</p><h1>Today</h1></div><p class="mut">${a.hijri(a.N)}</p></div><div class="grid" id="td">
      <div class="glass c12 td-pr" role="group" aria-label="Prayers">${a.PR.map((p, i) => `<button data-pr="${i}">${LANTERN}<span><b>${p[0]}</b> <span class="mut tm">${p[1].slice(0, -3)}<i> ${p[1].slice(-2)}</i></span></span></button>`).join("")}</div>
      <div class="glass star c8 td-foc"><h2>Three things that matter</h2><div class="td-two">${a.scene("focus")}<div class="stack" id="tdTop"></div></div>
        <div id="tdAlsoBox" hidden><h3 class="mut">Also today</h3><div id="tdAlso"></div></div>
        <form id="tdAdd"><input class="field" name="t" maxlength="120" autocomplete="off" aria-label="New task" placeholder="Add a task"><button class="pill">Add</button></form><p class="td-sr" role="status" id="tdSay"></p></div>
      <div class="glass c4 td-wat"><h2>Water</h2><div class="td-cup"><button data-water="1">${GLASS}</button><div><p class="num" id="tdW"></p><p class="mut">of 8 glasses</p><button class="td-min" data-water="-1" aria-label="Take one glass away"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12"/></svg></button></div></div><p class="mut sm" id="tdWh"></p></div>
      <div class="glass c5 td-slp"><div class="sp"><h2>Sleep</h2><span class="mut sm">Slide the moon</span></div><div class="td-dial" id="tdDial">${DIAL}<div class="td-hr"><p class="num" id="tdS"></p><p class="mut" id="tdSu"></p></div><div class="td-moon" id="tdMoon" role="slider" tabindex="0" aria-label="Hours of sleep" aria-valuemin="0" aria-valuemax="8"><svg viewBox="-22 -22 44 44" aria-hidden="true"><circle r="17"/><path/></svg></div></div></div>
      ${once(a, "gym", "of the last 7 days")}${once(a, "read", "of the last 7 days", 1)}
      <div class="glass c5 td-wk"><h2>Last seven days</h2><div class="td-days"><span></span>${days(a).map(n => `<span class="mut${n == a.N ? " gold" : ""}" aria-hidden="true">${n == a.N ? "Today" : a.WD[a.wd(n)].slice(0, 3)}</span>`).join("")}${["water", "sleep", "gym", "read"].map(k => `<b>${a.HB[k][0]}</b>${days(a).map(n => n == a.N ? `<span class="td-st" role="img" data-now-k="${k}">${a.STAR}</span>` : `<button class="td-st" data-k="${k}" data-n="${n}" aria-label="${a.HB[k][0]}, ${a.long(n)}">${a.STAR}</button>`).join("")}`).join("")}</div></div></div>`,

    mount(r, a) {
      const $ = s => r.querySelector(s), dial = $("#tdDial"), form = $("#tdAdd"), cup = $(".td-cup svg");
      lists(r, a);
      $("#td").addEventListener("click", e => {
        const b = e.target.closest("button"); if (!b) return; const D = b.dataset;
        if (D.pr) a.act.prayer(+D.pr); else if (D.task) a.act.task(+D.task); else if (D.done) a.act.habit(D.done, a.S.hv[D.done] ? 0 : 1); else if (D.k) a.act.pastHabit(D.k, +D.n);
        else if (D.water) { const v = a.S.hv.water, up = +D.water > 0; if (up && v < 8 && !a.RM) cup.querySelector(".td-drop").animate([{ opacity: 0, transform: "translateY(0)" }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .9 }, { opacity: 0, transform: `translateY(${level(v)}px)` }], { duration: 420, easing: "ease-in" }); a.act.habit("water", v + +D.water); }
      });
      form.addEventListener("submit", e => { e.preventDefault(); const t = form.t.value.trim(); form.t.focus(); if (!t) return; a.S.tasks.push([t, 0]); form.t.value = ""; a.sync(); $("#tdSay").textContent = `Added: ${t}`; });
      /* sleep: drag anywhere on the arc, or use the keyboard on the moon */
      const set = v => { v = Math.max(0, Math.min(8, Math.round(v * 2) / 2)); if (v != a.S.hv.sleep) a.act.habit("sleep", v); };
      const point = e => { const b = dial.getBoundingClientRect(), u = b.width / 300, x = e.clientX - b.left - 150 * u, y = 150 * u - (e.clientY - b.top); return [Math.hypot(x, y) / u, y < 0 ? (x < 0 ? 0 : 8) : 8 * (1 - Math.atan2(y, x) / Math.PI)]; };
      let on = false;
      dial.addEventListener("pointerdown", e => { const [d, v] = point(e), m = e.target.closest("#tdMoon"); if (e.button || !m && (d < 78 || d > 152)) return; on = true; dial.setPointerCapture(e.pointerId); dial.classList.add("drag"); $("#tdMoon").focus({ preventScroll: true }); e.preventDefault(); if (!m) set(v); });
      dial.addEventListener("pointermove", e => { if (on) set(point(e)[1]); });
      for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) dial.addEventListener(n, () => { on = false; dial.classList.remove("drag"); });
      $("#tdMoon").addEventListener("keydown", e => { const v = a.S.hv.sleep, to = { ArrowRight: v + .5, ArrowUp: v + .5, ArrowLeft: v - .5, ArrowDown: v - .5, PageUp: v + 1, PageDown: v - 1, Home: 0, End: 8 }[e.key]; if (to === undefined) return; e.preventDefault(); set(to); });
    },

    sync(r, a) {
      const $ = s => r.querySelector(s), all = s => r.querySelectorAll(s), { water: w, sleep: s } = a.S.hv;
      if (!$("#td")) return;
      all("[data-pr]").forEach((b, i) => { b.setAttribute("aria-pressed", !!a.S.lit[i]); i == a.S.now ? b.setAttribute("aria-current", "time") : b.removeAttribute("aria-current"); });
      if (+$("#tdTop").dataset.n != a.S.tasks.length) lists(r, a);
      all("[data-task]").forEach(b => b.setAttribute("aria-pressed", !!a.S.tasks[b.dataset.task][1]));
      put(a, $("#tdW"), w); $(".td-lev").style.transform = `translateY(${level(w)}px)`; $(".td-wat").classList.toggle("full", w >= 8);
      $("[data-water='1']").setAttribute("aria-label", `Add a glass of water. ${w} of 8 so far`); $("[data-water='1']").setAttribute("aria-disabled", w >= 8); $(".td-min").setAttribute("aria-disabled", w <= 0);
      $("#tdWh").textContent = w >= 8 ? "Alhamdulillah, that is all eight" : "Tap the glass each time you drink";
      put(a, $("#tdS"), s); $("#tdSu").textContent = s == 1 ? "hour" : "hours"; $("#tdDial").style.setProperty("--a", `${s / 8 * 180 - 90}deg`); $(".td-dial .prg").style.strokeDasharray = `${s} 9`; $(".td-dial").classList.toggle("zero", !s);
      all(".td-dial .st").forEach((g, i) => g.classList.toggle("on", i < s)); $("#tdMoon path").setAttribute("d", moon(s)); $("#tdMoon").setAttribute("aria-valuenow", s); $("#tdMoon").setAttribute("aria-valuetext", hrs(s));
      all("[data-done]").forEach(b => { const v = !!a.S.hv[b.dataset.done]; b.setAttribute("aria-pressed", v); b.querySelector("span").textContent = v ? "Done" : "Mark done"; });
      all("[data-cnt]").forEach(e => put(a, e, days(a).filter(n => a.got(e.dataset.cnt, n)).length));
      all("[data-k]").forEach(b => b.setAttribute("aria-pressed", !!a.got(b.dataset.k, +b.dataset.n)));
      all("[data-now-k]").forEach(e => { const k = e.dataset.nowK, v = a.got(k, a.N); e.classList.toggle("lit", v); e.setAttribute("aria-label", `${a.HB[k][0]} today, ${v ? "done" : "still open"}`); });
    }
  };
})();
