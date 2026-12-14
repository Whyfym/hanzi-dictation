const CACHE="zw-shell-v1";
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil((async()=>{
  const ks=await caches.keys();
  await Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));

/* Network-first untuk file milik situs sendiri: selalu ambil versi terbaru, simpan salinan, dan pakai salinan
   hanya saat offline. Permintaan ke Supabase, CDN, dan font (domain lain) tidak disentuh.
   Handler ini juga yang membuat Chrome menampilkan tombol "Install app" dan prompt pemasangan. */
self.addEventListener("fetch",e=>{
  const r=e.request;
  if(r.method!=="GET"||r.headers.has("range"))return;
  const u=new URL(r.url);
  if(u.origin!==self.location.origin||u.pathname.endsWith("/sw.js"))return;
  e.respondWith((async()=>{
    try{
      const res=await fetch(r);
      if(res&&res.status===200&&res.type==="basic"){const c=await caches.open(CACHE);c.put(r,res.clone())}
      return res;
    }catch(err){
      const hit=await caches.match(r,{ignoreSearch:true});
      if(hit)return hit;
      if(r.mode==="navigate"){const idx=(await caches.match("./"))||(await caches.match("index.html"));if(idx)return idx}
      throw err;
    }
  })());
});

self.addEventListener("push",e=>{
  let d={};try{d=e.data.json()}catch(x){}
  e.waitUntil((async()=>{
    await self.registration.showNotification(d.title||"Zhongwenfy",{
      body:d.body||"",
      icon:"icon-192.png",
      tag:d.tag,
      data:{class_id:d.class_id||null}
    });
    try{if(self.navigator.setAppBadge)await self.navigator.setAppBadge()}catch(x){}
  })());
});

self.addEventListener("notificationclick",e=>{
  e.notification.close();
  e.waitUntil((async()=>{
    const all=await clients.matchAll({type:"window",includeUncontrolled:true});
    for(const c of all){if("focus" in c){await c.focus();c.postMessage({type:"open-inbox"});return}}
    await clients.openWindow("./?inbox=1");
  })());
});
