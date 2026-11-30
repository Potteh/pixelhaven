import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js';
const scene=new T.Scene();scene.background=new T.Color(0x182538);
const renderer=new T.WebGLRenderer({antialias:true});renderer.setSize(1000,660);renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
const camera=new T.OrthographicCamera(-10,10,6.6,-6.6,.1,100);camera.position.set(16,18,16);camera.lookAt(4.5,0,4.5);
scene.add(new T.HemisphereLight(0xfff3dd,0x647895,2));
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
else if(/lamp/.test(k)){part(g,0,.06,0,.45,.12,.45,0x92724d);part(g,0,.65,0,.08,1.2,.08,0x92724d);part(g,0,1.2,0,.38,.25,.38,0xffdc91,sphereGeo)}
else {part(g,0,.45,0,.78,.9,.78,c);part(g,0,.91,0,.8,.08,.8,0xc4d1dc)}
g.rotation.y=-(Number(f.rotation)||0)*Math.PI/2;return g}
function avatar(p){const g=new T.Group(),a=p.user.avatar||{};const skin=a.skin||'#e8ad7d',shirt=a.shirt||'#4b86e8',hair=a.hair||'#493323';
part(g,0,1.05,0,.29,.34,.27,skin,sphereGeo);part(g,0,1.24,-.035,.30,.16,.28,hair,sphereGeo);part(g,0,.64,0,.46,.48,.27,shirt);
g.userData.arms=[];g.userData.legs=[];for(const x of [-.29,.29]){const pivot=new T.Group();pivot.position.set(x,.86,0);g.add(pivot);part(pivot,0,-.21,0,.13,.43,.13,skin);g.userData.arms.push(pivot)}
for(const x of [-.13,.13]){const pivot=new T.Group();pivot.position.set(x,.45,0);g.add(pivot);part(pivot,0,-.22,0,.17,.44,.19,a.pantsColor||'#425674');part(pivot,0,-.395,.07,.19,.11,.3,a.shoeColor||'#1c2535');g.userData.legs.push(pivot)}
for(const x of [-.10,.10])part(g,x,1.09,.24,.035,.045,.025,0x282631);return g}
let key='',objects=new Map(),ground;
function rebuild(){world.clear();objects.clear();const w=Number(room?.room_width)||10,h=Number(room?.room_height)||10;ground=part(world,(w-1)/2,-.15,(h-1)/2,w,.3,h,room?.floor_color||'#b3b8c8');for(let x=0;x<w;x++)for(let z=0;z<h;z++)part(world,x,-.025,z,.98,.05,.98,(x+z)%2?room?.floor_color||'#b3b8c8':0xa5aebc);part(world,(w-1)/2,1.4,-.55,w,2.8,.12,room?.wall_color||'#827b8f');part(world,-.55,1.4,(h-1)/2,.12,2.8,h,room?.wall_color||'#827b8f');}
const ray=new T.Raycaster(),mouse=new T.Vector2();
renderer.domElement.addEventListener('click',e=>{if(!room)return;const r=renderer.domElement.getBoundingClientRect();mouse.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(mouse,camera);const hit=ray.intersectObject(ground)[0];if(!hit)return;const x=Math.round(hit.point.x),y=Math.round(hit.point.z);const p=tile(x,y),b=canvas.getBoundingClientRect();clickTile({clientX:b.left+p.x*b.width/1000,clientY:b.top+p.y*b.height/660})});
const el=renderer.domElement;el.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:contain;z-index:1';const wrap=canvas.parentElement;wrap.insertBefore(el,canvas.nextSibling);canvas.style.opacity='0';
const toggle=document.createElement('button');toggle.textContent='2D / 3D';toggle.type='button';document.querySelector('.furnitureTools')?.append(toggle);toggle.onclick=()=>{el.hidden=!el.hidden;canvas.style.opacity=el.hidden?'1':'0'};
let lastFrame=performance.now();function frame(){requestAnimationFrame(frame);const now=performance.now(),dt=Math.min(.05,(now-lastFrame)/1000);lastFrame=now;if(el.hidden||!room)return;const next=JSON.stringify([room.id,room.floor_color,room.wall_color,room.room_width,room.room_height]);if(next!==key){key=next;rebuild()}
const active=new Set();for(const [id,f] of furniture.map(f=>['f'+f.id,f]).concat([...players].map(([id,p])=>['p'+id,p]))){active.add(id);const isPlayer=id[0]==='p',sig=JSON.stringify(isPlayer?f.user.avatar:[f.kind,f.rotation]);let o=objects.get(id);if(!o||o.sig!==sig){if(o)world.remove(o.g);o={sig,g:isPlayer?avatar(f):model(f)};objects.set(id,o);world.add(o.g);o.g.position.set(f.x,0,f.y)}if(isPlayer){const g=o.g,dx=f.x-g.position.x,dz=f.y-g.position.z,dist=Math.hypot(dx,dz),walking=dist>.015; if(dist>4){g.position.x=f.x;g.position.z=f.y}else if(walking){const step=Math.min(dist,dt*5.5);g.position.x+=dx/dist*step;g.position.z+=dz/dist*step;const angle=Math.atan2(dx,dz),delta=Math.atan2(Math.sin(angle-g.rotation.y),Math.cos(angle-g.rotation.y));g.rotation.y+=delta*Math.min(1,dt*15)}else{g.position.x=f.x;g.position.z=f.y}g.position.y=f.pose?.seatId ? .3 : 0;const swing=walking?Math.sin(now*.018)*.55:0;g.userData.legs?.forEach((l,i)=>l.rotation.x=swing*(i?1:-1));g.userData.arms?.forEach((l,i)=>l.rotation.x=swing*(i?-1:1));}else{o.g.position.set(f.x,(Number(f.stack_height)||0)/48,f.y)}}
for(const [id,o] of objects)if(!active.has(id)){world.remove(o.g);objects.delete(id)}renderer.render(scene,camera)}
frame();
