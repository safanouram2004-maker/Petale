/* Pétale : copie l'application sur l'appareil pour fonctionner hors ligne. */
const C='petale-1.2.0';
const FILES=['./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('petale-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return;
  if(r.mode==='navigate'){
    const fresh=()=>fetch('./index.html',{cache:'no-cache'}).then(async x=>{if(x.ok)await (await caches.open(C)).put('./index.html',x.clone());return x});
    e.respondWith(caches.match('./index.html').then(m=>{if(m){e.waitUntil(fresh().catch(()=>{}));return m}return fresh()}));
    return;
  }
  if(u.pathname.endsWith('/manifest.webmanifest')&&!u.search){e.respondWith(caches.open('fiche-petale').then(c=>c.match('./manifest.webmanifest')).then(m=>m||caches.match('./manifest.webmanifest',{cacheName:C})).then(m=>m||fetch(r)));return}
  e.respondWith(caches.match(r,{ignoreSearch:true,cacheName:C}).then(m=>m||fetch(r)));
});
