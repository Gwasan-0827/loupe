/* 루페 아이오딘 모듈 (b1554). 모델: 과산이 챗지피티로 만든 Iodine Viewer (표본병 · 판상 결정 · 공간 채움). 막대-공은 페리오딕 // 테이블 모양.
   o.id 0 표본병 · 1 결정 · 2 분자. 상태 window.LP_IOS={v 기체, w 벽 결정, t 흐름, kn 털기 0~1, pf 누른 자리[x,y,z,세기]×4, pow, rods} (lpIod 스크립트) */
(function(){'use strict';
const rad=Math.PI/180,cs=x=>Math.cos(x*rad),sn=x=>Math.sin(x*rad);
const X=a=>[1,0,0,0,cs(a),sn(a),0,-sn(a),cs(a)],Y=a=>[cs(a),0,-sn(a),0,1,0,sn(a),0,cs(a)],Z=a=>[cs(a),sn(a),0,-sn(a),cs(a),0,0,0,1];
function mul(a,b){const m=[];for(let c=0;c<9;c+=3)for(let j=0;j<3;j++)m.push(a[j]*b[c]+a[3+j]*b[c+1]+a[6+j]*b[c+2]);return m}
const rot=(y,p,r)=>mul(Z(r),mul(X(p),Y(y))),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function randomField(){
 const a=new Uint8Array(64*64*64);
 for(let i=0;i<a.length;i++){let n=i+6761;n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);a[i]=(n^(n>>>16))&255}
 return a
}

const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=v=>{const n=Math.hypot(...v)||1;return v.map(x=>x/n)};
// All mesh positions are in one local, upright specimen coordinate system.
const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]);
const tx=(m,p)=>[0,1,2].map(i=>m[i]*p[0]+m[i+3]*p[1]+m[i+6]*p[2]);
function geometry(){
 const data=[],ranges={};
 let seed=537001;
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const between=(l,h)=>l+rnd()*(h-l);
 let begin=0;
 function finish(k){let n=data.length/13;ranges[k]=[begin,n-begin];begin=n}
 function put(p,n,local,anchor,tag){data.push(...p,...n,...local,...anchor,tag)}
 // Each plate has a pair of broad faces, bevel facets and narrow striated sides.
 function plate(C,R,a,b,h,tag=0,clipped=false){
  let k=between(.24,.78),l=between(.17,.65),bevel=Math.min(.09,h/b*.297);
  const path=[[1,-.16],[1,.17],[k,1],[-l,1],[-1,.25],[-1,-.21],[-k,-1],[l,-1]];
  let ring=[];
  const tag0=tag+rnd()*.91;
  for(const [r,y] of [[1-bevel,-1],[1,-.59],[1,.46],[1-bevel,1]]){
   ring.push(path.map(([u,v])=>{
    let pos=add(C,tx(R,[(u+v*.218)*a*r,v*b*r,h*y]));
    if(clipped){
     const d=Math.hypot(pos[0],pos[2]);
     if(d>.598){pos[0]*=.598/d;pos[2]*=.598/d}
     pos[1]=Math.max(-.907,pos[1])
    }
    return [pos,[u*r,v*r,y]]
   }))
  }
  function face(v){
   const no=norm(cross(sub(v[1][0],v[0][0]),sub(v[2][0],v[0][0])));
   for(let j=1;j+1<v.length;j++)
    for(let idx of [0,j,j+1])put(v[idx][0],no,v[idx][1],C,tag0)
  }
  face(ring[0].slice().reverse());face(ring[3]);
  for(let j=0;j<3;j++)for(let i=0;i<8;i++){
   let k=(i+1)%8;face([ring[j][i],ring[j][k],ring[j+1][k],ring[j+1][i]])
  }
 }
 // Interlocking platelets at the base of the observation vial.
 for(let i=0;i<415;i++){
  const ang=rnd()*360,r=Math.sqrt(rnd())*.565;
  const z=.064+rnd()**2*.117;
  const h=between(0,.132)+.142*(1-r/.59);
  const C=[cs(ang)*r,-.868+h,sn(ang)*r];
  plate(C,rot(between(-48,48),between(-80,78),between(0,360)),z,z*between(.26,.72),z*between(.067,.21),0,true)
 }
 for(let i=0;i<215;i++){
  let a=rnd()*360,r=between(.29,.556),k=between(.013,.064);
  plate([cs(a)*r,-.838+between(0,.185),sn(a)*r],rot(70*rnd(),-100*rnd(),a*2),k,k*.45,k*.18,0,true)
 }
 const restore=seed;
 for(let j=0;j<96;j++){
  let a=360*j/96,x=.5*sn(a),z=.5*cs(a);
  plate([x,-.871+between(-.027,.023),z],rot(a,between(40,118),between(-29,29)),.111,.052,.012,0,true);
  plate([x*1.1,-.826+between(-.023,.121),z*1.1],rot(a+14,between(-40,40),between(0,160)),.068,.026,.005,0,true)
 }
 plate([0,-.891,0],rot(0,90,0),.572,.56,.018,0,true);
 seed=restore;
 finish('bed');
 // The small plates grow out of the colder upper wall at staggered times.
 for(let j=0;j<29;j++){
  const ang=j*137.51,y=between(.134,.50);
  const amount=3+Math.floor(15*rnd());
  for(let i=0;i<amount;i++){
   const a=ang+between(-10,10),b=i===0?between(.045,.095):between(.008,.039);
   let C=[.597*sn(a),clamp(y+between(-.074,.083),-.1,.459),.597*cs(a)];
   plate(C,rot(a+between(-27,22),between(-33,30),between(-90,90)),b,b*between(.19,.5),b*.1,1,true)
  }
 }
 const restore2=seed;
 for(let i=0;i<116;i++){
  let a=i*137.5,k=between(.012,.038);
  plate([.582*sn(a),between(.377,.501),.582*cs(a)],rot(a+between(-20,20),8,-23+a),k,k*.49,k*.11,1,true)
 }
 seed=restore2;
 finish('wall');
 // Macro specimen. Neighbouring growth plates share crystal directions.
 const heads=[
  [-.08,.15,-.028,.66,.324,.043,-12,-18,56],
  [.33,.094,.015,.602,.226,.046,28,-23,29],
  [-.366,.044,-.148,.54,.219,.029,-28,12,-52],
  [-.183,-.129,.126,.565,.243,.042,37,16,-29],
  [.096,-.273,.249,.588,.214,.03,-7,-31,14],
  [.415,-.288,-.093,.42,.146,.034,-41,22,-42],
  [-.369,-.372,-.154,.493,.238,.029,-21,54,13],
  [.06,-.192,-.274,.53,.203,.035,32,39,10],
  [.085,.164,-.313,.454,.16,.024,14,38,68],
  [-.532,-.192,.099,.302,.116,.022,15,-36,-24]
 ];
 for(const [x,y,z,a,b,h,t,p,r] of heads){
  const M=rot(t,p,r),C=[x,y,z];
  plate(C,M,a,b,h*.73,2);
  let before=seed;
  for(let j=0;j<3;j++){
   const offset=[between(-.052,.043)*a,between(-.052,.049)*b,h*(.47+.256*j)];
   plate(add(C,tx(M,offset)),rot(t+.22*j,p-.51*j,r+.66*j),a*(.968-.054*j),b*(.974-.074*j),h*.242,2)
  }
  seed=before;
  for(let i=1;i<5;i++){
   const c=add(C,tx(M,[between(-.085,.091),between(-.044,.072),-1.37*i*h]));
   plate(c,rot(t+between(-3,3),p+between(-3,3),r+between(-6,6)),a*between(.78,1.05),b*between(.64,1.02),h*.811,2)
  }
  for(let i=0;i<5;i++){
   let l=between(.037,.179),c=add(C,tx(M,[between(-.52,.52)*a,b*between(.19,.82),-.041]));
   plate(c,rot(t+between(-26,23),p+between(-13,24),r+between(-44,44)),l,l*between(.22,.55),l*.092,2)
  }
 }
 for(let i=0;i<115;i++){
  const ang=360*rnd(),big=between(.041,.187);
  const C=[cs(ang)*between(.27,.6),-.392+between(-.124,.134),.106+sn(ang)*between(.22,.36)];
  plate(C,rot(between(-28,38),between(0,111),-38+16*Math.floor(6*rnd())),big,big*between(.21,.61),big*between(.041,.12),2)
 }
 finish('specimen');
 // Profile from the optical base to shoulder, neck and rolled lip.
 function lathe(profile,n){
  const rings=profile.map(([y,r],i)=>{
   let [ya,ra]=profile[Math.max(0,i-1)],[yb,rb]=profile[Math.min(profile.length-1,i+1)];
   let p=[];
   for(let j=0;j<=n;j++){
    let a=j*360/n,x=sn(a),z=cs(a);
    p.push([[r*x,y,r*z],norm([(yb-ya)*x,ra-rb,(yb-ya)*z]),[j/n,y,r],[0,0,0],0])
   }return p
  });
  for(let i=1;i<rings.length;i++)for(let k=0;k<n;k++){
   let a=rings[i-1],b=rings[i];
   for(const v of [a[k],a[k+1],b[k+1],a[k],b[k+1],b[k]])put(...v)
  }
 }
 lathe([[-1.039,0],[-1.04,.422],[-1.055,.518],[-1.055,.573],[-1.049,.601],[-1.038,.617],[-1.017,.638],[-.984,.647],[-.937,.65],[-.91,.65],[-.88,.65],[-.867,.65],[.433,.65],[.489,.649],[.516,.646],[.545,.638],[.574,.622],[.605,.596],[.636,.553],[.667,.495],[.691,.441],[.711,.406],[.724,.39],[.745,.383],[.761,.383],[.766,.385],[.771,.413],[.779,.419],[.791,.422],[.803,.415],[.819,.387],[.857,.38],[.859,0]],160);
 finish('glass');
 lathe([[.793,0],[.793,.407],[.797,.436],[.803,.446],[.812,.45],[.83,.45],[.835,.447],[.84,.434],[.845,.434],[.849,.449],[.855,.458],[.864,.461],[.878,.461],[.883,.457],[.887,.458],[.99,.458],[.994,.46],[1.011,.46],[1.019,.449],[1.028,.447],[1.033,.456],[1.041,.459],[1.054,.458],[1.066,.45],[1.073,.434],[1.074,.415],[1.074,.387],[1.068,.381],[1.066,.371],[1.066,.359],[1.066,0]],144);
 finish('cap');
 return {data:new Float32Array(data),ranges}
}
const VS=`#version 300 es
precision highp float;
layout(location=0) in vec3 pos;
layout(location=1) in vec3 nor;
layout(location=2) in vec3 local;
layout(location=3) in vec3 root;
layout(location=4) in float tag;
uniform mat3 model,shadowRot;
uniform vec4 screen;
uniform vec4 state;
uniform int mode;uniform float knock;
out vec3 P,N,U;
flat out float seed;
void main(){
 P=pos;U=local;N=nor;seed=fract(tag);
 if(mode==0||mode==4){
  if(tag<1.){
   P.y=-.908+(P.y+.908)*(1.-.132*state.x-.146*state.y);
  }else if(tag<2.){
   float k=smoothstep(0.,.32,state.y-seed*.734);
   P=root+(pos-root)*k;float kf=max(0.,knock*1.35-seed*.35);P.y=max(P.y-kf*kf*1.75,-.80+seed*.10+(P.y-root.y)*.5);P.xz*=1.-.30*min(1.,kf)*seed;
  }
 }
 if(mode==4){gl_Position=vec4((shadowRot*P)*vec3(.745,.745,-.745),1.);return;}
 vec3 v=model*P;
 float w=6.8-v.z;
 gl_Position=vec4(v.xy*6.8*screen.xy+w*screen.zw,3.*w-18.,w);
}`,FS=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler3D;
uniform mat3 model,studio;
uniform vec4 state;  // vapour, deposit, flow time, exposure
uniform bool uvOn;
uniform int lights;
uniform vec4 screen;
float sat(float x){return clamp(x,0.,1.);}
float gauss(float x){return exp(-x*x);}
float window1(float x,float a,float b,float f){return smoothstep(a-f,a+f,x)*(1.-smoothstep(b-f,b+f,x));}
vec3 film(vec3 c){
 c=max(c,vec3(.0001));
 return pow(clamp((c*(2.51*c+.031))/(c*(2.43*c+.59)+.171),0.,1.),vec3(.46));
}
vec3 studioLight(vec3 p,vec3 ray,float blur){
 vec3 w=normalize(studio*(ray+p*.181));
 float x=w.x,y=w.y,z=w.z;
 vec3 blue=vec3(.62,.755,1.0);
 vec3 key=vec3(1.,.96,.951);
 if(lights==1){key=vec3(.98,.92,1.);blue=vec3(.455,.627,1.);}
 if(lights==2){key=vec3(1.,.724,.5);blue=vec3(.83,.52,1.);}
 if(lights==3){key=vec3(.96,.93,1.);blue=vec3(.66,.6,1.);}

 vec3 a=blue*(.015+.21*sat(y+.16))+.052*key*(.62-.54*y);
 a*=.28+.72*smoothstep(-.243,.067,abs(y+.076));
 float h=y+.18*x-.04*z;
 float b=blur+.008;
 float lamp=window1(x,-.83,-.336,b)*window1(h,-.356,.892,b)*smoothstep(.03,.19,z);
 lamp*=1.-.85*window1(x,-.444,-.397,b);
 a+=lamp*key*(2.3+1.25*y-1.2*x);
 a+=window1(h,.48,.827,b)*window1(x,-.56,.52,b)*smoothstep(.0,.25,z)*key*2.32;
 a+=window1(x,.748,.802,b)*smoothstep(-.556,-.207,y)*blue*5.33;
 a+=window1(x,.936,.95,b)*smoothstep(-.33,.11,y+.3)*key*2.45;
 a+=window1(h,.019,.071,b)*smoothstep(.05,.31,x)*key*1.61;
 a+=blue*(.8*gauss(3.3*(y-.26))+.126)*smoothstep(.18,.45,-z);
 a+=blue*(.32*gauss(8.*(h+.538))+.024)*(.45-.45*z);
 a+=key*window1(h,.575,.746,b)*smoothstep(.1,.32,-z)*2.48;
 a+=blue*window1(x,-.997,-.973,b)*gauss(1.44*y)*2.;
 if(lights==1)a=a*.63+vec3(.18,.28,.63)*window1(x,.17,.56,b)*3.1;
 if(lights==3)a*=.62;
 return a;
}
in vec3 P,N,U;
flat in float seed;
uniform highp sampler3D grain;
uniform sampler2D design,scene,zBuffer;
uniform int mode;uniform float quality;
uniform highp sampler2DShadow shadowMap;
uniform mat3 shadowRot;
uniform vec2 size,zk;uniform vec4 puff[4];
out vec4 result;
float noise3(vec3 q){return textureLod(grain,(q+.5)/64.,0.).r-.5;}
float visibility(vec3 n){
 vec3 pt=.5+(shadowRot*(P+.005*n))*vec3(.3725,.3725,-.3725);
 float s=.0;
 for(int j=0;j<7;j++){
  float t=float(j)*2.39996;
  vec2 d=vec2(cos(t),sin(t))*.00177*float(j);
  s+=texture(shadowMap,vec3(pt.xy+d,pt.z-.0021-length(d)*.53));
 }
 return .326+.674*s/7.;
}
vec3 crystals(vec3 v,vec3 n,vec3 d){
 float s=seed*12.;
 vec3 u=vec3(U.x,U.y,U.z)+s;
 float px=noise3(u*vec3(4.,64.,3.))+.52*noise3(u*vec3(6.,191.,3.));
 float cloud=noise3(u*5.5)+.46*noise3(u*15.);
 float chip=noise3(u*140.);
 float edge=max(abs(U.y),.796*abs(U.x)+.42*abs(U.y));
 float ledge=smoothstep(.884,.995,fract(14.*edge+.31*cloud))*smoothstep(.31,.95,edge);
 vec3 n1=normalize(n+.044*vec3(px+chip*.4,cloud,px-cloud)+.024*ledge);
 vec3 rim=reflect(d,n1);
 vec3 r=studioLight(v,rim,.021+.036*seed);
 float g=pow(1.-sat(-dot(n,d)),3.);
 vec3 base=mix(vec3(.023,.022,.039),vec3(.012,.011,.026),.56+.41*cloud);
 vec3 opt=mix(vec3(.83,.798,.99),vec3(.86,.9,1.),seed);
 float schiller=.32+.31*seed+.56*g;
 float face=1.-smoothstep(.47,.98,abs(U.z));
 float diffuse=sat(dot(n,normalize(vec3(-.4,.82,.599))));
 float v0=(.88+.26*px+.27*cloud+.22*chip+.16*ledge);
 vec3 col=base*(.175+.878*diffuse)+opt*r*schiller*mix(.16,.65,seed);
 col+=vec3(.031,.019,.062)*g+vec3(.018,.023,.032)*face;
 col*=v0*(.55+.45*smoothstep(-.66,.72,v.y+.14));
 return film(col*visibility(N)*state.w);
}
vec3 metal(vec3 v,vec3 n,vec3 d){
 float x=U.x*6.2831853;
 float row=U.y;
 float aa=1.-smoothstep(.9,2.6,fwidth(x*144.));
 float ridge=smoothstep(.879,.889,row)*(1.-smoothstep(.997,1.001,row));
 vec3 tang=model*vec3(cos(x),0,-sin(x));
 float fine=noise3(P*vec3(14.,523.,14.));
 float scratches=noise3(P*vec3(2.,776.,2.))+.61*fine;
 vec3 pert=normalize(n+tang*ridge*aa*.264*sin(x*144.)+.017*vec3(scratches,fine,-scratches));
 vec3 r=reflect(d,pert);
 vec3 e=studioLight(v,r,.047);
 vec3 col=e*(.287+.044*scratches)+vec3(.041,.048,.079)*(1.04+scratches*.27);
 col*=.7+.3*cos(x*144.)*ridge*aa;
 if(row<.7935&&N.y<-.5){/* 뚜껑 안쪽 면: 고무 패킹, 병 입구가 닿는 홈, 쇠 테두리 */
  float q=U.z,w=fwidth(q)+.002,sh=.55+.45*sat(dot(n,normalize(vec3(-.35,.5,.8))));
  vec3 pad=vec3(.40,.39,.47)*sh*(.9+.1*fine)+e*.05;
  pad*=1.-.32*window1(q,.262,.274,w)-.18*window1(q,.150,.158,w);
  pad+=vec3(.12)*window1(q,.274,.284,w);
  vec3 rim=e*.34+vec3(.16,.17,.23)*sh;
  col=mix(pad,rim,smoothstep(.386,.392,q));
  col*=1.-.86*window1(q,.340,.386,w);
  return film(col*state.w);
 }
 float stamp=0.;
 if(row>1.063&&U.z<.376){
  stamp=texture(design,P.xz*1.46+.5).r;
  col=e*.32+vec3(.079,.086,.123);
 }
 float ring=window1(row,.832,.85,.002)+window1(row,1.017,1.034,.002);
 col=mix(col,vec3(.016,.01,.032)+e*vec3(.087,.032,.168),ring);
 col=mix(col,col*.072+.004,stamp);
 return film(col*state.w);
}
vec3 glassEnv(vec3 v,vec3 n,vec3 d,float f){
 vec3 r=reflect(d,n);
 vec3 e=studioLight(v,r,.004);
 float a=dot(n,normalize(vec3(-.412,.112,.87)));
 float b=dot(n,normalize(vec3(.635,.175,.87)));
 float u=dot(n,normalize(vec3(.03,.15,-.82)));
 float h=dot(n,model*vec3(0,1,0));
 float side=1.-smoothstep(.05,.65,abs(h));
 e+=vec3(.91,.95,1.)*(1.7*gauss((a-.983)*255.)+1.46*gauss((b-.975)*155.))*side;
 return (.037+.69*f*f*f*f)*e;
}
vec3 sky(vec3 v,vec3 n,vec3 d){
 vec3 bg=vec3(.145,.123,.207);if(lights==3)bg=mix(bg,vec3(.93,.90,1.),exp(-dot(v.xy,v.xy)*1.15));
 bg+=vec3(.103,.117,.145)*(1.-sat(length(v.xy)*.85));
 vec3 c=glassEnv(v,n,d,.37);
 float bend=abs(dot(n,model*vec3(0,1,0)));
 vec3 stripe=vec3(.26,.289,.398)*bend;
 return mix(bg,film(c*state.w+.007),.59)+stripe*.45;
}
// March along the actual optical path between the front wall and the nearest
// crystal or the far wall. Veils are advected in the local coordinate system.
float mist(vec3 p,float tm){
 float hole=1.;for(int i=0;i<4;i++){if(puff[i].w<=0.)continue;vec3 e=p-puff[i].xyz;float k=exp(-dot(e,e)*9.)*puff[i].w;p-=e*k*1.9;p.y+=.16*k;hole*=1.-.82*k;}
 vec3 q=p;
 q.y-=.227*tm;
 vec3 v=q*vec3(1.94,1.41,1.79);
 vec3 flow=vec3(noise3(v*1.7+tm*.081),noise3(v*1.3+4.),noise3(v*1.7+20.-tm*.07));
 vec3 w=v+flow*.57;
 float roll=noise3(w*2.68)+noise3(w*4.6+2.)*.47+noise3(w*9.7)*.154+noise3(w*21.5)*.055;
 float k=p.y-roll*.62-flow.x*.51;
 float sh=state.x*.385-.027;
 float taper=1.-smoothstep(-.22+sh,.192+sh,k);
 float base=1.-smoothstep(-.71,-.295+sh*.47,k);
 float plume=sin(q.y*5.7+.76*sin(q.y*2.18+tm*.39))*.191;
 float turn=p.x+.197*flow.y+.115*roll;
 float x1=turn-.117-plume, x2=turn+.125+plume*.66;
 float ribbon=gauss(x1*11.4)*.85+gauss(x2*9.4)*.76;
 float streak=gauss((roll-.095)*8.);
 float temp=state.x;
 float diffuse=(.85+.7*roll)*smoothstep(-.336,.14,roll);
 float d=(.09+.19*streak+diffuse*.84)*taper*(.061+ribbon*2.14)+.46*base;
 return hole*(.34*temp*temp+.023+d)*(1.-smoothstep(.275,.731,k));
}
vec3 gTr;
vec3 vapour(vec3 start,vec3 d,float distanceInside,vec3 bg){gTr=vec3(1.);
 if(state.x<.002||distanceInside<=0.)return bg;
 int steps=int(quality);
 float stepT=distanceInside/float(steps);
 float seed0=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 vec3 p=start+stepT*d*seed0;
 float dens=0.,lit=0.;
 for(int j=0;j<28;j++){
  if(j>=steps)break;
  float r=mist(p,state.z);
  float side=smoothstep(-.32,.7,-p.x+.54*p.z);
  dens+=r;
  lit+=r*(.49+side*.55+.33*p.y-.11*r);
  p+=d*stepT;
 }
 float tau=state.x*dens*stepT*(lights==3?1.35:3.82);
 vec3 tr=exp(-tau*vec3(.525,1.84,.292));gTr=tr;
 float strength=.32+.84*lit/max(.01,dens);
 vec3 source=mix(vec3(.698,.258,1.121),vec3(.207,.003,.342),smoothstep(.62,3.8,tau));
 source*=strength*pow(state.w,.37)*(lights==3?.45:1.);
 source+=vec3(.09,.042,.148)*gauss((tau-.8)*2.12);
 return bg*tr+source*(1.-exp(-tau*vec3(.78,.56,.94)));
}
vec4 glass(vec3 v,vec3 n,vec3 d){
 float facing=sat(-dot(n,d)),f=1.-facing;
 vec2 uv=gl_FragCoord.xy/size;
 float y=P.y;
 float bottom=1.-smoothstep(-1.046,-.895,y);
 float neck=smoothstep(.49,.79,y);
 vec2 slide=-n.xy*(.019+.019*neck+.031*bottom+f*f*.074);
 vec2 st=uv+slide*screen.xy*zk*.5;
 vec4 interior=texture(scene,st);
 float z=texture(zBuffer,st).r;
 if(interior.a<.6){st=uv;interior=texture(scene,uv);z=texture(zBuffer,uv).r;}
 
 float L=clamp((9./(2.-z)-(6.8-v.z))/max(-d.z,.65)-.074,0.,2.15);
 vec3 bg=interior.rgb;
 if(interior.a<.5)bg=sky(v,n,d);
 float fres=pow(f,3.2);
 float edge=smoothstep(.56,.985,f);
 float base=1.-smoothstep(-.982,-.859,y);
 vec3 haze=vapour(P+(d*model)*.037,d*model,L*(1.-.92*base)*(1.-.99*bottom),bg);
 float side=1.-smoothstep(.29,.86,abs(N.y));
 float frame=gauss((f-.587)*26.)*.44+gauss((f-.706)*41.)*.63+gauss((f-.827)*78.)*.76;
 vec3 reflected=glassEnv(v,n,d,f)*state.w*(.64+.32*f);
 vec3 oxide=vec3(.89,.956,1.);
 vec3 c=haze*(1.-.28*fres);
 c=mix(c,sky(v,n,d)*.46,smoothstep(.35,.92,base));
 c*=mix(vec3(1.),vec3(.57,.729,.85),.48*base+.6*edge+.22*neck);
 float layers=.31*gauss((y+.942)*89.)+.27*gauss((y+1.012)*125.)+.48*gauss((y+1.033)*205.);
 reflected+=oxide*(side*frame+layers)*(.13+1.85*f+.22*N.y);
 float skip=smoothstep(.557,.69,y)*(1.-smoothstep(.603,.724,y));
 reflected+=oxide*skip*sat(dot(n,vec3(.3,.48,.41)))*.04;
 c=pow(max(vec3(0.),c*c+reflected*.67),vec3(.5));
 c=mix(c,vec3(.86,.887,.99),.37*fres);
 float k=interior.a<.5&&lights!=3?dot(gTr,vec3(.34))*(1.-edge)*(1.-base)*(1.-.6*neck)*.72:0.;
 return vec4(max(c-vec3(.145,.123,.207)*k*1.25,0.),1.-k);
}
void main(){
 vec3 v=model*P,d=normalize(v-vec3(0,0,6.8)),n=normalize(model*N);
 if(mode==0)result=vec4(crystals(v,n,d),1.);
 else if(mode==1)result=vec4(sky(v,-n,d),1.);
 else if(mode==2)result=glass(v,n,d);
 else if(mode==5){result=vec4(.045,.04,.07,1.);return;}
 else if(mode==6){result=vec4(vec3(.74,.66,.98)*(.45+.55*smoothstep(-1.,.9,v.z)),1.);return;}
 else if(mode==7){float f=1.-sat(-dot(n,d));float a=.05+.8*pow(f,3.);result=vec4(vec3(.66,.6,.95)*a,a);return;}
 else result=vec4(metal(v,n,d),1.);
 if(uvOn&&mode!=1)result.rgb=film(vec3(.10,.05,.36)*(dot(result.rgb,vec3(.9))+.02))*result.a;
}`,VS2=`#version 300 es
precision highp float;out vec2 q0;
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);q0=p*2.-1.;gl_Position=vec4(q0,0.,1.);}`,FS2=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler3D;
uniform mat3 model,studio;
uniform vec4 state;  // vapour, deposit, flow time, exposure
uniform bool uvOn;
uniform int lights;
uniform vec4 screen;
float sat(float x){return clamp(x,0.,1.);}
float gauss(float x){return exp(-x*x);}
float window1(float x,float a,float b,float f){return smoothstep(a-f,a+f,x)*(1.-smoothstep(b-f,b+f,x));}
vec3 film(vec3 c){
 c=max(c,vec3(.0001));
 return pow(clamp((c*(2.51*c+.031))/(c*(2.43*c+.59)+.171),0.,1.),vec3(.46));
}
vec3 studioLight(vec3 p,vec3 ray,float blur){
 vec3 w=normalize(studio*(ray+p*.181));
 float x=w.x,y=w.y,z=w.z;
 vec3 blue=vec3(.62,.755,1.0);
 vec3 key=vec3(1.,.96,.951);
 if(lights==1){key=vec3(.98,.92,1.);blue=vec3(.455,.627,1.);}
 if(lights==2){key=vec3(1.,.724,.5);blue=vec3(.83,.52,1.);}
 if(lights==3){key=vec3(.96,.93,1.);blue=vec3(.66,.6,1.);}

 vec3 a=blue*(.015+.21*sat(y+.16))+.052*key*(.62-.54*y);
 a*=.28+.72*smoothstep(-.243,.067,abs(y+.076));
 float h=y+.18*x-.04*z;
 float b=blur+.008;
 float lamp=window1(x,-.83,-.336,b)*window1(h,-.356,.892,b)*smoothstep(.03,.19,z);
 lamp*=1.-.85*window1(x,-.444,-.397,b);
 a+=lamp*key*(2.3+1.25*y-1.2*x);
 a+=window1(h,.48,.827,b)*window1(x,-.56,.52,b)*smoothstep(.0,.25,z)*key*2.32;
 a+=window1(x,.748,.802,b)*smoothstep(-.556,-.207,y)*blue*5.33;
 a+=window1(x,.936,.95,b)*smoothstep(-.33,.11,y+.3)*key*2.45;
 a+=window1(h,.019,.071,b)*smoothstep(.05,.31,x)*key*1.61;
 a+=blue*(.8*gauss(3.3*(y-.26))+.126)*smoothstep(.18,.45,-z);
 a+=blue*(.32*gauss(8.*(h+.538))+.024)*(.45-.45*z);
 a+=key*window1(h,.575,.746,b)*smoothstep(.1,.32,-z)*2.48;
 a+=blue*window1(x,-.997,-.973,b)*gauss(1.44*y)*2.;
 if(lights==1)a=a*.63+vec3(.18,.28,.63)*window1(x,.17,.56,b)*3.1;
 if(lights==3)a*=.62;
 return a;
}
uniform int kindM;in vec2 q0;
out vec4 result;
float sph(vec3 p,vec3 r,float s){
 float k=dot(p,r),d=k*k-dot(p,p)+s*s;
 return d<0.?100.:-k-sqrt(d);
}
float PW=0.;
void one(vec2 uv){
 if(kindM==2){float r=length(uv)/1.42;float a=exp(-r*r*2.7)*smoothstep(1.,.5,r)*.9;result=vec4(vec3(.95,.92,1.)*a,a);return;}
 bool rods=kindM==1||kindM==4;
 vec3 O=vec3(0.,0.,6.8)*model,D=normalize(vec3(uv,-6.8))*model;
 vec3 C=vec3(.508,0,0);
 float s=rods?.3754:.623;
 float a=sph(O-C,D,s),b=sph(O+C,D,s),t=min(a,b);
 vec3 center=a<b?C:-C;
 float k=dot(O.yz,D.yz),u=dot(D.yz,D.yz);
 float delta=k*k-u*(dot(O.yz,O.yz)-.0862*.0862);
 float t1=delta<0.?100.:(-k-sqrt(delta))/max(u,.0000001);
 bool rod=rods&&t1<t&&abs(O.x+t1*D.x)<C.x;
 if(rod)t=t1;
 if(t>40.){result=vec4(0.);return;}
 vec3 p=O+t*D;
 vec3 n=normalize(model*(rod?vec3(0.,p.yz):p-center));
 if(kindM>2){/* 선 보기: 공에 위도·경도 줄 */vec3 b=n*model;float la=acos(clamp(b.x,-1.,1.))*5.09296,lo=atan(b.z,b.y)*3.8197;float w1=fwidth(la),w2=min(fwidth(lo),fwidth(fract(lo/24.+.5)*24.));float l1=rod?0.:1.-smoothstep(.5,1.4,abs(fract(la+.5)-.5)/max(w1,1e-4)),l2=1.-smoothstep(.5,1.4,abs(fract(lo+.5)-.5)/max(w2,1e-4));if(!rod)l2*=smoothstep(.12,.3,length(b.yz));float rim=1.-smoothstep(.06,.16,n.z);result=vec4(mix(vec3(.045,.04,.07),vec3(.74,.66,.98)*(.45+.55*sat(n.z)),sat(max(rim,max(l1,l2)))),1.);return;}
 if(rods){/* 페테의 막대-공: 약속 색 #9c36b5, 왼쪽 위 동그란 빛, 앞을 보는 글자 */
  float L=0.;vec3 c0;vec3 cv=model*center;
  if(rod){vec2 ax=(model*vec3(1.,0.,0.)).xy,w=normalize(vec2(-ax.y,ax.x)+1e-5);if(w.y<0.)w=-w;float s1=.5-.5*dot(n.xy,w)/max(length(n.xy),.0001)*length(n.xy);c0=vec3(.612,.212,.710);
   float wh=s1<.2?.32*s1/.2:s1<.3?mix(.32,.78,(s1-.2)/.1):s1<.42?mix(.78,.28,(s1-.3)/.12):.28*(1.-sat((s1-.42)/.2));float bl=s1<.2?.25*(1.-s1/.2):.55*sat((s1-.62)/.38);c0=mix(mix(c0,vec3(1.),wh),vec3(0.),bl);
  }else{vec2 q=n.xy-normalize(vec3(0.,0.,6.8)-cv).xy;/* 공 한가운데에 글자 */float g=length(q-vec2(-.2,.28))/1.36;c0=mix(vec3(.698,.384,.773),vec3(.612,.212,.710),smoothstep(.1,.3,g));c0=mix(c0,vec3(.416,.145,.482),sat((g-.78)/.22));
   float px=PW*(6.8-cv.z)/(6.8*s)+.001;/* fwidth(q)는 테두리에서 튀어 흰 점선이 생김 (b1560) */c0=mix(c0,vec3(1.),.28*(1.-smoothstep(-px,px,length(q-vec2(-.32,.36))-.28)));
   vec2 b=abs(q-vec2(0.,.007))-vec2(.078,.279);c0=mix(c0,vec3(.945,.953,.961),(1.-smoothstep(-px,px,max(b.x,b.y))));c0=mix(c0,vec3(.045,.05,.066),sat(-cv.z*.6)*.5);}
  c0=clamp(c0*mix(1.,state.w,.8),0.,1.);if(uvOn)c0=vec3(.16,.09,.5)*dot(c0,vec3(.8));result=vec4(c0,1.);return;}
 vec3 V=model*D,R=reflect(V,n);
 float rim=pow(1.-sat(-dot(n,V)),2.5);
 float lit=sat(.28+dot(n,normalize(vec3(-.44,.78,.4))));
 float ao=smoothstep(.0,.53,length(p+center)-s);
 vec3 base=mix(vec3(.036,.005,.111),vec3(.34,.105,.709),lit);
 base+=vec3(.37,.143,.709)*rim+.082*gauss(dot(n,vec3(.61,-.86,.35))*3.1);
 vec3 glint=studioLight(model*p,R,.13);
 vec3 col=base*(.27+.73*ao)+glint*(.036+.3*rim);
 if(rod)col=(vec3(.128,.121,.167)+glint*.265)*(.55+.45*gauss(7.*p.x));
 result=vec4(film(state.w*col),1.);
 if(uvOn)result.rgb=vec3(.16,.09,.5)*dot(result.rgb,vec3(.8));
}
void main(){
 vec2 uv=(q0-screen.zw)/screen.xy,dx=dFdx(uv),dy=dFdy(uv);PW=length(fwidth(uv));
 if(kindM>1){one(uv);return;}
 /* 가장자리만 네 번 찍어 평균 */
 vec3 O=vec3(0.,0.,6.8)*model,D=normalize(vec3(uv,-6.8))*model,C=vec3(.508,0,0);
 float s=kindM==1?.3754:.623,w=PW*2.,a=length(cross(O-C,D)),b=length(cross(O+C,D));
 bool e=abs(a-s)<w||abs(b-s)<w||abs(sph(O-C,D,s)-sph(O+C,D,s))<w*4.||(kindM==1&&min(a,b)>s-w&&min(a,b)<.6);
 if(!e){one(uv);return;}
 vec4 c=vec4(0.);
 one(uv+dx*.125+dy*.375);c+=result;one(uv-dx*.375+dy*.125);c+=result;one(uv-dx*.125-dy*.375);c+=result;one(uv+dx*.375-dy*.125);c+=result;
 result=c*.25;
}`;

