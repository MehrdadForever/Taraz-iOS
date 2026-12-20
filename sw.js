// Offline resources are scoped to this installation. Personal data stays in local storage.
const prefix='taraz-ios:'+self.registration.scope+':';
const cacheName=prefix+'450c80a6c86d88c6';
const files=["audio/macarena.mp3","audio/violin_toneloom.mp3","cards.css","fonts/Vazirmatn.woff2","icons/apple-touch-icon.png","icons/taraz.png","index.html","ios.css","js/app.js","js/calculations.js","js/calendar.js","js/cities.js","js/dropdowns.js","js/events.js","js/flags.js","js/holiday-updates.js","js/home.js","js/ios.js","js/scenes.js","js/search.js","js/toolbox.js","js/units.js","js/utils.js","manifest.webmanifest","styles.css","utilities.css"];
const home=new URL('./index.html',self.registration.scope).href;
const urls=new Set(files.map(p=>new URL(p,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  await cache.addAll(files.map(path=>new Request(path,{cache:'reload'})));
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys()) if(name.startsWith(prefix)&&name!==cacheName) await caches.delete(name);
  await self.clients.claim();
})()));
// Safari requests audio as byte ranges even when offline.
async function rangeResponse(response,value){
  const match=/^bytes=(\d*)-(\d*)$/.exec(value);
  if (!match) return response;
  const blob=await response.blob();
  const from=match[1]?Number(match[1]):Math.max(0,blob.size-Number(match[2]));
  const to=match[1]&&match[2]?Math.min(Number(match[2]),blob.size-1):blob.size-1;
  if (from>to) return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+blob.size}});
  return new Response(blob.slice(from,to+1),{status:206,headers:{
    'Accept-Ranges':'bytes','Content-Type':blob.type||'audio/mpeg',
    'Content-Length':String(to-from+1),'Content-Range':'bytes '+from+'-'+to+'/'+blob.size
  }});
}
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||!req.url.startsWith(self.registration.scope)) return;
  const url=req.mode==='navigate'?home:req.url;
  if(!urls.has(url)) return;
  event.respondWith((async()=>{
    const response=await (await caches.open(cacheName)).match(url);
    if(!response) return fetch(req);
    return req.headers.has('range') ? rangeResponse(response,req.headers.get('range')) : response;
  })());
});
