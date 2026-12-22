// =============================================================================
//  paint.js — wet oil on the easel's canvas
//  Two pictures are kept: the colour, and how thick the paint lies. room.js
//  lights the second one, so strokes catch the lamp. A brush is a row of
//  bristles; each carries its own paint, runs dry, and picks up what it crosses.
// =============================================================================
export const OILS = [
  { name: 'Titanium white', c: [239, 234, 222] }, { name: 'Cadmium yellow', c: [236, 180, 18] }, { name: 'Yellow ochre', c: [186, 124, 44] }, { name: 'Cadmium red', c: [180, 30, 28] },
  { name: 'Burnt sienna', c: [112, 50, 25] }, { name: 'Ultramarine', c: [28, 58, 142] }, { name: 'Viridian', c: [40, 96, 72] }, { name: 'Ivory black', c: [26, 24, 28] },
];
export const BRUSHES = [{ name: 'Fine', r: 7 }, { name: 'Round', r: 17 }, { name: 'Flat', r: 36 }];
export function createPaint(W = 640, H = 811) {
  const make = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const color = make(), thick = make(), gc = color.getContext('2d', { willReadFrequently: true }), gt = thick.getContext('2d', { willReadFrequently: true });
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const P = { color, thick, oil: 3, brush: 1, dirty: true, touched: false };
  const clamp = (v, m) => Math.max(0, Math.min(m - 1, v | 0));
  let b = null;
  function load(paint, r, wet = 1) {
    const n = Math.round(9 + r * 1.5), c = typeof paint === 'number' ? OILS[paint].c : paint; b = { r, n, ang: null, run: 0, wet, hair: [] };
    for (let i = 0; i < n; i++) {
      const j = (rnd() - 0.5) * 30, e = (i + 0.5) / n * 2 - 1;
      b.hair.push({ o: e * r + (rnd() - 0.5) * r * 0.22, c: c.map((v) => v + j + (rnd() - 0.5) * 8), w: (r * 2 / n) * (0.5 + rnd() * rnd() * 2.6), h: Math.min(1, 0.2 + rnd() * 0.55 + e * e * 0.35), life: (200 + rnd() * rnd() * 900) * wet * (0.6 + r / 40), late: rnd() * r * 0.5 * (0.4 + Math.abs(e)), p: rnd() * 60, f: 0.03 + rnd() * 0.07 });      // paint banks up at the sides of the stroke
    }
  }
  const clip = (v) => (v < 0 ? 0 : v > 255 ? 255 : v | 0);
  function drag(x0, y0, x1, y1) {
    const d = Math.hypot(x1 - x0, y1 - y0); if (d < 0.6) return;
    const steps = Math.max(1, Math.ceil(d / Math.max(3, b.r * 0.3))), a1 = Math.atan2(y1 - y0, x1 - x0), l = d / steps; gc.lineCap = gt.lineCap = 'round';
    for (let s = 0; s < steps; s++) {
      const ax = x0 + (x1 - x0) * s / steps, ay = y0 + (y1 - y0) * s / steps, bx = x0 + (x1 - x0) * (s + 1) / steps, by = y0 + (y1 - y0) * (s + 1) / steps;
      const pt = b.ang == null ? a1 : b.ang, t = pt + Math.atan2(Math.sin(a1 - pt), Math.cos(a1 - pt)) * Math.min(1, l / (b.r * 0.9 + 3)); b.ang = t; b.run += l;
      const un = gc.getImageData(clamp(bx, W), clamp(by, H), 1, 1).data, pick = Math.min(0.08, l * 0.0028);
      for (const q of b.hair) {
        const left = 1 - b.run / q.life; if (left <= 0 || b.run < q.late) continue;
        const skip = Math.sin(b.run * q.f * 2.3 + q.p) * Math.sin(b.run * q.f + q.p * 2); if (left < 0.6 && skip > left * 1.6 - 0.15) continue;      // running dry, a bristle starts to jump
        for (let k = 0; k < 3; k++) q.c[k] += (un[k] - q.c[k]) * pick;
        const o = q.o * (0.8 + 0.2 * Math.min(1, b.run / 24)) + Math.sin(b.run * q.f + q.p) * b.r * 0.035, xa = q.x == null ? ax - Math.sin(pt) * o : q.x, ya = q.y == null ? ay + Math.cos(pt) * o : q.y, xb = bx - Math.sin(t) * o, yb = by + Math.cos(t) * o; q.x = xb; q.y = yb;
        const g = 1 + skip * 0.07; gc.globalAlpha = Math.min(0.96, 0.3 + left * 1.1); gc.strokeStyle = `rgb(${clip(q.c[0] * g)},${clip(q.c[1] * g)},${clip(q.c[2] * g)})`; gc.lineWidth = q.w * (0.6 + 0.6 * Math.min(1, left * 2)); gc.beginPath(); gc.moveTo(xa, ya); gc.lineTo(xb, yb); gc.stroke();
        const v = clip(36 + 205 * q.h * Math.min(1, left * 1.5) * Math.min(1, b.wet) * (0.85 + skip * 0.3)); gt.globalAlpha = 0.6; gt.strokeStyle = `rgb(${v},${v},${v})`; gt.lineWidth = q.w; gt.beginPath(); gt.moveTo(xa, ya); gt.lineTo(xb, yb); gt.stroke();
      }
    }
    P.dirty = true;
  }
  let last = null;
  P.down = (u, v) => { load(P.oil, BRUSHES[P.brush].r); last = [u * W, (1 - v) * H]; P.touched = true; drag(last[0] - 1.2, last[1] - 0.6, last[0] + 1.2, last[1] + 0.6); b.ang = null; };
  P.move = (u, v) => { if (!last) return; const x = u * W, y = (1 - v) * H; drag(last[0], last[1], x, y); last = [x, y]; };
  P.up = () => { last = null; };
  P.stroke = (oil, r, pts, wet = 1) => { load(oil, r, wet); for (let i = 1; i < pts.length; i++) drag(...pts[i - 1], ...pts[i]); };
  /* a toned ground, scrubbed on, with the first few blocks of colour: begun, not finished */
  P.clean = () => {
    seed = 7; gc.globalAlpha = gt.globalAlpha = 1; gc.fillStyle = '#c9b48c'; gc.fillRect(0, 0, W, H); gt.fillStyle = '#262626'; gt.fillRect(0, 0, W, H);
    for (let i = 0; i < 46; i++) { const y = rnd() * H, x = rnd() * W * 0.8 - 40, l = 160 + rnd() * 300, k = (rnd() - 0.5) * 90; P.stroke(rnd() < 0.62 ? 2 : 4, 30 + rnd() * 22, [[x, y], [x + l * 0.5, y + k * 0.6 - 14], [x + l, y + k]], 0.55); }
    P.touched = true; P.dirty = true;
  };
  P.begin = async () => {
    P.clean(); P.touched = false; const mixed = (a, c, k) => OILS[a].c.map((v, i) => v + (OILS[c].c[i] - v) * k), sea = 455;
    for (let i = 0; i < 620; i++) {                  // short dabs, back to front: evening sky, then water
      if (i % 24 === 23) { await new Promise((r) => setTimeout(r, 12)); if (P.touched) return; }      // a few at a time, so the page never stalls
      const y = 40 + (i / 620) * 700 + (rnd() - 0.5) * 60, x = 24 + rnd() * 590; if (x > 660 - Math.max(0, y - 330) * 0.62 + rnd() * 70 || y > 700 - rnd() * 80) continue;       // the lower corner is still bare ground
      const sky = y < sea, s = Math.hypot(x - 330, (y - 372) * 1.25), k = rnd(); let c, a;
      if (sky) { c = s < 62 ? mixed(0, 1, 0.25 + k * 0.3) : s < 170 ? mixed(1, k < 0.3 ? 3 : 2, k * 0.8) : y < 190 ? mixed(k < 0.5 ? 5 : 4, 2, 0.25 + k * 0.5) : mixed(k < 0.55 ? 3 : 4, 1, k * 0.6); a = s < 190 ? Math.atan2(x - 330, -(y - 372)) : (rnd() - 0.5) * 0.7; }
      else { const lane = Math.abs(x - 330) < 26 + (y - sea) * 0.26; c = lane && k < 0.6 ? mixed(1, k < 0.25 ? 0 : 3, k * 0.9) : mixed(5, k < 0.4 ? 7 : k < 0.75 ? 6 : 4, 0.15 + k * 0.55); a = (rnd() - 0.5) * 0.24; }
      const r = sky ? 8 + rnd() * 9 : 5 + rnd() * 7, l = r * (2.4 + rnd() * 2.6), dx = Math.cos(a) * l / 2, dy = Math.sin(a) * l / 2, bow = (rnd() - 0.5) * r; P.stroke(c, r, [[x - dx, y - dy], [x, y + bow], [x + dx, y + dy]], 0.9);
    }
    P.touched = false;
  };
  P.begin();
  return P;
}
