/* ===== La classifica di Totore (giro 190) =====
   Il record (più cose rotte in una partita) resta nel telefono. Chi sceglie un nome entra nella classifica comune, un Foglio Google con tools/classifica.gs.
   ARCHIVIO è l'indirizzo che Google dà alla pubblicazione dello script (finisce con /exec). Vuoto: la classifica non si vede, il record sì.
   ?prova: si prova tutto su questo telefono, con giocatori inventati. Usata dal gioco (scoperte.js) e dalla pagina gatta/classifica/. */
const ARCHIVIO='https://script.google.com/macros/s/AKfycbzWQnmwsXzvz3ESe9P2yj5xQHj5e4Pj7VDbrNPJZ6q-AsKjOgYMOlhQBF3WLwPfG1Iy/exec';
export const PROVA=new URLSearchParams(location.search).has('prova'),ATTIVA=PROVA||!!ARCHIVIO;
const {trovati,POSTI,BRAVATE}=await import('./posti.js?v='+(new URL(import.meta.url).searchParams.get('v')||'dev'));
const leggi=(k,v)=>{try{return JSON.parse(localStorage.getItem(k))??v}catch(e){return v}},scrivi=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};

/* ---------- il record ---------- */
const VALIDE=[...POSTI,...BRAVATE].map(p=>p.id);
export const scoperte=()=>trovati().filter(id=>VALIDE.includes(id)).length;
export const record=()=>Math.max(0,Math.floor(+leggi('totore-record',0))||0);
export function segnaRotte(n){if(n>record())scrivi('totore-record',n)}

