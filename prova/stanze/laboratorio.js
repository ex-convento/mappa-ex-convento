/* Laboratorio realistico. Due usi:
   - nella mappa nuova (giro 111, vestiLaboratorio in fondo): muri, volta, oggetti, misure e schede restano quelli di stanze/laboratorio.js
     (tieni); qui cambiano solo i materiali e la luce, regolati guardando le foto di Francesco (solo come riferimento, non sono nel progetto);
   - nella prova da sola: base di lavoro del giro 32, con lo scan come segnaposto.
   Geometria: scan ../lab.json (muri con i vani delle porte già tagliati, pavimento, arredi come segnaposto) e volta con le misure di stanze/laboratorio.js.
   Coordinate: x da −6,0 (ovest, P4) a +4,37…+6,02 (parete est obliqua), z da −2,5 (sud, P3 dal patio) a 2,5 (nord). */
/* parete est obliqua: da (4,37; −2,5) a (6,02; 2,5); normale verso l'esterno e distanza dall'origine */
const EST=(()=>{const dx=1.65,dz=5,l=Math.hypot(dx,dz),n=[dz/l,0,-dx/l];return{n,d:n[0]*4.37+n[2]*-2.5,x:z=>4.37+(z+2.5)/5*1.65}})();
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
/* laboratorio_luce.js: dove stanno muri, pavimento e tavoli nella mappa di luce; arredi: le cose di lavoro; specchio: il riflesso della sala. Tutti insieme e con la stessa versione (?v=) di questo file */
const [LUCE,{uvLuce},{default:arredi},{default:specchio}]=await Promise.all(['laboratorio_luce','carte_luce','laboratorio_arredi','specchio'].map(f=>import(`./${f}.js`+new URL(import.meta.url).search)));
export default {
  id:'laboratorio',soloLuci:['sole'],titolo:'Laboratorio',
  nota:'Prova dello stile realistico: Laboratorio, base di lavoro. Materiali e luce veri sono nella mappa nuova.',
  tieni:['geo','struttura','oggetti'],
  scan:{file:'../lab.json',muro:'intonaco',pavimento:'lastre',mobili:'mobili'},
  luce:{cielo:false,emisfero:1.7,ambiente:.7,esposizione:1.15},
  /* nella mappa i muri del Laboratorio si dissolvono con le regole dello scan: lo spaccato per lati serve solo alla prova */
  lati:new URL(location.href).pathname.includes('/prova/')?[{id:'ovest',asse:'x',piano:-6.05,s:-1},{id:'est',n:EST.n,d:EST.d+.05},{id:'sud',asse:'z',piano:-2.55,s:-1},{id:'nord',asse:'z',piano:2.55,s:1},
    {id:'volta',n:[0,1,0],d:3.25,banda:[-.4,2]}]:[],
  /* nella mappa si parte dal lato del patio (giro 118): il muro in comune con il Deposito resta chiuso in fondo finché non si va di là, come fa il Deposito */
  insieme:[[9,10.5,-11.5],[0,1,.3]],
  /* un solo scaffale, nell'angolo tra la parete sud e quella est (giro 132): la mappa vecchia ne tiene tre lungo la parete est */
  /* posti del 24/12/2026 (giro 144) */
  etichette:{'8':[[3.79,2.2,-2.24]],'9':[[.22,1.5,1.98]],'10':[[-2.45,1.25,1.9]],'14':[[-1.95,1.25,.05],[-.41,1.25,.03],[1.15,1.25,.02],[2.78,1.25,0]],'15':[[1.93,2.15,2.2]]},direzioneZoom:{'8':[0,0,1],'15':[0,0,-1]},
  viste:{insieme:{p:[8.5,10,11.5],t:[0,1,0],etichetta:'3D'},alto:{p:[0,30,.01],t:[0,0,0],etichetta:"Dall'alto"},
    occhio:{p:[-3.27,1.55,-2.0],t:[2,1.3,1],etichetta:'Dentro',interna:true}},
  costruisci
};

