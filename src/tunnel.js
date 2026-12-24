/* =====================================================================
   ISHLAR SAYOHATI (Three.js): avval darvoza va yo'lak (dive.js),
   eshikdagi portaldan so'ng — portal girdobi ichidagi ishlar spirali.
   ===================================================================== */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, FogExp2, Vector2, Vector3, Quaternion, Euler, Matrix4,
  CatmullRomCurve3, PlaneGeometry, CylinderGeometry, BufferGeometry, Float32BufferAttribute, MeshBasicMaterial, InstancedMesh,
  Mesh, Group, CanvasTexture, TextureLoader, VideoTexture, SRGBColorSpace, Points, ShaderMaterial,
  AdditiveBlending, BackSide, Raycaster, ACESFilmicToneMapping, NoToneMapping, MathUtils,
} from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildDive } from './dive.js';

const VOID = new Color('#0f1d18');      // portal ichi: qarag'ay-siyoh (keyingi bo'lim foni bilan bir xil)
const smooth = (a, b, x) => { const t = MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

export function webglOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
}

export function createTunnel({ canvas, works, onFocus, onHover, onOpen, onDiveReady, onMode }) {
  const small = Math.min(innerWidth, innerHeight) < 700;
  const weak = small || (navigator.hardwareConcurrency || 4) <= 4;
  const renderer = new WebGLRenderer({ canvas, antialias: !weak, powerPreference: 'high-performance', alpha: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio, weak ? 1.25 : 1.75));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = SRGBColorSpace;

  const dive = buildDive({ renderer, onReady: onDiveReady });

  const scene = new Scene();
  scene.background = VOID.clone();
  scene.fog = new FogExp2(VOID.clone(), 0.085);
  const camera = new PerspectiveCamera(small ? 70 : 58, 1, 0.05, 90);

  /* ---------- yo'l ---------- */
  const N = works.length;
  const SPACING = 5.2;
  const LEAD = 9, TAIL = 11;
  const total = LEAD + N * SPACING + TAIL;
  const pts = [];
  for (let z = 0; z <= total + 6; z += 6) pts.push(new Vector3(0, 0, -z));
  const curve = new CatmullRomCurve3(pts, false, 'catmullrom', 0.4);
  const LEN = curve.getLength();
  const uAt = d => MathUtils.clamp(d / LEN, 0, 1);
  const frame = (u) => {
    const p = curve.getPointAt(u), t = curve.getTangentAt(u);
    const yaw = Math.atan2(t.x, t.z);
    return { p, t, yaw };
  };

  /* ---------- portal girdobi: yo'l atrofidagi oqayotgan nur va siyoh ---------- */
  const vortexMat = new ShaderMaterial({
    side: BackSide, depthWrite: false, fog: false,
    uniforms: { uTime: { value: 0 }, uCam: { value: new Vector3() }, uLen: { value: LEN + 80 }, uFlash: { value: 0 }, uEnd: { value: 0 } },
    vertexShader: `varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `
      uniform float uTime, uLen, uFlash, uEnd; uniform vec3 uCam; varying vec2 vUv; varying vec3 vW;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
        return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      float fbm(vec2 p){ float s = 0., a = .5; for(int i=0;i<5;i++){ s += a*n(p); p = p*2.07 + 3.1; a *= .5; } return s; }
      void main(){
        // sokin girdob: qorong'i yashil bo'shliqda sekin aylanayotgan tuman tasmalari
        float along = vUv.y * uLen, a = vUv.x * 6.28318;
        float tw = a + along * .055 + uTime * .12;
        vec2 ring = vec2(cos(tw), sin(tw));               // aylana bo'ylab uzluksiz (chok yo'q)
        float f = fbm(ring * 1.5 + vec2(along * .09 + uTime * .28, 3.7));
        float g = fbm(ring * 2.6 + vec2(-along * .16 - uTime * .4, f * 2.2));
        float arm = pow(.5 + .5 * sin(a * 2. + along * .3 + uTime * .55 + f * 4.5), 3.);
        vec3 col = mix(vec3(.05, .1, .083), vec3(.1, .2, .165), f);
        col += vec3(.3, .5, .42) * arm * g * .85;
        col += vec3(.62, .74, .66) * pow(g, 4.) * .45;
        float dist = length(vW - uCam);
        col = mix(col, vec3(.059, .114, .094), smoothstep(12., 38., dist));
        col *= .5 + .5 * smoothstep(2., 9., dist);
        col = mix(col, vec3(.059, .114, .094), uEnd);
        col = pow(col, vec3(2.2));
        gl_FragColor = vec4(col, 1.);
      }`,
  });
  const vortex = new Mesh(new CylinderGeometry(7.5, 7.5, LEN + 80, 64, 1, true), vortexMat);
  vortex.rotation.x = Math.PI / 2; vortex.position.set(0, 1.55, -(LEN + 80) / 2 + 20); // uzoq cheti tuman ortida qoladi
  vortex.renderOrder = -1;
  scene.add(vortex);

  const m4 = new Matrix4();
  /* ---------- spiral devor: yuzlab kichik kartalar ---------- */
  const loader = new TextureLoader();
  const loaded = new WeakSet();
  const load = url => { const t = loader.load(url, x => { x.colorSpace = SRGBColorSpace; x.needsUpdate = true; loaded.add(x); }); t.colorSpace = SRGBColorSpace; return t; };
  const posters = works.map(w => load(w.poster));
  const helix = new Group(); scene.add(helix);
  const wallMats = [];
  {
    const wall = works.flatMap((w, i) => (w.stills && w.stills.length ? w.stills.map(load) : [posters[i]]));
    const K = wall.length;
    const M = weak ? 132 : 228, R = small ? 1.75 : 2.15, dTh = 0.56, dZ = (LEN + 6) / M;
    const per = Math.ceil(M / K) + 1;
    const geo = new PlaneGeometry(0.92, 0.52);
    const ims = wall.map(t => {
      const mat = new MeshBasicMaterial({ map: t, color: new Color(0.5, 0.5, 0.52), toneMapped: false, transparent: true, opacity: 0 });
      wallMats.push(mat);
      const m = new InstancedMesh(geo, mat, per); m.count = 0; helix.add(m); return m;
    });
    for (let j = 0; j < M; j++) {
      const im = ims[(j * 7) % K], th = j * dTh, z = 2 - j * dZ;
      const r = R + Math.sin(j * 1.7) * 0.12;
      const pos = new Vector3(Math.cos(th) * r, Math.sin(th) * r, z);
      const qq = new Quaternion().setFromEuler(new Euler(Math.sin(th) * 0.38, -Math.cos(th) * 0.38, Math.sin(j * 2.3) * 0.12));
      const s = 0.8 + ((j * 37) % 11) / 11 * 0.45;
      m4.compose(pos, qq, new Vector3(s, s, s));
      im.setMatrixAt(im.count++, m4);
    }
    ims.forEach(m => { m.instanceMatrix.needsUpdate = true; });
    helix.position.set(0, 1.55, 0);
  }

  /* ---------- chiqish portali (oxirida) ---------- */
  const exitTex = radialTexture('rgba(150,205,178,1)', 'rgba(60,120,96,0)');
  const exit = new Mesh(new PlaneGeometry(16, 16), new MeshBasicMaterial({ map: exitTex, transparent: true, depthWrite: false, fog: false, toneMapped: false, blending: AdditiveBlending }));
  { const { p, yaw } = frame(1); exit.position.copy(p).add(new Vector3(0, 1.6, 0)); exit.rotation.y = yaw + Math.PI; }
  scene.add(exit);

  /* ---------- ishlar kartalari ---------- */
  const cardGeo = new PlaneGeometry(1.15, 0.65);
  const matGeo = new PlaneGeometry(1.23, 0.73);
  const cards = works.map((w, i) => {
    const tex = posters[i];
    const mat = new MeshBasicMaterial({ map: tex, color: new Color(0.8, 0.8, 0.8), transparent: true, toneMapped: false, opacity: 0 });
    const g = new Group();
    const pic = new Mesh(cardGeo, mat); pic.position.z = 0.004; pic.userData.index = i;
    const back = new Mesh(matGeo, new MeshBasicMaterial({ color: new Color('#0b1511'), transparent: true }));
    back.renderOrder = 1; pic.renderOrder = 2;
    g.add(back, pic);
    const d = LEAD + i * SPACING + SPACING * 0.5;
    const ang = i * 2.35 + 0.4;
    scene.add(g);
    return { g, pic, mat, back, poster: tex, d, u: uAt(d), ang, hover: 0, focus: 0, ld: 0 };
  });
  const startU = uAt(0.5), endU = uAt(LEN - 4.2);
  const uFor = i => cards[i] ? uAt(cards[i].d - 2.25) : 0;
  const travelP = u => (u - startU) / (endU - startU);

  /* ---------- zarrachalar: qor va uchqunlar ---------- */
  const PN = weak ? 380 : 800;
  const pg = new BufferGeometry();
  const pp = new Float32Array(PN * 3), pc = new Float32Array(PN * 3), ps = new Float32Array(PN), ph = new Float32Array(PN);
  for (let i = 0; i < PN; i++) {
    pp[i * 3] = (Math.random() - 0.5) * 9; pp[i * 3 + 1] = Math.random() * 5; pp[i * 3 + 2] = -Math.random() * 18;
    const firefly = Math.random() < 0.34;
    const c = firefly ? new Color(Math.random() < 0.5 ? '#8cc0a7' : '#ffd48a') : new Color('#dfe5ee');
    pc[i * 3] = c.r; pc[i * 3 + 1] = c.g; pc[i * 3 + 2] = c.b;
    ps[i] = firefly ? 5 + Math.random() * 5 : 7 + Math.random() * 9; ph[i] = Math.random() * 100 + (firefly ? 1000 : 0);
  }
  pg.setAttribute('position', new Float32BufferAttribute(pp, 3));
  pg.setAttribute('color', new Float32BufferAttribute(pc, 3));
  pg.setAttribute('size', new Float32BufferAttribute(ps, 1));
  pg.setAttribute('phase', new Float32BufferAttribute(ph, 1));
  const pMat = new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uCam: { value: new Vector3() }, uPR: { value: renderer.getPixelRatio() }, uFade: { value: 1 } },
    vertexShader: `
      attribute vec3 color; attribute float size; attribute float phase;
      uniform float uTime; uniform vec3 uCam; uniform float uPR;
      varying vec3 vC; varying float vA; varying float vF;
      void main(){
        float ff = step(999.0, phase);
        vec3 p = position;
        float t = uTime * (ff > .5 ? .35 : .55) + phase;
        p.y = mod(p.y - uTime * (ff > .5 ? -.05 : .28) + phase, 5.0) - .3;
        p.x += sin(t * 1.3) * .35 + sin(t * .37) * .5;
        p.z += cos(t * .9) * .25;
        vec3 w = vec3(uCam.x + p.x, uCam.y - 1.6 + p.y, uCam.z + mod(p.z - uCam.z + 16.0, 18.0) - 16.0);
        vec4 mv = modelViewMatrix * vec4(w, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = size * uPR * (2.2 / -mv.z);
        vC = color; vF = ff;
        vA = smoothstep(16.0, 6.0, -mv.z) * smoothstep(.2, .9, -mv.z) * (ff > .5 ? (.55 + .45 * sin(t * 4.0)) : .4);
      }`,
    fragmentShader: `
      varying vec3 vC; varying float vA; varying float vF; uniform float uFade;
      void main(){
        vec2 d = gl_PointCoord - .5;
        float r = vF > .5 ? length(d) * 2.0 : length(d * vec2(1.0, 1.8)) * 2.0;
        float a = vF > .5 ? exp(-r * r * 4.0) : smoothstep(1.0, .55, r);
        gl_FragColor = vec4(vC * (vF > .5 ? 1.6 : .55), a * vA * uFade);
      }`,
  });
  const particles = new Points(pg, pMat); particles.frustumCulled = false; scene.add(particles);

  /* ---------- post-processing ---------- */
  const composer = new EffectComposer(renderer);
  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);
  const bloom = new UnrealBloomPass(new Vector2(256, 256), weak ? 0.75 : 0.95, 0.55, 0.72);
  composer.addPass(bloom);
  const grade = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uWhite: { value: 0 }, uRes: { value: new Vector2(1, 1) }, uZoom: { value: 0 }, uFlash: { value: 0 }, uVig: { value: 0.75 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform sampler2D tDiffuse; uniform float uTime, uWhite, uZoom, uFlash, uVig; uniform vec2 uRes; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){
        vec2 c = vUv - .5; float r = dot(c, c);
        vec2 off = c * r * .012;
        vec3 col = vec3(texture2D(tDiffuse, vUv + off).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - off).b);
        // tezlik: markazga yo'nalgan radial xiralik (portalga sho'ng'ish hissi)
        if (uZoom > .001) {
          vec3 acc = col; float wsum = 1.;
          float j = h(vUv * uRes + uTime) * .5;
          for (int i = 1; i < 9; i++) {
            float k = (float(i) + j) / 9.;
            acc += texture2D(tDiffuse, .5 + c * (1. - uZoom * k * .16)).rgb; wsum += 1.;
          }
          col = mix(col, acc / wsum, smoothstep(.0, .06, r));
        }
        col *= 1.0 - smoothstep(.12, .62, r) * uVig;
        col += (h(vUv * uRes + uTime) - .5) * .045;
        // eshikdan o'tish: oq chaqnash emas, bir lahzalik siyoh qorong'iligi (chetdan markazga yopiladi)
        float fl = smoothstep(0., 1., uFlash * (1. + 2.2 * r)) * .76; // to'liq qoraytirmaydi: girdob ko'rinib turadi
        col = mix(col, vec3(.0588, .1137, .0941), fl);
        col = mix(col, vec3(.0588, .1137, .0941), uWhite);
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  // grade tone-mapping'dan keyin: chaqnash va qog'oz ranglari ekranda aynan shunday ko'rinadi
  composer.addPass(new OutputPass());
  composer.addPass(grade);

  /* ---------- holat ---------- */
  let target = 0, cur = 0, diveT = 0, diveC = 0, active = false, raf = 0, last = performance.now(), time = 0, mode = '';
  const mouse = new Vector2(0, 0), mouseS = new Vector2(0, 0), ray = new Raycaster(), ndc = new Vector2(-9, -9);
  let hovered = -1, focused = -1, pointerInside = false;
  const tmp = new Vector3(), look = new Vector3(), up = new Vector3(0, 1, 0);

  const vid = document.createElement('video');
  vid.muted = true; vid.loop = true; vid.playsInline = true; vid.preload = 'none'; vid.crossOrigin = 'anonymous';
  let vtex = null, vFor = -1, vTimer = 0;
  function previewFocus(i) {
    clearTimeout(vTimer);
    if (vFor >= 0 && vFor !== i) { cards[vFor].mat.map = cards[vFor].poster; cards[vFor].mat.needsUpdate = true; vid.pause(); vFor = -1; }
    if (i < 0 || weak) return;
    vTimer = setTimeout(() => {
      if (!active) return;
      vid.src = works[i].video; vid.currentTime = 0;
      vid.play().then(() => {
        if (focused !== i) return;
        const swap = () => {
          if (focused !== i) return;
          if (!vtex) { vtex = new VideoTexture(vid); vtex.colorSpace = SRGBColorSpace; }
          cards[i].mat.map = vtex; cards[i].mat.needsUpdate = true; vFor = i;
        };
        // birinchi kadr tayyor bo'lmaguncha posterda qolamiz (aks holda karta bo'sh ko'rinadi)
        if ('requestVideoFrameCallback' in vid) vid.requestVideoFrameCallback(swap); else setTimeout(swap, 120);
      }).catch(() => {});
    }, 450);
  }

  function resize() {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    renderer.setSize(w, h, false); composer.setSize(w, h);
    bloom.resolution.set(w / 2, h / 2);
    grade.uniforms.uRes.value.set(w, h);
    camera.aspect = w / h;
    camera.fov = w / h < 0.8 ? 74 : 58;
    camera.updateProjectionMatrix();
    dive.resize(w / h);
  }

  function setMode(m) {
    if (m === mode) return; mode = m;
    if (m === 'dive') { renderPass.scene = dive.scene; renderPass.camera = dive.camera; renderer.toneMapping = NoToneMapping; bloom.strength = weak ? 0.42 : 0.5; bloom.threshold = 0.82; grade.uniforms.uVig.value = 0.55; }
    else { renderPass.scene = scene; renderPass.camera = camera; renderer.toneMapping = ACESFilmicToneMapping; bloom.strength = weak ? 0.75 : 0.95; bloom.threshold = 0.72; grade.uniforms.uVig.value = 0.75; }
    if (m === 'dive' && hovered !== -1) { hovered = -1; onHover && onHover(-1); }
    onMode && onMode(m);
  }

  function tickDive(dt) {
    const S = dive.update(diveC, time, dt, mouseS.x, mouseS.y);
    grade.uniforms.uFlash.value = S.flash;
    grade.uniforms.uZoom.value = MathUtils.clamp(S.speed / 26, 0, 1) * 0.9 + S.flash * 0.5;
    grade.uniforms.uWhite.value = 0;
    if (focused !== -1) { focused = -1; onFocus && onFocus(-1); previewFocus(-1); }
  }

  function tickSpiral(dt) {
    const travel = MathUtils.clamp((cur - 0.06) / 0.86, 0, 1);
    const u = MathUtils.lerp(startU, endU, travel);
    const p = curve.getPointAt(u), ahead = curve.getPointAt(Math.min(1, u + 3.2 / LEN));
    const t = curve.getTangentAt(u), side = tmp.set(t.z, 0, -t.x).normalize();
    camera.position.copy(p).add(new Vector3(0, 1.55 + Math.sin(time * 0.9) * 0.012, 0)).addScaledVector(side, mouseS.x * 0.18);
    camera.position.y += mouseS.y * 0.1;
    look.copy(ahead).add(new Vector3(0, 1.5 - mouseS.y * 0.25, 0)).addScaledVector(side, mouseS.x * 0.55);
    camera.up.copy(up);
    camera.lookAt(look);
    camera.rotateZ(Math.sin(cur * Math.PI * 2) * 0.05 + mouseS.x * 0.03);

    helix.rotation.z = cur * Math.PI * 2.4 + time * 0.025;

    const twist = cur * Math.PI * 1.35 + time * 0.03;
    let best = -1, bd = Infinity;
    cards.forEach((c, i) => {
      const f = frame(c.u), a = c.ang + twist;
      const r = 0.78 + Math.sin(time * 0.6 + i) * 0.02;
      const n = new Vector3(Math.cos(f.yaw), 0, -Math.sin(f.yaw));
      c.g.position.copy(f.p).addScaledVector(n, Math.cos(a) * r).add(new Vector3(0, 1.58 + Math.sin(a) * r * 0.82, 0));
      c.g.rotation.set(0, f.yaw + Math.PI - Math.cos(a) * 0.42, Math.sin(time * 0.5 + i) * 0.02);
      const ahead = c.d - u * LEN;
      if (ahead > 0.85 && ahead < bd) { bd = ahead; best = i; }
      c.hover += ((hovered === i ? 1 : 0) - c.hover) * (1 - Math.pow(0.001, dt));
      c.focus += ((focused === i ? 1 : 0) - c.focus) * (1 - Math.pow(0.01, dt));
      c.ld = Math.min(1, c.ld + (loaded.has(c.poster) ? dt * 2.5 : 0));
      const s = 1 + c.hover * 0.07 + c.focus * 0.05;
      c.g.scale.setScalar(s);
      const b = 0.62 + c.focus * 0.22 + c.hover * 0.16;
      c.mat.color.setRGB(b, b, b);
      const dist = c.d - u * LEN, op = smooth(0.45, 1.35, dist);
      c.mat.opacity = op * c.ld;
      c.back.material.opacity = op;
      c.g.visible = op > 0.01;
    });
    wallMats.forEach(m => {
      if (!m.transparent || !loaded.has(m.map)) return;
      m.opacity = Math.min(1, m.opacity + dt * 2);
      if (m.opacity >= 1) { m.transparent = false; m.needsUpdate = true; }
    });
    if (travel <= 0.001) best = -1;
    if (best !== focused) { focused = best; onFocus && onFocus(best); previewFocus(best); }

    // kirish: eshik portalidan chiqish chaqnashi so'nadi; oxirida — chiqish portali va qog'oz
    const flashIn = 1 - smooth(0, 0.032, cur);
    // oxiri: girdob tinib, xizmatlar bo'limining fon rangiga singib ketadi (oq chaqnash yo'q)
    grade.uniforms.uFlash.value = flashIn;
    grade.uniforms.uZoom.value = flashIn * 0.8;
    grade.uniforms.uWhite.value = smooth(0.925, 0.995, cur);
    vortexMat.uniforms.uEnd.value = smooth(0.84, 0.97, cur);
    exit.material.opacity = 0.3 * (1 - smooth(0.8, 0.95, cur));
    pMat.uniforms.uTime.value = time; pMat.uniforms.uCam.value.copy(camera.position);
    vortexMat.uniforms.uTime.value = time; vortexMat.uniforms.uCam.value.copy(camera.position);

    if (pointerInside) {
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObjects(cards.map(c => c.pic), false)[0];
      const hi = hit ? hit.object.userData.index : -1;
      if (hi !== hovered) { hovered = hi; onHover && onHover(hi); }
    }
  }

  function tick(now) {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000); last = now; time += dt;
    cur += (target - cur) * (1 - Math.pow(0.0009, dt));
    diveC += (diveT - diveC) * (1 - Math.pow(0.002, dt));
    if (Math.abs(diveT - diveC) < 1e-4) diveC = diveT;
    mouseS.lerp(mouse, 1 - Math.pow(0.02, dt));
    grade.uniforms.uTime.value = time;
    if (diveC < 0.999) { setMode('dive'); tickDive(dt); }
    else { setMode('spiral'); tickSpiral(dt); }
    composer.render(dt);
  }

  function onMove(e) {
    // ekran bo'yicha: canvas hali pastda turganda ham kamera og'ib ketmasin
    ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    mouse.set(ndc.x, ndc.y); pointerInside = mode === 'spiral';
  }
  function onLeave() { pointerInside = false; ndc.set(-9, -9); if (hovered !== -1) { hovered = -1; onHover && onHover(-1); } }
  function onClick() { if (hovered >= 0) onOpen && onOpen(hovered); }
  addEventListener('pointermove', onMove, { passive: true });
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('click', onClick);
  addEventListener('resize', resize);
  resize();

  return {
    setProgress(p) { target = MathUtils.clamp(p, 0, 1); },
    setDive(p) { diveT = MathUtils.clamp(p, 0, 1); },
    jump(p, dp = 1) { target = cur = MathUtils.clamp(p, 0, 1); diveT = diveC = MathUtils.clamp(dp, 0, 1); },
    setActive(on) {
      if (on === active) return; active = on;
      if (on) { last = performance.now(); raf = requestAnimationFrame(tick); }
      else { cancelAnimationFrame(raf); vid.pause(); }
    },
    progressFor(i) { const u = uFor(i) + 2.25 / LEN - 2.2 / LEN; return 0.06 + MathUtils.clamp(travelP(u), 0, 1) * 0.86; },
    get focused() { return focused; },
    get mode() { return mode; },
    resize,
    renderOnce() { last = performance.now(); tick(last); cancelAnimationFrame(raf); if (active) raf = requestAnimationFrame(tick); },
  };
}

/* ---------- teksturalar ---------- */
function radialTexture(inner, outer) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, inner); g.addColorStop(0.35, inner.replace(/,1\)$/, ',0.6)')); g.addColorStop(1, outer);
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}

