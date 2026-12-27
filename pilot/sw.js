/* MTF115 course app. Service worker for use without network.
   It covers ONLY the folder "pilot" (its scope is the folder where this file is).
   It never answers for the quiz and practice pages outside this folder.
   Network first: with network the student always gets the newest files. The saved copy is used only without network.
   If the folder "pilot" is deleted, the pages give "not found" and the browser removes this service worker by itself. */
const CACHE='mtf115-app-pilot-v19';
/* pages, code and texts: all of them must be saved, or the service worker is not installed */
const FILES=['./','index.html','learn1.html','learn.html','ce1a.html','ce1b.html','ce2.html','ce3.html','hc5.html','project.html','train1.html','train.html','ready.html','derive.html','probs.html','manual.html','man1.js','man2.js','man3.js','man4.js','app.css','app.js','ask.js','prob.js','tex.js','hl.js','lib1.js','lib2.js','lib3.js','lib4.js','lib5.js','katex.min.js','katex.min.css','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png'];
/* fonts of the formulas and pictures of the question library: saved one by one, and a missing one does not stop the others */
const MORE=['KaTeX_AMS-Regular.woff2','KaTeX_Caligraphic-Bold.woff2','KaTeX_Caligraphic-Regular.woff2','KaTeX_Fraktur-Bold.woff2','KaTeX_Fraktur-Regular.woff2','KaTeX_Main-Bold.woff2','KaTeX_Main-BoldItalic.woff2','KaTeX_Main-Italic.woff2','KaTeX_Main-Regular.woff2','KaTeX_Math-BoldItalic.woff2','KaTeX_Math-Italic.woff2','KaTeX_SansSerif-Bold.woff2','KaTeX_SansSerif-Italic.woff2','KaTeX_SansSerif-Regular.woff2','KaTeX_Script-Regular.woff2','KaTeX_Size1-Regular.woff2','KaTeX_Size2-Regular.woff2','KaTeX_Size3-Regular.woff2','KaTeX_Size4-Regular.woff2','KaTeX_Typewriter-Regular.woff2','fig-1-02_two_layers.svg','fig-1-05_isotherms_fin.svg','fig-1-06_wall_resistances.svg','fig-1-13_wall_in_sun.svg','fig-1-15_series_parallel.svg','fig-1-16_fin_slice.svg','fig-1-18_suit.svg','fig-1-19_stud_wall.svg','fig-2-02_wall_corner.svg','fig-2-04_boundary_layer_h.svg','fig-2-11_small_volume.svg','fig-2-19_battery.svg','fig-2-20_cooling_curve.svg','fig-2-21_curve.svg','fig-2-23_chip.svg','fig-3-02_three_fluids.svg','fig-3-04_cylinder_flow.svg','fig-3-05_pipe_temperatures.svg','fig-3-06_tube_banks.svg','fig-3-14_laminar_turbulent.svg','fig-3-23_heat_sink.svg','fig-4-01_heat_exchangers.svg','fig-4-12_free_layer.svg','fig-4-14_fan_directions.svg','fig-4-15_cross_flow.svg','fig-4-18_window.svg','fig-5-01_black_body.svg','fig-5-04_shield.svg','fig-5-11_radiosity.svg','fig-5-13_two_discs.svg','fig-5-16_collector.svg'];
const SCOPE=new URL('./',self.location).href;
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES).then(()=>Promise.allSettled(MORE.map(f=>c.add(f))))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('mtf115-app-pilot-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||!r.url.startsWith(SCOPE))return;            /* everything outside the folder: the browser handles it as usual */
  e.respondWith((async()=>{
    const c=await caches.open(CACHE),key=r.url.split('#')[0].split('?')[0];   /* learn.html?l=2 and learn.html?l=3 are the same file */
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
