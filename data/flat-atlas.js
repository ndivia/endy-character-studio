/* ENDY Flat Atlas 0.4.1 — exact catalog values, schematic SVG and flat swatches. */
(function(root){
'use strict';
const ink='#363d45',skin='#e3bfa4',hair='#a78356',bg='#f1eee7',shirt='#798b95',pants='#566973',iris='#7e9e9d';
const assets=new Map();
const path=(d,fill='none',stroke=ink,w=2.4)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>';
const circ=(x,y,r,fill,stroke='none',w=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
const add=(field,value,body)=>assets.set(field+'\n'+value,'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">'+body+'</svg>');
for(const [name,outline,crease,fold] of [
 ['almond-shaped eyes','M 9 65 C 20 50 39 48 54 64 C 41 78 22 80 9 65 Z','M 12 53 Q 31 37 51 52',''],
 ['round eyes','M 9 65 C 17 42 45 40 54 64 C 46 86 18 88 9 65 Z','M 13 47 Q 31 30 50 46',''],
 ['narrow eyes','M 9 65 C 23 57 40 57 54 64 C 40 72 22 73 9 65 Z','M 13 56 Q 31 47 50 55',''],
 ['upturned eyes','M 9 55 C 24 48 42 54 54 70 C 36 77 19 70 9 55 Z','M 12 44 Q 35 40 51 58',''],
 ['downturned eyes','M 9 73 C 22 52 41 46 54 57 C 42 76 23 80 9 73 Z','M 13 58 Q 29 39 51 46',''],
 ['hooded eyes','M 9 65 C 23 53 41 52 54 64 C 41 79 21 80 9 65 Z','M 9 48 Q 29 37 55 48','M 9 65 C 16 48 32 43 47 51 Q 52 56 54 64 C 39 56 23 56 9 65 Z']]){
 const id='eye-'+name.replace(/ /g,'-');
 let eye=path(outline,'#fffdf7','none',0)+'<g clip-path="url(#'+id+')">'+circ(32,64,13,iris)+circ(32,64,5.6,ink)+'</g>'+path(outline,'none',ink,2.1);
 eye+=fold?path(fold,skin,'#a27e6a',1.25)+path('M9 65 C23 56 39 56 54 64','none',ink,2.2):path(crease,'none','#a27e6a',1.65);
 add('phys.eyeShape',name,'<defs><clipPath id="'+id+'"><path d="'+outline+'"/></clipPath></defs><rect x="4" y="32" width="120" height="58" rx="14" fill="'+skin+'"/><g>'+eye+'</g><g transform="translate(128 0) scale(-1 1)">'+eye+'</g>');
}
const faces={
 'oval':'M64 17 C39 17 26 34 27 59 C28 84 44 106 64 111 C84 106 100 84 101 59 C102 34 89 17 64 17Z',
 'round':'M64 20 C36 20 23 38 23 64 C23 91 40 107 64 107 C88 107 105 91 105 64 C105 38 92 20 64 20Z',
 'heart-shaped':'M64 21 C47 13 25 27 24 48 Q23 69 36 86 Q49 101 64 113 Q79 101 92 86 Q105 69 104 48 C103 27 81 13 64 21Z',
 'square':'M64 19 Q33 19 27 35 L25 75 Q25 92 40 103 L88 103 Q103 92 103 75 L101 35 Q95 19 64 19Z',
 'diamond-shaped':'M64 15 Q42 20 35 39 L19 65 L38 91 L64 113 L90 91 L109 65 L93 39 Q86 20 64 15Z',
 'oblong':'M64 12 C39 12 30 29 30 48 L30 82 Q32 114 64 116 Q96 114 98 82 L98 48 C98 29 89 12 64 12Z'};
const features=path('M39 59 Q46 54 53 59 M75 59 Q82 54 89 59','none',ink,2.2)+circ(46,60,2.2,ink)+circ(82,60,2.2,ink)+path('M64 61 L60 75 L66 75 M54 88 Q64 91 74 88','none','#856556',1.8);
for(const [n,d] of Object.entries(faces))add('phys.face',n,path(d,skin)+features);

// Additional face shapes: distinct outlines, neutral expression and identical palette.
// Widths are schematic, not anatomical measurements.
const faceVariants=[
 ['angular',27,31,37,29,13,16,112,0.12],
 ['long oval',24,32,34,25,9,10,118,0.95],
 ['short oval',29,35,38,28,12,23,105,0.95],
 ['triangular',21,26,34,43,22,18,110,0.25],
 ['inverted triangular',35,42,36,19,5,18,112,0.25],
 ['rectangular',28,34,34,33,22,11,117,0.18],
 ['soft square',30,37,38,35,23,17,110,0.76],
 ['high cheekbones',27,32,42,24,10,16,112,0.60,55],
 ['prominent cheekbones',27,32,45,24,11,16,112,0.25,66],
 ['defined jawline',28,34,37,36,19,16,112,0.12],
 ['rounded jawline',28,35,38,33,17,17,110,0.98],
 ['tapered jawline',29,36,39,19,7,17,114,0.80],
 ['wide face',35,43,46,34,16,20,110,0.9],
 ['narrow face',21,26,28,20,9,14,114,0.9],
 ['delicate facial features',25,31,34,23,8,17,111,0.95],
 ['strong facial features',29,37,42,36,18,15,113,0.25],
 ['full cheeks',27,34,44,37,15,18,110,0.95,75],
 ['hollow cheeks',28,34,41,23,12,15,113,0.45,57]
];
function faceOutline(row){
 const [n,f,t,c,j,k,top,bottom,soft,cheekY=64]=row;
 const jawY=bottom-23,chinY=bottom-4;
 const pts=[[0,top],[f,top+7],[t,top+27],[c,cheekY],[j,jawY],[k,chinY],[0,bottom],[-k,chinY],[-j,jawY],[-c,cheekY],[-t,top+27],[-f,top+7]].map(([x,y])=>[64+x,y]);
 // Closed, symmetric curve. A smaller smoothing coefficient gives angular landmarks.
 const d='M '+pts[0].join(' ')+pts.map((p,i)=>{
  const before=pts[(i+pts.length-1)%pts.length],next=pts[(i+1)%pts.length],after=pts[(i+2)%pts.length],a=soft/6;
  return ' C '+[p[0]+(next[0]-before[0])*a,p[1]+(next[1]-before[1])*a,next[0]-(after[0]-p[0])*a,next[1]-(after[1]-p[1])*a,...next].join(' ');
 }).join('')+' Z';
 return d;
}
for(const row of faceVariants){
 const n=row[0];let f=features;
 if(n==='delicate facial features')f=path('M41 59 Q46 56 51 59 M77 59 Q82 56 87 59','none',ink,1.7)+circ(46,60,1.8,ink)+circ(82,60,1.8,ink)+path('M64 64 L62 73 L65 73 M58 88 Q64 90 70 88','none','#856556',1.35);
 if(n==='strong facial features')f=path('M37 53 L52 54 M76 54 L91 53 M38 60 Q46 55 54 60 M74 60 Q82 55 90 60','none',ink,2.4)+circ(46,60,2.5,ink)+circ(82,60,2.5,ink)+path('M64 61 L58 76 L69 76 M51 88 Q64 92 77 88','none','#856556',2.2);
 if(n==='high cheekbones'||n==='prominent cheekbones')f+=path(n==='high cheekbones'?'M30 66 Q36 62 43 64 M85 64 Q92 62 98 66':'M26 70 Q34 64 43 68 M85 68 Q94 64 102 70','none','#b58c78',1.8);
 if(n==='hollow cheeks')f+=path('M32 73 Q39 80 38 87 M96 73 Q89 80 90 87','none','#a27e6a',1.7);
 add('phys.face',n,path(faceOutline(row),skin)+f);
}

const base=path('M52 93 L52 107 L40 114 L88 114 L76 107 L76 93',skin)+path('M64 24 C44 24 35 40 36 60 C36 83 48 98 64 99 C80 98 92 83 92 60 C93 40 84 24 64 24Z',skin)+path('M44 60 Q49 57 54 60 M74 60 Q79 57 84 60 M59 80 Q64 82 69 80','none',ink,1.7);
const hairs={
 'low ponytail':['M81 69 Q108 76 103 99 Q100 116 84 119 Q93 104 86 91Z','M35 64 Q24 46 37 26 Q56 8 79 20 Q101 28 94 63 L88 48 Q65 45 56 33 Q47 53 35 64Z'],
 'pixie cut':['','M34 65 Q27 48 33 32 L26 32 L37 22 L31 19 L54 17 L66 10 L78 18 L93 19 L90 25 Q102 40 93 61 L85 45 L69 35 L74 47 L54 32 L42 47Z'],
 'asymmetrical bob':['M35 30 Q19 49 24 90 L34 106 L50 88 L79 89 L103 95 Q108 47 94 28Z','M35 67 Q23 42 39 24 Q59 9 82 20 Q103 30 98 68 L84 85 L87 49 Q72 43 58 31 Q47 57 35 67Z'],
 'high ponytail':['M78 26 Q99 3 114 17 Q124 35 112 57 Q109 78 98 89 Q107 64 98 48 L87 39Z','M35 64 Q26 46 39 27 Q62 10 82 22 Q97 34 92 64 L87 45 Q62 43 55 31 Q46 52 35 64Z'],
 'loose waves':['M40 23 Q16 35 23 59 Q13 75 23 88 Q15 103 30 117 L47 114 L48 83 L80 83 L83 115 L103 118 Q112 106 103 89 Q115 72 105 57 Q108 33 87 23Z','M34 66 Q23 43 40 24 Q64 8 86 24 Q104 39 95 68 L89 49 Q71 48 59 33 Q45 53 34 66Z'],
 'French braid':['M82 61 Q100 74 94 85 Q104 91 94 99 Q99 108 88 117 L82 123 L78 116 Q72 108 79 101 Q71 94 80 87 Q73 78 82 61Z','M35 64 Q28 40 42 24 Q64 9 84 24 Q99 41 93 64 L86 47 Q68 39 64 27 Q53 46 35 64Z']};
for(const [n,[back,front]] of Object.entries(hairs))add('phys.hairstyle',n,(back?path(back,hair):'')+base+path(front,hair)+(n==='French braid'?path('M82 84 L94 88 M79 100 L92 104 M81 115 L89 115','none',ink,1.7):''));
for(const [n,sw,wa,hi,th,calf,arm,chest] of [['slender',14,9,12,7,4.4,4,12],['slim athletic',19,11,15,8.5,5.5,5,16],['curvy',16,10,21,11,5.8,5,16],['muscular',25,14,18,11,7,8,22],['stocky',22,20,22,12,7.5,7,22]]){
 const left=path(['M',64-sw+2,29,'Q',64-sw-5,29,64-sw-7,39,'Q',64-sw-9-arm/2,49,64-sw-8-arm/2,54,'L',64-sw-10-arm/2,67,'Q',64-sw-11-arm/2,71,64-sw-7,72,'Q',64-sw-4,72,64-sw-3,68,'L',64-sw+1,54,'Q',64-sw+arm/2,47,64-sw+arm/2+2,39,'Z'].join(' '),shirt,ink,1.35);
 const trousers=path(['M',64-hi,64,'Q',64-hi-1,73,64-th-5,87,'Q',64-calf-6,100,64-calf-5,115,'L',64-calf-9,119,'Q',64-calf-10,121,64-calf-5,122,'L',59,122,'Q',61,120,60,116,'L',61,97,'Q',63,84,64,77,'Q',65,84,67,97,'L',68,116,'Q',67,120,69,122,'L',64+calf+5,122,'Q',64+calf+10,121,64+calf+9,119,'L',64+calf+5,115,'Q',64+calf+6,100,64+th+5,87,'Q',64+hi+1,73,64+hi,64,'Z'].join(' '),pants,ink,1.5);
 const torso=path(['M',59,22,'L',59,26,'Q',64-sw+6,27,64-sw,31,'Q',64-chest-1,40,64-chest,44,'Q',64-wa-1,52,64-wa,55,'Q',64-hi+2,61,64-hi,66,'Q',64,69,64+hi,66,'Q',64+hi-2,61,64+wa,55,'Q',64+wa+1,52,64+chest,44,'Q',64+chest+1,40,64+sw,31,'Q',64+sw-6,27,69,26,'L',69,22,'Z'].join(' '),shirt,ink,1.5);
 const head=path('M55.5 12 Q55.5 5 64 5 Q72.5 5 72.5 12 L72 18 Q70 25 64 26 Q58 25 56 18 Z',skin,ink,1.5);
 add('phys.build',n,left+'<g transform="translate(128 0) scale(-1 1)">'+left+'</g>'+trousers+torso+head);
}

// Full-body reference silhouettes. Same neutral outfit and pose;
// only relative widths, head/body scale and leg proportions vary.
const bodyVariants=[
 // name, shoulder, waist, hip, thigh, calf, arm, chest, leg proportion, head scale
 ['athletic',21,12,16,9,5.8,6,18,1,1],
 ['petite',13,10,13,7.2,4.6,4.1,12,0.95,1.12],
 ['lean',16,10,13,7.5,4.6,4.2,14,1.04,1],
 ['lanky',15,9,12,6.8,3.8,3.7,12,1.16,0.91],
 ['wiry',17,10,13,7.3,4.7,4.8,14,1.05,0.95],
 ['long-limbed',17,11,14,7.9,5,4.6,15,1.19,0.96],
 ['short and compact',19,14,17,9.5,6.4,6,17,0.83,1.12],
 ['stout',23,23,23,12.5,7.3,7.4,23,0.93,1.04],
 ['heavyset',25,25,26,14.4,8.5,8.7,25,0.98,1.04],
 ['plus-size',26,28,29,16,9.4,9.3,27,0.98,1.04],
 ['soft curvy',18,15,23,12,6.5,5.8,19,1,1],
 ['hourglass figure',22,11,22,11.3,6.2,5.2,21,1,1],
 ['pear-shaped figure',15,11,25,12.6,6.4,4.8,15,1,1],
 ['rectangular figure',18,16,18,9.7,5.6,5.1,17,1,1],
 ['inverted triangle figure',26,13,13,7.8,4.8,6.1,22,1,1],
 ['broad-shouldered athletic',27,13,17,9.5,6.2,6.8,22,1.02,1],
 ['powerfully built',27,20,22,12.5,8,9,25,0.96,1.02],
 ['bodybuilder physique',29,12,18,13,8,10,26,0.99,0.96],
 ["runner's physique",17,10,14,8.4,5.4,4.5,15,1.13,0.96],
 ["swimmer's physique",25,12,15,8.6,5.3,6.4,22,1.09,0.96],
 ["dancer's physique",16,10,15,8,5.4,4.3,14,1.12,0.96],
 ['lean muscular',22,11,15,9.2,6,6.9,20,1.05,0.98],
 ['strong compact build',24,17,20,11.5,7.4,7.6,23,0.87,1.08],
 ['wide-hipped',19,14,25,12.2,6.5,5.5,18,1,1],
 ['narrow-hipped',19,13,12,7.5,4.9,5.1,17,1,1],
 ['balanced proportions',19,13,18,9.5,5.9,5.2,18,1,1],
 ['full-figured',22,20,26,14,7.5,7.3,24,0.99,1.04]
];
function bodyFigure(row){
 const [name,sw,wa,hi,th,calf,arm,chest,leg,headScale]=row;
 const top=30,hip=66-(leg-1)*32,knee=hip+(121-hip)*0.49,waist=top+(hip-top)*0.63;
 const shoulder=Math.max(sw,chest-1),elbow=top+(hip-top)*0.58,hand=hip+8;
 const x=64,outer=Math.min(56,shoulder+8+arm/2),headTop=6,headBottom=25,headW=8.5*headScale;
 const P=(a)=>a.join(' ');
 const left=path(P(['M',x-shoulder+2,top,'Q',x-shoulder-5,top-1,x-shoulder-7,top+9,'Q',x-outer,elbow,x-outer+1,elbow+5,'L',x-outer+1,hand-3,'Q',x-outer+3,hand+3,x-outer+7,hand,'L',x-outer+arm+5,elbow+4,'Q',x-shoulder+arm/2,elbow-3,x-shoulder+arm/2+2,top+6,'Z']),shirt,ink,1.35);
 const pantsPath=path(P(['M',x-hi,hip-3,'Q',x-hi-1,hip+5,x-th-5,knee,'Q',x-calf-6,knee+10,x-calf-5,115,'L',x-calf-9,119,'Q',x-calf-10,121,x-calf-5,122,'L',59,122,'Q',61,120,60,116,'L',61,knee+8,'Q',63,hip+16,64,hip+11,'Q',65,hip+16,67,knee+8,'L',68,116,'Q',67,120,69,122,'L',x+calf+5,122,'Q',x+calf+10,121,x+calf+9,119,'L',x+calf+5,115,'Q',x+calf+6,knee+10,x+th+5,knee,'Q',x+hi+1,hip+5,x+hi,hip-3,'Z']),pants,ink,1.5);
 const torso=path(P(['M',59,22,'L',59,26,'Q',x-shoulder+6,27,x-shoulder,top+1,'Q',x-chest-1,top+10,x-chest,top+14,'Q',x-wa-1,waist-3,x-wa,waist,'Q',x-hi+2,hip-5,x-hi,hip,'Q',64,hip+3,x+hi,hip,'Q',x+hi-2,hip-5,x+wa,waist,'Q',x+wa+1,waist-3,x+chest,top+14,'Q',x+chest+1,top+10,x+shoulder,top+1,'Q',x+shoulder-6,27,69,26,'L',69,22,'Z']),shirt,ink,1.5);
 const head=path(P(['M',x-headW,12,'Q',x-headW,headTop,x,headTop,'Q',x+headW,headTop,x+headW,12,'L',x+headW-0.7,18,'Q',x+headW-2,headBottom,x,headBottom+1,'Q',x-headW+2,headBottom,x-headW+0.7,18,'Z']),skin,ink,1.5);
 return left+'<g transform="translate(128 0) scale(-1 1)">'+left+'</g>'+pantsPath+torso+head;
}
for(const row of bodyVariants)add('phys.build',row[0],bodyFigure(row));

const poses={
 'standing':[[64,29],[64,56],[64,80],[48,41],[46,63],[45,82],[80,41],[82,63],[83,82],[56,82],[55,103],[54,121],[72,82],[73,103],[74,121]],
 'sitting':[[64,30],[64,55],[64,77],[47,42],[40,62],[54,71],[81,42],[88,62],[74,71],[57,77],[37,90],[37,119],[71,77],[91,90],[91,119]],
 'kneeling':[[64,31],[64,56],[64,78],[48,43],[42,61],[51,77],[80,43],[86,61],[77,77],[56,78],[40,101],[65,113],[72,78],[88,101],[105,106]],
 'standing in contrapposto':[[61,29],[64,54],[70,79],[45,39],[38,61],[53,72],[79,42],[89,61],[81,76],[62,79],[60,101],[59,121],[78,78],[88,100],[77,121]],
 'walking mid-stride':[[63,30],[65,56],[63,79],[48,43],[42,60],[30,70],[79,43],[86,58],[97,47],[56,79],[40,98],[23,120],[70,79],[86,94],[103,118]]};
for(const [n,p] of Object.entries(poses)){
 let b='';for(const c of [[0,1,2],[3,1,6],[3,4,5],[6,7,8],[9,2,12],[9,10,11],[12,13,14]]){const d='M '+c.map(j=>p[j].join(' ')).join(' L ');b+=path(d,'none',ink,7)+path(d,'none',shirt,4.2)}
 for(const j of [1,2,3,4,6,7,9,10,12,13])b+=circ(...p[j],3.2,bg,ink,1.3);
 b+=circ(p[0][0],p[0][1]-12,9,skin,ink,2);
 if(n==='sitting')b=path('M29 79 H99 M29 79 V119 M99 79 V119','none','#a3a6a4',2)+b;
 add('pose.posture',n,b);
}
// Approximate display colors, not color-calibrated rendering targets.
const palette=Object.fromEntries([
 ['black','24242a'],['white','f7f7f4'],['ivory','eee4cf'],['navy blue','172c55'],['charcoal','41454d'],['olive green','6a7544'],['khaki','b1a77a'],['brown','785139'],['burgundy','6f233d'],['silver','bfc4c8'],['gold','c9a247'],['cream','f2e3bf'],['forest green','284d36'],['dark blue','243b70'],['snow white','fafaff'],['off-white','f0ede5'],['pearl white','e9e5e2'],['ecru','d5c6a9'],['bone','ddd5c5'],['sand','cfb58f'],['beige','d5c1a8'],['taupe','948577'],['camel','b48b5e'],['tan','bf946f'],['cognac','a45a30'],['chocolate brown','54352a'],['espresso brown','392620'],['rust','a9472a'],['terracotta','bd6b52'],['copper','b76c43'],['bronze','a67c46'],['brass','b99a50'],['rose gold','cf9b90'],['light gray','c8cbd0'],['medium gray','8b9097'],['slate gray','647481'],['steel gray','76838c'],['graphite','42464e'],['gunmetal','383e46'],['ash gray','a2a3a5'],['blue gray','8294a8'],['cool gray','a5adba'],['warm gray','aaa29a'],['jet black','29292d'],['matte black','303033'],['midnight blue','131e40'],['royal blue','3459bc'],['cobalt blue','2355c7'],['electric blue','2675f5'],['sky blue','87c5ef'],['powder blue','b0d1e6'],['ice blue','b9dce9'],['denim blue','537da6'],['petrol blue','24596c'],['teal','248b89'],['turquoise','41c1c2'],['aqua','75e0df'],['cyan','23d8e6'],['seafoam','a2d5bf'],['mint green','a1e5b7'],['sage green','9aa98b'],['moss green','78864a'],['army green','596647'],['hunter green','365d43'],['emerald green','199666'],['jade green','54ad85'],['lime green','9ad842'],['chartreuse','bedc3e'],['pistachio green','b7cf89'],['pine green','285648'],['bottle green','194a3a'],['ochre','c49339'],['mustard yellow','c5a12b'],['golden yellow','efbd36'],['lemon yellow','f5e54e'],['butter yellow','f4df9b'],['amber','d89436'],['honey','d4a450'],['burnt orange','bd591e'],['pumpkin orange','ed852d'],['tangerine','fa9738'],['coral','ec826f'],['salmon','ed9b91'],['peach','f5bb9c'],['apricot','f2bc83'],['brick red','a44439'],['scarlet','e93b39'],['crimson','bb2046'],['cherry red','cc3550'],['ruby red','a61c43'],['wine red','762a40'],['oxblood','54232b'],['maroon','652536'],['raspberry','cf437b'],['magenta','d43cb2'],['fuchsia','ed4bd2'],['hot pink','f15aaa'],['dusty rose','bd8995'],['blush pink','edc0c5'],['pastel pink','e3a8b9'],['rose pink','df83a6'],['mauve','a889ae'],['lilac','bc9ae2'],['lavender','b6a3e6'],['periwinkle','9ca9ed'],['violet','8046cf'],['plum','78456d'],['eggplant','492a54'],['deep purple','563187'],['amethyst','9666c2'],['champagne','ead7b4'],
 ['honey blonde','c7a263'],['copper red','ac593a'],['chestnut','704b36'],['platinum blonde','eee6cf'],['ash blonde','b8ab96'],['champagne blonde','d8c6a7'],['cream blonde','ebd7a8'],['golden blonde','d4ad60'],['strawberry blonde','cc956c'],['sandy blonde','c4ad83'],['dirty blonde','a68e69'],['dark blonde','917b52'],['beige blonde','c6b598'],['caramel blonde','bb965f'],['butter blonde','e6ca82'],['wheat blonde','d6bb81'],['light brown','a57a55'],['medium brown','81583d'],['dark brown','4d3328'],['mahogany','713a35'],['auburn','90452f'],['cinnamon brown','a66a44'],['copper brown','9b5b39'],['ginger','cb733e'],['bright copper','dd7542'],['flame red','dc4731'],['deep auburn','71352c'],['soft black','35343a'],['raven black','1d2027'],['pearl gray','c0c0c4'],['ivory white','f1e9d9'],['dusty pink','c18caa'],['coral pink','f18f9b'],
 ['hazel','8c8247'],['gray','92979f'],['golden','c89c3b'],['pale blue','b5d4eb'],['steel blue','6485a6'],['deep blue','304f9a'],['aquamarine','75cbb9'],['silver gray','b0b7bc'],['charcoal gray','484b53'],['pale green','b7ce98'],['sea green','60a88c'],['warm brown','956144'],['chestnut brown','74462e'],['dark hazel','6b6037'],['golden hazel','b39a51'],['honey amber','cf9a43'],['reddish brown','8c4936'],['orange','ed8537'],['yellow','edda52'],['milky white','ede9e0'],
 ['fair','eac2a8'],['warm olive','bba17b'],['deep brown','694331'],['pale porcelain','f0d7c9'],['very fair','f5d6c3'],['peach-toned','edb99d'],['light beige','e4c8ae'],['neutral beige','d8b49a'],['warm beige','d7ad87'],['golden tan','c18c5a'],['sun-kissed','c9956f'],['light olive','c5b18a'],['deep olive','8e7958'],['cool brown','805d52'],['very deep brown','4e302a'],['rich ebony','382524'],['ruddy','c18b7e'],['freckled pale skin','efd0b9'],['weathered skin','b88f74'],['porcelain with rosy undertones','efd2c9'],['blue skin','76a9d8'],['green skin','80aa6a'],['lavender skin','b69bd4'],['gray skin','969aa4'],['red skin','ce6864']
].map(([n,h])=>[n,'#'+h]));
const mixed={
 'blue-black':['#20232c','#354a75'],'salt and pepper':['#4d4d52','#c6c7cb'],
 'ombre blonde to pink':['#c7a263','#e3a8b9'],'ombre black to silver':['#26262c','#bfc4c8'],'black with white streak':['#24242a','#f7f7f4','#24242a'],'brown with blonde highlights':['#785139','#d4ad60','#785139'],'blonde with dark roots':['#4d3328','#d4ad60'],'black with red tips':['#24242a','#bb2046'],
 'blue-gray':['#8294a8','#a5adba'],'gray-green':['#92979f','#879c75'],'heterochromia blue and green':['#6485c6','#199666'],'heterochromia blue and brown':['#6485c6','#785139'],'heterochromia amber and green':['#d89436','#199666'],'glowing cyan':['#24efff'],'glowing violet':['#bd72ff'],'iridescent silver':['#bfc4c8','#a5c9e6','#c9a9dc']};
const colorFields=new Set(['phys.hairColor','phys.eyeColor','phys.skin','garment.color']);
function swatches(field,value){
 if(!colorFields.has(field))return null;
 const n=String(value).toLowerCase();
 if(Object.hasOwn(mixed,n))return mixed[n].slice();
 if(!Object.hasOwn(palette,n))return null;
 // Same words can refer to a different hue in skin vs hair or clothing.
 const skinOverrides={'ivory':'#eed6be','tan':'#c39068','medium brown':'#966748','warm brown':'#9b6749','dark brown':'#5f3d2c','copper brown':'#a66a4d'};
 return [field==='phys.skin'&&Object.hasOwn(skinOverrides,n)?skinOverrides[n]:palette[n]];
}
function preview(field,value){
 const svg=assets.get(field+'\n'+value);
 if(svg)return {kind:'svg',src:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)};
 const colors=swatches(field,value);
 return colors?{kind:'swatch',colors}:null;
}
// Temporary live portrait: reuse the existing six hairstyle geometries and base.
// Do not interpret free text, infer missing anatomy or alter the catalog illustrations.
function portrait(phys={}){
 const chosen=typeof phys.hairstyle==='string'&&Object.hasOwn(hairs,phys.hairstyle)?phys.hairstyle:null;
 const back=chosen?hairs[chosen][0]:'',front=chosen?hairs[chosen][1]:'';
 const hairColors=swatches('phys.hairColor',phys.hairColor)||[];
 const skinColors=swatches('phys.skin',phys.skin)||[];
 const eyeColors=swatches('phys.eyeColor',phys.eyeColor)||[];
 const hc=hairColors[0]||hair,sc=skinColors[0]||skin;
 let b=base.replaceAll(skin,sc);
 // The original atlas has simple eye lines; add two small colored irises
 // only when the selected eye color has a known swatch.
 if(eyeColors.length)b+=circ(49,60,2.6,eyeColors[0],ink,.6)+circ(79,60,2.6,eyeColors[phys.eyeColor.startsWith('heterochromia')?1:0]||eyeColors[0],ink,.6);
 const content=(back?path(back,hc):'')+b+(front?path(front,hc):'')+(chosen==='French braid'?path('M82 84 L94 88 M79 100 L92 104 M81 115 L89 115','none',ink,1.7):'');
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">'+content+'</svg>';
 return {src:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg),hairstyle:chosen,colors:{hair:!!chosen&&hairColors.length>0,skin:skinColors.length>0,eyes:eyeColors.length>0}};
}
root.ENDY_FLAT_ATLAS=Object.freeze({version:'0.4.2',preview,swatches,portrait,illustrationCount:assets.size});
})(window);
