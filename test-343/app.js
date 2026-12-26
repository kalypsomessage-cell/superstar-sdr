'use strict';
const BANDS=[
{id:'80m',label:'80 m',hz:3700000,mode:'lsb',start:3650000,end:3700000},
{id:'40m',label:'40 m',hz:7150000,mode:'lsb',start:7100000,end:7200000},
{id:'20m',label:'20 m',hz:14250000,mode:'usb',start:14125000,end:14300000},
{id:'17m',label:'17 m',hz:18130000,mode:'usb',start:18120000,end:18165000},
{id:'15m',label:'15 m',hz:21300000,mode:'usb',start:21200000,end:21450000},
{id:'12m',label:'12 m',hz:24950000,mode:'usb',start:24930000,end:24990000},
{id:'10m',label:'10 m',hz:28500000,mode:'usb',start:28300000,end:29000000}];
const HF_RELAY='https://superstar-hf.kalypso-message.workers.dev';
const RECEIVERS=[
 {id:'original',label:'🇫🇷 Villers-aux-Bois · initial',url:'http://22859.proxy.kiwisdr.com:8073/'},
 {id:'paris',label:'🇫🇷 Paris / Yvelines · F1UBL',url:'http://f1ubl.ddns.net:8072/'},
 {"id": "hf-bourgogne", "label": "🇫🇷 Bourgogne", "url": "http://dijonse.fr:8073/"},
 {"id": "hf-chantilly", "label": "🇫🇷 Chantilly · Oise", "url": "http://chantilly-sdr.ddns.net:8073/"},
 {"id": "hf-hericourt", "label": "🇫🇷 Héricourt", "url": "http://ctsve.fr:8073/"},
 {"id": "hf-isere", "label": "🇫🇷 Isère · Linkz 2", "url": "http://linkz.ddns.net:8074/"},
 {"id": "hf-le-havre", "label": "🇫🇷 Le Havre", "url": "http://shtsf.ddns.net:8073/"},
 {"id": "hf-lille", "label": "🇫🇷 Lille", "url": "http://sdr.mimosys.net:8074/"},
 {"id": "hf-maconnex", "label": "🇫🇷 Maconnex · Ain", "url": "http://samoro.hopto.org:32073/"},
 {"id": "hf-marsangy", "label": "🇫🇷 Marsangy · Yonne", "url": "http://www.f5lfe.fr:8073/"},
 {"id": "hf-massignac", "label": "🇫🇷 Massignac · Charente", "url": "http://f1jeksdr1.ddns.net:8073/"},
 {"id": "hf-pradiers", "label": "🇫🇷 Pradiers · Cantal", "url": "http://f4joy.ddns.net:8073/"},
 {"id": "hf-sulniac", "label": "🇫🇷 Sulniac · Morbihan", "url": "http://kiwisdr56.ddns.net:8073/"},
 {"id": "hf-tremolat", "label": "🇫🇷 Trémolat · Dordogne", "url": "http://sdr.autreradioautreculture.com:8073/"},
 {"id": "hf-basse-autriche", "label": "🇦🇹 Basse-Autriche", "url": "http://oe3akb.ddns.net:8073/"},
 {"id": "hf-heppen", "label": "🇧🇪 Heppen", "url": "http://websdr.heppen.be:8073/"},
 {"id": "hf-heimiswil", "label": "🇨🇭 Heimiswil", "url": "http://hb9cwk.internet-box.ch:8073/"},
 {"id": "hf-kefikon", "label": "🇨🇭 Kefikon", "url": "http://fenuradio-kiwi2.ddns.net:8074/"},
 {"id": "hf-zielebach", "label": "🇨🇭 Zielebach", "url": "http://hb9rlm.ddns.net:8073/"},
 {"id": "hf-albstadt", "label": "🇩🇪 Albstadt", "url": "http://dg2sax.ddns.net:8074/"},
 {"id": "hf-frankenthal", "label": "🇩🇪 Frankenthal", "url": "http://db0fth.ddns.net:8073/"},
 {"id": "hf-haselunne", "label": "🇩🇪 Haselünne", "url": "http://hanshomepa0ehg.ddns.net:8073/"},
 {"id": "hf-hattingen", "label": "🇩🇪 Hattingen", "url": "https://kiwi.770net.de:8073/"},
 {"id": "hf-hoxter", "label": "🇩🇪 Höxter", "url": "http://bshx.de:8073/"},
 {"id": "hf-landau", "label": "🇩🇪 Landau", "url": "http://sdr.ztl.space:8073/"},
 {"id": "hf-seville", "label": "🇪🇸 Séville", "url": "http://ea8chc-kiwisdr.ddns.net:8070/"},
 {"id": "hf-elimaki", "label": "🇫🇮 Elimäki", "url": "http://oh5ae.dyndns.org:8073/"},
 {"id": "hf-muurame", "label": "🇫🇮 Muurame", "url": "http://oh6hps.ddns.net:8073/"},
 {"id": "hf-raisio", "label": "🇫🇮 Raisio", "url": "http://rhakiwi.ddns.net:8074/"},
 {"id": "hf-tampere", "label": "🇫🇮 Tampere", "url": "http://tredxk.no-ip.org:8075/"},
 {"id": "hf-chichester", "label": "🇬🇧 Chichester", "url": "http://g8ure.ddns.net:8073/"},
 {"id": "hf-cornouailles", "label": "🇬🇧 Cornouailles", "url": "http://kernow.hopto.org:8073/"},
 {"id": "hf-ross-on-wye", "label": "🇬🇧 Ross-on-Wye", "url": "http://gibsons.dyndns.org:8073/"},
 {"id": "hf-sud-ouest-anglais", "label": "🇬🇧 Sud-Ouest anglais", "url": "http://wessex.zapto.org:8073/"},
 {"id": "hf-silesie", "label": "🇵🇱 Silésie", "url": "http://okno.ddns.net:8073/"},
 {"id": "hf-haparanda", "label": "🇸🇪 Haparanda", "url": "http://sm2byc.ddns.net:8074/"},
 {"id": "hf-siknas", "label": "🇸🇪 Siknäs", "url": "http://kiwisdr.sk2hg.se:8073/"}
];
const KEY='superstar-mobile-v1', DEFAULT='http://22859.proxy.kiwisdr.com:8073/', DEFAULT_RELAY='https://superstar-sdr-relay.kalypso-message.workers.dev';
const $=id=>document.getElementById(id);
const format=hz=>(hz/1e6).toFixed(5);
const safeHz=hz=>Number.isFinite(hz)&&hz>=10000&&hz<=30000000;
let settings={hz:7150000,mode:'lsb',band:'40m',server:DEFAULT,relay:DEFAULT_RELAY,volume:70,squelch:-105,memories:[],scanSpeed:'normal',receiverId:'original',keepAwake:true};
try{const saved=JSON.parse(localStorage.getItem(KEY)||'{}');if(saved&&typeof saved==='object')settings={...settings,...saved}}catch(_){}
settings.keepAwake=settings.keepAwake!==false;
if(!safeHz(settings.hz))settings.hz=7150000;
if(!['am','lsb','usb','nbfm','nfm'].includes(settings.mode))settings.mode='lsb';
if(!SuperstarKiwi.parseServer(settings.server))settings.server=DEFAULT;
if(!settings.relay || !SuperstarKiwi.audioRelayUrl(settings.relay,1234))settings.relay=DEFAULT_RELAY;
const SCAN_STEPS=[100,250,500,1000,2000,2500];
if(!SCAN_STEPS.includes(settings.scanStepHz))settings.scanStepHz=1000;
if(!['normal','fast'].includes(settings.scanSpeed))settings.scanSpeed='normal';
if(!RECEIVERS.some(r=>r.id===settings.receiverId)){settings.receiverId='original';settings.server=DEFAULT;settings.relay=DEFAULT_RELAY;}
const BACKUP_KEY=KEY+'-favoris-v1';
function readFavorites(raw){
 const data=JSON.parse(raw);
 if(data?.format!=='superstar-favoris-1'||!Array.isArray(data.memories)||data.memories.length>120)throw Error();
 return data.memories.map(m=>{
  if(!safeHz(m?.hz)||!Number.isInteger(m.hz)||!['am','lsb','usb','nbfm','nfm'].includes(m.mode))throw Error();
  const url=SuperstarKiwi.parseServer(m.server||DEFAULT);
  if(!url||!['http:','https:'].includes(url.protocol)||url.username||url.password)throw Error();
  return {hz:m.hz,mode:m.mode,server:url.origin+'/'};
 });
}
function snapshot(){
 return JSON.stringify({format:'superstar-favoris-1',memories:settings.memories.map(({hz,mode,server})=>({hz,mode,server}))});
}
function backupMessage(text){$('backupStatus').textContent=text}
if(!Array.isArray(settings.memories))settings.memories=[];
if(!settings.memories.length){
 try{
  const backup=localStorage.getItem(BACKUP_KEY);
  if(backup)settings.memories=readFavorites(backup);
 }catch{}
}
settings.memories=settings.memories.filter(m=>safeHz(m?.hz)&&['am','lsb','usb','nbfm','nfm'].includes(m.mode)).slice(0,120);
let cwReader=null,cwKey='',cwSession=-1;
function cwChannel(){return [settings.receiverId,settings.hz,settings.mode].join('/')}
function clearMorse(){
 cwReader=null;cwKey='';
 $('cwText').textContent='';
 $('cwSource').textContent='Source inconnue';
 $('cwInfo').textContent='Lancer l’écoute sur une fréquence fixe';
}
function readMorse(samples,rate,hz,mode){
 if($('appRoot').dataset.page!=='morse'||hz!==settings.hz||mode!==settings.mode)return;
 if(!cwReader||cwSession!==radio.generation||cwReader.rate!==rate){
  clearMorse();cwKey=cwChannel();cwSession=radio.generation;
  cwReader=new MorseReader(rate);
 }
 cwReader.push(samples);
 const box=$('cwText');
 if(box.textContent!==cwReader.text){
  const follow=box.scrollHeight-box.scrollTop<=box.clientHeight+10;
  box.textContent=cwReader.text;
  if(follow)box.scrollTop=box.scrollHeight;
 }
 const source=cwReader.source(hz,mode);
 if($('cwSource').textContent!==source)$('cwSource').textContent=source;
 const info=cwReader.tone?'Tonalité ≈ '+cwReader.tone+' Hz':'Recherche de tonalité…';
 if($('cwInfo').textContent!==info)$('cwInfo').textContent=info;
}
$('cwClear').addEventListener('click',clearMorse);
const radio=new SuperstarKiwi.KiwiAudio({morse:readMorse,state:onRadioState,meter:onMeter,tuned:()=>{syncDisplay();},});
let lastDb=-100;let radioConnected=false;let scan=null;let liveMode='offline';let manualEditing=false;
function status(s){$('status').textContent=s}
function connection(s,bad=false,ok=false){$('connection').textContent=s;$('connection').classList.toggle('bad',bad);$('connection').classList.toggle('ok',ok)}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(settings));return true}catch(_){status('Attention : sauvegarde locale indisponible')}}
function syncDisplay(){
 if(cwKey&&cwKey!==cwChannel())clearMorse();
 $('frequency').textContent=format(settings.hz);$('modeLabel').textContent=settings.mode.toUpperCase();
 $('mode').value=settings.mode==='nfm'?'nbfm':settings.mode;
 if(!manualEditing)$('manualFrequency').value=format(settings.hz).replace('.',',');
 $('displayState').textContent=liveMode==='audio'?'ÉCOUTE':liveMode==='socket'?'EN ATTENTE':'PRÉRÉGLAGE';
 for(const btn of $('bands').children)btn.classList.toggle('active',btn.dataset.band===settings.band);
 persist();updateScanPanel(scan?(scan.state==='running'?'BALAYAGE':scan.state==='listening'?'ÉCOUTE':'PAUSE'):'PRÊT')
}
function scanStop(message='Scan arrêté'){if(scan){clearTimeout(scan.timer);scan=null};for(const id of ['pauseScan','resumeScan','stopScan'])$(id).disabled=true;status(message);$('scanInfo').textContent='';updateScanPanel('ARRÊTÉ')}
function updateScanPanel(state){if($('scanFrequency'))$('scanFrequency').textContent=format(settings.hz)+' MHz · '+settings.mode.toUpperCase();if($('scanState'))$('scanState').textContent=state}
function scanReady(){return radioConnected&&radio.audioStarted&&radio.ws?.readyState===WebSocket.OPEN}
function pauseScan(message='Balayage en pause'){
 if(!scan||!['running','listening'].includes(scan.state))return false;
 clearTimeout(scan.timer);scan.timer=null;scan.state='paused';
 $('pauseScan').disabled=true;$('resumeScan').disabled=!scanReady();
 status(message);updateScanPanel('PAUSE MANUELLE');return true;
}
function resumeScan(){
 if(!scan||!['paused','listening'].includes(scan.state))return;
 if(!scanReady()){status('SCAN INDISPONIBLE : attendre les trames audio');return}
 scan.state='running';$('pauseScan').disabled=false;$('resumeScan').disabled=true;scanStep();
}
function tune(hz,band=null,fine=false){hz=Math.round(hz);if(!safeHz(hz)){status('Fréquence hors plage 0,01–30 MHz');return false}
 // Le clarifier conserve la liste et le prochain index du scan HF en pause.
 const keepHfScan=fine&&scan;
 if(keepHfScan)pauseScan('Réglage fin · balayage en pause');
 else if(scan)scanStop('Scan arrêté · écoute maintenue');
 if(radioConnected&&!radio.tune(hz,settings.mode)){status('Impossible d’envoyer l’accord au récepteur');return false}
 settings.hz=hz;settings.band=band;syncDisplay();
 status(`${radioConnected?'Accord envoyé':'Accord préparé'} : ${format(hz)} MHz ${settings.mode.toUpperCase()}${keepHfScan?' · scan en pause, reprise disponible':''}`);return true}
