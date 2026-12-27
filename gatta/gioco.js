/* ===== GIOCO DELLA GATTA (gatta/index.html, giro 100): si è Totore, la gattina del convento, e si esplorano gli ambienti della mappa nuova.
   La mappa è quella vera: questo modulo mette window.GIOCO e carica nuova/motore.js, che costruisce le stesse stanze e poi lascia
   al gioco camera e muri (niente OrbitControls, schede, clic). Ogni miglioramento alla mappa arriva così anche qui.
   - Movimento senza motore fisico: una capsula (gatta) contro i triangoli dei pezzi della mappa (mondo.js, three-mesh-bvh), gravità e salto.
   - Camera in terza persona bassa, dietro la gatta; non entra nei pezzi; i muri tra la camera e la gatta sfumano (o spariscono alla vista,
     se il loro materiale non sfuma: l'ombra resta).
   - Comandi: telefono, levetta a sinistra (dove si appoggia il pollice) e pulsante "salta"; trascinando a destra si gira la vista.
     Computer: WASD o frecce, spazio per saltare, Maiusc per correre, trascinando con il mouse si gira la vista, rotella per la distanza.
   - Aggrapparsi (giro 106): un salto che arriva poco sotto un bordo finisce con Totore che si tira su.
   - Posti preferiti (posti.js, giro 106): fermandosi lì si accuccia e fa le fusa; quelli trovati si contano.
   - Scoperte e conto dei danni (scoperte.js, giro 186): dieci cose da trovare, e la scheda con ciò che si è rotto.
   - Oggetti che cadono e si rompono (riconosci.js e fisica.js, giri 178 e 181): Totore li urta o li spinge giù con la zampa (pulsante, tasto E o F).
   Diagnostica: window.gatta (stato, comanda, salta, metti). ===== */
const V=new URL(import.meta.url).searchParams.get('v')||'dev';
const Q=new URLSearchParams(location.search);
const [{creaOggetti},{riconosci},{creaMondo},{creaTotore},{postoIn,trovati,creaFusa},{creaScoperte,comeSiChiama},{creaFeste},T0]=await Promise.all([import('./fisica.js?v='+V),import('./riconosci.js?v='+V),import('./mondo.js?v='+V),import('./totore.js?v='+V),import('./posti.js?v='+V),import('./scoperte.js?v='+V),import('./feste.js?v='+V),import('three/webgpu')]);
/* Totore si carica subito, insieme alla mappa: all'avvio del gioco di solito è già arrivata */
const TOTORE=creaTotore(T0,{V});

/* misure della gatta e del salto (metri, secondi) */
const RAGGIO=.12,ALTO=.24,          /* capsula: sfere di raggio 0,12 m da 0,12 a 0,24 m da terra (gatta alta 0,31 m alla testa) */
  GRAV=20,SALTO=1.0,                /* salto: i piedi arrivano a 1 m (una sedia o un tavolo sì; un forno alto, due salti) */
  GRADINO=.22,                      /* gradini che sale camminando (scale, soglie) */
  VPASSO=1.1,VCORSA=2.8,            /* camminata e corsa */
  CAMDIST=1.45;                     /* camera: 1,45 m dalla testa della gatta, guardando un po' dall'alto (camPitch) */
const V0=Math.sqrt(2*GRAV*SALTO);
/* terreno attorno al convento (il disco del motore, a -3 cm): fa da fondo ovunque, così oltre il bordo dei pavimenti non si cade nel vuoto;
   zone in cui si gira: x min, x max, z min, z max (giro 107; dal giro 178 anche il giardino). Si toccano, e tra una e l'altra si passa: convento con
   piazzale e vicolo, giardino, gazebo del bar, portale. Dietro il gazebo e oltre il portale il terreno finisce */
