// Generado por ml/armar.py
const LIVIANO="libro-5628461691",PESADO="libro-pesado-9363fb5fe5",LISTA=["./","archivos.json","app.js","datos.js","estilo.css","iconos/180.png","iconos/192.png","iconos/512.png","iconos/curvas-c.svg","iconos/curvas-p.svg","index.html","manifest.webmanifest","vendor/italica.woff2","vendor/mano.woff2","vendor/ort-wasm-simd-threaded.mjs","vendor/ort.wasm.min.js","vendor/texto-b.woff2","vendor/texto.woff2","vendor/titulo.woff2","worker.js"];
addEventListener('install',e=>e.waitUntil(caches.open(LIVIANO).then(c=>c.addAll(LISTA.map(u=>new Request(u,{cache:'no-cache'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('libro-')&&n!==LIVIANO&&n!==PESADO).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)));
});
