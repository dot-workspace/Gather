// Cache only public offline assets. Never cache host accounts, invitations, or API responses.
const CACHE='gather-public-v2';
const ASSETS=['/offline.html','/icons/icon-192.png','/icons/icon-512.png','/icons/maskable-512.png','/icons/apple-touch-icon.png'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('gather-public-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{const req=event.request,url=new URL(req.url);if(req.method!=='GET'||url.origin!==self.location.origin)return;
if(url.pathname.startsWith('/api/')||url.pathname.startsWith('/__/auth/'))return;
if(req.mode==='navigate'){event.respondWith(fetch(req).catch(()=>caches.match('/offline.html').then(r=>r||Response.error())));return;}
if(ASSETS.includes(url.pathname))event.respondWith(caches.match(req).then(r=>r||fetch(req)));
});
