/* L'interfaccia: catalogo, modifiche, annulla, proposte salvate, codice da mandare, presentazione. La scena sta in motore.js */
const $=i=>document.getElementById(i),msg=$('msg'),CHIAVE='arreda-lab-v1';
const el=(t,p={},...k)=>{const e=document.createElement(t);for(const a in p)a in e&&a!=='style'?e[a]=p[a]:e.setAttribute(a,p[a]);e.append(...k);return e};
const IC={su:'M12 19V5M6 11l6-6 6 6',giu:'M12 5v14M6 13l6 6 6-6',sx:'M19 12H5M11 6l-6 6 6 6',dx:'M5 12h14M13 6l6 6-6 6',rs:'M4 5v5h5M5 10a8 8 0 1 1-1 5',rd:'M20 5v5h-5M19 10a8 8 0 1 0 1 5',dup:'M9 9h11v11H9zM5 15H4V4h11v1',via:'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',casa:'M4 11 12 4l8 7M7 10v10h10V10'};
const icona=k=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg'),p=document.createElementNS('http://www.w3.org/2000/svg','path');s.setAttribute('viewBox','0 0 24 24');p.setAttribute('d',IC[k]);s.append(p);return s};
const euro=n=>n.toLocaleString('it-IT',{useGrouping:true})+' €',uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6),WEB=!window.claude?.use;
/* Archivio comune, un Foglio Google (tools/proposte.gs, docs/PROPOSTE-LAB.md): l'indirizzo che Google dà alla pubblicazione, finisce con /exec. Vuoto: le proposte restano solo sul dispositivo */
const ARCHIVIO='https://script.google.com/macros/s/AKfycbziVIzTOZjM7ws4fY4DqMmRwuHmrWavUJ0psDo_R3WgM1h8vbcd7ZatCG_rwY21vbGQ/exec',ATTIVO=WEB&&!!ARCHIVIO;

const {crea}=await import('./motore.js').catch(e=>{console.error(e);msg.textContent='Il 3D non si è caricato. Controlla la connessione e ricarica la pagina.';throw e});
const {TIPI,ESISTENTI,CATEGORIE,IMBIANCA}=await import('./catalogo.js'),{DIS}=await import('./oggetti.js'),MURI=(await import('./motore.js')).MURI;

/* ---------- salvataggio ---------- */
let D={corr:null,chi:'',P:{}};try{const x=JSON.parse(localStorage.getItem(CHIAVE));if(x&&x.P)D=x}catch{}
let pieno=false;const salva=()=>{try{localStorage.setItem(CHIAVE,JSON.stringify(D));pieno=false}catch{if(!pieno){pieno=true;dì('Questo dispositivo non salva le proposte: usa Presenta per tenerti il codice',6000)}}};
const VUOTA=()=>({v:1,ex:{},it:[]}),corr=()=>D.P[D.corr];

