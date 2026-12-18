const C='expense-manager-v10';
const A=['./','./index.html','./manifest.json','./logo.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(C).then(c=>c.addAll(A)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(
    caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k))))
      .then(()=>self.clients.claim())
  );
});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  // Always try network first for HTML so app updates show up immediately
  if(url.pathname.endsWith('.html')||url.pathname.endsWith('/')||url.pathname.endsWith('service-worker.js')){
    e.respondWith(
      fetch(e.request).then(r=>{
        const copy=r.clone();
        caches.open(C).then(c=>c.put(e.request,copy));
        return r;
      }).catch(()=>caches.match(e.request).then(x=>x||caches.match('./index.html')))
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then(x=>x||fetch(e.request).then(r=>{
      caches.open(C).then(c=>c.put(e.request,r.clone()));
      return r;
    }).catch(()=>caches.match('./index.html')))
  );
});
