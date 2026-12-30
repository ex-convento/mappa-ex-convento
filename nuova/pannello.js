/* ===== INTERFACCIA della mappa (giro 168) =====
   Ricerca, barra delle stanze, scheda in basso (sul computer, colonna a sinistra), pulsanti della luce e della vista.
   Il motore chiama le funzioni di window.UI quando succede qualcosa; qui si comanda la mappa con window.MAPPA (nuova/motore.js).
   Tutti i testi vengono dai file contenuti/<stanza>.json. */
const V=new URL(import.meta.url).searchParams.get('v')||'dev',GEST=await import('./gestionale.js?v='+V);
const $=id=>document.getElementById(id),EMBED=document.documentElement.classList.contains('embed');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const metri=n=>n.toFixed(2).replace('.',','),largo=matchMedia('(min-width:900px)'),M=()=>window.MAPPA;
const ico=k=>`<svg aria-hidden="true"><use href="#i-${k}"/></svg>`;

/* ---------- foglio: chiuso mostra solo la testa, aperto quanto serve al contenuto ---------- */
const foglio=$('foglio'),testa=$('testa'),corpo=$('corpo'),maniglia=$('maniglia');let aperto=false;
const corsa=()=>Math.max(0,foglio.offsetHeight-testaAlta());
const testaAlta=()=>parseFloat(getComputedStyle(foglio).getPropertyValue('--visto'))||0;
function apri(si){aperto=si;const c=corsa();foglio.style.transform=largo.matches?'':`translateY(${si?0:c}px)`;corpo.inert=!si&&!largo.matches;
  maniglia.setAttribute('aria-expanded',si);maniglia.setAttribute('aria-label',si?'Chiudi la scheda':'Apri la scheda');
  document.documentElement.classList.toggle('foglio-su',si&&!largo.matches);if(!si)corpo.scrollTop=0;M()?.copri(si&&!largo.matches?c:0)}
{let y0=null,t0=0,parte=0,mosso=false;
  const giu=e=>{if(largo.matches||e.button)return;y0=e.clientY;t0=performance.now();parte=aperto?0:corsa();mosso=false};
  const muovi=e=>{if(y0===null)return;const d=e.clientY-y0;if(!mosso&&Math.abs(d)<6)return;if(!mosso){mosso=true;foglio.classList.add('trascina');foglio.setPointerCapture?.(e.pointerId)}
    foglio.style.transform=`translateY(${Math.max(0,Math.min(corsa(),parte+d))}px)`};
  const su=e=>{if(y0===null)return;const d=e.clientY-y0,v=d/(performance.now()-t0);y0=null;foglio.classList.remove('trascina');if(!mosso)return;
    /* un colpo veloce decide da solo; piano, conta a metà strada */
    apri(Math.abs(v)>.4?v<0:parte+d<corsa()/2);addEventListener('click',x=>{x.stopPropagation();x.preventDefault()},{capture:true,once:true});setTimeout(()=>mosso=false)};
  [maniglia,testa].forEach(x=>x.addEventListener('pointerdown',giu));addEventListener('pointermove',muovi);addEventListener('pointerup',su);addEventListener('pointercancel',()=>{if(y0!==null){y0=null;foglio.classList.remove('trascina');apri(aperto)}})}
maniglia.onclick=()=>apri(!aperto);
new ResizeObserver(()=>apri(aperto)).observe(foglio);largo.addEventListener('change',()=>apri(aperto));

/* ---------- stanze ---------- */
let stanza=null,scelta=false;
const stanze=()=>M().stanze(),conId=id=>stanze().find(s=>s.id===id);
const senza=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
/* la stanza nominata in "collegaA" */
const versoDove=x=>x&&stanze().find(s=>senza(x).includes(senza(s.nome)));
/* le stanze accanto: le sue porte e quelle che portano qui */
function accanto(s){const v=new Set();Object.values(s.testi.porte||{}).forEach(p=>{const r=versoDove(p.collegaA);if(r&&r.id!==s.id)v.add(r.id)});
  stanze().forEach(a=>Object.values(a.testi.porte||{}).forEach(p=>{if(a.id!==s.id&&versoDove(p.collegaA)?.id===s.id)v.add(a.id)}));return stanze().filter(a=>v.has(a.id))}
function barra(){const n=$('stanze');n.innerHTML=stanze().map(s=>`<button type="button" data-vai="${s.id}"${s.id===stanza?' aria-current="true"':''}>${esc(s.nome)}</button>`).join('');
  const b=n.querySelector('[aria-current]');if(b&&!largo.matches)n.scrollTo({left:b.offsetLeft-(n.clientWidth-b.offsetWidth)/2,behavior:'smooth'})}
