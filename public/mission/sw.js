/* Mission-only offline cache. No user answers or third-party requests are cached. */
const CACHE = 'dli-mission-assets-v1';
const PAGES = ['/mission','/mission/session','/mission/library','/mission/grammar','/mission/review','/mission/reading','/mission/results'];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    for (const path of PAGES) {
      const response = await fetch(path);
      if (!response.ok) throw new Error('Offline preparation failed');
      await cache.put(path, response.clone());
      const html = await response.text();
      const assets = [...html.matchAll(/(?:src|href)="([^"\s]+)"/g)].map(m => m[1]).filter(p => p.startsWith('/_next/static/'));
      await Promise.all([...new Set(assets)].map(async p => { const r = await fetch(p); if (r.ok) await cache.put(p,r); }));
    }
    await cache.addAll(['/legacy/assets/ui.woff','/legacy/assets/ui-bold.woff','/legacy/assets/reader.woff','/legacy/assets/reader-bold.woff']);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if(event.request.method!=='GET'||url.origin!==self.location.origin)return;
  if(!url.pathname.startsWith('/mission')&&!url.pathname.startsWith('/_next/static/')&&!url.pathname.endsWith('.woff'))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    try { const response=await fetch(event.request); if(response.ok)await cache.put(event.request,response.clone()).catch(()=>{}); return response; }
    catch { const stored=await cache.match(event.request); if(stored)return stored; if(event.request.mode==='navigate'){const page=await cache.match(url.pathname);if(page)return page;} return new Response('Contenu non préparé hors ligne.',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8'}}); }
  })());
});
