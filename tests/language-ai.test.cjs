'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
require('../language-ai.js');
const {LanguageAgent,decision,resample}=globalThis.SuperstarLanguageAI;
function harness(){
 const messages=[],results=[],statuses=[];
 const w={postMessage(m){messages.push(m)},terminate(){this.terminated=true}};
 const agent=new LanguageAgent({makeWorker:()=>w,onResult:r=>results.push(r),onStatus:(s,d)=>statuses.push([s,d]),setTimer:()=>1,clearTimer:()=>{}});
 const emit=m=>w.onmessage({data:m});
 const push=(tag='a',audible=true)=>agent.push({tag,audible,rate:12000,samples:new Float32Array(96000)});
 const result=(fields={})=>emit({type:'result',id:messages.at(-1).id,voiceMs:4000,score:0.98,frenchScore:0.01,label:'lang-3',...fields});
 return {agent,w,messages,results,statuses,emit,push,result,ready(){agent.start();emit({type:'ready'})}};
}
test('aucune analyse avant activation et modèles prêts',()=>{
 const h=harness();h.push();assert.equal(h.messages.length,0);
 h.agent.start();h.push();assert.equal(h.messages.length,1);
 h.emit({type:'ready'});h.push('a',false);assert.equal(h.messages.length,1);
 h.push();assert.equal(h.messages.at(-1).pcm.length,128000);assert.equal(h.agent.state,'busy');
});
test('parole insuffisante, score incertain et français jamais ignorés',()=>{
 assert.equal(decision({voiceMs:0,score:1,label:'lang-3',frenchScore:0}),'no-voice');
 assert.equal(decision({voiceMs:3000,score:.85,label:'lang-3',frenchScore:.02}),'uncertain');
 assert.equal(decision({voiceMs:3000,score:.96,label:'lang-3',frenchScore:.08}),'uncertain');
 const h=harness();h.ready();h.push();h.result({label:'fr',score:.91,frenchScore:.91});assert.equal(h.results[0].kind,'french');assert.equal(h.results[0].skip,false);
 h.push();assert.equal(h.messages.length,2);
});
test('deux confirmations concordantes nécessaires; nouvelle langue remet le compteur à zéro',()=>{
 const h=harness();h.ready();h.push();h.result();assert.equal(h.results.at(-1).skip,false);
 h.push();h.result({label:'lang-4'});assert.equal(h.results.at(-1).skip,false);
 h.push();h.result({label:'lang-4'});assert.equal(h.results.at(-1).skip,true);
});
test('accord ou pause invalide une réponse en cours',()=>{
 const h=harness();h.ready();h.push();h.agent.reset();h.result();assert.equal(h.results.length,0);
 h.push('b');h.result();assert.equal(h.results.at(-1).skip,false);assert.equal(h.results.at(-1).tag,'b');
});
test('une panne rend le scan indépendant et libère le worker',()=>{
 const h=harness();h.ready();h.push();h.emit({type:'error',detail:'hors ligne'});assert.equal(h.agent.state,'error');assert.equal(h.w.terminated,true);
 h.push();assert.equal(h.messages.length,2);
});
test('rééchantillonnage audio mono 12 kHz → 16 kHz',()=>{
 assert.equal(resample(new Float32Array(12000),12000).length,16000);
 assert.equal(resample(new Float32Array(24000),24000).length,16000);
});
test('les minuteries natives ne sont jamais appelées comme méthodes de l’agent',()=>{
 const assertUnbound=function(){assert.notEqual(this,agent)};
 const originalSet=globalThis.setTimeout,originalClear=globalThis.clearTimeout;
 globalThis.setTimeout=assertUnbound;globalThis.clearTimeout=assertUnbound;
 const agent=new LanguageAgent({makeWorker:()=>({postMessage(){},terminate(){}})});
 try{agent.start();assert.equal(agent.state,'loading');agent.stop();assert.equal(agent.state,'off')}
 finally{globalThis.setTimeout=originalSet;globalThis.clearTimeout=originalClear}
});
