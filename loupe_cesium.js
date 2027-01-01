/* 루페 세슘 앰풀 모듈 */
(function(){'use strict';
function decode(s){if(typeof Uint8Array.fromBase64==='function')return Uint8Array.fromBase64(s).buffer;const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a.buffer}
const cs=a=>Math.cos(a*Math.PI/180),sn=a=>Math.sin(a*Math.PI/180);
const X=a=>[1,0,0,0,cs(a),sn(a),0,-sn(a),cs(a)],Z=a=>[cs(a),sn(a),0,-sn(a),cs(a),0,0,0,1];
function mul(a,b){const m=[];for(let c=0;c<9;c+=3)for(let j=0;j<3;j++)m.push(a[j]*b[c]+a[3+j]*b[c+1]+a[6+j]*b[c+2]);return m}
function fit(m,p,D){D=D||7;let ex=0,ey=0,ext=1;for(let pass=0;pass<4;pass++){let l=9,b=9,h=-9,u=-9;
 for(let k=0;k<p.length;k+=3){const x=p[k],y=p[k+1],z=p[k+2],d=D-m[2]*x-m[5]*y-m[8]*z,a=(x*m[0]+y*m[3]+z*m[6]-ex)/d,v=(x*m[1]+y*m[4]+z*m[7]-ey)/d;l=Math.min(l,a);h=Math.max(h,a);b=Math.min(b,v);u=Math.max(u,v)}
 ex+=(h+l)*D/2;ey+=(u+b)*D/2;ext=Math.max(-l,h,-b,u)}return [ex,ey,ext]}
// b1183: 돌릴 때 크기가 바뀌지 않게 — 크기(ext)는 모양의 처음 포즈(R0)에서 한 번만 재고, 중심은 바운딩 박스 가운데를 돌려서 씀
const FC=new Map();
function fit2(m,p,R0,D){let f=FC.get(p);if(!f){const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let k=0;k<p.length;k+=3)for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],p[k+j]);hi[j]=Math.max(hi[j],p[k+j])}
 const c=lo.map((v,j)=>(v+hi[j])/2);f={c,e:fit(R0||m,p,D)[2]};FC.set(p,f)}
 const c=f.c;return [m[0]*c[0]+m[3]*c[1]+m[6]*c[2],m[1]*c[0]+m[4]*c[1]+m[7]*c[2],f.e]}
function prog(g,vs,fs){const P=g.createProgram();for(const [k,sc] of [[g.VERTEX_SHADER,vs],[g.FRAGMENT_SHADER,fs]]){const sh=g.createShader(k);g.shaderSource(sh,sc);g.compileShader(sh);if(!g.getShaderParameter(sh,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(sh));g.attachShader(P,sh)}
 g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))throw Error(g.getProgramInfoLog(P));return P}
function vaos(g,geom){const ab=g.getParameter(g.ARRAY_BUFFER_BINDING);const r=geom.map(m=>{const v=g.createVertexArray();g.bindVertexArray(v);for(const [t,b] of [[g.ARRAY_BUFFER,m.v],[g.ELEMENT_ARRAY_BUFFER,m.i]]){g.bindBuffer(t,g.createBuffer());g.bufferData(t,b,g.STATIC_DRAW)}for(let k=0;k<3;k++){g.enableVertexAttribArray(k);g.vertexAttribPointer(k,k===2?4:3,g.FLOAT,false,40,12*k)}return v});g.bindVertexArray(null);g.bindBuffer(g.ARRAY_BUFFER,ab);return r}
function vaos2(g,geom){const ab=g.getParameter(g.ARRAY_BUFFER_BINDING);const r=geom.map(m=>{const v=g.createVertexArray();g.bindVertexArray(v);for(const [t,b] of [[g.ARRAY_BUFFER,m.v],[g.ELEMENT_ARRAY_BUFFER,m.i]]){g.bindBuffer(t,g.createBuffer());g.bufferData(t,b,g.STATIC_DRAW)}for(let k=0;k<2;k++){g.enableVertexAttribArray(k);g.vertexAttribPointer(k,3,g.FLOAT,false,24,12*k)}return v});g.bindVertexArray(null);g.bindBuffer(g.ARRAY_BUFFER,ab);return r}
/* b1242: 모듈마다 자기 텍스처를 기억했다가 그릴 때 다시 묶음 — 전엔 나중에 불러온 모듈 텍스처가 4·5번 자리를 덮어써서 앞 모듈이 남의 조명·결을 썼음 */
const TX=[];function tex(g,unit,w,h,f,ifmt,type,data,mip,wrapT){g.activeTexture(g.TEXTURE0+unit);const T=g.createTexture();TX.push([unit,T]);g.bindTexture(g.TEXTURE_2D,T);g.texImage2D(g.TEXTURE_2D,0,ifmt,w,h,0,f,type,data);if(mip){g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR)}else{g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.NEAREST);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.NEAREST)}if(wrapT)g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);g.activeTexture(g.TEXTURE0)}
function begin(g,P,vao){const s={p:g.getParameter(g.CURRENT_PROGRAM),c:g.isEnabled(g.CULL_FACE)};g.useProgram(P);for(const [u,T] of TX){g.activeTexture(g.TEXTURE0+u);g.bindTexture(g.TEXTURE_2D,T)}g.activeTexture(g.TEXTURE0);g.bindVertexArray(vao);g.enable(g.CULL_FACE);g.enable(g.DEPTH_TEST);return s}
/* 카우스틱용(b1316): 면 방정식을 반지름 1쯤으로 줄여서 넘김 */
const CQ=new Map();function cau(geo,m,p,ex,ey,D,zoom,sg,hz){let q=CQ.get(p);if(!q){let r=0;for(let k=0;k<p.length;k+=3)r=Math.max(r,Math.hypot(p[k],p[k+1],p[k+2]));const s=1.05/r,c=Array.from(m.c);for(let k=3;k<c.length;k+=4)c[k]*=s;q={s,c};CQ.set(p,q)}const s=q.s;return {geo,cuts:q.c,np:m.n,ex:ex*s,ey:ey*s,dist:D*s,zoom,abs:sg.map(v=>v/s),hz}}
/* 메시 → 볼록한 면 방정식(b1318). fib = 0: 넓고 평평한 면만 모음 / n: 둥근 것은 사방 n방향에서 닿는 면으로 어림 */
const HQ=new Map();function hull(m,fib,add){let r=HQ.get(m);if(r)return r;const v=m.v,N=v.length/10,p=new Float32Array(N*3);for(let k=0;k<N;k++)for(let j=0;j<3;j++)p[3*k+j]=v[10*k+j];const C=[];
 if(fib)for(let i=0;i<fib;i++){const y=1-2*(i+.5)/fib,q=Math.sqrt(1-y*y),a=i*2.399963;C.push([q*Math.cos(a),y,q*Math.sin(a)])}
 else{const S=[];let T=0;for(let k=0;k<m.i.length;k+=3){const P=j=>{const q=m.i[k+j]*3;return [p[q],p[q+1],p[q+2]]},a=P(0),b=P(1).map((q,j)=>q-a[j]),c=P(2).map((q,j)=>q-a[j]),n=[b[1]*c[2]-b[2]*c[1],b[2]*c[0]-b[0]*c[2],b[0]*c[1]-b[1]*c[0]],l=Math.hypot(...n);if(l<1e-10)continue;T+=l;const g=S.find(s=>(s.s[0]*n[0]+s.s[1]*n[1]+s.s[2]*n[2])/Math.hypot(...s.s)/l>.98);if(g){g.a+=l;for(let j=0;j<3;j++)g.s[j]+=n[j]}else S.push({s:n,a:l})}
  S.sort((a,b)=>b.a-a.a);for(const s of S.slice(0,40))if(s.a>T*.0015){const l=Math.hypot(...s.s);C.push(s.s.map(q=>q/l))}}
 if(add)C.push(...add);const c=[];for(const n of C){let w=-9;for(let k=0;k<p.length;k+=3)w=Math.max(w,p[k]*n[0]+p[k+1]*n[1]+p[k+2]*n[2]);c.push(...n,w)}r={c,n:C.length,p};HQ.set(m,r);return r}
