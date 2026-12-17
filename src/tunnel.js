/* =====================================================================
   ISHLAR SPIRALI (Three.js): qorong'i bo'shliq, yuzlab kartalardan
   aylanuvchi devor va markazda asosiy ishlar. Darvozalar (fotoplitalar)
   ortidan boshlanadi.
   ===================================================================== */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, FogExp2, Vector2, Vector3, Quaternion, Euler, Matrix4,
  CatmullRomCurve3, PlaneGeometry, BufferGeometry, Float32BufferAttribute, MeshBasicMaterial, InstancedMesh,
  Mesh, Group, CanvasTexture, TextureLoader, VideoTexture, SRGBColorSpace, Points, ShaderMaterial,
  AdditiveBlending, Raycaster, ACESFilmicToneMapping, MathUtils,
} from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const NIGHT = new Color('#0b0b0c');
const PAPER = new Color('#ebeae3');
const smooth = (a, b, x) => { const t = MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

export function webglOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
}

export function createTunnel({ canvas, works, onFocus, onHover, onOpen }) {
  const small = Math.min(innerWidth, innerHeight) < 700;
  const weak = small || (navigator.hardwareConcurrency || 4) <= 4;
  const renderer = new WebGLRenderer({ canvas, antialias: !weak, powerPreference: 'high-performance', alpha: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio, weak ? 1.25 : 1.75));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  scene.background = NIGHT.clone();
  scene.fog = new FogExp2(NIGHT.clone(), 0.11);
  const camera = new PerspectiveCamera(small ? 70 : 58, 1, 0.05, 80);

  /* ---------- yo'l ---------- */
  const N = works.length;
  const SPACING = 5.2;                  // ishlar orasidagi masofa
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

  const m4 = new Matrix4();
  /* ---------- spiral devor: yuzlab kichik kartalar (beforeafter/spiral) ---------- */
  const loader = new TextureLoader();
  const posters = works.map(w => { const t = loader.load(w.poster, x => { x.colorSpace = SRGBColorSpace; x.needsUpdate = true; }); t.colorSpace = SRGBColorSpace; return t; });
  const helix = new Group(); scene.add(helix);
  {
    // devor: har bir ishning kadrlari (stills), bo'lmasa posteri
    const wall = works.flatMap((w, i) => (w.stills && w.stills.length ? w.stills.map(u => loader.load(u, x => { x.colorSpace = SRGBColorSpace; x.needsUpdate = true; })) : [posters[i]]));
    wall.forEach(t => { t.colorSpace = SRGBColorSpace; });
    const K = wall.length;
    const M = weak ? 132 : 228, R = small ? 1.75 : 2.15, dTh = 0.56, dZ = (LEN + 6) / M;
    const per = Math.ceil(M / K) + 1;
    const geo = new PlaneGeometry(0.92, 0.52);
    const ims = wall.map(t => { const m = new InstancedMesh(geo, new MeshBasicMaterial({ map: t, color: new Color(0.42, 0.42, 0.42), toneMapped: false }), per); m.count = 0; helix.add(m); return m; });
    for (let j = 0; j < M; j++) {
      const im = ims[(j * 7) % K], th = j * dTh, z = 2 - j * dZ;
      const r = R + Math.sin(j * 1.7) * 0.12;
      const pos = new Vector3(Math.cos(th) * r, Math.sin(th) * r, z);
      // kamera tomonga qaragan, devorga ozgina egilgan
      const qq = new Quaternion().setFromEuler(new Euler(Math.sin(th) * 0.38, -Math.cos(th) * 0.38, Math.sin(j * 2.3) * 0.12));
      const s = 0.8 + ((j * 37) % 11) / 11 * 0.45;
      m4.compose(pos, qq, new Vector3(s, s, s));
      im.setMatrixAt(im.count++, m4);
    }
    ims.forEach(m => { m.instanceMatrix.needsUpdate = true; });
    helix.position.set(0, 1.55, 0);
  }

  /* ---------- chiqish nuri ---------- */
  const exitTex = radialTexture('rgba(255,250,238,1)', 'rgba(255,240,210,0)');
  const exit = new Mesh(new PlaneGeometry(14, 14), new MeshBasicMaterial({ map: exitTex, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
  { const { p, yaw } = frame(1); exit.position.copy(p).add(new Vector3(0, 1.6, 0)); exit.rotation.y = yaw + Math.PI; }
  scene.add(exit);

  /* ---------- ishlar kartalari (spiral) ---------- */
  const cardGeo = new PlaneGeometry(1.15, 0.65);
  const matGeo = new PlaneGeometry(1.23, 0.73);
  const tagGeo = new PlaneGeometry(0.17, 0.17);
  const cards = works.map((w, i) => {
    const tex = posters[i];
    const mat = new MeshBasicMaterial({ map: tex, color: new Color(0.8, 0.8, 0.8), transparent: true, toneMapped: false });
    const g = new Group();
    const pic = new Mesh(cardGeo, mat); pic.position.z = 0.004; pic.userData.index = i;
    const back = new Mesh(matGeo, new MeshBasicMaterial({ color: new Color('#b9b6ad'), transparent: true }));
    const tag = new Mesh(tagGeo, new MeshBasicMaterial({ map: tagTexture(String(i + 1).padStart(2, '0')), transparent: true }));
    tag.position.set(-0.53, 0.28, 0.006);
    back.renderOrder = 1; pic.renderOrder = 2; tag.renderOrder = 3;
    g.add(back, pic, tag);
    const d = LEAD + i * SPACING + SPACING * 0.5;
    const ang = i * 2.35 + 0.4;
    scene.add(g);
    return { g, pic, mat, back, tag, poster: tex, d, u: uAt(d), ang, hover: 0, focus: 0 };
  });
  const startU = uAt(0.5), endU = uAt(LEN - 4.2);
  const uFor = i => cards[i] ? uAt(cards[i].d - 2.25) : 0;
  // progress (0..1) qaysi qiymatda i-ish markazda turadi
  const travelP = u => (u - startU) / (endU - startU);

  /* ---------- zarrachalar: gulbarglar va o't-o'chirar ---------- */
  const PN = weak ? 380 : 800;
  const pg = new BufferGeometry();
  const pp = new Float32Array(PN * 3), pc = new Float32Array(PN * 3), ps = new Float32Array(PN), ph = new Float32Array(PN);
  for (let i = 0; i < PN; i++) {
    pp[i * 3] = (Math.random() - 0.5) * 9; pp[i * 3 + 1] = Math.random() * 5; pp[i * 3 + 2] = -Math.random() * 18;
    const firefly = Math.random() < 0.28;
    const c = firefly ? new Color('#ff6a3d') : new Color('#dfe5ee');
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
        vA = smoothstep(16.0, 6.0, -mv.z) * smoothstep(.2, .9, -mv.z) * (ff > .5 ? (.55 + .45 * sin(t * 4.0)) : .55);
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
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new Vector2(256, 256), weak ? 0.75 : 0.95, 0.55, 0.72);
  composer.addPass(bloom);
  const grade = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uWhite: { value: 0 }, uRes: { value: new Vector2(1, 1) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform sampler2D tDiffuse; uniform float uTime; uniform float uWhite; uniform vec2 uRes; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){
        vec2 c = vUv - .5; float r = dot(c, c);
        vec2 off = c * r * .012;
        vec3 col = vec3(texture2D(tDiffuse, vUv + off).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - off).b);
        col *= 1.0 - smoothstep(.12, .62, r) * .75;
        col += (h(vUv * uRes + uTime) - .5) * .045;
        col = mix(col, vec3(.937, .91, .84), uWhite);
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  composer.addPass(grade);
  composer.addPass(new OutputPass());

  /* ---------- holat ---------- */
  let target = 0, cur = 0, active = false, raf = 0, last = performance.now(), time = 0;
  const mouse = new Vector2(0, 0), mouseS = new Vector2(0, 0), ray = new Raycaster(), ndc = new Vector2(-9, -9);
  let hovered = -1, focused = -1, pointerInside = false;
  const tmp = new Vector3(), look = new Vector3(), up = new Vector3(0, 1, 0);

  /* bitta video — fokusdagi ish uchun jonli prevyu */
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
        if (!vtex) { vtex = new VideoTexture(vid); vtex.colorSpace = SRGBColorSpace; }
        cards[i].mat.map = vtex; cards[i].mat.needsUpdate = true; vFor = i;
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
  }

  function tick(now) {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000); last = now; time += dt;
    cur += (target - cur) * (1 - Math.pow(0.0009, dt));
    mouseS.lerp(mouse, 1 - Math.pow(0.02, dt));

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

    // spiral: kartalar yo'l o'qi atrofida aylanadi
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
      const s = 1 + c.hover * 0.07 + c.focus * 0.05;
      c.g.scale.setScalar(s);
      const b = 0.62 + c.focus * 0.22 + c.hover * 0.16;
      c.mat.color.setRGB(b, b, b);
      // kamera yonidan o'tishdan oldin eriydi (aks holda ekranni katta dog' qoplaydi)
      const dist = c.d - u * LEN, op = smooth(0.45, 1.35, dist);
      c.mat.opacity = c.back.material.opacity = c.tag.material.opacity = op;
      c.g.visible = op > 0.01;
    });
    if (travel <= 0.001) best = -1;
    if (best !== focused) { focused = best; onFocus && onFocus(best); previewFocus(best); }

    // chiqishda qog'ozga oqarish
    const white = smooth(0.93, 1.0, cur);
    const night = NIGHT.clone().lerp(PAPER, white * 0.9);
    scene.background.copy(night); scene.fog.color.copy(night);
    scene.fog.density = 0.11 * (1 - white * 0.7);
    grade.uniforms.uWhite.value = smooth(0.965, 1.0, cur);
    grade.uniforms.uTime.value = time;
    exit.material.opacity = 0.35 + smooth(0.7, 1, cur) * 0.65;
    pMat.uniforms.uTime.value = time; pMat.uniforms.uCam.value.copy(camera.position);

    if (pointerInside) {
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObjects(cards.map(c => c.pic), false)[0];
      const hi = hit ? hit.object.userData.index : -1;
      if (hi !== hovered) { hovered = hi; onHover && onHover(hi); }
    }
    composer.render(dt);
  }

  function onMove(e) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    mouse.set(ndc.x, ndc.y); pointerInside = true;
  }
  function onLeave() { pointerInside = false; ndc.set(-9, -9); if (hovered !== -1) { hovered = -1; onHover && onHover(-1); } }
  function onClick() { if (hovered >= 0) onOpen && onOpen(hovered); }
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('click', onClick);
  addEventListener('resize', resize);
  resize();

  return {
    setProgress(p) { target = MathUtils.clamp(p, 0, 1); },
    jump(p) { target = cur = MathUtils.clamp(p, 0, 1); },
    setActive(on) {
      if (on === active) return; active = on;
      if (on) { last = performance.now(); raf = requestAnimationFrame(tick); }
      else { cancelAnimationFrame(raf); vid.pause(); }
    },
    /* i-ishga mos skroll progressi */
    progressFor(i) { const u = uFor(i) + 2.25 / LEN - 2.2 / LEN; return 0.06 + MathUtils.clamp(travelP(u), 0, 1) * 0.86; },
    get focused() { return focused; },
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

function tagTexture(k) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#e2412a'; x.fillRect(0, 0, 128, 128);
  x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = '800 62px "Inter Tight","Helvetica Neue",Arial,sans-serif';
  x.fillText(k, 64, 68);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}
