/* La scheda in basso si tira su e giù, si chiude toccando la mappa e porta in un'altra stanza. node tools/verifica/gesti.js   (su: aperta; y: dove comincia) */
const {apri,soloStanze,errori,BASE}=require('./comune.js');(async()=>{const {b,p,err}=await apri(false,[390,780]);await soloStanze(p,['patio','zona-forni']);await p.route(/script\.google\.com/,r=>r.abort());
await p.goto(BASE+'nuova/?riflessi=0&stanza=patio');for(let i=0;i<130;i++){if(await p.evaluate(()=>window.pronto).catch(()=>0))break;await p.waitForTimeout(400)}
const st=()=>p.evaluate(()=>({su:document.documentElement.classList.contains('foglio-su'),y:Math.round(document.getElementById('foglio').getBoundingClientRect().top),tit:document.querySelector('#testa h2').textContent,stanza:MAPPA.attiva(),hint:document.getElementById('hint').className,cam:window.stato()[1].map(v=>+v.toFixed(1)).join()}));
const tira=async(x,y0,y1,lento)=>{await p.mouse.move(x,y0);await p.mouse.down();for(let k=1;k<=8;k++){await p.mouse.move(x,y0+(y1-y0)*k/8);if(lento)await p.waitForTimeout(40)}await p.mouse.up();await p.waitForTimeout(600)};
console.log('inizio',await st());await tira(195,716,420,true);console.log('tirata su',await st());await tira(195,(await st()).y+8,730);console.log('tirata giù',await st());
await tira(195,745,600);console.log('colpo in su dalla testa',await st());await p.mouse.click(200,120);await p.waitForTimeout(700);console.log('tocco sulla mappa',await st());
await tira(195,745,735,true);console.log('tocco corto',await st());await p.click('#maniglia');await p.waitForTimeout(500);console.log('maniglia',await st());
await p.click('#corpo [data-vai]');await p.waitForTimeout(1500);console.log('vai',await st());console.log('errori',errori(err));await b.close()})()
