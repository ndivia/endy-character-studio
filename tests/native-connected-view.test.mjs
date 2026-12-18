import test from 'node:test';
import assert from 'node:assert/strict';
import {startCharacterBridge, IMAGE_ORIGINS} from '../bridge/character-adapter.mjs';

const CHAR_ORIGIN='https://2ba2ea51d9fbabd0100355ea57e46627.perchance.org';
const LAUNCH_ID='8075759b-6738-4395-99c2-2727fcb124ca';
function mockConnectedFrame(parentOrigin=IMAGE_ORIGINS[1],view='connected'){
  const messages=[],listeners=new Map();
  const parent={closed:false,postMessage(data,origin){messages.push({data,origin});}};
  const url=new URL(CHAR_ORIGIN+'/endy-character');
  url.searchParams.set('view',view);url.searchParams.set('parentOrigin',parentOrigin);url.searchParams.set('bridgeLaunchId',LAUNCH_ID);
  return {messages,parent,win:{location:{href:url.href,origin:CHAR_ORIGIN},parent,opener:null,
    addEventListener(type,fn){listeners.set(type,fn);},removeEventListener(type){listeners.delete(type);}}};
}

test('Full native editor embedded in trusted Image uses direct parent WindowProxy',()=>{
  const {win,messages}=mockConnectedFrame();const states=[];
  const adapter=startCharacterBridge({windowRef:win,getNativeSection:()=>({}),onState:s=>states.push(s),handshakeTimeout:200});
  try {
    assert.equal(states.at(-1).state,'Connecting');
    assert.equal(messages.length,1);
    assert.equal(messages[0].origin,IMAGE_ORIGINS[1]);
    assert.deepEqual(messages[0].data,{protocol:'endy.bridge.bootstrap',version:'1.0',type:'editor.available',source:'character',target:'image',launchId:LAUNCH_ID});
  }finally{adapter.dispose();}
});

test('Untrusted Image origin cannot bootstrap the embedded editor',()=>{
  const {win,messages}=mockConnectedFrame('https://untrusted.example','connected');const states=[];
  const adapter=startCharacterBridge({windowRef:win,getNativeSection:()=>({}),onState:s=>states.push(s),handshakeTimeout:200});
  try {assert.equal(messages.length,0);assert.equal(states.at(-1).state,'Disconnected');}
  finally{adapter.dispose();}
});

test('Standalone original editor does not use parent as a transport peer',()=>{
  const {win,messages}=mockConnectedFrame();
  win.location.href=CHAR_ORIGIN+'/endy-character';const states=[];
  const adapter=startCharacterBridge({windowRef:win,getNativeSection:()=>({}),onState:s=>states.push(s),handshakeTimeout:200});
  try{assert.equal(messages.length,0);assert.equal(states.at(-1).state,'Standalone');}
  finally{adapter.dispose();}
});
