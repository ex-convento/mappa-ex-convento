/* Classifica del gioco (giro 190): esegue tools/classifica.gs con un Foglio Google finto, poi la pagina gatta/classifica/ e la scheda del gioco su telefoni simulati.
   Col server su 8123: node tools/verifica/gatta_classifica.js [cartella per le schermate]. Non prova Google: permessi e pubblicazione si controllano dopo averlo installato */
const fs=require('fs'),path=require('path'),vm=require('vm');const {apri,errori,BASE,veloce}=require('../schermate_comune.js');const OUT=process.argv[2];
const F={},fogli={},CACHE={};let blocchi=0;
const foglio=nome=>{const R=F[nome]=[];return{getRange:(r,c,n,m)=>({setValues:v=>v.forEach((q,i)=>{R[r-1+i]=q.map(x=>typeof x==='string'&&x[0]==="'"?x.slice(1):x)}),getValues:()=>R.slice(r-1,r-1+n).map(q=>q.slice(c-1,c-1+m))}),getLastRow:()=>R.length,deleteRow:k=>R.splice(k-1,1)}};
const cx=vm.createContext({SpreadsheetApp:{getActive:()=>({getSheetByName:n=>fogli[n]||null,insertSheet:n=>fogli[n]=foglio(n)}),flush(){}},CacheService:{getScriptCache:()=>({get:k=>CACHE[k]||null,put:(k,v)=>{CACHE[k]=v}})},
  LockService:{getScriptLock:()=>({tryLock:()=>{blocchi++;return true},releaseLock(){blocchi--}})},ContentService:{MimeType:{JSON:'j'},createTextOutput:t=>({setMimeType:()=>t})}});
vm.runInContext(fs.readFileSync(path.join(__dirname,'../classifica.gs'),'utf8'),cx);
const get=()=>JSON.parse(cx.doGet()),post=q=>JSON.parse(cx.doPost({postData:{contents:typeof q==='string'?q:JSON.stringify(q)}}));
let male=0;const vero=(n,c,x='')=>{console.log(c?'ok    ':'ERRORE',n,c?'':x);if(!c)male++};const K=i=>String(i).padStart(32,'a'),S=(i,nome,rotte,scoperte)=>post({azione:'salva',codice:K(i),nome,rotte,scoperte});
{ vero('vuota',get().righe.length===0);
  vero('entra, formula come testo',S(1,' =1+1  x ',5,2).posto===1&&F.Classifica[1][0]==='=1+1 x');
  vero('tiene i numeri più alti',S(1,'=1+1 x',3,4).righe[0].join()==='=1+1 x,5,4'&&F.Classifica.length===2);
  vero('nome di un altro, anche con maiuscole',S(2,'=1+1 X',9,9).errore==='preso'&&F.Classifica.length===2);
  vero('ordine: rotte, poi scoperte',S(2,'Rosa',5,9).posto===1&&S(3,'Lia',50,0).posto===1&&get().righe.map(r=>r[0]).join()==='Lia,Rosa,=1+1 x');
  vero('cambio nome senza doppioni',S(3,'Lia B',0,0).righe[0].join()==='Lia B,50,0'&&F.Classifica.length===4);
  vero('numeri assurdi',S(4,'Furbo',1e9,99).righe[0].join()==='Furbo,2000,10'&&S(5,'Zero',-3,'x').righe.pop().join()==='Zero,0,0');
  vero('richieste sbagliate',!post('{').ok&&!post('null').ok&&!post({azione:'salva',codice:'corto',nome:'x y'}).ok&&!post({azione:'altro',codice:K(6)}).ok&&S(6,' a ',1,1).errore==='nome');
  F.Classifica.find(r=>r[0]==='Furbo')[5]='Sì';vero('nascosto non si vede e non torna',!S(4,'Furbo',3,3).righe.some(r=>r[0]==='Furbo')&&!post({azione:'togli',codice:K(4)}).righe.some(r=>r[0]==='Furbo')&&S(4,'Furbo 2',3,3).posto===0);
  vero('mai i codici',!/aaaa/.test(cx.doGet()+JSON.stringify(S(2,'Rosa',1,1))));
  vero('ci si toglie',!post({azione:'togli',codice:K(5)}).righe.some(r=>r[0]==='Zero')&&!F.Classifica.some(r=>r[0]==='Zero'));
  for(const k in CACHE)CACHE[k]='100';vero('troppi nuovi in un\'ora',S(7,'Nuovo',1,1).errore==='pieno'&&S(2,'Rosa',6,9).ok);for(const k in CACHE)delete CACHE[k];
  for(let i=20;i<32;i++)S(i,'Giocatore '+i,60+i,1);vero('blocco sempre rilasciato',blocchi===0)}
