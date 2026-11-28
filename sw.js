const C='jarvis-v18',F=['fx.js','voice.js','builder.js','builder3.js','live.js','install.js','offline.js','style.js','convert.js','abilities.js','abilities2.js','./','index.html','app.css','app.js','manifest.json','icon.svg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>/^jarvis-v/.test(k)&&k!=C).map(k=>caches.delete(k)))).then(()=>clients.claim())));
const CDN=/^(esm\.run|cdn\.jsdelivr\.net)$/;
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET')return;const same=u.origin==location.origin;if(!same&&!CDN.test(u.hostname))return;
e.respondWith(fetch(e.request,same?{cache:'no-cache'}:undefined).then(r=>{if(r.ok){const c=r.clone();caches.open(same?C:'jarvis-cdn').then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(m=>m||(e.request.mode=='navigate'?caches.match('index.html'):Response.error()))))});
