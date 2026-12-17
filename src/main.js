/* =====================================================================
   ARTFOLIO v9 · sumi va shu — asosiy skript
   ===================================================================== */
import Lenis from 'lenis';
import { sound } from './sound.js';
import { createLook } from './look.js';
import { PROFILE, MEDIA, CATS, WORKS, AIS, I18N, NUM_KANJI, SITE_URL } from './data.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const pad = n => String(n).padStart(2, '0');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const KJ = i => NUM_KANJI[i] || String(i);
const SV_K = ['映', '縦', '広', '動', '図'], PROC_K = ['案', '生', '編'], PLAN_K = ['初', '匠', '商'];
const twoLine = s => { const [a, b] = String(s || '').split('|'); return b == null ? esc(a) : `<span class="l1">${esc(a)}</span><span class="l2">${esc(b)}</span>`; };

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
  $('#sndT').textContent = sound.on ? T().soundOn : T().soundOff;
  const v = Math.round(sound.volume * 100);
  sndVol.value = v; sndVol.style.setProperty('--v', v + '%'); $('#sndPct').textContent = v;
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
  const el = e.target.closest('a,button,.fig,[role=button]');
  if (el && !el.contains(e.relatedTarget)) sound.hover();
});
document.addEventListener('click', e => { if (e.target.closest('a,button') && !e.target.closest('#sndBtn,.ld-btn,.fig')) sound.click(); });

/* ---------------- toast ---------------- */
let toastT;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }

/* =====================================================================
   0. KIRISH
   ===================================================================== */
const loader = $('#loader');
let loadP = 0, loadReady = false;
function loadingDone() { loadReady = true; }
Promise.all([
  document.fonts ? document.fonts.ready : Promise.resolve(),
  new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = 'assets/img/me.webp'; }),
  new Promise(r => setTimeout(r, 1600)),
]).then(loadingDone);
setTimeout(loadingDone, 6000);
(function loadTick() {
  const target = loadReady ? 100 : Math.min(90, loadP + 1.2);
  loadP += (target - loadP) * (loadReady ? 0.16 : 0.05);
  const v = Math.round(loadP);
  $('#ldCount').textContent = v;
  $('#ldKFill').style.setProperty('--p', loadP.toFixed(1) + '%');
  $('#ldBar').style.setProperty('--p', (loadP / 100).toFixed(4));
  if (loadP > 99.4) { loader.classList.add('ready'); $('#ldCount').textContent = '100'; $('#ldKFill').style.setProperty('--p', '100%'); return; }
  requestAnimationFrame(loadTick);
})();
let entered = false;
loader.addEventListener('click', e => {
  const b = e.target.closest('[data-enter]'); if (!b || entered) return;
  entered = true;
  const withSound = b.dataset.enter === 'sound';
  if (withSound) { sound.setOn(true); store.set('af8-snd', '1'); } else { store.set('af8-snd', '0'); paintSound(); }
  sound.stamp();
  setTimeout(() => { loader.classList.add('open'); sound.slide(); document.body.classList.remove('is-loading'); document.body.classList.add('entered'); if (lenis) lenis.start(); reelStart(); }, 180);
  setTimeout(() => { loader.classList.add('gone'); loader.setAttribute('aria-hidden', 'true'); }, 1700);
});
// fokus loader ichida


/* =====================================================================
   1. MUQOVA
   ===================================================================== */
