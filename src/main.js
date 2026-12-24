/* =====================================================================
   ARTFOLIO v10 · bambuk va siyoh — asosiy skript
   ===================================================================== */
import Lenis from 'lenis';
import { sound } from './sound.js';
import { createInk } from './inkreveal.js';
import { initBrushFx, BRUSH_SEL } from './brushfx.js';
import { PROFILE, WORKS, AIS, I18N, SITE_URL } from './data.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
// gʻ, oʻ: katta sarlavhada belgi harfga yaqin tursin
const tx = s => esc(s).replace(/ʻ/g, '<span class="ap">ʻ</span>');
const PROC_K = ['想', '生', '剪'];
const twoLine = s => { const [a, b] = String(s || '').split('|'); return b == null ? tx(a) : `<span class="l1">${tx(a)}</span><span class="l2">${tx(b)}</span>`; };

/* ---------------- til ---------------- */
const LANGS = ['uz', 'en', 'ru'];
const qLang = new URLSearchParams(location.search).get('lang');
let lang = LANGS.includes(qLang) ? qLang : LANGS.includes(store.get('af8-lang')) ? store.get('af8-lang') : 'uz';
const T = () => I18N[lang];
const tr = o => (o == null ? '' : typeof o === 'string' ? o : o[lang] || o.uz || o.en || '');

/* ---------------- silliq skroll ---------------- */
const lenis = reduce ? null : new Lenis({ autoRaf: false, lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.95, touchMultiplier: 1.4 });
if (lenis) lenis.stop();
const scrollTop = () => (lenis ? lenis.scroll : scrollY);
function goTo(target, opts = {}) {
  if (lenis) lenis.scrollTo(target, { duration: 1.8, easing: t => 1 - Math.pow(1 - t, 4), ...opts });
  else {
    const y = typeof target === 'number' ? target : target.getBoundingClientRect().top + scrollY + (opts.offset || 0);
    scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  }
}

/* ---------------- ovoz ---------------- */
sound.volume = clamp(+(store.get('af8-vol') ?? 70) / 100, 0, 1);
const snd = $('#snd'), sndBtn = $('#sndBtn'), sndVol = $('#sndVol');
function paintSound() {
  snd.classList.toggle('is-on', sound.on);
  sndBtn.setAttribute('aria-pressed', sound.on);
  sndBtn.setAttribute('aria-label', sound.on ? T().soundOn : T().soundOff);
  const v = Math.round(sound.volume * 100);
  sndVol.value = v; sndVol.style.setProperty('--v', v + '%');
  sndVol.setAttribute('aria-valuetext', v + '%');
}
sound.listeners.add(paintSound);
sndBtn.addEventListener('click', () => { sound.setOn(!sound.on); store.set('af8-snd', sound.on ? '1' : '0'); if (sound.on) sound.click(); });
sndVol.addEventListener('input', () => {
  const v = +sndVol.value / 100; sound.setVolume(v); store.set('af8-vol', String(Math.round(v * 100)));
  if (!sound.on && v > 0) { sound.setOn(true); store.set('af8-snd', '1'); }
});
sndVol.addEventListener('change', () => sound.tick());
snd.addEventListener('click', e => { if (!fine) snd.classList.toggle('expand', !!e.target.closest('.snd-btn') ? snd.classList.contains('expand') : true); });
addEventListener('keydown', e => { if (e.key.toLowerCase() === 'm' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName) && !e.metaKey && !e.ctrlKey) sndBtn.click(); });
document.addEventListener('visibilitychange', () => sound.suspend(document.hidden));
// interfeys effektlari
document.addEventListener('pointerover', e => {
  if (e.pointerType !== 'mouse') return;
  const el = e.target.closest('a,button,.fig,.fold,[role=button]');
  if (el && !el.contains(e.relatedTarget) && !el.matches(BRUSH_SEL)) sound.hover();
});
document.addEventListener('click', e => { if (e.target.closest('a,button') && !e.target.closest('#sndBtn,.ld-btn,.fig')) sound.click(); });

/* ---------------- toast ---------------- */
let toastT;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }

/* =====================================================================
   0. KIRISH
   ===================================================================== */
const loader = $('#loader');
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
let loadP = 0, loadReady = false, drawP = -0.04, ink = null, inkState = 0, split = -1, ldReady = false, ldLast = performance.now();
function loadingDone() { loadReady = true; }
Promise.all([
  document.fonts ? document.fonts.ready : Promise.resolve(),
  new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = innerWidth < 900 ? 'assets/img/panda-ink-s.webp' : 'assets/img/panda-ink.webp'; }),
  new Promise(r => setTimeout(r, 1600)),
]).then(loadingDone);
setTimeout(loadingDone, 6000);
// siyoh rasm: enso -> qilichboz -> qilich -> tomchilar -> muhr
const inkLayout = (w, h) => { const iw = Math.min(w * 0.92 / 0.72, h * 0.78 * 1.5), ih = iw / 1.5; return [(w - iw) / 2, h * 0.47 - ih / 2, iw, ih]; };
const inkCut = (w, h) => { const k = 0.23, cy = h * 0.49; return [w * 1.04, cy + w * 0.54 * k, -w * 0.04, cy - w * 0.54 * k]; };
createInk($('#ldCv'), {
  img: innerWidth < 900 ? 'assets/img/ink-sword-s.webp' : 'assets/img/ink-sword.webp', tmap: 'assets/img/ink-sword-t.png',
  paper: [0.89, 0.914, 0.886], imgPaper: [0.98, 0.976, 0.961], layout: inkLayout, cut: inkCut,
}).then(k => { if (inkState) return; ink = k; inkState = 1; loader.classList.add('gl'); addEventListener('resize', () => { ink.resize(); ink.lp = NaN; }); })
  .catch(e => { console.warn('ink', e); inkState = 2; loader.classList.add('nogl'); });
