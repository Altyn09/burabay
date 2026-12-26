/* словарь большой и меняется редко: лежит отдельно и не скачивается с каждым обновлением */
const DC="burabay-dict",DF=__DF__;
const V="burabay-__V__",F=__F__;
self.addEventListener("install",e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("burabay-")&&x!=V&&x!=DC).map(x=>caches.delete(x)))).then(()=>caches.open(DC)).then(c=>c.keys().then(k=>Promise.all(k.filter(r=>!r.url.endsWith(DF)).map(r=>c.delete(r))))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!="GET"||u.origin!=location.origin)return;if(u.pathname.endsWith(DF)){e.respondWith(caches.open(DC).then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(n=>{if(!n.ok)return n;const k=n.clone();return c.put(e.request,k).then(()=>n)}))));return}e.respondWith(caches.open(V).then(c=>c.match(e.request.mode=="navigate"?"./":e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
