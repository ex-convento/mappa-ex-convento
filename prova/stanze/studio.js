/* Studio realistico (giro 143): muri, archi, volta a padiglione con la lunetta della finestra, cornice, lampade e luce. Gli arredi sono in studio_arredi.js.
   Misure dallo scan di Francesco (3D Model Anything, 24 dicembre 2026) nelle sue coordinate: x da −2,29 (arco verso il Laboratorio, P4) a 2,61 (porta verso la sala
   accanto), z da −1,80 (nicchia grande) a 2,27 (nicchia del frigo). Nella mappa la stanza è girata di 180° (stanze/studio.js), quindi x cresce verso ovest e z verso sud.
   Colori e materiali dalle foto, solo come riferimento. Specifiche e stime: docs/stanze/studio.md */
const LUCE=await import('./studio_luce.js'+new URL(import.meta.url).search),{uvLuce}=await import('./carte_luce.js'+new URL(import.meta.url).search);
/* ?blender=1 (giro 155, prova): luce di tutta la stanza, oggetti e volta compresi, calcolata con Blender (tools/luce_blender.js e .py). studio_blender.bin dice a ogni vertice dove leggere
   la sua luce: numero di pezzi, vertici di ogni pezzo (uint32), poi tre uint16 per vertice; studio_blender.webp ha le solite tre fasce. ?blender=esporta: solo l'elenco dei pezzi per lo strumento */
const BLENDER=new URLSearchParams(location.search).get('blender'),
  PUNTI=BLENDER==='1'?await fetch(new URL('../texture/studio_blender.bin'+new URL(import.meta.url).search,import.meta.url)).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null):null;
const arredi=(await import('./studio_arredi.js'+new URL(import.meta.url).search)).default;
const {XW,XE,ZN,ZS,IMP,quota,luna,distL,ZL}=LUCE;   /* misure e volta: le stesse del calcolo della luce */
/* quattro applique a 2,88 m, accese nelle foto: ognuna getta luce in su e in giù. x, z, direzione, forza. Le legge da qui anche tools/luce_sala.js */
export const FARETTI=[[2.47,-1.4,0,.3,1],[2.47,1.88,0,.3,1],[-2.15,1.8,0,-.3,1],[-2.15,-1.42,0,-.3,1],[2.47,-1.4,3.1416,-.35,.8],[2.47,1.88,3.1416,-.35,.8],[-2.15,1.8,3.1416,.35,.8],[-2.15,-1.42,3.1416,.35,.8]];
export default {
  id:'studio',soloLuci:[],titolo:'Studio',nota:'Studio, dallo scan di Francesco.',
  luce:{cielo:false,emisfero:1.7,ambiente:.7,esposizione:1.15},
  lati:[{id:'lab',asse:'x',piano:-3.0,s:-1,confine:true},{id:'ovest',asse:'x',piano:2.75,s:1},{id:'nord',asse:'z',piano:-2.0,s:-1},{id:'sud',asse:'z',piano:2.4,s:1},{id:'volta',n:[0,1,0],d:IMP+.05,banda:[-.2,2.5]}],
  viste:{insieme:{p:[-.2,9,8.6],t:[.1,.7,.2],etichetta:'3D'},alto:{p:[.16,17,.24],t:[.16,0,.23],etichetta:"Dall'alto"},occhio:{p:[1.75,1.6,-1.0],t:[-.7,1.2,1.3],etichetta:'Dentro',interna:true}},
  costruisci
};

