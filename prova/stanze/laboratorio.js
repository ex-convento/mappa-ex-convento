/* Laboratorio realistico. Due usi:
   - nella mappa nuova (giro 111, vestiLaboratorio in fondo): muri, volta, oggetti, misure e schede restano quelli di stanze/laboratorio.js
     (tieni); qui cambiano solo i materiali e la luce, regolati guardando le foto di Francesco (solo come riferimento, non sono nel progetto);
   - nella prova da sola: base di lavoro del giro 32, con lo scan come segnaposto.
   Geometria: scan ../lab.json (muri con i vani delle porte già tagliati, pavimento, arredi come segnaposto) e volta con le misure di stanze/laboratorio.js.
   Coordinate: x da −6,0 (ovest, P4) a +4,37…+6,02 (parete est obliqua), z da −2,5 (sud, P3 dal patio) a 2,5 (nord). */
/* parete est obliqua: da (4,37; −2,5) a (6,02; 2,5); normale verso l'esterno e distanza dall'origine */
const EST=(()=>{const dx=1.65,dz=5,l=Math.hypot(dx,dz),n=[dz/l,0,-dx/l];return{n,d:n[0]*4.37+n[2]*-2.5,x:z=>4.37+(z+2.5)/5*1.65}})();
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export default {
  id:'laboratorio',titolo:'Laboratorio',
  nota:'Prova dello stile realistico: Laboratorio, base di lavoro. Materiali e luce veri sono nella mappa nuova.',
  tieni:['geo','struttura','oggetti'],
  scan:{file:'../lab.json',muro:'intonaco',pavimento:'lastre',mobili:'mobili'},
  luce:{cielo:false,emisfero:1.7,ambiente:.7,esposizione:1.15},
  /* nella mappa i muri del Laboratorio si dissolvono con le regole dello scan: lo spaccato per lati serve solo alla prova */
  lati:new URL(location.href).pathname.includes('/prova/')?[{id:'ovest',asse:'x',piano:-6.05,s:-1},{id:'est',n:EST.n,d:EST.d+.05},{id:'sud',asse:'z',piano:-2.55,s:-1},{id:'nord',asse:'z',piano:2.55,s:1},
    {id:'volta',n:[0,1,0],d:3.25,banda:[-.4,2]}]:[],
  /* nella mappa si parte dal lato del patio (giro 118): il muro in comune con il Deposito resta chiuso in fondo finché non si va di là, come fa il Deposito */
  insieme:[[9,10.5,-11.5],[0,1,.3]],
  viste:{insieme:{p:[8.5,10,11.5],t:[0,1,0],etichetta:'3D'},alto:{p:[0,30,.01],t:[0,0,0],etichetta:"Dall'alto"},
    occhio:{p:[-3.27,1.55,-2.0],t:[2,1.3,1],etichetta:'Dentro',interna:true}},
  costruisci
};

function costruisci(M){
if(M.mappa)return vestiLaboratorio(M);
const {MAT,volta,lato}=M;
/* volta a botte ribassata lungo x: imposta 3,19 m, chiave 4,77 m (raggio 2,77 con centro a y = 2) */
lato(volta({x0:-6,x1:EST.x,W:2.5,y:z=>2+Math.sqrt(2.77*2.77-z*z),mat:MAT.intonaco,nz:28,nx:36}),'volta');
}

/* binario (giro 126, misurato sulla foto del 23/12/2026): quota, z dei due lati lunghi, x degli spigoli a est (sud, nord) e a ovest */
const BINARIO={y:3.35,S:-1.57,N:1.52,E:[3.40,3.81],O:-5.5};
/* faretti: x, z e quota dello snodo, direzione della luce (rotazione ax, az), forza; attacco sul binario (x, z). Sette si leggono nella foto, quello a
   ovest viene dalla scheda. I primi cinque numeri di ognuno e QUOTA stanno anche in tools/cuoci_volume_sala.py */
const QUOTA=3.166,FARETTI=[[-1.85,-1.52,.24,.15,.5,-1.82,-1.57],[.59,-1.52,.12,.07,.5,.62,-1.57],[2.14,-1.52,.13,.08,.5,2.17,-1.57],[-3.75,1.47,-.43,.37,.5,-3.71,1.52],
  [-1.61,1.58,.15,-.04,.5,-1.62,1.52],[.70,1.58,.13,.03,.5,.71,1.52],[3.42,-.96,.13,.37,.5,3.48,-.98],[-5.44,.78,-.12,-.42,.5,-5.5,.8]];
/* come si comporta ogni materiale di mk() con la vernice degli attrezzi: usura (chiazze, colature), polvere sulle facce in alto, buccia
   (rilievo finissimo). Colore, ruvidezza e metallo restano quelli scritti nella stanza */
const VERNICI={metal:{usura:.5,buccia:0},steel:{usura:.35,polvere:.4,buccia:0},chrome:{usura:.2,polvere:.3,buccia:0},can:{usura:.5,buccia:0},grey:{usura:.5,buccia:0},
  white:{usura:.25,polvere:.4,buccia:.5},rail:{usura:.1,polvere:.6,buccia:.3},blue:{usura:.8},dblue:{usura:.8},cream:{usura:.9},wheel:{usura:.7},
  plaster:{usura:.35,polvere:.2,buccia:4},sponge:{usura:.3,polvere:0,buccia:8},bag:{usura:.5,polvere:.5,buccia:5},card:{usura:.4,polvere:.5,buccia:2}},
  VERNICE={usura:.3,polvere:.5,buccia:.5};
/* i legni: quanto si vede la venatura (1 = pino al naturale; meno per il legno dipinto e il multistrato) */
const LEGNI={pine:1,wwood:.3,ply:.55,plyb:.6,frame:.5,wood:.5};

