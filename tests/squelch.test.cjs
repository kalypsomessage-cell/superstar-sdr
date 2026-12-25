'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {test}=require('node:test');
const src=fs.readFileSync(path.join(__dirname,'../kiwi-audio.js'),'utf8');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const context=vm.createContext({window:{},WebSocket:{OPEN:1},URL,clearTimeout,clearInterval});
vm.runInContext(src,context);
const {KiwiAudio}=context.window.SuperstarKiwi;

function receiver(callbacks={}) {
 const played=[],meters=[],commands=[];
 const radio=new KiwiAudio({...callbacks,meter(m){meters.push(m);callbacks.meter?.(m)}});
 radio.context={state:'running',close:()=>Promise.resolve()};
 radio.ws={readyState:1,send:cmd=>commands.push(cmd),close(){}};
 radio.play=samples=>played.push(samples.length);
 // Trames PCM silencieuses pour tester le chemin réel onSound sans générer de son.
 const frame=(db,ms=100)=>{
  const length=Math.round(radio.sampleRate*ms/1000);
  const bytes=new Uint8Array(10+length*2);
  bytes.set([83,78,68]);
  new DataView(bytes.buffer).setInt16(8,Math.round((db+127)*10),false);
  const before=played.length;
  radio.onSound(bytes);
  return played.length>before;
 };
 return {radio,played,meters,commands,frame};
}

test('bruit seul sous le seuil reste muet, mesures radio toujours disponibles',()=>{
 const r=receiver();r.radio.setSquelch(-105);
 for(let i=0;i<60;i++)assert.equal(r.frame(-108),false);
 assert.equal(r.played.length,0);assert.equal(r.meters.length,60);
 assert.equal(r.radio.audioStarted,true);
});

test('la voix ouvre instantanément le squelch dès le seuil et les syllabes faibles passent',()=>{
 const r=receiver();r.radio.setSquelch(-105);
 assert.equal(r.frame(-105),true);
 // Signal SSB irrégulier entre syllabes et pauses brèves.
 const dbs=[-112,-120,-111,-103,-114,-108,-117,-119,-104,-113];
 for(let repeat=0;repeat<6;repeat++)for(const db of dbs)assert.equal(r.frame(db),true, db);
 assert.equal(r.radio.squelchOpen,true);
});

test('silence franc referme après 2 secondes, pas à la première trame faible',()=>{
 const r=receiver();r.radio.setSquelch(-105);assert.equal(r.frame(-95),true);
 for(let i=0;i<19;i++)assert.equal(r.frame(-120),true);
 assert.equal(r.frame(-120),false);assert.equal(r.radio.squelchOpen,false);
 assert.equal(r.frame(-120),false);assert.equal(r.frame(-104),true);
});

test('un bruit proche du seuil ferme après 3 secondes au lieu de rester ouvert indéfiniment',()=>{
 const r=receiver();r.radio.setSquelch(-105);r.frame(-100);
 for(let i=0;i<29;i++)assert.equal(r.frame(-107),true);
 assert.equal(r.frame(-107),false);assert.equal(r.radio.squelchOpen,false);
});

test('repasser au-dessus du seuil pendant la temporisation la réarme',()=>{
 const r=receiver();r.radio.setSquelch(-105);r.frame(-100);
 for(let j=0;j<4;j++){
  for(let i=0;i<18;i++)assert.equal(r.frame(-120),true);
  assert.equal(r.frame(-104),true);
 }
 assert.equal(r.radio.squelchOpen,true);
});

test('réglage sur une émission en cours ne coupe pas brutalement les syllabes faibles',()=>{
 const r=receiver();r.radio.setSquelch(-110);r.frame(-106);
 r.radio.setSquelch(-104);assert.equal(r.frame(-106),true);
 for(let i=0;i<12;i++)assert.equal(r.frame(-108),true);
 assert.equal(r.frame(-103),true);assert.equal(r.radio.squelchOpen,true);
});

test('squelch entièrement ouvert au minimum ; le volume zéro reste muet',()=>{
 const r=receiver();r.radio.setSquelch(-125);
 assert.equal(r.frame(-127),true);
 r.radio.setVolume(0);assert.equal(r.frame(-90),false);
 assert.equal(r.radio.squelchOpen,true);
});

test('balayage vers une autre station remet à zéro le maintien; réglage fin le conserve',()=>{
 const r=receiver();r.radio.setSquelch(-105);
 assert.equal(r.frame(-100),true);
 assert.equal(r.radio.tune(7150100,'lsb'),true);
 assert.equal(r.frame(-120),true);
 assert.equal(r.radio.tune(7152500,'lsb'),true);
 assert.equal(r.radio.squelchOpen,false);assert.equal(r.frame(-120),false);
 assert.equal(r.frame(-100),true);
 assert.equal(r.radio.tune(7152500,'usb'),true);
 assert.equal(r.frame(-120),false);
});

test('aucune ouverture résiduelle après déconnexion',()=>{
 const r=receiver();r.frame(-100);assert.equal(r.radio.squelchOpen,true);
 r.radio.disconnect(false);assert.equal(r.radio.squelchOpen,false);
 assert.equal(r.radio.context,null);assert.equal(r.radio.squelchWeakMs,0);
});

test('un accord déclenché par le scan pendant une mesure ne rejoue pas la trame précédente',()=>{
 let r; r=receiver({meter(){r.radio.tune(7152500,'lsb')}});
 assert.equal(r.frame(-90),false);
 assert.equal(r.radio.hz,7152500);assert.equal(r.radio.squelchOpen,false);
});

test('les délais dépendent du nombre d’échantillons, pas du nombre de trames',()=>{
 const r=receiver();r.radio.setSquelch(-105);r.frame(-100,40);
 for(let i=0;i<49;i++)assert.equal(r.frame(-120,40),true);
 assert.equal(r.frame(-120,40),false);
});

test('réglage du curseur par pas de 1 dB, sans changement de plage',()=>{
 assert.match(html,/id="squelch" type="range" min="-125" max="-65" step="1"/);
 const r=receiver();r.radio.setSquelch(-104);assert.equal(r.frame(-105),false);
 r.radio.setSquelch(-105);assert.equal(r.frame(-105),true);
});
test('pics marginaux isolés filtrés, signal soutenu ou fort accepté',()=>{
 const r=receiver();
 for(let i=0;i<5;i++){assert.equal(r.frame(-104,40),false);assert.equal(r.frame(-110,40),false)}
 assert.equal(r.frame(-104,40),false);assert.equal(r.frame(-104,40),true);
 r.radio.resetSquelch();assert.equal(r.frame(-98,40),true);
});
