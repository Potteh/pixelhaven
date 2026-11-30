import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js';
const scene=new T.Scene();scene.background=new T.Color(0x182538);
const renderer=new T.WebGLRenderer({antialias:true});renderer.setSize(1000,660);renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
let camera=new T.OrthographicCamera(-10,10,6.6,-6.6,.1,100);camera.position.set(16,18,16);camera.lookAt(4.5,0,4.5);
const ambient=new T.HemisphereLight(0xfff3dd,0x647895,2);scene.add(ambient);
const sun=new T.DirectionalLight(0xffe1bd,3);sun.position.set(-4,15,6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15});scene.add(sun);
const world=new T.Group();scene.add(world);
const boxGeo=new T.BoxGeometry(1,1,1),sphereGeo=new T.SphereGeometry(1,16,12),materials=new Map();
function mat(c){if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.72}));return materials.get(c)}
function part(g,x,y,z,w,h,d,c,geo=boxGeo){const m=new T.Mesh(geo,mat(c));m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=true;m.receiveShadow=true;g.add(m);return m}
function model(f){const g=new T.Group(),k=f.kind;
const colors={sofa:0xb85d75,club_sofa:0x6d52a3,chair:0x437e9b,bed:0x8eacc7,table:0xb78658,plant:0x43895b};const c=colors[k]||0x8d9fb4;
if(/sofa|chair|throne/.test(k)){const w=k.includes('sofa')?1.8:.85;part(g,0,.28,0,w,.45,.85,c);part(g,0,.75,-.34,w,.65,.22,c);for(const x of [-w/2+.1,w/2-.1])part(g,x,.53,0,.2,.35,.85,c)}
else if(k==='table'){part(g,.5,.75,0,1.85,.14,.85,c);for(const x of [-.25,1.25])for(const z of [-.3,.3])part(g,x,.36,z,.12,.72,.12,0x694a35)}
else if(k==='bed'){part(g,.5,.23,.5,1.85,.35,1.85,0x795b46);part(g,.5,.48,.5,1.8,.25,1.8,c);part(g,.5,.65,-.1,1.4,.18,.45,0xfff1dc)}
else if(/plant/.test(k)){part(g,0,.25,0,.45,.5,.45,0xb47c53);part(g,0,.85,0,.48,.55,.48,c,sphereGeo)}
else if(/fridge|refrigerator/.test(k)){part(g,0,.95,0,.8,1.9,.78,0xe2e8ee);part(g,0,1.43,.405,.75,.75,.05,0xf4f5f6);part(g,0,.57,.405,.75,.94,.05,0xc6d3df);for(const y of [.8,1.5])part(g,.27,y,.46,.065,.25,.07,0x536578)}else if(/arcade/.test(k)){part(g,0,.8,0,.78,1.6,.75,0x4a3978);part(g,0,1.22,.39,.59,.46,.04,0x182b40);part(g,0,.83,.48,.7,.12,.36,0x8a66bd);part(g,-.18,.96,.52,.08,.16,.08,0xe85d64);part(g,.19,.92,.52,.11,.05,.11,0xffd96c)}else if(/bookshelf|bookcase/.test(k)){part(g,0,.9,-.27,.9,1.8,.15,0x80583b);for(const x of [-.43,.43])part(g,x,.9,0,.1,1.8,.65,0x80583b);for(let y=.12;y<1.8;y+=.52){part(g,0,y,0,.9,.09,.65,0xb8895d);for(let i=0;i<5;i++)part(g,-.31+i*.15,y+.22,-.05,.12,.32,.34,[0x9c5364,0x447f91,0xd3ad66][i%3])}}else if(/fountain|pool/.test(k)){part(g,0,.12,0,1.8,.24,1.8,0x9aabba);const water=part(g,0,.25,0,1.58,.035,1.58,0x429cc5);water.material=new T.MeshStandardMaterial({color:0x429cc5,metalness:.25,roughness:.18});g.userData.water=water;for(let i=0;i<4;i++){const drop=part(g,0,.4,0,.055,.10,.055,0x91d9ef,sphereGeo);(g.userData.drops??=[]).push(drop)}}else if(/lamp/.test(k)){part(g,0,.06,0,.45,.12,.45,0x92724d);part(g,0,.65,0,.08,1.2,.08,0x92724d);part(g,0,1.2,0,.38,.25,.38,0xffdc91,sphereGeo)}
else {part(g,0,.45,0,.78,.9,.78,c);part(g,0,.91,0,.8,.08,.8,0xc4d1dc)}
g.rotation.y=-(Number(f.rotation)||0)*Math.PI/2;return g}
// Contoured ring meshes with shared vertices and smooth surface normals.
const sculptCache=new Map();
function sculptGeometry(name,rings,shape){
 if(sculptCache.has(name))return sculptCache.get(name);
 const v=[],idx=[],N=40;
 for(let j=0;j<rings.length;j++){const [y,rx,rz,offset=0]=rings[j];for(let k=0;k<N;k++){const t=k/N*Math.PI*2;const [x,z]=shape?shape(Math.cos(t),Math.sin(t),y):[Math.cos(t),Math.sin(t)];v.push(x*rx,y,z*rz+offset)}}
 for(let j=0;j<rings.length-1;j++)for(let k=0;k<N;k++){const a=j*N+k,b=j*N+(k+1)%N,c=b+N,d=a+N;idx.push(a,d,b,b,d,c)}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(idx);geo.computeVertexNormals();sculptCache.set(name,geo);return geo;
}
const faceGeo=sculptGeometry('face',[[-1,.001,.001],[-.93,.30,.39],[-.79,.61,.68],[-.57,.83,.86],[-.28,.96,.97],[0,1,1],[.28,.98,.97],[.55,.90,.88],[.78,.72,.71],[.94,.40,.42],[1,.001,.001]],(x,z,y)=>[Math.sign(x)*Math.pow(Math.abs(x),.84),Math.sign(z)*Math.pow(Math.abs(z),.83)]);
const torsoGeo=sculptGeometry('tailored-shirt',[[-1,.001,.001],[-.94,.88,.89],[-.65,.91,.96],[-.25,.88,.95],[.15,.94,1],[.55,1,.95],[.77,.86,.79],[.94,.45,.58],[1,.001,.001]]);
const hairGeo=sculptGeometry('hair-cap',[[-1,.001,.001],[-.82,.80,.80],[-.48,1,.98],[0,1,1],[.45,.91,.92],[.78,.68,.73],[.96,.32,.40],[1,.001,.001]],(x,z,y)=>{const ripple=1+.025*Math.cos(Math.atan2(z,x)*9);return [x*ripple,z*ripple]});
const limbGeo=sculptGeometry('limb',[[-1,.001,.001],[-.92,.65,.70],[-.65,.91,.92],[0,1,1],[.65,.94,.96],[.92,.65,.70],[1,.001,.001]]);
function avatar(p){
 const g=new T.Group(),a=p.user.avatar||{},skin=a.skin||'#e8ad7d',shirt=a.shirt||'#4b86e8',hair=a.hair||'#493323',pants=a.pantsColor||'#425674',shoe=a.shoeColor||'#1c2535';
 const ell=(parent,x,y,z,w,h,d,c)=>part(parent,x,y,z,w,h,d,c,sphereGeo);
 // Compact stylized hotel avatar with a large sculpted head.
 part(g,0,1.12,0,.365,.385,.32,skin,faceGeo);
 for(const x of [-.35,.35])ell(g,x,1.10,0,.065,.10,.075,skin);
 const style=a.hairstyle||'short';
 if(style!=='bald'){
 const strandColor=new T.Color(hair).lerp(new T.Color(0xffffff),.09).getHex();
 for(let i=0;i<7;i++){const t=(i-3)*.09;const curve=new T.CatmullRomCurve3([new T.Vector3(t,1.49,-.13),new T.Vector3(t-.035,1.55,.02),new T.Vector3(t-.065,1.48,.17),new T.Vector3(t-.08,1.37,.25)]);const strand=new T.Mesh(new T.TubeGeometry(curve,12,.014,6,false),mat(strandColor));g.add(strand)}
 part(g,0,1.34,-.045,.38,.235,.33,hair,hairGeo);
 ell(g,-.22,1.28,.13,.17,.19,.22,hair);
 if(/long|bob|pony/i.test(style)){for(const x of [-.29,.29])ell(g,x,1.04,-.13,.13,.33,.19,hair)}
 if(/spik|mess/i.test(style))for(let i=0;i<5;i++)ell(g,(i-2)*.12,1.49+(i%2)*.05,-.03,.09,.13,.13,hair);
 }
 for(const x of [-.125,.125]){
 ell(g,x,1.15,.275,.071,.086,.024,0xfff8ef);
 ell(g,x+.012,1.15,.296,.035,.052,.012,0x302b35);
 ell(g,x+.022,1.17,.308,.012,.014,.006,0xffffff);
 ell(g,x,1.265,.276,.085,.021,.023,hair);
 }
 ell(g,0,1.065,.32,.047,.055,.048,skin);
 ell(g,0,.995,.286,.075,.023,.025,0x814b43);
 if(/glass/i.test(a.accessory||'')){for(const x of [-.125,.125]){const ring=new T.Mesh(new T.TorusGeometry(.09,.013,8,24),mat(0x292d39));ring.position.set(x,1.15,.335);g.add(ring)}part(g,0,1.15,.335,.09,.025,.025,0x292d39)}
 ell(g,0,.78,0,.13,.13,.13,skin);
 part(g,0,.59,0,.255,.27,.155,shirt,torsoGeo);
 part(g,0,.43,0,.43,.13,.27,shirt);
 const seam=new T.Color(shirt).lerp(new T.Color(0x111827),.24).getHex();
 for(const x of [-.18,.18])part(g,x,.49,.13,.012,.13,.012,seam);
 part(g,0,.445,.139,.35,.014,.014,seam);
 const collar=new T.Mesh(new T.TorusGeometry(.125,.023,8,24),mat(seam));collar.rotation.x=Math.PI/2;collar.position.set(0,.79,0);g.add(collar);
 if(/tee|shirt|jacket/i.test(a.outfit||'tee'))part(g,.11,.64,.151,.095,.085,.015,seam);
 if(/hood/i.test(a.outfit||''))ell(g,0,.79,-.12,.23,.12,.13,shirt);
 if(/jacket/i.test(a.outfit||''))part(g,0,.61,.151,.045,.30,.025,0xf1e5d3);
 g.userData.arms=[];g.userData.legs=[];
 for(const x of [-.255,.255]){const pivot=new T.Group();pivot.position.set(x,.73,0);g.add(pivot);ell(pivot,0,-.085,0,.095,.13,.105,shirt);part(pivot,0,-.22,0,.067,.13,.075,skin,limbGeo);ell(pivot,0,-.33,.015,.082,.085,.085,skin);g.userData.arms.push(pivot)}
 for(const x of [-.115,.115]){const pivot=new T.Group();pivot.position.set(x,.40,0);g.add(pivot);part(pivot,0,-.14,0,.103,.18,.105,pants,limbGeo);ell(pivot,0,-.32,.065,.116,.075,.17,shoe);part(pivot,0,-.365,.065,.20,.035,.27,0xe0ddd7);g.userData.legs.push(pivot)}
 g.scale.y=1.06;return g;
}
let key='',objects=new Map(),ground;const walls=[];function disposeModel(g){g.traverse(m=>{if(m.isMesh&&!['BoxGeometry','SphereGeometry'].includes(m.geometry.type)&&![...sculptCache.values()].includes(m.geometry))m.geometry.dispose();if(m.isMesh&&m===g.userData.water)m.material.dispose()})}
function rebuild(){for(const o of objects.values())disposeModel(o.g);world.clear();objects.clear();walls.length=0;const w=Number(room?.room_width)||10,h=Number(room?.room_height)||10;ground=part(world,(w-1)/2,-.15,(h-1)/2,w,.3,h,room?.floor_color||'#b3b8c8');for(let x=0;x<w;x++)for(let z=0;z<h;z++)part(world,x,-.025,z,.98,.05,.98,(x+z)%2?room?.floor_color||'#b3b8c8':0xa5aebc);for(const side of ['north','west','south','east']){const g=new T.Group(),horizontal=side==='north'||side==='south',edge=side==='north'||side==='west'?-.55:(horizontal?h:w)-.45;g.position.set(horizontal?(w-1)/2:edge,0,horizontal?edge:(h-1)/2);if(!horizontal)g.rotation.y=Math.PI/2;const length=horizontal?w:h;part(g,0,1.4,0,length,2.8,.12,room?.wall_color||'#827b8f');part(g,0,.12,0,length,.24,.18,0x424b60);part(g,0,2.82,0,length,.10,.20,0xd3c8b9);for(let i=1;i<length;i+=2)part(g,i-length/2,1.5,0,.035,2.5,.15,0x9297a5);world.add(g);walls.push({side,g})}}
const ray=new T.Raycaster(),mouse=new T.Vector2();
renderer.domElement.addEventListener('click',e=>{if(!room)return;const r=renderer.domElement.getBoundingClientRect();mouse.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(mouse,camera);const hit=ray.intersectObject(ground)[0];if(!hit)return;const x=Math.round(hit.point.x),y=Math.round(hit.point.z);const p=tile(x,y),b=canvas.getBoundingClientRect();clickTile({clientX:b.left+p.x*b.width/1000,clientY:b.top+p.y*b.height/660})});
const el=renderer.domElement;el.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:contain;z-index:1';const wrap=canvas.parentElement;wrap.insertBefore(el,canvas.nextSibling);canvas.style.opacity='0';
const toggle=document.createElement('button');toggle.textContent='2D / 3D';toggle.type='button';document.querySelector('.furnitureTools')?.append(toggle);toggle.onclick=()=>{el.hidden=!el.hidden;canvas.style.opacity=el.hidden?'1':'0'};
let drag=null,suppressClick=false;el.addEventListener('contextmenu',e=>e.preventDefault());el.addEventListener('pointerdown',e=>{if(e.button!==2&&!(e.button===0&&e.shiftKey))return;drag={x:e.clientX,angle:azimuth};el.setPointerCapture(e.pointerId);e.preventDefault()});el.addEventListener('pointermove',e=>{if(!drag)return;azimuth=drag.angle-(e.clientX-drag.x)*.008;suppressClick=true;updateCamera()});el.addEventListener('pointerup',()=>{drag=null;setTimeout(()=>suppressClick=false,0)});el.addEventListener('pointercancel',()=>{drag=null;suppressClick=false});el.addEventListener('click',e=>{if(suppressClick){e.stopImmediatePropagation();e.preventDefault()}},true);const controls=document.createElement('div');controls.style.cssText='position:absolute;right:12px;bottom:12px;z-index:5;display:flex;gap:5px';wrap.append(controls);
let azimuth=Math.PI/4,zoom=1,view='Hotel',lighting='Auto';const ortho=camera,perspective=new T.PerspectiveCamera(65,1000/660,.08,100);const follow=new T.Vector3();let followReady=false;const ownModel=()=>objects.get('p'+socket?.id)?.g;function switchView(){view=({Hotel:'Third person','Third person':'First person','First person':'Hotel'})[view];camera=view==='Hotel'?ortho:perspective;followReady=false;updateCamera();viewButton.textContent=view}function followCamera(dt){const g=ownModel();if(view==='Hotel'||!g)return;const target=g.position.clone();if(!followReady){follow.copy(target);followReady=true}else follow.lerp(target,1-Math.exp(-dt*12));const a=azimuth;const first=view==='First person',distance=first?.12:Math.max(2,5/zoom);camera.position.set(follow.x-Math.sin(a)*distance,follow.y+(first?1.48:3.4),follow.z-Math.cos(a)*distance);camera.lookAt(follow.x+Math.sin(a)*3,follow.y+(first?1.05:.65),follow.z+Math.cos(a)*3);camera.updateMatrixWorld();g.visible=!first}function updateLighting(){const hour=new Date().getHours(),night=lighting==='Night'||(lighting==='Auto'&&(hour<6||hour>=19));sun.intensity=night?.65:3;sun.color.set(night?0x9ebaff:0xffe1bd);ambient.intensity=night?1.05:2;scene.background.set(night?0x0c1528:0x182538)}
function updateCamera(){if(view!=='Hotel'){for(const {g} of walls)g.visible=true;return}const g=ownModel();if(g)g.visible=true;const w=Number(room?.room_width)||10,h=Number(room?.room_height)||10,cx=(w-1)/2,cz=(h-1)/2;camera.position.set(cx+Math.sin(azimuth)*16,18,cz+Math.cos(azimuth)*16);camera.lookAt(cx,0,cz);const span=Math.max(w,h);camera.zoom=zoom*10/span;camera.updateProjectionMatrix();for(const {side,g} of walls)g.visible=side==='north'?Math.cos(azimuth)>=0:side==='south'?Math.cos(azimuth)<0:side==='west'?Math.sin(azimuth)>=0:Math.sin(azimuth)<0}
for(const [label,action] of [['↶',()=>azimuth-=Math.PI/4],['↷',()=>azimuth+=Math.PI/4],['+',()=>zoom=Math.min(2.4,zoom+.15)],['−',()=>zoom=Math.max(.65,zoom-.15)],['Reset',()=>{azimuth=Math.PI/4;zoom=1}]] ){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>{action();updateCamera()};controls.append(b)}
const viewButton=document.createElement('button');viewButton.type='button';viewButton.textContent=view;viewButton.onclick=switchView;controls.append(viewButton);const lightButton=document.createElement('button');lightButton.type='button';lightButton.textContent='Light: Auto';lightButton.onclick=()=>{lighting=({Auto:'Day',Day:'Night',Night:'Auto'})[lighting];lightButton.textContent='Light: '+lighting;updateLighting()};controls.append(lightButton);el.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.65,Math.min(2.4,zoom-e.deltaY*.001));updateCamera()},{passive:false});
const labels=document.createElement('div');labels.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:3;overflow:hidden';wrap.append(labels);
const labelMap=new Map(),project=new T.Vector3();
function socialLabel(id,p,g){let n=labelMap.get(id);if(!n){n=document.createElement('div');n.style.cssText='position:absolute;transform:translate(-50%,-100%);text-align:center;font:600 12px system-ui;max-width:220px';const chat=document.createElement('div'),name=document.createElement('div');chat.style.cssText='background:#fff;color:#263344;padding:6px 10px;border-radius:9px;margin-bottom:5px;overflow-wrap:anywhere';name.style.cssText='display:inline-block;background:#17243cdd;color:white;padding:3px 8px;border-radius:8px';n.append(chat,name);labels.append(n);labelMap.set(id,n)}
 const [chat,name]=n.children;name.textContent=(p.user.role==='moderator'?'MOD-':'')+(p.user.username||'Guest');const entry=chatBubbles.get(p.socketId),messages=entry?.messages?.filter(m=>m.until>Date.now())||[];chat.textContent=messages.map(m=>m.text).join(' · ');chat.hidden=!messages.length;
 project.copy(g.position);project.y+=1.82;project.project(camera);n.style.left=((project.x+1)*50)+'%';n.style.top=((1-project.y)*50)+'%';n.hidden=Math.abs(project.x)>1||Math.abs(project.y)>1||project.z>1}