function changeMode(mode){if(!['am','lsb','usb','nbfm'].includes(mode))return;const prev=settings.mode;settings.mode=mode;if(radioConnected&&!radio.tune(settings.hz,mode)){settings.mode=prev;status('Commande de modulation refusée');return}syncDisplay();status(`Modulation ${mode.toUpperCase()} ${radioConnected?'commandée':'préparée'}`)}
function onRadioState(state,detail){liveMode=state;radioConnected=state==='audio'||state==='waiting'||state==='socket';if(state==='audio'){connection('AUDIO DIRECT · RÉCEPTION DE TRAMES',false,true);$('disconnect').disabled=false;status(detail)}else if(state==='connecting'||state==='socket'||state==='waiting'){connection('CONNEXION KIWI · '+detail,false,false);$('disconnect').disabled=false;status(detail)}else if(state==='error'||state==='closed'){connection('AUDIO INDISPONIBLE · '+detail,true,false);radioConnected=false;$('connect').disabled=false;$('disconnect').disabled=true;scanStop('Scan arrêté : aucune réception audio confirmée')}else{connection('HORS LIGNE · '+detail);radioConnected=false;$('disconnect').disabled=true;$('connect').disabled=false;scanStop('Scan arrêté')}
 syncDisplay();if(state==='audio')$('connect').disabled=false;
 if(scan?.state==='paused')$('resumeScan').disabled=!scanReady()}
