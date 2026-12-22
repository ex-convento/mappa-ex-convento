/* Dal Laboratorio al Deposito con lo zoom, poi la vista "Dentro": la stanza attiva deve passare a deposito. node tools/verifica/passaggio.js */
const {apri,pronto,errori,BASE,soloStanze,file}=require('./comune.js');
(async()=>{const {b,p,err}=await apri(true);
 await soloStanze(p,['patio','laboratorio','deposito'],[['window.scena=S;','window.scena=S;window.__s=()=>[cur.id,cam.position.toArray().map(v=>+v.toFixed(1)).join(),ctl.target.toArray().map(v=>+v.toFixed(1)).join()];']]);
 await p.goto(BASE+'nuova/?riflessi=0&stanza=laboratorio');await pronto(p,err,90000);const st=p.locator('#stage'),r=await st.boundingBox();
 await p.evaluate(()=>window.posa([-1,5,-9],[-1,1,-1],45));await p.waitForTimeout(500);await p.mouse.move(r.x+r.width/2,r.y+r.height*.45);
 for(let i=0;i<9;i++){await p.mouse.wheel(0,-240);await p.waitForTimeout(500);if(i%3===0||i>6){console.log(i,...await p.evaluate(()=>window.__s()));await st.screenshot({path:file(`passa_${i}`)})}}
 await p.evaluate(()=>window.vista('occhio'));await p.waitForTimeout(3000);await st.screenshot({path:file(`passa_dentro`)});console.log(...await p.evaluate(()=>window.__s()));
 console.log(errori(err));await b.close()})();
