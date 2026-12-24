import"./chunk-O2XFH626.js";var D=`attribute vec2 p;varying vec2 vUv;uniform vec4 uFit;
void main(){vUv=vec2(.5)+(p*.5)*uFit.xy+uFit.zw;vUv.y=1.-vUv.y;gl_Position=vec4(p,0.,1.);}`,F=`precision highp float;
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
}`;function R(u){return new Promise((s,h)=>{let o=new Image;o.decoding="async",o.onload=()=>s(o),o.onerror=h,o.src=u})}async function b(u,{img:s,map:h,mouth:o=[.707,.39],head:v=[.71,.3],focusX:A=.7}){let e=u.getContext("webgl",{antialias:!1,alpha:!1,premultipliedAlpha:!1,preserveDrawingBuffer:!1});if(!e)return null;let[l,_]=await Promise.all([R(s),R(h)]),g=(r,t)=>{let a=e.createShader(r);if(e.shaderSource(a,t),e.compileShader(a),!e.getShaderParameter(a,e.COMPILE_STATUS))throw new Error(e.getShaderInfoLog(a));return a},i=e.createProgram();if(e.attachShader(i,g(e.VERTEX_SHADER,D)),e.attachShader(i,g(e.FRAGMENT_SHADER,F)),e.linkProgram(i),!e.getProgramParameter(i,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(i));e.useProgram(i);let y=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,y),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),e.STATIC_DRAW);let T=e.getAttribLocation(i,"p");e.enableVertexAttribArray(T),e.vertexAttribPointer(T,2,e.FLOAT,!1,0,0);let E=(r,t,a)=>{let c=e.createTexture();return e.activeTexture(e.TEXTURE0+t),e.bindTexture(e.TEXTURE_2D,c),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,r),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),c};E(l,0),E(_,1);let n=r=>e.getUniformLocation(i,r);e.uniform1i(n("uImg"),0),e.uniform1i(n("uMap"),1),e.uniform2f(n("uMouth"),o[0],o[1]),e.uniform2f(n("uHead"),v[0],v[1]);let M=n("uT"),w=n("uM"),U=n("uFit"),P=n("uChew"),f=0,m=0;function d(){let r=Math.min(devicePixelRatio||1,1.5);if(f=Math.round(u.clientWidth*r),m=Math.round(u.clientHeight*r),!f||!m)return;u.width=f,u.height=m,e.viewport(0,0,f,m);let t=l.width/l.height,a=f/m,c=1,p=1;a>t?p=t/a:c=a/t;let x=(1-c)/2,I=Math.max(-x,Math.min(x,A-.5));e.uniform4f(U,c,p,I,0)}d();function S(r){let t=r%5.2;return t>2.4?0:Math.max(0,Math.sin(t*7.6))*Math.min(1,t*3)*Math.min(1,(2.4-t)*3)}return{resize:d,render(r,t,a){f&&(e.uniform1f(M,r),e.uniform2f(w,t,a),e.uniform1f(P,S(r)),e.drawArrays(e.TRIANGLE_STRIP,0,4))}}}export{b as createStage};
