'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
function setup(){
 const context=vm.createContext({});
 vm.runInContext('window=globalThis',context);
 for(const file of ['kiwi-audio','openwebrx'])vm.runInContext(fs.readFileSync(__dirname+'/../'+file+'.js','utf8'),context);
 const Receiver=vm.runInContext('OpenReceiver',context);
 const sent=[],errors=[];
 const r=new Receiver({id:'aigoual'},{hz:145500000,mode:'nfm',volume:75,sql:-90},()=>{},x=>errors.push(x));
 r.ws={send:x=>sent.push(JSON.parse(x))};
 return {r,sent,errors};
}
test('OpenWebRX attend le profil public demandé avant tout accord',()=>{
 const {r,sent,errors}=setup();
 r.message({type:'profiles',value:[{id:'a|b',name:'144MHz FM'}]});
 r.message({type:'config',value:{sdr_id:'x',profile_id:'y',center_freq:3700000}});
 assert.equal(sent.length,1);
 r.message({type:'config',value:{sdr_id:'a',profile_id:'b',center_freq:145200000,samp_rate:2000000}});
 assert.equal(sent[1].params.offset_freq,300000);
 assert.equal(sent[1].params.squelch_level,-90);
 assert.equal(sent[2].action,'start');
 r.controls.mode='usb';r.tune();assert.equal(sent[3].params.low_cut,300);
 r.controls.hz=400000000;r.tune();assert.equal(sent.length,4);assert.equal(errors.length,1);
});
test('ADPCM fragmenté avec resynchronisation entre deux blocs',()=>{
 const {r}=setup();
 const block=new Uint8Array(1009);
 block.set([83,89,78,67,0,0,0,64]);
 assert.equal(r.decode(block.slice(0,3)).length,0);
 const samples=r.decode(block.slice(3));
 assert.equal(samples.length,2002);assert.equal(samples[0],0.5);
 block[7]=192;
 assert.equal(r.decode(block)[0],-0.5);
});
test('absence de profil : aucun accord de secours',()=>{
 const {r,sent,errors}=setup();
 r.message({type:'profiles',value:[]});
 assert.equal(sent.length,0);assert.equal(errors.length,1);
});
