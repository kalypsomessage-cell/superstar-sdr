'use strict';
// Réduction spectrale mono, fenêtre sinusoïdale, recouvrement de 50 %.
// Les fréquences et les mesures de niveau radio restent inchangées.
(function(root){
 const N=256,H=N/2;
 const windowFn=Float64Array.from({length:N},(_,i)=>Math.sin(Math.PI*(i+.5)/N));
 const cos=Float64Array.from({length:H},(_,i)=>Math.cos(2*Math.PI*i/N));
 const sin=Float64Array.from({length:H},(_,i)=>Math.sin(2*Math.PI*i/N));
 const presets={
  light:{floor:.72,edge:2450,clip:8},
  medium:{floor:.48,edge:2180,clip:6},
  strong:{floor:.29,edge:1900,clip:5}
 };
 function fft(re,im,inverse){
  for(let i=1,j=0;i<N;i++){
   let bit=H;
   while(j&bit){j^=bit;bit>>=1}
   j|=bit;
   if(i<j){
    const x=re[i],y=im[i];re[i]=re[j];im[i]=im[j];re[j]=x;im[j]=y;
   }
  }
  for(let width=2;width<=N;width*=2){
   for(let base=0;base<N;base+=width){
    for(let i=base;i<base+width/2;i++){
     const j=i+width/2,k=(i-base)*N/width,c=cos[k],s=inverse?sin[k]:-sin[k];
     const x=c*re[j]-s*im[j],y=s*re[j]+c*im[j];
     re[j]=re[i]-x;im[j]=im[i]-y;re[i]+=x;im[i]+=y;
    }
   }
  }
 }
 class AudioFilter{
  constructor(){
   for(const name of ['input','re','im','tail','output','noise','gain','power'])this[name]=new Float64Array(N);
   this.mode='off';this.reset();
  }
  setMode(mode){
   const next=Object.hasOwn(presets,mode)?mode:'off';
   if(next!==this.mode){this.mode=next;this.reset()}
   return this.mode;
  }
  reset(){
   this.input.fill(0);this.output.fill(0);this.tail.fill(0);
   this.noise.fill(0);this.gain.fill(1);
   this.index=0;this.frames=0;this.energy=.0001;
  }
  process(samples,rate){
   if(this.mode==='off')return samples;
   if(rate!==this.rate){this.reset();this.rate=rate}
   const out=new Float32Array(samples.length),p=presets[this.mode];
   for(let i=0;i<samples.length;i++){
    const x=samples[i],limit=Math.max(.015,p.clip*Math.sqrt(this.energy));
    this.energy+=(x*x-this.energy)*.004;
    this.input[H+this.index]=Math.min(limit,Math.max(-limit,x));
    out[i]=this.output[this.index++];
    if(this.index===H){this.block(p);this.index=0}
   }
   return out;
  }
  block(p){
   const {re,im,input,noise,gain,power}=this;
   for(let i=0;i<N;i++){re[i]=input[i]*windowFn[i];im[i]=0}
   fft(re,im,false);
   for(let k=0;k<=H;k++)power[k]=re[k]*re[k]+im[k]*im[k];
   for(let k=0;k<=H;k++){
    // Lissage sur trois bins pour limiter les sifflements artificiels.
    const energy=(power[Math.max(0,k-1)]+2*power[k]+power[Math.min(H,k+1)])/4;
    if(!this.frames)noise[k]=energy;
    const alpha=energy < noise[k] ? .12 : this.frames < 20 ? .08 : .018;
    noise[k]+=alpha*(energy-noise[k]);
    const contrast=Math.max(0,1-2*noise[k]/(energy+1e-12));
    const hz=k*this.rate/N;
    const band=1/Math.sqrt(1+(hz/p.edge)**10+(180/Math.max(1,hz))**6);
    const target=band*(p.floor+(1-p.floor)*contrast);
    gain[k]+=(target-gain[k])*(target > gain[k] ? .65 : .22);
    re[k]*=gain[k];im[k]*=gain[k];
    if(k>0&&k<H){re[N-k]=re[k];im[N-k]=-im[k]}
   }
   fft(re,im,true);
   for(let i=0;i<H;i++){
    this.output[i]=Math.max(-1,Math.min(1,this.tail[i]+re[i]*windowFn[i]/N));
    this.tail[i]=re[i+H]*windowFn[i+H]/N;
   }
   input.copyWithin(0,H);this.frames++;
  }
 }
 root.SuperstarAudioFilter=AudioFilter;
})(window);
