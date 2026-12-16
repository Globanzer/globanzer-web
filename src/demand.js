// Globanzer · interactive distribution models. Units are relative, never sales forecasts.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const $ = selector => document.querySelector(selector);
const es = document.documentElement.lang.startsWith("es");
const msg = (s,e) => es ? s : e;
const media = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = x => Math.min(1,Math.max(0,x));
const ease = x => clamp(x)**2*(3-2*clamp(x));
const mix = (a,b,x) => a+(b-a)*x;
const mat = (color,metalness=0,roughness=.48,opts={}) => new T.MeshStandardMaterial({color,metalness,roughness,...opts});
const flat = (color,opts={}) => new T.MeshBasicMaterial({color,toneMapped:false,...opts});
const steel=mat(0xb0c3cc,.78,.24), chrome=mat(0xe0efef,.87,.16), ink=mat(0x102b37,.55,.27),
      black=mat(0x03141c,.22,.45), slate=mat(0x274856,.66,.32), white=mat(0xc2d1d4,.29,.29),
      orange=mat(0xfa530b,.14,.27), hot=flat(0xff6521), strip=flat(0xffdfac),
      ice=flat(0xc1f6ff), darkPrint=mat(0x10232a,.05,.62);
const geometryCache = new Map();
function add(parent,obj,x=0,y=0,z=0){
  parent.add(obj);
  obj.position.set(x,y,z);
  return obj;
}
const group=(p,...args)=>add(p,new T.Group(),...args);
function mesh(p,geo,m,x,y,z,shadow=true) {
  const o=add(p,new T.Mesh(geo,m),x,y,z);
  o.receiveShadow=o.castShadow=shadow;
  return o;
}
function box(p,x,y,z,w,h,d,m,r=0){
  const key=[w,h,d,r].join('/');
  if(!geometryCache.has(key)) geometryCache.set(key,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d));
  return mesh(p,geometryCache.get(key),m,x,y,z,!m.transparent && !m.isMeshBasicMaterial);
}
function roller(p,x,y,z,r,len,m,axis='z'){
  const key='c'+[r,len].join('/');
  if(!geometryCache.has(key)) geometryCache.set(key,new T.CylinderGeometry(r,r,len,24));
  const cyl=mesh(p,geometryCache.get(key),m,x,y,z,false);
  cyl.rotation[axis==='z'?'x':'z']=Math.PI/2;
  cyl.receiveShadow=true;
  return cyl;
}
// Batch fixed mechanical parts without flattening moving groups.
function batch(p){
  const batches=new Map();
  for(const o of [...p.children]){
    if(!o.isMesh || o.material.transparent || o.isSprite)continue;
    const key=o.material.uuid+(o.castShadow?'-s':'');
    if(!batches.has(key)) batches.set(key,[]);
    batches.get(key).push(o);
  }
  for(const nodes of batches.values()){
    if(nodes.length<2) continue;
    const parts=nodes.map(o=>{
      o.updateMatrix();
      const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
      g.applyMatrix4(o.matrix);
      p.remove(o);
      return g;
    });
    const t=nodes[0];
    const result=mesh(p,mergeGeometries(parts),t.material,0,0,0,t.castShadow);
    result.receiveShadow=t.receiveShadow;
    for(const g of parts) g.dispose();
  }
  return p;
}
function texture(w,h,paint){
  const c=document.createElement('canvas'); c.width=w;c.height=h;
  paint(c.getContext('2d'),w,h);
  const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace;
  t.anisotropy=4;return t;
}
const halo=texture(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64);
  for(const [x,a] of [[0,1],[.35,.69],[.68,.2],[1,0]])g.addColorStop(x,'rgba(255,255,255,'+a+')');
  c.fillStyle=g;c.fillRect(0,0,128,128);
});
const plane=new T.PlaneGeometry(1,1);
function shade(p,x,y,z,w,d,a=.5,color=0x00141d){
  const o=mesh(p,plane,flat(color,{map:halo,transparent:true,opacity:a,depthWrite:false}),x,y,z,false);
  o.rotation.x=-Math.PI/2;o.scale.set(w,d,1);return o;
}
function spark(p,x,y,z,w,h,col,alpha=.26){
  const o=add(p,new T.Sprite(new T.SpriteMaterial({map:halo,color:col,opacity:alpha,depthWrite:false,transparent:true,blending:T.AdditiveBlending,toneMapped:false})),x,y,z);
  o.scale.set(w,h,1);return o;
}
function sign(p,x,y,z,w,h,label,ink='#ffffff'){
  const map=texture(256,128,c=>{
    c.font='bold 106px Arial';c.textAlign='center';c.fillStyle=ink;c.fillText(label,128,101);
  });
  const o=mesh(p,plane,flat(0xffffff,{map,transparent:true,depthWrite:false}),x,y,z,false);
  o.scale.set(w,h,1);return o;
}
const sticker=mat(0xfffcf5,0,.7,{map:texture(384,256,c=>{
  c.fillStyle='#fcf9ec';c.fillRect(0,0,384,256);
  c.save();
  c.translate(22,21);
  c.scale(.30,.30);
  c.fillStyle='#192A47';
  c.fill(new Path2D('M48 136V21.5L69.5 0H152L173.5 21.5V37.7H145V28.5H76.8V136Z M40 46.5H21.5L0 68V152L21.5 173.2H136V144.8H28.8V75H40Z M111 96.3H173.5V198.5L152 220H69.5L48 198.5V182H76.8V191.2H145V124.6H111Z'));
  c.fillStyle='#D64A29';
  c.fill(new Path2D('M86 46.5H200L221.5 68V75H86Z M182.3 96.3H221.5V152L200 173.2H182.3V144.8H193.2V124.6H182.3Z'));
  c.restore();
  c.fillStyle='#0b2430';c.fillRect(110,22,239,15);c.fillRect(110,53,156,8);c.fillRect(110,73,184,8);
  for(let x=22;x<353;x+=4+(x%7))c.fillRect(x,111,1+x%5,116);
})});
const parcels={};
function parcel(p,grey=false){
  if(!parcels[grey]){
    const m=new T.Group(), paper=grey?mat(0x859ca6):mat(0xf63c04,.035,.66);
    const tape=grey?mat(0xcdd9dd):mat(0xffbb78,.05,.5);
    box(m,0,0,0,1,1,1,paper,.034);
    box(m,0,.502,0,.17,.009,.95,tape);
    box(m,0,.507,0,.012,.002,.945,grey?steel:orange);
    for(const s of [-1,1]){
      box(m,0,.394,s*.5,.17,.20,.012,tape);
      box(m,-.165,.016,s*.501,.48,.33,.009,sticker,.004);
      for(const dx of [.195,.322]){
        box(m,dx,.011,s*.502,.025,.188,.012,darkPrint);
        for(const a of [-1,1])box(m,dx+a*.025,.083,s*.502,.022,.087,.013,darkPrint).rotation.z=a*.66;
      }
      box(m,.26,-.13,s*.502,.255,.023,.013,darkPrint);
      const decal=mesh(m,plane,sticker,s*.501,.065,-.06,false);
      decal.scale.set(.59,.393,1);decal.rotation.y=s*Math.PI/2;
    }
    parcels[grey]=batch(m);
  }
  return add(p,parcels[grey].clone());
}
function studio(canvas,night){
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,100);
  const render=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  render.setClearColor(0,0);render.toneMapping=T.ACESFilmicToneMapping;render.toneMappingExposure=night?.95:.885;
  const env=new T.PMREMGenerator(render),room=new RoomEnvironment();
  scene.environment=env.fromScene(room,.031).texture;scene.environmentIntensity=night?.63:.77;
  room.dispose();env.dispose();
  scene.add(new T.HemisphereLight(0xf3fbff,night?0x153443:0xfaf3e8,night?.86:1.12));
  const key=add(scene,new T.DirectionalLight(0xfff7ee,night?2.42:2.27),-5,10,6);
  const rim=add(scene,new T.DirectionalLight(night?0x83dcff:0xcdeaff,night?2.42:1.54),3,6,-7);
  render.shadowMap.enabled=true;render.shadowMap.type=T.PCFSoftShadowMap;
  key.castShadow=true;
  Object.assign(key.shadow.camera,{left:-8,right:8,bottom:-7,top:7,near:.1,far:27});
  key.shadow.normalBias=.016;key.shadow.bias=-.00045;
  key.shadow.mapSize.set(1024,1024);
  let aspect=1;
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    aspect=w/h;
    const density=Math.min(Math.max(devicePixelRatio,1.48),2.5,1800/w);
    render.setSize(Math.round(w*density),Math.round(h*density),false);
  }
  function draw(span,minH,aimX,aimY,yaw,pitch){
    const w=Math.max(span,minH*aspect);
    const t=new T.Vector3(aimX,aimY,0);
    camera.position.setFromSphericalCoords(24,Math.PI/2-pitch,yaw).add(t);
    camera.lookAt(t);
    camera.left=-w/2;camera.right=w/2;camera.top=w/aspect/2;camera.bottom=-camera.top;
    camera.updateProjectionMatrix();render.render(scene,camera);
  }
  return {scene,resize,draw};
}


