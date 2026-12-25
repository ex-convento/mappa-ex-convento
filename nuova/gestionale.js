/* Collegamento con il gestionale dell'Ex Convento: nella stanza dei forni e nella scheda di ognuno compaiono stato, posti liberi e il pulsante per prenotare (nuova/pannello.js).
   Il gestionale risponde (azione "mappa3d") senza nomi, note né importi. Se non risponde restano il testo e il pulsante.
   Il forno di una zona si indica in contenuti/<stanza>.json con "forno": "ROSSO", "BLU", "GRANDE" o "BIANCO". */
const API='https://script.google.com/macros/s/AKfycbwr4sZBvrhmavAtTrBXbNJ0OOsS1yxozXwtbxEpMfuKVz2CDW30YTztDrllZOAfkBuC-Q/exec';
const STATI={carico:'Carico, pronto a cuocere',cottura:'In cottura adesso',raffreddamento:'Si sta raffreddando',problema:'Segnalato un problema'};
let attesa=null,quando=0;
/* una richiesta ogni 5 minuti al massimo; ospite:1 perché un gestionale più vecchio la rifiuti senza contarla come chiave sbagliata */
function dati(){
  if(attesa&&Date.now()-quando<3e5)return attesa;quando=Date.now();
  const c=new AbortController(),t=setTimeout(()=>c.abort(),3e4);
  attesa=fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({a:'mappa3d',ospite:1}),signal:c.signal})
    .then(r=>r.json()).then(j=>{if(!j.ok||!j.forni)throw Error(j.error||'risposta vuota');return j.forni}).finally(()=>clearTimeout(t));
  attesa.catch(()=>{attesa=null});return attesa;
}
const giorno=(iso,i)=>i===0?'oggi':i===1?'domani':new Date(iso+'T12:00:00').toLocaleDateString('it-IT',{weekday:'long',day:'numeric'});
function testo(f){
  const g=f.giorni||[],primo=g.findIndex(x=>x.liberi>0),righe=[];
  if(STATI[f.stato])righe.push('<b>'+STATI[f.stato]+'</b>');
  if(primo<0)righe.push('Nei prossimi 7 giorni è tutto prenotato');
  else{const x=g[primo],n=Number(x.liberi);
    righe.push(n===16?`Libero ${giorno(x.data,primo)}`:`${giorno(x.data,primo).replace(/^./,c=>c.toUpperCase())}: ${n===1?'1 posto libero':n+' posti liberi'} su 16`+(Number(x.gradi)?`, cuoce a ${Number(x.gradi)} °C`:''))}
  return righe.join('<br>');
}
/* in due parole, per i pulsanti sotto la mappa: «domani 5 posti» */
function breve(f){
  const g=f.giorni||[],k=g.findIndex(x=>x.liberi>0);if(f.stato==='problema')return 'segnalato un problema';if(k<0)return 'tutto prenotato';
  const n=Number(g[k].liberi);return `${giorno(g[k].data,k)} ${n===16?'libero':n===1?'1 posto':n+' posti'}`;
}
const NOTO=/^(ROSSO|BLU|GRANDE|BIANCO)$/;
export const PRENOTA='https://ex-convento.github.io/forni/';
/* righe di testo da riempire: [data-forno] con lo stato per esteso, [data-forno-breve] in due parole. Il testo arriva dopo, con riempi() */
export const riga=forno=>NOTO.test(forno||'')?`<span data-forno="${forno}" aria-live="polite">Controllo i posti liberi…</span>`:'';
export function riempi(dentro=document){
  const scrivi=d=>dentro.querySelectorAll('[data-forno],[data-forno-breve]').forEach(e=>{const f=d?.[e.dataset.forno||e.dataset.fornoBreve];e.innerHTML=f?(e.dataset.forno?testo(f):breve(f)):'';e.hidden=!f});
  if(!dentro.querySelector('[data-forno],[data-forno-breve]'))return Promise.resolve();
  return dati().then(scrivi,()=>scrivi(null));
}
