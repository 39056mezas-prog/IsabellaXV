/* Guarda la invitacion para cuando no haya senal. Siempre intenta primero la version nueva. */
const C='isabella-xv-1',A=['./','index.html','estilo.css','datos.js','invitados.js','pases-cripto.js','estrellas.js','escena.js','cuento.js','fotos/9.jpg','letras/nombre.woff2','letras/titulo.woff2','letras/titulo-cursiva.woff2','letras/texto.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||/\.mp3$|pases\.html$/.test(u.pathname))return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok&&r.status===200){const k=r.clone();caches.open(C).then(c=>c.put(u.origin+u.pathname,k))}return r}).catch(()=>caches.match(u.origin+u.pathname).then(r=>r||caches.match('index.html'))))});
