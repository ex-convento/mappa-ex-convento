/* Prenotazioni della serata (giro 128): il collegamento tra la pagina e l'archivio, un Foglio Google con tools/prenotazioni.gs.
   ARCHIVIO è l'indirizzo che Google dà alla pubblicazione dello script (finisce con /exec). Vuoto: la pagina mostra i posti ma non si prenota.
   ?prova: si prova tutto su questo telefono, senza salvare niente in archivio */
const ARCHIVIO='';
export const PROVA=new URLSearchParams(location.search).has('prova'),ATTIVE=PROVA||!!ARCHIVIO;

const leggi=(k,v)=>{try{return JSON.parse(localStorage.getItem(k))??v}catch{return v}},scrivi=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
/* le prenotazioni fatte da questo telefono: [{codice, posti, nome}]. Il codice serve per disdire */
const CASSETTO=PROVA?'serata-prova-mie':'serata-mie';
export const mie=()=>leggi(CASSETTO,[]);
export const ricorda=p=>scrivi(CASSETTO,[...mie().filter(q=>q.codice!==p.codice),p]);
export const dimentica=codice=>scrivi(CASSETTO,mie().filter(q=>q.codice!==codice));
export const nuovoCodice=()=>[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');

/* archivio finto per la prova: qualche posto già preso */
function finto(q){let o=leggi('serata-prova',['A3','B5','D2','D3','F1']);const r=x=>({ok:true,occupati:o,aperte:true,massimo:6,...x});
  if(!q)return r();if(q.azione==='disdici'){const p=mie().find(m=>m.codice===q.codice)?.posti||[];o=o.filter(x=>!p.includes(x))}
  else{const presi=q.posti.filter(p=>o.includes(p));if(presi.length)return r({ok:false,errore:'presi',presi});o=[...o,...q.posti]}
  scrivi('serata-prova',o);return r({posti:q.posti})}
/* il corpo parte come testo semplice: con il tipo JSON il browser chiederebbe prima un permesso che Apps Script non sa dare */
async function chiedi(q){if(PROVA)return finto(q);const c=new AbortController(),t=setTimeout(()=>c.abort(),25000);
  try{const r=await fetch(ARCHIVIO,q?{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(q),signal:c.signal}:{cache:'no-store',signal:c.signal});
    if(!r.ok)throw Error('archivio '+r.status);const d=await r.json();if(!d||typeof d.ok!=='boolean')throw Error('archivio');return d}finally{clearTimeout(t)}}
export const stato=()=>chiedi(),prenota=(codice,posti,nome,telefono)=>chiedi({azione:'prenota',codice,posti,nome,telefono}),disdici=codice=>chiedi({azione:'disdici',codice});
