/* 루페 갈륨 모듈 */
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
/* 루페 갈륨 (b1547, 모델: 과산이 챗지피티로 만든 Gallium Viewer). gal_mk.py가 만듦. o.id 0 결정 · 1 큐브. 상태는 window.LP_GAS={f:액체 비율, rip:[x,z,나이,세기]×6, pow} (lpgal.js) */
const VS=`#version 300 es
layout(location=0) in vec2 c;uniform vec4 fr,bb;out vec2 q0;
void main(){q0=mix(bb.xy,bb.zw,c*.5+.5);gl_Position=vec4(q0*fr.xy+fr.zw,0.,1.);}`;
const FS=`#version 300 es
precision highp float;precision highp int;precision highp sampler3D;uniform sampler3D noiseTex;uniform sampler2D card;uniform mat3 model,lighting;in vec2 q0;uniform vec3 lo,hi;uniform int mode;float PX=.002,EP=.0003,LD=0.;uniform vec4 therm;  // fraction, crystal size, fluid scale, focus height
uniform vec4 rip[6];uniform vec3 melt;uniform float power;uniform bool cube;uniform int studio;uniform sampler3D body;out vec4 color;mat3 room;float sat(float u){return clamp(u,0.,1.);}
float sq(float x){return x*x;}
float g(float x){return exp(-x*x);}
float low(float a,float b,float k){return min(a,b)-.25*k*sq(max(0.,1.-abs(a-b)/k));}
float high(float a,float b,float k){return -low(-a,-b,k);}
float band(float v,float a,float b,float w){return smoothstep(a-w,a+w,v)*(1.-smoothstep(b-w,b+w,v));}
float env(vec3 p,vec3 d,float blur){
vec3 a=room*p;vec3 u=normalize(room*d+a*vec3(.39,.36,.045));float x=u.x,y=u.y,z=u.z;float k=.009+blur;float v=.008+.043*sq(sat(.46+z*.55))+.061*g(3.*x)*sat(z+.03);float q=y+.238*x+.033+.019*x*x;float panel=band(q,.079,.692,k*1.6)*band(x,-.902,.79,k)*smoothstep(.04,.32,z);float seam=1.-.925*band(x,-.401,-.357,k);float slat=1.-.929*band(y,.4,.464,k);if(studio==1){
panel=band(q,-.55,.762,k)*band(x,-.69,.82,k)*smoothstep(.11,.41,z);seam=(1.-.958*band(x,-.178,-.117,k))*(1.-.87*band(x,.409,.441,k));slat=1.-.966*band(y,.246,.299,k);}else if(studio==2){
panel=band(q,-.69,.68,k)*smoothstep(.15,.56,z);seam=band(x,-.73,-.62,k)+band(x,-.332,-.276,k)+band(x,.17,.43,k)+band(x,.56,.60,k);slat=1.;}
v+=panel*seam*slat*(.21+4.86*sq(sat(.66-.83*x))+.42*z);v+=.84*g((q+.264)*5.)*smoothstep(.22,.91,z)*(.99-.83*sat(x+.67));v+=band(q,-.632,-.536,k)*smoothstep(.23,.63,z)*2.82;v+=.61*band(q,-.72,-.70,k)*smoothstep(.16,.45,z);v+=1.74*band(x,.81,.878,k)*smoothstep(.04,.30,z);v+=4.8*band(x,-.943,-.895,k)*smoothstep(-.1,.13,z);v+=2.6*smoothstep(.911,.952,dot(u,normalize(vec3(-.631,.622,.316))));v+=.72*band(z,.138,.176,k)*smoothstep(-.42,.6,x);v+=1.94*band(z,.031,.053,k)*smoothstep(.03,.5,-x);float desk=mix(.022,.185,sat(.45-.66*y+.28*x))+.29*sat(-z);desk*=.085+.915*sat(1.32+z*1.24);desk+=.32*g((z+.343)*16.)+.038*g(x*3.)+.16*g((x+.57)*2.);desk*=1.-.91*band(z,-.747,-.479,.059);v=mix(v,desk,smoothstep(.028,.146,-z));float horizon=z+.072+.094*x;v+=.57*g(horizon*36.)+.28*g((horizon+.14)*27.);return v*mix(.32,1.,smoothstep(.11,.56,v));}
vec3 film(vec3 c){
c=max(vec3(0.),c);return pow(clamp((c*(2.51*c+.029))/(c*(2.43*c+.59)+.174),0.,1.),vec3(.457));}
float n3(vec3 p){return textureLod(noiseTex,p*(1./64.),0.).r-.5;}
float solidDistance(vec3 p){
vec3 t=p/therm.y;if(cube){
vec3 a=abs(t-vec3(0,.58,0))-.58;float r=.024+melt.x*.205;vec3 b=a+r;float surfaceD=length(max(b,vec3(0)))+min(max(b.x,max(b.y,b.z)),0.)-r;if(t.z>.55&&t.z<.601&&abs(t.x)<.53&&abs(t.y-.58)<.53){
vec2 uv=(t.xy-vec2(0,.58))/1.16*vec2(1.,-1.)+.5;float h=textureLod(card,uv,LD).r*.010*(1.-smoothstep(.37,.87,therm.x));surfaceD=max(surfaceD,(t.z-.58+h)*.65);}
return surfaceD*therm.y;}
vec3 aa=abs(t-vec3(0,.59375,0))-vec3(1.154, .641,.906);float bounds=max(aa.x,max(aa.y,aa.z));vec3 uv=(t*96.+vec3(112.,7.,88.))/vec3(224.,128.,176.);float dx=textureLod(body,uv,melt.x*1.52).r;return max(dx+.024*melt.x,bounds)*therm.y;}
float liquidDistance(vec3 p){
vec3 q=p/therm.z;float x=q.x,z=q.z;float flattenY=melt.z;q.y/=flattenY;vec2 w=vec2(x+.075*z-.026,.044*x+z+.039);float u=length(w*vec2(.945,1.14));float edge=u-.697-.045*(1.-therm.x)*sin(5.*x+2.2*z+4.*therm.x)+.092*x*z+.084*z*(x*x-.55)+.042*cos(5.*z+1.1)*sin(x*4.);float y=q.y-.265+.145*(u*u+.14*x*z)+.021*z-.017*x;float D=length(vec2(max(0.,edge),y))-.344;D=low(D,length((q-vec3(-.412,.18,.49))*vec3(.77,1.,.93))-.344,.142);D=high(D,-q.y,.16);float d1=length(q-vec3(.748,.142,.827))-.165;float d2=length(q-vec3(-.82,.099,.807))-.116;float d3=length(q-vec3(.505,.062,.921))-.059;D=min(D,high(min(d1,min(d2,d3)),-q.y,.032));return D*therm.z*flattenY;}
float field(vec3 p){
if(therm.x<=0.)return solidDistance(p);if(therm.x>=1.)return liquidDistance(p);return low(solidDistance(p),liquidDistance(p),melt.y);}
vec3 normalAt(vec3 p){
vec2 e=vec2(cube||therm.x>=1.?max(.00044,PX*.5):.0095,0.);return normalize(vec3(field(p+e.xyy)-field(p-e.xyy),field(p+e.yxy)-field(p-e.yxy),field(p+e.yyx)-field(p-e.yyx)));}
vec3 perturb(vec3 n,vec3 a){return normalize(n+a-dot(a,n)*n);}
vec3 brushed(vec3 p,vec3 n,out float variation,out float grooves,out float stamped,out float rough){
vec3 t=p/therm.y;mat3 B=cube?mat3(1.):mat3(.932,-.311,.184,.213,.888,.406,-.29,-.34,.893);vec3 q=cube?t-vec3(0,.58,0):t*B;vec3 b=vec3(.58);vec3 U=n*B;float i=0.;vec3 w=abs(U);vec3 a=w.y>max(w.x,w.z)?q.xzy:w.z>w.x?q.xyz:q.zyx;vec3 b0=w.y>max(w.x,w.z)?b.xzy:w.z>w.x?b.xyz:b.zyx;float freq=cube?.5:1.;vec3 tex=a*vec3(4.,213.,18.)*freq+float(i);float lines=n3(tex)+.67*n3(tex*2.27)+.47*n3(tex*5.12);float coarse=n3(q*10.1)+.66*n3(q*23.5)+.4*n3(q*57.);variation=.67*lines+.81*coarse;vec3 fine=vec3(n3(tex+50.),lines,n3(tex*1.234))+vec3(n3(q*333.),n3(q*216.),n3(q*543.))*.48;vec3 bump=fine*(cube?.017:.064)+vec3(coarse,n3(q*4.2),n3(q*9.1))*(cube?.014:.084);grooves=0.;stamped=0.;if(!cube){
float ridge=n3(a*vec3(3.,87.,12.))+.55*lines;float cut=smoothstep(.43,.63,ridge);grooves=cut*.54+coarse*.31;bump+=.031*vec3(lines,ridge,variation)+cut*.07;}else if(q.z>.564&&U.z>.18){
vec2 uv=q.xy/1.16*vec2(1.,-1.)+.5;float fade=1.-smoothstep(.37,.87,therm.x);stamped=smoothstep(.01,.80,textureLod(card,uv,max(.46,LD)).r)*fade;if(stamped>.15)bump+=fine*.054;}
rough=cube?.047:.073;return perturb(n,B*bump*(1.-.67*melt.x));}
vec3 fluid(vec3 p,vec3 n){
vec3 q=p/therm.z;vec3 fine=vec3(n3(q*24.4),n3(q*54.7),n3(q*32.7));vec3 wide=vec3(n3(q*4.),n3(q*8.),n3(q*4.+20.));vec2 wobble=vec2(0.);for(int i=0;i<6;i++){
if(rip[i].w<=0.)continue;vec2 a=q.xz-rip[i].xy;float r=length(a),s=r-rip[i].z*1.02;float w=(1.-smoothstep(-.09,.05,s))*exp(min(0.,s)*2.7);wobble+=a/max(.03,r)*sin(s*31.)*w*smoothstep(0.,.07,r)*rip[i].w/sqrt(1.+4.*r);}
return perturb(n,vec3(wobble.x,0,wobble.y)+wide*.032+fine*.007+vec3(sin(16.*q.x+28.*therm.x),0,cos(19.*q.z+26.*therm.x))*(.026*sin(therm.x*3.141593)));}
float occlusion(vec3 p,vec3 n){
float v=0.;for(int i=1;i<=4;i++){
float h=.019*float(i*i);v+=max(0.,1.-field(p+n*h)/h);}
return 1./(1.+.5*v+.27*v*v);}
vec3 surface(vec3 p,vec3 V){
vec3 N=normalAt(p);N=normalize(N-min(0.,dot(N,V)-.02)*V);float wet=therm.x<=0.?0.:therm.x>=1.?1.:smoothstep(-melt.y,melt.y,solidDistance(p)-liquidDistance(p));float a=0.,g0=0.,s=0.,blur=.016;vec3 ns=N,nw=N;if(wet<1.)ns=brushed(p,N,a,g0,s,blur);if(wet>0.)nw=fluid(p,N);vec3 n=normalize(mix(ns,nw,wet));vec3 r=reflect(-V,n);float facing=sat(dot(n,V));float ao=therm.x==1.?1.:occlusion(p,N);vec3 P=model*(p-vec3(0,therm.w,0));vec3 R=model*r;float e=env(P,R,mix(blur,.009,wet));vec3 u=room*R;float silk=.28+.31*u.z+.22*g(2.35*(u.x+.39))+1.18*g(3.91*(u.y-.21))*sat(u.z+.19);silk+=.47*g((u.y+.5+.18*u.x)*6.8)+.37*sat(-u.x+.1);float m=mix(.206,.029,wet);if(cube)m=mix(.47,.029,wet);e=mix(e,max(.045,silk),m)+.006+.006*sat(u.z);if(wet>.04&&therm.x<1.&&r.y>-.09){
vec3 start=p+N*.009;float t=.008;for(int k=0;k<12;k++){
float d=solidDistance(start+r*t);if(d<.0015){
vec3 h=start+r*t;vec3 ns2=normalAt(h);float re=env(model*(h-vec3(0,therm.w,0)),model*reflect(r,ns2),.08);e=mix(e,.052+.48*re,wet*.84);break;}
t+=max(.002,d*.86);if(t>1.85)break;}
}
float fall=1.-facing;float lum=e*(.71+.27*pow(fall,4.))+.002;lum*=max(.18,1.+(a*(cube?.14:.24)-g0*.59)*(1.-wet));lum*=mix(1.,.176,s*(1.-wet));lum*=ao*(.76+.24*ao);vec3 tint=mix(vec3(.694,.86,1.058),vec3(1.,.99,.96),sat(.68*lum+.1));if(mode==1)return film(vec3(.13,.075,.42)*lum*power);return film(tint*lum*power);}
void main(){
room=lighting;PX=length(dFdx(q0))*1.03;EP=clamp(.14*PX,.000065,.00089);LD=max(0.,log2(PX/therm.y*883.));vec3 D=normalize(vec3(q0,-6.3))*model;vec3 O=vec3(0.,0.,6.3)*model+vec3(0,therm.w,0.);vec3 w=vec3(1.)/mix(D,vec3(.0000001),lessThan(abs(D),vec3(.0000001)));vec3 a=(lo-O)*w,b=(hi-O)*w;vec3 nearP=min(a,b),farP=max(a,b);float t=max(nearP.x,max(nearP.y,nearP.z)),end=min(farP.x,min(farP.y,farP.z));if(t>=end)discard;float m=9.,tm=t;bool hit=false;for(int j=0;j<120;j++){
float d=field(O+t*D);if(d<m){m=d;tm=t;}
if(d<EP){hit=true;break;}
t+=d*.813;if(t>=end)break;}
float cov=1.;if(!hit){cov=1.-m/PX;if(cov<=0.)discard;t=tm;}
vec3 p=O+t*D;if(mode==2){
vec3 n=abs(normalAt(p)),c=p*9.,f=max(fwidth(c),vec3(1e-4)),l=1.-smoothstep(vec3(.6),vec3(1.6),abs(fract(c-.5)-.5)/f);float k=max(l.x*smoothstep(.75,.45,n.x),max(l.y*smoothstep(.75,.45,n.y),l.z*smoothstep(.75,.45,n.z)));color=vec4(mix(vec3(.04,.065,.085),vec3(.62,.84,.95),k),cov);return;}
color=vec4(surface(p,-D),cov);}
`;
const Y=a=>[cs(a),0,-sn(a),0,1,0,sn(a),0,cs(a)],rot=(y,p,r)=>mul(Z(r),mul(X(p),Y(y))),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function randomField(){
 const a=new Uint8Array(64*64*64);
 for(let i=0;i<a.length;i++){let n=i+6761;n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);a[i]=(n^(n>>>16))&255}
 return a
}