function costruisci(M){
if(window.GIOCO)M.S.userData.gioco={fermi:[[1.76,1.257,1.22],[.291,.328,1.361],[-1.019,2.041,2.252],[-1.393,.944,1.469]]};   /* gioco della gatta (gatta/riconosci.js): manico del baule, falde delle scatole, pugnale, base del monitor */
const {THREE,S,TSL:T,lato,metti,uvMetri,texture,pietra,piastrelle,luceFaretti,allOra,sporca,pezzi}=M;
/* ---------- materiali ---------- */
const N=T.mx_noise_float,W=T.positionWorld,C0=T.materialColor;
/* il punto nelle coordinate della stanza: nella mappa è girata di 180° e spostata */
const L3=T.vec3(W.x.add(9.2).negate(),W.y,W.z.add(.52).negate());
/* muri a calce color crema; macchie di umido e intonaco scrostato in basso e dentro la nicchia grande (foto) */
const muroC=(()=>{const n=N(W.mul(.7)).add(N(W.mul(2.3)).mul(.45)).toVar(),n2=N(W.mul(5.5)).mul(.7).add(N(W.mul(17)).mul(.5)).toVar(),
    nicchia=T.step(L3.z,ZN-.03),sud=T.step(ZS-.02,L3.z),basso=T.smoothstep(1.5,.2,L3.y),
    fitto=n2.add(n.mul(.5)).sub(.86).add(nicchia.mul(T.smoothstep(2.6,1.0,L3.y)).mul(.33)).add(sud.mul(basso).mul(.42)),
    grana=N(W.mul(58)).add(N(W.mul(140)).mul(.7)).toVar(),caduto=T.smoothstep(-.02,.42,fitto.add(grana.mul(.24))).toVar(),orlo=T.smoothstep(.45,.05,fitto).mul(caduto),umido=T.smoothstep(.0,.8,n.add(basso.mul(.35)).add(nicchia.mul(.35))),
    bianco=C0.rgb.mul(T.mix(T.vec3(1.02,1.01,.99),T.vec3(.86,.83,.75),umido)),sotto=T.vec3(.52,.49,.42).mul(n2.mul(.22).add(grana.mul(.12)).add(1));
    /* la lunetta sopra la cornice è annerita come la volta, con qualche scaglia di calce */
    const nero=T.step(3.62,L3.y).mul(T.step(L3.x,-2.2)).mul(T.step(-2.32,L3.x)).mul(T.smoothstep(.5,.42,n2.add(n.mul(.4)))),muro=T.mix(bianco,sotto.mul(orlo.mul(-.2).add(1)),caduto.mul(.85));
  return T.vec4(T.mix(muro,T.vec3(.13,.115,.092).mul(n2.mul(.25).add(1)),nero),1)})();
const intonaco=texture('lab_intonaco_nor.webp',{metri:1.6,srgb:false}),
  rilievo=T.normalMap(T.texture(intonaco,T.uv().div(1.6)).rgb.mul(.62).add(T.texture(intonaco,T.uv().mul(1.9).add(.31)).rgb.mul(.38)),T.vec2(1.15));
const calce=(c,nodo=muroC)=>{const m=new THREE.MeshStandardNodeMaterial({color:c,roughness:.95,side:THREE.DoubleSide});m.colorNode=nodo;m.normalNode=rilievo;return m};
/* MUROV: lo stesso intonaco per sguinci e sottarchi, che non hanno una carta di luce e la prendono dal volume */
const MURO=calce(0xefe7d6),MUROV=calce(0xefe7d6),PIETRA=calce(0xbcae8c,T.vec4(C0.rgb.mul(N(W.mul(1.6)).mul(.12).add(N(W.mul(9)).mul(.07)).add(1)),1));
/* volta di conci annerita dal fumo, con la calce rimasta a scaglie: più chiara e scrostata verso la porta di ponente e sopra la nicchia grande, nera nella
   lunetta (foto). UV della volta: x lungo il muro, y metri d'arco dall'imposta */
const VOLTA=pietra('tufo',0xffffff);{const U=T.uv(),n=N(W.mul(1.1)).add(N(W.mul(3.4)).mul(.5)).toVar(),n2=N(W.mul(6)).mul(.6).add(N(W.mul(17)).mul(.6)).add(N(W.mul(46)).mul(.45)).toVar(),
    fila=U.y.div(.27).toVar(),r=fila.floor(),col=U.x.div(.52).add(r.mul(.5)).toVar(),id=T.hash(col.floor().add(r.mul(37)).add(500)).toVar(),
    fu=T.min(fila.fract(),fila.fract().oneMinus()).mul(.27).min(T.min(col.fract(),col.fract().oneMinus()).mul(.52)),giunto=T.smoothstep(.012,.003,fu).toVar(),
    zona=T.max(T.smoothstep(1.2,2.5,L3.x),T.smoothstep(-.7,-1.7,L3.z)).toVar(),bassa=T.smoothstep(1.0,.25,U.y).mul(zona).toVar(),
    cola=N(T.vec3(U.x.mul(7),U.y.mul(.9),r.mul(0))).toVar(),
    chiaro=T.saturate(zona.mul(.30).add(bassa.mul(.45)).add(n.mul(.32)).add(cola.mul(.22)).add(id.mul(.14)).add(.08)).toVar(),
    fumo=T.mix(T.vec3(.105,.092,.072),T.vec3(.60,.52,.40),chiaro).mul(n2.mul(.26).add(1)).mul(giunto.mul(zona.mul(.35).add(.18)).oneMinus()),
    scaglie=T.smoothstep(.0,.05,n2.mul(.8).add(n.mul(.45)).add(zona.mul(.34)).sub(.78));
  VOLTA.colorNode=T.vec4(T.mix(fumo,T.vec3(.72,.67,.56).mul(n2.mul(.08).add(1)),scaglie),1);VOLTA.normalScale.set(1.2,1.2);VOLTA.side=THREE.DoubleSide}
const PAV=new THREE.MeshStandardNodeMaterial();Object.assign(PAV,piastrelle(T.float(1)));
/* di che colore riflettono, per il calcolo della luce (tools/luce_sala.js) */
MURO.userData.riflette=MUROV.userData.riflette=[.74,.69,.58];PIETRA.userData.riflette=[.52,.42,.24];VOLTA.userData.riflette=[.26,.23,.18];PAV.userData.riflette=[.42,.34,.23];

/* ---------- muri: lastre con lo spessore vero, così gli archi hanno il loro sguincio ---------- */
const V2=(x,y)=>new THREE.Vector2(x,y),Sh=p=>new THREE.Shape(p.map(q=>V2(...q))),Pa=p=>new THREE.Path(p.map(q=>V2(...q)));
const rett=(a,b,y0,y1)=>[[a,y0],[b,y0],[b,y1],[a,y1]];
/* arco: mezza ellisse sopra l'imposta, fino a terra */
const arco=(c,a,imp,b,y0=0,n=32)=>[[c-a,y0],[c+a,y0],...Array.from({length:n+1},(_,i)=>{const t=Math.PI*i/n;return[c+a*Math.cos(t),imp+b*Math.sin(t)]})];
const estrudi=(sh,sp)=>new THREE.ExtrudeGeometry(sh,{depth:sp,bevelEnabled:false});
/* asse z: faccia su z0..z0+sp; asse x: l'ascissa del disegno diventa z, lo spessore va da x0 indietro (x0−sp) */
const due=(g,l,m)=>{const [f,s]=g.groups;uvMetri(g);[[f,m],[s,m===MURO?MUROV:m]].forEach(([q,mt])=>{const k=new THREE.BufferGeometry();for(const a in g.attributes){const A=g.attributes[a];k.setAttribute(a,new THREE.BufferAttribute(A.array.slice(q.start*A.itemSize,(q.start+q.count)*A.itemSize),A.itemSize))}lato(metti(S,k,mt),...[].concat(l))})},
  muroZ=(sh,z0,sp,l,m=MURO)=>due(estrudi(sh,sp).translate(0,0,z0),l,m),
  muroX=(sh,x0,sp,l,m=MURO)=>due(estrudi(sh,sp).rotateY(-Math.PI/2).translate(x0,0,0),l,m),
  /* blocco in pianta [[x,z],...] da y0 a y1 */
  blocco=(pts,y0,y1,l,m=MUROV)=>lato(metti(S,uvMetri(estrudi(Sh(pts.map(([x,z])=>[x,-z])),y1-y0).rotateX(-Math.PI/2).translate(0,y0,0)),m),...[].concat(l));
/* nord nella mappa: la nicchia grande ad arco, profonda 83 cm */
{const s=Sh(rett(XW-.25,XE+.5,0,IMP));s.holes.push(Pa(arco(.04,1.69,1.45,1.52)));muroZ(s,ZN-.83,.83,'nord');muroZ(Sh(rett(-1.75,1.83,0,3.05)),ZN-.93,.1,'nord')}
/* sud: la nicchia del frigo */
{const s=Sh(rett(XW-.25,XE+.5,0,IMP));s.holes.push(Pa(arco(-.02,.63,2.05,.68)));muroZ(s,ZS,.37,'sud');muroZ(Sh(rett(-.75,.71,0,2.85)),ZS+.37,.1,'sud')}
/* ovest: la porta verso la sala accanto e la nicchietta sopra il tavolo */
{const porta=rett(-.37,.87,0,2.2),a=Sh(rett(ZN,ZS,0,IMP)),b=Sh(rett(ZN,ZS,0,IMP));a.holes.push(Pa(porta),Pa(arco(-1.47,.16,1.1,.13,.99,14)));b.holes.push(Pa(porta));
  muroX(a,XE+.2,.2,'ovest');muroX(b,XE+.5,.3,'ovest')}
/* est: l'arco con le colonnine, il vano della P4 con le spalle svasate e, sopra la cornice, la lunetta con la finestra */
const ARC={c:.22,a:1.26,imp:2.2,b:.52},FIN=[-.25,.72,3.6,4.55];
{const cima=Array.from({length:49},(_,i)=>{const z=ZS-(ZS-ZN)*i/48;return[z,Math.max(IMP,luna(z))]}),s=Sh(rett(ZN,ZS,0,IMP));s.holes.push(Pa(arco(ARC.c,ARC.a,ARC.imp,ARC.b)));muroX(s,XW,.25,'lab');
  /* la parte sopra l'imposta va via con la volta: guardando dall'alto restava in piedi da sola, con la finestra (giro 144) */
  const su=Sh([[FIN[0],IMP],[ZN,IMP],...cima.reverse().filter(q=>q[1]>IMP),[ZS,IMP],[FIN[1],IMP],[FIN[1],FIN[3]],[FIN[0],FIN[3]]]);muroX(su,XW,.25,['volta','lab']);
  const b=-2.54,f=-2.77,l=-3.2,y=IMP;blocco([[b,ZN],[b,-1.05],[f,-.385],[l,-.40],[l,ZN]],0,y,'lab');blocco([[b,ZS],[b,1.49],[f,.86],[l,.90],[l,ZS]],0,y,'lab');blocco([[f,-.385],[f,.86],[l,.90],[l,-.40]],2.31,y,'lab')}
/* cornice dell'arco, sottarco e colonnine in pietra */
{const anello=(a,b,i,j)=>{const n=36,p=[];for(let k=0;k<=n;k++){const t=Math.PI*k/n;p.push([ARC.c+(ARC.a+a)*Math.cos(t),ARC.imp+(ARC.b+b)*Math.sin(t)])}for(let k=n;k>=0;k--){const t=Math.PI*k/n;p.push([ARC.c+(ARC.a+i)*Math.cos(t),ARC.imp+(ARC.b+j)*Math.sin(t)])}return Sh(p)};
  muroX(anello(.13,.12,-.02,-.02),XW+.05,.05,'lab',PIETRA);muroX(anello(.09,.08,-.02,-.02),XW+.085,.04,'lab',PIETRA);muroX(anello(.02,.02,-.035,-.03),XW+.04,.3,'lab',PIETRA);
  const prof=[[.105,0],[.115,.03],[.1,.08],[.1,1.9],[.118,1.915],[.118,1.94],[.1,1.955],[.1,1.99],[.125,2.03],[.125,2.06],[.145,2.1],[.16,2.16],[.16,2.2],[0,2.2]].map(p=>V2(...p));
  [ARC.c-ARC.a-.05,ARC.c+ARC.a+.05].forEach(z=>lato(metti(S,uvMetri(new THREE.LatheGeometry(prof,18).translate(XW-.02,0,z)),PIETRA),'lab'))}

/* ---------- volta a padiglione: quattro falde con lo stesso profilo, e la lunetta che entra dalla finestra ---------- */
{const ARCHI=[0];for(let i=1;i<=102;i++)ARCHI.push(ARCHI[i-1]+Math.hypot(.02,quota(i*.02)-quota(i*.02-.02)));const arcoDi=d=>ARCHI[Math.min(102,Math.round(d/.02))];
  const falda=(f,nu,nv,ov)=>{const p=[],ix=[],w=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=f(i/nu,j/nv);p.push(...q);const k={n:[q[0],q[2]-ZN],s:[q[0],ZS-q[2]],o:[q[2],XE-q[0]],e:[q[2],q[0]-XW],l:[q[0],0]}[ov];w.push(k[0],ov==='l'?1.2+Math.abs(q[2]-ZL)*1.3:arcoDi(k[1]))}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;ix.push(a,b,a+1,a+1,b,b+1)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(w,2));g.setIndex(ix);g.computeVertexNormals();return lato(metti(S,g,VOLTA),'volta')},
  D=(ZS-ZN)/2,zc=(ZS+ZN)/2;
  falda((u,v)=>{const d=v*D,a=XW+d,b=XE-d;return[a+(b-a)*u,quota(d),ZN+d]},22,18,'n');
  falda((u,v)=>{const d=v*D,a=XE-d,b=XW+d;return[a+(b-a)*u,quota(d),ZS-d]},22,18,'s');
  falda((u,v)=>{const d=v*D,a=ZN+d,b=ZS-d;return[XE-d,quota(d),a+(b-a)*u]},18,18,'o');
  /* falda della finestra: comincia dove finisce la lunetta */
  falda((u,v)=>{const z=ZS+(ZN-ZS)*u,m=Math.min(z-ZN,ZS-z),k=Math.min(m,distL(z)),d=k+(m-k)*v;return[XW+d,quota(d),z]},56,12,'e');
  falda((u,v)=>{const z=ZL+1.42-2.84*u,m=Math.min(z-ZN,ZS-z);return[XW-.01+(Math.min(m,distL(z))+.012)*v,luna(z),z]},40,8,'l')}