// The eight objects and two positions per door keep the original illustration.
const MARKS=8, PER_DOOR=2, MAX=MARKS/PER_DOOR;
const picker=$('[data-doors]'),lower=$('[data-line]');
const less=$('[data-less]'),more=$('[data-more]'),readout=$('.doors-readout');
const line=$('.doors-caption'), count=$('[data-route]');
const names = d => msg(d===1?'1 puerta autorizada':d+' puertas autorizadas',d===1?'1 authorized door':d+' authorized doors');
let doors=1;
const X=i=>-4.86+i*2.36;
const orderPos=(i,n)=>i<n*PER_DOOR
   ? [X(Math.floor(i/2))+(i%2?.432:-.432),.705,1.06]
   : [4.71+i%2*.93,.705+Math.floor((i-2*n)/4)*.835,.91-Math.floor(i%4/2)*1.03];

function buildDocks({scene,draw},canvas){
  const base=group(scene);
  shade(base,-1.32,.002,.1,14,6.5,.41);
  shade(base,5.17,.002,.1,5.2,4.9,.43);
  shade(base,-1.32,.005,0,11.2,5.25,.54);
  shade(base,5.17,.005,0,4.25,4.2,.58);
  for(const [x,w,d] of [[-1.32,9.81,4.16],[5.17,2.54,3.18]]){
    box(base,x,.10,0,w-.18,.17,d-.18,slate,.075);
    box(base,x,.22,0,w,.15,d,white,.068);
    box(base,x,.29,0,w-.12,.025,d-.12,steel,.01);
  }
  box(base,-1.32,1.89,-1.17,9.67,3.18,1.33,ink,.11);
  box(base,-1.32,3.45,-1.12,9.8,.17,1.58,steel,.064);
  box(base,-1.32,3.54,-1.12,9.61,.055,1.44,white,.025);
  for(let i=0;i<25;i++)box(base,-5.93+i*.385,3.57,-1.08,.023,.019,1.22,steel);
  const gates=[];
  for(let i=0;i<MAX;i++){
    const x=X(i), wing=group(scene,x,.31,0);
    box(base,x,1.53,-.477,1.95,2.51,.074,black,.02);
    box(base,x,3.05,-.376,2.2,.58,.27,slate,.052);
    sign(base,x,3.065,-.235,.716,.367,'0'+(i+1));
    for(const side of [-1,1]){
      const px=x+side*1.016;
      box(base,px,1.54,-.342,.179,2.5,.36,steel,.035);
      box(base,px,.64,-.132,.164,.68,.15,ink,.038);
      box(base,px,.916,-.049,.144,.069,.016,orange);
      box(base,x+side*1.11,.312,.88,.028,.016,2.03,white);
      for(let k=0;k<3;k++)box(base,x+side*(.32+k*.15),.317,1.805,.065,.012,.18,white).rotation.y=-.38;
    }
    box(base,x,.307,.815,1.92,.017,2.18,slate,.008);
    const shutter=group(wing);
    box(shutter,0,1.18,-.35,1.864,2.36,.18,steel,.035);
    for(let j=0;j<14;j++){
      box(shutter,0,.1+j*.164,-.232,1.852,.144,.069,white,.02);
    }
    box(shutter,0,.058,-.173,1.864,.092,.08,slate,.016);
    batch(shutter);
    const signal=group(wing);
    // Low sidelights and directional markings make the open bays easy to distinguish.
    for(const s of [-1,1]){
      box(signal,s*.899,.02,.91,.028,.016,2.05,hot);
      box(signal,s*.16,.024,1.59,.373,.012,.066,strip).rotation.y=-s*.5;
    }
    box(signal,0,2.38,-.136,1.87,.053,.083,strip);
    for(const s of [-1,1])box(signal,s*.895,1.2,-.153,.049,2.32,.066,hot);
    box(signal,0,.013,1.946,1.87,.03,.062,hot);
    box(signal,0,-.082,2.079,1.86,.052,.028,hot);
    for(const s of [-1,1])box(signal,s*.81,2.73,-.21,.27,.07,.05,hot,.02);
    spark(signal,0,2.34,-.095,2.2,.48,0xff7918,.57);
    shade(signal,0,.024,.22,2.31,2.96,.72,0xff6918);
    const lamp=add(signal,new T.PointLight(0xff7322,3,2.56,1.5),0,1.65,-.24);
    gates.push({signal,shutter,lamp});
  }
  for(let i=0;i<10;i++)box(base,4.22+i*.21,.314,1.4,.093,.025,.16,slate).rotation.y=-.4;
  batch(base);
  const packets=Array.from({length:MARKS},(_,i)=>{
    const g=group(scene,...orderPos(i,doors));
    const a=parcel(g),b=parcel(g,true);
    g.scale.setScalar(.8);
    const shadow=shade(scene,g.position.x,.335,g.position.z,1.63,1.44,.78);
    return {g,a,b,shadow};
  });
  let from=doors,target=doors,opened=doors,starts=[],elapsed=2;
  function toggle(n){
    starts=packets.map(p=>p.g.position.clone());
    from=opened;target=n;elapsed=0;
  }
  function frame(dt){
    if(doors!==target)toggle(doors);
    elapsed=media.matches?2:elapsed+dt;
    opened=mix(from,target,ease(elapsed/.6));
    gates.forEach(({signal,shutter,lamp},i)=>{
      const r=clamp(opened-i);
      shutter.position.y=2.33*r;shutter.scale.y=1-.978*r;
      lamp.intensity=r*1.08;signal.visible=r>.36;
    });
    packets.forEach(({g,a,b,shadow},i)=>{
      const end=orderPos(i,target),start=starts[i],u=ease((elapsed-.1-(i%2)*.065)/.85);
      const moving=start && Math.abs(start.x-end[0])>1;
      if(start){
        const arc=Math.sin(u*Math.PI);
        g.position.set(mix(start.x,end[0],u),mix(start.y,end[1],u)+(moving?arc*(1.57+.42*(i%2)):0),mix(start.z,end[2],u)+(moving?arc*.88:0));
        g.rotation.y=moving?arc*.35:0;
      }
      a.visible=g.position.x<3.76;b.visible=!a.visible;
      shadow.position.x=g.position.x;shadow.position.z=g.position.z;
      shadow.material.opacity=.77*clamp(1-(g.position.y-.71)*.84);
    });
    draw(14.02,6.4,.12,1.38,.255,.407);
    return elapsed<1.08;
  }
  return frame;
}

