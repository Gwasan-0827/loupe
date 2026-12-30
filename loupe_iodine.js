/* 루페 아이오딘 모듈 */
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
/* 루페 아이오딘 (b1553, 아이디어: 과산). 봉한 플라스크 속 결정이 데우면 보라색 기체가 되고, 식으면 벽에 다시 맺힘. 상태는 window.LP_IOS={v 기체, b 바닥 결정, w 벽 결정, t 시간, st 휘젓기, pf 콕 누른 자리[x,y,z,세기]×4} (lpIod 스크립트) */
const VS=`#version 300 es
layout(location=0) in vec2 c;uniform vec4 fr,bb;out vec2 q0;
void main(){q0=mix(bb.xy,bb.zw,c*.5+.5);gl_Position=vec4(q0*fr.xy+fr.zw,0.,1.);}`;
const FS=`#version 300 es
precision highp float;precision highp int;precision highp sampler3D;
uniform sampler3D noiseTex,body;uniform sampler2D frost;uniform mat3 model,lighting;uniform float focus,time,power;uniform vec4 bb;
uniform vec4 amt;/* 기체 농도, 바닥 결정, 벽 결정, 휘젓기 */uniform vec4 puff[4];uniform int mode,studio;in vec2 q0;out vec4 color;mat3 room;float PX;
float sat(float u){return clamp(u,0.,1.);}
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

const float WALL=.955;
/* 유리 플라스크 겉면: 둥근 몸 + 위로 녹여 막은 목 */
float glassD(vec3 p){float b=length(p)-1.;float r=length(p.xz),y=p.y;float w=.165-.045*smoothstep(.9,1.35,y);vec2 d=vec2(r-w,abs(y-1.08)-.34);float n=min(max(d.x,d.y),0.)+length(max(d,0.))-.03;n=low(n,length(p-vec3(0.,1.43,0.))-.13,.12);return max(low(b,n,.34),-y-.955);}
float bodyD(vec3 p){p.y+=(1.-amt.y)*.13;vec3 u=(p-vec3(0.,-.575,0.))/vec3(1.72,.86,1.72)+.5;vec3 o=abs(p-vec3(0.,-.575,0.))-vec3(.85,.42,.85);float a=max(o.x,max(o.y,o.z));if(a>.05)return a;return max(textureLod(body,u,0.).r+(1.-amt.y)*.013,a);}
float frostH(vec3 p){float l=length(p);vec3 d=p/max(l,1e-4);if(d.y<-.42)return 0.;vec2 s=d.xz/(1.+d.y)*.3125+.5;return textureLod(frost,s,0.).r;}
float wallD(vec3 p){if(amt.z<=.002)return 9.;float l=length(p);if(p.y>.93)return 9.;float h=frostH(p)-(1.-amt.z)*.19;return max(WALL-l-h,.004-h)*.34;}
float inner(vec3 p){return min(bodyD(p),wallD(p));}
vec3 innerN(vec3 p){vec2 e=vec2(.0075,-.0075);return normalize(e.xyy*inner(p+e.xyy)+e.yyx*inner(p+e.yyx)+e.yxy*inner(p+e.yxy)+e.xxx*inner(p+e.xxx)+1e-7);}
vec3 frostN(vec3 p){vec2 e=vec2(.006,-.006);vec3 g=e.xyy*frostH(p+e.xyy)+e.yyx*frostH(p+e.yyx)+e.yxy*frostH(p+e.yxy)+e.xxx*frostH(p+e.xxx);return normalize(-normalize(p)-g*34.);}
vec3 glassN(vec3 p){vec2 e=vec2(.0015,-.0015);return normalize(e.xyy*glassD(p+e.xyy)+e.yyx*glassD(p+e.yyx)+e.yxy*glassD(p+e.yxy)+e.xxx*glassD(p+e.xxx));}
float v3(vec3 p){return textureLod(noiseTex,p*(1./64.),0.).r;}
float smoke(vec3 p){
 vec3 q=p;float hole=1.;
 for(int i=0;i<4;i++){if(puff[i].w<=0.)continue;vec3 d=p-puff[i].xyz;float k=exp(-dot(d,d)*7.)*puff[i].w;q-=d*k*2.6;float a=k*2.4;q.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*q.xz;hole*=1.-.72*k;}
 float r2=dot(q.xz,q.xz),tw=.55*sin(time*.11)+time*.05+amt.w*(1.2-r2);q.xz=mat2(cos(tw),-sin(tw),sin(tw),cos(tw))*q.xz;
 q.y-=time*.075;vec3 w=vec3(v3(q*3.1+7.),v3(q*3.1+23.),v3(q*3.1+41.))-.5;q+=w*.42;
 float n=.56*v3(q*3.6+vec3(0.,-time*.05,0.))+.29*v3(q*8.1+11.)+.15*v3(q*17.+31.);
 float pool=exp(-(p.y+.95)*mix(3.4,.35,sat(amt.x*1.25)));
 return amt.x*hole*(.16+2.3*smoothstep(.36,.70,n))*pool*smoothstep(1.55,1.2,p.y);}
/* 아이오딘 결정: 보랏빛 도는 짙은 회색 금속 광택 */
vec3 crystal(vec3 p,vec3 V,vec3 N,bool front){
 N=normalize(N-min(0.,dot(N,V)-.02)*V);vec3 a=abs(N);float s=n3(p*vec3(61.,140.,61.))*.6+n3(p*190.)*.4;N=normalize(N+.03*vec3(s,n3(p*97.+9.),n3(p*120.+31.)));
 vec3 P=model*p,R=model*reflect(-V,N);float e=env(P,R,.05+PX*6.);float f=sat(dot(N,V));vec3 u=room*(model*N);float soft=.10+.26*sat(u.z*.7+.3)+.12*sat(-u.x);
 float ao=1.;if(!front){float o=0.;for(int i=1;i<=3;i++){float h=.03*float(i*i);o+=max(0.,1.-inner(p+N*h)/h);}ao=1./(1.+.75*o);}
 vec3 F=mix(vec3(.40,.37,.50),vec3(.95,.86,1.),pow(1.-f,4.));return (F*e*.64+vec3(.09,.07,.135)*soft)*ao*(1.+.35*s);}
void main(){
 room=lighting;PX=length(dFdx(q0))*1.03;vec3 D=normalize(vec3(q0,-6.3))*model,O=vec3(0.,0.,6.3)*model+vec3(0.,focus,0.);
 vec4 bg=vec4(0.);if(studio==1){float r=length(q0-vec2(0.,-.02))/1.32;float gl=exp(-r*r*2.6)*smoothstep(1.,.55,r);bg=vec4(vec3(.98,.95,1.)*gl*.86,gl*.86);}
 float t=4.4,m=9.,tm=t;bool hit=false;float EP=clamp(.2*PX,.0002,.0012);
 for(int i=0;i<72;i++){float d=glassD(O+t*D);if(d<m){m=d;tm=t;}if(d<EP){hit=true;break;}t+=d*.93;if(t>8.4)break;}
 float cov=1.;if(!hit){cov=1.-m/PX;t=tm;if(cov<=0.){color=mode==0?bg:vec4(0.);return;}}
 vec3 p=O+t*D,V=-D,N=glassN(p);float nv=sat(dot(N,V));
 /* 반대쪽 벽까지 */
 float t1=t+.012;for(int i=0;i<40;i++){float d=-glassD(O+t1*D);if(d<.0012&&i>1)break;t1+=max(d*.95,.004);}
 vec3 p1=O+t1*D,N1=-glassN(p1);
 /* 안쪽 결정 */
 float tc=t+.02,te=t1-.012;bool cr=false;float mi=9.,ti=tc,cv=1.;for(int i=0;i<130&&tc<te;i++){float d=inner(O+tc*D);if(d<mi){mi=d;ti=tc;}if(d<.0011){cr=true;tc+=d;break;}tc+=max(d*.8,.0016);}
 if(!cr&&ti>t+.05&&mi<PX*.8){cr=true;tc=ti;cv=1.-mi/(PX*.8);}
 vec3 pc=O+tc*D;float endT=cr?tc:t1;
 if(mode==2){float gl=pow(1.-nv,2.2);vec3 c=pc*9.,f=max(fwidth(c),vec3(1e-4)),l=1.-smoothstep(vec3(.6),vec3(1.6),abs(fract(c-.5)-.5)/f);vec3 n=cr?abs(innerN(pc)):vec3(1.);float k=cr?max(l.x*smoothstep(.75,.45,n.x),max(l.y*smoothstep(.75,.45,n.y),l.z*smoothstep(.75,.45,n.z))):0.;float al=max(gl*.55,cr?.96:.05)*cov;color=vec4((cr?mix(vec3(.05,.045,.085),vec3(.74,.66,.98),k):vec3(0.))*(1.-gl*.5)+vec3(.6,.55,.9)*gl*.55,1.);color=vec4(color.rgb*(cr?1.:1.)*cov,al);return;}
 /* 연기: 초록을 제일 많이 삼켜서 보라로 보임 */
 vec3 T=vec3(1.),L=vec3(0.);if(amt.x>.004){float len=endT-t;const int S=15;float h=len/float(S),j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 ld=normalize(transpose(model)*(transpose(room)*normalize(vec3(-.45,.25,.85))));
  for(int i=0;i<S;i++){vec3 x=O+(t+(float(i)+j)*h)*D;float r=smoke(x);if(r<.002)continue;float r2=smoke(x+ld*.16);float lit=sat(.58+(r-r2)*1.7)*(.55+.45*sat(dot(x,ld)*.6+.6));vec3 ab=exp(-r*h*vec3(2.5,5.6,1.25));vec3 em=mix(vec3(.085,.015,.24),vec3(.56,.24,.98),lit)*(studio==1?.32:1.);float w=1.-exp(-r*h*2.5);L+=T*em*w;T*=ab;}}
 vec3 col=L;float al=1.-dot(T,vec3(.33));
 if(cr){bool fr=wallD(pc)<bodyD(pc),near=fr&&tc-t<.075;vec3 nn=near?frostN(pc):innerN(pc);if(near)nn=normalize(nn+V*1.1*max(0.,.25-dot(nn,V)));vec3 c=crystal(pc,V,nn,near);if(studio==1)c*=.55;col+=T*c*cv;al=mix(al,1.,cv);}
 if(cv<1.||!cr){float k=cr?1.-cv:1.;/* 뒤쪽 유리 안면의 반사 */float n1=sat(dot(N1,V));vec3 R=model*reflect(D,N1);float e=env(model*p1,R,.012);float F=.035+.7*pow(1.-n1,4.);col+=T*vec3(.92,.95,1.)*e*F*.75*k;al=max(al,F*.5);if(studio==1){col+=bg.rgb*T*k;al=max(al,bg.a);}}
 /* 앞쪽 유리 */
 float F=.042+.9*pow(1.-nv,4.6),e=env(model*p,model*reflect(D,N),.004);float edge=pow(1.-nv,2.6);col*=1.-.42*edge;col+=vec3(.93,.97,1.)*e*F+vec3(.40,.46,.56)*edge*.26;al=max(al,sat(F*min(1.,e)+edge*.55+.035));
 col=film(col*power);if(mode==1)col=film(vec3(.10,.05,.36)*(dot(col,vec3(.5))+.05*edge));
 al=clamp(max(al,max(col.r,max(col.g,col.b))*.9),0.,1.);vec4 o=vec4(min(col,vec3(al*1.02+.0)),al);
 color=o*cov+(mode==0?bg:vec4(0.))*(1.-cov);}
`;
const Y=a=>[cs(a),0,-sn(a),0,1,0,sn(a),0,cs(a)],rot=(y,p,r)=>mul(Z(r),mul(X(p),Y(y)));
function randomField(){
 const a=new Uint8Array(64*64*64);
 for(let i=0;i<a.length;i++){let n=i+6761;n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);a[i]=(n^(n>>>16))&255}
 return a
}