const FONDO=-.75,ZONE=[[-22,12,-36,8],[-20.9,9.3,8,16.6],[1.7,8.9,16.6,20],[9.3,13.6,12.7,15.2]];
/* il punto permesso più vicino */
function limita(v){let d=1e9,x=v.x,z=v.z;for(const [a,b,c,e] of ZONE){const X=Math.max(a,Math.min(b,v.x)),Z=Math.max(c,Math.min(e,v.z)),k=(X-v.x)**2+(Z-v.z)**2;if(!k)return;if(k<d){d=k;x=X;z=Z}}v.x=x;v.z=z}
/* punti di partenza nel mondo: x, z, direzione (0 = verso +z) */
/* senza ?stanza si parte da fuori, sul piazzale, girati verso la porticina del portone (giro 104: porticina a x −3,56, z −19,09) */
const PARTENZE={esterno:[-3.56,-22.5,0],patio:[-4.1,-8.3,Math.PI],'zona-forni':[-2.9,-14.3,Math.PI],laboratorio:[-0.5,0,-Math.PI/2],deposito:[-1.2,4.7,Math.PI/2],studio:[-8.6,-.6,-Math.PI/2],
  giardino:[-5.4,11.6,Math.PI/2,2.9]};   /* il quarto numero è la quota, se il terreno non è a zero */

const $=id=>document.getElementById(id);
let G,T,mondo,gatta,cam,oggetti,cerca,tZampa=9;
const pos={x:0,y:0,z:0},vel={x:0,y:0,z:0};
let presa=null,suolo=false,tSuolo=0,yaw=0,camYaw=0,camPitch=.3,camD=CAMDIST,ultimoT=0,tManuale=-9,salvo=null,rifatto=false;
const ingresso={x:0,y:0,corsa:false,salta:false};
/* un punto della scena sullo schermo, tenuto lontano dai bordi e dai pulsanti in alto; se è dietro la camera, dov'è Totore */
function sulloSchermo(p){const w=innerWidth,h=innerHeight,m={x:w/2,y:h*.58};if(!p||!cam)return m;const q=new T.Vector3(p.x,p.y,p.z).project(cam);if(q.z>1||Math.abs(q.x)>1.6||Math.abs(q.y)>1.6)return m;
  return{x:Math.min(w-44,Math.max(44,(q.x+1)/2*w)),y:Math.min(h-60,Math.max(190,(1-q.y)/2*h))}}
const FESTE=creaFeste({strato:$('feste'),rotte:$('rotte'),scoperte:$('scoperte'),dove:sulloSchermo,suona:(che,k)=>FUSA.note(che,k),ferme:()=>SCO.aperta||document.hidden});
const SCO=creaScoperte({feste:FESTE,spostate:()=>oggetti?oggetti.corpi.filter(b=>b.me&&!b.tolto&&b.cl.clone().applyMatrix4(b.o.st.matrixWorld).distanceTo(b.pos)>.05).length:0,
  ferma(){tastiera.clear();if(levetta)$('levetta').classList.remove('su');levetta=null;ingresso.x=ingresso.y=0;ingresso.corsa=false}});
let gomitolo=null,tFermo=0;
const sfumabili=new Map(),sfumati=new Set(),FUSA=creaFusa();
let posto=null,tPosto=0,tAvviso=0,fusa=false;

