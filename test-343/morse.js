'use strict';
// Goertzel, fenêtres de 20 ms décalées de 10 ms.
class MorseReader {
 constructor(rate){
  this.rate=rate;
  this.frame=new Float32Array(2*Math.round(rate/100));
  this.pos=0; this.bins=[];
  for(let f=300;f<=2700;f+=25)this.bins.push([f,2*Math.cos(2*Math.PI*f/rate)]);
  this.unit=55;this.lengths=[];this.text='';this.code='';this.tone=0;
  this.on=false;this.duration=0;this.pending=false;
 }
 push(samples){
  const a=this.frame;
  for(const sample of samples){
   a[this.pos++]=sample;
   if(this.pos===a.length){
    this.detect();this.pos=a.length/2;a.copyWithin(0,this.pos);
   }
  }
 }
 detect(){
  let energy=0,peak=0,freq=0;
  for(const v of this.frame)energy+=v*v;
  if(energy>1e-9)for(const [f,k] of this.bins){
   if(this.tone&&Math.abs(f-this.tone)>25)continue;
   let s=0,t=0;
   for(const v of this.frame){const u=v+k*s-t;t=s;s=u}
   const power=2*(s*s+t*t-k*s*t)/(energy*this.frame.length);
   if(power>peak){peak=power;freq=f}
  }
  const hit=peak>(this.on ? .27 : .48);
  if(hit&&!this.tone){this.tone=freq;this.lengths=[];this.unit=55}
  this.duration+=10;
  if(hit===this.on)this.pending=false;
  else if(!this.pending)this.pending=true;
  else{
   if(this.on)this.mark(this.duration-20);
   this.on=hit;this.duration=20;this.pending=false;
  }
  if(!this.on){
   if(this.duration>=2*this.unit&&this.code){
    this.text=(this.text+(MorseReader.table[this.code]||'?')).slice(-1500);
    this.code='';
   }
   if(this.duration>=5*this.unit&&this.text&&!this.text.endsWith(' '))this.text+=' ';
   if(this.duration>1500)this.tone=0;
  }
 }
 mark(ms){
  if(ms>480){this.code='';return}
  this.lengths.push(ms);
  if(this.lengths.length>=4)this.lastTone=this.tone;
  if(this.lengths.length>24)this.lengths.shift();
  const sorted=[...this.lengths].sort((a,b)=>a-b);
  const low=sorted[Math.floor(sorted.length*.2)],high=sorted[Math.floor(sorted.length*.8)];
  if(high>=2*low&&high<=5*low)this.unit=Math.max(32,Math.min(145,(low+high/3)/2));
  this.code=(this.code+(ms>=2*this.unit?'-':'.')).slice(-8);
 }
 source(hz,mode){
  const call=this.text.match(/(?:^| )DE ([A-Z0-9]{1,3}\d[A-Z0-9]{1,5})(?= )/);
  if(call)return 'Indicatif reçu · '+call[1];
  if(this.lastTone&&['lsb','usb'].includes(mode)){
   const rf=hz+(mode==='lsb'?-1:1)*this.lastTone;
   if([3881000,6825000].some(f=>Math.abs(f-rf)<=60))return 'FAV22 / M51 possible (fréquence)';
  }
  return 'Source inconnue';
 }
}
MorseReader.table=Object.fromEntries('.- -... -.-. -.. . ..-. --. .... .. .--- -.- .-.. -- -. --- .--. --.- .-. ... - ..- ...- .-- -..- -.-- --.. ----- .---- ..--- ...-- ....- ..... -.... --... ---.. ----. .-.-.- --..-- ..--.. -..-. -...- .-.-. -....-'.split(' ').map((code,i)=>[code,'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,?/=+-'[i]]));
if(typeof module!=='undefined')module.exports=MorseReader;
