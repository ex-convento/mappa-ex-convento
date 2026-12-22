/* Tocca alcune cose di Deposito e Laboratorio: scheda aperta, cosa si accende. node tools/verifica/tocchi.js [indici] */
const {apri,pronto,errori,BASE,soloStanze,file}=require('./comune.js');
(async()=>{const {b,p,err}=await apri(true);
 await soloStanze(p,['laboratorio','deposito'],[['select(h.length?h[0].object:null);','window.__h=h.slice(0,3).map(i=>[i.distance.toFixed(2),i.point.toArray().map(v=>+v.toFixed(2)).join(),JSON.stringify(i.object.userData).slice(0,80),i.object.parent.userData.zone]);select(h.length?h[0].object:null);'],
   ['window.scena=S;','window.scena=S;window.__sel=()=>selList.length;window.__cur=()=>cur.id;']]);
 await p.goto(BASE+'nuova/?riflessi=0&stanza=deposito');await pronto(p,err,90000);await p.evaluate(()=>window.vista('insieme'));await p.waitForTimeout(2500);
 const L=[['estintore',[-3.2,1.6,5],[-4.22,1.33,3]],['batteria',[3.6,1.5,5.2],[4.02,.9,3.86]],['finestra',[4.6,2.5,5.3],[7.24,4.1,5.17]],['ripiano',[.8,1.8,5.9],[.85,1.85,7.5],2],['tavolo est',[5,1.9,6],[6.2,1.33,5.9]],['porta P1',[-3.3,1.5,5.2],[-3.55,1.2,2.9]],['Laboratorio',[-.5,1.7,1.5],[1,.8,0]]].filter((_,i)=>!process.argv[2]||process.argv[2].includes(i));
 const H=()=>p.evaluate(()=>window.__h);const st=p.locator('#stage'),r=await st.boundingBox();
 for(const [n,c,t,volte=1] of L){for(let k=0;k<volte;k++){await p.evaluate(()=>document.querySelector('#ov .x')?.click());await p.waitForTimeout(300);await p.evaluate(a=>window.posa(...a),[c,t,50]);await p.waitForTimeout(700);await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);await p.waitForTimeout(3200)}
  console.log(JSON.stringify(await H()));console.log(n,'| accesi',await p.evaluate(()=>window.__sel()),await p.evaluate(()=>window.__cur()),'|',(await p.locator('#ov').innerText()).replace(/\s+/g,' ').slice(0,150));
  await p.evaluate(()=>{const o=document.getElementById('ov');o.style.visibility='hidden'});await st.screenshot({path:file(`tocca_${n.replace(/ /g,'')}`)});await p.evaluate(()=>{document.getElementById('ov').style.visibility='';document.querySelector('#ov .x')?.click()});await p.waitForTimeout(300)}
 console.log('errori',errori(err));await b.close()})();
