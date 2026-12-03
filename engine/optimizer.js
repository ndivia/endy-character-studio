/* ENDY Character Semantic Optimizer 0.2.6. Pure text compilation; no state mutation. */
(function(root){
 'use strict';
 const clean=v=>String(v??'').trim();
 const list=a=>a.filter(Boolean);
 const uniq=a=>[...new Set(list(a))];
 const joinNatural=a=>a.length<2?(a[0]||''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
 function normalize(r){
  const v=clean(r.value),t=clean(r.text);
  if(r.id==='face'&&/\b(face|features|cheekbones|jawline|cheeks)\b/i.test(v))return v;
  if(r.id==='muscles'){
   if(/^(compact muscular|lean muscular)$/i.test(v))return v+' build';
   if(/\b(muscles|musculature|definition)\b/i.test(v))return v;
   if(/muscular$/i.test(v))return v+' build';
  }
  if(r.id==='nose'&&/\b(nose|bridge)\b/i.test(v))return v;
  if(r.id==='skin'&&/\bskin\b/i.test(v))return v;
  if(r.id==='height'&&/\btall\b/i.test(v))return v;
  if(['shoulders','eyeColor','pupils','ears','muzzle','legs','hairColor','hairLength'].includes(r.id)&&v&&t.toLowerCase().startsWith(v.toLowerCase()+' ')){
   const suffix=t.slice(v.length).trim();
   if(suffix&&v.toLowerCase().endsWith(' '+suffix.toLowerCase()))return v;
  }
  return t;
 }
 function identity(rows,plan,syntax,raw){
  const val=id=>rows.find(r=>r.id===id)?.value||'';
  const g=val('gender'),species=val('species'),a=val('age'),out=[];
  if(g&&['human','kemono','android'].includes(plan)){
   if(syntax==='illustrious'&&['female','male'].includes(g))out.push(g==='female'?'1girl':'1boy');
   else out.push(g==='female'?'woman':g==='male'?'man':g+' humanoid');
  }else if(g)out.push(g);
  if(species&&species!=='human')out.push(plan==='anthro'?'anthropomorphic '+species:plan==='kemono'?species+' kemonomimi':species);
  else if(species==='human'&&!g)out.push('human');
  if(a)out.push(a);
  return {head:out,rows:rows.filter(r=>!['species','gender','age'].includes(r.id)&&(raw||!(r.id==='sex'&&r.value===g)))};
 }
 function hairPhrase(rows){
  const get=id=>clean(rows.find(r=>r.id===id)?.value);
  const c=get('hairColor'),l=get('hairLength'),style=get('hairstyle'),bangs=get('bangs'),side=get('sidelocks');
  const lengths={'short':'short','medium':'medium-length','long':'long','very long':'very long','buzzed':'buzzed','shaved':'shaved','ear-length':'ear-length','chin-length':'chin-length','jaw-length':'jaw-length','shoulder-length':'shoulder-length','collarbone-length':'collarbone-length','mid-back length':'mid-back-length','waist-length':'waist-length','hip-length':'hip-length','floor-length':'floor-length'};
  const ids=new Set(),parts=[];
  const base=list([lengths[l]||'',c&&!/\bhair\b/i.test(c)?c:'']).join(' ');
  if(base){parts.push(base+' hair');if(lengths[l])ids.add('hairLength');if(c&&!/\bhair\b/i.test(c))ids.add('hairColor')}
  if(style&&parts.length&&/^(low|high|side|sleek|messy|curly|wrapped|ribbon-tied) ponytail$/i.test(style)&&! /shaved|buzzed|ear-length|chin-length/.test(l)){
   parts[0]+=' tied in a '+style;ids.add('hairstyle');
  }else if(style&&parts.length&&/^(French|Dutch|fishtail|rope|side|loose side) braid$/i.test(style)&&! /shaved|buzzed|ear-length/.test(l)){
   parts[0]+=' styled in a '+style;ids.add('hairstyle');
  }else if(style&&parts.length&&/^(low|high|taper) fade$/i.test(style)){
   parts[0]+=' with a '+style+' haircut';ids.add('hairstyle');
  }
  // Other hairstyles remain separate; no inferred shaved side or hair length.
  if(parts.length&&ids.has('hairstyle')){
   const extras=list([bangs,side]);if(extras.length){parts[0]+=', with '+joinNatural(extras);if(bangs)ids.add('bangs');if(side)ids.add('sidelocks')}
  }
  return {ids,parts};
 }
 function eyesPhrase(rows){
  const c=clean(rows.find(r=>r.id==='eyeColor')?.value),shape=clean(rows.find(r=>r.id==='eyeShape')?.value);
  if(!c||!shape||/\b(heterochromia|eyes?)\b/i.test(c)||!/ eyes$/i.test(shape))return null;
  return shape.replace(/ eyes$/i,'')+' '+c+' eyes';
 }
 function phys(rows,plan,syntax,mode){
  const raw=mode==='raw',id=identity(rows,plan,syntax,raw);
  if(raw)return [...id.head,...id.rows.map(r=>r.text)].filter(Boolean);
  if(syntax==='illustrious')return uniq([...id.head,...id.rows.map(normalize)]);
  const hair=hairPhrase(id.rows),eyes=eyesPhrase(id.rows),done=new Set(),out=[...id.head];
  for(const r of id.rows){
   if(hair.ids.has(r.id)){if(!done.has('hair')){out.push(...hair.parts);done.add('hair')}continue}
   if(eyes&&['eyeColor','eyeShape'].includes(r.id)){if(!done.has('eyes')){out.push(eyes);done.add('eyes')}continue}
   out.push(normalize(r));
  }
  return uniq(out);
 }
 function pose(rows,mode){
  if(mode==='raw')return list(rows.map(r=>r.text));
  // Do not infer limb geometry, gaze or body orientation.
  return uniq(rows.map(r=>r.id==='orientation'&&r.value==='front-facing torso'?'torso facing forward':normalize(r)));
 }
 function garment(g,mode){
  const raw=mode==='raw',compact=mode==='compact',type=clean(g.type);
  if(!type)return '';
  const material=clean(g.material),fit=clean(g.fit),closure=clean(g.closure);
  const includeMaterial=material&&(raw||!type.toLowerCase().includes(material.toLowerCase()))&&(!compact||g.locked||g.essential||!['cotton','synthetic fabric','fabric'].includes(material));
  const parts=list([compact&&!g.locked?'':clean(g.condition),compact&&!g.locked&&fit==='regular fit'?'':fit,clean(g.color),includeMaterial?material:'',type]);
  if(!raw&&/^(open|closed|partially open|unbuttoned|buttoned|unzipped|zipped)$/.test(closure))parts.unshift(closure);
  else if(closure)parts.push(closure);
  return parts.join(' ')+((!compact||g.locked||g.essential)&&g.detail?', '+clean(g.detail):'');
 }
 function compile(input){
  const {syntax='perchance',mode='optimized',scope='subject',plan='human'}=input;
  const raw=mode==='raw',compact=mode==='compact',warnings=[],removed=[];
  const want=t=>scope==='subject'||scope===t;
  let p=[...(input.phys||[])],q=[...(input.pose||[])],g=[...(input.outfit||[])];
  if(compact){
   // Compact is an explicit user choice. Never remove locked attributes.
   const low=new Set(['height','shoulders','muscles','handBuild','neck']);
   p=p.filter(r=>{const omit=!r.locked&&low.has(r.id);if(omit)removed.push(r.id);return !omit});
   if(scope==='subject'&&g.some(x=>x.slot==='eyewear'&&/sunglasses|opaque visor|mirrored goggles/i.test(x.type)&&!/on (?:head|forehead)|pushed up/i.test(x.detail||''))){
    p=p.filter(r=>{const omit=!r.locked&&r.id==='eyeColor';if(omit)removed.push('eyeColor (possibly obscured)');return !omit});
   }
   if(scope==='subject'&&g.some(x=>['top','full'].includes(x.slot)&&/dress|shirt|sweater|tunic|jumpsuit|bodysuit|robe/i.test(x.type)&&!/crop|open|cutout/i.test(x.type+' '+(x.closure||'')+' '+(x.detail||'')))){
    p=p.filter(r=>{const omit=!r.locked&&r.id==='abdomen'&&/defined abdominal muscles|abdominal definition/i.test(r.value);if(omit)removed.push('abdomen (possibly covered)');return !omit});
   }
  }
  const h=p.find(r=>r.id==='hairLength')?.value||'',style=p.find(r=>r.id==='hairstyle')?.value||'';
  if(!raw&&/shaved|buzzed/.test(h)&&/ponytail|braid|bun|long /i.test(style))warnings.push('Hair length and hairstyle may conflict; both retained.');
  if(!raw&&q.some(r=>r.id==='figurePose')&&q.some(r=>r.id==='posture'))warnings.push('Figure-study and basic posture both selected; review for conflicts.');
  const groups=[];
  if(want('phys'))groups.push(['phys',phys(p,plan,syntax,mode)]);
  if(want('pose'))groups.push(['pose',pose(q,mode)]);
  if(want('outfit'))groups.push(['outfit',g.map(x=>garment(x,mode)).filter(Boolean)]);
  const active=groups.filter(x=>x[1].length);
  let text;
  if(['krea','flux'].includes(syntax)){
   text=active.map(([t,a])=>t==='phys'?'Subject: '+a.join(', ')+'.':t==='pose'?'Pose and expression: '+a.join(', ')+'.':(raw?'Clothing and accessories: ':'Wearing ')+joinNatural(a)+'.').join(' ');
  }else text=active.map(x=>x[1].join(', ')).join(', ');
  return {text,warnings,removed};
 }
 root.ENDY_OPTIMIZER=Object.freeze({version:'0.2.6',compile,normalize});
})(window);
