import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createBridge} from '../bridge/vendor/bridge.mjs';
import {createWindowTransport} from '../bridge/vendor/transport.mjs';
import {listenForEditorReady} from '../bridge/vendor/integration.mjs';
import {startCharacterBridge,IMAGE_ORIGINS} from '../bridge/character-adapter.mjs';
const imageOrigin='https://fa641990471272beda922a167a7d369f.perchance.org',editorOrigin='https://character-stage.example.org';
const officialImageOrigin='https://3dafbbb85bce714e59299643c4bc58e7.perchance.org';
const launchId='11111111-1111-4111-8111-111111111111';
const section=JSON.parse(await readFile(new URL('./fixtures/character-native-phase01.json',import.meta.url),'utf8'));
const tick=()=>new Promise(r=>setImmediate(r));
function win(origin,search=''){
 const e=new Map();return {location:{origin,search,href:origin+'/'+search},opener:null,addEventListener(k,f){if(!e.has(k))e.set(k,new Set());e.get(k).add(f)},removeEventListener(k,f){e.get(k)?.delete(f)},emit(k,v){for(const f of [...(e.get(k)??[])])f(v)}};
}
function pair(t,{origin=imageOrigin,query,caps=['contribution.apply','session.close'],auto=true,embedded=false}={}){
 const image=win(origin),editor=win(editorOrigin,query??('?parentOrigin='+encodeURIComponent(origin)+(auto?'&bridgeLaunchId='+launchId:'')));
 const messages=[],states=[];let applied=0,builds=0,received,connection;
 const ip={closed:false,postMessage(data,target){assert.equal(target,origin);messages.push(structuredClone(data));queueMicrotask(()=>image.emit('message',{source:cp,origin:editorOrigin,data:structuredClone(data)}));}};
 const cp={closed:false,postMessage(data,target){assert.equal(target,editorOrigin);queueMicrotask(()=>editor.emit('message',{source:ip,origin,data:structuredClone(data)}));}};
 if(embedded){editor.parent=ip;editor.opener=null;}else editor.opener=ip;
 const transport=createWindowTransport({localWindow:image,peerWindow:cp,peerOrigin:editorOrigin});
 const host=createBridge({transport,local:'image',peer:'character',initiator:true,capabilities:caps,handshakeTimeout:1000,requestTimeout:1000,onContribution(m){received=m.payload.nativeSection;applied++;return {status:'applied'};}});
 const off=listenForEditorReady({transport,editor:'character',launchId,onReady(){connection=host.connect();}});
 const adapter=startCharacterBridge({windowRef:editor,getNativeSection(){builds++;return section},onState:s=>states.push(s),pollMs:5,handshakeTimeout:1000});
 t.after(()=>{off();adapter.dispose();host.close()});
 return {host,adapter,messages,states,connection:()=>connection,applied:()=>applied,builds:()=>builds,received:()=>received};
}
test('only the two confirmed Image origins are authorized',()=>{
 assert.deepEqual(IMAGE_ORIGINS,[imageOrigin,officialImageOrigin]);
});
for(const origin of [imageOrigin,officialImageOrigin])test('automatic bootstrap then explicit real native send: '+origin,async t=>{
 const x=pair(t,{origin});await tick();await x.connection();x.adapter.refresh();assert.equal(x.host.state,'ready');assert.deepEqual(x.host.capabilities,['contribution.apply','session.close']);assert.equal(x.states.at(-1).canSend,true);assert.equal(x.builds(),0);assert.equal(x.applied(),0);
 assert.equal(await x.adapter.send(),true);assert.deepEqual(x.received(),section);assert.equal(x.applied(),1);assert.equal(x.states.at(-1).state,'Applied');
 x.host.close();await tick();x.adapter.refresh();assert.equal(x.states.at(-1).state,'Disconnected');assert.equal(await x.adapter.send(),false);
});
test('embedded picker uses the exact trusted parent and closes only after applied',async t=>{
 const x=pair(t,{origin:officialImageOrigin,embedded:true,query:'?view=picker&parentOrigin='+encodeURIComponent(officialImageOrigin)+'&bridgeLaunchId='+launchId});
 await tick();await x.connection();x.adapter.refresh();assert.equal(await x.adapter.send(),true);assert.equal(x.applied(),1);assert.deepEqual(x.received(),section);
 x.adapter.dispose();await tick();assert.equal(x.host.state,'closed');
});
test('embedded picker rejects foreign parent and missing launch ID',async t=>{
 for(const [origin,launch] of [['https://other.perchance.org',true],[officialImageOrigin,false]]){
  const x=pair(t,{origin,embedded:true,query:'?view=picker&parentOrigin='+encodeURIComponent(origin)+(launch?'&bridgeLaunchId='+launchId:'')});
  await tick();assert.equal(x.messages.length,0);assert.equal(await x.adapter.send(),false);assert.equal(x.applied(),0);
 }
});
test('legacy launch without launch ID uses manual handshake',async t=>{
 const x=pair(t,{auto:false,caps:['contribution.apply']});await tick();assert.equal(x.host.state,'idle');assert.equal(x.messages.length,0);await x.host.connect();x.adapter.refresh();assert.equal(await x.adapter.send(),true);assert.deepEqual(x.host.capabilities,['contribution.apply']);
});
test('nominal and foreign origins fail closed before bootstrap',async t=>{
 for(const origin of ['https://perchance.org','https://other.perchance.org']){const x=pair(t,{origin});await tick();assert.equal(x.states.at(-1).state,'Disconnected');assert.equal(x.messages.length,0);assert.equal(await x.adapter.send(),false);}
});
test('duplicate origin and malformed launch ID fail closed',async t=>{
 for(const suffix of ['&parentOrigin='+encodeURIComponent(imageOrigin),'&bridgeLaunchId=bad']){const x=pair(t,{query:'?parentOrigin='+encodeURIComponent(imageOrigin)+suffix});await tick();assert.equal(x.states.at(-1).state,'Disconnected');assert.equal(x.messages.length,0);}
});

test('default clock preserves the browser receiver for all timer calls', async t=>{
 const names=['setInterval','clearInterval','setTimeout','clearTimeout'];
 const originals=Object.fromEntries(names.map(name=>[name,globalThis[name]]));
 const calls=new Set();
 try{
  for(const name of names)globalThis[name]=function(...args){
   // Browser timer functions allow bare calls as well as a global receiver.
   // Reject only a foreign receiver (the original adapter clock object).
   assert.ok(this===undefined||this===globalThis,name+' requires a bare call or global receiver');
   calls.add(name);
   return Reflect.apply(originals[name],globalThis,args);
  };
  const x=pair(t);
  await tick();
  await x.connection();
  x.adapter.refresh();
  assert.equal(x.states.at(-1).state,'Connected');
  assert.equal(await x.adapter.send(),true);
  x.adapter.dispose();
  assert.deepEqual([...calls].sort(),names.sort());
 }finally{
  for(const name of names)globalThis[name]=originals[name];
 }
});
