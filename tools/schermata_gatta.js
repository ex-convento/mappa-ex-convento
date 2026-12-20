/* Prova del gioco della gatta (gatta/): apre la pagina (telefono simulato con tel), misura il tempo di apertura e i programmi compilati,
   poi muove Totore con una sequenza di comandi e scatta una schermata dopo ognuno.
   uso: node tools/schermata_gatta.js <query> <cartella> <nome> [tel] [sequenza]
     query     es. '?stanza=patio'
     sequenza  JSON: [{x,y,corsa,salta,ms,metti:[x,y,z,dir],foto:true}, ...] (x,y: levetta da -1 a 1, y avanti; ms: durata).
               Senza: un giro di prova nel patio (cammina, salta sulle sedie, va verso il muro).
   Stampa lo stato della gatta (window.gatta.stato()) dopo ogni passo. Variabili: vedi tools/schermate_comune.js */
const path=require('path');const {apri,pronto,errori,BASE,veloce}=require('./schermate_comune.js');
const GIRO=[{ms:600,foto:true},{y:1,ms:1500,foto:true},{x:1,ms:700},{y:1,salta:true,ms:900,foto:true},{y:1,ms:2500,corsa:true,foto:true},{ms:2200,foto:true}];
(async()=>{const [q,out,nome,tel,seq]=process.argv.slice(2);const passi=seq?JSON.parse(seq):GIRO;
  const {b,p,err}=await apri(tel==='tel',[1280,800]);
  /* programmi compilati (WebGL2, come nel Chromium di prova): ognuno costa tempo all'apertura, il telefono è il limite */
  await p.addInitScript(()=>{window.__programmi=0;const C=WebGL2RenderingContext.prototype,o=C.linkProgram;C.linkProgram=function(pr){window.__programmi++;return o.call(this,pr)}});
  const t0=Date.now();await p.goto(BASE+'gatta/'+veloce(q));
  await p.waitForFunction(()=>window.tempoVisibile&&window.gatta,null,{timeout:240000}).catch(()=>err.push('timeout visibile'));
  const tv=await p.evaluate(()=>[window.tempoVisibile,window.__programmi]);
  await pronto(p,err);const tp=Date.now()-t0,np=await p.evaluate(()=>window.__programmi);
  console.log(`visibile ${tv[0]} ms (${tv[1]} programmi) · pronto ${tp} ms (${np} programmi) · ${errori(err)}`);
  /* i comandi passano dalla diagnostica del gioco: comanda({x,y,corsa}) e salta() */
  let i=0;for(const s of passi){
    if(s.metti)await p.evaluate(m=>window.gatta.metti(...m),s.metti);
    /* il gioco scorre di ms millisecondi a 60 passi al secondo (senza scheda grafica i fotogrammi veri sono pochi), poi si lascia disegnare */
    const st=await p.evaluate(s=>{const g=window.gatta;g.comanda({x:s.x||0,y:s.y||0,corsa:!!s.corsa});if(s.salta)g.salta();
      const r=JSON.stringify(g.simula((s.ms||800)/1000));g.comanda({x:0,y:0,corsa:false});return r},s);
    await p.waitForTimeout(1200);
    let f='';if(s.foto){f=path.join(out,(tel==='tel'?'tel-':'desk-')+nome+'-'+(i++)+'.png');await p.screenshot({path:f})}
    console.log(JSON.stringify(s),'→',st,f)}
  await p.evaluate(()=>window.gatta.comanda({x:0,y:0}));
  console.log('fine ·',errori(err));await b.close()})();
