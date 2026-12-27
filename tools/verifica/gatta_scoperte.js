/* Scoperte e conto dei danni del gioco (gatta/scoperte.js, giro 186): ai posti ci si arriva giocando (corsa e salti da terra), il gomitolo si trova con una zampata,
   l'aloe conta quando si rompe, la scheda si apre da sola dopo dieci cose rotte, il conto resta salvato.
   uso: node tools/verifica/gatta_scoperte.js [cartella per la schermata] */
const {apri,errori,BASE,veloce}=require('../schermate_comune.js');let male=0;const dice=(ok,t,d='')=>{if(!ok)male++;console.log(ok?'ok   ':'ERRORE',t,d)};
(async()=>{const {b,p,err}=await apri(true);/* mai l'archivio vero della classifica */await p.route('https://script.google.com/**',r=>r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:'{"ok":true,"righe":[],"giocatori":0,"posto":0}'}));await p.goto(BASE+'gatta/'+veloce('?stanza=laboratorio'));
 await p.waitForFunction(()=>window.gatta&&!document.getElementById('load'),null,{timeout:80000});
 await p.waitForFunction(()=>gatta.oggetti.corpi.some(c=>c.o.st.userData.amb==='patio'),null,{timeout:60000}).catch(()=>{});
 const r=await p.evaluate(()=>{const g=gatta,R={};/* il ciclo vero si ferma: il tempo lo diamo noi */window.passoVero=window.GIOCO.passo;window.TT=performance.now();window.GIOCO.passo=()=>{};
  const vai=(X,Z,Y,s)=>{for(let t=0;t<s;t+=.1){const q=g.stato().pos,d=Math.hypot(X-q[0],Z-q[2]);if(d<.1&&Math.abs(q[1]-Y)<.25)break;g.giraVista(Math.atan2(X-q[0],Z-q[2]));g.comanda({x:0,y:Math.min(1,.3+d),corsa:d>.6});if(q[1]<Y-.1)g.salta();g.simula(.1)}g.comanda({x:0,y:0,corsa:false});g.simula(.5);return g.stato().pos};
  /* partenza a terra, poi le tappe [x, z, quota] */
  const VIE={sedia:[[-3.6,.05,-6.4],[-2.5,-6.4,.4]],tavolo:[[-3.4,.05,-15.7],[-2.5,-15.7,.82]],tastiera:[[-7.6,.05,-.9],[-7.6,-1.88,.93]],frigo:[[-9.5,.05,-1.9],[-9.5,-2.7,.87],[-8.86,-2.75,1.8]],tamburo:[[4,.05,6.4],[4,5.4,1.23]],lettino:[[.75,3.6,11.5],[.75,10.3,3.64]]};
  for(const [k,[da,...tappe]] of Object.entries(VIE)){g.metti(da[0],da[1],da[2],0);g.simula(.4);let q;for(const [x,z,y] of tappe)q=vai(x,z,y,4);R[k]=q}
  return R});
 /* le fusa e il conto passano dal ciclo vero: si torna lì e si aspetta */
 const VA=[['sedia',-2.4,.45,-6.4],['tavolo',-2.3,.9,-15.7],['tastiera',-7.6,1,-1.88],['frigo',-8.86,1.85,-2.75],['tamburo',4,1.3,5.4],['lettino',.75,3.7,10.3]];
 dice(VA.every(([k,x,y,z])=>r[k]&&Math.hypot(r[k][0]-x,r[k][2]-z)<.5&&Math.abs(r[k][1]-y)<.3),'ai posti si arriva giocando',JSON.stringify(r));
 const s=await p.evaluate(async VA=>{const g=gatta,S=g.scoperte,O=g.oggetti,out={};
  const giro=t=>{for(let i=0;i<t*60;i++)window.passoVero(window.TT+=1000/60)};
  for(const [k,x,y,z] of VA){g.metti(x,y,z,0);giro(1.8);out[k]=g.posti().trovati.includes(k)}
  const G=g.gomitolo();out.gomitoloC=!!G;g.metti(1.12,.03,-1.75,2.7);giro(.5);g.giraVista(2.7);for(let i=0;i<30&&g.gomitolo();i++){g.comanda({x:0,y:1});giro(.2);g.comanda({x:0,y:0});g.zampa();giro(.45)}out.gomitolo=g.posti().trovati.includes('gomitolo');
  const aloe=O.corpi.find(b=>b.o.fonti.some(f=>{let o=f.o;while(o&&!o.userData.modello)o=o.parent;return o?.userData.modello==='aloe'}));O.stacca(aloe);O.rompi(aloe);out.aloe=g.posti().trovati.includes('aloe');
  const L=O.corpi.filter(b=>b.rompe&&!b.tolto);for(let i=0;i<8;i++){const b=L[i*60];if(!b.me)O.stacca(b);O.rompi(b)}giro(2.5);out.prima=S.aperta;const z=L[500];if(!z.me)O.stacca(z);O.rompi(z);giro(2.5);out.dopo=S.aperta;out.testo=S.testo();out.totale=S.totale;return out},VA);
 dice([...VA.map(v=>v[0]),'gomitolo','aloe'].every(k=>s[k]),'scoperte contate',JSON.stringify(s));
 dice(!s.prima&&s.dopo&&s.totale===10,'la scheda si apre dopo dieci cose rotte',s.testo);
 await p.waitForTimeout(500);if(process.argv[2])await p.screenshot({path:process.argv[2]+'/tel-scoperte.png'});
 await p.locator('#chiudi').tap();await p.waitForTimeout(300);const chiusa=await p.evaluate(()=>!gatta.scoperte.aperta);await p.locator('#scoperte').tap();await p.waitForTimeout(300);
 dice(chiusa&&await p.evaluate(()=>gatta.scoperte.aperta&&document.querySelectorAll('#elenco li').length===10&&document.querySelectorAll('#elenco .si').length===8),'chiudi e riapri, dieci righe');
 if(process.argv[2])await p.screenshot({path:process.argv[2]+'/tel-scoperte2.png'});
 dice(errori(err)==='ok','errori della pagina:',errori(err));
 await p.reload();await p.waitForFunction(()=>window.gatta,null,{timeout:80000});dice(await p.evaluate(()=>/8\/10/.test(document.getElementById('scoperte').textContent)),'dopo aver ricaricato restano');
 await b.close();process.exit(male?1:0)})()
