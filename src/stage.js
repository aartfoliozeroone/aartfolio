/* =====================================================================
   "Tirik surat": bitta foto ustida shamol (bambuk), soy oqimi va
   pandaning chaynashi. Toza WebGL, Three.js'siz — bosh sahifa yengil.
   ===================================================================== */
const VS = `attribute vec2 p;varying vec2 vUv;uniform vec4 uFit;
void main(){vUv=vec2(.5)+(p*.5)*uFit.xy+uFit.zw;vUv.y=1.-vUv.y;gl_Position=vec4(p,0.,1.);}`;
const FS = `precision highp float;
uniform sampler2D uImg,uMap;uniform float uT;uniform vec2 uM,uMouth,uHead;uniform float uChew;
varying vec2 vUv;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){
  vec2 uv=vUv;
  vec3 m=texture2D(uMap,uv).rgb;
  float s=m.r,ph=m.g*6.2832,w=m.b,t=uT;
  float gust=.55+.45*sin(t*.37+uv.x*2.1)*sin(t*.17+.7);
  float sway=sin(t*1.25+ph*2.4)*.6+sin(t*2.3+ph*5.1+uv.y*9.)*.28;
  float flut=sin(t*6.1+uv.x*140.+uv.y*90.+ph*7.)*.16;
  vec2 off=vec2((sway*gust+flut)*.0048,(cos(t*1.6+ph*3.3)*gust*.35+flut)*.0018)*s;
  // soy: pastga oqayotgan mayda to'lqinlar
  float fl=n(vec2(uv.x*60.,uv.y*14.-t*2.2))-.5;
  off+=vec2(fl*.0016,fl*.0035)*w;
  // chaynash: jag' pastga-tepaga, bosh ozgina
  vec2 dm=(uv-uMouth)/vec2(.032,.03), dh=(uv-uHead)/vec2(.09,.11);
  off.y-=uChew*.0032*exp(-dot(dm,dm));
  off.y-=uChew*.0011*exp(-dot(dh,dh));
  vec4 c=texture2D(uImg,uv+off);
  // sichqoncha tomondan yengil iliq yorug'lik
  float l=exp(-dot(uv-uM,uv-uM)*3.)*.05;
  gl_FragColor=vec4(c.rgb+vec3(1.,.82,.6)*l,1.);
}`;

function loadImg(src) {
  return new Promise((res, rej) => { const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = rej; i.src = src; });
}

export async function createStage(canvas, { img, map, mouth = [0.707, 0.39], head = [0.71, 0.3], focusX = 0.7 }) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false, preserveDrawingBuffer: false });
  if (!gl) return null;
  const [im, mp] = await Promise.all([loadImg(img), loadImg(map)]);
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
  gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const tex = (i, unit, mip) => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return t;
  };
  tex(im, 0); tex(mp, 1);
  const U = n => gl.getUniformLocation(pr, n);
  gl.uniform1i(U('uImg'), 0); gl.uniform1i(U('uMap'), 1);
  gl.uniform2f(U('uMouth'), mouth[0], mouth[1]); gl.uniform2f(U('uHead'), head[0], head[1]);
  const uT = U('uT'), uM = U('uM'), uFit = U('uFit'), uChew = U('uChew');
  let W = 0, H = 0;
  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = Math.round(canvas.clientWidth * dpr); H = Math.round(canvas.clientHeight * dpr);
    if (!W || !H) return;
    canvas.width = W; canvas.height = H; gl.viewport(0, 0, W, H);
    // "cover": qisqa tomoni to'ladi, ortiqchasi focusX bo'yicha kesiladi
    const ia = im.width / im.height, ca = W / H;
    let sx = 1, sy = 1; if (ca > ia) sy = ia / ca; else sx = ca / ia;
    const maxOff = (1 - sx) / 2, ox = Math.max(-maxOff, Math.min(maxOff, focusX - 0.5));
    gl.uniform4f(uFit, sx, sy, ox, 0);
  }
  resize();
  // chaynash ritmi: bir necha marta tez, so'ng tanaffus
  function chew(t) {
    const cyc = t % 5.2;
    if (cyc > 2.4) return 0;
    return Math.max(0, Math.sin(cyc * 7.6)) * Math.min(1, cyc * 3) * Math.min(1, (2.4 - cyc) * 3);
  }
  return {
    resize,
    render(t, mx, my) {
      if (!W) return;
      gl.uniform1f(uT, t); gl.uniform2f(uM, mx, my); gl.uniform1f(uChew, chew(t));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
  };
}
