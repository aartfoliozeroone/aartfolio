/* =====================================================================
   DARVOZA VA YO'LAK (Three.js): oy-darvoza (shamolda tebranuvchi
   daraxtlar) va uning ortidagi yo'lak bitta fotodan 3D qutiga
   proyeksiya qilinadi ("tour into the picture"). Kamera darvozadan
   o'tadi, yo'lak bo'ylab uchadi, o'rtada 360° aylanadi va oxiridagi
   eshik — portal — oldida to'g'rilanadi.
   ===================================================================== */
import {
  Scene, PerspectiveCamera, Color, PlaneGeometry, BufferGeometry, Float32BufferAttribute, Mesh, Points,
  ShaderMaterial, TextureLoader, SRGBColorSpace, LinearFilter, DoubleSide, AdditiveBlending, MathUtils, Vector3,
} from 'three';

const clamp = MathUtils.clamp;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const smoother = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); };

/* Yo'lak fotosi (arch-hall, 1536×1024): yo'qolish nuqtasi, fokus, quti o'lchamlari.
   Foto-kamera koordinatalari: kamera (0,0,0), −Z bo'ylab qaraydi, pol Y=−1. */
const HALL = { W: 1536, H: 1024, Vx: 758, Vy: 578, f: 1000, w: 1.56, c: 2.1, d: 22.7 };
/* Oy-darvoza fotosi (arch-moon, 1536×1024): teshik markazi va radiusi (px) */
const MOON = { W: 1536, H: 1024, hx: 764, hy: 570, hr: 190 };
const GATE_Z = -3.7;      // darvoza tekisligi (yo'lak fotosi shu chuqurlikdan boshlab to'liq)
const HOLE_R = 1.62;      // teshik radiusi, dunyo birligida
const HOLE_Y = 0.52;