const S0={v:.52,w:0,t:1.8,kn:0,pf:null,pow:1,rods:false},NP=new Float32Array(16);
let last=null;
/* 화면을 누른 자리 → 병 속 자리 [x,y,z]. 병 밖이면 null */
window.LP_IOH=(x,y)=>{if(!last)return null;const {M,s}=last,z=.22,k=(6.8-z)/6.8,a=(x-s[2])/s[0]*k,b=(y-s[3])/s[1]*k,p=[M[0]*a+M[1]*b+M[2]*z,M[3]*a+M[4]*b+M[5]*z,M[6]*a+M[7]*b+M[8]*z];return Math.hypot(p[0],p[2])<.64&&p[1]>-1&&p[1]<.76?p:null};
window.LP_IOD=function(g){
 const link=(v,f)=>{const p=g.createProgram();for(const [src,t] of [[v,g.VERTEX_SHADER],[f,g.FRAGMENT_SHADER]]){const s=g.createShader(t);g.shaderSource(s,src);g.compileShader(s);if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s));g.attachShader(p,s);g.deleteShader(s)}g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));return p};
 const UN={grain:4,design:5,scene:6,zBuffer:7,shadowMap:8},cur0=g.getParameter(g.CURRENT_PROGRAM),make=(v,f)=>{const p=link(v,f),a={p};g.useProgram(p);for(const k of ['screen','model','studio','lights','state','uvOn','quality','mode','size','zk','kindM','knock','puff[0]','grain','design','scene','zBuffer','shadowMap','shadowRot','lpLZ'])a[k]=g.getUniformLocation(p,k);for(const k in UN)if(a[k])g.uniform1i(a[k],UN[k]);return a};
 const main=make(VS,FS),shp=make(VS,'#version 300 es\nprecision highp float;void main(){}'),atom=make(VS2,FS2);g.useProgram(cur0);
 /* 쓰던 상태를 기억했다가 돌려놓음 */
 const T2=g.TEXTURE_2D,T3=g.TEXTURE_3D,save=()=>{const at=g.getParameter(g.ACTIVE_TEXTURE),b=[];for(let u=4;u<9;u++){g.activeTexture(g.TEXTURE0+u);b.push([u,g.getParameter(g.TEXTURE_BINDING_2D),g.getParameter(g.TEXTURE_BINDING_3D)])}
  return {at,b,p:g.getParameter(g.CURRENT_PROGRAM),fb:g.getParameter(g.FRAMEBUFFER_BINDING),vp:g.getParameter(g.VIEWPORT),cc:g.getParameter(g.COLOR_CLEAR_VALUE),cm:g.getParameter(g.CULL_FACE_MODE),sc:g.isEnabled(g.SCISSOR_TEST),cu:g.isEnabled(g.CULL_FACE),bl:g.isEnabled(g.BLEND),dt:g.isEnabled(g.DEPTH_TEST),df:g.getParameter(g.DEPTH_FUNC),ab:g.getParameter(g.ARRAY_BUFFER_BINDING)}};
 const en=(k,v)=>v?g.enable(k):g.disable(k),rest=s=>{g.bindFramebuffer(g.FRAMEBUFFER,s.fb);g.bindVertexArray(null);for(const [u,a,b] of s.b){g.activeTexture(g.TEXTURE0+u);g.bindTexture(T2,a);g.bindTexture(T3,b)}g.activeTexture(s.at);g.viewport(...s.vp);g.clearColor(...s.cc);g.cullFace(s.cm);en(g.SCISSOR_TEST,s.sc);en(g.CULL_FACE,s.cu);en(g.BLEND,s.bl);en(g.DEPTH_TEST,s.dt);g.depthFunc(s.df);g.bindBuffer(g.ARRAY_BUFFER,s.ab);g.useProgram(s.p)};
 const tex=(u,t,f)=>{g.activeTexture(g.TEXTURE0+u);const q=g.createTexture();g.bindTexture(t,q);g.texParameteri(t,g.TEXTURE_MIN_FILTER,f);g.texParameteri(t,g.TEXTURE_MAG_FILTER,f);if(t===T2){g.texParameteri(t,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(t,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE)}return q};
 const s0=save(),pi=[[g.UNPACK_ALIGNMENT,1],[g.UNPACK_FLIP_Y_WEBGL,false],[g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false]].map(([k,v])=>{const o=g.getParameter(k);g.pixelStorei(k,v);return [k,o]});
 const mesh=geometry(),RG=mesh.ranges,N=mesh.data.length/13,vao=g.createVertexArray(),ev=g.createVertexArray();g.bindVertexArray(vao);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,mesh.data,g.STATIC_DRAW);for(let j=0;j<5;j++){g.enableVertexAttribArray(j);g.vertexAttribPointer(j,j===4?1:3,g.FLOAT,false,52,12*j)}mesh.data=null;
 const grain=tex(4,T3,g.LINEAR);g.texImage3D(T3,0,g.R8,64,64,64,0,g.RED,g.UNSIGNED_BYTE,randomField());
 const design=tex(5,T2,g.LINEAR);{const c=document.createElement('canvas');c.width=c.height=512;const z=c.getContext('2d');z.fillStyle='#fff';z.textAlign='center';z.font='275px Georgia, "Times New Roman", serif';z.fillText('I',221,323);z.font='102px Georgia,serif';z.fillText('2',294,348);z.font='500 35px Arial,sans-serif';z.fillText('I O D I N E',256,414);z.lineWidth=3;z.strokeStyle='white';z.beginPath();z.arc(256,256,229,0,Math.PI*2);z.stroke();g.texImage2D(T2,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,c);g.generateMipmap(T2);g.texParameteri(T2,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR)}
 const shT=tex(8,T2,g.LINEAR);g.texImage2D(T2,0,g.DEPTH_COMPONENT24,1024,1024,0,g.DEPTH_COMPONENT,g.UNSIGNED_INT,null);g.texParameteri(T2,g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE);g.texParameteri(T2,g.TEXTURE_COMPARE_FUNC,g.LEQUAL);
 const shF=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,shF);g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,T2,shT,0);g.drawBuffers([g.NONE]);g.readBuffer(g.NONE);if(g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE)throw Error('depth buffer');
 /* 병 속을 먼저 그려 두는 그림: 화면용과 돋보기용을 따로 둠 */
 const RT=[0,1].map(()=>{const c=tex(6,T2,g.LINEAR),z=tex(7,T2,g.NEAREST),f=g.createFramebuffer();return {c,z,f,w:0,h:0}});
 const target=(q,w,h)=>{const r=RT[q];if(r.w!==w||r.h!==h){g.activeTexture(g.TEXTURE6);g.bindTexture(T2,r.c);g.texImage2D(T2,0,g.RGBA8,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null);g.activeTexture(g.TEXTURE7);g.bindTexture(T2,r.z);g.texImage2D(T2,0,g.DEPTH_COMPONENT24,w,h,0,g.DEPTH_COMPONENT,g.UNSIGNED_INT,null);g.bindFramebuffer(g.FRAMEBUFFER,r.f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,T2,r.c,0);g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,T2,r.z,0);r.w=w;r.h=h}return r};
 pi.forEach(([k,o])=>g.pixelStorei(k,o));rest(s0);
 let shK='',line=null;
 const wireBuf=()=>{if(line)return;line={};g.bindVertexArray(vao);const b=g.createBuffer(),a=new Uint32Array(N*2);for(let k=0;k<N;k+=3){const j=k*2;a[j]=k;a[j+1]=a[j+2]=k+1;a[j+3]=a[j+4]=k+2;a[j+5]=k}g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,b);g.bufferData(g.ELEMENT_ARRAY_BUFFER,a,g.STATIC_DRAW)};
 return {draw(o){const s=window.LP_IOS||S0,M=o.R,id=o.id,thumb=!o.lz&&o.W<500,Q=o.lz||thumb?[0,0]:window.LP_LBQ||[0,0],y0=(thumb&&!o.ph?0:o.ph?.25:.19)*o.asp[1],K=o.zoom*2/[2.30,2.02,2.36][id],sv=save(),vp=sv.vp,w=vp[2],h=vp[3];
  const scr=[K*o.asp[0],K*o.asp[1],Q[0]*o.asp[0],y0+Q[1]*o.asp[1]],pr=o.preset||0;if(!o.lz&&!thumb&&!id)last={M:Array.from(M),s:scr};
  try{
   g.disable(g.BLEND);g.enable(g.DEPTH_TEST);g.depthFunc(g.LESS);g.clearColor(0,0,0,0);
   const put=(u,t,q)=>{g.activeTexture(g.TEXTURE0+u);g.bindTexture(t,q)};put(4,T3,grain);put(5,T2,design);
   const com=u=>{g.useProgram(u.p);g.uniformMatrix3fv(u.model,false,M);g.uniformMatrix3fv(u.studio,false,Y(o.angle-110));g.uniform4fv(u.screen,scr);g.uniform4f(u.state,s.v,s.w,s.t,s.pow||1);g.uniform1i(u.lights,pr);g.uniform1i(u.uvOn,o.uv?1:0)};
   const full=k=>{com(atom);g.bindVertexArray(ev);g.disable(g.CULL_FACE);g.disable(g.DEPTH_TEST);g.uniform1i(atom.kindM,k);g.drawArrays(g.TRIANGLES,0,3);g.enable(g.DEPTH_TEST);g.bindVertexArray(vao)};
   if(id===2){if(o.wire){full(s.rods?4:3);return}if(pr===3){full(2);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA)}full(s.rods?1:0);return}
   /* 그림자: 각도나 조명이 바뀔 때만 다시 */
   const sm=mul(X(53),mul(Y(141-o.angle),M)),key=[id,id?0:Math.round(s.v*30),...sm].join('/');
   if(!o.wire&&key!==shK){shK=key;put(8,T2,null);g.bindFramebuffer(g.FRAMEBUFFER,shF);g.disable(g.SCISSOR_TEST);g.viewport(0,0,1024,1024);g.useProgram(shp.p);if(shp.lpLZ)g.uniform4f(shp.lpLZ,1,1,0,0);g.clear(g.DEPTH_BUFFER_BIT);g.enable(g.CULL_FACE);g.cullFace(g.BACK);g.bindVertexArray(vao);g.uniform1i(shp.mode,4);g.uniform1f(shp.knock,0);g.uniformMatrix3fv(shp.shadowRot,false,sm);g.uniform4f(shp.state,s.v,0,0,0);g.drawArrays(g.TRIANGLES,...RG[id?'specimen':'bed']);g.bindFramebuffer(g.FRAMEBUFFER,sv.fb);g.viewport(...vp);if(sv.sc)g.enable(g.SCISSOR_TEST)}
   put(8,T2,shT);
   const LZ=g._lz||[1,1,0,0],D=(n,m)=>{g.uniform1i(main.mode,m);g.drawArrays(g.TRIANGLES,...RG[n])},ready=()=>{com(main);g.bindVertexArray(vao);g.enable(g.CULL_FACE);g.uniformMatrix3fv(main.shadowRot,false,sm);g.uniform2f(main.size,w,h);g.uniform2f(main.zk,LZ[0],LZ[1]);g.uniform1f(main.quality,o.lz?28:(window.LP_MXC||{}).iodine<900?14:22);g.uniform1f(main.knock,id?0:s.kn||0);g.uniform4fv(main['puff[0]'],s.pf||NP)};
   if(o.wire){wireBuf();const L=n=>{g.uniform1i(main.mode,5);g.cullFace(g.BACK);g.enable(g.POLYGON_OFFSET_FILL);g.polygonOffset(1.5,2);g.drawArrays(g.TRIANGLES,...RG[n]);g.disable(g.POLYGON_OFFSET_FILL);g.uniform1i(main.mode,6);g.depthFunc(g.LEQUAL);g.drawElements(g.LINES,RG[n][1]*2,g.UNSIGNED_INT,RG[n][0]*8);g.depthFunc(g.LESS)};ready();if(id===1){L('specimen');return}L('bed');if(s.w>.002)L('wall');L('cap');g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);g.uniform1i(main.mode,7);g.drawArrays(g.TRIANGLES,...RG.glass);g.depthMask(true);return}
   if(pr===3){full(2);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA)}
   if(id===1){ready();g.cullFace(g.BACK);D('specimen',0);return}
   const r=target(o.lz?1:0,w,h);put(6,T2,null);put(7,T2,null);g.bindFramebuffer(g.FRAMEBUFFER,r.f);g.disable(g.BLEND);g.viewport(0,0,w,h);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);ready();g.cullFace(g.BACK);D('bed',0);if(s.w>.002)D('wall',0);if(M[5]<.02)D('cap',3);/* 아래에서 보면 유리 너머로 뚜껑이 보여야 함 */
   g.bindFramebuffer(g.FRAMEBUFFER,sv.fb);g.viewport(...vp);put(6,T2,r.c);put(7,T2,r.z);if(pr===3)g.enable(g.BLEND);D('glass',2);D('cap',3);
  }finally{rest(sv)}}}};
})();