(async()=>{const U='https://archivio.test/exec';let giu=false,inviati=0;
  const nuova=async()=>{const x=await apri(true),p=x.p;
    await p.route(/gatta\/classifica\.js/,r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(path.join(__dirname,'../../gatta/classifica.js'),'utf8').replace(/const ARCHIVIO='[^']*'/,`const ARCHIVIO='${U}'`)}));
    await p.route(U,r=>{if(giu)return r.abort();const m=r.request().method()==='POST';if(m)inviati++;return r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:m?cx.doPost({postData:{contents:r.request().postData()}}):cx.doGet()})});
    x.foto=n=>OUT&&p.waitForTimeout(300).then(()=>p.screenshot({path:`${OUT}/classifica-${n}.png`}));x.testo=()=>p.locator('#tabella').innerText();return x};
  const pagina=async()=>{const x=await nuova(),p=x.p;await p.goto(BASE+'gatta/classifica/');await p.waitForSelector('.cl-tab');vero('pagina: tutti, senza nascosti',await p.locator('.cl-tab tbody tr').count()===get().righe.length&&!/Furbo/.test(await x.testo()));
    vero('pagina: niente scorre di lato',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await x.foto('pagina');
    giu=true;await p.reload();await p.waitForSelector('text=La classifica non risponde');giu=false;await p.tap('text=Riprova');await p.waitForSelector('.cl-tab');vero('pagina: rete giù e riprova',true);await x.b.close()};
  const gioco=async()=>{const x=await nuova(),p=x.p;await p.goto(BASE+'gatta/'+veloce('?stanza=laboratorio'));await p.waitForFunction(()=>window.gatta&&!document.getElementById('load'),null,{timeout:80000});
    await p.evaluate(()=>{for(let i=0;i<7;i++)gatta.scoperte.rotto('piatto')});vero('record nel telefono',await p.evaluate(()=>localStorage.getItem('totore-record')==='7'));
    return{x,p}};
  await pagina();const {x,p}=await gioco();
  await p.tap('#scoperte');await p.waitForSelector('#cl-input');vero('primo record',/primo record/.test(await p.locator('#danni').innerText()));
  await p.locator('#cl-input').scrollIntoViewIfNeeded();vero('Chiudi resta in vista',await p.evaluate(()=>{const r=document.getElementById('chiudi').getBoundingClientRect();return r.top>=0&&r.bottom<140}));
  /* Totore ha finito di posarsi a terra? */
  await p.waitForFunction(()=>{const q=JSON.stringify(gatta.stato().pos),t=performance.now();if(q!==window.QP){window.QP=q;window.QT=t}return t-window.QT>1500},null,{polling:200});
  const q0=await p.evaluate(()=>JSON.stringify(gatta.stato().pos));await p.fill('#cl-input','rosa');await p.tap('.cl-nome button');await p.waitForFunction(()=>/altro giocatore/.test(document.querySelector('.cl-errore').textContent));vero('nome preso: detto',true);await x.foto('modulo');
  await p.fill('#cl-input','');await p.locator('#cl-input').pressSequentially('Wasd fe');await p.keyboard.press('Enter');await p.waitForSelector('.cl-tab .mia');
  {const q1=await p.evaluate(()=>JSON.stringify(gatta.stato().pos));vero('scrivere non muove Totore',q0===q1,q0+' '+q1)}
  vero('in classifica fuori dai primi dieci, con la propria riga',/sei al \d+° posto su \d+/.test(await x.testo())&&await p.locator('.cl-tab tbody tr').count()===11&&F.Classifica.some(r=>r[0]==='Wasd fe'&&r[1]===7),await x.testo());await p.locator('.cl-tab').scrollIntoViewIfNeeded();await x.foto('gioco');
  await p.tap('#chiudi');await p.evaluate(()=>{for(let i=0;i<92;i++)gatta.scoperte.rotto('piatto')});
  /* con tante cose rotte la scheda si apre da sola e aggiorna la classifica: si chiude e se ne rompe un'altra */
  await p.evaluate(()=>gatta.scoperte.guarda(true));vero('la scheda si apre da sola e la riga si aggiorna',await p.waitForFunction(()=>/99/.test(document.querySelector('.cl-tab .mia')?.textContent)).then(()=>true));await p.tap('#chiudi');await p.evaluate(()=>gatta.scoperte.rotto('piatto'));const n0=inviati;
  await p.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));document.dispatchEvent(new Event('visibilitychange'))});await p.waitForFunction(()=>JSON.parse(localStorage.getItem('totore-io')).rotte===100);
  vero('uscendo manda il nuovo record',inviati===n0+1&&F.Classifica.find(r=>r[0]==='Wasd fe')[1]===100);
  await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await p.waitForTimeout(400);vero('niente di nuovo, niente invio',inviati===n0+1);
  await p.goto(BASE+'gatta/classifica/');await p.waitForSelector('.cl-tab .mia');vero('la pagina riconosce il giocatore, primo',/sei al 1° posto/.test(await x.testo()),await x.testo());await x.foto('mia');
  await p.tap('text=Togli il mio nome');await p.tap('text=Sicuro?');await p.waitForSelector('#cl-input');vero('tolto',!F.Classifica.some(r=>r[0]==='Wasd fe')&&await p.evaluate(()=>localStorage.getItem('totore-record')==='100'));
  const e=errori(x.err);vero('errori della pagina: '+e,e==='ok');
  await x.b.close();console.log(male?`${male} controlli falliti`:'tutto a posto');process.exit(male?1:0)})().catch(e=>{console.error('ERRORE',e.message.slice(0,600));process.exit(1)});