// rasmni chizayotgan mo'yqalam: siyoh paydo bo'layotgan nuqtaga ergashadi
const SWORD_PATH = [[0.5,0.1],[0.2,0.233],[0.186,0.278],[0.182,0.307],[0.176,0.381],[0.18,0.431],[0.195,0.503],[0.207,0.545],[0.229,0.606],[0.251,0.656],[0.274,0.695],[0.301,0.729],[0.331,0.762],[0.37,0.8],[0.395,0.824],[0.435,0.861],[0.473,0.88],[0.535,0.887],[0.572,0.88],[0.624,0.854],[0.669,0.815],[0.718,0.761],[0.744,0.715],[0.763,0.675],[0.807,0.57],[0.81,0.552],[0.792,0.384],[0.782,0.332],[0.752,0.276],[0.704,0.208],[0.66,0.179],[0.618,0.132],[0.565,0.088],[0.521,0.075],[0.487,0.072],[0.419,0.079],[0.386,0.09],[0.444,0.191],[0.467,0.23],[0.494,0.265],[0.488,0.282],[0.551,0.321],[0.58,0.331],[0.573,0.32],[0.573,0.32],[0.573,0.327],[0.571,0.353],[0.568,0.371],[0.564,0.389],[0.556,0.398],[0.544,0.398],[0.555,0.412],[0.569,0.428],[0.572,0.454],[0.565,0.467],[0.548,0.475],[0.53,0.476],[0.506,0.483],[0.501,0.495],[0.511,0.524],[0.525,0.554],[0.535,0.576],[0.528,0.569],[0.501,0.554],[0.445,0.538],[0.42,0.54],[0.43,0.568],[0.443,0.596],[0.466,0.648],[0.486,0.699],[0.49,0.736],[0.49,0.768],[0.494,0.785],[0.483,0.783],[0.481,0.803],[0.481,0.818],[0.484,0.825],[0.479,0.814],[0.477,0.814],[0.433,0.37],[0.403,0.265],[0.392,0.261],[0.334,0.244],[0.303,0.234],[0.251,0.214],[0.221,0.204],[0.318,0.323],[0.342,0.37],[0.46,0.469],[0.546,0.547],[0.595,0.59],[0.599,0.593]];
const ldBrush = $('#ldBrush');
const lb = { x: 0, y: 0, a: 0, on: 0 };
function moveLdBrush(dt) {
  const w = innerWidth, h = innerHeight, [x, y, iw, ih] = inkLayout(w, h);
  const f = clamp(drawP, 0, 0.9) * 100, i = Math.min(SWORD_PATH.length - 2, Math.floor(f)), k = f - i;
  const a = SWORD_PATH[i], b = SWORD_PATH[i + 1];
  const tx0 = x + lerp(a[0], b[0], k) * iw, ty0 = y + lerp(a[1], b[1], k) * ih;
  const first = lb.on === 0 && lb.x === 0, e = first ? 1 : 1 - Math.pow(0.00002, dt);
  const vx = (tx0 - lb.x) * e; lb.x += vx; lb.y += (ty0 - lb.y) * e;
  lb.a = lerp(lb.a, clamp(vx * 0.9, -16, 16), 0.12);
  const done = drawP > 0.9;
  lb.on = clamp(lb.on + dt * (done ? -2.2 : 2.5), 0, 1);
  const lift = done ? (1 - lb.on) * 90 : 0;
  ldBrush.style.opacity = lb.on.toFixed(3);
  ldBrush.style.transform = `translate3d(${lb.x.toFixed(1)}px,${(lb.y - lift - ldBrush.offsetHeight).toFixed(1)}px,0) rotate(${(lb.a - lift * 0.08).toFixed(2)}deg)`;
}
setTimeout(() => { if (!inkState) { inkState = 2; loader.classList.add('nogl'); } }, 7000);
(function loadTick(now) {
  now = now || performance.now();
  const dt = Math.min(0.05, (now - ldLast) / 1000); ldLast = now;
  const target = loadReady ? 100 : Math.min(90, loadP + 1.2);
  loadP += (target - loadP) * (loadReady ? 0.16 : 0.05);
  if (inkState) drawP = Math.min(loadReady ? 1.06 : 0.79, drawP + dt / (RM || inkState === 2 ? 0.6 : 3.4));
  const shown = Math.max(0, Math.min(loadP, drawP * 100, 100));
  if (!ldReady) $('#ldCount').textContent = Math.round(shown) + '%';
  if (ink && !RM && (drawP < 1 || lb.on > 0)) moveLdBrush(dt);
  if (ink && (drawP !== ink.lp || split !== ink.ls)) { ink.lp = drawP; ink.ls = split; ink.render(drawP, Math.max(0, split)); }
  if (!ldReady && loadReady && drawP >= 1) { ldReady = true; loader.classList.add('ready'); }
  if (split < 1) requestAnimationFrame(loadTick);
})();
let entered = false;
function enterSite() { document.body.classList.remove('is-loading'); document.body.classList.add('entered'); pandaT = 0; if (lenis) lenis.start(); }
loader.addEventListener('click', e => {
  const b = e.target.closest('[data-enter]'); if (!b || entered) return;
  entered = true; 
  const withSound = b.dataset.enter === 'sound';
  if (withSound) { sound.setOn(true); store.set('af8-snd', '1'); } else { store.set('af8-snd', '0'); paintSound(); }
  loader.classList.add('open');
  if (ink && !RM) {
    // qilich zarbasi qog'ozni kesadi, ikki bo'lak ajraladi
    sound.slash();
    const t0 = performance.now(); let torn = false;
    split = 0;
    (function cut(now) {
      split = Math.min(1, (now - t0) / 1500);
      if (!torn && split > 0.2) { torn = true; sound.tear(); enterSite(); }
      if (split < 1) requestAnimationFrame(cut);
      else { loader.classList.add('gone'); loader.setAttribute('aria-hidden', 'true'); }
    })(t0);
  } else {
    sound.slide();
    setTimeout(enterSite, 120);
    setTimeout(() => { loader.classList.add('gone'); loader.setAttribute('aria-hidden', 'true'); }, 1200);
    if (ink) { loader.style.transition = 'opacity .9s'; loader.style.opacity = '0'; }
  }
});
// fokus loader ichida


/* =====================================================================
   1. MUQOVA
   ===================================================================== */
