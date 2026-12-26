'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');
const source = fs.readFileSync(path.join(__dirname, '../app.js'), 'utf8');
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');

function app({wakeLock, saved={}, visibility='visible'} = {}) {
  let now = 100000;
  let nextId = 0;
  const timers = new Map(), commands = [], elements = new Map();
  class Element {
    constructor() {
      this.children = []; this.dataset = {}; this.value = ''; this.disabled = false;
      this.textContent = ''; this.listeners = {}; this.classList = { toggle() {}, add() {} };
    }
    append(...items) { this.children.push(...items); }
    appendChild(item) { this.append(item); }
    replaceChildren(...items) { this.children = items; }
    addEventListener(event, callback) { this.listeners[event] = callback; }
    setAttribute() {}
    click() {
      if (!this.disabled) { this.onclick?.(); this.listeners.click?.(); }
    }
  }
  for (const [, id] of html.matchAll(/\bid="([^"]+)"/g)) elements.set(id, new Element());
  for (const [, id] of html.matchAll(/\bid="([^"]+)" disabled/g)) elements.get(id).disabled = true;
  const fine = [], coarse = [], tabs = [];
  for (const [, step] of html.matchAll(/data-step="([^"]+)"/g)) {
    const button = new Element(); button.dataset.step = step;
    (Math.abs(Number(step)) <= 100 ? fine : coarse).push(button);
  }
  for (const [, page] of html.matchAll(/data-page="([^"]+)"/g)) {
    const button = new Element(); button.dataset.page = page; tabs.push(button);
  }
  const events = () => {
    const listeners = new Map();
    return {
      addEventListener(type, cb) { if(!listeners.has(type))listeners.set(type,[]);listeners.get(type).push(cb); },
      emit(type) { for(const cb of listeners.get(type)||[])cb(); }
    };
  };
  const mappedSelectors = {'.fine':new Element(),'.quick':new Element(),'.drawer:has(#bands)':new Element(),'.rxQuick':new Element(),'.speedQuick':new Element(),'.drawer:has(#diag)':new Element()};
  const doc = {
    ...events(), visibilityState: visibility,
    getElementById: id => elements.get(id),
    createElement: () => new Element(),
    querySelector: selector => selector.startsWith('#')?elements.get(selector.slice(1)):mappedSelectors[selector]||null,
    querySelectorAll: selector => ({
      '[data-step]': [...fine, ...coarse],
      '.fine [data-step]': fine,
      '.tuning [data-step]': coarse,
      '.pageTabs .tab': tabs
    })[selector] || [],
    documentElement: {}, body: {}
  };
  class KiwiAudio {
    constructor(cb) {
      this.cb = cb; this.audioStarted = true;
      this.ws = { readyState: 1 }; this.audioFrames = 0;
    }
    tune(hz, mode) { commands.push({ hz, mode }); this.cb.tuned(); return true; }
    setVolume() {} setSquelch() {} setRelay() {}
    connect(server, hz, mode) {
      this.audioStarted = false; this.ws = null; this.audioFrames = 0;
      this.cb.state('connecting', 'Connexion test');
    }
    disconnect() { this.audioStarted = false; this.ws = null; this.cb.state('closed', 'Déconnecté'); }
  }
  const setTimeout = (fn, delay) => { const id = ++nextId; timers.set(id, { fn, at: now+delay }); return id; };
  const win = {...events(), scrollTo() {}};
  const storage = {value:JSON.stringify(saved)};
  const ctx = vm.createContext({
    document: doc, window: win, history: {}, navigator: {wakeLock}, requestAnimationFrame: () => {},
    localStorage: { getItem: () => storage.value, setItem: (key,value) => {storage.value=value;} }, sessionStorage: { getItem: () => null, setItem() {} },
    SuperstarKiwi: { KiwiAudio, parseServer: value => new URL(value), audioRelayUrl: () => true },
    WebSocket: { OPEN: 1 }, Date: { now: () => now }, URL, setTimeout, clearTimeout: id => timers.delete(id)
  });
  const run = code => vm.runInContext(code, ctx);
  run(source);
  run("onRadioState('audio','Test')");
  const el = id => elements.get(id);
  const click = id => el(id).click();
  const tab = page => tabs.find(b => b.dataset.page === page).click();
  const adjust = step => [...fine, ...coarse].find(b => Number(b.dataset.step) === step).click();
  const tick = ms => {
    const end = now + ms;
    while (true) {
      const due = [...timers.entries()].sort((a,b) => a[1].at-b[1].at)[0];
      if (!due || due[1].at > end) break;
      now = due[1].at; timers.delete(due[0]); due[1].fn();
    }
    now = end;
  };
  const meter = (db, ms = 0) => {
    tick(ms);
    run(`onMeter({smeter:${db},level:${db},frames:++radio.audioFrames,rate:12000})`);
  };
  const detect = () => { meter(-120, 100); meter(-90, 400); meter(-90, 300); assert.equal(run('scan.state'), 'listening'); };
  const recall = (hz, mode = 'lsb') => {
    run(`settings.memories.unshift({hz:${hz},mode:${JSON.stringify(mode)},server:settings.server});renderMemories()`);
    el('memoryList').children[0].children[1].click();
  };
  return { run, el, click, tab, adjust, tick, meter, detect, commands, timers, recall, doc, win, storage };
}

