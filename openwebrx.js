'use strict';
// OpenWebRX+ mono. Le serveur annonce les profils accessibles à chaque session.
class OpenReceiver {
 constructor(source,controls,ready,fail){
  this.source=source;
  this.controls=controls;
  this.ready=ready;
  this.fail=fail;
  this.audio=new SuperstarKiwi.KiwiAudio();
  this.pending=new Uint8Array();
 }
 start(){
  const ctx=this.audio.context=new (window.AudioContext||window.webkitAudioContext)();
  ctx.resume().catch(()=>this.fail('Audio refusé.'));
  const ws=this.ws=new WebSocket('wss://sdraigoual.asso-adna.fr/ws/');
  ws.binaryType='arraybuffer';
  ws.onopen=()=>{
   ws.send('SERVER DE CLIENT client=superstar type=receiver');
   this.send('connectionproperties',{output_rate:12000,hd_output_rate:48000});
  };
  ws.onmessage=e=>{
   try{
    if(typeof e.data!=='string')this.frame(e.data);
    else if(e.data.startsWith('{'))this.message(JSON.parse(e.data));
   }catch{this.fail('Données OpenWebRX incompatibles.')}
  };
  ws.onerror=ws.onclose=()=>this.fail('Connexion OpenWebRX interrompue.');
 }
 close(){
  if(this.ws){
   this.ws.onopen=this.ws.onmessage=this.ws.onerror=this.ws.onclose=null;
   this.ws.close();
  }
  this.audio.disconnect(false);
 }
 send(type,params){this.ws.send(JSON.stringify({type,params}))}
 message({type,value}){
  if(type==='error')return this.fail('Accès refusé ou récepteur occupé.');
  if(type==='profiles'&&!this.profile){
   const pattern=this.source.id==='aigoual-pmr'?/PMR.*446/i:
    this.controls.hz>=430000000?/430-440/:/144MHz FM/i;
   this.profile=value.find(p=>pattern.test(p.name))?.id;
   if(!this.profile)return this.fail('Profil public indisponible.');
   this.send('selectprofile',{profile:this.profile});
  }
  if(type!=='config')return;
  if(value.audio_compression)this.codec=value.audio_compression;
  if(!this.profile||value.sdr_id+'|'+value.profile_id!==this.profile)return;
  this.center=value.center_freq;
  this.width=value.samp_rate;
  this.tune();
 }
 tune(){
  const {hz,mode,volume,sql}=this.controls;
  this.audio.setVolume(volume/100);
  if(!this.center)return;
  const offset=hz-this.center;
  const [low,high]={nfm:[-5000,5000],am:[-4500,4500],usb:[300,2700],lsb:[-2700,-300]}[mode];
  if(!(Math.abs(offset)+Math.max(-low,high)<=this.width/2))return this.fail('Fréquence hors profil. Corrigez puis relancez.');
  this.send('dspcontrol',{mod:mode,offset_freq:offset,low_cut:low,high_cut:high,squelch_level:sql});
  if(!this.started)this.ws.send(JSON.stringify({type:'dspcontrol',action:'start'}));
  this.started=true;
 }
 frame(buffer){
  if(!this.started||new Uint8Array(buffer)[0]!==2)return;
  const data=buffer.slice(1);
  let samples;
  if(this.codec==='adpcm')samples=this.decode(new Uint8Array(data));
  else if(this.codec==='none')samples=Float32Array.from(new Int16Array(data),x=>x/32768);
  else return this.fail('Codec audio non pris en charge.');
  if(!samples.length)return;
  this.audio.play(samples);
  if(!this.playing){this.playing=true;this.ready()}
 }
 // SYNC + index et prédicteur signés little-endian + 1001 octets IMA.
 decode(chunk){
  const bytes=new Uint8Array(this.pending.length+chunk.length);
  bytes.set(this.pending);bytes.set(chunk,this.pending.length);
  const view=new DataView(bytes.buffer),out=new Float32Array(bytes.length*2);
  let i=0,n=0;
  while(i+1009<=bytes.length){
   if(view.getUint32(i)!==0x53594e43){i++;continue}
   const index=view.getInt16(i+4,true);
   if(index<0||index>88){i++;continue}
   this.audio.decoderIndex=index;
   this.audio.decoderSample=view.getInt16(i+6,true);
   const block=this.audio.decodeADPCM(bytes.subarray(i+8,i+1009));
   out.set(block,n);n+=block.length;i+=1009;
  }
  this.pending=bytes.slice(i);
  return out.subarray(0,n);
 }
}
