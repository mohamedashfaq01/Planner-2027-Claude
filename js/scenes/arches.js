import { S } from "./registry.js";
/* Five arches, five prayers. o = {now, w:[arch widths 0..1], lit:[0..1]} ; returns arch rects */
S.arcade = (c, w, h, o, t) => {
  const SK = [["#16245c","#5b5fa8","#f4a58c"],["#1583b5","#57bcd2","#d5f1e6"],["#2f7fa6","#e9b76a","#ffdf9c"],["#3a2a63","#d5523f","#ffb45c"],["#060f2c","#122a66","#2f56a4"]];
  const LAND = [["#6a5f97","#34396f","#1a2350"],["#8cc7c3","#3f8d93","#1d5f6b"],["#d39a55","#9c5f36","#5f3524"],["#a8414a","#6c2543","#34163a"],["#22428a","#13296a","#091540"]];
  const R = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
  const phone = w < 700, pad = o.glass ? 8 : w * (phone ? .035 : .045), gap = w * (phone ? .018 : .02), sum = o.w.reduce((a, b) => a + b, 0);
  const top = h * (o.glass ? .09 : phone ? .3 : .27), base = h * (o.glass ? .985 : .9), all = o.lit.reduce((a, b) => a + b, 0) / 5;
  const wall = c.createLinearGradient(0, 0, 0, h); const RM = [[29,42,99],[10,74,96],[106,51,25],[104,30,42],[11,26,63]], mix = RM[0].map((_, j) => RM.reduce((a, r, i) => a + r[j] * (o.w[i] - 1), 0) / Math.max(.001, sum - 5)), tone = f => `rgb(${mix.map(v => Math.round(Math.min(255, v * f))).join(",")})`; wall.addColorStop(0, tone(.78)); wall.addColorStop(.55, tone(1.4)); wall.addColorStop(1, tone(1));
  if (!o.glass) { c.fillStyle = wall; c.fillRect(0, 0, w, h); }
  // carved eight-point star lattice, turning gold as lanterns are lit
  const s = Math.max(34, Math.min(64, w / 20)); c.lineWidth = 1.2; c.strokeStyle = `rgba(255,${Math.round(226 - 20 * all)},${Math.round(190 - 60 * all)},${.13 + .3 * all})`; c.beginPath();
  for (let y = 0; y < h + s; y += s) for (let x = (w % s) / 2 - s; x < w + s; x += s) { const r = s * .5, k = r * .7071; c.rect(x - k, y - k, 2 * k, 2 * k); c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); c.closePath(); }
  if (!o.glass) c.stroke();
  const arch = (x, y, W, H, g = 0) => { const rise = Math.min(H * .42, W * .78), m = x + W / 2; x -= g; W += 2 * g; y -= g * 1.5; c.beginPath(); c.moveTo(x, y + H + g * 1.5); c.lineTo(x, y + rise); c.bezierCurveTo(x, y + rise * .42, x + W * .3, y + rise * .3, m, y); c.bezierCurveTo(x + W * .7, y + rise * .3, x + W, y + rise * .42, x + W, y + rise); c.lineTo(x + W, y + H + g * 1.5); c.closePath(); };
  const rects = []; let x = pad;
  for (let i = 0; i < 5; i++) {
    const W = (w - 2 * pad - 4 * gap) * o.w[i] / sum, grow = o.w[i] - 1, y = top - h * .035 * Math.max(0, grow), H = base - y, L = o.lit[i]; rects.push({ x, y, w: W, h: H });
    // stepped frame
    const f = Math.max(3, gap * .42);
    arch(x, y, W, H, f); c.fillStyle = L > .02 ? `rgb(${lerp3(o.glass ? [190, 200, 240] : mix.map(v => v * 1.9), [235, 175, 80], L)})` : o.glass ? "rgba(255,255,255,.55)" : tone(1.9); c.fill();
    arch(x, y, W, H, f * .5); c.fillStyle = tone(.5); c.fill();
    c.save(); arch(x, y, W, H); c.clip();
    const g = c.createLinearGradient(0, y, 0, y + H * .82); SK[i].forEach((k, j) => g.addColorStop(j / 2, k)); c.fillStyle = g; c.fillRect(x, y, W, H);
    const hz = y + H * .7, u = Math.min(W, H * .5);
    if (i == 0 || i == 4) for (let k = 0; k < (i ? 46 : 20); k++) { c.globalAlpha = (.45 + .5 * Math.sin(t * 1.3 + k * 2.1) ** 2) * (i ? 1 : .7); c.fillStyle = "#fff4d8"; const q = .6 + R(k, 3) * 1.3; c.beginPath(); c.arc(x + R(k, i + 1) * W, y + R(k, i + 7) * H * .5, q, 0, 7); c.fill(); }
    c.globalAlpha = 1;
    const sunX = x + W * [.5, .74, .76, .5, .75][i], sunY = [hz - H * .015, y + H * .43, y + H * .5, hz - H * .03, y + H * .44][i], sr = Math.min(u * .17, H * .1);
    if (i < 4) { for (const [q, a] of [[3.4, .12], [2.1, .2]]) { c.globalAlpha = a; c.fillStyle = "#fff0c4"; c.beginPath(); c.arc(sunX, sunY, sr * q * (1 + .02 * Math.sin(t + i)), 0, 7); c.fill(); } c.globalAlpha = 1; c.fillStyle = ["#ffe0c0", "#fffbe2", "#fff0b8", "#ffd98a"][i]; c.beginPath(); c.arc(sunX, sunY, sr, 0, 7); c.fill(); }
    else { c.fillStyle = "#fff1cf"; c.beginPath(); c.arc(sunX, sunY, sr, .5, 5.2); c.bezierCurveTo(sunX - sr * .35, sunY - sr * .55, sunX - sr * .25, sunY + sr * .5, sunX + sr * Math.cos(.5), sunY + sr * Math.sin(.5)); c.fill(); }
    // city: three depths, one skyline shape per arch
    for (let d = 0; d < 3; d++) {
      c.fillStyle = LAND[i][d]; const b0 = hz + H * [-.01, .035, .1][d], z = u * [.62, .8, 1][d]; c.beginPath(); c.rect(x, b0, W, H);
      for (let k = 0; k < 6; k++) { const bw = z * (.16 + R(k, i * 5 + d) * .16), bx = x + W * (k + .1 + R(k, d + 20) * .5) / 6 - bw * .3, bh = z * (.05 + R(k, d * 3 + i) * .15); c.rect(bx, b0 - bh, bw, bh + 2); }
      c.fill();
      const dome = (cx, r, by) => { c.beginPath(); c.moveTo(cx - r, by); c.bezierCurveTo(cx - r * 1.25, by - r * .85, cx - r * .4, by - r * 1.1, cx, by - r * 1.65); c.bezierCurveTo(cx + r * .4, by - r * 1.1, cx + r * 1.25, by - r * .85, cx + r, by); c.fill(); c.fillRect(cx - r * 1.08, by - 1, r * 2.16, r * .5 + b0 - by); c.fillRect(cx - r * .035, by - r * 2.05, r * .07, r * .5); };
      const tower = (cx, r, H1) => { c.fillRect(cx - r, b0 - H1, 2 * r, H1 + 2); c.fillRect(cx - r * 1.7, b0 - H1 * .72, r * 3.4, r * .8); c.fillRect(cx - r * 1.5, b0 - H1, r * 3, r * .7); c.beginPath(); c.moveTo(cx - r * .95, b0 - H1); c.quadraticCurveTo(cx - r * .9, b0 - H1 - r * 2.2, cx, b0 - H1 - r * 4.6); c.quadraticCurveTo(cx + r * .9, b0 - H1 - r * 2.2, cx + r * .95, b0 - H1); c.fill(); };
      if (d == 1) { const cx = x + W * [.3, .34, .28, .7, .32][i]; dome(cx, z * .2, b0 - z * .12); dome(cx + z * .3, z * .1, b0 - z * .06); dome(cx - z * .3, z * .1, b0 - z * .06); tower(cx + z * .47, z * .028, z * .62); if (W > u * .9) tower(cx - z * .47, z * .028, z * .62); }
      if (d == 0) { dome(x + W * .85, z * .1, b0 - z * .05); tower(x + W * .1, z * .02, z * .4); }
      if (d == 2 && i != 1 && i != 2) { c.fillStyle = "#ffcf7a"; for (let k = 0; k < 16; k++) { c.globalAlpha = .55 + .4 * R(k, i); const q = u * .012; c.fillRect(x + R(k, 40 + i) * W, b0 + H * (.012 + R(k, 41) * .09), q, q * 1.7); } c.globalAlpha = 1; }
    }
    // lantern
    const lx = x + W * .5, lr = Math.min(W * .15, H * .06), ly = y + H * .27, sw = Math.sin(t * .9 + i) * .025; c.save(); c.translate(lx, y); c.rotate(sw); const Y = ly - y;
    if (L > .01) { const q = lr * 7, gl = c.createRadialGradient(0, Y, 0, 0, Y, q); gl.addColorStop(0, `rgba(255,214,130,${.75 * L})`); gl.addColorStop(.35, `rgba(255,190,90,${.26 * L})`); gl.addColorStop(1, "rgba(255,190,90,0)"); c.fillStyle = gl; c.fillRect(-q, Y - q, 2 * q, 2 * q); }
    c.strokeStyle = "#4b3414"; c.lineWidth = Math.max(1.2, lr * .07); c.beginPath(); c.moveTo(0, -5); c.lineTo(0, Y - lr * 1.75); c.stroke();
    const P = a => { c.beginPath(); a.forEach(([q, v], j) => c[j ? "lineTo" : "moveTo"](q * lr, Y + v * lr)); c.closePath(); };
    P([[-.62, -.72], [.62, -.72], [.86, .1], [.5, 1.05], [-.5, 1.05], [-.86, .1]]); const gg = c.createLinearGradient(0, Y - lr, 0, Y + lr); gg.addColorStop(0, `rgb(${lerp3([44, 62, 104], [255, 205, 112], L)})`); gg.addColorStop(1, `rgb(${lerp3([26, 40, 78], [255, 240, 190], L)})`); c.fillStyle = gg; c.fill();
    c.strokeStyle = "#b9791f"; c.lineWidth = lr * .13; c.lineJoin = "round"; c.stroke(); c.beginPath(); for (const q of [-.3, .3]) { c.moveTo(q * lr, Y - .72 * lr); c.lineTo(q * 1.35 * lr, Y + .1 * lr); c.lineTo(q * .8 * lr, Y + 1.05 * lr); } c.moveTo(-.86 * lr, Y + .1 * lr); c.lineTo(.86 * lr, Y + .1 * lr); c.lineWidth = lr * .08; c.stroke();
    c.fillStyle = "#d99a35"; P([[-.74, -.66], [-.45, -1.05], [-.2, -1.35], [0, -1.8], [.2, -1.35], [.45, -1.05], [.74, -.66]]); c.fill(); P([[-.6, 1], [.6, 1], [.34, 1.3], [.12, 1.36], [0, 1.72], [-.12, 1.36], [-.34, 1.3]]); c.fill(); c.fillStyle = "#ffe0a0"; P([[-.52, -.74], [-.3, -1.06], [-.1, -1.35], [-.16, -.74]]); c.globalAlpha = .5; c.fill(); c.globalAlpha = 1; c.restore();
    c.restore();
    // light pooling on the floor
    if (L > .01 && !o.glass) { const q = W * .8, gl = c.createRadialGradient(lx, base, 0, lx, base, q); gl.addColorStop(0, `rgba(255,196,100,${.42 * L})`); gl.addColorStop(1, "rgba(255,196,100,0)"); c.fillStyle = gl; c.fillRect(lx - q, base, 2 * q, h - base); }
    x += W + gap;
  }
  if (o.glass) return rects; c.fillStyle = tone(1.9); c.fillRect(0, base, w, Math.max(2, h * .006));
  return rects;
  function lerp3(a, b, k) { return a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(","); }
};