/* ---------- archivio: ogni modifica si salva anche lì, da sola ---------- */
const segreto=()=>[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');
/* il corpo parte come testo semplice: con il tipo JSON il browser chiederebbe prima un permesso che Apps Script non sa dare */
async function chiedi(q,{resta,id}={}){const c=new AbortController(),t=setTimeout(()=>c.abort(),30000);try{const r=await fetch(ARCHIVIO+(id?'?id='+encodeURIComponent(id):''),q?{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(q),signal:c.signal,keepalive:!!resta}:{cache:'no-store',signal:c.signal});if(!r.ok)throw Error('archivio '+r.status);const d=await r.json();if(typeof d?.ok!=='boolean')throw Error('archivio');return d}finally{clearTimeout(t)}}
/* p.da: c'è qualcosa da salvare nell'archivio. Resta scritto, così quello che non parte oggi parte alla prossima apertura */
let tArch=0,inCorso=null;function segna(p){if(p.ricevuta){delete p.ricevuta;delete p.rif;p.nome=(p.nome+' (modificata)').slice(0,50);p.chi=D.chi||''}p.t=Date.now();p.da=(p.da||0)+1;if(ATTIVO){clearTimeout(tArch);tArch=setTimeout(spedisci,4000)}}
async function manda(p,resta){p.cod||=segreto();const n=p.da,s=p.s,d=await chiedi({azione:'salva',codice:p.cod,nome:p.nome,chi:p.chi,nota:p.nota,aggiunte:s.it.length,spesa:spesa(s),mandata:!!p.mandata,proposta:await codifica(p)},{resta});if(!d.ok)throw Error(d.errore);p.arch=1;p.num=d.id;if(p.da===n)p.da=0;salva()}
const spedisci=()=>inCorso||=(async()=>{await null;try{while((D.via||=[]).length){await chiedi({azione:'elimina',codice:D.via[0]});D.via.shift();salva()}for(const p of Object.values(D.P))if(p.da)await manda(p);return true}catch(e){console.warn(e);return false}finally{inCorso=null}})();
/* se si chiude la pagina prima dei quattro secondi */
if(ATTIVO){document.addEventListener('visibilitychange',()=>{const p=corr();if(document.visibilityState==='hidden'&&p?.da&&!inCorso)manda(p,true).catch(()=>{})});addEventListener('online',()=>spedisci())}

/* ---------- messaggi ---------- */
let tm=0;function dì(t,ms=3500){clearTimeout(tm);msg.textContent=t;if(ms)tm=setTimeout(()=>{msg.textContent=''},ms)}

let L;try{L=await crea($('c'),{avanza:k=>{msg.textContent=`Carico la sala, ${Math.round(Math.min(1,k)*100)}%`},scelto:mostra,mosso:()=>{registra();mostra(L.scelto)},toccato:h=>{$('avv').textContent=L.avviso(h);misureTesto(h)}})}
catch(e){console.error(e);msg.textContent='Il 3D non parte su questo dispositivo. Prova con un altro browser.';throw e}

/* ---------- annulla e ripeti ---------- */
let storia=[],passo=-1;const ora=()=>JSON.stringify(L.stato());
function registra(){const s=ora();if(s===storia[passo])return;storia=storia.slice(Math.max(0,passo-59),passo+1);storia.push(s);passo=storia.length-1;const p=corr();p.s=JSON.parse(s);segna(p);salva();testata()}
function vai(d){const n=passo+d;if(n<0||n>=storia.length)return;passo=n;L.carica(JSON.parse(storia[passo]));const p=corr();p.s=JSON.parse(storia[passo]);segna(p);salva();testata();carte()}
function testata(){const p=corr();$('tit').textContent=p.nome;$('ind').disabled=passo<=0;$('ava').disabled=passo>=storia.length-1;const n=p.s.it.length,c=spesa(p.s),m=Object.keys(p.s.ex).length;$('sott').textContent=!n&&m?`${m} ${m===1?'cosa spostata o tolta':'cose spostate o tolte'}`:n?`${n} ${n===1?'aggiunta':'aggiunte'}${c?', '+euro(c):''}`:p.s.w?'Pareti imbiancate, '+euro(c):'La sala com\'è oggi'}
const spesa=s=>s.it.reduce((a,d)=>a+(TIPI[d.t]?.p[d.g]||0),s.w?IMBIANCA.p:0);

function apriP(id,dove){D.corr=id;salva();const p=corr();L.carica(p.s);storia=[ora()];passo=0;testata();carte();mostra(null);if(dove)L.vista(dove),vistePremi()}
function nuovaP(nome,s=VUOTA(),x={}){const id=uid();D.P[id]={nome,chi:D.chi||'',nota:'',s,t:Date.now(),...x};return id}

/* ---------- catalogo ---------- */
let cat=0,cerca='';const NOMI=Object.keys(TIPI),schede=[...CATEGORIE.map(c=>c[1]),'Da rimettere'],COL=10,RIGHE=Math.ceil(NOMI.length/COL),liscia=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const testoDi=Object.fromEntries(NOMI.map(t=>{const d=TIPI[t];return[t,liscia([d.n,CATEGORIE.find(c=>c[0]===d.cat)[1],...(d.g||[]),...(d.disegni?d.c.map(c=>c[0]):[])].join(' '))]}));
$('cerca').addEventListener('input',()=>{cerca=liscia($('cerca').value.trim());carte();$('carte').scrollLeft=0});
$('cat').append(...schede.map((n,i)=>el('button',{id:'cat'+i,role:'tab',textContent:n,onclick(){cat=i;cerca=$('cerca').value='';carte();$('carte').scrollLeft=0}})));
function carte(){[...$('cat').children].forEach((b,i)=>b.setAttribute('aria-selected',!cerca&&i===cat));const C=$('carte');
  const tolti=[...L.OGG.values()].filter(h=>h.ex&&h.tolto);$('cat'+CATEGORIE.length).textContent='Da rimettere'+(tolti.length?` (${tolti.length})`:'');
  if(!cerca&&cat===CATEGORIE.length){C.replaceChildren(...(tolti.length?tolti.map(h=>el('button',{style:'grid-template-rows:auto;align-content:center',onclick(){L.rimetti(h);registra();L.scegli(h);carte();dì(h.nome+' è di nuovo al suo posto')}},el('span',{textContent:h.nome}),el('small',{textContent:'Rimetti'}))):[el('p',{className:'vuoto',textContent:'Qui trovi le cose della sala che togli, per rimetterle al loro posto.'})]));return}
  const V=NOMI.filter(t=>cerca?cerca.split(/\s+/).every(p=>testoDi[t].includes(p)):TIPI[t].cat===CATEGORIE[cat][0]);const muri=cerca?cerca.split(/\s+/).every(p=>'imbiancare imbianca pareti muri muro muffa scrostature vernice pittura bianco macchie umidita'.includes(p)):CATEGORIE[cat][0]==='mur';if(!V.length&&!muri)return C.replaceChildren(el('p',{className:'vuoto',textContent:'Niente con questo nome. Prova con una parola sola, per esempio «marmo» o «felce».'}));
  C.replaceChildren(...(muri?[el('button',{id:'imbianca','aria-pressed':L.imbiancata,async onclick(){const si=!L.imbiancata;this.disabled=true;try{await L.imbianca(si);registra();dì(si?'Pareti imbiancate: via muffa, macchie e scrostature':'Le pareti sono di nuovo com\'erano')}catch{dì('Non si è caricata: controlla la connessione')}carte()}},el('span',{className:'imb'}),el('span',{},el('b',{textContent:L.imbiancata?'Pareti imbiancate':'Imbianca le pareti'}),el('small',{textContent:L.imbiancata?'tocca per togliere':'circa '+euro(IMBIANCA.p)})))]:[]),...V.map(t=>{const d=TIPI[t],i=NOMI.indexOf(t),f=el('span',{className:'fig'}),p=Math.min(...d.p),P=Math.max(...d.p);f.style.backgroundPosition=`${i%COL/(COL-1)*100}% ${Math.floor(i/COL)/(RIGHE-1)*100}%`;
    return el('button',{id:'t-'+t,onclick(){aggiungi(t)}},f,el('span',{},el('b',{textContent:d.n}),el('small',{textContent:P?(p===P?'circa '+euro(P):`da ${euro(p)}`):prezzo0(d)})))}))}
const prezzo0=d=>d.nota||(['cer','qua'].includes(d.cat)?'dei soci':'da recuperare');
const PRIMA={zincato:1,maioliche:1,capasone:1,marmorett:1,marmoferro:1,tovaglia:1,kentia:1,mensola:2,tela:1,credenza:1,panca:1,libreria:1,falangio:1,felce:1,bottiglia:1,vaso:1,anfora:1,pumo:1,piatti:1,arco:1,fascia:1};
function aggiungi(t){const d=TIPI[t];if(L.OGG.size>420)return dì('Hai già messo tantissime cose: togline qualcuna prima di aggiungere');const alto=L.vistaOra==='pianta';if(d.k==='m'&&alto){L.vista('fondo',true);vistePremi()}const h=L.aggiungi(t,PRIMA[t]||0,0);carte();
  const dove=h.posto.m?'Sulla '+MURI[h.posto.m].nome:h.posto.p!==undefined?'Su: '+L.OGG.get(h.posto.p).nome:'A terra';dì(dove+'. Trascina per spostare')}

/* ---------- modifica ---------- */
const cm=v=>Math.round(v*100);function misureTesto(h){if(!h)return;const b=h.box,w=cm(b.max.x-b.min.x),a=cm(b.max.y-b.min.y),p=cm(b.max.z-b.min.z);let t=h.def.raggio?`altezza circa ${cm(altezza(h))} cm con il vaso`:h.def.base||h.k==='m'&&p<7?`${w} × ${a} cm`:`${w} × ${p} cm, alto ${a}`;if(h.posto.m&&!h.def.base)t+=`, a ${cm(h.posto.y+b.min.y)} cm da terra`;$('md').textContent=t}
const altezza=h=>{let m=0;h.corpo.children.forEach(c=>{if(c.userData.ombra)return;c.geometry.computeBoundingBox();m=Math.max(m,c.geometry.boundingBox.max.y)});return m};
/* tenendo premuto si ripete */
function tieni(b,f){let t=0,n=0;const via=()=>{clearTimeout(t);if(n){n=0;registra();mostra(L.scelto,true)}},un=()=>{f();n++;t=setTimeout(un,n<2?380:70)};b.addEventListener('pointerdown',e=>{if(e.button)return;e.preventDefault();b.setPointerCapture?.(e.pointerId);un()});['pointerup','pointercancel','lostpointercapture'].forEach(x=>b.addEventListener(x,via));b.addEventListener('click',e=>{if(e.detail===0){f();registra()}});b.addEventListener('contextmenu',e=>e.preventDefault())}
/* anteprime dei disegni per scegliere la tela */
const MINI=new Map(),miniatura=k=>{if(!MINI.has(k)){const c=document.createElement('canvas');c.width=c.height=96;DIS[typeof k==='string'?k:'segno'](c.getContext('2d'),96,96,k);MINI.set(k,c.toDataURL())}return MINI.get(k)};
let perChi=null;function mostra(h,stesso){$('agg').hidden=!!h;$('mod').hidden=!h;$('avv').textContent=h?L.avviso(h):'';if(!h){perChi=null;return}$('mn').textContent=h.nome;misureTesto(h);const d=h.def;
  const firma=h.id+JSON.stringify(h.dati||'')+!!h.spostato;if(stesso&&firma===perChi)return;perChi=firma;
  const G=!h.ex&&d.g?.length>1?d.g:[],C=!h.ex&&d.c?.length>1?d.c:[];$('mis').hidden=!G.length;$('col').hidden=!C.length;
  $('mis').replaceChildren(...G.map((n,i)=>el('button',{textContent:n,'aria-pressed':h.dati.g===i,onclick(){L.cambia(h,'g',i);registra();mostra(h)}})));
  $('col').replaceChildren(...C.map(([n,x],i)=>{const b=el('button',{'aria-label':n,title:n,'aria-pressed':h.dati.c===i,onclick(){L.cambia(h,'c',i);registra();mostra(h)}});if(d.disegni){b.className='dis';b.style.backgroundImage=`url(${miniatura(d.disegni[i])})`}else b.style.background=x;return b}));$('col').querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'center'});
  const B=(k,n,f,rip,cl='')=>{const b=el('button',{id:'az-'+k,className:cl},icona(k),n);rip?tieni(b,f):b.onclick=f;return b},q=.05,mu=!!h.posto.m,A=[];
  A.push(B('sx','Sinistra',()=>L.sposta(h,-q,0),1),B('dx','Destra',()=>L.sposta(h,q,0),1));if(!d.base)A.push(B('su',mu?'Alza':'Indietro',()=>L.sposta(h,0,q),1),B('giu',mu?'Abbassa':'Avanti',()=>L.sposta(h,0,-q),1));
  if(!mu)A.push(B('rs','Gira',()=>L.ruota(h,Math.PI/12),1),B('rd','Gira',()=>L.ruota(h,-Math.PI/12),1));
  if(!h.ex)A.push(B('dup','Copia',()=>{L.duplica(h);dì('Copia aggiunta')}));else if(h.spostato)A.push(B('casa','Com\'era',()=>{L.rimetti(h);registra();mostra(h)}));
  A.push(B('via','Togli',()=>togli(h),0,'via'));$('az').replaceChildren(...A)}
