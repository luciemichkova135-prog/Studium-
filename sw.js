const CACHE="moje-studium-v19-czech-design-three-month-plan";
const SETTINGS_CACHE="moje-studium-settings";
const FILES=["./","./index.html","./style.css","./app.js","./curriculum.json","./manifest.webmanifest","./icon.svg"];
const MODE_URL=new URL("__network_mode__",self.registration.scope).href;
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE&&k!==SETTINGS_CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
async function getMode(){try{const c=await caches.open(SETTINGS_CACHE);const r=await c.match(MODE_URL);if(r){const mode=await r.text();if(["online","offline","auto"].includes(mode))return mode;}}catch(e){}return "auto";}
async function cacheResponse(request,response){try{if(response&&response.ok&&new URL(request.url).origin===self.location.origin){const c=await caches.open(CACHE);await c.put(request,response.clone());}}catch(e){}}
self.addEventListener("fetch",e=>{
 if(e.request.method!=="GET"||new URL(e.request.url).origin!==self.location.origin)return;
 e.respondWith((async()=>{
  const mode=await getMode();
  const cached=await caches.match(e.request);
  if(mode==="offline")return cached||((e.request.mode==="navigate")?await caches.match(new URL("./index.html",self.registration.scope).href):Response.error());
  try{const response=await fetch(e.request);await cacheResponse(e.request,response);return response;}
  catch(err){return cached||((e.request.mode==="navigate")?await caches.match(new URL("./index.html",self.registration.scope).href):Response.error());}
 })());
});