/* ---------- avvio: il motore consegna la scena ---------- */
async function avvia(api){G=api;T=api.THREE;cam=api.cam;cam.near=.03;cam.updateProjectionMatrix();
  const tot=await TOTORE;gatta=tot;api.S.add(tot.grp);
  /* pezzi che sfumano o spariscono quando stanno tra la camera e la gatta: muri, volte, lati dello spaccato, pezzi dell'esterno */
  for(const a of Object.values(api.AMB)){a.walls.forEach(w=>segna(w.me));a.volte.forEach(segna);(a.LATI||[]).forEach(l=>l.objs.forEach(segna))}
  api.S.traverse(o=>{if(o.userData.infisso)segna(o)});   /* le porte aperte (giro 139) */
  /* porta in cima alla scala del Deposito (P5): un'anta aperta, o Totore non arriverebbe in giardino (giro 178) */
  api.S.traverse(o=>{if(o.name==='anteP5_fuori')o.visible=false;else if(o.name==='anteP5'&&o.userData.apre>0){o.rotation.y=o.userData.apre*1.5;o.updateMatrixWorld(true)}});
  const t0=performance.now(),COSE=(cerca=riconosci)(T,api.S);window.tempoCose=Math.round(performance.now()-t0);
  mondo=creaMondo(T,api.S,{escludi:o=>o.userData.gatta,tolti:COSE.tolti});
  mondo.prepara(1e9);
  oggetti=creaOggetti(T,mondo,COSE.oggetti,{suona:c=>FUSA.colpo({...c,lontano:Math.hypot(c.x-pos.x,c.y-pos.y,c.z-pos.z)}),fermi:()=>G.ombre(),
    rotto:b=>{const aloe=b.o.fonti.some(f=>{let o=f.o;while(o&&!o.userData.modello)o=o.parent;return o?.userData.modello==='aloe'});SCO.rotto(aloe?'aloe':comeSiChiama(2*Math.max(b.h.x,b.h.z),2*b.h.y),b.pos);if(aloe)SCO.scoperta('aloe')}});
  const qui=api.S.getObjectByName('gomitolo');if(qui)gomitolo=oggetti.corpi.find(b=>b.o.fonti.some(f=>f.o===qui));
  const st=Q.get('stanza'),p=PARTENZE[st]||PARTENZE.esterno;metti(p[0],p[3]??.5,p[1],p[2]);
  window.gatta={cam,mondo,partenze:PARTENZE,posti:()=>({posto:posto?.id||null,t:+tPosto.toFixed(2),fusa,suono:FUSA.attive,trovati:trovati()}),T,totore:gatta,stato,distanza:(d,p)=>{camD=d;if(p!==undefined)camPitch=p},giraVista:a=>{camYaw=a;tManuale=performance.now()+1e9},comanda:o=>Object.assign(ingresso,o),salta:()=>{ingresso.salta=true},metti,mondo,oggetti,zampa,scoperte:SCO,gomitolo:()=>gomitolo,
    /* per le prove senza scheda grafica (pochi fotogrammi al secondo): fa scorrere s secondi di gioco a 60 passi al secondo, senza disegnare */
    simula:s=>{for(let i=0;i<Math.round(s*60);i++){muovi(1/60);cose(1/60);aggiornaCamera(1/60)}gatta.grp.position.set(pos.x,pos.y,pos.z);gatta.grp.rotation.y=yaw;return stato()}};
  comandi();aggiornaCamera(1,true)}
function segna(o){o?.traverse?.(m=>{if(m.isMesh)sfumabili.set(m,[].concat(m.material).every(x=>x.transparent)?'sfuma':'nascondi')})}
function metti(x,y,z,dir=yaw){presa=null;pos.x=x;pos.y=y;pos.z=z;vel.x=vel.y=vel.z=0;yaw=camYaw=dir;salvo=null}
function stato(){return{presa:!!presa,pos:[pos.x,pos.y,pos.z].map(v=>+v.toFixed(3)),vel:[vel.x,vel.y,vel.z].map(v=>+v.toFixed(2)),suolo,yaw:+yaw.toFixed(2),cam:cam.position.toArray().map(v=>+v.toFixed(2)),pezzi:mondo.pezzi.length,alberi:mondo.pezzi.filter(p=>p.g.boundsTree).length}}

