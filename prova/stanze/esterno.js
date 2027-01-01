/* Esterno realistico (giri 66–67): la facciata sulla piazzetta dalle foto di Francesco del 19 dicembre 2026
   (tools/facciata_da_foto.py). Tutto il resto dell'esterno (lesena, terrazze, vicolo, sagrato, Laboratorio) resta quello
   disegnato in stanze/esterno.js: il modulo tiene geo, struttura e oggetti e aggiunge solo la facciata.
   - La foto copre il muro dallo spigolo sul vicolo (x = -0,3) alla lesena (x = -10,22), da terra alla copertina (8,27 m).
   - Portone e finestra sono vani veri: la foto ha i buchi, dentro ci sono le spalle e il fondo.
     Portone, arco, pluviale, cornici e targhe: oggetti veri in facciata.js (giro 192).
     Finestra: come quelle del patio, telaio in legno e vetro che specchia la piazzetta, 13 cm dentro; davanti l'inferriata
     di barre antracite opache (Francesco, 19 dicembre 2026).
   Misure in "a" = metri dallo spigolo sul vicolo verso la chiesa (x = -0,3 - a), quote da terra. La foto, presa da terra, accorcia
   le altezze: è stirata del 13% per arrivare agli 8,27 m, confermati dalla porticina misurata (circa 2 m, giro 78). */
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const dintorni=(await import('./dintorni.js'+new URL(import.meta.url).search)).default;   /* stessa versione (?v=) di questo file */
const facciata=(await import('./facciata.js'+new URL(import.meta.url).search)).default;
const GIA=await import('./giardino_muri.js'+new URL(import.meta.url).search);
const ZE=-19.45,X0=-.3,LARGO=9.92,ALTO=8.27;
const PORTA={c:2.95,w:2.34,y0:0,h:3.89,arco:true},FIN={c:8.365,w:.93,y0:2.16,h:1.55};
/* porticina e finestrella del portone aperte (giro 68): si vede dentro e fuori; le stesse aperture sono nella testata dei forni */
const PORTICINA={c:3.26,w:.56,y0:.01,h:2.0},FINESTRELLA={c:3.825,w:.39,y0:2.65,h:.35};

export default {
  id:'esterno',soloLuci:['sole','portone','palo'],sagome:{palo:FARO},titolo:'Esterno',
  tieni:['geo','struttura','oggetti'],
  viste:{occhio:{p:[-2.6,1.6,-27],t:[-7.5,4.2,-19.5]}},
  costruisci
};

/* contorno di un vano (in senso antiorario, in a e quota): rettangolo o con l'arco a tutto sesto in cima */
function contorno({c,w,y0,h,arco}){const x0=c-w/2,x1=c+w/2,P=[[x0,y0],[x1,y0]];
  if(arco){const r=w/2,yc=y0+h-r;P.push([x1,yc]);for(let i=1;i<24;i++){const t=Math.PI*i/24;P.push([c+r*Math.cos(t),yc+r*Math.sin(t)])}P.push([x0,yc])}
  else P.push([x1,y0+h],[x0,y0+h]);return P}

function costruisci(M){
const {THREE,S,B,C,std}=M;
const G=new THREE.Group();S.add(G);
/* da (a, quota, profondità dentro il muro) al mondo */
const W=(a,y,d)=>[X0-a,y,ZE+d];
/* superficie piana parallela alla facciata, con fori; uv sul rettangolo [a0,a1] × [y0,y1] */
function piano(P,fori,d,mat,[a0,a1,y0,y1]){const sh=new THREE.Shape(P.map(([a,y])=>new THREE.Vector2(a,y)));
  fori.forEach(f=>sh.holes.push(new THREE.Path(contorno(f).map(([a,y])=>new THREE.Vector2(a,y)))));
  const g=new THREE.ShapeGeometry(sh,24),q=g.attributes.position,uv=g.attributes.uv;
  for(let i=0;i<q.count;i++)uv.setXY(i,(q.getX(i)-a0)/(a1-a0),(q.getY(i)-y0)/(y1-y0));
  g.rotateY(Math.PI);g.translate(X0,0,ZE+d);const me=new THREE.Mesh(g,mat);G.add(me);return me}
/* spalle e intradosso di un vano: strisce dal filo della foto (d0) al fondo (d1) */
function spalle(f,d0,d1,mat,sotto=false){const P=contorno(f),pos=[];
  for(let i=0;i<P.length;i++){const [a,b]=[P[i],P[(i+1)%P.length]];if(!sotto&&a[1]===f.y0&&b[1]===f.y0)continue;
    const v=[W(a[0],a[1],d0),W(b[0],b[1],d0),W(b[0],b[1],d1),W(a[0],a[1],d1)];pos.push(...v[0],...v[1],...v[2],...v[0],...v[2],...v[3])}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();
  const me=new THREE.Mesh(g,mat);me.receiveShadow=true;G.add(me);return me}

/* facciata, arco, ante, pluviale e cornici: oggetti veri in facciata.js (giro 192) */
const FACCIATA=facciata({M,G,W,contorno,radente,PORTA,FIN,PORTICINA,FINESTRELLA});
const pietraVano=std(0xd8cdb8,{roughness:.9});
/* lo spessore del portone attorno alle aperture, dalle ante fino al muro dei forni (filo interno a 33 cm) */
{const sp=std(0x3e2418,{roughness:.8});spalle(PORTICINA,.13,.33,sp);spalle(FINESTRELLA,.13,.33,sp,true);
  /* soglia in pietra tra il lastricato e il pavimento dei forni: c'era una striscia d'erba. Resta anche quando la facciata sfuma */
  B(S,PORTA.w,.05,.42,pietraVano,X0-PORTA.c,-.039,ZE+.205)}

/* finestra: spalle intonacate, telaio in legno a due ante, vetro che specchia la piazzetta, inferriata davanti */
const {c,w,y0,h}=FIN,DV=.13,legno=std(0x5e3d27,{roughness:.6}),ferro=std(0x2e3032,{roughness:.85,metalness:.35});
spalle(FIN,-.012,DV+.02,std(0xc99482,{roughness:.95}));
/* davanzale in pietra, appena sporgente */
B(G,w+.12,.05,.2,pietraVano,...W(c,y0-.05,-.06).map((v,i)=>i===1?y0-.05:v));
{const vetro=vetroCielo(M);
  const g=new THREE.PlaneGeometry(w-.02,h-.02);g.rotateY(Math.PI);const v=new THREE.Mesh(g,vetro);v.position.set(...W(c,y0+h/2,DV+.01));G.add(v);
  /* dietro non c'è una sala: il sole disegnava una finestra sul terreno vuoto. Una lastra che vede solo il sole, come i solai (giro 170) */
  const o=B(S,w,h,.02,ferro,...W(c,y0,DV+.04));o.name='scuro_finestra';o.layers.set(1);o.receiveShadow=false}
/* telaio: cornice fissa 6 cm, due ante con i loro montanti, traverso a due terzi */
const T=.06,t=.045,P=(a,y,ww,hh,d,dd=.05)=>{const [x,,z]=W(a,0,d);B(G,ww,hh,dd,legno,x,y,z)};
P(c-w/2+T/2,y0,T,h,DV-.01);P(c+w/2-T/2,y0,T,h,DV-.01);P(c,y0+h-T,w,T,DV-.01);P(c,y0,w,T,DV-.01);
const wi=w-2*T;[-1,1].forEach(s=>{const ca=c+s*wi/4;
  P(ca-wi/4+t/2,y0+T,t,h-2*T,DV-.02,.04);P(ca+wi/4-t/2,y0+T,t,h-2*T,DV-.02,.04);
  P(ca,y0+T,wi/2,t,DV-.02,.04);P(ca,y0+h-T-t,wi/2,t,DV-.02,.04);P(ca,y0+T+(h-2*T)*.62,wi/2,.035,DV-.02,.03)});
/* inferriata: sei barre tonde verticali e due piatti orizzontali, antracite opaco, 4 cm dentro il filo */
for(let i=0;i<6;i++){const [x,,z]=W(c-w/2+.1+i*(w-.2)/5,0,.04);C(G,.011,h-.02,ferro,x,y0+.01,z,8)}
[1/3,2/3].forEach(k=>{const [x,,z]=W(c,0,.04);B(G,w-.02,.035,.012,ferro,x,y0+h*k,z)});

/* sfuma con lo zoom come il resto dell'esterno */
/* ---------- chiesa, ala con la porticina, palazzo degli Istituti e campanile (giro 75) ----------
   Forme e proporzioni dalla foto frontale del sagrato e dalle viste dal drone (servono solo per le misure, non sono nel progetto):
   il portone (2,34 m) fa da metro in orizzontale. In verticale la foto, presa da terra, accorcia le altezze (dice 7,13 m dove
   la facciata è 8,27, confermati al giro 78 dalla porticina misurata): le quote lette sulla foto sono moltiplicate per K. Muri d'intonaco rosa dalle foto della facciata e del muro alto del patio (giro 77), pietra leccese procedurale. */
chiesa(M,G,FACCIATA);
M.esterno?.(G,['zona-forni']);
/* chiesa, ala, Istituti e campanile restano pieni anche da vicino: si aprono solo se coprono la stanza che si guarda (giro 114) */
G.children.filter(o=>o.userData.chiesa).forEach(o=>aFianco(M,o,'zona-forni',['patio'],[-19.4,-6]));
convento(M);
}

/* edificio che sta a ovest delle stanze (oltre x = -11): copre 'id' e le altre in 'davanti' solo quando si guarda da quella parte */
function aFianco(M,o,id,davanti,[z0,z1]){M.esterno?.(o,[id],'muro',{es:[{x:-11,z:z0},{x:-11,z:z1}],davanti})}
/* quanto è accesa una luce di sera: 0 di giorno, sale tra le 18 e le 19, si spegne tra le 6 e le 7 */
const sera=h=>Math.max(0,Math.min(1,h-18),Math.min(1,7-h)),LUME=h=>480*sera(h);
/* le cinque lampade incassate nel sagrato (foto di notte di Francesco, giro 131): lavano il muro dal basso con una luce calda che si spegne verso
   l'alto. Le luci vere sono finite (e costano a ogni materiale di tutta la mappa): questa è un conto dentro ai soli materiali della facciata, della
   chiesa e dell'ala. Per ogni lampada: distanza, angolo con il muro (con il rilievo dell'intonaco) e quanto il punto sta sopra la lampada */
let RADENTE=null;
/* la sagoma della luce del faro sul palo: vale 1 dentro la mezza luna, 0 fuori (giro 138). 18,3 e .067: posto e giro dell'ala, con cui il muretto è in fila */
const RF=7.2;
function FARO(T){const p=T.positionWorld,x=p.x.add(18.3),z=p.z.sub(ZE),u=x.mul(Math.cos(.067)).add(z.mul(Math.sin(.067))),v=z.mul(Math.cos(.067)).sub(x.mul(Math.sin(.067))).add(11.3);
  return T.smoothstep(-.46,-.4,u).mul(T.smoothstep(RF-2.2,RF,T.vec2(u,v).length()).oneMinus())}
function radente(M,m){if(!M.comune?.terra)return m;const T=M.TSL;
  if(!RADENTE){const {T:L,vetro}=M.comune.terra,acc=T.uniform(0),p=T.positionWorld,N=T.normalWorld;let E=T.float(0);
    L.forEach(([x,z,y])=>{const d=T.vec3(x,y+.02,z).sub(p),q=d.length().add(.001),u=d.div(q);
      E=E.add(N.dot(u).max(0).mul(u.y.negate().max(0).pow(.8)).div(q.pow(1.5).add(.25)))});
    /* e il faro sul palo, che i muri accanto li prende quasi di taglio: qui un po' più avanti di dov'è, così l'ala e il muretto si accendono come nella foto */
    {const d=T.vec3(-16.2,7,-31.8).sub(p),q=d.length(),u=d.div(q);E=E.add(N.dot(u).max(0).mul(T.smoothstep(14,6,q)).mul(FARO(T)).mul(.06))}
    RADENTE=T.materialEmissive.add(T.diffuseColor.rgb.mul(T.vec3(1,.84,.62)).mul(E.mul(acc)).mul(T.step(p.z,L[1][1]+1.6)));
    M.allOra(h=>{acc.value=2.6*sera(h);vetro.emissive.setHex(sera(h)?0xffe2b0:0x5a4a2a);vetro.emissiveIntensity=sera(h)?1+7*sera(h):1})}
  m.emissiveNode=RADENTE;return m}
/* vetro delle finestre viste da fuori (giro 198): i riflessi a 360° sul telefono non ci sono e il vetro era un buco nero. Qui il riflesso è un conto: guarda in alto il cielo, in basso la
   piazza, più forte di striscio; dietro, il buio della stanza. Di notte si spegne */
let VETRO=null;
function vetroCielo(M){if(VETRO)return VETRO;const T=M.TSL,g=T.uniform(1),V=T.cameraPosition.sub(T.positionWorld).normalize(),N=T.normalWorld,nv=T.abs(N.dot(V)),Ry=N.y.mul(N.dot(V)).mul(2).sub(V.y),k=nv.oneMinus(),onda=T.mx_noise_float(T.positionWorld.mul(2.1)).mul(.16),
    f=k.mul(k).mul(k).mul(.75).add(.2),c=T.mix(T.vec3(.13,.10,.075),T.vec3(.30,.44,.60),T.smoothstep(-.12,.22,Ry.add(onda))),m=new M.THREE.MeshStandardNodeMaterial({color:0x14181b,roughness:.12});
  m.emissiveNode=c.mul(f).mul(g);M.allOra(h=>{g.value=Math.max(.015,Math.min(1,(h-6)/2,(19.3-h)/2))});return VETRO=m}
/* sposta in un gruppo nuovo i pezzi il cui ingombro (Box3) risponde sì a quali() */
function dividi(M,g,quali){const n=new M.THREE.Group(),B=new M.THREE.Box3(),L=[];g.updateMatrixWorld(true);g.traverse(o=>{if(o.isMesh&&quali(B.setFromObject(o)))L.push(o)});n.position.copy(g.position);n.updateMatrixWorld(true);L.forEach(o=>n.attach(o));return n}
/* un solo pezzo per materiale in un gruppo che sta fermo e sfuma tutto insieme (giro 114): infissi, cornici e pietre sono centinaia di
   blocchi, e sul telefono ogni pezzo costa un disegno. Tiene il segno 'terrazza', che serve a convento() per la pietra dei tetti */
function fondi(M,g){g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),L={};
  g.traverse(o=>{if(o.isMesh&&!Array.isArray(o.material))(L[o.material.uuid+!!o.userData.terrazza]??=[]).push(o)});
  Object.values(L).forEach(P=>{if(P.length<2)return;
    const m=M.metti(g,mergeGeometries(P.map(o=>(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(inv.clone().multiply(o.matrixWorld)))),P[0].material);
    if(P[0].userData.terrazza)m.userData.terrazza=true;P.forEach(o=>o.removeFromParent())})}
/* tanti blocchi in un pezzo solo: [w,h,d,x,y in basso,z]. Senza smusso: da qui si vedono a 20 m, e lo smusso di B() costa 9 volte i triangoli */
const blocchi=(M,L,m,padre)=>M.metti(padre,mergeGeometries(L.map(([w,h,d,x,y,z])=>new M.THREE.BoxGeometry(w,h,d).translate(x,y+h/2,z))),m);
/* infisso di una finestra nel piano locale: a = lungo il muro, n0 = faccia del muro, verso fuori; telaio di legno (LE), vetro 16 cm dentro (VE),
   davanzale e, se cornice, stipiti e architrave di pietra (PI2) */
const infisso=(LE,VE,PI2,a,w,y,h,n0=0,cornice)=>{const s=w>.7?.07:.05;VE.push([w,h,.02,a,y,n0-.16]);[-1,1].forEach(k=>LE.push([s,h,.06,a+k*(w/2-s/2),y,n0-.13]));LE.push([w,s,.06,a,y,n0-.13],[w,s,.06,a,y+h-s,n0-.13]);
  if(w>.7)LE.push([.06,h,.06,a,y,n0-.12],[w,.05,.05,a,y+h*.62,n0-.12]);PI2.push([w+(cornice?.36:.16),.07,.3,a,y-.07,n0-.07]);
  if(cornice){[-1,1].forEach(k=>PI2.push([.16,h+.18,.07,a+k*(w/2+.08),y,n0+.03]));PI2.push([w,.18,.07,a,y+h,n0+.03])}};
/* una fila di finestre [a, larghezza, quota, altezza, cornice]: tre pezzi, uno per materiale; restituisce i vetri, che sono
   lastre visibili solo da fuori: da dentro il Deposito si vede il vetro luminoso della sala */