/* cornice bianca all'imposta, interrotta dalla finestra */
const CORN={c:0xe6dfcf,r:.9,u:.9,p:.7},BATT={c:0x8a6a48,r:.5,u:.5,p:.5},BIANCO={c:0xf3f2ee,r:.45,u:.1,p:.3};
{const giro=(x0,z0,x1,z1,l)=>{const p=pezzi(),L=Math.hypot(x1-x0,z1-z0),r=[-Math.atan2(z1-z0,x1-x0)],x=(x0+x1)/2,z=(z0+z1)/2;[[.06,3.45,.05],[.10,3.5,.08],[.05,3.58,.11]].forEach(([h,y,d])=>p.b(L,h,d*2,CORN,x,y,z,r));lato(p.mesh(),l)};
  giro(XW,ZN,XE,ZN,'nord');giro(XE,ZS,XW,ZS,'sud');giro(XE,ZN,XE,ZS,'ovest');giro(XW,ZS,XW,FIN[1]+.03,'lab');giro(XW,FIN[0]-.03,XW,ZN,'lab')}
/* battiscopa */
{const giro=(l,...t)=>{const p=pezzi();t.forEach(([x0,z0,x1,z1])=>p.b(Math.hypot(x1-x0,z1-z0),.08,.024,BATT,(x0+x1)/2,0,(z0+z1)/2,[-Math.atan2(z1-z0,x1-x0)]));lato(p.mesh(),l)};
  giro('nord',[XW,ZN,-1.65,ZN],[-1.65,ZN,-1.65,ZN-.83],[-1.65,ZN-.83,1.73,ZN-.83],[1.73,ZN-.83,1.73,ZN],[1.73,ZN,XE,ZN]);
  giro('sud',[XE,ZS,.61,ZS],[-.65,ZS,XW,ZS],[-.65,ZS+.37,.61,ZS+.37]);giro('ovest',[XE,ZN,XE,-.37],[XE,.87,XE,ZS]);
  giro('lab',[XW,ZN,XW,-1.2],[XW,1.65,XW,ZS],[-2.54,-1.04,-2.77,-.385],[-2.77,.86,-2.54,1.48])}