/* ---------- movimento: velocità voluta dai comandi, gravità, capsula spinta fuori dai pezzi, a passi piccoli ---------- */
let a3,b3;
function muovi(dt){
  if(presa){tiraSu(dt);return}
  const fx=Math.sin(camYaw),fz=Math.cos(camYaw),ix=ingresso.x,iy=ingresso.y,mag=Math.min(1,Math.hypot(ix,iy));
  const vmax=(ingresso.corsa||mag>.92&&!tastiera.size?VCORSA:VPASSO)*mag;
  let wx=0,wz=0;if(mag>.08){const dx=fx*iy-fz*ix,dz=fz*iy+fx*ix,l=Math.hypot(dx,dz);wx=dx/l*vmax;wz=dz/l*vmax}
  /* a terra la velocità segue subito i comandi, in aria un po' meno */
  const k=Math.min(1,dt*(suolo?12:3));vel.x+=(wx-vel.x)*k;vel.z+=(wz-vel.z)*k;
  if(mag>.08){const vy=Math.atan2(wx,wz);let d=vy-yaw;d=Math.atan2(Math.sin(d),Math.cos(d));yaw+=d*Math.min(1,dt*10)}
  tSuolo=suolo?0:tSuolo+dt;
  if(ingresso.salta&&tSuolo<.12){vel.y=V0;suolo=false;tSuolo=1}
  ingresso.salta=false;
  vel.y=Math.max(-12,vel.y-GRAV*dt);
  /* passi da al massimo 4 cm: la capsula non salta oltre un muro sottile */
  const n=Math.max(1,Math.ceil(Math.hypot(vel.x,vel.y,vel.z)*dt/.04)),h=dt/n;
  const aTerra=suolo;suolo=false;let orlo=null;
  for(let i=0;i<n;i++){
    a3.set(pos.x+vel.x*h,pos.y+vel.y*h+RAGGIO,pos.z+vel.z*h);b3.set(a3.x,a3.y+ALTO-RAGGIO,a3.z);
    const c=mondo.urta(a3,b3,RAGGIO),vx=vel.x,vz=vel.z;let gr=null;
    limita(a3);
    if(a3.y-RAGGIO<FONDO){a3.y=FONDO+RAGGIO;suolo=true;if(vel.y<0)vel.y=0}
    for(const k of c){const n=k.n;
      if(n.y>.55){suolo=true;if(vel.y<0)vel.y=0;if(n.y<.998&&(!orlo||n.y<orlo.y))orlo=n}
      else{const vn=vel.x*n.x+vel.y*n.y+vel.z*n.z;if(vn<0){vel.x-=n.x*vn;vel.y-=n.y*vn;vel.z-=n.z*vn}
        /* gradino (scale, soglie): urtato in basso camminando a terra; si guarda dall'alto se subito oltre c'è un piano entro 22 cm */
        if(!gr&&(aTerra||suolo)&&vel.y<.5&&k.y-pos.y<GRADINO&&-(n.x*vx+n.z*vz)>.05)gr=gradino(k,n)
        /* in aria contro un bordo, spingendo verso di esso: si aggrappa e si tira su (giro 106) */
        else if(!presa&&!aTerra&&vel.y<3.5&&wx*n.x+wz*n.z<-.5*Math.hypot(wx,wz))presa=aggrappa(n)}}
    if(presa)return;
    if(gr!==null&&gr!==false){pos.x=a3.x;pos.y=gr+.005;pos.z=a3.z;vel.x=vx;vel.z=vz;suolo=true;continue}
    pos.x=a3.x;pos.y=a3.y-RAGGIO;pos.z=a3.z}
  /* in bilico su uno spigolo con il vuoto sotto la pancia: scivola giù invece di restare per aria */
  /* ma se si spinge verso il piano ci sale sopra: lo scivolo non deve tenerla appesa al bordo (giro 186) */
  const sale=orlo&&wx*orlo.x+wz*orlo.z<-.5*Math.hypot(wx,wz)*Math.hypot(orlo.x,orlo.z);
  if(orlo&&!presa&&!sale){t3.set(pos.x,pos.y+RAGGIO,pos.z);if(!mondo.raggio(t3,gd,RAGGIO+.07).length){const l=Math.hypot(orlo.x,orlo.z)||1;let ox=orlo.x/l,oz=orlo.z/l;
      /* se un muro dall'altra parte la tiene lì, si gira la spinta finché trova dove scendere */
      if(fermaDa&&Math.hypot(pos.x-fermaDa[0],pos.z-fermaDa[1])>.06)fermaDa=null;fermaDa??=[pos.x,pos.z,0];fermaDa[2]+=dt;const g=Math.floor(fermaDa[2]/.35),basta=(incastro??=[pos.x,pos.z,0])[2]>3;if(Math.hypot(pos.x-incastro[0],pos.z-incastro[1])>.4)incastro=null;else incastro[2]+=dt;if(g){const a=Math.atan2(ox,oz)+(g%2?1:-1)*Math.ceil(g/2)*.7;ox=Math.sin(a);oz=Math.cos(a)}
      /* provate tutte le direzioni non c'è dove scendere (tra due doghe): resta lì ferma, prima vibrava per sempre (giro 190) */
      if(!basta){pos.x+=ox*dt*.9;pos.z+=oz*dt*.9}}else fermaDa=incastro=null}
  else if(suolo||mag>.08)fermaDa=incastro=null;   /* un attimo in aria tra una spinta e l'altra non azzera il conto */
  /* rete di sicurezza: se cade sotto il terreno torna all'ultimo punto sicuro */
  const sotto=pos.y<-.3&&pos.z>-26;   /* dentro e attorno al convento non c'è niente così in basso */
  if(suolo&&mag<.08&&!sotto)salvo=[pos.x,pos.y,pos.z];
  if(pos.y<-1.5||sotto){const s=salvo||[...(PARTENZE[Q.get('stanza')]||PARTENZE.esterno)].slice(0,2);if(s.length===3)metti(s[0],s[1]+.3,s[2]);else metti(s[0],PARTENZE[Q.get('stanza')]?.[3]??.5,s[1])}
}

