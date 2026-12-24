// Year scenes: S.wall, S.tile, S.books, S.journey, S.quran. See ../CONTRACT.md.
window.S ??= {};
(() => {
  const N = { night: '#0b1a3f', lapis: '#17357f', cobalt: '#2a5bc4', turq: '#25a7a5', aqua: '#8fe0d6', ivory: '#f6ead2', plaster: '#e2cda6',
    brass: '#d99a35', flame: '#ffd27a', pom: '#c23a45', terra: '#c96a3d', leaf: '#3f8f63', ink: '#08122c' };
  const TAU = Math.PI * 2, { sin, cos, min, max, round, floor, PI } = Math;
  const cl = (v, a = 0, b = 1) => max(a, min(b, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => (k = cl(k), k * k * (3 - 2 * k));
  const hash = n => { const s = sin(n * 127.1 + 11.7) * 43758.5453; return s - floor(s); };
  const RGB = {}, rgb = h => RGB[h] ??= [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const memo = new Map();                                   // colour strings only: mixes repeat every frame
  const mix = (a, b, k) => {
    k = round(cl(k) * 64) / 64;
    const id = a + b + k; let v = memo.get(id);
    if (!v) { const B = rgb(b); v = '#' + rgb(a).map((x, i) => round(lerp(x, B[i], k)).toString(16).padStart(2, '0')).join(''); if (memo.size > 6000) memo.clear(); memo.set(id, v); }
    return v;
  };
  const al = (h, a) => `rgba(${rgb(h)},${cl(a).toFixed(3)})`;
  const path = (c, p, close = true) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); if (close) c.closePath(); };
  const fill = (c, s) => { c.fillStyle = s; c.fill(); };
  const line = (c, s, lw) => { c.strokeStyle = s; c.lineWidth = lw; c.stroke(); };
  const lin = (c, x0, y0, x1, y1, ...st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => g.addColorStop(i / (st.length - 1), s)); return g; };
  const dot = (c, x, y, r, s) => { c.beginPath(); c.arc(x, y, max(r, .01), 0, TAU); fill(c, s); };
  const oval = (c, x, y, a, b, s) => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); fill(c, s); };
  const glow = (c, x, y, r, col, a) => {
    if (a <= .003 || r <= 0) return;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, al(col, a)); g.addColorStop(.35, al(col, a * .42)); g.addColorStop(1, al(col, 0));
    c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r);
  };
  // Keel arch, centred on x: base yb, springing ys, apex yt.
  const arch = (c, x, w, yb, ys, yt) => {
    const a = w / 2, H = ys - yt;
    c.beginPath(); c.moveTo(x - a, yb); c.lineTo(x - a, ys);
    c.bezierCurveTo(x - a, ys - H * .62, x - a * .34, ys - H * .74, x, yt);
    c.bezierCurveTo(x + a * .34, ys - H * .74, x + a, ys - H * .62, x + a, ys);
    c.lineTo(x + a, yb); c.closePath();
  };

  // ---------- khatam geometry ----------
  // Star = two squares turned 45 degrees. Tips at R, notches at R*cos45/cos22.5.
  // On a square lattice of pitch 2R the tips meet and the gaps are exact pointed crosses.
  const K = cos(PI / 4) / cos(PI / 8);
  const starPts = (x, y, R, k = K, n = 8, rot = 0) => Array.from({ length: n * 2 }, (_, i) => {
    const a = rot + i * PI / n, r = i % 2 ? R * k : R; return [x + r * cos(a), y + r * sin(a)];
  });
  const crossPts = (x, y, R, s = 1) => {
    const out = [];
    for (let q = 0; q < 4; q++) for (let i = 0; i < 4; i++) {
      const a = i * PI / 8, r = i % 2 ? R * K : R, px = -R + r * cos(a), py = -R + r * sin(a), b = -q * PI / 2;
      out.push([x + s * (px * cos(b) - py * sin(b)), y + s * (px * sin(b) + py * cos(b))]);
    }
    return out;
  };

  // Fine star lattice traced as one path, so a whole field costs a single stroke.
  const lattice = (c, x, y, pitch, i0, i1, rows, style, lw) => {
    c.beginPath();
    for (let j = 0; j < rows; j++) for (let i = i0; i <= i1; i++) { starPts(x + i * pitch, y + j * pitch, pitch / 2).forEach((q, k) => k ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); }
    line(c, style, lw);
  };

  // ---------- glaze ----------
  const YEAR = [[1, N.lapis], [48, N.cobalt], [100, N.turq], [150, N.leaf], [200, N.brass], [250, N.terra], [298, N.pom], [318, N.pom]];
  const hue = d => {
    if (d > 318) return hash(d * 3.3) < (d - 318) / 30 ? N.lapis : N.pom; // tiles interleave here: a blend would turn purple
    const i = max(1, YEAR.findIndex(s => s[0] >= d)), [a, A] = YEAR[i - 1], [b, B] = YEAR[i];
    return mix(A, B, (d - a) / (b - a));
  };
  const warm = d => d > 172 && d <= 318 || d > 318 && hue(d) === N.pom;
  const carve = (c, trace, w, a = 1) => {                     // incised line: shadow plus lit lower lip
    c.save(); c.translate(w * .55, w * .6); trace(); line(c, al('#fff8e6', .75 * a), w); c.restore();
    trace(); line(c, al('#8d6d40', .55 * a), w);
  };

  function glaze(c, x, y, R, d, v) {
    const big = R > 40, mid = R > 12, star = (r, rot) => path(c, starPts(x, y, r, K, 8, rot || 0));
    const square = (r, a) => path(c, [0, 1, 2, 3].map(i => [x + r * cos(a + i * PI / 2), y + r * sin(a + i * PI / 2)]));
    const petal = (a, r0, r1, wd) => {
      const p = (r, s) => [x + r * cos(a) - s * sin(a), y + r * sin(a) + s * cos(a)], m = lerp(r0, r1, .58);
      const A = p(r0, 0), B = p(m, wd), C = p(r1, 0), E = p(m, -wd);
      c.beginPath(); c.moveTo(...A); c.quadraticCurveTo(...B, ...C); c.quadraticCurveTo(...E, ...A); c.closePath();
    };
    if (v == null) { carve(c, () => star(R * .9), max(.6, R * .026), .95); return; }
    if (v <= 0) {
      star(R); fill(c, lin(c, x - R, y - R, x + R, y + R, '#e3d0a9', '#d1ba8c', '#bda273'));
      line(c, al('#94723f', .5), max(.5, R * .02));
      if (mid) carve(c, () => star(R * .62), max(.6, R * .02), .8);
      if (big) {
        carve(c, () => square(R * .84, 0), R * .012, .7); carve(c, () => square(R * .84, PI / 4), R * .012, .7);
        for (let i = 0; i < 8; i++) carve(c, () => petal(i * PI / 4 + PI / 8, R * .14, R * .5, R * .13), R * .011, .8);
      }
      dot(c, x, y, R * .09, al('#94723f', .35));
      return;
    }
    const full = v >= .95, j = (hash(d) - .5) * .16;
    let base = hue(d); base = j > 0 ? mix(base, N.ivory, j) : mix(base, N.ink, -j);
    if (!full) base = mix(base, warm(d) ? '#f0cf9a' : d > 130 && d <= 172 ? '#cfe3b4' : '#a9dcea', lerp(.6, .22, v));
    const dark = warm(d) ? '#35120c' : N.ink, deep = mix(base, dark, full ? .5 : .28), light = mix(base, N.ivory, .42);
    const inlay = full ? N.ivory : mix(base, N.ivory, .55), metal = warm(d) ? N.lapis : N.brass;
    star(R); fill(c, deep);
    star(R * .94);
    const g = c.createRadialGradient(x - R * .35, y - R * .45, R * .05, x, y, R * 1.05);
    g.addColorStop(0, mix(base, '#ffffff', full ? .3 : .22)); g.addColorStop(.45, base); g.addColorStop(1, mix(base, dark, full ? .3 : .12)); fill(c, g);

    if (big) {
      const s = R * .84, w = R * .02;
      if (v > .3) {
        for (let i = 0; i < 8; i++) { petal(i * PI / 4, R * .66, R * .8, R * .07); fill(c, full ? i % 2 ? N.ivory : metal : light); }
        for (const a of [0, PI / 4]) { square(s, a); line(c, deep, w * 2.4); square(s, a); line(c, full ? N.flame : light, w); }
      }
      path(c, starPts(x, y, R * .56, .924, 8)); fill(c, full ? deep : mix(base, N.ink, .1));
      if (full) { path(c, starPts(x, y, R * .56, .924, 8)); line(c, al(N.ivory, .85), w * .6); }
      if (v > .6) {
        for (let i = 0; i < 8; i++) { petal(i * PI / 4 + PI / 8, R * .16, R * .52, R * .15); fill(c, full ? light : mix(base, N.ivory, .2)); if (full) { petal(i * PI / 4 + PI / 8, R * .24, R * .44, R * .07); fill(c, base); } }
        for (let i = 0; i < 8; i++) { petal(i * PI / 4, R * .1, R * .46, R * .1); fill(c, inlay); if (full) { petal(i * PI / 4, R * .2, R * .4, R * .045); fill(c, metal); } }
        if (full) for (let i = 0; i < 16; i++) dot(c, x + R * .635 * cos((i + .5) * PI / 8), y + R * .635 * sin((i + .5) * PI / 8), R * .014, N.ivory);
      }
      path(c, starPts(x, y, R * .2, .62, 8, PI / 8)); fill(c, full ? N.flame : light);
      dot(c, x, y, R * .07, full ? metal : base);
    } else if (full) {
      star(R * .66); fill(c, inlay);
      star(R * .54); fill(c, deep);
      path(c, starPts(x, y, R * .42, .42, 8)); fill(c, mid ? N.flame : N.ivory);
      if (mid) dot(c, x, y, R * .12, metal);
    } else if (v > .4) { star(R * .46); fill(c, light); if (mid) { star(R * .3); fill(c, base); } }

    // glassy light: a soft upper sheen and one crisp reflection
    c.save(); star(R * .94); c.clip();
    c.beginPath(); c.ellipse(x - R * .3, y - R * .75, R * .95, R * .55, -.5, 0, TAU); fill(c, `rgba(255,255,255,${full ? .17 : .1})`);
    c.restore();
    const q = starPts(x, y, R * .9);
    c.beginPath(); c.moveTo(...q[8]); for (let i = 9; i < 13; i++) c.lineTo(...q[i]); c.lineJoin = 'round';
    line(c, `rgba(255,255,255,${full ? .55 : .35})`, max(.5, R * .025));
  }

  S.tile = (c, x, y, r, day, v) => {
    c.save(); c.lineJoin = 'round';
    if (v != null) { path(c, starPts(x + r * .03, y + r * .08, r)); fill(c, al(N.ink, .28)); }
    glaze(c, x, y, r * .97, day, v);
    c.restore();
  };

  // ---------- the wall ----------
  function grid(w, h) {
    const m = min(w, h) * .034; let g = { s: 0 };
    for (let n = 8; n <= 60; n++) { const rows = Math.ceil(365 / n), s = min((w - 2 * m) / n, (h - 2 * m) / rows); if (s > g.s) g = { s, n, rows, m }; }
    g.x = (w - g.s * g.n) / 2; g.y = (h - g.s * g.rows) / 2; g.R = g.s / 2; return g;
  }
  function paintWall(c, w, h, days, g) {
    const { s, n, rows, x: X, y: Y, R } = g, W = n * s, H = rows * s, e = g.m;
    const at = (i, j) => i < 0 || j < 0 || i >= n || j >= rows ? undefined : j * n + i < 365 ? days[j * n + i] ?? null : undefined;
    c.lineJoin = 'round';
    const L = X - e * .3, T = Y - e * .3, step = (W + e * .6) / round(W / (e * 1.5));
    c.fillStyle = N.night; c.fillRect(0, 0, w, h);                              // glazed border with brass fillets
    const bx = X / 2, by = Y / 2, bead = (x, y, i) => { path(c, starPts(x, y, e * .27)); fill(c, i % 2 ? N.turq : N.brass); };
    for (let i = 0, k = round(W / (e * 1.5)); i <= k; i++) for (const y of [by * .85, h - by * .85]) bead(L + i * step, y, i);
    for (let i = 1, k = round(H / (e * 1.5)); i < k; i++) for (const x of [bx * .85, w - bx * .85]) bead(x, T + i * (H + e * .6) / k, i);
    c.fillStyle = lin(c, 0, T, 0, T + H, N.flame, N.brass, '#9a6420'); c.fillRect(L, T, W + e * .6, H + e * .6);
    c.save(); c.beginPath(); c.rect(X, Y, W, H); c.clip();
    c.fillStyle = lin(c, X, Y, X + W, Y + H, '#eddcb9', N.plaster, '#d6bd90'); c.fillRect(X, Y, W, H);
    const lw = max(.5, R * .05);
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= n; i++) {              // crosses
      const x = X + i * s, y = Y + j * s, near = [[i - 1, j - 1], [i, j - 1], [i - 1, j], [i, j]].map(q => at(...q)).filter(v => v !== undefined);
      const laid = near.filter(v => v != null).length;
      if (!near.length || laid * 2 < near.length) { carve(c, () => path(c, crossPts(x, y, R, .93)), max(.5, R * .04), .75); continue; }
      const d = cl(j * n + i - n / 2, 1, 365), k = mix(N.night, warm(d) ? N.lapis : hue(d), .12 + hash(d + 900) * .2);
      path(c, crossPts(x, y, R)); fill(c, '#cbb38a');
      path(c, crossPts(x, y, R, .955)); fill(c, k);
      path(c, starPts(x, y, R * .2, .5, 4)); fill(c, al(N.flame, .8));
    }
    for (let d = 1; d <= 365; d++) {
      const i = (d - 1) % n, j = floor((d - 1) / n), x = X + (i + .5) * s, y = Y + (j + .5) * s, v = days[d - 1] ?? null;
      if (v != null) { path(c, starPts(x, y, R)); fill(c, '#cbb38a'); }
      glaze(c, x, y, R * .955, d, v);
    }
    c.fillStyle = lin(c, X, Y, X + W, Y + H, 'rgba(255,240,205,.10)', 'rgba(255,240,205,0)', 'rgba(8,18,44,.12)'); c.fillRect(X, Y, W, H);
    c.restore();
    c.strokeStyle = al(N.ink, .45); c.lineWidth = lw; c.strokeRect(X, Y, W, H);
  }
  const cache = new Map();                                    // a few walls, newest last
  S.wall = (c, w, h, o, t) => {
    const g = grid(w, h), m = c.getTransform(), dpr = max(1, Math.hypot(m.a, m.b)), days = o.days;
    const id = [w, h, dpr.toFixed(3), Array.from({ length: 365 }, (_, i) => days[i] == null ? '' : round(days[i] * 100))].join();
    let base = cache.get(id); cache.delete(id);
    if (!base) {
      base = document.createElement('canvas'); base.width = Math.ceil(w * dpr); base.height = Math.ceil(h * dpr);
      const b = base.getContext('2d'); b.scale(dpr, dpr); paintWall(b, w, h, days, g);
    }
    cache.set(id, base); if (cache.size > 4) cache.delete(cache.keys().next().value);
    c.drawImage(base, 0, 0, base.width / dpr, base.height / dpr);
    const rect = d => { d = cl(round(d), 1, 365) - 1; return { x: g.x + (d % g.n + .5) * g.s, y: g.y + (floor(d / g.n) + .5) * g.s, r: g.R }; };
    if (o.sel >= 1 && o.sel <= 365) {
      const p = rect(o.sel), r = max(g.R * 1.9, 19) * (1 + .012 * sin(t * 2)), x = cl(p.x, r * 1.15, w - r * 1.15), y = cl(p.y, r * 1.15, h - r * 1.2), v = days[o.sel - 1] ?? null;
      c.save(); c.lineJoin = 'round';
      c.shadowColor = al(N.ink, .75); c.shadowBlur = r * .5 * dpr; c.shadowOffsetY = r * .2 * dpr;
      path(c, starPts(x, y, r * 1.13)); fill(c, N.brass);
      c.shadowColor = 'transparent';
      fill(c, lin(c, x - r, y - r, x + r, y + r, '#fff0c4', N.brass, '#8a5518'));
      path(c, starPts(x, y, r * 1.015)); fill(c, v == null ? '#ead8b3' : N.ink);
      glaze(c, x, y, r * .97, o.sel, v);
      c.restore();
    }
    return {
      rect, hit(x, y) {
        const i = floor((x - g.x) / g.s), j = floor((y - g.y) / g.s), d = j * g.n + i + 1;
        return i < 0 || j < 0 || i >= g.n || j >= g.rows || d > 365 ? 0 : d;
      }
    };
  };

  // ---------- shared props ----------
  const flameAt = (c, x, y, r, t, seed = 0) => {
    const k = 1 + .08 * sin(t * 7 + seed) + .05 * sin(t * 11.3 + seed * 2);
    const drop = (a, b, s) => { c.beginPath(); c.moveTo(x, y - b * k); c.quadraticCurveTo(x + a * 1.5, y - b * .1, x, y + a); c.quadraticCurveTo(x - a * 1.5, y - b * .1, x, y - b * k); fill(c, s); };
    drop(r, r * 2.1, N.flame); drop(r * .55, r * 1.2, '#fffbe8');
  };
  // Standing or hanging lantern; (x, y) is the centre of the glass, u its half width.
  const lantern = (c, x, y, u, lit, t, seed = 0) => {
    glow(c, x, y, u * 6, N.flame, .5 * lit);
    const br = lin(c, x - u, 0, x + u, 0, '#8a5518', N.brass, N.flame, '#a86d22');
    path(c, [[x - u * .75, y - u], [x + u * .75, y - u], [x + u, y], [x + u * .7, y + u * 1.1], [x - u * .7, y + u * 1.1], [x - u, y]]);
    fill(c, lin(c, 0, y - u, 0, y + u * 1.1, mix('#29406f', N.flame, lit * .85), mix('#203361', '#fff3cf', lit), mix('#29406f', N.brass, lit * .9)));
    if (lit > .05 && u > 3) { c.save(); c.globalAlpha *= cl(lit * 1.4); flameAt(c, x, y + u * .35, u * .3, t, seed); c.restore(); }
    line(c, br, max(.7, u * .16));
    c.beginPath(); c.moveTo(x - u * .3, y - u); c.lineTo(x - u * .38, y); c.lineTo(x - u * .28, y + u * 1.1); c.moveTo(x + u * .3, y - u); c.lineTo(x + u * .38, y); c.lineTo(x + u * .28, y + u * 1.1); line(c, br, max(.4, u * .08));
    c.beginPath(); c.moveTo(x - u * .9, y - u * .95); c.quadraticCurveTo(x - u * .75, y - u * 1.75, x, y - u * 2.3); c.quadraticCurveTo(x + u * .75, y - u * 1.75, x + u * .9, y - u * .95); c.closePath(); fill(c, br);
    c.fillStyle = br; c.fillRect(x - u * .85, y + u * 1.05, u * 1.7, u * .28);
    dot(c, x, y - u * 2.42, u * .16, N.flame);
  };

  // ---------- books ----------
  S.books = (c, w, h, p, t) => {
    const cx = w / 2, nw = min(w * .8, h * 1.36), x0 = cx - nw / 2, q = p * 24, warmth = .25 + .75 * p, f = 1 + .02 * sin(t * 5);
    c.save(); c.lineJoin = 'round';
    c.fillStyle = lin(c, 0, 0, 0, h, '#17357f', '#122a66', N.night); c.fillRect(0, 0, w, h);
    const st = h * .15, sn = Math.ceil(cx / st);
    lattice(c, cx, 0, st, -sn, sn, 8, al(N.cobalt, .28), max(.5, h * .003));     // faint pattern on the wall
    glow(c, cx, h * .4, h * 1.15, N.brass, .32 * warmth * f);
    // carved surround
    const yb = h * .945, ys = h * .4, yt = h * .045;
    arch(c, cx, nw * 1.09, yb, ys, yt - h * .035); fill(c, lin(c, 0, 0, 0, h, mix(N.plaster, N.flame, .3 * p), N.plaster, '#b8965f'));
    line(c, al(N.ink, .35), h * .006);
    arch(c, cx, nw * 1.045, yb, ys, yt - h * .016); line(c, N.lapis, h * .016);
    arch(c, cx, nw * 1.045, yb, ys, yt - h * .016); c.setLineDash([h * .012, h * .014]); line(c, N.turq, h * .008); c.setLineDash([]);
    arch(c, cx, nw, yb, ys, yt); fill(c, lin(c, 0, yt, 0, yb, '#4a3226', '#33251f', '#1f1d2a'));
    c.save(); c.clip();
    glow(c, cx, h * .28, h * .95, N.flame, (.3 + .5 * p) * f);
    for (let i = 0; i < 16; i++) {                                                   // sunburst fluting in the arch hood
      const a = PI + (i + .5) * PI / 16, r = h * .8;
      path(c, [[cx, h * .42], [cx + r * cos(a - .05), h * .42 + r * sin(a - .05)], [cx + r * cos(a + .05), h * .42 + r * sin(a + .05)]]); fill(c, al(N.flame, .05 + .1 * p));
    }
    const shelfY = [.905, .665, .425].map(v => v * h), sh = h * .02;
    const bw = nw * .064, COL = [N.pom, N.lapis, N.leaf, N.brass, N.turq, N.terra, N.cobalt, N.ivory];
    const slot = i => { const r = floor(i / 8), k = i % 8; return [r === 0 ? x0 + nw * .07 + k * bw : r === 1 ? x0 + nw * .4 + k * bw : cx + (k < 4 ? -nw * .37 + k * bw : nw * .37 - (8 - k) * bw), shelfY[r]]; };
    const book = i => {
      const a = ease((q - i - .5) / .5); if (q < i + .5) return;
      const [x, y] = slot(i), H = h * (.148 + .04 * hash(i + 3)), tilt = i === 7 ? -.13 : i === 8 ? .13 : 0, B = bw * (.8 + .16 * hash(i * 2 + 1)), col = COL[(i * 3 + floor(i / 8)) % 8], gilt = col === N.brass || col === N.ivory ? N.lapis : N.flame;
      c.save(); c.globalAlpha = cl(a * 3); c.translate(x + bw / 2 - tilt * H * 1.05 + (1 - a) * bw * .9, y - Math.abs(tilt) * B * .5 - (1 - a) * h * .035); c.rotate(tilt + (1 - a) * .22);
      c.fillStyle = lin(c, -B / 2, 0, B / 2, 0, mix(col, N.ink, .16), mix(col, N.ivory, .1 + .12 * p), col, col, mix(col, N.ink, .3));
      c.beginPath(); c.roundRect(-B / 2, -H, B, H, [B * .07, B * .07, 0, 0]); c.fill();
      c.fillStyle = al(gilt, .7 + .3 * p);
      for (const k of [.1, .15, .82, .87]) c.fillRect(-B / 2, -H * (1 - k), B, max(.5, h * .004));
      if (i % 3 === 0) { path(c, starPts(0, -H * .56, B * .3)); c.fill(); }
      else if (i % 3 === 1) { path(c, [[0, -H * .7], [B * .24, -H * .54], [0, -H * .38], [-B * .24, -H * .54]]); c.fill(); }
      else for (const k of [.45, .53, .61]) dot(c, 0, -H * k, B * .11, al(gilt, .8));
      c.restore();
    };
    shelfY.forEach((y, r) => {
      c.fillStyle = al(N.ink, .3); c.fillRect(x0, y + sh, nw, h * .035);
      c.fillStyle = lin(c, x0, 0, x0 + nw, 0, '#8a6636', mix(N.plaster, N.flame, p * .7), '#8a6636'); c.fillRect(x0, y, nw, sh);
      c.fillStyle = al(N.flame, .35 + .6 * p); c.fillRect(x0, y, nw, max(.6, h * .004));
      if (r) for (let i = 0; i < 9; i++) { const X = x0 + (i + .5) * nw / 9; c.beginPath(); c.moveTo(X - nw / 22, y + sh); c.quadraticCurveTo(X, y + sh * 1.2, X, y + sh * 2.3); c.quadraticCurveTo(X, y + sh * 1.2, X + nw / 22, y + sh); fill(c, '#8a6636'); }
    });
    for (const y of shelfY) { c.fillStyle = lin(c, 0, y - h * .2, 0, y, al(N.flame, .02), al(N.flame, .06 + .4 * p)); c.fillRect(x0, y - h * .2, nw, h * .2); }
    for (let i = 0; i < 24; i++) book(i);
    // blue-glazed vase with an olive spray, middle left
    let X = x0 + nw * .19, Y = shelfY[1], u = h * .058;
    for (const [dx, dy] of [[-.95, 2.75], [0, 3.35], [.95, 2.85]]) {
      c.beginPath(); c.moveTo(X, Y - u * 1.7); c.quadraticCurveTo(X + dx * u * .2, Y - u * 2.4, X + dx * u, Y - u * dy); line(c, '#5c8a55', max(.6, u * .09));
      for (let k = 0; k < 3; k++) for (const s of [-1, 1]) { c.beginPath(); c.ellipse(X + dx * u * (.35 + k * .3) + s * u * .19, Y - u * lerp(2.15, dy, k / 2), u * .24, u * .095, s * -.7, 0, TAU); fill(c, k % 2 ? '#7fb489' : N.leaf); }
    }
    c.beginPath(); c.moveTo(X - u * .3, Y - u * 1.9); c.bezierCurveTo(X - u * .1, Y - u * 1.3, X - u * 1.1, Y - u * 1.3, X - u * .42, Y); c.lineTo(X + u * .42, Y); c.bezierCurveTo(X + u * 1.1, Y - u * 1.3, X + u * .1, Y - u * 1.3, X + u * .3, Y - u * 1.9); c.closePath();
    fill(c, lin(c, X - u, 0, X + u, 0, N.lapis, N.turq, N.aqua, '#1b7f88')); path(c, starPts(X, Y - u * .85, u * .3)); fill(c, N.ivory);
    // astrolabe on a stand, lower right
    X = x0 + nw * .82; Y = shelfY[0]; u = h * .074;
    path(c, [[X - u * .75, Y], [X - u * .15, Y - u * .9], [X + u * .15, Y - u * .9], [X + u * .75, Y]]); line(c, '#8a5518', u * .16);
    dot(c, X, Y - u * 1.35, u, lin(c, X - u, Y - u * 2.3, X + u, Y, N.flame, N.brass, '#8a5518')); dot(c, X, Y - u * 1.35, u * .8, N.lapis);
    path(c, starPts(X, Y - u * 1.35, u * .74)); line(c, N.flame, max(.5, u * .07)); c.beginPath(); c.arc(X + u * .12, Y - u * 1.42, u * .42, 0, TAU); line(c, N.brass, max(.5, u * .09));
    c.save(); c.translate(X, Y - u * 1.35); c.rotate(.6 + p * 2.4); c.fillStyle = N.ivory; c.fillRect(-u * .7, -u * .045, u * 1.4, u * .09); c.restore(); dot(c, X, Y - u * 1.35, u * .12, N.flame);
    // the lamp below the apex, on the top shelf
    lantern(c, cx, shelfY[2] - h * .072, h * .05, (.55 + .45 * p) * f, t);
    glow(c, cx, h * .35, h * .62, N.flame, .28 * ease((p - .6) / .4) * f);
    c.restore();
    arch(c, cx, nw, yb, ys, yt); line(c, lin(c, x0, 0, x0 + nw, 0, '#a86d22', mix(N.brass, '#fff0c4', p), '#a86d22'), h * .011);
    c.fillStyle = lin(c, 0, yb, 0, h, N.plaster, '#a5834f'); c.fillRect(cx - nw * .59, yb - h * .005, nw * 1.18, h * .028);
    c.fillStyle = al(N.flame, .3 + .6 * p); c.fillRect(cx - nw * .59, yb - h * .005, nw * 1.18, h * .005);
    c.restore();
  };

  // ---------- journey ----------
  const palm = (c, x, y, u, col) => {
    c.beginPath(); c.moveTo(x - u * .05, y); c.quadraticCurveTo(x + u * .08, y - u * .5, x + u * .02, y - u); c.lineTo(x + u * .07, y - u); c.quadraticCurveTo(x + u * .15, y - u * .5, x + u * .06, y); fill(c, col);
    for (let i = 0; i < 7; i++) { const a = PI + i * PI / 6, X = x + u * .045, Y = y - u; c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo(X + cos(a) * u * .3, Y + sin(a) * u * .36 - u * .06, X + cos(a) * u * .46, Y + sin(a) * u * .2 + u * .14); c.quadraticCurveTo(X + cos(a) * u * .22, Y + sin(a) * u * .16, X, Y); fill(c, col); }
  };
  const dome = (c, x, y, r, col) => {                          // bulbous dome standing on y
    c.beginPath(); c.moveTo(x - r * .86, y); c.bezierCurveTo(x - r * 1.35, y - r * .75, x - r * .45, y - r * 1.15, x, y - r * 1.65); c.bezierCurveTo(x + r * .45, y - r * 1.15, x + r * 1.35, y - r * .75, x + r * .86, y); c.closePath(); fill(c, col);
    c.beginPath(); c.moveTo(x, y - r * 1.6); c.lineTo(x, y - r * 2.05); line(c, N.flame, max(.6, r * .07)); dot(c, x, y - r * 1.85, max(.6, r * .09), N.flame);
  };
  S.journey = (c, w, h, p, t) => {
    const hz = h * .5, gx = w * .56, gy = hz + h * .035, f = 1 + .025 * sin(t * 4), open = ease((p - .88) / .12), U = min(h, w * .72);
    c.save(); c.lineJoin = 'round';
    c.fillStyle = lin(c, 0, 0, 0, hz * 1.05, N.night, '#1d3f8c', '#5d6f9c', '#d68a55', N.flame); c.fillRect(0, 0, w, h);
    for (let i = 0; i < 34; i++) dot(c, hash(i) * w, hash(i + 50) * hz * .55, h * (.0018 + .0022 * hash(i + 9)), al(N.ivory, .35 + .5 * hash(i + 70) + .15 * sin(t * 1.5 + i)));
    const mx = w * .2, my = h * .17, mr = U * .062;                                   // crescent
    glow(c, mx, my, mr * 4, N.ivory, .22); c.beginPath(); c.arc(mx, my, mr, .5, .5 + PI * 1.36); c.arc(mx + mr * .36, my - mr * .19, mr * .8, .15 + PI * 1.5, .85, true); c.closePath(); fill(c, N.ivory);
    glow(c, gx, hz - U * .06, U * .52, N.flame, (.25 + .45 * p) * f);
    const dune = (y0, a1, a2, ph, col) => { c.beginPath(); c.moveTo(0, h); for (let i = 0; i <= 28; i++) { const u = i / 28; c.lineTo(u * w, h * (y0 + a1 * sin(u * 5 + ph) + a2 * sin(u * 11 + ph * 2))); } c.lineTo(w, h); c.closePath(); fill(c, col); };
    dune(.47, .022, .008, 1.2, lin(c, 0, h * .43, 0, h * .6, '#b9735a', '#8a4e46'));

    // city
    const cw = U * .56, wt = hz - U * .115, wall = lin(c, gx - cw / 2, 0, gx + cw / 2, 0, '#8d5a45', '#d59a62', '#b57549'), lit = (i, a = 1) => mix('#4a3340', N.flame, a * ease(p * 1.35 - hash(i) * .5));
    const back = '#7f5550';
    for (const [x, tw, th] of [[-.3, .1, .2], [.29, .11, .19], [-.12, .1, .17], [.14, .1, .18]]) { c.fillStyle = back; c.fillRect(gx + (x - tw / 2) * cw, hz - th * U, tw * cw, th * U); }
    dome(c, gx - cw * .3, hz - U * .195, U * .034, '#2f8f96'); dome(c, gx + cw * .29, hz - U * .185, U * .036, '#2f8f96');
    dome(c, gx - cw * .13, hz - U * .165, U * .03, N.terra); dome(c, gx + cw * .145, hz - U * .175, U * .03, N.terra);
    for (const s of [-1, 1]) {                                                        // minarets
      const x = gx + s * cw * .41, a = U * .016; c.fillStyle = lin(c, x - a, 0, x + a, 0, '#8d5a45', '#e0ae74', '#8d5a45'); c.fillRect(x - a, hz - U * .3, a * 2, U * .3); c.fillRect(x - a * 1.6, hz - U * .305, a * 3.2, U * .012); c.fillRect(x - a * .65, hz - U * .34, a * 1.3, U * .04); dome(c, x, hz - U * .338, a * .8, N.turq);
      c.fillStyle = lit(s + 5); c.fillRect(x - a * .28, hz - U * .27, a * .56, U * .022);
    }
    c.fillStyle = lin(c, gx - U * .09, 0, gx + U * .09, 0, '#a96f4b', '#ecbd80', '#b57a4e'); c.fillRect(gx - U * .085, hz - U * .2, U * .17, U * .2); // great dome on its drum
    for (let i = -2; i <= 2; i++) { arch(c, gx + i * U * .031, U * .016, hz - U * .15, hz - U * .175, hz - U * .19); fill(c, lit(i + 20)); }
    dome(c, gx, hz - U * .2, U * .088, lin(c, gx - U * .1, 0, gx + U * .1, 0, '#176f7c', N.turq, mix(N.aqua, N.flame, p * .4), '#1b7f88'));
    c.beginPath(); for (const k of [-.5, 0, .5]) { c.moveTo(gx + k * U * .1, hz - U * .2); c.quadraticCurveTo(gx + k * U * .15, hz - U * .28, gx, hz - U * .343); } line(c, al(N.ivory, .35), max(.4, U * .003));
    c.beginPath(); c.moveTo(gx - cw / 2, gy); c.lineTo(gx - cw / 2, wt);              // curtain wall with crenellations
    for (let i = 0, m = 22; i < m; i++) { const x = gx - cw / 2 + i * cw / m, y = i % 2 ? wt : wt - U * .016; c.lineTo(x, y); c.lineTo(x + cw / m, y); }
    c.lineTo(gx + cw / 2, gy); c.closePath(); fill(c, wall);
    for (let i = 0; i < 8; i++) { const x = gx + cw * (i < 4 ? -.43 + i * .085 : .175 + (i - 4) * .085); arch(c, x, U * .019, wt + U * .078, wt + U * .055, wt + U * .035); fill(c, lit(i + 30)); }
    for (const s of [-1, 1]) { const x = gx + s * cw * .5, a = U * .03; c.fillStyle = lin(c, x - a, 0, x + a, 0, '#8d5a45', '#dda66c', '#8d5a45'); c.fillRect(x - a, wt - U * .035, a * 2, gy - wt + U * .035); for (let k = 0; k < 3; k++) c.fillRect(x - a + k * a * .75, wt - U * .05, a * .5, U * .016); c.fillStyle = lit(s + 40); c.fillRect(x - a * .22, wt, a * .44, U * .03); }
    const gw = U * .092, gt = gy - U * .15;                                            // gatehouse
    c.fillStyle = lin(c, gx - gw, 0, gx + gw, 0, '#b57a4e', '#f0c68b', '#b57a4e'); c.fillRect(gx - gw, gt - U * .035, gw * 2, gy - gt + U * .035);
    c.fillStyle = N.turq; c.fillRect(gx - gw, gt - U * .022, gw * 2, U * .009);
    for (let k = 0; k < 5; k++) { c.fillStyle = '#e0ae74'; c.fillRect(gx - gw + k * gw * .425, gt - U * .05, gw * .3, U * .017); }
    const G = () => arch(c, gx, gw * 1.2, gy, gy - U * .075, gt + U * .008);
    if (open) glow(c, gx, gy - U * .06, U * .42, N.flame, .75 * open * f);
    G(); fill(c, lin(c, 0, gt, 0, gy, mix('#3a2a35', N.flame, open), mix('#3a2a35', '#fffbe8', open)));
    c.save(); G(); c.clip();
    for (const s of [-1, 1]) {                                                         // leaves swing back as they open
      const hx = gx + s * gw * .6, lw = gw * .6 * (1 - .8 * open), x = s < 0 ? hx : hx - lw;
      c.fillStyle = lin(c, x, 0, x + lw, 0, '#7a4a26', '#a8692f', '#6d3f20'); c.fillRect(x, gt, lw, gy - gt);
      for (let k = 0; k < 4; k++) for (const m of [.3, .7]) dot(c, x + lw * m, gy - U * (.02 + k * .026), U * .004, N.flame);
    }
    c.restore(); G(); line(c, mix(N.brass, '#fff0c4', open), max(.8, U * .008));
    for (const [x, u] of [[-.62, .16], [-.69, .115], [.63, .14], [.71, .18]]) palm(c, gx + x * cw, gy + U * .01, U * u, '#2b3350');

    // near ground and road
    c.beginPath(); c.moveTo(0, h); c.lineTo(0, h * .56); c.bezierCurveTo(w * .2, h * .52, w * .35, gy - h * .005, gx, gy - h * .003); c.bezierCurveTo(w * .75, gy, w * .85, h * .5, w, h * .55); c.lineTo(w, h); c.closePath();
    fill(c, lin(c, 0, hz, 0, h, mix('#a7634c', '#d98f55', .4 * p), '#744a44', '#22305c'));
    const pt = s => { const d = 1 - s; return { x: gx - w * .3 * d ** .85 * sin(d * 6.6), y: gy + (h * 1.03 - gy) * d ** 1.75, k: .1 + .9 * d ** 1.6 }; };
    const ridge = (x0, y0, x1, y1, bx, by, col) => { c.beginPath(); c.moveTo(x0 * w, y0 * h); c.quadraticCurveTo(bx * w, by * h, x1 * w, y1 * h); c.quadraticCurveTo(lerp(x0, x1, .6) * w, lerp(y0, y1, .4) * h + h * .1, x0 * w, y0 * h); c.closePath(); fill(c, col); };
    ridge(-.02, .62, .46, .66, .2, .55, al(N.flame, .16)); ridge(.62, .66, 1.02, .6, .85, .57, al(N.flame, .14)); ridge(-.02, .84, .5, .97, .2, .74, al(N.brass, .13)); ridge(.55, .93, 1.02, .77, .82, .75, al(N.brass, .13));
    const strip = (s0, s1, k) => { const a = [], b = []; for (let i = 0; i <= 44; i++) { const q = pt(lerp(s0, s1, i / 44)), r = w * .085 * q.k * k; a.push([q.x - r, q.y]); b.unshift([q.x + r, q.y]); } path(c, a.concat(b)); };
    strip(0, 1, 1.16); fill(c, al(N.ink, .28)); strip(0, 1, 1); fill(c, lin(c, 0, gy, 0, h, '#e0a873', '#a37d6b', '#58668a'));
    const POST = [.13, .33, .53, .72, .9], stops = [0, ...POST], reach = p >= 1 ? 1 : lerp(stops[floor(p * 5)], stops[floor(p * 5) + 1], p * 5 % 1);
    if (reach > .002) {                                                                // lamplit stretch, fading out ahead
      const y = pt(reach).y, g = c.createLinearGradient(0, y, 0, h), soft = p >= 1 ? 0 : min(.99, h * .05 * pt(reach).k / max(1, h - y) + .02);
      g.addColorStop(0, al(N.flame, p >= 1 ? 1 : 0)); g.addColorStop(soft, mix(N.flame, '#fff0c4', .5 * reach)); g.addColorStop(1, mix(N.flame, N.brass, reach));
      strip(0, reach, .84); fill(c, g);
    }
    // lamp posts, far to near
    for (let i = 4; i >= 0; i--) {
      const q = pt(POST[i]), on = ease((p - (i + .8) / 5) / .04 + 0), s = i % 2 ? -1 : 1, H = U * (.055 + .3 * q.k), x = i === 4 ? gx + U * .125 : q.x + s * w * .085 * q.k * 1.45, y = q.y, u = H * .115;
      c.save(); c.translate(x, y); c.scale(1, .28); glow(c, -s * u, 0, H * 1.25, N.flame, .8 * on * f); c.restore();
      const post = lin(c, x - u * .4, 0, x + u * .4, 0, '#2a2036', mix('#6f4a35', N.brass, .3 + .5 * on), '#2a2036');
      c.fillStyle = post; c.fillRect(x - u * .2, y - H * .9, u * .4, H * .9); c.fillRect(x - u * .55, y - H * .05, u * 1.1, H * .05); c.fillRect(x - u * .36, y - H * .14, u * .72, H * .02);
      c.beginPath(); c.moveTo(x, y - H * .9); c.quadraticCurveTo(x, y - H * 1.04, x - s * u * 1.6, y - H * 1.03); line(c, post, max(.7, u * .32));
      c.beginPath(); c.moveTo(x, y - H * .72); c.quadraticCurveTo(x - s * u, y - H * .78, x - s * u * 1.2, y - H * 1.02); line(c, post, max(.4, u * .14));
      lantern(c, x - s * u * 1.6, y - H * .72, u, on * f, t, i);
    }
    c.restore();
  };

  // ---------- thirty lamps ----------
  S.quran = (c, w, h, p, t) => {
    const cx = w / 2, lit = p * 30, g = ease(p), f = 1 + .015 * sin(t * 3), ys = h * .5, rx = min(w * .45, h * .8), H = h * .455, T = (a, b, k = g) => mix(a, b, k);
    c.save(); c.lineJoin = 'round';
    c.fillStyle = lin(c, 0, 0, 0, h, T('#10245a', '#1f4a9c'), T('#132b68', '#2a4f95'), T(N.night, '#3a3a62')); c.fillRect(0, 0, w, h);
    const sp = h * .13, sn = Math.ceil(cx / sp);
    lattice(c, cx, sp * .3, sp, -sn, sn, 4, al(T(N.cobalt, N.flame, g * .5), .35), max(.4, h * .003));
    const NI = 11, NJ = 11;
    // dome: a net of kites on a hemisphere seen from below
    const P = (i, j) => { const la = cl(j / NJ) * PI / 2, lo = cl(i / NI, -1, 1) * PI / 2; return [cx + rx * cos(la) * sin(lo), ys - H * sin(la)]; };
    c.beginPath(); c.ellipse(cx, ys, rx * 1.05, H * 1.05, 0, PI, TAU); fill(c, lin(c, cx - rx, 0, cx + rx, 0, '#7c531f', T(N.brass, N.flame), '#7c531f'));
    c.beginPath(); c.ellipse(cx, ys, rx, H, 0, PI, TAU); fill(c, T('#17357f', '#2a5bc4'));
    for (let j = 0; j < NJ; j++) for (let i = -NI; i <= NI; i++) if ((i + j) % 2 === 0) {
      const k = cl(g * (1.35 - Math.hypot(i / NI * .85, j / NJ * .55))), edge = Math.abs(i / NI) * .4, col = j % 4 === 0 ? T(N.lapis, '#1c6fae', k) : j % 4 === 2 ? T('#1a4283', N.turq, k) : T('#1c3b80', '#2f8fc0', k);
      path(c, [P(i, j - 1), P(i + 1, j), P(i, j + 1), P(i - 1, j)]); fill(c, mix(col, N.ink, edge)); line(c, al(T('#7f93c4', N.flame, k), .5 + .3 * k), max(.4, h * .0028));
      const q = P(i, j), m = h * .021 * cos(j / NJ * 1.35);
      if (m > h * .006 && Math.abs(i) < NI - 1) { path(c, [[q[0] - m * cos(i / NI * 1.45) * .8, q[1]], [q[0], q[1] - m], [q[0] + m * cos(i / NI * 1.45) * .8, q[1]], [q[0], q[1] + m]]); fill(c, j % 4 === 2 ? T('#4e6296', N.ivory, k) : T('#8a6f45', N.flame, k)); }
    }
    path(c, starPts(cx, ys - H * .97, h * .04, .7, 8)); fill(c, T(N.brass, N.flame));
    glow(c, cx, h * .56, h * .8, N.flame, .5 * g * f);
    // drum with small windows
    c.fillStyle = lin(c, 0, ys, 0, ys + h * .1, T('#20408a', '#3c69b4'), T('#18306c', '#2c56a6')); c.fillRect(0, ys, w, h * .1);
    c.fillStyle = T(N.brass, N.flame); c.fillRect(0, ys, w, h * .009); c.fillRect(0, ys + h * .092, w, h * .009);
    const ws = h * .075; for (let i = -Math.ceil(cx / ws); i <= cx / ws; i++) { arch(c, cx + i * ws, ws * .56, ys + h * .084, ys + h * .046, ys + h * .018); fill(c, T('#0d1d4c', '#12397f')); line(c, al(N.ivory, .5), max(.4, h * .003)); }
    // arcade
    const top = ys + h * .101, fl = h * .89;
    c.fillStyle = lin(c, 0, top, 0, fl, T('#1d3a80', '#345fae'), T('#142a62', '#24488f')); c.fillRect(0, top, w, fl - top);
    const aw = min(w * .3, h * .5);
    for (const i of [-2, -1, 0, 1, 2]) {
      const x = cx + i * aw; arch(c, x, aw * .76, fl, top + h * .15, top + h * .025); fill(c, lin(c, 0, top, 0, fl, T('#0a1738', '#0f2560'), T('#0d1d4c', '#1c3f8c'))); line(c, T(N.brass, N.flame), max(.7, h * .008));
      c.save(); arch(c, x, aw * .7, fl, top + h * .15, top + h * .04); c.clip();              // mashrabiya beyond
      lattice(c, x, top + h * .05, h * .045, -4, 4, 7, al(T(N.cobalt, N.flame), .4), max(.4, h * .0028));
      c.restore();
      { const X = x - aw / 2, u = h * .016; c.fillStyle = lin(c, X - u, 0, X + u, 0, '#9b8560', N.ivory, '#a88f66'); c.fillRect(X - u, top + h * .15, u * 2, fl - top - h * .15); c.fillStyle = T(N.brass, N.flame); c.fillRect(X - u * 1.5, top + h * .135, u * 3, h * .018); c.fillRect(X - u * 1.5, fl - h * .018, u * 3, h * .018); }
    }
    c.fillStyle = lin(c, 0, fl, 0, h, T('#6e2636', N.pom), T('#3d1a30', '#8a2c38')); c.fillRect(0, fl, w, h - fl);  // carpet
    c.fillStyle = T(N.brass, N.flame); c.fillRect(0, fl, w, h * .007);
    const cs = h * .1; for (let i = -Math.ceil(cx / cs); i <= cx / cs; i++) { arch(c, cx + i * cs, cs * .72, h, fl + h * .065, fl + h * .025); line(c, al(T(N.brass, N.flame), .6), max(.5, h * .005)); }
    c.save(); c.translate(cx, fl + h * .03); c.scale(1, .16); glow(c, 0, 0, h * .8, N.flame, .75 * g); c.restore();

    // chandelier: lamps are lit from the front centre outward and round to the back
    const R = min(w * .385, h * .66), ry = R * .2, y = h * .6, sway = sin(t * .7) * h * .002, X = cx + sway, pos = i => PI / 2 + (i % 2 ? -1 : 1) * (floor(i / 2) + .5) * TAU / 30;
    const lamps = Array.from({ length: 30 }, (_, i) => ({ i, a: pos(i), on: ease((lit - i - .35) / .3) })).sort((m, n) => sin(m.a) - sin(n.a));
    const ring = (from, to, k, dy) => {
      c.beginPath(); c.ellipse(X, y + dy, R * k, ry * k, 0, from, to); line(c, '#6b4416', h * .026 * k);
      c.beginPath(); c.ellipse(X, y + dy - h * .002, R * k, ry * k, 0, from, to); line(c, lin(c, X - R, 0, X + R, 0, '#8a5518', N.brass, T(N.flame, '#fff0c4'), N.brass, '#8a5518'), h * .017 * k);
    };
    const lamp = ({ i, a, on }) => {
      const z = .78 + .22 * sin(a), u = h * .0195 * z, lx = X + R * cos(a), ly = y + ry * sin(a) + h * .026;
      c.beginPath(); c.moveTo(lx, ly - h * .02); c.lineTo(lx, ly); line(c, N.brass, max(.5, u * .22));
      if (on) glow(c, lx, ly + u * .6, u * 5.5, N.flame, .6 * on * f);
      c.beginPath(); c.moveTo(lx - u * .8, ly - u * .5); c.quadraticCurveTo(lx - u * .5, ly + u * .1, lx - u, ly + u * .9); c.quadraticCurveTo(lx - u * .8, ly + u * 2.1, lx, ly + u * 2.3); c.quadraticCurveTo(lx + u * .8, ly + u * 2.1, lx + u, ly + u * .9); c.quadraticCurveTo(lx + u * .5, ly + u * .1, lx + u * .8, ly - u * .5); c.closePath();
      fill(c, mix('#5f86b8', '#ffe2a0', on)); line(c, on > .5 ? N.brass : '#a9824a', max(.4, u * .18));
      if (on) flameAt(c, lx, ly + u * 1.1, u * .5 * on, t, i);
    };
    const cy = h * .06, hub = h * .4;
    c.beginPath(); c.moveTo(cx, 0); c.lineTo(X, hub); line(c, T('#a87a35', N.flame), max(.8, h * .007));
    const chains = back => { for (let i = 0; i < 8; i++) { const a = (i + .5) * TAU / 8; if ((sin(a) < 0) !== back) continue; c.beginPath(); c.moveTo(X, hub); c.quadraticCurveTo(X + R * .42 * cos(a), hub + (y - hub) * .62, X + R * cos(a), y + ry * sin(a)); line(c, al(back ? '#a87a35' : N.flame, back ? .7 : .9), max(.5, h * .0042)); } };
    chains(true); ring(PI, TAU, 1, 0); lamps.filter(l => sin(l.a) < 0).forEach(lamp);
    c.beginPath(); c.ellipse(X, hub, h * .028, h * .034, 0, 0, TAU); fill(c, lin(c, X - h * .03, 0, X + h * .03, 0, '#8a5518', N.flame, '#a86d22')); path(c, starPts(X, hub, h * .02)); fill(c, N.lapis);
    chains(false); ring(0, PI, 1, 0);
    for (let i = 1; i < 24; i++) { const a = i * PI / 24; dot(c, X + R * cos(a), y + ry * sin(a), h * .0042, i % 2 ? N.turq : '#fff0c4'); }
    lamps.filter(l => sin(l.a) >= 0).forEach(lamp);
    c.restore();
  };
})();
