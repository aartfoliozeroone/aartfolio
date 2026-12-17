/* =====================================================================
   TUSH SIYOHI FIGURALARI — kodda chizilgan mo'yqalam izlari.
   Tana bir marta chiziladi, lentalar (pibo) har kadrda tebranadi,
   bosh o'rnidagi logo kursor kelganda o'z rangiga qaytadi.
   ===================================================================== */

const INK = [22, 19, 17];

/* ---------- tasodif (qayta takrorlanadigan) ---------- */
function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) ^ Math.imul(s ^ (s >>> 13), 3266489917)) >>> 0) / 4294967296; }
function noise1(seed) {
  const r = rng(seed), v = Array.from({ length: 64 }, r);
  return x => { const i = Math.floor(x) & 63, f = x - Math.floor(x), u = f * f * (3 - 2 * f); return v[i] * (1 - u) + v[(i + 1) & 63] * u - 0.5; };
}

/* ---------- egri chiziqlar ---------- */
// pts: [p0, c1, c2, p1, c1, c2, p2, ...] — ketma-ket kubik Bezye
function poly(pts, n = 60) {
  const segs = (pts.length - 1) / 3, out = [];
  for (let i = 0; i <= n; i++) {
    const tt = (i / n) * segs, k = Math.min(segs - 1, Math.floor(tt)), t = tt - k;
    const [a, b, c, d] = [pts[k * 3], pts[k * 3 + 1], pts[k * 3 + 2], pts[k * 3 + 3]], m = 1 - t;
    out.push([m * m * m * a[0] + 3 * m * m * t * b[0] + 3 * m * t * t * c[0] + t * t * t * d[0], m * m * m * a[1] + 3 * m * m * t * b[1] + 3 * m * t * t * c[1] + t * t * t * d[1]]);
  }
  return out;
}
const lerp = (a, b, t) => a + (b - a) * t;
const lerpP = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
function sample(line, t) { const f = Math.max(0, Math.min(1, t)) * (line.length - 1), i = Math.min(line.length - 2, Math.floor(f)); return lerpP(line[i], line[i + 1], f - i); }
function normals(pts) {
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    return [-dy / l, dx / l];
  });
}

/* ---------- mo'yqalam ---------- */
function brush(ctx, pts, { w = 3, a = 0.8, bristles = 9, dry = 0.35, taper = [0.18, 0.3], r, color = INK }) {
  if (pts.length < 2) return;
  const nm = normals(pts), n = pts.length;
  for (let b = 0; b < bristles; b++) {
    const off = (b / (bristles - 1 || 1) - 0.5) + (r() - 0.5) * 0.18;
    const load = 0.55 + r() * 0.45;
    const gapAt = r() < dry ? 0.55 + r() * 0.4 : 2;
    ctx.beginPath();
    let pen = false;
    for (let i = 0; i < n; i++) {
      const s = i / (n - 1);
      const prof = Math.min(1, s / taper[0], (1 - s) / taper[1]);
      const ww = w * Math.max(0.12, Math.pow(Math.max(0, prof), 0.6)) * (0.75 + 0.5 * Math.sin(s * 5.3 + b * 0.0 + w));
      const x = pts[i][0] + nm[i][0] * off * ww, y = pts[i][1] + nm[i][1] * off * ww;
      const broken = s > gapAt && r() < 0.35 + (s - gapAt) * 2;
      if (broken) { pen = false; continue; }
      if (!pen) { ctx.moveTo(x, y); pen = true; } else ctx.lineTo(x, y);
    }
    ctx.lineWidth = Math.max(0.5, (w / bristles) * 1.9);
    ctx.strokeStyle = `rgba(${color[0]},${color[1]},${color[2]},${a * load * 0.55})`;
    ctx.stroke();
  }
}