function costruisci(M){
if(window.GIOCO)M.S.userData.gioco={fermi:[[2.052,.768,0],[-2.728,.768,.05],[3.293,1.616,-2.011],[-4.247,2.087,-2.42],[4.242,1.01,-2.185]],interi:[[4.24,1.39,-2.11]]};   /* gioco della gatta (gatta/riconosci.js): sedili di vimini, gambe del pupazzo, telecamera, flacone di colla; il barattolo di colore è di plastica */
if(M.mappa)return vestiLaboratorio(M);
const {MAT,volta,lato}=M;
/* volta a botte ribassata lungo x: imposta 3,19 m, chiave 4,77 m (raggio 2,77 con centro a y = 2) */
lato(volta({x0:-6,x1:EST.x,W:2.5,y:z=>2+Math.sqrt(2.77*2.77-z*z),mat:MAT.intonaco,nz:28,nx:36}),'volta');
}

/* binario (giro 126, misurato sulla foto del 23/12/2026): quota, z dei due lati lunghi, x degli spigoli a est (sud, nord) e a ovest */
const BINARIO={y:3.35,S:-1.57,N:1.52,E:[3.40,3.81],O:-5.5};
/* faretti: x, z e quota dello snodo, direzione della luce (rotazione ax, az), forza; attacco sul binario (x, z). Sette si leggono nella foto, quello a
   ovest viene dalla scheda. I primi cinque numeri di ognuno e QUOTA li legge da qui anche tools/luce_sala.js */
const QUOTA=3.166,FARETTI=[[-1.85,-1.52,.24,.15,.5,-1.82,-1.57],[.59,-1.52,.12,.07,.5,.62,-1.57],[2.14,-1.52,.13,.08,.5,2.17,-1.57],[-3.75,1.47,-.43,.37,.5,-3.71,1.52],
  [-1.61,1.58,.15,-.04,.5,-1.62,1.52],[.70,1.58,.13,.03,.5,.71,1.52],[3.42,-.96,.13,.37,.5,3.48,-.98],[-5.44,.78,-.12,-.42,.5,-5.5,.8]];
/* come si comporta ogni materiale di mk() con la vernice degli attrezzi: usura (chiazze, colature), polvere sulle facce in alto, buccia
   (rilievo finissimo). Colore, ruvidezza e metallo restano quelli scritti nella stanza */
const VERNICI={metal:{usura:.5,buccia:0},steel:{usura:.35,polvere:.4,buccia:0},chrome:{usura:.2,polvere:.3,buccia:0},can:{usura:.5,buccia:0},grey:{usura:.5,buccia:0},
  white:{usura:.25,polvere:.4,buccia:.5},rail:{usura:.1,polvere:.6,buccia:.3},blue:{usura:.8},dblue:{usura:.8},cream:{usura:.9},wheel:{usura:.7},
  plaster:{usura:.35,polvere:.2,buccia:4},sponge:{usura:.3,polvere:0,buccia:8},bag:{usura:.5,polvere:.5,buccia:5},card:{usura:.4,polvere:.5,buccia:2}},
  VERNICE={usura:.3,polvere:.5,buccia:.5};
/* i legni: quanto si vede la venatura (1 = pino al naturale; meno per il legno dipinto e il multistrato) */
const LEGNI={pine:.7,wwood:.3,ply:.55,plyb:.6,frame:.5,wood:.5};

