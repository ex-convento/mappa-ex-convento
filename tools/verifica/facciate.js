/* La facciata alta è un pezzo solo: in ogni vista centro, vicolo e chiesa devono avere la stessa opacità.
   node tools/verifica/facciate.js [stanze] [indici delle viste, da 0 a 16]   (tutte insieme sono lente: a gruppi di 5-6) */
const {apri,pronto,errori,BASE,soloStanze,file}=require('./comune.js');
(async()=>{const {b,p,err}=await apri(false,[195,332]);
 await soloStanze(p,(process.argv[2]||'esterno,patio,laboratorio').split(','),[['function unisciFermi(a){','window.__D={AMB,cam,ctl,S};function unisciFermi(a){']]);
 await p.goto(BASE+'nuova/?riflessi=0&stanza=patio');await pronto(p,err,90000);await p.evaluate(()=>window.ora(11));
 const V=[],SO=(process.argv[3]||'').split(',').filter(Boolean).map(Number);for(const [n,P,T] of [['davanti alto',[-3,24,-40],[-3,5,-10]],['davanti basso',[-3,3,-36],[-3,5,-15]],['patio insieme',[-3,20,-14],[-3,3,-5]],['patio lato',[8,14,-14],[-3,5,-5]],['patio guarda facciata alta',[-3,9,-13],[-3,8,-3.6]],['punto oltre 30cm',[-3,12,-14],[-3,3,-3.4]],['punto oltre 60cm',[-3,12,-14],[-3,3,-3.1]],['punto oltre lontano',[-3,26,-32],[-3,3,0]],['verso lab',[-3,10,-10],[-1,1,0]],['dal vicolo',[24,18,-10],[0,4,-4]],['dal vicolo dietro',[24,20,6],[0,4,-4]],['da chiesa',[-26,20,-10],[-3,4,-4]],['da dietro alto',[-3,30,26],[-3,4,-4]],['da dietro patio',[-3,16,10],[-3,2,-8]],['da dietro basso',[2,10,22],[-3,5,0]],['uscendo dal lab',[-3,16,-22],[-3,3,-1]],['alto',[-3,40,-8],[-3,0,-7.9]]])V.push([n,P,T]);
 for(const [n,P,T] of SO.length?SO.map(i=>V[i]):V){await p.evaluate(a=>window.posa(...a),[P,T,50]);await p.waitForTimeout(700);await p.evaluate(()=>new Promise(r=>{let n=0;const f=()=>++n>45?r():requestAnimationFrame(f);f()}));
  console.log(n.padEnd(28),await p.evaluate(()=>{const {AMB,cam,S,ctl}=window.__D,o={centro:[],vicolo:[],chiesa:[],tetto:[]};S.updateMatrixWorld(true);
   S.traverse(m=>{if(!m.isMesh)return;m.geometry.boundingBox||m.geometry.computeBoundingBox();const b=m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld);const h=b.max.y-b.min.y;
    let v=true;for(let q=m;q;q=q.parent)if(!q.visible)v=false;if(!cam.layers.test(m.layers))v=false;const op=v?Math.min(...[].concat(m.material).map(x=>x.transparent?x.opacity:1)):0;
    if(b.max.y>13.6&&b.min.y>12.5&&b.max.x-b.min.x>12&&b.max.z-b.min.z>9&&b.min.z<-3)o.tetto.push(op.toFixed(2));
    if(h<9||b.max.y<13||Math.abs((b.min.z+b.max.z)/2+3.73)>.35||b.max.z-b.min.z>.9)return;const x=(b.min.x+b.max.x)/2;(x<-5.8?o.chiesa:x<-.85?o.centro:o.vicolo).push(op.toFixed(2))});
   return Object.entries(o).map(([k,v])=>k+' '+v.join('/')).join('   ')}))}
 console.log(errori(err).slice(0,500));await b.close()})();