function wash(ctx, poly1, poly2, { a = 0.08, blur = 0, color = INK, grad }) {
  ctx.save();
  if (blur && 'filter' in ctx) ctx.filter = `blur(${blur}px)`;
  ctx.beginPath();
  poly1.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
  for (let i = poly2.length - 1; i >= 0; i--) ctx.lineTo(poly2[i][0], poly2[i][1]);
  ctx.closePath();
  if (grad) { const g = ctx.createLinearGradient(...grad); g.addColorStop(0, `rgba(${color},${a})`); g.addColorStop(1, `rgba(${color},${a * 0.15})`); ctx.fillStyle = g; }
  else ctx.fillStyle = `rgba(${color[0]},${color[1]},${color[2]},${a})`;
  ctx.fill();
  ctx.restore();
}

/* ---------- liboslar (panel): chap va o'ng chegaralar orasida burmalar ---------- */
function panel(ctx, S, P, r) {
  const L = poly(P.L.map(S), 80), R = poly(P.R.map(S), 80);
  const k = S.k;
  // yuvilgan soya
  wash(ctx, L, R, { a: (P.wash ?? 0.07) * 0.8, blur: 0.012 * k });
  const shadeSide = P.shade === 'R' ? R : L;
  const inner = shadeSide.map((p, i) => lerpP(p, (P.shade === 'R' ? L : R)[i], 0.3));
  wash(ctx, shadeSide, inner, { a: (P.wash ?? 0.07) * 1.9, blur: 0.02 * k });
  const inner2 = shadeSide.map((p, i) => lerpP(p, (P.shade === 'R' ? L : R)[i], 0.12));
  wash(ctx, shadeSide, inner2, { a: (P.wash ?? 0.07) * 1.6, blur: 0.008 * k });
  // burmalar: ko'p ingichka chiziq + bir nechta quyuq urg'u
  const nz = noise1(Math.floor(r() * 1e6));
  const n = Math.round((P.folds ?? 8) * 1.7);
  const u = k / 360;
  for (let i = 0; i < n; i++) {
    const f = (i + 0.5) / n + (r() - 0.5) * (0.7 / n);
    const accent = r() < 0.17;
    const t0 = (P.start ?? 0) + r() * (P.spanVar ?? 0.35), t1 = Math.min(1, t0 + (accent ? 0.2 + r() * 0.4 : 0.4 + r() * 0.6));
    const line = [], curl = (r() - 0.5) * 0.03 * k;
    for (let j = 0; j <= 50; j++) {
      const q = j / 50, t = lerp(t0, t1, q), a = sample(L, t), b = sample(R, t);
      const p = lerpP(a, b, f), wob = nz(t * 5 + i * 3.3) * (P.wobble ?? 0.014) * k + Math.sin(q * Math.PI) * curl;
      line.push([p[0] + wob, p[1] + wob * 0.25]);
    }
    if (accent) brush(ctx, line, { w: (1.8 + r() * 2.4) * u * 1.5, a: 0.75 + r() * 0.2, bristles: 8, dry: 0.6, r, taper: [0.05, 0.85] });
    else brush(ctx, line, { w: (0.7 + r() * 1.3) * u * 1.5, a: 0.35 + r() * 0.35, bristles: 3, dry: 0.4, r, taper: [0.2, 0.35] });
  }
  // chegaralar — qalinroq
  if (P.edgeL !== false) brush(ctx, L, { w: (P.ew ?? 5) * u * 1.5, a: 0.95, bristles: 12, dry: 0.5, r, taper: [0.06, 0.4] });
  if (P.edgeR !== false) brush(ctx, R, { w: (P.ew ?? 5) * u * 1.1, a: 0.85, bristles: 10, dry: 0.55, r, taper: [0.1, 0.45] });
  if (P.hem) {
    const hem = [];
    const a = L[L.length - 1], b = R[R.length - 1];
    for (let j = 0; j <= 40; j++) { const t = j / 40, p = lerpP(a, b, t); hem.push([p[0], p[1] + Math.sin(t * Math.PI * (P.hem.waves || 3)) * P.hem.amp * k]); }
    brush(ctx, hem, { w: 3.5 * k / 360 * 1.4, a: 0.85, bristles: 8, dry: 0.5, r });
  }
}