function vestiLaboratorio(M){
const {S,TSL:T,luceFaretti,piastrelle,verniciato,polvere,pietra,texture,allOra,sporca}=M;
/* luce del giorno cotta e faretti della sera: luceFaretti (prova/attrezzi.js) */
const {SERA,CHIARO,illumina,cotta}=luceFaretti({file:'lab_luce_volume.webp',chiusa:true,passo:.07,curva:{giorno:[2.3,.65,.06],sera:[.6,.45],metallo:.6},griglia:{origine:[-5.9,.1,-2.4],passo:.1,n:[119,47,49]},faretti:FARETTI.map(f=>f.slice(0,5)),quota:QUOTA});

/* ---------- materiali ---------- */
const N=T.mx_noise_float,P=T.positionWorld,C0=T.materialColor;
/* muri a calce con il rilievo dell'intonaco a rullo (ambientCG). Dalle foto di Francesco (22/12/2026), nei punti veri: l'intonaco caduto tra i
   morsetti e P1, che lascia vedere tufo e malta grigia, quello sopra P2 e nell'angolo della spianatrice; l'umidità a chiazze in fondo alla parete
   sud e sopra gli scaffali. [x, y, mezza larghezza, mezza altezza] in metri */
const CADUTO_N=[[-1.80,1.80,.33,.50],[-2.42,1.04,.52,.60],[-1.50,.68,.44,.20],[3.22,3.07,.42,.09],[5.62,1.75,.22,.52],[5.25,1.18,.36,.22]],UMIDO_S=[[3.45,1.30,.95,.80],[3.95,2.55,.40,.45]],UMIDO_E=[[-.3,2.35,1.5,.42],[.45,.52,.16,.14],[1.72,.36,.26,.24]],
  /* piede della parete est (giro 200): z, y, mezza larghezza, mezza altezza */
  CADUTO_E=[[1.35,.17,.42,.11],[.72,.15,.26,.09],[.28,.25,.12,.10],[.05,.12,.16,.06]];
const muroC=(()=>{const n=N(P.mul(.7)).add(N(P.mul(2.3)).mul(.45)).toVar(),n2=N(P.mul(5)).mul(.75).add(N(P.mul(16)).mul(.45)).add(N(P.mul(47)).mul(.22)).add(n.mul(.3)).toVar(),
    macchie=(q,L)=>L.map(([x,y,a,b])=>q.sub(T.vec2(x,y)).div(T.vec2(a,b)).length()).reduce((a,b)=>T.min(a,b)),
    /* solo sulla faccia interna della parete giusta */
    nord=T.step(2.2,P.z),sud=T.step(P.z,-2.2),est=T.step(4.2,P.x).mul(nord.oneMinus()).mul(sud.oneMinus()),
    k=T.float(1).sub(T.mix(macchie(P.xy,CADUTO_N),macchie(P.zy,CADUTO_E),est)).add(n2.mul(.7)).toVar(),caduto=T.smoothstep(0,.012,k).mul(nord.add(est)),orlo=T.smoothstep(.05,.01,k).mul(caduto),
    umido=T.smoothstep(1.15,.2,macchie(P.xy,UMIDO_S).sub(n2.mul(.5))).mul(sud).add(T.smoothstep(1.15,.2,macchie(P.zy,UMIDO_E).sub(n2.mul(.5))).mul(est)),
    piede=T.smoothstep(.55,0,P.y.add(n.mul(.12))),
    bianco=C0.rgb.mul(T.mix(T.vec3(1.03,1.015,.99),T.vec3(.95,.95,.95),T.smoothstep(-.5,.6,n))).mul(T.mix(T.vec3(1),T.vec3(.86,.83,.78),piede)).mul(T.mix(T.vec3(1),T.vec3(.66,.63,.57),umido.mul(T.smoothstep(-.35,.45,n2)))),
    /* sotto l'intonaco (foto da vicino, giro 161): rasante grigio chiaro e grigio verde in alto, malta di sabbia dove è caduto di più; ogni strato finisce con un bordo netto */
    strato=N(P.mul(1.9).add(7)).add(n2.mul(.34)).add(k.mul(.35)).toVar(),grana=N(P.mul(210)).mul(.09).add(1),
    sotto=T.mix(T.mix(T.vec3(.50,.49,.455),T.vec3(.40,.385,.32),T.smoothstep(-.02,.0,strato)),T.vec3(.56,.455,.30),T.smoothstep(.2,.215,strato)).mul(T.smoothstep(.0,.03,strato.sub(.2).abs()).mul(.2).add(.8)).mul(grana);
  /* da vicino (giro 135, foto): crepe sottili come capelli e schizzi d'argilla, fitti dietro ai torni e radi altrove */
  const cr=N(P.mul(.75).add(n2.mul(.05))),crepa=T.smoothstep(T.fwidth(cr).mul(1.1).add(.0016),0,cr.abs()).mul(T.smoothstep(.15,.5,N(P.mul(.5).add(31)))).mul(.30),
    q=T.vec2(T.mix(P.x,P.z,T.step(.7,T.normalWorld.x.abs())),P.y),torni=T.smoothstep(-3.6,-4.6,P.x).mul(T.smoothstep(1.9,.9,P.y)),
    macchia=(f,sm,r,v)=>{const g=q.mul(f).add(sm),c=g.floor(),h=T.hash(c.x.add(c.y.mul(157)).add(3000+sm)).toVar(),o=T.vec2(h.mul(91.7).fract(),h.mul(37.3).fract()).mul(.6).add(.2),d=g.fract().sub(o).length().div(f);return T.smoothstep(r,r*.55,d.add(n2.mul(r*.25))).mul(T.step(h.mul(13.1).fract(),v))},
    schizzi=macchia(8,0,.0065,T.mix(T.float(.05),.55,torni)).max(macchia(21,40,.0026,T.mix(T.float(.05),.6,torni))).max(macchia(3.1,80,.017,torni.mul(.55))),colore=T.mix(bianco.mul(T.vec3(1).sub(T.vec3(.55,.6,.68).mul(crepa))),T.vec3(.23,.175,.12),schizzi.mul(.62));
  return T.vec4(T.mix(colore,sotto.mul(orlo.mul(-.28).add(1)),caduto),C0.a)})();
const intonaco=texture('lab_intonaco_nor.webp',{metri:1.6,srgb:false});
/* lo stesso rilievo letto due volte: il rullo e, tre volte più fitto, la grana che si vede da vicino */
const rilievoMuro=T.normalMap(T.texture(intonaco,T.uv().div(1.6)).rgb.mul(.62).add(T.texture(intonaco,T.uv().mul(1.9).add(.31)).rgb.mul(.38)),T.vec2(1.15));
const muro=m=>{Object.assign(m,{normalNode:rilievoMuro,colorNode:muroC})};
/* volta in tufo: la stessa pietra (Poly Haven) di patio e zona forni, nel grigio-oliva misurato sulle foto, con le chiazze chiare di vecchia calce */
const tufo=pietra('tufo',0xffffff);
const voltaC=(()=>{const n=N(P.mul(.9)).add(N(P.mul(3.1)).mul(.4)).toVar();return T.vec4(C0.rgb.mul(T.mix(T.vec3(.90,.89,.86),T.vec3(1.07,1.07,1.10),T.smoothstep(-.5,.7,n))).mul(T.mix(T.vec3(1),T.vec3(1.62,1.52,1.36),CHIARO)),C0.a)})();   /* di giorno la luce la schiarisce e la scalda (foto, giro 161) */
const volta=m=>{Object.assign(m,{map:tufo.map,normalMap:tufo.normalMap,roughnessMap:tufo.roughnessMap,colorNode:voltaC});m.color.setRGB(.60,.52,.34);m.normalScale.set(1.2,1.2)};
/* pavimento: piastrelle diritte dall'ingresso fino a dopo P3, in diagonale nel resto della sala (foto) */
const pav=piastrelle(T.step(P.x,-2.36));
/* argilla e gesso calpestati: velature chiare a terra attorno ai torni e alla zona gesso, polvere rada altrove (foto) */
{const c=pav.colorNode.rgb.toVar(),n=N(P.mul(1.9)).add(N(P.mul(7)).mul(.5)).add(N(P.mul(31)).mul(.25)).toVar(),vicino=(x,z,r)=>T.smoothstep(r,r*.3,P.xz.sub(T.vec2(x,z)).length()),dove=vicino(-4.7,.9,1.7).max(vicino(-1.2,1.9,1.4).mul(.9)).max(.10),
  v=T.smoothstep(.25,1.1,n).mul(dove).mul(.32).toVar();pav.colorNode=T.vec4(T.mix(c,T.vec3(.60,.56,.49),v),1);pav.roughnessNode=T.mix(pav.roughnessNode,T.float(.8),v.mul(1.6).min(1))}
/* piani dei tavoli: Carrara per quelli da lavoro, granito beige per la zona mista, granito nero e rosa per la zona gesso (ambientCG, foto);
   lucidi a chiazze dove si lavora */
const marmoR=T.float(.19).add(N(P.mul(3.2)).mul(.12)).add(N(P.mul(14)).mul(.05));
const marmo=(m,file,metri)=>{Object.assign(m,{map:texture(file,{metri}),roughnessNode:marmoR});m.color.set(0xffffff)};
/* legno: la venatura del pino (ambientCG) divisa per il suo colore medio, così ogni legno tiene il colore che aveva */
const MEDIA=T.vec3(.434,.171,.050);   /* colore medio di lab_pino.webp, lineare */
const pino=texture('lab_pino.webp',{metri:.9});
/* vena più netta, legno che ingrigisce a chiazze e si sporca d'argilla in basso; la stessa immagine fa anche il rilievo (giro 135) */
const pinoT=T.texture(pino).rgb.toVar(),venaK=T.materialReference('userData.vena','float'),venaL=pinoT.dot(T.vec3(.3,.59,.11)).toVar();
const legnoC=(()=>{const n=N(P.mul(2.3)).add(N(P.mul(11)).mul(.4)).toVar(),v=pinoT.div(MEDIA),l=venaL.div(.236),c=C0.rgb.mul(T.mix(T.vec3(1),v.mul(l.pow(.35)),venaK)),g=c.dot(T.vec3(.3,.59,.11)),
  sp=T.smoothstep(.45,.05,P.y.add(n.mul(.08))).mul(.34).add(T.smoothstep(.15,.95,n).mul(.30)).mul(venaK);return T.vec4(T.mix(c,T.mix(T.vec3(g.mul(.85)),T.vec3(.27,.235,.19),.5),sp),1)})();
const legnoR=T.bumpMap(venaL,T.float(.0035));
const legno=(m,k)=>{m.userData.vena=k;m.map=null;m.colorNode=legnoC;m.normalNode=legnoR;polvere(m)};

binario(M);
/* le cose lucide riflettono la sala (giro 161): muri, pavimento e volta, P3 sul patio, P4 sullo Studio, la finestra est, i tre fari a LED */
const SPECCHIO=specchio(M,{volta:[.13,.12,.075],fari:FARI,aperture:[['z',-2.5,0,2.07,-3.8,-2.74,1,.12],['x',-5.95,0,2.31,-1.42,-.13,.35,.8],['x',5.02,3.08,4.61,-.79,.26,1.5,.1]]}),lucente=m=>SPECCHIO.lucida(illumina(m));
/* i fari a LED la sera: schiariscono di bianco freddo il muro e la volta attorno (nessuna luce in più: un conto nei soli muri) */
const CHIARORE=T.Fn(()=>{const s=T.float(0).toVar();for(const f of FARI){const l=T.vec3(...f).sub(M.posStanza).toVar(),d2=l.dot(l).toVar();s.addAssign(T.normalWorldGeometry.dot(l.div(d2.sqrt())).max(0).mul(.5).add(.12).div(d2.mul(2.2).add(.035)).mul(.24))}
  return T.diffuseColor.rgb.mul(T.vec3(.86,.96,1.1)).mul(s.min(3)).mul(SPECCHIO.GIORNO.oneMinus())})();
const visti=new Set();
S.traverse(o=>{if(!o.isMesh)return;
  const L=[].concat(o.material);if(L.some(m=>LEGNI[m.name]))uvLegno(o);
  const cx=o.geometry.boundingSphere?.center.x??(o.geometry.computeBoundingSphere(),o.geometry.boundingSphere.center.x);
  L.forEach(m=>{if(visti.has(m)||!m.isMeshStandardNodeMaterial)return;visti.add(m);const k=m.name;
    if(k==='wall')muro(m);else if(k==='vault')volta(m);else if(k==='floor')Object.assign(m,pav);
    else if(k==='marble')marmo(m,'lab_marmo.webp',1.3);else if(k==='marbleG')marmo(m,o.userData.id==='table_other_rect_2'?'lab_granito_scuro.webp':'lab_granito.webp',1.15);
    else if(LEGNI[k]){if(k==='pine')m.color.set(0xb7946a);if(k==='wwood')m.color.set(0xd9ceb8);legno(m,LEGNI[k])}
    else if(!m.map&&!m.transparent)verniciato(m,VERNICI[k]||VERNICE);
    /^(wall|vault|floor|marble|marbleG)$/.test(k)?illumina(m):lucente(m)})});

const LED=arredi(M,lucente,EST);
for(const [nome,P] of Object.entries(SGABELLI))P.forEach(([x,z,ry])=>M.modello(nome,m=>{m.traverse(o=>{if(o.isMesh)lucente(o.material)});m.position.set(x,0,z);m.rotation.y=ry}));

/* i due muri di testa: lo scan aveva preso l'arco con sei lati, dritto in cima (Francesco, giro 121). Stesso muro, stessi vani, con la curva della volta
   (stanze/laboratorio.js). t = direzione lungo z, dal punto (x, z = 0) della faccia interna; il muro cresce di 10 cm verso fuori */
{const THREE=M.THREE,Y=z=>2+Math.sqrt(2.77*2.77-Math.min(2.5,Math.abs(z))**2)+.02,
  testa=(id,x,pendenza,fuori,...vani)=>{const me=S.children.find(o=>o.userData?.id===id);if(!me)return;
    const k=Math.hypot(1,pendenza),sh=new THREE.Shape();sh.moveTo(-2.55*k,-.1);sh.lineTo(2.55*k,-.1);for(let i=40;i>=0;i--){const z=-2.55+5.1*i/40;sh.lineTo(z*k,Y(z))}
    vani.forEach(([z0,z1,y0,y1])=>{const f=new THREE.Path();f.moveTo(z0*k,y0);f.lineTo(z0*k,y1);f.lineTo(z1*k,y1);f.lineTo(z1*k,y0);f.closePath();sh.holes.push(f)});
    const g=new THREE.ExtrudeGeometry(sh,{depth:.1,bevelEnabled:false});
    /* assi: lungo il muro, in alto, e verso l'interno per una terna destra */
    const u=new THREE.Vector3(pendenza/k,0,1/k),v=new THREE.Vector3(0,1,0),w=u.clone().cross(v);
    g.translate(0,0,w.x*fuori>0?0:-.1);g.applyMatrix4(new THREE.Matrix4().makeBasis(u,v,w).setPosition(x,0,0));
    g.clearGroups();g.addGroup(0,1/0,0);g.computeBoundingBox();me.geometry.dispose();me.geometry=g};
  testa('Wall_1',5.145,.3286,1,[-.79,.26,3.08,4.61]);
  /* la P4 ha la misura dello scan dello Studio: 1,28 × 2,31 m (giro 143). Sopra, la finestrella è un vano vero: si vede quella dello Studio (giro 144) */
  testa('Wall_2',-5.95,0,-1,[-1.42,-.13,0,2.31],[-1.24,-.27,3.58,4.55])}

/* mappa di luce (giro 134): muri, volta, pavimento e piani di marmo leggono la loro, punto per punto. Dopo arredi() e testa(): servono le forme finali */
{const [su,lucido]=cotta(LUCE.FILE,LUCE.APERTURE.map((a,i)=>({...a,c:[[.62,.50,.36],[1.75,1.95,2.2],[1.1,1.2,1.3]][i]}))),fatti=new Set(),inv=new M.THREE.Matrix4();S.updateMatrixWorld(true);inv.copy(S.matrixWorld).invert();const GRANDI=/^(wall|vault|floor|marble|marbleG)$/;
  S.traverse(o=>{if(!o.isMesh)return;const L=[].concat(o.material);if(!L.some(m=>GRANDI.test(m.name)))return;uvLuce(LUCE,o,M.THREE,inv);L.forEach(m=>{if(GRANDI.test(m.name)&&!fatti.has(m)){fatti.add(m);(/^(wall|vault)$/.test(m.name)?su:lucido)(m);if(/^marble/.test(m.name))SPECCHIO.lucida(m,true);if(m.name==='wall'||m.name==='vault')m.emissiveNode=m.emissiveNode.add(CHIARORE)}})})}

/* accensione con lo slider dell'ora, come le applique della zona forni: dalle 18 alle 7. Le lenti dei faretti si accendono, i vetri si spengono */
const lenti=new Set(),vetri=new Set();S.traverse(o=>{if(!o.isMesh)return;[].concat(o.material).forEach(m=>{const h=m.color?.getHex();if(h===0xfff3c4)lenti.add(m);if(h===0x33414c||h===0xd9c58a)vetri.add(m)})});
/* la finestra est dà sul vicolo: di giorno il vetro è chiaro come quello del Deposito. Con il blu scuro della mappa disegnata sembrava murata (giro 121) */
const est=[...vetri].filter(m=>m.color.getHex()===0x33414c);est.forEach(m=>{m.emissive.setHex(0xc9dcee);vetri.delete(m)});
allOra(h=>{const on=h>=18||h<7;SERA.value=on?LAMPADE:LAMPADE*.6;lenti.forEach(m=>{m.emissiveIntensity=on?9:6});LED.emissiveIntensity=on?6:0;   /* accesi anche di giorno, come nello Studio: ombre e lampi sul pavimento vengono da qui (giro 150) */
  /* i vetri disegnati hanno un chiarore loro (il cielo dietro): segue la luce di fuori */
  const g=Math.max(0,Math.min(1,(h-6)/2,(20-h)/2));est.forEach(m=>{m.emissiveIntensity=.02+1.1*g});CHIARO.value=g;SPECCHIO.ora(on?0:g);vetri.forEach(m=>{m.emissiveIntensity=.04+.96*g});sporca()});
}
/* i fari a LED a muro (laboratorio_muri.js): dove sta la lente */
const FARI=[[-1.39,2.10,2.34],[.03,2.40,2.34],[-.86,2.49,-2.34]];
const LAMPADE=2.3;
/* binario bianco a C con la fessura scura sotto, appeso alla volta con un cavetto ogni 91 cm; faretti con braccetto curvo, portalampada a bicchiere, lampada
   a campana grigia con la ghiera bianca, filo ad anello. Una mesh per materiale (sospesi: spariscono guardando dall'alto). Il nome li tiene fuori dal
   calcolo della luce (tools/luce_sala.js) */