function finestre(M,padre,L,[legno,vetro,pietra],n0){const LE=[],VE=[],PI2=[];L.forEach(([a,w,y,h,c])=>infisso(LE,VE,PI2,a,w,y,h,n0,c));
  blocchi(M,LE,legno,padre);
  M.metti(padre,mergeGeometries(PI2.map(([w,h,d,x,y,z])=>new RoundedBoxGeometry(w,h,d,1,Math.min(.014,w*.3,h*.3,d*.3)).translate(x,y+h/2,z))),pietra);return M.metti(padre,mergeGeometries(VE.map(([w,h,,x,y,z])=>new M.THREE.PlaneGeometry(w,h).translate(x,y+h/2,z))),vetro)}
/* superficie a maglia: xs, zs = colonne e righe crescenti; f(x, z) dà [x, quota, u, v] */
function telo(M,xs,zs,f,m,padre){const {THREE}=M,P=[],I=[],UV=[],w=xs.length;zs.forEach(z=>xs.forEach(c=>{const [x,y,u=0,v=0]=f(c,z);P.push(x,y,z);UV.push(u,v)}));
  for(let j=0;j<zs.length-1;j++)for(let i=0;i<w-1;i++){const a=j*w+i;I.push(a,a+w,a+1,a+1,a+w,a+w+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();
  return M.metti(padre,g,m)}

const ZI=-18.3;   /* filo del fronte degli Istituti */
const TA=[5.81,3.93];   /* metri della tessera A */
const MEDIA_A=[.424,.216,.160],MEDIA_B=[.542,.259,.181];
function chiesa(M,G,FACCIATA){
const {THREE,TSL:T}=M,{ZR}=M.comune;
const B=(padre,w,h,d,m,x,y0,z)=>{const o=M.metti(padre,new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y0+h/2,z);return o};   /* come M.B, senza smusso: vedi blocchi() */
/* intonaco rosa dalle foto (giro 77): le stesse superfici della facciata sulla piazzetta (tessera A, 3,83 × 3,02 m) e del muro
   alto del patio (tessera B, 3 × 7,83 m, contrasto ridotto al 60%: è più segnata), da tools/intonaco_da_foto.py. UV in metri sul piano del muro (x o z, e la quota);
   le due tessere si alternano a grandi chiazze, così la ripetizione non si vede. Il colore è quello medio della facciata
   (tinta lo schiarisce o lo scurisce), la tessera porta solo il disegno; in basso resta il tufo dove l'intonaco è caduto. */
/* i buchi del tufo, che si vedono solo da vicino (giro 195): lo stucco CC0 della facciata, più largo che alto come gli strati della pietra. 0 = pieno, negativo = buco */
const GRANA=M.texture('esterno_grana.webp',{srgb:false,metri:1}),buchi=(p,N)=>T.texture(GRANA,T.vec2(T.mix(p.x,p.z,T.step(T.abs(N.z),T.abs(N.x))).div(2.3),p.y.div(1.5))).b.sub(.5);
M.comune.buchi=buchi;
let TESSERE;
function rosaFoto(tinta=1,tufo=1){const p=T.positionWorld,N=T.normalWorld;
  if(!TESSERE){TESSERE=['a','b'].map(f=>{const t=f==='a'?M.texture('esterno_intonaco_a.webp'):M.foto('esterno_intonaco_b.webp');t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})}
  const u=T.mix(p.x,p.z,T.step(T.abs(N.z),T.abs(N.x))),
    a=T.texture(TESSERE[0],T.vec2(u.div(TA[0]),p.y.div(TA[1]))).rgb.div(T.vec3(...MEDIA_A)),
    b=T.texture(TESSERE[1],T.vec2(u.div(3.0).add(.37),p.y.div(7.83).add(.21))).rgb.div(T.vec3(...MEDIA_B)).sub(1).mul(.6).add(1),
    n1=T.mx_noise_float(p.mul(T.vec3(.17,.23,.17))),n2=T.mx_noise_float(p.mul(1.4)),n3=T.mx_noise_float(p.mul(7)),
    k=T.smoothstep(-.1,.4,n1).mul(.4),
    basso=T.smoothstep(1.4,.2,p.y.add(n2.mul(.6))).mul(T.smoothstep(-.1,.5,n2.add(n1).add(n3.mul(.3)))).mul(tufo);
  let c=T.mix(a,b,k).mul(T.mix(T.vec3(...MEDIA_A),T.vec3(...MEDIA_B),k.mul(.2))).mul(tinta);
  c=T.mix(c,T.vec3(.72,.64,.54),basso.mul(.4));const bu=buchi(p,N);c=c.mul(bu.mul(1.5).add(1)).mul(1.13);
  return {colore:c,rilievo:T.dot(T.mix(a,b,k),T.vec3(.3,.5,.2)).mul(.32).add(n3.mul(.3)).add(bu.mul(3.2))}}
/* intonaco e pietra: la tinta sta nel colore del materiale e il grafo è uno solo per famiglia, quindi un programma solo (giro 97) */
let NODI_INT,NODI_PIE;
function intonaco(tinta=1){const m=new THREE.MeshStandardNodeMaterial({color:new THREE.Color(tinta,tinta,tinta),roughness:.95});
  if(!NODI_INT){const r=rosaFoto(T.materialColor.rgb,1);NODI_INT={colorNode:T.vec4(r.colore,1),normalNode:T.bumpMap(r.rilievo,T.float(.012))}}
  Object.assign(m,NODI_INT);radente(M,m);return M.polvere?M.polvere(m,.3,.2):m}
/* pietra leccese delle lesene e delle cornici: crema, grana, qualche macchia */
function pietra(colore=0xd9ccb0){const m=new THREE.MeshStandardNodeMaterial({color:colore,roughness:.9}),p=T.positionWorld;
  if(!NODI_PIE){const n=T.mx_noise_float(p.mul(2.2)),g=T.mx_noise_float(p.mul(26)),bu=buchi(p,T.normalWorld);
    NODI_PIE={colorNode:T.vec4(T.materialColor.rgb.mul(g.mul(.06).add(1)).mul(T.float(1).sub(T.smoothstep(.2,.8,n).mul(.14))).mul(bu.mul(2.4).add(1.02).min(1.12)),1),
      normalNode:T.bumpMap(g.mul(.4).add(T.mx_noise_float(p.mul(9)).mul(.6)).add(bu.mul(4.5)),T.float(.01))}}
  Object.assign(m,NODI_PIE);radente(M,m);return M.polvere?M.polvere(m,.3,.2):m}
/* il fico dietro il muro basso (rami: giro 200): rami grigi che partono da un ceppo, si allargano e tornano su. Un pezzo solo.
   Le fronde le ha volute Francesco (giro 202: d'inverno sarebbe spoglio): foglie larghe a cinque punte in cima a ogni rametto, in tre verdi. Ogni foglia ha le due facce
   con la stessa luce, quella della chioma nel punto in cui sta: viste da dietro non si macchiano di nero e non serve un materiale nuovo */
function fico(padre,X,Y,Z){let s=77;const r=()=>(s=(s*16807)%2147483647)/2147483647,V=(x,y,z)=>new THREE.Vector3(x,y,z),L=[],su=V(0,1,0);
  const FO=[[],[],[]],LOBI=[[0,0],[.34,.08],[.24,.3],[.5,.62],[.2,.6],[0,1],[-.2,.6],[-.5,.62],[-.24,.3],[-.34,.08]];
  const foglia=(q,v)=>{const l=.17+r()*.12,d=v.clone().add(V((r()-.5)*1.3,(r()-.75)*.9,(r()-.5)*1.3)).normalize(),p=q.clone().addScaledVector(d,.03+r()*.05),c=p.clone().addScaledVector(d,l*.6);
    /* non entra nel muro basso né nella casa */if(c.y<.72&&c.x>.2||c.z>(c.x>.75?1.95:.88))return;
    const n0=V((r()-.5)*.9,1,(r()-.5)*.9),t=n0.clone().cross(d).normalize(),n=d.clone().cross(t).normalize(),luce=n.clone().multiplyScalar(.55).add(V(c.x-.25,(c.y-1.1)*.8,c.z).normalize().multiplyScalar(.75)).add(V(0,.35,0)).normalize();
    const O=LOBI.map(([a,b])=>p.clone().addScaledVector(t,a*l*1.05).addScaledVector(d,b*l).addScaledVector(n,-l*(Math.abs(a)*.34+b*b*.22))),m=p.clone().addScaledVector(d,.38*l),F=FO[r()*3|0];
    O.forEach((a,i)=>{const b=O[(i+1)%O.length];[m,a,b,m,b,a].forEach(w=>F.push(w,luce))})};
  const ramo=(p,d,lung,raggio,liv)=>{const n=liv<2?5:3,P=[p.clone()];let q=p.clone(),v=d.clone();for(let i=0;i<n;i++){v.add(V((r()-.5)*.34,(r()-.38)*.3+(liv?.09:.02),(r()-.5)*.34)).normalize();q=q.clone().addScaledVector(v,lung/n);/* non passa dentro il muro basso né nella casa */if(q.y<.52)q.x=Math.min(q.x,.38);q.z=Math.min(q.z,q.x>.75?2:.95);P.push(q)}
    const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),n*(liv<2?2:1),1,liv<2?7:liv<3?4:3,false),A=g.attributes.position,NN=g.attributes.normal,giro=(liv<2?7:liv<3?4:3)+1,passi=A.count/giro-1;
    for(let i=0;i<A.count;i++){const k=raggio*(1-.45*Math.floor(i/giro)/passi)*(1+.12*Math.sin(i*2.1)),c=V(A.getX(i)-NN.getX(i),A.getY(i)-NN.getY(i),A.getZ(i)-NN.getZ(i));A.setXYZ(i,c.x+NN.getX(i)*k,c.y+NN.getY(i)*k,c.z+NN.getZ(i)*k)}L.push(g.toNonIndexed());
    if(liv>3){const b=new THREE.ConeGeometry(raggio*.95,raggio*5,4);b.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(su,v));b.translate(q.x,q.y,q.z);L.push(b.toNonIndexed());for(let i=0;i<2;i++)foglia(q,v);return}if(liv===3)foglia(q,v);
    const m=liv===0?4:liv===1?4:3;for(let i=0;i<m;i++){const f=.35+.65*(i+1)/m,w=Math.min(n,Math.max(1,Math.round(f*n))),t=v.clone().add(V((r()-.5)*1.9,(r()-.35)*1.0,(r()-.5)*1.9)).normalize();ramo(P[w],t,lung*(.5+r()*.24),raggio*.56,liv+1)}};
  [[.35,.75,.25],[.5,.55,-.7],[-.4,.8,-.4],[.25,.5,.9],[.75,.35,-.15]].forEach((d,i)=>ramo(V((r()-.5)*.25,-.6,(r()-.5)*.3),V(...d).normalize(),1.05+r()*.35,.05-.004*i,0));
  const o=M.metti(padre,mergeGeometries(L),M.std(0x7d7568,{roughness:.95}));o.position.set(X,Y,Z);o.scale.setScalar(1.12);
  FO.forEach((F,i)=>{const e=new THREE.BufferGeometry(),n=F.length/2,P=new Float32Array(n*3),N=new Float32Array(n*3);for(let k=0;k<n;k++){F[k*2].toArray(P,k*3);F[k*2+1].toArray(N,k*3)}
    e.setAttribute('position',new THREE.BufferAttribute(P,3));e.setAttribute('normal',new THREE.BufferAttribute(N,3));e.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n*2),2));
    const c=M.metti(padre,e,M.std([0x4c6a2a,0x5f7f36,0x3f5a25][i],{roughness:.85}));c.position.copy(o.position);c.scale.copy(o.scale)});return o}
/* intonaco dipinto (giro 198): disegno della cazzuola e macchie a due scale (intonaco_diff.webp, CC0, media 0,6). d = 1 dove è pieno; u = metri lungo il muro */
function scialbo(p,N){const t=M.foto('intonaco_diff.webp');t.wrapS=t.wrapT=THREE.RepeatWrapping;const u=T.mix(p.x,p.z,T.step(T.abs(N.z),T.abs(N.x)));
  return{u,d:T.texture(t,T.vec2(u,p.y).div(2.4)).r.div(.6).mul(.62).add(T.texture(t,T.vec2(u.negate(),p.y).div(.95).add(.37)).r.div(.6).mul(.38))}}
/* conci di pietra a vista (fianchi della chiesa, campanile, muretti del sagrato): filari da 31 cm sfalsati, ogni concio di un tono suo,
   licheni scuri; sopra i 12,9 m (solo il campanile) restano chiazze dell'intonaco rosso */
let NODI_CON;
function conci(colore){const m=new THREE.MeshStandardNodeMaterial({color:colore,roughness:.95}),p=T.positionWorld,N=T.normalWorld;
  if(!NODI_CON){const v=p.y.div(.31),f=T.floor(v),u=T.mix(p.x,p.z,T.step(T.abs(N.z),T.abs(N.x))).div(.62).add(T.fract(f.mul(.5))).add(T.fract(f.mul(.37)).mul(.2)),su=T.step(.6,N.y),
      b=T.max(T.smoothstep(.42,.5,T.abs(T.fract(v).sub(.5))),T.smoothstep(.46,.5,T.abs(T.fract(u).sub(.5)))).mul(su.oneMinus()),tono=T.mx_noise_float(T.vec3(T.floor(u),f,0).mul(1.7)),
      n=T.mx_noise_float(p.mul(1.3)),g=T.mx_noise_float(p.mul(17)),l=T.smoothstep(.1,.6,n.add(g.mul(.35))),r=T.smoothstep(.0,.25,n.negate().add(g.mul(.3))).mul(T.step(12.9,p.y)).mul(T.step(p.y,15.75));
    const bu=buchi(p,N),fu=b.mul(T.smoothstep(-.45,.25,T.mx_noise_float(p.mul(3.1))));   /* fughe rotte, buchi del tufo (giro 198) */
    NODI_CON={colorNode:T.vec4(T.mix(T.materialColor.rgb,T.vec3(.36,.13,.075),r.mul(.6)).mul(tono.mul(.3).add(1)).mul(g.mul(.1).add(1)).mul(fu.mul(-.34).add(1)).mul(l.mul(-.38).add(1)).mul(bu.mul(2).add(1)),1),
      normalNode:T.bumpMap(g.mul(.4).sub(fu).add(bu.mul(3.4)),T.float(.012))}}
  return Object.assign(m,NODI_CON)}
const muretto=M.comune.conci=conci(0xb5a58a),ferroGrigio=M.std(0x9a9c9c,{roughness:.55,metalness:.4});
const rosa=intonaco(),rosaVivo=intonaco(1.06),leccese=pietra(),tufoTorre=pietra(0xcdbd9c),
  crema=pietra(0xd8c7a4),legno=M.std(0x4a2f20,{roughness:.75}),legnoChiaro=M.std(0x6a4a30,{roughness:.65}),buio=M.std(0x14110f,{roughness:1}),
  vetro=vetroCielo(M),grigio=M.std(0x8d8a84,{roughness:.95});
const g=new THREE.Group();G.add(g);g.userData.chiesa=true;
/* sagoma di un vano con l'arco in cima (centro, larghezza, base, cima dell'arco), per cornici e porte */
const arcata=(c,w,y0,top,n=20)=>{const r=w/2,yc=top-r,P=[[c-r,y0],[c+r,y0],[c+r,yc]];for(let i=1;i<n;i++){const t=Math.PI*i/n;P.push([c+r*Math.cos(t),yc+r*Math.sin(t)])}P.push([c-r,yc]);return P.map(([x,y])=>new THREE.Vector2(x,y))};
/* cornice di pietra attorno a un vano che arriva a terra: una sola sagoma a U (un foro che tocca il bordo non si triangola).
   Fuori: larga W con l'arco fino a top; dentro: il vano largo w, alto h, rettangolare o con l'arco */
const cornice=(c,W,top,w,h,arcoDentro=false,n=20)=>{const R=W/2,yc=top-R,r=w/2,P=[[c-R,0],[c-r,0]];
  if(arcoDentro){const yi=h-r;P.push([c-r,yi]);for(let i=1;i<n;i++){const t=Math.PI-Math.PI*i/n;P.push([c+r*Math.cos(t),yi+r*Math.sin(t)])}P.push([c+r,yi])}
  else P.push([c-r,h],[c+r,h]);
  P.push([c+r,0],[c+R,0],[c+R,yc]);for(let i=1;i<n;i++){const t=Math.PI*i/n;P.push([c+R*Math.cos(t),yc+R*Math.sin(t)])}P.push([c-R,yc]);
  return P.map(([x,y])=>new THREE.Vector2(x,y))};
