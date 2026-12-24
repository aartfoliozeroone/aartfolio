/* =====================================================================
   Ovoz: o'zimiz yaratgan generativ musiqa (koto tori, shamol, ibodatxona
   qo'ng'irog'i) va interfeys effektlari. Fayl yuklanmaydi, hammasi Web Audio.
   ===================================================================== */

const NOTE = n => 440 * Math.pow(2, (n - 69) / 12);
// Hirajoshi lad (D): D E F A Bb — yapon kotosi kayfiyati
const SCALE = [62, 64, 65, 69, 70, 74, 76, 77, 81, 82];
const LOW = [50, 57];

export class Sound {
  constructor() {
    this.on = false;
    this.volume = 0.7;
    this.ctx = null;
    this.mood = 'paper';
    this._timer = 0;
    this._last = {};
    this.listeners = new Set();
  }

  emit() { this.listeners.forEach(f => f(this)); }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return this.ctx;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    const c = this.ctx = new AC({ latencyHint: 'interactive' });
    this.master = c.createGain();
    this.master.gain.value = 0;
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -18; comp.ratio.value = 3; comp.attack.value = 0.01; comp.release.value = 0.3;
    this.master.connect(comp).connect(c.destination);

    this.verb = c.createConvolver();
    this.verb.buffer = this.impulse(3.8, 2.6);
    this.verbIn = c.createGain(); this.verbIn.gain.value = 0.9;
    this.verbIn.connect(this.verb).connect(this.master);

    this.amb = c.createGain(); this.amb.gain.value = 0; this.amb.connect(this.master);
    this.sfx = c.createGain(); this.sfx.gain.value = 0.9; this.sfx.connect(this.master);
    this.ambVerb = c.createGain(); this.ambVerb.gain.value = 0; this.ambVerb.connect(this.verbIn);

