/* Ciò che è coperto dai muri non si disegna (giro 123): stessa vista con e senza il taglio, punti diversi e chiamate di disegno.
   node tools/verifica/coperti.js [ora] [indici]   (senza scheda grafica circa 90 secondi per aprire, poi 6-8 per vista: a gruppi di 6) */
const {apri,pronto,errori,BASE,soloStanze,file}=require('./comune.js');
const VISTE=[['partenza',[11.1,16.8,-55.3],[-3.5,4.5,-20]],['portone',[-3.2,2,-46],[-3.2,2,-19]],['portone di lato',[8,3,-44],[-3.2,2,-19]],['drone sul patio',[-3.4,48,-30],[-3.4,0,-8]],['sopra il patio da nord',[-3.4,40,-36],[-3.4,3,-8]],
  ['dal retro alto',[-4,46,26],[-3.4,2,-8]],['vicolo',[34,14,-14],[2,3,-6]],['da ovest',[-46,30,-14],[-6,2,-8]],['lontano',[25,45,-75],[-6,0,-10]],['a piombo',[-4,60,-9.9],[-4,0,-10]],
  /* dentro: la facciata alta del patio fa da schermo (giro 125). La stanza attiva è il quarto valore; una stringa è una vista della pagina */
  ['forni','zona-forni:insieme'],['patio','patio:insieme'],['Laboratorio','laboratorio:insieme'],['Deposito','deposito:insieme'],['verso i forni',[-3.2,5.5,-23.5],[-3.2,1.2,-16],'zona-forni'],['verso il patio',[-3.3,5.2,-15],[-3.3,1.2,-7.5],'patio'],
  ['Laboratorio da est',[11,8,2],[0,1,0],'laboratorio'],['dal Laboratorio al patio',[-3.3,3.5,6],[-3.27,1.2,-2],'laboratorio'],['patio, dentro','patio:occhio'],['Laboratorio, dentro','laboratorio:occhio'],['patio dalla scala',[-5.2,5.6,-9],[-2,1.5,-4],'patio']];
(async()=>{const {b,p,err}=await apri(false,[240,320]);const [ora=11,scelte]=process.argv.slice(2);
 await soloStanze(p,null,[["if(!copertiPronti||","if(window.__intero||!copertiPronti||"],['window.scena=S;','window.scena=S;window.__att=attiva;']]);
 await p.goto(BASE+'nuova/?riflessi=0');await pronto(p,err,110000);
 await p.addStyleTag({content:'header,.views,.ora,#hint,#ov{display:none!important}#stage{position:fixed!important;left:0;top:0;width:240px!important;height:320px!important;min-height:0!important;z-index:99}'});
 await p.evaluate(h=>{window.ora(h);renderer.info.autoReset=false},+ora);
 const scatta=(P,intero)=>p.evaluate(async([c,t,intero])=>{window.__intero=intero;const f=n=>new Promise(r=>{let k=0;const g=()=>++k>n?r():requestAnimationFrame(g);g()});posa(c,t);await f(intero?6:50);
   posa(c,t);await f(1);renderer.info.reset();posa(c,t);await f(2);return renderer.info.render.drawCalls},[P[1],P[2],intero]);
 for(const [i,P] of VISTE.entries()){if(scelte&&!scelte.split(',').includes(String(i)))continue;
  await p.evaluate(async([v,a])=>{if(typeof v==='string'){const [r,k]=v.split(':');__att(r);vista(k);await new Promise(r=>setTimeout(r,1000))}else{vista('insieme');if(a)__att(a)}},[P[1],P[3]]);
  if(typeof P[1]==='string')P.splice(1,1,...await p.evaluate(()=>stato()));
  const n=await scatta(P,false),A=await p.locator('#stage').screenshot({path:file('coperti_'+i)}),m=await scatta(P,true),B=await p.locator('#stage').screenshot({path:file('coperti_'+i+'_intero')});
  const d=await p.evaluate(async([a,b])=>{const px=async s=>{const im=await createImageBitmap(await(await fetch('data:image/png;base64,'+s)).blob()),c=new OffscreenCanvas(im.width,im.height).getContext('2d');c.drawImage(im,0,0);return c.getImageData(0,0,im.width,im.height).data};
    const x=await px(a),y=await px(b);let n=0;for(let i=0;i<x.length;i+=4)if(Math.abs(x[i]-y[i])+Math.abs(x[i+1]-y[i+1])+Math.abs(x[i+2]-y[i+2])>24)n++;return n},[A.toString('base64'),B.toString('base64')]);
  console.log(i,P[0],'| chiamate',n,'invece di',m,'| punti diversi',d,'su 76800')}
 console.log(errori(err));process.exit()})();