/* lastra estrusa parallela alla facciata (spessore verso +z da z0), con fori */
function lastra(P,fori,z0,sp,mat,padre=g){const sh=new THREE.Shape(P);fori.forEach(f=>sh.holes.push(new THREE.Path(f)));
  const e=new THREE.ExtrudeGeometry(sh,{depth:sp,bevelEnabled:false,curveSegments:20});e.translate(0,0,z0);const o=new THREE.Mesh(e,mat);o.castShadow=o.receiveShadow=true;padre.add(o);return o}

/* tetti piani: la pietra la mette convento() su ciò che è marcato 'terrazza' */
const tetto=o=>(o.userData.terrazza=true,o);
/* --- chiesa: fronte tra le due lesene, timpano, portale con la nicchia, finestra. Misure del giro 116: la camera della foto del fronte
   e quelle di quattro fotogrammi del drone calcolate insieme, ancorate a portone, finestra, facciata e finestre alte già note --- */
const XL=-10.75,XA=-11.35,XB=-17.72,XR=-18.3,XC=-14.4,SP=.6,AP=11.62,BT=10.5,PW=1.4,PH=2.72,FY=5.74,FH=2.02,FW=1.32;
const colmo=x=>BT+(AP-BT)*(1-Math.abs(x-XC)/(x>XC?XL-XC:XC-XR));
{const V=P=>P.map(([x,y])=>new THREE.Vector2(x,y)),r=(w,y0,y1)=>V([[XC-w/2,y0],[XC+w/2,y0],[XC+w/2,y1],[XC-w/2,y1]]);
  lastra(V([[XA,0],[XB,0],[XB,colmo(XB)],[XC,AP],[XA,colmo(XA)]]),[r(PW,0,PH),r(FW,FY,FY+FH),V([[XC-.31,3.28],[XC+.31,3.28],...Array.from({length:13},(_,i)=>{const t=Math.PI*i/12;return[XC+.31*Math.cos(t),3.97+.43*Math.sin(t)]})])],ZE,SP,rosaVivo)}   /* porta, finestra, nicchia */
const tondo=(w,h,d,x,y,z)=>{const o=M.metti(g,new RoundedBoxGeometry(w,h,d,2,Math.min(.018,h*.3)),leccese);o.position.set(x,y+h/2,z);return o};
/* lesene con zoccolo e capitello, fascia tra le lesene, cornici inclinate del timpano */
[[XL,XA],[XB,XR]].forEach(([x0,x1])=>{const xc=(x0+x1)/2,w=Math.abs(x1-x0);
  tondo(w+.05,.5,.53,xc,0,ZE+.12);tondo(w,10,.5,xc,0,ZE+.13);[[.05,.52,.16],[.1,.57,.12],[.18,.64,.16],[.1,.58,.06]].reduce((y,[k,d,h])=>(tondo(w+k,h,d,xc,y,ZE+.12),y+h),10)});   /* capitello a gradini (foto al tramonto) */
B(g,XA-XB,.4,.24,leccese,(XA+XB)/2,9.62,ZE+.02);
[[XL+.06,XC],[XR-.06,XC]].forEach(([x0,xc])=>{const y0=BT-.02,dx=xc-x0,dy=AP-y0,L=Math.hypot(dx,dy)+.25,hh=.3;
  B(g,L,hh,.62,leccese,(x0+xc)/2,(y0+AP)/2-hh/2+.02,ZE+.08).rotation.z=Math.atan(dy/dx)});
/* portale: pietra, nicchia, porta a riquadri e targa in facciata.js (giro 195); dietro, il buio delle fessure */
FACCIATA.portale(g,XC);B(g,PW,PH,.03,buio,XC,0,ZE+.27);
/* finestra: telaio di legno a due ante, vetro, davanzale */
B(g,FW,FH,.02,vetro,XC,FY,ZE+.3);
[-FW/2+.05,FW/2-.05,0].forEach(d=>B(g,.1,FH,.07,legnoChiaro,XC+d,FY,ZE+.26));
[0,FH-.09,FH*.48].forEach(d=>B(g,FW,.09,.07,legnoChiaro,XC,FY+d,ZE+.26));
B(g,FW+.16,.07,.3,leccese,XC,FY-.07,ZE-.02);
/* corpo della chiesa dietro la facciata, con il tetto piano grigio: i fianchi non sono rosa ma di conci chiari, più alti nel primo tratto */
{const fianchi=conci(0xcfc4ae);[[ZE+SP,-12.75,10.2,.45],[-12.75,-3.1,9.22,.06]].forEach(([z0,z1,h,p])=>{const l=z1-z0,z=(z0+z1)/2,w=XA-XR-.6;
  B(g,w,h,l,fianchi,XA-w/2,0,z);tetto(B(g,w-.1,.1,l,grigio,XA-w/2,h,z));[XA-.12,XA-w+.12].forEach(x=>B(g,.24,p,l,fianchi,x,h,z))});
  B(g,XA-XR-.6,.45,.24,fianchi,(XA+XR+.6)/2,10.2,-12.87);
  /* finestrella incassata verso le terrazze, muretto sul lato del chiostro, pluviale (foto di Francesco) */
  B(g,.03,1.15,1.5,buio,XA+.005,7.35,-8.8);[-1,1].forEach(k=>B(g,.07,1.2,.14,fianchi,XA+.03,7.35,-8.8+k*.78));B(g,.16,.09,1.8,leccese,XA+.05,8.5,-8.8);B(g,.04,.75,.62,legno,XA+.02,7.5,-9.05);
  B(g,.28,.5,9.5,fianchi,XR+.75,9.25,-7.95);B(g,.11,2.3,.11,buio,XA+.07,7.35,-15.3);B(g,.2,.2,.24,buio,XA+.08,9.6,-15.3)}

/* --- ala che viene avanti a destra della chiesa. Non è in squadra: va verso la piazzetta aprendosi di 4 gradi. Coordinate locali: x verso ovest negativa,
   z = 0 al filo della chiesa (giro 116). Dal giro 200 il fronte è quello vero, dalle foto di Francesco (facciata.js, ala): qui restano i muri che lo reggono, il cornicione
   modanato, il cavo, la telecamera, e il muro basso verso la strada con il fico --- */
{const a=new THREE.Group();a.position.set(XR,0,ZE);a.rotation.y=-.067;g.add(a);
  const L=5.95,HW=5.1,W1=[-5.75,-4.75],W0=[-5.6,ZI-ZE],LF=6.16;
  M.parete({da:[-.3,-L+.14],a:[-.3,0],h:HW,base:0,sp:.54,mat:rosa,fori:[{u:L-.14-1.703,w:1.24,h:2.72,arco:true}],padre:a});FACCIATA.ala(a);
  M.parete({da:[W1[0],W1[1]+.13],a:[-.09,-L+.12],h:HW,base:-.8,sp:.3,mat:rosa,padre:a});M.parete({da:[W1[0]+.15,W1[1]],a:[W0[0]+.15,W0[1]],h:HW,base:-.8,sp:.3,mat:rosa,padre:a});
  const t=new THREE.ExtrudeGeometry(new THREE.Shape([[-.1,L-.15],[W1[0]+.1,-W1[1]-.15],[W0[0]+.1,-W0[1]],[-.1,-W0[1]]].map(q=>new THREE.Vector2(...q))),{depth:.1,bevelEnabled:false});t.rotateX(-Math.PI/2);t.translate(0,HW-.55,0);tetto(M.metti(a,t,grigio));
  /* una sezione [quanto sporge, quota] fatta scorrere lungo una linea in pianta [x, z], con gli angoli a quartabuono; fuori = a destra di chi cammina */
  const scorre=(linea,sez,mat)=>{const n=linea.length,P=linea.map(q=>new THREE.Vector2(...q)),N=P.slice(1).map((q,i)=>{const d=q.clone().sub(P[i]).normalize();return new THREE.Vector2(-d.y,d.x)}),
      V=P.map((q,i)=>{const m=(N[i-1]||N[i]).clone().add(N[i]||N[i-1]).normalize();return m.multiplyScalar(1/m.dot(N[Math.min(i,n-2)]))}),pos=[],mette=(i,[s,y])=>pos.push(P[i].x+V[i].x*s,y,P[i].y+V[i].y*s);
    for(let i=0;i<n-1;i++)for(let k=0;k<sez.length-1;k++){mette(i,sez[k]);mette(i+1,sez[k]);mette(i,sez[k+1]);mette(i,sez[k+1]);mette(i+1,sez[k]);mette(i+1,sez[k+1])}
    const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));o.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(pos.length/3*2),2));o.computeVertexNormals();return M.metti(a,o,mat)};
  /* cornicione crema: guscio, listello, gola rovescia, lastra sopra */
  const SEZ=[[-.42,HW-.1],[-.006,HW-.1],[-.006,HW-.012],[.028,HW-.012],[.034,HW-.006],[.034,HW+.03],[.044,HW+.036]];for(let i=0;i<=6;i++){const u=i/6*Math.PI/2;SEZ.push([.05+.062*(1-Math.cos(u)),HW+.038+.078*Math.sin(u)])}
  SEZ.push([.124,HW+.12],[.124,HW+.143],[.134,HW+.148]);for(let i=0;i<=7;i++){const u=i/7;SEZ.push([.138+.078*(u-Math.sin(u*Math.PI*2)/9),HW+.15+.10*u])}SEZ.push([.224,HW+.256],[.232,HW+.262],[.232,HW+.318],[.226,HW+.328],[.21,HW+.332],[-.42,HW+.345],[-.42,HW-.1]);
  scorre([[0,.02],[0,-LF],[W1[0]-.02,W1[1]-.19],[W1[0]-.02+.15,W0[1]]],SEZ,leccese);
  /* il cavo grosso che corre sotto il cornicione, entra dalla lesena e va al palo con i fari; scatoletta e fascette */
  const ferro=M.std(0x6d6e70,{roughness:.7}),filo=(P,r)=>M.metti(a,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(q=>new THREE.Vector3(...q))),P.length*5,r,5),ferro);
  const PC=[[.35,6.1,.35],[.22,5.62,.05],[.06,5.27,-.12],[.045,5.10,-.42],[.045,5.055,-.9],[.045,5.045,-1.8],[.045,5.055,-2.6],[.045,5.06,-3.2],[.045,5.04,-4.2],[.045,5.045,-5],[.05,5.06,-5.45],[.12,5.13,-5.75],[.25,5.28,-6.1]];
  filo(PC,.0095);filo(PC.map(([x,y,z],i)=>[x+.008,y+.012+.01*Math.sin(i*2.3),z]),.0075);
  {const q=new THREE.Vector3(-17.55,7.05,ZE-10.7-1.7-.45).sub(a.position).applyAxisAngle(new THREE.Vector3(0,1,0),.067),P=[];for(let i=0;i<=10;i++){const u=i/10;P.push([.25+(q.x-.25)*u,5.28+(q.y-5.28)*u-.38*Math.sin(Math.PI*u)*(1-u*.25),-6.1+(q.z+6.1)*u])}filo(P,.012)}
  M.metti(a,new RoundedBoxGeometry(.035,.05,.17,2,.01).translate(.02,5.05,-.86),crema);[-3.08,-5.36].forEach(z=>M.metti(a,new RoundedBoxGeometry(.05,.035,.03,1,.006).translate(.028,5.055,z),crema));
  /* telecamera bianca sulla lesena della chiesa */
  {const c=new THREE.Group();c.position.set(XR+.27,6.35,ZE-.17);g.add(c);const bi=M.std(0xdedfdc,{roughness:.4});M.metti(c,new RoundedBoxGeometry(.13,.16,.05,2,.01),bi);const br=new THREE.CylinderGeometry(.018,.018,.14,8);br.rotateX(Math.PI/2);br.translate(0,-.01,-.09);M.metti(c,br,bi);
    const k=new THREE.CylinderGeometry(.042,.042,.2,14);k.rotateZ(Math.PI/2);k.rotateY(.6);k.rotateZ(.28);k.translate(-.05,-.05,-.17);M.metti(c,k,bi);const v=new THREE.CylinderGeometry(.034,.034,.012,14);v.rotateZ(Math.PI/2);v.translate(-.1,0,0);v.rotateY(.6);v.rotateZ(.28);v.translate(-.05,-.05,-.17);M.metti(c,v,buio)}
  /* muro basso verso la strada: conci rosso bruno, cappello di pietra a schiena d'asino nero di licheni, un dado dove finisce; poi il pezzo più basso, di tufo */
  const bruno=intonaco(.72),nero=conci(0x57544c),schiena=(da,b,y0,y1)=>{const N=Math.ceil(Math.hypot(b[0]-da[0],b[1]-da[1])/.34),pos=[],u=new THREE.Vector2(b[0]-da[0],b[1]-da[1]).normalize(),Sz=[[-.25,0],[-.24,.07],[-.17,.17],[-.08,.225],[.08,.225],[.17,.17],[.24,.07],[.25,0]],
      r=(i,k)=>{const s=Math.sin(i*12.9898+k*78.233)*43758.5453;return s-Math.floor(s)-.5},pt=(i,k)=>{const f=i/N,[s,h]=Sz[k],j=k===0||k===7?.3:1;return[da[0]+(b[0]-da[0])*f-u.y*(s+r(i,k)*.03),y0+(y1-y0)*f+h+r(i+7,k)*.045*j,da[1]+(b[1]-da[1])*f+u.x*(s+r(i,k)*.03)]};
    for(let i=0;i<N;i++)for(let k=0;k<8;k++){const k1=(k+1)%8,A=pt(i,k),B_=pt(i+1,k),C_=pt(i,k1),D=pt(i+1,k1);pos.push(...A,...C_,...B_,...B_,...C_,...D)}
    [0,N].forEach((i,e)=>{for(let k=1;k<6;k++){const A=pt(i,0),p1=pt(i,k),p2=pt(i,k+1);pos.push(...A,...(e?p1:p2),...(e?p2:p1))}});
    const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));o.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(pos.length/3*2),2));o.computeVertexNormals();M.metti(a,o,nero)};
  M.parete({da:[-.2,-10.8],a:[-.2,-L],h:2.36,base:-.8,sp:.4,mat:bruno,padre:a});schiena([-.2,-10.55],[-.2,-6.05],2.33,2.34);
  {const d=new RoundedBoxGeometry(.52,.62,.5,3,.09),p=d.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>0){p.setX(i,p.getX(i)*.72);p.setZ(i,p.getZ(i)*.6)}d.computeVertexNormals();d.translate(-.2,2.58,-10.6);M.metti(a,d,nero)}
  B(a,.4,2.36,7,muretto,-.2,-.8,-14.3);schiena([-.2,-17.8],[-.2,-10.85],1.55,1.55);
  fico(a,-1.0,2.05,-7.75)}

/* --- palazzo degli Istituti (rifatto al giro 114 sui video dal drone, che servono solo da riferimento) ---
   Ha la forma di una L: il fronte sul sagrato (x da -17,7 a -34,75, un metro più indietro della chiesa, profondo 5 m; misure del
   giro 116) e un'ala lunga che torna indietro fino al filo del retro (z = 9,35), larga 7,5 m. Tra l'ala, la chiesa e il corpo dietro resta il chiostro, aperto. Intonaco arancio bruciato, consumato;
   La gronda è in piano (giro 121, Francesco): inclinata di 60 cm, come sembrava dalla foto, metteva di traverso la scritta. PE = quanto sale verso la chiesa.
   Finestre alte con la cornice chiara, la fascia della scritta, sul tetto le volte a cuscino con i canali scuri in mezzo. */
/* giro 208: il fianco dell'ala verso il chiostro è a x = -29,25 e il corpo dietro la chiesa comincia a z = 0,73 (prima -27,3 e -1,5): dalle foto dello scan, davanti c'è il terrazzo sopra il portico.
   Fronte, ala e corpi dietro sono gruppi separati: guardando il chiostro si apre solo quello che copre */