/* ---------- le cose che cadono ---------- */
function cose(dt){
  /* il colpo arriva quando la zampa è avanti, 0,13 s dopo il tocco */
  const t=tZampa;tZampa+=dt;if(t<.13&&tZampa>=.13)oggetti.zampata(pos,yaw);
  oggetti.muovi(dt,pos,yaw,vel);
  /* il gomitolo vale quando Totore lo fa rotolare */
  if(gomitolo?.sveglio&&gomitolo.v.lengthSq()>.02&&Math.hypot(gomitolo.pos.x-pos.x,gomitolo.pos.z-pos.z)<1){SCO.scoperta('gomitolo');gomitolo=null}}
function zampa(){if(tZampa<.42||presa)return;tZampa=0;gatta.zampa?.()}

/* quota del piano del gradino toccato nel contatto k (spinta n), o false se non c'è (un muro, un gradino troppo alto) */
let g3,gd,gs;
function gradino(k,n){const l=Math.hypot(n.x,n.z)||1;g3.set(a3.x-n.x/l*(RAGGIO+.04),pos.y+GRADINO+.08,a3.z-n.z/l*(RAGGIO+.04));
  const h=mondo.raggio(g3,gd,GRADINO+.08-.012)[0];
  if(!h||h.p.y<=pos.y+.012)return false;
  /* sopra il gradino ci deve stare la gatta: niente pezzi tra il piano e la sua testa */
  return mondo.raggio(g3.set(g3.x,h.p.y+.02,g3.z),gs,ALTO+.06).length?false:h.p.y}

/* ---------- aggrapparsi (giro 106): se un salto finisce con il corpo contro il fianco di un piano il cui bordo è al massimo
   30 cm sopra la testa, Totore ci si tira su con le zampe davanti: prima sale, poi avanza sul piano. Il piano deve avere posto per lei
   (sonda 28 cm avanti; se lì non c'è niente, 23: i piani stretti come il muretto del vicolo, spesso 22 cm, giro 107), niente sopra la testa e niente in mezzo tra lei e il piano (un muro più alto, una tramezza). */
