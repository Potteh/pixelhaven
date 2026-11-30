const $=s=>document.querySelector(s),canvas=$('#game'),ctx=canvas.getContext('2d');
let token=localStorage.getItem('pixel_token'),me=null,socket=null,room=null,players=new Map(),furniture=[],selected=null,rotateMode=false,rotationTarget=null,catalog={},inventory=[],authRegister=false,chatBubbles=new Map();
const colors=['#e8ad7d','#a96b46','#f2cba5','#6d4535','#4b86e8','#ef7d82','#72c49a','#9b7de5','#493323','#1c2535','#f5ca59','#ffffff'];
const emoji={neon_arcade:'🎮',golden_fountain:'⛲',autumn_throne:'🍁',moon_lamp:'🌙',bookshelf:'📚',aquarium:'🐠',autumn_tree:'🍂',pumpkin_lantern:'🎃',star_rug:'⭐',chair:'🪑',sofa:'🛋️',table:'🪵',plant:'🪴',lamp:'💡',bed:'🛏️',arcade:'🕹️',club_sofa:'🛋️',royal_throne:'👑',ice_cream_machine:'🍦',fridge:'🧊',vending_machine:'🥤',teleporter:'🌀',door:'🚪',smoke_machine:'🌫️',christmas_tree:'🎄',christmas_sofa:'🛋️',christmas_fireplace:'🔥',snowman:'⛄',gift_stack:'🎁',candy_cane_lamp:'🍬',festive_rug:'❄️',gold_bar:'🪙',nickel:'🥉',quarter:'🪙'};
function toast(s){$('#toast').textContent=s;$('#toast').style.display='block';setTimeout(()=>$('#toast').style.display='none',3200)}
async function api(url,method='GET',data){const r=await fetch('/api'+url,{method,headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:data?JSON.stringify(data):undefined});const j=await r.json();if(!r.ok){const error=Error(j.error||'Request failed');error.status=r.status;throw error;}return j}
function tile(x,y,z=0){return {x:500+(x-y)*43,y:118+(x+y)*24-z}}
function diamond(x,y,fill,stroke='#ffffff22'){const p=tile(x,y);ctx.beginPath();ctx.moveTo(p.x,p.y-24);ctx.lineTo(p.x+43,p.y);ctx.lineTo(p.x,p.y+24);ctx.lineTo(p.x-43,p.y);ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.stroke()}
// Pixel Haven visual engine v2: original vector-pixel assets, depth-sorted entities.
function poly(points,fill,stroke='#27314b',line=2){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.lineWidth=line;ctx.strokeStyle=stroke;ctx.stroke()}}
function isoBox(px,py,w=22,h=18,z=18,top='#e9c995',left='#96634b',right='#b78359'){
 poly([[px,py-z],[px+w,py-z+h/2],[px,py-z+h],[px-w,py-z+h/2]],top);
 poly([[px-w,py-z+h/2],[px,py-z+h],[px,py+h],[px-w,py+h/2]],left);
 poly([[px,py-z+h],[px+w,py-z+h/2],[px+w,py+h/2],[px,py+h]],right);
}
function ellipse(x,y,rx,ry,color){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()}
function line(x1,y1,x2,y2,color,width=2){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()}
function drawAvatar(p){const pt=tile(p.x,p.y),a=p.user.avatar||{},x=pt.x,y=pt.y;
 ellipse(x,y+6,18,7,'#1d274466');
 // shoes and legs
 ctx.fillStyle='#28364e';ctx.fillRect(x-10,y-20,8,17);ctx.fillRect(x+2,y-20,8,17);
 ctx.fillStyle='#161c2c';ctx.fillRect(x-12,y-5,11,6);ctx.fillRect(x+1,y-5,12,6);
 // arms, jacket and shirt
 ctx.fillStyle=a.skin||'#e8ad7d';ctx.fillRect(x-17,y-43,7,23);ctx.fillRect(x+10,y-43,7,23);
 poly([[x-12,y-48],[x+12,y-48],[x+15,y-22],[x-15,y-22]],a.shirt||'#4b86e8','#293248',2);
 ctx.fillStyle='#ffffff55';ctx.fillRect(x-3,y-44,6,18);
 // neck and head
 ctx.fillStyle=a.skin||'#e8ad7d';ctx.fillRect(x-5,y-55,10,10);
 poly([[x-12,y-73],[x+12,y-73],[x+13,y-54],[x+8,y-48],[x-8,y-48],[x-13,y-54]],a.skin||'#e8ad7d','#543b38',2);
 // hairstyle and highlights
 poly([[x-14,y-70],[x-12,y-82],[x-4,y-85],[x+5,y-82],[x+12,y-84],[x+15,y-71],[x+10,y-67],[x+6,y-74],[x-4,y-71],[x-12,y-65]],a.hair||'#493323','#2b2431',2);
 ctx.fillStyle='#ffffff33';ctx.fillRect(x-7,y-79,8,2);
 ctx.fillStyle='#242a38';ctx.fillRect(x-7,y-62,3,3);ctx.fillRect(x+5,y-62,3,3);
 ctx.fillStyle='#a95e5c';ctx.fillRect(x-2,y-54,5,2);
 ctx.textAlign='center';ctx.font='bold 12px system-ui';const label=p.user.username,w=ctx.measureText(label).width+18;
 ctx.fillStyle='#10192de8';ctx.fillRect(x-w/2,y-105,w,20);ctx.fillStyle='#fff';ctx.fillText(label,x,y-91);
 const bubble=chatBubbles.get(p.socketId);if(bubble&&bubble.until>Date.now()){ctx.font='13px system-ui';const text=bubble.text.slice(0,40),bw=Math.min(300,ctx.measureText(text).width+24);ctx.fillStyle='#f9fbff';ctx.fillRect(x-bw/2,y-145,bw,30);ctx.fillStyle='#26334b';ctx.fillText(text,x,y-125)}
}
function drawFurniture(f){const p=tile(f.x,f.y),x=p.x,y=p.y,k=f.kind;
 ellipse(x,y+3,29,10,'#17243a55');
 if(k==='sofa'){isoBox(x,y,32,18,16,'#e99a6e','#82425b','#b45b65');isoBox(x,y-18,32,12,23,'#e96e76','#8d3958','#bc5064');isoBox(x-29,y-7,8,9,23,'#e8a16d','#a35c56','#c7775c');isoBox(x+29,y-7,8,9,23,'#e8a16d','#a35c56','#c7775c')}
 else if(k==='chair'){isoBox(x,y,17,12,14,'#e9b578','#79503d','#ae7251');isoBox(x,y-16,17,7,29,'#a65e55','#6d3b42','#864955')}
 else if(k==='table'){isoBox(x,y-12,26,15,8,'#ffe0a2','#8c5b42','#b98a59');for(const d of [-16,16])line(x+d,y-5,x+d,y+14,'#714b3f',5)}
 else if(k==='bed'){isoBox(x,y,31,23,14,'#f4e7d8','#7c5a5a','#a97c68');isoBox(x,y-9,31,16,7,'#8db9d7','#567caa','#6896bf');isoBox(x-10,y-17,12,7,5,'#ffffff','#bdcbd8','#dce5ee')}
 else if(k==='plant'){isoBox(x,y,14,10,19,'#e9b27a','#94614a','#b67a53');for(let i=0;i<7;i++){let ang=i*Math.PI*2/7;line(x,y-23,x+Math.cos(ang)*20,y-44+Math.sin(ang)*10,'#2b684d',6);ellipse(x+Math.cos(ang)*20,y-44+Math.sin(ang)*10,9,5,i%2?'#4fa66b':'#75c97b')}}
 else if(k==='lamp'){isoBox(x,y,11,9,8,'#d9aa6b','#87634d','#b28b63');line(x,y-9,x,y-47,'#e9c99b',4);poly([[x-14,y-50],[x+14,y-50],[x+9,y-35],[x-9,y-35]],'#ffe6a4','#a67954');ellipse(x,y-39,22,10,'#ffd27d22')}
 else if(k==='arcade'){isoBox(x,y-14,19,12,44,'#7b75d9','#383d82','#5253ac');poly([[x-12,y-60],[x+12,y-60],[x+12,y-38],[x-12,y-38]],'#1b2a4b','#161b39');ctx.fillStyle='#5ae7dc';ctx.fillRect(x-8,y-56,16,12);ctx.fillStyle='#ffd579';ctx.fillRect(x-4,y-32,8,4)}
 else if(k==='neon_arcade'){isoBox(x,y-14,19,12,44,'#c457f7','#44205e','#8136b2');poly([[x-13,y-61],[x+13,y-61],[x+13,y-36],[x-13,y-36]],'#131a3d','#f174ff',3);ctx.fillStyle='#55f7ff';ctx.fillRect(x-9,y-57,18,14);ellipse(x,y-28,5,3,'#ffcf50')}
 else if(k==='golden_fountain'){isoBox(x,y,29,20,12,'#ffe38a','#8d602d','#cfa047');ellipse(x,y-17,24,9,'#73dfff');line(x,y-19,x,y-62,'#e7c16d',7);ellipse(x,y-61,12,6,'#ffec9b');for(const d of [-18,18])line(x,y-55,x+d,y-26,'#91eaff',3)}
 else if(k==='autumn_throne'){isoBox(x,y,24,16,20,'#db9c4d','#77442b','#a96739');isoBox(x,y-25,24,10,42,'#d36b32','#783b30','#b8562d');ellipse(x,y-62,12,7,'#ffc75e')}
 else if(k==='moon_lamp'){isoBox(x,y,12,9,8,'#d8d9ee','#5b6385','#8994b5');line(x,y-7,x,y-40,'#9aa8d5',4);ellipse(x,y-48,17,18,'#f4e6a6');ellipse(x+7,y-53,14,17,'#202541')}
 else if(k==='bookshelf'){isoBox(x,y-15,26,12,62,'#c9945b','#5e3d33','#98613f');for(const dy of [-68,-44,-20]){line(x-17,y+dy,x+17,y+dy,'#f4c27b',5);for(let j=-2;j<=2;j++){ctx.fillStyle=['#e76868','#71b7c7','#9d8fd6','#e9d087','#76b98e'][j+2];ctx.fillRect(x+j*7-3,y+dy-18,6,16)}}}
 else if(k==='aquarium'){isoBox(x,y-18,28,17,35,'#7bd8e9','#32677b','#4b9cb5');poly([[x-21,y-54],[x+21,y-54],[x+21,y-23],[x-21,y-23]],'#3a9dbb','#285a80');ellipse(x-6,y-40,7,4,'#ffcc72');ellipse(x+10,y-30,5,3,'#f3a66c');line(x,y-22,x,y-12,'#36596e',6)}
 else if(k==='autumn_tree'){isoBox(x,y,12,9,15,'#c99562','#825237','#aa724b');line(x,y-15,x,y-57,'#815338',8);for(let j=0;j<8;j++){const ang=j*Math.PI/4;ellipse(x+Math.cos(ang)*19,y-65+Math.sin(ang)*13,15,12,j%2?'#db7137':'#f3b04d')}}
 else if(k==='pumpkin_lantern'){ellipse(x,y-16,22,19,'#df7b31');line(x,y-34,x+4,y-42,'#487548',5);poly([[x-12,y-21],[x-4,y-24],[x-7,y-13]],'#372a35');poly([[x+4,y-24],[x+12,y-21],[x+7,y-13]],'#372a35');line(x-8,y-8,x+8,y-8,'#3b2933',4)}
 else if(k==='star_rug'){poly([[x,y-18],[x+10,y-6],[x+28,y-4],[x+14,y+6],[x+18,y+21],[x,y+13],[x-18,y+21],[x-14,y+6],[x-28,y-4],[x-10,y-6]],'#f1c66b','#805f91',3)}
 else isoBox(x,y,20,14,22);
}
function mixRoomColor(hex,amount){const n=parseInt(hex.slice(1),16);if(!Number.isFinite(n))return hex;const values=[(n>>16)&255,(n>>8)&255,n&255].map(v=>Math.max(0,Math.min(255,Math.round(v+(amount>0?(255-v)*amount:v*amount)))));return '#'+values.map(v=>v.toString(16).padStart(2,'0')).join('')}
function drawRoom(){
 const floorTop=tile(0,0),left=tile(0,9),right=tile(9,0),front=tile(9,9);const wall=room?.wall_color||'#827b8f',floor=room?.floor_color||'#b3b8c8',pattern=room?.floor_pattern||'checker',layout=room?.layout||'classic';
 // background atmosphere
 const bg=ctx.createLinearGradient(0,0,0,660);bg.addColorStop(0,'#263752');bg.addColorStop(1,'#101a2d');ctx.fillStyle=bg;ctx.fillRect(0,0,1000,660);
 // rear walls, original paneled wallpaper
 poly([[500,18],[887,232],[887,337],[500,121]],mixRoomColor(wall,-.12),'#34344f',3);
 poly([[500,18],[113,232],[113,337],[500,121]],wall,'#34344f',3);
 for(let i=0;i<9;i++){let t=i/9;line(500+(887-500)*t,18+(232-18)*t,500+(887-500)*t,121+(337-121)*t,'#ffffff16',2);line(500-(387*t),18+214*t,500-(387*t),121+216*t,'#ffffff16',2)}
 // picture frames on rear walls
 poly([[640,119],[710,158],[710,210],[640,171]],'#cda76e','#4a3852',4);
 poly([[649,133],[700,161],[700,195],[649,167]],'#324e71','#e9cf91',2);
 poly([[289,139],[351,105],[351,154],[289,190]],'#cda76e','#4a3852',4);
 poly([[300,145],[342,122],[342,149],[300,173]],'#4b7485','#e9cf91',2);
 // floor thickness
 poly([[70,334],[500,574],[930,334],[930,350],[500,593],[70,350]],'#536076','#283448',3);
 for(let x=0;x<10;x++)for(let y=0;y<10;y++)diamond(x,y,pattern==='solid'?floor:pattern==='wood'?((x+y)%3===0?mixRoomColor(floor,-.12):floor):pattern==='tiles'?((x+y)%2?mixRoomColor(floor,.08):mixRoomColor(floor,-.08)):((x+y)%2?floor:mixRoomColor(floor,.16)),'#8796a455');
 // subtle carpet centerpiece
 if(layout!=='studio')for(let x=layout==='lounge'?2:3;x<(layout==='lounge'?8:7);x++)for(let y=layout==='lounge'?2:3;y<(layout==='lounge'?8:7);y++){const p=tile(x,y);poly([[p.x,p.y-20],[p.x+37,p.y],[p.x,p.y+20],[p.x-37,p.y]],(x+y)%2?'#ad6e70':'#b97977','#e9c68b',1)}
 // decorative columns
 isoBox(129,316,12,7,72,'#e6d6c1','#9a92a1','#b9a9ae');isoBox(870,316,12,7,72,'#e6d6c1','#9a92a1','#b9a9ae');
}

