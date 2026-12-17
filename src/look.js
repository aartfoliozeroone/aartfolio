/* =====================================================================
   "Qarab turgan" portret: chuqurlik xaritasi bo'yicha paralaks
   (bosh kursor tomonga buriladi) va kursor tomondan tushadigan qizil yorug'lik.
   Uch.js'siz, toza WebGL — asosiy bundle yengil qoladi.
   ===================================================================== */
const VS = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const FS = `precision highp float;
uniform sampler2D uImg,uDep;uniform vec2 uRes,uSize,uM;uniform float uT,uH,uIn;
float dep(vec2 q){return texture2D(uDep,q).r;}
void main(){
  float h=uRes.y*uH, w=h*uSize.x/uSize.y;
  vec2 f=gl_FragCoord.xy;
  vec2 uv=vec2((f.x-(uRes.x-w)*.5)/w, 1.-f.y/h);
  vec2 off=uM*vec2(.022,.014)+vec2(sin(uT*.7),cos(uT*.5))*.0018;
  vec2 q=uv;
  for(int i=0;i<5;i++){q=mix(q,uv-off*(dep(q)-.38),.6);}
  if(q.x<0.||q.x>1.||q.y<0.||q.y>1.){gl_FragColor=vec4(0.);return;}
  vec4 c=texture2D(uImg,q);
  float e=1./uSize.x*6.;
  float dx=dep(q+vec2(e,0.))-dep(q-vec2(e,0.)), dy=dep(q+vec2(0.,e))-dep(q-vec2(0.,e));
  vec3 n=normalize(vec3(-dx*9.,dy*9.,.32));
  vec3 L=normalize(vec3(uM.x*1.3,-uM.y*.9,.55));
  float diff=max(dot(n,L),0.);
  float l=dot(c.rgb,vec3(.299,.587,.114));
  l=clamp((l-.5)*1.18+.46,0.,1.);
  vec3 col=vec3(l)*(.62+.5*diff);
  float edge=pow(clamp(1.-n.z,0.,1.),1.6);
  float side=max(dot(normalize(n.xy+1e-4),normalize(L.xy+1e-4)),0.);
  col+=vec3(.89,.26,.16)*edge*side*1.6;
  col+=vec3(.89,.26,.16)*diff*.07;
  float vig=smoothstep(1.05,.45,length((uv-vec2(.5,.62))*vec2(1.,.8)));
  col*=mix(.55,1.,vig);
  float a=c.a*uIn;
  gl_FragColor=vec4(col*a,a);
}`;

function loadImg(src) {
  return new Promise((res, rej) => { const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = rej; i.src = src; });
}

export async function createLook(canvas, { img, depth, heightFrac = 0.9 }) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const [im, dm] = await Promise.all([loadImg(img), loadImg(depth)]);
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('link');
  gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const tex = (unit, image) => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  };
  tex(0, im); tex(1, dm);
  const U = n => gl.getUniformLocation(pr, n);
  gl.uniform1i(U('uImg'), 0); gl.uniform1i(U('uDep'), 1);
  gl.uniform2f(U('uSize'), im.naturalWidth, im.naturalHeight);
  gl.uniform1f(U('uH'), heightFrac);
  const uRes = U('uRes'), uM = U('uM'), uT = U('uT'), uIn = U('uIn');
  gl.clearColor(0, 0, 0, 0);
  function resize() {
    const d = Math.min(devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * d), h = Math.round(canvas.clientHeight * d);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h); gl.uniform2f(uRes, w, h);
  }
  resize();
  return {
    resize,
    render(mx, my, t, fade = 1) {
      gl.uniform2f(uM, mx, my); gl.uniform1f(uT, t); gl.uniform1f(uIn, fade);
      gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
  };
}