/* ---------- pavimento: continua sotto le due porte. Verso la sala di ponente si ferma dove finisce la sua carta di luce (3,1): oltre prendeva una luce a caso (giro 156) ---------- */
{const g=new THREE.ShapeGeometry(Sh([[-3.24,.39],[-2.7,.39],[-2.54,ZN*-1],[-1.66,-ZN],[-1.66,.83-ZN],[1.74,.83-ZN],[1.74,-ZN],[XE+.01,-ZN],[XE+.01,.37],[3.125,.37],[3.125,-.87],[XE+.01,-.87],[XE+.01,-ZS],[.62,-ZS],[.62,-ZS-.38],[-.66,-ZS-.38],[-.66,-ZS],[-2.54,-ZS],[-2.7,-.87],[-3.24,-.89]]));
  g.rotateX(-Math.PI/2);g.translate(0,.002,0);metti(S,uvMetri(g),PAV,false).name='pavimento_studio'}
/* oltre la porta di ponente c'è un'altra sala, non ancora nella mappa: un vano in ombra */
/* una lastra nel vano, non una scatola: dall'alto sporgeva oltre il muro (giro 174) */
const BUIO=M.std(0x1a1c22,{roughness:1});{const o=metti(S,new THREE.PlaneGeometry(1.28,2.24).rotateY(-Math.PI/2).translate(XE+.49,1.121,.25),BUIO);o.userData.senzaOmbra=true;lato(o,'ovest')}