function togli(h){const n=L.figli(h).length;L.togli(h);registra();mostra(null);carte();dì(h.nome+(n?' e quello che ci stava sopra: tolti':' è via')+'. Con la freccia in alto annulli',4500)}
$('fatto').onclick=()=>{L.scegli(null);carte()};
addEventListener('keydown',e=>{if(document.querySelector('dialog[open]')||/INPUT|TEXTAREA/.test(e.target.tagName))return;const h=L.scelto,m=e.ctrlKey||e.metaKey;if(m&&e.key.toLowerCase()==='z'){e.preventDefault();return vai(e.shiftKey?1:-1)}if(m&&e.key.toLowerCase()==='y'){e.preventDefault();return vai(1)}if(!h||m)return;
  const F={ArrowLeft:[-.05,0],ArrowRight:[.05,0],ArrowUp:[0,.05],ArrowDown:[0,-.05]}[e.key];if(F&&!(e.target.closest?.('#pan,#viste'))){e.preventDefault();L.sposta(h,...F);registra();mostra(h,true)}else if(e.key.toLowerCase()==='r'&&!h.posto.m){L.ruota(h,Math.PI/12);registra();mostra(h,true)}else if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();togli(h)}else if(e.key==='Escape')$('fatto').click()});

/* ---------- viste ---------- */
const VV=[['spaccato','Spaccato'],['pianta','Pianta'],['ingresso',"Dall'ingresso"],['fondo','Fondo'],['nord','Attrezzi'],['sud','Stampi'],['ovest','Torni']];
const vistePremi=()=>[...$('viste').children].forEach(b=>b.dataset.v&&b.setAttribute('aria-pressed',b.dataset.v===L.vistaOra));
$('viste').append(...VV.map(([v,n])=>{const b=el('button',{id:'v-'+v,textContent:n,onclick(){L.vista(v);vistePremi()}});b.dataset.v=v;return b}),el('button',{id:'sera',textContent:'Luce di sera','aria-pressed':false,async onclick(){const s=!L.notte;this.disabled=true;dì('Cambio la luce',0);try{await L.sera(s);this.setAttribute('aria-pressed',s);dì('',1)}catch{dì('Luce di sera non disponibile senza connessione')}this.disabled=false}}));

