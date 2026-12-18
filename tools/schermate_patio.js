/* Più viste del patio della prova in una sola apertura della pagina (più veloce che una schermata per volta).
   uso: node tools/schermate_patio.js <cartella> <prefisso> [tel]
   SOLO=pallet,cactus per farne solo alcune. Le viste sono pose [camera, punto guardato, fov] in coordinate del patio.
   Variabili: vedi tools/schermate_comune.js */
const path=require('path');const {apri,pronto,errori,BASE}=require('./schermate_comune.js');
const VISTE={pallet:[[0.3,1.4,-0.6],[-1.7,0.2,-2.2],55],yucca:[[0.5,1.5,-2.2],[1.9,0.4,-4.1],55],scala:[[-0.8,1.2,1.8],[-1.9,0.6,3.0],55],
 finestre:[[-1.5,2.5,0.5],[2.4,3.5,1.5],60],cactus:[[-0.4,1.5,1.4],[0.8,1,3.1],55],griglia:[[0.25,2.0,-2.6],[0.25,0,-3.6],55],
 vasca:[[-0.6,1.0,-0.9],[-1.6,0.1,-1.7],55],giallo:[[1.2,2.2,0.5],[-2.3,2.6,1.2],60],facciata:[[0.2,2.0,-3.5],[0,6,3.3],65]};
(async()=>{const [out,pre,tel]=process.argv.slice(2);
  const {b,p,err}=await apri(tel,[1000,700]);
  await p.goto(BASE+'prova/patio.html');await pronto(p,err,180000);
  const solo=process.env.SOLO?.split(',');
  for(const [k,v] of Object.entries(VISTE)){if(solo&&!solo.includes(k))continue;
    await p.evaluate(a=>window.posa(...a),v);await p.waitForTimeout(700);
    await p.screenshot({path:path.join(out,pre+(tel?'tel-':'')+k+'.png')})}
  console.log(errori(err));await b.close()})();