function onMeter({smeter,level,frames,rate}){
 lastDb=level;
 $('frames').textContent=`${frames} trame${frames>1?'s':''} audio`;
 $('audioRate').textContent=`${Math.round(rate)} Hz`;
 $('signal').textContent=`${Math.round(smeter)} dBm`;
 const bar=Math.max(0,Math.min(9,Math.round((smeter+121)/6)));
 $('smeter').textContent=`S ${bar}`;
 $('meterInfo').textContent=`${Math.round(smeter)} dBm · RADIO`;
 if(!scan||frames<=scan.lastFrames)return;
 const now=Date.now(),s=scan;
 s.lastFrames=frames;
 if(!Number.isFinite(smeter))return;
 handleScanMeter(s,smeter,now);
}
// Après l'accord, ignorer les trames encore en transit. Le niveau bas des
// mesures suivantes sert de référence même avec le squelch ouvert.
function scanActivity(s,db,now){
 if(now-s.startAt<300)return false;
 s.noiseSamples.push(db);
 if(s.noiseSamples.length<6)return false;
 const sorted=s.noiseSamples.slice().sort((a,b)=>a-b);
 s.noise=sorted[Math.floor(sorted.length*0.2)];
 const threshold=Math.max(settings.squelch,s.noise+6);
 if(db<threshold){
  s.hitSince=0;s.hits=0;
  return false;
 }
 if(!s.hitSince||now-s.lastHit>180){s.hitSince=now;s.hits=0}
 s.lastHit=now;
 s.hits++;
 return s.hits>=5&&now-s.hitSince>=260;
}
function handleScanMeter(s,smeter,now){
 if(s.state==='running'){
  if(!scanActivity(s,smeter,now))return;
  s.state='listening';clearTimeout(s.timer);s.timer=null;
  s.lastActivity=now;s.listenStart=now;
  $('resumeScan').disabled=false;$('pauseScan').disabled=true;
  status('Activité radio sur '+format(settings.hz)+' MHz · écoute en cours');
  $('scanInfo').textContent='Signal '+Math.round(smeter)+' dBm · reprise après 5 s sans activité (maximum 90 s)';
  updateScanPanel('ÉCOUTE · SIGNAL');
 }else if(s.state==='listening'){
  // Hystérésis sur le bruit, jamais sous le seuil choisi par l'utilisateur.
  if(smeter>=Math.max(settings.squelch,s.noise+4))s.lastActivity=now;
  if(now-s.lastActivity>=5000||now-s.listenStart>=90000)resumeScan();
 }
}

