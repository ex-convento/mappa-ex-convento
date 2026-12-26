/* Viste piccole e veloci: node tools/verifica/viste.js nome stanza stanze ora vista...   (stanze: esterno,zona-forni oppure - per tutte)
   vista = insieme | alto | occhio | '[[x,y,z],[mira],campo]' in JSON (0.3, non .3) | '!codice' da eseguire nella pagina (window.scena, posa, ora); DIM=1000x750 per immagini più grandi */
const {apri,pronto,errori,BASE,soloStanze,file}=require('./comune.js');
(async()=>{const [nome,stanza,st,ora,...viste]=process.argv.slice(2),[W,H]=(process.env.DIM||'300x400').split('x').map(Number);const {b,p,err}=await apri(false,[W,H]);
 if(st!=='-')await soloStanze(p,st==='-'?null:st.split(','));
 await p.goto(BASE+'nuova/?riflessi=0&stanza='+stanza);await pronto(p,err,100000);await p.evaluate(h=>window.ora(h),+ora);
 await p.addStyleTag({content:`.ui,#segno{display:none!important}#stage{position:fixed!important;left:0;top:0;width:${W}px!important;height:${H}px!important;min-height:0!important;z-index:99}`});
 const s=p.locator('#stage');let k=0;
 for(const v of viste){if(v[0]==='!'){console.log(JSON.stringify(await p.evaluate(v.slice(1))));continue}
  if(v[0]==='[')await p.evaluate(a=>window.posa(...JSON.parse(a)),v);else await p.evaluate(q=>window.vista(q),v);
  await p.waitForTimeout(700);await p.evaluate(()=>new Promise(r=>{let n=0;const f=()=>++n>30?r():requestAnimationFrame(f);f()}));await s.screenshot({path:file(`${nome}_${k}`)});k++}
 console.log(nome,errori(err).slice(0,1500));await b.close()})();