const cover = $('#cover'), heroIn = $('#heroIn'), reel = $('#reel'), reelIn = $('#reelIn'), reelV = $('#reelV'), reelWipe = $('#reelWipe'), hwT = $('#hwT');
const REEL = ['samurai', 'dragon', 'archer', 'last-samurai'].map(id => WORKS.findIndex(w => w.id === id)).filter(i => i >= 0);
let reelI = 0, reelTimer = 0, reelOn = false;
hwT.innerHTML = [...PROFILE.name.toUpperCase()].map((c, i) => `<i style="--i:${i}">${esc(c)}</i>`).join('') + `<i class="hw-dot" style="--i:${PROFILE.name.length}"></i>`;
reel.dataset.cursor = 'watch';
function reelSet(k, instant) {
  reelI = (k + REEL.length) % REEL.length;
  const w = WORKS[REEL[reelI]];
  const swap = () => {
    reelV.poster = w.poster; reelV.src = w.video; reelV.currentTime = 0;
    if (reelOn) reelV.play().catch(() => {});
    $('#reelNo').textContent = `${pad(reelI + 1)} / ${pad(REEL.length)}`;
    $('#reelT').textContent = tr(w.t);
  };
  if (instant || reduce) { swap(); return; }
  reelWipe.animate([{ transform: 'scaleY(0)', transformOrigin: 'bottom' }, { transform: 'scaleY(1)', transformOrigin: 'bottom' }], { duration: 480, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'forwards' }).onfinish = () => {
    swap();
    reelWipe.animate([{ transform: 'scaleY(1)', transformOrigin: 'top' }, { transform: 'scaleY(0)', transformOrigin: 'top' }], { duration: 560, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'forwards' });
  };
}
function reelStart() { reelOn = true; reelV.play().catch(() => {}); clearInterval(reelTimer); reelTimer = setInterval(() => { if (reelOn && !document.hidden) { reelSet(reelI + 1); sound.tick(); } }, 5200); }
function reelStop() { reelOn = false; reelV.pause(); clearInterval(reelTimer); }
reelSet(0, true);
reel.addEventListener('click', () => openPlayer(REEL[reelI]));
function fitText(el, frac = 1) {
  const box = el.parentElement, cs = getComputedStyle(box);
  const avail = (box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) * frac;
  el.style.fontSize = '100px';
  const nat = el.scrollWidth;
  if (nat > 0) el.style.fontSize = (100 * avail / nat).toFixed(2) + 'px';
}
function fitWord() { fitText(hwT, 0.995); fitText($('#ctWord'), 0.99); }
function renderHero() {
  const t = T();
  $('#heroH').innerHTML = t.heroH.map((l, i) => `<span${i === 0 ? ' class="l1"' : ''}><span${i === 2 ? ' class="blk"' : ''}>${esc(l)}</span></span>`).join('');
  $('#heroH').setAttribute('aria-label', `${PROFILE.name} — ${t.heroH.join(' ')}`);
  $('#heroTags').innerHTML = t.heroTags.map(x => `<span>${esc(x)}</span>`).join('');
  $('#reelT').textContent = tr(WORKS[REEL[reelI]].t);
}

/* =====================================================================
   2. MEN HAQIMDA
   ===================================================================== */
const abBig = $('#abBig'), abMe = $('#abMe');
function renderAbout() {
  const t = T(), hl = { uz: ['abdulhamid.', 'kinoga'], en: ['abdulhamid.', 'cinema'], ru: ['абдулхамид.', 'кино'] }[lang];
  abBig.innerHTML = t.aboutBig.split(/\s+/).map(w => `<span class="w${hl.some(h => w.toLowerCase().startsWith(h)) ? ' red' : ''}">${esc(w)}</span>`).join(' ');
  $('#abHi').innerHTML = `${esc(t.aboutHi)}<b>${esc(lang === 'ru' ? 'Абдулхамид' : PROFILE.name)}</b>`;
  $('#abChips').innerHTML = t.aboutChips.map(x => `<span>${esc(x)}</span>`).join('') + `<span>${esc(lang === 'uz' ? `${PROFILE.since}-${t.since}` : `${t.since} ${PROFILE.since}`)}</span>`;
  const years = new Date().getFullYear() - PROFILE.since;
  $('#abNums').innerHTML = [[WORKS.length, '+', t.nWorks, '作'], [years, '', t.nYears, '年'], [PROFILE.skills.length, '', t.nTools, '具']]
    .map(([v, s, l, k]) => `<div><dt><span data-count="${v}">0</span>${s}<small>${k}</small></dt><dd>${esc(l)}</dd></div>`).join('');
  $('#abTools').innerHTML = PROFILE.skills.map(s => `<li>${esc(s)}</li>`).join('');
}
let look = null, lookFade = 0;
const lookM = { x: 0, y: 0, tx: 0, ty: 0 };
if (!reduce) {
  createLook($('#meCv'), { img: 'assets/img/me.webp', depth: 'assets/img/me-depth.png', heightFrac: 0.9 })
    .then(l => { if (l) { look = l; abMe.classList.add('gl'); } })
    .catch(e => console.warn('look', e));
}