/* ---------- proposte ---------- */
$('ind').onclick=()=>vai(-1);$('ava').onclick=()=>vai(1);
document.querySelectorAll('[data-chiudi]').forEach(b=>b.onclick=()=>b.closest('dialog').close());document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d)d.close()}));
function apriNome(){const p=corr();$('iNome').value=p.nome;$('iChi').value=p.chi;$('iNota').value=p.nota;$('dNome').showModal()}
$('nome').onclick=apriNome;for(const[i,k]of[['iNome','nome'],['iChi','chi'],['iNota','nota']])$(i).addEventListener('input',()=>{const p=corr();segna(p);p[k]=$(i).value||(k==='nome'?'Senza nome':'');if(k==='chi')D.chi=p.chi;salva();testata()});
let sicuro=null;function elenco(){const ids=Object.keys(D.P).sort((a,b)=>D.P[b].t-D.P[a].t);$('elenco').replaceChildren(...ids.map(id=>{const p=D.P[id],n=p.s.it.length,g=new Date(p.t).toLocaleDateString('it-IT',{day:'numeric',month:'short'});
  const a=el('button',{onclick(){apriP(id);$('dTutte').close()}},el('b',{textContent:p.nome}),el('small',{textContent:[p.chi&&'di '+p.chi,n+(n===1?' aggiunta':' aggiunte'),g,ATTIVO&&(p.mandata?'mandata ai soci':p.da&&p.arch===undefined?'':p.arch&&!p.da?'salvata in archivio':'')].filter(Boolean).join(', ')}));
  return el('li',{className:id===D.corr?'ora':''},a,el('button',{className:'ic','aria-label':'Fai una copia di '+p.nome,title:'Fai una copia',onclick(){const c=nuovaP((p.nome+' (copia)').slice(0,50),structuredClone(p.s),{chi:D.chi||p.chi,nota:p.nota});apriP(c);elenco()}},icona('dup')),
    sicuro===id?el('button',{className:'se',style:'color:var(--rosso)',textContent:'Elimina',onclick(){sicuro=null;if(D.P[id].arch)(D.via||=[]).push(D.P[id].cod);delete D.P[id];if(ATTIVO)setTimeout(spedisci,0);if(id===D.corr){const r=Object.keys(D.P)[0];apriP(r||nuovaP('La mia proposta'))}salva();elenco()}}):el('button',{className:'ic','aria-label':'Elimina '+p.nome,title:'Elimina',onclick(){sicuro=id;elenco()}},icona('via')))}))}
