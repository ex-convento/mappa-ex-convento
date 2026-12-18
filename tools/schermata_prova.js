/* Screenshot della prova realistica (prova/<pagina>), desktop o telefono.
   uso: node tools/schermata_prova.js <pagina> <cartella> <nome> <vista|posa> [tel]
     pagina  es. patio.html oppure patio.html?esp=1.1 (parametri di prova del motore)
     vista   una chiave di stanza.viste (es. insieme), oppure una posa JSON '[[x,y,z],[tx,ty,tz],fov]' passata a window.posa
   Esempio: node tools/schermata_prova.js patio.html shots prova-insieme insieme tel
   Variabili: vedi tools/schermate_comune.js (MAPPA_PORTA, MAPPA_CDN187); EXTRA si aggiunge all'indirizzo (es. EXTRA='&ao=0') */
const path=require('path');const {apri,pronto,errori,BASE}=require('./schermate_comune.js');
(async()=>{const [pag,out,nome,vista,tel]=process.argv.slice(2);
  const {b,p,err}=await apri(tel);const t0=Date.now();
  const posa=vista.startsWith('[');
  await p.goto(BASE+'prova/'+pag+(posa?'':(pag.includes('?')?'&':'?')+'vista='+vista)+(process.env.EXTRA||''));
  await pronto(p,err,180000);const t=Date.now()-t0;
  if(posa)await p.evaluate(a=>window.posa(...JSON.parse(a)),vista);
  await p.waitForTimeout(1500);
  const n=path.join(out,(tel?'tel-':'desk-')+nome+'.png');await p.screenshot({path:n});
  console.log(n,t+'ms',errori(err));await b.close()})();