for(const b of BANDS){const button=document.createElement('button');button.textContent=b.label;button.dataset.band=b.id;button.onclick=()=>{changeMode(b.mode);tune(b.hz,b.id)};$('bands').append(button)}
$('mode').onchange=()=>changeMode($('mode').value);
const manualSteps=[10,...SCAN_STEPS];
const manualStep=$('manualStepHz');
function stepText(hz){
 return hz<1000?hz+' Hz':String(hz/1000).replace('.',',')+' kHz';
}
for(const hz of manualSteps){
 const option=document.createElement('option');
 option.value=String(hz);option.textContent=stepText(hz);manualStep.append(option);
}
if(!manualSteps.includes(settings.manualStepHz))settings.manualStepHz=1000;
manualStep.value=String(settings.manualStepHz);
manualStep.onchange=()=>{
 const hz=Number(manualStep.value);
 if(!manualSteps.includes(hz))return;
 settings.manualStepHz=hz;
 persist();
};
function stepManual(direction){
 const hz=settings.hz+direction*settings.manualStepHz;
 const band=BANDS.find(b=>hz>=b.start&&hz<=b.end);
 tune(hz,band?.id||settings.band,true);
}
$('manualDown').onclick=()=>stepManual(-1);
$('manualUp').onclick=()=>stepManual(1);
for(const button of document.querySelectorAll('.tuning [data-step]'))button.onclick=()=>tune(settings.hz+Number(button.dataset.step));
$('manualFrequency').addEventListener('focus',()=>{manualEditing=true});
$('manualFrequency').addEventListener('blur',()=>{manualEditing=false});
$('apply').onclick=()=>{manualEditing=false;tune(Number($('manualFrequency').value.replace(',','.'))*1e6)};
const filterChoice=$('audioFilter');
filterChoice.value=radio.filter?.setMode(settings.audioFilter)||'off';
filterChoice.onchange=()=>{
 settings.audioFilter=radio.filter.setMode(filterChoice.value);
 persist();
};
$('volume').value=settings.volume;$('volumeValue').textContent=settings.volume+' %';
$('volume').oninput=()=>{settings.volume=Number($('volume').value);radio.setVolume(settings.volume/100);$('volumeValue').textContent=settings.volume+' %';persist()};
if(!Number.isFinite(settings.squelch)||settings.squelch<-125||settings.squelch>-65)settings.squelch=-105;
const showSquelch=()=>{$('squelchValue').textContent=settings.squelch===-125?'OUVERT':settings.squelch+' dBm'};
$('squelch').value=settings.squelch;showSquelch();
$('squelch').oninput=()=>{settings.squelch=Number($('squelch').value);radio.setSquelch(settings.squelch);if(scan){scan.hitSince=0;scan.hits=0}showSquelch();persist()};
radio.setVolume(settings.volume/100);radio.setSquelch(settings.squelch);
$('relay').value=settings.relay||'';
radio.setRelay(settings.relay||'');
function saveRelay(){
 const value=$('relay').value.trim();
 if(value&&!SuperstarKiwi.audioRelayUrl(value,1234)){
  $('relayStatus').textContent='Adresse invalide : HTTPS requis';return false;
 }
 settings.relay=value;radio.setRelay(value);persist();return true;
}
$('relay').addEventListener('change',saveRelay);
$('relay').addEventListener('input',()=>{$('relayStatus').textContent='Adresse modifiée : cliquez sur VÉRIFIER LE RELAIS';});
async function checkRelay(){
 const button=$('diag'), display=$('relayStatus');
 if(!saveRelay())return;
 const value=settings.relay;
 if(!value){display.textContent='Aucun relais renseigné';return;}
 button.disabled=true;button.textContent='VÉRIFICATION EN COURS…';
 display.textContent='Connexion au relais Cloudflare en cours…';
 const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),10000);
 try{
  const url=new URL('/health',value.endsWith('/')?value:value+'/');
  const response=await fetch(url.href,{cache:'no-store',signal:controller.signal});
  const data=await response.json();
  display.textContent=response.ok&&data.service==='superstar-kiwi-relay'
   ?'Relais Cloudflare accessible ✓ — flux audio KiwiSDR non encore vérifié'
   :`Réponse inattendue du relais (HTTP ${response.status})`;
 }catch(error){display.textContent='Échec du test : '+(error.name==='AbortError'?'délai de 10 secondes dépassé':error.message);}
 finally{clearTimeout(timeout);button.disabled=false;button.textContent='VÉRIFIER LE RELAIS';}
}
$('diag').addEventListener('click',checkRelay);
$('server').value=settings.server;$('server').onchange=()=>{if(SuperstarKiwi.parseServer($('server').value)){settings.server=$('server').value.trim();persist()}else status('Adresse serveur invalide')};
const rxSelect=$('receiverSelect');
const countries={'🇫🇷':'France','🇧🇪':'Belgique','🇨🇭':'Suisse','🇩🇪':'Allemagne','🇬🇧':'Royaume-Uni','🇫🇮':'Finlande','🇪🇸':'Espagne','🇸🇪':'Suède','🇦🇹':'Autriche','🇵🇱':'Pologne'};
const quickRx=$('hfReceiver');
for(const select of [rxSelect,quickRx])for(const [flag,country] of Object.entries(countries)){
 const items=RECEIVERS.filter(r=>r.label.startsWith(flag));
 if(!items.length)continue;
 const group=document.createElement('optgroup');
 group.label=country+' ('+items.length+')';
 for(const item of items){
  const option=document.createElement('option');
  option.value=item.id;option.textContent=item.label;group.append(option);
 }
 select.append(group);
}
function relayForReceiver(id){
 if(id==='original')return DEFAULT_RELAY;
 if(id==='paris')return DEFAULT_RELAY+'/rx/paris';
 return HF_RELAY+'/rx/'+id;
}
function chooseReceiver(id){const item=RECEIVERS.find(r=>r.id===id);if(!item)return;
 if(radioConnected||radio.ws||liveMode==='connecting'){radio.disconnect();scanStop('Changement de récepteur : relancez ÉCOUTER')}
 rxSelect.value=quickRx.value=id;
 settings.receiverId=id;settings.server=item.url;settings.relay=relayForReceiver(id);
 $('server').value=settings.server;$('relay').value=settings.relay;radio.setRelay(settings.relay);persist();
 $('receiverNote').textContent='Fréquence et mode conservés. Appuie sur ÉCOUTER pour comparer.';
 status('Récepteur choisi · appuie sur ÉCOUTER');}
