/* Prenotazioni della serata: esegue tools/prenotazioni.gs con un Foglio Google finto e due telefoni simulati. Col server su 8123:
   node tools/verifica/prenotazioni.js [cartella per le schermate]. Non prova Google: permessi e pubblicazione si controllano dopo averlo installato */
const fs=require('fs'),path=require('path'),vm=require('vm'),{chromium,devices}=require('playwright');const OUT=process.argv[2];
const F={};let blocchi=0;
const foglio=nome=>{const R=F[nome]=[];return{getRange:(r,c,n,m)=>({setValues:v=>v.forEach((q,i)=>{R[r-1+i]=q.map(x=>typeof x==='string'&&x[0]==="'"?x.slice(1):x)}),getValues:()=>R.slice(r-1,r-1+n).map(q=>q.slice(c-1,c-1+m))}),getLastRow:()=>R.length,deleteRow:k=>R.splice(k-1,1)}};
const fogli={},cx=vm.createContext({SpreadsheetApp:{getActive:()=>({getSheetByName:n=>fogli[n]||null,insertSheet:n=>fogli[n]=foglio(n)}),flush(){}},LockService:{getScriptLock:()=>({tryLock:()=>{blocchi++;return true},releaseLock(){blocchi--}})},ContentService:{MimeType:{JSON:'j'},createTextOutput:t=>({setMimeType:()=>t})}});
vm.runInContext(fs.readFileSync(path.join(__dirname,'../prenotazioni.gs'),'utf8'),cx);
const get=()=>JSON.parse(cx.doGet()),post=q=>JSON.parse(cx.doPost({postData:{contents:typeof q==='string'?q:JSON.stringify(q)}}));
let male=0;const vero=(n,c,x='')=>{console.log(c?'ok  ':'MALE',n,c?'':x);if(!c)male++};const K=i=>('codice'+i).padEnd(24,'x');
{ // lo script da solo
  vero('vuoto',get().occupati.length===0&&get().aperte);
  vero('prenota',post({azione:'prenota',codice:K(1),posti:['A1','A2'],nome:'=1+1',telefono:'+39 333'}).ok&&F.Prenotazioni[1][1]==='=1+1');
  vero('ripetuta non raddoppia',post({azione:'prenota',codice:K(1),posti:['A1','A2'],nome:'x'}).ok&&F.Prenotazioni.length===3);
  const d=post({azione:'prenota',codice:K(2),posti:['A2','A3'],nome:'y'});vero('posto preso, niente a metà',!d.ok&&d.presi.join()==='A2'&&F.Prenotazioni.length===3);
  vero('sigle sbagliate',['A7','E6','H1','A0','__proto__'].every(p=>!post({azione:'prenota',codice:K(3),posti:[p],nome:'y'}).ok));
  vero('senza nome, vuota, corpo rotto, codice corto',!post({azione:'prenota',codice:K(3),posti:['B1'],nome:' '}).ok&&!post({azione:'prenota',codice:K(3),posti:[],nome:'y'}).ok&&!post('{').ok&&!post({azione:'prenota',codice:'x',posti:['B1'],nome:'y'}).ok);
  vero('troppi',post({azione:'prenota',codice:K(3),posti:['C1','C2','C3','C4','C5','C6','C7'],nome:'y'}).errore==='troppi');
  vero('disdetta di un altro',post({azione:'disdici',codice:K(9)}).occupati.length===2);
  vero('niente dati personali in uscita',!/333|codice1|1\+1/.test(cx.doGet()));
  F.Impostazioni[0][1]='no';vero('chiuse',post({azione:'prenota',codice:K(4),posti:['B1'],nome:'y'}).errore==='chiuse'&&!get().aperte);F.Impostazioni[0][1]='sì';
  F.Prenotazioni.push([' b1 ','','','','']);vero('riga a mano',get().occupati.includes('B1'));
  vero('disdetta',post({azione:'disdici',codice:K(1)}).occupati.join()==='B1');vero('blocco sempre rilasciato',blocchi===0)}
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),U='https://archivio.test/exec';let giu=false;
  const apri=async q=>{const c=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:OUT?2:1}),p=await c.newPage();p.on('pageerror',e=>vero('errore nella pagina',false,e.message));p.on('console',m=>m.type()==='error'&&!/ERR_FAILED|Failed to load/.test(m.text())&&vero('console',false,m.text()));
    if(!q)await p.route(/prenota\.js/,async r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(path.join(__dirname,'../../serata/prenota.js'),'utf8').replace(/const ARCHIVIO='[^']*'/,`const ARCHIVIO='${U}'`)}));
    await p.route(U,r=>giu?r.abort():r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:r.request().method()==='POST'?cx.doPost({postData:{contents:r.request().postData()}}):cx.doGet()}));
    await p.goto(`http://localhost:${process.env.MAPPA_PORTA||8123}/serata/${q||''}`);await p.waitForFunction(()=>window.pronto,null,{timeout:50000});await p.evaluate(()=>serata.vista('alto',true));await p.waitForTimeout(700);
    p.siede=async id=>{const [x,y]=await p.evaluate(id=>{const q=serata.posti.find(p=>p.id===id),v=new serata.THREE.Vector3(q.x,.46,q.z).project(serata.cam);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]},id);await p.touchscreen.tap(x,y)};
    p.foto=n=>OUT&&p.waitForTimeout(400).then(()=>p.screenshot({path:`${OUT}/pren-${n}.png`}));p.st=()=>p.evaluate(()=>serata.stato);return p};
  const [p,q]=await Promise.all([apri(),apri()]);
  vero('B1 già preso, 40 liberi',(await p.locator('#n').innerText())==='40');
  await p.siede('B1');vero('preso non si sceglie',/già prenotato/.test(await p.locator('#avviso').innerText())&&!(await p.st()).scelti.length);
  await p.siede('C2');await p.siede('C3');await q.siede('C3');await p.siede('D4');await p.siede('D4');vero('scelta di più posti',(await p.st()).scelti.join()==='C2,C3',(await p.st()).scelti);await p.foto('scelta');
  await p.tap('#prenota');await p.tap('#conferma');vero('nome obbligatorio',/nome/.test(await p.locator('#errore').innerText()));
  await p.fill('#nome','Prova Uno');giu=true;await p.tap('#conferma');await p.waitForFunction(()=>/perso/.test(document.querySelector('#errore').textContent));vero('rete giù: detto',true);await p.foto('modulo');giu=false;
  await p.tap('#conferma');await p.waitForFunction(()=>serata.stato.miei.length===2);vero('prenotata una volta sola',F.Prenotazioni.filter(r=>r[1]==='Prova Uno').length===2);await p.foto('fatto');
  await q.tap('#prenota');await q.fill('#nome','Prova Due');await q.tap('#conferma');await q.waitForFunction(()=>/altra persona/.test(document.querySelector('#avviso').textContent));vero('stessa sedia: la seconda persona la perde',!(await q.st()).scelti.length&&!F.Prenotazioni.some(r=>r[1]==='Prova Due'));await q.foto('perso');
  await p.reload();await p.waitForFunction(()=>window.pronto&&serata.stato.miei.length===2,null,{timeout:50000});vero('ricorda i miei posti',true);
  await p.tap('#disdici');await p.waitForTimeout(200);await p.tap('#disdici');await p.waitForFunction(()=>!serata.stato.miei.length);vero('disdetta',!F.Prenotazioni.some(r=>r[1]==='Prova Uno'));
  const z=await apri('?prova');await z.siede('E3');await z.tap('#prenota');await z.fill('#nome','Io');await z.tap('#conferma');await z.waitForFunction(()=>serata.stato.miei.length===1);vero('modalità prova',true);await z.foto('prova');
  await b.close();console.log(male?`${male} controlli falliti`:'tutto a posto');process.exit(male?1:0)})().catch(e=>{console.error('MALE',e.message.slice(0,600));process.exit(1)});
