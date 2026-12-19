/* Character native runtime. Loads one immutable GitHub source snapshot into Perchance. */
(async()=>{
 'use strict';
 const mount=document.getElementById('endyCharacterRoot');
 if(!mount)return;
 const scriptURL=document.currentScript?.src;
 const fallback='https://ndivia.github.io/endy-character-studio/';
 const fail=()=>{
  const p=document.createElement('p');p.textContent='Character could not load. Reload to try again. Your saved library has not been cleared.';
  const a=document.createElement('a');a.href=fallback;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Open previous Character to export a Card or library backup';
  mount.replaceChildren(p,a);mount.setAttribute('role','status');
 };
 try{
  if(!/(^|\.)perchance\.org$/i.test(location.hostname))throw Error('Perchance document required');
  if(!scriptURL)throw Error('Source URL missing');
  const source=new URL(scriptURL);
  if(source.origin!=='https://cdn.jsdelivr.net'||!/^\/gh\/ndivia\/endy-character-studio@[a-f0-9]{40}\/native\/loader\.js$/.test(source.pathname))throw Error('A pinned Character source is required');
  const base=new URL('../',source).href;
  window.ENDY_CHARACTER_ASSET_BASE=base;
  const response=await fetch(base+'index.html');
  if(!response.ok)throw Error('Character source unavailable');
  const doc=new DOMParser().parseFromString(await response.text(),'text/html');
  for(const id of ['editor','prompt','libraryPage','nativeAI','sendImageStudio','backupLibrary','exportCard'])if(!doc.getElementById(id))throw Error('Incomplete Character source');
  const scripts=[...doc.body.querySelectorAll('script')],assets=['data/catalog.js','engine/optimizer.js','data/flat-atlas.js'];
  const external=scripts.filter(s=>s.hasAttribute('src')),classic=scripts.filter(s=>!s.hasAttribute('src')&&s.type!=='module'),modules=scripts.filter(s=>s.type==='module');
  if(external.length!==assets.length||classic.length!==1||modules.length!==1)throw Error('Unexpected Character script layout');
  for(let i=0;i<assets.length;i++)if(external[i].getAttribute('src').split('?')[0]!==assets[i])throw Error('Unexpected Character asset');
  // Load original static engines in their original order, from the same commit.
  for(const [i,name] of ['ENDY_CATALOG','ENDY_OPTIMIZER','ENDY_FLAT_ATLAS'].entries()){
   await new Promise((resolve,reject)=>{
    const el=document.createElement('script');el.src=base+assets[i];el.onload=resolve;el.onerror=()=>reject(Error('Asset unavailable'));document.head.append(el);
   });
   if(!window[name])throw Error('Character asset did not initialize');
  }
  const fragment=document.createDocumentFragment();
  for(const node of doc.body.children){
   if(node.tagName==='SCRIPT')continue;
   const clone=document.importNode(node,true);
   for(const el of clone.querySelectorAll('script'))el.remove();
   for(const el of [clone,...clone.querySelectorAll('[src],[href]')]){
    for(const attr of ['src','href'])if(el.hasAttribute(attr)){
     const value=el.getAttribute(attr);if(value&&!value.startsWith('#'))el.setAttribute(attr,new URL(value,base).href);
    }
   }
   fragment.append(clone);
  }
  for(const el of doc.head.querySelectorAll('style,link[rel="stylesheet"]')){
   const clone=document.importNode(el,true);if(clone.tagName==='LINK')clone.href=new URL(el.getAttribute('href'),base).href;document.head.append(clone);
  }
  document.title=doc.title;document.documentElement.lang='en';
  if(!document.querySelector('meta[name="viewport"]')){
   const meta=document.createElement('meta');meta.name='viewport';meta.content='width=device-width, initial-scale=1';document.head.append(meta);
  }
  mount.removeAttribute('role');mount.replaceChildren(fragment);
  // Scope the original classic script to avoid global lexical collisions with Perchance.
  const engine=document.createElement('script');engine.textContent='(()=>{\n'+classic[0].textContent+'\n})();';document.body.append(engine);
  if(!window.ENDY_CHARACTER_BRIDGE_SOURCE)throw Error('Character initialization failed');
  const params=new URLSearchParams(location.search);
  // Standalone operation does not load a transport. Preserve the existing adapter for actual sessions.
  if(params.has('parentOrigin')||params.has('bridgeLaunchId')){
   const from="import('./bridge/character-adapter.mjs')";
   const code=modules[0].textContent;
   if(code.indexOf(from)<0||code.indexOf(from)!==code.lastIndexOf(from))throw Error('Unexpected Bridge module');
   const bridge=document.createElement('script');bridge.type='module';
   bridge.textContent=code.replace(from,()=>'import('+JSON.stringify(base+'bridge/character-adapter.mjs')+')');
   document.body.append(bridge);
  }else if(!window.ENDY_CHARACTER_BRIDGE_SOURCE.picker){
    // Native standalone Character can initiate an independent Image tab.
    const tabs=document.createElement('script');tabs.type='module';
    tabs.textContent='import('+JSON.stringify(base+'bridge/standalone-tabs.mjs')+')';
    document.body.append(tabs);
   }else if(window.ENDY_CHARACTER_BRIDGE_SOURCE.picker){
   window.ENDY_CHARACTER_BRIDGE_SOURCE.onPickerState({state:'Disconnected',note:'Open the library from Image to select a character.'});
  }
 }catch(error){console.warn('Character native load failed:',error);fail()}
})();