rxSelect.value=quickRx.value=settings.receiverId;
quickRx.onchange=()=>chooseReceiver(quickRx.value);
rxSelect.onchange=()=>chooseReceiver(rxSelect.value);
if(settings.receiverId!=='original')chooseReceiver(settings.receiverId);
$('scanSpeed').value=settings.scanSpeed;
$('scanSpeed').onchange=()=>{settings.scanSpeed=$('scanSpeed').value;persist();status('Scan : '+(settings.scanSpeed==='fast'?'RAPIDE ×1,5':'NORMAL'))};
$('connect').onclick=async()=>{if(!saveRelay())return;const server=SuperstarKiwi.parseServer($('server').value);if(!server){status('Adresse KiwiSDR invalide');return}settings.server=server.href;radio.setRelay(settings.relay||'');persist();
 if(scan?.state==='paused'&&scan.source==='favorite'){$('resumeScan').disabled=true;status('Connexion · reprise depuis le favori après réception audio')}
 else scanStop('Préparation du moteur audio');
 $('connect').disabled=true;try{await radio.connect(settings.server,settings.hz,settings.mode)}catch(e){status('Erreur moteur audio : '+(e.message||String(e)));$('connect').disabled=false}};
$('disconnect').onclick=()=>{radio.disconnect();scanStop('Arrêt manuel');};
function range(start,end,step,mode,name){const out=[];for(let hz=start;hz<=end;hz+=step)out.push({hz,mode,name});return out}
const profiles={fr:['40m','80m','20m'],qso:['80m','17m','12m']};
function scanList(name,bandId=settings.band){
 const bands=profiles[name]||[bandId];
 return bands.flatMap(id=>{
  const b=BANDS.find(b=>b.id===id)||BANDS[1];
  return range(b.start,b.end,settings.scanStepHz,b.mode,b.label);
 });
}
function nextIndex(list,bandLabel,hz){
 let index=0;
 for(let i=0;i<list.length;i++)if(list[i].name===bandLabel&&list[i].hz<=hz)index=i+1;
 return index%list.length;
}
const stepSelect=$('scanStepHz');
function showStep(){
 stepSelect.value=String(settings.scanStepHz);
 $('stepLabel').textContent='PAS '+stepText(settings.scanStepHz);
}
stepSelect.onchange=()=>{
 const step=Number(stepSelect.value);
 if(!SCAN_STEPS.includes(step)||step===settings.scanStepHz)return;
 settings.scanStepHz=step;
 if(scan){
  // Conserver la station en cours et changer la grille au prochain accord.
  const current=scan.list[(scan.index+scan.list.length-1)%scan.list.length];
  const band=BANDS.find(b=>b.label===current.name);
  scan.list=scanList(scan.name,band.id);
  scan.index=nextIndex(scan.list,band.label,settings.hz);
 }
 showStep();
 persist();
};
showStep();
function scanDuration(name){return Math.round(2400/(settings.scanSpeed==='fast'?1.5:1));}
function makeHfScan(name,list,index=0,state='running',source='scan'){
 return {name,list,index,timer:null,state,source,lastFrames:radio.audioFrames,startAt:Date.now(),hits:0,lastActivity:0,listenStart:0,noiseSamples:[],lastHit:0,hitSince:0};
}
function startScan(name){if(!scanReady()){status('SCAN INDISPONIBLE : attendre de vraies trames audio KiwiSDR');return}
 // Le même profil reprend un scan en pause, un autre profil démarre un nouveau scan.
 if(scan&&scan.name===name&&scan.state==='paused'){resumeScan();return}
 scanStop('Nouveau balayage');const list=scanList(name);
 scan=makeHfScan(name,list);$('stopScan').disabled=false;$('pauseScan').disabled=false;$('resumeScan').disabled=true;scanStep()}
