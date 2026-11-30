/* Pixel Haven v5.5: original illustrated furniture atlas.
   Scalable SVG artwork, cached per furniture kind; existing placement stays unchanged. */
(()=>{
'use strict';
const cache=new Map();
const start='<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><defs><filter id="depth" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="1.5" dy="2" stdDeviation="1.6" flood-color="#101827" flood-opacity=".32"/></filter></defs>';
const end='</svg>';
const shadow='<ellipse cx="64" cy="110" rx="45" ry="12" fill="#172033" opacity=".24"/>';
const path=(d,fill,stroke='#353044',w=2)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>';
const line=(d,color='#ffffff',w=2)=>path(d,'none',color,w);
const ellipse=(x,y,rx,ry,fill)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'"/>';
const gradient='<defs><linearGradient id="fabric" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f7c2a8"/><stop offset=".55" stop-color="#d47e88"/><stop offset="1" stop-color="#9b4f70"/></linearGradient><linearGradient id="wood" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#f6d6a6"/><stop offset=".5" stop-color="#c79565"/><stop offset="1" stop-color="#80573f"/></linearGradient><linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#d9e0e5"/><stop offset=".6" stop-color="#8195a6"/><stop offset="1" stop-color="#4c6379"/></linearGradient></defs>';
function art(kind){
 let a=shadow;
 switch(kind){
 case 'sofa':
  a+=path('M23 90 L30 100 L30 111 L24 111 L20 99 Z','#684d4c')+path('M98 89 L105 98 L104 111 L98 111 L94 101 Z','#684d4c');
  a+=path('M18 54 Q19 33 36 34 L91 34 Q109 35 110 56 L108 88 Q105 97 93 99 L35 99 Q20 98 17 86 Z','url(#fabric)');
  a+=path('M25 53 Q28 41 40 42 L61 43 Q67 48 65 69 L60 80 L27 78 Z','#e9a1a0');
  a+=path('M66 45 Q73 39 91 43 Q102 46 101 59 L100 80 L66 81 Z','#c76c82');
  a+=line('M63 46 Q65 59 64 78','#97526a',2)+line('M30 48 Q43 43 55 49','#ffe4d2',2);
  a+=path('M27 73 Q46 67 64 75 Q84 67 101 75 L103 92 Q79 100 63 95 Q43 99 25 92 Z','#d9858a');
  a+=line('M64 75 L64 94','#9d5b72',2)+line('M31 78 Q47 74 59 79','#ffd2b9',2)+line('M69 79 Q85 74 96 79','#f6b6b0',2);
  a+=path('M17 64 Q8 62 9 77 L11 91 Q14 99 27 99 L32 92 L31 71 Q27 63 17 64 Z','#bd7181');
  a+=path('M106 64 Q117 64 118 77 L116 91 Q113 99 100 99 L95 92 L96 71 Q100 63 106 64 Z','#a85c76');
  a+=line('M14 74 Q18 70 25 74 M101 74 Q108 70 113 74','#f9c2b0',2);break;
 case 'chair':
  a+=path('M39 92 L43 110 L49 110 L48 92 M79 92 L80 110 L86 110 L88 92','#765345');
  a+=path('M38 42 Q41 25 64 25 Q86 25 90 42 L88 76 Q83 87 64 86 Q45 86 39 76 Z','url(#fabric)');
  a+=path('M44 44 Q47 33 64 32 Q80 33 84 44 L82 73 Q64 83 46 72 Z','#dc9293');
  a+=line('M49 45 Q64 39 79 46','#ffe0c6',2);
  a+=path('M34 75 Q35 67 46 65 L81 65 Q94 67 95 77 L90 92 Q65 103 39 91 Z','#d1858b');
  a+=path('M29 65 Q19 63 20 76 L23 91 Q28 95 38 91 L41 74 Q38 66 29 65 Z','#b96b7c');
  a+=path('M99 65 Q108 64 108 76 L105 91 Q99 95 89 91 L86 74 Q90 66 99 65 Z','#ad6078');
  a+=line('M43 79 Q64 73 86 79','#f5b8ab',2);break;
 case 'table':
  a+=path('M34 78 L31 110 L39 110 L46 79 Z','#78563f')+path('M83 79 L89 110 L97 110 L91 75 Z','#78563f');
  a+=path('M16 62 L64 35 L113 61 L65 91 Z','url(#wood)');
  a+=path('M16 62 L65 91 L65 99 L16 70 Z','#9c6b4b')+path('M65 91 L113 61 L113 69 L65 99 Z','#b88357');
  a+=line('M25 61 L65 39 L104 61','#fff0d0',2)+line('M32 68 L63 51 M55 81 L90 60','#8c624a',1);
  a+=ellipse(63,59,13,5,'#e9e1cf')+ellipse(63,58,8,3,'#fff9ea');break;
 case 'bed':
  a+=path('M14 62 L14 105 L24 105 L24 81 M106 59 L106 106 L115 106 L115 69','#86614e');
  a+=path('M12 42 Q13 30 26 30 L47 40 L47 85 L13 69 Z','#b68a71');
  a+=path('M13 59 L65 31 L116 59 L65 91 Z','#d8d2c7');
  a+=path('M13 59 L65 91 L65 107 L13 75 Z','#738da4')+path('M65 91 L116 59 L116 77 L65 107 Z','#56718b');
  a+=path('M20 57 L65 34 L109 58 L65 83 Z','#f5e9dc');
  a+=path('M47 44 Q56 36 68 42 L84 51 Q83 60 67 64 L49 55 Z','#ffffff');
  a+=line('M50 47 Q65 44 78 53','#c8d4d9',2);
  a+=path('M18 69 L65 93 L113 65 L113 77 L65 105 L18 81 Z','#7ab3c9');
  a+=line('M20 75 L65 98 L111 71','#d4f3f6',2)+line('M44 86 L64 96','#4d849e',1.5);break;
 case 'plant':
  a+=path('M44 82 L84 82 L77 109 Q64 116 51 109 Z','#c47d58');
  a+=ellipse(64,82,21,7,'#edb188')+ellipse(64,81,16,4,'#705844');
  for(const [x,y,ex,ey] of [[42,47,25,29],[51,36,43,18],[67,32,69,12],[81,39,96,20],[87,54,111,43],[43,64,20,59],[75,63,96,57]]){
    a+=line('M64 81 Q'+x+' '+(y+8)+' '+ex+' '+ey,'#3d7657',3);
    a+=path('M'+x+' '+y+' Q'+(ex-12)+' '+(ey-15)+' '+ex+' '+ey+' Q'+(ex+9)+' '+(ey+14)+' '+x+' '+y+' Z','#5cab72','#326a50',1.4);
    a+=line('M'+x+' '+y+' L'+ex+' '+ey,'#a1db8e',1);
  }break;
 case 'lamp':
  a+=ellipse(64,105,23,7,'url(#metal)');
  a+=path('M61 50 L67 50 L69 103 L59 103 Z','url(#metal)');
  a+=path('M36 29 Q64 18 92 29 L84 60 Q65 68 44 60 Z','#f6d69d','#a77d59');
  a+=path('M43 33 Q64 26 85 33 L80 55 Q64 60 48 55 Z','#ffe7b2','none');
  a+=line('M44 57 Q64 62 84 57','#b78b61',2);
  a+=ellipse(64,28,28,7,'#f8e6c4');a+=ellipse(64,28,23,4,'#fff0cd');break;
 case 'arcade':
  a+=path('M42 15 L86 15 L96 43 L93 109 L35 109 L32 43 Z','#5955a2');
  a+=path('M43 19 L85 19 L90 43 L38 43 Z','#a39de5');
  a+=path('M39 40 L89 40 L86 74 L42 74 Z','#242d53');
  a+=path('M45 45 L83 45 L80 68 L48 68 Z','#3588a5');
  a+=ellipse(61,55,10,8,'#69f4d9')+ellipse(72,57,5,7,'#f9c96d');
  a+=path('M42 76 L86 76 L94 90 L35 90 Z','#e5a66c');
  a+=ellipse(56,82,4,4,'#ec6484')+ellipse(73,84,4,4,'#67e5d4');
  a+=path('M35 90 L94 90 L91 108 L38 108 Z','#454078');
  a+=line('M44 97 L84 97','#8378c5',2);break;
 case 'club_sofa':
  a+=path('M22 89 L25 110 L34 110 L35 89 M95 89 L99 110 L108 110 L106 88','#49362d');
  a+=path('M17 49 Q19 29 39 28 L90 28 Q110 31 111 51 L110 91 Q65 110 18 91 Z','#60453a','#cba45c',3);
  a+=path('M26 48 Q28 39 41 38 L87 38 Q100 40 102 50 L101 77 Q64 90 26 77 Z','#886a50');
  a+=path('M25 77 Q64 66 104 77 L103 94 Q64 106 24 94 Z','#b48a58');
  a+=line('M64 45 L64 76','#d5b779',3)+line('M29 85 Q64 96 99 85','#ffe2a1',2);
  for(const x of [25,103])a+=ellipse(x,75,7,13,'#d7ad63');break;
 case 'royal_throne':
  a+=path('M39 83 L37 112 L48 112 L51 89 M79 83 L81 112 L92 112 L89 86','#775026');
  a+=path('M35 21 L43 27 L50 14 L64 25 L78 14 L85 27 L94 21 L92 84 L35 84 Z','#d7a43d','#7d4b24',3);
  a+=path('M44 34 Q64 25 84 34 L83 78 Q64 88 45 78 Z','#8d264c','#f5cf6c',3);
  a+=path('M33 78 Q64 70 96 78 L93 96 Q64 106 36 96 Z','#ae315c','#e3b85b',3);
  a+=ellipse(64,46,7,9,'#efcf6b')+ellipse(64,46,3,5,'#d95870');
  for(const x of [37,64,91])a+=ellipse(x,23,4,4,'#fff0a7');break;
 case 'ice_cream_machine':
  a+=path('M31 32 L97 32 L103 106 L25 106 Z','#e3b6c4','#73566e',3);
  a+=path('M30 30 Q64 9 98 30 L97 43 L30 43 Z','#f8d5e5');
  a+=path('M37 47 L91 47 L89 83 L39 83 Z','#b2e5ee','#7297ac',2);
  for(const [x,c] of [[48,'#ffdbb2'],[64,'#f5a3ba'],[80,'#b4e2c5']]){
   a+=path('M'+(x-6)+' 59 Q'+(x-9)+' 50 '+x+' 48 Q'+(x+9)+' 50 '+(x+6)+' 59 Z',c);
   a+=path('M'+(x-5)+' 60 L'+x+' 74 L'+(x+5)+' 60 Z','#c9975e');
  }
  a+=path('M42 88 H86 V100 H42 Z','#bd719a')+line('M46 94 H82','#ffe2f3',2);break;
 case 'fridge':
  a+=path('M32 21 L88 21 L101 31 L101 108 L40 108 L32 97 Z','#b9d9e3','#54788b',3);
  a+=path('M32 21 L88 21 L88 98 L32 98 Z','#d8f2f5','#7195a7',3);
  a+=path('M88 21 L101 31 L101 108 L88 98 Z','#668da1','#4d6c83',2);
  a+=path('M32 58 H88 V62 H32 Z','#668da1');
  a+=path('M75 37 H80 V52 H75 Z','#edfaff','#67869a',1);
  a+=path('M75 72 H80 V90 H75 Z','#edfaff','#67869a',1);
  a+=path('M44 29 H67 V35 H44 Z','#9ed8e5');
  a+=ellipse(57,32,4,3,'#f7f7f7');
  a+=path('M39 100 H48 V110 H39 Z','#41536b')+path('M87 100 H96 V110 H87 Z','#41536b');
  break;
 case 'vending_machine':
  a+=path('M28 19 L92 19 L102 30 L102 109 L30 109 Z','#d95576','#74384f',3);
  a+=path('M36 29 H83 V79 H36 Z','#293e65','#a2d3e7',3);
  for(const [x,c] of [[46,'#f4b654'],[60,'#76cbe8'],[74,'#9ce0a2']]){a+=path('M'+(x-5)+' 40 H'+(x+5)+' V64 H'+(x-5)+' Z',c,'#34495e',1);a+=ellipse(x,38,5,3,'#ffffff')}
  a+=path('M39 88 H79 V101 H39 Z','#253e56')+path('M84 40 H95 V68 H84 Z','#f5e5b8');
  break;
 case 'teleporter':
  a+=ellipse(64,99,42,13,'#2a4567')+ellipse(64,96,34,9,'#80e5f4');
  a+=path('M27 92 Q16 48 48 21 Q64 7 80 21 Q112 48 101 92','none','#5065aa',11);
  a+=path('M31 88 Q22 48 51 25 Q64 15 77 25 Q104 48 97 88','none','#98f4ff',5);
  a+=ellipse(64,72,23,15,'#5e92c5')+ellipse(64,70,17,10,'#d1f8ff');
  break;
 case 'door':
  a+=path('M32 108 V24 Q32 14 46 14 H84 Q96 14 96 26 V108 Z','#68485e','#352e49',3);
  a+=path('M41 100 V30 Q41 24 49 24 H79 Q87 24 87 32 V100 Z','#b58c67','#5e4a4d',2);
  a+=path('M48 34 H80 V65 H48 Z','#7bbcc9','#4d7285',2);
  a+=ellipse(78,79,4,4,'#f7d87e');break;
 case 'smoke_machine':
  a+=path('M30 73 L96 73 L103 105 L25 105 Z','#4e5368','#292b3d',3);
  a+=path('M36 77 H90 V91 H36 Z','#858ea2');
  a+=ellipse(64,86,13,6,'#293647');
  a+=path('M40 71 Q23 55 44 45 Q60 37 49 26 Q45 18 57 13','none','#c4d8e9',5);
  a+=path('M70 71 Q91 54 74 43 Q60 32 79 18','none','#9ed6e3',6);
  a+=ellipse(40,101,5,4,'#77e7db')+ellipse(89,101,5,4,'#d37aff');break;
 case 'christmas_tree':
  a+=path('M59 89 H69 V111 H59 Z','#765139');
  for(const [y,w] of [[31,17],[49,26],[69,35],[88,43]])a+=path('M64 '+(y-24)+' L'+(64-w)+' '+y+' Q64 '+(y+7)+' '+(64+w)+' '+y+' Z',y%2?'#26795e':'#236d55','#155541',1.5);
  a+=path('M64 3 L69 13 L80 14 L72 22 L74 33 L64 27 L54 33 L56 22 L48 14 L59 13 Z','#ffe19a','#b88c2b',1.5);
  for(const [x,y,c] of [[55,34,'#ffcd62'],[72,43,'#d65366'],[44,64,'#88d8ff'],[81,67,'#ffe17b'],[57,83,'#f46d83'],[75,89,'#fff2bc']])a+=ellipse(x,y,4,4,c);
  a+=line('M49 51 Q65 60 82 49 M37 74 Q63 87 92 73','#f3d18b',2);break;
 case 'christmas_sofa':
  a+=path('M22 87 L27 110 L35 110 L36 90 M96 89 L99 110 L107 110 L105 87','#6d4537');
  a+=path('M19 51 Q21 31 41 31 H87 Q108 32 109 51 L108 91 Q64 106 20 91 Z','#a83246','#ffe0aa',3);
  a+=path('M28 48 Q64 38 100 48 L99 77 Q64 87 29 77 Z','#c74654');
  a+=path('M25 77 Q64 69 103 77 L101 94 Q64 105 26 94 Z','#317c60');
  a+=line('M64 49 V77','#e6b69a',2);
  a+=ellipse(44,68,8,7,'#f7e7d0')+ellipse(83,68,8,7,'#f7e7d0');break;
 case 'christmas_fireplace':
  a+=path('M22 34 H106 V109 H22 Z','#a65346','#713b37',3);
  for(let y=43;y<106;y+=15)a+=line('M26 '+y+' H102','#e5a27c',1.8);
  a+=path('M39 62 H89 V108 H39 Z','#392d38','#f0ca91',3);
  a+=path('M53 101 Q39 87 58 74 Q57 88 67 70 Q91 88 77 103 Z','#f6a54a');
  a+=path('M61 101 Q55 91 67 82 Q77 95 70 102 Z','#ffe3a2','none');
  a+=path('M15 29 H113 V41 H15 Z','#f1d5a3','#9e6e53',2);
  a+=line('M28 23 Q64 40 101 23','#2f986b',5);
  for(const x of [38,67,92])a+=ellipse(x,27,4,5,'#dc4453');break;
 case 'snowman':
  a+=ellipse(64,87,27,26,'#e7f3fa')+ellipse(64,52,20,20,'#f6fcff');
  a+=path('M42 38 H86 V44 H42 Z M49 17 H79 V39 H49 Z','#39475c');
  a+=path('M48 68 Q64 77 80 68 L83 77 Q64 87 45 77 Z','#d34557');
  a+=ellipse(57,49,2.8,3,'#2e3547')+ellipse(72,49,2.8,3,'#2e3547');
  a+=path('M64 55 L83 59 L64 61 Z','#f5a044');
  for(const y of [79,91,103])a+=ellipse(64,y,3,3,'#47566b');break;
 case 'gift_stack':
  a+=path('M19 77 L60 77 L60 109 L19 109 Z','#c44456')+path('M60 77 L88 65 L88 96 L60 109 Z','#a52e4a');
  a+=path('M19 77 L47 64 L88 65 L60 77 Z','#e26775');
  a+=path('M36 70 L47 66 L47 108 L36 108 Z','#ffe0a4');
  a+=path('M61 47 H108 V85 H61 Z','#3b8d79')+path('M61 47 L84 35 L118 47 L108 55 Z','#62baa1');
  a+=path('M80 39 H90 V85 H80 Z','#f5d59b')+line('M61 64 H108','#f5d59b',5);break;
 case 'candy_cane_lamp':
  a+=ellipse(65,108,24,7,'#6a9a84');
  a+=path('M61 105 V35 Q61 16 79 16 Q96 16 96 34 Q96 48 82 48','none','#fff5dc',13);
  for(const [x,y] of [[61,91],[61,69],[61,47],[67,25],[87,22],[92,43]])a+=line('M'+(x-6)+' '+(y-6)+' L'+(x+6)+' '+(y+6),'#d94854',5);
  a+=ellipse(82,48,7,6,'#fff1da');break;
 case 'festive_rug':
  a+=path('M10 83 L64 52 L119 83 L64 115 Z','#d53f4e','#f2dba3',3);
  a+=path('M25 83 L64 61 L103 83 L64 106 Z','#26765a','#fff0c3',2);
  a+=path('M64 69 L69 80 L82 81 L72 90 L75 102 L64 95 L53 102 L56 90 L46 81 L59 80 Z','#f4dc9d','none');break;

 case 'gold_bar':
  a+=path('M24 75 L39 48 L92 48 L108 75 L95 96 L37 96 Z','#a97918','#77501b',2.5);
  a+=path('M39 48 L92 48 L108 75 L24 75 Z','#ffe58c','#b17c24',2.5);
  a+=path('M24 75 L108 75 L95 96 L37 96 Z','#d59a2d','#8e6021',2.5);
  a+=path('M42 53 H88 L98 69 H32 Z','#f9d565','#fff2b3',1.6);
  a+=line('M38 80 L94 80','#fff0a1',2);
  a+=path('M51 58 H78 L83 66 H46 Z','#c28a2a','none');
  a+=line('M56 62 H73','#ffec9a',1.5);break;
 case 'nickel':
 case 'quarter':{
  const silver=kind==='nickel'?'#b9c8d3':'#d6e3eb',rim=kind==='nickel'?'#697c90':'#788ca4';
  a+=ellipse(64,91,40,13,'#47566b');
  a+=path('M24 69 Q64 49 104 69 L104 87 Q64 108 24 87 Z',rim,'#3b5066',2);
  a+=ellipse(64,69,40,18,silver);
  a+=ellipse(64,69,33,13,'#a5b7c7');
  a+=ellipse(64,67,28,10,'#eaf3f7');
  a+=line('M31 73 Q64 89 97 73','#f7fcff',2);
  a+=path('M59 60 Q70 57 73 65 Q77 72 65 76 Q54 76 56 68 Q58 65 66 66','none','#71869b',3);
  for(const x of [32,40,48,80,88,96])a+=line('M'+x+' 84 v7','#e2edf3',1);
  break;
 }

 case 'fridge':
 case 'vending_machine':
 case 'neon_arcade':{
  const arcade=kind==='neon_arcade',vend=kind==='vending_machine';
  a+=path('M27 30 L83 19 L104 33 L104 107 L48 117 L27 102 Z','#33465e','#253347',2.5);
  a+=path('M27 30 L83 19 L104 33 L48 44 Z',arcade?'#e55bc4':'#dce7ed');
  a+=path('M48 44 L104 33 L104 107 L48 117 Z',arcade?'#574078':vend?'#466b89':'#c7d6df');
  a+=path('M27 30 L48 44 L48 117 L27 102 Z',arcade?'#29304e':'#8ca9b9');
  if(arcade||vend){
   a+=path('M55 49 L96 42 L96 80 L55 87 Z','#18283d','#a9d2ed',2);
   a+=path('M59 54 L92 48 L92 75 L59 81 Z',arcade?'#6d52ba':'#81c9d7');
   a+=ellipse(76,65,9,8,arcade?'#ffdc76':'#f5e1c1');
   a+=line('M61 92 L91 86',arcade?'#ff8cde':'#e6eff4',3);
   a+=ellipse(69,98,3,3,'#f35c79')+ellipse(83,95,3,3,'#7de5d1');
  }else{
   a+=line('M55 47 L55 110','#f5ffff',2);
   a+=path('M89 68 L94 67 L94 81 L89 82 Z','#748da3');
   a+=line('M53 88 L99 79','#a2b7c7',1);
  }
  break;
 }
 case 'door':
 case 'teleporter':{
  const portal=kind==='teleporter';
  a+=path('M33 111 L33 24 L84 14 L99 25 L99 108 L84 117 Z',portal?'#3b5c7a':'#8e634a','#35455e',3);
  a+=path('M43 34 L85 26 L85 105 L43 111 Z',portal?'#142b51':'#b98861','#d3af7c',2);
  if(portal){a+=ellipse(65,69,17,34,'#58d6e3')+ellipse(65,69,11,28,'#9e79ed');a+=line('M54 39 Q65 30 76 39','#d4f9ff',3)}
  else{a+=path('M50 44 L78 38 L78 65 L50 70 Z','#d4a77a');a+=ellipse(77,80,3,4,'#ffe2a2')}
  break;
 }
 case 'golden_fountain':{
  a+=path('M17 89 L64 106 L111 89 L111 104 L64 121 L17 104 Z','#a87a30','#705121',2);
  a+=path('M17 89 L64 72 L111 89 L64 106 Z','#f6d778','#a97824',2);
  a+=ellipse(64,88,36,12,'#6fc8d9');
  a+=path('M59 53 H69 L75 90 H53 Z','#e2b44d','#936927',2);
  a+=ellipse(64,52,24,8,'#ffe49a')+ellipse(64,49,18,5,'#6ecadf');
  a+=path('M61 47 Q45 25 64 15 Q83 25 67 47','none','#9cecff',5);
  a+=ellipse(64,16,5,6,'#f9eab1');break;
 }
 case 'autumn_throne':{
  a+=path('M37 85 L36 113 L48 113 L50 86 M82 85 L84 113 L95 113 L91 85','#67402d');
  a+=path('M30 29 Q64 5 98 29 L96 87 Q64 105 32 87 Z','#8d502e','#efb35d',3);
  a+=path('M42 35 Q64 21 86 35 L85 79 Q64 90 43 79 Z','#9c433d','#f3c77a',2);
  a+=path('M29 79 Q64 68 100 79 L96 99 Q64 111 32 99 Z','#bb7540','#f6d28b',2);
  for(const [x,y] of [[35,25],[65,16],[92,26]])a+=ellipse(x,y,6,8,'#e5a544');
  a+=line('M43 88 Q64 99 88 88','#ffe2a0',2);break;
 }
 case 'moon_lamp':{
  a+=ellipse(64,110,23,7,'#4a637d');
  a+=path('M60 77 H68 V110 H60 Z','#a4b5c7');
  a+=path('M77 19 Q44 23 47 54 Q50 83 81 80 Q56 93 41 72 Q23 48 42 26 Q58 11 77 19 Z','#fff1bf','#a8b7ce',2);
  a+=ellipse(42,42,3,3,'#c6c7b4')+ellipse(51,62,4,3,'#d6d1b9');break;
 }
 case 'bookshelf':{
  a+=path('M25 33 L84 18 L106 32 L106 108 L47 123 L25 109 Z','#6c4937','#392e32',2);
  a+=path('M47 45 L100 32 L100 103 L47 116 Z','#c79562');
  for(const y of [53,75,97]){a+=line('M49 '+y+' L98 '+(y-12),'#6d4633',5);
   for(let j=0;j<5;j++){const x=52+j*9;a+=path('M'+x+' '+(y-19-j*2)+' l6 -2 v14 l-6 2 Z',['#d65e63','#5d9fb3','#e0b55c','#7b8a68','#8b72ae'][j])}}
  a+=path('M25 33 L47 45 L47 116 L25 104 Z','#80563e');break;
 }
 case 'aquarium':{
  a+=path('M25 42 L83 26 L105 40 L105 102 L47 117 L25 102 Z','#526a83','#293d52',2);
  a+=path('M47 49 L100 37 L100 96 L47 109 Z','#70c5d8','#3b7f9e',2);
  a+=path('M27 43 L47 49 L47 109 L27 100 Z','#4289a9');
  a+=path('M47 93 L100 80 L100 97 L47 109 Z','#d5b87d');
  a+=ellipse(72,66,11,5,'#f4aa59')+path('M61 66 L53 60 L53 72 Z','#e38b4c');
  a+=ellipse(77,64,2,2,'#22354a');
  a+=path('M90 91 Q78 71 91 59','none','#4d9b7b',3);
  for(const [x,y] of [[59,52],[84,44],[67,82]])a+=ellipse(x,y,2,3,'#d7f8ff');break;
 }
 case 'autumn_tree':{
  a+=path('M59 71 L53 111 L71 111 L67 68 Z','#79513b');
  for(const [x,y,rx,ry,c] of [[53,45,27,20,'#d88a3d'],[76,42,27,22,'#e6ae50'],[64,23,24,19,'#ba613d'],[43,62,19,16,'#c66c38'],[84,62,20,16,'#edba5c']])a+=ellipse(x,y,rx,ry,c);
  a+=line('M64 77 L64 51 M64 66 L47 50 M64 59 L80 43','#80513b',3);
  break;
 }
 case 'pumpkin_lantern':{
  a+=ellipse(64,83,35,27,'#b76a2d');
  a+=ellipse(64,79,30,25,'#ed9340');
  a+=line('M64 56 Q56 78 64 104 M49 61 Q40 80 49 98 M79 61 Q88 80 79 98','#b9682e',2);
  a+=path('M61 55 L61 47 L69 44 L70 56 Z','#64824c');
  a+=path('M45 76 L54 70 L57 81 Z M72 81 L75 70 L85 76 Z M56 88 Q64 99 73 88 Z','#513d31','none');
  break;
 }
 case 'star_rug':{
  a+=path('M10 82 L64 51 L118 82 L64 113 Z','#3e557f','#253c65',2);
  a+=path('M23 82 L64 59 L105 82 L64 105 Z','#6377a4','#e0d6aa',2);
  a+=path('M64 64 L70 76 L84 78 L74 87 L77 100 L64 93 L51 100 L54 87 L44 78 L58 76 Z','#ffe5a2','#bba36e',1.5);
  break;
 }
 default:
  a+=path('M25 65 L64 42 L104 65 L64 89 Z','url(#wood)')+path('M25 65 L64 89 L64 107 L25 83 Z','#936748')+path('M64 89 L104 65 L104 83 L64 107 Z','#b6845b');
 }
 return start+gradient+'<g filter="url(#depth)">'+a+'</g>'+end;
}

/* Four authored facing states. Side and rear silhouettes are redrawn rather
   than skewing the front sprite; direction 3 mirrors the authored side view. */
function directionalArt(kind,rotation){
 if(rotation===0||!['chair','sofa','bed','table'].includes(kind))return art(kind);
 let a=shadow;
 const rear=rotation===2;
 if(kind==='chair'){
  if(rear){
   a+=path('M44 83 L41 110 L48 110 L52 86 M77 83 L80 110 L87 110 L84 84','#765345');
   a+=path('M36 38 Q39 23 64 22 Q90 23 93 38 L91 87 Q64 101 37 87 Z','#b96b80');
   a+=path('M43 41 Q45 31 64 30 Q82 30 86 41 L84 81 Q64 92 45 81 Z','#ce8290');
   a+=line('M46 43 Q64 36 83 43','#f6b8a9',2);
   a+=path('M32 78 Q64 88 96 78 L91 96 Q64 106 37 96 Z','#9e566d');
   a+=line('M42 89 Q64 97 86 89','#e9a2a1',2);
  }else{
   a+=path('M43 84 L40 110 L47 110 L53 86 M79 81 L83 109 L90 109 L86 80','#6e5044');
   a+=path('M36 32 Q43 23 55 30 L68 37 Q76 43 77 58 L75 86 Q65 95 53 90 L38 82 Q31 70 34 49 Z','#bc7185');
   a+=path('M42 38 Q49 31 56 37 L66 43 Q71 48 71 57 L68 80 L42 70 Z','#e7a2a0');
   a+=line('M43 41 Q53 38 64 47','#ffe0ce',2);
   a+=path('M44 73 Q60 69 85 79 Q91 84 86 92 L71 100 Q53 99 38 88 Z','#d78c90');
   a+=path('M36 69 Q29 67 28 78 L30 89 Q34 94 44 91 L49 79 Z','#b3677e');
   a+=path('M80 76 Q89 75 92 83 L91 94 Q85 99 76 94 L72 83 Z','#ac5b74');
   a+=line('M47 81 Q66 79 81 86','#f7c0b1',2);
  }
 }else if(kind==='sofa'){
  if(rear){
   a+=path('M22 90 L25 111 L33 111 L34 91 M96 91 L97 111 L105 111 L107 90','#674a49');
   a+=path('M18 47 Q20 31 37 30 L91 30 Q108 32 111 48 L110 93 Q64 108 18 93 Z','#b66a7c');
   a+=path('M25 48 Q28 38 40 38 L89 38 Q101 39 103 49 L103 84 Q64 97 25 84 Z','#ce8290');
   a+=line('M30 47 Q64 39 99 47','#f4b8a9',2);
   a+=path('M16 78 Q64 97 113 78 L110 96 Q64 114 18 96 Z','#985169');
   a+=line('M25 91 Q64 104 103 91','#e9a6a0',2);
  }else{
   a+=path('M32 88 L29 111 L37 111 L42 91 M95 87 L100 111 L107 111 L103 88','#674b4c');
   a+=path('M27 38 Q33 28 45 33 L91 52 Q103 58 105 72 L100 92 Q89 100 79 95 L33 76 Q23 68 27 38 Z','#b86c81');
   a+=path('M33 42 Q38 35 46 39 L87 57 Q96 61 97 74 L92 83 L35 62 Z','#e59b9b');
   a+=line('M37 43 L88 64','#ffddc8',2);
   a+=path('M31 69 Q47 66 68 76 L98 87 Q103 94 94 99 Q81 106 63 98 L27 83 Z','#d5878d');
   a+=line('M43 78 L86 94','#ffd1bd',2);
   a+=path('M25 60 Q16 57 15 72 L19 88 Q26 95 39 89 L41 73 Z','#bc6f81');
   a+=path('M99 77 Q111 74 115 87 L113 99 Q108 106 95 102 L89 88 Z','#a75a73');
  }
 }else if(kind==='bed'){
  if(rear){
   a+=path('M19 42 L19 109 L27 109 L27 75 M105 41 L105 109 L113 109 L113 76','#795b50');
   a+=path('M17 41 Q64 17 111 41 L111 67 Q64 91 17 67 Z','#b88e78');
   a+=path('M20 56 L64 32 L108 56 L64 80 Z','#f2e9dd');
   a+=path('M18 65 L64 91 L111 65 L111 81 L64 108 L18 81 Z','#78b2c7');
   a+=line('M21 73 L64 99 L109 73','#d7f3f6',2);
  }else{
   a+=path('M29 47 L25 106 L34 106 L38 68 M95 63 L96 109 L104 109 L103 67','#795d50');
   a+=path('M25 52 L72 27 L109 48 L63 76 Z','#f1e8dc');
   a+=path('M25 52 L63 76 L63 99 L25 75 Z','#7894a7');
   a+=path('M63 76 L109 48 L109 72 L63 99 Z','#6389a1');
   a+=path('M31 55 L73 33 L102 49 L62 70 Z','#fff7e9');
   a+=path('M61 38 Q70 30 81 37 L91 44 Q85 54 74 55 L62 49 Z','#ffffff');
   a+=path('M29 65 L64 84 L106 60 L106 76 L64 101 L29 81 Z','#79b5c9');
   a+=line('M34 73 L64 91 L102 68','#d5f3f5',2);
  }
 }else if(kind==='table'){
  // Side/rear tables use the same top material but distinct leg occlusion.
  a+=path(rear?'M27 76 L25 109 L33 109 L37 78 M89 76 L95 109 L103 109 L97 77':'M40 73 L36 110 L44 110 L50 79 M93 69 L98 107 L106 107 L102 71','#765440');
  a+=path(rear?'M16 62 L64 34 L112 62 L64 90 Z':'M23 52 L75 33 L113 66 L61 89 Z','url(#wood)');
  a+=path(rear?'M16 62 L64 90 L64 98 L16 70 Z':'M23 52 L61 89 L61 97 L23 61 Z','#a06f50');
  a+=path(rear?'M64 90 L112 62 L112 70 L64 98 Z':'M61 89 L113 66 L113 74 L61 97 Z','#b7845c');
  a+=line(rear?'M23 62 L64 39 L104 62':'M31 53 L74 39 L105 66','#fff0d0',2);
 }
 if(rotation===3&&!rear)a='<g transform="translate(128 0) scale(-1 1)">'+a+'</g>';
 return start+gradient+'<g filter="url(#depth)">'+a+'</g>'+end;
}
function get(kind,rotation=0){
 const key=kind+':'+rotation;
 if(cache.has(key))return cache.get(key);
 const im=new Image();
 im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(directionalArt(kind,rotation));
 cache.set(key,im);
 return im;
}
window.drawFurniturePreview=function(canvas,kind){const im=get(kind,0),g=canvas.getContext('2d');if(!im.complete){im.addEventListener('load',()=>{g.clearRect(0,0,128,128);g.drawImage(im,0,0,128,128)},{once:true})}else if(im.naturalWidth){g.clearRect(0,0,128,128);g.drawImage(im,0,0,128,128)}};
const previous=window.drawFurniture;
window.drawFurniture=function(f){
 if(!f?.kind)return previous?.(f);
 const rotation=((Number(f.rotation)||0)%4+4)%4;
 const p=tile(f.x,f.y),im=get(f.kind,rotation);
 if(!im.complete||!im.naturalWidth)return;
 ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 // Each directional image is drawn upright with its own silhouette.
 ctx.translate(Math.round(p.x),Math.round(p.y));
 ctx.filter='contrast(1.06) saturate(1.08)';
 ctx.drawImage(im,-64,-112,128,128);
 ctx.restore();
};
console.info('[Pixel Haven] v5.8 directional furniture atlas loaded');
})();
