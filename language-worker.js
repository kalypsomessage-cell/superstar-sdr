'use strict';
// Versions fixes : aucune donnée audio n'est envoyée sur le réseau.
// Moteur ONNX Runtime Web (MIT), Silero VAD (MIT),
// SpeechBrain ECAPA / VoxLingua107 (Apache-2.0), export ONNX de Chris Thompson.
const RUNTIME='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/';
const VAD_MODEL='https://cdn.jsdelivr.net/npm/@ricky0123/vad-web@0.0.31/dist/silero_vad_v5.onnx';
const LID_MODEL='https://huggingface.co/christopherthompson81/voxlingua107-lid-onnx/resolve/e02e1da805ae49635fe1aa7913c3f1e7f5f5fde6/voxlingua107.onnx';
const LID_SHA='e2c3c3da39b99e3f9196d15fceef6a65f702320038bbc08813a4f21280255ce8';
const FRENCH_INDEX=28, NUM_LANG=107;
let vad=null,lid=null,active=false;
function progress(detail){self.postMessage({type:'progress',detail})}
const dispose=t=>{try{t?.dispose?.()}catch(_){}};
async function download(url,sha){
 const r=await fetch(url,{cache:'force-cache',credentials:'omit'});
 if(!r.ok)throw Error('Téléchargement modèle : HTTP '+r.status);
 const buffer=await r.arrayBuffer();
 if(sha){
  const digest=await crypto.subtle.digest('SHA-256',buffer);
  const hex=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
  if(hex!==sha)throw Error('Intégrité du modèle de langue non vérifiée');
 }
 return buffer;
}
function softmax(logits){
 if(logits.length!==NUM_LANG||Array.from(logits).some(x=>!Number.isFinite(x)))throw Error('Sortie de langue invalide');
 const max=Math.max(...logits),exp=Array.from(logits,x=>Math.exp(x-max)),sum=exp.reduce((a,b)=>a+b,0);
 const probs=exp.map(x=>x/sum),best=probs.indexOf(Math.max(...probs));
 return {label:best===FRENCH_INDEX?'fr':'lang-'+best,score:probs[best],frenchScore:probs[FRENCH_INDEX]};
}
async function vadFrame(pcm,state,context){
 const input=new Float32Array(576);input.set(context);input.set(pcm,64);
 const x=new ort.Tensor('float32',input,[1,576]);
 const h=new ort.Tensor('float32',state,[2,1,128]);
 const sr=new ort.Tensor('int64',BigInt64Array.of(16000n),[]);
 let out;
 try{
  out=await vad.run({input:x,state:h,sr});
  const p=out.output?.data?.[0],next=out.stateN?.data;
  if(!Number.isFinite(p)||!next||next.length!==256)throw Error('Sortie VAD invalide');
  return {p,state:Float32Array.from(next),context:input.slice(-64)};
 }finally{
  dispose(x);dispose(h);dispose(sr);if(out)Object.values(out).forEach(dispose);
 }
}
async function checkSpeech(pcm){
 let state=new Float32Array(256),context=new Float32Array(64),count=0;
 for(let i=0;i+512<=pcm.length;i+=512){
  const result=await vadFrame(pcm.subarray(i,i+512),state,context);
  state=result.state;context=result.context;
  if(result.p>=0.55)count++;
 }
 return count*32;
}
async function classify(pcm){
 const tensor=new ort.Tensor('float32',pcm,[1,pcm.length]);let out;
 try{out=await lid.run({audio:tensor});return softmax(out.logits.data)}
 finally{dispose(tensor);if(out)Object.values(out).forEach(dispose)}
}
async function init(){
 progress('Chargement du moteur ONNX…');
 importScripts(RUNTIME+'ort.min.js');
 ort.env.wasm.numThreads=1;ort.env.wasm.proxy=false;ort.env.wasm.wasmPaths=RUNTIME;
 const options={executionProviders:['wasm'],graphOptimizationLevel:'all'};
 progress('Téléchargement Silero VAD…');
 vad=await ort.InferenceSession.create(await download(VAD_MODEL),options);
 progress('Téléchargement SpeechBrain · 87 Mo…');
 lid=await ort.InferenceSession.create(await download(LID_MODEL,LID_SHA),options);
 progress('Vérification des deux modèles…');
 // Tests d'interface uniquement : le silence ne constitue pas un test de langue.
 const v=await vadFrame(new Float32Array(512),new Float32Array(256),new Float32Array(64));
 if(v.p>0.5)throw Error('Test de silence VAD inattendu');
 await classify(new Float32Array(16000*2));
 self.postMessage({type:'ready'});
}
self.onmessage=async e=>{
 const m=e.data;if(active||!m)return;
 active=true;
 try{
  if(m.type==='init'){await init();return;}
  if(m.type!=='analyse'||!vad||!lid)return;
  const pcm=m.pcm;
  if(!(pcm instanceof Float32Array)||pcm.length<16000*4||pcm.length>16000*10)throw Error('Fenêtre audio invalide');
  const voiceMs=await checkSpeech(pcm);
  if(voiceMs<2500){self.postMessage({type:'result',id:m.id,voiceMs});return;}
  const out=await classify(pcm);
  self.postMessage({type:'result',id:m.id,voiceMs,...out});
 }catch(e){self.postMessage({type:'error',detail:String(e?.message||e).slice(0,150)})}
 finally{active=false;}
};