let FRONTE;
{const g=new THREE.Group();G.add(g);const x0=-17.7,x1=-34.75,HI=13.15,PE=0,ZF=-13.45,XI=-29.25;
  /* arancio bruciato, più scuro a chiazze e colature, con l'intonaco che manca (calce e tufo chiari) in basso e sul fianco */
  /* (giro 198) sano: intonaco dipinto, liscio, slavato dal sole; caduto: i conci sotto, con il labbro di calce sul bordo e lo scalino nel rilievo */
  const arancio=new THREE.MeshStandardNodeMaterial({roughness:.95});{const p=T.positionWorld,N=T.normalWorld,s=scialbo(p,N),pi=T.texture(TESSERE[0],T.vec2(s.u.div(TA[0]),p.y.div(TA[1]))).rgb.div(T.vec3(...MEDIA_A)),l=T.dot(pi,T.vec3(.3,.5,.2)),bu=buchi(p,N),
      a=T.mx_noise_float(p.mul(T.vec3(.3,.22,.3)).add(7.3)),b=T.mx_noise_float(p.mul(T.vec3(1.3,.8,1.3))),
      cola=T.smoothstep(.05,.6,T.mx_noise_float(p.mul(T.vec3(2.1,.14,2.1)))),q=a.add(b.mul(.35)).add(s.d.sub(1).mul(.42)).add(l.sub(1).mul(.3)).add(T.smoothstep(4.5,.5,p.y).mul(.22)).sub(T.smoothstep(6.3,8,p.y).mul(.75))
        /* caduto anche attorno alla porta sul tetto dell'ala */
        .add(T.smoothstep(.45,-.35,T.max(T.abs(p.x.add(22.3)).sub(1.0),T.abs(p.y.sub(5.7)).sub(1.35))).mul(T.step(p.z,-17.9)).mul(.95)),
      nudo=T.smoothstep(.36,.39,q),labbro=T.smoothstep(.29,.355,q).sub(nudo).max(0);
    let t=T.mix(T.vec3(.40,.135,.062),T.vec3(.47,.215,.125),T.smoothstep(-.25,.5,a.negate().add(b.mul(.4))).mul(.7)).mul(s.d.sub(1).mul(.9).add(1)).mul(cola.mul(-.3).add(1)).mul(bu.mul(.5).add(1));
    t=T.mix(t,T.vec3(.62,.53,.42),labbro.mul(.55));const n=T.vec3(.47,.385,.29).mul(l.sub(1).mul(1.3).add(1)).mul(bu.mul(1.6).add(1)).mul(b.mul(.15).add(1));
    arancio.colorNode=T.vec4(T.mix(t,n,nudo),1);arancio.normalNode=T.bumpMap(T.mix(s.d.mul(.35).add(bu.mul(.8)).add(labbro.mul(.25)),l.mul(.32).add(bu.mul(3)).sub(1.1),nudo),T.float(.012))}
  /* fronte e fianco lungo: muri veri con i vani; dietro, i corpi pieni */
  const FF=[[-21.1,.95,9.16,1.36],[-26.05,.95,9.14,1.34],[-31.6,.95,9.12,1.34],[-19.55,.78,4.62,1.6],[-22.25,.9,4.62,1.65],[-24.95,.78,5.27,1.06],[-27.1,1.05,5.18,1.18],[-28.95,.84,5.25,1.15],[-31.35,.95,5.1,2.1],[-33.45,.84,5.3,1.17],[-26.6,.6,3.1,.7],[-29,.6,3.1,.7]],
    FL=[-17.2,-13,-8.6,-4.2,.3,5].map(z=>[z,1,9.2,1.4]).concat([-15,-11,-9.4,-5.8,-2.2,2.4,6.6].map((z,i)=>[z,i%3?.75:.9,5.2,i%3?1.2:2.1]),[-7.5,-.5].map(z=>[z,.6,3,.8]));
  M.parete({da:[x1,ZI+.15],a:[x0,ZI+.15],h:u=>HI+PE*u/(x0-x1),base:-.8,sp:.3,mat:arancio,padre:g,fori:FF.map(([x,w,y0,h])=>({u:x-x1,w,h,y0}))});
  M.parete({da:[x1+.15,ZI+.3],a:[x1+.15,ZR],h:HI,base:-.8,sp:.3,mat:arancio,padre:g,fori:FL.map(([z,w,y0,h])=>({u:z-ZI-.3,w,h,y0}))});
  /* sotto i 4 m c'è il chiostro (stanze/chiostro.js): i corpi pieni cominciano sopra il suo porticato */
  B(g,x0-x1-.35,HI-4.05,ZF-ZI-.35,arancio,(x0+x1)/2+.17,4,(ZI+ZF)/2+.17);B(g,.3,4,ZF-ZI-.35,arancio,x0-.02,0,(ZI+ZF)/2+.17);B(g,XI-x1-.35,HI-4.05,ZR-ZF,crema,(XI+x1)/2+.17,4,(ZF+ZR)/2);
  /* corpo basso che abbraccia lo spigolo a destra, con il tetto chiaro (vista aerea e foto del fronte incrociate: 10 cm di scarto in altezza,
     circa un metro in pianta) e balconcino della porta finestra */
  B(g,5.9,5.3,5,arancio,-36.6,-.8,-20.8);B(g,4.7,5.3,7.3,arancio,-37.2,-.8,-14.65);
  [[5.9,.3,-36.6,-23.15],[.3,5,-33.8,-20.65],[.3,12.3,-39.4,-17.15],[4.5,.3,-37.1,-11.15]].forEach(([w,d,x,z])=>{B(g,w,.4,d,arancio,x,4.5,z);B(g,w+.08,.08,d+.08,leccese,x,4.9,z)});
  B(g,5.4,.06,4.6,pietra(0xc3c4bf),-36.6,4.5,-20.8);B(g,4.3,.06,7.1,pietra(0xc3c4bf),-37.1,4.5,-14.7);
  B(g,1.5,.12,.75,leccese,-31.35,4.95,ZI-.36);[0,.9].forEach(y=>{B(g,1.5,.035,.035,buio,-31.35,5.1+y,ZI-.7);[-1,1].forEach(k=>B(g,.035,.035,.7,buio,-31.35+k*.73,5.1+y,ZI-.36))});
  for(let i=0;i<=10;i++)B(g,.02,.9,.02,buio,-32.08+.146*i,5.1,ZI-.7);B(g,1.4,.12,.3,leccese,-31.35,7.32,ZI-.12);
  const TINTE=[legno,vetro,leccese];
  const fr=new THREE.Group();fr.rotation.y=Math.PI;fr.position.set(0,0,ZI);g.add(fr);finestre(M,fr,FF.map(([x,w,y,h],i)=>[-x,w,y,h,i<3]),TINTE,-.02);
  const fl=new THREE.Group();fl.rotation.y=-Math.PI/2;fl.position.set(x1,0,0);g.add(fl);finestre(M,fl,FL.map((f,i)=>[...f,i<6]),TINTE,-.02);
  /* la scritta: lettere bianche strette e spaziate, consumate; la fascia ha gli angoli arrotondati */
  const fasciaTonda=(w,h,r)=>{const s=new THREE.Shape(),x=w/2,y=h/2;s.moveTo(r-x,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,r-y);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(r-x,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,r-y);s.quadraticCurveTo(-x,-y,r-x,-y);
    const G=new THREE.ShapeGeometry(s,6),p=G.attributes.position,u=G.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5);return G};
  {const c=document.createElement('canvas');c.width=2048;c.height=216;const q=c.getContext('2d');q.fillStyle='#c4ab86';q.fillRect(0,0,2048,216);
    let k=7;const rn=()=>(k=(k*16807)%2147483647)/2147483647,macchie=(n,col,r0,r1,a0,a1)=>{for(let i=0;i<n;i++){const r=r0+rn()*rn()*(r1-r0);q.fillStyle=`rgba(${col},${a0+rn()*(a1-a0)})`;q.beginPath();q.ellipse(rn()*2048,rn()*216,r*(1+rn()),r,rn()*3,0,7);q.fill()}};
    macchie(260,'226,206,170',14,60,.03,.09);macchie(260,'140,98,62',10,55,.02,.07);
    q.fillStyle='#f3ead8';q.font='600 118px "Arial Narrow","Helvetica Neue",Arial,sans-serif';q.textAlign='center';q.textBaseline='middle';
    [...'ISTITUTI PROVINCIALI DI BENEFICENZA'].forEach((l,i,t)=>{const x=144+1760*i/(t.length-1);q.globalAlpha=.78+rn()*.2;q.fillText(l,x,114,46)});q.globalAlpha=1;
    /* vernice consumata: tanti puntini del fondo, qualche scrostatura fino all'arancio, colature */
    macchie(5200,'196,171,134',.6,3.2,.35,.9);macchie(1500,'134,70,40',.5,2.2,.15,.45);
    for(let i=0;i<150;i++){const x=rn()*2048,h=30+rn()*190,g=q.createLinearGradient(0,0,0,h);g.addColorStop(0,`rgba(92,62,42,${.05+rn()*.12})`);g.addColorStop(1,'rgba(92,62,42,0)');q.fillStyle=g;q.fillRect(x,0,1.5+rn()*7,h)}
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
    const m=new THREE.Mesh(fasciaTonda(13.9,1.46,.3),M.std(0xffffff,{map:t,roughness:.95}));m.position.set(26.22,11.775,.03);m.receiveShadow=true;fr.add(m)}
  /* cornicione sottile e scuro, tetto a volte: quattro sul fronte, due file lungo l'ala */
  /* la gronda del fronte sale di 60 cm verso la chiesa */
  const sale=(h,y,d,m,z)=>{B(g,Math.hypot(x0-x1,PE)+.3,h,d,m,(x0+x1)/2,HI+PE/2+y,z).rotation.z=Math.atan(PE/(x0-x1))};sale(.16,0,.45,tufoTorre,ZI+.05);sale(.26,-.3,.1,tufoTorre,ZI-.03);
  B(g,.3,PE+.1,ZF-ZI-.3,arancio,x0-.15,HI-.05,(ZI+ZF)/2+.15);B(g,.45,.16,ZR-ZI,tufoTorre,x1+.05,HI,(ZI+ZR)/2);B(g,.35,.2,ZF-ZI,tufoTorre,x0-.1,HI+PE,(ZI+ZF)/2);
  B(g,.1,.26,ZF-ZI,tufoTorre,x0+.03,HI+PE-.3,(ZI+ZF)/2);B(g,x0-x1-.1,.075,.12,tufoTorre,(x0+x1)/2,7.78,ZI-.01);   /* fascia chiara sotto la gronda, marcapiano */
 B(g,.35,.3,ZR-ZF,tufoTorre,XI-.17,HI,(ZF+ZR)/2);B(g,XI*-1+x0,.3,.35,tufoTorre,(x0+XI)/2,HI,ZF-.17);
  const su=(x,c0)=>c0===ZI?PE*(x-x1)/(x0-x1):0;   /* le volte sul fronte seguono la gronda */
  const passi=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n),gobba=t=>1-(2*(t%1)-1)**4;   /* gobba: 0 ai bordi della volta, 1 in mezzo */
  const volte=(a0,a1,c0,c1,na,nc)=>{const da=(a1-a0)/na,dc=(c1-c0)/nc;
    tetto(telo(M,passi(a0,a1,na*6),passi(c0,c1,nc*6),(x,z)=>[x,HI+.05+su(x,c0)+.34*gobba((x-a0)/da)*gobba((z-c0)/dc)],grigio,g));
    for(let i=1;i<na;i++)B(g,.13,.05,c1-c0,buio,a0+da*i,HI+.06+su(a0+da*i,c0),(c0+c1)/2);for(let j=1;j<nc;j++)B(g,a1-a0,.05,.13,buio,(a0+a1)/2,HI+.06,c0+dc*j)};
  volte(x1,x0,ZI,ZF,5,1);volte(x1,XI,ZF,ZR,2,5);
  /* --- il convento continua dietro la chiesa (giro 114): il blocco della scala, più basso, e il corpo color crema fino all'ala.
     Con l'edificio del Laboratorio fa un solo tetto; copre Laboratorio e Deposito e sfuma con lo zoom come gli altri fianchi --- */
  const O=new THREE.Group();M.S.add(O);const H=13.6,HR=13.3,ZT=-3.1,XS=-17.3,ZC=.73,xa=-11.82;
  /* con lo Studio (giro 143) il palazzo in basso comincia 1,3 m più in là: lì ci sono la sua parete e la porta verso la sala accanto */
  const corpo=(h,d,z)=>{const xb=xa-1.3,y=5.4;B(O,xa-XS,h-y,d,rosa,(xa+XS)/2,y,z);B(O,xb-XS,y,d,rosa,(xb+XS)/2,0,z)};
  corpo(11.3,3.6,ZT+1.8);tetto(B(O,xa-XS-.1,.1,3.5,grigio,(xa+XS)/2,11.3,ZT+1.8));B(O,xa-XS,.42,.25,rosa,(xa+XS)/2,11.3,ZT+.12);B(O,xa-XS+.05,.07,.4,leccese,(xa+XS)/2,11.72,ZT+.12);B(O,xa-XS,.14,.1,leccese,(xa+XS)/2,10.75,ZT-.03);
  corpo(HR-.8,ZR-.35-ZT-3.6,(ZT+3.6+ZR-.35)/2);tetto(B(O,xa-XS-.1,.1,ZR-.45-ZT-3.6,grigio,(xa+XS)/2,HR-.8,(ZT+3.6+ZR-.35)/2));B(O,xa-XS,.8,.25,rosa,(xa+XS)/2,HR-.8,ZT+3.72);
  B(O,XS-XI,H-4.8,ZR-.35-ZC-.3,crema,(XS+XI)/2,4,(ZC+.3+ZR-.35)/2);tetto(B(O,XS-XI-.1,.1,ZR-.65-ZC,grigio,(XS+XI)/2,H-.8,(ZC+ZR-.05)/2));
  M.parete({da:[XI,ZC+.15],a:[XS,ZC+.15],h:H,base:4,sp:.3,mat:crema,padre:O});
  B(O,.25,.8,ZT+3.6-ZC,crema,XS-.1,H-.8,(ZT+3.6+ZC)/2);B(O,.25,.8,ZR-ZC,crema,XI+.12,H-.8,(ZC+ZR)/2);
  B(O,xa-XS,.07,.4,leccese,(xa+XS)/2,HR,ZT+3.72);B(O,XS-XI,.07,.44,leccese,(XS+XI)/2,H,ZC+.15);
  const fs=new THREE.Group();fs.rotation.y=Math.PI;fs.position.set(0,0,ZT-.26);O.add(fs);finestre(M,fs,[[14.35,.9,9.05,1.05]],TINTE,-.08);
  B(O,1.25,1.9,.85,M.std(0xc9ccce,{roughness:.6}),-14.2,11.4,ZT+1.5);
  /* le finestre verso il chiostro, qui e sull'ala degli Istituti, sono nella sua stanza (chiostro_arredi.js, giro 208) */
  const fronte=FRONTE=dividi(M,g,b=>b.max.z<ZF+.6),scala=dividi(M,O,b=>b.min.x>XS-.4);G.add(fronte);M.S.add(scala);fronte.userData.chiesa=g.userData.chiesa=true;
  [g,O,scala].forEach(q=>fondi(M,q));[O,scala].forEach(q=>aFianco(M,q,'laboratorio',['deposito','patio','studio'],[-3.7,9.3]))}

/* --- campanile (rifatto al giro 115 sulle foto di Francesco, solo riferimento): sta sul tetto degli Istituti, vicino allo spigolo verso la
   chiesa. Fusto di tufo 1,05 × 1,80 m attraversato da un arco alto e stretto che guarda a est e a ovest; verso la piazzetta e verso il retro
   è pieno. Cornicetta all'imposta, gronda sporgente, tetto a quattro falde incurvate. Posto e misure: camera calcolata dalla foto del fronte --- */
{const g=FRONTE,x=-18.27,z=-14.6,LX=1.02   /* sta sugli Istituti, e si apre con il loro fronte (giro 208) */,LZ=1.78,H=15.88,w=.62,ys=13.3,ya=15.52,yi=ya-w/2,tufo=conci(0xa58c70),l=(LZ-w)/2;   /* ys, yi, ya: soglia, imposta e cima dell'arco */
  M.parete({da:[x,z-LZ/2],a:[x,z+LZ/2],h:H,base:12.6,sp:LX,mat:tufo,padre:g,fori:[{u:LZ/2,w,y0:ys,h:ya-ys,arco:true}]});
  [-1,1].forEach(k=>{B(g,LX+.07,.06,.035,tufo,x,yi,z+k*(LZ/2+.017));[-1,1].forEach(q=>B(g,.035,.06,l,tufo,x+k*(LX/2+.017),yi,z+q*(w+l)/2))});
  B(g,.07,.09,.04,buio,x-.12,yi-.5,z-LZ/2);
  /* dalla foto ravvicinata: cornice a due gradini, una fascia dritta, le falde e in cima i due conci rimasti della punta, spezzata */
  B(g,LX+.14,.1,LZ+.14,tufo,x,H-.06,z);B(g,LX+.36,.07,LZ+.36,tufoTorre,x,H+.04,z);
  const tronco=(P,cx,cz,rx,rz)=>{const o=new THREE.LatheGeometry(P.map(([r,y])=>new THREE.Vector2(r*Math.SQRT2,y)),4,Math.PI/4).toNonIndexed().scale(rx,1,rz).translate(cx,H+.11,cz);o.computeVertexNormals();tetto(M.metti(g,o,grigio))};
  tronco([[1.06,0],[1.06,.19],[1,.22],[.72,.47],[.4,.76],[0,.78]],x,z,LX/2,LZ/2);
  tronco([[1,.05],[.6,.3],[.36,.52],[0,.46]],x,z+.12,LX*.19,LZ*.19);tronco([[1,.05],[.8,.27],[0,.28]],x-.02,z-.3,LX*.17,LZ*.09)}