const PRESA=.36,SOPRA=.3;
function aggrappa(n){const l=Math.hypot(n.x,n.z);if(l<.6)return null;const nx=n.x/l,nz=n.z/l,y0=a3.y-RAGGIO,cima=y0+ALTO+SOPRA;
  let h,oltre;for(oltre of [2*RAGGIO+.04,RAGGIO+.11]){h=mondo.raggio(g3.set(a3.x-nx*oltre,cima,a3.z-nz*oltre),gd,cima-y0-.06)[0];if(h)break}
  if(!h||h.d<.02)return null;const y1=h.p.y;
  if(mondo.raggio(g3.set(g3.x,y1+.02,g3.z),gs,ALTO+.06).length)return null;
  if(mondo.raggio(t3.set(a3.x,y1+.1,a3.z),d3.set(-nx,0,-nz),oltre).length)return null;
  vel.x=vel.y=vel.z=0;return{t:0,x0:a3.x,y0,z0:a3.z,x1:g3.x,y1:y1+.005,z1:g3.z}}
function tiraSu(dt){ingresso.salta=false;const p=presa;p.t+=dt;const u=Math.min(1,p.t/PRESA),su=Math.min(1,u/.6),av=Math.max(0,(u-.45)/.55),s=av*av*(3-2*av);
  pos.y=p.y0+(p.y1-p.y0)*(1-(1-su)*(1-su));pos.x=p.x0+(p.x1-p.x0)*s;pos.z=p.z0+(p.z1-p.z0)*s;
  if(u>=1){presa=null;suolo=true;tSuolo=0;vel.y=0}}

/* ---------- camera: dietro e sopra la gatta; non entra nei pezzi; i muri tra camera e gatta sfumano ---------- */
let t3,d3,v3;
function aggiornaCamera(dt,subito){
  const mov=Math.hypot(vel.x,vel.z);
  /* quando la gatta cammina e la vista non è stata girata a mano da poco, la camera torna pian piano dietro di lei; sempre meno quanto più
     viene verso la camera (giro 107: con la levetta indietro la camera la inseguiva e Totore girava in tondo invece di tornare indietro) */
  if(mov>.3&&performance.now()-tManuale>1500){let d=yaw-camYaw;d=Math.atan2(Math.sin(d),Math.cos(d));camYaw+=d*(1+Math.cos(d))/2*Math.min(1,dt*1.6*Math.min(1,mov/VPASSO))}
  t3.set(pos.x,pos.y+.26,pos.z);
  d3.set(-Math.sin(camYaw)*Math.cos(camPitch),Math.sin(camPitch),-Math.cos(camYaw)*Math.cos(camPitch));
  let dist=camD;const colpi=mondo.raggio(t3,d3,camD+.15),via=new Set();
  for(const h of colpi){const m=sfumabili.get(h.o);
    if(m){via.add(h.o);continue}
    /* un pezzo che non sfuma (mobile, pavimento, oggetto): la camera si ferma davanti */
    dist=Math.max(.32,h.d-.12);break}
  v3.copy(t3).addScaledVector(d3,dist);
  if(subito)cam.position.copy(v3);else cam.position.lerp(v3,Math.min(1,dt*10));
  cam.lookAt(t3.x,t3.y+.04,t3.z);G.ctl.target.copy(t3);
  gatta.dettaglio?.(cam.position.distanceTo(t3));   /* pelo fitto solo da vicino (giro 190) */
  /* sfumano i muri colpiti; gli altri tornano pieni piano piano */
  via.forEach(o=>sfumati.add(o));
  for(const o of sfumati){const dentro=via.has(o);
    if(sfumabili.get(o)==='sfuma'){G.fade(o,dentro?.12:1);if(!dentro&&[].concat(o.material)[0].opacity>.99)sfumati.delete(o)}
    else{o.layers.set(dentro?G.NASCOSTO:0);if(!dentro)sfumati.delete(o)}}}