/* ---------- l'archivio ---------- */
const CASSETTO=PROVA?'totore-io-prova':'totore-io';
/* io: {codice, nome, rotte, scoperte} con gli ultimi numeri arrivati in classifica */
export const io=()=>leggi(CASSETTO,null);
const codice=()=>[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');
let finti=[['Rosa',48,9],['Il gatto del vicino',31,4],['Peppe',12,10],['Lia',12,2]];
function finto(q){const m=q?.azione==='salva'?[q.nome.trim(),q.rotte,q.scoperte]:null;if(m&&finti.some(r=>r[0].toLowerCase()===m[0].toLowerCase()))return{ok:false,errore:'preso'};
  const R=[...finti,...(m?[m]:[])].sort((a,b)=>b[1]-a[1]||b[2]-a[2]);return{ok:true,righe:R,giocatori:R.length,posto:m?R.indexOf(m)+1:0,nome:m?.[0]}}
/* il corpo parte come testo semplice: con il tipo JSON il browser chiederebbe prima un permesso che Apps Script non sa dare */
async function chiedi(q,resta){if(PROVA)return finto(q);const c=new AbortController(),t=setTimeout(()=>c.abort(),25000);
  try{const r=await fetch(ARCHIVIO,q?{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(q),signal:c.signal,keepalive:!!resta}:{cache:'no-store',signal:c.signal});
    if(!r.ok)throw Error('archivio '+r.status);const d=await r.json();if(!d||typeof d.ok!=='boolean')throw Error('archivio');return d}finally{clearTimeout(t)}}
/* manda nome e numeri; se la risposta si perde si rimanda la volta dopo: l'archivio tiene sempre i più alti */
async function salva(nome,resta){const me=io()||{codice:codice()},rotte=record(),s=scoperte(),d=await chiedi({azione:'salva',codice:me.codice,nome,rotte,scoperte:s},resta);
  if(d.ok)scrivi(CASSETTO,{codice:me.codice,nome:d.nome||nome,rotte,scoperte:s});return d}
/* quando si lascia il gioco: solo se c'è qualcosa di nuovo */
let inVolo=false;
export function aggiorna(){const me=io();if(ATTIVA&&!inVolo&&me?.nome&&(record()>(me.rotte||0)||scoperte()>(me.scoperte||0))){inVolo=true;salva(me.nome,true).catch(()=>{}).finally(()=>{inVolo=false})}}

/* ---------- la tabella e il modulo del nome, dentro l'elemento dato. quante: righe mostrate ---------- */
const nodo=(tag,classe,testo)=>{const e=document.createElement(tag);if(classe)e.className=classe;if(testo!=null)e.textContent=testo;return e};
const ERRORI={preso:'Questo nome è già di un altro giocatore: scegline uno diverso.',nome:'Scrivi un nome di almeno due lettere.',pieno:'Oggi si sono iscritti in tanti: riprova tra un\'ora.'};
export function creaClassifica(dove,{quante=100,tutta=null}={}){
  let giro=0,d=null,cambia=false,avviso='';
  const errore=e=>ERRORI[e]||'Non è arrivato: controlla la connessione e riprova.';
  function modulo(me){const f=nodo('form','cl-nome'),l=nodo('label',null,me?'Nuovo nome':'Il tuo nome in classifica'),i=nodo('input'),b=nodo('button',null,me?'Salva':'Entra in classifica'),n=nodo('p','nota','Lo vedono tutti: va bene anche un soprannome.'),x=nodo('p','cl-errore',avviso);
    i.id='cl-input';l.htmlFor=i.id;i.maxLength=20;i.autocomplete='nickname';i.enterKeyHint='done';i.value=me?.nome||'';b.type='submit';x.setAttribute('role','alert');avviso='';
    const riga=nodo('div','cl-riga');riga.append(i,b);f.append(l,riga,n,x);
    f.addEventListener('submit',async e=>{e.preventDefault();const nome=i.value.replace(/\s+/g,' ').trim();if(nome.length<2){x.textContent=ERRORI.nome;i.focus();return}
      b.disabled=true;b.textContent='Un momento…';const q=++giro;let r;try{r=await salva(nome)}catch(e){r={ok:false}}
      if(q!==giro)return;if(r.ok){i.blur();cambia=false;d=r;disegna()}else{b.disabled=false;b.textContent=me?'Salva':'Entra in classifica';x.textContent=errore(r.errore)}});return f}
  function tabella(me){const t=nodo('table','cl-tab'),h=nodo('tr'),c=nodo('tbody'),th=nodo('thead');for(const [x,s] of [['','posto'],['Nome'],['Rotte'],['Scoperte']]){const e=nodo('th',null,x);e.scope='col';if(s)e.setAttribute('aria-label',s);h.append(e)}th.append(h);t.append(th,c);
    const riga=(r,p)=>{const tr=nodo('tr',me&&p===d.posto?'mia':'');tr.append(nodo('td',null,p),nodo('td',null,r[0]),nodo('td',null,r[1]),nodo('td',null,r[2]));c.append(tr)};
    d.righe.slice(0,quante).forEach((r,i)=>riga(r,i+1));if(me&&d.posto>quante)riga([me.nome,me.rotte,me.scoperte],d.posto);return t}
  function disegna(){const me=io()?.nome?io():null;dove.textContent='';
    if(me&&d?.posto)dove.append(nodo('p','grande',d.giocatori===1?`${me.nome}, per ora ci sei solo tu.`:`${me.nome}, sei al ${d.posto}° posto su ${d.giocatori}.`));
    if(!d)dove.append(nodo('p','nota','Carico la classifica…'));
    else if(d.ok===false){const p=nodo('p','nota','La classifica non risponde. '),b=nodo('button','cl-link','Riprova');b.type='button';b.onclick=()=>carica();p.append(b);dove.append(p)}
    else{if(!me||cambia)dove.append(modulo(me));
      if(d.righe.length)dove.append(tabella(me));else dove.append(nodo('p','nota','Non c\'è ancora nessuno.'));
      const z=nodo('div','cl-azioni');
      if(tutta&&d.giocatori>quante){const a=nodo('a',null,'Tutta la classifica');a.href=tutta;a.target='_blank';z.append(a)}
      if(me&&!cambia){const b=nodo('button','cl-link','Cambia nome'),x=nodo('button','cl-link','Togli il mio nome');b.type=x.type='button';b.onclick=()=>{cambia=true;disegna();dove.querySelector('input').focus()};
        x.onclick=async()=>{if(!x.dataset.si){x.dataset.si=1;x.textContent='Sicuro? Tocca ancora';return}x.disabled=true;const q=++giro;try{const r=await chiedi({azione:'togli',codice:me.codice});if(!r.ok)throw 0;scrivi(CASSETTO,null);if(q===giro){d=r;disegna()}}catch(e){x.disabled=false;delete x.dataset.si;x.textContent='Non riuscito, riprova'}};z.append(b,x)}
      dove.append(z)}}
  async function carica(){const q=++giro,me=io();cambia=false;d=null;disegna();let r;try{r=me?.nome?await salva(me.nome):await chiedi();
      /* il proprio nome non è più accettato (per esempio lo ha preso un altro): si guarda la classifica e si sceglie di nuovo */
      if(!r.ok&&(r.errore==='preso'||r.errore==='nome')){avviso=errore(r.errore);cambia=true;r=await chiedi()}}catch(e){r={ok:false}}
    if(q===giro){d=r;disegna()}}
  return{carica}}
