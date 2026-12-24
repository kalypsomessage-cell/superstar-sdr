'use strict';
// Catalogue local original : liens de sites publiés pour l'écoute radioamateur.
// Les sources compatibles sont ouvertes exclusivement dans Superstar.
// Aucun flux externe n'est capté, analysé ou enregistré par ce module.
const ALLBAND_RECEIVERS=Object.freeze([
 {id:'ara',name:'ARA · F1SYH Miribel',type:'Audio direct',bands:['uhf'],meta:'433,525 MHz · réseau radioamateur',desc:'Flux MP3 public du point d’accès F1SYH, publié pour l’écoute. Aucun navigateur externe.',audio:'https://ara.pulsraider.com/svx-audio/live.mp3',source:'https://www.f1syh.ampr.org/ara.php'},
 {id:'aigoual',name:'Mont Aigoual · France',type:'OpenWebRX',bands:['vhf','uhf'],meta:'144 / 432 MHz · 2 m et 70 cm',desc:'Récepteur radioamateur du Mont Aigoual. Sélectionnez un profil amateur dans le lecteur.',url:'https://sdraigoual.asso-adna.fr/',embed:true,source:'https://www.f5nih.fr/ecouter-les-radioamateurs/'},
 {id:'matras',name:'Côtes de Matras · Allier',type:'OpenWebRX',bands:['vhf','uhf'],meta:'50 / 144 / 432 MHz · 6 m, 2 m, 70 cm',desc:'Récepteur des Côtes de Matras, à Noyant-d’Allier. Choisissez une bande amateur.',url:'https://cmwebsdr.com/',embed:true,source:'https://www.f5nih.fr/ecouter-les-radioamateurs/'},
 {id:'f8kcf',name:'F8KCF · Haute-Savoie',type:'WebSDR',bands:['vhf','uhf'],meta:'144 / 438 MHz · 2 m et 70 cm',desc:'Récepteur VHF/UHF de la MJC d’Annemasse. HTTP uniquement : intégration indisponible.',url:'http://sdr.f8kcf.net:8901/',source:'https://f8kcf.net/accueil/'},
 {id:'f5nkp',name:'F5NKP · région parisienne',type:'KiwiSDR',bands:['hf'],meta:'0–30 MHz · HF',desc:'Récepteur KiwiSDR public répertorié. Flux direct sécurisé non validé.',url:'http://f5nkp.freeboxos.fr:8073/',source:'https://www.receiverbook.de/?band=fr-mf&page=1'},
 {id:'qo100',name:'QO-100 · BATC / AMSAT-UK',type:'WebSDR',bands:['sat'],meta:'Satellite radioamateur · QO-100',desc:'Lecteur public du transpondeur amateur à bande étroite. Activité et langue non garanties.',url:'https://eshail.batc.org.uk/nb/',embed:true,source:'https://web.r-e-f.org/ecoutez-nous/'}
]);
(function initAllBand(){
 const el=id=>document.getElementById(id);
 if(!el('abBand'))return;
 const key='superstar-allband-v1';
 const listener=window.SuperstarPublicListener.mount({page:'allband',play:'abEmbed',stop:'abStop',status:'abStatus',view:'abView',title:'abViewTitle',frame:'abFrame',close:'abClose'});
 const band=el('abBand'),search=el('abSearch'),favOnly=el('abFavoritesOnly'),pick=el('abReceiver');
 const read=()=>{try{return JSON.parse(localStorage.getItem(key)||'{}')||{}}catch(_){return {}}};
 const saved=read();
 let favorites=new Set(Array.isArray(saved.favorites)?saved.favorites.filter(id=>ALLBAND_RECEIVERS.some(r=>r.id===id)):[]);
 let selected=ALLBAND_RECEIVERS.some(r=>r.id===saved.selected)?saved.selected:ALLBAND_RECEIVERS[0].id;
 const norm=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 function filtered(){
  const q=norm(search.value);
  return ALLBAND_RECEIVERS.filter(r=>(band.value==='all'||r.bands.includes(band.value))&&(!favOnly.checked||favorites.has(r.id))&&(!q||norm([r.name,r.type,r.meta,r.desc,...r.bands].join(' ')).includes(q)));
 }
 function persist(){try{localStorage.setItem(key,JSON.stringify({selected,favorites:[...favorites]}))}catch(_){}}
 function render(){
  const list=filtered();
  const r=list.find(r=>r.id===selected)||list[0];
  if(r)selected=r.id;
  pick.replaceChildren();
  for(const item of list){const opt=document.createElement('option');opt.value=item.id;opt.textContent=item.name;pick.append(opt)}
  pick.value=r?.id||'';pick.disabled=!r;
  el('abNext').disabled=list.length<2;
  el('abCount').textContent=list.length+' / '+ALLBAND_RECEIVERS.length;
  el('abName').textContent=r?.name||'Aucun récepteur correspondant';
  el('abMeta').textContent=r?r.type+' · '+r.meta:'Modifiez la recherche ou le filtre.';
  el('abDesc').textContent=r?.desc||'';
  const favorite=el('abFavorite');
  listener.setSource(r||null);
  favorite.disabled=!r;favorite.setAttribute('aria-pressed',String(!!r&&favorites.has(r.id)));
  favorite.textContent=r&&favorites.has(r.id)?'★ FAVORI':'☆ FAVORI';
  persist();
 }
 band.addEventListener('change',render);search.addEventListener('input',render);favOnly.addEventListener('change',render);
 pick.addEventListener('change',()=>{selected=pick.value;render()});
 el('abNext').addEventListener('click',()=>{const list=filtered();if(list.length){selected=list[(list.findIndex(r=>r.id===selected)+1)%list.length].id;render()}});
 el('abFavorite').addEventListener('click',()=>{if(!filtered().some(r=>r.id===selected))return;if(favorites.has(selected))favorites.delete(selected);else favorites.add(selected);render()});
 band.value='all';render();
})();
