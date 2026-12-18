import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {embedPNGCard,readPNGCard,makeCharacterCard11,characterOptions,crc32} from '../core/png-card.mjs';
import {renderCharacterImage,pngBytesFromDataURL} from '../core/character-render.mjs';
import {validateCard} from '../bridge/vendor/validation.mjs';
const native=JSON.parse(readFileSync(new URL('./fixtures/character-native-phase01.json',import.meta.url)));
native.sectionPrompts={sent:{identity:{profiles:{perchance:'adult woman'}}},future:{keep:true}};
// Independent valid PNG; the historical Bridge fixture has an invalid IDAT CRC.
const dataURL='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGOYMGECAANkAbHtuOatAAAAAElFTkSuQmCC';
const img=new Uint8Array(Buffer.from(dataURL.split(',')[1],'base64'));
const card=()=>makeCharacterCard11(native,'11111111-1111-4111-8111-111111111111');
const chunks=b=>{let p=8,out=[];while(p<b.length){let n=new DataView(b.buffer,b.byteOffset+p,4).getUint32(0);out.push({type:Buffer.from(b.subarray(p+4,p+8)).toString(),bytes:[...b.subarray(p,p+12+n)]});p+=12+n;}return out;};
test('Card 1.1 export retains exact native section and four empty slots',()=>{let c=card();validateCard(c);assert.deepEqual(characterOptions(c)[0].nativeSection,native);assert.deepEqual(c.character.subject02,{});assert.deepEqual(c.character.subject05,{});});
test('PNG metadata round trip, all original chunks and pixels unchanged',async()=>{const c=card();c.metadata.characterRender={request:{prompt:'test'}};const encoded=embedPNGCard(img,c);assert.deepEqual(await readPNGCard(encoded),c);assert.deepEqual(chunks(encoded).filter(x=>x.type!=='iTXt'),chunks(img));assert.deepEqual(await readPNGCard(embedPNGCard(encoded,c)),c);assert.equal(chunks(embedPNGCard(encoded,c)).filter(x=>x.type==='iTXt').length,1);});
test('missing metadata and corrupt PNG rejected without changing bytes',async()=>{await assert.rejects(readPNGCard(img),/no ENDY Card/);const bad=embedPNGCard(img,card());bad[bad.length-16]^=1;await assert.rejects(readPNGCard(bad),/checksum/);});
test('PNG data URL keeps original bytes',async()=>{assert.deepEqual(await pngBytesFromDataURL(dataURL),img);});
test('native immediate result, stale cancelled job and engine failure',async()=>{const output={dataUrl:dataURL,inputs:{seed:1}};const host={};assert.deepEqual(await renderCharacterImage({engine:()=>output,options:{},host}),output);assert.equal(await renderCharacterImage({engine:()=>output,options:{},host,isCurrent:()=>false}),null);await assert.rejects(renderCharacterImage({engine:()=>{throw Error('engine error')},options:{},host}),/engine error/);});