/* ---------- posti preferiti: ferma lì per un secondo, si accuccia e fa le fusa; la prima volta un avviso ---------- */
function preferiti(dt,v){
  const p=suolo&&!presa&&v<.05&&tZampa>.6?postoIn(pos.x,pos.y,pos.z):null;
  if(p!==posto){posto=p;tPosto=0}
  tPosto+=dt;const f=!!posto&&tPosto>1;
  if(f!==fusa){fusa=f;FUSA.fusa(f);if(f&&!SCO.scoperta(posto.id))avviso(`Totore fa le fusa ${posto.nome}`)}
  tFermo=v<.05&&suolo?tFermo+dt:0;SCO.guarda(tFermo>1.5);
  if(tAvviso&&performance.now()>tAvviso){$('avviso').classList.remove('su');tAvviso=0}}
function avviso(testo){const a=$('avviso');a.textContent=testo;a.classList.add('su');tAvviso=performance.now()+4500}

/* ---------- a ogni fotogramma ---------- */
let conta=0,alberi=false;
/* passi da un sessantesimo al massimo: con pochi fotogrammi al secondo Totore corre e salta uguale */
function passo(t){const dt=Math.min(.12,ultimoT?(t-ultimoT)/1000:.016);ultimoT=t;
  leggiTastiera();const n=Math.max(1,Math.ceil(dt*60-.2));for(let i=0;i<n;i++)muovi(dt/n);cose(dt);
  gatta.grp.position.set(pos.x,pos.y,pos.z);gatta.grp.rotation.y=yaw;
  const v=presa?0:Math.hypot(vel.x,vel.z);preferiti(dt,v);
  gatta.anima(dt,{v,suolo:!presa&&suolo,vy:presa?V0*(.7-presa.t/PRESA*1.4):vel.y,v0:V0,fusa});
  aggiornaCamera(dt);
  /* i modelli che arrivano dopo l'apertura entrano nel mondo; una volta in più quando la mappa è pronta */
  conta++;if(rifatto){if(!alberi)alberi=mondo.prepara(2);return}
  if(window.pronto||!G.AT.CARICHI.modelli){rifatto=true;const c=cerca(T,G.S,true);mondo.rifai(c.tolti);oggetti.aggiungi(c.oggetti)}else if(conta%60===0)mondo.aggiorna()}

/* ---------- comandi ---------- */
const tastiera=new Set();
function leggiTastiera(){if(!tastiera.size&&!levetta)return;if(levetta)return;
  const k=c=>tastiera.has(c);ingresso.x=(k('KeyD')||k('ArrowRight')?1:0)-(k('KeyA')||k('ArrowLeft')?1:0);ingresso.y=(k('KeyW')||k('ArrowUp')?1:0)-(k('KeyS')||k('ArrowDown')?1:0);
  ingresso.corsa=k('ShiftLeft')||k('ShiftRight')}