$('tutte').onclick=()=>{sicuro=null;elenco();$('errCod').hidden=true;$('dTutte').showModal();if(ATTIVO)dagliAltri()};
async function dagliAltri(){const U=$('soci'),riga=(t,b)=>U.replaceChildren(el('li',{},el('p',{className:'nota',textContent:t}),...(b?[b]:[])));riga('Carico le proposte');await spedisci();elenco();let d;try{d=await chiedi();if(!d.ok)throw 0}catch{return riga('L\'elenco non risponde.',el('button',{className:'se',textContent:'Riprova',onclick:dagliAltri}))}
  if(!d.proposte.length)return riga('Ancora nessuna. Per mandare la tua tocca Presenta.');
  U.replaceChildren(...d.proposte.map(p=>el('li',{},el('button',{async onclick(){this.disabled=true;try{const r=await chiedi(null,{id:p.id});if(!r.ok)throw 0;await ricevi(r.proposta,p.id);$('dTutte').close()}catch{this.disabled=false;dì('La proposta non si è aperta');this.querySelector('small').textContent='Non si è aperta: tocca per riprovare'}}},el('b',{textContent:p.nome}),el('small',{textContent:[p.chi&&'di '+p.chi,p.aggiunte+(p.aggiunte===1?' aggiunta':' aggiunte'),p.spesa&&euro(p.spesa),p.quando&&new Date(p.quando).toLocaleDateString('it-IT',{day:'numeric',month:'short'})].filter(Boolean).join(', ')})))))}