test('reproduit le parcours HF → signal à 7.110 MHz → Accord → silence → HF → Reprendre', () => {
  const a = app(); a.click('scanBand'); a.tick(2400*4);
  assert.equal(a.run('settings.hz'), 7110000); a.detect();
  assert.equal(a.run('scan.index'), 5);
  a.tab('tune'); assert.equal(a.run('scan.state'), 'paused');
  a.adjust(100); a.adjust(-10);
  assert.equal(a.run('settings.hz'), 7110090);
  assert.equal(a.run('settings.band'), '40m');
  assert.equal(a.timers.size, 0);
  a.meter(-125, 95000); a.tab('hf');
  assert.equal(a.run('settings.hz'), 7110090);
  assert.equal(a.run('scan.index'), 5);
  assert.equal(a.el('resumeScan').disabled, false);
  assert.equal(a.el('stopScan').disabled, false);
  a.click('resumeScan');
  assert.equal(a.run('settings.hz'), 7112500);
  assert.equal(a.run('scan.state'), 'running');
  assert.equal(a.timers.size, 1);
});

test('même profil en pause reprend le point suivant ; autre profil commence une nouvelle liste', () => {
  const a = app(); a.click('scanFR'); a.tick(2400*2); a.tab('tune'); a.adjust(-100); a.tab('hf');
  a.click('scanFR'); assert.equal(a.run('settings.hz'), 7107500);
  a.tab('tune'); a.tab('hf'); a.click('scanQSO');
  assert.equal(a.run('scan.name'), 'qso'); assert.equal(a.run('settings.hz'), 3650000);
});

test('le scan FR conserve son parcours entre les bandes', () => {
  const a = app(); a.click('scanFR'); a.tick(2400*40); assert.equal(a.run('settings.hz'), 7200000);
  a.tab('tune'); a.adjust(-10); a.tab('hf'); a.click('resumeScan');
  assert.equal(a.run('settings.hz'), 3650000); assert.equal(a.run('settings.band'), '80m');
});

test('le scan QSO revient au premier point seulement après le dernier point de la liste', () => {
  const a = app(); a.click('scanQSO'); const length = a.run('scan.list.length');
  a.tick(2400*(length-1)); assert.equal(a.run('settings.hz'), 24990000);
  a.tab('tune'); a.adjust(-100); a.tab('hf'); a.click('resumeScan');
  assert.equal(a.run('settings.hz'), 3650000);
});

test('fin de signal normale reprend automatiquement sans passage dans Accord', () => {
  const a = app(); a.click('scanBand'); a.detect(); a.meter(-125, 5000);
  assert.equal(a.run('settings.hz'), 7102500); assert.equal(a.run('scan.state'), 'running');
});

