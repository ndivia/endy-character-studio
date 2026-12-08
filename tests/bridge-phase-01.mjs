import {createBridge} from '../bridge/vendor/bridge.mjs';
import {createWindowTransport} from '../bridge/vendor/transport.mjs';
import {addCharacter,validateCard,SUBJECT_SLOTS} from '../bridge/vendor/validation.mjs';
import {startCharacterBridge,prepareContribution} from '../bridge/character-adapter.mjs';

export async function runPhase01Tests(section,env={}) {
 let count=0;const check=(condition,label)=>{if(!condition)throw Error(label);count++};
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const flush=async()=>{for(let i=0;i<12;i++)await Promise.resolve()};
 const localClock=()=>{
  let now=0,id=0;const tasks=new Map();
  const add=(fn,ms,repeat)=>{const k=++id;tasks.set(k,{fn,at:now+ms,ms,repeat});return k};
  return {setTimeout:(fn,ms)=>add(fn,ms,false),setInterval:(fn,ms)=>add(fn,ms,true),clearTimeout:k=>tasks.delete(k),clearInterval:k=>tasks.delete(k),advance(ms){const end=now+ms;while(true){const next=[...tasks].filter(([,t])=>t.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!next)break;const [k,t]=next;now=t.at;if(t.repeat)t.at+=t.ms;else tasks.delete(k);t.fn()}now=end}};
 };
 const makeWindow=(origin,search='')=>{
  const events=new Map();return {location:{origin,search},opener:null,addEventListener(type,fn){if(!events.has(type))events.set(type,new Set());events.get(type).add(fn)},removeEventListener(type,fn){events.get(type)?.delete(fn)},emit(type,event){for(const f of [...(events.get(type)||[])])f(event)},listenerCount(type){return events.get(type)?.size||0}};
 };
 const card=()=>({protocolVersion:'1.1',metadata:{},character:Object.fromEntries(SUBJECT_SLOTS.map(k=>[k,{}])),idea:{unrelated:true},style:{keep:'style'},references:{keep:[1,2]},futureExtension:{keep:true}});
 const sectionJSON=JSON.stringify(section);
 check(eq(prepareContribution(section),{destination:{kind:'character'},nativeSection:section}),'exact native payload');
 check(prepareContribution(section).nativeSection===section,'no projection of native section');
 for(const name of ['perchance','illustrious','krea','flux']){
  check(typeof section.promptContribution.profiles[name]==='string','profile '+name);
  let broken=JSON.parse(sectionJSON);delete broken.promptContribution.profiles[name];try{prepareContribution(broken);check(false,'missing profile accepted')}catch(e){check(e.message==='INVALID_PROFILES','missing profile rejected')}
 }
 try{prepareContribution({});check(false,'empty native accepted')}catch(e){check(e.message==='INVALID_NATIVE_SECTION','empty section rejected')}
 try{prepareContribution({...section,referenceImage:{dataUrl:'data:image/png;base64,'+'A'.repeat(1024*1024)}});check(false,'oversize accepted')}catch(e){check(e.message==='SIZE_LIMIT','oversize rejected')}
 let calls=0,events=[];
 const standalone=makeWindow('https://ndivia.github.io');
 let a=startCharacterBridge({windowRef:standalone,getNativeSection(){calls++;return section},onState:s=>events.push(s),clock:localClock()});
 check(events.at(-1).state==='Standalone'&&!events.at(-1).canSend,'standalone');check(await a.send()===false&&calls===0,'no standalone transfer');
 a.dispose();
 const denied=makeWindow('https://ndivia.github.io','?parentOrigin=https%3A%2F%2Fexample.org');denied.opener={closed:false};events=[];
 a=startCharacterBridge({windowRef:denied,getNativeSection:()=>section,onState:s=>events.push(s),clock:localClock()});
 check(events.at(-1).state==='Disconnected'&&!events.at(-1).canSend&&denied.listenerCount('message')===0,'unconfigured origin refused');a.dispose();
 async function session({caps=['contribution.apply'],result='applied',defer=false,dropResponse=false,origin='https://perchance.org',allowedOrigins=['https://perchance.org']}={}){
  const image=makeWindow(origin),character=makeWindow('https://ndivia.github.io','?parentOrigin='+encodeURIComponent(origin));
  let sent=[],replies=[],reports=[],count=0,composition=card(),release,ready=false,builds=0;
  let ip,cp;ip={closed:false,postMessage(data,target){if(target!==image.location.origin)throw Error('wrong target origin');sent.push(data);image.emit('message',{source:cp,origin:character.location.origin,data})}};
  cp={closed:false,postMessage(data,target){if(target!==character.location.origin)throw Error('wrong target origin');replies.push(data);if(dropResponse&&data.action==='contribution.apply')return;character.emit('message',{source:ip,origin:image.location.origin,data})}};
  character.opener=ip;
  const clock=localClock();
  const adapter=startCharacterBridge({windowRef:character,allowedOrigins,getNativeSection(){builds++;return JSON.parse(sectionJSON)},isReady:()=>ready,onState:s=>reports.push(s),clock,handshakeTimeout:30000});
  const host=createBridge({transport:createWindowTransport({localWindow:image,peerWindow:cp,peerOrigin:character.location.origin}),local:'image',peer:'character',initiator:true,capabilities:caps,requestTimeout:env.requestTimeout||15,onContribution:async m=>{
    count++;if(defer)await new Promise(r=>release=r);
    if(result==='applied')composition=addCharacter(composition,m.payload.nativeSection,{instanceId:'00000000-0000-4000-8000-000000000001'});
    return {status:result};
  }});
  const state=()=>reports.at(-1);
  const connect=async()=>{await host.connect();clock.advance(500)};
  const cleanup=()=>{adapter.dispose();host.close()};
  return {adapter,host,clock,character,ip,cp,sent,replies,reports,state,connect,cleanup,ready:()=>{ready=true;clock.advance(500)},count:()=>count,builds:()=>builds,composition:()=>composition,release:()=>release?.()};
 }
 let t=await session({defer:true});
 check(t.state().state==='Connecting'&&!t.state().canSend,'connecting');
 // Valid-looking hello from a foreign window or origin must not bind.
 const hello={protocol:'endy.bridge',version:'1.0',id:'00000000-0000-4000-8000-000000000009',sessionId:'00000000-0000-4000-8000-000000000008',source:'image',target:'character',type:'request',action:'session.hello',replyTo:null,payload:{supportedVersions:['1.0'],capabilities:['contribution.apply']}};
 t.character.emit('message',{source:{},origin:'https://perchance.org',data:hello});t.character.emit('message',{source:t.ip,origin:'https://example.org',data:hello});
 check(t.sent.length===0,'wrong origin/source ignored');
 await t.connect();
 check(t.state().state==='Connected'&&!t.state().canSend,'storage not ready');
 t.ready();check(t.state().canSend,'enabled after negotiation and storage');
 const p=t.adapter.send();await flush();
 check(t.state().state==='Sending'&&!t.state().canSend&&t.count()===1,'in flight');
 check(await t.adapter.send()===false&&t.builds()===1,'double click blocked');
 check(t.state().state!=='Applied','no premature success');
 t.release();check(await p===true,'applied response');
 check(t.state().state==='Applied'&&t.count()===1,'applied state');
 const updated=t.composition();validateCard(updated);
 check(eq(updated.character.subject01.nativeSection,section),'full native roundtrip');
 check(eq(updated.idea,card().idea)&&eq(updated.style,card().style)&&eq(updated.references,card().references)&&eq(updated.futureExtension,card().futureExtension),'unrelated sections unchanged');
 check(t.sent.filter(m=>m.action==='contribution.apply').length===1,'one contribution');
 check(JSON.stringify(section)===sectionJSON,'source unchanged');
 t.ip.closed=true;t.clock.advance(500);check(t.state().state==='Disconnected'&&!t.state().canSend,'closed peer');
 t.cleanup();
 for(const result of ['accepted','cancelled']){
  t=await session({result});await t.connect();t.ready();
  check(await t.adapter.send()===false&&t.state().state==='Connected','not success '+result);
  check(t.count()===1&&t.state().note.includes(result==='accepted'?'not applied':'cancelled'),'correct note '+result);t.cleanup();
 }
 t=await session({caps:[]});await t.connect();t.ready();check(t.state().state==='Disconnected'&&!t.state().canSend,'capability missing');check(await t.adapter.send()===false&&t.builds()===0,'no unnegotiated send');t.cleanup();
 t=await session();t.clock.advance(30000);check(t.state().state==='Disconnected','handshake timeout');t.cleanup();
 t=await session({dropResponse:true});await t.connect();t.ready();const unknown=t.adapter.send();await flush();
 check(t.count()===1&&eq(t.composition().character.subject01.nativeSection,section),'remote committed despite lost ack');
 // In Node use the real core timer; injected test environment can drive it.
 if(env.expire)env.expire();else await new Promise(r=>setTimeout(r,40));
 // The core defaults to 10 seconds for specialist requests. In test env a short
 // timer is injected into the unchanged core, never into production transport.
 if(env.expire){check(await unknown===false,'timeout not success');check(t.state().state==='Disconnected'&&!t.state().canSend,'timeout disables send');check(t.state().note.includes('Check Image Studio'),'unknown outcome explicit');check(t.sent.filter(m=>m.action==='contribution.apply').length===1,'no auto retry')}
 else {t.adapter.dispose();await unknown;}
 t.cleanup();
 return count;
}