$('nuova').onclick=()=>{apriP(nuovaP('La mia proposta'),'spaccato');$('dTutte').close();dì('Si riparte dalla sala com\'è oggi')};

/* ---------- codice da mandare ---------- */
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},da64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const passa=async(u,S)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(S)).arrayBuffer());
async function codifica(p){const it=p.s.it.map(d=>[d.i,NOMI.indexOf(d.t)<0?d.t:d.t,d.g,d.c,...(d.m?['m',d.m,d.s,d.y]:d.p!==undefined?['p',d.p,d.k,d.px,d.pz,d.r||0]:['t',d.x,d.z,d.r||0])]),u=new TextEncoder().encode(JSON.stringify([1,p.nome,p.chi,p.nota,p.s.ex,it,...(p.s.w?[1]:[])]));
  try{return'LAB1.'+b64(await passa(u,new CompressionStream('deflate-raw')))}catch{return'LAB0.'+b64(u)}}
/* quello che arriva da fuori si controlla pezzo per pezzo */
const num=(v,a,b)=>{v=+v;if(!Number.isFinite(v))throw Error('numero');return Math.min(b,Math.max(a,v))},testo=(v,n)=>String(v??'').slice(0,n);
async function decodifica(t){const m=String(t).match(/LAB([01])\.([\w-]+)/);if(!m)throw Error('codice');let u=da64(m[2]);if(m[1]==='1'){const r=new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(),K=[];let n=0;for(;;){const{done,value}=await r.read();if(done)break;n+=value.length;if(n>4e5)throw Error('troppo grande');K.push(value)}u=new Uint8Array(await new Blob(K).arrayBuffer())}
  const[v,nome,chi,nota,ex,it,w]=JSON.parse(new TextDecoder().decode(u));if(v!==1||!Array.isArray(it))throw Error('versione');const E={};for(const k in ex||{}){if(!Object.hasOwn(ESISTENTI,k))continue;const q=ex[k];if(q===0)E[k]=0;else if(q&&Object.hasOwn(MURI,q.m??''))E[k]={m:q.m,s:num(q.s,0,12),y:num(q.y,0,4)};else if(q&&q.x!==undefined)E[k]={x:num(q.x,-7,7),z:num(q.z,-3,3),r:num(q.r||0,-7,7)}}
  const V=[],ids=new Set();for(const a of it.slice(0,420)){const[i,t,g,c,k,...r]=a;if(!Object.hasOwn(TIPI,t)||!Number.isInteger(i)||ids.has(i))continue;const d=TIPI[t],o={i,t,g:num(g,0,(d.g?.length||1)-1)|0,c:num(c,0,(d.c?.length||1)-1)|0};if(k==='m'){if(!Object.hasOwn(MURI,r[0]))continue;Object.assign(o,{m:r[0],s:num(r[1],0,12),y:num(r[2],0,4)})}else if(k==='p')Object.assign(o,{p:typeof r[0]==='number'?r[0]:testo(r[0],20),k:num(r[1],0,9)|0,px:num(r[2],-2,2),pz:num(r[3],-1,1),r:num(r[4],-7,7)});else Object.assign(o,{x:num(r[0],-7,7),z:num(r[1],-3,3),r:num(r[2],-7,7)});ids.add(i);V.push(o)}
  /* niente oggetti appoggiati su chi non c'è, né uno sull'altro in tondo */const su=new Map(V.map(o=>[o.i,o]));const ok=o=>{let q=o,n=0;while(q.p!==undefined){if(typeof q.p==='string')return Object.hasOwn(ESISTENTI,q.p);q=su.get(q.p);if(!q||++n>6)return false}return true};
  return{nome:testo(nome,50)||'Proposta ricevuta',chi:testo(chi,50),nota:testo(nota,500),s:{v:1,ex:E,it:V.filter(ok),...(w===1?{w:1}:{})}}}