const cover = $('#cover'), heroIn = $('#heroIn');
/* siyoh panda: chizilib chiqadi, ko'zi kursorga ergashadi (panda.js) */
let panda = null, pandaT = -1; // pandaT: kirgandan beri o'tgan vaqt
const aim = { x: 0, y: 0, at: -1e9, idle: 0 };
function pandaLayout(w, h) {
  if (w <= 900) { // telefon: panda tepada, matn pastda
    const S = Math.min(w * 1.14, h * 0.53), x = (w - S) / 2 - S * 0.01, y = Math.max(8, 74 - S * 0.115), B = S * 1.42;
    return { p: [x, y, S], b: [x + S * 0.505 - B * 0.455, y + S * 0.99 - B, B], fade: (y + S * 0.94) / h };
  }
  const S = Math.min(h * 1.04, w * 0.6), x = w - S * 0.95, y = h - S * 0.965, B = Math.min(S * 1.3, h * 1.2);
  return { p: [x, y, S], b: [x + S * 0.505 - B * 0.455, h * 0.985 - B, B], fade: 0.97 };
}
import('./panda.js').then(m => { const sm = innerWidth < 900 ? '-s' : ''; return m.createPanda($('#heroCv'), { img: `assets/img/panda-ink${sm}.webp`, map: 'assets/img/panda-ink-map.png', bamboo: `assets/img/bamboo-ink${sm}.webp`, layout: pandaLayout, calm: reduce }); })
  .then(p => { panda = p; addEventListener('resize', () => p.resize()); })
  .catch(e => { console.warn('panda', e); $('#heroBg').insertAdjacentHTML('beforeend', '<img class="hero-img" src="assets/img/panda-ink-still.webp" alt="">'); });
// telefonda: barmoq tekkan joyga qaraydi
['touchstart', 'touchmove'].forEach(n => addEventListener(n, e => { const t = e.touches[0]; if (t) { aim.x = t.clientX; aim.y = t.clientY; aim.at = performance.now(); } }, { passive: true }));
addEventListener('pointermove', e => { aim.x = e.clientX; aim.y = e.clientY; aim.at = performance.now(); }, { passive: true });
function drawPanda(now, dt, shift) {
  if (pandaT < 0) return;
  pandaT += dt;
  // kursor uzoq vaqt qimirlamasa panda o'zi atrofga qaraydi
  const wait = fine ? 7000 : 2600;
  if (now - aim.at > wait && now > aim.idle && !reduce) {
    const w = innerWidth, h = innerHeight, c = [[.5, .55], [.1, .5], [.3, .9], [.95, .25], [.72, .45], [.6, .1]][Math.floor(Math.random() * 6)];
    aim.x = c[0] * w; aim.y = c[1] * h; aim.idle = now + 1700 + Math.random() * 2300;
  }
  const p = reduce ? 1.1 : Math.min(1.1, pandaT / 3.6), b = reduce ? 1.1 : clamp((pandaT - 1.1) / 2.6, 0, 1.1);
  panda.render(now / 1000, p, b, [aim.x, aim.y + shift]);
}
/* =====================================================================
   2. MEN HAQIMDA
   ===================================================================== */
const abBig = $('#abBig'), abVid = $('#abVid');
function renderAbout() {
  const t = T();
  abBig.innerHTML = t.aboutBig.split(/\s+/).map(w => `<span class="w${t.aboutKey.some(h => w.toLowerCase().startsWith(h)) ? ' key' : ''}">${tx(w)}</span>`).join(' ');
  const years = new Date().getFullYear() - PROFILE.since;
  $('#abNums').innerHTML = [[WORKS.length, '+', t.nWorks], [years, '', t.nYears]]
    .map(([v, s, l]) => `<div><dt><span data-count="${v}">0</span>${s}</dt><dd>${esc(l)}</dd></div>`).join('');
  $('#abTools').innerHTML = `${esc(t.tools)} <b>${PROFILE.skills.map(esc).join(', ')}</b>`;
}
/* portret videosi: ko'ringanda o'ynaydi, ko'rinmasa to'xtaydi */
new IntersectionObserver(es => es.forEach(en => {
  if (en.isIntersecting) { if (!abVid.src) abVid.src = innerWidth < 700 ? 'media/portrait-s.mp4' : 'media/portrait.mp4'; if (!reduce) abVid.play().catch(() => {}); }
  else abVid.pause();
}), { rootMargin: '30% 0px' }).observe($('#abMe'));

/* =====================================================================
   3. AI USTOZLAR
   ===================================================================== */
const aiSec = $('#ai'), aiTrack = $('#aiTrack'), aiLand = $('#aiLand');
function aiUrl(a) {
  const q = encodeURIComponent(T().askPrompt.replace('{url}', SITE_URL));
  return a.url(q);
}
function askLabel(a) {
  const n = a.name;
  if (lang === 'uz') return a.ask ? `${n}ʼdan soʻrash` : `${n}ʼni ochish`;
  if (lang === 'ru') return a.ask ? `Спросить ${n}` : `Открыть ${n}`;
  return a.ask ? `Ask ${n}` : `Open ${n}`;
}
function buildAI() {
  aiTrack.innerHTML = AIS.map((a, i) => {
    const [hx, hy, hs] = a.head, logo = esc(a.logo);
    const col = a.mono ? `<span class="hd-col hd-mask" style="background:${a.color};-webkit-mask-image:url(${logo});mask-image:url(${logo})"></span>` : `<img class="hd-col" src="${logo}" alt="">`;
    return `
    <a class="fig" href="${esc(aiUrl(a))}" target="_blank" rel="noopener" data-ai="${a.id}" style="--c:${a.color}" aria-label="${esc(askLabel(a))}">
      <div class="fig-art"><div class="fig-stage">
        <img class="fig-body" src="${esc(a.img)}" alt="" decoding="async">
        <span class="fig-head" style="left:${hx * 100}%;top:${hy * 100}%;width:${hs * 100}%" aria-hidden="true">
          <span class="hd-wash"></span>
          <span class="hd-ink hd-mask" style="-webkit-mask-image:url(${logo});mask-image:url(${logo})"></span>${col}
        </span>
      </div></div>
      <span class="fig-ask btn sm" aria-hidden="true"><span>${esc(askLabel(a))}</span></span>
      <span class="fig-cap">${esc(a.name)}</span>
    </a>`;
  }).join('');
  $$('.fig', aiTrack).forEach((el, i) => {
    el.addEventListener('pointerenter', () => { sound.brush(); sound.chime(); });
    el.addEventListener('click', () => sound.bell(69 + i * 2, 0.08));
  });
  layoutAI();
}
let aiDist = 0;
function layoutAI() {
  aiDist = Math.max(0, aiTrack.scrollWidth - innerWidth + innerWidth * 0.04);
  aiSec.style.setProperty('--h', (aiDist + innerHeight * 1.25) + 'px');
  $$('.fig-art', aiTrack).forEach(art => {
    const W = art.clientWidth, H = art.clientHeight, st = art.firstElementChild;
    let h = H, w = h * 2 / 3; if (w > W) { w = W; h = w * 1.5; }
    st.style.width = w + 'px'; st.style.height = h + 'px';
  });
}