function vestiLaboratorio(M){
const {S,TSL:T,luceFaretti,piastrelle,verniciato,polvere,pietra,texture,allOra,sporca}=M;
/* luce del giorno cotta e faretti della sera: luceFaretti (prova/attrezzi.js) */
const {SERA,illumina}=luceFaretti({file:'lab_luce_volume.png',griglia:{origine:[-5.9,.1,-2.4],passo:.2,n:[60,24,25]},faretti:FARETTI.map(f=>f.slice(0,5)),quota:QUOTA});

/* ---------- materiali ---------- */
const N=T.mx_noise_float,P=T.positionWorld,C0=T.materialColor;
/* muri a calce con il rilievo dell'intonaco a rullo (ambientCG). Dalle foto di Francesco (22/12/2026), nei punti veri: l'intonaco caduto tra i
   morsetti e P1, che lascia vedere tufo e malta grigia, quello sopra P2 e nell'angolo della spianatrice; l'umidità a chiazze in fondo alla parete
   sud e sopra gli scaffali. [x, y, mezza larghezza, mezza altezza] in metri */
const CADUTO_N=[[-1.80,1.80,.33,.50],[-2.42,1.04,.52,.60],[-1.50,.68,.44,.20],[3.22,3.07,.42,.09],[5.62,1.75,.22,.52],[5.25,1.18,.36,.22]],UMIDO_S=[[3.45,1.30,.95,.80],[3.95,2.55,.40,.45]],UMIDO_E=[[-.3,2.35,1.5,.42]];
const muroC=(()=>{const n=N(P.mul(.7)).add(N(P.mul(2.3)).mul(.45)).toVar(),n2=N(P.mul(5)).mul(.75).add(N(P.mul(16)).mul(.45)).add(n.mul(.3)).toVar(),
    macchie=(q,L)=>L.map(([x,y,a,b])=>q.sub(T.vec2(x,y)).div(T.vec2(a,b)).length()).reduce((a,b)=>T.min(a,b)),
    /* solo sulla faccia interna della parete giusta */
    nord=T.step(2.2,P.z),sud=T.step(P.z,-2.2),est=T.step(4.2,P.x).mul(nord.oneMinus()).mul(sud.oneMinus()),
    k=T.float(1).sub(macchie(P.xy,CADUTO_N)).add(n2.mul(.7)).toVar(),caduto=T.smoothstep(0,.03,k).mul(nord),orlo=T.smoothstep(.07,.02,k).mul(caduto),
    umido=T.smoothstep(1.15,.2,macchie(P.xy,UMIDO_S).sub(n2.mul(.5))).mul(sud).add(T.smoothstep(1.15,.2,macchie(P.zy,UMIDO_E).sub(n2.mul(.5))).mul(est)),
    piede=T.smoothstep(.55,0,P.y.add(n.mul(.12))),
    bianco=C0.rgb.mul(T.mix(T.vec3(1.03,1.015,.99),T.vec3(.95,.95,.95),T.smoothstep(-.5,.6,n))).mul(T.mix(T.vec3(1),T.vec3(.86,.83,.78),piede)).mul(T.mix(T.vec3(1),T.vec3(.66,.63,.57),umido.mul(T.smoothstep(-.35,.45,n2)))),
    sotto=T.mix(T.vec3(.52,.44,.33),T.vec3(.47,.455,.43),T.smoothstep(-.12,.12,N(P.mul(2.1).add(7)).add(n2.mul(.3)))).mul(n2.mul(.18).add(1));
  return T.vec4(T.mix(bianco,sotto.mul(orlo.mul(-.28).add(1)),caduto),C0.a)})();
const intonaco=texture('lab_intonaco_nor.webp',{metri:1.6,srgb:false});
const muro=m=>{Object.assign(m,{normalMap:intonaco,colorNode:muroC});m.normalScale.set(.8,.8)};
/* volta in tufo: la stessa pietra (Poly Haven) di patio e zona forni, nel grigio-oliva misurato sulle foto, con le chiazze chiare di vecchia calce */
const tufo=pietra('tufo',0xffffff);
const voltaC=(()=>{const n=N(P.mul(.9)).add(N(P.mul(3.1)).mul(.4)).toVar();return T.vec4(C0.rgb.mul(T.mix(T.vec3(.86,.84,.80),T.vec3(1.10,1.10,1.14),T.smoothstep(-.5,.7,n))),C0.a)})();
const volta=m=>{Object.assign(m,{map:tufo.map,normalMap:tufo.normalMap,roughnessMap:tufo.roughnessMap,colorNode:voltaC});m.color.setRGB(1.0,.87,.645);m.normalScale.set(1.2,1.2)};
/* pavimento: piastrelle diritte dall'ingresso fino a dopo P3, in diagonale nel resto della sala (foto) */
const pav=piastrelle(T.step(P.x,-2.36));
/* piani dei tavoli: Carrara per quelli da lavoro, granito beige per la zona mista, granito nero e rosa per la zona gesso (ambientCG, foto);
   lucidi a chiazze dove si lavora */
const marmoR=T.float(.27).add(N(P.mul(3.2)).mul(.12)).add(N(P.mul(14)).mul(.05));
const marmo=(m,file,metri)=>{Object.assign(m,{map:texture(file,{metri}),roughnessNode:marmoR});m.color.set(0xffffff)};
/* legno: la venatura del pino (ambientCG) divisa per il suo colore medio, così ogni legno tiene il colore che aveva */
const MEDIA=T.vec3(.434,.171,.050);   /* colore medio di lab_pino.webp, lineare */
const pino=texture('lab_pino.webp',{metri:.9});
const legnoC=T.vec4(C0.rgb.mul(T.mix(T.vec3(1),T.texture(pino).rgb.div(MEDIA),T.materialReference('userData.vena','float'))),1);
const legno=(m,k)=>{m.userData.vena=k;m.map=null;m.colorNode=legnoC;polvere(m)};

binario(M);
const visti=new Set();
S.traverse(o=>{if(!o.isMesh)return;
  const L=[].concat(o.material);if(L.some(m=>LEGNI[m.name]))uvLegno(o);
  const cx=o.geometry.boundingSphere?.center.x??(o.geometry.computeBoundingSphere(),o.geometry.boundingSphere.center.x);
  L.forEach(m=>{if(visti.has(m)||!m.isMeshStandardNodeMaterial)return;visti.add(m);const k=m.name;
    if(k==='wall')muro(m);else if(k==='vault')volta(m);else if(k==='floor')Object.assign(m,pav);
    else if(k==='marble')marmo(m,'lab_marmo.webp',.95);else if(k==='marbleG')marmo(m,cx+o.position.x<-.2?'lab_granito_scuro.webp':'lab_granito.webp',1);
    else if(LEGNI[k]){if(k==='pine')m.color.set(0xcfa470);if(k==='wwood')m.color.set(0xf1ede4);legno(m,LEGNI[k])}
    else if(!m.map&&!m.transparent)verniciato(m,VERNICI[k]||VERNICE);
    illumina(m)})});

arredi(M,illumina);
for(const [nome,P] of Object.entries(SGABELLI))P.forEach(([x,z,ry])=>M.modello(nome,m=>{m.traverse(o=>{if(o.isMesh)illumina(o.material)});m.position.set(x,0,z);m.rotation.y=ry}));

/* i due muri di testa: lo scan aveva preso l'arco con sei lati, dritto in cima (Francesco, giro 121). Stesso muro, stessi vani, con la curva della volta
   (stanze/laboratorio.js). t = direzione lungo z, dal punto (x, z = 0) della faccia interna; il muro cresce di 10 cm verso fuori */
{const THREE=M.THREE,Y=z=>2+Math.sqrt(2.77*2.77-Math.min(2.5,Math.abs(z))**2)+.02,
  testa=(id,x,pendenza,fuori,[z0,z1,y0,y1])=>{const me=S.children.find(o=>o.userData?.id===id);if(!me)return;
    const k=Math.hypot(1,pendenza),sh=new THREE.Shape();sh.moveTo(-2.55*k,-.1);sh.lineTo(2.55*k,-.1);for(let i=40;i>=0;i--){const z=-2.55+5.1*i/40;sh.lineTo(z*k,Y(z))}
    const f=new THREE.Path();f.moveTo(z0*k,y0);f.lineTo(z0*k,y1);f.lineTo(z1*k,y1);f.lineTo(z1*k,y0);f.closePath();sh.holes.push(f);
    const g=new THREE.ExtrudeGeometry(sh,{depth:.1,bevelEnabled:false});
    /* assi: lungo il muro, in alto, e verso l'interno per una terna destra */
    const u=new THREE.Vector3(pendenza/k,0,1/k),v=new THREE.Vector3(0,1,0),w=u.clone().cross(v);
    g.translate(0,0,w.x*fuori>0?0:-.1);g.applyMatrix4(new THREE.Matrix4().makeBasis(u,v,w).setPosition(x,0,0));
    g.clearGroups();g.addGroup(0,1/0,0);g.computeBoundingBox();me.geometry.dispose();me.geometry=g};
  testa('Wall_1',5.145,.3286,1,[-.79,.26,3.08,4.61]);testa('Wall_2',-5.95,0,-1,[-1.36,-.22,0,1.91])}

/* accensione con lo slider dell'ora, come le applique della zona forni: dalle 18 alle 7. Le lenti dei faretti si accendono, i vetri si spengono */
const lenti=new Set(),vetri=new Set();S.traverse(o=>{if(!o.isMesh)return;[].concat(o.material).forEach(m=>{const h=m.color?.getHex();if(h===0xfff3c4)lenti.add(m);if(h===0x33414c||h===0xd9c58a)vetri.add(m)})});
/* la finestra est dà sul vicolo: di giorno il vetro è chiaro come quello del Deposito. Con il blu scuro della mappa disegnata sembrava murata (giro 121) */
const est=[...vetri].filter(m=>m.color.getHex()===0x33414c);est.forEach(m=>{m.emissive.setHex(0xc9dcee);vetri.delete(m)});
allOra(h=>{const on=h>=18||h<7;SERA.value=on?LAMPADE:0;lenti.forEach(m=>{m.emissiveIntensity=on?9:.6});
  /* i vetri disegnati hanno un chiarore loro (il cielo dietro): segue la luce di fuori */
  const g=Math.max(0,Math.min(1,(h-6)/2,(20-h)/2));est.forEach(m=>{m.emissiveIntensity=.02+1.1*g});vetri.forEach(m=>{m.emissiveIntensity=.04+.96*g});sporca()});
}
const LAMPADE=2.3;
/* ---------- cose di lavoro (giro 130): stampi, pennelli, secchi, scaffali, morsetti ----------
   Stessi posti, ingombri e contenuti di stanze/laboratorio.js (che li disegna nella mappa vecchia come scatole e cilindri), con le forme vere: stampi in due
   metà con la giunta e il foro di colata, barattoli con tappo ed etichetta, secchi vuoti con il manico. Fatti con pezzi() come il Deposito: una mesh per
   zona e una per ripiano, un materiale solo */
