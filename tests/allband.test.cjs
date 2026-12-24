'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const assert=require('node:assert/strict');
const {test}=require('node:test');
const player=fs.readFileSync(path.join(__dirname,'../public-listener.js'),'utf8');
const src=fs.readFileSync(path.join(__dirname,'../allband.js'),'utf8');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const app=fs.readFileSync(path.join(__dirname,'../app.js'),'utf8');
const sw=fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8');
function harness(stored={},connected=false){
 class E{
  constructor(){this.value='';this.checked=false;this.disabled=false;this.events={};this.attributes={};this.children=[];}
  addEventListener(type,fn){this.events[type]=fn}
  replaceChildren(...nodes){this.children=nodes}
  append(...nodes){this.children.push(...nodes)}
  setAttribute(k,v){this.attributes[k]=v}
  removeAttribute(k){delete this.attributes[k];if(k==='href')delete this.href}
  trigger(k){this.events[k]?.({preventDefault(){}})}
 }
 const elements=new Map([...html.matchAll(/\bid="([^"]+)"/g)].map(([,id])=>[id,new E()]));
 let storage={...stored},writes=[];
 let touched=0;
 const sandbox=vm.createContext({
  document:{getElementById:id=>elements.get(id),createElement:()=>new E(),querySelectorAll:()=>[]},
  localStorage:{getItem:k=>storage[k],setItem:(k,v)=>{writes.push(k);storage[k]=v}},
  window:new E(),URL,setTimeout,clearTimeout,radioConnected:connected,liveMode:connected?'audio':'offline',radio:{tune(){touched++},disconnect(){touched++}},scanStop(){touched++}
 });
 vm.runInContext(player,sandbox);vm.runInContext(src,sandbox);
 return {el:id=>elements.get(id),storage,writes,touched:()=>touched,run:x=>vm.runInContext(x,sandbox)};
}
test('nouveau panneau autonome, cache versionné, pages précédentes conservées',()=>{
 for(const page of ['hf','cb','networks','allband','tune','settings'])assert.match(html,new RegExp('data-page="'+page+'"'));
 assert.match(app,/allband:document.getElementById\('page-allband'\)/);
 assert.match(html,/allband.js\?v=321/);assert.match(sw,/allband.js/);assert.match(sw,/v321/);
});
test('catalogue documenté, avec HF, VHF, UHF et satellite',()=>{
 const h=harness(),receivers=h.run('ALLBAND_RECEIVERS');
 for(const b of ['hf','vhf','uhf','sat'])assert.ok(receivers.some(r=>r.bands.includes(b)));
 assert.ok(receivers.every(r=>/^https?:\/\//.test(r.audio||r.url)&&r.source.startsWith('https://')));
 assert.ok(receivers.every(r=>!r.bands.includes('cb')));
 assert.equal(h.el('abCount').textContent,receivers.length+' / '+receivers.length);
});
test('filtre de bande et recherche insensible aux accents',()=>{
 const h=harness();
 h.el('abBand').value='uhf';h.el('abBand').trigger('change');assert.ok(h.el('abReceiver').children.length>=2);
 h.el('abSearch').value='cotes de matras';h.el('abSearch').trigger('input');
 assert.equal(h.el('abName').textContent,'Côtes de Matras · Allier');assert.equal(h.el('abEmbed').disabled,false);
 assert.equal(h.el('abNext').disabled,true);
});
test('aucun résultat : ouverture et favori désactivés',()=>{
 const h=harness();h.el('abSearch').value='inconnu';h.el('abSearch').trigger('input');
 assert.equal(h.el('abOpen'),undefined);assert.equal(h.el('abEmbed').disabled,true);assert.equal(h.el('abFavorite').disabled,true);
});
test('favoris locaux indépendants, choix et reprise après réouverture',()=>{
 const h=harness({'superstar-mobile-v1':'ne pas modifier'});
 h.el('abFavorite').trigger('click');h.el('abNext').trigger('click');
 h.el('abFavoritesOnly').checked=true;h.el('abFavoritesOnly').trigger('change');
 assert.equal(h.el('abReceiver').children.length,1);assert.equal(h.el('abFavorite').attributes['aria-pressed'],'true');
 const h2=harness(h.storage);assert.equal(h2.el('abFavorite').attributes['aria-pressed'],'true');
 assert.equal(h2.storage['superstar-mobile-v1'],'ne pas modifier');assert.ok(h.writes.every(k=>k==='superstar-allband-v1'));
 assert.equal(h.el('abOpen'),undefined);assert.equal(h.touched(),0);
});

test('lecteur HTTPS séparé, ouverture et fermeture explicites uniquement',()=>{
 const h=harness();h.el('abNext').trigger('click');h.el('abEmbed').trigger('click');assert.equal(h.el('abView').hidden,false);assert.equal(h.el('abFrame').src,'https://sdraigoual.asso-adna.fr/');
 h.el('abClose').trigger('click');assert.equal(h.el('abView').hidden,true);assert.equal(h.el('abFrame').src,'about:blank');assert.equal(h.touched(),0);
 h.el('abBand').value='hf';h.el('abBand').trigger('change');assert.equal(h.el('abEmbed').disabled,true);
});
test('écoute HF/CB active : pas de deuxième lecteur intégré ni perte de fréquence',()=>{
 const h=harness({},true);h.el('abEmbed').trigger('click');assert.equal(h.el('abFrame').src,'about:blank');assert.equal(h.touched(),0);assert.match(h.el('abStatus').textContent,/Arrêtez/);
});