function end(g,s){g.bindVertexArray(null);g.useProgram(s.p);if(!s.c)g.disable(g.CULL_FACE)}
/* 루페 세슘 앰풀 (b1492 → b1494 모양·유리·금속을 과산이 챗지피티로 만든 Cesium Viewer로 통째로 바꿈). mk.py가 그 HTML에서 셰이더를 뽑아 루페용으로 고침: 배경이 비침, UV·와이어, 가장자리 다듬기.
   네모 한 장에서 광선 추적. 저쪽 모형은 긴 축이 x라 여기서 y로 세움. LP_CST = 온도(℃), 28.5에서 녹음. 굳으면 그때 기울기 그대로 굳음(GV에 남음) */
const VS=`#version 300 es
layout(location=0) in vec2 q0;uniform vec2 asp;uniform float zoom,up;out vec2 q;
void main(){q=q0*1.2;gl_Position=vec4(q*zoom*asp+vec2(0.,up),0.,1.);}`;
const FS=`#version 300 es
precision highp float;precision highp int;precision highp sampler3D;uniform sampler3D field;uniform mat3 model;uniform float px,expo;uniform int mode;in vec2 q;uniform vec3 upAxis;const float KN=.52;uniform float plane,melt,lamp,sol;uniform sampler2D cry;uniform vec3 sA,sB;out vec4 color;const float EPS=.00013;const float ior=1.485;mat3 room;float thru=0.;float sat(float x){return clamp(x,0.,1.);}
float G(float x){return exp(-x*x);}
float noise(vec3 p){return textureLod(field,(p+.5)/64.,0.).r;}
float curve(float x){x=clamp(x,0.,1.);return x*x*(3.-2.*x);}
float shell(vec3 pos,float t){
float x=pos.x;float r=length(pos.yz);if(x<1.435)return length(vec2(min(0.,x+2.263),r))-.517+t;float u=x-1.435;float a=length(vec2(u,r))-.517+t;float slope=-.529, v=x-1.676;float y=.457+slope*v+.033*curve(v/.53)-.007*G((v-.38)/.15);float c=(r-y)*.88+t;float d=mix(a,c,curve((u-.16)/.143));if(x>2.055){
float w=x-2.183;float m=(r-(.206-.35*w+.009*curve(w/.51)))*.956+t*1.26;d=mix(d,m,curve((x-2.055)/.23));float endX=2.729-4.14*t,rad=.025-.009*(t/.052);d=mix(d,length(vec2(x-endX,r))-rad,curve((x-endX+.022)/.038));}
return d;}
vec3 normalG(vec3 p,float h){
vec2 e=vec2(.00027,0);return normalize(vec3(shell(p+e.xyy,h)-shell(p-e.xyy,h),shell(p+e.yxy,h)-shell(p-e.yxy,h),shell(p+e.yyx,h)-shell(p-e.yyx,h)));}
float glassNoise(vec3 p){
return noise(8.*p)*.62+noise(12.*p)*.22+noise(84.*p)*.09+noise(248.*p)*.03;}
vec3 ripple(vec3 p){
float a=.003+.013*smoothstep(1.48,2.62,p.x)+.003*smoothstep(2.26,2.71,-p.x);return a*(vec3(glassNoise(p),glassNoise(p.yzx+.61),glassNoise(p.zxy+3.7))-.48);}
vec3 env(vec3 p,vec3 d,float rough){
vec3 w=room*d;vec3 a=room*p;w=normalize(w+a*vec3(.132,.109,.09));float h=w.y;float k=rough;vec3 cool=vec3(.80,.9,1.);vec3 warm=vec3(1.,.94,.834);vec3 s=vec3(.006,.007,.011)+cool*.021*max(.0,h+.07);float floorLight=smoothstep(.37,.93,-h);s+=floorLight*mix(cool,warm,.57)*(.116+.081*w.x);float block=dot(w,vec3(-.22,.97,.03));s+=mix(cool,warm,.24)*smoothstep(.35,.97,block)*.45;s*=1.-.91*smoothstep(.14,.18+k,abs(w.z))*smoothstep(.03,.065+k,w.y)*smoothstep(.55,.6+k,w.x);float m=dot(w,normalize(vec3(-.12,.92,-.37)));float b=dot(w,normalize(vec3(0.,.37,.92)));float key=smoothstep(.16,.25,b)*(1.-smoothstep(.141-k*.4,.159+k,abs(m-.24)))*(1.-smoothstep(.76,.82+k,abs(w.x+.12)));float seam=1.-.77*(1.-smoothstep(.006,.017+k,abs(w.x-.321)));s+=warm*key*seam*(3.65+2.7*G(w.x*2.5));s+=cool*(1.-smoothstep(.006,.011+k,abs(m-.048)))*smoothstep(.3,.5,b)*3.4;float t=dot(w,normalize(vec3(.3,-.64,.74)));s+=warm*smoothstep(.896-k,.912+k,t)*.83;float n=dot(w,normalize(vec3(-.13,.52,.85)));s+=cool*(1.-smoothstep(.013,.021+k,abs(n+.208)))*smoothstep(.12,.45,-w.y)*4.78;s+=cool*3.4*smoothstep(.893-k,.929+k,dot(w,normalize(vec3(-.83,.37,.35))));s+=warm*4.6*smoothstep(.961-k,.98+k,dot(w,normalize(vec3(.69,.43,-.55))));s+=cool*1.62*smoothstep(.84-k,.883+k,dot(w,normalize(vec3(.98,-.27,-.14))));s+=warm*1.1*G((w.x-.32)*11.)*smoothstep(.38,.76,w.y);return mode==1?s*vec3(.10,.05,.32):s;}
float fres(vec3 v,vec3 n){return .038+.962*pow(1.-sat(abs(dot(v,n))),5.);}
vec3 coat(vec3 p,vec3 d,vec3 n){
return env(p,reflect(d,n),.002)*fres(d,n);}
float level(vec3 p,float gap){
float meniscus=.081*exp(-max(gap,0.)*24.);float wrinkle=(1.-melt)*(.012*sin(p.x*4.+.3)+.007*sin(p.y*18.+p.x*1.77));return dot(p,upAxis)-plane+meniscus+wrinkle;}
vec3 surfaceN(vec3 p,vec3 wall,float gap){
float k=1.92*exp(-max(gap,0.)*24.);vec3 n=upAxis+wall*k+(1.-melt)*vec3(.046*cos(p.x*4.+.3),.118*cos(p.y*18.+p.x*1.77),0.);return normalize(n);}
/* 결정 그림: rg 기울기 · b 자라는 차례 · a 높이. 왼쪽 칸은 둥근 바닥(가운데서 펼침), 오른쪽 칸은 옆벽(x · 둘레) */
float wc=0.;
vec4 crys(vec3 p,float o){float th=atan(p.y,p.z),L=max(0.,log2(px*150.));vec2 u;
if(o>.5)u=vec2(dot(p,sA)*.9+.2,dot(p,sB)+1.3);
else if(p.x<-2.235+.05*sin(th*3.+1.)+.04*sin(th*7.)){float l=p.x<-2.263?.465*acos(clamp((-2.263-p.x)/.465,0.,1.)):.7304+p.x+2.263;u=vec2(-3.22+l*cos(th),.95+l*sin(th));}
else u=vec2(p.x,th*.465);
return textureLod(cry,vec2((u.x+4.1)/6.8,u.y/2.9217),L);}
float iced(vec4 K){return smoothstep(K.b-.014,K.b+.014,sol*1.04-.02);}
/* 빈 쪽 유리벽에 붙어 솟은 결정의 높이. 쇳물 자리에서 멀수록 굵은 가지만 남음 */
float prot(vec3 p){float lv=dot(p,upAxis)-plane;if(lv<-.03)return 0.;vec4 K=crys(p,0.);float far=.20+.95*smoothstep(.3,.7,noise(p*2.3+7.));return iced(K)*max(0.,K.a-.2-.78*smoothstep(-.02,far,lv))*.075;}
/* 결정용 부드러운 조명 */
vec3 soft(vec3 w){vec3 c=vec3(.10,.10,.11)+vec3(.24,.25,.27)*(.5+.5*w.y);
c+=vec3(3.9,3.75,3.45)*exp(13.*(dot(w,vec3(-.42,.62,.662))-1.));c+=vec3(2.,2.1,2.25)*exp(16.*(dot(w,vec3(.72,.30,.626))-1.));c+=vec3(1.7,1.62,1.5)*exp(12.*(dot(w,vec3(-.15,-.66,.736))-1.));c+=vec3(1.7,1.76,1.85)*exp(11.*(dot(w,vec3(-.93,-.05,.36))-1.));c+=5.*exp(110.*(dot(w,vec3(-.42,.62,.662))-1.))+3.2*exp(140.*(dot(w,vec3(.72,.30,.626))-1.))+2.6*exp(130.*(dot(w,vec3(-.15,-.66,.736))-1.));return c;}
vec3 cesium(vec3 p,vec3 d,vec3 n,float openFace){
vec4 K=crys(p,openFace);float ice=iced(K),melt=1.-ice;
vec3 crossT=vec3(0.,.99499,-.10);vec2 slot=vec2(p.x-clamp(p.x,-1.234,.104),dot(p,crossT)-.015*sin(p.x*2.7));float a=length(slot);float range=(1.-melt)*(1.-openFace)*smoothstep(.31,.4,p.z)*smoothstep(.93,.995,dot(upAxis,vec3(.224,.254,.941)))*0.;float w=.146+.009*sin(p.x*3.5)+.003*sin(p.x*9.);float lip=range*G((a-w)/.016);float basin=range*(1.-smoothstep(w-.016,w+.01,a));vec3 sl=vec3(slot.x,0.,0.)+crossT*slot.y;n=normalize(n+sl*(.96*basin-3.4*lip));vec3 q=p*vec3(.89,2.25,2.25);vec3 fine=vec3(noise(q*46.),noise(q.yzx*44.),noise(q.zxy*37.))-.5;vec3 frozen=vec3(noise(q*4.),noise(q.zxy*3.9),noise(q.yzx*4.6))-.5;vec3 frost=vec3(noise(q*16.),noise(q.zxy*17.),noise(q.yzx*15.))-.5;float m=noise(p*251.);float v=noise(p*9.)*.52+.31*noise(q*19.)+.17*m;float ro=(1.-melt);float mark=pow(noise(q*32.),11.);float flake=ro*(.002+.033*smoothstep(.39,.73,v)+.061*mark);n=normalize(n+ro*(.074*frozen+.026*frost+.015*fine)+.004*frozen+flake*(m-.5));vec3 t1=openFace>.5?sA:normalize(vec3(1.,0.,0.)-n*n.x),t2=openFace>.5?sB:normalize(vec3(0.,p.z,-p.y)+1e-5);
vec2 kg=(K.rg-.50196)*2.;float kq=ice*(1.-basin)*(1.-.6*lip);n=normalize(n-kq*(KN+.35*wc)*(kg.x*t1+kg.y*t2));
vec3 r=reflect(d,n);vec3 card=normalize(room*r+.19*room*p);vec3 hue=vec3(1.,.735,.345);float kw=kq*(.03+.16*length(kg));vec3 body=env(p,r,.004+flake+kw);
if(kq>.01)body=mix(body,soft(normalize(room*r))*mix(.5,1.18,smoothstep(.0,.6,K.a)),kq*mix(.45,.96,smoothstep(.02,.2,K.a)));float kz=1.-kq*mix(.55,.97,smoothstep(.02,.2,K.a));float mu=abs(dot(d,n));float gate=dot(card,normalize(vec3(.35,-.86,.51)));body*=.18+.82*curve(mix((gate+.29)*7.,(gate+.62)*1.5,kq));body+=kz*vec3(2.85,2.96,3.14)*(1.-smoothstep(.013,.021+flake*.44+kw*.8,abs(gate+.26)));body+=kz*vec3(.73,.86,.98)*(1.-smoothstep(.002,.01+flake*.29+kw*.5,abs(gate+.205)));float contact=smoothstep(.016,.089,abs(level(p,0.)));float grazing=pow(1.-min(1.,mu),4.);body=mix(body,vec3(dot(body,vec3(.31,.6,.09))),.065);body*=mix(hue,vec3(1.,.92,.78),grazing);body*=.84+.16*mu;body+=hue*(.004+.006*ro*v);body*=1.+ro*(.15*(m-.5)+.09*(v-.48));body=mix(body,vec3(.96,.82,.57)*(.17+.27*v),ro*(.017+.09*mark));body*=1.-.42*basin;body+=hue*.5*step(.06,K.a)*G((sol*1.04-.02-K.b)/.012)*step(.002,sol)*step(sol,.998);body+=vec3(.86,.75,.59)*lip*lip*.69;return body*(1.-.2*(1.-contact)*(1.-openFace))+(mode==1?vec3(.012,.004,.026):vec3(0.));}
vec3 farWall(vec3 p,vec3 d,vec3 n){
vec3 s=coat(p,d,-n);vec3 t=refract(d,-n,1./ior);vec3 exitP=p+t*(.052/max(.32,abs(dot(t,n))));vec3 q=normalG(exitP,0.);vec3 u=refract(t,-q,ior);if(dot(u,u)<.1)return s+env(exitP,reflect(t,q),.021)*.58;vec3 w=model*u;float k=.115+.31*(1.-abs(w.z));thru=1.-k;return s+coat(exitP,t,-q)+env(exitP,u,.018)*k;}
vec3 interior(vec3 p,vec3 d,vec3 startN){
float H=level(p,0.);if(H<.0){
float s=1.-smoothstep(.0,.024,-H);return cesium(p,d,normalize(mix(startN,upAxis,.66*s)),0.);}
if(sol>.01&&prot(p)>.0015)return cesium(p,d,startN,0.);float t=.0013;for(int i=0;i<110;i++){
vec3 x=p+t*d;float gap=-shell(x,.052);float h=level(x,gap);if(h<.00039){
vec3 N=surfaceN(x,normalG(x,.052),gap);return cesium(x,d,N,1.);}if(sol>.01){float pr=prot(x);if(pr>0.&&gap<pr+.0004){wc=1.;return cesium(x,d,-normalG(x,.052),0.);}gap=max(gap-.075,gap<.08?(gap-pr)*.55:0.);gap=max(gap,.0016);if(-shell(x,.052)<EPS&&t>.0025)return farWall(x,d,normalG(x,.052));}
if(gap<EPS&&t>.0025)return farWall(x,d,normalG(x,.052));t+=max(.001,min(gap*.91,h*.61));if(t>5.8)break;}
vec3 x=p+t*d;return farWall(x,d,normalG(x,.052));}
vec3 study(vec3 p,vec3 d){
vec3 n=normalize(normalG(p,0.)+ripple(p));vec3 sum=coat(p,d,n);vec3 win=room*reflect(d,n);float r=abs(dot(n,d));float glint=dot(win,normalize(vec3(-.19,.94,.32)))+.116*p.x;sum+=vec3(.84,.938,1.)*(.56*G((glint-.81)*89.)+.31*G((glint-.86)*180.)+.034*G((glint-.85)*8.));sum+=vec3(.83,.9,1.)*(.47*G((r-.24)*67.)+.13*G((r-.13)*91.))*(.69+.3*cos(p.x*2.46));sum+=vec3(.27,.35,.4)*G((r-.387)*82.)*(.63+.37*cos(p.x*2.3));sum+=vec3(.1,.14,.18)*G(r*8.);float energy=(1.-fres(d,n))*(.55+.45*smoothstep(.19,.455,r));d=refract(d,n,1./ior);vec3 wet=vec3(1.);for(int bounce=0;bounce<3;bounce++){
p+=d*.0014;float path=0.;float side=0.;for(int j=0;j<29;j++){
vec3 a=p+path*d;float outer=-shell(a,0.),inner=shell(a,.052);float h=min(outer,inner);if(h<EPS){side=outer<inner?1.:-1.;break;}
path+=max(EPS,h*.91);}
p+=path*d;wet*=exp(-vec3(.45,.22,.17)*path);if(side==0.){sum+=energy*wet*.19*env(p,d,.04);break;}
vec3 normal=normalize(normalG(p,side>0.?0.:.052)+.84*ripple(p));vec3 b=side<0.?normal:-normal;vec3 ray=refract(d,b,ior);if(dot(ray,ray)>.2){
float F=fres(d,b);if(side<0.){
vec3 I=interior(p,ray,normal);thru*=energy*(1.-F);sum+=energy*wet*((1.-F)*I+F*.70*env(p,reflect(d,b),.007));}else{
sum+=energy*wet*env(p,ray,.005)*.57;thru=energy*.43;}
energy=0.;break;}
d=reflect(d,b);energy*=.91;}
if(energy>.01)sum+=energy*wet*env(p,d,.02)*.62;return sum;}
vec3 tonemap(vec3 c){
c=max(c,vec3(0.));c=(c*(2.44*c+.026))/(c*(2.34*c+.65)+.149);return pow(clamp(c,0.,1.),vec3(.455));}
void main(){
vec2 uv=q*2.38;mat3 inv=transpose(model);vec3 d=inv*vec3(0.,0.,-1.);vec3 o=inv*vec3(uv,0.);vec2 axis=model[0].xy;float t=clamp(dot(uv,axis)/max(dot(axis,axis),1e-7),-2.263,2.57);if(length(uv-t*axis)>.54)discard;float s=dot(t*vec3(1.,0.,0.)-o,d);vec3 p=o+d*max(-3.,s-.544/max(length(axis),.001)),pm=p;bool hit=false;float m=9.;for(int j=0;j<168;j++){
float a=shell(p,0.);if(a<m){m=a;pm=p;}
if(a<EPS){hit=true;break;}
p+=d*(.899*a);if(dot(p,d)>3.1)break;}
float cov=1.;if(!hit){cov=1.-m/px;if(cov<=0.)discard;p=pm;}
if(mode==2){vec3 n=normalG(p,0.),x=p-n*.075;vec2 g=vec2(atan(p.y,p.z)/.2618,p.x*4.6);vec2 w=fwidth(g);if(w.x>1.)w.x=.03;vec2 e=abs(fract(g-.5)-.5)/max(w,vec2(1e-4));float l=1.-smoothstep(.6,1.6,min(e.x,e.y));bool c=shell(x,.052)<0.&&level(x,1.)<0.;color=vec4(mix(c?vec3(.16,.12,.05):vec3(.04,.065,.085),vec3(.62,.84,.95),l),cov);return;}
room=mat3(cos(lamp),0.,sin(lamp),0.,1.,0.,-sin(lamp),0.,cos(lamp))*model;vec3 c=tonemap(study(p,d)*expo);float al=max(clamp(1.-thru,0.,1.),max(c.r,max(c.g,c.b))*.92);color=vec4(min(c/max(al,.02),1.),al*cov);}`;
/* 부피가 그대로이게, 기울기마다 액면 높이를 찾음 */
const rs=[],xs=[],dx=5.22/128;
let volume=0;
for(let i=0;i<128;i++){
 const x=-2.728+(i+.5)*dx;
 const r=x< -2.263?Math.sqrt(Math.max(0,.465**2-(x+2.263)**2)):
   x<1.435?.465:x<1.67?Math.sqrt(.465**2-(x-1.435)**2):
   x<2.17?.398-.502*(x-1.676):.151-.284*(x-2.17);
 xs.push(x);rs.push(r);volume+=Math.PI*r*r
}
function levelFor(ax,fraction=.755){
 const perp=Math.sqrt(Math.max(0,1-ax*ax));
 let lo=-2.85,hi=2.85;
 for(let i=0;i<17;i++){
  let h=(lo+hi)/2,v=0;
  for(let n=0;n<rs.length;n++){
   const r=rs[n],dist=h-xs[n]*ax;
   if(dist>=perp*r)v+=Math.PI*r*r;
   else if(dist> -perp*r){
    const u=dist/(perp*r);
    v+=r*r*(Math.acos(-u)+u*Math.sqrt(Math.max(0,1-u*u)))
   }
  }
  if(v<volume*fraction)lo=h;else hi=h
 }
 return (lo+hi)*.5+.009;
}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=v=>{const n=Math.hypot(...v)||1;return v.map(x=>x/n)};
const slerp=(a,b,t)=>{const v=clamp(dot(a,b),-1,1),w=Math.acos(v);if(w<5e-4)return b.slice();const o=norm(v<-.99999?(Math.abs(a[2])>.9?[1,0,0]:[-a[1],a[0],0]):b.map((x,i)=>x-a[i]*v));return norm(a.map((x,i)=>x*Math.cos(t*w)+o[i]*Math.sin(t*w)))};
const noise3=()=>{const a=new Uint8Array(262144);for(let i=0;i<a.length;i++){let n=i+6761;n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);a[i]=(n^(n>>>16))&255}return a};
/* 결정 만들기: 씨앗마다 십자 줄기 → 곁가지 → 잔가지를 지붕꼴로 하나씩 심음. 영역은 씨앗에서 자라 온 거리로 나눔. 다 녹으면 다음 얼음을 위해 새로 만듦 */
const CW=2048,CH=1024,CX=-4.1,CL=6.8,CP=2.9217;let CA=null,CV=0,job=0,sol=1;
function* grow(){const q=Math.random,N=CW*CH,H=new Float32Array(N),T=new Float32Array(N).fill(99),O=new Int32Array(N),V=new Uint8Array(N),sx=CW/CL,sy=CH/CP,ED=-2.42,tilt=[[0,0]];let id=0,c=0;
 const at=(x,y)=>{const i=Math.floor((x-CX)*sx);if(i<1||i>=CW-1)return -1;return (((Math.floor(y*sy)%CH)+CH)%CH)*CW+i};
 /* 끝이 뾰족한 지붕꼴 마디 */
 const seg=(me,fn,x0,y0,x1,y1,w0,w1,h0,h1,t0,t1)=>{const dx=x1-x0,dy=y1-y0,l2=dx*dx+dy*dy||1e-9,i0=Math.max(0,Math.floor((Math.min(x0,x1)-w0-CX)*sx)),i1=Math.min(CW-1,Math.ceil((Math.max(x0,x1)+w0-CX)*sx)),j0=Math.floor((Math.min(y0,y1)-w0)*sy),j1=Math.ceil((Math.max(y0,y1)+w0)*sy);
  for(let j=j0;j<=j1;j++){const Y=(j+.5)/sy-y0,r=((j%CH)+CH)%CH*CW;for(let i=i0;i<=i1;i++){const X=CX+(i+.5)/sx-x0,k=clamp((X*dx+Y*dy)/l2,0,1),D=Math.hypot(X-k*dx,Y-k*dy),w=w0+(w1-w0)*k;if(D>=w)continue;const o=r+i,h=(h0+(h1-h0)*k)*(1-.82*D/w);if(h>H[o]){H[o]=h;O[o]=me;V[o]=fn}const t=t0+(t1-t0)*k+D*2;if(t<T[o])T[o]=t}}};
 /* 휘면서 뻗다가 남의 가지에 닿기 직전에 멈춤. 지나온 점을 돌려줌 */
 const run=(par,side,x,y,a,L,w,cu)=>{const P=[[x,y,a]],ds=.009,n=Math.floor(L/ds);for(let k=1;k<=n;k++){a+=cu*ds;x+=Math.cos(a)*ds;y+=Math.sin(a)*ds;if((x<ED)!==side||(side&&Math.hypot(x+3.22,y-.95)>.84))break;let hit=false;if(k*ds>w*1.5+.012)for(const f of [0,.7,-.7]){const o=at(x+Math.cos(a+f)*(w+.008),y+Math.sin(a+f)*(w+.008));if(o<0||(O[o]&&O[o]!==par)){hit=true;break}}if(hit)break;P.push([x,y,a])}return P};
 const draw=(P,fn,w0,h0,h1,t,v)=>{const me=++id,n=P.length-1;for(let k=0;k<n;k+=2){const e=Math.min(n,k+2),f=u=>w0*Math.pow(1-u/n,.55)+.0022,g=u=>h0+(h1-h0)*u/n;seg(me,fn,P[k][0],P[k][1],P[e][0],P[e][1],f(k),f(e),g(k),g(e),t+k*.009/v,t+e*.009/v)}return me};
 function* fern(x,y,a,L,t,side){const v=.8+q()*.4,z=clamp(L/1.3,.32,1),cu=(q()-.5)*.9/Math.max(.5,L),S=run(0,side,x,y,a,L,.02*z,cu),n=S.length-1,R=n*.009;if(R<.09)return false;tilt.push([(q()-.5)*.36,(q()-.5)*.36]);const fn=tilt.length-1,sp=.034+.042*z,W=(.22+.16*q())*Math.min(1.1,R/.9+.12),me=draw(S,fn,.012+.013*z,1,.8,t,v),K=[],an=.86+q()*.22;
  for(let u=sp*.5;u<R-sp*.35;u+=sp*(.9+.2*q())){const e=S[Math.round(u/.009)],B=W*Math.pow(Math.min(1,u/(.22*R)+.12),.6)*Math.pow(1-u/R,.62)*(.9+.2*q());for(const g of [1,-1]){const b=run(me,side,e[0],e[1],e[2]+g*an,B,sp*.17,-g*1.1);if(b.length<4)continue;K.push([draw(b,fn,sp*.19+.002,.84,.6,t+u/v,v),b,t+u/v,g])}if(++c%5===0)yield}
  for(const [m,b,t1] of K){const l=(b.length-1)*.009,s2=sp*.30;for(let u=sp*.42;u<l-s2*.5;u+=s2*(.9+.2*q())){const e=b[Math.round(u/.009)];if(!e)break;for(const g of [1,-1]){const d=run(m,side,e[0],e[1],e[2]+g*.92,sp*.62*Math.pow(1-u/l,.5)+.012,.004,-g*3);if(d.length>3)draw(d,fn,sp*.075+.0015,.62,.42,t1+u/v,v)}}if(++c%8===0)yield}
  return true}
 const free=(x,y,r)=>{for(let k=0;k<14;k++){const o=at(x+r*Math.cos(k*.449),y+r*Math.sin(k*.449)),p=at(x+r*.5*Math.cos(k*.449),y+r*.5*Math.sin(k*.449));if(o<0||O[o]||p<0||O[p])return false}const o=at(x,y);return o>=0&&!O[o]};
 /* 바닥 한가운데서 퍼지는 것 → 큰 잎 → 남은 자리에 작은 잎. 다 채우지는 않고 매끈한 데를 남김 */
 {const f=q()*6.28,n=5;for(let k=0;k<n;k++)yield* fern(-3.22+.02*Math.cos(f+k*6.283/n),.95+.02*Math.sin(f+k*6.283/n),f+k*6.283/n,.84,0,true)}
 for(const [n,L,r] of [[9,2,.19],[20,1.2,.14],[22,.7,.105],[9,.42,.085]])for(let k=0;k<n;k++){let x,y,ok=false;for(let m=0;m<14&&!ok;m++){x=ED+.05+4.9*q();y=q()*CP;ok=free(x,y,r)}if(!ok)continue;const a=L>1?(q()<.5?0:Math.PI)+(q()-.5)*1.5:q()*6.283,t=L>1.5?.25*q():.35+.5*q();yield* fern(x,y,a,L*(.75+.5*q()),t,false);if(L>.5)yield* fern(x-Math.cos(a)*.03,y-Math.sin(a)*.03,a+Math.PI+(q()-.5)*.5,L*(.4+.4*q()),t,false);yield}
 /* 빈 데가 어는 차례 = 가까운 가지 다음 */for(let r=0;r<2;r++){for(let j=1;j<CH;j++){const e=j*CW;for(let i=1;i<CW;i++){const o=e+i,m=Math.min(T[o-1],T[o-CW])+.022;if(m<T[o])T[o]=m}if(j%256===255)yield}for(let j=CH-2;j>=0;j--){const e=j*CW;for(let i=CW-2;i>=0;i--){const o=e+i,m=Math.min(T[o+1],T[o+CW])+.022;if(m<T[o])T[o]=m}if(j%256===0)yield}}
 for(let o=0;o<N;o++)if(!O[o])T[o]+=.6;yield;
 /* 얼음이 고르게 번지게: 차례를 넓이 순위로 바꿈 */let mx=0;for(let o=0;o<N;o++)if(T[o]>mx&&T[o]<90)mx=T[o];const C=new Float32Array(1024),bi=o=>Math.min(1023,Math.floor(T[o]/mx*1023));for(let o=0;o<N;o++)C[bi(o)]++;for(let k=1;k<1024;k++)C[k]+=C[k-1];for(let k=0;k<1024;k++)C[k]/=N;yield;
 const W=new Float32Array(N),D=new Uint8Array(N*4);for(let j=0;j<CH;j++){for(let i=1;i<CW-1;i++){const o=j*CW+i;W[o]=(H[o-1]+2*H[o]+H[o+1])/4}if(j%256===255)yield}
 for(let j=0;j<CH;j++){const a=((j+1)%CH)*CW,b=((j+CH-1)%CH)*CW,e=j*CW;for(let i=0;i<CW;i++)H[e+i]=(W[a+i]+2*W[e+i]+W[b+i])/4;if(j%256===255)yield}
 for(let j=0;j<CH;j++){const ju=((j+1)%CH)*CW,jd=((j+CH-1)%CH)*CW;for(let i=0;i<CW;i++){const x=CX+(i+.5)/sx,o=j*CW+i,z=tilt[V[o]];let gx=(H[j*CW+Math.min(CW-1,i+1)]-H[j*CW+Math.max(0,i-1)])*sx/2,gy=(H[ju+i]-H[jd+i])*sy/2;
  if(x<ED){/* 바닥 칸은 가로세로를 뻗는 쪽·도는 쪽으로 돌려 둠 */const X=x+3.22,Y=(j+.5)/sy-.95,l=Math.hypot(X,Y)||1,g=(gx*X+gy*Y)/l;gy=(gy*X-gx*Y)/l;gx=g}
  const l=1/Math.sqrt(1+(gx*gx+gy*gy)/900)/30*.85;D[4*o]=clamp(128+127*(gx*l+z[0]),0,255)+.5|0;D[4*o+1]=clamp(128+127*(gy*l+z[1]),0,255)+.5|0;D[4*o+2]=C[bi(o)]*250+.5|0;D[4*o+3]=clamp(H[o],0,1)*255+.5|0}if(j%64===63)yield}
 CA=D;CV++}
