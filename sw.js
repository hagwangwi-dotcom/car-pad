// 인터넷이 되면 항상 새 화면을 먼저 받고, 안 되거나 너무 늦을 때만 저장해 둔 화면을 쓴다.
// 지도 그림은 저장하지 않는다.
const CACHE='car-1', FILES=['./','manifest.webmanifest','icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const key=u.origin+u.pathname;
  const net=fetch(key,{cache:'no-cache'}).then(async r=>{
    if(r.ok){const copy=r.clone();await (await caches.open(CACHE)).put(key,copy)}
    return r;
  });
  e.waitUntil(net.catch(()=>{}));
  e.respondWith((async()=>{
    const old=await caches.match(key);
    if(!old)return net;
    return Promise.race([net.catch(()=>old),new Promise(ok=>setTimeout(()=>ok(old),4000))]);
  })());
});
