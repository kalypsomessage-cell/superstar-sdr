/* Reducing radio noise and favoring French using local open-source models.
 * No recording, microphone permission, transcription or audio upload.
 * The worker is opt-in and does not change squelch/audio playback.
 */
(function(root){
'use strict';
const WINDOW_SECONDS=8, MAX_ANALYSIS_MS=45000, MAX_LOAD_MS=300000;
function resample(samples,rate,target=16000){
 if(rate===target)return samples;
 const ratio=rate/target,out=new Float32Array(Math.floor(samples.length/ratio));
 // Anti-alias by averaging when downsampling; interpolate when upsampling.
 if(ratio>1){
  for(let i=0;i<out.length;i++){
   const start=i*ratio,end=(i+1)*ratio;let sum=0;
   for(let j=Math.floor(start);j<Math.ceil(end);j++){
    const weight=Math.max(0,Math.min(end,j+1)-Math.max(start,j));
    sum+=(samples[Math.min(j,samples.length-1)]||0)*weight;
   }
   out[i]=sum/ratio;
  }
 }else{
  for(let i=0;i<out.length;i++){const p=i*ratio,j=Math.floor(p),a=p-j;out[i]=samples[j]*(1-a)+(samples[Math.min(j+1,samples.length-1)]||0)*a;}
 }
 return out;
}
function decision(result){
 if(!result||!Number.isFinite(result.voiceMs)||result.voiceMs<2500)return 'no-voice';
 if(!Number.isFinite(result.score)||!Number.isFinite(result.frenchScore)||result.score<0.80)return 'uncertain';
 if(result.label==='fr'&&result.score>=0.80)return 'french';
 if(result.label!=='fr'&&result.score>=0.90&&result.frenchScore<=0.05)return 'other';
 return 'uncertain';
}
class LanguageAgent{
 constructor({makeWorker,onStatus=()=>{},onResult=()=>{},setTimer=(fn,ms)=>setTimeout(fn,ms),clearTimer=id=>clearTimeout(id)}={}){
  this.makeWorker=makeWorker||(()=>new Worker('./language-worker.js?v=3191'));
  this.onStatus=onStatus;this.onResult=onResult;this.setTimer=setTimer;this.clearTimer=clearTimer;
  this.state='off';this.worker=null;this.timer=null;this.job=0;this.captureGeneration=0;this.inflight=null;
  this.reset();
 }
 get enabled(){return this.state==='ready'||this.state==='busy'}
 notify(state,detail=''){this.state=state;this.onStatus(state,detail);}
 arm(ms,detail){this.disarm();this.timer=this.setTimer(()=>this.fail(detail),ms)}
 disarm(){if(this.timer!==null)this.clearTimer(this.timer);this.timer=null;}
 reset(){
  this.captureGeneration++;this.tag=null;this.rate=0;this.count=0;this.chunks=[];this.streak=0;this.lastLabel=null;this.confirmed=false;
 }
 start(){
  if(this.worker)return;
  this.reset();this.notify('loading','Chargement des modèles ouverts… (~100 Mo au premier accès)');
  try{
   const w=this.makeWorker();this.worker=w;
   w.onmessage=e=>{if(this.worker===w)this.receive(e.data)};
   w.onerror=()=>{if(this.worker===w)this.fail('Moteur IA indisponible sur ce navigateur')};
   w.onmessageerror=()=>{if(this.worker===w)this.fail('Réponse IA illisible')};
   this.arm(MAX_LOAD_MS,'Chargement IA trop long · réessayez en Wi-Fi');
   w.postMessage({type:'init'});
  }catch(e){this.fail('IA indisponible : '+(e.message||e))}
 }
 stop(){this.cleanup();this.notify('off','IA arrêtée · scan habituel')}
 fail(detail){this.cleanup();this.notify('error',detail)}
 cleanup(){this.disarm();const w=this.worker;this.worker=null;if(w)w.terminate();this.inflight=null;this.reset();}
 receive(m){
  if(!m||typeof m!=='object')return;
  if(m.type==='progress'&&this.state==='loading'){this.onStatus('loading',String(m.detail||'Chargement…'));return;}
  if(m.type==='error'){this.fail(String(m.detail||'Modèle IA indisponible').slice(0,150));return;}
  if(m.type==='ready'&&this.state==='loading'){this.disarm();this.notify('ready','IA prête · uniquement sur les bandes HF radioamateurs');return;}
  if(m.type!=='result'||!this.inflight||m.id!==this.inflight.id||this.state!=='busy')return;
  const active=this.inflight;this.inflight=null;this.disarm();this.state='ready';
  if(active.generation!==this.captureGeneration||active.tag!==this.tag){this.notify('ready','IA prête · nouvelle fréquence');return;}
  const kind=decision(m);
  if(kind==='other'){
   this.streak=this.lastLabel===m.label?this.streak+1:1;
   this.lastLabel=m.label;
  }else{this.streak=0;this.lastLabel=null;}
  const skip=kind==='other'&&this.streak>=2;
  if(kind==='french')this.confirmed=true;
  this.onResult({tag:active.tag,kind,skip,score:m.score,voiceMs:m.voiceMs,label:m.label,frScore:m.frenchScore});
  // L'appelant a pu provoquer un reset et/ou un nouvel accord.
  if(this.state==='ready'&&active.generation===this.captureGeneration){
   if(kind==='french')this.notify('ready','Français probable · '+Math.round(m.score*100)+' %');
   else if(skip)this.notify('ready','Autre langue confirmée par deux analyses');
   else if(kind==='other')this.notify('ready','Autre langue probable · confirmation en cours');
   else if(kind==='no-voice')this.notify('ready','Parole insuffisante · écoute conservée');
   else this.notify('ready','Langue incertaine · écoute conservée');
  }
 }
 push({tag,samples,rate,audible}){
  if(this.state!=='ready'||!this.worker||!samples||!Number.isFinite(rate)||rate<8000||rate>24000||!tag)return;
  if(tag!==this.tag||rate!==this.rate){
   this.reset();this.tag=tag;this.rate=rate;
  }
  if(this.confirmed)return; // Une identification FR suffit pour cet accord.
  if(!audible&&this.count===0)return;
  const remaining=WINDOW_SECONDS*rate-this.count,n=Math.min(samples.length,remaining);
  if(n<=0)return;
  // Garder les silences temporels au lieu de concaténer des syllabes disjointes.
  const part=audible?Float32Array.from(samples.subarray(0,n)):new Float32Array(n);
  this.chunks.push(part);this.count+=n;
  if(this.count<WINDOW_SECONDS*rate)return;
  const all=new Float32Array(this.count);let offset=0;
  for(const chunk of this.chunks){all.set(chunk,offset);offset+=chunk.length}
  this.chunks=[];this.count=0;
  const input=resample(all,rate);
  const id=++this.job;this.inflight={id,tag,generation:this.captureGeneration};
  this.notify('busy','Analyse locale de la voix…');
  this.arm(MAX_ANALYSIS_MS,'Analyse IA trop lente · retour au scan normal');
  try{this.worker.postMessage({type:'analyse',id,pcm:input},[input.buffer])}catch(e){this.fail('Analyse IA impossible : '+(e.message||e))}
 }
}
root.SuperstarLanguageAI={LanguageAgent,resample,decision,WINDOW_SECONDS};
})(typeof window!=='undefined'?window:globalThis);