/* ---------- pozalar (normallashgan koordinatalar: x 0..1, y 0..1.4) ---------- */
const POSES = {
  lotus: {
    head: [0.5, 0.2], neck: [0.5, 0.3], logo: 0.17,
    panels: [
      // chap yeng — yelkadan tizzagacha osilgan katta mato
      { L: [[0.44, 0.31], [0.32, 0.33], [0.2, 0.48], [0.17, 0.7]], R: [[0.45, 0.38], [0.44, 0.5], [0.43, 0.6], [0.44, 0.68]], folds: 8, shade: 'L', wash: 0.1, hem: { amp: 0.012, waves: 2 } },
      { L: [[0.55, 0.38], [0.56, 0.5], [0.57, 0.6], [0.56, 0.68]], R: [[0.56, 0.31], [0.68, 0.33], [0.8, 0.48], [0.83, 0.7]], folds: 8, shade: 'R', wash: 0.1, hem: { amp: 0.012, waves: 2 } },
      // tana
      { L: [[0.44, 0.31], [0.42, 0.4], [0.42, 0.5], [0.43, 0.6]], R: [[0.56, 0.31], [0.58, 0.4], [0.58, 0.5], [0.57, 0.6]], folds: 5, wash: 0.05, ew: 3 },
      // chordana: chap va o'ng oyoq (burmalar tizza bo'ylab)
      { L: [[0.47, 0.64], [0.34, 0.62], [0.16, 0.66], [0.06, 0.8]], R: [[0.47, 0.88], [0.34, 0.92], [0.16, 0.9], [0.06, 0.82]], folds: 9, shade: 'R', wash: 0.1, edgeR: true },
      { L: [[0.53, 0.64], [0.66, 0.62], [0.84, 0.66], [0.94, 0.8]], R: [[0.53, 0.88], [0.66, 0.92], [0.84, 0.9], [0.94, 0.82]], folds: 9, shade: 'R', wash: 0.1 },
      // oldingi etak — oyoqlar orasidan oqib tushadi
      { L: [[0.44, 0.62], [0.42, 0.74], [0.36, 0.86], [0.3, 0.99]], R: [[0.56, 0.62], [0.58, 0.74], [0.64, 0.86], [0.7, 0.99]], folds: 10, shade: 'L', wash: 0.07, hem: { amp: 0.014, waves: 4 } },
      // qo'llar ustidagi yenglar (tizzada)
      { L: [[0.36, 0.6], [0.42, 0.63], [0.47, 0.64], [0.5, 0.65]], R: [[0.35, 0.68], [0.42, 0.7], [0.47, 0.71], [0.5, 0.71]], folds: 3, shade: 'R', wash: 0.12, ew: 3 },
      { L: [[0.64, 0.6], [0.58, 0.63], [0.53, 0.64], [0.5, 0.65]], R: [[0.65, 0.68], [0.58, 0.7], [0.53, 0.71], [0.5, 0.71]], folds: 3, shade: 'R', wash: 0.12, ew: 3 },
    ],
    collar: [[[0.44, 0.31], [0.46, 0.35], [0.49, 0.4], [0.52, 0.45]], [[0.56, 0.31], [0.54, 0.35], [0.51, 0.39], [0.5, 0.42]]],
    ribbons: [
      { from: [0.44, 0.32], path: [[0.44, 0.32], [0.3, 0.14], [0.06, 0.22], [0.1, 0.42], [0.14, 0.6], [-0.02, 0.74], [0.06, 0.96]], w: 0.03, seed: 1 },
      { from: [0.56, 0.32], path: [[0.56, 0.32], [0.72, 0.12], [0.96, 0.24], [0.9, 0.44], [0.86, 0.6], [1.02, 0.76], [0.92, 0.98]], w: 0.03, seed: 2 },
      { from: [0.47, 0.31], path: [[0.47, 0.31], [0.4, 0.06], [0.64, 0.02], [0.72, 0.12], [0.8, 0.22], [0.98, 0.12], [1.04, 0.0]], w: 0.022, seed: 3 },
      { from: [0.32, 0.96], path: [[0.32, 0.96], [0.18, 1.06], [0.3, 1.16], [0.16, 1.24], [0.04, 1.32], [0.2, 1.38], [0.3, 1.42]], w: 0.02, seed: 4 },
      { from: [0.68, 0.96], path: [[0.68, 0.96], [0.84, 1.04], [0.72, 1.14], [0.86, 1.22], [0.98, 1.3], [0.84, 1.36], [0.74, 1.42]], w: 0.018, seed: 12 },
    ],
  },
  stand: {
    head: [0.5, 0.17], neck: [0.5, 0.26], logo: 0.16,
    panels: [
      // chap uzun yeng (ozgina ko'tarilgan)
      { L: [[0.42, 0.28], [0.3, 0.33], [0.2, 0.45], [0.17, 0.62]], R: [[0.44, 0.33], [0.38, 0.45], [0.33, 0.58], [0.3, 0.74]], folds: 7, shade: 'L', wash: 0.09, hem: { amp: 0.01, waves: 2 } },
      // o'ng yeng — tik tushgan
      { L: [[0.57, 0.31], [0.6, 0.45], [0.61, 0.58], [0.63, 0.76]], R: [[0.6, 0.27], [0.72, 0.36], [0.78, 0.55], [0.8, 0.78]], folds: 8, shade: 'R', wash: 0.09, hem: { amp: 0.012, waves: 2 } },
      // tana
      { L: [[0.43, 0.28], [0.41, 0.36], [0.4, 0.44], [0.4, 0.52]], R: [[0.58, 0.28], [0.6, 0.36], [0.6, 0.44], [0.6, 0.52]], folds: 5, wash: 0.05, ew: 3 },
      // uzun etak
      { L: [[0.4, 0.5], [0.36, 0.7], [0.3, 0.95], [0.24, 1.18]], R: [[0.5, 0.52], [0.5, 0.75], [0.5, 0.98], [0.5, 1.22]], folds: 11, shade: 'L', wash: 0.08, hem: { amp: 0.014, waves: 3 }, spanVar: 0.3 },
      { L: [[0.5, 0.52], [0.5, 0.75], [0.52, 0.98], [0.54, 1.22]], R: [[0.6, 0.5], [0.65, 0.7], [0.72, 0.95], [0.8, 1.16]], folds: 11, shade: 'R', wash: 0.08, hem: { amp: 0.014, waves: 3 }, spanVar: 0.3 },
      // belbog'
      { L: [[0.39, 0.48], [0.45, 0.5], [0.55, 0.5], [0.61, 0.48]], R: [[0.39, 0.53], [0.45, 0.55], [0.55, 0.55], [0.61, 0.53]], folds: 3, wash: 0.16, ew: 3 },
    ],
    collar: [[[0.43, 0.28], [0.46, 0.32], [0.49, 0.37], [0.53, 0.43]], [[0.58, 0.28], [0.55, 0.32], [0.52, 0.36], [0.5, 0.39]]],
    ribbons: [
      { from: [0.43, 0.29], path: [[0.43, 0.29], [0.28, 0.12], [0.06, 0.2], [0.12, 0.42], [0.18, 0.62], [0.02, 0.8], [0.12, 1.0]], w: 0.028, seed: 5 },
      { from: [0.58, 0.29], path: [[0.58, 0.29], [0.76, 0.1], [0.98, 0.22], [0.9, 0.44], [0.84, 0.64], [1.0, 0.82], [0.9, 1.05]], w: 0.028, seed: 6 },
      { from: [0.56, 0.5], path: [[0.56, 0.5], [0.74, 0.62], [0.95, 0.6], [0.92, 0.84], [0.9, 1.02], [0.98, 1.2], [0.86, 1.36]], w: 0.02, seed: 7 },
      { from: [0.44, 0.5], path: [[0.44, 0.5], [0.3, 0.7], [0.16, 0.82], [0.2, 1.0], [0.24, 1.15], [0.08, 1.28], [0.14, 1.4]], w: 0.018, seed: 8 },
    ],
  },
  fly: {
    head: [0.5, 0.17], neck: [0.5, 0.27], logo: 0.16,
    panels: [
      // qanotdek yoyilgan yenglar
      { L: [[0.44, 0.28], [0.3, 0.26], [0.14, 0.32], [0.04, 0.44]], R: [[0.45, 0.36], [0.34, 0.42], [0.22, 0.5], [0.12, 0.6]], folds: 7, shade: 'R', wash: 0.1, hem: { amp: 0.012, waves: 2 } },
      { L: [[0.55, 0.36], [0.66, 0.42], [0.78, 0.5], [0.88, 0.6]], R: [[0.56, 0.28], [0.7, 0.26], [0.86, 0.32], [0.96, 0.44]], folds: 7, shade: 'R', wash: 0.1, hem: { amp: 0.012, waves: 2 } },
      { L: [[0.44, 0.28], [0.42, 0.37], [0.42, 0.45], [0.43, 0.52]], R: [[0.56, 0.28], [0.58, 0.37], [0.58, 0.45], [0.57, 0.52]], folds: 5, wash: 0.05, ew: 3 },
      // pastga torayib, dumdek egilgan etak (havoda suzadi)
      { L: [[0.43, 0.5], [0.36, 0.7], [0.36, 0.9], [0.46, 1.08]], R: [[0.5, 0.52], [0.5, 0.72], [0.52, 0.92], [0.6, 1.12]], folds: 9, shade: 'L', wash: 0.08 },
      { L: [[0.5, 0.52], [0.5, 0.72], [0.54, 0.9], [0.62, 1.1]], R: [[0.57, 0.5], [0.66, 0.7], [0.7, 0.9], [0.7, 1.06]], folds: 9, shade: 'R', wash: 0.08 },
      { L: [[0.46, 1.06], [0.52, 1.16], [0.66, 1.22], [0.8, 1.2]], R: [[0.62, 1.1], [0.66, 1.14], [0.72, 1.16], [0.8, 1.2]], folds: 5, shade: 'L', wash: 0.09 },
      { L: [[0.42, 0.48], [0.46, 0.5], [0.54, 0.5], [0.58, 0.48]], R: [[0.42, 0.53], [0.46, 0.55], [0.54, 0.55], [0.58, 0.53]], folds: 2, wash: 0.16, ew: 3 },
    ],
    collar: [[[0.44, 0.28], [0.46, 0.32], [0.49, 0.37], [0.52, 0.42]], [[0.56, 0.28], [0.54, 0.32], [0.51, 0.36], [0.5, 0.39]]],
    ribbons: [
      { from: [0.44, 0.29], path: [[0.44, 0.29], [0.3, 0.08], [0.0, 0.12], [0.06, 0.34], [0.1, 0.56], [-0.04, 0.72], [0.1, 0.9]], w: 0.03, seed: 9 },
      { from: [0.56, 0.29], path: [[0.56, 0.29], [0.72, 0.06], [1.0, 0.14], [0.94, 0.36], [0.9, 0.58], [1.04, 0.74], [0.9, 0.94]], w: 0.03, seed: 10 },
      { from: [0.55, 0.52], path: [[0.55, 0.52], [0.76, 0.66], [0.84, 0.86], [0.76, 1.0], [0.68, 1.14], [0.9, 1.26], [0.98, 1.4]], w: 0.02, seed: 11 },
      { from: [0.45, 0.52], path: [[0.45, 0.52], [0.26, 0.7], [0.2, 0.9], [0.3, 1.04], [0.4, 1.18], [0.2, 1.3], [0.08, 1.4]], w: 0.02, seed: 13 },
    ],
  },
};

