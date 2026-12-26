/* Totore e le cose che cadono (giro 177): pulsante Zampa toccato davvero con il suono, oggetti che cadono e si fermano, strada Deposito-giardino.
   node tools/verifica/gatta_oggetti.js */
const {apri,errori,BASE,veloce}=require('../schermate_comune.js');
(async()=>{const {b,p,err}=await apri(true);let male=0;const dice=(ok,...t)=>{if(!ok)male++;console.log(ok?'ok   ':'ERRORE',...t)};
 await p.addInitScript(()=>{window.suoni=0;const f=AudioContext.prototype.createOscillator;AudioContext.prototype.createOscillator=function(){window.suoni++;return f.call(this)}});
 await p.goto(BASE+'gatta/'+veloce('?stanza=zona-forni'));await p.waitForFunction(()=>window.gatta&&!document.getElementById('load'),null,{timeout:80000});
 await p.evaluate(()=>{const g=gatta;g.metti(-2.62,.85,-15.72,1.1);g.giraVista(1.1);g.simula(.1)});
 const box=await p.locator('#zampa').boundingBox();await p.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);await p.waitForTimeout(2500);
 const z=await p.evaluate(()=>({n:gatta.oggetti.corpi.filter(c=>c.me).length,suoni}));dice(z.n>0&&z.suoni>4,'zampata dal pulsante: oggetti mossi',z.n,'- toni suonati',z.suoni);
 /* di corsa attraverso il tavolo della terracotta: qualcosa finisce a terra, poi tutto si ferma */
 const t=await p.evaluate(()=>{const g=gatta,C=g.oggetti.corpi;g.metti(-1.99,.88,-17.2,-1.57);g.giraVista(-1.57);g.simula(.05);g.comanda({x:0,y:1,corsa:true});g.simula(.4);g.comanda({x:0,y:0,corsa:false});g.simula(5);
  return{totale:C.length,mossi:C.filter(c=>c.me).length,terra:C.filter(c=>c.me&&c.pos.y<.3).length,svegli:C.filter(c=>c.sveglio).length,persi:C.filter(c=>c.tolto||isNaN(c.pos.x)||c.pos.y<-.02).length}});
 dice(t.terra>1&&!t.svegli&&!t.persi,'corsa sul tavolo',JSON.stringify(t));
 const via=await p.evaluate(()=>{const g=gatta,R=[];g.metti(-5.4,1.4,4.4,0);g.simula(.3);for(const [x,z] of [[-5.5,8],[-5.3,8.7],[-5.25,9.6],[-5.2,12],[5,14],[11,14.2]]){for(let i=0;i<60;i++){const s=g.stato().pos,dx=x-s[0],dz=z-s[2];if(Math.hypot(dx,dz)<.25)break;g.giraVista(Math.atan2(dx,dz));g.comanda({x:0,y:1,corsa:true});g.simula(.15)}g.comanda({x:0,y:0,corsa:false})}return g.stato().pos});
 dice(Math.hypot(via[0]-11,via[2]-14.2)<.5&&via[1]>3.5,'dal Deposito al portale del giardino',JSON.stringify(via));
 const e=errori(err).slice(0,400);dice(/^ok/.test(e),'errori della pagina:',e);await b.close();process.exit(male?1:0)})();