/* ---------- finestra della lunetta (dà nel Laboratorio), con l'anta aperta verso l'interno ---------- */
const LEGNO={c:0x5a2c1a,r:.5,u:.5,p:.4,g:[.5,0,0]};
const VETRO=new THREE.MeshStandardNodeMaterial({color:0x33414c,roughness:.25,emissive:0xaec6e4,emissiveIntensity:1});
{const p=pezzi(),[a,b,y0,y1]=FIN,x=XW-.08,h=y1-y0,telaio=(q,w,H)=>{q.b(.06,H,.055,LEGNO,0,0,0);q.b(.06,H,.055,LEGNO,0,0,w-.055);[0,H-.055].forEach(y=>q.b(.06,.055,w,LEGNO,0,y,w/2-.0275))};
  /* sguincio del vano fino al muro del Laboratorio (giro 144): di là si vede questa finestra */
  [[-3.2,a-.12,a],[-3.2,b,b+.12]].forEach(([l,q0,q1])=>blocco([[-2.54,q0],[-2.54,q1],[l,q1],[l,q0]],IMP,y1+.12,['volta','lab']));blocco([[-2.54,a],[-2.54,b],[-3.2,b],[-3.2,a]],y1,y1+.12,['volta','lab']);
  p.con(x,y0+.02,a+.04,0,q=>telaio(q,b-a-.03,h-.04));
  p.con(XW-.03,y0+.04,a+.05,1.35,q=>{telaio(q,b-a-.1,h-.09)});
  lato(p.mesh(),'volta','lab');const v=metti(S,new THREE.PlaneGeometry(b-a,h).rotateY(Math.PI/2).translate(XW-.2,(y0+y1)/2,(a+b)/2),VETRO);v.castShadow=false;lato(v,'volta','lab')}