/* ---------- logo rasmlari ---------- */
const logoCache = new Map();
function loadLogo(url) {
  if (logoCache.has(url)) return logoCache.get(url);
  const p = fetch(url).then(r => r.text()).then(svg => {
    // currentColor -> qora; o'lchamni kattalashtiramiz
    svg = svg.replace(/currentColor/g, '#111').replace(/height="1em"/, 'height="256"').replace(/width="1em"/, 'width="256"');
    return new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
  });
  logoCache.set(url, p);
  return p;
}
function tinted(img, size, color) {
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d');
  x.drawImage(img, 0, 0, size, size);
  if (color) { x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, size, size); }
  return c;
}
function hexRGB(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }

/* =====================================================================
   Figura
   ===================================================================== */
export class InkFigure {
  constructor(canvas, { pose = 'stand', seed = 1, color = '#D97757', logo, mono = false, mirror = false }) {
    this.cv = canvas; this.ctx = canvas.getContext('2d');
    this.pose = POSES[pose] || POSES.stand; this.seed = seed; this.color = color; this.rgb = hexRGB(color);
    this.mirror = mirror; this.mono = mono;
    this.h = 0; this.ht = 0; this.t = Math.random() * 10; this.visible = false;
    this.body = document.createElement('canvas');
    this.logoInk = null; this.logoCol = null;
    this.ribbonNoise = this.pose.ribbons.map((rb, i) => noise1(seed * 31 + i * 7));
    loadLogo(logo).then(img => { this.img = img; this.makeLogos(); this.draw(); }).catch(() => {});
    this.resize();
  }

  resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = this.cv.clientWidth || 300, h = this.cv.clientHeight || 420;
    this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(h * dpr);
    this.W = this.cv.width; this.H = this.cv.height;
    // figura maydoni: kenglik bo'yicha, 1.42 nisbat
    this.k = Math.min(this.W, this.H / 1.42) * 0.96;
    this.ox = (this.W - this.k) / 2; this.oy = (this.H - this.k * 1.42) / 2 + this.k * 0.02;
    this.renderBody();
    this.makeLogos();
    this.draw();
  }

  S = p => { const x = this.mirror ? 1 - p[0] : p[0]; return [this.ox + x * this.k, this.oy + p[1] * this.k]; };

  renderBody() {
    const b = this.body; b.width = this.W; b.height = this.H;
    const ctx = b.getContext('2d'), r = rng(this.seed * 977 + 13), S = this.S; S.k = this.k;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    this.pose.panels.forEach(P => panel(ctx, S, P, r));
    // yoqa
    this.pose.collar.forEach(c => brush(ctx, poly(c.map(S), 30), { w: 4.5 * this.k / 360 * 1.4, a: 0.95, bristles: 8, dry: 0.3, r }));
    // ichki yoqa (oq bo'shliq atrofida quyuq siyoh)
    const n = this.S(this.pose.neck);
    ctx.save(); if ('filter' in ctx) ctx.filter = `blur(${2 * this.k / 360}px)`;
    ctx.fillStyle = 'rgba(22,19,17,.55)'; ctx.beginPath(); ctx.ellipse(n[0], n[1] + this.k * 0.012, this.k * 0.045, this.k * 0.016, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    // siyoh sachratqilari
    for (let i = 0; i < 26; i++) {
      const p = [r(), 0.3 + r() * 1.05]; const q = S(p);
      ctx.fillStyle = `rgba(22,19,17,${0.05 + r() * 0.18})`;
      ctx.beginPath(); ctx.arc(q[0], q[1], (0.4 + r() * 2.2) * this.k / 360, 0, Math.PI * 2); ctx.fill();
    }
  }

  makeLogos() {
    if (!this.img) return;
    const size = Math.round(this.pose.logo * this.k);
    this.logoSize = size;
    this.logoInk = tinted(this.img, size * 2, '#16130f');
    this.logoCol = tinted(this.img, size * 2, this.mono ? this.color : null);
  }

  ribbon(ctx, rb, i, colorMix) {
    const S = this.S, nz = this.ribbonNoise[i], t = this.t;
    const pts = poly(rb.path, 90);
    const nm = normals(pts);
    const k = this.k;
    const edge1 = [], edge2 = [];
    pts.forEach((p, j) => {
      const s = j / (pts.length - 1);
      const amp = 0.035 * Math.pow(s, 0.8);
      const off = (Math.sin(s * 9 - t * 1.6 + rb.seed) * 0.6 + nz(s * 4 + t * 0.35) * 1.2) * amp;
      const q = [p[0] + nm[j][0] * off, p[1] + nm[j][1] * off];
      const twist = Math.cos(s * 7.5 - t * 1.1 + rb.seed * 2);
      const wid = rb.w * 1.9 * Math.sin(Math.PI * Math.min(1, s * 1.15 + 0.05)) * (0.25 + 0.75 * Math.abs(twist));
      const a = S([q[0] + nm[j][0] * wid / 2, q[1] + nm[j][1] * wid / 2]);
      const b = S([q[0] - nm[j][0] * wid / 2, q[1] - nm[j][1] * wid / 2]);
      edge1.push(a); edge2.push(b);
    });
    const c = colorMix;
    // ichki yuvilish
    ctx.beginPath(); edge1.forEach((p, j) => (j ? ctx.lineTo(...p) : ctx.moveTo(...p))); for (let j = edge2.length - 1; j >= 0; j--) ctx.lineTo(...edge2[j]); ctx.closePath();
    ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${0.07 + this.h * 0.1})`; ctx.fill();
    // chekka chiziqlar — mo'yqalam bosimi bilan
    [edge1, edge2].forEach((E, e) => {
      for (let j = 1; j < E.length; j++) {
        const s = j / (E.length - 1);
        ctx.beginPath(); ctx.moveTo(...E[j - 1]); ctx.lineTo(...E[j]);
        ctx.lineWidth = Math.max(0.6, (1.5 - e * 0.4) * k / 360 * (0.6 + Math.sin(Math.PI * s) * 0.9));
        ctx.strokeStyle = `rgba(${c[0]},${c[1]},${c[2]},${(0.75 - s * 0.35)})`;
        ctx.stroke();
      }
    });
  }

  step(dt) {
    this.t += dt;
    this.h += (this.ht - this.h) * (1 - Math.pow(0.004, dt));
    this.draw();
  }

  draw() {
    const ctx = this.ctx, W = this.W, H = this.H, h = this.h;
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const lift = -h * this.k * 0.012 + Math.sin(this.t * 0.8) * this.k * 0.004;
    ctx.save(); ctx.translate(0, lift);
    const mix = [Math.round(lerp(INK[0], this.rgb[0], h * 0.85)), Math.round(lerp(INK[1], this.rgb[1], h * 0.85)), Math.round(lerp(INK[2], this.rgb[2], h * 0.85))];
    this.pose.ribbons.forEach((rb, i) => { if (rb.from[1] < 0.5) return; this.ribbon(ctx, rb, i, i % 2 ? mix : INK); });
    ctx.drawImage(this.body, 0, 0);
    this.pose.ribbons.forEach((rb, i) => { if (rb.from[1] >= 0.5) return; this.ribbon(ctx, rb, i, i % 2 ? INK : mix); });
    // bosh — logo
    if (this.logoInk) {
      const hp = this.S(this.pose.head), s = this.logoSize * (1 + h * 0.06);
      const bob = Math.sin(this.t * 1.1) * this.k * 0.006;
      // rang nuri
      if (h > 0.01) {
        const g = ctx.createRadialGradient(hp[0], hp[1] + bob, 0, hp[0], hp[1] + bob, s * 1.3);
        g.addColorStop(0, `rgba(${this.rgb[0]},${this.rgb[1]},${this.rgb[2]},${0.22 * h})`); g.addColorStop(1, `rgba(${this.rgb[0]},${this.rgb[1]},${this.rgb[2]},0)`);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hp[0], hp[1] + bob, s * 1.3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.save(); ctx.translate(hp[0], hp[1] + bob); ctx.rotate(Math.sin(this.t * 0.5) * 0.04 + h * 0.08);
      ctx.globalAlpha = 1 - h; ctx.drawImage(this.logoInk, -s / 2, -s / 2, s, s);
      ctx.globalAlpha = h; ctx.drawImage(this.logoCol, -s / 2, -s / 2, s, s);
      ctx.restore();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }
}