/* num: il numero nell'elenco dei soci. La propria si apre com'è; quella di un altro, già aperta prima, si aggiorna invece di raddoppiare */
async function ricevi(t,num){const p=await decodifica(t);if(num){const io=Object.keys(D.P).find(k=>D.P[k].num===num);if(io)return apriP(io,'ingresso');const su=Object.keys(D.P).find(k=>D.P[k].rif===num&&D.P[k].ricevuta);if(su){const c=JSON.stringify(D.P[su].s)!==JSON.stringify(p.s);Object.assign(D.P[su],{nome:p.nome,chi:p.chi,nota:p.nota,s:p.s,t:Date.now()});apriP(su,'ingresso');return dì(c?'Aggiornata con le ultime modifiche':'È già l\'ultima versione')}}
  const f=JSON.stringify(p.s),gia=Object.keys(D.P).find(k=>JSON.stringify(D.P[k].s)===f&&D.P[k].nome===p.nome);const id=gia||nuovaP(p.nome,p.s,{chi:p.chi,nota:p.nota,ricevuta:1});if(num&&D.P[id].ricevuta)D.P[id].rif=num;apriP(id,'ingresso');dì(p.chi?`Proposta di ${p.chi}. Se la cambi, modifichi solo la tua copia`:'Se la cambi, modifichi solo la tua copia',6000)}
$('apri').onclick=async()=>{const e=$('errCod');e.hidden=true;try{await ricevi($('incolla').value);$('incolla').value='';$('dTutte').close()}catch{e.textContent='Il codice non è completo. Copia tutto il messaggio ricevuto e riprova.';e.hidden=false}};

/* ---------- presenta ---------- */
const conta=s=>{const M=new Map();s.it.forEach(d=>{const t=TIPI[d.t],k=d.t+d.g;if(!M.has(k))M.set(k,{n:t.n+(t.g?.length>1?', '+t.g[d.g].toLowerCase():''),q:0,p:t.p[d.g]||0,z:prezzo0(t),cat:CATEGORIE.findIndex(c=>c[0]===t.cat)});M.get(k).q++});return[...(s.w?[{n:IMBIANCA.n,q:1,p:IMBIANCA.p,cat:-1}]:[]),...M.values()].sort((a,b)=>a.cat-b.cat)};
let scatti=[],daMandare='';const messaggio=async p=>{const c=await codifica(p);return WEB?`${location.origin}${location.pathname}#p=${c}`:`Proposta per la sala Lab: «${p.nome}»${p.chi?' di '+p.chi:''}.\nPer vederla apri «Arreda la sala Lab», tocca l'elenco delle proposte in alto e incolla questo messaggio.\n${c}`};
$('pres').onclick=()=>{const p=corr();/* il testo si prepara subito: su iPhone la copia deve partire nell'istante del tocco */$('copia').disabled=true;messaggio(p).then(t=>{daMandare=t;$('copia').disabled=false});L.scegli(null);carte();$('h3').textContent=p.nome;$('pChi').textContent=p.chi?'Proposta di '+p.chi:'Aggiungi il tuo nome, così si sa di chi è';$('pNota').textContent=p.nota;$('pNota').hidden=!p.nota;$('esito').textContent='';$('lCod').hidden=true;$('copia').textContent=WEB?'Copia il link da mandare':'Copia il messaggio da mandare';
  const c=L.cam.position.clone(),t=L.ctl.target.clone(),v=L.vistaOra;scatti=['ingresso','fondo','spaccato'].map(n=>{L.vista(n,true);return L.foto(1200,750)});L.vista(v,true);L.cam.position.copy(c);L.ctl.target.copy(t);L.ctl.update();
  $('foto').replaceChildren(...scatti.map((u,i)=>el('img',{src:u,alt:['Dall\'ingresso','Il fondo della sala','Dall\'alto'][i]})));
  const R=conta(p.s),tot=spesa(p.s),ex=Object.entries(p.s.ex),N=f=>ex.filter(f).map(([k])=>ESISTENTI[k].n).join(', '),via=N(([,q])=>q===0),mo=N(([,q])=>q!==0),K=[];
  if(R.length)K.push(el('h3',{textContent:'Cosa si aggiunge'}),el('table',{className:'el'},el('tbody',{},...R.map(r=>el('tr',{},el('td',{textContent:(r.q>1?r.q+' × ':'')+r.n}),el('td',{textContent:r.p?euro(r.p*r.q):r.z}))),el('tr',{},el('td',{textContent:'Spesa stimata'}),el('td',{textContent:'circa '+euro(tot)})))),el('p',{className:'nota',textContent:'Stime indicative per i materiali, da verificare prima di comprare.'}));
  if(mo)K.push(el('h3',{textContent:'Cosa si sposta'}),el('p',{textContent:mo}));if(via)K.push(el('h3',{textContent:'Cosa si toglie'}),el('p',{textContent:via}));if(!K.length)K.push(el('p',{className:'nota',textContent:'Non hai ancora cambiato niente: questa è la sala di oggi.'}));
  $('riass').style.cssText='display:grid;gap:12px';$('riass').replaceChildren(...K);if(ATTIVO)statoMandata();$('dPres').showModal()};