/* =====================================================================
   4. ISHLAR — darvoza va tuynuk
   ===================================================================== */
const works = $('#works'), wkGate = $('#wkGate'), wkGateText = $('.wk-gate-text'), gtCol = $('.gt-col'), wkHud = $('#wkHud');
let tunnel = null, tunnelLoading = false, tunnelFail = false;
const WSPAN = 48; // har bir ish uchun vh
const DV_VH = 260; // darvozalardan o'tish uchun vh
function worksHeight() { return (tunnelFail ? 100 : WORKS.length * WSPAN + 190) + DV_VH + 'vh'; }
function showWorksList() {
  tunnelFail = true;
  $('#tunnel').hidden = true;
  const list = $('#wkList'); list.hidden = false;
  list.innerHTML = `<p style="grid-column:1/-1;margin:0">${esc(T().noWebgl)}</p>` + WORKS.map((w, i) => `<button data-open="${i}"><img src="${esc(w.poster)}" alt="" loading="lazy"><span>${esc(tr(w.t))}</span></button>`).join('');
  works.style.setProperty('--h', worksHeight()); measure();
}
$('#wkList').addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) openPlayer(+b.dataset.open); });
async function loadTunnel() {
  if (tunnel || tunnelLoading || tunnelFail) return;
  tunnelLoading = true;
  try {
    const mod = await import('./tunnel.js');
    if (!mod.webglOK()) throw new Error('webgl');
    tunnel = mod.createTunnel({
      canvas: $('#tunnel'), works: WORKS,
      onFocus: i => setHud(i), onHover: i => { setCursorLabel(i >= 0 ? T().watch : ''); if (i >= 0) sound.hover(); }, onOpen: i => openPlayer(i),
      onDiveReady: () => works.classList.add('gl-ready'),
    });
    tunnel.jump(worksP, diveP);
    if (worksVisible) tunnel.setActive(true);
  } catch (e) { console.warn('tunnel', e); showWorksList(); }
  tunnelLoading = false;
}
let hudIdx = -1;
function setHud(i) {
  hudIdx = i;
  if (i < 0) return;
  const w = WORKS[i];
  $('#hudNo').innerHTML = `<span>${i + 1} / ${WORKS.length}</span><span>${w.dur} ${esc(T().sec)}</span>`;
  $('#hudT').innerHTML = `<span>${tx(tr(w.t))}</span>`;
  sound.tick();
}
$('#hudWatch').addEventListener('click', () => { if (hudIdx >= 0) openPlayer(hudIdx); });
let worksVisible = false, worksP = 0, diveP = 0;
new IntersectionObserver(es => es.forEach(en => {
  worksVisible = en.isIntersecting;
  if (en.isIntersecting) { loadTunnel(); setTimeout(() => wkGateText.classList.add('gt-in'), 350); }
  if (tunnel) tunnel.setActive(en.isIntersecting);
}), { rootMargin: '60% 0px 60% 0px' }).observe(works);
// erta yuklash
setTimeout(() => { if ('requestIdleCallback' in window) requestIdleCallback(loadTunnel, { timeout: 4000 }); else loadTunnel(); }, 2500);

/* 4a. Darvoza va yo'lak endi WebGL ichida (dive.js). DOM'da faqat zaxira surat
   va matn qoladi: WebGL tayyor bo'lgach surat yashiriladi. */
let dvGate = 0; // 0: darvoza oldida, 1: darvozadan o'tdik, 2: portalda
function diveSounds(dp) {
  const st = dp < 0.28 ? 0 : dp < 0.97 ? 1 : 2;
  if (st > dvGate) { if (st === 1) sound.gate(); else { sound.gate(); sound.whoosh(true); } }
  dvGate = st;
}

/* =====================================================================
   5–7. XIZMATLAR, YO'L, PAKETLAR, ALOQA
   ===================================================================== */
