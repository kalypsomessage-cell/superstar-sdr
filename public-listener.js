'use strict';
// Lecture seule d'un flux MP3 explicitement publié, ou lecteur HTTPS intégré.
// Aucun accès micro, aucune capture, aucun contournement de CORS ou de CSP.
(function(root){
function isHttps(s){try{return new URL(s).protocol==='https:'}catch(_){return false}}
function modeFor(s){return isHttps(s?.audio)?'audio':s?.embed&&isHttps(s.url)?'frame':'unsupported'}
class PublicListener{
 constructor({makeAudio=()=>new Audio(),onStatus=()=>{},onFrame=()=>{},closeFrame=()=>{},isRadioBusy=()=>false}={}){
  this.makeAudio=makeAudio;this.onStatus=onStatus;this.onFrame=onFrame;this.closeFrame=closeFrame;this.isRadioBusy=isRadioBusy;
  this.source=null;this.active=false;this.media=null;this.generation=0;this.timeout=null;
 }
 message(text){this.onStatus({active:this.active,mode:modeFor(this.source),text})}
 idle(){
  const m=modeFor(this.source);
  this.message(m==='audio'?'Flux public · écoute audio directe dans Superstar.':m==='frame'?'Lecteur intégré · activez le son dans le lecteur.':'Non intégré : aucun lecteur compatible validé.');
 }
 setSource(s){
  if(this.source?.id!==s?.id){this.stop(false);this.source=s||null;this.idle()}
  else if(!this.active)this.idle();
 }
 stop(notify=true){
  ++this.generation;this.active=false;
  if(this.timeout!==null){clearTimeout(this.timeout);this.timeout=null}
  const a=this.media;this.media=null;
  if(a){try{a.pause();a.removeAttribute('src');a.load()}catch(_){}}
  this.closeFrame();if(notify)this.idle();
 }
 start(){
  const s=this.source,m=modeFor(s);if(this.active||m==='unsupported')return;
  if(this.isRadioBusy()){this.message('Arrêtez d’abord l’écoute HF/CB : fréquence et favoris conservés.');return}
  this.active=true;const g=++this.generation;
  if(m==='frame'){this.onFrame(s);this.message('Lecteur intégré ouvert · audio non confirmé.');return}
  try{
   const a=this.makeAudio();this.media=a;a.preload='none';
   const current=()=>this.active&&this.generation===g&&this.media===a;
   const fail=text=>{if(current()){this.stop(false);this.message(text)}};
   a.addEventListener('playing',()=>{if(current()){if(this.timeout!==null){clearTimeout(this.timeout);this.timeout=null}this.message('FLUX AUDIO EN COURS · activité vocale non vérifiée.')}});
   a.addEventListener('waiting',()=>{if(current())this.message('Mise en mémoire tampon…')});
   a.addEventListener('stalled',()=>{if(current())this.message('Flux audio en attente…')});
   a.addEventListener('error',()=>fail('Flux indisponible ou refusé.'));
   a.addEventListener('ended',()=>fail('Flux terminé · écoute arrêtée.'));
   a.src=s.audio;
   this.message('Connexion au flux audio public…');
   this.timeout=setTimeout(()=>fail('Aucun audio reçu · réessayez plus tard.'),18000);
   const p=a.play();if(p?.catch)p.catch(()=>fail('Lecture audio refusée ou indisponible.'));
  }catch(_){this.stop(false);this.message('Lecture audio indisponible sur ce navigateur.')}
 }
}
function mount({page,play,stop,status,view,title,frame,close}){
 const el=id=>document.getElementById(id);
 const listener=new PublicListener({
  isRadioBusy:()=> (typeof radioConnected!=='undefined'&&radioConnected)||(typeof liveMode!=='undefined'&&liveMode==='connecting'),
  onFrame:s=>{el(title).textContent=s.name;el(frame).src=s.url;el(view).hidden=false},
  closeFrame:()=>{el(frame).src='about:blank';el(view).hidden=true},
  onStatus:({active,mode,text})=>{
   const b=el(play);b.disabled=active||mode==='unsupported';b.textContent=mode==='unsupported'?'NON INTÉGRÉ':mode==='frame'?'▶ LECTEUR INTÉGRÉ':'▶ ÉCOUTER';
   el(stop).disabled=!active;el(status).textContent=text;
  }
 });
 el(play).addEventListener('click',()=>listener.start());el(stop).addEventListener('click',()=>listener.stop());el(close).addEventListener('click',()=>listener.stop());
 for(const tab of document.querySelectorAll('.pageTabs .tab'))tab.addEventListener('click',()=>{if(tab.dataset.page!==page&&listener.active)listener.stop()});
 window.addEventListener('pagehide',()=>listener.stop(false));
 return listener;
}
root.SuperstarPublicListener={PublicListener,mount,modeFor};
})(typeof window!=='undefined'?window:globalThis);
