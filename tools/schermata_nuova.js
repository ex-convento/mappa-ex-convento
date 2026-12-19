/* Screenshot della mappa nuova (nuova/), desktop o telefono, con il tempo di caricamento.
   uso: node tools/schermata_nuova.js <query> <cartella> <nome> <vista|posa|-> [tel]
     query  es. '?stanza=patio'
     vista  insieme | alto | occhio, oppure una posa JSON '[[x,y,z],[tx,ty,tz],fov]' in coordinate del mondo, oppure - per la vista iniziale
   FULL=1 per la pagina intera. Variabili: vedi tools/schermate_comune.js */
const path=require('path');const {apri,pronto,errori,BASE,veloce}=require('./schermate_comune.js');
(async()=>{const [q,out,nome,vista,tel]=process.argv.slice(2);
  const {b,p,err}=await apri(tel,[1280,900]);const t0=Date.now();
  await p.goto(BASE+'nuova/'+veloce(q));await pronto(p,err);const t=Date.now()-t0;
  if(vista.startsWith('['))await p.evaluate(a=>window.posa(...JSON.parse(a)),vista);else if(vista!=='-')await p.evaluate(k=>window.vista(k),vista);
  await p.waitForTimeout(2500);
  const n=path.join(out,(tel?'tel-':'desk-')+nome+'.png');await p.screenshot({path:n,fullPage:!!process.env.FULL});
  console.log(n,t+'ms',errori(err));await b.close()})();
