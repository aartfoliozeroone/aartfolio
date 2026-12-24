/* =====================================================================
   Kirish: siyoh samuray uzoqdan uchib keladi, katana o'ynatadi va
   ekranni kesadi. Qog'oz aynan katana uchi o'tgan chiziqdan ajraladi.
   Bitta video, uch bo'lak: kelish -> kutish (takrorlanadi) -> zarba.
   ===================================================================== */
const VS = `attribute vec2 a;uniform vec2 uRes;varying vec2 vP;
void main(){vP=(a*.5+.5)*uRes;vP.y=uRes.y-vP.y;gl_Position=vec4(a,0.,1.);}`;
const FS = `precision highp float;
varying vec2 vP;
uniform vec2 uRes,uC0,uC1;uniform vec4 uRect;uniform vec3 uK,uMist;uniform sampler2D uV,uV2;
uniform float uDpr,uTip,uOpen,uInk,uMix,uFeet;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<3;i++){s+=a*n(p);p*=2.03;a*=.5;}return s;}
vec3 sheet(vec2 px){
  vec2 q=px/uDpr;
  vec3 c=vec3(.89,.914,.886)*(.975+.05*(fbm(q*vec2(.7,.05))*.55+fbm(q*.018)*.45));
  vec2 u=(px-uRect.xy)/uRect.zw;
  if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){
    float L=dot(mix(texture2D(uV,u).rgb,texture2D(uV2,u).rgb,uMix),vec3(.299,.587,.114));
    float a=clamp((.95-L)/.88,0.,1.)*uInk;
    float fe=.02+.16*smoothstep(0.,.25,uOpen);
    a*=smoothstep(0.,.02,u.x)*smoothstep(1.,.98,u.x)*smoothstep(0.,fe,u.y)*smoothstep(1.,1.-uFeet,u.y);
    // tugmalar ostida siyoh tumanga singadi
    vec2 m=(px-vec2(uRes.x*.5,uRes.y))/uMist.xy;a*=1.-uMist.z*(1.-smoothstep(.45,1.,length(m)));
    c=mix(c,vec3(.043,.075,.06),a);
  }
  return c;
}
// katana uchining yo'li: C0-C1 vatari ustidagi egri chiziq
float bend(float s){float c=clamp(s,0.,1.);
  float f=c*(1.-c)*(uK.x+uK.y*c+uK.z*c*c);
  float d=(1.-2.*c)*(uK.x+uK.y*c+uK.z*c*c)+c*(1.-c)*(uK.y+2.*uK.z*c);
  return f+d*(s-c);}
void main(){
  vec2 px=vP;
  if(uTip<=-900.){gl_FragColor=vec4(sheet(px),1.);return;}
  vec2 ax=uC1-uC0;float len=length(ax);vec2 d=ax/len,nr=vec2(-d.y,d.x);
  float s0=dot(px-uC0,d)/len;
  // zarba o'tgan joyda qog'oz darz ochadi, keyin ikki bo'lak uchib ketadi
  float gap=smoothstep(0.,.35,uTip-s0)*3.5*uDpr*(1.-uOpen);
  float sp=uOpen*uOpen*(3.-2.*uOpen);
  vec2 off=nr*(gap+sp*(uRes.y*.62+uRes.x*.3))+d*sp*uRes.x*.10;
  vec2 A=px-off,B=px+off;
  float dA=dot(A-uC0,nr)-bend(dot(A-uC0,d)/len)*len;
  float dB=dot(B-uC0,nr)-bend(dot(B-uC0,d)/len)*len;
  vec4 c=vec4(0.);float e=.6*uDpr;
  float aA=smoothstep(-e,e,dA),aB=smoothstep(-e,e,-dB);
  if(uTip<s0){c=vec4(sheet(px),1.);}
  else if(aA>0.){c=vec4(sheet(A)*(1.-.28*(1.-smoothstep(0.,5.*uDpr,dA))),1.)*aA;}
  else if(aB>0.){c=vec4(sheet(B)*(1.-.28*(1.-smoothstep(0.,5.*uDpr,-dB))),1.)*aB;}
  // katana izi: ingichka qizil-oq chiziq, uchida yorqin
  float dl=abs(dot(px-uC0,nr)-bend(s0)*len)/uDpr;
  float vis=step(s0,uTip)*(1.-smoothstep(.02,.16,uOpen));
  float hot=exp(-max(0.,uTip-s0)*5.);
  float core=1.-smoothstep(.4,1.4+1.6*hot,dl);
  vec3 col=mix(vec3(.722,.196,.122),vec3(1.,.97,.92),hot*.8);
  c=mix(c,vec4(col,1.),core*vis);
  float gl=exp(-dl*.16)*(.18+.4*hot)*vis;
  c.rgb+=vec3(.85,.3,.18)*gl;c.a=max(c.a,gl);
  gl_FragColor=c;
}`;

const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });

