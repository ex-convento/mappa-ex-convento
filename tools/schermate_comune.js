/* Parti comuni degli script di screenshot della prova realistica e della mappa nuova (three.js 0.187, WebGPU con ripiego WebGL2).
   Richiede Playwright con Chromium (nelle sessioni cloud è già installato: require('playwright') funziona da ogni cartella).
   Variabili facoltative:
     MAPPA_PORTA     porta del server locale (predefinita 8123: python3 -m http.server 8123)
     MAPPA_DPR       densità dello schermo del telefono simulato (predefinita 1: quattro-nove volte più veloce senza scheda grafica;
                     3 come un iPhone vero per le immagini da mostrare)
     MAPPA_RIFLESSI  1 per riprendere i riflessi dei vetri (lento senza scheda grafica; di solito si saltano)
     MAPPA_CDN187    cartella del pacchetto npm three@0.187.0 scompattato (npm pack three@0.187.0 && tar xzf three-0.187.0.tgz):
                     i file chiesti a cdn.jsdelivr.net vengono letti da lì. Senza, si scaricano da jsDelivr */
const {chromium,devices}=require('playwright');
const PORTA=process.env.MAPPA_PORTA||8123;
const BASE=`http://localhost:${PORTA}/`;
/* apre il browser: desktop (larghezza × altezza) oppure iPhone 13 se tel; raccoglie gli errori della pagina */
async function apri(tel,[w,h]=[1280,800]){
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const ctx=await b.newContext(tel?{...devices['iPhone 13'],deviceScaleFactor:+(process.env.MAPPA_DPR||1)}:{viewport:{width:w,height:h},deviceScaleFactor:1});
  const p=await ctx.newPage();const err=[];
  /* i telefoni (iPhone compreso) danno a un programma al massimo 16 texture; il Chromium di prova ne dà 32 e non se ne accorgerebbe.
     Ogni luce con ombre aggiunge una texture a tutti i materiali della mappa: oltre 16 sul telefono la mappa non parte (giro 85) */
  await p.addInitScript(()=>{const T=[0x8B5E,0x8B5F,0x8B60,0x8B62,0x8DC1,0x8DC4,0x8DC5,0x8DCA,0x8DCB,0x8DCC,0x8DCF,0x8DD2,0x8DD3,0x8DD4,0x8DD7],C=WebGL2RenderingContext.prototype,o=C.linkProgram;
    C.linkProgram=function(pr){o.call(this,pr);const n=this.getProgramParameter(pr,this.ACTIVE_UNIFORMS);let s=0;
      for(let i=0;i<n;i++){const u=this.getActiveUniform(pr,i);if(T.includes(u.type))s+=u.size}
      if(s>16)console.error('Programma con '+s+' texture: oltre il limite di 16 dei telefoni (troppe luci con ombre?)')}});
  p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')err.push(m.type()+': '+m.text())});
  const cdn=process.env.MAPPA_CDN187;
  if(cdn)await p.route(/cdn\.jsdelivr\.net\/npm\/three@0\.187\.0\//,r=>r.fulfill({path:require('path').join(cdn,r.request().url().split('three@0.187.0/')[1].replace('.min.js','.js')),contentType:'text/javascript'}));
  return {b,p,err};
}
/* aspetta window.pronto (tutte le texture, foto e modelli arrivati) */
const pronto=(p,err,ms=240000)=>p.waitForFunction(()=>window.pronto,null,{timeout:ms}).catch(()=>err.push('timeout pronto'));
/* errori utili: senza gli avvisi di Chromium headless (manca WebGPU, file chiesti in anticipo per stanze che la prova non carica, rallentamenti di ReadPixels) */
const errori=err=>err.filter(e=>!/adapters|WebGPU is not|GPU stall due to ReadPixels|preloaded using link preload/.test(e)).join(' | ')||'ok';
/* indirizzo per i controlli veloci: senza le riprese dei riflessi (?riflessi=0), che senza scheda grafica costano minuti.
   MAPPA_RIFLESSI=1 per vederli (immagini da mostrare) */
const veloce=q=>process.env.MAPPA_RIFLESSI==='1'?q:q+(q.includes('?')?'&':'?')+'riflessi=0';
module.exports={apri,pronto,errori,BASE,veloce};