function scanStep(){if(!scan||scan.state!=='running')return;const s=scan;const next=s.list[s.index%s.list.length];s.index=s.index%s.list.length+1;
 if(!radio.tune(next.hz,next.mode)){scanStop('Scan stoppé : accord refusé');return}
 settings.hz=next.hz;settings.mode=next.mode;settings.band=BANDS.find(b=>next.hz>=b.start&&next.hz<=b.end)?.id||null;syncDisplay();s.hits=0;s.lastHit=0;s.noiseSamples=[];s.hitSince=0;s.startAt=Date.now();s.lastFrames=radio.audioFrames;status(`SCAN ${s.name.toUpperCase()} · ${format(next.hz)} MHz ${next.mode.toUpperCase()}`);$('scanInfo').textContent=`Recherche d’activité : ${next.name} · ${s.index}/${s.list.length} positions`;updateScanPanel('BALAYAGE');s.timer=setTimeout(scanStep,scanDuration(s.name))}
$('scanFR').onclick=()=>startScan('fr');$('scanQSO').onclick=()=>startScan('qso');$('scanBand').onclick=()=>startScan('band');
$('pauseScan').onclick=()=>pauseScan();
$('resumeScan').onclick=resumeScan;
$('stopScan').onclick=()=>scanStop();
// Un favori HF est une position de reprise, même sans scan préalable.
function recallMemory(mem){
 const previous=scan;
 const band=BANDS.find(b=>mem.hz>=b.start&&mem.hz<=b.end);
 // Un rappel règle la fréquence sur le récepteur actuellement sélectionné.
 const previousMode=settings.mode;
 settings.mode=mem.mode==='nfm'?'nbfm':mem.mode;
 // Un seul accord : évite de changer le mode sur l'ancienne fréquence.
 if(!tune(mem.hz,band?.id||null)){settings.mode=previousMode;syncDisplay();return}
 if(!band){status('Mémoire rappelée : '+format(mem.hz)+' MHz · hors plage des scans HF');return}
 // Conserver le profil FR/QSO s'il couvre cette bande; sinon, reprendre la bande du favori.
 const keepProfile=previous&&['fr','qso'].includes(previous.name)&&previous.list.some(p=>p.name===band.label);
 const name=keepProfile?previous.name:'band';
 const list=keepProfile?previous.list:scanList(name,band.id);
 const index=nextIndex(list,band.label,mem.hz);
 scan=makeHfScan(name,list,index,'paused','favorite');
 $('pauseScan').disabled=true;$('stopScan').disabled=false;$('resumeScan').disabled=!scanReady();
 syncDisplay();
 status('Mémoire rappelée : '+format(mem.hz)+' MHz · '+(scanReady()?'REPRENDRE disponible dans HF':'Écoutez pour activer la reprise HF'));
}
function renderMemories(){const parent=$('memoryList');parent.replaceChildren();if(settings.memories.length===0){const p=document.createElement('p');p.className='subtle';p.textContent='Aucune mémoire enregistrée.';parent.appendChild(p);return}
 settings.memories.forEach((mem,index)=>{const row=document.createElement('div');row.className='memory';const body=document.createElement('div');body.className='memText';const strong=document.createElement('strong');strong.textContent=`${format(mem.hz)} MHz · ${mem.mode.toUpperCase()}`;const small=document.createElement('small');small.textContent=mem.server||'';body.append(strong,small);const recall=document.createElement('button');recall.textContent='RAPPEL';recall.onclick=()=>{recallMemory(mem);$('memoryDrawer').open=false};const del=document.createElement('button');del.textContent='×';del.setAttribute('aria-label','Supprimer cette mémoire');del.onclick=()=>{saveList(settings.memories.filter((_,i)=>i!==index))};row.append(body,recall,del);parent.append(row)})}