const folds = $('#folds'), svSec = $('#services');
let fold = -1;
function renderServices() {
  const t = T();
  folds.innerHTML = t.services.map(([title, desc, wid], i) => {
    const w = WORKS.find(x => x.id === wid) || WORKS[i];
    return `<button class="fold" data-f="${i}" aria-expanded="false"><img src="${esc(w.poster)}" alt="" loading="lazy">
      <span class="fold-v" aria-hidden="true">${tx(title)}</span><span class="fold-b"><b>${tx(title)}</b><span>${esc(desc)}</span></span></button>`;
  }).join('');
  const f = Math.max(0, fold); fold = -1; setFold(f, true);
  $('#wayRow').innerHTML = '<i class="way-line" id="wayLine" aria-hidden="true"></i>' + t.proc.map(([h, p], i) => `<div class="step"><span class="step-k" lang="zh" aria-hidden="true">${PROC_K[i]}</span><h4>${tx(h)}</h4><p>${esc(p)}</p></div>`).join('');
}
function setFold(i, quiet) {
  if (i === fold) return; fold = i;
  [...folds.children].forEach((el, k) => el.setAttribute('aria-expanded', k === i));
  if (!quiet) sound.fold();
}
// panelni bosganda sahifa o'sha panelga suriladi
folds.addEventListener('click', e => {
  const b = e.target.closest('.fold'); if (!b) return;
  const i = +b.dataset.f, g = geo.services; if (!g) return;
  goTo(g.top + (g.h - innerHeight) * ((i + 0.5) / folds.children.length), { duration: 1 });
});
function renderPlans() {
  const t = T(), tg = 'https://t.me/' + PROFILE.telegram;
  $('#planGrid').innerHTML = t.plans.map(([lab, title, list], i) => `
    <article class="plan rv${i === 1 ? ' feat' : ''}"><i aria-hidden="true"></i>
      <span class="plan-lab">${esc(lab)}</span>
      <h3 class="plan-t">${tx(title)}</h3>
      <ul>${list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <p class="plan-pr"><b>${esc(t.price)}</b>${esc(t.priceSm)}</p>
      <a class="btn${i === 1 ? ' light' : ''}" href="${tg}" target="_blank" rel="noopener"><span>${esc(t.choose)}</span></a>
    </article>`).join('');
}
function contactLinks() {
  const P = PROFILE;
  return [
    ['Telegram', '@' + P.telegram, 'https://t.me/' + P.telegram],
    ['Instagram', '@' + P.instagram, 'https://instagram.com/' + P.instagram],
    [T().phone, P.phones[0], 'tel:' + P.phones[0].replace(/[^\d+]/g, '')],
    ['Email', P.email, 'mailto:' + P.email],
  ];
}
const NAV_IDS = ['about', 'ai', 'works', 'services', 'plans'];
function renderContact() {
  $('#ctLinks').innerHTML = contactLinks().map(([k, v, h]) => `<li><a href="${esc(h)}"${/^https/.test(h) ? ' target="_blank" rel="noopener"' : ''}><small>${esc(k)}</small>${esc(v)}</a></li>`).join('');
  $('#nav').innerHTML = NAV_IDS.map((id, i) => `<a href="#${id}" data-n="${i + 1}">${esc(T().nav[i])}</a>`).join('');
  $('#menuContacts').innerHTML = contactLinks().map(([k, v, h]) => `<a href="${esc(h)}"${/^https/.test(h) ? ' target="_blank" rel="noopener"' : ''}>${esc(v)}</a>`).join('');
  $('#ftCopy').textContent = `© ${new Date().getFullYear()} ${T().name}`;
  $('#orderIn').placeholder = T().ftPh;
}
$('#order').addEventListener('submit', async e => {
  e.preventDefault();
  const inp = $('#orderIn'), st = $('#orderSt'), v = inp.value.trim();
  if (!v) { inp.focus(); return; }
  let ok = false; try { await navigator.clipboard.writeText(`${v}\n\n— ARTFOLIO`); ok = true; } catch (err) {}
  st.innerHTML = `${esc(ok ? T().ftCopied : T().ftCopyFail)} <a href="https://t.me/${esc(PROFILE.telegram)}" target="_blank" rel="noopener">${esc(T().ftOpen)} →</a>`;
  sound.bell(74, 0.08);
});

/* =====================================================================
   MENYU, BOB KO'RSATKICHI
   ===================================================================== */
const menu = $('#menu'), menuBtn = $('#menuBtn');
const CH_IDS = ['cover', 'about', 'ai', 'works', 'services', 'plans', 'contact'];
function renderMenu() {
  $('#menuList').innerHTML = CH_IDS.map((id, i) => `<li><a href="#${id}">${esc(T().ch[i])}</a></li>`).join('');
}
function toggleMenu(on) {
  menu.classList.toggle('open', on); menu.setAttribute('aria-hidden', !on); menuBtn.setAttribute('aria-expanded', on);
  if (lenis) on ? lenis.stop() : lenis.start();
  sound.whoosh(on);
}
menuBtn.addEventListener('click', () => toggleMenu(!menu.classList.contains('open')));
let curCh = -1;
function setChapter(i) {
  if (i === curCh) return; if (curCh >= 0) sound.chapter(i); curCh = i;
  $$('#nav a').forEach(a => a.classList.toggle('on', +a.dataset.n === i));
}
let chObs;

/* =====================================================================
   PLEYER
   ===================================================================== */
const player = $('#player'), plV = $('#plV');
let lastFocus = null, ducked = false;
/* Katta video manbai: YouTube / Vimeo havolasi bo'lsa — embed, aks holda to'g'ridan-to'g'ri fayl */
function embedFor(url) {
  if (!url) return null;
  let m = url.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/);
  if (m) return `https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1&rel=0&modestbranding=1&playsinline=1&color=white`;
  m = url.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+))?/);
  if (m) return `https://player.vimeo.com/video/${m[1]}?autoplay=1&title=0&byline=0&portrait=0&dnt=1${m[2] ? '&h=' + m[2] : ''}`;
  return null;
}
const plFrame = $('#plFrame');
let plFallback = '';
function openPlayer(i) {
  const w = WORKS[i]; if (!w) return;
  lastFocus = document.activeElement;
  $('#plT').textContent = tr(w.t);
  const emb = embedFor(w.full);
  plFrame.hidden = !emb; plV.hidden = !!emb;
  if (emb) plFrame.src = emb;
  else { plV.poster = w.poster; plFallback = w.full ? w.video : ''; plV.src = w.full || w.video; plV.muted = false; }
  player.hidden = false; requestAnimationFrame(() => player.classList.add('on'));
  if (lenis) lenis.stop();
  if (sound.on && sound.ctx) { ducked = true; sound.amb.gain.setTargetAtTime(0.05, sound.ctx.currentTime, 0.3); }
  sound.open();
  if (!emb) plV.play().catch(() => { plV.muted = true; plV.play().catch(() => {}); });
  $('#plX').focus();
}
function closePlayer() {
  if (player.hidden) return;
  plV.pause(); plV.removeAttribute('src'); plV.load();
  plFrame.removeAttribute('src'); plFrame.hidden = true; plFallback = '';
  player.classList.remove('on'); setTimeout(() => { player.hidden = true; }, 400);
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  if (lenis && !menu.classList.contains('open')) lenis.start();
  if (ducked && sound.ctx) { sound.amb.gain.setTargetAtTime(0.55, sound.ctx.currentTime, 0.6); ducked = false; }
  if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
}
plV.addEventListener('error', () => {
  if (player.hidden || !plV.getAttribute('src')) return;
  // tashqi katta video ochilmasa — saytdagi prevyuga qaytamiz
  if (plFallback) { const f = plFallback; plFallback = ''; plV.src = f; plV.play().catch(() => {}); return; }
  toast(T().videoErr);
});
$('#plX').addEventListener('click', closePlayer);
$('#plFs').addEventListener('click', () => { try { if (document.fullscreenElement) document.exitFullscreen(); else if (player.requestFullscreen) player.requestFullscreen().catch(() => plV.webkitEnterFullscreen && plV.webkitEnterFullscreen()); else if (plV.webkitEnterFullscreen) plV.webkitEnterFullscreen(); } catch (e) {} });
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!player.hidden) closePlayer(); else if (menu.classList.contains('open')) toggleMenu(false); }
});