/**
 * @param o.video  video manzili; o.still — video yurmasa turadigan rasm
 * @param o.marks  soniyada: landed, hold (kutish bo'lagi), windup, cut (zarba bo'lagi), end
 * @param o.crop   video kadrning qaysi qismi (telefon uchun o'rtasi)
 * @param o.tip    katana uchi: [[x,y]...] video ichida 0..1 (cut[0]..cut[1] orasida teng vaqtli)
 */
export async function createSamurai(canvas, o) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) throw new Error('no webgl');
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('link');
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const al = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
  const U = {}; for (const k of ['uRes', 'uC0', 'uC1', 'uRect', 'uK', 'uV', 'uDpr', 'uTip', 'uOpen', 'uInk', 'uV2', 'uMix', 'uMist', 'uFeet']) U[k] = gl.getUniformLocation(pr, k);
  const tex = [0, 1].map(n => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255]));
    return t;
  });
  gl.uniform1i(U.uV, 0); gl.uniform1i(U.uV2, 1);
  const put = (src, n = 0) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, tex[n]); try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src); return true; } catch { return false; } };

  const v = document.createElement('video');
  v.muted = true; v.defaultMuted = true; v.playsInline = true; v.setAttribute('playsinline', '');
  const M = o.marks, last_ = { t: 0 };
  let mode = 'wait', got = 0, ink = 0, zoom = 0, mist = 0, mix = 0, phase = 'come', cutAt = 0, tip = -1, open = 0, crop = o.crop || [0, 1];
  const useStill = async () => { if (mode !== 'wait') return; mode = 'still'; v.pause(); zoom = 1; crop = [0, 1]; try { put(await loadImg(o.still)); } catch { /* oddiy qog'oz qoladi */ } resize(); };
  // video to'liq yuklab olinadi: keyin orqaga-oldinga o'tish bir zumda bo'ladi
  const start = async () => {
    const t = setTimeout(useStill, 12000); // juda sekin internet
    const res = await fetch(o.video); if (!res.ok) throw new Error('video ' + res.status);
    const all = +res.headers.get('content-length') || 1.6e6, rd = res.body.getReader(), parts = []; let n = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; got = Math.min(1, n / all); }
    got = 1; if (mode !== 'wait') return;
    v.src = URL.createObjectURL(new Blob(parts, { type: 'video/mp4' }));
    v.addEventListener('error', useStill);
    v.addEventListener('playing', () => { clearTimeout(t); if (mode === 'wait') mode = 'video'; });
    await v.play();
  };
  // sahnani sakratish: eski kadr ustida yangi kadr sekin ochiladi
  const jump = t => { put(v, 1); mix = 1; v.currentTime = t; };

  let W = 1, H = 1, dpr = 1;
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    W = Math.round(w * dpr); H = Math.round(h * dpr); canvas.width = W; canvas.height = H; gl.viewport(0, 0, W, H);
    const [x, y, rw, rh] = o.layout(w, h);
    const P = o.tip.map(([a, b]) => [(x + a * rw) * dpr, (y + b * rh) * dpr]);
    // vatar + egri chiziq: eng kichik kvadratlar bilan 3 ta koeffitsiyent
    const a = P[0], b = P[P.length - 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
    const A = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
    S.s = P.map(p => ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L / L);
    P.forEach((p, i) => {
      const s = S.s[i], f = (-(p[0] - a[0]) * dy + (p[1] - a[1]) * dx) / L / L, q = s * (1 - s), r = [q, q * s, q * s * s];
      for (let j = 0; j < 3; j++) { for (let k = 0; k < 3; k++) A[j][k] += r[j] * r[k] + (j === k ? 1e-5 : 0); A[j][3] += r[j] * f; }
    });
    for (let i = 0; i < 3; i++) { const p = A[i][i]; for (let k = i; k < 4; k++) A[i][k] /= p; for (let j = 0; j < 3; j++) if (j !== i) { const m = A[j][i]; for (let k = i; k < 4; k++) A[j][k] -= m * A[i][k]; } }
    S.rect = [(x + crop[0] * rw) * dpr, y * dpr, (crop[1] - crop[0]) * rw * dpr, rh * dpr];
    gl.uniform2f(U.uRes, W, H); gl.uniform1f(U.uDpr, dpr);
    gl.uniform1f(U.uFeet, y + rh < h - 4 ? 0.2 : 0.02);
    S.mist = [Math.min(w * 0.62, 420) * dpr, Math.max(150, h * 0.23) * dpr];
    gl.uniform2f(U.uC0, a[0], a[1]); gl.uniform2f(U.uC1, b[0], b[1]); gl.uniform3f(U.uK, A[0][3], A[1][3], A[2][3]);
    // vatarning ekran chetigacha davomi
    const reach = (px, py, ux, uy) => { let m = 1e9; if (ux) m = Math.min(m, Math.max((0 - px) / ux, (W - px) / ux)); if (uy) m = Math.min(m, Math.max((0 - py) / uy, (H - py) / uy)); return Math.max(0, m); };
    S.s0 = -reach(a[0], a[1], -dx / L, -dy / L) / L - 0.05; S.s1 = 1 + reach(b[0], b[1], dx / L, dy / L) / L + 0.05;
  }
  const S = { s: [0, 1], s0: 0, s1: 1, rect: [0, 0, 1, 1], mist: [1, 1] };
  resize();
  if (o.calm) useStill(); else start().catch(useStill);

  const cutLen = M.cut[1] - M.cut[0];
  const strike = () => { phase = 'slash'; S.guard = performance.now(); if (mode === 'video') { v.playbackRate = 1; jump(M.windup); v.play().catch(() => {}); } };
  return {
    resize, get mode() { return mode; }, get phase() { return phase; },
    /** samuray yetib keldi: tugmalarni ko'rsatsa bo'ladi */
    get landed() { return mode === 'still' || (mode === 'video' && v.currentTime >= M.landed); },
    /** yuklash va kelish 0..1 (foiz uchun) */
    get come() { return mode === 'still' ? 1 : got * 0.7 + Math.min(1, v.currentTime / M.landed) * 0.3; },
    /** zarba: onCut — katana tegdi, onOpen — qog'oz ajraldi, onDone — tugadi */
    slash(cb) {
      S.cb = cb;
      // hali katana o'ynatayotgan bo'lsa — tezlashib zarba holatiga keladi
      if (mode === 'video' && phase === 'come') { phase = 'rush'; S.guard = performance.now(); v.playbackRate = 3; v.play().catch(() => {}); }
      else strike();
    },
    render(now) {
      const dt = Math.min(0.05, (now - last_.t) / 1000 || 0); last_.t = now;
      if (mode === 'video' && v.readyState >= 2 && !v.seeking) {
        const t = v.currentTime;
        put(v);
        if (phase === 'come' && t >= M.hold[0]) phase = 'hold';
        if (phase === 'hold' && t >= M.hold[1] - 0.05) jump(M.hold[0]);
        mix = Math.max(0, mix - dt / 0.14);
      }
      if (phase === 'hold' && v.paused && mode === 'video') v.play().catch(() => {});
      if (phase === 'rush' && (v.currentTime >= M.hold[0] || now - S.guard > 2400)) strike();
      // uzoqdan uchib kelish: kichkina nuqtadan to'liq bo'ygacha
      if (mode === 'video') zoom = Math.min(1, zoom + dt / 1.9);
      ink = Math.min(1, ink + dt * (mode === 'wait' ? 0 : mode === 'still' ? 1.4 : 5));
      mist += ((this.landed && (phase === 'come' || phase === 'hold') ? 1 : 0) - mist) * (1 - Math.pow(0.004, dt));
      if (phase === 'slash') {
        const vid = mode === 'video' && now - S.guard < 2500; // video to'xtab qolsa ham sayt ochiladi
        if (!cutAt && (!vid || (!v.seeking && v.currentTime >= M.cut[0] && v.currentTime < M.end))) { cutAt = now - (vid ? (v.currentTime - M.cut[0]) * 1000 : 0); S.cb.onCut && S.cb.onCut(); }
        if (cutAt) {
          const k = (now - cutAt) / 1000 / cutLen, n = S.s.length - 1;
          // uch videoda turgan joy; undan tashqarida chiziq ekran chetigacha davom etadi
          if (k < 1) { const f = Math.max(0, k) * n, i = Math.min(n - 1, Math.floor(f)); tip = S.s[i] + (S.s[i + 1] - S.s[i]) * (f - i); if (k < 0.1) tip = S.s0 + (tip - S.s0) * (k / 0.1); }
          else tip = Math.min(S.s1, 1 + (S.s1 - 1) * (k - 1) * 5);
          const after = (now - cutAt) / 1000 - cutLen - 0.22;
          if (after > 0) {
            if (!S.opened) { S.opened = true; S.cb.onOpen && S.cb.onOpen(); }
            tip = S.s1; open = Math.min(1, after / 1.3);
            if (open >= 1 && !S.done) { S.done = true; phase = 'done'; v.pause(); if (v.src) URL.revokeObjectURL(v.src); v.removeAttribute('src'); v.load(); S.cb.onDone && S.cb.onDone(); }
          }
        }
      }
      // masshtab: uzoqda kichkina, yengil to'lqinlanib yaqinlashadi
      const e = zoom * zoom * (3 - 2 * zoom), z = 0.1 + 0.9 * e, q = 1 - e, R = S.rect;
      const cx = W * (0.5 + 0.17 * q * Math.cos(zoom * 4.2)), cy = H * (0.5 - 0.2 * q + 0.03 * q * Math.sin(zoom * 9));
      gl.uniform4f(U.uRect, cx + (R[0] - W / 2) * z, cy + (R[1] - H / 2) * z, R[2] * z, R[3] * z);
      gl.uniform3f(U.uMist, S.mist[0], S.mist[1], mist); gl.uniform1f(U.uMix, mix);
      gl.uniform1f(U.uInk, ink); gl.uniform1f(U.uTip, cutAt ? tip : -1e3); gl.uniform1f(U.uOpen, open);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
  };
}
