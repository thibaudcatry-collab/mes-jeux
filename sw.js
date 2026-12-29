const C='mesjeux-14',F=['./','index.html','style.css','donnees.js','app.js','famille.js','voix.json','voix.bin','manifest.webmanifest','icone-180.png','icone-512.png',...['joconde','perle','etoiles','coquelicots','tournesols'].map(x=>`img/${x}.jpg`)];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('mesjeux-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
