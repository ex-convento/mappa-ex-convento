/* Il volo da drone (nuova/volo.js): distanza dalle cose lungo la rotta e fotogrammi di controllo. node tools/verifica/volo.js [passo dei fotogrammi in secondi] [ora] [da] [a]
   Stampa i secondi in cui la camera passa a meno di 28 cm da qualcosa */
const {apri,pronto,errori,BASE,soloStanze,file}=require('./comune.js');
(async()=>{const [ogni='2',ora='12',da='0',fa='66']=process.argv.slice(2),{b,p,err}=await apri(false,[400,225]);
 await soloStanze(p,null,[['window.scena=S;','window.scena=S;window.__T=THREE;'],['if(!sporco){','if(window.__salta){return}if(!sporco){']]);
 await p.goto(BASE+'nuova/?riflessi=0&stanza=esterno');await pronto(p,err,400000);await p.addStyleTag({content:'.ui,#segno,#tags{display:none!important}#stage{position:fixed!important;left:0;top:0;width:400px!important;height:225px!important;min-height:0!important;z-index:99}'});
 await p.evaluate(async h=>{window.ora(h);window.__v=await import('/nuova/volo.js');window.__t=0;window.__salta=true;MAPPA.volo.parti((c,k)=>__v.posa(c,k,window.__t))},+ora);await p.waitForTimeout(800);
 let k=0;for(let t=+da;t<=+fa;t+=+ogni){await p.evaluate(async t=>{window.__t=t;const f=()=>new Promise(r=>requestAnimationFrame(r));for(let i=0;i<30;i++)await f();window.__salta=false;await f();await f();await f();window.__salta=true},t);await p.screenshot({path:file('volo_'+String(Math.round(t*10)).padStart(4,'0'))});k++}
 if(process.env.URTI)console.log(await p.evaluate(async([da,fa])=>{const T=window.__T,rc=new T.Raycaster();rc.far=.28;const M=[];scena.traverseVisible(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.userData.cielo&&o.name!=='solai'&&o.name!=='anteP5'&&o.name!=='scuro_finestra'&&o.name!=='anteP5_fuori'){o.geometry.boundingBox||o.geometry.computeBoundingBox();M.push([o,new T.Box3().copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).expandByScalar(.28)])}});
   const D=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1],[.7,0,.7],[-.7,0,.7],[.7,0,-.7],[-.7,0,-.7]].map(d=>new T.Vector3(...d).normalize()),R=[];
   for(let t=da;t<=fa;t+=.09){const s=__v.stato(t),o=new T.Vector3(...s.p),L=M.filter(([,b])=>b.containsPoint(o)).map(m=>m[0]);let best=null;for(const d of D){rc.set(o,d);const h=rc.intersectObjects(L,false)[0];if(h&&(!best||h.distance<best[0]))best=[h.distance,h.object,h.point]}
     if(best){let g=best[1],a='';while(g){if(g.userData?.amb){a=g.userData.amb;break}g=g.parent}R.push(t.toFixed(1)+'s '+best[0].toFixed(2)+'m '+a+' '+best[2].toArray().map(v=>v.toFixed(2)))}}return R.join('\n')},[+da,+fa]));
 console.log('fotogrammi',k,errori(err).slice(0,500));await b.close()})();
