/* Collegamento con il gestionale dell'Ex Convento: nella scheda di un forno compaiono stato, posti liberi e il pulsante per prenotare.
   Il gestionale risponde (azione "mappa3d") senza nomi, note né importi. Se non risponde, la scheda resta con il solo testo e il pulsante.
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
/* pezzo di scheda da aggiungere alla zona di un forno; il testo arriva dopo, con riempi() */
export const scheda=forno=>/^(ROSSO|BLU|GRANDE|BIANCO)$/.test(forno||'')?`<p data-forno="${forno}" aria-live="polite">Controllo i posti liberi…</p><p><a class="prenota" href="https://ex-convento.github.io/forni/" target="_top">Prenota un posto</a></p>`:'';
export function riempi(forno){
  const scrivi=h=>document.querySelectorAll(`[data-forno="${forno}"]`).forEach(e=>{e.innerHTML=h;e.hidden=!h});
  return dati().then(d=>scrivi(d[forno]?testo(d[forno]):''),()=>scrivi(''));
}
