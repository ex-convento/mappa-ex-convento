/* ===== Le scoperte e il conto dei danni (giro 186) =====
   Dieci cose da scoprire in tutto il convento: i posti preferiti (posti.js) e due bravate. Quelle trovate restano salvate nel telefono; le altre
   si vedono come indovinelli. Il conto dei danni vale per la partita: ricaricando la pagina tutto torna a posto. Resta il record, che con le scoperte
   va nella classifica (classifica.js, giro 190). */
const {POSTI,BRAVATE,trovati,segnaTrovato}=await import('./posti.js?v='+(new URL(import.meta.url).searchParams.get('v')||'dev'));
const CL=await import('./classifica.js?v='+(new URL(import.meta.url).searchParams.get('v')||'dev'));
export const TUTTE=[...POSTI.map(p=>({id:p.id,nome:p.nome,indizio:p.indizio})),...BRAVATE];
export const quante=()=>trovati().filter(id=>TUTTE.some(q=>q.id===id)).length;

/* il nome di una cosa rotta, dalla sua forma: larghezza e altezza in metri */
export function comeSiChiama(w,h){return h<.35*w?'piatto':h>1.9*w?(w<.11?'bottiglia':'vaso'):w>=.17&&h>=.6*w?'vaso':w<.12?'vasetto':'ciotola'}
const PLURALE={piatto:'piatti',bottiglia:'bottiglie',vaso:'vasi',vasetto:'vasetti',ciotola:'ciotole',aloe:'aloe'},FEMMINILI=['bottiglia','ciotola','aloe'];
const elenco=L=>L.length<2?L.join(''):L.slice(0,-1).join(', ')+' e '+L[L.length-1];
const GIUDIZI=[[1,'Un incidente può capitare.'],[5,'Totore è in gran forma.'],[10,'Forse è meglio chiuderla fuori.'],[25,'Il forno avrà da lavorare.'],[60,'Il convento non sarà più lo stesso.']];

/* feste: +1 e banner (feste.js); ferma: lascia i comandi quando si apre la scheda; spostate: quante cose fuori posto */
export function creaScoperte({feste,ferma,spostate}){
  const $=id=>document.getElementById(id),scheda=$('scheda'),bottone=$('scoperte'),rotte=new Map();let totale=0,mostrato=false,primaFuoco=null;const vecchio=CL.record();
  const classifica=CL.ATTIVA?CL.creaClassifica($('tabella'),{quante:10,tutta:'classifica/'+(CL.PROVA?'?prova':'')}):null;$('sezclassifica').hidden=!classifica;
  const conta=()=>{bottone.textContent=quante()+'/'+TUTTE.length;bottone.setAttribute('aria-label',`Scoperte: ${quante()} su ${TUTTE.length}. Apri l'elenco`)};
  const danni=()=>elenco([...rotte].sort((a,b)=>b[1]-a[1]).map(([k,n])=>n===1?(FEMMINILI.includes(k)?'una ':'un ')+k:n+' '+PLURALE[k])).replace('una aloe','un\'aloe');
  function scoperta(id){const q=TUTTE.find(x=>x.id===id);if(!q||!segnaTrovato(id))return false;conta();feste.scoperta(q.nome[0].toUpperCase()+q.nome.slice(1),quante(),TUTTE.length);return true}
  /* punto: dov'era l'oggetto. Il record si festeggia una volta sola, quando si supera quello di prima */
  function rotto(nome,punto){rotte.set(nome,(rotte.get(nome)||0)+1);totale++;CL.segnaRotte(totale);feste.rotta(punto,totale);if(vecchio&&totale===vecchio+1)feste.record(totale)}
  const riga=(classe,testo,dove)=>{const e=document.createElement(classe==='li'?'li':'p');if(classe!=='li')e.className=classe;e.textContent=testo;dove.appendChild(e);return e};
  /* prima: in cima ciò che ha fatto aprire la scheda, i danni o le scoperte */
  function apri(prima){const G=$('guai'),L0=$('elenco').parentNode;if(prima==='danni')L0.before(G);else L0.after(G);ferma();const n=quante(),L=$('elenco'),D=$('danni'),fatte=trovati();L.textContent=D.textContent='';
    $('quante').textContent=n===TUTTE.length?'Tutte e dieci: il convento è di Totore.':`${n} su ${TUTTE.length}`;
    for(const q of TUTTE){const si=fatte.includes(q.id),e=riga('li',si?q.nome[0].toUpperCase()+q.nome.slice(1):q.indizio,L);e.className=si?'si':'no'}
    const s=spostate();
    if(totale){riga('grande',danni()[0].toUpperCase()+danni().slice(1)+'.',D);riga('nota',GIUDIZI.filter(g=>totale>=g[0]).pop()[1]+(s?` E ${s===1?'una cosa è':s+' cose sono'} fuori posto.`:''),D)}
    else riga('nota',s?`Niente di rotto, per ora. Ma ${s===1?'una cosa è':s+' cose sono'} fuori posto.`:'Niente di rotto, per ora.',D);
    const r=CL.record();if(r)riga('nota',totale&&totale===r?(vecchio?'È il tuo nuovo record.':'È il tuo primo record.'):`Il tuo record: ${r===1?'una cosa rotta':r+' cose rotte'} in una partita.`,D);
    $('condividi').hidden=!totale&&!n;$('riordina').hidden=!totale&&!s;$('condividi').textContent='Condividi';
    classifica?.carica();primaFuoco=document.activeElement;scheda.hidden=false;scheda.scrollTop=0;scheda.focus({preventScroll:true})}
  function chiudi(){scheda.hidden=true;primaFuoco?.blur?.()}
  function testo(){return (totale?`Totore ha rotto ${danni()} all'Ex Convento.`:'Totore gira per l\'Ex Convento.')+` Scoperte: ${quante()} su ${TUTTE.length}. Prova anche tu:`}
  $('condividi').addEventListener('click',async()=>{const t=testo(),u=location.origin+location.pathname;
    try{if(navigator.share){await navigator.share({text:t,url:u});return}await navigator.clipboard.writeText(t+' '+u);$('condividi').textContent='Copiato'}
    catch(e){if(e?.name!=='AbortError')$('condividi').textContent='Non riuscito'}});
  $('riordina').addEventListener('click',()=>location.reload());
  /* il punteggio parte quando si chiude il gioco o si cambia pagina */
  document.addEventListener('visibilitychange',()=>{if(document.hidden)CL.aggiorna()});
  $('chiudi').addEventListener('click',chiudi);bottone.addEventListener('click',()=>{bottone.blur();apri()});$('rotte').addEventListener('click',()=>{$('rotte').blur();apri('danni')});
  /* quando la scheda è aperta, fuori non si va con il tasto Tab */
  scheda.addEventListener('keydown',e=>{if(e.code!=='Tab')return;const B=[...scheda.querySelectorAll('button,input,a')].filter(b=>b.offsetParent&&!b.disabled),i=B.indexOf(document.activeElement);e.preventDefault();B[(i+(e.shiftKey?-1:1)+B.length)%B.length].focus()});
  addEventListener('keydown',e=>{if(e.code==='Escape'&&!scheda.hidden)chiudi()});conta();
  return{scoperta,rotto,apri,chiudi,testo,get aperta(){return !scheda.hidden},get totale(){return totale},
    /* dopo dieci cose rotte la scheda si apre da sola, una volta, quando Totore si ferma a guardare */
    guarda(ferma){if(!mostrato&&totale>=10&&ferma){mostrato=true;apri('danni')}}}}
