/* +1 e banner del gioco (gatta/feste.js, giro 193): il contatore finisce giusto, i banner vanno uno alla volta, il record si festeggia una volta sola,
   non resta niente sullo schermo, e con «riduci movimento» funziona lo stesso. Col server su 8123: node tools/verifica/gatta_feste.js */
const {apri,errori,BASE,veloce}=require('../schermate_comune.js');let male=0;const dice=(ok,t,d='')=>{if(!ok)male++;console.log(ok?'ok   ':'ERRORE',t,ok?'':d)};
const prova=async fermo=>{const nome=fermo?'[movimento ridotto]':'[normale]',{b,p,err}=await apri(true);if(fermo)await p.emulateMedia({reducedMotion:'reduce'});
  await p.route('https://script.google.com/**',r=>r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:'{"ok":true,"righe":[],"giocatori":0,"posto":0}'}));
  await p.addInitScript(()=>localStorage.setItem('totore-record','4'));await p.goto(BASE+'gatta/'+veloce('?stanza=patio'));await p.waitForFunction(()=>window.gatta&&!document.getElementById('load'),null,{timeout:80000});
  /* il disegno si ferma: qui si provano solo le feste, e senza scheda grafica rallenterebbe tutto */
  await p.evaluate(()=>{window.GIOCO.passo=()=>{};window.VISTI=[];new MutationObserver(L=>L.forEach(m=>m.addedNodes.forEach(n=>{if(n.className==='festa'||n.className==='piu')setTimeout(()=>VISTI.push(n.className+': '+n.innerText.replace(/\s+/g,' ')),0)}))).observe(document.getElementById('feste'),{childList:true})});
  dice(await p.evaluate(()=>document.getElementById('rotte').hidden),nome+' contatore nascosto finché non si rompe niente');
  await p.evaluate(async()=>{const S=gatta.scoperte,a=ms=>new Promise(r=>setTimeout(r,ms)),P={x:0,y:-50,z:0};S.rotto('piatto',P);S.rotto('piatto',P);S.rotto('ciotola');await a(400);for(let i=0;i<4;i++){S.rotto('vaso',{x:gatta.stato().pos[0],y:.2,z:gatta.stato().pos[2]});await a(150)}S.scoperta('frigo');S.scoperta('frigo')});
  await p.waitForFunction(()=>VISTI.filter(v=>/^festa/.test(v)).length===2&&!document.getElementById('feste').children.length,null,{timeout:25000}).catch(()=>{});
  const r=await p.evaluate(()=>({n:document.getElementById('rotte').textContent,resta:document.getElementById('feste').children.length,V:VISTI,s:document.getElementById('scoperte').textContent})),B=r.V.filter(v=>/^festa/.test(v)),U=r.V.filter(v=>/^piu/.test(v));
  dice(r.n==='7'&&r.s==='1/10',nome+' contatori giusti',JSON.stringify(r));dice(U[0]==='piu: +3 3 di fila'&&U.reduce((s,v)=>s+ +v.match(/\+(\d+)/)[1],0)===7,nome+' i +N fanno il totale',U);
  dice(B.length===2&&/Nuovo record 5 cose/.test(B[0])&&/Nuova scoperta In cima al frigo/.test(B[1]),nome+' record una volta, poi la scoperta',B);dice(!r.resta,nome+' non resta niente',r.resta);
  await p.locator('#rotte').tap();dice(await p.evaluate(()=>gatta.scoperte.aperta),nome+' il contatore apre il conto dei danni');
  await p.evaluate(()=>{gatta.scoperte.rotto('vaso');gatta.scoperte.scoperta('sedia')});await p.waitForTimeout(700);
  dice(await p.evaluate(()=>!document.querySelector('.festa')&&document.getElementById('rotte').textContent==='8'),nome+' con la scheda aperta il banner aspetta');
  await p.locator('#chiudi').tap();dice(await p.waitForSelector('.festa',{timeout:5000}).then(()=>true,()=>false),nome+' e arriva dopo');dice(errori(err)==='ok',nome+' errori della pagina',errori(err));await b.close()};
Promise.all([prova(false),prova(true)]).then(()=>process.exit(male?1:0)).catch(e=>{console.error('ERRORE',e.message.slice(0,500));process.exit(1)});