function arredi(M,illumina){
  const {S,pezzi,comune:{zone,ripiano,selectSlot,tag},THREE}=M,PI=Math.PI,q=(s=>()=>((s=Math.imul(s^s>>>15,0x2c1b3c6d)+0x6d2b79f5|0)>>>0)/4294967296)(130);
  let mat=null;const chiudi=(p,g,suo)=>{const o=p.mesh(g);mat??=illumina(o.material.clone());o.material=suo?mat.clone():mat;o.castShadow=o.receiveShadow=true;return o},Z=(n,f)=>{const g=zone(n),p=pezzi();f(p);return chiudi(p,g)};
  const GESSI=[{c:0xe7e3d8,r:.95,u:.45,p:.1},{c:0xded8c9,r:.95,u:.5,p:.1},{c:0xebe8df,r:.93,u:.35,p:.1}],GIUNTA={c:0x8d8676,r:1,u:.2},FORO={c:0x5a5347,r:1,u:0,p:0},BIANCO={c:0xeceae3,r:.4,u:.4,p:.25},NERO={c:0x1d1d1f,r:.5,u:.35,p:.3},ETICH={c:0xf1eee6,r:.75,u:.15},
    ZINCO={c:0xb4b8ba,r:.42,m:.35,u:.45,p:.5},FERRO={c:0xaeb2b4,r:.35,m:.7,u:.3,p:.2},ARANCIO={c:0xd8731c,r:.7,u:.3},PINO={c:0xc79a63,r:.7,u:.3,p:.2,g:[1,0,0]},SPUGNA={c:0xe3c235,r:.98,u:.25,p:0},CARTA={c:0xe4dcc8,r:.8,u:.35,p:.15},CART={c:0xa9804f,r:.92,u:.35,p:.4,g:[0,1,0]};
  const SECCHIO=[[0,0],[.78,0],[.8,.04],[1,2.2],[1.06,2.2],[1.06,2.3],[.95,2.3],[.75,.12],[0,.12]],COPER=[[1.07,0],[1.1,.02],[1.08,.17],[.9,.17],[.85,.12],[0,.12]],BARATT=[[0,0],[.92,0],[1,.1],[1,1.9],[.9,2.1],[.86,2.25],[0,2.25]],TAPPO=[[1,0],[1.02,.5],[.94,.58],[0,.58]],
    BOMB=[[0,0],[1,0],[1,5],[.72,5.35],[.6,5.4],[.6,6.2],[.5,6.3],[0,6.3]],LATTA=[[0,0],[1.02,0],[1.02,.05],[.98,.08],[.98,1.86],[1.02,1.9],[1.02,1.96],[.94,1.96],[.92,1.9],[0,1.9]],BICCH=[[0,0],[.86,0],[1,2.1],[.93,2.1],[.8,.12],[0,.12]];
  const cinghia=(p,w,d,y,h=.03)=>{[-1,1].forEach(k=>{p.b(w+.006,h,.003,ARANCIO,0,y,k*(d/2+.0015));p.b(.003,h,d+.006,ARANCIO,k*(w/2+.0015),y,0)});p.b(.06,h+.012,.012,FERRO,w*.18,y-.006,d/2+.006,0,.003)};
  let ns=0;
  /* stampo a tasselli: due metà appena sfalsate (giunta in piedi o in piano), spigoli consumati, foro di colata con lo svaso */
  const stampo=(p,w,h,d,x,y,z,{ry=0,piano=false,foro=true,stretto=false}={})=>p.con(x,y,z,ry,p=>{const g=GESSI[ns++%3],g2=GESSI[ns%3],s=.014,e=(q()-.5)*.006;
    p.b(w-.02,h-.02,d-.02,GIUNTA,0,.008,0);
    if(piano){const k=h*(.46+q()*.08);p.b(w,k-.0015,d,g,0,0,0,0,s);p.b(w-.004,h-k-.0015,d-.004,g2,e,k+.0015,-e,0,s)}
    else{const k=w*(.5+(q()-.5)*.06);p.b(k-.0015,h,d,g,-w/2+k/2,0,0,0,s);p.b(w-k-.0015,h-.003,d-.004,g2,k/2,0,e,0,s)}
    if(foro){const r=Math.min(w,d)*.15;p.c(r*1.35,.0012,{c:0xcfc8b7,r:1},0,h,0,{seg:18});p.c(r,.0018,FORO,0,h,0,{seg:18})}
    if(stretto)cinghia(p,w,d,h*(.3+q()*.2))});
  /* stampo tondo o a otto lati, in due parti sovrapposte */
  const tondo=(p,r,h,x,y,z,seg=26,stretto)=>p.con(x,y,z,seg===8?PI/8:0,p=>{const k=h*.52;p.t([[0,0],[r-.008,0],[r,.008],[r,k-.006],[r-.004,k-.001],[0,k-.001]],GESSI[0],0,0,0,1,{seg});p.t([[r-.02,k-.002],[r-.02,k+.002]],GIUNTA,0,0,0,1,{seg});
    p.t([[0,k+.001],[r-.005,k+.001],[r-.001,k+.006],[r-.001,h-.012],[r-.013,h],[0,h]],GESSI[2],0,0,0,1,{seg});p.c(r*.3,.0012,{c:0xcfc8b7,r:1},0,h,0,{seg:18});p.c(r*.21,.0018,FORO,0,h,0,{seg:18});
    if(stretto){const n=h*.3;p.t([[r+.0005,n],[r+.0035,n],[r+.0035,n+.035],[r+.0005,n+.035]],ARANCIO,0,0,0,1,{seg});p.b(.06,.045,.012,FERRO,0,n-.005,r*(seg===8?.93:1)+.004,[seg===8?-PI/8:0],.003)}});
  /* secchio: r in alto; pieno: colore di ciò che contiene; manico di filo; coperchio */
  const secchio=(p,r,x,y,z,s,{coperchio,pieno,ry=0,etich}={})=>p.con(x,y,z,ry,p=>{p.t(SECCHIO,s,0,0,0,r,{seg:22});if(pieno)p.c(r*.93,.004,pieno,0,r*1.75,0,{seg:20});if(coperchio)p.t(COPER,coperchio,0,r*2.16,0,r,{seg:22});
    const a=r*1.08;p.tubo([[-a,r*2.05,0],[-a*.98,r*1.6,r*.55],[0,r*1.05,r*1.02],[a*.98,r*1.6,r*.55],[a,r*2.05,0]],.0025,FERRO,12);if(etich)p.b(r*.5,r*.6,.002,etich,0,r*1.2,r*.965,[0,.09,0])});
  const barattolo=(p,r,x,y,z,s,tappo)=>{p.t(BARATT,s,x,y,z,r,{seg:14});p.t(TAPPO,tappo,x,y+r*2.05,z,r,{seg:14});p.t([[1.012,.55],[1.012,1.45]],ETICH,x,y,z,r,{seg:14})};
  const vasca=(p,w,h,d,x,y,z,s,coperchio,ry=0)=>p.con(x,y,z,ry,p=>{p.b(w-.008,h,d-.008,s,0,0,0,0,.012);p.b(w+.006,.012,d+.006,s,0,h-.012,0,0,.004);p.b(w+.008,.02,d+.008,coperchio,0,h,0,0,.006);p.b(w*.7,.006,d*.7,coperchio,0,h+.018,0,0,.003);p.b(w*.42,h*.34,.002,ETICH,0,h*.36,d/2-.003)});
  const busta=(p,w,h,d,x,y,z,s,ry=0)=>{p.s(w,h*.93,d,s,x,y,z,{ry,seme:131+ns++,ammacca:.13,quadro:.32});p.con(x,y+h*.86,z,ry,p=>p.b(w*.7,h*.13,.014,s,0,0,0,[0,.25,0],.005))};

  /* 2 · tavolo attrezzi: tre barattoli con pennelli, mirette e spatoline; vaschetta con la spugna */
  Z('2',p=>{[[-5.3,-2.25],[-5.05,-2.1],[-4.75,-2.25]].forEach(([x,z],i)=>{p.t(BICCH,[{c:0xbfc6c8,r:.2,u:.3},{c:0xa86f45,r:.85,u:.35},{c:0x6f8792,r:.3,u:.3}][i],x,.89,z,.062,{seg:20});
      for(let k=0;k<9;k++){const a=k*2.4+i,t=.1+q()*.14,L=.2+q()*.07,c=[0xc99a5c,0x2b2b2d,0xb8432e,0xc99a5c,0x3b5f8c][(k+i)%5];
        p.con(x+Math.cos(a)*.022,.905,z+Math.sin(a)*.022,-a,p=>{const g=[0,0,-t],su=h=>[Math.sin(t)*h,Math.cos(t)*h],pz=(r,h,s,y,o)=>{const [X,Y]=su(y);p.c(r,h,s,X,Y,0,{rot:g,seg:7,...o})};pz(.0035,L,{c,r:.5,u:.3},0,{rb:.0045});
          if(k%3===2){const [X,Y]=su(L+.016);p.agg(new THREE.TorusGeometry(.014,.0013,5,14),FERRO,X,Y,0,[PI/2,0,0])}else if(k%3===1)pz(.008,.045,PINO,L,{rb:.004,seg:4});else{pz(.006,.028,FERRO,L,{rb:.0045});pz(.002,.034,{c:k%2?0x3a2a1e:0xb98d55,r:.9},L+.028,{rb:.0065})}})}});
    p.con(-4.4,.89,-2.1,.06,p=>{const w=.34,d=.22;p.b(w,.008,d,BIANCO,0,0,0,0,.003);[-1,1].forEach(k=>{p.b(w,.06,.008,BIANCO,0,0,k*(d/2-.004),0,.003);p.b(.008,.06,d,BIANCO,k*(w/2-.004),0,0,0,.003)});p.b(.12,.035,.08,SPUGNA,-.07,.008,.02,[.3],.01);p.c(.018,.12,PINO,.07,.02,-.02,{rot:[.5,PI/2,0],seg:12})})});
  /* 3–4 · stampi sul tavolo e sul ripiano */
  Z('3–4',p=>{stampo(p,.3,.22,.25,-1.3,.95,-2.1,{ry:.05,piano:true});stampo(p,.24,.3,.24,-.8,.95,-2.15,{ry:-.08});tondo(p,.13,.16,-.25,.95,-2.05);
    [[-1.45,.32,.28],[-1.0,.28,.22],[-.45,.34,.3],[.1,.26,.25]].forEach(([x,w,h],i)=>stampo(p,w,h,.3,x,.21,-2.1,{ry:(q()-.5)*.12,piano:i%2===1,foro:i!==1,stretto:i===2}))});
  /* 5 · argilla bianca: bidone nero con le nervature e il coperchio verde a incastro */
  Z('5',p=>{p.t([[0,0],[.205,0],[.21,.015],[.222,.2],[.228,.205],[.228,.225],[.224,.23],[.236,.43],[.243,.435],[.243,.455],[.238,.46],[.243,.555],[0,.555]],{...NERO,u:.7,p:.4},.84,0,-2.2,1,{seg:32});
    p.t([[.255,-.014],[.262,-.012],[.258,.03],[.235,.044],[.18,.044],[.17,.032],[0,.032]],{c:0x2f7d4f,r:.42,u:.45,p:.5},.84,.556,-2.2,1,{seg:32});p.con(.84,.588,-2.2,.7,p=>p.tubo([[-.06,0,0],[-.05,.03,0],[.05,.03,0],[.06,0,0]],.009,{c:0x2f7d4f,r:.42,u:.3},12));
    [-1,1].forEach(k=>p.b(.03,.05,.09,{...NERO,u:.5},.84+k*.24,.46,-2.2,0,.008))});
  /* 6–7 · stampo a otto lati sulla rastrelliera, secchio azzurro sotto; stampi grandi sul marmo e sul ripiano */
  Z('6–7',p=>{const x6=1.535,z=-1.92,x7=2.49;tondo(p,.2,.5,x6,.755,z,8,true);secchio(p,.14,x6,0,z,{c:0x6fa6c4,r:.4,u:.5,p:.3},{ry:.6,pieno:{c:0xd9d3c4,r:.6}});
    stampo(p,.32,.45,.3,x7-.2,.85,z-.15,{ry:.04,stretto:true});stampo(p,.3,.42,.34,x7+.22,.85,z+.1,{ry:-.05,stretto:true});[[-.25,.3],[.12,.26],[.33,.22]].forEach(([dx,h],i)=>stampo(p,.26-i*.03,h,.3,x7+dx,.17,z,{ry:(q()-.5)*.08,piano:i===1}))});
  /* 11 · secchio del gesso sul tavolo; morsetti a vite appesi al muro (vanno via con lui entrando nel Deposito) */
  Z('11',p=>{secchio(p,.12,-1.55,.91,1.65,{...BIANCO,u:.8},{ry:2.2,pieno:{c:0xe9e6dc,r:.95,u:.5}});p.s(.05,.012,.04,GESSI[0],-1.36,.91,1.72,{seme:7})});
  Z('11',p=>{for(let i=0;i<8;i++){const x=-1.85+i*.12,y=1.15+(q()-.5)*.03,GIALLO={c:0xd9a514,r:.45,m:.1,u:.55,p:.3},yb=1.26+q()*.09;p.b(.024,.72,.008,FERRO,x,y,2.42);
      /* ganascia fissa in alto, ganascia mobile con vite, barra e manico */
      p.b(.03,.035,.085,GIALLO,x,y+.665,2.385,0,.006);p.c(.014,.012,NERO,x,y+.653,2.352,{seg:12});p.b(.034,.045,.03,GIALLO,x,yb,2.415,0,.006);p.b(.026,.03,.075,GIALLO,x,yb+.006,2.38,0,.006);
      p.c(.006,.15,FERRO,x,yb-.08,2.352,{seg:8});p.c(.013,.008,FERRO,x,yb+.07,2.352,{seg:12});p.c(.014,.085,{c:0x7c4a26,r:.55,u:.4},x,yb-.165,2.352,{seg:10,rb:.011})}}).userData.lati=['deposito:sud'];

  /* 8 · scaffali: tre moduli zincati a bulloni, cinque ripiani; ogni ripiano è una mesh che si tocca e si accende da sola */
  {const g=zone('8'),L=2.93,D=.45,H=1.88,W=L/3,LIV=[.08,.5,.92,1.34,1.84],NOMI=['sinistro','centrale','destro'],V=(p,f)=>p.con(0,0,0,-PI/2,f);
    g.position.set(4.687,0,-.605);g.rotation.y=Math.atan2(.313,.95);
    const p=pezzi();V(p,p=>{for(let u=0;u<3;u++)p.con(-L/2+(u+.5)*W,0,0,0,p=>{const a=(W-.01)/2,b=D/2;
      [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([i,k])=>{p.b(.036,H,.004,ZINCO,i*(a-.018),0,k*(b-.002));p.b(.004,H,.036,ZINCO,i*(a-.002),0,k*(b-.018));
        for(let n=0;n<11;n++)p.b(.007,.014,.0012,{c:0x3b3d3f,r:.9,u:0},i*(a-.018),.1+n*.17,k*(b+.0002))});
      LIV.forEach(y=>{p.b(W-.03,.004,D-.012,ZINCO,0,y+.0085,0);[-1,1].forEach(k=>{p.b(W-.02,.036,.004,ZINCO,0,y-.0235,k*(b-.006));p.b(W-.05,.004,.016,ZINCO,0,y-.0235,k*(b-.014))})})})});chiudi(p,g);
    const fila=(n,f,m=.06)=>{for(let i=0;i<n;i++)f(-W/2+m+(i+.5)*(W-2*m)/n,i)},gz=()=>(q()-.5)*.03,
      ENG=[0xc9b9a2,0x8a5a43,0xd8d4c9,0xb48b7a,0x9eaa8c,0xe6e0d2,0x6e7b8c],col=(c,r=.45)=>({c,r,u:.25,p:.2}),
      barattoli=(n,file,tappo)=>p=>{for(let r=0;r<file;r++)fila(n,(x,i)=>barattolo(p,.04,x+(q()-.5)*.012,0,-.05+(file-1-r)*.13+gz(),col(ENG[(i+r*3+n)%7]),tappo?col(0x4d86bd):col([0x2c2c2e,0xe8e4da,0x2c2c2e][(i+r)%3])))},
      vasche=(n,C)=>p=>fila(n,(x,i)=>vasca(p,.2-n*.004,.14,.27,x,0,.03,BIANCO,col(C[i%C.length]),(q()-.5)*.08));
    const CONT=[[
        p=>fila(3,(x,i)=>secchio(p,.13,x,0,gz(),BIANCO,{coperchio:i===1?col(0xb9c4c8):BIANCO,ry:(q()-.5)*.8,etich:ETICH})),
        p=>fila(3,(x,i)=>{p.t([[0,0],[.085,0],[.088,.012],[.06,.03],[.03,.045],[.03,.092],[0,.092]],NERO,x,0,0,1,{seg:22});p.t([[0,0],[.125,0],[.14,.006],[.14,.022],[.136,.026],[.1,.026],[.098,.0245],[.07,.0245],[.068,.026],[0,.026]],{c:0x8d9194,r:.4,m:.45,u:.5,p:.3},x,.092,0,1,{seg:30})}),
        barattoli(7,2,false),
        vasche(3,[0xc94636,0x3c80c0,0xdcb540]),
        p=>{fila(6,(x,i)=>{p.t(BOMB,col([0x27272a,0xd6d6d4,0xb23529][i%3],.3),x,0,.02+gz(),.034,{seg:14});p.t([[1.01,1.2],[1.01,4]],col([0xe0ddd5,0x5b7fa6,0xeceae4][i%3]),x,0,.02,.034,{seg:14})})}],[
        vasche(3,[0x4f9a5a,0xd8d2c4,0x7a95c9]),vasche(4,[0x4f9a5a,0xb23b2e,0x3c80c0,0xd8d2c4]),
        barattoli(8,2,true),
        p=>{for(let i=0;i<6;i++)barattolo(p,.04,-W/2+.1+i*.095,0,.06+gz(),col(ENG[(i*2+1)%7]),col(0x4d86bd));p.con(.3,0,-.02,.08,p=>{p.b(.25,.18,.25,CART,0,0,0);p.b(.252,.002,.045,{c:0xc7a878,r:.35,u:.1},0,.18,0);p.b(.1,.06,.002,ETICH,.03,.07,.126)})},
        p=>{p.con(-.13,0,0,.05,p=>{const w=.4,h=.24,d=.34,t=.01;p.b(w,t,d,NERO,0,0,0);[-1,1].forEach(i=>{for(let k=0;k<4;k++){p.b(w,h*.17,t,NERO,0,h*(.04+k*.25),i*(d/2-t/2));p.b(t,h*.17,d,NERO,i*(w/2-t/2),h*(.04+k*.25),0)}
            for(let k=0;k<=6;k++)p.b(.012,h*.95,t,NERO,-w/2+.006+k*(w-.012)/6,0,i*(d/2-t/2));for(let k=0;k<=3;k++)p.b(t,h*.95,.012,NERO,i*(w/2-t/2),0,-d/2+.006+k*(d-.012)/3)});p.s(.34,.2,.28,CARTA,0,.02,0,{seme:41,ammacca:.35})})}],[
        p=>[[.25,.24],[.3,.3],[.27,.26]].forEach(([w,h],i)=>stampo(p,w,h,.32,-W/2+.06+(i+.5)*(W-.12)/3,0,0,{ry:(q()-.5)*.12,piano:i===1})),
        p=>fila(3,(x,i)=>busta(p,.26,.33,.3,x,0,0,[CARTA,{c:0xd9d2c0,r:.75,u:.4,p:.15},CARTA][i],(q()-.5)*.3)),
        p=>{fila(5,(x,i)=>{p.t(LATTA,{c:0xb3b5b4,r:.35,m:.6,u:.4,p:.4},x*.86-.05,0,(i%2)*.12-.04,.066,{seg:20});p.t([[.99,.35],[.99,1.5]],col([0xe2ded2,0x476f94,0xd2c9b2,0xa04436,0xe2ded2][i],.6),x*.86-.05,0,(i%2)*.12-.04,.066,{seg:20})});p.b(.13,.17,.14,SPUGNA,.385,0,.08,[.2],.02)},
        p=>{const x=-.02;p.b(.75,.012,.4,NERO,x,0,0,0,.004);[-1,1].forEach(k=>{p.b(.75,.055,.01,NERO,x,0,k*.195,0,.003);p.b(.01,.055,.4,NERO,x+k*.37,0,0,0,.003)});for(let i=0;i<10;i++)p.b(.13,.06,.17,{...SPUGNA,c:[0xe3c235,0xdcb62c,0xe8cf5a][i%3]},x-.29+(i%5)*.145,.014+(q()*.006),(i<5?-.095:.095),[(q()-.5)*.25],.014);for(let i=0;i<3;i++)p.b(.13,.055,.17,SPUGNA,x-.2+i*.17,.078,(i-1)*.06,[(q()-.5)*.9],.014)},
        p=>{busta(p,.2,.24,.18,-.3,0,0,CARTA,.1);busta(p,.2,.22,.16,.02,0,-.02,{c:0xcfd6d3,r:.45,u:.3},-.15);[[.2,.0,0xe9e7df],[.29,.05,0x3f6f9a],[.37,-.02,0xe9e7df]].forEach(([x,z,c])=>p.t([[0,0],[.034,0],[.036,.01],[.036,.15],[.014,.185],[.014,.2],[.018,.2],[.018,.225],[0,.225]],col(c,.35),x,0,z,1,{seg:14}))}]];
    const hm=new THREE.MeshBasicMaterial({visible:false});g.updateMatrixWorld(true);
    CONT.forEach((R,u)=>R.forEach((f,i)=>{const sl=ripiano('8',NOMI[u],i),zc=-L/2+(u+.5)*W,p=pezzi();p.con(0,LIV[i]+.0125,zc,-PI/2,f);sl.meshes.push(chiudi(p,g,true));
      const h=i<4?LIV[i+1]-LIV[i]:.35,hb=new THREE.Mesh(new THREE.BoxGeometry(D+.04,h-.03,W-.06),hm);hb.position.set(0,LIV[i]+h/2,zc);hb.userData.slot=sl;g.add(hb);
      tag(sl.title,g.localToWorld(new THREE.Vector3(-D/2-.02,LIV[i]+Math.min(h,.4)*.6,zc)).toArray(),'s',()=>selectSlot(sl),'8')}))}
}