function binario({THREE,S,comune:{sospesi,mk,std}}){
  const V=(x,y,z)=>new THREE.Vector3(x,y,z),L={bianco:[],scuro:[],campana:[],vetro:[]},{y:Y,S:zS,N:zN,E:[xS,xN],O:xO}=BINARIO,UNO=V(1,1,1),
    metti=(k,g,m)=>{g=g.index?g.toNonIndexed():g;if(m)g.applyMatrix4(m);L[k].push(g)},
    asta=(k,a,b,r,n=8)=>{const d=b.clone().sub(a),l=d.length();metti(k,new THREE.CylinderGeometry(r,r,l,n),new THREE.Matrix4().compose(a.clone().addScaledVector(d,.5),new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()),UNO))},
    curva=(k,P,r,n,m)=>metti(k,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),n,r,m)),
    barra=(a,b)=>{const d=b.clone().sub(a),l=d.length(),m=new THREE.Matrix4().lookAt(V(0,0,0),d,V(0,1,0)).setPosition(a.clone().addScaledVector(d,.5)),q=(k,w,h,x,y)=>metti(k,new THREE.BoxGeometry(w,h,l).translate(x,y,0),m);
      q('bianco',.035,.01,0,.012);q('bianco',.008,.026,-.0135,-.004);q('bianco',.008,.026,.0135,-.004);q('scuro',.019,.004,0,.004)},
    volta=z=>2+Math.sqrt(2.77*2.77-z*z),cavetto=(x,z)=>{asta('campana',V(x,Y+.02,z),V(x,volta(z),z),.002,4);asta('campana',V(x,volta(z)-.02,z),V(x,volta(z)+.01,z),.013,8)}   /* grigi: neri, da lontano erano file di puntini sulla volta (giro 170) */,A=[V(xO,Y,zS),V(xS,Y,zS),V(xN,Y,zN),V(xO,Y,zN)];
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
/* i due neri ora stanno al bancone dello Studio (prova/stanze/studio_arredi.js) */
const SGABELLI={sgabello_alto_verde:[[-1.14,-1.42,2.9],[.05,-1.4,3.4]]};
/* UV in metri per i box di legno, con la venatura (v della texture) lungo il lato più lungo, come nelle tavole vere.
   Le geometrie dello scan le hanno già in metri */
function uvLegno(o){const g=o.geometry,p=g.parameters;if(g.type!=='BoxGeometry'||!p)return;
  const d=[p.width,p.height,p.depth],l=d.indexOf(Math.max(...d)),q=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv,s=(o.id*.37)%1;
  for(let i=0;i<q.count;i++){const c=[q.getX(i),q.getY(i),q.getZ(i)],k=[n.getX(i),n.getY(i),n.getZ(i)].findIndex(x=>Math.abs(x)>.5),a=[0,1,2].filter(x=>x!==k);
    const v=a.includes(l)?l:a[1],u=a.find(x=>x!==v);uv.setXY(i,c[u]+s,c[v]+s)}}
