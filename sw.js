const CACHE='phasmo-hunter-v1.7.0:'+self.registration.scope;
const FILES=['./','./index.html','./sources.html','./manifest.webmanifest','./assets/icon.svg','./assets/style.css','./assets/app.js','./assets/data.js','./assets/engine.js','./assets/timer.js','./assets/modifiers.js','./assets/difficulty.js'];
const allowed=new Set(FILES.map(p=>new URL(p,self.registration.scope).href));
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES))));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const key of await caches.keys())if(key!==CACHE&&key.startsWith('phasmo-hunter-v')&&key.endsWith(':'+self.registration.scope))await caches.delete(key);await self.clients.claim();})()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!allowed.has(e.request.url))return;e.respondWith((async()=>{const cache=await caches.open(CACHE);try{const r=await fetch(e.request);if(r.ok)await cache.put(e.request,r.clone());return r;}catch{return (await cache.match(e.request))||Response.error();}})());});
