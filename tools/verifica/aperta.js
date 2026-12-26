/* Tiene aperta la mappa e scatta a richiesta: la pagina si carica una volta sola (giro 170).
   Avvio:   DIM=600x450 node tools/verifica/aperta.js 9001 esterno -            (porta, stanza, stanze da caricare o - per tutte), in sottofondo; QUERY='&pianta=1' per aggiungere all'indirizzo
   Scatto:  curl -s localhost:9001 -d '{"nome":"p3","ora":15,"viste":["insieme",[[camera],[mira],apertura],"!codice"]}'   (anche "ricarica":true, "stanza":"patio", "attesa":ms)
   Le sale si aprono come quando si tocca una linguetta; una vista libera dopo "stanza" resta dentro quella stanza */
const {apri,pronto,errori,BASE,soloStanze,file}=require('./comune.js');
(async()=>{const [porta,stanza,st]=process.argv.slice(2),[W,H]=(process.env.DIM||'600x450').split('x').map(Number),{p,err}=await apri(false,[W,H]);
 /* mentre i muri sfumano (una quarantina di fotogrammi) i conti si fanno ma non si disegna: si disegna solo alla fine */
 await soloStanze(p,st==='-'?null:st.split(','),[['if(!sporco){','if(window.__salta){aggiornaSuggerimento();return}if(!sporco){']]);
 const apriPagina=async()=>{await p.goto(BASE+'nuova/?riflessi=0&stanza='+stanza+(process.env.QUERY||''));await pronto(p,err,400000);
 await p.addStyleTag({content:`.ui,#segno{display:none!important}#stage{position:fixed!important;left:0;top:0;width:${W}px!important;height:${H}px!important;min-height:0!important;z-index:99}`});};
 await apriPagina();
 const s=p.locator('#stage'),fermo=n=>p.evaluate(n=>new Promise(r=>{let k=0;const f=()=>++k>n?r():requestAnimationFrame(f);f()}),n);
 let coda=Promise.resolve();
 require('http').createServer((q,r)=>{let t='';q.on('data',d=>t+=d).on('end',()=>{coda=coda.then(async()=>{const o=JSON.parse(t),out=[];let k=0;
   if(o.ricarica)await apriPagina();   /* dopo una modifica ai file */
   if(o.ora!=null)await p.evaluate(h=>window.ora(h),o.ora);
   if(o.stanza){await p.evaluate(id=>window.MAPPA.vai(id),o.stanza);await p.waitForTimeout(900)}
   for(const v of o.viste||[]){if(v[0]==='!'){out.push(JSON.stringify(await p.evaluate(v.slice(1))));continue}
     await p.evaluate(v=>Array.isArray(v)?window.posa(...v):window.vista(v),v);await p.evaluate(()=>{window.__salta=true});await p.waitForTimeout(o.attesa??300);await fermo(o.quadri??60);await p.evaluate(()=>{window.__salta=false;window.posa(...window.stato())});await fermo(3);
     await s.screenshot({path:file(`${o.nome}_${k++}`)})}
   r.end(out.join('\n')+'\n'+errori(err).slice(0,800)+'\n');err.length=0}).catch(e=>r.end('ERRORE '+e.message+'\n'))})}).listen(+porta,()=>console.log('pronta',errori(err).slice(0,500)))})();
