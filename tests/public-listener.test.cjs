'use strict';
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const {test}=require('node:test');
require('../public-listener.js');
const {PublicListener,modeFor}=globalThis.SuperstarPublicListener;
const direct={id:'ara',audio:'https://ara.pulsraider.com/svx-audio/live.mp3'};
const embedded={id:'a',url:'https://example.test/',embed:true};
function harness(busy=false){
 const statuses=[],frames=[];
 const a={events:{},playCalls:0,pauseCalls:0,addEventListener(n,f){this.events[n]=f},play(){this.playCalls++;return Promise.resolve()},pause(){this.pauseCalls++},removeAttribute(n){delete this[n]},load(){this.loaded=true}};
 const p=new PublicListener({makeAudio:()=>a,onStatus:s=>statuses.push(s),onFrame:s=>frames.push(s),closeFrame:()=>frames.push(null),isRadioBusy:()=>busy});
 return {p,a,statuses,frames};
}
test('aucun audio automatique, lecture directe et fermeture réelle du flux',()=>{
 const {p,a,statuses}=harness();p.setSource(direct);
 assert.equal(a.src,undefined);p.start();
 assert.equal(a.src,direct.audio);assert.equal(a.playCalls,1);assert.match(statuses.at(-1).text,/Connexion/);
 a.events.playing();assert.match(statuses.at(-1).text,/FLUX AUDIO EN COURS/);
 p.stop();assert.equal(a.src,undefined);assert.equal(a.pauseCalls,1);assert.equal(a.loaded,true);assert.equal(p.active,false);
});
test('échec du flux : arrêt et aucun lien externe de secours',()=>{
 const {p,a,statuses}=harness();p.setSource(direct);p.start();a.events.error();
 assert.equal(p.active,false);assert.equal(a.src,undefined);assert.match(statuses.at(-1).text,/indisponible/);
});
test('ancien événement de lecture ignoré après changement de source',()=>{
 const {p,a,statuses}=harness();p.setSource(direct);p.start();const stale=a.events.playing;
 p.setSource(embedded);stale();assert.match(statuses.at(-1).text,/Lecteur intégré/);
});
test('aucune lecture concurrente avec HF/CB',()=>{
 const {p,a,statuses}=harness(true);p.setSource(direct);p.start();assert.equal(a.playCalls,0);assert.match(statuses.at(-1).text,/Arrêtez/);
});
test('uniquement flux et cadres HTTPS, pas de contournement de sécurité',()=>{
 assert.equal(modeFor({audio:'http://example.test/stream.mp3'}),'unsupported');
 assert.equal(modeFor({url:'http://example.test/',embed:true}),'unsupported');
 assert.equal(modeFor({url:'https://example.test/',embed:false}),'unsupported');
 assert.equal(modeFor(direct),'audio');assert.equal(modeFor(embedded),'frame');
});
test('les nouvelles pages ne proposent plus de liens Web externes et les cadres n’ouvrent pas de fenêtre',()=>{
 const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
 for(const id of ['page-networks','page-allband']){
  const content=html.slice(html.indexOf('id="'+id+'"'),html.indexOf('<section class="page" id=',html.indexOf('id="'+id+'"')+1));
  assert.doesNotMatch(content,/<a\b|target="_blank"/);
 }
 for(const id of ['networkFrame','abFrame']){
  const tag=html.match(new RegExp('<iframe id="'+id+'"[^>]*>'))?.[0];
  assert.ok(tag);assert.doesNotMatch(tag,/allow-popups|allow-top-navigation/);
 }
});