let lastFrame=performance.now();function frame(){requestAnimationFrame(frame);const now=performance.now(),dt=Math.min(.05,(now-lastFrame)/1000);lastFrame=now;labels.hidden=el.hidden||!room;controls.hidden=el.hidden||!room;if(el.hidden||!room)return;const next=JSON.stringify([room.id,room.floor_color,room.wall_color,room.room_width,room.room_height]);if(next!==key){key=next;rebuild();followReady=false;updateCamera()}updateLighting();
const active=new Set();for(const [id,f] of furniture.map(f=>['f'+f.id,f]).concat([...players].map(([id,p])=>['p'+id,p]))){active.add(id);const isPlayer=id[0]==='p',sig=JSON.stringify(isPlayer?f.user.avatar:[f.kind,f.rotation]);let o=objects.get(id);if(!o||o.sig!==sig){if(o){world.remove(o.g);disposeModel(o.g)}o={sig,g:isPlayer?avatar(f):model(f)};objects.set(id,o);world.add(o.g);o.g.position.set(f.x,0,f.y)}if(isPlayer){const g=o.g,dx=f.x-g.position.x,dz=f.y-g.position.z,dist=Math.hypot(dx,dz),walking=dist>.015; if(dist>4){g.position.x=f.x;g.position.z=f.y}else if(walking){const step=Math.min(dist,dt*5.5);g.position.x+=dx/dist*step;g.position.z+=dz/dist*step;const angle=Math.atan2(dx,dz),delta=Math.atan2(Math.sin(angle-g.rotation.y),Math.cos(angle-g.rotation.y));g.rotation.y+=delta*Math.min(1,dt*15)}else{g.position.x=f.x;g.position.z=f.y}g.position.y=f.pose?.seatId ? .3 : 0;const swing=walking?Math.sin(now*.018)*.55:0;g.userData.legs?.forEach((l,i)=>l.rotation.x=swing*(i?1:-1));g.userData.arms?.forEach((l,i)=>{l.rotation.x=swing*(i?-1:1);l.rotation.z=0});const emote=f.emote?.until>Date.now()?f.emote.name:'';g.rotation.z=0;g.scale.y=1.06+(!walking?Math.sin(now*.003)*.012:0);if(f.pose?.seatId){g.userData.legs.forEach(l=>l.rotation.x=-Math.PI/2);g.position.y=.35}else if(emote==='wave'||emote==='cheer'){const arm=g.userData.arms[1];arm.rotation.z=2.5+Math.sin(now*.012)*.25;arm.rotation.x=-.3}else if(emote==='dance'){g.rotation.z=Math.sin(now*.009)*.12;g.userData.arms.forEach((l,i)=>l.rotation.z=(i?1:-1)*(1+Math.sin(now*.01)*.4));g.position.y=Math.abs(Math.sin(now*.008))*.12}g.visible=!(view==='First person'&&id==='p'+socket?.id);}else{o.g.position.set(f.x,(Number(f.stack_height)||0)/48,f.y);const d=o.g.userData;if(d.water){d.water.position.y=.25+Math.sin(now*.003)*.012;d.drops.forEach((m,i)=>{const t=(now*.0008+i*.25)%1;m.position.set(Math.sin(i*Math.PI/2)*t*.65,.28+Math.sin(t*Math.PI)*.85,Math.cos(i*Math.PI/2)*t*.65)})}}}
for(const [id,o] of objects)if(!active.has(id)){world.remove(o.g);disposeModel(o.g);objects.delete(id)}for(const [id,n] of labelMap)if(!active.has(id)){n.remove();labelMap.delete(id)}followCamera(dt);for(const [sid,p] of players){const g=objects.get('p'+sid)?.g;if(g){socialLabel('p'+sid,p,g);if(!g.visible)labelMap.get('p'+sid).hidden=true}}renderer.render(scene,camera)}
frame();
