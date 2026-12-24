// Siyoh bilan chizilib chiqadigan rasm (raw WebGL).
// T-xarita: har piksel siyoh qachon tushishini bildiradi (0..1). Xarita bo'lmasa — chapdan o'ngga.
// split > 0 bo'lsa: qilich zarbasi chizig'i bo'ylab qog'oz kesilib, ikki bo'lak ajraladi (loader uchun).

const VS = `attribute vec2 a;uniform vec2 uRes;varying vec2 vP;
void main(){vP=(a*.5+.5)*uRes;vP.y=uRes.y-vP.y;gl_Position=vec4(a,0.,1.);}`;

const FS = `precision highp float;
varying vec2 vP;
uniform vec2 uRes;uniform vec4 uRect;uniform sampler2D uImg,uTm;
uniform float uP,uSplit,uHasT,uPaperOn,uDpr,uTime,uLive,uPan,uFeather;uniform vec3 uPaper,uImgPaper;uniform vec2 uC0,uC1;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p*=2.03;a*=.5;}return s;}
float G(vec2 u,vec2 c,vec2 s){vec2 d=(u-c)/s;return exp(-dot(d,d));}
// kinokamera g'altaklari aylanadi
vec2 reel(vec2 u,vec2 c,float r,float a){vec2 p=(u-c)*vec2(3.,1.);if(dot(p,p)>r*r)return u;float s=sin(a),k=cos(a);p=vec2(p.x*k-p.y*s,p.x*s+p.y*k);return c+p/vec2(3.,1.);}
// chizilib bo'lgan rasm jonlanadi: bambuk, turna, to'lqin, ajdar, qilichboz
vec2 live(vec2 u){
  float t=uTime;vec2 v=vec2(0.);
  float b=G(u,vec2(.415,.6),vec2(.1,.27))*(1.-smoothstep(.5,.9,u.y));
  float gust=.6+.4*sin(t*.5+u.x*3.);
  v.x+=b*gust*(sin(t*1.3+u.y*5.)*.0075+sin(t*3.1+u.x*60.+u.y*22.)*.0012);
  v.y+=b*sin(t*1.7+u.x*18.)*.005;
  float c=G(u,vec2(.428,.31),vec2(.055,.17));
  v.y+=c*(sin(t*.9)*.014+sin(t*2.3)*.03*(1.-smoothstep(.16,.36,u.y)));
  v.x+=c*sin(t*.9+1.)*.002;
  float w=G(u,vec2(.75,.7),vec2(.12,.25));
  v+=w*vec2(sin(t*1.3+u.y*15.)*.0042,sin(t*1.05+u.x*32.)*.014);
  float d=G(u,vec2(.89,.35),vec2(.115,.33));
  v+=d*vec2(sin(t*.8+u.y*8.)*.0036,sin(t*.75+u.x*17.)*.016);
  float q=G(u,vec2(.29,.36),vec2(.09,.2));
  v.y+=q*sin(t*1.1)*.011;v.x+=q*(1.-smoothstep(.2,.32,u.x))*sin(t*2.2+u.x*55.)*.003;
  u+=v*uLive;
  u=reel(u,vec2(.5597,.443),.031,t*1.6*uLive);u=reel(u,vec2(.5833,.443),.031,t*1.6*uLive);
  return u;
}
vec4 sheet(vec2 px){
  vec3 col=uPaper;float al=uPaperOn;
  vec2 q=px/uDpr;
  if(uPaperOn>.5){float fib=fbm(q*vec2(.7,.05))*.55+fbm(q*.018)*.45;col*=.975+.05*fib;}
  vec2 uv=(px+vec2(uPan,0.)-uRect.xy)/uRect.zw;
  if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){
    vec3 im=texture2D(uImg,uLive>0.?live(uv):uv).rgb;
    float T=uHasT>.5?texture2D(uTm,uv).r:(uv.x*.9+.05+(fbm(vec2(uv.y*6.,3.))-.5)*.12);
    float nz=fbm(uv*vec2(34.,23.))-.5;
    float Tn=T+nz*.04;
    float w=.016;
    float r=smoothstep(Tn-w*.35,Tn+w,uP);
    float wet=clamp(smoothstep(Tn-w*3.2,Tn-w*.4,uP)-r,0.,1.);
    vec3 ratio=clamp(im/uImgPaper,0.,1.);
    float ink=1.-dot(ratio,vec3(.3333));
    vec3 m=mix(vec3(1.),ratio,r);
    m*=1.-wet*ink*.32;
    if(uPaperOn>.5){col*=m;}
    else{
      float a=clamp(1.-dot(ratio,vec3(.3333)),0.,1.);
      vec3 src=clamp((ratio-(1.-a))/max(a,.001),0.,1.);
      float A=a*clamp(r+wet*.3,0.,1.);
      if(uFeather>.5)A*=smoothstep(0.,.16,uv.y)*(1.-smoothstep(.9,1.,uv.y));
      return vec4(src*A,A);
    }
  }
  return vec4(col*al,al);
}
void main(){
  vec2 px=vP;
  if(uSplit<=0.){gl_FragColor=sheet(px);return;}
  vec2 d=normalize(uC1-uC0),nr=vec2(-d.y,d.x);
  float grow=smoothstep(0.,.22,uSplit);
  float sp=smoothstep(.18,1.,uSplit);sp=sp*sp*(3.-2.*sp);
  vec2 offA=(nr*uRes.y*.9+d*uRes.x*.07)*sp, offB=-offA;
  vec4 c=vec4(0.);
  vec2 sA=px-offA; float dA=dot(sA-uC0,nr);
  vec2 sB=px-offB; float dB=dot(sB-uC0,nr);
  if(dA>0.){c=sheet(sA);c.rgb*=1.-.22*(1.-smoothstep(0.,3.*uDpr,dA))*step(.001,sp);}
  else if(dB<0.){c=sheet(sB);c.rgb*=1.-.22*(1.-smoothstep(0.,3.*uDpr,-dB))*step(.001,sp);}
  // zarba chizig'i: o'ngdan chapga o'sadi
  float L=length(uC1-uC0);
  float t=dot(px-uC0,d)/L;
  float dl=abs(dot(px-uC0,nr))/uDpr;
  float vis=step(t,grow)*step(0.,t)*(1.-smoothstep(.55,1.,uSplit));
  float taper=smoothstep(0.,.08,t)*smoothstep(0.,.1,grow-t+.02);
  float core=1.-smoothstep(0.,1.6*taper+.2,dl);
  float glow=exp(-dl*.22)*.55;
  vec3 shu=vec3(.722,.196,.122);
  c.rgb=mix(c.rgb,shu,clamp(core*vis,0.,1.));
  c.rgb+=shu*glow*vis*taper*.6;
  c.a=max(c.a,core*vis);
  gl_FragColor=c;
}`;

