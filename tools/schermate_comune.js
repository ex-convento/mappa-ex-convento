/* Parti comuni degli script di screenshot della prova realistica e della mappa nuova (three.js 0.187, WebGPU con ripiego WebGL2).
   Richiede Playwright con Chromium (nelle sessioni cloud è già installato: require('playwright') funziona da ogni cartella).
   Variabili facoltative:
     MAPPA_PORTA     porta del server locale (predefinita 8123: python3 -m http.server 8123)
     MAPPA_CDN187    cartella del pacchetto npm three@0.187.0 scompattato (npm pack three@0.187.0 && tar xzf three-0.187.0.tgz):
                     i file chiesti a cdn.jsdelivr.net vengono letti da lì. Senza, si scaricano da jsDelivr */
const {chromium,devices}=require('playwright');
const PORTA=process.env.MAPPA_PORTA||8123;
const BASE=`http://localhost:${PORTA}/`;
/* apre il browser: desktop (larghezza × altezza) oppure iPhone 13 se tel; raccoglie gli errori della pagina */
async function apri(tel,[w,h]=[1280,800]){
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const ctx=await b.newContext(tel?{...devices['iPhone 13']}:{viewport:{width:w,height:h},deviceScaleFactor:1});
  const p=await ctx.newPage();const err=[];
  p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')err.push(m.type()+': '+m.text())});
  const cdn=process.env.MAPPA_CDN187;
  if(cdn)await p.route(/cdn\.jsdelivr\.net\/npm\/three@0\.187\.0\//,r=>r.fulfill({path:require('path').join(cdn,r.request().url().split('three@0.187.0/')[1]),contentType:'text/javascript'}));
  return {b,p,err};
}
/* aspetta window.pronto (tutte le texture, foto e modelli arrivati) */
const pronto=(p,err,ms=240000)=>p.waitForFunction(()=>window.pronto,null,{timeout:ms}).catch(()=>err.push('timeout pronto'));
/* errori utili: senza gli avvisi di Chromium headless (manca WebGPU, rallentamenti di ReadPixels) */
const errori=err=>err.filter(e=>!/adapters|WebGPU is not|GPU stall due to ReadPixels/.test(e)).join(' | ')||'ok';
module.exports={apri,pronto,errori,BASE};
