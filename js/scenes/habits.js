// Habit scenes: water, gym, read, sleep, focus.  S.name(ctx, w, h, p 0..1, t seconds)
import { S } from "./registry.js";
(() => {
  const P = { night: '#0b1a3f', lapis: '#17357f', cobalt: '#2a5bc4', turq: '#25a7a5', aqua: '#8fe0d6', ivory: '#f6ead2',
    plaster: '#e2cda6', brass: '#d99a35', flame: '#ffd27a', pom: '#c23a45', terra: '#c96a3d', leaf: '#3f8f63', ink: '#08122c' };
  const TAU = Math.PI * 2;

  // ---------- helpers ----------
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (p, a, b) => { const x = clamp((p - a) / (b - a)); return x * x * (3 - 2 * x); };
  const lerp = (a, b, k) => a + (b - a) * k;
  const hash = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, k) => { const A = rgb(a), B = rgb(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(k))).toString(16).padStart(2, '0')).join(''); };
  const fade = (h, a) => `rgba(${rgb(h)},${clamp(a).toFixed(3)})`;
  const lin = (c, x0, y0, x1, y1, ...cols) => {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    cols.forEach((s, i) => Array.isArray(s) ? g.addColorStop(s[0], s[1]) : g.addColorStop(i / (cols.length - 1), s));
    return g;
  };
  const glow = (c, x, y, r, col, a) => {
    if (a <= 0.004) return;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, fade(col, a)); g.addColorStop(.3, fade(col, a * .48)); g.addColorStop(.62, fade(col, a * .14)); g.addColorStop(1, fade(col, 0));
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  };
  const path = (c, fn, fill, stroke, lw = 1) => {
    c.beginPath(); fn(c);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
  };
  const poly = (...pts) => c => { pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };
  const rect = (x, y, w, h, r = 0) => c => c.roundRect(x, y, w, h, r);
  const oval = (x, y, rx, ry) => c => { c.moveTo(x + rx, y); c.ellipse(x, y, rx, ry, 0, 0, TAU); };
  const clip = (c, fn, draw, rule = 'nonzero') => { c.save(); c.beginPath(); fn(c); c.clip(rule); draw(); c.restore(); };

  // Keel arch: base line y, half width hw, springing line sy, apex ay.
  const arch = (x, y, hw, sy, ay) => c => {
    const r = sy - ay;
    c.moveTo(x - hw, y); c.lineTo(x - hw, sy);
    c.bezierCurveTo(x - hw, sy - r * .56, x - hw * .42, sy - r * .74, x, ay);
    c.bezierCurveTo(x + hw * .42, sy - r * .74, x + hw, sy - r * .56, x + hw, sy);
    c.lineTo(x + hw, y); c.closePath();
  };
  // Eight-pointed star (two overlaid squares).
  const DIR = Array.from({ length: 16 }, (_, i) => [Math.cos(i * TAU / 16), Math.sin(i * TAU / 16)]);
  const star = (x, y, r, inner = .765) => c => {
    c.moveTo(x + r, y);
    for (let i = 1; i < 16; i++) { const q = i % 2 ? r * inner : r; c.lineTo(x + DIR[i][0] * q, y + DIR[i][1] * q); }
    c.closePath();
  };
  // Star-and-cross tiling: stars touching tip to tip.
  const tiling = (x0, y0, x1, y1, s, k = 1) => c => {
    for (let y = y0 + s / 2; y < y1 + s / 2; y += s) for (let x = x0 + s / 2; x < x1 + s / 2; x += s) star(x, y, s / 2 * k)(c);
  };
  // Banded stone ring between two arches, alternating two colours.
  const voussoirs = (c, x, y, hw, sy, ay, th, a, b, n = 17) => {
    clip(c, c => { arch(x, y, hw + th, sy, ay - th * 1.35)(c); arch(x, y, hw, sy, ay)(c); }, () => {
      c.fillStyle = a; c.fillRect(x - hw - th, ay - th * 2, 2 * (hw + th), y - ay + th * 2);
      const R = hw * 3, cy = sy + 6;
      path(c, c => {
        for (let i = 0; i < n; i += 2) {
          const a0 = Math.PI + i * Math.PI / n, a1 = a0 + Math.PI / n;
          c.moveTo(x, cy); c.lineTo(x + Math.cos(a0) * R, cy + Math.sin(a0) * R); c.lineTo(x + Math.cos(a1) * R, cy + Math.sin(a1) * R); c.closePath();
        }
        for (let yy = cy + 14; yy < y; yy += 28) c.rect(x - hw - th, yy, 2 * (hw + th), 14);
      }, b);
    }, 'evenodd');
  };
  // Virtual stage: 260 units tall, x centred; X = half width, T = top edge (<= 0 on tall boxes).
  const stage = (c, w, h, draw) => {
    const u = Math.min(h / 260, w / 280);
    c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip();
    c.translate(w / 2, h - 260 * u); c.scale(u, u); c.lineCap = c.lineJoin = 'round';
    draw(w / 2 / u, 260 - h / u);
    c.restore();
  };
  // Brass lantern centred on its glass; lit 0..1.
  const lantern = (c, x, y, s, lit, { chain, t = 0, seed = 0 } = {}) => {
    const hi = mix('#b98a45', P.flame, lit), mid = mix('#8a6130', P.brass, lit), lo = mix('#4a3524', '#8f5a22', lit);
    const metal = lin(c, -20, 0, 20, 0, lo, mid, [.42, hi], [.6, mid], [1, lo]);
    const flick = lit * (1 + .05 * Math.sin(t * 5 + seed) + .03 * Math.sin(t * 8.3 + seed * 2));
    c.save(); c.translate(x, y);
    if (chain !== undefined) path(c, c => { c.moveTo(0, chain - y); c.lineTo(0, -44 * s); }, 0, mid, 1.5);
    c.scale(s, s);
    path(c, oval(0, -47, 4, 4.5), 0, mid, 2);
    path(c, c => { c.moveTo(-15, -22); c.bezierCurveTo(-15, -33, -4, -33, 0, -43); c.bezierCurveTo(4, -33, 15, -33, 15, -22); c.closePath(); }, metal);
    path(c, c => { for (const k of [-.5, 0, .5]) { c.moveTo(k * 22, -23); c.quadraticCurveTo(k * 18, -33, 0, -41); } }, 0, fade(P.ink, .28), .9);
    const body = poly([-14, -20], [14, -20], [20, 2], [12, 24], [-12, 24], [-20, 2]);
    path(c, body, metal);
    // panes
    const glass = lin(c, 0, -18, 0, 22, mix('#1d4c74', '#ffe9b4', lit), mix('#173a63', '#fff3d0', lit), mix('#102a50', '#f2a63f', lit));
    path(c, c => {
      poly([-11.5, -14], [-7, -15.5], [-8.5, 19], [-10.8, 18], [-17, 2])(c);
      poly([11.5, -14], [7, -15.5], [8.5, 19], [10.8, 18], [17, 2])(c);
      arch(0, 20, 5.8, -7, -17)(c);
    }, glass);
    path(c, star(0, 3, 4.6), mix('#8a6130', '#b06a20', lit), 0);
    path(c, star(0, 3, 2), mix('#1d4c74', '#fff3d0', lit), 0);
    path(c, c => { c.moveTo(-15, 2); c.lineTo(-9, 2); c.moveTo(9, 2); c.lineTo(15, 2); }, 0, mid, 1.2);
    path(c, rect(-17, -23, 34, 4, 1.5), metal); path(c, rect(-14, 22, 28, 4, 1.5), metal);
    path(c, c => { c.moveTo(-9, 26); c.quadraticCurveTo(-6, 33, 0, 38); c.quadraticCurveTo(6, 33, 9, 26); c.closePath(); }, metal);
    c.restore();
    c.save(); c.globalCompositeOperation = 'lighter';
    glow(c, x, y + 2 * s, 46 * s, P.brass, .42 * flick); c.restore();
  };
  const dome = (x, y, r) => c => {
    c.moveTo(x - r, y); c.bezierCurveTo(x - r * 1.25, y - r * .8, x - r * .35, y - r * 1.05, x, y - r * 1.65);
    c.bezierCurveTo(x + r * .35, y - r * 1.05, x + r * 1.25, y - r * .8, x + r, y); c.closePath();
  };
  const cypress = (x, y, hh, r) => c => { c.moveTo(x, y - hh); c.bezierCurveTo(x + r * 1.3, y - hh * .5, x + r * 1.1, y - hh * .1, x, y); c.bezierCurveTo(x - r * 1.1, y - hh * .1, x - r * 1.3, y - hh * .5, x, y - hh); };
  const starfield = (c, x0, y0, x1, y1, n, amt, t) => {
    for (let i = 0; i < n; i++) {
      const a = ease(amt, i / n * .85, i / n * .85 + .15); if (!a) continue;
      const x = lerp(x0, x1, hash(i)), y = lerp(y0, y1, hash(i + 90)), r = .6 + hash(i + 40) ** 3 * 1.5;
      path(c, oval(x, y, r, r), fade(P.ivory, a * (.72 + .25 * Math.sin(t * (.6 + hash(i + 7)) + i))));
    }
  };

  // ---------- water: a glass fountain bowl under a garden arch ----------
  S.water = (c, w, h, p, t) => stage(c, w, h, (X, T) => {
    const full = ease(p, .84, 1), FL = 216, HW = 106;
    const wall = mix('#27508f', '#3f74b0', p), wallLo = mix('#16305f', '#234f8c', p);
    c.fillStyle = lin(c, 0, T, 0, FL, wall, wallLo); c.fillRect(-X, T, 2 * X, 260 - T);
    // zellige over the wall
    path(c, tiling(-X - 6, T, X, FL, 26, .94), fade(P.turq, .2 + .1 * p), fade(P.aqua, .16 + .12 * p), .8);
    // flanking niches with potted orange trees
    if (X > 185) for (const s of [-1, 1]) {
      const x = s * (X + 134) / 2;
      path(c, arch(x, FL, 27, 112, 72), P.plaster);
      path(c, arch(x, FL, 22, 114, 81), lin(c, 0, 80, 0, FL, '#122c5e', '#1f4c84'));
      path(c, rect(x - 1.6, 150, 3.2, 40), '#5a3b26');
      for (const [dx, dy, r, col] of [[0, 136, 17, '#24614e'], [-6, 146, 11, '#2d7557'], [7, 142, 11, P.leaf], [-3, 130, 9, '#53a677']]) path(c, oval(x + dx, dy, r, r * .95), col);
      for (const [dx, dy] of [[-9, 140], [3, 132], [9, 146], [-2, 150]]) { path(c, oval(x + dx, dy, 2.8, 2.8), '#f0913c'); path(c, oval(x + dx - .8, dy - .9, .9, .9), P.flame); }
      path(c, poly([x - 13, 188], [x + 13, 188], [x + 9, FL], [x - 9, FL]), lin(c, x - 13, 0, x + 13, 0, P.terra, '#8d4229')); path(c, rect(x - 15, 185, 30, 6, 2), '#dd8453');
    }
    // garden seen through the arch
    voussoirs(c, 0, FL, HW + 6, 112, 20, 14, P.ivory, mix('#1f8e96', P.turq, p));
    path(c, arch(0, FL, HW + 6, 112, 20), 0, P.brass, 2);
    path(c, arch(0, FL, HW + 5, 112, 21), mix('#a8926f', '#d8c39b', p));
    clip(c, arch(0, FL, HW - 4, 114, 31), () => {
      c.fillStyle = lin(c, 0, 30, 0, 190, mix('#17357f', '#2a6fc4', p), mix('#3d6fb5', '#79c4d8', p), mix('#d99a72', '#ffdf9f', p));
      c.fillRect(-X, 0, 2 * X, FL);
      starfield(c, -80, 40, 80, 90, 16, 1 - p, t);
      glow(c, 0, 172, 130, P.flame, .35 + .4 * p);
      const far = mix('#35528f', '#6f9cb8', p), near = mix('#1f3f78', '#3f7fa0', p);
      path(c, c => { dome(0, 142, 27)(c); c.rect(-30, 141, 60, 40); c.rect(-1, 88, 2, 12); for (const s of [-1, 1]) { c.rect(s * 50 - 4, 104, 8, 80); dome(s * 50, 104, 5)(c); } }, far);
      path(c, c => { c.rect(-120, 156, 240, 50); }, near);
      path(c, c => { for (let x = -96; x <= 96; x += 24) arch(x, 200, 8, 176, 164)(c); }, mix('#e3a765', P.flame, p));
      const leaf = mix('#173f4c', '#2a7358', p);
      path(c, c => { cypress(-84, 212, 112, 11)(c); cypress(84, 212, 112, 11)(c); cypress(-66, 212, 76, 9)(c); cypress(66, 212, 76, 9)(c); }, leaf);
      path(c, c => { cypress(-87, 210, 100, 5)(c); cypress(81, 210, 100, 5)(c); }, mix('#24596a', '#46a077', p));
      path(c, c => { for (let x = -100; x <= 100; x += 13) oval(x, 212, 11, 9 + 4 * hash(x))(c); }, leaf);
    });
    // floor and reflecting pool
    c.fillStyle = lin(c, 0, FL, 0, 260, mix('#a78f6d', P.plaster, p), mix('#6f5f57', '#b2946a', p)); c.fillRect(-X, FL, 2 * X, 44);
    path(c, c => { for (let i = -12; i <= 12; i++) { c.moveTo(i * 26, FL); c.lineTo(i * 46, 260); } c.moveTo(-X, 226); c.lineTo(X, 226); }, 0, fade(P.ink, .13), 1);
    path(c, rect(-X, FL - 1, 2 * X, 3), fade(P.ivory, .5));
    path(c, oval(0, 240, 118, 15), mix('#c9b48c', P.ivory, p)); path(c, oval(0, 241.5, 111, 12.5), lin(c, 0, 228, 0, 254, '#123a70', mix('#1b6f92', P.turq, p)));
    clip(c, oval(0, 241.5, 111, 12.5), () => {
      c.fillStyle = lin(c, -60, 0, 60, 0, fade(P.flame, 0), fade(P.flame, .2 + .4 * p), fade(P.flame, 0)); c.fillRect(-60, 228, 120, 28);
      for (let i = 0; i < 3; i++) { const k = (t * .22 + i / 3) % 1; path(c, oval(0, 240, 26 + k * 84, 3 + k * 10), 0, fade(P.aqua, (1 - k) * (.3 + .4 * p)), 1.1); }
    });
    // pedestal
    const marble = lin(c, -40, 0, 40, 0, '#b79f7a', P.ivory, [.65, '#dcc7a0'], [1, '#8f7a60']);
    path(c, c => { c.moveTo(-13, 200); c.bezierCurveTo(-6, 214, -10, 222, -34, 238); c.quadraticCurveTo(0, 246, 34, 238); c.bezierCurveTo(10, 222, 6, 214, 13, 200); c.closePath(); }, marble);
    path(c, rect(-12, 210, 24, 4.5, 2), P.brass);
    // bowl
    const RY = 122, BY = 203, R = k => 13 + 79 * (1 - (1 - k) ** 2) ** .62, Y = k => lerp(BY, RY, k);
    const bowl = (k1 = 1) => c => {
      c.moveTo(-R(0), BY);
      for (let i = 1; i <= 16; i++) c.lineTo(-R(i / 16 * k1), Y(i / 16 * k1));
      for (let i = 16; i >= 0; i--) c.lineTo(R(i / 16 * k1), Y(i / 16 * k1));
      c.closePath();
    };
    const k = .1 + .87 * p, wy = Y(k), wr = R(k) - 2, wry = wr * .115;
    path(c, oval(0, RY, 92, 10.5), fade('#d8fff6', .22));
    path(c, bowl(), lin(c, -92, 0, 92, 0, fade(P.aqua, .5), fade(P.ivory, .16), [.7, fade(P.aqua, .14)], [1, fade('#1d6f94', .55)]));
    // water body
    clip(c, bowl(k), () => {
      c.fillStyle = lin(c, 0, wy, 0, BY, '#4fd0c8', '#1f93b0', '#164f9c'); c.fillRect(-100, wy - 12, 200, 110);
      c.fillStyle = lin(c, -92, 0, 92, 0, fade(P.ink, .3), fade(P.ink, 0), [.75, fade(P.ink, 0)], [1, fade(P.ink, .4)]); c.fillRect(-100, wy - 12, 200, 110);
      glow(c, -22, wy + 26, 60, P.aqua, .55);
      for (let i = 0; i < 9; i++) { const q = (hash(i) + t * .09) % 1; path(c, oval((hash(i + 20) - .5) * 90, lerp(BY, wy + 4, q), 1.3, 1.3), fade(P.ivory, .5 * Math.sin(q * Math.PI))); }
    });
    path(c, oval(0, wy, wr, wry), lin(c, -wr, 0, wr, 0, '#2fb0b4', '#b9f3ea', [.7, '#5fd3cb'], [1, '#1f86a4']));
    clip(c, oval(0, wy, wr, wry), () => {
      for (let i = 0; i < 3; i++) { const q = (t * .3 + i / 3 + .15) % 1; path(c, oval(0, wy, wr * (.12 + q * .9), wry * (.12 + q * .9)), 0, fade('#ffffff', (1 - q) * .75), 1.2); }
    });
    // brass spout with a trickle that grows into jets
    path(c, c => { c.moveTo(-4, Math.min(wy + 3, BY)); c.lineTo(-2.2, 108); c.lineTo(2.2, 108); c.lineTo(4, Math.min(wy + 3, BY)); }, lin(c, -4, 0, 4, 0, '#9a6424', P.flame, '#9a6424'));
    path(c, dome(0, 109, 6), P.brass);
    const jet = (d, top, a, lw) => {
      for (const s of [-1, 1]) {
        const arc = c => { c.moveTo(0, 100); c.bezierCurveTo(s * d * .3, top, s * d * .95, top + 4, s * d, wy); };
        path(c, arc, 0, fade('#5fd3cb', a * .55), lw * 2.1); path(c, arc, 0, fade('#f2fffb', a), lw);
        c.setLineDash([3, 9]); c.lineDashOffset = -t * 46; path(c, arc, 0, fade('#ffffff', a), lw * 1.5); c.setLineDash([]);
        path(c, oval(s * d, wy, 7, 2), 0, fade('#ffffff', a * .8), 1);
      }
    };
    jet(lerp(9, 17, p), 93 - 6 * p, .25 + .6 * p, 1.3);
    if (full) {
      jet(lerp(17, 40, full), lerp(88, 52, full), full, 1.7); jet(lerp(17, 66, full), lerp(88, 44, full), full, 1.7);
      path(c, c => { c.moveTo(-1.5, 100); c.quadraticCurveTo(0, 100 - 96 * full, 1.5, 100); }, fade('#f2fffb', .9 * full), fade('#8fe0d6', .7 * full), 1.6);
    }
    // glass cutting, shine, rim with eight studs: one per glass of water
    clip(c, bowl(), () => {
      path(c, c => { for (let i = -4; i <= 4; i++) { c.moveTo(i * 3, BY); c.quadraticCurveTo(i * 20, 188, i * 23, RY + 8); } }, 0, fade('#eafffa', .26), 1);
      path(c, c => { c.moveTo(-80, 134); c.quadraticCurveTo(-74, 176, -34, 194); c.quadraticCurveTo(-62, 172, -68, 134); c.closePath(); }, fade('#ffffff', .42));
    });
    path(c, bowl(), 0, fade('#eafffa', .55), 1.3);
    const rim = c => { c.moveTo(92, RY); c.ellipse(0, RY, 92, 10.5, 0, 0, Math.PI); };
    path(c, oval(0, RY, 92, 10.5), 0, fade(P.flame, .75), 1.6);
    path(c, rim, 0, '#8f5a22', 8); path(c, rim, 0, P.brass, 6); path(c, c => { c.moveTo(90, RY - 2); c.ellipse(0, RY - 2, 91, 10, 0, .05, Math.PI - .05); }, 0, P.flame, 1.2);
    for (let i = 0; i < 8; i++) {
      const a = Math.PI * (1 - (i + .75) / 8.5), x = 92 * Math.cos(a), y = RY + 10.5 * Math.sin(a), on = ease(p, (i + .4) / 8, (i + 1) / 8);
      if (on) glow(c, x, y, 11, P.aqua, on * .9);
      path(c, star(x, y, 4.1), mix('#6d4820', '#e6fffa', on)); path(c, star(x, y, 2.3), mix('#8f5a22', P.turq, on));
    }
    // brimming over
    if (full) for (const x of [-78, -47, 47, 78]) {
      const y0 = RY + 10.5 * Math.sqrt(1 - (x / 92) ** 2) + 2, y1 = 241 + (Math.abs(x) < 60 ? 5 : 0);
      const fall = c => { c.moveTo(x, y0); c.quadraticCurveTo(x * 1.05, y0 + 14, x * 1.06, lerp(y0, y1, full)); };
      path(c, fall, 0, fade(P.aqua, .6 * full), 4); c.setLineDash([9, 7]); c.lineDashOffset = -t * 60; path(c, fall, 0, fade('#ffffff', .9 * full), 1.6); c.setLineDash([]);
      path(c, oval(x * 1.06, y1, 9, 2.4), 0, fade('#ffffff', .8 * full), 1.1);
    }
    // light thrown up by the water, moving over the stone
    clip(c, c => { c.rect(-X, T, 2 * X, FL - T); arch(0, FL, HW - 4, 114, 31)(c); }, () => {
      c.globalCompositeOperation = 'lighter';
      glow(c, 0, 120, 190, P.aqua, .34 * p);
      // two mirrored wave families make a net of light, strongest around the arch
      const net = c.createRadialGradient(0, 120, 60, 0, 120, 200), a = .06 + .34 * p;
      net.addColorStop(0, fade('#c8fff4', a)); net.addColorStop(.45, fade('#c8fff4', a * .6)); net.addColorStop(1, fade('#c8fff4', 0));
      const waves = c => {
        for (let j = 0; j < 11; j++) {
          const y = x => j * 21 + 6 + (j % 2 ? -1 : 1) * 8.5 * Math.sin(x * .105 + t * .5 + Math.sin(j * 2.4)) + 5 * Math.sin(x * .021 + t * .35);
          c.moveTo(-X, y(-X));
          for (let x = -X; x < X; x += 12) c.quadraticCurveTo(x + 6, 2 * y(x + 6) - (y(x) + y(x + 12)) / 2, x + 12, y(x + 12));
        }
      };
      path(c, waves, 0, net, 4); path(c, waves, 0, net, 1.2);
    }, 'evenodd');
  });

  // ---------- gym: a barbell loading up in a stone hall ----------
  S.gym = (c, w, h, p, t) => stage(c, w, h, (X, T) => {
    const L = ease(p, .5, 1), warm = .25 + .75 * p, W1 = Math.min(X - 24, 176);
    // sky and rising sun at the end of the hall
    c.fillStyle = lin(c, 0, 40, 0, 205, mix('#1d4390', '#3b86cf', p), mix('#5f7fb4', '#ffd890', p), mix('#e79a62', '#ffb45c', p)); c.fillRect(-X, T, 2 * X, 260 - T);
    const sy = lerp(196, 104, ease(p, 0, 1));
    glow(c, 0, sy, 120, P.flame, .6 + .4 * p); path(c, oval(0, sy, 25, 25), mix('#ffc06a', '#fff0c2', p));
    path(c, c => { c.moveTo(-90, 210); c.lineTo(-90, 184); c.quadraticCurveTo(-60, 164, -34, 180); c.quadraticCurveTo(-8, 190, 20, 176); c.quadraticCurveTo(52, 162, 90, 186); c.lineTo(90, 210); }, mix('#33508a', '#c98352', p));
    c.fillStyle = lin(c, 0, 200, 0, 260, mix('#6e5a4c', '#e8a768', p), mix('#25263f', '#8d4b34', p)); c.fillRect(-X, 200, 2 * X, 60);
    // three receding arches, back to front
    const bays = [[W1 * .44, 200, 114, 66], [W1 * .69, 208, 112, 48], [W1, 220, 110, 31]];
    bays.forEach(([hw, by, spr, ap], i) => {
      const lit = warm * (1 - i * .24), face = mix('#57493f', '#e9a566', lit), lo = mix('#2c2b3c', '#a85a36', lit);
      const th = 6 + i * 4, band = 10 + i * 5;
      clip(c, c => { c.rect(-X, T, 2 * X, by - T); arch(0, by, hw - th, spr + 2, ap + th * 1.5)(c); }, () => {
        c.fillStyle = lin(c, 0, 0, 0, by, lo, face, lo); c.fillRect(-X, T, 2 * X, by - T);
        path(c, c => {
          for (let y = by - 18 - i * 3, r = 0; y > T; y -= 18 + i * 3, r++) { c.moveTo(-X, y); c.lineTo(X, y); for (let x = (r % 2) * 20 - 240; x < 240; x += 40) { c.moveTo(x, y); c.lineTo(x, y + 18 + i * 3); } }
        }, 0, fade('#2a1d33', .24), 1);
        path(c, arch(0, by, hw, spr, ap), lin(c, -hw, 0, hw, 0, mix('#86705c', '#ffdc9a', lit), mix('#5f5048', '#d98a4c', lit), mix('#86705c', '#ffdc9a', lit)));
      }, 'evenodd');
      voussoirs(c, 0, by, hw, spr, ap, band, mix('#9a826a', '#f7d9a4', lit), mix('#6b4238', '#b9562f', lit), 15 + i * 2);
      path(c, arch(0, by, hw + band, spr, ap - band * 1.35), 0, fade(P.ink, .3), 1.4);
      path(c, arch(0, by, hw, spr, ap), 0, fade('#fff0c8', .25 + .45 * lit), 1.3);
    });
    path(c, c => { for (let i = -9; i <= 9; i++) { c.moveTo(i * 13, 200); c.lineTo(i * 40, 260); } for (const y of [207, 218, 234]) { c.moveTo(-X, y); c.lineTo(X, y); } }, 0, fade('#2a1d33', .2), 1);
    path(c, poly([-34, 200], [34, 200], [110, 260], [-110, 260]), lin(c, 0, 200, 0, 260, fade('#ffe0a0', .3 + .4 * p), fade('#ffc873', .1 + .25 * p)));
    // light through the arch
    c.save(); c.globalCompositeOperation = 'lighter';
    if (L) {
      for (let i = 0; i < 11; i++) {
        const a = Math.PI * (i + .5) / 11 + .02 * Math.sin(t * .4 + i), d = .045 + .03 * hash(i + 3), r = 260;
        path(c, poly([0, sy], [Math.cos(a - d) * r, sy + Math.sin(a - d) * r * (i % 2 ? -1 : -.95)], [Math.cos(a + d) * r, sy - Math.sin(a + d) * r]),
          (() => { const g = c.createRadialGradient(0, sy, 18, 0, sy, 200); g.addColorStop(0, fade('#ffb95a', .34 * L)); g.addColorStop(1, fade('#ffb24a', 0)); return g; })());
      }
      path(c, poly([-44, 70], [44, 70], [128, 244], [-128, 244]), lin(c, 0, 70, 0, 244, fade('#ffcf7a', 0), fade('#ffb45a', .15 * L)));
    }
    c.restore();
    // platform
    path(c, poly([-118, 226], [118, 226], [132, 242], [-132, 242]), lin(c, -130, 0, 130, 0, '#33231f', mix('#7a4530', '#b5683a', p), '#33231f'));
    path(c, rect(-132, 242, 264, 5), '#1f1518'); path(c, poly([-34, 226], [34, 226], [38, 242], [-38, 242]), mix('#17357f', '#2450a8', p)); path(c, star(0, 234, 6), P.brass);
    path(c, oval(0, 236, 112, 5), fade(P.ink, .22));
    // rack
    const steel = x => lin(c, x - 6, 0, x + 6, 0, '#0d1b40', '#34559f', [.55, '#1f3d80'], [1, '#0a1433']);
    path(c, rect(-46, 196, 92, 7, 2), lin(c, 0, 196, 0, 203, '#34559f', '#0d1b40'));
    path(c, c => arch(0, 196, 40, 168, 148)(c), 0, '#1f3d80', 3.5); path(c, star(0, 176, 9), P.brass); path(c, star(0, 176, 5), '#17357f');
    for (const s of [-1, 1]) {
      const x = s * 46;
      path(c, poly([x - 20, 234], [x + 20, 234], [x + 7, 224], [x - 7, 224]), steel(x));
      path(c, rect(x - 6, 82, 12, 146, 2), steel(x)); path(c, rect(x - 7.5, 80, 15, 5, 1.5), P.brass); path(c, dome(x, 80, 5.5), lin(c, x - 6, 0, x + 6, 0, '#9a6424', P.flame, '#9a6424'));
      for (let y = 150; y < 192; y += 10) path(c, oval(x, y, 1.7, 1.7), '#07102b');
    }
    // barbell
    const by = 122, bar = lin(c, 0, by - 4, 0, by + 4, '#ffffff', '#c9d3e4', '#59698f');
    path(c, rect(-128, by - 4.5, 256, 9, 3), lin(c, 0, by - 5, 0, by + 5, '#fff', '#b4c0d8', '#4b5a82'));
    path(c, c => { for (let i = 0; i < 3; i++) c.rect(-125 + i * 3, by - 4, .8, 8), c.rect(118 + i * 3, by - 4, .8, 8); }, '#59698f');
    // four pairs; each slides in from outside while p crosses its quarter
    const plates = [[53, P.pom, '#7d1f35'], [47, P.cobalt, '#14306f'], [39, P.brass, '#8a5520'], [29, P.turq, '#0f5f6d']];
    for (let i = 3; i >= 0; i--) {
      const k = ease(p, i * .25 + .02, i * .25 + .24); if (!k) continue;
      const [r, col, dk] = plates[i], rx = r * .17, th = 11, x = 63 + i * 13.5 + (1 - k) * 34;
      c.save(); c.globalAlpha = clamp(k * 5);
      for (const s of [-1, 1]) {
        c.save(); c.scale(s, 1);
        path(c, c => { c.moveTo(x, by - r); c.lineTo(x + th, by - r); c.ellipse(x + th, by, rx, r, 0, -Math.PI / 2, Math.PI / 2); c.lineTo(x, by + r); c.closePath(); },
          lin(c, 0, by - r, 0, by + r, mix(col, '#ffffff', .45), [.22, col], [.7, dk], [1, mix(dk, P.ink, .5)]));
        path(c, c => c.ellipse(x + th, by, rx, r, 0, -Math.PI / 2, Math.PI / 2), 0, fade('#fff', .28), 1);
        path(c, oval(x, by, rx, r), lin(c, 0, by - r, 0, by + r, mix(col, '#ffffff', .22), mix(col, dk, .75)), fade(P.flame, .55), 1);
        path(c, oval(x, by, rx * .76, r * .76), mix(col, dk, .55), fade('#fff', .16), 1); path(c, oval(x, by, rx * .36, r * .34), P.brass, '#8a5520', 1); path(c, oval(x, by, 2, 5), '#e9eef8');
        c.restore();
      }
      c.restore();
    }
    // grip, collars and hooks in front
    path(c, rect(-60, by - 3.4, 120, 6.8, 2), bar); path(c, c => { for (let x = -32; x < 32; x += 3) { c.moveTo(x, by - 2.6); c.lineTo(x + 2, by + 2.6); } }, 0, fade('#33436b', .4), .8);
    for (const s of [-1, 1]) {
      path(c, rect(s * 58 - 2.5, by - 7.5, 5, 15, 1.5), lin(c, 0, by - 8, 0, by + 8, '#fff', '#59698f'));
      path(c, c => { c.moveTo(s * 46 - 8, by - 9); c.lineTo(s * 46 - 8, by + 9); c.lineTo(s * 46 + 8, by + 9); c.lineTo(s * 46 + 8, by - 3); }, 0, '#8a5520', 5.5);
      path(c, c => { c.moveTo(s * 46 - 8, by - 9); c.lineTo(s * 46 - 8, by + 8); c.lineTo(s * 46 + 8, by + 8); c.lineTo(s * 46 + 8, by - 3); }, 0, P.brass, 3);
    }
    if (L) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 0, by - 8, 95, '#ff9d3a', .2 * L); c.restore(); }
    for (let i = 0; i < 14; i++) { const q = (hash(i + 5) + t * .03) % 1; path(c, oval((hash(i) - .5) * 190, 215 - q * 160, 1.1, 1.1), fade('#fff0c8', p * .6 * Math.sin(q * Math.PI))); }
  });

  // ---------- read: a book on a carved stand, lamplight through a lattice ----------
  S.read = (c, w, h, p, t) => stage(c, w, h, (X, T) => {
    const lamp = .22 + .78 * p, wide = clamp((X - 140) / 80), bx = lerp(-34, -42, wide), nx = lerp(88, 128, wide), FL = 214, ly = 150;
    c.fillStyle = lin(c, 0, T, 0, FL, mix('#0f2653', '#16466a', p), mix('#17406f', '#2c7a7c', p)); c.fillRect(-X, T, 2 * X, 260 - T);
    path(c, tiling(-X - 5, 158, X, FL, 18, .94), fade(P.turq, .3), fade(P.flame, .12 + .25 * p), .8); c.fillStyle = mix('#5a6a80', P.brass, p); c.fillRect(-X, 156, 2 * X, 2.2);
    glow(c, nx, ly, 300, '#efa040', .1 + .45 * p);
    // mashrabiya window behind the book
    const mx = lerp(-34, -48, wide), hw = lerp(86, 104, wide), wood = mix('#2a2432', '#7a4326', p), woodHi = mix('#5c4a48', '#d08a4a', p);
    path(c, arch(mx, FL, hw + 9, 104, 6), woodHi); path(c, arch(mx, FL, hw + 6, 104, 10), wood);
    clip(c, arch(mx, FL, hw, 106, 18), () => {
      c.fillStyle = lin(c, 0, 18, 0, FL, '#0e2358', '#24509a'); c.fillRect(mx - hw, 10, 2 * hw, FL);
      // warmth spreads across the lattice from the lamp side
      const g = c.createRadialGradient(nx, ly, 10, nx, ly, 60 + 260 * p);
      g.addColorStop(0, fade('#ffdf94', .3 + .7 * p)); g.addColorStop(.55, fade('#f5a94c', .15 + .75 * p)); g.addColorStop(1, fade('#e0713a', 0));
      c.fillStyle = g; c.fillRect(mx - hw, 10, 2 * hw, FL);
      const s = 24;
      path(c, tiling(mx - s * 5.5, 14, mx + hw, FL, s), 0, mix('#1c1730', '#5a2c1c', p), 4.6);
      path(c, tiling(mx - s * 5.5, 14, mx + hw, FL, s), 0, mix('#54453f', '#b8703a', p), 1.6);
      path(c, tiling(mx - s * 5.5, 14, mx + hw, FL, s, .34), mix('#33303f', '#8a4b2a', p), mix('#66554a', '#e0a05a', p), .8);
      c.fillStyle = mix('#241c34', '#6a3a22', p); c.fillRect(mx - hw, 100, 2 * hw, 5); c.fillStyle = woodHi; c.fillRect(mx - hw, 100, 2 * hw, 1.3);
    });
    path(c, arch(mx, FL, hw, 106, 18), 0, fade(P.flame, .15 + .5 * p), 1.4);
    // lamp niche
    const nh = lerp(33, 40, wide);
    path(c, arch(nx, 186, nh + 7, 112, 52), lin(c, nx - nh, 0, nx + nh, 0, mix('#6d6480', P.ivory, .2 + .8 * p), mix('#4c4a70', '#d9a565', p)));
    path(c, arch(nx, 186, nh + 3, 113, 58), mix('#1c4a7c', P.turq, .2 + .5 * p));
    path(c, arch(nx, 186, nh, 114, 64), lin(c, 0, 64, 0, 186, mix('#122757', '#b5622f', p), mix('#1f3a70', '#ffc56b', p)));
    clip(c, arch(nx, 186, nh, 114, 64), () => { glow(c, nx, ly, 74, P.flame, .25 + .7 * p); path(c, tiling(nx - 44, 62, nx + 44, 186, 16, .9), 0, fade(mix('#6d8fc4', '#fff0c0', p), .22), .9); });
    path(c, rect(nx - nh - 11, 185, 2 * nh + 22, 8, 2), lin(c, 0, 185, 0, 193, mix('#8a7f90', P.ivory, .3 + .7 * p), mix('#4c4668', '#b98550', p)));
    lantern(c, nx, 150, .92, lamp, { t });
    path(c, c => { c.moveTo(nx - 6, 178); c.lineTo(nx - 13, 185); c.lineTo(nx + 13, 185); c.lineTo(nx + 6, 178); }, mix('#6a4a2a', P.brass, lamp));
    path(c, rect(nx - 5, 174, 10, 6, 2), mix('#8a6130', P.flame, lamp));
    // floor, rug and cast lattice light
    c.fillStyle = lin(c, 0, FL, 0, 260, mix('#1a2a5c', '#8f4f33', p), mix('#0d1838', '#3a2220', p)); c.fillRect(-X, FL, 2 * X, 50); c.fillStyle = fade(P.flame, .12 + .35 * p); c.fillRect(-X, FL, 2 * X, 1.2);
    path(c, poly([bx - 92, 224], [bx + 92, 224], [bx + 112, 254], [bx - 112, 254]), mix('#74263a', P.pom, .25 + .65 * p));
    path(c, poly([bx - 85, 227], [bx + 85, 227], [bx + 101, 250], [bx - 101, 250]), 0, mix('#8a6130', P.flame, p), 1.4);
    path(c, c => { for (let i = -4; i <= 4; i++) { const x = bx + i * 21; c.moveTo(x, 231); c.lineTo(x + 9, 238); c.lineTo(x, 246); c.lineTo(x - 9, 238); c.closePath(); } }, mix('#1b3a78', '#23418f', p), mix('#8a6130', P.flame, p * .8), 1);
    // rehal: two crossed carved boards
    c.save(); c.translate(bx, 0);
    path(c, oval(0, 243, 74, 6), fade(P.ink, .4));
    for (const s of [1, -1]) {
      c.save(); c.scale(s, 1);
      const leg = c => { c.moveTo(-72, 160); c.lineTo(-54, 156); c.bezierCurveTo(-20, 186, 14, 206, 62, 236); c.quadraticCurveTo(64, 243, 56, 243); c.lineTo(38, 243); c.quadraticCurveTo(24, 226, 6, 222); c.bezierCurveTo(-26, 206, -52, 184, -72, 160); };
      path(c, leg, lin(c, -70, 160, 60, 243, mix('#6a4334', '#c67a3f', p), mix('#8b5a3c', '#e8a55c', p), mix('#4a2c2c', '#8a4a28', p)), mix('#2e1a22', '#5d2d1b', p), 1.4);
      path(c, c => { for (const [x, y] of [[-36, 184], [22, 220], [42, 232]]) star(x, y, 4.4)(c); }, mix('#2e1a22', '#5d2d1b', p));
      path(c, c => { c.moveTo(-60, 164); c.bezierCurveTo(-26, 192, 10, 210, 54, 237); }, 0, fade(P.flame, .15 + .3 * p), 1);
      c.restore();
    }
    path(c, star(0, 208, 8), P.brass, '#7a4a1e', 1); path(c, star(0, 208, 3.6), '#7a4a1e');
    // book: cover, page blocks, pages
    const B = 80, SP = 186, page = (s, l = 0, tp = 134) => c => { // s side, l block lift
      c.moveTo(0, SP - l); c.bezierCurveTo(s * 18, SP - 17 - l, s * 50, SP - 14 - l, s * (B - 1), SP - 6 - l);
      c.lineTo(s * (B - 10), tp - l); c.bezierCurveTo(s * 46, tp - 10 - l, s * 18, tp - 10 - l, 0, tp + 5 - l); c.closePath();
    };
    path(c, c => { for (const s of [-1, 1]) { c.moveTo(0, SP + 9); c.lineTo(s * 30, SP + 1); c.lineTo(s * (B + 6), SP + 3); c.lineTo(s * (B - 6), 130); c.lineTo(0, 134); c.closePath(); } }, lin(c, 0, 130, 0, 196, '#8f2638', '#5a1730'), P.brass, 1);
    const paper = s => lin(c, 0, 0, s * B, 0, mix('#b7a68e', '#dba765', p), [.22, mix('#e6d8bf', '#fff0cc', p)], [1, mix('#cdbfae', s > 0 ? '#ffe2a0' : '#f3d7a4', p)]);
    for (const s of [-1, 1]) {
      const n = 2 + Math.round(4 * (s < 0 ? p : 1 - p)); // read pages pile up on the left
      for (let i = 0; i <= n; i++) path(c, page(s, i * 1.25 - 2), i < n ? mix('#cbb994', '#efcf92', p) : paper(s), fade('#7a5a3c', .5), .7);
    }
    // page contents: soft lines that warm as they are read, and one small landscape plate
    const row = (s, r, k0, k1) => c => {
      const y = 145 + r * 6.6, px = k => s * lerp(11, 66 + r * .9, k), py = k => y - 4 - 6 * Math.sin(Math.PI * clamp(k * .9 + .1)) + 3 * k;
      c.moveTo(px(k0), py(k0)); c.quadraticCurveTo(px((k0 + k1) / 2), py((k0 + k1) / 2) - 1.5, px(k1), py(k1));
    };
    clip(c, page(-1, 0, 128), () => {
      path(c, poly([-64, 138], [-16, 134], [-16, 154], [-66, 157]), lin(c, 0, 134, 0, 157, '#7fb8d8', '#ffe0a0'));
      path(c, oval(-32, 145, 4, 4), '#fff6d8');
      path(c, c => { c.moveTo(-66, 158); c.lineTo(-65, 151); c.lineTo(-54, 144); c.lineTo(-44, 151); c.lineTo(-36, 147); c.lineTo(-16, 153); c.lineTo(-16, 156); c.closePath(); }, '#2f6f86');
    });
    for (const s of [-1, 1]) for (let r = s < 0 ? 4 : 0; r < 6; r++) {
      const end = r === 5 ? .6 : 1, a = s < 0 ? 0 : .97, b = s < 0 ? 1 : 0; // left page runs outside-in
      const from = s < 0 ? 1 : .0, to = s < 0 ? 1 - end : end, idx = s < 0 ? r - 4 : r + 2, k = ease(p, idx / 8, (idx + 1) / 8);
      path(c, row(s, r, from, to), 0, fade('#8a745c', .38), 1.7);
      if (k) path(c, row(s, r, from, lerp(from, to, k)), 0, fade('#b4642c', .8), 1.9);
    }
    path(c, c => { c.moveTo(0, 137); c.lineTo(0, SP); }, 0, fade('#5a3a28', .55), 1.6);
    // a page turning: four turns over the whole range, at rest at both ends
    const f = (p * 4) % 1, turn = ease(f, .1, .9);
    if (turn > .001 && turn < .999) {
      const a = Math.PI * turn, cx = Math.cos(a), show = clamp(Math.min(turn / .1, (1 - turn) / .16)), up = Math.sin(a) * 40, x = cx * (B - 4), bend = Math.sin(a) * 12;
      c.globalAlpha = show;
      path(c, c => { c.moveTo(0, SP - 2); c.bezierCurveTo(x * .25 + bend, SP - 18 - up * .5, x * .7 + bend, SP - 14 - up, x, SP - 8 - up); c.lineTo(x * .9, 132 - up); c.bezierCurveTo(x * .6 + bend, 126 - up, x * .2 + bend, 124 - up * .5, 0, 138); c.closePath(); },
        lin(c, 0, 0, x || 1, 0, mix('#c7ad86', '#e2b272', p), mix('#f1e4cb', '#fff3d2', p)), fade('#7a5a3c', .5), .8);
      c.globalAlpha = 1;
    }
    path(c, c => { c.moveTo(3, 137); c.bezierCurveTo(8, 160, -2, 176, 5, 190); c.quadraticCurveTo(9, 200, 4 + Math.sin(t) * 1.2, 207); }, 0, P.pom, 2.6);
    c.restore();
    // light over everything
    c.save(); c.globalCompositeOperation = 'lighter';
    glow(c, nx, ly, 90 + 80 * p, '#d9822f', .08 + .14 * p); glow(c, bx + 24, 150, 96, '#e8a050', .2 * p);
    c.restore();
  });

  // ---------- sleep: moonrise through a bedroom arch ----------
  S.sleep = (c, w, h, p, t) => stage(c, w, h, (X, T) => {
    const FL = 226, HW = 92, SILL = 172, lamp = 1 - .85 * ease(p, .1, .9), m = ease(p, .05, 1);
    c.fillStyle = lin(c, 0, T, 0, FL, mix('#27417c', '#1b3574', p), mix('#3d5686', '#2a4c92', p)); c.fillRect(-X, T, 2 * X, 260 - T);
    path(c, tiling(-X - 4, 140, X, FL, 18, .92), fade(P.cobalt, .2), fade(P.aqua, .14), .8);
    c.fillStyle = fade(P.brass, .55); c.fillRect(-X, 138, 2 * X, 2);
    // window
    path(c, arch(0, SILL, HW + 11, 92, 5), lin(c, 0, 0, 0, SILL, mix('#c9a77e', '#b9c6de', p), mix('#94806c', '#7d93c4', p)));
    path(c, arch(0, SILL, HW + 5, 93, 12), mix('#1c5f86', '#1f7f9c', p));
    const mx = lerp(-8, 12, m), my = lerp(112, 64, m);
    clip(c, arch(0, SILL, HW, 94, 20), () => {
      c.fillStyle = lin(c, 0, 8, 0, SILL, mix('#16306f', '#081336', p), mix('#33579f', '#12306f', p), mix('#e0906a', '#3464ac', p)); c.fillRect(-HW, 0, 2 * HW, SILL);
      starfield(c, -86, 22, 86, 134, 58, .12 + .88 * p, t);
      glow(c, mx, my, 100, '#cfe0f5', .35 + .4 * p);
      // moon waxes from crescent to full as it climbs
      const r = 21, ph = lerp(.72, -1, p);
      path(c, oval(mx, my, r, r), fade('#a9c0ea', .2));
      path(c, c => { c.arc(mx, my, r, -Math.PI / 2, Math.PI / 2); c.ellipse(mx, my, Math.abs(ph) * r, r, 0, Math.PI / 2, -Math.PI / 2, ph > 0); c.closePath(); }, lin(c, mx - r, my - r, mx + r, my + r, '#fffaf0', '#f3e3bd'));
      if (p > .5) path(c, c => { oval(mx - 6, my - 5, 4.5, 4)(c); oval(mx + 7, my + 3, 3.4, 3)(c); oval(mx - 2, my + 9, 2.6, 2.2)(c); }, fade('#c9b58c', .4 * ease(p, .5, 1)));
      // sleeping city
      path(c, c => { c.rect(-HW, 150, 2 * HW, 30); dome(-34, 150, 17)(c); c.rect(-35, 116, 2, 8); dome(44, 153, 12)(c); c.rect(68, 108, 7, 60); dome(71.5, 108, 5)(c); c.rect(-74, 118, 6, 50); dome(-71, 118, 4.5)(c); }, mix('#3a4a86', '#1c3a78', p));
      path(c, c => { c.rect(-HW, 160, 2 * HW, 20); c.rect(-60, 153, 22, 20); c.rect(-8, 150, 26, 20); c.rect(24, 156, 18, 20); dome(5, 150, 9)(c); }, mix('#1f2f66', '#0e2355', p));
      for (let i = 0; i < 9; i++) path(c, arch(-80 + i * 20, 169, 1.7, 165, 162), fade(P.flame, (hash(i) > p * 1.1 - .1 ? .9 : .18)));
    });
    path(c, arch(0, SILL, HW, 94, 20), 0, fade(P.ivory, .5), 1.4);
    path(c, rect(-HW - 16, SILL - 1, 2 * HW + 32, 7, 2), mix('#c9a77e', '#c3cfe6', p));
    // side walls: lamp niche left, small shelf niche right
    const sx = Math.min(X - 34, 172);
    if (X > 185) {
      for (const s of [-1, 1]) { path(c, arch(s * sx, 176, 24, 104, 64), mix('#b2927c', '#8fa3cf', p)); path(c, arch(s * sx, 176, 20, 106, 72), lin(c, 0, 70, 0, 176, mix('#6b5a50', '#142a62', p), s < 0 ? mix('#c57a48', '#27427f', p) : mix('#3f5c90', '#203c7c', p))); path(c, rect(s * sx - 27, 175, 54, 5, 2), mix('#c9a77e', '#a9b9dc', p)); }
      lantern(c, -sx, 141, .8, lamp, { t });
      path(c, c => { c.moveTo(sx - 5, 175); c.bezierCurveTo(sx - 18, 160, sx - 7, 152, sx - 4, 142); c.lineTo(sx + 4, 142); c.bezierCurveTo(sx + 7, 152, sx + 18, 160, sx + 5, 175); }, lin(c, sx - 12, 0, sx + 12, 0, '#1f8e96', P.aqua, '#176a80'));
      path(c, c => { for (const d of [-9, 0, 9]) { c.moveTo(sx, 143); c.quadraticCurveTo(sx + d * .3, 128, sx + d, 114 + Math.abs(d) * .6); } }, 0, P.leaf, 1.6);
      for (const d of [-9, 0, 9]) path(c, oval(sx + d, 112 + Math.abs(d) * .6, 4, 5), P.ivory);
    }
    // curtains, stirring
    path(c, rect(-HW - 32, 1, 2 * HW + 64, 4, 2), P.brass);
    for (const s of [-1, 1]) {
      c.save(); c.scale(s, 1);
      const sway = 4 * Math.sin(t * .8 + s) + 2 * Math.sin(t * 1.7), a = HW + 28;
      path(c, oval(a + 5, 3, 4, 4), P.flame);
      const drape = c => { c.moveTo(a, 5); c.lineTo(a - 58, 5); c.bezierCurveTo(a - 52, 60, a - 32, 96, a - 21, 116); c.bezierCurveTo(a - 28 + sway, 150, a - 40 + sway, 180, a - 40 + sway * 1.6, 212); c.quadraticCurveTo(a - 18, 218, a + 2, 212); c.closePath(); };
      path(c, drape, lin(c, a - 56, 0, a, 0, mix('#f3dbb0', '#dfe8f7', p), mix('#cfa673', '#8ea6d6', p), mix('#94704c', '#4a66a8', p)));
      path(c, c => { for (const k of [.22, .45, .7]) { c.moveTo(a - 58 * k - 2, 6); c.bezierCurveTo(a - 48 * k, 60, a - 26 * k, 96, a - 20 * k, 116); c.bezierCurveTo(a - 28 * k + sway * k, 150, a - 38 * k + sway * k, 180, a - 38 * k + sway * 1.5 * k, 213); } }, 0, fade('#1b2a5e', .3), 1.5);
      path(c, c => { c.moveTo(a - 24, 113); c.quadraticCurveTo(a - 10, 121, a + 3, 113); }, 0, P.brass, 4.5);
      c.restore();
    }
    // floor
    c.fillStyle = lin(c, 0, FL, 0, 260, mix('#3a4468', '#1d376f', p), mix('#141c42', '#0b1a3f', p)); c.fillRect(-X, FL, 2 * X, 40); 
    // low bed
    const bw = 124, sheet = lin(c, -bw, 0, bw, 0, mix('#d9b793', '#c4d3ee', p), mix('#f3dcb8', '#f4f7ff', p), mix('#b08c86', '#93a9d6', p));
    path(c, oval(0, 247, bw + 8, 6), fade(P.ink, .4));
    path(c, c => { c.moveTo(-bw, 240); c.lineTo(-bw, 186); c.quadraticCurveTo(-bw + 2, 168, -bw + 10, 160); c.quadraticCurveTo(-bw + 16, 170, -bw + 17, 186); c.lineTo(-bw + 17, 240); }, lin(c, 0, 160, 0, 240, '#a86a3c', '#5b3226'));
    path(c, rect(-bw, 222, 2 * bw, 20, 3), lin(c, 0, 222, 0, 242, '#9a5f38', '#4f2b28')); path(c, c => { for (let x = -100; x <= 104; x += 17) star(x, 232.5, 5)(c); }, fade(P.flame, .55 - .15 * p));
    path(c, c => { c.rect(-bw + 6, 241, 9, 7); c.rect(bw - 15, 241, 9, 7); }, '#4f2b28');
    path(c, rect(-bw + 14, 202, 2 * bw - 16, 22, 8), sheet);
    // quilt
    const quilt = c => { c.moveTo(-34, 200); c.bezierCurveTo(-4, 188, 40, 193, 80, 192); c.bezierCurveTo(112, 191, 125, 196, 125, 208); c.lineTo(125, 230); c.quadraticCurveTo(80, 236, 40, 231); c.quadraticCurveTo(0, 228, -44, 232); c.quadraticCurveTo(-46, 212, -34, 200); };
    path(c, quilt, lin(c, 0, 190, 0, 234, mix('#2d5fb4', '#4e86dc', p), mix('#1c3c86', '#1f489c', p)));
    clip(c, quilt, () => {
      path(c, tiling(-50, 184, 130, 236, 15, .8), fade(P.aqua, .16 + .1 * p), fade(P.ivory, .3), .7);
      path(c, c => { c.moveTo(-34, 200); c.quadraticCurveTo(-46, 214, -44, 232); }, 0, mix(P.plaster, '#eef3ff', p), 15);
      path(c, c => { c.moveTo(-26, 200); c.quadraticCurveTo(-37, 214, -35, 232); }, 0, P.brass, 1.6);
      path(c, c => { for (const x of [10, 52, 92]) { c.moveTo(x, 191); c.quadraticCurveTo(x + 12, 210, x + 4, 234); } }, 0, fade(P.ink, .2), 3);
    });
    // cushions
    const cushion = (x, y, ww, hh, rot, col, dk, trim) => {
      c.save(); c.translate(x, y); c.rotate(rot);
      path(c, c => { c.moveTo(-ww, -hh); c.quadraticCurveTo(0, -hh * 1.25, ww, -hh); c.quadraticCurveTo(ww * 1.12, 0, ww, hh); c.quadraticCurveTo(0, hh * 1.2, -ww, hh); c.quadraticCurveTo(-ww * 1.12, 0, -ww, -hh); }, lin(c, 0, -hh, 0, hh, col, dk));
      if (trim) { path(c, star(0, 0, hh * .55), 0, trim, 1.3); path(c, star(0, 0, hh * .25), trim); }
      c.restore();
    };
    cushion(-90, 183, 17, 20, -.16, mix('#f0d3aa', '#e7eefb', p), mix('#b98d78', '#90a7d6', p));
    cushion(-68, 189, 16, 15, .12, mix(P.terra, '#d9805a', p), '#7f3a38', P.flame); cushion(-48, 195, 12, 9.5, .28, '#2fa9a8', '#155e78', P.ivory);
    // lamplight ebbs, moonlight arrives
    c.save(); c.globalCompositeOperation = 'lighter';
    if (X > 185) glow(c, -sx, 143, 150, '#d08a30', .5 * lamp); else glow(c, -X, 150, 150, '#d08a30', .4 * lamp);
    path(c, poly([-52, 172], [58, 172], [128, 236], [-96, 236]), lin(c, 0, 166, 0, 240, fade('#9dbcf0', 0), [.35, fade('#9dbcf0', .3 * m)], [1, fade('#7fa6ea', .16 * m)]));
    glow(c, 20, 206, 110, '#8fb4f0', .16 * m);
    c.restore();
  });

  // ---------- focus: three lanterns for three priorities ----------
  S.focus = (c, w, h, p, t) => stage(c, w, h, (X, T) => {
    const D = Math.min(X * .6, 124), hw = D * .4, FL = 206, on = [0, 1, 2].map(i => ease(p, (i + .15) / 3, (i + 1) / 3)), all = (on[0] + on[1] + on[2]) / 3, done = ease(p, .9, 1);
    const near = x => clamp(on.reduce((s, l, i) => s + l * Math.exp(-(((x - (i - 1) * D) / (D * .75)) ** 2)), done * .45)); // light reaching x
    const across = (dark, lit, n = 8) => lin(c, -X, 0, X, 0, ...Array.from({ length: n + 1 }, (_, i) => mix(dark, lit, near(lerp(-X, X, i / n)))));
    // walls
    c.fillStyle = across('#1a3474', '#b06a45'); c.fillRect(-X, T, 2 * X, 260 - T);
    c.fillStyle = lin(c, 0, T, 0, FL, fade(P.ink, .55), fade(P.ink, 0), [.75, fade(P.ink, 0)], [1, fade(P.ink, .25)]); c.fillRect(-X, T, 2 * X, FL - T);
    path(c, tiling(-X - 6, T, X, 60, 20, .94), 0, fade(P.flame, .12 + .16 * all), .8);
    // bays
    for (let i = -2; i <= 2; i++) {
      const x = i * D, l = near(x); if (Math.abs(x) - hw > X) continue;
      voussoirs(c, x, FL, hw, 116, 56, 8, mix('#5a6da0', '#ffe6b4', l), mix('#24458c', '#c8683a', l), 15);
      path(c, arch(x, FL, hw, 116, 56), lin(c, 0, 56, 0, FL, mix('#0e2050', '#8a3f34', l), mix('#13295f', '#d9803f', l), mix('#1c3a7c', '#f6b45e', l)));
      clip(c, arch(x, FL, hw, 116, 56), () => {
        path(c, tiling(x - hw - 4, 164, x + hw, FL, 14, .94), mix('#1d5a86', '#1f9aa0', l), fade(P.flame, .2 + .4 * l), .8);
        c.fillStyle = mix('#6b6a86', P.brass, l); c.fillRect(x - hw, 161, 2 * hw, 3);
        const r = Math.min(hw * .5, 20); path(c, star(x, 106, r), 0, fade(mix('#6f8cc8', P.flame, l), .4), 1.2);
      });
      path(c, arch(x, FL, hw, 116, 56), 0, fade(mix('#8fa6d8', '#fff3cc', l), .55), 1.2);
    }
    // columns between bays
    for (let i = -2.5; i <= 2.5; i++) {
      const x = i * D, l = near(x), cw = D * .055; if (Math.abs(x) > X + 10) continue;
      path(c, rect(x - cw, 118, cw * 2, FL - 118), lin(c, x - cw, 0, x + cw, 0, mix('#2b478c', '#c58452', l), mix('#7f92c0', '#fff0cc', l), mix('#1d3570', '#a55f3c', l)));
      path(c, poly([x - cw * 1.9, 108], [x + cw * 1.9, 108], [x + cw, 120], [x - cw, 120]), mix('#6b7cae', '#f3cc8c', l)); path(c, rect(x - cw * 2.1, 104, cw * 4.2, 5, 1), mix('#8b9ac4', P.ivory, l)); path(c, rect(x - cw * 1.7, FL - 7, cw * 3.4, 8, 1), mix('#6b7cae', '#eec07c', l));
    }
    // cornice
    c.fillStyle = across('#304f97', '#f0c078'); c.fillRect(-X, 30, 2 * X, 4); path(c, c => { for (let x = -Math.ceil(X / 12) * 12; x < X; x += 12) arch(x, 30, 5, 24, 18)(c); }, across('#28468c', '#d98f52'));
    // floor
    c.fillStyle = across('#13275a', '#a65b39'); c.fillRect(-X, FL, 2 * X, 60);
    c.fillStyle = lin(c, 0, FL, 0, 260, fade(P.ink, 0), fade(P.ink, .55)); c.fillRect(-X, FL, 2 * X, 60);
    path(c, c => { for (let i = -10; i <= 10; i++) { c.moveTo(i * 24, FL); c.lineTo(i * 44, 260); } for (const y of [214, 227, 246]) { c.moveTo(-X, y); c.lineTo(X, y); } }, 0, fade(P.flame, .1 + .16 * all), 1);
    c.fillStyle = fade(P.flame, .25 + .4 * all); c.fillRect(-X, FL, 2 * X, 1.4);
    // light: star patterns thrown on walls, pools on the floor
    c.save(); c.globalCompositeOperation = 'lighter';
    on.forEach((l, i) => {
      if (!l) return;
      const x = (i - 1) * D, y = i === 1 ? 134 : 118, spin = .03 * Math.sin(t * .35 + i);
      glow(c, x, y, D * 1.35, '#d9803a', .34 * l);
      clip(c, rect(-X, T, 2 * X, FL - T), () => {
        for (let ring = 1; ring <= 4; ring++) {
          const n = 8, rr = D * (.2 + .19 * ring) * (.8 + .2 * l), a = l * (.62 - ring * .1) * (.75 + .25 * done);
          path(c, c => { for (let k = 0; k < n; k++) { const q = (k + (ring % 2) / 2) * TAU / n + spin; star(x + Math.cos(q) * rr, y + Math.sin(q) * rr, 3 + ring * 1.7, .5)(c); } }, fade('#ffce7a', a));
        }
      });
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, fade('#ffbe62', .6 * l)); g.addColorStop(1, fade('#d9803a', 0));
      c.save(); c.translate(x, 234); c.scale(D * .52, 17); path(c, oval(0, 0, 1, 1), g);
      path(c, c => { star(0, 0, .22, .5)(c); for (let k = 0; k < 8; k++) { const q = k * TAU / 8 + .39 + spin; star(Math.cos(q) * .56, Math.sin(q) * .56, .14, .5)(c); } }, fade('#ffe0a0', .6 * l)); c.restore();
    });
    if (done) glow(c, 0, 130, X * 1.1, '#e0903f', .12 * done);
    c.restore();
    on.forEach((l, i) => {
      const x = (i - 1) * D, sw = 1.2 * Math.sin(t * .7 + i * 1.4);
      lantern(c, x + sw, i === 1 ? 132 : 116, i === 1 ? 1.22 : 1.05, l, { chain: T, t, seed: i * 2 });
    });
  });
})();