/* «verso il Patio», «Vai nel Patio» */
const ART={'zona-forni':['la ','nella '],studio:['lo ','nello '],esterno:['l’','all’']},verso=s=>(ART[s.id]||['il '])[0]+(s.id==='esterno'?s.nome.toLowerCase():s.nome),vaiIn=s=>'Vai '+(ART[s.id]||['','nel '])[1]+(s.id==='esterno'?s.nome.toLowerCase():s.nome);
const voce=(dati,titolo,sotto)=>`<li><button type="button" ${dati}><b>${esc(titolo)}</b>${sotto?`<span>${sotto}</span>`:''}</button></li>`;
const maiuscola=s=>s?s[0].toUpperCase()+s.slice(1):'',frase=s=>{s=maiuscola(s.trim());return s&&!/[.!?…]$/.test(s)?s+'.':s};
const prenota=()=>`<a class="prenota" href="${GEST.PRENOTA}" target="_top">Prenota un posto</a>`;
let tempi='';
function mostraStanza(){const s=conId(stanza);if(!s)return;scelta=false;const st=s.testi.stanza||{},forni=s.zone.filter(z=>z.forno),altre=s.zone.filter(z=>!z.forno),vicine=accanto(s);
  testa.className='';testa.innerHTML=`<h2>${esc(s.nome)}</h2><div class="chips">`+[...s.zone].sort((a,b)=>!!b.forno-!!a.forno).map(z=>`<button type="button" data-zona="${esc(z.n)}">${esc(z.name)}${z.forno?`<small data-forno-breve="${esc(z.forno)}" hidden></small>`:''}</button>`).join('')+
    (s.zone.length?'':vicine.map(v=>`<button type="button" data-vai="${v.id}">${esc(vaiIn(v))}</button>`).join(''))+'</div>';
  corpo.innerHTML=(s.errore?`<p class="errore">I testi di questa stanza non si leggono: nel file ${esc(s.errore.replace('../',''))} c’è probabilmente una virgola o una virgoletta di troppo. La mappa funziona lo stesso.</p>`:'')+
    `${st.descrizione?`<p>${esc(frase(st.descrizione))}</p>`:''}`+
    (forni.length?`<h3>Posti nei forni</h3><ul class="voci">${forni.map(z=>voce(`data-zona="${esc(z.n)}"`,z.name,GEST.riga(z.forno))).join('')}</ul>${prenota()}`:'')+
    (altre.length?`<h3>${forni.length?'Nel resto della stanza':'Cosa c’è qui'}</h3><ul class="voci">${altre.map(z=>voce(`data-zona="${esc(z.n)}"`,z.name,esc(frase(z.fare||z.desc)))).join('')}</ul>`:'')+
    (vicine.length?`<h3>Stanze accanto</h3><div class="vicine">${vicine.map(v=>`<button type="button" data-vai="${v.id}">${esc(v.nome)}</button>`).join('')}</div>`:'')+
    `<details><summary>Misure e dettagli</summary><dl>${(st.numeri||[]).map(k=>`<dt>${esc(k.etichetta)}</dt><dd>${esc(k.valore)} ${esc(k.unita)}</dd>`).join('')}${(st.caratteristiche||[]).map(k=>`<dt>${esc(k.voce)}</dt><dd>${esc(k.valore)}</dd>`).join('')}</dl>
      <p>Forme e misure vengono da scansioni e foto: sono indicative.</p><p id="tempi">${esc(tempi)}</p></details>`;
  GEST.riempi(foglio);foglio.classList.toggle('vuoto',EMBED)}

/* ---------- scheda di ciò che si è scelto ---------- */
function scheda(titolo,html,indietro){scelta=true;const s=conId(stanza);foglio.classList.remove('vuoto');testa.className='scelta';
  testa.innerHTML=`<button type="button" id="indietro" aria-label="Torna a ${esc(indietro?.nome||s.nome)}">${ico('indietro')}</button><h2>${esc(titolo)}</h2>`;
  $('indietro').onclick=()=>{if(indietro)return indietro.fai();const su=aperto;M().annulla();apri(su&&!EMBED)};
  corpo.innerHTML=html;corpo.scrollTop=0;GEST.riempi(foglio);apri(true)}