function sh(gl, type, src) {
  const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  return s;
}
function loadImg(src) {
  return new Promise((res, rej) => { const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = rej; i.src = src; });
}

/**
 * @param canvas
 * @param opts { img, tmap?, paper:[r,g,b] 0..1, imgPaper:[r,g,b], paperOn:boolean, layout(w,h)->[x,y,w,h] css px, cut(w,h)->[x0,y0,x1,y1] }
 */
export async function createInk(canvas, opts) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) throw new Error('no webgl');
  const [img, tm] = await Promise.all([loadImg(opts.img), opts.tmap ? loadImg(opts.tmap) : Promise.resolve(null)]);
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl, gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl, gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('link');
  gl.useProgram(pr);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const al = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n);
  const tex = (im, unit) => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  tex(img, 0); gl.uniform1i(U('uImg'), 0);
  if (tm) { tex(tm, 1); gl.uniform1i(U('uTm'), 1); } else { gl.uniform1i(U('uTm'), 0); }
  gl.uniform1f(U('uHasT'), tm ? 1 : 0);
  gl.uniform3fv(U('uPaper'), opts.paper || [0.922, 0.918, 0.89]);
  gl.uniform3fv(U('uImgPaper'), opts.imgPaper || [0.98, 0.976, 0.96]);
  gl.uniform1f(U('uPaperOn'), opts.paperOn === false ? 0 : 1);
  gl.uniform1f(U('uFeather'), opts.feather ? 1 : 0);
  const uTime = U('uTime'), uLive = U('uLive'), uPan = U('uPan');
  const uRes = U('uRes'), uRect = U('uRect'), uP = U('uP'), uSplit = U('uSplit'), uC0 = U('uC0'), uC1 = U('uC1'), uDpr = U('uDpr');
  let W = 1, H = 1, dpr = 1;
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    const r = canvas.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width * dpr)); H = Math.max(1, Math.round(r.height * dpr));
    canvas.width = W; canvas.height = H; gl.viewport(0, 0, W, H);
    gl.uniform2f(uRes, W, H); gl.uniform1f(uDpr, dpr);
    const [x, y, w, h] = opts.layout(r.width, r.height);
    gl.uniform4f(uRect, x * dpr, y * dpr, w * dpr, h * dpr);
    const c = opts.cut ? opts.cut(r.width, r.height) : [r.width, r.height * 0.6, 0, r.height * 0.4];
    gl.uniform2f(uC0, c[0] * dpr, c[1] * dpr); gl.uniform2f(uC1, c[2] * dpr, c[3] * dpr);
  }
  resize();
  return {
    resize,
    render(p, split = 0, time = 0, live = 0, pan = 0) {
      gl.uniform1f(uTime, time); gl.uniform1f(uLive, live); gl.uniform1f(uPan, pan * dpr);
      gl.uniform1f(uP, p); gl.uniform1f(uSplit, split);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
  };
}