fondi(M,g);fondi(M,FRONTE);

/* --- arredi del sagrato, dalle foto di Francesco (giro 116; solo riferimento: testi e logo sono ridisegnati). z0 = primo gradino ---
   Ai lati della gradinata due blocchi di pietra; su quello verso la strada il telaio di corten, 1,2 x 2 m e alto 2,9, con il pannello
   del cantiere verso il vicolo e lo striscione arancione dell'Ex Convento verso i gradini; dentro, i due blocchi chiari che lo zavorrano.
   A destra il palo con i fari. Posto e misure: camera della foto da terra incrociata con quella del fronte (scarto 10-40 cm) */
function piazzetta(gr,z0){
  const x0=-8.25,x1=-9.65,za=z0+.4,zb=z0-1.7,yb=.32,yt=3.25;
  B(gr,x0-x1,yb+.8,za-zb,muretto,(x0+x1)/2,-.8,(za+zb)/2);B(gr,.03,.58,.5,ferroGrigio,x0+.012,-.45,za-1.2);B(gr,.9,.09,.42,leccese,x0-.35,-.76,zb-.18);
  {const sh=new THREE.Shape([[-15.95,-z0-.1],[-18.35,-z0-.1],[-18.35,-zb+.1],[-17.3,-zb+.1]].map(q=>new THREE.Vector2(...q))),b=new THREE.ExtrudeGeometry(sh,{depth:1.1,bevelEnabled:false});b.rotateX(-Math.PI/2);b.translate(0,-.8,0);M.metti(gr,b,muretto)}
  /* telaio: tubi quadri da 5 cm. A, B verso il vicolo (B davanti), C, D verso la chiesa (C davanti) */
  const corten=pietra(0x5b2a1c),a=[x0-.1,za-.1],b=[x0-.1,zb+.1],c=[x1+.1,zb+.1],d=[x1+.1,za-.1],ym=yb+(yt-yb)*.52,su=new THREE.Vector3(0,1,0),
    mezzo=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],
    asta=(p,y0,q,y1,s=.05)=>{const P=new THREE.Vector3(p[0],y0,p[1]),v=new THREE.Vector3(q[0],y1,q[1]).sub(P),o=M.metti(gr,new THREE.BoxGeometry(s,v.length(),s),corten);o.position.copy(P).addScaledVector(v,.5);o.quaternion.setFromUnitVectors(su,v.normalize())};
  [a,b,c,d].forEach((p,i,L)=>{const q=L[(i+1)%4];asta(p,yb,p,yt,.06);[yb+.03,yt-.03].forEach(y=>asta(p,y,q,y,.06))});
  [[b,c],[c,d]].forEach(([p,q])=>asta(p,ym,q,ym));
  [[a,yt,b,yb],[b,yt,a,yb],[c,yt,d,yb],[d,yt,c,yb],[c,yt,b,ym],[b,ym,c,yb]].forEach(q=>asta(q[0],q[1],q[2],q[3],.04));
  [mezzo(a,b),mezzo(c,d)].forEach(p=>asta(p,yb,p,yt,.04));
  const chiaro=pietra(0xc9cac6);B(gr,.62,.42,.8,chiaro,(x0+x1)/2-.05,yb,za-.75);B(gr,.55,.22,.75,chiaro,(x0+x1)/2-.03,yb+.42,za-.77);
  /* pannelli: una tela per ciascuno, sul lato che si legge; il retro è bianco */
  const pannello=(w,h,W,H,dis,x,y,z,ry,retro)=>{const cv=document.createElement('canvas');cv.width=W;cv.height=H;dis(cv.getContext('2d'),W,H);
    const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const o=new THREE.Group();o.position.set(x,y,z);o.rotation.y=ry;gr.add(o);
    M.metti(o,new THREE.PlaneGeometry(w,h).translate(0,h/2,.028),M.std(0xffffff,{map:t,roughness:.6}));B(o,w,h,.02,retro,0,0,0)};
  pannello(za-zb-.1,1.5,512,384,cantiere,x0-.05,yb+.76,(za+zb)/2,Math.PI/2,M.std(0xe9e7e2,{roughness:.6}));
  /* lo striscione dell'Ex Convento: la stessa foto raddrizzata di quello appeso nel Laboratorio (giro 200) */
  {const w=x0-x1-.12,h=yt-yb,p=new THREE.PlaneGeometry(w,h,10,20),A=p.attributes.position,u=p.attributes.uv,o=new THREE.Group();for(let i=0;i<A.count;i++){const x=A.getX(i),y=A.getY(i);A.setZ(i,.008*Math.sin(x*9+y*1.3)+.006*Math.sin(y*6+x*3));u.setXY(i,.002+u.getX(i)*.871,u.getY(i))}p.computeVertexNormals();p.translate(0,h/2,.03);
    o.position.set((x0+x1)/2,yb,zb+.05);o.rotation.y=Math.PI;gr.add(o);M.metti(o,p,M.std(0xffffff,{map:M.texture('lab_striscione.webp',{metri:1}),roughness:.6}));B(o,w,h,.012,M.std(0xd9694c,{roughness:.7}),0,0,0)}
  /* palo con i fari, accanto al blocco di destra */
  const lente=M.std(0xe8e4d8,{roughness:.3,emissive:0xffd49a,emissiveIntensity:0});
  const X=-17.55,Z=zb-.45,palo=(r0,r1,h,y)=>M.metti(gr,new THREE.CylinderGeometry(r1,r0,h,12).translate(X,y+h/2,Z),ferroGrigio);palo(.1,.075,8.3,-.8);
  /* i due fari hanno il muretto alle spalle e guardano di traverso, a 90 gradi dalla facciata (Francesco, giro 119) */
  [-1,1].forEach(k=>{B(gr,.05,.05,.4,ferroGrigio,X,7.2,Z+k*.2);const f=B(gr,.36,.3,.2,buio,X,7.15,Z+k*.42);f.rotation.set(.6,Math.PI/2,0,'YXZ');
    M.metti(gr,new THREE.PlaneGeometry(.3,.24).translate(0,0,.104),lente,false).applyMatrix4(f.matrix.compose(f.position,f.quaternion,f.scale))});
  /* sullo stesso palo, un lampione a braccio verso la strada (giro 200, foto) */
  {const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0,6.7,0],[-.05,6.95,-.12],[-.12,7.12,-.4],[-.16,7.2,-.62]].map(q=>new THREE.Vector3(X+q[0],q[1],Z+q[2]))),12,.022,6);M.metti(gr,g,ferroGrigio);const l=new THREE.SphereGeometry(1,16,8);l.scale(.15,.05,.33);l.rotateX(.3);l.translate(X-.2,7.32,Z-.95);M.metti(gr,l,ferroGrigio)}
  /* di sera si accendono (giro 118). Una luce sola per tutti e due i fari, senza ombre: da sola passerebbe il muretto e arriverebbe sul prato e fino
     alla chiesa. Perciò ha una sagoma (Francesco, giro 138, con il disegno sulla mappa): mezza luna di RF metri con il lato dritto sul muretto,
     sfumata sul bordo tondo e niente dietro. u = metri davanti al muretto, v = metri lungo il muretto dal centro della mezza luna */
  M.faretto({da:[X+.1,7.1,Z],verso:[X+4,1.5,Z+1.5],colore:0xfff0d8,intensita:h=>.24*LUME(h),angolo:1.45,penombra:.5,ombra:false,distanza:15,dalle:0,alle:24,nome:'palo'});
  M.allOra(h=>{lente.emissiveIntensity=9*sera(h)})
  fondi(M,gr)}
/* cartello del cantiere F.A.M.E. Road: titolo, righe di testo, a destra la foto (qui solo macchie di colore) sul fondo nero */
function cantiere(q,W,H){const Y=H*.73;q.fillStyle='#f3f2ee';q.fillRect(0,0,W,H);q.fillStyle='#1c1b1d';q.beginPath();q.moveTo(W*.66,0);q.lineTo(W,0);q.lineTo(W,Y);q.lineTo(W*.52,Y);q.fill();
  q.save();q.clip();const g=q.createLinearGradient(0,0,0,Y*.7);g.addColorStop(0,'#b06a42');g.addColorStop(1,'#8d4b2e');q.fillStyle=g;q.beginPath();q.moveTo(W*.6,0);q.lineTo(W,0);q.lineTo(W,Y*.58);q.lineTo(W*.5,Y*.95);q.fill();
  q.fillStyle='#2a1d18';[[.74,.22],[.85,.17]].forEach(([x,y])=>q.fillRect(W*x,H*y,20,34));let k=5;const rn=()=>(k=(k*16807)%2147483647)/2147483647;
  for(let i=0;i<260;i++){q.fillStyle=`rgba(${40+rn()*50},${70+rn()*50},${25+rn()*25},.8)`;q.beginPath();q.arc(W*(.8+rn()*.2),H*(.3+rn()*.24),2+rn()*6,0,7);q.fill()}q.restore();
  q.fillStyle='#2f5f8c';q.fillRect(0,0,W*.66,7);q.fillRect(0,Y-6,W*.52,5);q.fillStyle='#1d3f86';q.fillRect(92,22,30,20);q.fillStyle='#333';q.font='700 11px Arial,sans-serif';q.fillText('Interreg',30,36);
  q.font='800 25px Arial,sans-serif';q.fillStyle='#222';q.fillText('F.A.M.E. ROAD',28,74,190);q.font='11px Arial,sans-serif';q.fillText('Food for Movement Energy – the ROAD to Country Experience',28,92,270);
  q.fillStyle='#777';for(let i=0;i<10;i++){q.fillRect(28,112+i*15,40+rn()*30,3);q.fillRect(120,112+i*15,60+rn()*85,3)}
  q.fillStyle='#fff';q.font='700 14px Arial,sans-serif';q.fillText('www.fameroad.eu',W*.72,Y-20,130)}

/* --- sagrato davanti alla chiesa e all'ala (a terra: non sfuma con lo zoom): lastre chiare in file parallele alla facciata, giunti sfalsati, gradino sul davanti --- */
/* un lastricato solo, anche davanti al portone (giro 195, foto di Francesco): lastre da un metro circa, grigio beige puntinato, stuccate chiare */
{const p=T.positionWorld,v=p.z.div(.47),fila=T.floor(v),uu=p.x.div(1.02).add(T.fract(fila.mul(.379)).mul(1.7)),lung=T.fract(T.floor(uu).mul(.61).add(fila.mul(.23))),
    q=T.texture(GRANA,T.vec2(p.x,p.z).div(.9)),q2=T.texture(GRANA,T.vec2(p.z,p.x).div(.31).add(.4)),fu=T.fract(uu),fv=T.fract(v),
    giunto=T.max(T.smoothstep(.007,.002,T.min(fu,fu.oneMinus())),T.smoothstep(.015,.005,T.min(fv,fv.oneMinus()))),
    tono=lung.sub(.5).mul(.2).add(T.mx_noise_float(T.vec3(p.x,p.z,1).mul(.5)).mul(.09)),punti=q.b.sub(.5).mul(2.1).add(q2.b.sub(.5).mul(1.5)).clamp(-.5,.4),
    /* tombino davanti al portone */
    tx=T.abs(p.x.add(3.2)).sub(.27),tz=T.abs(p.z.sub(ZE-.83)).sub(.19),tomb=T.smoothstep(.014,.008,T.abs(T.max(tx,tz))),
    m=new THREE.MeshStandardNodeMaterial({roughness:.86});let c=T.mix(T.vec3(.455,.432,.392),T.vec3(.50,.46,.385),T.smoothstep(.88,.97,lung)).mul(tono.add(1)).mul(punti.add(1));
  /* giro 200 (foto del 29/12): bocciardate a righe nel verso della lastra, tono rosato, qualcuna annerita a chiazze; giunti scuri di terra con lo stucco chiaro solo a tratti */
  const lun2=T.fract(lung.mul(17.3)),righe=T.texture(GRANA,T.vec2(p.x.div(2.6).add(lung),p.z.div(.21))).b.sub(.5),mac=T.mx_noise_float(T.vec3(p.x.mul(2.6),p.z.mul(4.4),4)).toVar(),
    nera=T.smoothstep(-.42,.12,mac.mul(.8).add(righe.mul(1.1)).add(punti.mul(1.1))).mul(T.smoothstep(.55,.8,lun2)),stucco=T.smoothstep(-.12,.22,T.mx_noise_float(T.vec3(p.x.mul(.6),p.z.mul(.6),9)));
  c=c.mul(T.vec3(1.17,1.08,1.01)).mul(righe.mul(T.smoothstep(.2,.45,lun2)).mul(.75).add(1)).mul(nera.mul(-.27).add(1));
  c=T.mix(c,T.mix(T.vec3(.17,.15,.12),T.vec3(.60,.55,.45),stucco),giunto.mul(.8));c=T.mix(c,T.vec3(.07,.065,.06),tomb);
  m.colorNode=T.vec4(c,T.materialColor.a);m.normalNode=T.bumpMap(punti.mul(.7).add(righe.mul(.6)).sub(giunto.mul(.8)),T.float(.007));
  M.S.traverse(o=>{if(o.userData.sagrato)[].concat(o.material).forEach(k=>{if(k.isNodeMaterial){k.colorNode=m.colorNode;k.normalNode=m.normalNode;k.roughness=.86;k.color?.set(0xffffff);k.needsUpdate=true}})});
  const xe=-8.75,xo=-18.4,pr=10.7,xg=-9.65,s=new THREE.Mesh(new THREE.PlaneGeometry(xe-xo,pr),m);s.rotation.x=-Math.PI/2;s.position.set((xe+xo)/2,.015,ZE-pr/2);s.receiveShadow=true;M.S.add(s);
  /* gradinata: quattro gradini che scendono, pedata chiara e alzata più scura (foto dalla strada) */
  const alz=pietra(0x9c8779),gr=new THREE.Group();M.S.add(gr);for(let i=0;i<5;i++){const y=-.15*i,z=ZE-pr-.17-.34*(i-.5);B(gr,xg-xo,.05,.36,leccese,(xg+xo)/2,y-.05+.012,z);B(gr,xg-xo,.75+y,.3,alz,(xg+xo)/2,-.8,z)}
  piazzetta(gr,ZE-pr)}

}

/* ---------- il convento attorno ai forni e al patio (giro 95) ----------
   Francesco: la facciata alta (l'edificio del Laboratorio) deve avere la texture, l'altezza (13,85 m) e le finestre della fascia
   centrale, quella sul patio; poi terrazze, tetti, parapetti e il fianco sul vicolo, rivisti sul video dal drone.
   - Muri del convento (vicolo, fianchi, parapetti, comignoli, fasce del Laboratorio): la foto del muro alto del patio senza la colonna
     delle finestre (esterno_muro_lab.webp, tools/muro_lab_da_foto.py), a tutta altezza: v = quota / 13,85 m, così le file dei conci,
     il chiaro della cornice in cima e l'intonaco caduto in basso stanno alla quota vera; in orizzontale si ripete ogni 2,675 m,
     mescolata a chiazze con la sua copia specchiata perché la ripetizione non si veda.
   - Finestre delle fasce laterali: ritagli della stessa foto (vetro, telaio, davanzale) nei vani veri, come sul patio.
   - Terrazze e tetti: lastre di pietra grigio scuro, antiche, con le chiazze dei licheni (texture CC0 di Poly Haven).
   - Fianco sul vicolo: la pietra della facciata (giro 196).
   - Fasce, copertine e cappelli dei comignoli: pietra leccese. */
