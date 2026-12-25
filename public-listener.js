'use strict';
// Lecture seule d'un flux MP3 explicitement publié, ou session OpenWebRX.
// Aucun accès micro, aucune capture, aucun contournement de CORS ou de CSP.
(function(root){
function isHttps(s){try{return new URL(s).protocol==='https:'}catch(_){return false}}
function modeFor(s){return isHttps(s?.audio)?'audio':['aigoual','aigoual-pmr'].includes(s?.id)?'sdr':'unsupported'}
class PublicListener{
 constructor({makeAudio=()=>new Audio(),onStatus=()=>{},isRadioBusy=()=>false}={}){
  this.makeAudio=makeAudio;this.onStatus=onStatus;this.controls={volume:70};this.isRadioBusy=isRadioBusy;
  this.source=null;this.active=false;this.media=null;this.generation=0;this.timeout=null;
 }
 message(text){this.onStatus({active:this.active,mode:modeFor(this.source),text})}
 idle(){
  const m=modeFor(this.source);
  this.message(m==='audio'?'Flux public · écoute audio directe dans Superstar.':m==='sdr'?'OpenWebRX · accord direct en MHz.':'Non intégré : aucun flux direct validé.');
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
  this.receiver?.close();this.receiver=null;if(notify)this.idle();
 }
 start(){
  const s=this.source,m=modeFor(s);if(this.active||m==='unsupported')return;
  if(this.isRadioBusy()){this.message('Arrêtez d’abord l’écoute HF/CB : fréquence et favoris conservés.');return}
  this.active=true;const g=++this.generation;
  try{
   if(m==='sdr'){
    const fail=text=>{if(g===this.generation){this.stop(false);this.message(text)}};
    this.receiver=new OpenReceiver(s,this.controls,()=>{
     clearTimeout(this.timeout);this.message('AUDIO DIRECT · Mont Aigoual');
    },fail);
    this.message('Connexion au Mont Aigoual…');
    this.timeout=setTimeout(()=>fail('Profil ou audio indisponible.'),45000);
    this.receiver.start();return;
   }
   const a=this.makeAudio();this.media=a;a.preload='none';a.volume=this.controls.volume/100;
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
function mount({page,play,stop,status}){
 const el=id=>document.getElementById(id);
 const field=k=>el((page==='allband'?'ab':'network')+k);
 const listener=new PublicListener({
  isRadioBusy:()=> (typeof radioConnected!=='undefined'&&radioConnected)||(typeof liveMode!=='undefined'&&liveMode==='connecting'),
  onStatus:({active,mode,text})=>{
   field('Controls').hidden=mode==='unsupported';
   field('Tune').hidden=mode!=='sdr';
   const b=el(play);b.disabled=active||mode==='unsupported';b.textContent=mode==='unsupported'?'NON INTÉGRÉ':'▶ ÉCOUTER';
   el(stop).disabled=!active;el(status).textContent=text;
  }
 });
 const c=listener.controls;
 c.volume=typeof settings==='undefined'?70:settings.volume;
 field('Volume').value=c.volume;
 field('Volume').oninput=()=>{
  c.volume=Number(field('Volume').value);
  if(listener.media)listener.media.volume=c.volume/100;
  listener.receiver?.audio.setVolume(c.volume/100);
 };
 const pmr=page==='networks';
 c.hz=pmr?446006250:145500000;c.mode='nfm';c.sql=-150;
 field('MHz').value=c.hz/1e6;
 field('Db').textContent='ouvert';
 field('Sql').value=c.sql;
 function update(){
  const hz=Math.round(Number(field('MHz').value)*1e6);
  const valid=pmr?hz>=446006250&&hz<=446193750:
   (hz>=144000000&&hz<=146000000)||(hz>=430000000&&hz<=440000000);
  if(!valid){
   listener.stop(false);field('MHz').value=c.hz/1e6;
   listener.message(pmr?'446,00625 à 446,19375 MHz':'144–146 ou 430–440 MHz');
   return;
  }
  const restart=listener.active&&(hz>=430000000)!==(c.hz>=430000000);
  c.hz=hz;c.mode=field('Mode').value;c.sql=Number(field('Sql').value);
  field('Db').textContent=c.sql===-150?'ouvert':c.sql+' dB';
  if(restart){listener.stop();listener.start()}
  else if(listener.active)listener.receiver?.tune();
  else listener.idle();
 }
 field('MHz').onchange=field('Mode').onchange=field('Sql').oninput=update;
 el(play).addEventListener('click',()=>listener.start());el(stop).addEventListener('click',()=>listener.stop());
 for(const tab of document.querySelectorAll('.pageTabs .tab'))tab.addEventListener('click',()=>{if(tab.dataset.page!==page&&listener.active)listener.stop()});
 window.addEventListener('pagehide',()=>listener.stop(false));
 return listener;
}
root.SuperstarPublicListener={PublicListener,mount,modeFor};
})(typeof window!=='undefined'?window:globalThis);