function buildLine({scene,draw}){
  const base=group(scene),track=group(scene),receiver=group(scene);
  const left=-6.38,right=2.04,center=(right+left)/2,L=right-left;
  const level=2.89,gate=-1.08,cx=3.49;
  shade(base,center,0,0,14,5.8,.82,0x00050b);shade(base,cx,0,0,6.7,5.5,.89,0x00040a);
  for(const x of [-5.83,-3.74,-1.08,1.6]){
    for(const s of [-1,1]){
      box(base,x,.13,s*.872,.65,.2,.55,black,.055);
      box(base,x,.28,s*.872,.45,.14,.38,steel,.026);
      box(base,x,1.36,s*.872,.34,2.1,.285,slate,.045);
      box(base,x,1.4,s*1.02,.15,1.96,.012,ink);
      box(base,x,.58,s*1.036,.151,.14,.024,orange);
      shade(base,x,.01,s*.872,2.21,1.05,.79,0x000409);
    }
    box(base,x,.92,0,.26,.2,1.7,ink,.04);
  }
  box(base,center,2.386,0,L-.06,.27,2.25,ink,.087);
  box(track,center,2.53,0,L,.119,2.39,black,.045);
  for(let i=0;i<35;i++)roller(track,left+.12+i*.24,level-.124,0,.115,2.18,i%5?steel:chrome);
  for(const s of [-1,1]){
    box(track,center,2.669,s*1.18,L,.421,.18,slate,.064);
    box(track,center,2.855,s*1.19,L-.04,.057,.158,chrome,.026);
    box(track,center,2.455,s*1.205,L-.11,.036,.082,steel,.016);
    for(let i=0;i<18;i++){
      const x=left+.155+i*.475;
      roller(track,x,2.68,s*1.269,.05,.029,black);
      roller(track,x,2.68,s*1.289,.028,.022,chrome);
    }
    for(const x of [-5.51,-3.56,.7]){
      box(track,x,2.35,s*1.23,1.23,.089,.051,black,.02);
      box(track,x,2.356,s*1.267,1.11,.032,.018,ice);
    }
  }
  // Twin machined frames with an illuminated scan plane and a moving carrier.
  const beam=group(scene,gate,level+.89,0);
  const beamMat=flat(0xff6820,{transparent:true,opacity:.12,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending});
  box(beam,0,0,0,.018,1.8,2.24,beamMat);
  const scanner=add(scene,new T.PointLight(0xff5815,3,3.22,1.7),gate,4.15,.5);
  for(const s of [-1,1]){
    box(base,gate,3.49,s*1.38,.72,2.68,.41,steel,.094);
    box(base,gate,3.51,s*1.61,.49,2.26,.078,ink,.038);
    box(base,gate,3.69,s*1.656,.088,1.50,.034,hot,.017);
    box(base,gate,2.66,s*1.655,.213,.044,.045,ice);
    for(let k=0;k<3;k++)box(base,gate,4.28+k*.078,s*1.678,.27,.036,.015,steel);
    for(const f of [-1,1]){
      box(base,gate+f*.333,3.75,s*1.235,.115,1.936,.147,hot,.036);
      box(base,gate+f*.39,3.75,s*1.211,.043,1.92,.055,strip,.018);
      spark(base,gate+f*.434,3.8,s*1.19,.54,2.77,0xff6d21,.52);
    }
  }
  box(base,gate,4.895,0,.747,.42,3.119,steel,.086);
  box(base,gate,5.105,0,.46,.044,2.606,slate,.018);
  for(const f of [-1,1]){
    box(base,gate+f*.332,4.68,0,.125,.14,2.55,hot,.034);
    box(base,gate+f*.39,4.67,0,.035,.058,2.48,strip,.015);
    spark(base,gate+f*.434,4.656,0,.72,1.32,0xff8938,.42);
  }
  // Clear open-top receptacle. Edge rails, reflections and stacked boxes remain separate.
  box(receiver,cx,.126,0,2.998,.24,2.998,ink,.093);
  box(receiver,cx,.29,0,2.986,.116,2.986,chrome,.042);
  box(receiver,cx,.369,0,2.848,.084,2.848,slate,.027);
  const glass=mat(0x90deeb,.43,.11,{transparent:true,opacity:.136,depthWrite:false,side:T.DoubleSide,envMapIntensity:1.9});
  const rim=mat(0xb7eef3,.46,.18,{emissive:0x35595e});
  const bars=[];
  for(const s of [-1,1]){
    box(receiver,cx+s*1.368,1.567,0,.048,2.34,2.752,glass);
    box(receiver,cx,1.567,s*1.368,2.736,2.34,.048,glass);
    for(const k of [-1,1]){
      box(receiver,cx+s*1.37,1.567,k*1.37,.052,2.37,.052,rim,.019);
      box(receiver,cx+s*1.372,.489,k*1.372,.147,.173,.147,steel,.024);
    }
    box(receiver,cx+s*1.37,2.732,0,.069,.075,2.82,rim,.023);
    box(receiver,cx,2.732,s*1.37,2.82,.075,.069,rim,.023);
    box(receiver,cx,1.567,s*1.396,2.734,.014,.019,rim);
    for(let i=0;i<8;i++){
      const x=cx-1.158+i*.33;
      bars.push(box(receiver,x,.133,s*1.519,.252,.044,.013,hot));
      box(receiver,x,.133,s*1.502,.252,.044,.019,slate);
    }
  }
  const reflection=texture(192,192,c=>{
    const g=c.createLinearGradient(0,12,176,74);
    for(const [x,v] of [[0,0],[.14,.12],[.145,.03],[.17,.02],[.18,.34],[.34,.12],[.36,0],[.81,0],[1,.15]])g.addColorStop(x,'rgba(194,238,250,'+v+')');
    c.fillStyle=g;c.fillRect(0,0,192,192);
  });
  const sheen=mesh(receiver,plane,flat(0xd8faff,{transparent:true,map:reflection,opacity:.52,depthWrite:false}),cx,1.56,1.402,false);
  sheen.scale.set(2.66,2.23,1);sheen.renderOrder=3;
  const warm=add(scene,new T.PointLight(0xff7022,1,3.58),cx,2.33,.21);
  const led=spark(scene,cx,.43,1.53,4.3,.66,0xff7317,.32);
  batch(base);batch(track);
  const carrier=group(scene);
  box(carrier,0,0,0,1.055,.063,1.075,chrome,.031);
  box(carrier,0,0,.54,.866,.034,.016,hot);
  const piston=box(scene,2,level-.086,0,1,.057,.23,steel,.013);
  const items=Array.from({length:11},()=>({box:parcel(scene),floor:shade(scene,0,0,0,1.83,1.66,.75,0x000000)}));
  return function frame(dt){
    if(playing){time=Math.min(duration,time+dt);replay.disabled=false}

    if(time>=duration && playing){playing=false;controls()}
    const t=time, speed=2.03;let stored=0,light=0;
    const side=detail?1:0;
    angle=media.matches?side:mix(angle,side,1-Math.exp(-dt*5.4));
    if(Math.abs(angle-side)<.001)angle=side;
    carrier.visible=piston.visible=false;
    items.forEach(({box:o,floor},i)=>{
      const arrival=first+i*interval;
      const u=t-arrival;
      const stopping=i>=8;
      const x0=1.48+speed*(stopping?Math.min(u,-1.83-(i-8)*interval):u);
      const ex=cx+(i%2?-.57:.57),ez=(i%4)<2?-.57:.57;
      const dock=.413+(i>=4?1.025:0);
      const carried=stopping?0:ease(u/.87);
      const x=u<0 || stopping ? x0:mix(1.48,ex,carried);
      const z=ez*ease((x-.04)/1.44);
      const fall=stopping?0:Math.max(0,u-.905);
      const height=level-dock,impact=Math.sqrt(height/17.2);
      const bounce=fall>impact?.038*Math.sin(Math.PI*clamp((fall-impact)/.111)):0;
      const y=level-Math.min(height,17.2*fall*fall)+bounce;
      if(fall>=impact)stored++;
      o.visible=floor.visible=x>left-.42;
      if(!o.visible)return;
      const shrink=clamp((x-left+.42)/.84);
      const size=.998*ease(shrink);
      o.scale.setScalar(size);o.position.set(x,y+size/2,z);
      floor.position.set(x,x<1.98?level+.006:dock+.009,z);
      floor.material.opacity=size*(x<1.98?.68:.58*clamp(1-(y-dock)/2));
      if(!stopping && u>=0 && u<1.19){
        const retract=ease((u-.863)/.249);
        const len=Math.max(.012,(x-1.46)*(1-retract));
        carrier.visible=piston.visible=true;
        carrier.position.set(1.46+len,level-.043,z);carrier.scale.x=1-retract;
        piston.position.set(1.46+len/2,level-.086,z);piston.scale.x=len;
      }
      light=Math.max(light,clamp(1-Math.abs(x-gate)/.68));
    });
    bars.forEach((b,i)=>b.visible=(i%8)<stored);
    led.material.opacity=stored===8?.72:stored*.036;
    warm.intensity=.39+stored*.36;
    beamMat.opacity=.061+.32*light; scanner.intensity=1.5+light*6;
    updateTime(stored);
    draw(mix(13.05,11.5,angle),mix(7.41,8.54,angle),-.39,2.31,mix(-.388,.628,angle),mix(.352,.574,angle));
    return playing||angle!==side;
  }
}


