/* Immagini della pagina «prima e dopo» (storia/) a istanti scelti. node tools/storia/scatti.js "3 8 12" [larghezza altezza]   (tel=1: iPhone in verticale)
   "forni:.2 patio:.9" = quel punto (0–1) della scena di quella stanza. PORTA=9100: resta aperta e prende gli istanti da curl -d "3 8" localhost:9100 (?ricarica per ricaricare) */
const {apri,pronto,errori,BASE,file}=require('../verifica/comune.js');
(async()=>{const [quando='',w='800',h='500']=process.argv.slice(2),{b,p,err}=await apri(!!process.env.tel,[+w,+h]);await p.addInitScript(()=>{window.__prova=true});
 const vai=async()=>{await p.goto(BASE+'storia/?riflessi=0'+(process.env.QUERY||''));await pronto(p,err,200000);await p.waitForTimeout(700)};
 const scatta=async L=>{const o=[];for(const q of L.trim().split(/\s+/).filter(Boolean)){const t=await p.evaluate(q=>{const [s,k]=q.split(':');let t=+q;if(k!==undefined){const i=['zona-forni','patio','laboratorio','deposito','studio','giardino'].findIndex(x=>x.includes(s));t=storia.inizio(i)+k*storia.DURATA}storia.metti(t);return t},q);
   await p.evaluate(async()=>{for(let i=0;i<4;i++)await new Promise(r=>requestAnimationFrame(r))});const n=file('storia_'+q.replace(':','_'));await p.screenshot({path:n,timeout:90000});o.push(n)}return o.join('\n')+'\n'+errori(err.splice(0)).slice(0,1500)+'\n'};
 await vai();if(process.env.PORTA){console.log('pronta',errori(err.splice(0)).slice(0,1500));let coda=Promise.resolve();require('http').createServer((r,s)=>{let t='';r.on('data',d=>t+=d).on('end',()=>{coda=coda.then(async()=>{if(r.url.includes('ricarica'))await vai();s.end(t[0]==='!'?JSON.stringify(await p.evaluate(t.slice(1))):await scatta(t))}).catch(e=>s.end('ERRORE '+e.message))})}).listen(+process.env.PORTA)}
 else{console.log(await scatta(quando));await b.close()}})();