// Pixel Haven Lobby v3: client-side decorative set dressing for the shared public lobby.
// Decorations are visual only: they do not spend coins or alter saved player furniture.
function lobbyDecor(){
 const t=(x,y)=>tile(x,y);
 const box=(x,y,w,h,z,top,left,right)=>{const p=t(x,y);isoBox(p.x,p.y,w,h,z,top,left,right)};
 const plant=(x,y,scale=1)=>{const p=t(x,y),X=p.x,Y=p.y;ellipse(X,Y+2,23*scale,8*scale,'#121e2c55');isoBox(X,Y,12*scale,8*scale,21*scale,'#e2bc84','#83604d','#b28b68');for(let i=0;i<9;i++){const a=i*Math.PI*2/9;line(X,Y-22*scale,X+Math.cos(a)*24*scale,Y-48*scale+Math.sin(a)*13*scale,'#235a48',5*scale);ellipse(X+Math.cos(a)*24*scale,Y-48*scale+Math.sin(a)*13*scale,9*scale,5*scale,i%2?'#4da96d':'#77c97c')}};
 const lamp=(x,y)=>{const p=t(x,y),X=p.x,Y=p.y;ellipse(X,Y,15,5,'#111c2b55');line(X,Y-5,X,Y-63,'#ba8e54',5);poly([[X-18,Y-65],[X+18,Y-65],[X+12,Y-45],[X-12,Y-45]],'#ffe3a1','#9c7045',3);ellipse(X,Y-46,27,11,'#f9c66a22')};
 const sofa=(x,y)=>{const p=t(x,y),X=p.x,Y=p.y;ellipse(X,Y+5,40,11,'#17233755');isoBox(X,Y,35,20,18,'#c98774','#753d51','#a5545b');isoBox(X,Y-19,35,10,29,'#a64e5c','#6a334b','#893f54');isoBox(X-31,Y-6,9,10,27,'#d89b6f','#87465a','#b9655f');isoBox(X+31,Y-6,9,10,27,'#d89b6f','#87465a','#b9655f');ellipse(X-11,Y-22,10,5,'#e4a48a');ellipse(X+12,Y-17,10,5,'#df8b84')};
 const table=(x,y)=>{const p=t(x,y),X=p.x,Y=p.y;isoBox(X,Y-9,24,13,9,'#dce9e8','#7b5e53','#a17e63');line(X-12,Y,X-12,Y+12,'#9c784e',5);line(X+12,Y,X+12,Y+12,'#9c784e',5);ellipse(X,Y-19,8,3,'#8fd7e6')};
 // Back-wall signage and gold trim, rendered into the hotel environment.
 ctx.save();ctx.shadowColor='#ffc65b';ctx.shadowBlur=14;ctx.textAlign='center';ctx.font='bold 30px system-ui';ctx.fillStyle='#f5c56c';ctx.fillText('PIXEL HAVEN',500,66);ctx.shadowBlur=0;ctx.font='bold 12px system-ui';ctx.fillStyle='#e8d8b5';ctx.fillText('THE GRAND LOBBY',500,83);ctx.restore();
 // Red runner over the central floor tiles.
 for(let x=3;x<=6;x++)for(let y=3;y<=6;y++){const q=t(x,y);poly([[q.x,q.y-19],[q.x+34,q.y],[q.x,q.y+19],[q.x-34,q.y]],(x+y)%2?'#934c60':'#ad5964','#d6a36a',2)}
 // Architectural highlights.
 line(118,233,499,24,'#d8b77e',4);line(501,24,883,233,'#d8b77e',4);
 // Furniture set dressing, in back-to-front tile order.
 const objects=[
  {x:0,y:0,fn:()=>plant(0,0,.95)},
  {x:0,y:7,fn:()=>plant(0,7,.9)},
  {x:7,y:0,fn:()=>plant(7,0,.9)},
  {x:2,y:2,fn:()=>{box(2,2,33,19,30,'#e5c78d','#624a48','#a6795a');const p=t(2,2);ctx.font='bold 12px system-ui';ctx.fillStyle='#402e39';ctx.textAlign='center';ctx.fillText('RECEPTION',p.x,p.y-38)}},
  {x:2,y:6,fn:()=>sofa(2,6)},
  {x:6,y:2,fn:()=>sofa(6,2)},
  {x:3,y:7,fn:()=>table(3,7)},
  {x:7,y:3,fn:()=>table(7,3)},
  {x:1,y:5,fn:()=>lamp(1,5)},
  {x:5,y:1,fn:()=>lamp(5,1)},
  {x:7,y:7,fn:()=>{const p=t(7,7),X=p.x,Y=p.y;ellipse(X,Y+5,40,13,'#1c3e4d55');isoBox(X,Y,32,20,18,'#c6e7ec','#567c93','#79a9bd');ellipse(X,Y-18,24,9,'#7fe2ef');for(let i=-2;i<=2;i++){const xx=X+i*9;line(xx,Y-27,xx+i*2,Y-55-Math.cos(i)*6,'#91f3ff',2)}ellipse(X,Y-57,10,5,'#d0ffff')}}
 ];
 objects.sort((a,b)=>a.x+a.y-b.x-b.y);objects.forEach(o=>o.fn());
 // Subtle warm light spots and floor gleam.
 for(const [x,y] of [[1,5],[5,1],[7,7]]){const q=t(x,y);const g=ctx.createRadialGradient(q.x,q.y,1,q.x,q.y,72);g.addColorStop(0,'#f9d88a22');g.addColorStop(1,'#f9d88a00');ctx.fillStyle=g;ctx.fillRect(q.x-72,q.y-72,144,144)}
}

