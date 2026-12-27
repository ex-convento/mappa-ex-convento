/* Parti comuni delle verifiche della mappa nuova (vedi docs/REVISIONE-GENERALE.md). Server su 8123, MAPPA_CDN187 come in schermate_comune.js.
   Le immagini vanno in shots/ (fuori da Git) o nella cartella MAPPA_USCITA */
const C=require('../schermate_comune.js'),fs=require('fs'),path=require('path');
const USCITA=process.env.MAPPA_USCITA||path.join(__dirname,'../../shots');fs.mkdirSync(USCITA,{recursive:true});
/* carica solo alcune stanze (molto più veloce) e, con cambi, aggiunge al motore appigli per la prova: [[cerca, metti], ...] */
const soloStanze=(p,stanze,cambi=[])=>p.route(u=>u.pathname.endsWith('nuova/motore.js'),async r=>{const x=await r.fetch();let t=await x.text();
  const metti=(a,b)=>{const n=t.replace(a,()=>b);if(n===t)console.error('verifica: nel motore non trovo più',String(a));t=n};
  if(stanze){metti(/const AMBIENTI=[^;]*;/,'const AMBIENTI='+JSON.stringify(stanze)+';');metti('.some(id=>{const c=centro(AMB[id])','.some(id=>{if(!AMB[id])return false;const c=centro(AMB[id])')}
  cambi.forEach(c=>metti(...c));r.fulfill({response:x,contentType:'text/javascript',body:t})});
const file=n=>path.join(USCITA,n+'.png');
module.exports={...C,soloStanze,file};