// Work only while visible. Static views remain readable without WebGL or motion.
const first=1.93,interval=1.31,duration=first+interval*7+1.65;
const play=$('[data-play]'),angleBtn=$('[data-view]'),replay=$('[data-replay]'),scrub=$('[data-seek]');
let playing=!media.matches,time=playing?0:duration,detail=false,angle=0;
function controls(){
  const action=playing?msg('Pausar','Pause'):time>=duration?msg('Repetir','Replay'):msg('Reproducir','Play');
  play.setAttribute('aria-label',action);
  play.title=action;
  play.dataset.state=playing?'pause':time>=duration?'replay':'play';
  angleBtn.setAttribute('aria-pressed',String(detail));
  angleBtn.querySelector('span').textContent=detail?msg('Vista original','Original view'):msg('Otro ángulo','Change view');
  replay.disabled=time===0;
}
function updateTime(stored){
  const pct=100*time/duration;
  scrub.value=pct.toFixed(1);scrub.style.setProperty('--progress',pct+'%');
  scrub.setAttribute('aria-valuetext',msg(stored+' de 8 cajas en el cubo',stored+' of 8 boxes in the cube'));
  lower.classList.toggle('complete',stored===8);
}
function connect(host,build){
  const canvas=host.querySelector('canvas');
  let state,animate,visible=false,raf=0,previous=0,failed=false,dirty=true;
  function tick(now){
    raf=0;
    if(!visible||document.hidden||failed){previous=0;return}
    const dt=previous?Math.min(.09,(now-previous)/1000):.016;
    previous=now;
    try{
      if(!state){
        state=studio(canvas,host===lower);
        animate=build(state,canvas);
        dirty=true;
      }
      if(dirty){state.resize();dirty=false}
      const again=animate(dt);
      host.classList.add('rendered');
      if(again)request();else previous=0;
    }catch(e){
      console.warn('3D view unavailable',e);
      failed=true;host.classList.remove('rendered');
    }
  }
  function request(){
    if(!raf && !failed && !document.hidden && visible)raf=requestAnimationFrame(tick);
  }
  function changed(){dirty=true;request()}
  new ResizeObserver(changed).observe(canvas);
  new IntersectionObserver(([e])=>{
    visible=e.isIntersecting && (host!==lower || e.intersectionRatio>=.37 || canvas.clientHeight>innerHeight*1.7 || !playing);
    if(!visible)previous=0;
    request();
  },{threshold:[0,.37]}).observe(canvas);
  document.addEventListener('visibilitychange',()=>{previous=0;request()});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();failed=true;host.classList.remove('rendered')});
  canvas.addEventListener('webglcontextrestored',()=>{failed=false;changed()});
  return request;
}
const requestDoors=connect(picker,buildDocks),requestLine=connect(lower,buildLine);
function choose(value){
  doors=Math.max(1,Math.min(MAX,value));
  less.disabled=doors===1;more.disabled=doors===MAX;
  const n=doors*PER_DOOR;
  readout.textContent=names(doors);
  line.textContent=doors===MAX?line.dataset.held:line.dataset.leak;
  const text=msg(n+' cajas dentro del canal autorizado y '+(MARKS-n)+' en el mercado gris.',n+' boxes in the authorized channel and '+(MARKS-n)+' on the grey market.');
  count.textContent=text;
  picker.querySelector('canvas').setAttribute('aria-label',names(doors)+'. '+text);
  picker.querySelectorAll('.flat-door').forEach((d,i)=>d.classList.toggle('raised',i<doors));
  picker.querySelectorAll('.flat-parcel').forEach((d,i)=>d.classList.toggle('in',i<n));
  requestDoors();
}
less.addEventListener('click',()=>choose(doors-1));
more.addEventListener('click',()=>choose(doors+1));
choose(doors);
function start(){time=0;playing=true;controls();requestLine()}
play.addEventListener('click',()=>{
  if(time>=duration)return start();
  playing=!playing;controls();requestLine();
});
replay.addEventListener('click',start);
angleBtn.addEventListener('click',()=>{detail=!detail;controls();requestLine()});
scrub.addEventListener('input',()=>{
  playing=false;time=Number(scrub.value)*duration/100;controls();requestLine();
});
media.addEventListener('change',()=>{
  playing=!media.matches;time=playing?0:duration;
  controls();requestLine();requestDoors();
});
controls();