const heldNames={soda:'Soda',juice:'Juice',water:'Water',icecream_vanilla:'Vanilla ice cream',icecream_strawberry:'Strawberry ice cream',icecream_chocolate:'Chocolate ice cream',carrot:'Carrot',blackcurrant:'Blackcurrant'};
function drawHeldFood(p){
 if(!p.held)return;
 const pt=window.pixelAvatarPosition?.(p.socketId)||tile(p.x,p.y);
 const x=pt.x+20,y=pt.y-51;
 ctx.save();ctx.lineWidth=1.5;ctx.strokeStyle='#3c3440';
 // Food is positioned in the avatar's hand and moves with the character.
 if(p.held.startsWith('icecream_')){
  const color={icecream_vanilla:'#fff3c9',icecream_strawberry:'#f5a2b8',icecream_chocolate:'#8b513c'}[p.held]||'#fff3c9';
  ctx.fillStyle='#d9a46c';ctx.beginPath();ctx.moveTo(x-6,y+2);ctx.lineTo(x+6,y+2);ctx.lineTo(x,y+19);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y-2,8,Math.PI,0);ctx.lineTo(x+8,y+3);ctx.lineTo(x-8,y+3);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#ffffff77';ctx.fillRect(x-3,y-7,4,2);
 }else if(['soda','juice','water'].includes(p.held)){ctx.fillStyle={soda:'#dc5b62',juice:'#f3ae52',water:'#74c4ed'}[p.held];ctx.fillRect(x-7,y-10,14,25);ctx.strokeRect(x-7,y-10,14,25);ctx.fillStyle='#f4f8ff';ctx.fillRect(x-7,y-12,14,4);ctx.fillRect(x-3,y+1,6,6)}else if(p.held==='carrot'){
  ctx.fillStyle='#ed8a2f';ctx.beginPath();ctx.moveTo(x-7,y-8);ctx.lineTo(x+7,y-8);ctx.lineTo(x,y+17);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.strokeStyle='#3c914c';ctx.lineWidth=3;for(const dx of [-5,0,5]){ctx.beginPath();ctx.moveTo(x,y-8);ctx.lineTo(x+dx,y-16);ctx.stroke()}
 }else if(p.held==='blackcurrant'){
  for(const [dx,dy] of [[-5,0],[3,-3],[0,5],[7,6]]){ctx.fillStyle='#392053';ctx.beginPath();ctx.arc(x+dx,y+dy,5,0,Math.PI*2);ctx.fill();ctx.stroke()}
  ctx.strokeStyle='#4d9b5a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y-3);ctx.lineTo(x+2,y-13);ctx.stroke();
 }
 ctx.restore();
}
const furnitureEffects=new Map(),furnitureLights=new Map();
function drawFurnitureEffect(f){
 const effect=furnitureEffects.get(f.id);if(!effect)return;
 const now=Date.now();if(effect.until<=now){furnitureEffects.delete(f.id);return}
 const p=tile(f.x,f.y),phase=now/240;
 ctx.save();
 if(effect.kind==='smoke'){
  for(let i=0;i<7;i++){const lift=(phase*8+i*17)%115;ctx.globalAlpha=.28*(1-lift/140);ctx.fillStyle=i%2?'#d5e4f2':'#9ac5e0';ctx.beginPath();ctx.arc(p.x+Math.sin(phase+i)*20,p.y-40-lift,11+i%3*4,0,Math.PI*2);ctx.fill()}
 }else if(effect.kind==='teleport'){ctx.strokeStyle='#78eaff';ctx.lineWidth=4;ctx.globalAlpha=.55+.35*Math.sin(phase);ctx.beginPath();ctx.ellipse(p.x,p.y-42,34,57,0,0,Math.PI*2);ctx.stroke()}
 else if(effect.kind==='dispense'){
  const progress=1-(effect.until-now)/2400;
  ctx.globalAlpha=Math.max(0,1-progress);
  ctx.fillStyle='#fdf1da';ctx.strokeStyle='#bc8b6b';ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(p.x-8,p.y-95-progress*30);ctx.lineTo(p.x+8,p.y-95-progress*30);ctx.lineTo(p.x,p.y-74-progress*30);ctx.closePath();ctx.fill();ctx.stroke();
  const color=effect.flavor==='icecream_strawberry'?'#f4a2bd':effect.flavor==='icecream_chocolate'?'#98634c':'#fff1c3';
  ctx.fillStyle=color;ctx.beginPath();ctx.arc(p.x,p.y-100-progress*30,11,Math.PI,0);ctx.arc(p.x,p.y-100-progress*30,9,0,Math.PI);ctx.fill();
  for(let i=0;i<5;i++){ctx.fillStyle=i%2?'#fff9d0':'#b7e6fa';ctx.beginPath();ctx.arc(p.x+Math.sin(i*4+phase)*24,p.y-80-progress*45-i*7,2.5,0,Math.PI*2);ctx.fill()}
 }else if(effect.kind==='door'){ctx.fillStyle='#a9effb55';ctx.fillRect(p.x-26,p.y-102,52,90)}
 ctx.restore();
}
function drawAmbientFurniture(f){
 if(furnitureLights.get(f.id)===false)return;
 const kind=f.kind,now=Date.now(),p=tile(f.x,f.y),t=now/1000;
 if(!['royal_throne','autumn_throne','golden_fountain','moon_lamp','christmas_tree','candy_cane_lamp','neon_arcade','smoke_machine','lamp','christmas_fireplace'].includes(kind))return;
 ctx.save();
 if(kind==='smoke_machine'){
  for(let i=0;i<3;i++){const lift=(t*15+i*31)%82;ctx.globalAlpha=.10*(1-lift/95);ctx.fillStyle='#d5e5ee';ctx.beginPath();ctx.arc(p.x+Math.sin(t+i*3)*12,p.y-40-lift,9+i*3,0,Math.PI*2);ctx.fill()}
 }else{
  const color=kind==='moon_lamp'?'#d8e8ff':kind==='christmas_tree'?'#ffe6aa':kind==='neon_arcade'?'#ff7bd8':'#ffe0a0';
  ctx.fillStyle=color;
  for(let i=0;i<4;i++){const angle=t*.9+i*Math.PI/2,glow=.45+.35*Math.sin(t*2+i);
   ctx.globalAlpha=glow;ctx.beginPath();ctx.arc(p.x+Math.cos(angle)* (kind==='christmas_tree'?23:18),p.y-55+Math.sin(angle)*19,1.6+glow*1.7,0,Math.PI*2);ctx.fill()}
  ctx.globalAlpha=.09+.05*Math.sin(t*2);ctx.beginPath();ctx.ellipse(p.x,p.y-45,kind==='golden_fountain'?46:30,kind==='christmas_tree'?55:38,0,0,Math.PI*2);ctx.fill();
 }
 ctx.restore();
}
function render(){ctx.clearRect(0,0,1000,660);drawRoom();const isLobby=room&&Number(room.id)===1;if(isLobby)lobbyDecor();const decorations=isLobby&&window.pixelLobbyObjects?window.pixelLobbyObjects:[];const entities=[...decorations.map(f=>({...f,type:'decor'})),...furniture.map(f=>({...f,type:'f'})),...players.values().map(p=>({...p,type:'player'}))].sort((a,b)=>((a.x+a.y)-(b.x+b.y))||((Number(a.stack_height)||0)-(Number(b.stack_height)||0))||((a.type==='player'?1:0)-(b.type==='player'?1:0)));for(const e of entities){if(e.type==='player'){drawAvatar(e);drawHeldFood(e)}else{window.pixelRoomFloorShadow?.(e);if(e.type==='decor')window.drawPixelLobbyObject(e);else{if(e.stack_height){ctx.save();ctx.translate(0,-Number(e.stack_height));}drawFurniture(e);drawAmbientFurniture(e);drawFurnitureEffect(e);if(e.stack_height)ctx.restore();}}}if(window.drawRoomChatBubbles)window.drawRoomChatBubbles();requestAnimationFrame(render)}requestAnimationFrame(render);
let furnitureMoveMode=false,stackPlacementMode=false;
function clickTile(e){
 if(!room)return;
 const r=canvas.getBoundingClientRect(),px=(e.clientX-r.left)*1000/r.width,py=(e.clientY-r.top)*660/r.height;
 // Avatar selection takes priority over floor bounds and furniture clicks.
 // Heads extend beyond their floor tile, including at the edges of the room.
 if(!rotateMode){
  const hit=[...players.values()].reverse().find(p=>{
   const pt=window.pixelAvatarPosition?.(p.socketId)||tile(p.x,p.y);
   return Math.abs(px-pt.x)<=24&&py>=pt.y-90&&py<=pt.y+10;
  });
  if(hit){window.pixelShowPlayer?.({id:hit.user.id,username:hit.user.username,role:hit.user.role});return}
 }
 const dx=(px-500)/43,dy=(py-118)/24,x=Math.floor((dx+dy)/2+.5),y=Math.floor((dy-dx)/2+.5);
 if(x<0||y<0||x>9||y>9)return;
 const item=[...furniture].reverse().find(f=>{
  const sizes={sofa:[2,1],club_sofa:[2,1],christmas_sofa:[2,1],bed:[2,2],table:[2,1],bookshelf:[2,1],aquarium:[2,1],christmas_fireplace:[2,1],golden_fountain:[2,2],vending_machine:[1,2],fridge:[1,2]};
  const [w,h]=sizes[f.kind]||[1,1],rot=((Number(f.rotation)||0)%4+4)%4;
  return x>=f.x&&y>=f.y&&x<f.x+(rot%2?h:w)&&y<f.y+(rot%2?w:h);
 });
 if(stackPlacementMode&&selected){
  const base=furniture.find(f=>f.kind==='table'&&!f.support_id&&x>=f.x&&y>=f.y&&x<f.x+((Number(f.rotation)||0)%2?1:2)&&y<f.y+((Number(f.rotation)||0)%2?2:1));
  if(!base)return toast('Select a table tile to stack on');
  socket.emit('furniture:place',{kind:selected,x,y,supportId:base.id},a=>{if(a?.error)toast(a.error);else{selected=null;stackPlacementMode=false;document.getElementById('furnitureStack')?.classList.remove('active');document.getElementById('placement').textContent='';loadInventory();toast('Furniture stacked')}});return;
 }
 if(rotateMode){
  if(furnitureMoveMode&&rotationTarget){
   socket.emit('furniture:move',{itemId:rotationTarget,x,y},a=>{if(a?.error)toast(a.error);else{toast('Furniture moved');rotationTarget=null;furnitureMoveMode=false;updateRotateControls()}});return;
  }
  if(item){rotationTarget=item.id;updateRotateControls();toast('Selected '+item.kind+' — rotate, move or pick up')}else toast('Select furniture first');return;
 }
 if(selected){
  socket.emit('furniture:place',{kind:selected,x,y},a=>{if(a?.error)toast(a.error);else{selected=null;$('#placement').textContent='';loadInventory()}});return;
 }
 if(item){
  if(['ice_cream_machine','fridge'].includes(item.kind)){
   socket.emit('furniture:dispense',item.id,a=>toast(a?.error||'Holding '+(heldNames[a.held]||'food')));return;
  }
  if(['vending_machine','teleporter','door','smoke_machine','lamp','moon_lamp','candy_cane_lamp','christmas_fireplace'].includes(item.kind)){
   socket.emit('furniture:interact',item.id,a=>toast(a?.error||(a.enabled!==undefined?(a.enabled?'Light on':'Light off'):a.held?'Holding '+(heldNames[a.held]||a.held):({teleporter:'Teleported!',door:'Door opened!',smoke_machine:'Smoke activated!'}[item.kind]||'Activated!'))));return;
  }
  if(['chair','sofa','bed','club_sofa','royal_throne','autumn_throne','christmas_sofa'].includes(item.kind)){
   socket.emit('player:sit',item.id,a=>{if(a?.error)toast(a.error)});return;
  }
 }
 socket.emit('player:move',{x,y});
}
canvas.addEventListener('click',clickTile);
window.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='x'&&!e.repeat&&!['INPUT','TEXTAREA'].includes(document.activeElement?.tagName)&&!document.activeElement?.isContentEditable&&socket?.connected){socket.emit('player:stand',null,a=>{if(a?.error)toast(a.error)})}});
function updateRotateControls(){
 const button=document.getElementById('furnitureRotate'),toggle=document.getElementById('furnitureEdit');
 if(button)button.disabled=!rotateMode||!rotationTarget||!socket?.connected;
 const move=document.getElementById('furnitureMove'),pickup=document.getElementById('furniturePickup');if(move){move.disabled=!rotateMode||!rotationTarget;move.classList.toggle('active',furnitureMoveMode)}if(pickup)pickup.disabled=!rotateMode||!rotationTarget;for(const id of ['furnitureHeightUp','furnitureHeightDown']){const b=document.getElementById(id);if(b)b.disabled=!rotateMode||!furniture.some(f=>f.id===rotationTarget&&f.support_id)}if(toggle){toggle.classList.toggle('active',rotateMode);toggle.setAttribute('aria-pressed',String(rotateMode));toggle.textContent=rotateMode?'✓ Editing furniture':'✥ Edit furniture'}
}
document.getElementById('furnitureStack')?.addEventListener('click',()=>{stackPlacementMode=!stackPlacementMode;if(stackPlacementMode){rotateMode=false;furnitureMoveMode=false;rotationTarget=null;updateRotateControls();}document.getElementById('furnitureStack').classList.toggle('active',stackPlacementMode);toast(stackPlacementMode?'Select a small item from Bag, then click a table tile':'Stacking mode off')});
document.getElementById('furnitureEdit')?.addEventListener('click',()=>{
 rotateMode=!rotateMode;stackPlacementMode=false;document.getElementById('furnitureStack')?.classList.remove('active');furnitureMoveMode=false;rotationTarget=null;if(rotateMode)selected=null;
 updateRotateControls();toast(rotateMode?'Click furniture, then press Rotate':'Furniture editing closed');
});
document.getElementById('furnitureRotate')?.addEventListener('click',()=>{
 if(!rotationTarget||!socket?.connected)return;
 socket.emit('furniture:rotate',rotationTarget,response=>{if(response?.error)toast(response.error);else toast('Furniture rotated')});
});