for(const _ of grow());
let GV=norm([.224,.254,.942]),pt=0,lh=9,lz=0,req=0,fresh=1,was=0;
window.LP_CES=function(g){
 const P=prog(g,VS,FS),C={},u=k=>k in C?C[k]:(C[k]=g.getUniformLocation(P,k)),ab=g.getParameter(g.ARRAY_BUFFER_BINDING),v=g.createVertexArray();g.bindVertexArray(v);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);g.bindVertexArray(null);g.bindBuffer(g.ARRAY_BUFFER,ab);
 const T3=g.createTexture(),ua=g.getParameter(g.UNPACK_ALIGNMENT),fy=g.getParameter(g.UNPACK_FLIP_Y_WEBGL),pa=g.getParameter(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL);g.pixelStorei(g.UNPACK_ALIGNMENT,1);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.activeTexture(g.TEXTURE4);g.bindTexture(g.TEXTURE_3D,T3);g.texImage3D(g.TEXTURE_3D,0,g.R8,64,64,64,0,g.RED,g.UNSIGNED_BYTE,noise3());for(const k of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_3D,k,g.LINEAR);
 const T2=g.createTexture();let cv=0;const up=()=>{cv=CV;g.activeTexture(g.TEXTURE5);g.bindTexture(g.TEXTURE_2D,T2);g.pixelStorei(g.UNPACK_ALIGNMENT,4);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,CW,CH,0,g.RGBA,g.UNSIGNED_BYTE,CA);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.REPEAT);g.activeTexture(g.TEXTURE0)};up();
 g.activeTexture(g.TEXTURE0);g.pixelStorei(g.UNPACK_ALIGNMENT,ua);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,fy);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,pa);
 return {draw(o){const T=window.LP_CST===undefined?22:window.LP_CST,k=clamp((T-27.9)/1.2,0,1),m=k*k*(3-2*k),R=o.R,M=[R[3],R[4],R[5],-R[0],-R[1],-R[2],R[6],R[7],R[8]];
  /* sol = 굳은 만큼. 녹는 건 온도를 바로 따라가고, 어는 건 4초쯤 걸려 결정이 뻗음. 녹아 있으면 걸쭉하게 흐름. 돋보기 그림(lz)은 시간을 안 흘림 */
  if(!o.lz){const n=performance.now(),dt=Math.min(.07,Math.max(0,n-pt)/1000)||.016;pt=n;const to=1-m;let go=false;if(sol!==to){sol=sol<to?Math.min(to,sol+dt/4.2):Math.max(to,sol-dt/.5);go=true}
   if(sol<.02&&fresh){fresh=0;job=grow()}if(sol>.5)fresh=1;if(job){const e=performance.now()+7;do{if(job.next().done)job=0}while(job&&performance.now()<e);go=true}
   const l=1-sol;if(l>.2){const A=[M[1],M[4],M[7]];if(dot(GV,A)<.999995){GV=slerp(GV,A,1-Math.exp(-dt*9.5*l*l));go=true}else GV=norm(A)}
   if(go)was=1;else if(was&&!req){was=0;setTimeout(()=>{try{const G=LP_GET();if(G.GEMS[G.gi].st==='cesium')G.update(false)}catch(e){}},80)}
   if(go&&!req){req=1;requestAnimationFrame(()=>{req=0;try{const G=LP_GET();if(G.GEMS[G.gi].st==='cesium')G.update(true)}catch(e){}})}}
  const l=1-sol,sA=norm(Math.abs(GV[0])<.9?[1-GV[0]*GV[0],-GV[0]*GV[1],-GV[0]*GV[2]]:[-GV[1]*GV[0],1-GV[1]*GV[1],-GV[1]*GV[2]]),sB=[GV[1]*sA[2]-GV[2]*sA[1],GV[2]*sA[0]-GV[0]*sA[2],GV[0]*sA[1]-GV[1]*sA[0]];if(cv!==CV&&sol<.05)up();
  if(Math.abs(GV[0]-lh)>1e-5){lh=GV[0];lz=levelFor(lh)}
  const s=begin(g,P,v),bl=g.isEnabled(g.BLEND);g.activeTexture(g.TEXTURE4);g.bindTexture(g.TEXTURE_3D,T3);g.activeTexture(g.TEXTURE5);const b5=g.getParameter(g.TEXTURE_BINDING_2D);g.bindTexture(g.TEXTURE_2D,T2);g.activeTexture(g.TEXTURE0);g.disable(g.CULL_FACE);g.enable(g.BLEND);g.blendFuncSeparate(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA,g.ONE,g.ONE_MINUS_SRC_ALPHA);
  g.uniform2fv(u('asp'),o.asp);g.uniform1f(u('zoom'),o.zoom);g.uniform1f(u('up'),(o.asp[0]===1&&o.asp[1]===1&&!o.ph&&o.W<500?0:o.ph?.10:.13)*o.asp[1]);g.uniformMatrix3fv(u('model'),false,M);g.uniform3fv(u('upAxis'),GV);g.uniform1f(u('plane'),lz);g.uniform1f(u('melt'),l);g.uniform1f(u('sol'),sol);g.uniform1i(u('cry'),5);g.uniform3fv(u('sA'),sA);g.uniform3fv(u('sB'),sB);g.uniform1f(u('lamp'),(o.angle+233)*Math.PI/180);g.uniform1f(u('expo'),.64);g.uniform1f(u('px'),2.2*2.38/(o.zoom*Math.max(o.W||800,200)*Math.min(o.asp[0],1)));g.uniform1i(u('mode'),o.wire?2:o.uv?1:0);g.uniform1i(u('field'),4);
  g.drawArrays(g.TRIANGLE_STRIP,0,4);if(!bl)g.disable(g.BLEND);g.activeTexture(g.TEXTURE5);g.bindTexture(g.TEXTURE_2D,b5);g.activeTexture(g.TEXTURE0);end(g,s)}}};
window.LP_CSS=v=>v===undefined?sol:(sol=v);
})();
