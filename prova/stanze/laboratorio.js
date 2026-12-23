/* Laboratorio realistico. Due usi:
   - nella mappa nuova (giro 111, vestiLaboratorio in fondo): muri, volta, oggetti, misure e schede restano quelli di stanze/laboratorio.js
     (tieni); qui cambiano solo i materiali e la luce, regolati guardando le foto di Francesco (solo come riferimento, non sono nel progetto);
   - nella prova da sola: base di lavoro del giro 32, con lo scan come segnaposto.
   Geometria: scan ../lab.json (muri con i vani delle porte già tagliati, pavimento, arredi come segnaposto) e volta con le misure di stanze/laboratorio.js.
   Coordinate: x da −6,0 (ovest, P4) a +4,37…+6,02 (parete est obliqua), z da −2,5 (sud, P3 dal patio) a 2,5 (nord). */
/* parete est obliqua: da (4,37; −2,5) a (6,02; 2,5); normale verso l'esterno e distanza dall'origine */
const EST=(()=>{const dx=1.65,dz=5,l=Math.hypot(dx,dz),n=[dz/l,0,-dx/l];return{n,d:n[0]*4.37+n[2]*-2.5,x:z=>4.37+(z+2.5)/5*1.65}})();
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

/* faretti del binario (stanze/laboratorio.js, struttura): x, z e direzione della luce; la lente sta a 3,49 m.
   Gli stessi numeri in tools/cuoci_volume_sala.py */
const FARETTI=[[4.6,-1,0,-.7],[4.6,.7,0,-.7],[-2,2,.7,0],[1.5,-2,-.7,0],[-5.7,.8,0,.7]];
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
const {SERA,illumina}=luceFaretti({file:'lab_luce_volume.png',griglia:{origine:[-5.9,.1,-2.4],passo:.2,n:[60,24,25]},faretti:FARETTI,quota:3.49});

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
/* UV in metri per i box di legno, con la venatura (v della texture) lungo il lato più lungo, come nelle tavole vere.
   Le geometrie dello scan le hanno già in metri */
function uvLegno(o){const g=o.geometry,p=g.parameters;if(g.type!=='BoxGeometry'||!p)return;
  const d=[p.width,p.height,p.depth],l=d.indexOf(Math.max(...d)),q=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv,s=(o.id*.37)%1;
  for(let i=0;i<q.count;i++){const c=[q.getX(i),q.getY(i),q.getZ(i)],k=[n.getX(i),n.getY(i),n.getZ(i)].findIndex(x=>Math.abs(x)>.5),a=[0,1,2].filter(x=>x!==k);
    const v=a.includes(l)?l:a[1],u=a.find(x=>x!==v);uv.setXY(i,c[u]+s,c[v]+s)}}
