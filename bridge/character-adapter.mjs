import {createBridge} from './vendor/bridge.mjs';
import {createWindowTransport} from './vendor/transport.mjs';
import {validateNativeSection,assertJSON} from './vendor/validation.mjs';
import {readLaunchContext,announceEditorReady} from './vendor/integration.mjs';

// Development adapter: exact Image Test Lab and official Image effective origins, confirmed by operator.
// Never trust the nominal Perchance origin or an arbitrary parentOrigin query.
export const IMAGE_ORIGINS=Object.freeze(['https://fa641990471272beda922a167a7d369f.perchance.org','https://3dafbbb85bce714e59299643c4bc58e7.perchance.org']);
const LOOPBACK_ORIGINS=Object.freeze(['http://localhost:8000','http://127.0.0.1:8000']);
const CAPABILITY='contribution.apply';
const PROFILES=['perchance','illustrious','krea','flux'];
const STATUS={standalone:'Standalone',connecting:'Connecting',connected:'Connected',sending:'Sending',applied:'Applied',disconnected:'Disconnected'};
function safeNote(code){
 switch(code){
 case 'SIZE_LIMIT':return 'Character is too large for this Bridge version. Export the complete ENDY Card instead.';
 case 'TIMEOUT_UNKNOWN_OUTCOME':case 'DISCONNECTED_UNKNOWN_OUTCOME':case 'DISCONNECTED':return 'No final confirmation. Check Image Studio before sending again. Your character is unchanged.';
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
export function startCharacterBridge({windowRef=window,allowedOrigins=IMAGE_ORIGINS,getNativeSection,isReady=()=>true,onState=()=>{},handshakeTimeout=30000,pollMs=500,clock={setInterval:globalThis.setInterval.bind(globalThis),clearInterval:globalThis.clearInterval.bind(globalThis),setTimeout:globalThis.setTimeout.bind(globalThis),clearTimeout:globalThis.clearTimeout.bind(globalThis)}}){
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
   if(bridge.state==='closed'||peer?.closed||code==='TIMEOUT_UNKNOWN_OUTCOME'||code==='DISCONNECTED_UNKNOWN_OUTCOME'||code==='DISCONNECTED')stop(safeNote(code));
   else setPhase('connected',safeNote(code));
  }
  return false;
 }
 function dispose(){if(disposed)return;disposed=true;windowRef.removeEventListener('pagehide',dispose);if(deadline!==null)clock.clearTimeout(deadline);if(poll!==null)clock.clearInterval(poll);bridge?.close();busy=false;phase='disconnected';publish();}
 try{
  const launchParams=new URL(windowRef.location.href??(windowRef.location.origin+'/'+windowRef.location.search)).searchParams;
  // Both the native picker and full connected editor use the trusted parent Image iframe.
  // This avoids relying on opener across an unrelated Perchance top-level wrapper.
  const embeddedView=['picker','connected'].includes(launchParams.get('view'))&&!!windowRef.parent&&windowRef.parent!==windowRef;
  if(embeddedView&&!launchParams.has('bridgeLaunchId')){publish();return {send,dispose,refresh}}
  peer=embeddedView?windowRef.parent:windowRef.opener;
  // Loopback exceptions apply only to an isolated local development server.
  const localLab=LOOPBACK_ORIGINS.includes(windowRef.location.origin);
  const trusted=localLab?[...allowedOrigins,...LOOPBACK_ORIGINS]:allowedOrigins;
  const url=windowRef.location.href??(windowRef.location.origin+'/'+windowRef.location.search);
  const ctx=readLaunchContext({url,imageOrigins:trusted,opener:peer,allowLocalhost:localLab});
  if(!ctx){publish();return {send,dispose,refresh}}
  if(peer.closed)throw Error('UNAUTHORIZED_PEER');
  const raw=createWindowTransport({localWindow:windowRef,peerWindow:peer,peerOrigin:ctx.parentOrigin,allowLocalhost:localLab});
  bridge=createBridge({transport:raw,local:'character',peer:'image',initiator:false,capabilities:[CAPABILITY,'session.close'],handshakeTimeout,onContribution(){throw Error('UNEXPECTED_DESTINATION')}});
  setPhase('connecting','Waiting for Image Studio.');
  poll=clock.setInterval(refresh,pollMs);
  deadline=clock.setTimeout(()=>{if(bridge.state==='ready')refresh();else stop('Connection timed out. Reopen from Image Studio or export a Card.');},handshakeTimeout);
  windowRef.addEventListener('pagehide',dispose,{once:true});
  // Announce only after the actual responder is installed. No native data is sent here.
  if(ctx.launchId)announceEditorReady({transport:raw,editor:'character',launchId:ctx.launchId});
 }catch{stop('Connection unavailable. Open from an authorized Image Studio or export a Card.')}
 return {send,dispose,refresh};
}
