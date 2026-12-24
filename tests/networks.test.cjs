'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {test}=require('node:test');
const player=fs.readFileSync(path.join(__dirname,'../public-listener.js'),'utf8');
const src=fs.readFileSync(path.join(__dirname,'../networks.js'),'utf8');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const sw=fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8');
function app(saved, active=false){
 class E {
  constructor(){this.children=[];this.dataset={};this.events={};this.attributes={};this.value='';this.hidden=true;this.disabled=false;}
  append(...x){this.children.push(...x);}
  replaceChildren(...x){this.children=x;}
  setAttribute(k,v){this.attributes[k]=v;}
  addEventListener(k,v){this.events[k]=v;}
  click(){if(!this.disabled)this.events.click?.();}
 }
 const elements=new Map([...html.matchAll(/\bid="([^"]+)"/g)].map(([,id])=>[id,new E()]));
 const el=id=>elements.get(id);
 const cats=[...html.matchAll(/data-network-cat="([^"]+)"/g)].map(([,cat])=>{const e=new E();e.dataset.networkCat=cat;return e});
 const storage={getItem:()=>saved,setItem:(k,v)=>{saved=v}};
 const win=new E(); let stops=0, disconnects=0;
 const sandbox=vm.createContext({document:{getElementById:el,querySelectorAll:selector=>selector==='[data-network-cat]'?cats:[],createElement:()=>new E()},localStorage:storage,window:win,URL,setTimeout,clearTimeout,radio:{disconnect(){disconnects++}},radioConnected:active,liveMode:active?'audio':'offline',scan:active?{}:null,scanStop(){stops++}});
 vm.runInContext(player,sandbox);vm.runInContext(src,sandbox);
 return {el,cat:id=>cats.find(c=>c.dataset.networkCat===id).click(),getSaved:()=>saved,run:x=>vm.runInContext(x,sandbox),win,counts:()=>({stops,disconnects})}
}
test('nouvel onglet et cache versionnés sans modifier les quatre onglets existants',()=>{
 for(const page of ['hf','cb','networks','allband','tune','settings'])assert.match(html,new RegExp('data-page="'+page+'"'));
 assert.match(html,/networks.js\?v=321/);assert.match(sw,/networks.js/);assert.match(sw,/v321/);
});
test('les cinq familles ont des sources HTTPS et pas de CB ni de radiodiffuseurs publics',()=>{
 const a=app();const sources=a.run('NETWORKS');
 for(const cat of ['pmr','dmr','air','marine','web'])assert.ok(sources.some(s=>s.cat===cat));
 assert.ok(sources.every(s=>s.url.startsWith('https://')));
 assert.ok(!sources.some(s=>s.cat==='cb'||s.cat==='broadcast'));
});
test('choix initial et mémorisation indépendante des réglages HF',()=>{
 const a=app('unknown');assert.equal(a.el('networkName').textContent,'Studio 104');
 a.cat('dmr');assert.equal(a.el('networkSource').children.length,3);assert.equal(a.getSaved(),'frdmr');
 a.el('networkNext').click();assert.equal(a.getSaved(),'dmr75');
 const b=app(a.getSaved());assert.equal(b.el('networkName').textContent,'DMR75');assert.equal(b.el('networkEmbed').disabled,true);
});
test('aucune ouverture Safari, sources non intégrées désactivées',()=>{
 const a=app(null,true);a.cat('web');
 a.el('networkSource').value='zello';a.el('networkSource').events.change();
 assert.equal(a.el('networkEmbed').disabled,true);assert.match(a.el('networkHint').textContent,/Non intégré/);
 assert.equal(a.el('networkOpen'),undefined);assert.equal(a.el('networkExternal'),undefined);
 assert.deepEqual(a.counts(),{stops:0,disconnects:0});
});
test('lecteur intégré facultatif et fermeture arrête le cadre sans toucher à HF',()=>{
 const a=app(null);a.el('networkNext').click();
 a.el('networkEmbed').click();assert.equal(a.el('networkView').hidden,false);
 assert.equal(a.el('networkFrame').src,'https://pmr.websdrbordeaux.fr/');
 assert.deepEqual(a.counts(),{stops:0,disconnects:0});
 a.el('networkClose').click();assert.equal(a.el('networkView').hidden,true);assert.equal(a.el('networkFrame').src,'about:blank');
 a.el('networkEmbed').click();a.win.events.pagehide();assert.equal(a.el('networkFrame').src,'about:blank');
});
test('réception HF active : ouverture du lecteur refusée sans perdre le scan',()=>{
 const a=app(null,true);a.el('networkEmbed').click();assert.equal(a.el('networkView').hidden,true);
 assert.match(a.el('networkHint').textContent,/Arrêtez/);assert.deepEqual(a.counts(),{stops:0,disconnects:0});
});
test('pas de fausse écoute marine ou fausse détection francophone',()=>{
 const a=app();a.cat('marine');assert.match(a.el('networkDescription').textContent,/Aucun flux de conversations/);
 a.cat('air');assert.match(a.el('networkDescription').textContent,/audio non vérifié/);
 assert.equal(a.el('networkEmbed').disabled,true);
});
