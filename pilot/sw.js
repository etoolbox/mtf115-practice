/* MTF115 course app, pilot. Service worker for use without network.
   It covers ONLY the folder "pilot" (its scope is the folder where this file is).
   It never answers for the quiz and practice pages outside this folder.
   Network first: with network the student always gets the newest files. The saved copy is used only without network.
   If the folder "pilot" is deleted, the pages give "not found" and the browser removes this service worker by itself. */
const CACHE='mtf115-app-pilot-v2';
const FILES=['./','index.html','learn1.html','ce1a.html','ce1b.html','train1.html','app.css','app.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png'];
const SCOPE=new URL('./',self.location).href;
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('mtf115-app-pilot-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||!r.url.startsWith(SCOPE))return;            /* everything outside the folder: the browser handles it as usual */
  e.respondWith((async()=>{
    const c=await caches.open(CACHE),key=r.url.split('#')[0].split('?')[0];
    try{
      const n=await fetch(r,{cache:'no-cache'});
      if(n.ok)c.put(key,n.clone());
      return n;                                                      /* also "not found": no old copy is shown then */
    }catch(err){
      const m=await c.match(key)||(key.endsWith('/')?await c.match(key+'index.html'):null);
      if(m)return m;
      throw err;
    }
  })());
});
