/* La gatta cammina su vicolo, gradinata, sagrato e prato senza cadere. node tools/verifica/gatta.js */
const {apri,pronto,errori,BASE,soloStanze,file}=require('./comune.js');
(async()=>{const {b,p,err}=await apri(true);
 await soloStanze(p,['esterno']);
 await p.goto(BASE+'gatta/?riflessi=0&stanza=esterno');await p.waitForFunction(()=>window.gatta&&window.tempoVisibile,null,{timeout:80000});
 for(const [n,x,y,z,d,k] of [['vicolo',2.6,1.8,-12,.3,7],['gradinata',-13,.2,-36,0,3],['sagrato>vicolo',-6,.4,-22,1.9,3],['prato',7,.5,-24,1.2,2]]){await p.evaluate(a=>window.gatta.metti(...a),[x,y,z,d]);
 for(let i=0;i<k;i++)console.log(n,await p.evaluate(()=>{const g=window.gatta;g.comanda({x:0,y:1,corsa:true});const r=g.simula(1);g.comanda({x:0,y:0});const o=typeof r==='string'?JSON.parse(r):r;return JSON.stringify([o.pos,o.suolo])}))}
 console.log(errori(err).slice(0,300));await b.close()})();
