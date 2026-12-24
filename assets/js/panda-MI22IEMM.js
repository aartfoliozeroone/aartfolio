import"./chunk-O2XFH626.js";var B=`attribute vec2 a;uniform vec2 uRes;varying vec2 vP;
void main(){vP=(a*.5+.5)*uRes;vP.y=uRes.y-vP.y;gl_Position=vec4(a,0.,1.);}`,S=`precision highp float;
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
// ko'z: qog'oz rangidagi oq, siyoh qorachiq, qovoq. x \u2014 siyoh miqdori, y \u2014 qoplash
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
}`,E=p=>new Promise((x,T)=>{let c=new Image;c.decoding="async",c.onload=()=>x(c),c.onerror=T,c.src=p});async function F(p,{img:x,map:T,bamboo:c,layout:C,calm:f=!1}){let e=p.getContext("webgl",{alpha:!0,premultipliedAlpha:!0,antialias:!1});if(!e)throw new Error("no webgl");let[M,G,I]=await Promise.all([E(x),E(T),E(c)]),k=(t,o)=>{let r=e.createShader(t);if(e.shaderSource(r,o),e.compileShader(r),!e.getShaderParameter(r,e.COMPILE_STATUS))throw new Error(e.getShaderInfoLog(r));return r},s=e.createProgram();if(e.attachShader(s,k(e.VERTEX_SHADER,B)),e.attachShader(s,k(e.FRAGMENT_SHADER,S)),e.linkProgram(s),!e.getProgramParameter(s,e.LINK_STATUS))throw new Error("link");e.useProgram(s),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),e.STATIC_DRAW);let A=e.getAttribLocation(s,"a");e.enableVertexAttribArray(A),e.vertexAttribPointer(A,2,e.FLOAT,!1,0,0);let i={};for(let t of["uRes","uPR","uBR","uImg","uMap","uBam","uT","uP","uB","uChew","uOpen","uCalm","uFade","uLook","uG0","uG1","uEar"])i[t]=e.getUniformLocation(s,t);[[M,"uImg"],[G,"uMap"],[I,"uBam"]].forEach(([t,o],r)=>{e.activeTexture(e.TEXTURE0+r),e.bindTexture(e.TEXTURE_2D,e.createTexture()),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.NONE),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,t);for(let[n,l]of[[e.TEXTURE_MIN_FILTER,e.LINEAR],[e.TEXTURE_MAG_FILTER,e.LINEAR],[e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE],[e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE]])e.texParameteri(e.TEXTURE_2D,n,l);e.uniform1i(i[o],r)}),e.uniform1f(i.uCalm,f?0:1);let m=0,h=0,u=null;function P(){let t=Math.min(devicePixelRatio||1,2),o=p.clientWidth,r=p.clientHeight;!o||!r||(m=Math.round(o*t),h=Math.round(r*t),p.width=m,p.height=h,e.viewport(0,0,m,h),u=C(o,r),e.uniform2f(i.uRes,m,h),e.uniform1f(i.uFade,u.fade),e.uniform4f(i.uPR,u.p[0]*t,u.p[1]*t,u.p[2]*t,0),e.uniform4f(i.uBR,u.b[0]*t,u.b[1]*t,u.b[2]*t,0))}P();let R=(t,o)=>[u.p[0]+t/2048*u.p[2],u.p[1]+o/2048*u.p[2]],y=(t,o,r)=>{let n=o[0]-t[0],l=o[1]-t[1],v=Math.hypot(n,l);return[n/(v+r),l/(v+r)]},a={look:[0,0],g0:[0,0],g1:[0,0],ear:[0,0],open:0,blinkAt:3,earAt:5,earI:0,t0:0,last:0},L=t=>{let o=t%5.4;return o>3.1?0:Math.max(0,Math.sin(o*8.2))*Math.min(1,o*3)*Math.min(1,(3.1-o)*3)};return{resize:P,state:a,render(t,o,r,n){if(!m)return;let l=Math.min(.05,Math.max(0,t-a.last));a.last=t;let v=(g,w,q)=>{let _=f?1:1-Math.pow(q,l);g[0]+=(w[0]-g[0])*_,g[1]+=(w[1]-g[1])*_};v(a.look,y(R(1030,600),n,u.p[2]*.34),.06),v(a.g0,y(R(932,598),n,u.p[2]*.035),2e-5),v(a.g1,y(R(1123,595),n,u.p[2]*.035),2e-5);let d=o>.55?1:0;d&&!f&&(t>a.blinkAt+.15?a.blinkAt=t+2.4+Math.random()*3.6:t>a.blinkAt&&(d=0)),a.open+=(d-a.open)*(f?1:1-Math.pow(d?4e-4:1e-9,l)),t>a.earAt+.5&&(a.earAt=t+3+Math.random()*5,a.earI=Math.random()<.5?0:1);let b=f||t<a.earAt?0:Math.sin((t-a.earAt)/.5*Math.PI*3)*(1-(t-a.earAt)/.5);e.uniform2f(i.uEar,a.earI?0:b,a.earI?b:0),e.uniform2f(i.uLook,a.look[0],a.look[1]),e.uniform2f(i.uG0,a.g0[0],a.g0[1]),e.uniform2f(i.uG1,a.g1[0],a.g1[1]),e.uniform1f(i.uT,t%1e3),e.uniform1f(i.uP,o),e.uniform1f(i.uB,r),e.uniform1f(i.uOpen,a.open),e.uniform1f(i.uChew,f||o<1?0:L(t)),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.drawArrays(e.TRIANGLE_STRIP,0,4)}}}export{F as createPanda};
