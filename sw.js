// Generado por ml/armar.py
const LIVIANO="libro-388edbc280",PESADO="libro-pesado-17506703b3",FOTOS="libro-fotos-a9283e92c0",LISTA=["./","archivos.json","app.js","datos.js","dibujos.js","estilo.css","iconos/180.png","iconos/192.png","iconos/512.png","iconos/app.svg","iconos/curvas-p.svg","iconos/emblema.svg","iconos/follaje.svg","iconos/insignia-agua.svg","iconos/insignia-ambientes.svg","iconos/insignia-arbol.svg","iconos/insignia-arbusto.svg","iconos/insignia-etiqueta.svg","iconos/insignia-flor.svg","iconos/insignia-nativa.svg","iconos/insignia-primera.svg","iconos/insignia-trepadora.svg","index.html","magia.js","manifest.webmanifest","vendor/cartel.woff2","vendor/italica.woff2","vendor/mano.woff2","vendor/ort-wasm-simd-threaded.mjs","vendor/ort.wasm.min.js","vendor/texto-b.woff2","vendor/texto.woff2","vendor/titulo.woff2","worker.js"];
addEventListener('install',e=>e.waitUntil(caches.open(LIVIANO).then(c=>c.addAll(LISTA.map(u=>new Request(u,{cache:'no-cache'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('libro-')&&n!==LIVIANO&&n!==PESADO&&n!==FOTOS).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)));
});