const par=x=>x?`<p>${esc(frase(x))}</p>`:'';
window.UI={
  stanza(id){stanza=id;barra();mostraStanza()},
  niente(){if(scelta){mostraStanza();apri(false)}},
  zona(z){const R=M().ripiani().filter(sl=>sl.amb===stanza&&sl.zona===z.n);
    scheda(z.name,(z.forno?`<p class="stato">${GEST.riga(z.forno)}</p>${prenota()}`:'')+par(z.desc)+(z.fare?`<p><b>Cosa si fa qui:</b> ${esc(frase(z.fare).replace(/^./,c=>c.toLowerCase()))}</p>`:'')+
      (R.length?`<h3>Sui ripiani</h3><ul class="voci">${R.map((sl,i)=>voce(`data-ripiano="${i}"`,sl.title,esc(sl.desc))).join('')}</ul>`:''));
    corpo.querySelectorAll('[data-ripiano]').forEach(b=>b.onclick=()=>M().ripiano(R[+b.dataset.ripiano]))},
  ripiano(sl,z){const amb=stanza;scheda(sl.title,`<p class="dove">${esc(z.name)}, ripiano ${sl.i+1} dal basso</p>`+par(sl.desc),{nome:z.name,fai:()=>M().zona(amb,z.n)})},
  porta(d){const r=versoDove(d.verso);scheda(r?'Porta verso '+verso(r):'Porta '+d.id,par(d.note)+(!r&&d.verso?par('Porta a: '+d.verso):'')+`<p>Larga ${metri(d.w)} m, alta ${metri(d.h)} m.</p>`+(r&&r.id!==stanza?`<button type="button" class="vai" data-vai="${r.id}">${esc(vaiIn(r))}</button>`:''))},
  cosa(c){scheda(c.nome,(c.categoria&&c.categoria!==c.nome?`<p class="dove">${esc(c.categoria)}</p>`:'')+(c.testo?par(c.testo):c.misure?`<p>Largo ${metri(c.misure[0])} m, profondo ${metri(c.misure[2])} m, alto ${metri(c.misure[1])} m.</p>`:''))},
  vista(k){document.querySelectorAll('[data-vista]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.vista===k))},
  /* sole: c'è il sole? segue: la luce segue l'ora vera (giro 199) */
  ora(h,testo,sole=h>=6.5&&h<18.5,segue=true){const s=$('ora');s.value=h;$('adesso').hidden=segue;s.setAttribute('aria-valuetext','ore '+testo);$('oratesto').textContent=testo;$('bluce').setAttribute('aria-label','Luce: ore '+testo);$('bluce').querySelector('use').setAttribute('href',sole?'#i-sole':'#i-luna')},
  suggerimento(x){const h=$('hint');h.textContent=x;h.classList.add('su');clearTimeout(tH);tH=setTimeout(()=>h.classList.remove('su'),6000)},
  tocco(){if(aperto)apri(false);menu(null);chiudiCerca();$('hint').classList.remove('su')},
  aperta(){document.documentElement.classList.add('pronta');
    /* ?cerca=parola: la pagina che contiene la mappa ha la sua ricerca, e la mappa si apre già sul risultato (giro 199) */
    const x=(new URLSearchParams(location.search).get('cerca')||'').trim().slice(0,60);if(x){campo.value=x;risultati();if(trovati.length)vaiA(0)}},
  tempi(x){tempi=x;const t=$('tempi');if(t)t.textContent=x}};
let tH=0;
document.addEventListener('click',e=>{const b=e.target.closest('[data-vai],[data-zona]');if(!b||!M())return;
  if(b.dataset.vai){apri(false);M().vai(b.dataset.vai)}else M().zona(stanza,b.dataset.zona)});

/* ---------- luce e vista ---------- */
const MENU=[['bluce','mluce'],['bvista','mvista']];
function menu(id){MENU.forEach(([b,m])=>{const su=b===id&&$(m).hidden;$(m).hidden=!su;$(b).setAttribute('aria-expanded',su)})}
MENU.forEach(([b])=>$(b).onclick=()=>menu(b));
$('ora').addEventListener('input',e=>window.oraVera?.(+e.target.value));$('adesso').onclick=()=>window.oraVera?.();
document.querySelectorAll('[data-vista]').forEach(b=>b.onclick=()=>{menu(null);apri(false);M()?.vista(b.dataset.vista)});
/* vista esplosa (esplosa/, giro 197): un'altra pagina, che si carica solo se la si chiede. Qui c'è solo il pulsante: la mappa non pesa di più. Da fuori si va al Laboratorio */
$('besplosa').onclick=()=>{menu(null);const v=document.createElement('div');v.id='velo-esplosa';document.body.append(v);requestAnimationFrame(()=>requestAnimationFrame(()=>{v.style.opacity=1}));
  setTimeout(()=>{location.href='../esplosa/?modo=esplosa&stanza='+encodeURIComponent(!stanza||stanza==='esterno'?'laboratorio':stanza)},260);addEventListener('pageshow',()=>v.remove(),{once:true})};
$('bintera').onclick=()=>open(location.pathname+'?stanza='+encodeURIComponent(stanza)+(typeof LEGGERA!=='undefined'&&LEGGERA?'&leggera=1':''),'_blank','noopener');

/* ---------- ricerca: zone, ripiani, oggetti e stanze, dai testi della mappa ---------- */
const campo=$('q'),esiti=$('esiti'),cerca=$('cerca');let trovati=[];
const radice=w=>w.length>4?w.replace(/[aeio]$/,''):w;   /* smalto e smalti, forno e forni */
function indice(){const L=[],nome=id=>conId(id).nome;
  stanze().forEach(s=>{L.push({t:s.nome,d:'Stanza',x:s.testi.stanza?.descrizione||'',p:3,fai:()=>M().vai(s.id)});s.zone.forEach(z=>L.push({t:z.name,d:s.nome,x:z.desc+' '+z.fare,p:2,fai:()=>M().zona(s.id,z.n)}))});
  M().oggetti().forEach(o=>L.push({t:o.nome,d:nome(o.amb),x:o.testo,p:1,fai:()=>M().oggetto(o.o)}));
  M().ripiani().forEach(sl=>{const z=conId(sl.amb).zone.find(z=>z.n===sl.zona);L.push({t:sl.title,d:`${nome(sl.amb)}, ${z?z.name:'scaffale'}, ripiano ${sl.i+1} dal basso`,x:sl.desc,p:0,fai:()=>M().ripiano(sl)})});
  return L.map(v=>({...v,T:senza(v.t),X:senza(v.x)}))}
function trova(q){const P=senza(q).split(/[^a-z0-9]+/).filter(Boolean).map(radice);if(!P.length)return[];const inizio=(s,w)=>s.startsWith(w)||s.search(new RegExp('[^a-z0-9]'+w))>=0;
  return indice().map(v=>{let n=v.p;for(const w of P){const k=inizio(v.T,w)?20:inizio(v.X,w)?8:v.T.includes(w)?5:0;if(!k)return null;n+=k+(v.T.startsWith(w)?4:0)}return{...v,n}}).filter(Boolean).sort((a,b)=>b.n-a.n).slice(0,14)}
/* la frase in cui compare la parola, se non è già nel titolo */
function brano(v,q){const w=radice(senza(q).split(/[^a-z0-9]+/).filter(Boolean)[0]||'');if(!w||v.T.includes(w))return'';const f=v.x.split(/(?<=[.;])\s+/).find(f=>senza(f).includes(w))||'';return f.length>90?f.slice(0,88).replace(/\s\S*$/,'')+'…':f}
const PROVA=['Tornio','Gesso','Smalti','Argilla','Estintore'];
function risultati(){const q=campo.value.trim();$('svuota').hidden=!campo.value;cerca.classList.add('su');esiti.hidden=false;
  if(!M()){esiti.innerHTML='<p>La mappa si sta aprendo.</p>';return}
  if(!q){trovati=[];esiti.innerHTML=`<p>Scrivi cosa cerchi, o prova con:</p><div class="vicine">${PROVA.map(x=>`<button type="button" data-prova="${x}">${x}</button>`).join('')}</div>`;return}
  trovati=trova(q);esiti.innerHTML=trovati.length?`<ul class="voci">${trovati.map((v,i)=>voce(`data-esito="${i}"`,v.t,esc(v.d)+(brano(v,q)?`<br>${esc(frase(brano(v,q)))}`:''))).join('')}</ul>`:`<p>Niente con «${esc(q)}». Prova con una parola sola, oppure scegli una stanza in basso.</p>`}
function chiudiCerca(){if(!cerca.classList.contains('su'))return;cerca.classList.remove('su');esiti.hidden=true;campo.blur()}
function vaiA(i){const v=trovati[i];if(!v)return;chiudiCerca();campo.value='';$('svuota').hidden=true;v.fai()}
campo.addEventListener('focus',()=>{menu(null);apri(false);risultati()});campo.addEventListener('input',risultati);
cerca.addEventListener('submit',e=>{e.preventDefault();vaiA(0)});
cerca.addEventListener('click',e=>{const p=e.target.closest('[data-prova]'),r=e.target.closest('[data-esito]');if(p){campo.value=p.dataset.prova;risultati()}else if(r)vaiA(+r.dataset.esito)});
$('svuota').onclick=()=>{campo.value='';campo.focus();risultati()};
addEventListener('keydown',e=>{if(e.key==='Escape'){menu(null);chiudiCerca();if(scelta)M().annulla()}
  if((e.key==='ArrowDown'||e.key==='ArrowUp')&&cerca.contains(e.target)){const L=[campo,...esiti.querySelectorAll('button')],i=L.indexOf(e.target)+(e.key==='ArrowDown'?1:-1);if(L[i]){e.preventDefault();L[i].focus()}}});
/* con la tastiera aperta l'elenco finisce sopra i tasti */
const vv=window.visualViewport,alto=()=>document.documentElement.style.setProperty('--vedo',(vv?vv.height:innerHeight)+'px');alto();vv?.addEventListener('resize',alto);