/* binario bianco a C con la fessura scura sotto, appeso alla volta con un cavetto ogni 91 cm; faretti con braccetto curvo, portalampada a bicchiere, lampada
   a campana grigia con la ghiera bianca, filo ad anello. Una mesh per materiale (sospesi: spariscono guardando dall'alto). Il nome li tiene fuori dal
   calcolo della luce (tools/esporta_luce_sala.js) */
function binario({THREE,S,comune:{sospesi,mk,std}}){
  const V=(x,y,z)=>new THREE.Vector3(x,y,z),L={bianco:[],scuro:[],campana:[],vetro:[]},{y:Y,S:zS,N:zN,E:[xS,xN],O:xO}=BINARIO,UNO=V(1,1,1),
    metti=(k,g,m)=>{g=g.index?g.toNonIndexed():g;if(m)g.applyMatrix4(m);L[k].push(g)},
    asta=(k,a,b,r,n=8)=>{const d=b.clone().sub(a),l=d.length();metti(k,new THREE.CylinderGeometry(r,r,l,n),new THREE.Matrix4().compose(a.clone().addScaledVector(d,.5),new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()),UNO))},
    curva=(k,P,r,n,m)=>metti(k,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),n,r,m)),
    barra=(a,b)=>{const d=b.clone().sub(a),l=d.length(),m=new THREE.Matrix4().lookAt(V(0,0,0),d,V(0,1,0)).setPosition(a.clone().addScaledVector(d,.5)),q=(k,w,h,x,y)=>metti(k,new THREE.BoxGeometry(w,h,l).translate(x,y,0),m);
      q('bianco',.035,.01,0,.012);q('bianco',.008,.026,-.0135,-.004);q('bianco',.008,.026,.0135,-.004);q('scuro',.019,.004,0,.004)},
    volta=z=>2+Math.sqrt(2.77*2.77-z*z),cavetto=(x,z)=>{asta('scuro',V(x,Y+.02,z),V(x,volta(z),z),.002,4);asta('scuro',V(x,volta(z)-.02,z),V(x,volta(z)+.01,z),.013,8)},A=[V(xO,Y,zS),V(xS,Y,zS),V(xN,Y,zN),V(xO,Y,zN)];
  A.forEach((a,i)=>{barra(a,A[(i+1)%4]);metti('bianco',new THREE.BoxGeometry(.052,.04,.052).translate(a.x,a.y,a.z))});
  for(let k=0;k<9;k++){const x=-5.35+k*.91;cavetto(x,zS);cavetto(x+.05,zN)}for(const z of [-.75,.75]){cavetto(xS+(xN-xS)*(z-zS)/(zN-zS),z);cavetto(xO,z)}
  for(const [x,z,ax,az,,bx,bz] of FARETTI){const v=V(-Math.sin(az),-Math.cos(ax)*Math.cos(az),Math.sin(ax)).normalize(),C=V(x,QUOTA,z),m=new THREE.Matrix4().compose(C,new THREE.Quaternion().setFromUnitVectors(V(0,-1,0),v),UNO),
      giro=(k,P)=>metti(k,new THREE.LatheGeometry(P.map(p=>new THREE.Vector2(...p)),20),m),corto=bx>xS||bx===xO,su=k=>V(bx,Y-k,bz),l=V(v.x,0,v.z).normalize(),w=V(-l.z,0,l.x),lato=C.clone().addScaledVector(w,.037),
      fondo=C.clone().addScaledVector(v,-.068),da=(p,a,b=0)=>p.clone().addScaledVector(w,a).add(V(0,b,0));
    metti('bianco',new THREE.BoxGeometry(corto?.032:.1,.024,corto?.1:.032).translate(bx,Y-.024,bz));asta('bianco',su(.03),su(.05),.011,12);
    curva('bianco',[su(.045),su(.08),da(su(.105),.03),da(lato,.04,.035),da(lato,.026,.004),lato],.0062,18,7);
    giro('bianco',[[.026,-.004],[.03,0],[.0335,.01],[.0335,.062],[.03,.068],[0,.07]]);giro('scuro',[[.0345,-.006],[.0345,.002],[.031,.002]]);
    giro('campana',[[.0605,-.088],[.056,-.076],[.045,-.055],[.034,-.034],[.0275,-.018],[.026,-.004]]);giro('bianco',[[.0475,-.09],[.0475,-.097],[.064,-.097],[.0665,-.092],[.0665,-.083],[.06,-.081]]);
    curva('scuro',[fondo,da(fondo.clone().addScaledVector(v,-.035),-.01),da(fondo.clone().addScaledVector(v,-.05),.03,.012),da(fondo,.06,.02),da(su(.085),.012),su(.05)],.0021,20,5);
    metti('vetro',new THREE.CircleGeometry(.048,20).rotateX(Math.PI/2).translate(0,-.0925,0),m)}
  const MA={bianco:mk('rail'),scuro:mk('dark'),campana:std({color:0x9a968f,roughness:.42}),vetro:std({color:0xfff3c4,emissive:0x6a5a20})};
  for(const k in L){const me=new THREE.Mesh(mergeGeometries(L[k]),MA[k]);me.name='faretti';S.add(me);sospesi.push(me)}}
/* sgabelli alti neri e verdi (giro 126): x, z, rotazione. Ai tavoli da lavoro: nella foto erano in fondo, ma con la sala sgomberata per la serata */
const SGABELLI={sgabello_alto_nero:[[-.45,-.95,.5],[2.45,-.92,2.4]],sgabello_alto_verde:[[-1.95,.88,.3],[1.25,.98,3.6]]};
/* UV in metri per i box di legno, con la venatura (v della texture) lungo il lato più lungo, come nelle tavole vere.
   Le geometrie dello scan le hanno già in metri */
function uvLegno(o){const g=o.geometry,p=g.parameters;if(g.type!=='BoxGeometry'||!p)return;
  const d=[p.width,p.height,p.depth],l=d.indexOf(Math.max(...d)),q=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv,s=(o.id*.37)%1;
  for(let i=0;i<q.count;i++){const c=[q.getX(i),q.getY(i),q.getZ(i)],k=[n.getX(i),n.getY(i),n.getZ(i)].findIndex(x=>Math.abs(x)>.5),a=[0,1,2].filter(x=>x!==k);
    const v=a.includes(l)?l:a[1],u=a.find(x=>x!==v);uv.setXY(i,c[u]+s,c[v]+s)}}