/* =====================================================================
   KURSOR VA SIYOH IZI
   ===================================================================== */
const cursor = $('#cursor'), curLabel = $('#curLabel'), curBrush = $('#curBrush');
const mouse = { x: innerWidth / 2, y: innerHeight / 2, nx: 0, ny: 0, snx: 0, sny: 0, px: 0, py: 0, rot: 0, moved: false };
let labelOverride = '', hoverEl = null;
function setCursorLabel(t) { labelOverride = t; refreshCursor(); }
function refreshCursor() {
  curLabel.textContent = labelOverride;
  cursor.classList.toggle('has-label', !!labelOverride);
  cursor.classList.toggle('is-link', !labelOverride && !!hoverEl);
}
/* siyoh izi: tez harakatda ingichka, sekinda qalin; yarim soniyada quriydi */
const trail = $('#trail'), tc = trail.getContext('2d');
let tpts = [], tDirty = false, tDpr = 1;
function sizeTrail() { tDpr = Math.min(devicePixelRatio || 1, 2); trail.width = innerWidth * tDpr; trail.height = innerHeight * tDpr; }
function drawTrail(now) {
  const LIFE = 520;
  while (tpts.length && now - tpts[0].t > LIFE) tpts.shift();
  if (tpts.length < 2) { if (tDirty) { tc.clearRect(0, 0, trail.width, trail.height); tDirty = false; } return; }
  tDirty = true;
  tc.setTransform(tDpr, 0, 0, tDpr, 0, 0); tc.clearRect(0, 0, innerWidth, innerHeight);
  tc.fillStyle = darkState ? '#dfe9e2' : '#13211b';
  const L = [], R = [], n = tpts.length;
  for (let i = 0; i < n; i++) {
    const p = tpts[i], a = tpts[Math.max(0, i - 1)], b = tpts[Math.min(n - 1, i + 1)];
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
    const age = 1 - (now - p.t) / LIFE, w = clamp(7.5 - p.v * 1.9, 1.6, 7) * age * age * 0.5;
    L.push([p.x - dy / d * w, p.y + dx / d * w]); R.push([p.x + dy / d * w, p.y - dx / d * w]);
  }
  tc.beginPath(); tc.moveTo(L[0][0], L[0][1]);
  for (let i = 1; i < n; i++) tc.lineTo(L[i][0], L[i][1]);
  for (let i = n - 1; i >= 0; i--) tc.lineTo(R[i][0], R[i][1]);
  tc.closePath(); tc.globalAlpha = 0.85; tc.fill();
}
if (fine && !reduce) {
  document.documentElement.classList.add('has-cursor');
  sizeTrail(); addEventListener('resize', sizeTrail);
  addEventListener('pointermove', e => {
    const now = performance.now(), l = tpts[tpts.length - 1];
    if (l && now - l.t > 110) { tpts = []; } // to'xtab qolgan kursor: eski nuqtadan chiziq tortilmaydi
    const d = l ? Math.hypot(e.clientX - l.x, e.clientY - l.y) : 0;
    if (!l || d > 2.5) tpts.push({ x: e.clientX, y: e.clientY, t: now, v: l ? lerp(l.v, d / Math.max(4, now - l.t), 0.4) : 0 });
    if (tpts.length > 90) tpts.shift();
    if (!mouse.moved) { mouse.moved = true; mouse.px = e.clientX; cursor.classList.add('live'); }
    mouse.x = e.clientX; mouse.y = e.clientY;
    mouse.nx = e.clientX / innerWidth * 2 - 1; mouse.ny = e.clientY / innerHeight * 2 - 1;
  }, { passive: true });
  document.addEventListener('pointerover', e => { hoverEl = e.target.closest('a,button,label,input'); refreshCursor(); });
  document.addEventListener('pointerdown', () => cursor.classList.add('is-down'));
  document.addEventListener('pointerup', () => cursor.classList.remove('is-down'));
  document.documentElement.addEventListener('pointerleave', () => { cursor.style.opacity = 0; });
  document.documentElement.addEventListener('pointerenter', () => { cursor.style.opacity = ''; });
} else {
  addEventListener('pointermove', e => { mouse.nx = e.clientX / innerWidth * 2 - 1; mouse.ny = e.clientY / innerHeight * 2 - 1; }, { passive: true });
}

/* =====================================================================
   PASTDAGI SIYOH O'RAMI: chapdan o'ngga chiziladi, so'ng jonlanadi
   ===================================================================== */
const ctDraw = $('#ctDraw'), ctCv = $('#ctCv'), ctBrush = $('#ctBrush');
const SCROLL_Y = [.489,.516,.49,.509,.565,.61,.609,.65,.66,.599,.489,.429,.4,.516,.712,.714,.506,.556,.561,.585,.702,.8,.674,.655,.692,.788,.754,.693,.668,.671,.697,.747,.698,.61,.561,.471,.383,.359,.412,.359,.296];
let roll = null, rollP = 0, rollOn = false, rollVis = false, rollSnd = 0;
const rollRatio = () => (innerWidth <= 900 ? 2.22 : 1); // telefonda rasm kengroq va chizilgan joyga suriladi
if (!reduce) {
  new IntersectionObserver((es, o) => es.forEach(en => {
    if (!en.isIntersecting) return; o.disconnect();
    createInk(ctCv, {
      img: 'assets/img/ink-scroll.webp', imgPaper: [0.985, 0.985, 0.98], paperOn: false, feather: true,
      layout: (w, h) => { const iw = w * rollRatio(); return [0, h - iw / 3, iw, iw / 3]; },
    }).then(k => { roll = k; ctDraw.classList.add('gl'); addEventListener('resize', () => roll.resize()); }).catch(e => console.warn('roll', e));
  }), { rootMargin: '120% 0px' }).observe(ctDraw);
  new IntersectionObserver(es => es.forEach(en => { rollVis = en.isIntersecting; if (en.intersectionRatio > 0.3) rollOn = true; }), { threshold: [0, 0.32] }).observe(ctDraw);
}
function drawRoll(now, dt) {
  if (!roll || !rollVis) return;
  if (rollOn && rollP < 1.1) rollP += dt / 7.5;
  const w = ctDraw.clientWidth, h = ctDraw.clientHeight, iw = w * rollRatio(), ih = iw / 3;
  const u = clamp((rollP - 0.05) / 0.9, 0, 1), pan = (iw - w) * smooth(0.12, 0.88, u);
  roll.render(rollP, 0, now / 1000, smooth(0.95, 1.1, rollP), pan);
  // mo'yqalam uchi siyoh chegarasida yuqoriga-pastga yuradi
  const on = rollOn && rollP < 1.0;
  if (on) {
    const f = u * 40, i = Math.min(39, Math.floor(f));
    const y = lerp(SCROLL_Y[i], SCROLL_Y[i + 1], f - i) + Math.sin(now / 95) * 0.1 + Math.sin(now / 41) * 0.03;
    const s = ctBrush.offsetHeight;
    ctBrush.style.transform = `translate3d(${(u * iw - pan).toFixed(1)}px,${(h - ih + y * ih - s).toFixed(1)}px,0) rotate(${(Math.sin(now / 95 + 0.8) * 7).toFixed(2)}deg)`;
    if (now - rollSnd > 430) { rollSnd = now; sound.brush(); }
  }
  ctBrush.style.opacity = on ? 1 : 0;
}
/* =====================================================================
   KO'RINISHDA PAYDO BO'LISH, HISOBLAGICH
   ===================================================================== */