/* 바닥에 쌓인 결정: 얇은 마름모 판이 이리저리 겹침 */
function pile(){
 const nx=192,ny=96,nz=192,sx=1.72/nx,sy=.86/ny,sz=1.72/nz,x0=-.86,y0=-1.005,z0=-.86,F=new Float32Array(nx*ny*nz).fill(.12);
 let seed=530126;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 function plate(cx,cy,cz,a,b,c,yaw,pitch,roll,sk){
  const m=rot(yaw,pitch,roll),R=Math.hypot(a,b,c)*1.15+.05;
  const i0=Math.max(0,Math.floor((cx-R-x0)/sx)),i1=Math.min(nx,Math.ceil((cx+R-x0)/sx)),j0=Math.max(0,Math.floor((cy-R-y0)/sy)),j1=Math.min(ny,Math.ceil((cy+R-y0)/sy)),k0=Math.max(0,Math.floor((cz-R-z0)/sz)),k1=Math.min(nz,Math.ceil((cz+R-z0)/sz));
  const nl=1/Math.hypot(1/a,sk/c),st=.35+rnd()*.3,ox=(rnd()-.5)*a*.6,oz=(rnd()-.5)*c*.6;
  for(let k=k0;k<k1;k++){const pz=(k+.5)*sz+z0-cz;for(let j=j0;j<j1;j++){const py=(j+.5)*sy+y0-cy;let q=(k*ny+j)*nx+i0;for(let i=i0;i<i1;i++,q++){const px=(i+.5)*sx+x0-cx;
   const u=px*m[0]+py*m[1]+pz*m[2],v=px*m[3]+py*m[4]+pz*m[5],w=px*m[6]+py*m[7]+pz*m[8];
   /* 마름모 + 끝을 살짝 자름 + 판 위에 얇은 계단 하나 */
   const e=(Math.abs(u)/a+Math.abs(w)/c*sk-1)*nl,f=Math.max(Math.abs(u)-a*.82,Math.abs(w)-c*.86),up=v>0&&(Math.abs(u-ox)/a+Math.abs(w-oz)/c*sk)<st?b*1.5:b;
   const d=Math.max(e,f,Math.abs(v)-up);if(d<F[q])F[q]=d}}}}
 const put=(r,h,a,b,tl)=>{const g=rnd()*6.2832,x=Math.cos(g)*r,z=Math.sin(g)*r,fl=-Math.sqrt(Math.max(0,.9-r*r));plate(x,fl+h,z,a,b,a*(.42+rnd()*.3),rnd()*360,(rnd()-.5)*tl,(rnd()-.5)*tl+(r>.4?Math.cos(g)*r*38:0),.85+rnd()*.3)};
 for(let i=0;i<30;i++)put(Math.sqrt(rnd())*.60,.02+rnd()*.06,.20+rnd()*.17,.014+rnd()*.010,44);
 for(let i=0;i<30;i++)put(Math.sqrt(rnd())*.42,.07+rnd()*.10,.20+rnd()*.20,.015+rnd()*.012,80);
 for(let i=0;i<16;i++)put(Math.sqrt(rnd())*.26,.15+rnd()*.11,.20+rnd()*.19,.017+rnd()*.012,120);
 for(let i=0;i<150;i++)put(Math.sqrt(rnd())*.70,.004+rnd()*.05,.05+rnd()*.08,.013+rnd()*.010,120);
 for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const q=(k*ny+j)*nx+i,x=(i+.5)*sx+x0,y=(j+.5)*sy+y0,z=(k+.5)*sz+z0;F[q]=Math.max(F[q],Math.hypot(x,y,z)-.952,-y-.925)}
 /* 바닥과 이어지지 않고 떠 있는 조각은 지움 */{const S=new Uint8Array(F.length),Q=[];for(let q=0;q<F.length;q++)if(F[q]<.002){const j=(q/nx|0)%ny;if(j<16){S[q]=1;Q.push(q)}}const D=[1,-1,nx,-nx,nx*ny,-nx*ny];while(Q.length){const q=Q.pop();for(const d of D){const e=q+d;if(e>=0&&e<F.length&&!S[e]&&F[e]<.002){S[e]=1;Q.push(e)}}}for(let q=0;q<F.length;q++)if(F[q]<.002&&!S[q])F[q]=.03}
 return [nx,ny,nz,F]}
