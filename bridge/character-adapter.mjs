import {createBridge} from './vendor/bridge.mjs';
import {createWindowTransport} from './vendor/transport.mjs';
import {validateNativeSection,assertJSON} from './vendor/validation.mjs';

// Deployment allowlist, NOT derived from parentOrigin. Confirm the effective
// Perchance frame origin before real-data testing; add it here after review.
// The nominal top-level origin is not assumed to be the effective frame origin.
export const IMAGE_ORIGINS=Object.freeze(['https://perchance.org']);
const LOOPBACK_ORIGINS=Object.freeze(['http://localhost:8000','http://127.0.0.1:8000']);
const CAPABILITY='contribution.apply';
const PROFILES=['perchance','illustrious','krea','flux'];
const STATUS={standalone:'Standalone',connecting:'Connecting',connected:'Connected',sending:'Sending',applied:'Applied',disconnected:'Disconnected'};
function safeNote(code){
 switch(code){
 case 'SIZE_LIMIT':return 'Character is too large for this Bridge version. Export the complete ENDY Card instead.';
 case 'TIMEOUT_UNKNOWN_OUTCOME':case 'DISCONNECTED':return 'No final confirmation. Check Image Studio before sending again. Your character is unchanged.';
 case 'SLOT_FULL':return 'No free Character field. Your character is unchanged.';
 case 'PERMISSION_DENIED':return 'Image Studio declined the transfer. Your character is unchanged.';
 case 'BUSY':return 'Image Studio is busy. Your character is unchanged.';
 case 'INVALID_NATIVE_SECTION':case 'INVALID_PROFILES':return 'Character could not be exported. Check the current character or export a Card.';
 default:return 'Transfer not confirmed. Check Image Studio. Your character is unchanged.';
 }
}
export function prepareContribution(nativeSection){
 validateNativeSection(nativeSection);
 const p=nativeSection.promptContribution?.profiles;
 if(!p||PROFILES.some(k=>!Object.hasOwn(p,k)||typeof p[k]!=='string'))throw Error('INVALID_PROFILES');
 // No projection, transformation, trimming or reference-image removal.
 const payload={destination:{kind:'character'},nativeSection};
 assertJSON(payload,{maxBytes:1024*1024});
 return payload;
}
export function startCharacterBridge({windowRef=window,allowedOrigins=IMAGE_ORIGINS,getNativeSection,isReady=()=>true,onState=()=>{},handshakeTimeout=30000,pollMs=500,clock={setInterval,clearInterval,setTimeout,clearTimeout}}){
 let bridge=null,peer=null,poll=null,deadline=null,phase='standalone',note='',busy=false,disposed=false;
 function publish(){onState({state:STATUS[phase],canSend:!disposed&&!busy&&bridge?.state==='ready'&&bridge.capabilities.includes(CAPABILITY)&&isReady(),note});}
 function setPhase(next,message=''){phase=next;note=message;publish();}
 function stop(message='Connection closed. Export a Card or reopen from Image Studio.'){
  if(deadline!==null){clock.clearTimeout(deadline);deadline=null}
  if(poll!==null){clock.clearInterval(poll);poll=null}
  bridge?.close();busy=false;setPhase('disconnected',message);
 }
 function refresh(){
  if(disposed||!bridge)return;
  if(peer?.closed||bridge.state==='closed'){stop(busy?'No final confirmation. Check Image Studio before sending again. Your character is unchanged.':'Connection closed. Export a Card or reopen from Image Studio.');return}
  if(bridge.state==='ready'){
   if(!bridge.capabilities.includes(CAPABILITY)){stop('Image Studio does not support Character transfer. Export a Card instead.');return}
   if(deadline!==null){clock.clearTimeout(deadline);deadline=null}
   if(phase==='connecting')setPhase('connected');else publish();
  }else publish();
 }
 async function send(){
  if(disposed||busy||bridge?.state!=='ready'||!bridge.capabilities.includes(CAPABILITY)||!isReady())return false;
  if(peer?.closed){stop();return false}
  busy=true;setPhase('sending');
  try{
   const payload=prepareContribution(getNativeSection());
   const result=await bridge.sendContribution(CAPABILITY,payload);
   if(disposed)return false;
   busy=false;
   if(result.status==='applied'){setPhase('applied','Character applied in Image Studio. Your character is unchanged.');return true}
   if(result.status==='cancelled')setPhase('connected','Transfer cancelled. Your character is unchanged.');
   else setPhase('connected','Received, but not applied. Check Image Studio.');
  }catch(err){
   if(disposed)return false;
   busy=false;const code=err?.message;
   if(bridge.state==='closed'||peer?.closed||code==='TIMEOUT_UNKNOWN_OUTCOME'||code==='DISCONNECTED')stop(safeNote(code));
   else setPhase('connected',safeNote(code));
  }
  return false;
 }
 function dispose(){if(disposed)return;disposed=true;windowRef.removeEventListener('pagehide',dispose);if(deadline!==null)clock.clearTimeout(deadline);if(poll!==null)clock.clearInterval(poll);bridge?.close();busy=false;phase='disconnected';publish();}
 const origin=new URLSearchParams(windowRef.location.search).get('parentOrigin');
 if(!origin){publish();return {send,dispose,refresh}}
 try{
  peer=windowRef.opener;
  // Loopback exceptions apply only to an isolated local development server.
  const localLab=LOOPBACK_ORIGINS.includes(windowRef.location.origin);
  const allowLocalhost=localLab&&LOOPBACK_ORIGINS.includes(origin);
  if(!peer||peer.closed||(!allowedOrigins.includes(origin)&&!allowLocalhost))throw Error('UNAUTHORIZED_PEER');
  const raw=createWindowTransport({localWindow:windowRef,peerWindow:peer,peerOrigin:origin,allowLocalhost});
  bridge=createBridge({transport:raw,local:'character',peer:'image',initiator:false,capabilities:[CAPABILITY],handshakeTimeout,onContribution(){throw Error('UNEXPECTED_DESTINATION')}});
  setPhase('connecting','Waiting for Image Studio.');
  poll=clock.setInterval(refresh,pollMs);
  deadline=clock.setTimeout(()=>{if(bridge.state==='ready')refresh();else stop('Connection timed out. Reopen from Image Studio or export a Card.');},handshakeTimeout);
  windowRef.addEventListener('pagehide',dispose,{once:true});
 }catch{stop('Connection unavailable. Open from an authorized Image Studio or export a Card.')}
 return {send,dispose,refresh};
}