let rio;
function reveal() {
  const els = $$('.rv:not(.in)');
  if (reduce || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
  rio = rio || new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); rio.unobserve(en.target); } }), { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
  els.forEach((e, i) => { if (e.classList.contains('plan') || e.classList.contains('step')) e.style.transitionDelay = (i % 3) * 120 + 'ms'; rio.observe(e); });
}
const counted = new WeakSet();
function countUp() {
  $$('[data-count]').forEach(el => {
    if (counted.has(el)) return;
    const r = el.getBoundingClientRect(); if (r.top > innerHeight * 0.9 || r.bottom < 0) return;
    counted.add(el);
    const to = +el.dataset.count, t0 = performance.now(), d = reduce ? 1 : 1600;
    const st = n => { const k = Math.min(1, (n - t0) / d), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(to * e); if (k < 1) requestAnimationFrame(st); else sound.tick(); };
    requestAnimationFrame(st);
  });
}

/* =====================================================================
   O'LCHAMLAR VA ASOSIY TSIKL
   ===================================================================== */
const geo = {};
function measure() {
  const y = scrollTop();
  works.style.setProperty('--h', worksHeight());
  layoutAI();
  ['ai', 'works', 'about', 'services', 'way', 'contact'].forEach(id => { const el = document.getElementById(id), r = el.getBoundingClientRect(); geo[id] = { top: r.top + y, h: el.offsetHeight }; });
}
let lastT = performance.now();
const topBar = $('#top');
let darkState = false, moodState = '', lastY = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
  if (lenis) lenis.raf(now);
  const y = scrollTop(), vh = innerHeight, vw = innerWidth;
  mouse.snx = lerp(mouse.snx, mouse.nx, 1 - Math.pow(0.02, dt)); mouse.sny = lerp(mouse.sny, mouse.ny, 1 - Math.pow(0.02, dt));

  // kursor
  if (fine && !reduce) {
    const vx = mouse.x - mouse.px; mouse.px = mouse.x;
    mouse.rot = lerp(mouse.rot, clamp(vx * 1.1, -26, 26), 1 - Math.pow(0.002, dt));
    cursor.style.transform = `translate3d(${mouse.x}px,${mouse.y}px,0)`;
    curBrush.style.rotate = mouse.rot.toFixed(2) + 'deg';
    drawTrail(now);
  }
  // skroll ovozi va menyuni yashirish
  const dy = y - lastY; lastY = y;
  sound.scroll(Math.min(1, Math.abs(dy) / Math.max(1, dt * 1000) / 3.2));
  if (Math.abs(dy) > 1.5 && !scr.classList.contains('open')) topBar.classList.toggle('hide', dy > 0 && y > vh * 0.4 && !menu.classList.contains('open'));

  // 1. bosh sahifa: "Men haqimda" paneli ustidan chiqadi
  const ab = geo.about;
  if (ab) {
    const cp = clamp(y / Math.max(1, ab.top), 0, 1);
    const vis = y < ab.top + 4;
    cover.style.visibility = vis ? 'visible' : 'hidden';
    if (vis) {
      heroIn.style.transform = `translate3d(0,${(-cp * vh * 0.08).toFixed(1)}px,0) scale(${(1 - cp * 0.06).toFixed(4)})`;
      heroIn.style.opacity = (1 - cp * 0.55).toFixed(3);
      if (panda && !document.hidden) drawPanda(now, dt, cp * vh * 0.08);
    }
  }

  // 2. men haqimda: so'zlar oqarib boradi, portret kursorga qaraydi
  const ar = abBig.getBoundingClientRect();
  if (ar.top < vh && ar.bottom > 0) {
    const p = clamp((vh * 0.8 - ar.top) / (ar.height + vh * 0.2), 0, 1);
    const ws = abBig.children, n = ws.length, on = Math.floor(p * (n + 1));
    for (let i = 0; i < n; i++) ws[i].classList.toggle('on', i < on);
    countUp();
  }

  // 3. AI qo'l o'rami
  const A = geo.ai;
  if (A) {
    const ap = clamp((y - A.top) / Math.max(1, A.h - vh), 0, 1);
    const inView = y + vh > A.top && y < A.top + A.h;
    if (inView) {
      aiTrack.style.transform = `translate3d(${(-ap * aiDist).toFixed(1)}px,0,0)`;
      aiLand.style.transform = `translate3d(${(-Math.min(ap * aiDist * 0.32, 1500)).toFixed(1)}px,0,0)`; // uzoq tog'lar sekinroq
    }
  }

  // 4. ishlar
  const Wk = geo.works;
  let dark = false;
  if (Wk) {
    const p = clamp((y - Wk.top) / Math.max(1, Wk.h - vh), 0, 1);
    const rel = y - Wk.top;
    const dvEnd = tunnelFail ? 1 : (DV_VH / 100 * vh) / Math.max(1, Wk.h - vh);
    const dp = clamp(p / dvEnd, 0, 1), tp = clamp((p - dvEnd) / (1 - dvEnd), 0, 1);
    worksP = tp; diveP = dp;
    const vis = rel > -vh && rel < Wk.h;
    if (vis && dp < 1) { if (wkGate.style.display) wkGate.style.display = ''; }
    else if (wkGate.style.display !== 'none') wkGate.style.display = 'none';
    if (tunnel) tunnel.setDive(dp);
    if (vis) diveSounds(dp);
    const tg = smooth(0, 0.1, dp);
    wkGateText.style.opacity = gtCol.style.opacity = (1 - tg).toFixed(3);
    wkGateText.style.translate = `0 ${(-tg * 40).toFixed(1)}px`;
    if (!tunnelFail) {
      wkHud.classList.toggle('on', tp > 0.075 && tp < 0.925 && hudIdx >= 0);
      $('#hudBar').style.setProperty('--p', smooth(0.06, 0.92, tp).toFixed(4));
      if (tunnel) tunnel.setProgress(tp);
    }
    const inside = rel > -vh * 0.2 && rel < Wk.h - vh * 0.6;
    dark = rel > -36 && rel < Wk.h - 36;
    const mood = inside && dp > 0.02 && tp < 0.96 ? 'tunnel' : 'paper';
    if (mood !== moodState) { moodState = mood; sound.setMood(mood); }
  }
  const hy = y + 36;
  ['about', 'services'].forEach(id => { const g = geo[id]; if (g && hy >= g.top && hy < g.top + g.h) dark = true; });
  if (menu.classList.contains('open')) dark = true; // menyu foni qorong'i
  if (dark !== darkState) { darkState = dark; topBar.classList.toggle('on-dark', dark); }

  // 5. xizmatlar: parda ochiladi, skroll panellarni almashtiradi
  const Sv = geo.services;
  if (Sv && y + vh > Sv.top && y < Sv.top + Sv.h) {
    const inn = clamp((y - Sv.top + vh * 0.75) / (vh * 0.75), 0, 1), e = 1 - Math.pow(1 - inn, 2), n = folds.children.length;
    if (vw > 820 && !reduce) for (let i = 0; i < n; i++) {
      const el = folds.children[i], a = (1 - e) * 58 * (i % 2 ? -1 : 1);
      el.style.transformOrigin = i % 2 ? '0% 50%' : '100% 50%';
      el.style.transform = e < 1 ? `rotateY(${a.toFixed(2)}deg)` : '';
    }
    setFold(clamp(Math.floor((y - Sv.top) / Math.max(1, Sv.h - vh) * n), 0, n - 1));
  }
  const Wy = geo.way, wl = $('#wayLine');
  if (Wy && wl && y + vh > Wy.top && y < Wy.top + Wy.h) {
    const r = wl.parentElement.getBoundingClientRect();
    wl.style.setProperty('--p', clamp((vh * 0.88 - r.top) / (vh * 0.55), 0, 1).toFixed(4));
  }
  drawRoll(now, dt);
}

