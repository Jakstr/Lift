// Offline copy of the app. VERSION and CORE are written by tools/release.py: run it after every change, before you push.
const VERSION='4173a323bd';
const CORE=["./","manifest.webmanifest","css/app.css","js/art.js","js/body.js","js/cloud.js","js/editor.js","js/emblem.js","js/figure.js","js/finish.js","js/game.js","js/groups.js","js/home.js","js/main.js","js/model.js","js/moves.js","js/muscles.js","js/nav.js","js/onb.js","js/pal.js","js/recap.js","js/rest.js","js/store.js","js/suggest.js","js/swipe.js","js/update.js","js/version.js","js/views.js","js/week.js","data/exercises.json","data/instructions.json","fonts/archivo.woff2","icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512.png","icons/icon.svg","img/t0.webp","img/t1.webp","img/t2.webp","img/t3.webp","img/t4.webp","img/t5.webp","img/t6.webp","img/t7.webp","img/t8.webp"];
const NAME='lift-core-'+VERSION,IMG='lift-img-1';
addEventListener('install',e=>e.waitUntil(caches.open(NAME).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'}))))));
addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('lift-core-')&&k!==NAME)await caches.delete(k);await clients.claim()})()));
addEventListener('message',e=>{if(e.data==='go')skipWaiting()});
addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||!u.href.startsWith(registration.scope))return;
  const img=u.pathname.includes('/img/d');
  e.respondWith((async()=>{
    const c=await caches.open(img?IMG:NAME),hit=await c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true});
    if(hit)return hit;
    const r=await fetch(e.request);if(img&&r.ok)c.put(e.request,r.clone());
    return r;
  })());
});