test('STOP et accord manuel restent des arrêts volontaires ; nouveau scan repart du début', () => {
  const a = app(); a.click('scanBand'); a.tick(2400*3); a.tab('tune'); a.tab('hf');
  a.click('stopScan'); assert.equal(a.run('scan'), null); assert.equal(a.el('resumeScan').disabled, true);
  a.click('scanBand'); assert.equal(a.run('settings.hz'), 7100000);
  a.tab('tune'); a.adjust(1000); assert.equal(a.run('scan'), null);
});


test('la perte de connexion invalide la reprise', () => {
  const a = app(); a.click('scanBand'); a.tab('tune'); a.run("onRadioState('closed','Perte du flux')");
  a.tab('hf'); assert.equal(a.run('scan'), null); assert.equal(a.el('resumeScan').disabled, true);
});


test('favori rappelé sans scan préalable : reprise à la fréquence suivante', () => {
  const a = app(); a.tab('tune'); a.recall(7110090);
  assert.equal(a.run('settings.hz'), 7110090);
  assert.equal(a.run('settings.band'), '40m');
  assert.equal(a.run('scan.state'), 'paused');
  assert.equal(a.timers.size, 0);
  a.tab('hf'); assert.equal(a.el('resumeScan').disabled, false);
  a.click('resumeScan'); assert.equal(a.run('settings.hz'), 7112500);
});

test('le profil FR est conservé si le favori se trouve sur une de ses bandes', () => {
  const a = app(); a.click('scanFR'); a.tick(2400*3);
  a.tab('tune'); a.recall(3697500); a.tab('hf');
  assert.equal(a.run('scan.name'), 'fr'); assert.equal(a.timers.size, 0);
  a.click('resumeScan'); assert.equal(a.run('settings.hz'), 3700000);
  a.tick(2400); assert.equal(a.run('settings.hz'), 14125000);
});

test('favori dans une autre bande : reprise dans sa bande, pas dans la précédente', () => {
  const a = app(); a.click('scanFR'); a.tab('tune'); a.recall(18130030,'usb'); a.tab('hf');
  assert.equal(a.run('scan.name'), 'band'); assert.equal(a.run('settings.band'), '17m');
  a.click('resumeScan'); assert.equal(a.run('settings.hz'), 18132500);
  assert.equal(a.run('settings.mode'), 'usb');
});

test('favori sur le dernier point : retour au début seulement en fin de parcours', () => {
  const a = app(); a.tab('tune'); a.recall(7200000); a.tab('hf'); a.click('resumeScan');
  assert.equal(a.run('settings.hz'), 7100000);
});

test('un favori peut être rappelé puis écouté avant de reprendre le scan', () => {
  const a = app(); a.run("radio.disconnect()"); a.tab('tune'); a.recall(14200000,'usb');
  assert.equal(a.el('resumeScan').disabled,true);
  assert.equal(a.run('scan.state'),'paused');
  a.click('connect'); assert.equal(a.run('scan.state'),'paused');
  assert.equal(a.el('resumeScan').disabled,true);
  a.run("radio.audioStarted=true;radio.ws={readyState:1};onRadioState('audio','Test')");
  a.tab('hf'); assert.equal(a.el('resumeScan').disabled,false);
  a.click('resumeScan'); assert.equal(a.run('settings.hz'),14202500);
});

test('un favori hors plage HF ne crée pas de scan sur une bande incorrecte', () => {
  const a = app(); a.click('scanBand'); a.tab('tune'); a.recall(27185000,'am');
  assert.equal(a.run('settings.hz'),27185000); assert.equal(a.run('scan'),null);
  assert.equal(a.el('resumeScan').disabled,true);
});

test('réglage fin sur un favori ne détruit pas la position de reprise', () => {
  const a = app(); a.tab('tune'); a.recall(7110000); a.adjust(100); a.adjust(-10); a.tab('hf');
  assert.equal(a.run('settings.hz'),7110090);
  assert.equal(a.el('resumeScan').disabled,false);
  a.click('resumeScan'); assert.equal(a.run('settings.hz'),7112500);
});