/* ---------- applique: guscio grigio con i due vetri accesi ---------- */
const ACCESO=new THREE.MeshStandardNodeMaterial({color:0xfff6e4,emissive:0xffe9c4,emissiveIntensity:8});
[[XE,-1.4,-1],[XE,1.88,-1],[XW,1.8,1],[XW,-1.42,1]].forEach(([x,z,s])=>{const p=pezzi(),l=x>0?'ovest':'lab';p.b(.17,.05,.4,{c:0xc4c5c2,r:.45,m:.2},x+s*.095,2.825,z,[0,0,s*.22]);p.b(.03,.1,.3,BIANCO,x+s*.015,2.8,z);const o=p.mesh();o.name='faretti';lato(o,l);
  const v=metti(S,new THREE.BoxGeometry(.10,.062,.25).rotateZ(s*.22).translate(x+s*.095,2.85,z),ACCESO,false);v.name='faretti';lato(v,l)});

const {LUCIDI}=arredi(M);

/* ---------- luce ---------- */
const {SERA,CHIARO,cotta,tutto}=luceFaretti({file:'studio_luce_volume.webp',chiusa:true,passo:.07,ruotata:true,curva:{giorno:[2.3,.65,.06],sera:[.6,.45],metallo:.5},griglia:{origine:LUCE.CALCOLO.volume.o,passo:.1,n:LUCE.CALCOLO.volume.n},faretti:FARETTI,quota:2.88});
{const [su,lucido]=cotta(LUCE.FILE,LUCE.APERTURE.map(a=>({...a,c:[1.2,1.35,1.6]}))),G=new Set([MURO,PAV]),inv=new THREE.Matrix4();S.updateMatrixWorld(true);inv.copy(S.matrixWorld).invert();
  const L=[];S.traverse(o=>{if(o.isMesh&&o.userData.k!=='door'&&o.name!=='vetri_vetrina'&&![VETRO,ACCESO,BUIO].includes(o.material)&&o.material.isMeshStandardNodeMaterial)L.push(o)});if(BLENDER==='esporta')window.studioPezzi=L;
  if(!(PUNTI&&conBlender(L))){L.forEach(o=>{if(G.has(o.material))uvLuce(LUCE,o,THREE,inv)});tutto(new Set([...G,VETRO,ACCESO,BUIO]));su(MURO);lucido(PAV)}
  LUCIDI.lucida([...new Set(L.map(o=>o.material))].filter(m=>m.name==='pezzi'))}