$('modNome').onclick=()=>{$('dPres').close();apriNome()};
/* mandare ai soci: la proposta entra nell'elenco della pagina; le modifiche dopo arrivano da sole */
const statoMandata=()=>{const p=corr();$('manda').hidden=!!p.mandata;$('ritira').hidden=!p.mandata;$('pMan').textContent=p.mandata?'È nell\'elenco delle proposte dei soci. Se la cambi si aggiorna da sola.':'Entra nell\'elenco che vede chi ha il link di questa pagina, con il nome che hai scritto.'};
async function cambiaMandata(si){const p=corr(),b=$(si?'manda':'ritira');if(si&&!p.chi){$('dPres').close();apriNome();$('iChi').focus();$('dNome').addEventListener('close',()=>{if(corr().chi){$('pres').click();cambiaMandata(true)}},{once:true});return}
  b.disabled=true;if(p.ricevuta)segna(p);p.mandata=si?1:0;segna(p);salva();clearTimeout(tArch);$('pMan').textContent='Un momento';if(inCorso)await inCorso;const ok=await spedisci();b.disabled=false;statoMandata();if(!ok)$('pMan').textContent='Non c\'è connessione. Parte da sola appena riapri questa pagina con internet.'}
$('manda').onclick=()=>cambiaMandata(true);$('ritira').onclick=()=>cambiaMandata(false);
if(ATTIVO){$('bMan').hidden=false;$('dSoci').hidden=false;$('copia').className='se';$('dove').textContent='Si salvano da sole, qui sul dispositivo e nell\'archivio dell\'associazione. Se ne elimini una, nell\'archivio resta una copia.'}
$('copia').onclick=async()=>{const t=daMandare;$('codice').value=t;try{await navigator.clipboard.writeText(t);$('esito').textContent='Copiato. Incollalo su WhatsApp o dove vuoi.'}catch{$('lCod').hidden=false;$('codice').focus();$('codice').select();$('esito').textContent=''}};
$('salvaF').onclick=async()=>{const n='proposta-sala-lab.jpg';try{if(WEB){el('a',{href:scatti[0],download:n}).click();return}const d=await window.claude.use('downloads');if(!d)throw 0;await d.save({filename:n,data:new Blob([Uint8Array.from(atob(scatti[0].split(',')[1]),x=>x.charCodeAt(0))],{type:'image/jpeg'})})}catch{$('esito').textContent='Qui non si può salvare il file: tieni premuta l\'immagine, oppure fai uno screenshot.'}};

/* ---------- si parte: sempre dalla sala di oggi, o da dove si era rimasti ---------- */
window.addEventListener('hashchange',()=>{if(/#p=/.test(location.hash))ricevi(location.hash).then(()=>history.replaceState(null,'',location.pathname)).catch(()=>dì('Il link della proposta non è completo'))});
if(!corr())D.corr=Object.keys(D.P)[0]||nuovaP('La mia proposta');apriP(D.corr);vistePremi();
if(WEB&&/#p=/.test(location.hash))try{await ricevi(location.hash);history.replaceState(null,'',location.pathname);vistePremi()}catch{dì('Il link della proposta non è completo',6000)}else dì('Tocca un oggetto per sceglierlo, poi trascinalo',7000);
navigator.storage?.persist?.().catch(()=>{});
/* le proposte fatte prima che ci fosse l'archivio ci entrano adesso */
if(ATTIVO)for(const p of Object.values(D.P))if(!p.arch&&!p.da&&!p.ricevuta&&(p.s.it.length||p.s.w||Object.keys(p.s.ex).length))p.da=1;
if(ATTIVO)setTimeout(spedisci,1500);
/* se era rimasta aperta la proposta di un altro, si prende l'ultima versione */
if(ATTIVO&&corr().ricevuta&&corr().rif){const io=D.corr,p=corr();chiedi(null,{id:p.rif}).then(async r=>{if(!r.ok)return;const n=await decodifica(r.proposta);if(D.corr!==io||!p.ricevuta||JSON.stringify(n.s)===JSON.stringify(p.s))return;Object.assign(p,{nome:n.nome,chi:n.chi,nota:n.nota,s:n.s,t:Date.now()});apriP(io);dì(`${n.chi||'Chi l\'ha fatta'} ha cambiato la proposta: questa è l'ultima versione`,6000)}).catch(()=>{})}
window.APP={L,D:()=>D,spedisci,codifica,decodifica,corr,ricevi};
