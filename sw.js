'use strict';
const CACHE='superstar-mobile-v330-internal';
const CORE=['./','./index.html','./app.js','./networks.js','./allband.js','./openwebrx.js','./public-listener.js','./language-ai.js','./language-worker.js','./kiwi-audio.js','./style.css','./manifest.webmanifest','./superstar360-silver.png',];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('superstar-mobile-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;event.respondWith(fetch(event.request).then(response=>{if(response.ok){const clone=response.clone();caches.open(CACHE).then(c=>c.put(event.request,clone))}return response}).catch(()=>caches.match(event.request))) });





