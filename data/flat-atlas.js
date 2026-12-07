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
root.ENDY_FLAT_ATLAS=Object.freeze({version:'0.4.1',preview,swatches,illustrationCount:assets.size});
})(window);