export function buildDive({ renderer, onReady }) {
  const loader = new TextureLoader();
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const tex = (url, srgb = true) => {
    const t = loader.load(url, () => { pending--; if (!pending && onReady) onReady(); });
    if (srgb) t.colorSpace = SRGBColorSpace;
    t.anisotropy = aniso;
    return t;
  };
  let pending = 3;
  const tMoon = tex('assets/img/arch-moon.webp');
  const tWind = tex('assets/img/moon-wind.png', false); tWind.minFilter = LinearFilter; tWind.generateMipmaps = false;
  const tHall = tex('assets/img/arch-hall.webp');

  const scene = new Scene();
  scene.background = new Color('#0b1512');
  const camera = new PerspectiveCamera(54, 1, 0.03, 60);

  /* ---------- yo'lak: foto-proyeksiya qilingan quti ---------- */
  const { w, c, d } = HALL;
  const hallMat = new ShaderMaterial({
    side: DoubleSide,
    uniforms: { uTex: { value: tHall }, uV: { value: [HALL.Vx, HALL.Vy] }, uF: { value: HALL.f }, uS: { value: [HALL.W, HALL.H] }, uGlow: { value: 0 }, uTime: { value: 0 } },
    vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `
      uniform sampler2D uTex; uniform vec2 uV; uniform float uF; uniform vec2 uS; uniform float uGlow; uniform float uTime;
      varying vec3 vW;
      void main(){
        float z = -vW.z; if (z < .05) discard;
        vec2 px = vec2(uV.x + uF * vW.x / z, uV.y - uF * vW.y / z);
        vec2 uv = vec2(px.x / uS.x, 1. - px.y / uS.y);
        vec4 col = texture2D(uTex, clamp(uv, .0008, .9992));
        float o = max(max(-uv.x, uv.x - 1.), max(-uv.y, uv.y - 1.));
        col.rgb *= 1. - smoothstep(0., .04, o) * .75;
        if (col.a < .5) discard;
        // eshikdan sizib chiqayotgan portal nuri: oxirgi devor va pol yorishadi
        float near = smoothstep(${(d * 0.55).toFixed(2)}, ${d.toFixed(2)}, z);
        vec2 dc = (px - vec2(${(HALL.Vx).toFixed(1)}, 580.)) / vec2(70., 60.);
        float halo = exp(-dot(dc, dc) * .6) * near;
        col.rgb += vec3(.018, .05, .036) * halo * uGlow * (1. + .15 * sin(uTime * 3.));
        gl_FragColor = vec4(col.rgb, 1.);
      }`,
  });
  const len = d - (-GATE_Z) + 0.02;
  const zc = GATE_Z - len / 2 - 0.02; // darvoza tekisligidan orqada: chetlari devorga chiqib qolmasin
  const floor = new Mesh(new PlaneGeometry(2 * w, len), hallMat); floor.rotation.x = -Math.PI / 2; floor.position.set(0, -1, zc);
  const ceil = new Mesh(new PlaneGeometry(2 * w, len), hallMat); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, c, zc);
  const left = new Mesh(new PlaneGeometry(len, 1 + c), hallMat); left.rotation.y = Math.PI / 2; left.position.set(-w, (c - 1) / 2, zc);
  const right = new Mesh(new PlaneGeometry(len, 1 + c), hallMat); right.rotation.y = -Math.PI / 2; right.position.set(w, (c - 1) / 2, zc);
  const back = new Mesh(new PlaneGeometry(2 * w, 1 + c), hallMat); back.position.set(0, (c - 1) / 2, -d);
  scene.add(floor, ceil, left, right, back);

  /* ---------- eshik ortidagi portal ---------- */
  const portalMat = new ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uPow: { value: 0.4 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
    fragmentShader: PORTAL_FS,
  });
  const portal = new Mesh(new PlaneGeometry(3.2, 3.2), portalMat);
  // eshik markazi (px 758, 580) → dunyo koordinatasi orqa devorda
  portal.position.set((758 - HALL.Vx) / HALL.f * (d + 0.4), (HALL.Vy - 580) / HALL.f * (d + 0.4), -d - 0.4);
  scene.add(portal);

  /* ---------- oy-darvoza: shamolda tebranuvchi daraxtlar ---------- */
  const mW = HOLE_R / (MOON.hr / MOON.W), mH = mW * MOON.H / MOON.W;
  const moonMat = new ShaderMaterial({
    transparent: true, depthWrite: true,
    uniforms: { uTex: { value: tMoon }, uWind: { value: tWind }, uTime: { value: 0 }, uFade: { value: 1 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
    fragmentShader: `
      uniform sampler2D uTex, uWind; uniform float uTime, uFade; varying vec2 vUv;
      void main(){
        vec3 wm = texture2D(uWind, vUv).rgb;
        float s = wm.r, ph = wm.g * 6.2832, plum = wm.b, t = uTime;
        // shamol: sekin to'lqin + to'satdan esish + mayda titrash
        float gust = .55 + .45 * sin(t * .43 + vUv.x * 1.7) * sin(t * .19 + 1.3);
        float sp = mix(1.15, 1.7, plum);
        float sway = sin(t * sp + ph * 2.2) * .65 + sin(t * sp * 1.9 + ph * 4.7 + vUv.y * 7.) * .3;
        float flut = sin(t * 7.3 + vUv.x * 120. + vUv.y * 70. + ph * 9.) * .18;
        vec2 off = vec2((sway * gust + flut) * .0052, (cos(t * sp * 1.3 + ph * 3.1) * gust * .4 + flut) * .0026) * s * mix(1., 1.35, plum);
        vec4 col = texture2D(uTex, vUv - off);
        if (col.a < .02) discard;
        gl_FragColor = vec4(col.rgb, col.a * uFade);
      }`,
  });
  const moon = new Mesh(new PlaneGeometry(mW, mH), moonMat);
  // teshik markazi (hx,hy) dunyoda (0, HOLE_Y, GATE_Z) ga tushadi
  moon.position.set(-(MOON.hx / MOON.W - 0.5) * mW, HOLE_Y + (MOON.hy / MOON.H - 0.5) * mH, GATE_Z);
  moon.renderOrder = 2;
  scene.add(moon);

  /* ---------- qor ---------- */
  const SN = innerWidth < 760 ? 700 : 1400;
  const sg = new BufferGeometry(), sp = new Float32Array(SN * 3), sph = new Float32Array(SN);
  for (let i = 0; i < SN; i++) { sp[i * 3] = (Math.random() - 0.5) * 16; sp[i * 3 + 1] = Math.random() * 9 - 2; sp[i * 3 + 2] = GATE_Z + 0.2 + Math.random() * 11; sph[i] = Math.random() * 100; }
  sg.setAttribute('position', new Float32BufferAttribute(sp, 3));
  sg.setAttribute('phase', new Float32BufferAttribute(sph, 1));
  const snowMat = new ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uTime: { value: 0 }, uPR: { value: renderer.getPixelRatio() }, uFade: { value: 1 } },
    vertexShader: `
      attribute float phase; uniform float uTime, uPR; varying float vA;
      void main(){
        vec3 p = position;
        p.y = mod(p.y - uTime * (.35 + fract(phase) * .3) + 2., 9.) - 2.;
        p.x += sin(uTime * .6 + phase) * .25 + sin(uTime * .23 + phase * 1.7) * .4;
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (2.2 + fract(phase * 7.) * 3.) * uPR * (3. / -mv.z);
        vA = smoothstep(.15, .9, -mv.z) * smoothstep(14., 6., -mv.z);
      }`,
    fragmentShader: `
      uniform float uFade; varying float vA;
      void main(){ vec2 q = gl_PointCoord - .5; float a = smoothstep(.5, .1, length(q)); gl_FragColor = vec4(vec3(.93,.95,.98), a * vA * .9 * uFade); }`,
  });
  const snow = new Points(sg, snowMat); snow.frustumCulled = false; snow.renderOrder = 3; scene.add(snow);

  /* ---------- kamera yo'li ---------- */
  const START = { y: HOLE_Y * 0.92, z: GATE_Z + 7.2 };
  let aspect = 1;
  const CORE = HALL.H / 2 / HALL.f; // foto vertikal yarim-tangensi
  function resize(a) {
    aspect = a;
    // foto ekranni "cover" qilib to'ldirsin
    const halfV = aspect > HALL.W / HALL.H ? (HALL.W / 2 / HALL.f) / aspect : CORE;
    camera.fov = MathUtils.radToDeg(2 * Math.atan(halfV));
    camera.aspect = aspect; camera.updateProjectionMatrix();
    // boshlang'ich masofa: darvoza ekrandan keng bo'lsin
    const hv = Math.tan(MathUtils.degToRad(camera.fov / 2)), hh = hv * aspect;
    const maxZ = Math.min((mH / 2 - Math.abs(moon.position.y - START.y) - 0.3) / hv, (mW / 2 - 0.3) / hh);
    START.z = GATE_Z + clamp(maxZ, 3.2, 9.5);
  }

  const S = { glow: 0, flash: 0, roll: 0, speed: 0, z: START.z };
  let lastZ = START.z;
  function update(dp, time, dt, mx, my) {
    // A: darvozaga yaqinlashish (0 → .3), B: yo'lak (.3 → .9), C: portal (.9 → 1)
    const a = smoother(0, 0.3, dp), b = smooth(0.3, 0.92, dp);
    const zA = MathUtils.lerp(START.z, GATE_Z - 0.4, a);
    const zEnd = -d * 0.86;
    let z = dp < 0.3 ? zA : MathUtils.lerp(GATE_Z - 0.4, zEnd, b * (0.75 + 0.25 * b));
    z = MathUtils.lerp(z, -d * 0.985, smooth(0.8, 1, dp)); // oxirida girdob butun ekranni egallaydi
    const y = MathUtils.lerp(START.y, 0.02, smooth(0.05, 0.34, dp));
    camera.position.set(mx * 0.12 * (1 - b), y - my * 0.07 * (1 - b), z);
    camera.lookAt(mx * 0.06 * (1 - b), y - my * 0.04 * (1 - b), z - 10);
    // o'rtada 360°: yo'lakning 22–78% qismida bitta to'liq aylanish
    const roll = smoother(0.22, 0.78, b) * Math.PI * 2;
    camera.rotateZ(-roll);
    S.roll = roll;
    S.speed = Math.abs(z - lastZ) / Math.max(dt, 1e-3); lastZ = z; S.z = z;
    // portal: eshikka yaqinlashganda yorug'lik kuchayadi
    S.glow = smooth(0.55, 0.97, dp);
    S.flash = smooth(0.955, 1.0, dp);
    hallMat.uniforms.uGlow.value = S.glow;
    hallMat.uniforms.uTime.value = time;
    portalMat.uniforms.uTime.value = time;
    portalMat.uniforms.uPow.value = 0.8 + S.glow * 0.1 - smooth(0.76, 0.95, dp) * 0.38; // yaqinda oqarib ketmasin
    moonMat.uniforms.uTime.value = time;
    snowMat.uniforms.uTime.value = time;
    snowMat.uniforms.uFade.value = 1 - smooth(0.26, 0.4, dp);
    moon.visible = z > GATE_Z - 0.6;
    snow.visible = snowMat.uniforms.uFade.value > 0.01;
    return S;
  }

  return { scene, camera, update, resize };
}

/* eshik ortidagi portal: aylanuvchi nefrit-siyoh girdobi (oqarib ketmaydi) */
export const PORTAL_FS = `
  uniform float uTime, uPow; varying vec2 vUv;
  float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
    return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
  float fbm(vec2 p){ float s = 0., a = .5; for(int i=0;i<5;i++){ s += a*n(p); p = p*2.03 + 1.7; a *= .5; } return s; }
  void main(){
    vec2 q = vUv - .5; float r = length(q) * 2., a = atan(q.y, q.x);
    float sw = a + r * 3.2 - uTime * .9;
    float f = fbm(vec2(cos(sw), sin(sw)) * 1.6 + r * 2.5 - uTime * .35);
    float arms = pow(.5 + .5 * sin(sw * 3. + f * 4.), 3.);
    float core = exp(-r * r * 9.);
    vec3 col = vec3(.035, .08, .06);
    col += vec3(.36, .74, .56) * arms * (1. - r) * 1.3;
    col += vec3(.7, .9, .74) * f * (1. - r) * .35;
    col += vec3(.82, .95, .87) * core * .45;
    col = pow(col * uPow, vec3(2.2));
    gl_FragColor = vec4(col, 1.);
  }`;