for(const [id,delta] of [['furnitureHeightUp',8],['furnitureHeightDown',-8]]){
 document.getElementById(id)?.addEventListener('click',()=>{
  const f=furniture.find(item=>item.id===rotationTarget);
  if(!f?.support_id)return toast('Select an item stacked on a table');
  const height=Math.max(20,Math.min(72,(Number(f.stack_height)||36)+delta));
  socket.emit('furniture:height',{itemId:f.id,height},a=>toast(a?.error||'Stack height: '+height));
 });
}
document.getElementById('furnitureMove')?.addEventListener('click',()=>{if(!rotationTarget)return;furnitureMoveMode=true;updateRotateControls();toast('Click an empty tile to move the selected furniture')});
document.getElementById('furniturePickup')?.addEventListener('click',()=>{if(!rotationTarget)return;socket.emit('furniture:remove',rotationTarget,async a=>{if(a?.error)toast(a.error);else{rotationTarget=null;furnitureMoveMode=false;updateRotateControls();await loadInventory();toast('Furniture returned to inventory')}})});
function chatLine(username,body){} // Chat is displayed above avatars, not in a separate message window.
function updateGuests(){
 const root=$('#guests');root.replaceChildren();const owner=room&&me&&Number(room.owner_id)===Number(me.id);
 for(const p of players.values()){
  const el=document.createElement('div');el.className='guest';const profile=document.createElement('button');profile.type='button';profile.className='guestProfile';profile.textContent='● '+p.user.username;profile.title='View player profile';profile.onclick=()=>window.pixelShowPlayer?.({id:p.user.id,username:p.user.username,role:p.user.role});el.append(profile);
  if(owner&&Number(p.user.id)!==Number(me.id)){const kick=document.createElement('button');kick.type='button';kick.textContent='Kick';kick.title='Remove guest for 10 minutes';kick.onclick=()=>{if(!confirm('Remove '+p.user.username+' from this room for 10 minutes?'))return;socket.emit('room:kick',p.socketId,a=>toast(a?.error||'Guest removed'))};el.append(kick)}
  root.append(el)
 }
 $('#online').textContent=players.size+' guests online';
 const settings=document.getElementById('roomSettingsOpen');if(settings)settings.hidden=!owner;
}

