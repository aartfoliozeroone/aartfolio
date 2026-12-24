/* =====================================================================
   Siyoh panda (bosh sahifa): mo'yqalamda chizilib chiqadi, bambuk
   chaynaydi, ko'zi va boshi kursorga ergashadi. Toza WebGL.
   Koordinatalar: panda rasmi 2048×2048 (P), xarita R — chizilish vaqti,
   G — siluet (orqadagi bambuk panda ichidan ko'rinmasligi uchun).
   ===================================================================== */
const VS = `attribute vec2 a;uniform vec2 uRes;varying vec2 vP;
void main(){vP=(a*.5+.5)*uRes;vP.y=uRes.y-vP.y;gl_Position=vec4(a,0.,1.);}`;
const FS = `precision highp float;
varying vec2 vP;
uniform vec2 uRes;uniform vec4 uPR,uBR;uniform sampler2D uImg,uMap,uBam;
uniform float uT,uP,uB,uChew,uOpen,uCalm,uFade;uniform vec2 uLook,uG0,uG1,uEar;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p*=2.03;a*=.5;}return s;}
float G(vec2 p,vec2 c,vec2 s){vec2 d=(p-c)/s;return exp(-dot(d,d));}
vec2 rot(vec2 p,vec2 c,float a){float s=sin(a),k=cos(a);p-=c;return c+vec2(p.x*k-p.y*s,p.x*s+p.y*k);}
// siyoh nam uchi bilan yetib keladi
float wet(float T,float p,float w){return smoothstep(T-w*.4,T+w,p)+.3*clamp(smoothstep(T-w*3.,T-w*.4,p)-smoothstep(T-w*.4,T+w,p),0.,1.);}

// ekrandagi nuqta -> rasmdagi nuqta: bosh buriladi, jag' chaynaydi, ko'krak nafas oladi
vec2 pose(vec2 p){
  // qo'l chizgisi: chiziqlar sekundiga 5 marta bilinar-bilinmas "titraydi"
  float k=floor(uT*5.)*uCalm;
  p+=(vec2(n(p*.012+k*3.7),n(p*.012+k*5.1+40.))-.5)*4.2*uCalm;
  float w=1.-smoothstep(800.,1010.,p.y);
  vec2 d=(p-vec2(1030.,600.))/vec2(350.,420.);
  float z=sqrt(max(0.,1.-dot(d,d)));
  p=rot(p,vec2(1035.,930.),-uLook.x*.05*w);
  p-=uLook*vec2(46.,34.)*w*(.3+.7*z);
  float e0=G(p,vec2(790.,360.),vec2(100.)),e1=G(p,vec2(1270.,350.),vec2(100.));
  p=mix(p,rot(p,vec2(850.,430.),uEar.x*.16),e0);p=mix(p,rot(p,vec2(1210.,420.),-uEar.y*.16),e1);
  // chaynash: jag', lunjlar va og'izdagi barglar
  p.y-=uChew*15.*G(p,vec2(1030.,830.),vec2(150.,62.));
  p.x+=uChew*5.*(G(p,vec2(930.,755.),vec2(60.,50.))-G(p,vec2(1130.,755.),vec2(60.,50.)));
  float lf=G(p,vec2(840.,810.),vec2(120.,80.))+G(p,vec2(1210.,800.),vec2(120.,80.));
  p.y+=lf*(uChew*13.*sin(p.x*.02)+3.*sin(uT*1.4+p.x*.01)*uCalm);
  vec2 b=(p-vec2(1030.,1200.));p-=b*.010*sin(uT*1.5)*uCalm*G(p,vec2(1030.,1180.),vec2(420.,300.));
  return p;
}
// ko'z: qog'oz rangidagi oq, siyoh qorachiq, qovoq. x — siyoh miqdori, y — qoplash
vec2 eye(vec2 p,vec2 c,vec2 g,float tilt){
  vec2 q=rot(p,c,tilt)-c;
  float ed=(n(p*.16)-.5)*2.6;
  float in0=1.-smoothstep(-1.6,1.6,(length(q/vec2(1.07,1.))-27.+ed*.6));
  float lid=mix(29.,-15.+g.y*7.,uOpen)+q.x*q.x*.016;
  float op=in0*smoothstep(-1.5,1.5,q.y-lid);
  float ink=.07+.38*(1.-smoothstep(0.,11.,q.y-lid))+.1*smoothstep(17.,27.,length(q));
  float r=length(q-g*vec2(12.5,12.));
  float pu=1.-smoothstep(-1.4,1.8,r-17.2+ed*.5);
  ink=mix(ink,.97,pu);
  float gl=1.-smoothstep(3.4,5.6,length(q-g*vec2(8.5,9.)-vec2(-4.5,-6.)));
  ink=mix(ink,.02,gl);
  return vec2(ink,op);
}
void main(){
  vec2 px=vP;
  vec2 u=(px-uPR.xy)/uPR.z;
  float ink=0.,sil=0.;
  if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){
    vec2 p=pose(u*2048.),s=p/2048.;
    vec2 m=texture2D(uMap,s).rg;
    float L=texture2D(uImg,s).r;
    vec2 a=eye(p,vec2(932.,598.),uG0,.10),b=eye(p,vec2(1123.,595.),uG1,-.10);
    float i=1.-L;i=mix(i,a.x,a.y);i=mix(i,b.x,b.y);
    float r=1.,k=1.;
    if(uP<1.09){float T=m.r+(fbm(s*vec2(30.,24.))-.5)*.07;r=clamp(wet(T,uP,.018),0.,1.);k=smoothstep(T-.05,T+.03,uP);}
    ink=i*r;sil=m.g*k;
  }
  // orqadagi bambuk: pastdan tepaga o'sib chiqadi, tepasi shamolda egiladi
  vec2 v=(px-uBR.xy)/uBR.z;
  if(v.x>-.1&&v.x<1.1&&v.y>0.&&v.y<1.){
    float up=1.-v.y,g=.6+.4*sin(uT*.4+v.x*3.);
    v.x+=uCalm*g*(sin(uT*.8+v.x*2.5)*.010*up*up+sin(uT*2.1+v.y*30.+v.x*16.)*.0011*up);
    v.y+=uCalm*g*sin(uT*1.7+v.x*30.)*.0016*up;
    if(v.x>0.&&v.x<1.){
      float L=texture2D(uBam,v).r,gr=1.;
      if(uB<1.09)gr=clamp(wet((1.-v.y)*.86+.06+(fbm(v*vec2(26.,9.))-.5)*.1,uB,.03),0.,1.);
      float f=smoothstep(uFade*uRes.y,(uFade-.24)*uRes.y,px.y)*mix(.12,1.,smoothstep(.05,.2,px.y/uRes.y)); // tepa va past: tuman
      f*=1.-(1.-smoothstep(.17,.25,v.x))*smoothstep(.4,.56,v.y); // chap novda ism ustidan o'tmaydi
      float bi=(1.-L)*.60*f*smoothstep(0.,.05,v.x)*(1.-smoothstep(.95,1.,v.x))*gr;
      ink=1.-(1.-ink)*(1.-bi*(1.-sil));
    }
  }
  float A=clamp(ink,0.,1.);
  gl_FragColor=vec4(vec3(.043,.075,.06)*A,A);
}`;

