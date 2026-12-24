(() => {
  let back = 0; // how many five-week blocks before the current one
  const GOAL = { gym: "Train", read: "Read for 20 minutes", water: "8 glasses a day", sleep: "8 hours a night" };
  const first = a => a.weekStart(a.N) - 28 - back * 35, days = a => Array.from({ length: 35 }, (_, i) => first(a) + i);
  const card = (k, a) => `<div class="glass c6"><div class="hb-top">${a.scene(k)}<div><h2>${a.HB[k][0]}</h2><p class="mut sm">${GOAL[k]}</p><p><span class="num" data-c="${k}"></span> <span class="mut" data-o="${k}"></span></p></div></div>
    <div class="hb-g">${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(d => `<span class="mut sm">${d}</span>`).join("")}${days(a).map(n => n < 1 ? "<i></i>" : `<button data-k="${k}" data-n="${n}" class="${n == a.N ? "now" : ""}" aria-label="${a.HB[k][0]}, ${a.long(n)}" title="${a.short(n)}" ${n > a.N ? "disabled" : ""}>${a.STAR}</button>`).join("")}</div></div>`;
  VIEWS.habits = {
    html: a => `<div class="head"><div><p class="mut">${a.short(Math.max(1, first(a)))} to ${a.short(Math.min(first(a) + 34, a.N))}</p><h1>Habits</h1></div><div class="rowx"><button class="pill" data-m="1" ${first(a) <= 1 ? "disabled style=opacity:.4" : ""}>Earlier</button><button class="pill" data-m="-1" ${back ? "" : "disabled style=opacity:.4"}>Later</button></div></div><div class="grid" id="hb">${Object.keys(GOAL).map(k => card(k, a)).join("")}<p class="c12 mut sm">Forgot to mark a day? Tap its star.</p></div>`,
    mount(r, a) {
      r.querySelector("#hb").onclick = e => { const b = e.target.closest("[data-k]"); if (b) a.act.pastHabit(b.dataset.k, +b.dataset.n); };
      r.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { back += +b.dataset.m; a.go("habits"); (r.querySelector(`[data-m="${b.dataset.m}"]:not(:disabled)`) || r.querySelector("[data-m]:not(:disabled)"))?.focus(); });
    },
    sync(r, a) {
      r.querySelectorAll("[data-k]").forEach(b => b.setAttribute("aria-pressed", a.got(b.dataset.k, +b.dataset.n)));
      const past = days(a).filter(n => n > 0 && n <= a.N);
      for (const k in GOAL) { r.querySelector(`[data-c=${k}]`).textContent = past.filter(n => a.got(k, n)).length; r.querySelector(`[data-o=${k}]`).textContent = `of ${past.length} days`; }
    }
  };
})();