/* 유리벽에 맺히는 결정: 위에서 내려다본 입체 투영 지도에 높이만 적어 둠 */
function frostMap(){
 const n=768,H=new Float32Array(n*n);let seed=770153;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const blade=(d,L,W,h,ang)=>{/* 자리에서의 접평면 */const a=Math.abs(d[1])>.9?[1,0,0]:[0,1,0];let t=[a[1]*d[2]-a[2]*d[1],a[2]*d[0]-a[0]*d[2],a[0]*d[1]-a[1]*d[0]];const l=Math.hypot(...t);t=t.map(v=>v/l);const b=[d[1]*t[2]-d[2]*t[1],d[2]*t[0]-d[0]*t[2],d[0]*t[1]-d[1]*t[0]],c=Math.cos(ang),s=Math.sin(ang),U=t.map((v,i)=>v*c+b[i]*s),V=t.map((v,i)=>-v*s+b[i]*c);
  const sc=.3125*n/(1+d[1]),cx=(d[0]/(1+d[1])*.3125+.5)*n,cy=(d[2]/(1+d[1])*.3125+.5)*n,R=(L+W)*sc*1.7+2,sl=.25+rnd()*.5;
  for(let y=Math.max(0,cy-R|0);y<Math.min(n,cy+R);y++)for(let x=Math.max(0,cx-R|0);x<Math.min(n,cx+R);x++){const X=((x+.5)/n-.5)/.3125,Z=((y+.5)/n-.5)/.3125,q=X*X+Z*Z,k=2/(1+q),e=[X*k,k-1,Z*k],u=e[0]*U[0]+e[1]*U[1]+e[2]*U[2],v=e[0]*V[0]+e[1]*V[1]+e[2]*V[2];if(e[0]*d[0]+e[1]*d[1]+e[2]*d[2]<0)continue;
   const z=Math.min(h*(1+sl*u/L),(L-Math.abs(u))*1.9,(W-Math.abs(v)-Math.abs(u)*W/L*.55)*3.4);const i=y*n+x;if(z>H[i])H[i]=z}};
 const at=(y0,y1)=>{const y=y0+(y1-y0)*rnd(),a=rnd()*6.2832,r=Math.sqrt(Math.max(0,1-y*y));return [Math.cos(a)*r,y,Math.sin(a)*r]};
 /* 뭉치로 자람: 한 점에서 여러 판이 부채처럼 */
 for(let i=0;i<46;i++){const c=at(-.18,.9),k=3+rnd()*6|0,big=.6+rnd()*.9;for(let j=0;j<k;j++){const d=c.map(v=>v+(rnd()-.5)*.17*big),l=Math.hypot(...d);blade(d.map(v=>v/l),(.05+rnd()*.10)*big,(.018+rnd()*.03)*big,(.09+rnd()*.17)*big,rnd()*3.1416)}}
 for(let i=0;i<330;i++)blade(at(-.36,.93),.018+rnd()*.045,.010+rnd()*.018,.03+rnd()*.12,rnd()*3.1416);
 return [n,H]}