let levetta=null,persa=null,fermaDa=null,incastro=null;   /* fermaDa: in bilico su uno spigolo, da dove e da quanto; incastro: lo stesso, ma in un raggio più largo */
function comandi(){
  const box=$('comandi'),base=$('levetta'),pomo=$('pomo'),bt=$('salta'),au=$('audio');
  /* l'audio si apre al primo gesto (regola dei browser: con il dito vale quando si alza, non quando si appoggia); il pulsante toglie e rimette le fusa */
  ['pointerdown','pointerup','touchend','click','keydown'].forEach(k=>addEventListener(k,()=>FUSA.sblocca(),{capture:true}));
  const segnaAudio=()=>{au.textContent=FUSA.muto?'🔇':'🔊';au.setAttribute('aria-label',FUSA.muto?'Rimetti i suoni':'Togli i suoni')};segnaAudio();
  au.addEventListener('click',()=>{au.blur();FUSA.muto=!FUSA.muto;segnaAudio();FUSA.fusa(fusa)});
  addEventListener('keydown',e=>{if(SCO.aperta)return;if(e.code==='Space'){ingresso.salta=true;e.preventDefault()}else if(e.code==='KeyE'||e.code==='KeyF')zampa();else if(/^(Key[WASD]|Arrow|Shift)/.test(e.code)){tastiera.add(e.code);e.preventDefault()}});
  addEventListener('keyup',e=>{tastiera.delete(e.code);if(!tastiera.size&&!levetta){ingresso.x=ingresso.y=0;ingresso.corsa=false}});
  addEventListener('resize',()=>{persa=levetta?.id??null;levetta=null;ingresso.x=ingresso.y=0;base.classList.remove('su');base.style.left=base.style.top='';pomo.style.transform=''});
  addEventListener('blur',()=>{tastiera.clear();ingresso.x=ingresso.y=0});
  bt.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();ingresso.salta=true;bt.classList.add('giu')});
  ['pointerup','pointercancel','pointerleave'].forEach(k=>bt.addEventListener(k,()=>bt.classList.remove('giu')));
  const bz=$('zampa');bz.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();zampa();bz.classList.add('giu')});
  ['pointerup','pointercancel','pointerleave'].forEach(k=>bz.addEventListener(k,()=>bz.classList.remove('giu')));
  let giro=null;const R=60;
  box.addEventListener('pointerdown',e=>{const r=box.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    box.setPointerCapture(e.pointerId);
    /* il pollice sinistro (tocco nella metà sinistra) fa nascere la levetta dove si appoggia */
    if(e.pointerType!=='mouse'&&x<r.width/2&&!levetta){nasce(e,x,y);return}
    if(!giro)giro={id:e.pointerId,x:e.clientX,y:e.clientY}});
  const nasce=(e,x,y)=>{levetta={id:e.pointerId,x,y};base.style.left=x+'px';base.style.top=y+'px';base.classList.add('su');pomo.style.transform=''};
  box.addEventListener('pointermove',e=>{
    /* il telefono si è girato con il dito ancora sulla levetta: rinasce dove si trova il dito */
    if(persa!==null&&e.pointerId===persa&&!levetta){persa=null;const r=box.getBoundingClientRect();nasce(e,e.clientX-r.left,e.clientY-r.top);return}
    if(levetta&&e.pointerId===levetta.id){const r=box.getBoundingClientRect();let dx=e.clientX-r.left-levetta.x,dy=e.clientY-r.top-levetta.y;const l=Math.hypot(dx,dy);if(l>R){dx*=R/l;dy*=R/l}
      pomo.style.transform=`translate(${dx}px,${dy}px)`;ingresso.x=dx/R;ingresso.y=-dy/R;ingresso.corsa=false;return}
    if(giro&&e.pointerId===giro.id){camYaw-=(e.clientX-giro.x)*.008;camPitch=Math.max(-.25,Math.min(.9,camPitch+(e.clientY-giro.y)*.005));giro.x=e.clientX;giro.y=e.clientY;tManuale=performance.now()}});
  const fine=e=>{if(e.pointerId===persa)persa=null;if(levetta&&e.pointerId===levetta.id){levetta=null;ingresso.x=ingresso.y=0;base.classList.remove('su');base.style.left=base.style.top='';pomo.style.transform=''}
    if(giro&&e.pointerId===giro.id)giro=null};
  box.addEventListener('pointerup',fine);box.addEventListener('pointercancel',fine);
  box.addEventListener('wheel',e=>{camD=Math.max(.7,Math.min(3,camD*(1+Math.sign(e.deltaY)*.1)));e.preventDefault()},{passive:false});
  $('hint').textContent=matchMedia('(pointer:coarse)').matches?'Levetta a sinistra · trascina a destra per girare la vista':'WASD o frecce · Spazio salta · E dà una zampata · Maiusc corre · trascina per girare la vista';setTimeout(()=>$('hint').classList.add('via'),20000)}

window.GIOCO={avvia:async api=>{T=api.THREE;a3=new T.Vector3();b3=new T.Vector3();g3=new T.Vector3();gd=new T.Vector3(0,-1,0);gs=new T.Vector3(0,1,0);t3=new T.Vector3();d3=new T.Vector3();v3=new T.Vector3();return avvia(api)},passo,
  /* apertura verticale della camera: più larga sul telefono in verticale, perché si veda intorno alla gatta */
  fov:(w,h)=>w<h?72:58};
await import('../nuova/motore.js?v='+V);