function crystalVolume(){
 const nx=224,ny=128,nz=176,k=96,eps=1/k,ox=nx*.5-.5,oy=6.5,oz=nz*.5-.5;
 const field=new Float32Array(nx*ny*nz);field.fill(.134);
 let seed=358467;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 function slab(cx,cy,cz,a,b,c,yaw,pitch,roll,shear=.24,flute=0,hollow=0){
  const R=rot(yaw,pitch,roll);
  const [u,v,w,r,s,t,i,j,l]=R;
  const dx=cx*k+ox,dy=cy*k+oy,dz=cz*k+oz;
  const border=a>.26?.14:a>.12?.087:.04;
  const A=a+c*Math.abs(shear),B=b+Csize(flute),C=c;
  function Csize(flt){return flt?.03:0}
  const rx=k*(Math.abs(u)*A+Math.abs(r)*B+Math.abs(i)*C+border);
  const ry=k*(Math.abs(v)*A+Math.abs(s)*B+Math.abs(j)*C+border);
  const rz=k*(Math.abs(w)*A+Math.abs(t)*B+Math.abs(l)*C+border);
  const x0=Math.max(0,Math.floor(dx-rx)),x1=Math.min(nx,Math.ceil(dx+rx));
  const z0=Math.max(0,Math.floor(dz-rz)),z1=Math.min(nz,Math.ceil(dz+rz));
  const y0=Math.max(0,Math.floor(dy-ry)),y1=Math.min(ny,Math.ceil(dy+ry));
  const cut=Math.min(a*.21,b*.29,c*.39),tip=cut*(.9+rnd()*.96);
  const step=.044+.018*rnd(),freq=.45+rnd()*.34;
  for(let z=z0;z<z1;z++){
   const pz=(z-dz)*eps;
   for(let y=y0;y<y1;y++){
    const py=(y-dy)*eps;
    const f0=pz*w+py*v,f1=pz*t+py*s,f2=pz*l+py*j;
    let index=(z*ny+y)*nx+x0;
    for(let x=x0;x<x1;x++,index++){
     const px=(x-dx)*eps;
     const Z=px*i+f2,Y=px*r+f1,X=px*u+f0-shear*Z;
     const X1=Math.abs(X)-a,Z1=Math.abs(Z)-c;
     let Y1=Math.abs(Y)-b;
     let d=Math.max(X1,Y1,Z1);
     if(d>field[index])continue;
     if(flute&&Y>0){
      const plane=Math.max(X1*.89,Z1);
      const h=Math.max(0,-plane-.021);
      const phase=h/step,cnt=Math.floor(phase),d1=Math.max(0,Math.min(1,(phase-cnt-.46)*2.0));const height=Math.min(cnt+d1*d1*(3-2*d1),5)*step*freq;
      if(hollow)Y1+=Math.min(b*.81,height*.79);
      else Y1-=Math.min(height*.49,.032);
     }
     d=Math.max(X1,Y1,Z1,(X1+Y1+cut)*.707,(Z1+Y1+cut*.66)*.707,(Z1+X1+(X>0?tip:cut))*.707,(X1+Z1+Y1+cut*1.71)*.577);
     if(d<field[index])field[index]=d
    }
   }
  }
 }
 slab(.024,.186,-.04,.721,.25,.478,-6,5,3,-.13);
 slab(-.18,.31,-.27,.643,.158,.332,-15,-12,12,.24,1,1);
 slab(.267,.394,-.211,.485,.186,.365,18,2,9,.23,1,1);
 slab(-.281,.426,.187,.552,.169,.328,12,16,-12,-.32,1);
 slab(.268,.305,.326,.4,.194,.24,-13,5,14,.31,1,1);
 slab(.635,.259,.031,.29,.162,.123,62,17,21,.36,1);
 slab(.053,.641,-.085,.665,.165,.319,-18,18,-18,.38,1,1);
 slab(-.06,.589,.189,.45,.088,.128,-19,19,-19,.28,1);
 slab(-.178,.717,-.177,.493,.105,.24,-18,18,-18,.39,1,1);
 slab(-.706,.28,.006,.291,.163,.122,71,19,-12,.12,1);
 slab(.82,.21,-.16,.24,.165,.155,46,18,32,-.25,1);
 slab(.391,.286,.568,.306,.123,.138,23,6,22,.32,1);
 slab(-.13,.163,.52,.336,.122,.168,23,3,6,.32,1,1);
 for(let h=0;h<88;h++){
  const j=6.28318*rnd(),left=Math.cos(j),up=Math.sin(j);
  const rr=.69+rnd()*.27,x=.871*rr*left,z=.652*rr*up;
  const y=.091+.249*rnd()+(1-rr)*.234;
  const a=.064+rnd()**2*.211;
  slab(x,y,z,a,.048+.098*rnd(),.068+rnd()*.109,Math.round(j*2.1)*30-18,6+28*rnd(),-32+63*rnd(),.23,1,h%2);
 }
 for(let h=0;h<21;h++){
  const x=rnd()*.44+.274;
  slab(x,.517-.28*(x-.47)+rnd()*.107,-.25+rnd()*.56,.059+.171*rnd(),.029+.049*rnd(),.044+.07*rnd(),-26+5*rnd(),13+18*rnd(),-28+15*rnd(),.28,1);
 }
/* 격자 때문에 모서리가 물결치던 것을 한 칸만 부드럽게 */
 for(const s of [1,nx,nx*ny]){const o=field.slice(),n=field.length-s;for(let i=s;i<n;i++)field[i]=.25*(o[i-s]+o[i+s])+.5*o[i]}
 for(let y=0;y<ny;y++){
  let py=(y-oy)*eps;
  for(let z=0;z<nz;z++){
   let base=(z*ny+y)*nx;
   for(let x=0;x<nx;x++){
    let ix=base+x;
    field[ix]=Math.max(-py,field[ix],(.5-Math.min(x,nx-1-x,z,nz-1-z,ny-1-y))*eps)
   }
  }
 }
 const out=[[nx,ny,nz,field]];
 let prev=field,dx=nx,dy=ny,dz=nz;
 for(let level=1;level<=3;level++){
  const next=new Float32Array(dx*dy*dz/8);
  const b=dx*dy;
  for(let z=0,j=0;z<dz;z+=2)for(let y=0;y<dy;y+=2)for(let x=0;x<dx;x+=2){
   const a=z*b+y*dx+x;
   next[j++]=.125*(prev[a]+prev[a+1]+prev[a+dx]+prev[a+dx+1]+prev[a+b]+prev[a+b+1]+prev[a+dx+b]+prev[a+dx+b+1])
  }
  dx/=2;dy/=2;dz/=2;prev=next;
  out.push([dx,dy,dz,next])
 }
 return out
}
function die(){
 const c=document.createElement('canvas');c.height=c.width=1024;
 const z=c.getContext('2d');
 z.fillStyle='black';z.fillRect(0,0,1024,1024);
 z.fillStyle=z.strokeStyle='white';z.lineWidth=6;
 z.beginPath();z.moveTo(76,55);
 for(const [x,y,X,Y] of [[969,55,969,969],[969,969,55,969],[55,969,55,55],[55,55,969,55]])z.arcTo(x,y,X,Y,22);
 z.closePath();z.stroke();
 z.lineWidth=4;z.beginPath();z.moveTo(109,243);z.lineTo(916,243);z.stroke();
 z.font='bold 104px Arial, sans-serif';z.fillText('31',106,194);
 z.font='66px Arial, sans-serif';z.textAlign='right';z.fillText('69.723',917,188);
 z.textAlign='center';z.font='475px Georgia, "Times New Roman", serif';z.fillText('Ga',501,687,749);
 z.font='70px Arial, sans-serif';
 Array.from('GALLIUM').forEach((t,i)=>z.fillText(t,512+85*(i-3),871));
 // Signed field of the glyph outlines, with a bevel and a real floor in the ray query.
 const pix=z.getImageData(0,0,1024,1024).data;
 const out=new Uint8Array(1024*1024),d=new Float32Array(out.length);
 for(let j=0;j<out.length;j++){out[j]=pix[4*j];d[j]=out[j]/255}
 for(let y=1;y<1023;y++)for(let j=y*1024+1,end=j+1022;j<end;j++){
  const s=d[j];
  if(s<.01){d[j]=0;continue}
  d[j]=Math.min(16,d[j-1]+1,d[j-1024]+1,d[j-1023]+1.414,d[j-1025]+1.414);
  if(s<1)d[j]=Math.min(d[j],s)
 }
 for(let y=1022;y>0;y--)for(let j=y*1024+1022,end=j-1022;j>end;j--){
  d[j]=Math.min(d[j],d[j+1]+1,d[j+1024]+1,d[j+1023]+1.414,d[j+1025]+1.414);
  out[j]=Math.round(255*Math.min(1,d[j]/7))
 }
 return out
}
const EZ=6.3,S0={f:0,rip:null,pow:1},NR=new Float32Array(24),mt=(M,a)=>[M[0]*a[0]+M[1]*a[1]+M[2]*a[2],M[3]*a[0]+M[4]*a[1]+M[5]*a[2],M[6]*a[0]+M[7]*a[1]+M[8]*a[2]];
const sizes=(f,cube)=>{const solid=Math.max(.0001,Math.cbrt((1-f)*(1+.51*f))),/* 녹으면 부피가 3% 줄도록 맞춤 (원본은 결정이 21% 불어났음) */pool=Math.max(.0001,Math.pow(f,.172))*(cube?.992:.928);return {solid,pool,flat:.32+.68*Math.sqrt(f),focus:Math.max(solid*(cube?.58:.523),pool*.336)+.021*Math.sin(Math.PI*f)}};
/* 셰이더의 liquidDistance와 같은 식 (누른 자리 찾기용) */
const lowm=(a,b,k)=>{const h=Math.max(0,1-Math.abs(a-b)/k);return Math.min(a,b)-.25*k*h*h},highm=(a,b,k)=>-lowm(-a,-b,k);
const pool=(x,y,z,f,s)=>{x/=s.pool;y/=s.pool*s.flat;z/=s.pool;const u=Math.hypot((x+.075*z-.026)*.945,(.044*x+z+.039)*1.14),e=u-.697-.045*(1-f)*Math.sin(5*x+2.2*z+4*f)+.092*x*z+.084*z*(x*x-.55)+.042*Math.cos(5*z+1.1)*Math.sin(x*4),h=y-.265+.145*(u*u+.14*x*z)+.021*z-.017*x;let D=Math.hypot(Math.max(0,e),h)-.344;D=lowm(D,Math.hypot((x+.412)*.77,y-.18,(z-.49)*.93)-.344,.142);D=highm(D,-y,.16);return D*s.pool*s.flat};
let last=null;
/* 화면을 누른 자리 → 웅덩이 위의 자리 [x,z]. x, y는 -1~1. 빗나가면 null */
window.LP_GAH=(x,y)=>{if(!last)return null;const {M,fr,s,f}=last;if(f<.12)return null;let D=mt(M,[(x-fr[2])/fr[0],(y-fr[3])/fr[1],-EZ]);const l=Math.hypot(...D);D=D.map(v=>v/l);const O=mt(M,[0,0,EZ]);O[1]+=s.focus;let t=EZ-2;for(let j=0;j<160&&t<EZ+2.6;j++){const d=pool(O[0]+t*D[0],O[1]+t*D[1],O[2]+t*D[2],f,s);if(d<.002)return [(O[0]+t*D[0])/s.pool,(O[2]+t*D[2])/s.pool];t+=Math.max(.002,d*.8)}return null};
window.LP_GAL=function(g){
 const P=prog(g,VS,FS),C={},u=k=>k in C?C[k]:(C[k]=g.getUniformLocation(P,k)),ab=g.getParameter(g.ARRAY_BUFFER_BINDING),v=g.createVertexArray();g.bindVertexArray(v);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);g.bindVertexArray(null);g.bindBuffer(g.ARRAY_BUFFER,ab);
 const pi=[[g.UNPACK_ALIGNMENT,1],[g.UNPACK_FLIP_Y_WEBGL,false],[g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false]].map(([k,v])=>{const o=g.getParameter(k);g.pixelStorei(k,v);return [k,o]});
 const U=[[4,g.TEXTURE_3D,g.TEXTURE_BINDING_3D],[5,g.TEXTURE_3D,g.TEXTURE_BINDING_3D],[6,g.TEXTURE_2D,g.TEXTURE_BINDING_2D]],T=U.map(()=>g.createTexture());
 const bind=l=>{const o=U.map(([k,t,b],i)=>{g.activeTexture(g.TEXTURE0+k);const q=g.getParameter(b);g.bindTexture(t,l[i]);return q});g.activeTexture(g.TEXTURE0);return o};
 const tp=(t,m)=>{g.texParameteri(t,g.TEXTURE_MIN_FILTER,m?g.LINEAR_MIPMAP_LINEAR:g.LINEAR);g.texParameteri(t,g.TEXTURE_MAG_FILTER,g.LINEAR);if(m)for(const e of t===g.TEXTURE_3D?[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T,g.TEXTURE_WRAP_R]:[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(t,e,g.CLAMP_TO_EDGE)};
 const old=bind(T);
 g.activeTexture(g.TEXTURE4);g.texImage3D(g.TEXTURE_3D,0,g.R8,64,64,64,0,g.RED,g.UNSIGNED_BYTE,randomField());tp(g.TEXTURE_3D,false);
 g.activeTexture(g.TEXTURE5);crystalVolume().forEach(([a,b,c,d],l)=>g.texImage3D(g.TEXTURE_3D,l,g.R16F,a,b,c,0,g.RED,g.FLOAT,d));tp(g.TEXTURE_3D,true);g.texParameteri(g.TEXTURE_3D,g.TEXTURE_MAX_LEVEL,3);
 g.activeTexture(g.TEXTURE6);g.texImage2D(g.TEXTURE_2D,0,g.R8,1024,1024,0,g.RED,g.UNSIGNED_BYTE,die());g.generateMipmap(g.TEXTURE_2D);tp(g.TEXTURE_2D,true);
 bind(old);pi.forEach(([k,o])=>g.pixelStorei(k,o));
 return {draw(o){const st=window.LP_GAS||S0,cube=o.id===1,f=st.f,s=sizes(f,cube),M=o.R,Q=o.lz||o.W<500?[0,0]:window.LP_LBQ||[0,0],y0=(o.asp[0]===1&&o.asp[1]===1&&!o.ph&&o.W<500?0:o.ph?.27:.235)*o.asp[1];
  const K=o.zoom*2/(2.52+.25*f)*(cube?1.039-.039*f:1),k=s.solid,p=s.pool,H=cube?[.6,1.18,.6]:[1.17,1.25,.92],m=.012;
  const hx=Math.max(f<1?H[0]*k:0,f>0?1.30*p:0)+m,hy=Math.max(f<1?H[1]*k:0,f>0?.68*p*Math.max(s.flat,.5):0)+.04*Math.sin(Math.PI*f)+m,hz=Math.max(f<1?H[2]*k:0,f>0?1.10*p:0)+m,lo=[-hx,-.008,-hz],hi=[hx,hy,hz];
  /* 상자를 화면에 눌러 그린 네모만 칠함 (빈 배경은 계산 안 함) */
  const bb=[9,9,-9,-9];for(let i=0;i<8;i++){const x=i&1?hx:-hx,y=(i&2?hy:-.008)-s.focus,z=i&4?hz:-hz,d=(EZ-(M[2]*x+M[5]*y+M[8]*z))/EZ,a=(M[0]*x+M[3]*y+M[6]*z)/d,b=(M[1]*x+M[4]*y+M[7]*z)/d;bb[0]=Math.min(bb[0],a);bb[1]=Math.min(bb[1],b);bb[2]=Math.max(bb[2],a);bb[3]=Math.max(bb[3],b)}
  for(let i=0;i<4;i++)bb[i]+=i<2?-.02:.02;
  const fr=[K*o.asp[0],K*o.asp[1],Q[0]*o.asp[0],y0+Q[1]*o.asp[1]];if(!o.lz&&!(o.W<500))last={M:Array.from(M),fr,s,f};
  const e=begin(g,P,v),was=bind(T),bl=g.isEnabled(g.BLEND),dt=g.isEnabled(g.DEPTH_TEST);g.disable(g.CULL_FACE);g.enable(g.BLEND);g.blendFuncSeparate(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA,g.ONE,g.ONE_MINUS_SRC_ALPHA);
  g.uniform1i(u('noiseTex'),4);g.uniform1i(u('body'),5);g.uniform1i(u('card'),6);g.uniform4fv(u('fr'),fr);g.uniform4fv(u('bb'),bb);g.uniform3fv(u('lo'),lo);g.uniform3fv(u('hi'),hi);
  g.uniform4f(u('therm'),f,s.solid,s.pool,s.focus);g.uniform3f(u('melt'),Math.pow(f,.62),.002+.076*Math.sin(Math.PI*f),s.flat);g.uniform4fv(u('rip[0]'),st.rip||NR);
  g.uniformMatrix3fv(u('model'),false,M);g.uniformMatrix3fv(u('lighting'),false,mul(Z(o.angle-74),X(90)));g.uniform1i(u('cube'),cube?1:0);g.uniform1i(u('studio'),o.preset||0);g.uniform1f(u('power'),st.pow);g.uniform1i(u('mode'),o.wire?2:o.uv?1:0);
  g.drawArrays(g.TRIANGLE_STRIP,0,4);if(!bl)g.disable(g.BLEND);bind(was);end(g,e)}}};
})();
