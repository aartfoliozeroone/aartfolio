// Har qanday blok ustiga kelganda: xitoy mo'yqalamida chizilgan shu-rang chiziq.
// Kichik elementlar (tugma, havola) — ostidan cho'tka izi; katta bloklar — 「 」 burchak qavslari.
const NS = 'http://www.w3.org/2000/svg';
const SMALL = '.nav a, .ct-links a, .menu-list a, .ft a, .btn';
const BIG = '.plan, .step, .ab-nums>div, .fig, [data-brush]';
const SEL = SMALL + ', ' + BIG;
let uid = 0;

function polyLen(p) { let L = 0; for (let i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return L; }
function densify(pts, step = 2) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / step));
    for (let k = 0; k < n; k++) out.push([x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n]);
  }
  out.push(pts[pts.length - 1]);
  return out;
}
function smooth(p, r = 4) {
  return p.map((_, i) => {
    let x = 0, y = 0, n = 0;
    for (let k = -r; k <= r; k++) { const q = p[Math.max(0, Math.min(p.length - 1, i + k))]; x += q[0]; y += q[1]; n++; }
    return [x / n, y / n];
  });
}
// markaziy chiziq bo'ylab qalinligi o'zgaruvchan shakl (bosim: boshida og'ir, oxirida ingichka dum)
function tapered(center, W, seed) {
  const n = center.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const a = center[Math.max(0, i - 1)], b = center[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const press = Math.min(1, t / 0.08) * (t < 0.55 ? 1 : Math.pow(1 - (t - 0.55) / 0.45, 0.8));
    const wob = 1 + 0.18 * Math.sin(t * 17 + seed) + 0.1 * Math.sin(t * 41 + seed * 2);
    const w = Math.max(0.35, W * (0.28 + 0.72 * press) * wob) / 2;
    L.push([center[i][0] - dy * w, center[i][1] + dx * w]);
    R.push([center[i][0] + dy * w, center[i][1] - dx * w]);
  }
  const f = p => p[0].toFixed(1) + ' ' + p[1].toFixed(1);
  return 'M' + L.map(f).join('L') + 'L' + R.reverse().map(f).join('L') + 'Z';
}

export function initBrushFx({ sound } = {}) {
  if (!matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'bfx'); svg.setAttribute('aria-hidden', 'true');
  document.body.appendChild(svg);
  const active = new Map();

  function stroke(g, defs, center, W, delay, dur) {
    const id = 'bfm' + (++uid), seed = Math.random() * 6;
    const pts = smooth(densify(center), 3);
    const len = polyLen(pts);
    const mask = document.createElementNS(NS, 'mask');
    mask.setAttribute('id', id); mask.setAttribute('maskUnits', 'userSpaceOnUse');
    mask.setAttribute('x', '-4000'); mask.setAttribute('y', '-4000'); mask.setAttribute('width', '8000'); mask.setAttribute('height', '8000');
    const mp = document.createElementNS(NS, 'path');
    mp.setAttribute('d', 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L'));
    mp.setAttribute('fill', 'none'); mp.setAttribute('stroke', '#fff'); mp.setAttribute('stroke-width', String(W * 2.6 + 8));
    mp.setAttribute('stroke-linecap', 'round');
    mp.style.strokeDasharray = len + 8 + ' ' + (len + 8);
    mp.style.strokeDashoffset = String(len + 8);
    mp.style.transition = RM ? 'none' : `stroke-dashoffset ${dur}s cubic-bezier(.55,.05,.2,1) ${delay}s`;
    mask.appendChild(mp); defs.appendChild(mask);
    const body = document.createElementNS(NS, 'path');
    body.setAttribute('d', tapered(pts, W, seed)); body.setAttribute('mask', `url(#${id})`);
    body.setAttribute('class', 'bfx-ink');
    g.appendChild(body);
    // qurigan cho'tka tolalari — ingichka ikkinchi iz
    const dry = document.createElementNS(NS, 'path');
    const off = pts.map((p, i) => { const t = i / (pts.length - 1); return [p[0] + Math.sin(t * 9 + seed) * W * 0.5, p[1] + Math.cos(t * 7 + seed) * W * 0.5]; });
    dry.setAttribute('d', tapered(off, W * 0.35, seed + 1)); dry.setAttribute('mask', `url(#${id})`);
    dry.setAttribute('class', 'bfx-ink dry');
    g.appendChild(dry);
    requestAnimationFrame(() => requestAnimationFrame(() => { mp.style.strokeDashoffset = '0'; }));
  }

  function draw(el) {
    const r = el.getBoundingClientRect();
    if (el.matches('.btn')) { if (sound) sound.brush(); return; } // tugma o'zi siyohda qayta bo'yaladi
    if (r.width < 8 || r.height < 8 || r.bottom < 0 || r.top > innerHeight) return;
    const big = el.matches(BIG) && r.height > 70;
    const g = document.createElementNS(NS, 'g'), defs = document.createElementNS(NS, 'defs');
    g.appendChild(defs); svg.appendChild(g);
    const { width: w, height: h } = r;
    if (big) {
      const ax = Math.min(150, w * 0.32), ay = Math.min(120, h * 0.34), o = 10, W = Math.max(5, Math.min(9, Math.min(w, h) / 40));
      stroke(g, defs, [[-o, ay], [-o, -o], [ax, -o + 1.5]], W, 0, 0.42);
      stroke(g, defs, [[w + o, h - ay], [w + o, h + o], [w - ax, h + o - 1.5]], W, 0.12, 0.42);
    } else {
      const y = h + 6, W = Math.max(4, Math.min(7, h / 7));
      stroke(g, defs, [[-6, y + 1.5], [w * 0.35, y + 3], [w * 0.7, y - 0.5], [w + 8, y - 2.5]], W, 0, 0.34);
    }
    const a = { g, el };
    active.set(el, a);
    place(a);
    if (sound) sound.brush();
    if (active.size > 6) { const [k, v] = active.entries().next().value; release(k, v); }
  }
  function release(el, a) {
    active.delete(el);
    a.g.classList.add('out');
    setTimeout(() => a.g.remove(), 650);
  }
  function place(a) {
    const r = a.el.getBoundingClientRect();
    a.g.setAttribute('transform', `translate(${r.left.toFixed(1)} ${r.top.toFixed(1)})`);
  }
  document.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse') return;
    const el = e.target.closest(SEL);
    if (!el || (e.relatedTarget && el.contains(e.relatedTarget)) || active.has(el)) return;
    draw(el);
  });
  document.addEventListener('pointerout', e => {
    const el = e.target.closest(SEL);
    if (!el || (e.relatedTarget && el.contains(e.relatedTarget))) return;
    const a = active.get(el); if (a) release(el, a);
  });
  (function loop() { active.forEach(place); requestAnimationFrame(loop); })();
}
export const BRUSH_SEL = SEL;
