// Native Perchance image result adapter. Does not read or modify Character state.
const imageURL=x=>typeof x==='string'&&/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(x);
export function hasNativeHandle(v){return v!=null&&(typeof v==='string'||v.nodeType===1||v.iframeHtml!=null||v.iframe?.nodeType===1||v.dataUrl!=null||Object.prototype.toString.call(v)==='[object String]');}
export async function renderCharacterImage({engine,options,host,isCurrent=()=>true,timeout=180000}){
 let result=engine(options);if(!hasNativeHandle(result)&&typeof result?.then==='function')result=await result;
 if(!isCurrent())return null;
 let frame=null,ended=null,error=null;
 if(result?.onFinishPromise&&typeof result.onFinishPromise.then==='function')Promise.resolve(result.onFinishPromise).then(x=>{ended=x},e=>{error=e||Error('Native image generation failed.')});
 if(!imageURL(result?.dataUrl)){
  let html=null;if(result?.iframe?.nodeType===1)host.append(result.iframe);
  else if(result?.iframeHtml?.nodeType===1)host.append(result.iframeHtml);
  else if(result?.iframeHtml!=null)html=String(result.iframeHtml);
  else if(typeof result==='string'||Object.prototype.toString.call(result)==='[object String]')html=String(result);
  else if(result?.nodeType===1)host.append(result);else throw Error('Unsupported native image result.');
  if(html!==null){if(!html.trim()||html.startsWith('(text-to-image-plugin:'))throw Error('Native image engine did not return an image.');host.innerHTML=html;}
  frame=host.querySelector('iframe.text-to-image-plugin-image-iframe')||host.querySelector('iframe');
  if(!frame)throw Error('Native image frame unavailable.');
 }
 const start=Date.now();while(isCurrent()){
  const out=frame?.textToImagePluginOutput;
  if(error||out?.error||ended?.error)throw Error(String((error||out?.error||ended?.error)?.message||error||out?.error||ended?.error));
  const final=[result,out,ended].find(x=>imageURL(x?.dataUrl));if(final)return {dataUrl:final.dataUrl,inputs:final.inputs||out?.inputs||{}};
  if(Date.now()-start>timeout)throw Error('No finished image reported. Retry manually.');
  await new Promise(resolve=>setTimeout(resolve,350));
 }return null;
}
export async function pngBytesFromDataURL(dataUrl){
 if(!imageURL(dataUrl))throw Error('Invalid reference or render image.');
 const raw=await fetch(dataUrl),blob=await raw.blob();
 if(blob.size>20*1024*1024)throw Error('Image exceeds 20 MiB.');
 if(blob.type==='image/png')return new Uint8Array(await blob.arrayBuffer());
 const img=new Image(),url=URL.createObjectURL(blob);
 try{await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(Error('Image could not be decoded.'));img.src=url;});
  if(!img.naturalWidth||!img.naturalHeight||img.naturalWidth*img.naturalHeight>16000000)throw Error('Image dimensions exceed safe conversion limit.');
  const canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;canvas.getContext('2d').drawImage(img,0,0);
  const png=await new Promise((resolve,reject)=>canvas.toBlob(x=>x?resolve(x):reject(Error('PNG conversion failed.')),'image/png'));return new Uint8Array(await png.arrayBuffer());
 }finally{URL.revokeObjectURL(url);}
}
