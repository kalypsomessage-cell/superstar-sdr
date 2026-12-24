'use strict';
// Réseaux externes documentés : aucune URL de flux inventée, aucune collecte audio.
// Les liens pointent sur des pages publiques ou sur les instructions officielles
// d'accès aux salons. La disponibilité des conversations dépend des fournisseurs.
const NETWORKS = Object.freeze([
 {id:'studio104',cat:'pmr',name:'Studio 104',meta:'PMR • réseau francophone',description:'Tableau du réseau vocal. Consultez les connexions et le lecteur proposé par le réseau.',url:'https://studio104.radiopmr.fr/',embed:true},
 {id:'bordeaux',cat:'pmr',name:'PMR446 Bordeaux',meta:'PMR • SvxLink / Mumble',description:'Réseau vocal ouvert ; activité sur le tableau. Pour écouter ou participer, suivez les accès Mumble du fournisseur.',url:'https://pmr.websdrbordeaux.fr/',embed:true},
 {id:'alsace68',cat:'pmr',name:'Alsace 68 PMR',meta:'446.19375 MHz • canal 16',description:'Passerelle PMR reliée au Studio 104. Fiche du réseau et accès public ; réception radio selon le récepteur.',url:'https://cluster446.fr/repeteurs-details-200.html',embed:false},
 {id:'aigoual-pmr',cat:'pmr',name:'Mont Aigoual · SDR',meta:'446.00625–446.19375 MHz • NFM',description:'Récepteur à choisir sur la page OpenWebRX. Écoutez uniquement les échanges ouverts au public.',url:'https://sdraigoual.asso-adna.fr/',embed:true},
 {id:'frdmr',cat:'dmr',name:'France DMR · TG 900',meta:'Numérique • visiteurs en écoute',description:'Le réseau publie ses accès OpenWebRX et Mumble. Le TG est un salon numérique, pas une fréquence.',url:'https://www.france-dmr.fr/',embed:false},
 {id:'dmr75',cat:'dmr',name:'DMR75',meta:'446 MHz • réseau communautaire',description:'Tableau, salons et conditions d’accès. Une configuration ou un identifiant peut être nécessaire.',url:'https://dmr75.fr/',embed:false},
 {id:'dmr446',cat:'dmr',name:'Bordeaux · TG 446',meta:'DMR • tableau du réseau',description:'Consultez les transmissions du réseau numérique et ses instructions de connexion depuis le portail.',url:'https://dmr.websdrbordeaux.fr/',embed:true},
 {id:'montreal',cat:'air',name:'Montréal · LiveATC',meta:'Aviation • français / anglais',description:'Accès aux flux publiés par LiveATC pour Montréal. La disponibilité et la langue varient ; audio non vérifié.',url:'https://www.liveatc.net/search/?icao=CYUL',embed:false},
 {id:'montreal-web',cat:'air',name:'Montréal · piste en direct',meta:'Aviation • webcam et audio annoncé',description:'Accès au site référant une diffusion de la piste associée à LiveATC. Publication et audio selon la source.',url:'https://webcamlivestream.com/canada/quebec/montreal-airport-yul-canada/',embed:false},
 {id:'aigoual-air',cat:'air',name:'Mont Aigoual · aviation',meta:'118–137 MHz • AM',description:'Sélectionner le profil Aviation sur le récepteur. Uniquement les informations et flux dont l’écoute est autorisée.',url:'https://sdraigoual.asso-adna.fr/',embed:true},
 {id:'aigoual-mer',cat:'marine',name:'Mont Aigoual · marine',meta:'156–162 MHz • NFM',description:'Profil Marine du récepteur. Aucun flux de conversations maritimes francophones autorisé n’a encore été validé.',url:'https://sdraigoual.asso-adna.fr/',embed:true},
 {id:'naya',cat:'marine',name:'Monaco Radio · informations',meta:'VHF • bulletins météo (pas de QSO)',description:'Fréquences des informations maritimes diffusées au public. Option de découverte, pas une conversation.',url:'https://www.naya.mc/fr/detail-monaco-radio/monaco-radio/369-frequences-radio.cfm',embed:false},
 {id:'open104',cat:'web',name:'Open104',meta:'Salon francophone ouvert • SvxLink',description:'Salon vocal de la communauté RadioPMR. La page décrit la connexion, pas un lecteur audio autonome.',url:'https://studio104.radiopmr.fr/open',embed:false},
 {id:'mumble104',cat:'web',name:'Studio 104 · Mumble',meta:'Salon vocal • client Mumble',description:'Suivez le guide du réseau pour vous connecter depuis l’iPhone avec un pseudo.',url:'https://studio104.radiopmr.fr/mumble',embed:false},
 {id:'zello',cat:'web',name:'Belgique Écoute · Zello',meta:'Discussions francophones • application gratuite',description:'Canal social pour adultes. Zello est nécessaire ; respectez la présentation et la modération du salon.',url:'https://my.zello.com/belgiqueecoute',embed:false},
 {id:'zello-fr',cat:'web',name:'France Écoute · Zello',meta:'Radiocommunications • accès modéré',description:'Canal de discussion ; présentation et accord du modérateur requis. Aucun enregistrement ou transfert audio.',url:'https://belgiqueecoute.be/france-ecoute/',embed:false}
]);
(function initNetworks(){
 const byId=id=>document.getElementById(id);
 const cats=[...document.querySelectorAll('[data-network-cat]')];
 const source=byId('networkSource');
 const key='superstar-network-v1';
 const fallback='studio104';
 let saved;
 try{saved=localStorage.getItem(key)}catch(_){}
 let chosen=NETWORKS.find(s=>s.id===saved)||NETWORKS.find(s=>s.id===fallback);
 const list=()=>NETWORKS.filter(s=>s.cat===chosen.cat);
 function renderList(){
   source.replaceChildren();
   for(const s of list()){
     const option=document.createElement('option');
     option.value=s.id;option.textContent=s.name;source.append(option);
   }
   for(const b of cats)b.setAttribute('aria-pressed',String(b.dataset.networkCat===chosen.cat));
   renderSource();
 }
 function renderSource(){
   source.value=chosen.id;
   byId('networkName').textContent=chosen.name;
   byId('networkMeta').textContent=chosen.meta;
   byId('networkDescription').textContent=chosen.description;
   byId('networkCount').textContent=(list().findIndex(s=>s.id===chosen.id)+1)+' / '+list().length;
   byId('networkNext').disabled=list().length<2;
   byId('networkOpen').href=chosen.url;
   byId('networkExternal').href=chosen.url;
   byId('networkEmbed').disabled=!chosen.embed;
   byId('networkHint').textContent=chosen.embed?'Lecteur du fournisseur : intégration en essai, Safari en secours.':'Ouverture du fournisseur ou de son guide dans Safari. Audio non garanti.';
   try{localStorage.setItem(key,chosen.id)}catch(_){}
 }
 function stopLocal(){
   // Le lancement d'un autre lecteur est une action explicite :
   // éviter les deux flux concurrents tout en conservant la fréquence et les favoris.
   if(typeof radio!=='undefined'&&(radioConnected||liveMode==='connecting'))radio.disconnect();
   if(typeof scan!=='undefined'&&scan)scanStop('Autre réseau sélectionné · fréquence HF/CB conservée');
 }
 for(const b of cats)b.addEventListener('click',()=>{
   const next=NETWORKS.find(s=>s.cat===b.dataset.networkCat);
   if(next&&next.cat!==chosen.cat){chosen=next;renderList()}
 });
 source.addEventListener('change',()=>{
   const next=list().find(s=>s.id===source.value);
   if(next){chosen=next;renderSource()}
 });
 byId('networkNext').addEventListener('click',()=>{
   const sources=list();chosen=sources[(sources.findIndex(s=>s.id===chosen.id)+1)%sources.length];renderSource();
 });
 byId('networkOpen').addEventListener('click',stopLocal);
 byId('networkExternal').addEventListener('click',()=>{closeView();stopLocal()});
 function closeView(){byId('networkFrame').src='about:blank';byId('networkView').hidden=true;}
 byId('networkEmbed').addEventListener('click',()=>{
   if(!chosen.embed)return;
   stopLocal();
   byId('networkViewTitle').textContent=chosen.name;
   byId('networkFrame').src=chosen.url;byId('networkView').hidden=false;
 });
 byId('networkClose').addEventListener('click',closeView);
 window.addEventListener('pagehide',closeView);
 renderList();
})();
