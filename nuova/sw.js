/* Memoria della mappa incorporata (giro 199): dalla seconda apertura i file già scaricati si leggono dal computer, senza chiederli alla rete.
   GitHub Pages li fa ricontrollare ogni 10 minuti: con il telefono come rete, un centinaio di domande anche quando non è cambiato niente.
   Si tengono solo i file con la versione nell'indirizzo (?v=…) e three.js a versione fissa: non cambiano mai. Pagina e testi (contenuti/) passano sempre dalla rete.
   Quando la mappa cambia versione, i file vecchi si buttano (messaggio 'versione' da index.html) */
const CASSA='mappa-ex-convento';
const siTiene=u=>u.origin===location.origin?u.searchParams.has('v'):u.host==='cdn.jsdelivr.net'&&u.pathname.startsWith('/npm/three@');
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const prendi=async(r,o)=>{const c=await caches.open(CASSA),k=typeof r==='string'?r:r.url,m=await c.match(k);if(m)return m;
  const x=await fetch(r,o);if(x.status===200&&x.type!=='opaque')c.put(k,x.clone()).catch(()=>{});return x};
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&siTiene(new URL(e.request.url)))e.respondWith(prendi(e.request))});
self.addEventListener('message',e=>{const {versione,cotta,file}=e.data||{};if(!versione)return;
  e.waitUntil((async()=>{const c=await caches.open(CASSA);
    for(const r of await c.keys()){const u=new URL(r.url),v=u.searchParams.get('v');if(v&&v!==(u.pathname.includes('/cotta/')?cotta:versione))await c.delete(r)}
    /* i file della prima apertura, arrivati quando questa memoria non c'era ancora: il browser li ha già, non si riscaricano */
    for(const u of file||[])if(siTiene(new URL(u)))await prendi(u,{mode:'cors',credentials:'omit',cache:'force-cache'}).then(x=>x.body?.cancel?.()).catch(()=>{})})())});