const flush = () => new Promise(resolve => setImmediate(resolve));
function fakeWakeLock() {
  const calls = [], locks = [];
  const makeLock = () => {
    const listeners = [];
    const lock = {
      released: false,
      addEventListener(type, callback) { if(type==='release')listeners.push(callback); },
      async release() { if(this.released)return;this.released=true;for(const cb of listeners)cb(); }
    };
    locks.push(lock);return lock;
  };
  const wakeLock = {async request(type) { calls.push(type);return makeLock(); }};
  return {wakeLock,calls,locks,makeLock};
}
test('écran maintenu allumé par défaut et navigation HF/Accord sans nouvelle demande', async () => {
  const f=fakeWakeLock(), a=app({wakeLock:f.wakeLock});
  await flush();
  assert.equal(a.el('keepAwake').value,'on');assert.deepEqual(f.calls,['screen']);
  assert.match(a.el('wakeStatus').textContent,/^Actif/);
  a.tab('tune');a.tab('hf');a.doc.emit('click');await flush();
  assert.equal(f.calls.length,1);assert.equal(f.locks[0].released,false);
});
test('libération en arrière-plan et réactivation lors du retour visible', async () => {
  const f=fakeWakeLock(), a=app({wakeLock:f.wakeLock});await flush();
  a.doc.visibilityState='hidden';a.doc.emit('visibilitychange');await flush();
  assert.equal(f.locks[0].released,true);assert.match(a.el('wakeStatus').textContent,/arrière-plan/);
  a.doc.visibilityState='visible';a.doc.emit('visibilitychange');await flush();
  assert.equal(f.calls.length,2);assert.equal(f.locks[1].released,false);
  assert.match(a.el('wakeStatus').textContent,/^Actif/);
});
test('fermeture de page libère le verrou même avant visibilitychange', async () => {
  const f=fakeWakeLock(), a=app({wakeLock:f.wakeLock});await flush();
  a.win.emit('pagehide');await flush();assert.equal(f.locks[0].released,true);
  a.doc.emit('click');await flush();assert.equal(f.calls.length,1);
  a.win.emit('pageshow');await flush();assert.equal(f.calls.length,2);
});
test('désactivation mémorisée et réactivation à la demande', async () => {
  const f=fakeWakeLock(), a=app({wakeLock:f.wakeLock});await flush();
  a.el('keepAwake').value='off';a.el('keepAwake').onchange();await flush();
  assert.equal(f.locks[0].released,true);assert.equal(JSON.parse(a.storage.value).keepAwake,false);
  a.doc.visibilityState='hidden';a.doc.emit('visibilitychange');a.doc.visibilityState='visible';a.doc.emit('visibilitychange');await flush();
  assert.equal(f.calls.length,1);
  const reopened=app({wakeLock:f.wakeLock,saved:JSON.parse(a.storage.value)});await flush();
  assert.equal(reopened.el('keepAwake').value,'off');assert.equal(f.calls.length,1);
  reopened.el('keepAwake').value='on';reopened.el('keepAwake').onchange();await flush();
  assert.equal(f.calls.length,2);assert.match(reopened.el('wakeStatus').textContent,/^Actif/);
});
test('API absente : état explicite et aucune erreur sur le scan', () => {
  const a=app();
  assert.match(a.el('wakeStatus').textContent,/Non pris en charge/);
  a.click('scanBand');assert.equal(a.run('scan.state'),'running');
});
test('refus ou retrait système : statut réel et nouvel essai au toucher', async () => {
  const f=fakeWakeLock();let attempts=0;
  const a=app({wakeLock:{async request(type) {if(++attempts===1)throw Error('NotAllowedError');return f.wakeLock.request(type);}}});
  await flush();assert.match(a.el('wakeStatus').textContent,/En attente/);
  a.doc.emit('click');await flush();assert.match(a.el('wakeStatus').textContent,/^Actif/);
  await f.locks[0].release();assert.match(a.el('wakeStatus').textContent,/En attente/);
  a.doc.emit('click');await flush();assert.match(a.el('wakeStatus').textContent,/^Actif/);
});
test('réponse retardée après masquage : relâcher le verrou périmé et reprendre seulement au retour', async () => {
  const f=fakeWakeLock();let resolveFirst, attempts=0;
  const a=app({wakeLock:{request(type){if(++attempts===1)return new Promise(resolve=>{resolveFirst=resolve;});return f.wakeLock.request(type);}}});
  a.doc.visibilityState='hidden';a.doc.emit('visibilitychange');
  a.doc.visibilityState='visible';a.doc.emit('visibilitychange');
  const stale=f.makeLock();resolveFirst(stale);await flush();
  assert.equal(stale.released,true);assert.equal(attempts,2);assert.equal(f.locks[1].released,false);
  assert.match(a.el('wakeStatus').textContent,/^Actif/);
});
test('pas de demande de maintien écran lors d’un lancement non visible', async () => {
  const f=fakeWakeLock(), a=app({wakeLock:f.wakeLock,visibility:'hidden'});await flush();
  assert.equal(f.calls.length,0);
  a.doc.visibilityState='visible';a.doc.emit('visibilitychange');await flush();
  assert.equal(f.calls.length,1);
});