// Le tiroir des favoris reste sur HF : ouverture = fréquence stable pour mémoriser.
$('memoryDrawer').addEventListener('toggle',()=>{if($('memoryDrawer').open&&scan)pauseScan('Mémoires · balayage en pause')});
function saveList(next){
 const previous=settings.memories;
 settings.memories=next;
 if(!persist()){
  settings.memories=previous;
  backupMessage('Enregistrement impossible. Vérifie le stockage de l’iPhone.');
  return false;
 }
 try{localStorage.setItem(BACKUP_KEY,snapshot());backupMessage('Copie locale à jour.')}
 catch{backupMessage('Favoris enregistrés, copie locale supplémentaire impossible.')}
 renderMemories();
 return true;
}
function downloadFavorites(){
 if(!settings.memories.length)return;
 try{
  const file=new Blob([snapshot()],{type:'application/json'});
  const link=document.createElement('a');
  link.href=URL.createObjectURL(file);
  link.download='SUPERSTAR-favoris-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json';
  document.body.appendChild(link);
  link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),60000);
  backupMessage('Téléchargement demandé. Vérifie le fichier dans Fichiers.');
 }catch{backupMessage('Fichier non créé. Réessaie avec Exporter.')}
}
function sameFavorite(a,b){return a.hz===b.hz&&a.mode===b.mode&&a.server===b.server}
$('restoreFavorites').onclick=()=>$('importFavorites').click();
$('exportFavorites').onclick=downloadFavorites;
$('importFavorites').onchange=async e=>{
 const input=e.target,file=input.files[0];
 if(!file)return;
 input.value='';
 try{
  if(file.size>512000)throw Error();
  const list=readFavorites(await file.text());
  const merged=settings.memories.slice();
  for(const m of list)if(!merged.some(x=>sameFavorite(x,m)))merged.push(m);
  if(merged.length>120)return backupMessage('Limite de 120 favoris dépassée. Aucun changement.');
  const count=merged.length-settings.memories.length;
  if(!count)return backupMessage('Aucun nouveau favori.');
  if(saveList(merged))backupMessage('Favoris ajoutés : '+count+'.');
 }catch{backupMessage('Fichier de favoris invalide. Aucun changement.')}
};
$('save').onclick=()=>{
 const parsed=SuperstarKiwi.parseServer($('server').value);
 if(!parsed)return status('Adresse du KiwiSDR invalide');
 const m={hz:settings.hz,mode:settings.mode,server:parsed.origin+'/'};
 if(settings.memories.some(x=>sameFavorite(x,m)))return backupMessage('Cette fréquence est déjà en mémoire.');
 if(settings.memories.length>=120)return backupMessage('120 favoris enregistrés. Libère une place avant l’ajout.');
 if(saveList([m,...settings.memories])){
  status('Fréquence mémorisée');
  downloadFavorites();
 }
};
window.addEventListener('pagehide',()=>radio.disconnect(false));
syncDisplay();renderMemories();connection('HORS LIGNE · appuyez sur ÉCOUTER ICI');