    this.noise = this.noiseBuffer(4);
    this.plucks = new Map();
    this.buildBed();
    return c;
  }

  impulse(sec, decay) {
    const c = this.ctx, len = Math.floor(c.sampleRate * sec), b = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const t = i / len;
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, decay) * (i < 200 ? i / 200 : 1);
      }
    }
    return b;
  }

  noiseBuffer(sec) {
    const c = this.ctx, len = Math.floor(c.sampleRate * sec), b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0; // pushti shovqin
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + w * 0.099046; b1 = 0.963 * b1 + w * 0.2965164; b2 = 0.57 * b2 + w * 1.0526913;
      d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.16;
    }
    return b;
  }

  /* Karplus–Strong: koto / guzheng tori */
  pluckBuffer(midi, bright = 0.5) {
    const key = midi + ':' + bright;
    if (this.plucks.has(key)) return this.plucks.get(key);
    const c = this.ctx, sr = c.sampleRate, f = NOTE(midi), N = Math.max(2, Math.round(sr / f));
    const len = Math.floor(sr * 3.2), b = c.createBuffer(1, len, sr), d = b.getChannelData(0);
    const ring = new Float32Array(N);
    let prev = 0;
    for (let i = 0; i < N; i++) { const w = Math.random() * 2 - 1; prev = prev + (w - prev) * (0.25 + bright * 0.6); ring[i] = prev; }
    const decay = 0.996 - (midi - 60) * 0.00012;
    let idx = 0, last = 0;
    for (let i = 0; i < len; i++) {
      const cur = ring[idx];
      const nxt = (cur + last) * 0.5 * decay;
      last = cur; ring[idx] = nxt; d[i] = cur;
      idx = (idx + 1) % N;
    }
    // boshida yumshoq "tirnoq" zarbasi
    for (let i = 0; i < 160 && i < len; i++) d[i] *= i / 160;
    this.plucks.set(key, b);
    return b;
  }

  buildBed() {
    const c = this.ctx;
    // past drone: D va A
    this.drone = c.createGain(); this.drone.gain.value = 0.0;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520; lp.Q.value = 0.4;
    this.droneLP = lp;
    LOW.forEach((m, i) => {
      [-4, 4].forEach(det => {
        const o = c.createOscillator(); o.type = i ? 'triangle' : 'sine';
        o.frequency.value = NOTE(m); o.detune.value = det;
        const g = c.createGain(); g.gain.value = i ? 0.1 : 0.2;
        o.connect(g).connect(lp); o.start();
      });
    });
    const trem = c.createOscillator(); trem.frequency.value = 0.07;
    const tg = c.createGain(); tg.gain.value = 0.04; trem.connect(tg).connect(this.drone.gain); trem.start();
    lp.connect(this.drone).connect(this.amb);
    this.drone.connect(this.ambVerb);

    // shamol
    const ns = c.createBufferSource(); ns.buffer = this.noise; ns.loop = true;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 700; bp.Q.value = 0.7;
    this.windBP = bp;
    const lfo = c.createOscillator(); lfo.frequency.value = 0.05;
    const lg = c.createGain(); lg.gain.value = 380; lfo.connect(lg).connect(bp.frequency); lfo.start();
    this.wind = c.createGain(); this.wind.gain.value = 0.12;
    const wl = c.createOscillator(); wl.frequency.value = 0.031;
    const wg = c.createGain(); wg.gain.value = 0.05; wl.connect(wg).connect(this.wind.gain); wl.start();
    ns.connect(bp).connect(this.wind).connect(this.amb); ns.start();

    // skroll: qog'oz ustida yurgan mo'yqalam shitirlashi (balandligi tezlikka bog'liq)
    const ss = c.createBufferSource(); ss.buffer = this.noise; ss.loop = true;
    this.scrBP = c.createBiquadFilter(); this.scrBP.type = 'bandpass'; this.scrBP.frequency.value = 1500; this.scrBP.Q.value = 0.8;
    this.scrG = c.createGain(); this.scrG.gain.value = 0;
    ss.connect(this.scrBP).connect(this.scrG).connect(this.sfx); this.scrG.connect(this.verbIn); ss.start(0, 1.3);
  }

  /* ---------- boshqaruv ---------- */
  setOn(on) {
    this.on = on;
    if (on) this.ensure();
    if (!this.ctx) { this.emit(); return; }
    const t = this.ctx.currentTime, g = this.master.gain;
    g.cancelScheduledValues(t); g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(on ? this.level() : 0, t + (on ? 1.2 : 0.4));
    if (on) { this.startAmbient(); this.ambIn(); } else { setTimeout(() => { if (!this.on) this.stopAmbient(); }, 500); }
    this.emit();
  }
  level() { return Math.pow(this.volume, 1.6) * 0.95; }
  setVolume(v) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.ctx && this.on) { const t = this.ctx.currentTime; this.master.gain.cancelScheduledValues(t); this.master.gain.setTargetAtTime(this.level(), t, 0.05); }
    this.emit();
  }
  ambIn() {
    const t = this.ctx.currentTime;
    this.amb.gain.cancelScheduledValues(t); this.amb.gain.setValueAtTime(this.amb.gain.value, t); this.amb.gain.linearRampToValueAtTime(0.55, t + 3);
    this.ambVerb.gain.setTargetAtTime(0.35, t, 1);
    this.drone.gain.setTargetAtTime(0.16, t, 2);
  }
  setMood(m) {
    if (this.mood === m) return; this.mood = m;
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    if (m === 'tunnel') { this.droneLP.frequency.setTargetAtTime(900, t, 1.2); this.wind.gain.setTargetAtTime(0.22, t, 1); this.windBP.Q.setTargetAtTime(1.6, t, 1); }
    else { this.droneLP.frequency.setTargetAtTime(520, t, 1.2); this.wind.gain.setTargetAtTime(0.12, t, 1); this.windBP.Q.setTargetAtTime(0.7, t, 1); }
  }
  suspend(hidden) { if (!this.ctx) return; if (hidden) this.ctx.suspend().catch(() => {}); else if (this.on) this.ctx.resume().catch(() => {}); }

  /* ---------- generativ kuy ---------- */
  startAmbient() {
    if (this._timer) return;
    const step = () => {
      if (!this.on || !this.ctx) { this._timer = 0; return; }
      const r = Math.random();
      if (r < 0.62) this.koto(SCALE[(Math.random() * SCALE.length) | 0], 0.12 + Math.random() * 0.1, (Math.random() - 0.5) * 0.8, true);
      else if (r < 0.9) this.phrase();
      else this.bell(Math.random() < 0.5 ? 50 : 57, 0.07, true);
      const base = this.mood === 'tunnel' ? 1700 : 2300;
      this._timer = setTimeout(step, base + Math.random() * 2600);
    };
    this._timer = setTimeout(step, 900);
  }
  stopAmbient() { clearTimeout(this._timer); this._timer = 0; }
  phrase() {
    const start = (Math.random() * 5) | 0, dir = Math.random() < 0.5 ? 1 : -1, n = 2 + ((Math.random() * 3) | 0);
    for (let i = 0; i < n; i++) {
      const idx = Math.max(0, Math.min(SCALE.length - 1, start + 4 + dir * i));
      setTimeout(() => this.koto(SCALE[idx], 0.09 + Math.random() * 0.06, (Math.random() - 0.5) * 0.6, true), i * (160 + Math.random() * 140));
    }
  }

  /* ---------- tovush bloklari ---------- */
  koto(midi, vol = 0.2, pan = 0, ambient = false) {
    if (!this.on || !this.ensure()) return;
    const c = this.ctx, t = c.currentTime;
    const s = c.createBufferSource(); s.buffer = this.pluckBuffer(midi, ambient ? 0.35 : 0.6);
    s.detune.setValueAtTime(-18, t); s.detune.linearRampToValueAtTime(0, t + 0.08); // kotoning egilishi
    const g = c.createGain(); g.gain.value = vol;
    const p = c.createStereoPanner ? c.createStereoPanner() : null;
    const out = ambient ? this.amb : this.sfx;
    if (p) { p.pan.value = pan; s.connect(g).connect(p); p.connect(out); p.connect(this.verbIn); }
    else { s.connect(g); g.connect(out); g.connect(this.verbIn); }
    s.start(t); s.stop(t + 3.2);
  }

  bell(midi = 57, vol = 0.12, ambient = false) {
    if (!this.on || !this.ensure()) return;
    const c = this.ctx, t = c.currentTime, f = NOTE(midi);
    const out = ambient ? this.amb : this.sfx;
    [[1, 1], [2.76, 0.45], [5.4, 0.22], [8.93, 0.1], [0.5, 0.35]].forEach(([ratio, amp], i) => {
      const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f * ratio * (1 + (Math.random() - 0.5) * 0.002);
      const g = c.createGain(); const dur = 4.5 / (1 + i * 0.6);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * amp, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(out); g.connect(this.verbIn); o.start(t); o.stop(t + dur + 0.1);
    });
  }

  noiseHit({ type = 'bandpass', f0 = 1000, f1 = f0, q = 1, dur = 0.2, vol = 0.1, attack = 0.005, verb = 0.3 }) {
    if (!this.on || !this.ensure()) return;
    const c = this.ctx, t = c.currentTime;
    const s = c.createBufferSource(); s.buffer = this.noise; const off = Math.random() * 3;
    const f = c.createBiquadFilter(); f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
    const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g); g.connect(this.sfx);
    if (verb) { const v = c.createGain(); v.gain.value = verb; g.connect(v).connect(this.verbIn); }
    s.start(t, off); s.stop(t + dur + 0.05);
  }

  tone(f0, f1, dur, vol, type = 'sine') {
    if (!this.on || !this.ensure()) return;
    const c = this.ctx, t = c.currentTime;
    const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.sfx); o.start(t); o.stop(t + dur + 0.05);
  }

  throttle(key, ms) { const n = performance.now(); if (n - (this._last[key] || 0) < ms) return false; this._last[key] = n; return true; }

  /* ---------- interfeys effektlari ---------- */
  hover() { if (!this.throttle('hover', 70)) return; this.noiseHit({ f0: 2400, f1: 1800, q: 9, dur: 0.06, vol: 0.09, verb: 0.1 }); this.tone(1250, 900, 0.05, 0.018); }
  tick() { if (!this.throttle('tick', 50)) return; this.noiseHit({ f0: 1500, f1: 1200, q: 12, dur: 0.05, vol: 0.12, verb: 0.15 }); this.tone(620, 520, 0.06, 0.04, 'triangle'); }
  click() { this.koto(SCALE[6 + ((Math.random() * 3) | 0)], 0.26, 0); }
  stamp() { this.tone(110, 45, 0.35, 0.5); this.noiseHit({ type: 'lowpass', f0: 900, f1: 120, q: 0.5, dur: 0.18, vol: 0.35, verb: 0.2 }); }
  whoosh(up = true) { this.noiseHit({ f0: up ? 300 : 2200, f1: up ? 2400 : 280, q: 1.2, dur: 0.9, vol: 0.16, attack: 0.25, verb: 0.4 }); }
  brush() { if (!this.throttle('brush', 220)) return; this.noiseHit({ type: 'highpass', f0: 2600, f1: 5200, q: 0.6, dur: 0.38, vol: 0.06, attack: 0.08, verb: 0.2 }); }
  chime() { if (!this.throttle('chime', 250)) return; this.bell(81 + [0, 3, 5][(Math.random() * 3) | 0], 0.035); }
  open() { this.bell(62, 0.11); this.whoosh(true); }
  gate() { this.bell(50, 0.16); this.noiseHit({ f0: 160, f1: 900, q: 0.8, dur: 2.2, vol: 0.18, attack: 0.9, verb: 0.6 }); }
  slash() { this.noiseHit({ type: 'highpass', f0: 7500, f1: 1600, q: 0.7, dur: 0.34, vol: 0.24, attack: 0.012, verb: 0.35 }); this.tone(3350, 3290, 1.1, 0.026); this.tone(5020, 4980, 0.7, 0.012); }
  tear() { this.noiseHit({ f0: 700, f1: 2600, q: 0.9, dur: 0.55, vol: 0.09, attack: 0.03, verb: 0.12 }); this.noiseHit({ type: 'lowpass', f0: 400, f1: 90, q: 0.6, dur: 0.6, vol: 0.12, attack: 0.02, verb: 0.2 }); }
  scroll(v) {
    if (!this.on || !this.scrG) return;
    if (v < 0.004 && !this._scr) return; this._scr = v >= 0.004;
    const t = this.ctx.currentTime, deep = this.mood === 'tunnel';
    this.scrG.gain.setTargetAtTime(Math.pow(v, 0.8) * (deep ? 0.34 : 0.2), t, v ? 0.05 : 0.14);
    this.scrBP.frequency.setTargetAtTime((deep ? 260 : 1100) + v * (deep ? 900 : 2100), t, 0.08);
  }
  chapter(i) { if (!this.throttle('chapter', 900)) return; this.koto(SCALE[i % 7], 0.2, 0); setTimeout(() => this.koto(SCALE[(i % 7) + 2], 0.13, 0.2), 130); }
  fold() { if (!this.throttle('fold', 180)) return; this.noiseHit({ f0: 900, f1: 380, q: 1.6, dur: 0.32, vol: 0.13, attack: 0.02, verb: 0.2 }); this.tone(190, 120, 0.12, 0.12, 'triangle'); }
  paper(open = true) { this.noiseHit({ f0: open ? 1400 : 2600, f1: open ? 3000 : 1200, q: 0.8, dur: 0.6, vol: 0.09, attack: 0.05, verb: 0.12 }); setTimeout(() => this.tone(240, 150, 0.09, 0.14, 'triangle'), open ? 560 : 480); }
  slide() { this.noiseHit({ f0: 500, f1: 260, q: 2.5, dur: 0.75, vol: 0.12, attack: 0.05, verb: 0.15 }); this.noiseHit({ f0: 3000, f1: 1800, q: 3, dur: 0.6, vol: 0.03, attack: 0.05, verb: 0 }); }
}

export const sound = new Sound();