const roomHistory=[];let historyRoom=null;
const historyButton=document.createElement('button');historyButton.type='button';historyButton.textContent='Chat history';historyButton.title='Recent messages in this room';
const historyPanel=document.createElement('section');historyPanel.hidden=true;historyPanel.style.cssText='position:fixed;right:18px;bottom:90px;width:min(380px,90vw);height:min(420px,65vh);z-index:999;background:#202d40;color:white;border:1px solid #75849b;border-radius:12px;padding:12px;box-shadow:0 8px 30px #0006;display:none;flex-direction:column;gap:8px';
const historyHeader=document.createElement('div'),historyTitle=document.createElement('strong'),historyClose=document.createElement('button'),historyList=document.createElement('div');historyHeader.style.cssText='display:flex;justify-content:space-between;align-items:center';historyClose.textContent='Close';historyClose.type='button';historyHeader.append(historyTitle,historyClose);historyList.style.cssText='overflow:auto;flex:1;overflow-wrap:anywhere';historyList.setAttribute('role','log');historyPanel.append(historyHeader,historyList);document.body.append(historyPanel);historyButton.className='roomHistoryToggle';historyButton.style.cssText='position:fixed;left:14px;bottom:95px;z-index:1000;padding:10px 14px;border:1px solid #9cc9df;border-radius:10px;background:#245a78;color:white;font-weight:bold;cursor:pointer';historyButton.hidden=true;document.body.append(historyButton);
function showHistory(open){historyButton.setAttribute('aria-expanded',String(open));historyPanel.hidden=!open;historyPanel.style.display=open?'flex':'none';if(open)renderHistory(true)}
historyButton.onclick=()=>{if(room)showHistory(historyPanel.hidden)};historyClose.onclick=()=>showHistory(false);
function renderHistory(force=false){const atBottom=force||historyList.scrollHeight-historyList.scrollTop-historyList.clientHeight<45,oldTop=historyList.scrollTop;historyTitle.textContent=(room?.name||'Room')+' — Chat history';historyList.replaceChildren();for(const m of roomHistory){const line=document.createElement('div');line.style.cssText='padding:7px 0;border-bottom:1px solid #ffffff20';const name=document.createElement('strong'),time=document.createElement('small'),body=document.createElement('div');name.textContent=m.username||'Guest';time.textContent='  '+new Date(m.created_at||Date.now()).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});time.style.opacity='.65';body.textContent=m.body||'';line.append(name,time,body);historyList.append(line)}if(!roomHistory.length)historyList.textContent='No recent messages.';historyList.scrollTop=atBottom?historyList.scrollHeight:oldTop}
function resetHistory(data){historyRoom=Number(data.room.id);roomHistory.splice(0,roomHistory.length,...(data.messages||[]));historyButton.hidden=false;showHistory(true)}
function appendHistory(m){if(!room||Number(m.roomId)!==historyRoom)return;roomHistory.push(m);if(roomHistory.length>500)roomHistory.shift();if(!historyPanel.hidden)renderHistory()}