// V3.0 : navigation par panneaux. Les éléments d'origine conservent leurs IDs et leurs événements.
(function initPages(){
 const pages={morse:document.getElementById('page-morse'),hf:document.getElementById('page-hf'),tune:document.getElementById('page-tune'),settings:document.getElementById('page-settings')};
 const move=(selector,page)=>{const el=document.querySelector(selector);if(el&&pages[page])pages[page].appendChild(el)};
 move('#hfDrawer','hf');
 move('.fine','hf');
 move('#memoryDrawer','hf');
 move('.quick','tune');
 move('.drawer:has(#bands)','tune');
 move('.rxQuick','settings');
 move('.speedQuick','settings');
 move('#wakeSettings','settings');
 move('.drawer:has(#diag)','settings');
 // Scan HF directement visible, sans clic supplémentaire.
 const hf=document.getElementById('hfDrawer');if(hf){hf.open=true;hf.classList.add('flatDrawer');}
 const tabs=[...document.querySelectorAll('.pageTabs .tab')];
 function activate(page){
  if(!pages[page])return;
  $('appRoot').dataset.page=page;
  if(page!=='hf')$('memoryDrawer').open=false;
  // Accord doit laisser la fréquence stable, même si le signal disparaît
  // pendant le réglage. Reprendre reste une action volontaire dans HF.
  if(page==='morse'&&scan)pauseScan('Morse · balayage en pause');
  if(page!=='morse')cwReader=null;
  if(page==='tune'&&scan)pauseScan('Accord · balayage en pause, fréquence conservée');
  for(const [id,pane] of Object.entries(pages)){pane.hidden=id!==page;pane.classList.toggle('active',id===page)}
  for(const button of tabs){const selected=button.dataset.page===page;button.classList.toggle('active',selected);button.setAttribute('aria-selected',String(selected))}
  try{sessionStorage.setItem('superstar-page',page)}catch(_){}
  window.scrollTo({top:0,behavior:'instant'});
 }
 tabs.forEach(button=>button.addEventListener('click',()=>activate(button.dataset.page)));
 let initial='hf';try{initial=sessionStorage.getItem('superstar-page')||'hf'}catch(_){}
 activate(Object.hasOwn(pages,initial)?initial:'hf');
})();

// Fix restoration de position iOS : revenir au début lors du lancement.
try{if('scrollRestoration' in history)history.scrollRestoration='manual'}catch(_){}
function superstarResetScroll(){window.scrollTo(0,0);document.documentElement.scrollTop=0;document.body.scrollTop=0;}
superstarResetScroll();
window.addEventListener('pageshow',()=>{superstarResetScroll();requestAnimationFrame(superstarResetScroll)});

// V3.1.5 : maintien de l'écran actif uniquement lorsque Superstar est au premier plan.
(function initScreenWake(){
 const control=$('keepAwake'), note=$('wakeStatus');
 let lock=null, pending=false, generation=0, pageActive=true;
 const supported=()=>typeof navigator.wakeLock?.request==='function';
 const wanted=()=>settings.keepAwake&&pageActive&&document.visibilityState==='visible';
 function render(){
  note.textContent=!settings.keepAwake?'Verrouillage automatique normal'
   :!supported()?'Non pris en charge par ce navigateur'
   :!wanted()?'En pause · application en arrière-plan'
   :lock&&!lock.released?'Actif · écran maintenu allumé'
   :pending?'Activation…':'En attente · touchez l’écran pour réessayer';
 }
 async function acquire(){
  if(!wanted()||!supported()||pending||(lock&&!lock.released)){render();return}
  pending=true;const token=generation;render();
  try{
   const next=await navigator.wakeLock.request('screen');
   // Une demande retardée ne doit jamais maintenir l'écran en arrière-plan.
   if(token!==generation||!wanted()||next.released){
    if(!next.released)await next.release();
    return;
   }
   lock=next;
   next.addEventListener('release',()=>{
    if(lock===next){lock=null;render()}
   });
  }catch(_){/* iOS peut refuser ou retirer l'autorisation, notamment en économie d'énergie. */}
  finally{
   pending=false;render();
   // Si l'application est revenue au premier plan pendant l'ancienne demande, réessayer.
   if(token!==generation&&wanted())void acquire();
  }
 }
 function sync(){
  if(wanted()){void acquire();return}
  generation++;
  const previous=lock;lock=null;
  if(previous&&!previous.released)void previous.release().catch(()=>{});
  render();
 }
 control.value=settings.keepAwake?'on':'off';
 control.onchange=()=>{settings.keepAwake=control.value==='on';persist();sync()};
 document.addEventListener('visibilitychange',sync);
 // Un toucher permet de relancer une demande refusée sans minuterie ni lecture artificielle.
 document.addEventListener('click',sync);
 window.addEventListener('focus',sync);
 window.addEventListener('pageshow',()=>{pageActive=true;sync()});
 window.addEventListener('pagehide',()=>{pageActive=false;sync()});
 sync();
})();