const LAB_W=2.675,LAB_H=13.85;
function convento(M){
const {THREE,TSL:T}=M,ZT=-3.73;
/* Velocità (giro 96): ogni tipo di materiale ha un solo grafo di nodi, condiviso da tutti i pezzi (un solo programma da compilare
   per tipo, invece di uno per pezzo); l'opacità della tela di ogni pezzo arriva da materialColor (colore × mappa del materiale).
   Pochi rumori per pixel: sono i calcoli più cari sul telefono. Texture a 512 px sul telefono (-tel.webp) */
const tess=(f,wt=THREE.RepeatWrapping,intera=f.startsWith("giardino_"))=>{const t=intera?M.texture(f):M.foto(f);   /* quelle del giardino intere anche sul telefono: si guardano da vicino */
  t.wrapS=THREE.RepeatWrapping;t.wrapT=wt;return t};
const p=T.positionWorld,N=T.normalWorld,lungo=T.mix(p.x,p.z,T.step(T.abs(N.z),T.abs(N.x))),
  /* due rumori a bassa frequenza, condivisi dai muri: chiazze larghe e chiazze medie */
  nL=T.mx_noise_float(p.mul(T.vec3(.16,.12,.16)).add(3.1)),nM=T.mx_noise_float(p.mul(T.vec3(.8,.5,.8)));
/* muri del convento (parapetti, comignoli, fianchi dell'edificio del Laboratorio): la foto del patio senza finestre. Sotto i 6 m la
   foto ha l'intonaco caduto del patio, che ripetuto fa una fila di macchie uguali: lì la stessa foto 6 m più in alto; piede sporcato a parte.
   Le scelte tra due campionature sono mescolanze, non select: un salto nelle uv lascia una riga sottile sul bordo */
function muroLab(){const t=tess('esterno_muro_lab.webp',THREE.ClampToEdgeWrapping),u=lungo.div(LAB_W),
    a=T.mix(T.texture(t,T.vec2(u,p.y.add(6).div(LAB_H).min(.993))),T.texture(t,T.vec2(u,p.y.div(LAB_H).min(.998))),T.step(6.5,p.y)).rgb,
    piede=T.smoothstep(1.6,.1,p.y.add(nM.mul(.5))),
    c=a.mul(nM.mul(.05).add(1)).mul(T.mix(T.vec3(1),T.vec3(.62,.56,.52),piede.mul(.8)));
  return {colore:c,rilievo:T.dot(a,T.vec3(.3,.5,.2))}}
/* pietra leccese di fasce e copertine: crema, macchie scure del tempo */
function leccese(){const bu=M.comune.buchi(p,N);return {colore:T.vec3(.62,.55,.43).mul(T.float(1).sub(T.smoothstep(-.1,.6,nM).mul(.2))).mul(bu.mul(2).add(1)),rilievo:nM.add(bu.mul(3))}}
/* terrazze e tetti (rifatti al giro 114 sui video dal drone): lastrico di pietra a filari stretti e irregolari, grigio bruno, con filari
   più chiari e il nero dei licheni a puntini, non a chiazze (Poly Haven, rustic_stone_wall_02, CC0: tetto_diff.webp, tessera 1,5 m presa a
   2,1). I filari corrono lungo x sui tetti alti e lungo z sulle terrazze sopra forni, patio e chiesa, come nelle riprese */
function terrazza(){const t=tess('tetto_diff.webp'),q=T.mix(T.vec2(p.z,p.x),T.vec2(p.x,p.z),T.step(-3.9,p.z)),
    n1=T.mx_noise_float(T.vec3(p.x,p.z,0).mul(.35)),n2=T.mx_noise_float(T.vec3(q.x.mul(.9),q.y.mul(4.5),0)),n3=T.mx_noise_float(T.vec3(p.x,p.z,4).mul(5)),
    tx=T.mix(T.texture(t,q.div(2.1)),T.texture(t,q.mul(T.vec2(-1,1)).div(3.3).add(.37)),T.smoothstep(-.12,.12,n1)).rgb,
    /* da lontano i filari sottili, tutti in un verso, sembravano legno: il disegno si smorza verso il grigio medio e restano chiazze e licheni (giro 123) */
    via=T.smoothstep(8,34,T.cameraPosition.sub(p).length()).mul(.78),l=T.mix(T.dot(tx,T.vec3(.3,.5,.2)),T.float(.19),via),
    licheni=T.smoothstep(.05,.7,n3.add(n1.mul(.6))),chiaro=T.smoothstep(.15,.5,n2.add(n3.mul(.3))).mul(via.oneMinus());
  let c=T.mix(tx,T.vec3(l).mul(T.vec3(1.03,1,.94)),T.mix(T.float(.86),T.float(1),via)).mul(l.sub(.19).mul(.7).add(1)).mul(.86);
  c=c.mul(n1.mul(.22).add(1)).mul(chiaro.mul(.28).add(.92));c=T.mix(c,T.vec3(.045,.043,.036),licheni.mul(.42));
  return {colore:c,rilievo:l.add(chiaro.mul(.1))}}
/* fianco sul vicolo (rifatto al giro 196: «fai matchare la qualità del muro del vicolo a quello della facciata»): la stessa pietra della facciata, conci, fughe e buchi.
   Per 30 m la tessera si ripeterebbe: due copie, una girata a specchio e spostata, si alternano a grandi zone. Sopra restano le chiazze slavate e annerite e l'umido
   che risale al piede. L'edificio alto (da z -3,7 in su) ha perso quasi tutta la tinta: crema con resti di rosa (giro 116) */
function fianco(){const t=tess('esterno_intonaco_a.webp',THREE.RepeatWrapping,true),
    a=T.mix(T.texture(t,T.vec2(lungo.div(TA[0]),p.y.div(TA[1]))),T.texture(t,T.vec2(lungo.negate().div(TA[0]).add(.43),p.y.div(TA[1]).add(.5))),T.smoothstep(-.05,.05,nL)).rgb.div(T.vec3(...MEDIA_A)),
    g=T.dot(a,T.vec3(.3,.5,.2)),bu=M.comune.buchi(p,N),
    piede=T.smoothstep(1.7,.1,p.y.sub(p.z.add(18.25).mul(.17).clamp(0,2.5)).add(nM.mul(.5))),   /* dal piede della strada, che sale */
    slavato=T.smoothstep(.05,.45,nL.add(nM.mul(.35))),annerito=T.smoothstep(.15,.55,nM.negate().sub(nL.mul(.3)));
  let c=T.vec3(...MEDIA_A).mul(1.13).mul(a).mul(nM.mul(.1).add(1));
  c=T.mix(c,T.vec3(.60,.36,.28).mul(a),slavato.mul(.4));c=T.mix(c,c.mul(T.vec3(.72,.67,.65)),annerito.mul(.5));
  c=T.mix(c,T.vec3(.60,.47,.35).mul(T.mix(T.vec3(g),a,.35)),T.step(-3.75,p.z).mul(T.smoothstep(.45,-.2,nM.mul(.7).add(nL.mul(.6))).mul(.55).add(.35)));
  c=T.mix(c,c.mul(T.vec3(.62,.56,.52)),piede.mul(.8));
  return {colore:c.mul(bu.mul(1.5).add(1)),rilievo:g.mul(.32).add(bu.mul(3.2))}}
/* asfalto vecchio (giro 115): grigio, schiarito a chiazze. La tela disegnata da vicino sembrava ghiaia: resta solo per
   le sfumature ai bordi */
function asfaltato(){const t=tess('intonaco_diff.webp'),q=T.vec2(p.x,p.z),a=T.texture(t,q.div(2.7)).r.div(.6),b=T.texture(t,T.vec2(p.z,p.x).div(.8).add(.3)).r.div(.6),
    n=T.mx_noise_float(T.vec3(p.x,p.z,2).mul(.55));
  return {colore:T.vec3(.172,.169,.163).mul(a.sub(1).mul(.55).add(1)).mul(b.sub(1).mul(.4).add(1)).mul(n.mul(.28).add(1)),rilievo:b}}
/* un grafo per tipo; cambia il materiale di un pezzo disegnato tenendo l'opacità della sua tela (sfumature, dissolvenza con lo zoom) */
const GRAFI={};
function grafo(f,forza){return GRAFI[f.name]??=(r=>({colore:T.vec4(r.colore,r.alfa?r.alfa.mul(T.materialColor.a):T.materialColor.a),normale:r.normale||T.bumpMap(r.rilievo,T.float(forza))}))(f())}
const nodo=(f,ruvido=.95,forza=.012)=>{const g=grafo(f,forza),m=new THREE.MeshStandardNodeMaterial({roughness:ruvido});m.colorNode=g.colore;m.normalNode=g.normale;return m};
function veste(o,f,ruvido=.95,forza=.012){const g=grafo(f,forza);[].concat(o.material).forEach(m=>{if(!m.isNodeMaterial)return;
  m.colorNode=g.colore;m.normalNode=g.normale;m.roughness=ruvido;m.color?.set(0xffffff);m.needsUpdate=true})}
M.S.traverse(o=>{if(!o.isMesh)return;const d=o.userData;
  if(d.fianco)veste(o,fianco);else if(d.rosa)veste(o,muroLab);else if(d.pietra)veste(o,leccese,.9,.008);else if(d.terrazza)veste(o,terrazza,.97,.02);else if(d.asfalto)veste(o,asfaltato,1,.01)});

/* --- le due fasce dell'edificio del Laboratorio ai lati di quella del patio: stesso muro, stessa altezza, stesse finestre ---
   Le colonne di finestre sono quelle della foto frontale dal drone (vicolo: x = 1,85; verso la chiesa: x = -8 e -9,68), le quote
   quelle della fascia centrale: in alto da 10,41 a 12,47 m, in basso fino a 8,93 m. Sopra la terrazza dietro la scala (6,6 m)
   la finestra bassa è una porta finestra; sopra il tetto verso la chiesa (7,3 m) le finestre basse partono 15 cm sopra il tetto.
   Ogni finestra è il ritaglio della finestra corrispondente della foto (FIN: [centro sul patio, larghezza, quota, altezza]),
   adattato al vano: vetro 10 cm dentro, spalle in pietra, davanzale di 6 cm */
const FAC={file:'muro_facciata.webp',a0:-2.33,a1:2.42,H:13.85},FIN={basso:[-.11,1.0,6.82,2.11],alto:[-.107,.97,10.41,2.06]},
  DAV={basso:[-.643,.42,6.735,6.79],alto:[-.64,.43,10.325,10.38]};
const VANI=[[1.85,6.62,2.31,'basso'],[1.85,10.41,2.06,'alto'],[-8,7.45,1.48,'basso'],[-9.68,7.45,1.48,'basso'],[-8,10.41,2.06,'alto'],[-9.68,10.41,2.06,'alto']];
const FACCIA=ZT-.08,muro=nodo(muroLab);
const G=new THREE.Group();M.S.add(G);
[[-0.9,5.08+0.3295*(ZT+0.275)+.4],[-11.8,-5.85]].forEach(([x0,x1])=>{const da=Math.min(x0,x1),a=Math.max(x0,x1);
  const fori=VANI.filter(([x])=>x>da&&x<a).map(([x,y0,h,k])=>({u:x-da,w:FIN[k][1],h,y0}));
  M.parete({da:[da,ZT],a:[a,ZT],h:LAB_H,sp:.16,mat:muro,fori,padre:G})});
/* ritaglio della foto: uv di ogni vertice (in coordinate del mondo) dalla finestra della foto k, messa nel vano [x, y0, h] */
const fotoMat=new THREE.MeshStandardNodeMaterial({map:M.foto(FAC.file),roughness:.9});
function ritaglio(geo,[x,y0,h,k]){const [c,,ys,hs]=FIN[k],q=geo.attributes.position,uv=geo.attributes.uv;
  for(let i=0;i<q.count;i++){const a=q.getX(i)-x+c,y=ys+(q.getY(i)-y0)*hs/h;uv.setXY(i,(a-FAC.a0)/(FAC.a1-FAC.a0),y/FAC.H)}return geo}
/* il vetro è la foto (con i suoi riflessi veri), un po' lucido: niente ripresa a 360°, che costa (giro 96) */
const vetro=new THREE.MeshStandardNodeMaterial({map:fotoMat.map,roughness:.35});
const spalla=M.pietra('tufo',0xe8d2aa,{rilievo:1.2});
VANI.forEach(f=>{const [x,y0,h,k]=f,w=FIN[k][1],t=.025;
  {const g=new THREE.PlaneGeometry(w,h);g.rotateY(Math.PI);g.translate(x,y0+h/2,FACCIA+.1);const me=new THREE.Mesh(ritaglio(g,f),vetro);me.receiveShadow=true;G.add(me)}
  [[x-w/2+t/2,t,y0,h],[x+w/2-t/2,t,y0,h],[x,w,y0+h-t,t],[x,w,y0,t]].forEach(([cx,ww,yy,hh])=>M.B(G,ww,hh,.1,spalla,cx,yy,FACCIA+.05));
  /* davanzale dalla foto: largo come quello vero, sporge 6 cm */
  const [u0,u1,b,tp]=DAV[k],dx=x-FIN[k][0],yb=y0-(FIN[k][2]-b),g=new THREE.BoxGeometry(u1-u0,tp-b,.08);
  g.translate((u0+u1)/2+dx,yb+(tp-b)/2,FACCIA-.02);const me=new THREE.Mesh(ritaglio(g,[x,y0,h,k]),fotoMat);me.castShadow=me.receiveShadow=true;G.add(me)});
/* le fasce ai lati della facciata sul patio si comportano come la facciata stessa (giro 98: un solo edificio): dal lato del patio
   sfumano con lo zoom, dal lato del Laboratorio le toglie lo spaccato del patio insieme alla facciata */
M.esterno?.(G,['laboratorio','patio'],'muro');M.lato?.(G,'patio:facciata');
/* ---------- retro e giardino (giri 114 e 165) ----------
   Dietro il Deposito l'edificio finisce: la porta in cima alla scala (P5) dà sul giardino. Misure rifatte al giro 165 su nove foto dal drone e da terra di
   Francesco (riferimento, non nel progetto), con un calcolo unico delle camere ancorato alla soglia di P5 (scan) e allo spigolo del tetto: scarto di pochi pixel.
   - Terreno: 2,62 m davanti a P5, sale piano verso il portale (4,2) e scende verso il fondo (1,8). Largo 7,5 m; dietro il gazebo rientra fino a z 20,4.
   - Retro grigio, conci consumati; due scale in muratura: quella lunga a ovest (17 alzate) e quella corta accanto al portale (8).
   - In fondo un corpo basso con la terrazza, dietro la facciata alta con l'arco e la nicchia a punta, e il corpo alto a sud.
   Ciò che sta nel giardino (palco, gazebo, salottini, piante) è una stanza per conto suo: prova/stanze/giardino.js. */
{const {LO,VX,VY,XS,BM,FV,ZR,KV,segue,E}=M.comune,XA=-10.97,CIMA=LAB_H;
const {terra,ripa}=GIA,ZM=17.05,ZG=20.4,XF=-21.3,XG=1.2;   /* quote del giardino e del muro a secco lungo x; ZM filo del muro a secco, ZG fondo della rientranza del gazebo (da XG al portale), XF corpo basso in fondo */
/* intonaco grigio consumato (giro 166): giardino_intonaco.webp a due scale: rosso l'intonaco con le sue crepe, verde la pietra sotto, blu dove l'intonaco resiste.
   In basso e a chiazze è caduto e si vede il tufo bruno a filari; colature scure dall'alto, muffa sul corpo in fondo */
const intonaco2=(()=>{const t=M.texture('giardino_intonaco.webp',{srgb:false,metri:1});return T.mix(T.texture(t,T.vec2(lungo,p.y).div(2.5)).rgb,T.texture(t,T.vec2(lungo.negate(),p.y).div(3.7).add(.41)).rgb,T.smoothstep(-.12,.12,nL))})();
/* conci: filari alti a, lunghi l, sfalsati; 1 sul giunto */
const giunti=(a,l,s=.02)=>{const f=p.y.div(a),k=f.floor(),x=lungo.div(l).add(k.mul(.5)).add(T.sin(k.mul(12.9)).mul(.21));return T.smoothstep(s/a,0,T.abs(T.fract(f).sub(.5)).sub(.5).abs()).max(T.smoothstep(s/l,0,T.abs(T.fract(x).sub(.5)).sub(.5).abs()))};
function retroGrigio(){const pl=intonaco2.r.mul(2),so=intonaco2.g.mul(2),g=giunti(.31,.62),fondo=T.step(p.x,-17),
     scuro=T.smoothstep(.1,.9,nM.mul(.6).add(nL)),alto=T.smoothstep(9,13.8,p.y.add(nM.mul(1.5))),
     cade=nM.mul(.75).add(nL.mul(.7)).add(T.smoothstep(7,3.2,p.y).mul(.42)).add(fondo.mul(.12)).sub(intonaco2.b.sub(.5).mul(1.5)),
     via=T.smoothstep(.56,.72,cade),orlo=T.smoothstep(.42,.57,cade).mul(via.oneMinus()),
     cola=T.smoothstep(.15,.6,T.mx_noise_float(T.vec3(lungo.mul(1.7),p.y.mul(.16),5.3)).add(alto.mul(.25)).add(nM.mul(.45)));
  /* il retro è beige rosato in basso e grigio in alto; in fondo la calce è chiara, con le colature nere (foto) */
  const base=T.mix(T.mix(T.vec3(.50,.44,.375),T.vec3(.445,.425,.405),T.smoothstep(4.5,9.5,p.y.add(nM.mul(2.2)))),T.vec3(.62,.59,.535),fondo.mul(T.smoothstep(4.8,6.2,p.y)));
  let c=T.mix(base.mul(pl.sub(1).mul(.95).add(1)),T.vec3(.42,.365,.295).mul(so.sub(1).mul(.9).add(1)),via);
  c=c.mul(g.mul(T.smoothstep(-.35,.4,nM)).mul(via.mul(.30).add(.10)).oneMinus()).mul(orlo.mul(-.16).add(1)).mul(scuro.mul(-.2).add(1)).mul(alto.mul(-.2).add(1)).mul(cola.mul(fondo.mul(-.22).sub(.24)).add(1));
  c=T.mix(c,c.mul(T.vec3(.72,.78,.58)),T.smoothstep(.1,.6,nM.add(nL.mul(.5))).mul(fondo).mul(.75));
  return {colore:c,rilievo:T.mix(pl.mul(.13).add(1),so.mul(.42).sub(g.mul(.4)),via)}}
/* cortile: terra battuta, ghiaia e ciuffi (Poly Haven, grass_path_2); sul terreno alto e sulle scarpate erba (leafy_grass). CC0.
   Dalle uv dei teli: u = opacità, v = quanta erba */
function cortile(){const t=tess('cortile_diff.webp'),e=tess('erba_diff.webp'),tt=tess('giardino_terra.webp'),q=T.vec2(p.x,p.z),
     /* giro 166: polvere chiara e sassolini dove si cammina, il prato rado di prima verso i bordi; davanti al bar la ghiaia bianca fine */
     terra1=T.mix(T.texture(tt,q.div(2.5)).rgb,T.texture(tt,T.vec2(p.z.negate(),p.x).div(3.4).add(.37)).rgb,T.smoothstep(-.15,.15,nL)),
     rado=T.smoothstep(-.25,.35,nM.add(nL.mul(.6)).add(T.smoothstep(2.2,3.6,T.abs(p.z.sub(13.2))).mul(.35)).add(T.smoothstep(-6,-12,p.x).mul(.3)).sub(.08)),
     a0=T.mix(terra1.mul(T.vec3(1.02,1,.98)).mul(T.smoothstep(-.1,.5,nL.sub(nM.mul(.3))).mul(.28).add(1)),T.texture(t,T.vec2(p.z.negate(),p.x).div(2.6).add(.2)).rgb.mul(T.vec3(1.75,1.55,1.4)),rado.mul(.8)),
     bianca=T.smoothstep(1.15,.6,T.vec2(p.x.sub(3.85).div(1.6),p.z.sub(16.5).div(.5)).length().add(nM.mul(.45))),
     a=T.mix(a0,T.vec3(T.dot(T.texture(tt,q.div(.95)).rgb,T.vec3(.3,.5,.2)).mul(1.55)).mul(T.vec3(1.12,1,.82)),bianca.mul(.8)),
    b=T.texture(e,q.div(1.7)).rgb,verde=T.smoothstep(.0,.5,nM.add(nL)).mul(.35),su=T.uv().y,
    pr=T.vec3(.058,.075,.032).mul(T.dot(b,T.vec3(.3,.5,.2)).mul(5).add(.25)),c=T.mix(T.mix(a,pr,verde.mul(rado).mul(bianca.oneMinus())),pr.mul(nM.mul(.2).add(nL.mul(.3)).add(1)),su);
  return {colore:c,rilievo:T.dot(c,T.vec3(.3,.5,.2)),alfa:T.uv().x}}
/* muro a secco (giro 166): pietre calcaree grigie con i giunti neri, sotto la roccia scavata; immagine e rilievo da tools/muri_giardino.py, uv in giri di 4 m da terra.
   Chiazze più calde e più scure larghe metri, perché la ripetizione non si veda; il verde scende dall'alto */
function muroSecco(){const a=T.texture(tess('giardino_muro.webp'),T.uv()).rgb,n=T.texture(M.texture('giardino_muro_nor.webp',{srgb:false,metri:1}),T.uv()).rgb,l=T.dot(a,T.vec3(.3,.5,.2)),
     q=p.y.sub(p.x.add(4.4).mul(.15).add(5.4).max(4.9)),verde=T.smoothstep(-.7,.1,q.add(nM.mul(.9))).mul(T.step(p.z,18.5)).mul(T.step(-17.8,p.x)),tono=nL.mul(.35).add(nM.mul(.22)).add(1);
  let c=a.mul(1.5).mul(tono).mul(T.mix(T.vec3(1),T.vec3(1.07,1,.88),T.smoothstep(.0,.6,nM.sub(nL.mul(.6)))));
  c=T.mix(c,c.mul(T.vec3(.62,.66,.5)),T.smoothstep(.2,.7,nM.mul(-1).add(nL.mul(.4))).mul(.6));
  return {colore:T.mix(c,T.vec3(.07,.10,.035).mul(l.mul(4).add(.3)),verde.mul(.7)),rilievo:l,normale:T.normalMap(n,T.vec2(1.1))}}
const x1=LO(ZR-.3)-.02;
const R=new THREE.Group();M.S.add(R);
/* finestre e porte: [x, larghezza, quota, altezza, tipo]; 'buco' = feritoia senza infisso */
const FR=[[1.7,1.0,10.0,2.3],[-3.5,1.0,9.85,2.3],[6.28,.58,11.7,.6],[1.7,1.08,5.75,2.3],[-3.47,1.05,5.85,2.25],[6.75,1.05,5.02,2.05,'porta'],[-5.475,.98,2.62,1.9,'aperta'],[-7.02,.3,6.2,.5,'buco'],[-10.74,.42,6.0,1.0,'buco']];
const grigio=nodo(retroGrigio);
M.parete({da:[XA,ZR-.15],a:[x1,ZR-.15],h:CIMA,base:1.5,sp:.3,mat:grigio,padre:R,fori:FR.map(([x,w,y0,h])=>({u:x-XA,w,h,y0}))});
const pietraL=nodo(leccese,.9,.008),legno=new THREE.MeshStandardNodeMaterial({color:0x4a2b22,roughness:.8}),scuro=new THREE.MeshStandardNodeMaterial({color:0x1c242b,roughness:.3}),ferro=new THREE.MeshStandardNodeMaterial({color:0x34302d,roughness:.7}),nero=new THREE.MeshStandardNodeMaterial({color:0x4b4842,roughness:1});
/* scala addossata al retro: piede in xp, n alzate a, pedate q verso s, larga l da ZR; pianerottolo fino a xf con il parapetto attorno. Gradini chiari (marmo e pietra), corpo e
   parapetto del materiale m, copertina annerita. b = terreno al piede */
const scala=(g,m,xp,s,n,a,q,l,xf)=>{const b=terra(xp),Y=b+n*a,x0=xp+s*(n-1)*q,G=[],C=[],z=ZR+l/2;
  for(let i=0;i<n-1;i++){const x=xp+s*(i+.5)*q,y=b+(i+1)*a;C.push([q-.03,y-.05-1.3,l,x,1.3,z]);G.push([q+.03,.05,l+.02,x-s*.015,y-.05,z])}
  C.push([Math.abs(xf-x0),Y-1.35,l,(xf+x0)/2,1.3,z]);G.push([Math.abs(xf-x0),.05,l+.02,(xf+x0)/2,Y-.05,z]);
  blocchi(M,G,pietraL,g);blocchi(M,C,m,g);
  const cima=u=>Math.min(b+1.12+u*a/q,Y+.98),L=Math.abs(xf-xp)+.12,p0=[xp-s*.12,ZR+l+.11],p1=[xf,ZR+l+.11];
  M.parete({da:p0,a:p1,h:cima,base:1.3,sp:.2,mat:m,padre:g});M.parete({da:p0,a:p1,h:u=>cima(u)+.06,base:cima,sp:.25,mat:nero,padre:g});
  blocchi(M,[[.2,Y+.98-1.3,l+.2,xf,1.3,ZR+l/2+.1]],m,g);blocchi(M,[[.25,.06,l+.2,xf,Y+.98,ZR+l/2+.1]],nero,g)};
{const LE=[],VE=[],PI2=[],FE=[],BU=[];
FR.forEach(([x,w,y,h,k])=>{if(k==='buco')return BU.push([w,h,.04,x,y,ZR-.24]);if(k==='aperta')return;if(k!=='porta')return infisso(LE,VE,PI2,x,w,y,h,ZR);
  LE.push([w,h,.05,x,y,ZR-.13]);[-1,1].forEach(q=>[.12,.56].forEach(v=>LE.push([w*.38,h*.36,.02,x+q*w*.245,y+h*v,ZR-.095])));LE.push([.02,h,.02,x,y,ZR-.1]);
  PI2.push([w+.1,.05,.34,x,y-.05,ZR-.05])});
/* P5: l'anta di fuori è aperta contro l'esterno, come nelle foto; soglia in pietra */
{const x=-5.985,y=2.64;LE.push([.05,1.86,.94,x,y,ZR+.47]);[[.1,.72],[.98,.76]].forEach(([v,h])=>[-1,1].forEach(k=>LE.push([.02,h,.7,x+k*.03,y+v,ZR+.47])));PI2.push([1.1,.06,.5,-5.475,2.58,ZR-.05]);
  /* dietro, le due ante della sala chiuse: dal giardino la sala è aperta dallo spaccato, e dal vano si vedevano i muri del patio */
  const AN=[];[-1,1].forEach(k=>{AN.push([.49,1.9,.05,-5.475+k*.247,2.62,ZR-.26]);[.12,1.02].forEach(v=>AN.push([.34,.74,.02,-5.475+k*.247,2.62+v,ZR-.225]))});blocchi(M,AN,legno.clone(),R).name='anteP5_fuori'}
/* pluviali: allo spigolo sul vicolo e poco oltre P5 */
[[8.2,4.0],[-9.85,2.3]].forEach(([x,y])=>FE.push([.11,13.3-y,.11,x,y,ZR+.08],[.24,.22,.2,x,13.25,ZR+.09]));
/* copertina in cima */
PI2.push([x1-XA+.2,.07,.42,(x1+XA)/2+.05,CIMA,ZR-.15]);
blocchi(M,LE,legno,R);blocchi(M,[...VE,...BU],scuro,R);blocchi(M,PI2,pietraL,R);blocchi(M,FE,ferro,R)}
/* giardino fino al muro a secco e al portale (non oltre: spuntava sul vicolo, giro 115). Dietro il muro a secco il terreno alto scende
   verso il vicolo e, tutto attorno, fino a terra; accanto al vicolo (e sotto, dove l'asfalto sfuma) una scarpata: prima muretto, muro e portale stavano a mezz'aria */
const suolo=nodo(cortile,1,.03),sm=(a,b,x)=>THREE.MathUtils.smoothstep(x,a,b),VE0=VX(15)+3.1;
const colle=(x,z)=>{const y=THREE.MathUtils.lerp(ripa(Math.min(x,9))-.1+.8*sm(ZM,21.5,z),VY(z),sm(9.5,13,x))*(1-sm(VE0,VE0+11,x))*(1-sm(26,39,z))*sm(-40,-33,x)-.04;return [x,y,sm(-.02,.5,y),1-.2*sm(11,13,x)*(1-sm(16.6,21,z))]};
const Bx=z=>XS(Math.max(z,ZR))-.05;   /* il bordo del vicolo: la terra finisce 5 cm sotto l'asfalto */
const piana=(c,z)=>{const x=Math.min(c,Bx(z));return [x,terra(x),1,.12*sm(3,-14,x)]};
const teli=[telo(M,[XF-.1,-17,-14,-11,-8,-5.5,-3,0,3,6,8.6,10,11.5,12.9],[ZR-.05,10.2,11.4,14,ZM],piana,suolo,R),telo(M,[XG-.2,4,7,10,12.9],[ZM,18.8,ZG],piana,suolo,R),
  telo(M,[-40,-36,-33,-27,-22,-17.4,-14,-9,-5,-1,XG],[ZM+.2,18.6,ZG+.2],colle,suolo,R),telo(M,[12.7,13,15,18.9,21,24,27,30],[16.4,18.6,ZG+.2],colle,suolo,R),telo(M,[-40,-36,-33,-27,-22,-17.4,-11,-5,1,6,9,10,11,12,13,15,18.9,21,24,27,30],[ZG+.2,22,24,27,30,33.5,37,39],colle,suolo,R)];
const scarpate=[[-3.73,-2,.5,3,5.5,8,10.5,13,16.62],[-20,-18,-16,-14,-11.95,-9.5,-7,-5,-3.73]].map(zs=>telo(M,[-1,0,1.2,3,5,7,9,11],zs,(d,z)=>{const y=VY(z)*(1-sm(0,11,d))-.04;return [d<0?Bx(z):BM(z)-.1+d,y,sm(-.02,.3,y),.8]},suolo,M.S));
/* terreno attorno (giro 116): in piano con i pavimenti, davanti scende fino ai piedi della gradinata; oltre il muretto a destra è già basso.
   Dello stesso materiale del terreno lontano del motore, che sta 75 cm più giù: lo fa dintorni.js, con alberi, case e paese (giro 117) */
const RIGHE=[-42,-39,-36,-33.5,-31.5,-30,-28.5,-27],piano=(x,z)=>Math.max(-.735,-.03+Math.min(0,1.12*VY(Math.min(z,-20)))*(z<=-20?1:0)-.69*(1-sm(-19.6,-18.3,x))*(1-sm(-20,-12,z)));
telo(M,[-174,-60,-38,-30,-24,-21,-19.6,-18.4,-9,0,6,20,60,166],[-181,-60,...RIGHE,-25.5,-24,-20,-16,-12,20,60,159],(x,z)=>[x,piano(x,z)],M.terra.material=dintorni(M,sera,(x,z)=>Math.max(piano(x,z),z>(x>XG?ZG:ZM)?colle(x,z)[1]:-1,x>BM(z)-.1&&z>-20&&z<16.6?VY(z)*(1-sm(0,11,x-BM(z)))-.04:-1),{ZE,ZT,ZR,X0,LO}),M.S).userData={senzaOmbra:true,terreno:true};
/* il bordo del sagrato verso la strada: muretto di pietra che cresce mano a mano che la strada scende; dalla rientranza in poi sporge di 30 cm */
{const g=new THREE.Group();M.S.add(g);E.slice(1).forEach((b,i)=>{const a=E[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);
    M.parete({da:a,a:b,h:b[0]<-5.5?.32:.05,base:u=>VY(a[1]+(b[1]-a[1])*u/l)-.1,sp:b[0]<-5.5?.34:.26,mat:M.comune.conci,padre:g})});fondi(M,g)}
/* muro a secco lungo il giardino; al gazebo rientra e in fondo diventa più alto: base intonacata, sopra pietre a secco verso il portale e conci di tufo dall'altra parte (foto) */
const secco=nodo(muroSecco,1,.05),cimaS=u=>ripa(u-17.6)+.06*Math.sin(u*2.3)+.05*Math.sin(u*5.1),cimaL=u=>ripa(XG)+.5*u/3.5,cimaF=u=>7.25+.12*Math.sin(u*1.9)+.07*Math.sin(u*4.7),pt=o=>GIA.uvPietre(o,terra);
pt(M.parete({da:[-17.6,ZM+.2],a:[XG+.2,ZM+.2],h:cimaS,base:1.2,sp:.5,mat:secco,padre:R}));
pt(M.parete({da:[XG,ZM],a:[XG,ZG+.2],h:cimaL,base:2.4,sp:.45,mat:secco,padre:R}));
pt(M.parete({da:[4.6,ZG+.2],a:[12.7,ZG+.2],h:cimaF,base:3,sp:.5,mat:secco,padre:R}));
/* la faccia con le pietre che sporgono (giro 166) */
[{da:[-17.6,ZM-.05],a:[XG+.225,ZM-.05],fuori:[0,-1],h:cimaS,base:m=>terra(m-17.6)-.1,terra:m=>terra(m-17.6)},
 {da:[XG+.225,ZM-.05],a:[XG+.225,ZG],fuori:[1,0],h:cimaL,base:()=>terra(XG)-.1,terra:()=>terra(XG),u0:.63},
 {da:[4.6,ZG-.05],a:[12.6,ZG-.05],fuori:[0,-1],h:cimaF,base:()=>5.2,terra:m=>terra(m+4.6),u0:.2,sporge:.1}].forEach(o=>M.metti(R,GIA.muroPietre(M,o),secco));
M.metti(R,GIA.sassi(M,mergeGeometries),secco);
/* il ciglio: terra ed erba arrivano fino alla faccia del muro, sopra le pietre (giro 167) */
telo(M,Array.from({length:48},(_,i)=>-17.6+i*.4),[ZM-.0,ZM+.13,ZM+.32],(x,z)=>[x,z>ZM+.2?colle(x,z)[1]+.01:cimaS(x+17.6)+(z>ZM+.05?.05:-.01),1,1],suolo,R);
/* muro dallo spigolo al portale e portale: arco, tettuccio, due ante scure con il ventaglio */
const chiaro=nodo(muroPortale);
function muroPortale(){const pl=intonaco2.r.mul(2),so=intonaco2.g.mul(2),g=giunti(.27,.52,.016).mul(T.smoothstep(-.45,.15,nM)),sporco=T.smoothstep(6.4,4.9,p.y.add(nM.mul(.8))),
    bianco=T.smoothstep(.1,.35,nM.add(nL.mul(.5)).add(intonaco2.b.sub(.5))).mul(T.step(17.5,p.z)).mul(T.step(p.y,6.6));   /* dietro il gazebo restano pezzi di intonaco bianco */
  const c=T.mix(T.vec3(.60,.50,.39).mul(so.sub(1).mul(.55).add(1)),T.vec3(.62,.60,.56).mul(pl.sub(1).mul(1.2).add(1)),bianco.mul(.75));
  return {colore:c.mul(g.mul(bianco.oneMinus()).mul(-.22).add(1)).mul(nM.mul(.14).add(1)).mul(sporco.mul(-.3).add(1)),rilievo:so.mul(.3).sub(g.mul(.4))}}
const PO=new THREE.Group();M.S.add(PO);   /* per conto suo: sta di lato al retro, e deve togliersi quando la vista passa di lì */
M.parete({da:[8.62,ZR-.1],a:[10.4,11.3],h:7.75,base:2.5,sp:.4,mat:chiaro,padre:PO});
M.parete({da:[4.6,ZG-.03],a:[12.5,ZG-.03],h:u=>5.35+.05*u,base:3,sp:.12,mat:chiaro,padre:R});M.parete({da:[XG,ZG+.18],a:[4.7,ZG+.18],h:u=>7.75+(u>1.4?.12:0),base:3,sp:.55,mat:chiaro,padre:R});
/* dal portale il muro prosegue lungo la strada */
M.parete({da:[12.43,17.0],a:[13.3,25.5],h:u=>7.9-.05*u-.55*Math.max(0,u-4.2),base:2.5,sp:.45,mat:chiaro,padre:PO});
const A0=[10.6,11.46],A1=[11.68,17.28],lp=Math.hypot(A1[0]-A0[0],A1[1]-A0[1]),ap=Math.atan2(-(A1[1]-A0[1]),A1[0]-A0[0]),uc=2.85,wp=2.7,yp=4.0,hp=4.67,cp=9.7;
M.parete({da:A0,a:A1,h:cp-.75,base:2.5,sp:1.9,mat:chiaro,padre:PO,fori:[{u:uc,w:wp,y0:yp,h:hp,arco:true}]});
{const PG=new THREE.Group();PG.position.set(A0[0],0,A0[1]);PG.rotation.y=ap;PO.add(PG);const imp=yp+hp-wp/2,L=[];
  /* sopra è una vasca: parapetto attorno e fondo più basso; copertina sottile */
  blocchi(M,[[lp,.75,.3,lp/2,cp-.75,.8],[lp,.75,.3,lp/2,cp-.75,-.8],[.3,.75,1.4,.15,cp-.75,0],[.3,.75,1.4,lp-.15,cp-.75,0]],chiaro,PG);
  blocchi(M,[[lp+.16,.07,.42,lp/2,cp,.8],[lp+.16,.07,.42,lp/2,cp,-.8],[.42,.07,1.3,.15,cp,0],[.42,.07,1.3,lp-.15,cp,0]],nero,PG);
  /* ante di legno scuro aperte verso il giardino, contro le spalle; traversa e ventaglio (lato strada, .6) */
  const zt=.55;L.push([wp-.04,.2,.12,uc,imp+.1,zt]);[-1,1].forEach(i=>{const x=uc+i*(wp/2-.07);L.push([.07,imp-yp,1.3,x,yp,zt-.75]);for(let k=0;k<3;k++)L.push([.05,.1,1.2,x-i*.05,yp+.25+k*1.15,zt-.75])});
  blocchi(M,L,legno,PG);
  const V=[];for(let i=0;i<7;i++){const t=(i-3)*.42;[[.13,wp/2-.42,.05,0,.3,0],[.2,.34,.05,0,.62,0],[.08,.2,.055,0,.24,0]].forEach(b=>V.push(new THREE.BoxGeometry(b[0],b[1],b[2]).translate(0,b[4]+b[1]/2,0).rotateZ(t)))}
  V.push(new THREE.CylinderGeometry(.26,.26,.07,18,1,false,-Math.PI/2,Math.PI).rotateX(Math.PI/2));
  const rosso=new THREE.MeshStandardNodeMaterial({color:0x8a4a38,roughness:.85}),v=M.metti(PG,mergeGeometries(V.map(g=>g.index?g.toNonIndexed():g)),rosso);v.position.set(uc,imp+.28,zt)}
/* il retro continua a ovest fino all'ala degli Istituti: stessa pietra, la scala lunga verso est, una porta e una feritoia alta */
{const O=new THREE.Group(),XI=-27.3,FO=[[-14.05,.8,10.1,1.7],[-18.9,.9,10.1,2.0],[-13.55,.5,4.85,1.95,'buco'],[-16.3,1.0,4.98,2.1,'porta']],LE=[],VE=[],PI2=[],BU=[];M.S.add(O);
  M.parete({da:[XI,ZR-.15],a:[XA,ZR-.15],h:CIMA,base:1.2,sp:.3,mat:grigio,padre:O,fori:FO.map(([x,w,y0,h])=>({u:x-XI,w,h,y0}))});
  FO.forEach(([x,w,y,h,k])=>k==='porta'?LE.push([w,h,.05,x,y,ZR-.13]):k?BU.push([w,h,.04,x,y,ZR-.12]):infisso(LE,VE,PI2,x,w,y,h,ZR));PI2.push([XA-XI,.07,.42,(XA+XI)/2,CIMA,ZR-.15]);
  scala(O,grigio,-11.3,-1,17,.173,.27,1.1,-17.6);PI2.push([.85,.06,.42,-13.6,7.25,ZR+.2]);
  /* corpo basso in fondo: due finestrelle con la grata, il passaggio buio, una porta murata; sopra la terrazza */
  const WF=[[14.58,.78,3.8,.7],[11.82,.74,3.8,.7]],PF=[14.8,1.55,1.5,1.95],ZS=16.55;
  M.parete({da:[XF,ZR],a:[XF,ZS],h:u=>5.55+.03*Math.sin(u*3),base:1,sp:.5,mat:grigio,padre:O,fori:[...WF.map(([z,w,y0,h])=>({u:z-ZR,w,h,y0})),{punti:GIA.VARCO.map(([a,b])=>[PF[0]-ZR+PF[1]/2-a*PF[1],PF[2]+b*PF[3]])}]});
  /* dentro, un vano buio chiuso da tutti i lati */
  blocchi(M,[[.05,2.4,2.6,XF-2.2,1.2,PF[0]],[2,.05,2.6,XF-1.25,3.55,PF[0]],[2,2.4,.05,XF-1.25,1.2,PF[0]-1.25],[2,2.4,.05,XF-1.25,1.2,PF[0]+1.25],[2,.05,2.6,XF-1.25,1.7,PF[0]]],new THREE.MeshStandardNodeMaterial({color:0x0d0b0a,roughness:1}),O);
  const FE=[];WF.forEach(([z,w,y,h])=>{BU.push([.05,h,w,XF-.2,y,z]);[-2,-1,0,1,2].forEach(k=>FE.push([.012,h,.012,XF+.16,y,z+k*w*.19]));[.17,.34,.5,.67,.84].forEach(k=>FE.push([.012,.012,w,XF+.16,y+h*k,z]))});
  PI2.push([.62,.1,ZS-ZR,XF,5.55,(ZR+ZS)/2]);   /* cornici sbeccate, architrave, pluviale e porta murata: in giardino.js (giro 166) */
  const lastrico=nodo(terrazza,.97,.02);blocchi(M,[[5.8,.1,ZS-ZR,XF-3.1,4.8,(ZR+ZS)/2]],lastrico,O);
  /* facciata alta in fondo: spalla più alta verso il retro, nicchia a punta, canna di camino tagliata, arco a rilievo con la finestra rossa */
  const XT=-27.26,FT=[[13.65,.7,8.4,1.2],[14.2,1.0,5.0,1.45],[12.0,.26,5.0,1.0]];
  M.parete({da:[XT,ZR-.1],a:[XT,ZS+.2],h:u=>u<1.55?12.35:u<5.7?11.75:11.75-.75*(u-5.7),base:0,sp:.3,mat:grigio,padre:O,fori:FT.map(([z,w,y0,h])=>({u:z-ZR+.1,w,h,y0}))});
  const GR=[[6.4,11.0,ZS-ZR,XT-3.4,0,(ZR+ZS)/2],[.26,12.35,1.5,XT+.26,0,10.1],[.42,4.15,.72,XT+.3,5.4,12.42]];BU.push([.05,1.2,.7,XT-.1,8.4,13.65],[.05,1.0,.26,XT-.1,5,12]);LE.push([.05,1.45,1.0,XT-.05,5,14.2]);
  for(let i=0;i<=12;i++){const t=Math.PI*i/12;GR.push([.1,.16,.36,XT+.18,5.4+1.55*Math.sin(t),13.2+2.0*Math.cos(t)])}
  {const ni=new THREE.Shape();ni.moveTo(-.42,0);ni.lineTo(.42,0);ni.lineTo(.42,1.35);ni.quadraticCurveTo(.38,1.8,0,2.15);ni.quadraticCurveTo(-.38,1.8,-.42,1.35);ni.lineTo(-.42,0);
    M.metti(O,new THREE.ShapeGeometry(ni,6).rotateY(Math.PI/2).translate(XT+.4,8.0,9.98),nero)}
  PI2.push([.5,.1,.9,XT+.5,7.92,9.98]);
  /* corpo alto a sud, con la terrazza e il parapetto; una finestra verso il giardino */
  const H=10.2,X1=-17.6,X0_=-34,Z1=24;GR.push([X1-X0_,H,Z1-ZS,(X0_+X1)/2,0,(ZS+Z1)/2],[X1-X0_,.95,.3,(X0_+X1)/2,H,ZS+.15],[X1-X0_,.95,.3,(X0_+X1)/2,H,Z1-.15],[.3,.95,Z1-ZS,X1-.15,H,(ZS+Z1)/2],[.3,.95,Z1-ZS,X0_+.15,H,(ZS+Z1)/2]);
  blocchi(M,[[X1-X0_-.6,.04,Z1-ZS-.6,(X0_+X1)/2,H,(ZS+Z1)/2]],lastrico,O);PI2.push([X1-X0_,.07,.4,(X0_+X1)/2,H+.95,ZS+.15],[.4,.07,Z1-ZS,X1-.15,H+.95,(ZS+Z1)/2]);BU.push([.85,1.35,.06,-19.6,7.7,ZS-.01]);PI2.push([1.05,.1,.2,-19.6,7.6,ZS-.06]);
  blocchi(M,GR,grigio,O);blocchi(M,FE,ferro,O);blocchi(M,BU,nero,O);
  blocchi(M,LE,legno,O);blocchi(M,VE,scuro,O);blocchi(M,PI2,pietraL,O);blocchi(M,[[.11,9,.11,-22.5,4.3,ZR+.08]],ferro,O);fondi(M,O);aFianco(M,O,'deposito',['laboratorio'],[2,14])}
scala(R,chiaro,4.45,1,8,.181,.236,1.5,8.35);
/* di sera le due lampade sul muro (foto): una calda e il faretto freddo. Un conto nel muro e nel terreno, nessuna luce in più */
{const acc=T.uniform(0),E=GIA.luce(T,acc,ZR);[grigio,suolo,secco,chiaro].forEach(m=>{m.emissiveNode=T.diffuseColor.rgb.mul(E)});M.allOra(h=>{acc.value=GIA.quantoSera(h)})}
/* pluviale all'angolo della facciata alta, sopra la terrazza dietro la scala */
blocchi(M,[[.11,6.6,.11,3.75,6.65,ZT-.17],[.24,.22,.2,3.75,13.2,ZT-.18]],ferro,G);
/* il terreno non fa ombra, ed è disegnato prima dell'asfalto, che in fondo al vicolo sfuma e deve lasciarlo vedere */
[...teli,...scarpate].forEach(t=>{t.userData.senzaOmbra=true;t.renderOrder=-1});scarpate.forEach(t=>{t.userData.aTerra=true});M.S.children.forEach(t=>{if(t.userData.asfalto)t.userData.aTerra=true});
fondi(M,PO);fondi(M,R);segue(PO,'deposito',[{x:10.6,z:11.46},{x:11.68,z:17.28}]);segue(R,'deposito',GIA.RETRO);segue(scarpate[0],'deposito');segue(scarpate[1],'patio');
/* muretto intonacato dall'altra parte del vicolo, con la copertina: segue la salita e la piega; sfuma in fondo */
function muretto(){return {colore:T.mix(T.vec3(.80,.72,.63),T.vec3(.88,.82,.74),T.step(.5,N.y)).mul(nM.mul(.06).add(1)),rilievo:nM,alfa:T.smoothstep(10.4,8.7,p.z)}}
{const m=nodo(muretto),A=[0,ZE-9],q=z=>[BM(z),z];
  [[[A[1],-26,-19.8]],[[-19.8,-16,-12,-8,-3.73],'patio'],[[-3.73,0,2.7],'laboratorio'],[[2.7,6.8,8.6,10.4],'deposito']].forEach(([zs,st])=>{const g=new THREE.Group();M.S.add(g);
    zs.slice(1).forEach((z1,i)=>{const z0=zs[i],da=q(z0),a=q(z1),l=Math.hypot(a[0]-da[0],z1-z0),su=y=>u=>VY(z0+(z1-z0)*u/l)+y;
      M.parete({da,a,h:su(.95),base:su(0),sp:.22,mat:m,padre:g});M.parete({da,a,h:su(1.03),base:su(.95),sp:.3,mat:m,padre:g})});
    fondi(M,g);g.traverse(o=>{o.userData.aTerra=true});if(st)segue(g,st);else M.esterno(g,[])})}
/* i piani alti sopra Laboratorio e Deposito hanno i loro solai: dalle finestre di sopra il sole non scende nelle sale (Francesco, giro 121). Un volume pieno
   dentro i muri, da sopra le volte al tetto: lo vede solo il sole (livello 1, NASCOSTO in prova/attrezzi.js) */
{const sh=new THREE.Shape([[-11.3,-3.4],[LO(-3.4)-.55,-3.4],[LO(8.9)-.55,8.9],[-11.3,8.9]].map(([x,z])=>new THREE.Vector2(x,-z))),
  g=new THREE.ExtrudeGeometry(sh,{depth:7.6,bevelEnabled:false}),s=M.metti(M.S,g.rotateX(-Math.PI/2).translate(0,5.1,0),M.std(0x000000,{side:THREE.DoubleSide}));
  s.name='solai';s.userData.contesto=true;s.layers.set(1);s.castShadow=true;s.receiveShadow=false}
/* infissi delle finestre sul vicolo (vani in stanze/esterno.js); il vetro non fa ombra: dal Deposito il sole deve entrare.
   Il muro accanto al Deposito è spesso 10 cm: lì l'infisso va a filo, o si vede la spalletta bianca della sala */
const acceso=new THREE.MeshStandardNodeMaterial({color:0x1c242b,roughness:.3,emissive:0xffd9a3,emissiveIntensity:0});
Object.entries(FV).forEach(([st,L])=>{const z0=L[0][0],V=new THREE.Group();M.S.add(V);V.userData.soloFuori=true;V.position.set(LO(z0),0,z0);V.rotation.y=Math.atan2(1,-.3295);
  /* la prima finestra è quella della sala: di sera da fuori si vede accesa, con gli orari dei faretti (giro 120) */
  const Q=L.map(([z,...r])=>[-(z-z0)*KV,...r]),n0=st==='deposito'?.07:0,v=finestre(M,V,Q.slice(0,1),[legno,acceso,pietraL],n0);v.userData.senzaOmbra=true;
  if(Q[1])finestre(M,V,Q.slice(1),[legno,scuro,pietraL],n0).userData.senzaOmbra=true;
  segue(V,st);M.allOra(h=>{v.material.emissiveIntensity=.55*sera(h)})})}
}