function conBlender(L){const H=new Uint32Array(PUNTI,0,1+L.length);if(H[0]!==L.length||L.some((o,i)=>H[i+1]!==o.geometry.attributes.position.count)){console.error('studio: la luce di Blender è di una versione precedente della stanza, va rifatta');return false}
  let k=4*(1+L.length);L.forEach((o,i)=>{const n=H[i+1];if([...L.slice(0,i)].some(q=>q.geometry===o.geometry))o.geometry=o.geometry.clone();o.geometry.setAttribute('luce',new THREE.BufferAttribute(new Uint16Array(PUNTI,k,n*3),3,true));k+=n*6});
  const [su,lucido]=cotta('studio_blender.webp',LUCE.APERTURE.map(a=>({...a,c:[1.2,1.35,1.6]})),true),M=new Set(L.map(o=>o.material));M.forEach(m=>(m===PAV?lucido:su)(m));tutto(new Set([...M,VETRO,ACCESO,BUIO]));return true}
/* nelle foto le applique sono accese anche di giorno: la stanza prende luce solo dalla P4 e dalla finestrella */
allOra(h=>{const on=h>=18||h<7;SERA.value=on?2.3:2.4;const g=Math.max(0,Math.min(1,(h-6)/2,(20-h)/2));VETRO.emissiveIntensity=.03+.55*g;CHIARO.value=g;LUCIDI.ora(g);sporca()});
}
