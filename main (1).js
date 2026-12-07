import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {SMAAPass} from 'three/addons/postprocessing/SMAAPass.js';
THREE.ColorManagement.enabled=false;
(()=>{
const $=id=>document.getElementById(id),T=THREE;
const hash=(x,y)=>{const h=Math.sin(x*127.1+y*311.7)*43758.5453;return h-Math.floor(h)};
const vn=(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),a=hash(xi,yi),b=hash(xi+1,yi),c=hash(xi,yi+1),d=hash(xi+1,yi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
const fbm=(x,y)=>vn(x,y)*.55+vn(x*2.1,y*2.1)*.28+vn(x*4.3,y*4.3)*.17;
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
let SD=1337;const rnd=(a,b)=>{SD=(SD+0x6D2B79F5)|0;let t=Math.imul(SD^SD>>>15,1|SD);t=t+Math.imul(t^t>>>7,61|t)^t;return a+(((t^t>>>14)>>>0)/4294967296)*(b-a)};
const S=700,HALF=S/2,WY=-6;
const bv=(x,z)=>fbm(x*.0035+7,z*.0035+3);
const bid=(x,z)=>{const b=bv(x,z);return b<.4?0:b<.52?1:b<.62?2:3};
const BN=['Luminous Forest','Crystal Expanse','Fungal Basin','Crimson Highlands'];
const H=(x,z)=>{let h=(fbm(x*.01,z*.01)-.5)*34+Math.max(0,bv(x,z)-.58)*170;const r=Math.abs(fbm(x*.006+50,z*.006)-.5);return h-Math.max(0,.07-r)*260};

const R=new T.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.setSize(innerWidth,innerHeight);
R.toneMapping=T.ACESFilmicToneMapping;R.outputColorSpace=T.SRGBColorSpace;R.shadowMap.enabled=true;document.body.prepend(R.domElement);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(70,innerWidth/innerHeight,.2,3000);cam.rotation.order='YXZ';scene.add(cam);
scene.fog=new T.FogExp2(0x6fa3a8,.007);
const hemi=new T.HemisphereLight(0xbfffe8,0x3a2050,.6),sun=new T.DirectionalLight(0xe8ffb0,1);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.4;R.shadowMap.type=T.PCFSoftShadowMap;const sc_=sun.shadow.camera;sc_.left=sc_.bottom=-80;sc_.right=sc_.top=80;sc_.far=400;
scene.add(hemi,sun,sun.target);
{const es=new T.Scene();es.add(new T.Mesh(new T.SphereGeometry(50,16,8),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 vP;void main(){float h=normalize(vP).y;gl_FragColor=vec4(mix(vec3(.03,.025,.05),vec3(.12,.22,.26),smoothstep(-.3,.8,h)),1.);}'})));const pm=new T.PMREMGenerator(R);pm.dispose()}
let comp=null,fx=null,bloom=null,fxOn=true;
try{const hf=R.extensions.has('EXT_color_buffer_float'),pr=R.getPixelRatio(),rt=new T.WebGLRenderTarget(innerWidth*pr,innerHeight*pr,{type:hf?T.HalfFloatType:T.UnsignedByteType,format:T.RGBAFormat,minFilter:T.LinearFilter,magFilter:T.LinearFilter,samples:4});
comp=new EffectComposer(R,rt);comp.addPass(new RenderPass(scene,cam));try{comp.addPass(new GTAOPass(scene,cam,innerWidth,innerHeight))}catch(e){}bloom=new UnrealBloomPass(new T.Vector2(innerWidth,innerHeight),.5,.6,1.1);comp.addPass(bloom);
fx=new ShaderPass({uniforms:{tDiffuse:{value:null},sun:{value:new T.Vector2(.5,.5)},sv:{value:0},ex:{value:1},time:{value:0},mb:{value:0},sto:{value:0}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform sampler2D tDiffuse;uniform vec2 sun;uniform float sv,ex,time,mb,sto;varying vec2 vUv;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 uv=vUv,d=uv-.5;float r=dot(d,d);vec2 ca=d*r*.012;
vec3 c=vec3(texture2D(tDiffuse,uv+ca).r,texture2D(tDiffuse,uv).g,texture2D(tDiffuse,uv-ca).b);
if(mb>.001){vec3 m=vec3(0.);for(int i=0;i<6;i++)m+=texture2D(tDiffuse,uv-d*mb*float(i)).rgb;c=mix(c,m/6.,.7);}
if(sv>.01){vec2 dir=(sun-uv)/24.,p=uv;vec3 g=vec3(0.);float w=1.;for(int i=0;i<24;i++){p+=dir;vec3 s=texture2D(tDiffuse,p).rgb;g+=s*max(0.,dot(s,vec3(.33))-1.2)*w;w*=.94;}c+=g*sv*.006*vec3(1.,.95,.7);}
c=mix(c,vec3(dot(c,vec3(.33))),sto*.25);c*=ex;c=aces(c);c=pow(c,vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.4);c*=1.-r*(.75+sto*.5);c+=(hs(uv*1000.+time)-.5)*.022;gl_FragColor=vec4(c,1.);}`});
comp.addPass(fx);try{comp.addPass(new SMAAPass(innerWidth,innerHeight))}catch(e){}R.toneMapping=T.NoToneMapping}catch(e){comp=null}

/* terrain */
const tg=new T.PlaneGeometry(S,S,200,200);tg.rotateX(-Math.PI/2);
const pos=tg.attributes.position,col=new Float32Array(pos.count*3),pal=[0x0e2f2c,0x4a6483,0x2c1844,0x5a1a18].map(h=>new T.Color(h));
for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i),y=H(x,z);pos.setY(i,y);const b=bv(x,z);
 const c=pal[0].clone().lerp(pal[1],ss(.36,.44,b)).lerp(pal[2],ss(.48,.56,b)).lerp(pal[3],ss(.58,.66,b));
 c.multiplyScalar((.7+.6*vn(x*.08,z*.08))*(y<WY?.5:1)*(1+Math.max(0,y-45)*.004));col.set([c.r,c.g,c.b],i*3)}
tg.setAttribute('color',new T.BufferAttribute(col,3));tg.computeVertexNormals();
const terrain=new T.Mesh(tg,new T.MeshStandardMaterial({vertexColors:true,roughness:.92}));terrain.receiveShadow=true;scene.add(terrain);
terrain.material.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 wp;').replace('#include <begin_vertex>','#include <begin_vertex>\nwp=(modelMatrix*vec4(position,1.)).xyz;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 wp;float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}').replace('#include <color_fragment>','#include <color_fragment>\nfloat n=vn2(wp.xz*.7)*.5+vn2(wp.xz*3.1)*.3+vn2(wp.xz*11.)*.2;diffuseColor.rgb*=.55+.9*n;')};
const glows=[];
const WT={value:0},WW={value:0};const gm=(c,e,i,op,sw=0)=>{const m=new T.MeshStandardMaterial({color:c,emissive:e,emissiveIntensity:i,roughness:.4,side:T.DoubleSide,transparent:!!op,opacity:op||1,flatShading:true});m.userData.b=i;glows.push(m);if(sw)m.onBeforeCompile=s=>{s.uniforms.uT=WT;s.uniforms.uW=WW;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT,uW;').replace('#include <begin_vertex>','#include <begin_vertex>\nfloat k=.18*(1.+uW*3.);transformed.x+=sin(uT*1.3+position.y*.6+modelMatrix[3].x*.1)*k;transformed.z+=cos(uT*1.1+position.x*.4+modelMatrix[3].z*.1)*k;')};return m};
const water=new T.Mesh(new T.PlaneGeometry(S,S),gm(0x0a4a58,0x18d8e8,.55,.72));water.material.roughness=.08;water.material.metalness=.25;water.rotation.x=-Math.PI/2;water.position.y=WY;scene.add(water);
const M={bark:new T.MeshStandardMaterial({color:0x2a2238,roughness:.95}),stone:new T.MeshStandardMaterial({color:0x4a4660,roughness:.8,flatShading:true}),
 teal:gm(0x1a6b66,0x2cffd0,1,.92,1),lime:gm(0x405a10,0xc8ff3a,2,0,1),pink:gm(0x7a1f55,0xff3fa4,1.1,0,1),cyan:gm(0x9fe8ff,0x38c8ff,.9,.85),vio:gm(0xb08cff,0x8a4aff,.9,.85),
 ember:gm(0x4a1410,0xff4a1a,.5),amber:gm(0x5a3a08,0xffb030,1.6),cream:new T.MeshStandardMaterial({color:0x8a7aa0,roughness:.8})};

/* world content */
const scan=[],pick=[],floaters=[],moths=[],drifters=[],stalkers=[];let UID=0;const blooms=[],habs=[];let rover=null;
const sc=(o,name,desc)=>{o.userData.scan={name,desc};scan.push(o);return o};
const mesh=(g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);return o};
function spawn(n,id,fn,lo=-4,hi=300){let c=0,t=0;while(c<n&&t<n*40){t++;const x=rnd(-HALF+12,HALF-12),z=rnd(-HALF+12,HALF-12);if(id>=0&&bid(x,z)!==id)continue;const y=H(x,z);if(y<lo||y>hi)continue;const o=fn();o.position.set(x,y,z);o.rotation.y=rnd(0,6.28);scene.add(o);c++}}
const tree=()=>{const g=new T.Group(),h=rnd(18,38),r=rnd(.9,1.6),cr=rnd(8,15);
 const t=mesh(new T.CylinderGeometry(r*.6,r*1.5,h,7),M.bark,0,h/2);t.castShadow=true;g.add(t);
 const cap=mesh(new T.SphereGeometry(cr,14,6,0,6.283,0,1.45),M.teal,0,h);cap.scale.y=.38;g.add(cap);
 for(let i=0;i<9;i++){const a=i/9*6.283+rnd(0,.5),d=rnd(.3,.9)*cr,l=rnd(3,9),x=Math.cos(a)*d,z=Math.sin(a)*d;g.add(mesh(new T.CylinderGeometry(.05,.05,l,4),M.teal,x,h-l/2-1,z),mesh(new T.SphereGeometry(.5,8,6),M.lime,x,h-l-1,z))}
 return sc(g,'Veilcanopy','A tree-like colony that grows its crown first and its trunk later. The canopy lights up after dark to attract drifters, which carry its spores.')};
const crystal=()=>{const g=new T.Group(),m=rnd(0,1)<.7?M.cyan:M.vio;for(let i=0,n=rnd(3,7);i<n;i++){const c=mesh(new T.ConeGeometry(rnd(.8,2.2),rnd(5,22),5),m,rnd(-3,3),0,rnd(-3,3));c.position.y=c.geometry.parameters.height/2-1;c.rotation.set(rnd(-.3,.3),0,rnd(-.3,.3));g.add(c)}
 return sc(g,'Chorus crystal','Resonant mineral that hums when wind crosses it. The light inside pulses in slow, regular intervals that do not look natural.')};
const shroom=()=>{const g=new T.Group(),h=rnd(6,20),r=rnd(4,11);g.add(mesh(new T.CylinderGeometry(.7,1.3,h,8),M.cream,0,h/2));
 g.add(mesh(new T.SphereGeometry(r,16,8,0,6.283,0,1.57),M.pink,0,h));for(let i=0;i<7;i++){const a=rnd(0,6.28),d=rnd(.2,.8)*r;g.add(mesh(new T.SphereGeometry(.4,6,5),M.lime,Math.cos(a)*d,h+Math.sqrt(Math.max(0,r*r-d*d))*.95,Math.sin(a)*d))}
 return sc(g,'Gloomcap','A fungus that digests light-starved soil from the top down. Its cap is a lure and a solar collector.')};
const spire=()=>{const g=new T.Group(),h=rnd(14,40);g.add(mesh(new T.ConeGeometry(2.4,h,6),M.ember,0,h/2),mesh(new T.ConeGeometry(1,h*1.4,5),M.stone,3,h*.7,1),mesh(new T.SphereGeometry(.9,8,6),M.amber,0,h+.5));
 g.userData.id=UID++;g.userData.ore=1;return sc(g,'Emberblade','Mineral-fleshed growth fed by heat from below. The glowing tip acts as a radiator rather than a lure.')};
const floater=()=>{const g=new T.Group(),r=rnd(4,11),ro=mesh(new T.IcosahedronGeometry(r,1),M.stone);ro.scale.y=.6;ro.castShadow=true;g.add(ro,mesh(new T.ConeGeometry(r*.5,r*1.4,6),M.stone,0,-r*.9,0));
 g.children[1].rotation.x=Math.PI;for(let i=0;i<4;i++)g.add(mesh(new T.SphereGeometry(.7,7,5),M.lime,rnd(-r,r)*.6,r*.6,rnd(-r,r)*.6));
 g.userData.by=rnd(30,70);floaters.push(g);return sc(g,'Tethered rock','A stone that hovers. Something in its core pushes against the planet and has done so for far longer than the forests have grown.')};
const pod=(k)=>{const o=mesh(new T.SphereGeometry(k?.5:.7,8,6),k?M.cyan:M.lime);o.userData.k=k;o.userData.id=UID++;if(k===2){o.material=M.vio;o.visible=false;blooms.push(o)}pick.push(o);return sc(o,['Lumen spore pod','Resonant shard','Moonbloom'][k],['An edible seed pod. Mildly bitter, rich in sugars.','A loose crystal sliver. Used in most fabrications.','A flower that opens only in darkness. Its nectar is a rare organic compound.'][k])};
spawn(110,0,tree,-3);spawn(40,0,()=>pod(0),-3);spawn(30,0,()=>pod(2),-3);spawn(14,2,()=>pod(2),-3);spawn(40,1,()=>pod(1),-3);spawn(110,1,crystal,-3);spawn(70,2,shroom,-3);spawn(35,2,()=>pod(0),-3);spawn(90,3,spire,-3);
for(let i=0;i<34;i++)spawn(1,-1,floater,-20);
const lore=['Glyph-wall: "We did not build on the Slow Garden. We asked it, and it agreed to let us stay."','Glyph-wall: "The signal is not a call. It is the planet counting something down."','Glyph-wall: "The builders left their tools in the stone. The stone kept them warm."','Obelisk log: "Three of us went toward the light. The garden grew a path for them."'];
for(let i=0;i<6;i++)spawn(1,-1,()=>{const g=new T.Group();for(let k=0;k<7;k++){const a=k/7*6.283,s=mesh(new T.BoxGeometry(2.5,rnd(7,12),.9),M.stone,Math.cos(a)*11,5,Math.sin(a)*11);s.rotation.set(rnd(-.1,.1),-a,rnd(-.1,.1));s.castShadow=true;g.add(s,mesh(new T.BoxGeometry(.3,5,.1),M.amber,Math.cos(a)*10.5,5.5,Math.sin(a)*10.5).rotateY(-a))}
 g.add(mesh(new T.BoxGeometry(2,18,2),M.amber,0,9,0));return sc(g,'Builder ring',lore[i%4])},0,30);
const beaconPos=new T.Vector3(210,0,-230);{const g=new T.Group();g.add(mesh(new T.CylinderGeometry(3,3,500,12,1,true),new T.MeshBasicMaterial({color:0xffb030,transparent:true,opacity:.35,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}),0,250),mesh(new T.CylinderGeometry(4,9,30,6),M.stone,0,15),mesh(new T.OctahedronGeometry(5),M.amber,0,38));
 beaconPos.y=H(beaconPos.x,beaconPos.z);g.position.copy(beaconPos);scene.add(sc(g,'Unknown signal source','The beam is aimed at nothing in the sky. Scanning it returns a countdown that is not yet at zero.'))}

/* creatures */
const V=(x,y,z)=>new T.Vector3(x,y,z),UPV=V(0,1,0),_a=V(),_b=V(),_n=V(),_f=V();
const wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
const sm=(g,m,x,y,z,a=1,b=1,c=1)=>{const o=mesh(g,m,x,y,z);o.scale.set(a,b,c);return o};
function seg(m,a,b){_a.subVectors(b,a);const l=_a.length()||1e-3;m.position.copy(a).addScaledVector(_a,.5);m.scale.y=l;m.quaternion.setFromUnitVectors(UPV,_a.divideScalar(l))}
const CH=new T.MeshStandardMaterial({color:0x1b1626,roughness:.32,metalness:.45}),CH2=new T.MeshStandardMaterial({color:0x2e2240,roughness:.45,metalness:.3}),EYE=new T.MeshStandardMaterial({color:0x300010,emissive:0xff2a80,emissiveIntensity:2.5});
const BELL=new T.MeshStandardMaterial({color:0xd070b0,emissive:0xff3fa4,emissiveIntensity:.5,transparent:true,opacity:.5,roughness:.15,side:T.DoubleSide,depthWrite:false});BELL.userData.b=.5;glows.push(BELL);
const L1=2.2,L2=2.7,ROWZ=[.9,.1,-.8];
const stalker=()=>{const g=new T.Group(),body=new T.Group();g.rotation.order='YXZ';g.add(body);g.body=body;
 body.add(sm(new T.SphereGeometry(1,16,12),CH,0,2.3,.2,1.1,.85,1.5));
 const abd=sm(new T.SphereGeometry(1,16,12),CH2,0,2.4,-2.2,1.3,1.05,2.2);body.add(abd);g.abd=abd;
 for(let i=0;i<8;i++){const sp=sm(new T.ConeGeometry(.16,.7,5),CH,0,3.1-i*.03,1.2-i*.62);sp.rotation.x=-.35;body.add(sp)}
 const head=new T.Group();head.position.set(0,2.35,1.7);body.add(head);g.head=head;
 head.add(sm(new T.SphereGeometry(.8,14,10),CH,0,0,.1,.9,.75,1.15),mesh(new T.ConeGeometry(.35,.9,8).rotateX(Math.PI/2),CH2,0,-.15,1));
 for(const s of[-1,1])head.add(sm(new T.SphereGeometry(.17,8,6),EYE,s*.55,.2,.65),sm(new T.SphereGeometry(.1,8,6),EYE,s*.35,.45,.75));
 g.mand=[-1,1].map(s=>{const m=mesh(new T.ConeGeometry(.12,.9,6).rotateX(Math.PI/2),CH2,s*.3,-.4,1.15);m.userData.s=s;head.add(m);return m});
 g.legs=[];for(let i=0;i<6;i++){const side=i%2?1:-1,row=i>>1,u=new T.Mesh(new T.CylinderGeometry(.16,.1,1,7),CH),l=new T.Mesh(new T.CylinderGeometry(.1,.03,1,6),CH2),k=new T.Mesh(new T.SphereGeometry(.2,8,6),CH);g.add(u,l,k);g.legs.push({side,row,h:V(side*.85,1.7,ROWZ[row]),u,l,k,kn:V(),ft:V(),ph:((i%2)+(row%2))%2*Math.PI})}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true});const h=rnd(0,6.28);g.userData={h,yaw:h,ph:rnd(0,6),alert:0,pitch:0};
 sc(g,'Hollow stalker','A six-legged ambush hunter. It rests motionless by day, breathing slowly. At night, or in storms, it tracks the vibration of footsteps and opens its jaws as it closes in.');return g};
function stalkTick(s,dt,df){const u=s.userData,dx=P.x-s.position.x,dz=P.z-s.position.z,dist=Math.hypot(dx,dz),act=df<.3||W.v>.4;let spd=1.4,rest=false;
 if(started&&dist<(act?60:14)&&!nearHab(s.position)){u.h=Math.atan2(dz,dx);spd=act?9:5;u.alert=Math.min(1,u.alert+dt*2.5)}else{u.alert=Math.max(0,u.alert-dt*.7);u.h+=Math.sin(tt*.3+s.id)*dt*.5;if(!act&&Math.sin(tt*.05+s.id)>.2){spd=0;rest=true}}
 u.yaw+=wrapA(u.h-u.yaw)*Math.min(1,dt*3);
 const nx=s.position.x+Math.cos(u.yaw)*spd*dt,nz=s.position.z+Math.sin(u.yaw)*spd*dt;
 if(H(nx,nz)<WY-.5||Math.abs(nx)>HALF-15||Math.abs(nz)>HALF-15)u.h+=Math.PI*.5;else{s.position.x=nx;s.position.z=nz}
 s.position.y=H(s.position.x,s.position.z);s.rotation.y=-u.yaw+Math.PI/2;
 const hf=H(s.position.x+Math.cos(u.yaw)*2,s.position.z+Math.sin(u.yaw)*2),hb=H(s.position.x-Math.cos(u.yaw)*2,s.position.z-Math.sin(u.yaw)*2);u.pitch+=(-Math.atan2(hf-hb,4)-u.pitch)*Math.min(1,dt*4);s.rotation.x=u.pitch;
 const mv=Math.min(1,spd/6);u.ph+=dt*spd*1.15;
 for(const l of s.legs){const p=u.ph+l.ph;_f.set(l.side*2.3,Math.max(0,Math.cos(p))*.9*mv,ROWZ[l.row]+Math.sin(p)*1.15*mv);
  _n.subVectors(_f,l.h);const len=Math.min(_n.length(),L1+L2-.02);_n.normalize();const a=(L1*L1-L2*L2+len*len)/(2*len),hh=Math.sqrt(Math.max(0,L1*L1-a*a));
  _b.copy(UPV).addScaledVector(_n,-UPV.dot(_n)).normalize();l.kn.copy(l.h).addScaledVector(_n,a).addScaledVector(_b,hh);l.ft.copy(l.h).addScaledVector(_n,len);
  seg(l.u,l.h,l.kn);seg(l.l,l.kn,l.ft);l.k.position.copy(l.kn)}
 s.body.position.y=Math.abs(Math.sin(u.ph*2))*.1*mv-(rest?.25:0);s.abd.scale.y=1.05+Math.sin(tt*1.6+s.id)*.04;
 const rel=wrapA(Math.atan2(dx,dz)-s.rotation.y);s.head.rotation.y+=(Math.max(-.9,Math.min(.9,rel))*u.alert-s.head.rotation.y)*Math.min(1,dt*6);s.head.rotation.x+=((rest?.35:0)-s.head.rotation.x)*Math.min(1,dt*3);
 for(const m of s.mand)m.rotation.y=m.userData.s*(.1+.4*u.alert*(.5+.5*Math.sin(tt*9)));
 return dist}
const drifter=()=>{const g=new T.Group(),pts=[];for(let i=0;i<=16;i++){const a=i/16*Math.PI/2;pts.push(new T.Vector2(3.2*Math.cos(a)**.9,2.6*Math.sin(a)**1.2))}
 const bell=new T.Mesh(new T.LatheGeometry(pts,28),BELL);g.add(bell);g.bell=bell;
 g.add(sm(new T.TorusGeometry(1.4,.12,8,24),M.amber,0,.9,0).rotateX(Math.PI/2),sm(new T.SphereGeometry(.55,12,8),M.amber,0,1.3,0));
 g.fil=[];for(let i=0;i<16;i++){const n=11,geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));const ln=new T.Line(geo,new T.LineBasicMaterial({color:0xff8ac8,transparent:true,opacity:.7}));ln.raycast=()=>{};ln.frustumCulled=false;g.add(ln);g.fil.push({ln,n,a:i/16*6.283,ph:rnd(0,6)})}
 g.arms=[];for(let i=0;i<4;i++){const segs=[];for(let j=0;j<6;j++){const s=new T.Mesh(new T.CylinderGeometry(.11-j*.01,.1-j*.012,1,6),BELL);g.add(s);segs.push(s)}g.arms.push({segs,p:Array.from({length:7},()=>V(0,0,0)),a:i/4*6.283+.4,ph:rnd(0,6)})}
 g.userData={h:rnd(0,6.28),ph:rnd(0,6)};sc(g,'Tidal drifter','A gas-bag grazer the size of a house. It pulses to rise, trails stinging filaments to catch spores, and drifts toward anything unfamiliar out of curiosity. It is not aggressive.');return g};
function driftTick(d,dt){const u=d.userData,cx=P.x-d.position.x,cz=P.z-d.position.z,cd=Math.hypot(cx,cz);if(started&&cd<60&&cd>14)u.h=Math.atan2(cz,cx);
 u.h+=Math.sin(tt*.1+u.ph)*dt*.4;const nx=d.position.x+Math.cos(u.h)*2.5*dt,nz=d.position.z+Math.sin(u.h)*2.5*dt;if(Math.abs(nx)>HALF-20||Math.abs(nz)>HALF-20)u.h+=Math.PI*dt;else{d.position.x=nx;d.position.z=nz}
 const s=tt*1.1+u.ph,j=Math.sin(s);d.position.y=H(d.position.x,d.position.z)+12+j*.9;d.rotation.y+=wrapA(-u.h+Math.PI/2-d.rotation.y)*Math.min(1,dt*1.5);d.rotation.z=Math.sin(tt*.4+u.ph)*.06;
 d.bell.scale.set(1-.1*j,1+.16*j,1-.1*j);
 for(const f of d.fil){const at=f.ln.geometry.attributes.position;for(let k=0;k<f.n;k++){const amp=.12*k;at.setXYZ(k,Math.cos(f.a)*3*(1-k*.05)+Math.sin(tt*1.4-k*.5+f.ph)*amp,-k*.75-j*.15*k*.1,Math.sin(f.a)*3*(1-k*.05)+Math.cos(tt*1.2-k*.45+f.ph)*amp)}at.needsUpdate=true}
 for(const a of d.arms){for(let k=0;k<7;k++){const amp=.2*k;a.p[k].set(Math.cos(a.a)*.7+Math.sin(tt*1.1-k*.6+a.ph)*amp,-k*.9-j*.1*k,Math.sin(a.a)*.7+Math.cos(tt*.9-k*.55+a.ph)*amp)}for(let k=0;k<6;k++)seg(a.segs[k],a.p[k],a.p[k+1])}}
const wingTex=()=>{const c=document.createElement('canvas');c.width=128;c.height=96;const x=c.getContext('2d'),g=x.createRadialGradient(20,48,5,70,48,90);g.addColorStop(0,'rgba(255,190,90,.95)');g.addColorStop(.6,'rgba(255,120,40,.55)');g.addColorStop(1,'rgba(160,40,90,.15)');x.fillStyle=g;x.fillRect(0,0,128,96);x.strokeStyle='rgba(60,10,20,.7)';x.lineWidth=1.4;for(let i=0;i<9;i++){x.beginPath();x.moveTo(0,48);x.quadraticCurveTo(50,48+(i-4)*9,128,48+(i-4)*14);x.stroke()}x.fillStyle='rgba(255,250,200,.85)';x.beginPath();x.arc(88,34,7,0,6.28);x.fill();return new T.CanvasTexture(c)};
const WTXR=wingTex(),WM=new T.MeshStandardMaterial({map:WTXR,emissive:0xff8a30,emissiveMap:WTXR,emissiveIntensity:.5,transparent:true,side:T.DoubleSide,depthWrite:false,roughness:.5});WM.userData.b=.5;glows.push(WM);
const wingG=(()=>{const s=new T.Shape();s.moveTo(0,.5);s.bezierCurveTo(.3,1.05,.9,1,1,.6);s.bezierCurveTo(1,.3,.6,-.05,.25,.1);s.bezierCurveTo(.1,.2,.05,.4,0,.5);const g=new T.ShapeGeometry(s,12);g.translate(0,-.5,0);return g})();
const moth=()=>{const g=new T.Group();g.add(sm(new T.SphereGeometry(.16,8,6),CH,0,0,.1,1,1,1.4),sm(new T.SphereGeometry(.12,8,6),CH2,0,-.02,-.35,1,1,2),sm(new T.SphereGeometry(.1,8,6),CH,0,.02,.35));
 g.wings=[];for(const s of[-1,1])for(const h of[0,1]){const piv=new T.Group(),w=new T.Mesh(wingG,WM);piv.position.set(0,.05,h?-.15:.12);w.scale.set(s*(h?.9:1.5),h?.8:1,1);w.rotation.x=Math.PI/2;piv.add(w);g.add(piv);g.wings.push({piv,s,h})}
 const x=rnd(-250,250),z=rnd(-250,250);g.userData={cx:x,cz:z,a:rnd(0,6),r:rnd(5,14)};sc(g,'Glass moth','A flier that navigates by the glow of plants. Its translucent wings are veined like leaves and hold the colour of the last light it visited.');return g};
function mothTick(m,dt){const u=m.userData;u.a+=dt*(.7+.25*Math.sin(tt*.9+u.r));m.position.set(u.cx+Math.cos(u.a)*u.r,H(u.cx,u.cz)+6+Math.sin(u.a*2)*2+Math.sin(tt*5+u.r)*.25,u.cz+Math.sin(u.a)*u.r);m.rotation.set(Math.sin(tt*5+u.r)*.15,-u.a,.35);
 for(const w of m.wings)w.piv.rotation.z=w.s*(Math.sin(tt*26+u.r-(w.h?.7:0))*.85+.15)}
for(let i=0;i<9;i++){let x,z;do{x=rnd(-300,300);z=rnd(-300,300)}while(H(x,z)<WY);const d=drifter();d.position.set(x,H(x,z)+10,z);scene.add(d);drifters.push(d)}
for(let i=0;i<6;i++){let x,z;do{x=rnd(-300,300);z=rnd(-300,300)}while(H(x,z)<WY+1);const s=stalker();s.position.set(x,H(x,z),z);scene.add(s);stalkers.push(s)}
for(let i=0;i<16;i++){const m=moth();scene.add(m);moths.push(m)}

/* sky + motes */
const sky=new T.Group();scene.add(sky);
{const n=1200,p=new Float32Array(n*3);for(let i=0;i<n;i++){const v=new T.Vector3(rnd(-1,1),rnd(.05,1),rnd(-1,1)).normalize().multiplyScalar(1400);p.set([v.x,v.y,v.z],i*3)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));var stars=new T.Points(g,new T.PointsMaterial({size:2,sizeAttenuation:false,fog:false,transparent:true,opacity:0}));sky.add(stars);
 const pl=mesh(new T.SphereGeometry(140,32,20),new T.MeshStandardMaterial({color:0x7a5ab0,emissive:0x2a1a50,fog:false}),-700,420,-900),rg=mesh(new T.RingGeometry(190,300,64),new T.MeshBasicMaterial({color:0xc9a0ff,side:T.DoubleSide,transparent:true,opacity:.35,fog:false}),-700,420,-900);rg.rotation.x=1.9;rg.rotation.y=.3;sky.add(pl,rg)}
const vio=new T.Color(.15,.05,.3);const SK=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{sd:{value:new T.Vector3(0,1,0)},topC:{value:new T.Color()},horC:{value:new T.Color()},sunC:{value:new T.Color(1,.92,.6)},sv:{value:1}},vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 vP;uniform vec3 sd,topC,horC,sunC;uniform float sv;void main(){vec3 d=normalize(vP);float h=clamp(d.y,0.,1.);vec3 c=mix(horC,topC,pow(h,.5));float mu=max(dot(d,sd),0.);c+=sunC*(pow(mu,8.)*.1+pow(mu,64.)*.35+smoothstep(.9994,.9998,mu)*40.)*sv;c=mix(c,horC,exp(-h*8.)*.6);gl_FragColor=vec4(c,1.);}'});
const dome=new T.Mesh(new T.SphereGeometry(1500,32,16),SK);dome.renderOrder=-10;dome.frustumCulled=false;sky.add(dome);
const MN=500,mp=new Float32Array(MN*3);for(let i=0;i<MN*3;i++)mp[i]=rnd(-40,40);
const mg=new T.BufferGeometry();mg.setAttribute('position',new T.BufferAttribute(mp,3));const motes=new T.Points(mg,new T.PointsMaterial({color:0xaaffee,size:.35,transparent:true,opacity:.7,blending:T.AdditiveBlending,depthWrite:false}));motes.frustumCulled=false;scene.add(motes);

/* player + state */
const P={x:0,z:0,y:0,vy:0,vx:0,vz:0,yaw:0,pitch:0,ch:1.7,bob:0,ls:0};
const hand=new T.Group(),skin=new T.MeshStandardMaterial({color:0x1d2a30,roughness:.7}),scr=new T.MeshBasicMaterial({color:0x5ff5d0});
{const arm=mesh(new T.CylinderGeometry(.045,.06,.5,8),skin,.06,-.07,.2);arm.rotation.x=1.3;const body=mesh(new T.BoxGeometry(.1,.07,.26),new T.MeshStandardMaterial({color:0x2c3a44,metalness:.6,roughness:.4}),0,.04,-.1),dish=mesh(new T.ConeGeometry(.07,.1,10),scr,0,.05,-.27);dish.rotation.x=-1.57;hand.add(arm,mesh(new T.SphereGeometry(.07,10,8),skin,.02,0,0),mesh(new T.SphereGeometry(.06,10,8),skin,-.1,-.08,.04),body,dish);hand.position.set(.26,-.24,-.45);cam.add(hand);const fl=new T.PointLight(0x9fffe8,.5*Math.PI,12,1);fl.position.set(.2,-.1,-.3);cam.add(fl)}
for(let t=0;t<500;t++){const x=rnd(-120,120),z=rnd(-120,120);if(bid(x,z)===0&&H(x,z)>2){P.x=x;P.z=z;break}}P.y=H(P.x,P.z);const START={x:P.x,z:P.z};
const st={hp:100,hu:100,th:100,pods:0,shards:0,ore:0,bloom:0,store:{pods:0,shards:0,ore:0,bloom:0},have:{},gone:[],drive:null,beacons:[],found:{},n:0,time:75,scanT:1.2,sprint:11,blue:[]};
const BP=[[2,'Beacon'],[3,'Habitat module'],[4,'Scanner Mk II'],[7,'Stride boots'],[11,'Strider rover']];
const keys={};let started=false,locked=false,drag=false,tgt=null,sp=0,tt=0;
const toast=m=>{const e=$('toast');e.textContent=m;e.style.opacity=1;clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.opacity=0,3200)};
const bio=()=>BN[bid(P.x,P.z)];
function found(o){const d=o.userData.scan;if(st.found[d.name]){toast('Already in database: '+d.name);return}
 st.found[d.name]={d:d.desc,b:bio()};st.n++;toast('Scanned: '+d.name);tone(700,.25,.05,2.2);for(const[n,t]of BP)if(st.n===n){st.blue.push(t);setTimeout(()=>toast('Blueprint unlocked: '+t+'. Press B to fabricate.'),1800)}renderDB();renderCR()}
function renderDB(){$('db').innerHTML='<h3>Database ('+st.n+')</h3>'+Object.entries(st.found).map(([n,v])=>'<strong>'+n+'</strong><p>'+v.b+'. '+v.d+'</p>').join('')+'<h3>Blueprints</h3>'+(st.blue.length?st.blue.map(b=>'<p>'+b+'</p>').join(''):'<p>Scan 2 things to unlock your first.</p>')}
renderDB();
const cl=(v,a,b)=>Math.min(b,Math.max(a,v));
const ray=new T.Raycaster();ray.far=45;
function craft(){if(st.n<2)return toast('Beacon blueprint needed. Scan 2 things.');if(st.shards<2||st.pods<1)return toast('Needs 2 shards and 1 spore pod.');
 st.shards-=2;st.pods--;const g=new T.Group(),l=new T.PointLight(0x7fffe0,2*Math.PI,70,1);l.position.y=4;g.add(mesh(new T.CylinderGeometry(.15,.3,4,6),M.stone,0,2),mesh(new T.SphereGeometry(.6,8,6),M.cyan,0,4.2),l);g.position.set(P.x,P.y,P.z);scene.add(g);st.beacons.push(g);if(st.beacons.length>4)scene.remove(st.beacons.shift());toast('Beacon placed.')}
function gather(){let b=null,bd=6;for(const o of pick){const d=o.position.distanceTo(new T.Vector3(P.x,P.y+1,P.z));if(d<bd&&o.visible){bd=d;b=o}}
 if(b){scene.remove(b);pick.splice(pick.indexOf(b),1);scan.splice(scan.indexOf(b),1);st.gone.push(b.userData.id);const k=b.userData.k;if(k===1)st.shards++;else if(k===2)st.bloom++;else st.pods++;toast(['+1 spore pod','+1 resonant shard','+1 moonbloom nectar'][k]);renderCR()}else{for(const o of scan)if(o.userData.ore&&o.position.distanceTo(new T.Vector3(P.x,P.y,P.z))<10){o.userData.ore=0;st.gone.push(o.userData.id);st.ore+=2;toast('+2 ember ore');renderCR();break}}}
addEventListener('keydown',e=>{keys[e.code]=1;if(e.code==='Tab'){e.preventDefault();const d=$('db');d.style.display=d.style.display==='block'?'none':'block'}
 if(!started)return;if(e.code==='KeyG'&&comp){fxOn=!fxOn;scene.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>m.needsUpdate=true)});toast(fxOn?'Cinematic rendering on':'Cinematic rendering off (performance mode)')}if(e.code==='KeyF')gather();if(e.code==='KeyB')toggleCR();if(e.code==='KeyR')rideR();if(e.code==='KeyZ')sleep();if(e.code==='KeyX')storeR();if(e.code==='Digit1'){if(st.pods>0){st.pods--;st.hu=Math.min(100,st.hu+35);toast('Ate a spore pod.')}}if(e.code==='Space')e.preventDefault()});
addEventListener('keyup',e=>keys[e.code]=0);
addEventListener('mousemove',e=>{if(locked||drag){P.yaw-=e.movementX*.0023;P.pitch=cl(P.pitch-e.movementY*.0023,-1.45,1.45)}});
R.domElement.addEventListener('mousedown',()=>drag=true);addEventListener('mouseup',()=>drag=false);
document.addEventListener('pointerlockchange',()=>locked=document.pointerLockElement===R.domElement);
const begin=()=>{$('start').style.display='none';started=true;audioInit();try{R.domElement.requestPointerLock()}catch(e){}};
$('go').onclick=()=>{try{localStorage.removeItem('xeno')}catch(e){}begin()};
try{if(localStorage.getItem('xeno'))$('cont').style.display='inline-block'}catch(e){}
$('cont').onclick=()=>{loadG();begin()};addEventListener('pagehide',()=>{if(started)saveG()});
addEventListener('resize',()=>{R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();if(comp)comp.setSize(innerWidth,innerHeight)});

const W={v:0,t:0,dx:.8};let sv=45;
const REC=[{id:'beacon',n:'Beacon',at:2,c:{pods:1,shards:2},d:'A lamp that lights an area. Max 4.'},{id:'hab',n:'Habitat module',at:3,c:{shards:4,pods:3},d:'Shelter: sleep at night, store resources, keeps stalkers away.'},{id:'mk2',n:'Scanner Mk II',at:4,c:{ore:2,bloom:1},d:'Scans nearly twice as fast.',once:1},{id:'boots',n:'Stride boots',at:7,c:{ore:3,bloom:2},d:'Faster sprint.',once:1},{id:'rover',n:'Strider rover',at:11,c:{shards:6,ore:4,bloom:3},d:'Mouse-steered vehicle. Needs a habitat as garage. R to enter or exit.',once:1,needHab:1}];
const RN={pods:'spore',shards:'shard',ore:'ore',bloom:'nectar'};
const nearHab=p=>habs.some(h=>Math.hypot(h.position.x-p.x,h.position.z-p.z)<28),habNear=()=>habs.some(h=>Math.hypot(h.position.x-P.x,h.position.z-P.z)<14);
function renderCR(){const e=$('cr');e.innerHTML='<h3 style="margin:0">Fabricator</h3><p style="margin:2px 0;color:var(--dim);font-size:13px">B closes. Recipes unlock as you scan.</p>';for(const r of REC){const b=document.createElement('button'),lock=st.n<r.at,done=r.once&&st.have[r.id],can=!lock&&!done&&Object.keys(r.c).every(k=>st[k]>=r.c[k]);b.disabled=!can;b.innerHTML=lock?'Locked: scan '+(r.at-st.n)+' more':'<b>'+r.n+(done?' (built)':'')+'</b><br><span style="font-weight:400">'+Object.keys(r.c).map(k=>r.c[k]+' '+RN[k]).join(', ')+'. '+r.d+'</span>';b.onclick=()=>craftR(r);e.appendChild(b)}}
function toggleCR(){const e=$('cr'),o=e.style.display==='block';e.style.display=o?'none':'block';renderCR();if(o)try{R.domElement.requestPointerLock()}catch(x){}else document.exitPointerLock()}
function craftR(r){if(r.needHab&&!habs.length)return toast('Needs a habitat module as a garage.');for(const k in r.c)st[k]-=r.c[k];if(r.once)st.have[r.id]=1;const fx=-Math.sin(P.yaw)*6,fz=-Math.cos(P.yaw)*6;
if(r.id==='beacon')addBeacon(P.x,P.z);else if(r.id==='hab')addHab(P.x+fx,P.z+fz);else if(r.id==='mk2'){st.scanT=.7;toast('Scanner Mk II installed.')}else if(r.id==='boots'){st.sprint=14;toast('Stride boots equipped.')}else if(r.id==='rover'){addRover(P.x+fx,P.z+fz);toast('Rover assembled. Press R beside it to drive.')}renderCR()}
function addBeacon(x,z){const g=new T.Group(),l=new T.PointLight(0x7fffe0,2*Math.PI,70,1);l.position.y=4;g.add(mesh(new T.CylinderGeometry(.15,.3,4,6),M.stone,0,2),mesh(new T.SphereGeometry(.6,8,6),M.cyan,0,4.2),l);g.position.set(x,H(x,z),z);scene.add(g);st.beacons.push(g);if(st.beacons.length>4)scene.remove(st.beacons.shift());toast('Beacon placed.')}
function addHab(x,z){const g=new T.Group(),l=new T.PointLight(0xffd8a0,1.6*Math.PI,40,1),gl=new T.MeshStandardMaterial({color:0xbfeee0,transparent:true,opacity:.3,side:T.DoubleSide,roughness:.1});l.position.y=3;g.add(mesh(new T.CylinderGeometry(7,7.4,1,20),M.stone,0,-.5,0),mesh(new T.SphereGeometry(7,20,10,0,6.283,0,1.57),gl),mesh(new T.BoxGeometry(2.6,.9,1.2),M.amber,0,.5,-3),mesh(new T.BoxGeometry(1.6,1.4,1.6),M.teal,4,.7,0),mesh(new T.BoxGeometry(1.2,.5,3),M.cream,-4,.3,1),l);g.position.set(x,H(x,z),z);scene.add(g);habs.push(g);toast('Habitat module built.')}
function addRover(x,z){if(rover)scene.remove(rover);const g=new T.Group();g.add(mesh(new T.BoxGeometry(3,1,5),M.stone,0,1.1,0),mesh(new T.BoxGeometry(2.4,.9,2.4),M.cyan,0,2,-.4),mesh(new T.BoxGeometry(2.2,.2,.3),M.amber,0,1.2,-2.5));for(const[a,b]of[[-1.7,-1.6],[1.7,-1.6],[-1.7,1.6],[1.7,1.6]]){const w=mesh(new T.CylinderGeometry(.7,.7,.6,12),M.bark,a,.7,b);w.rotation.z=1.57;g.add(w)}g.position.set(x,H(x,z),z);scene.add(g);rover=g}
function rideR(){if(st.drive){st.drive=null;P.x+=Math.cos(P.yaw)*4;P.z-=Math.sin(P.yaw)*4;return toast('Left the rover.')}if(rover&&Math.hypot(rover.position.x-P.x,rover.position.z-P.z)<8){st.drive={sp:0};P.x=rover.position.x;P.z=rover.position.z;toast('Driving: W accelerate, S reverse, mouse steers.')}}
function sleep(){if(!habNear())return;if(Math.sin(st.time/300*6.283)>.1)return toast('You are not tired. Sleep is only possible at night.');st.time=Math.ceil(st.time/300)*300+8;st.hp=100;st.hu=Math.max(0,st.hu-10);st.th=Math.max(0,st.th-10);saveG();toast('You sleep until dawn. Game saved.')}
function storeR(){if(!habNear())return;const k=['pods','shards','ore','bloom'],has=k.some(x=>st[x]>0);for(const x of k){if(has){st.store[x]+=st[x];st[x]=0}else{st[x]+=st.store[x];st.store[x]=0}}toast(has?'Resources stored in the habitat.':'Retrieved stored resources.');renderCR()}
function saveG(){try{localStorage.setItem('xeno',JSON.stringify({s:{hp:st.hp,hu:st.hu,th:st.th,pods:st.pods,shards:st.shards,ore:st.ore,bloom:st.bloom,found:st.found,n:st.n,time:st.time,scanT:st.scanT,sprint:st.sprint,blue:st.blue,have:st.have,gone:st.gone,store:st.store},p:[P.x,P.z,P.yaw],b:st.beacons.map(g=>[g.position.x,g.position.z]),h:habs.map(g=>[g.position.x,g.position.z]),r:rover?[rover.position.x,rover.position.z]:null}))}catch(e){}}
function loadG(){try{const d=JSON.parse(localStorage.getItem('xeno'));if(!d)return;Object.assign(st,d.s);P.x=d.p[0];P.z=d.p[1];P.yaw=d.p[2];P.y=H(P.x,P.z);for(const o of pick.slice())if(st.gone.includes(o.userData.id)){scene.remove(o);pick.splice(pick.indexOf(o),1);scan.splice(scan.indexOf(o),1)}for(const o of scan)if(o.userData.ore&&st.gone.includes(o.userData.id))o.userData.ore=0;st.beacons=[];d.b.forEach(q=>addBeacon(q[0],q[1]));d.h.forEach(q=>addHab(q[0],q[1]));if(d.r)addRover(d.r[0],d.r[1]);renderDB();renderCR();toast('Progress loaded.')}catch(e){}}
let AC=null,NB=null,wf=null,wgn=null,nc=0;
function audioInit(){try{AC=new(window.AudioContext||window.webkitAudioContext)();const n=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;NB=n;const s=AC.createBufferSource();s.buffer=n;s.loop=true;wf=AC.createBiquadFilter();wf.type='lowpass';wf.frequency.value=400;wgn=AC.createGain();wgn.gain.value=.03;s.connect(wf);wf.connect(wgn);wgn.connect(AC.destination);s.start();[55,82.4,110.3].forEach(f=>{const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=f;g.gain.value=.012;o.connect(g);g.connect(AC.destination);o.start()})}catch(e){AC=null}}
function tone(f,d,v,sl){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(30,f*(sl||1)),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g);g.connect(AC.destination);o.start();o.stop(t+d)}
function step(b,run){if(!AC)return;const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),t=AC.currentTime,q=[['lowpass',500],['highpass',2400],['lowpass',260],['bandpass',1500],['lowpass',900]][b];s.buffer=NB;f.type=q[0];f.frequency.value=q[1];g.gain.setValueAtTime(run?.14:.08,t);g.gain.exponentialRampToValueAtTime(.001,t+(b===4?.35:.12));s.connect(f);f.connect(g);g.connect(AC.destination);s.start(0,Math.random());s.stop(t+.4);if(b===1)tone(1200+Math.random()*900,.18,.03,1)}
function audioTick(dt,df,near){if(!AC)return;wgn.gain.value=.025+.09*W.v;wf.frequency.value=300+700*W.v;nc-=dt;if(nc<0){nc=8+Math.random()*14;tone(160+Math.random()*200,.8,.035,.5)}if(near<45&&df<.3&&Math.random()<dt*.5)tone(70,.6,.06,.6)}
const sd=new T.Vector3(),sp3=new T.Vector3();
function updFX(dt,df){const u=fx.uniforms,v=Math.hypot(P.vx,P.vz);sp3.copy(sd).multiplyScalar(1000).add(cam.position).project(cam);u.sun.value.set(sp3.x*.5+.5,sp3.y*.5+.5);u.sv.value=sp3.z<1&&sd.y>-.05?ss(-.05,.15,sd.y)*(1-W.v*.8):0;u.ex.value=.62+.4*(1-df)+W.v*.1;u.time.value=tt%100;u.sto.value=W.v;u.mb.value=v>9?Math.min(.03,(v-9)*.004):0;bloom.strength=.3+.45*(1-df)+.2*W.v}
const day=new T.Color(0x3f7f78),dusk=new T.Color(0xb4527a),night=new T.Color(0x040712),tmp=new T.Color(),clock=new T.Clock(),up=new T.Vector3();
let hurt=0;
function frame(){requestAnimationFrame(frame);const dt=Math.min(clock.getDelta(),.05);tt+=dt;
 if(started){st.time+=dt;
  const sinp=Math.sin(P.yaw),cosp=Math.cos(P.yaw);let fx=0,fz=0;if(keys.KeyW)fz-=1;if(keys.KeyS)fz+=1;if(keys.KeyA)fx-=1;if(keys.KeyD)fx+=1;
  const l=Math.hypot(fx,fz)||1;fx/=l;fz/=l;const inW=P.y<WY+.5,spd=(keys.ShiftLeft?st.sprint:6.5)*(inW?.55:1)*(keys.KeyC?.5:1);
  const tx=(fx*cosp+fz*sinp)*spd,tz=(-fx*sinp+fz*cosp)*spd;P.vx+=(tx-P.vx)*Math.min(1,dt*9);P.vz+=(tz-P.vz)*Math.min(1,dt*9);
  if(st.drive){const v=st.drive;v.sp+=((keys.KeyW?20:keys.KeyS?-8:0)-v.sp)*Math.min(1,dt*1.2);P.vx=-sinp*v.sp;P.vz=-cosp*v.sp}
  const ex=(W.v>.3&&bid(P.x,P.z)===3&&!st.drive)?W.v*3.5:0;P.x=cl(P.x+(P.vx+ex)*dt,-HALF+5,HALF-5);P.z=cl(P.z+(P.vz+ex*.4)*dt,-HALF+5,HALF-5);const g=H(P.x,P.z);
  P.vy-=13*dt;P.y+=P.vy*dt;if(P.y<=g){P.y=g;P.vy=0;if(keys.Space&&!st.drive)P.vy=7}
  P.ch+=((st.drive?2.4:keys.KeyC?1:1.7)-P.ch)*Math.min(1,dt*10);const mv=Math.hypot(P.vx,P.vz),gr=P.y<=g+.01,mf=Math.min(1,mv/6);if(gr)P.bob+=dt*mv*(keys.ShiftLeft?1.1:.85);
  const bobY=gr?Math.sin(P.bob*2)*.05*mf:0,bobX=gr?Math.cos(P.bob)*.03*mf:0;cam.position.set(P.x+Math.cos(P.yaw)*bobX,P.y+P.ch+bobY,P.z-Math.sin(P.yaw)*bobX);cam.rotation.set(P.pitch,P.yaw,Math.cos(P.bob)*.006*mf);
  cam.fov+=((keys.ShiftLeft&&mv>8?78:70)-cam.fov)*Math.min(1,dt*6);cam.updateProjectionMatrix();
  hand.visible=!st.drive;hand.position.set(.26+bobX*.8,-.24+bobY*1.4+(sp>0?Math.sin(tt*22)*.012:0),-.45-(sp>0?.08:0));scr.color.setHex(sp>0?0xffffff:0x5ff5d0);
  if(st.drive&&rover){rover.position.set(P.x,P.y,P.z);rover.rotation.y=P.yaw}
  if(gr&&mv>1.5&&!st.drive){const s=Math.floor(P.bob/Math.PI);if(s!==P.ls){P.ls=s;step(inW?4:bid(P.x,P.z),keys.ShiftLeft)}}
  st.hu=Math.max(0,st.hu-.22*dt);st.th=Math.max(0,st.th-.32*dt);if(keys.KeyF&&inW)st.th=Math.min(100,st.th+30*dt);
  if(st.hu<=0||st.th<=0)st.hp-=2*dt;else if(st.hu>30&&st.th>30)st.hp=Math.min(100,st.hp+1.2*dt);
  if(st.hp<=0){st.hp=100;st.hu=st.th=70;P.x=START.x;P.z=START.z;P.y=H(P.x,P.z)+2;toast('Vitals failed. You wake at the landing site.')}
  /* scan */
  if(tt%1>=0||1){ray.setFromCamera({x:0,y:0},cam);const h=ray.intersectObjects(scan,true);let o=null;for(const x of h){let r=x.object;while(r&&!r.userData.scan)r=r.parent;if(r&&r.visible){o=r;break}}if(o!==tgt){tgt=o;sp=0}}
  const pr=$('prompt'),bar=$('sc');
  if(tgt){const d=tgt.userData.scan,seen=st.found[d.name];pr.textContent=(seen?'Scanned: ':'Hold E to scan: ')+d.name+(tgt.userData.k!==undefined?'   (F to gather)':'');
   if(keys.KeyE&&!seen){sp+=dt;bar.style.display='block';bar.firstChild.style.width=Math.min(100,sp/st.scanT*100)+'%';if(sp>=st.scanT){found(tgt);sp=0}}else{sp=0;bar.style.display='none'}}else{pr.textContent=habNear()?'Habitat: Z sleep at night, X store or retrieve':st.drive?'R: exit rover':(rover&&Math.hypot(rover.position.x-P.x,rover.position.z-P.z)<8?'R: drive rover':'');bar.style.display='none'}}
 /* day/night */
 const ang=st.time/300*6.283,sh=Math.sin(ang),df=ss(-.1,.35,sh);W.t=vn(st.time/70,9.3)>.62?1:0;W.v+=(W.t-W.v)*Math.min(1,dt*.25);for(const b of blooms)b.visible=df<.35;
 tmp.copy(night).lerp(dusk,ss(-.25,.0,sh)).lerp(day,ss(.0,.4,sh));tmp.multiplyScalar(1-.5*W.v);tmp.setRGB(tmp.r**2.2,tmp.g**2.2,tmp.b**2.2);scene.background=tmp.clone();scene.fog.color.copy(tmp);scene.fog.density=.006+.004*(1-df)+.014*W.v;
 hemi.intensity=(.1+.35*df)*(1-.4*W.v)*Math.PI;sun.intensity=df*.85*(1-.7*W.v)*Math.PI;WT.value=tt;WW.value=W.v;sd.set(Math.cos(ang)*120,sh*120+10,40).normalize();SK.uniforms.sd.value.copy(sd);SK.uniforms.horC.value.copy(tmp);SK.uniforms.topC.value.copy(tmp).multiplyScalar(.4).lerp(vio,.18*df);SK.uniforms.sv.value=ss(-.12,.05,sd.y)*(1-W.v*.7);sun.position.set(cam.position.x+Math.cos(ang)*120,cam.position.y+sh*120+10,cam.position.z+40);sun.target.position.copy(cam.position);
 const gl=.3+1.5*(1-df);for(const m of glows)m.emissiveIntensity=m.userData.b*gl;stars.material.opacity=1-df;sky.position.copy(cam.position);
 R.toneMappingExposure=.9+.4*(1-df);
 /* life */
 for(const f of floaters)f.position.y=f.userData.by+Math.sin(tt*.3+f.position.x)*2.5;
 for(const m of moths)mothTick(m,dt);
 for(const d of drifters)driftTick(d,dt);
 let near=1e9;
 for(const s of stalkers){const dist=stalkTick(s,dt,df);near=Math.min(near,dist);if(started&&dist<3.5&&!nearHab(P)){st.hp-=16*dt;hurt=1}}
 hurt=Math.max(0,hurt-dt*1.5);audioTick(dt,df,near);if(started&&tt>sv){sv=tt+45;saveG()}$('hurt').style.opacity=hurt;
 const mpA=mg.attributes.position;for(let i=0;i<MN;i++){let x=mpA.getX(i),y=mpA.getY(i),z=mpA.getZ(i);y+=Math.sin(tt+i)*.01+dt*(.4-W.v*30);x+=Math.cos(tt*.3+i)*dt*(.3+W.v*8);
  const w=(v,c)=>v-c>40?v-80:v-c<-40?v+80:v;mpA.setXYZ(i,w(x,0),y>40?-40:y<-40?40:y,z)}mpA.needsUpdate=true;motes.position.set(cam.position.x,cam.position.y,cam.position.z);
 motes.material.opacity=.35+.5*(1-df);motes.material.color.setHex(W.v>.5?0xff9fd0:0xaaffee);
 /* hud */
 const dirs=['N','NE','E','SE','S','SW','W','NW'],hd=(((-P.yaw*180/Math.PI)%360)+360)%360,sig=Math.round(Math.hypot(P.x-beaconPos.x,P.z-beaconPos.z));
 $('top').innerHTML=bio()+'<br><span style="color:var(--dim)">'+dirs[Math.round(hd/45)%8]+' '+Math.round(hd)+'° &nbsp; '+(W.v>.5?'Spore storm':df>.5?'Day':df>.15?'Dusk':'Night')+'<br>Signal '+sig+' m</span>';
 $('inv').innerHTML='Spore pods '+st.pods+'<br>Shards '+st.shards+'<br>Ember ore '+st.ore+'<br>Moonbloom nectar '+st.bloom+'<br><span style="color:var(--dim)">B fabricator, Tab database</span>';
 $('hp').querySelector('b').style.width=st.hp+'%';$('hu').querySelector('b').style.width=st.hu+'%';$('th').querySelector('b').style.width=st.th+'%';
 if(!started){cam.position.set(START.x,P.y+14,START.z);cam.rotation.set(-.1,tt*.05,0)}
 const on=comp&&fxOn,tm=on?T.NoToneMapping:T.ACESFilmicToneMapping;if(R.toneMapping!==tm)R.toneMapping=tm;if(on){updFX(dt,df);comp.render(dt)}else R.render(scene,cam)}
frame();
})();