/* =====================================================================
   3. AI USTOZLAR
   ===================================================================== */
const aiSec = $('#ai'), aiTrack = $('#aiTrack'), aiTitle = $('#aiTitle'), aiLand = $('#aiLand');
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
      <span class="fig-ask" aria-hidden="true"><span>${esc(askLabel(a))}</span><i><svg><use href="#arr"/></svg></i></span>
      <span class="fig-cap"><span class="seal">${KJ(i + 1)}</span>${esc(a.name)}<em>${esc(a.ask ? (lang === 'ru' ? 'чат' : lang === 'en' ? 'chat' : 'suhbat') : (lang === 'ru' ? 'инструмент' : lang === 'en' ? 'tool' : 'vosita'))}</em></span>
    </a>`;
  }).join('') + `<div class="ai-end"><b>問</b><span>${esc(lang === 'uz' ? "Har bir javob — yangi gʻoya." : lang === 'ru' ? 'Каждый ответ — новая идея.' : 'Every answer is a new idea.')}</span></div>`;
  $$('.fig', aiTrack).forEach((el, i) => {
    el.addEventListener('pointerenter', () => { sound.brush(); sound.chime(); });
    el.addEventListener('click', () => sound.bell(69 + i * 2, 0.08));
  });
  aiTitle.innerHTML = twoLine(T().aiTitle);
  layoutAI();
}
let aiDist = 0;
function layoutAI() {
  aiDist = Math.max(0, aiTrack.scrollWidth - innerWidth + 40);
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
const works = $('#works'), wkGate = $('#wkGate'), wkGateText = $('.wk-gate-text'), wkHud = $('#wkHud'), wkWhite = $('#wkWhite');
let tunnel = null, tunnelLoading = false, tunnelFail = false;
const WSPAN = 48; // har bir ish uchun vh
const DV_VH = 260; // darvozalardan o'tish uchun vh
function worksHeight() { return (tunnelFail ? 100 : WORKS.length * WSPAN + 190) + DV_VH + 'vh'; }
function showWorksList() {
  tunnelFail = true;
  $('#tunnel').hidden = true;
  const list = $('#wkList'); list.hidden = false;
  list.innerHTML = `<p style="grid-column:1/-1;color:#cfc6b4;margin:0">${esc(T().noWebgl)}</p>` + WORKS.map((w, i) => `<button data-open="${i}"><img src="${esc(w.poster)}" alt="" loading="lazy"><span>${KJ(i + 1)} · ${esc(tr(w.t))}</span></button>`).join('');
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
    });
    tunnel.setProgress(worksP); tunnel.jump(worksP);
    if (worksVisible) tunnel.setActive(true);
  } catch (e) { console.warn('tunnel', e); showWorksList(); }
  tunnelLoading = false;
}
let hudIdx = -1;
function setHud(i) {
  hudIdx = i;
  if (i < 0) return;
  const w = WORKS[i];
  $('#hudK').textContent = pad(i + 1);
  $('#hudNo').textContent = `${pad(i + 1)} / ${pad(WORKS.length)}`;
  $('#hudT').innerHTML = `<span>${esc(tr(w.t))}</span>`;
  $('#hudM').innerHTML = `<span>${esc(tr(CATS[w.cat]))}</span><span>${w.dur} ${esc(T().sec)}</span>`;
  sound.tick();
}
$('#hudWatch').addEventListener('click', () => { if (hudIdx >= 0) openPlayer(hudIdx); });
let worksVisible = false, worksP = 0;
new IntersectionObserver(es => es.forEach(en => {
  worksVisible = en.isIntersecting;
  if (en.isIntersecting) loadTunnel();
  if (tunnel) tunnel.setActive(en.isIntersecting);
}), { rootMargin: '60% 0px 60% 0px' }).observe(works);
// erta yuklash
setTimeout(() => { if ('requestIdleCallback' in window) requestIdleCallback(loadTunnel, { timeout: 4000 }); else loadTunnel(); }, 2500);

/* ---------------------------------------------------------------------
   4a. SAROY DARVOZALARI — fotorealistik plitalar orqali sho'ng'ish.
   Har bir plita o'z chuqurligida (D) turadi: ko'rinadigan masshtab
   A = b·D/(D−z), z — kamera. Teshik (eshik) ekranni qoplaganda plita
   eriydi va keyingisi ochiladi. Oxirgi eshik ortida — ishlar spirali.
   --------------------------------------------------------------------- */
const PW = 1536, PH = 1024;
const DIVE = [ // oldindan orqaga; teshik chegaralari rasm ulushida
  { el: $('[data-pl=gate]'), D: 1.0, cx: .4992, cy: .7352, x0: .4395, x1: .5586, y0: .5908, fs: .42, fe: .92 },
  { el: $('[data-pl=moon]'), D: 1.75, cx: .4972, cy: .5567, x0: .3737, x1: .6211, y0: .3740, fs: .40, fe: .9 },
  { el: $('[data-pl=hall]'), D: 2.6, cx: .4938, cy: .5658, x0: .4792, x1: .5085, y0: .5293, fsB: 1.7, feB: 3.1 }, // eshik juda kichik: o'zining masshtabiga nisbatan eriydi
];
const dvHaze = $$('.dv-haze'); // [yo'lak oldida, oy-darvoza oldida]
const dvSnow = $('#dvSnow'), dvCtx = dvSnow.getContext('2d');
const dvL = { Vx: 0, Vy: 0, zEnd: 1, f: 1, dpr: 1, ok: false };
function layoutDive() {
  const W = innerWidth, H = innerHeight, s0 = Math.max(W / PW, H / PH);
  const g = DIVE[0];
  dvL.Vx = W / 2;
  dvL.Vy = clamp((H - PH * s0) / 2 + g.cy * PH * s0, H * 0.52, H * 0.8);
  const { Vx, Vy } = dvL;
  const cover = k => Math.max(Vx / (k.cx * PW), (W - Vx) / ((1 - k.cx) * PW), Vy / (k.cy * PH), (H - Vy) / ((1 - k.cy) * PH)) * 1.04;
  const fill = k => Math.max(Vx / ((k.cx - k.x0) * PW), (W - Vx) / ((k.x1 - k.cx) * PW), Vy / ((k.cy - k.y0) * PH));
  DIVE.forEach((k, i) => {
    k.F = fill(k);
    if (i === 0) k.b = cover(k);
    else {
      // oldingi plita eriy boshlaganda bu plita ekranni to'liq qoplashi kerak
      const p = DIVE[i - 1], zs = p.D * (1 - p.b / p.FS);
      k.b = Math.max(cover(k) * (k.D - zs) / k.D, cover(k) * 0.55);
    }
    k.FS = k.fsB ? k.fsB * k.b : k.fs * k.F;
    k.FE = k.feB ? k.feB * k.b : k.fe * k.F;
  });
  const h = DIVE[2];
  dvL.zEnd = h.D * (1 - h.b / h.FE);
  dvL.f = H * 0.9;
  const dpr = Math.min(devicePixelRatio || 1, 1.5);
  dvSnow.width = Math.round(W * dpr); dvSnow.height = Math.round(H * dpr); dvL.dpr = dpr;
  dvL.ok = true;
}
const FLAKES = Array.from({ length: matchMedia('(max-width: 760px)').matches ? 110 : 220 }, () => ({ x: 0, y: 0, d: 0, ph: Math.random() * 6.28, born: false }));
function spawnFlake(fl, far) {
  const W = innerWidth, H = innerHeight;
  fl.d = far ? 1.05 + Math.random() * 0.25 : 0.08 + Math.random() * 1.2;
  fl.x = (Math.random() - 0.5) * (W / dvL.f) * fl.d * 1.5;
  fl.y = (Math.random() - 0.5) * (H / dvL.f) * fl.d * 1.5;
  fl.born = true;
}
let dvZ = 0, dvPassed = -1;
function renderDive(dp, dt, now) {
  if (!dvL.ok) layoutDive();
  const z = dp * dvL.zEnd, dz = z - dvZ; dvZ = z;
  const mx = mouse.snx, my = mouse.sny;
  DIVE.forEach((k, i) => {
    const gap = k.D - z;
    if (gap <= 0.02) { k.el.style.opacity = 0; k.el.style.visibility = 'hidden'; return; }
    const A = k.b * k.D / gap;
    const op = 1 - smooth(k.FS, k.FE, A);
    const par = Math.min(40, 12 / gap);
    const tx = dvL.Vx - k.cx * PW * A - mx * par, ty = dvL.Vy - k.cy * PH * A - my * par * 0.6;
    k.el.style.opacity = op.toFixed(3);
    k.el.style.visibility = op < 0.003 ? 'hidden' : 'visible';
    if (op >= 0.003) k.el.style.transform = `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) scale(${A.toFixed(4)})`;
    if (op < 0.6 && dvPassed < i) { dvPassed = i; sound.gate(); }
  });
  if (z < 0.05) dvPassed = -1;
  dvHaze[1].style.opacity = (0.36 * (1 - smooth(DIVE[0].D * 0.55, DIVE[1].D * 0.8, z))).toFixed(3);
  dvHaze[0].style.opacity = (0.3 * (1 - smooth(DIVE[1].D * 0.75, DIVE[2].D * 0.85, z))).toFixed(3);

  // qor: kamera bilan birga oldinga uchamiz
  const W = innerWidth, H = innerHeight, c = dvCtx, dpr = dvL.dpr, t = now / 1000;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, W, H);
  c.fillStyle = '#eef2f8';
  const fade = 1 - smooth(0.9, 1, dp);
  for (const fl of FLAKES) {
    if (!fl.born) spawnFlake(fl, false);
    fl.d -= dz * 1.6;
    fl.y += 0.045 * dt; fl.x += Math.sin(t * 0.7 + fl.ph) * 0.012 * dt;
    if (fl.d < 0.06) spawnFlake(fl, true);
    else if (fl.d > 1.45) spawnFlake(fl, false);
    const sx = dvL.Vx + (fl.x - mx * 0.02 / fl.d) / fl.d * dvL.f, sy = H * 0.45 + fl.y / fl.d * dvL.f;
    if (sx < -20 || sx > W + 20 || sy < -20 || sy > H + 20) { if (sy > H + 20) spawnFlake(fl, false); continue; }
    const r = clamp(0.9 / fl.d, 0.6, 7);
    const a = smooth(1.3, 1.0, fl.d) * smooth(0.06, 0.16, fl.d) * (fl.d < 0.25 ? 0.45 : 0.85) * fade;
    if (a < 0.02) continue;
    c.globalAlpha = a;
    c.beginPath(); c.arc(sx, sy, r, 0, 6.2832); c.fill();
  }
  c.globalAlpha = 1;
}
addEventListener('resize', () => { dvL.ok = false; });

/* =====================================================================
   5–7. XIZMATLAR, YO'L, PAKETLAR, ALOQA
   ===================================================================== */
function renderServices() {
  const t = T();
  $('#pages').innerHTML = t.services.map(([title, desc, wid], i) => {
    const w = WORKS.find(x => x.id === wid) || WORKS[i];
    return `<article class="page" style="--i:${i}"><p class="pg-k">${SV_K[i] || KJ(i + 1)}</p>
      <div class="pg-body"><span class="pg-no">${pad(i + 1)} — ${pad(t.services.length)}</span><h3 class="pg-t">${esc(title)}</h3><p class="pg-d">${esc(desc)}</p></div>
      <div class="pg-pic"><img src="${esc(w.poster)}" alt="" loading="lazy"></div><div class="pg-shade"></div></article>`;
  }).join('');
  $('#way').innerHTML = t.proc.map(([h, p], i) => `<div class="step rv"><div class="step-top"><span class="step-n">${pad(i + 1)}</span><span class="step-k">${PROC_K[i] || KJ(i + 1)}</span></div><h4>${esc(h)}</h4><p>${esc(p)}</p></div>`).join('');
}
function renderPlans() {
  const t = T(), tg = 'https://t.me/' + PROFILE.telegram;
  $('#planGrid').innerHTML = t.plans.map(([lab, title, list], i) => `
    <article class="plan rv${i === 1 ? ' feat' : ''}">
      <div class="plan-top"><span class="plan-k">${PLAN_K[i] || KJ(i + 1)}</span><span class="plan-lab">${esc(lab)}</span></div>
      <h3 class="plan-t">${esc(title)}</h3>
      <div class="plan-pr"><b>${esc(t.price)}</b><small>${esc(t.priceSm)}</small></div>
      <ul>${list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <a class="btn${i === 1 ? ' light' : ''}" href="${tg}" target="_blank" rel="noopener"><span>${esc(t.choose)}</span><i aria-hidden="true"><svg><use href="#arr"/></svg></i></a>
    </article>`).join('');
}
function contactLinks() {
  const P = PROFILE;
  return [
    ['Telegram', '@' + P.telegram, 'https://t.me/' + P.telegram],
    ['Instagram', '@' + P.instagram, 'https://instagram.com/' + P.instagram],
    [T().ftPh ? (lang === 'ru' ? 'Телефон' : lang === 'en' ? 'Phone' : 'Telefon') : '', P.phones[0], 'tel:' + P.phones[0].replace(/[^\d+]/g, '')],
    ['Email', P.email, 'mailto:' + P.email],
  ];
}
const NAV_IDS = ['about', 'ai', 'works', 'services', 'plans'];
function renderContact() {
  const ic = { Telegram: 'TG', Instagram: 'IG', Email: '@' };
  $('#ctLinks').innerHTML = contactLinks().map(([k, v, h]) => `<li><a href="${esc(h)}"${/^https/.test(h) ? ' target="_blank" rel="noopener"' : ''}><i aria-hidden="true">${esc(ic[k] || '☎')}</i><span>${esc(v)}</span></a></li>`).join('');
  $('#ctNav').innerHTML = NAV_IDS.map((id, i) => `<a href="#${id}">${esc(T().nav[i])}</a>`).join('');
  $('#nav').innerHTML = NAV_IDS.map((id, i) => `<a href="#${id}" data-n="${i + 1}">${esc(T().nav[i])}</a>`).join('');
  $('#menuContacts').innerHTML = contactLinks().map(([k, v, h]) => `<a href="${esc(h)}"${/^https/.test(h) ? ' target="_blank" rel="noopener"' : ''}>${esc(v)}</a>`).join('');
  $('#ftCopy').textContent = `© ${new Date().getFullYear()} ${PROFILE.name} · ${T().rights} · ${T().country}`;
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
  $('#menuList').innerHTML = CH_IDS.map((id, i) => `<li><a href="#${id}"><b>${KJ(i + 1)}</b>${esc(T().ch[i])}<i>→</i></a></li>`).join('');
}
function toggleMenu(on) {
  menu.classList.toggle('open', on); menu.setAttribute('aria-hidden', !on); menuBtn.setAttribute('aria-expanded', on);
  if (lenis) on ? lenis.stop() : lenis.start();
  sound.whoosh(on);
}
menuBtn.addEventListener('click', () => toggleMenu(!menu.classList.contains('open')));
let curCh = -1;
function setChapter(i) {
  if (i === curCh) return; curCh = i;
  $$('#nav a').forEach(a => a.classList.toggle('on', +a.dataset.n === i));
}
function tickClock() {
  try {
    const now = new Date(), tz = 'Asia/Tashkent';
    const tm = now.toLocaleTimeString('en-GB', { timeZone: tz, hour12: false });
    const day = new Date(now.toLocaleString('en-US', { timeZone: tz })).getDay();
    $('#ftClock').textContent = `${T().city2} · ${tm} · ${T().days[day]}`;
  } catch (e) {}
}
setInterval(tickClock, 1000);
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
  $('#plK').textContent = pad(i + 1); $('#plT').textContent = tr(w.t);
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
const cursor = $('#cursor'), curLabel = $('#curLabel');
const mouse = { x: innerWidth / 2, y: innerHeight / 2, rx: innerWidth / 2, ry: innerHeight / 2, nx: 0, ny: 0, snx: 0, sny: 0, px: 0, py: 0, moved: false };
let labelOverride = '';
function setCursorLabel(t) { labelOverride = t; refreshCursor(); }
let hoverEl = null;
function refreshCursor() {
  const lab = labelOverride || (hoverEl && hoverEl.dataset && hoverEl.dataset.cursor ? (hoverEl.dataset.cursor === 'ask' ? T().ask : hoverEl.dataset.cursor === 'open' ? T().open : T().watch) : '');
  curLabel.textContent = lab;
  cursor.classList.toggle('has-label', !!lab);
  cursor.classList.toggle('is-link', !lab && !!hoverEl);
}
if (fine && !reduce) {
  document.documentElement.classList.add('has-cursor');
  addEventListener('pointermove', e => {
    mouse.x = e.clientX; mouse.y = e.clientY; mouse.moved = true;
    mouse.nx = e.clientX / innerWidth * 2 - 1; mouse.ny = e.clientY / innerHeight * 2 - 1;
  }, { passive: true });
  document.addEventListener('pointerover', e => { hoverEl = e.target.closest('[data-cursor],a,button,label,input'); refreshCursor(); });
  document.addEventListener('pointerleave', () => { cursor.style.opacity = 0; });
  document.addEventListener('pointerenter', () => { cursor.style.opacity = ''; });
} else {
  addEventListener('pointermove', e => { mouse.nx = e.clientX / innerWidth * 2 - 1; mouse.ny = e.clientY / innerHeight * 2 - 1; }, { passive: true });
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
  dvL.ok = false;
  ['ai', 'works', 'about', 'contact'].forEach(id => { const el = document.getElementById(id), r = el.getBoundingClientRect(); geo[id] = { top: r.top + y, h: el.offsetHeight }; });
  fitWord();
  if (look) look.resize();
}
let lastT = performance.now();
const topBar = $('#top');
let darkState = false, moodState = '';
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
  if (lenis) lenis.raf(now);
  const y = scrollTop(), vh = innerHeight, vw = innerWidth;
  mouse.snx = lerp(mouse.snx, mouse.nx, 1 - Math.pow(0.02, dt)); mouse.sny = lerp(mouse.sny, mouse.ny, 1 - Math.pow(0.02, dt));

  // kursor
  if (fine && !reduce) {
    mouse.rx = lerp(mouse.rx, mouse.x, 1 - Math.pow(0.0008, dt)); mouse.ry = lerp(mouse.ry, mouse.y, 1 - Math.pow(0.0008, dt));
    cursor.firstElementChild.style.transform = `translate3d(${mouse.x}px,${mouse.y}px,0)`;
    cursor.lastElementChild.style.transform = `translate3d(${mouse.rx}px,${mouse.ry}px,0)`;
  }

  // 1. bosh sahifa: "Men haqimda" paneli ustidan chiqadi
  const ab = geo.about;
  if (ab) {
    const cp = clamp(y / Math.max(1, ab.top), 0, 1);
    const vis = y < ab.top + 4;
    cover.style.visibility = vis ? 'visible' : 'hidden';
    if (vis) {
      heroIn.style.transform = `translate3d(0,${(-cp * vh * 0.08).toFixed(1)}px,0) scale(${(1 - cp * 0.06).toFixed(4)})`;
      heroIn.style.opacity = (1 - cp * 0.55).toFixed(3);
      if (fine && !reduce) {
        const r = reelIn.getBoundingClientRect(), cx = r.left + r.width / 2, cyy = r.top + r.height / 2;
        const rx = clamp((mouse.ry - cyy) / vh, -1, 1) * -9, ry = clamp((mouse.rx - cx) / vw, -1, 1) * 12;
        reelIn.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      }
    }
    if (entered) { if (cp > 0.9 && reelOn) reelStop(); else if (cp < 0.9 && !reelOn && !document.hidden) reelStart(); }
  }

  // 2. men haqimda: so'zlar oqarib boradi, portret kursorga qaraydi
  const ar = abBig.getBoundingClientRect();
  if (ar.top < vh && ar.bottom > 0) {
    const p = clamp((vh * 0.8 - ar.top) / (ar.height + vh * 0.2), 0, 1);
    const ws = abBig.children, n = ws.length, on = Math.floor(p * (n + 1));
    for (let i = 0; i < n; i++) ws[i].classList.toggle('on', i < on);
    countUp();
  }
  if (look) {
    const r = abMe.getBoundingClientRect();
    if (r.top < vh && r.bottom > 0) {
      if (fine && mouse.moved) {
        lookM.tx = clamp((mouse.x - (r.left + r.width / 2)) / (r.width * 0.75), -1.2, 1.2);
        lookM.ty = clamp((mouse.y - (r.top + r.height * 0.42)) / (r.height * 0.6), -1, 1);
      } else { lookM.tx = Math.sin(now / 2400) * 0.8; lookM.ty = Math.sin(now / 3100) * 0.3; }
      const k = 1 - Math.pow(0.004, dt);
      lookM.x += (lookM.tx - lookM.x) * k; lookM.y += (lookM.ty - lookM.y) * k;
      lookFade = Math.min(1, lookFade + dt * 1.2);
      look.render(lookM.x, lookM.y, now / 1000, lookFade);
    }
  }

  // 3. AI qo'l o'rami
  const A = geo.ai;
  if (A) {
    const ap = clamp((y - A.top) / Math.max(1, A.h - vh), 0, 1);
    const inView = y + vh > A.top && y < A.top + A.h;
    if (inView) {
      aiTrack.style.transform = `translate3d(${(-ap * aiDist).toFixed(1)}px,0,0)`;
      aiTitle.style.transform = `translate3d(${(-ap * Math.max(0, aiTitle.scrollWidth - vw * 0.9)).toFixed(1)}px,0,0)`;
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
    worksP = tp;
    const vis = rel > -vh && rel < Wk.h;
    if (vis && dp < 1) { if (wkGate.style.display) wkGate.style.display = ''; renderDive(dp, dt, now); }
    else if (wkGate.style.display !== 'none') wkGate.style.display = 'none';
    const tg = smooth(0, 0.1, dp);
    wkGateText.style.opacity = (1 - tg).toFixed(3);
    wkGateText.style.translate = `0 ${(-tg * 40).toFixed(1)}px`;
    if (!tunnelFail) {
      wkHud.classList.toggle('on', tp > 0.075 && tp < 0.93 && hudIdx >= 0);
      $('#hudBar').style.setProperty('--p', smooth(0.06, 0.92, tp).toFixed(4));
      wkWhite.style.opacity = smooth(0.955, 0.995, tp).toFixed(3);
      if (tunnel) tunnel.setProgress(tp);
    }
    const inside = rel > -vh * 0.2 && rel < Wk.h - vh * 0.6;
    dark = rel > -36 && rel < Wk.h - 36 && tp < 0.965;
    const mood = inside && dp > 0.02 && tp < 0.96 ? 'tunnel' : 'paper';
    if (mood !== moodState) { moodState = mood; sound.setMood(mood); }
  }
  const hy = y + 36;
  ['about', 'contact'].forEach(id => { const g = geo[id]; if (g && hy >= g.top && hy < g.top + g.h) dark = true; });
  if (dark !== darkState) { darkState = dark; topBar.classList.toggle('on-dark', dark); snd.classList.toggle('on-dark', dark); cursor.classList.toggle('on-dark', dark); }

  // 5. xizmatlar sahifalari
  const pages = $('#pages').children;
  for (let i = 0; i < pages.length; i++) {
    const pg = pages[i], next = pages[i + 1];
    let q = 0;
    if (next) { const top = 96 + i * 14, nt = next.getBoundingClientRect().top; q = clamp(1 - (nt - top) / (vh * 0.9), 0, 1); }
    pg.style.transform = q ? `scale(${(1 - q * 0.07).toFixed(4)})` : '';
    pg.lastElementChild.style.opacity = (q * 0.28).toFixed(3);
  }
}

/* =====================================================================
   HAVOLALAR, TIL
   ===================================================================== */
document.addEventListener('click', e => {
  const lb = e.target.closest('[data-lang]');
  if (lb) { if (lb.dataset.lang !== lang) { lang = lb.dataset.lang; store.set('af8-lang', lang); applyLang(); } return; }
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
  $$('[data-lang]').forEach(b => b.setAttribute('aria-current', b.dataset.lang === lang));
  $('#ldCap').textContent = T().loading;
  sndVol.setAttribute('aria-label', T().volume);
  $$('[data-h]').forEach(el => { el.innerHTML = twoLine(T()[el.dataset.h]); });
  renderHero(); renderAbout(); buildAI(); renderServices(); renderPlans(); renderContact(); renderMenu(); tickClock();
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
if (reduce) showWorksList();
let rT;
addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(measure, 150); });
addEventListener('load', measure);
if (document.fonts) document.fonts.ready.then(measure);
requestAnimationFrame(frame);
if (location.hash && document.getElementById(location.hash.slice(1))) setTimeout(() => { const el = document.getElementById(location.hash.slice(1)); goTo(el, { immediate: true }); }, 300);
// tekshiruv uchun
window.__af = { goTo, geo, sound, openPlayer, get tunnel() { return tunnel; }, get look() { return look; }, lenis };
