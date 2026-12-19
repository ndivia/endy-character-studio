import {createBridge} from './vendor/bridge.mjs';
import {createWindowTransport} from './vendor/transport.mjs';
import {prepareContribution} from './character-adapter.mjs';

const C='https://2ba2ea51d9fbabd0100355ea57e46627.perchance.org';
const I='https://3dafbbb85bce714e59299643c4bc58e7.perchance.org';
const proto='endy.tabs.probe';
const query=new URLSearchParams(location.search);
if(location.origin===C&&!query.has('parentOrigin')&&!query.has('bridgeLaunchId')&&query.get('view')!=='picker'){
 const native=window.ENDY_CHARACTER_BRIDGE_SOURCE;
 const send=document.getElementById('sendImageStudio');
 const status=document.getElementById('bridgeState');
 const note=document.getElementById('bridgeNote');
 if(native&&!native.picker&&send&&status&&note){
  let tab=null,session=null,raw=null,partner=null,launchId=null,phase='standalone',busy=false,active=true,pendingPayload=null;
  const ui=(state,msg='')=>{
   phase=state;
   status.textContent=({standalone:'Standalone',opening:'Connecting',ready:'Connected',sending:'Sending',applied:'Applied',disconnected:'Disconnected'})[state];
   note.textContent=msg?' · '+msg:'';
   send.disabled=busy||state==='opening'||!native.isReady();
  };
  const dispose=()=>{
   try{session?.close()}catch{};raw?.close();
   session=null;raw=null;partner=null;tab=null;launchId=null;busy=false;pendingPayload=null;
  };
  const inTab=w=>{
   if(!w||!tab||tab.closed)return false;
   if(w===tab)return true;
   try{for(let i=0;i<tab.length;i++)if(tab.frames[i]===w)return true}catch{}
   return false;
  };
  const transfer=async payload=>{
   if(!active||busy||session?.state!=='ready')return;
   busy=true;ui('sending','Transferring character to Image…');
   try{
    const result=await session.sendContribution('contribution.apply',payload);
    busy=false;
    if(!active)return;
    if(result.status==='applied')ui('applied','Applied in Image. Both tabs remain open.');
    else ui('ready',result.status==='cancelled'?'Transfer cancelled.':'Not applied. Check Image.');
   }catch(e){
    busy=false;
    if(!active)return;
    if(session?.state==='closed'||['TIMEOUT_UNKNOWN_OUTCOME','DISCONNECTED_UNKNOWN_OUTCOME','DISCONNECTED'].includes(e?.message)){
     dispose();ui('disconnected','Outcome uncertain: check Image before retry.');
    }else ui('ready','Transfer not confirmed: '+String(e?.message||e));
   }
  };
  const onMessage=async e=>{
   if(!active||phase!=='opening'||e.origin!==I||!inTab(e.source))return;
   const m=e.data;
   if(!m||m.protocol!==proto||m.version!=='1.0'||m.launchId!==launchId)return;
   if(m.type==='image.hello'&&!session){
    partner=e.source;
    raw=createWindowTransport({localWindow:window,peerWindow:partner,peerOrigin:I});
    session=createBridge({transport:raw,local:'character',peer:'image',initiator:true,capabilities:['contribution.apply','session.close']});
    partner.postMessage({protocol:proto,version:'1.0',type:'character.ack',launchId},I);
   }else if(m.type==='image.ready'&&session?.state==='idle'&&e.source===partner){
    try{
     await session.connect();
     if(!session.capabilities.includes('contribution.apply'))throw Error('MISSING_CAPABILITY');
     ui('ready','Image connected.');
     const payload=pendingPayload;
     pendingPayload=null; // Exactly one automatic attempt for this confirmation.
     if(payload)void transfer(payload);
    }catch{dispose();ui('disconnected','Connection failed. Reopen Image or export a Card.')}
   }
  };
  window.addEventListener('message',onMessage);
  window.addEventListener('pagehide',()=>{active=false;window.removeEventListener('message',onMessage);dispose()},{once:true});
  const confirmOpen=()=>{
   const dialog=document.createElement('dialog');
   dialog.setAttribute('aria-label','Open ENDY Image Studio');
   dialog.style.cssText='max-width:min(440px,90vw);border:1px solid #6f8198;border-radius:12px;background:#1a2535;color:#f5f7fb;padding:20px;box-shadow:0 12px 50px #0008';
   const title=document.createElement('h3');title.textContent='Send character to ENDY Image Studio?';
   const message=document.createElement('p');message.textContent='Open Image in a separate tab and automatically send this character once connected?';
   const actions=document.createElement('div');actions.style.cssText='display:flex;justify-content:flex-end;gap:12px';
   const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Cancel';
   const ok=document.createElement('button');ok.type='button';ok.textContent='Open & Send';
   actions.append(cancel,ok);dialog.append(title,message,actions);document.body.append(dialog);
   const close=()=>{if(dialog.open)dialog.close();dialog.remove()};
   cancel.onclick=close;dialog.addEventListener('close',()=>dialog.remove(),{once:true});
   ok.onclick=()=>{
    if(!active)return close();
    let payload;
    try{payload=prepareContribution(native.getNativeSection())}
    catch(e){ui('disconnected','Character not ready to send. Export a Card instead.');close();return}
    if(tab&&!tab.closed){tab.focus();close();return}
    dispose();
    const id=crypto.randomUUID();
    const url=new URL(I+'/endy-image');url.searchParams.set('endyTabsLaunch',id);
    // Browser user-activation must be preserved: no await before window.open.
    const opened=window.open(url.href,'_blank');
    if(!opened){ui('disconnected','Pop-up blocked. Allow new tab and try again.');close();return}
    tab=opened;launchId=id;pendingPayload=payload;ui('opening','Waiting for Image…');close();
    setTimeout(()=>{if(active&&phase==='opening'&&launchId===id){dispose();ui('disconnected','Connection timed out. Check Image and try again.')}},35000);
   };
   dialog.showModal();
  };
  send.onclick=async()=>{
   if(!active||busy||phase==='opening')return;
   if(!session||session.state!=='ready'||(phase!=='ready'&&phase!=='applied')){
    if(session?.state==='closed'||tab?.closed){dispose();ui('disconnected')}
    confirmOpen();return;
   }
   if(!native.isReady()){ui('ready','Character not ready.');return}
   let payload;
   try{payload=prepareContribution(native.getNativeSection())}
   catch{ui('ready','Character not ready to send.');return}
   await transfer(payload);
  };
  // Storage initializes asynchronously. Do not leave the standalone button
  // disabled simply because the native Card was not ready at module load.
  // Refresh only the disabled state: do not overwrite connection/status notes.
  const readinessPoll=window.setInterval(()=>{
   if(!active)return;
   send.disabled=busy||phase==='opening'||!native.isReady();
  },300);
  window.addEventListener('pagehide',()=>window.clearInterval(readinessPoll),{once:true});
  ui('standalone','Click to open Image in a separate tab.');
 }
}