const load = src => new Promise((res, rej) => { const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = rej; i.src = src; });

/** layout(w,h) -> { p:[x,y,size], b:[x,y,size], fade } (css px) */
export async function createPanda(canvas, { img, map, bamboo, layout, calm = false }) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) throw new Error('no webgl');
  const [im, mp, bm] = await Promise.all([load(img), load(map), load(bamboo)]);
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('link');
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const al = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
  const U = {}; for (const k of ['uRes', 'uPR', 'uBR', 'uImg', 'uMap', 'uBam', 'uT', 'uP', 'uB', 'uChew', 'uOpen', 'uCalm', 'uFade', 'uLook', 'uG0', 'uG1', 'uEar']) U[k] = gl.getUniformLocation(pr, k);
  [[im, 'uImg'], [mp, 'uMap'], [bm, 'uBam']].forEach(([i, name], unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.uniform1i(U[name], unit);
  });
  gl.uniform1f(U.uCalm, calm ? 0 : 1);
  let W = 0, H = 0, R = null;
  function resize() {
    const d = Math.min(devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    W = Math.round(w * d); H = Math.round(h * d); canvas.width = W; canvas.height = H; gl.viewport(0, 0, W, H);
    R = layout(w, h);
    gl.uniform2f(U.uRes, W, H); gl.uniform1f(U.uFade, R.fade);
    gl.uniform4f(U.uPR, R.p[0] * d, R.p[1] * d, R.p[2] * d, 0); gl.uniform4f(U.uBR, R.b[0] * d, R.b[1] * d, R.b[2] * d, 0);
  }
  resize();

  const at = (x, y) => [R.p[0] + x / 2048 * R.p[2], R.p[1] + y / 2048 * R.p[2]];
  const dir = (from, to, soft) => { const x = to[0] - from[0], y = to[1] - from[1], l = Math.hypot(x, y); return [x / (l + soft), y / (l + soft)]; };
  const S = { look: [0, 0], g0: [0, 0], g1: [0, 0], ear: [0, 0], open: 0, blinkAt: 3, earAt: 5, earI: 0, t0: 0, last: 0 };
  // chaynash: bir necha marta tez, keyin tanaffus
  const chew = t => { const c = t % 5.4; return c > 3.1 ? 0 : Math.max(0, Math.sin(c * 8.2)) * Math.min(1, c * 3) * Math.min(1, (3.1 - c) * 3); };
  return {
    resize, state: S,
    /** t — soniya, p — chizilish 0..1.06, b — bambuk 0..1.06, aim — qaraydigan nuqta (canvas css px) */
    render(t, p, b, aim) {
      if (!W) return;
      const dt = Math.min(.05, Math.max(0, t - S.last)); S.last = t;
      const ease = (o, v, k) => { const e = calm ? 1 : 1 - Math.pow(k, dt); o[0] += (v[0] - o[0]) * e; o[1] += (v[1] - o[1]) * e; };
      ease(S.look, dir(at(1030, 600), aim, R.p[2] * .34), .06);
      ease(S.g0, dir(at(932, 598), aim, R.p[2] * .035), .00002);
      ease(S.g1, dir(at(1123, 595), aim, R.p[2] * .035), .00002);
      // qovoq: panda chizilib bo'lgach ochiladi, keyin ahyon-ahyonda pirpiraydi
      let open = p > .55 ? 1 : 0;
      if (open && !calm) { if (t > S.blinkAt + .15) S.blinkAt = t + 2.4 + Math.random() * 3.6; else if (t > S.blinkAt) open = 0; }
      S.open += (open - S.open) * (calm ? 1 : 1 - Math.pow(open ? .0004 : 1e-9, dt));
      if (t > S.earAt + .5) { S.earAt = t + 3 + Math.random() * 5; S.earI = Math.random() < .5 ? 0 : 1; }
      const ek = calm || t < S.earAt ? 0 : Math.sin((t - S.earAt) / .5 * Math.PI * 3) * (1 - (t - S.earAt) / .5);
      gl.uniform2f(U.uEar, S.earI ? 0 : ek, S.earI ? ek : 0);
      gl.uniform2f(U.uLook, S.look[0], S.look[1]); gl.uniform2f(U.uG0, S.g0[0], S.g0[1]); gl.uniform2f(U.uG1, S.g1[0], S.g1[1]);
      gl.uniform1f(U.uT, t % 1000); gl.uniform1f(U.uP, p); gl.uniform1f(U.uB, b); gl.uniform1f(U.uOpen, S.open);
      gl.uniform1f(U.uChew, calm || p < 1 ? 0 : chew(t));
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
  };
}