const EZ=6.3,FY=.2,S0={v:.05,b:.965,w:0,t:0,st:0,pf:null,pow:1},NP=new Float32Array(16),mt=(M,a)=>[M[0]*a[0]+M[1]*a[1]+M[2]*a[2],M[3]*a[0]+M[4]*a[1]+M[5]*a[2],M[6]*a[0]+M[7]*a[1]+M[8]*a[2]];
let last=null;
/* 화면을 누른 자리 → 플라스크 속 자리 [x,y,z] (앞벽과 뒷벽의 가운데보다 조금 앞). 빗나가면 null */
window.LP_IOH=(x,y)=>{if(!last)return null;const {M,fr}=last;let D=mt(M,[(x-fr[2])/fr[0],(y-fr[3])/fr[1],-EZ]);const l=Math.hypot(...D);D=D.map(v=>v/l);const O=mt(M,[0,0,EZ]);O[1]+=FY;const b=O[0]*D[0]+O[1]*D[1]+O[2]*D[2],c=O[0]**2+O[1]**2+O[2]**2-.92,h=b*b-c;if(h<0)return null;const t=-b-Math.sqrt(h)*.35;return O.map((v,i)=>v+t*D[i])};
window.LP_IOD=function(g){
 const P=prog(g,VS,FS),C={},u=k=>k in C?C[k]:(C[k]=g.getUniformLocation(P,k)),ab=g.getParameter(g.ARRAY_BUFFER_BINDING),v=g.createVertexArray();g.bindVertexArray(v);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);g.bindVertexArray(null);g.bindBuffer(g.ARRAY_BUFFER,ab);
 const pi=[[g.UNPACK_ALIGNMENT,1],[g.UNPACK_FLIP_Y_WEBGL,false],[g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false]].map(([k,v])=>{const o=g.getParameter(k);g.pixelStorei(k,v);return [k,o]});
 const U=[[4,g.TEXTURE_3D,g.TEXTURE_BINDING_3D],[5,g.TEXTURE_3D,g.TEXTURE_BINDING_3D],[6,g.TEXTURE_2D,g.TEXTURE_BINDING_2D]],T=U.map(()=>g.createTexture());
 const bind=l=>{const o=U.map(([k,t,b],i)=>{g.activeTexture(g.TEXTURE0+k);const q=g.getParameter(b);g.bindTexture(t,l[i]);return q});g.activeTexture(g.TEXTURE0);return o};
 const tp=(t,c)=>{g.texParameteri(t,g.TEXTURE_MIN_FILTER,g.LINEAR);g.texParameteri(t,g.TEXTURE_MAG_FILTER,g.LINEAR);if(c)for(const e of t===g.TEXTURE_3D?[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T,g.TEXTURE_WRAP_R]:[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(t,e,g.CLAMP_TO_EDGE)};
 const old=bind(T);
 g.activeTexture(g.TEXTURE4);g.texImage3D(g.TEXTURE_3D,0,g.R8,64,64,64,0,g.RED,g.UNSIGNED_BYTE,randomField());tp(g.TEXTURE_3D,false);
 {const [a,b,c,d]=pile();g.activeTexture(g.TEXTURE5);g.texImage3D(g.TEXTURE_3D,0,g.R16F,a,b,c,0,g.RED,g.FLOAT,d);tp(g.TEXTURE_3D,true)}
 {const [n,d]=frostMap();g.activeTexture(g.TEXTURE6);g.texImage2D(g.TEXTURE_2D,0,g.R16F,n,n,0,g.RED,g.FLOAT,d);tp(g.TEXTURE_2D,true)}
 bind(old);pi.forEach(([k,o])=>g.pixelStorei(k,o));
 return {draw(o){const s=window.LP_IOS||S0,M=o.R,Q=o.lz||o.W<500?[0,0]:window.LP_LBQ||[0,0],y0=(o.asp[0]===1&&o.asp[1]===1&&!o.ph&&o.W<500?0:o.ph?.25:.19)*o.asp[1],K=o.zoom*2/2.72;
  const bl0=(o.preset||0)===1?1.34:0;
  /* 몸과 목이 화면에서 차지하는 네모만 칠함 */
  let B=[9,9,-9,-9];for(const [y,r] of [[-FY,1.05],[1.55-FY,.2]]){const d=(EZ-M[5]*y)/EZ,a=M[3]*y/d,b=M[4]*y/d,q=r/d*1.03;B=[Math.min(B[0],a-q),Math.min(B[1],b-q),Math.max(B[2],a+q),Math.max(B[3],b+q)]}if(bl0)B=[Math.min(B[0],-bl0),Math.min(B[1],-bl0),Math.max(B[2],bl0),Math.max(B[3],bl0)];
  const fr=[K*o.asp[0],K*o.asp[1],Q[0]*o.asp[0],y0+Q[1]*o.asp[1]];if(!o.lz&&!(o.W<500))last={M:Array.from(M),fr};
  const e=begin(g,P,v),was=bind(T),bl=g.isEnabled(g.BLEND);g.disable(g.CULL_FACE);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
  g.uniform1i(u('noiseTex'),4);g.uniform1i(u('body'),5);g.uniform1i(u('frost'),6);g.uniform4fv(u('fr'),fr);g.uniform4fv(u('bb'),B);g.uniform1f(u('focus'),FY);g.uniform1f(u('time'),s.t);g.uniform1f(u('power'),s.pow||1);
  g.uniform4f(u('amt'),s.v,s.b,s.w,s.st);g.uniform4fv(u('puff[0]'),s.pf||NP);
  g.uniformMatrix3fv(u('model'),false,M);g.uniformMatrix3fv(u('lighting'),false,mul(Z(o.angle-74),X(90)));g.uniform1i(u('studio'),o.preset||0);g.uniform1i(u('mode'),o.wire?2:o.uv?1:0);
  g.drawArrays(g.TRIANGLE_STRIP,0,4);g.blendFuncSeparate(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA,g.ONE,g.ONE_MINUS_SRC_ALPHA);if(!bl)g.disable(g.BLEND);bind(was);end(g,e)}}};
})();