test('les réglages fins, le squelch et les favoris sont directement sur HF', () => {
  const a=app();
  const hf=a.el('page-hf'), tune=a.el('page-tune');
  assert.equal(a.el('appRoot').dataset.page,'hf');
  assert.ok(hf.children.includes(a.el('hfDrawer')));
  assert.ok(hf.children.includes(a.doc.querySelector('.fine')));
  assert.ok(hf.children.includes(a.el('memoryDrawer')));
  assert.ok(!tune.children.includes(a.el('memoryDrawer')));
  assert.ok(tune.children.includes(a.doc.querySelector('.quick')));
  assert.match(html,/<section class="fine">[\s\S]*?id="squelchUnit"[\s\S]*?<\/section>/);
  assert.equal([...html.matchAll(/id="squelch"/g)].length,1);
  a.click('scanBand');a.tick(2400*4);a.detect();a.adjust(100);
  assert.equal(a.run('scan.state'),'paused');
  assert.equal(a.el('resumeScan').disabled,false);
  a.click('resumeScan');assert.equal(a.run('settings.hz'),7112500);
});

test('ouvrir les favoris directement sur HF suspend le scan et rappeler referme le tiroir', () => {
  const a=app();a.click('scanBand');a.tick(2400*3);
  const drawer=a.el('memoryDrawer');drawer.open=true;drawer.listeners.toggle();
  assert.equal(a.run('scan.state'),'paused');
  assert.equal(a.timers.size,0);
  a.recall(7110090);assert.equal(drawer.open,false);
  assert.equal(a.el('appRoot').dataset.page,'hf');
  assert.equal(a.el('resumeScan').disabled,false);
  a.click('resumeScan');assert.equal(a.run('settings.hz'),7112500);
});

test('le tiroir des favoris se referme à la navigation et ne modifie pas le profil de scan', () => {
  const a=app();a.click('scanFR');a.tick(2400*2);
  a.el('memoryDrawer').open=true;a.el('memoryDrawer').listeners.toggle();
  a.tab('settings');assert.equal(a.el('memoryDrawer').open,false);
  a.tab('hf');a.click('resumeScan');
  assert.equal(a.run('scan.name'),'fr');assert.equal(a.run('settings.hz'),7107500);
});

test('navigation classique limitée aux trois panneaux et accord fin sur HF',()=>{
 const page=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
 assert.deepEqual([...page.matchAll(/data-page="([^"]+)"/g)].map(m=>m[1]),['hf','tune','settings']);
 assert.doesNotMatch(page,/iframe|language-ai|cbPanel|aiToggle/);
 assert.deepEqual([...page.match(/<section class="fine">.*?<\/section>/)[0].matchAll(/data-step="([^"]+)"/g)].map(m=>Number(m[1])),[-100,-10,10,100]);
});
