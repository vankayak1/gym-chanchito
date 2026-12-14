/* Gym Chanchito: abre al instante y funciona sin internet (gimnasio sin señal) */
const V='fyr-v3',FONTS='fyr-fonts';
const SHELL=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==FONTS).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(r.mode==='navigate'){ /* primero la versión nueva (hasta 3 seg); sin señal usa la guardada */
    e.respondWith(caches.open(V).then(c=>{
      const net=fetch(r).then(res=>{if(res.ok)c.put('index.html',res.clone());return res});
      const slow=new Promise((_,no)=>setTimeout(no,3000));
      return Promise.race([net,slow]).catch(()=>c.match('index.html').then(m=>m||net))}));return}
  if(u.origin===location.origin){e.respondWith(caches.match(r).then(m=>m||fetch(r)));return}
  if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.open(FONTS).then(c=>c.match(r).then(m=>{const n=fetch(r).then(res=>{c.put(r,res.clone());return res});if(m){e.waitUntil(n.catch(()=>{}));return m}return n})))}
});