function join(id){if(!socket?.connected)return toast('Not connected to the hotel');socket.emit('room:join',id,data=>{if(data.error)return toast(data.error);room=data.room;resetHistory(data);rotationTarget=null;updateRotateControls();$('#roomTitle').textContent='🏨 '+room.name;furniture=data.furniture;furnitureLights.clear();for(const light of data.lights||[])furnitureLights.set(light.id,light.enabled);players=new Map(data.players.map(p=>[p.socketId,p]));chatBubbles.clear();const drop=document.getElementById('dropHeldFood');if(drop)drop.hidden=true;updateGuests()})}

function openAdvancedRoomEditor(){
 if(!room)return toast('Join a room first');
 if(Number(room.owner_id)!==Number(me?.id))return toast('Only the room owner can edit this room');
 document.getElementById('pixelAdvancedEditor')?.remove();
 const overlay=document.createElement('div');overlay.id='pixelAdvancedEditor';overlay.className='pixelEditorOverlay';
 const form=document.createElement('form');form.className='pixelEditorPanel';
 const heading=document.createElement('h3');heading.textContent='✦ Advanced Room Editor';
 const note=document.createElement('p');note.textContent='Customize this room live. Furniture editing remains available using Edit Furniture in the room.';
 const field=(title,input)=>{const label=document.createElement('label');label.textContent=title;label.append(input);form.append(label);return input};
 const color=(value)=>{const input=document.createElement('input');input.type='color';input.value=/^#[0-9a-f]{6}$/i.test(value||'')?value:'#827b8f';return input};
 const wall=color(room.wall_color),floor=color(room.floor_color);
 const pattern=document.createElement('select');for(const name of ['checker','solid','wood','tiles']){const opt=document.createElement('option');opt.value=name;opt.textContent=name[0].toUpperCase()+name.slice(1);pattern.append(opt)}pattern.value=room.floor_pattern||'checker';
 const layout=document.createElement('select');for(const name of ['classic','lounge','studio']){const opt=document.createElement('option');opt.value=name;opt.textContent=name[0].toUpperCase()+name.slice(1);layout.append(opt)}layout.value=room.layout||'classic';
 const actions=document.createElement('div');actions.className='pixelEditorActions';
 const close=document.createElement('button');close.type='button';close.textContent='Cancel';close.onclick=()=>overlay.remove();
 const save=document.createElement('button');save.type='submit';save.textContent='Save changes';
 const status=document.createElement('p');status.setAttribute('role','status');
 form.append(heading,note);field('Wall color',wall);field('Floor color',floor);field('Floor pattern',pattern);field('Room layout',layout);
 actions.append(close,save);form.append(actions,status);overlay.append(form);document.body.append(overlay);
 overlay.addEventListener('click',event=>{if(event.target===overlay)overlay.remove()});
 const original={wall_color:room.wall_color,floor_color:room.floor_color,floor_pattern:room.floor_pattern,layout:room.layout};
 const preview=()=>Object.assign(room,{wall_color:wall.value,floor_color:floor.value,floor_pattern:pattern.value,layout:layout.value});
 for(const input of [wall,floor,pattern,layout])input.addEventListener('input',preview);
 const cancel=()=>{if(room&&Number(room.id)===Number(original.roomId||room.id))Object.assign(room,original)};
 close.addEventListener('click',cancel);overlay.addEventListener('click',event=>{if(event.target===overlay)cancel()});
 form.onsubmit=async event=>{
  event.preventDefault();save.disabled=true;status.textContent='Saving room design…';
  try{const updated=await api('/rooms/'+room.id,'PATCH',{wall_color:wall.value,floor_color:floor.value,floor_pattern:pattern.value,layout:layout.value});room=updated;overlay.remove();toast('Room design saved')}
  catch(error){status.textContent=error.message||'Could not save';save.disabled=false}
 };
}
window.pixelAdvancedRoomEditor=openAdvancedRoomEditor;
window.join=join;
function connect(){socket=io({auth:{token}});socket.on('social:changed',()=>window.dispatchEvent(new Event('pixel:social-update')));socket.on('social:message',msg=>{window.dispatchEvent(new Event('pixel:social-update'));if(Number(msg.recipient_id)===Number(me?.id))window.dispatchEvent(new CustomEvent('pixel:social-message',{detail:msg}))});socket.on('session:replaced',data=>{players.clear();chatBubbles.clear();room=null;roomHistory.length=0;historyRoom=null;historyButton.hidden=true;showHistory(false);socket.disconnect();toast(data.message||'Your session was replaced');$('#online').textContent='Session replaced — refresh to reconnect';alert('Your account was opened in another window. Refresh this page to play here again.');});socket.on('connect',()=>join(1));socket.on('connect_error',e=>toast(e.message));socket.on('room:updated',updated=>{if(room&&Number(updated.id)===Number(room.id)){room=updated;$('#roomTitle').textContent='🏨 '+room.name;updateGuests()}});socket.on('room:kicked',data=>{toast(data.reason||'You were removed from the room');join(1)});socket.on('room:entry-request',data=>{toast('🔔 A guest requested entry to your locked room. Open Room-O-Matic → Your Rooms → Entry Requests.')});socket.on('room:entry-decision',data=>{toast(data.status==='approved'?'✓ Your locked room entry request was approved! Open the Room Navigator to enter.':'Your locked room entry request was denied.')});socket.on('account:changed',async data=>{if(data&&Number.isFinite(Number(data.coins))&&data.coins!==undefined){me.coins=Number(data.coins);identity()}else await refreshCoinBalance()});socket.on('player:joined',p=>{players.set(p.socketId,p);updateGuests()});socket.on('player:left',id=>{players.delete(id);chatBubbles.delete(id);updateGuests()});socket.on('player:identity',p=>{const player=players.get(p.socketId);if(player){player.user=p.user;updateGuests()}});socket.on('player:avatar',p=>{const a=players.get(p.socketId);if(a)a.user.avatar=p.avatar});socket.on('player:held',p=>{const a=players.get(p.socketId);if(a)a.held=p.held;const drop=document.getElementById('dropHeldFood');if(drop&&p.socketId===socket.id)drop.hidden=!p.held});socket.on('player:pose',p=>{const a=players.get(p.socketId);if(a)a.pose=p.pose});socket.on('player:emote',p=>{const a=players.get(p.socketId);if(a)a.emote={name:p.name,until:p.until}});socket.on('player:moved',p=>{const a=players.get(p.socketId);if(a){a.x=p.x;a.y=p.y}});socket.on('chat:message',m=>{appendHistory(m);if(m.socketId&&players.has(m.socketId)){const now=Date.now(),entry=chatBubbles.get(m.socketId)||{messages:[]};entry.messages=entry.messages.filter(v=>v.until>now);entry.messages.push({text:String(m.body||''),until:now+20000});entry.messages=entry.messages.slice(-3);chatBubbles.set(m.socketId,entry)}});socket.on('furniture:added',f=>furniture.push(f));socket.on('furniture:moved',data=>{const f=furniture.find(v=>v.id===data.id);if(f){f.x=data.x;f.y=data.y}});socket.on('furniture:effect',data=>{furnitureEffects.set(data.id,data)});socket.on('furniture:light',data=>{furnitureLights.set(data.id,data.enabled)});socket.on('furniture:height',data=>{const f=furniture.find(item=>item.id===data.id);if(f)f.stack_height=data.stack_height;});socket.on('furniture:rotated',data=>{const f=furniture.find(item=>item.id===data.id);if(f)f.rotation=data.rotation;});socket.on('furniture:removed',id=>{furniture=furniture.filter(f=>f.id!==id)});socket.on('moderation:warning',data=>{alert('Hotel staff warning: '+String(data.reason||'Please follow hotel rules'))});socket.on('trade:updated',()=>{toast('Your trade has been updated');loadInventory().catch(()=>{})});socket.on('disconnect',()=>{$('#online').textContent='Disconnected'})}
async function loadRooms(){const rooms=await api('/rooms');$('#rooms').replaceChildren();for(const r of rooms){const b=document.createElement('div');b.className='roomButton';b.dataset.roomId=String(r.id);b.textContent='🚪 '+r.name;const s=document.createElement('small');s.textContent=r.description||'Visit this room';b.append(s);b.onclick=()=>join(r.id);$('#rooms').append(b)}}
async function loadInventory(){inventory=await api('/inventory');$('#inventory').replaceChildren();for(const item of inventory.filter(i=>i.quantity>0)){const b=document.createElement('button');b.className='invItem'+(selected===item.kind?' selected':'');b.textContent=(emoji[item.kind]||'📦')+' '+item.kind+' ×'+item.quantity;b.onclick=()=>{if(['gold_bar','nickel','quarter'].includes(item.kind)){toast('Trade or redeem this coin token; it cannot be placed on the floor');return;}selected=selected===item.kind?null:item.kind;$('#placement').textContent=selected?'Placing '+selected+' — click a tile':'';loadInventory()};$('#inventory').append(b);if(['gold_bar','nickel','quarter'].includes(item.kind)){const redeem=document.createElement('button');redeem.type='button';redeem.className='invItem';redeem.textContent='💰 Redeem 1';redeem.onclick=async()=>{try{const result=await api('/redeem','POST',{kind:item.kind,quantity:1});me.coins=result.coins;identity();await loadInventory();toast('Redeemed '+item.kind)}catch(e){toast(e.message)}};$('#inventory').append(redeem)}}}
async function renderCatalog(){
 const root=$('#catalog');root.replaceChildren();
 const title=document.createElement('div');title.className='catalogHero';
 title.innerHTML='<div class="catalogEyebrow">PIXEL HAVEN • FURNI SHOP 3.0</div><strong>Collect your style</strong><small>New furniture, rare finds, and limited editions.</small>';
 const controls=document.createElement('div');controls.className='catalogControls';
 const search=document.createElement('input');search.type='search';search.placeholder='Search furniture';
 const collection=document.createElement('select'),rarity=document.createElement('select');
 const grid=document.createElement('div');grid.className='catalogGrid';
 const info=document.createElement('p');root.append(title,controls,info,grid);controls.append(search,collection,rarity);
 let entries=[];
 try{entries=await api('/catalog/details')}catch(e){info.textContent=e.message;return}
 const groups=['All Collections',...new Set(entries.map(x=>x.collection))];
 const rarities=['All Rarities','common','uncommon','rare','epic','legendary'];
 for(const name of groups){const opt=document.createElement('option');opt.value=name;opt.textContent=name;collection.append(opt)}
 for(const name of rarities){const opt=document.createElement('option');opt.value=name;opt.textContent=name==='All Rarities'?name:name.toUpperCase();rarity.append(opt)}
 const paint=()=>{
  grid.replaceChildren();
  const filtered=entries.filter(x=>(collection.value==='All Collections'||x.collection===collection.value)&&(rarity.value==='All Rarities'||x.rarity===rarity.value)&&(x.name+' '+x.description+' '+x.kind).toLowerCase().includes(search.value.toLowerCase()));
  info.textContent=filtered.length+' items · limited editions have shared hotel-wide stock';
  for(const entry of filtered){
   const item=document.createElement('article');item.className='catalogCard';
   const picture=document.createElement('div');picture.className='catalogPicture';
   const preview=document.createElement('canvas');preview.width=128;preview.height=128;picture.append(preview);
   if(window.drawFurniturePreview)window.drawFurniturePreview(preview,entry.kind);
   else{const pc=preview.getContext('2d');pc.font='56px sans-serif';pc.textAlign='center';pc.textBaseline='middle';pc.fillText(emoji[entry.kind]||'🪑',64,64)}
   const name=document.createElement('strong');name.textContent=(emoji[entry.kind]||'🪑')+' '+entry.name;
   const rarityLabel=document.createElement('span');rarityLabel.className='catalogRarity rarity-'+entry.rarity;rarityLabel.textContent=entry.rarity.toUpperCase();
   const description=document.createElement('small');description.textContent=entry.description;
   const price=document.createElement('span');price.className='catalogPrice';price.textContent='🪙 '+entry.price;
   const stock=document.createElement('small');if(entry.limited)stock.textContent=entry.remaining+' / '+entry.initial_stock+' remaining';
   const buy=document.createElement('button');buy.type='button';buy.textContent=entry.remaining===0?'Sold Out':'Buy';buy.disabled=entry.remaining===0;
   buy.onclick=async()=>{buy.disabled=true;try{const result=await api('/buy','POST',{kind:entry.kind});me.coins=result.coins;identity();await loadInventory();toast('Purchased '+entry.name);if(entry.limited){entry.remaining--;stock.textContent=entry.remaining+' / '+entry.initial_stock+' remaining';if(entry.remaining<=0)buy.textContent='Sold Out'}}catch(e){await refreshCoinBalance();toast(e.message)}finally{buy.disabled=entry.limited&&entry.remaining<=0}};
   item.append(picture,name,rarityLabel,description,price,stock,buy);grid.append(item);
  }
 };
 search.oninput=paint;collection.onchange=paint;rarity.onchange=paint;paint();
}
const shopWindow=document.getElementById('shopWindow');
document.getElementById('shopOpen')?.addEventListener('click',()=>{shopWindow.hidden=false;refreshCoinBalance();document.getElementById('shopClose')?.focus()});
document.getElementById('shopClose')?.addEventListener('click',()=>{shopWindow.hidden=true;document.getElementById('shopOpen')?.focus()});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!shopWindow.hidden){shopWindow.hidden=true;document.getElementById('shopOpen')?.focus()}});
function identity(){$('#identity').textContent=(me.profile?.name||me.username)+' · 🪙 '+me.coins}
async function refreshCoinBalance(){try{const current=await api('/me');if(me){me.coins=current.coins;me.role=current.role;identity()}return current.coins}catch(e){console.warn('Unable to refresh credits',e);return null}}
window.pixelRefreshCoins=refreshCoinBalance;
function avatarEditor(){
 const editor=$('#avatarEditor');editor.replaceChildren();
 const groups=[
 ['Appearance',[['skin','Skin tone',colors],['hair','Hair color',colors],['hairstyle','Hairstyle',['short','spiky','long','buzz','sidepart']],['face','Expression',['smile','neutral','happy','wink']]]],
 ['Outfit',[['outfit','Top style',['tee','hoodie','jacket','sweater','vest','dress']],['shirt','Top color',colors],['pants','Bottoms',['jeans','chinos','shorts','skirt']],['pantsColor','Bottom color',colors],['shoes','Footwear',['sneakers','boots','loafers']],['shoeColor','Shoe color',colors]]],
 ['Accessories',[['accessory','Accessory',['none','glasses','sunglasses','cap','beanie','headphones']]]]
 ];
 let draft={...me.avatar},direction=0,busy=false;
 const views=['front','right','back','left'];
 const preview=document.createElement('canvas');preview.width=120;preview.height=152;preview.className='avatarPreview';
 const redraw=()=>{const g=preview.getContext('2d');g.clearRect(0,0,120,152);window.pixelAvatarPreview?.(g,draft,views[direction])};
 const viewBar=document.createElement('div');viewBar.className='wardrobeViews';
 const viewLabel=document.createElement('span');viewLabel.textContent='Front';
 const backBtn=document.createElement('button');backBtn.type='button';backBtn.textContent='◀';
 const nextBtn=document.createElement('button');nextBtn.type='button';nextBtn.textContent='▶';
 const turn=n=>{direction=(direction+n+4)%4;viewLabel.textContent=views[direction].toUpperCase();redraw()};
 backBtn.onclick=()=>turn(-1);nextBtn.onclick=()=>turn(1);viewBar.append(backBtn,viewLabel,nextBtn);
 const status=document.createElement('p');status.className='wardrobeStatus';status.textContent='Changes save automatically';
 editor.append(preview,viewBar,status);
 const selectors=[];
 for(const [group,fields] of groups){
  const heading=document.createElement('h4');heading.className='wardrobeHeading';heading.textContent=group;editor.append(heading);
  const wrap=document.createElement('div');wrap.className='wardrobeGrid';
  for(const [key,name,values] of fields){
   const label=document.createElement('label');label.textContent=name;const sel=document.createElement('select');sel.dataset.field=key;
   for(const v of values){const option=document.createElement('option');option.value=v;option.textContent=v.startsWith('#')?v:v.replace(/(^|\\s)\\w/g,m=>m.toUpperCase());if(v.startsWith('#'))option.style.background=v;sel.append(option)}
   sel.value=draft[key]||({pants:'jeans',pantsColor:'#4b86e8',shoes:'sneakers',shoeColor:'#1c2535'}[key]||values[0]);
   draft[key]=sel.value;selectors.push(sel);
   sel.onchange=async()=>{
    if(busy)return;
    const before={...draft};draft[key]=sel.value;redraw();busy=true;selectors.forEach(x=>x.disabled=true);status.textContent='Saving…';
    try{me=await api('/avatar','PATCH',draft);draft={...me.avatar};status.textContent='✓ Saved for everyone'}
    catch(e){draft=before;sel.value=before[key];redraw();status.textContent='Could not save';toast(e.message)}
    finally{busy=false;selectors.forEach(x=>x.disabled=false)}
   };
   label.append(sel);wrap.append(label);
  }
  editor.append(wrap);
 }
 redraw();
}
async function start(){
 if(!token){$('#authOverlay').style.display='grid';return}
 try{
  me=await api('/me');
 }catch(e){
  // A network or server failure is not proof that the saved session is invalid.
  if(e.status===401||e.status===403){token=null;localStorage.removeItem('pixel_token');$('#authOverlay').style.display='grid';$('#authError').textContent='Your session expired. Please log in again.'}
  else{$('#authOverlay').style.display='grid';$('#authError').textContent='Could not connect to Pixel Haven: '+e.message+'. Your session is still saved.'}
  return;
 }
 window.pixelHotelUserId=me.id;
 window.dispatchEvent(new Event('pixel:authenticated'));
 $('#authOverlay').style.display='none';
 try{
  identity();avatarEditor();catalog=await api('/catalog');renderCatalog();
  await Promise.all([loadRooms(),loadInventory()]);
  connect();
 }catch(e){
  console.error('Pixel Haven startup failed:',e);
  toast('Some game features could not load: '+e.message);
  try{if(!socket)connect()}catch(err){console.error('Socket startup failed:',err)}
 }
}
$('#authForm').onsubmit=async e=>{e.preventDefault();try{const r=await api(authRegister?'/register':'/login','POST',{username:$('#username').value,password:$('#password').value});token=r.token;localStorage.setItem('pixel_token',token);me=r.user;$('#authError').textContent='';await start()}catch(e){$('#authError').textContent=e.message}};
$('#authToggle').onclick=()=>{authRegister=!authRegister;$('#authTitle').textContent=authRegister?'Create account':'Welcome back';$('#authSubmit').textContent=authRegister?'Sign up':'Log in';$('#authToggle').textContent=authRegister?'Already registered? Log in':'New here? Create an account'};
$('#chatForm').onsubmit=e=>{e.preventDefault();const input=$('#chatInput'),message=input.value.trim();if(!message||!socket?.connected)return;input.disabled=true;socket.emit('chat:send',message,a=>{input.disabled=false;if(a?.error){toast(a.error)}else{input.value=''}input.focus()})};
document.addEventListener('keydown',e=>{if(e.key!=='Enter'||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;const target=e.target;if(target?.closest?.('input,textarea,select,button,[contenteditable="true"],form'))return;if(document.getElementById('authOverlay')?.style.display!=='none')return;if(!document.getElementById('hotelHub')?.hidden)return;e.preventDefault();$('#chatInput').focus()});
$('#newRoom').onclick=async()=>{const name=prompt('Name your new room (3-64 characters)');if(!name)return;try{const r=await api('/rooms','POST',{name});await loadRooms();join(r.id)}catch(e){toast(e.message)}};
if(token)start();

/* v5.0: in-room emote toolbar and furniture interaction. */
document.querySelectorAll('[data-emote]').forEach(button=>button.addEventListener('click',()=>{
 if(!socket?.connected)return toast('Connect to the hotel first');
 socket.emit('player:emote',button.dataset.emote,a=>{if(a?.error)toast(a.error)});
}));
document.getElementById('standUp')?.addEventListener('click',()=>socket?.emit('player:stand',null,a=>{if(a?.error)toast(a.error)}));

// Food interaction button, shown only while holding a dispensed item.
const dropHeldButton=document.createElement('button');dropHeldButton.type='button';dropHeldButton.id='dropHeldFood';dropHeldButton.className='dropHeldFood';dropHeldButton.textContent='✋ Drop Food';dropHeldButton.hidden=true;document.querySelector('.canvasWrap')?.append(dropHeldButton);dropHeldButton.onclick=()=>socket?.emit('player:dropHeld',null,a=>{if(a?.error)toast(a.error)});

// Owner-only room design and privacy settings.
const roomSettingsButton=document.createElement('button');roomSettingsButton.id='roomSettingsOpen';roomSettingsButton.type='button';roomSettingsButton.textContent='🎨 Room Settings';roomSettingsButton.hidden=true;document.querySelector('.roomHeader')?.append(roomSettingsButton);
roomSettingsButton.onclick=()=>{if(!room||Number(room.owner_id)!==Number(me?.id))return;window.pixelRoomSettings?.(room,updated=>{room=updated;updateGuests()})};