/* =====================================================================
   HAVOLALAR, TIL
   ===================================================================== */
const scr = $('#scr'), scrCur = $('#scrCur');
function openScroll(on) {
  if (scr.classList.contains('open') === on) return;
  scr.classList.toggle('open', on); scrCur.setAttribute('aria-expanded', on);
  sound.paper(on);
}
addEventListener('keydown', e => { if (e.key === 'Escape' && scr.classList.contains('open')) { openScroll(false); scrCur.focus(); } });
document.addEventListener('click', e => {
  if (e.target.closest('#scrCur')) { openScroll(!scr.classList.contains('open')); return; }
  const lb = e.target.closest('[data-lang]');
  if (lb) { openScroll(false); const l = lb.dataset.lang; if (l !== lang) setTimeout(() => { lang = l; store.set('af8-lang', l); applyLang(); }, reduce ? 0 : 480); return; }
  if (!e.target.closest('#scr')) openScroll(false);
  const a = e.target.closest('a[href^="#"]');
  if (a) {
    const id = a.getAttribute('href').slice(1), el = id && document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    if (menu.classList.contains('open')) { menu.classList.remove('open'); menu.setAttribute('aria-hidden', 'true'); menuBtn.setAttribute('aria-expanded', 'false'); if (lenis) lenis.start(); }
    const target = id === 'works' ? geo.works.top + 2 : el;
    goTo(target, { duration: id === 'cover' || Math.abs((typeof target === 'number' ? target : el.getBoundingClientRect().top + scrollTop()) - scrollTop()) > innerHeight * 6 ? 2.6 : 1.8 });
    history.replaceState(null, '', '#' + id);
  }
});
function applyLang() {
  document.documentElement.lang = lang;
  $$('[data-i]').forEach(el => { const v = T()[el.dataset.i]; if (typeof v === 'string') el.textContent = v; });
  $$('[data-lang]').forEach(b => { b.hidden = b.dataset.lang === lang; if (b.hidden) scrCur.textContent = b.textContent; });
  sndVol.setAttribute('aria-label', T().volume);
  $$('[data-h]').forEach(el => { el.innerHTML = twoLine(T()[el.dataset.h]); });
  renderAbout(); buildAI(); renderServices(); renderPlans(); renderContact(); renderMenu();
  const c = curCh; curCh = -1; setChapter(Math.max(0, c));
  if (hudIdx >= 0) setHud(hudIdx);
  paintSound(); reveal();
  requestAnimationFrame(measure);
}

/* ---------------- ishga tushirish ---------------- */
chObs = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) setChapter(+en.target.dataset.ch); }), { rootMargin: '-48% 0px -48% 0px' });
$$('[data-ch]').forEach(s => chObs.observe(s));
if (!('IntersectionObserver' in window)) setChapter(0);
applyLang();
initBrushFx({ sound });
if (reduce) showWorksList();
let rT;
addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(measure, 150); });
addEventListener('load', measure);
if (document.fonts) document.fonts.ready.then(measure);
requestAnimationFrame(frame);
if (location.hash && document.getElementById(location.hash.slice(1))) setTimeout(() => { const el = document.getElementById(location.hash.slice(1)); goTo(el, { immediate: true }); }, 300);
// tekshiruv uchun
window.__af = { goTo, geo, sound, openPlayer, get tunnel() { return tunnel; }, get panda() { return panda; }, lenis };
