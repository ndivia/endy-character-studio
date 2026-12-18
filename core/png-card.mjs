// ENDY PNG Card codec: reusable pure Card serialization, no transport or AI.
import {addCharacter,validateCard,validateNativeSection,assertJSON,SUBJECT_SLOTS} from '../bridge/vendor/validation.mjs';
export const PNG_CARD_KEY='ENDY_CARD';
export const PNG_LIMIT=20*1024*1024;
const sig=[137,80,78,71,13,10,26,10],enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true});
const crcTable=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0);return c>>>0;});
export function crc32(bytes){let c=0xffffffff;for(const b of bytes)c=(c>>>8)^crcTable[(c^b)&255];return (c^0xffffffff)>>>0}
function zero(bytes,start){const i=bytes.indexOf(0,start);if(i<0)throw Error('Invalid PNG text chunk');return i;}
function name(c){return ['iTXt','tEXt','zTXt'].includes(c.type)?new TextDecoder('iso-8859-1').decode(c.data.subarray(0,zero(c.data,0))):null;}
function chunks(bytes){
 if(!(bytes instanceof Uint8Array)||bytes.length>PNG_LIMIT||!sig.every((v,i)=>bytes[i]===v))throw Error('Choose a valid PNG up to 20 MiB.');
 const out=[],view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);let p=8;
 while(p+12<=bytes.length){
  const n=view.getUint32(p);if(n>bytes.length-p-12)throw Error('Truncated PNG chunk.');
  const end=p+12+n,type=dec.decode(bytes.subarray(p+4,p+8)),data=bytes.subarray(p+8,p+8+n);
  if(crc32(bytes.subarray(p+4,p+8+n))!==view.getUint32(p+8+n))throw Error('PNG checksum invalid.');
  if(!out.length&&(type!=='IHDR'||n!==13))throw Error('Invalid PNG header.');
  out.push({type,data,start:p,end});p=end;
  if(type==='IEND'){if(n!==0||p!==bytes.length||!out.some(c=>c.type==='IDAT'))throw Error('Invalid PNG ending.');return out;}
 }
 throw Error('PNG IEND not found.');
}
export function makeCharacterCard11(section,instanceId=crypto.randomUUID()){
 const card={protocolVersion:'1.1',metadata:{},character:Object.fromEntries(SUBJECT_SLOTS.map(k=>[k,{}])),idea:{},style:{},references:{}};
 return addCharacter(card,section,{instanceId});
}
export function characterOptions(card){
 if(card?.protocolVersion==='1.0'){assertJSON(card);validateNativeSection(card.character);return [{slot:'character',nativeSection:card.character}];}
 validateCard(card);return SUBJECT_SLOTS.filter(k=>Object.keys(card.character[k]).length).map(k=>({slot:k,nativeSection:card.character[k].nativeSection}));
}
export function embedPNGCard(bytes,card){
 if(card?.protocolVersion==='1.1')validateCard(card);else throw Error('PNG Card export requires Card 1.1.');
 const json=enc.encode(JSON.stringify(card)),key=enc.encode(PNG_CARD_KEY);
 const data=new Uint8Array(key.length+5+json.length);data.set(key);data.set(json,key.length+5);
 const chunk=new Uint8Array(data.length+12),v=new DataView(chunk.buffer);v.setUint32(0,data.length);chunk.set(enc.encode('iTXt'),4);chunk.set(data,8);v.setUint32(8+data.length,crc32(chunk.subarray(4,data.length+8)));
 const parts=[bytes.subarray(0,8)];for(const c of chunks(bytes)){if(name(c)===PNG_CARD_KEY)continue;if(c.type==='IEND')parts.push(chunk);parts.push(bytes.subarray(c.start,c.end));}
 const length=parts.reduce((n,b)=>n+b.length,0);if(length>PNG_LIMIT)throw Error('PNG Card exceeds 20 MiB. Export JSON instead.');
 const output=new Uint8Array(length);let off=0;for(const b of parts){output.set(b,off);off+=b.length;}return output;
}
export async function readPNGCard(bytes){
 let card=null;for(const c of chunks(bytes)){if(name(c)!==PNG_CARD_KEY)continue;
  if(card!==null)throw Error('Duplicate ENDY_CARD metadata.');
  if(c.type!=='iTXt')throw Error('Unsupported ENDY_CARD PNG metadata encoding.');
  const a=c.data,k=zero(a,0);if(a[k+1]!==0||a[k+2]!==0)throw Error('Compressed ENDY_CARD metadata is not supported.');
  const lang=zero(a,k+3),translated=zero(a,lang+1);
  card=JSON.parse(dec.decode(a.subarray(translated+1)));if(!card||typeof card!=='object')throw Error('Invalid ENDY Card.');
 }
 if(!card)throw Error('PNG has no ENDY Card metadata. Use it as a reference image instead.');
 characterOptions(card);return card;
}
