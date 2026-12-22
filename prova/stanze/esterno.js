/* Esterno realistico (giri 66–67): la facciata sulla piazzetta dalle foto di Francesco del 19 dicembre 2026
   (tools/facciata_da_foto.py). Tutto il resto dell'esterno (lesena, terrazze, vicolo, sagrato, Laboratorio) resta quello
   disegnato in stanze/esterno.js: il modulo tiene geo, struttura e oggetti e aggiunge solo la facciata.
   - La foto copre il muro dallo spigolo sul vicolo (x = -0,3) alla lesena (x = -10,22), da terra alla copertina (8,27 m).
   - Portone e finestra sono vani veri: la foto ha i buchi, dentro ci sono le spalle e il fondo.
     Portone: le ante sono la foto ravvicinata del portone (esterno_portone.webp), 12 cm dentro il muro.
     Finestra: come quelle del patio, telaio in legno e vetro che specchia la piazzetta, 13 cm dentro; davanti l'inferriata
     di barre antracite opache (Francesco, 19 dicembre 2026).
   Misure in "a" = metri dallo spigolo sul vicolo verso la chiesa (x = -0,3 - a), quote da terra. La foto, presa da terra, accorcia
   le altezze: è stirata del 13% per arrivare agli 8,27 m, confermati dalla porticina misurata (circa 2 m, giro 78). */
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const ZE=-19.45,X0=-.3,LARGO=9.92,ALTO=8.27;
const PORTA={c:2.95,w:2.34,y0:0,h:3.89,arco:true},FIN={c:8.365,w:.93,y0:2.16,h:1.55};
/* porticina e finestrella del portone aperte (giro 68): si vede dentro e fuori; le stesse aperture sono nella testata dei forni */
const PORTICINA={c:3.26,w:.56,y0:.01,h:2.0},FINESTRELLA={c:3.825,w:.39,y0:2.65,h:.35};

export default {
  id:'esterno',titolo:'Esterno',
  tieni:['geo','struttura','oggetti'],
  viste:{occhio:{p:[-2.6,1.6,-27],t:[-7.5,4.2,-19.5]}},
  costruisci
};

/* contorno di un vano (in senso antiorario, in a e quota): rettangolo o con l'arco a tutto sesto in cima */
function contorno({c,w,y0,h,arco}){const x0=c-w/2,x1=c+w/2,P=[[x0,y0],[x1,y0]];
  if(arco){const r=w/2,yc=y0+h-r;P.push([x1,yc]);for(let i=1;i<24;i++){const t=Math.PI*i/24;P.push([c+r*Math.cos(t),yc+r*Math.sin(t)])}P.push([x0,yc])}
  else P.push([x1,y0+h],[x0,y0+h]);return P}

function costruisci(M){
const {THREE,S,B,C,std,foto,riflesso}=M;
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

/* facciata: la foto, con i due vani bucati (niente ombre: a un dito dal muro prenderebbe quella del muro stesso) */
const fac=new THREE.MeshStandardNodeMaterial({map:foto('esterno_facciata.webp'),roughness:.92});
piano([[0,0],[LARGO,0],[LARGO,ALTO],[0,ALTO]],[PORTA,FIN],-.012,fac,[0,LARGO,0,ALTO]);

/* portone: spalle e intradosso in pietra chiara come la cornice, ante dalla foto 12 cm dentro */
const pietraVano=std(0xd8cdb8,{roughness:.9});
spalle(PORTA,-.012,.12,pietraVano);
{const ante=new THREE.MeshStandardNodeMaterial({map:foto('esterno_portone.webp'),roughness:.8});
  const me=piano(contorno(PORTA),[PORTICINA,FINESTRELLA],.12,ante,[PORTA.c-PORTA.w/2,PORTA.c+PORTA.w/2,0,PORTA.h]);me.receiveShadow=true;
  /* lo spessore del portone attorno alle aperture, dalle ante fino al muro dei forni (filo interno a 33 cm) */
  const sp=std(0x3e2418,{roughness:.8});spalle(PORTICINA,.12,.33,sp);spalle(FINESTRELLA,.12,.33,sp,true)}

/* finestra: spalle intonacate, telaio in legno a due ante, vetro che specchia la piazzetta, inferriata davanti */
const {c,w,y0,h}=FIN,DV=.13,legno=std(0x5e3d27,{roughness:.6}),ferro=std(0x2e3032,{roughness:.85,metalness:.35});
spalle(FIN,-.012,DV+.02,std(0xc99482,{roughness:.95}));
/* davanzale in pietra, appena sporgente */
B(G,w+.12,.05,.2,pietraVano,...W(c,y0-.05,-.06).map((v,i)=>i===1?y0-.05:v));
{const vetro=riflesso({centro:[X0-c,1.8,ZE-4],min:[-16,0,-34],max:[2,14,ZE],colore:0x2c3238});
  const g=new THREE.PlaneGeometry(w-.02,h-.02);g.rotateY(Math.PI);const v=new THREE.Mesh(g,vetro);v.position.set(...W(c,y0+h/2,DV+.01));G.add(v)}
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
G.traverse(o=>{if(o.isMesh&&o.material===fac)o.receiveShadow=false});
/* ---------- chiesa, ala con la porticina, palazzo degli Istituti e campanile (giro 75) ----------
   Forme e proporzioni dalla foto frontale del sagrato e dalle viste dal drone (servono solo per le misure, non sono nel progetto):
   il portone (2,34 m) fa da metro in orizzontale. In verticale la foto, presa da terra, accorcia le altezze (dice 7,13 m dove
   la facciata è 8,27, confermati al giro 78 dalla porticina misurata): le quote lette sulla foto sono moltiplicate per K. Muri d'intonaco rosa dalle foto della facciata e del muro alto del patio (giro 77), pietra leccese procedurale. */
chiesa(M,G);
M.esterno?.(G,['zona-forni']);
/* chiesa, ala, Istituti e campanile restano pieni anche da vicino: si aprono solo se coprono la stanza che si guarda (giro 114) */
G.children.filter(o=>o.userData.chiesa).forEach(o=>aFianco(M,o,'zona-forni',['patio'],[-19.4,-6]));
convento(M);
}

/* edificio che sta a ovest delle stanze (oltre x = -11): copre 'id' e le altre in 'davanti' solo quando si guarda da quella parte */
function aFianco(M,o,id,davanti,[z0,z1]){M.esterno?.(o,[id],'muro',{es:[{x:-11,z:z0},{x:-11,z:z1}],davanti})}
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
  blocchi(M,LE,legno,padre);blocchi(M,PI2,pietra,padre);return M.metti(padre,mergeGeometries(VE.map(([w,h,,x,y,z])=>new M.THREE.PlaneGeometry(w,h).translate(x,y+h/2,z))),vetro)}
/* superficie a maglia: xs, zs = colonne e righe crescenti; f(x, z) dà [x, quota, u, v] */
function telo(M,xs,zs,f,m,padre){const {THREE}=M,P=[],I=[],UV=[],w=xs.length;zs.forEach(z=>xs.forEach(c=>{const [x,y,u=0,v=0]=f(c,z);P.push(x,y,z);UV.push(u,v)}));
  for(let j=0;j<zs.length-1;j++)for(let i=0;i<w-1;i++){const a=j*w+i;I.push(a,a+w,a+1,a+1,a+w,a+w+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();
  return M.metti(padre,g,m)}

const K=ALTO/7.13,Y=h=>h*K;
const MEDIA_A=[.415,.239,.196],MEDIA_B=[.542,.259,.181];
function chiesa(M,G){
const {THREE,TSL:T}=M,{ZR}=M.comune;
const B=(padre,w,h,d,m,x,y0,z)=>{const o=M.metti(padre,new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y0+h/2,z);return o};   /* come M.B, senza smusso: vedi blocchi() */
/* intonaco rosa dalle foto (giro 77): le stesse superfici della facciata sulla piazzetta (tessera A, 3,83 × 3,02 m) e del muro
   alto del patio (tessera B, 3 × 7,83 m, contrasto ridotto al 60%: è più segnata), da tools/intonaco_da_foto.py. UV in metri sul piano del muro (x o z, e la quota);
   le due tessere si alternano a grandi chiazze, così la ripetizione non si vede. Il colore è quello medio della facciata
   (tinta lo schiarisce o lo scurisce), la tessera porta solo il disegno; in basso resta il tufo dove l'intonaco è caduto. */
let TESSERE;
function rosaFoto(tinta=1,tufo=1){const p=T.positionWorld,N=T.normalWorld;
  if(!TESSERE){TESSERE=['a','b'].map(f=>{const t=M.foto('esterno_intonaco_'+f+'.webp');t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})}
  const u=T.mix(p.x,p.z,T.step(T.abs(N.z),T.abs(N.x))),
    a=T.texture(TESSERE[0],T.vec2(u.div(3.83),p.y.div(3.02))).rgb.div(T.vec3(...MEDIA_A)),
    b=T.texture(TESSERE[1],T.vec2(u.div(3.0).add(.37),p.y.div(7.83).add(.21))).rgb.div(T.vec3(...MEDIA_B)).sub(1).mul(.6).add(1),
    n1=T.mx_noise_float(p.mul(T.vec3(.17,.23,.17))),n2=T.mx_noise_float(p.mul(1.4)),n3=T.mx_noise_float(p.mul(7)),
    k=T.smoothstep(-.25,.25,n1),
    basso=T.smoothstep(1.4,.2,p.y.add(n2.mul(.6))).mul(T.smoothstep(-.1,.5,n2.add(n1).add(n3.mul(.3)))).mul(tufo);
  let c=T.mix(a,b,k).mul(T.mix(T.vec3(...MEDIA_A),T.vec3(...MEDIA_B),k.mul(.2))).mul(tinta);
  c=T.mix(c,T.vec3(.72,.64,.54),basso.mul(.7));
  return {colore:c,rilievo:T.dot(T.mix(a,b,k),T.vec3(.3,.5,.2)).mul(.5).add(n3.mul(.5)).add(T.mx_noise_float(p.mul(30)).mul(.3))}}
/* intonaco e pietra: la tinta sta nel colore del materiale e il grafo è uno solo per famiglia, quindi un programma solo (giro 97) */
let NODI_INT,NODI_PIE;
function intonaco(tinta=1){const m=new THREE.MeshStandardNodeMaterial({color:new THREE.Color(tinta,tinta,tinta),roughness:.95});
  if(!NODI_INT){const r=rosaFoto(T.materialColor.rgb,1);NODI_INT={colorNode:T.vec4(r.colore,1),normalNode:T.bumpMap(r.rilievo,T.float(.012))}}
  Object.assign(m,NODI_INT);return M.polvere?M.polvere(m,.3,.2):m}
/* pietra leccese delle lesene e delle cornici: crema, grana, qualche macchia */
function pietra(colore=0xd9ccb0){const m=new THREE.MeshStandardNodeMaterial({color:colore,roughness:.9}),p=T.positionWorld;
  if(!NODI_PIE){const n=T.mx_noise_float(p.mul(2.2)),g=T.mx_noise_float(p.mul(26));
    NODI_PIE={colorNode:T.vec4(T.materialColor.rgb.mul(g.mul(.06).add(1)).mul(T.float(1).sub(T.smoothstep(.2,.8,n).mul(.14))),1),
      normalNode:T.bumpMap(g.add(T.mx_noise_float(p.mul(9)).mul(.6)),T.float(.01))}}
  Object.assign(m,NODI_PIE);return M.polvere?M.polvere(m,.3,.2):m}
const rosa=intonaco(),rosaVivo=intonaco(1.06),leccese=pietra(),tufoTorre=pietra(0xcdbd9c),
  crema=pietra(0xd8c7a4),legno=M.std(0x4a2f20,{roughness:.75}),legnoChiaro=M.std(0x6a4a30,{roughness:.65}),buio=M.std(0x14110f,{roughness:1}),
  vetro=M.std(0x1f2a33,{roughness:.06,metalness:.3}),grigio=M.std(0x8d8a84,{roughness:.95});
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
/* --- chiesa: fronte tra le due lesene (x da -10,97 a -16,85), timpano, portale con la nicchia, finestra --- */
const XL=-10.22,XA=-10.97,XB=-16.85,XR=-17.6,XC=(XA+XB)/2,SP=.6,AP=Y(10.06),BT=Y(9.09);
const colmo=x=>BT+(AP-BT)*(1-Math.abs(x-XC)/((XL-XR)/2));
{const sh=[[XA,0],[XB,0],[XB,colmo(XB)],[XC,AP],[XA,colmo(XA)]].map(([x,y])=>new THREE.Vector2(x,y));
  const fin=[[XC-.6,Y(4.76)],[XC+.6,Y(4.76)],[XC+.6,Y(6.59)],[XC-.6,Y(6.59)]].map(([x,y])=>new THREE.Vector2(x,y));
  lastra(sh,[[new THREE.Vector2(XC-.675,0),new THREE.Vector2(XC+.675,0),new THREE.Vector2(XC+.675,Y(2.31)),new THREE.Vector2(XC-.675,Y(2.31))],fin],ZE,SP,rosaVivo)}
/* lesene con zoccolo e capitello, fascia tra le lesene, cornici inclinate del timpano */
[[XL,XA],[XB,XR]].forEach(([x0,x1])=>{const xc=(x0+x1)/2,w=Math.abs(x1-x0);
  B(g,w+.08,Y(.45),.56,leccese,xc,0,ZE+.12);B(g,w,Y(8.52),.5,leccese,xc,0,ZE+.13);B(g,w+.12,Y(.57),.6,leccese,xc,Y(8.52),ZE+.1)});
B(g,XA-XB,Y(.33),.24,leccese,XC,Y(8.17),ZE+.02);
[[XL+.06,XC],[XR-.06,XC]].forEach(([x0,xc])=>{const y0=BT-.02,dx=xc-x0,dy=AP-y0,L=Math.hypot(dx,dy)+.25,hh=Y(.26);
  B(g,L,hh,.62,leccese,(x0+xc)/2,(y0+AP)/2-hh/2+.1,ZE+.08).rotation.z=Math.atan(dy/dx)});
/* portale: cornice di pietra con l'arco e la nicchia nella lunetta, porta di legno a riquadri 25 cm dentro */
{const fr=lastra(cornice(XC,2.1,Y(3.93),1.35,Y(2.31)),[arcata(XC,.5,Y(2.75),Y(3.45))],ZE-.12,.13,leccese);
  B(g,.46,Y(.7)-.02,.12,buio,XC,Y(2.75)+.01,ZE+.05);
  B(g,1.35,Y(2.31),.06,legno,XC,0,ZE+.25);
  [-1,1].forEach(s=>[.25,.62,.97].forEach(k=>B(g,.5,Y(.26),.03,legnoChiaro,XC+s*.33,Y(2.31)*k-Y(.13),ZE+.215)));
  B(g,.02,Y(2.31),.03,buio,XC,0,ZE+.215)}
/* finestra: telaio di legno a due ante, vetro, davanzale */
{const y0=Y(4.76),h=Y(1.83),w=1.2;B(g,w,h,.02,vetro,XC,y0,ZE+.3);
  [[XC-w/2+.04],[XC+w/2-.04],[XC]].forEach(([x])=>B(g,.07,h,.07,legnoChiaro,x,y0,ZE+.26));
  [y0,y0+h-.07,y0+h*.7].forEach(y=>B(g,w,.07,.07,legnoChiaro,XC,y,ZE+.26));
  B(g,w+.16,.07,.3,leccese,XC,y0-.07,ZE-.02)}
/* corpo della chiesa dietro la facciata, con il tetto piano grigio */
B(g,XA-XB,Y(8.5),13.4,rosa,XC,0,ZE+SP+6.7);tetto(B(g,XA-XB-.1,.12,13.3,grigio,XC,Y(8.5),ZE+SP+6.7));
[XA-.12,XB+.12].forEach(x=>B(g,.24,.45,13.4,rosa,x,Y(8.5)+.1,ZE+SP+6.7));

/* --- ala che viene avanti a destra della chiesa: porticina ad arco con la cornice di pietra, targa bianca, cornicione --- */
const XW=-17.9,ZW=ZE-4.8,HW=5,LW=4.3;   /* giro 114: alta 5 m e larga 4,3, dal video del drone (prima 8 × 6): sul suo tetto si apre la porta degli Istituti */
M.parete({da:[XW,ZW],a:[XW,ZE],h:HW,sp:.6,mat:rosa,fori:[{u:3.8,w:.86,h:Y(2.45),arco:true}],padre:g});
{const f=new THREE.Group();f.position.set(XW+.3,0,ZW+3.8);f.rotation.y=-Math.PI/2;g.add(f);
  lastra(cornice(0,1.3,Y(2.45)+.22,.86,Y(2.45),true),[],-.12,.13,leccese,f);
  lastra(arcata(0,.86,0,Y(2.45)),[],.2,.05,legno,f);
  B(g,.04,Y(.95),1.0,M.std(0xf1efe8,{roughness:.6}),XW+.32,Y(2.3),ZW+2.4)}
B(g,LW,HW-.45,4.8,rosa,XW-.3-LW/2,0,ZW+2.4);tetto(B(g,LW-.1,.1,4.7,grigio,XW-.3-LW/2,HW-.45,ZW+2.4));
B(g,LW,.45,.3,rosa,XW-.3-LW/2,HW-.45,ZW+.15);B(g,.3,.45,4.5,rosa,XW-.15-LW,HW-.45,ZW+2.55);B(g,.42,.08,4.8,leccese,XW-.15-LW,HW,ZW+2.4);
B(g,.72,.1,4.95,leccese,XW,HW,ZW+2.32);B(g,LW+.1,.08,.42,leccese,XW-.3-LW/2,HW,ZW+.15);
/* muretto più basso che continua verso la strada */
B(g,.45,1.6,4.2,rosa,XW,0,ZW-2.1);B(g,.55,.1,4.2,leccese,XW,1.6,ZW-2.1);

/* --- palazzo degli Istituti (rifatto al giro 114 sui video dal drone, che servono solo da riferimento) ---
   Ha la forma di una L: il fronte sul sagrato (x da -17,6 a -31,5, profondo 6 m) e un'ala lunga che torna indietro fino al filo del
   retro (z = 9,35), larga 7 m. Tra l'ala, la chiesa e il corpo dietro resta il chiostro, aperto. Intonaco arancio bruciato, consumato;
   finestre alte con la cornice chiara, la fascia della scritta, sul tetto le volte a cuscino con i canali scuri in mezzo. */
{const x0=XR,x1=-31.5,HI=Y(11.1),ZF=ZE+6,XI=-24.5;
  /* arancio bruciato, più scuro a chiazze e colature, con l'intonaco che manca (calce e tufo chiari) in basso e sul fianco */
  const arancio=new THREE.MeshStandardNodeMaterial({roughness:.95});{const r=rosaFoto(1,0),p=T.positionWorld,l=T.dot(r.colore,T.vec3(.3,.5,.2)).div(.29),a=T.mx_noise_float(p.mul(T.vec3(.3,.22,.3)).add(7.3)),b=T.mx_noise_float(p.mul(T.vec3(1.3,.8,1.3))),c=T.mx_noise_float(p.mul(5)),
      cola=T.smoothstep(.0,.6,T.mx_noise_float(p.mul(T.vec3(1.6,.12,1.6)))),nudo=T.smoothstep(.30,.42,a.add(b.mul(.35)).add(c.mul(.12)).add(T.smoothstep(4.5,.5,p.y).mul(.22)).sub(T.smoothstep(8,11,p.y).mul(.35)));
    const t=T.vec3(.42,.135,.055).mul(T.mix(T.float(1),l,.8)).mul(b.mul(.22).add(1)).mul(cola.mul(-.35).add(1)),n=T.vec3(.50,.40,.30).mul(l.mul(.6).add(.4)).mul(c.mul(.2).add(1));
    arancio.colorNode=T.vec4(T.mix(t,n,nudo.mul(.85)),1);arancio.normalNode=T.bumpMap(r.rilievo.sub(nudo.mul(.6)),T.float(.012))}
  const calce=intonaco();calce.color.setRGB(1.15,1.6,1.75);
  /* fronte e fianco lungo: muri veri con i vani; dietro, i corpi pieni */
  const FF=[[-19.95,1,9.3,1.35],[-23.9,1,9.3,1.35],[-28.3,1,9.3,1.35],[-18.35,.7,5.2,1.1],[-20.5,.75,5.05,1.9],[-22.7,.62,5.75,.95],[-24.4,.62,5.75,.95],[-25.8,.62,5.75,.95],[-27.7,.8,5.1,2.3],[-29.9,.62,5.7,1],[-24.3,.6,3.1,.7],[-26,.6,3.1,.7]],
    FL=[-17.2,-13,-8.6,-4.2,.3,5].map(z=>[z,1,9.2,1.4]).concat([-15,-11,-9.4,-5.8,-2.2,2.4,6.6].map((z,i)=>[z,i%3?.75:.9,5.2,i%3?1.2:2.1]),[-16.4,-7.5,-.5].map(z=>[z,.6,3,.8]));
  M.parete({da:[x1,ZE+.15],a:[x0,ZE+.15],h:HI,sp:.3,mat:arancio,padre:g,fori:FF.map(([x,w,y0,h])=>({u:x-x1,w,h,y0}))});
  M.parete({da:[x1+.15,ZE+.3],a:[x1+.15,ZR],h:HI,sp:.3,mat:arancio,padre:g,fori:FL.map(([z,w,y0,h])=>({u:z-ZE-.3,w,h,y0}))});
  B(g,x0-x1-.35,HI-.05,ZF-ZE-.35,arancio,(x0+x1)/2+.17,0,(ZE+ZF)/2+.17);B(g,XI-x1-.35,HI-.05,ZR-ZF,crema,(XI+x1)/2+.17,0,(ZF+ZR)/2);
  const TINTE=[legno,vetro,leccese];
  const fr=new THREE.Group();fr.rotation.y=Math.PI;fr.position.set(0,0,ZE);g.add(fr);finestre(M,fr,FF.map(([x,w,y,h],i)=>[-x,w,y,h,i<3||i===4]),TINTE,-.02);
  const fl=new THREE.Group();fl.rotation.y=-Math.PI/2;fl.position.set(x1,0,0);g.add(fl);finestre(M,fl,FL.map((f,i)=>[...f,i<6]),TINTE,-.02);
  /* intonaco caduto e rappezzi chiari attorno alla porta sul tetto dell'ala */
  {const V=P=>P.map(q=>new THREE.Vector2(...q)),sh=new THREE.Shape(V([[19.35,5.05],[21.6,5.05],[21.52,5.5],[21.7,5.8],[21.62,6.4],[21.8,6.7],[21.6,7.05],[21.66,7.4],[21.3,7.52],[21.1,7.7],[20.7,7.62],[20.3,7.74],[19.9,7.58],[19.5,7.64],[19.4,7.2],[19.22,6.9],[19.36,6.4],[19.2,5.9],[19.33,5.5]]));sh.holes.push(new THREE.Path(V([[20.1,5.06],[20.1,6.95],[20.9,6.95],[20.9,5.06]])));
    const m=new THREE.Mesh(new THREE.ShapeGeometry(sh),calce);m.position.z=.008;m.receiveShadow=true;fr.add(m)}
  /* la scritta: lettere consumate, quasi del colore della fascia */
  {const c=document.createElement('canvas');c.width=1024;c.height=112;const q=c.getContext('2d');q.fillStyle='#cdb896';q.fillRect(0,0,1024,112);
    let k=7;const rn=()=>(k=(k*16807)%2147483647)/2147483647;
    q.fillStyle='#8d6b4c';q.font='700 58px Georgia,serif';q.textAlign='center';q.textBaseline='middle';q.fillText('ISTITUTI PROVINCIALI DI BENEFICENZA',512,58,960);
    for(let i=0;i<1500;i++){q.fillStyle=`rgba(${rn()<.6?'205,184,150':'150,92,58'},${.12+rn()*.4})`;q.beginPath();q.ellipse(rn()*1024,rn()*112,1+rn()*9,1+rn()*4,0,0,7);q.fill()}
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
    const m=new THREE.Mesh(new THREE.PlaneGeometry(11.7,1.28),M.std(0xffffff,{map:t,roughness:.95}));m.position.set(24.1,11.72,.03);m.receiveShadow=true;fr.add(m)}
  /* cornicione sottile e scuro, tetto a volte: quattro sul fronte, due file lungo l'ala */
  B(g,x0-x1+.3,.16,.45,tufoTorre,(x0+x1)/2,HI,ZE+.05);B(g,.45,.16,ZR-ZE,tufoTorre,x1+.05,HI,(ZE+ZR)/2);B(g,.35,.3,ZF-ZE,tufoTorre,x0-.17,HI,(ZE+ZF)/2);B(g,.35,.3,ZR-ZF,tufoTorre,XI-.17,HI,(ZF+ZR)/2);B(g,XI*-1+x0,.3,.35,tufoTorre,(x0+XI)/2,HI,ZF-.17);
  const passi=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n),gobba=t=>1-(2*(t%1)-1)**4;   /* gobba: 0 ai bordi della volta, 1 in mezzo */
  const volte=(a0,a1,c0,c1,na,nc)=>{const da=(a1-a0)/na,dc=(c1-c0)/nc;
    tetto(telo(M,passi(a0,a1,na*6),passi(c0,c1,nc*6),(x,z)=>[x,HI+.05+.34*gobba((x-a0)/da)*gobba((z-c0)/dc)],grigio,g));
    for(let i=1;i<na;i++)B(g,.13,.05,c1-c0,buio,a0+da*i,HI+.06,(c0+c1)/2);for(let j=1;j<nc;j++)B(g,a1-a0,.05,.13,buio,(a0+a1)/2,HI+.06,c0+dc*j)};
  volte(x1,x0,ZE,ZF,4,1);volte(x1,XI,ZF,ZR,2,5);
  /* --- il convento continua dietro la chiesa (giro 114): il blocco della scala, più basso, e il corpo color crema fino all'ala.
     Con l'edificio del Laboratorio fa un solo tetto; copre Laboratorio e Deposito e sfuma con lo zoom come gli altri fianchi --- */
  const O=new THREE.Group();M.S.add(O);const H=LAB_H,ZT=-3.73,XS=-16.7,ZC=-.8,xa=XA-.02;
  B(O,xa-XS,11.2,3.6,rosa,(xa+XS)/2,0,ZT+1.8);tetto(B(O,xa-XS-.1,.1,3.5,grigio,(xa+XS)/2,11.2,ZT+1.8));B(O,xa-XS,.5,.25,rosa,(xa+XS)/2,11.2,ZT+.12);B(O,xa-XS+.05,.07,.4,leccese,(xa+XS)/2,11.7,ZT+.12);
  B(O,xa-XS,H-.8,ZR-.35-ZT-3.6,rosa,(xa+XS)/2,0,(ZT+3.6+ZR-.35)/2);tetto(B(O,xa-XS-.1,.1,ZR-.45-ZT-3.6,grigio,(xa+XS)/2,H-.8,(ZT+3.6+ZR-.35)/2));B(O,xa-XS,.8,.25,rosa,(xa+XS)/2,H-.8,ZT+3.72);
  B(O,XS-XI,H-.8,ZR-.35-ZC-.3,crema,(XS+XI)/2,0,(ZC+.3+ZR-.35)/2);tetto(B(O,XS-XI-.1,.1,ZR-.65-ZC,grigio,(XS+XI)/2,H-.8,(ZC+ZR-.05)/2));
  const FC=[[-18.3,.7,11,.8],[-21.8,.7,11,.8],[-18.6,.7,7.3,.8],[-22.3,.7,7.3,.8],[-18.6,.55,4.8,.5],[-21.8,.7,4.6,.7]];
  M.parete({da:[XI,ZC+.15],a:[XS,ZC+.15],h:H,sp:.3,mat:crema,padre:O,fori:FC.map(([x,w,y0,h])=>({u:x-XI,w,h,y0}))});
  B(O,.25,.8,ZT+3.6-ZC,crema,XS-.1,H-.8,(ZT+3.6+ZC)/2);B(O,.25,.8,ZR-ZC,crema,XI+.12,H-.8,(ZC+ZR)/2);
  B(O,xa-XI,.07,.4,leccese,(xa+XI)/2,H+.001,ZT+3.72);B(O,XS-XI,.07,.44,leccese,(XS+XI)/2,H,ZC+.15);
  const fc=new THREE.Group();fc.rotation.y=Math.PI;fc.position.set(0,0,ZC);O.add(fc);finestre(M,fc,FC.map(([x,...r])=>[-x,...r]),TINTE,-.02);
  const fs=new THREE.Group();fs.rotation.y=Math.PI;fs.position.set(0,0,ZT-.26);O.add(fs);finestre(M,fs,[[13.6,.8,9,.8]],TINTE,-.08);
  B(O,1.1,1.5,.9,M.std(0xc9ccce,{roughness:.6}),-13.9,11.3,ZT+2.2);
  fondi(M,O);aFianco(M,O,'laboratorio',['deposito','patio'],[-3.7,9.3])}

/* --- campanile (rifatto al giro 115 sulle foto di Francesco, solo riferimento): sta sul tetto degli Istituti, vicino allo spigolo verso la
   chiesa. Fusto di tufo 1,05 × 1,80 m attraversato da un arco alto e stretto che guarda a est e a ovest; verso la piazzetta e verso il retro
   è pieno. Cornicetta all'imposta, gronda sporgente, tetto a quattro falde incurvate. Posto e misure: camera calcolata dalla foto del fronte --- */
{const x=-18.4,z=-14.6,LX=1.05,LZ=1.8,H=15.98,w=.62,ys=13.3,ya=15.62,yi=ya-w/2,tufo=pietra(0xc6b29c),l=(LZ-w)/2;   /* ys, yi, ya: soglia, imposta e cima dell'arco */
  M.parete({da:[x,z-LZ/2],a:[x,z+LZ/2],h:H,base:12.6,sp:LX,mat:tufo,padre:g,fori:[{u:LZ/2,w,y0:ys,h:ya-ys,arco:true}]});
  [-1,1].forEach(k=>{B(g,LX+.07,.06,.035,tufo,x,yi,z+k*(LZ/2+.017));[-1,1].forEach(q=>B(g,.035,.06,l,tufo,x+k*(LX/2+.017),yi,z+q*(w+l)/2))});
  B(g,.07,.09,.04,buio,x-.12,yi-.5,z-LZ/2);
  B(g,LX+.1,.1,LZ+.1,leccese,x,H-.02,z);B(g,LX+.4,.06,LZ+.4,tufoTorre,x,H+.08,z);
  const falde=new THREE.LatheGeometry([[1,0],[.8,.15],[.61,.35],[.44,.6],[.27,.83],[.12,.96],[.08,1.05],[0,1.06]].map(([r,y])=>new THREE.Vector2(r*Math.SQRT2,y)),4,Math.PI/4)
    .toNonIndexed().scale(LX/2+.19,1,LZ/2+.19).translate(x,H+.14,z);falde.computeVertexNormals();tetto(M.metti(g,falde,grigio))}
fondi(M,g);

/* --- sagrato davanti alla chiesa e all'ala (a terra: non sfuma con lo zoom): lastre chiare in file parallele alla facciata, giunti sfalsati, gradino sul davanti --- */
{const m=new THREE.MeshStandardNodeMaterial({color:0xdad3c5,roughness:.85}),p=T.positionWorld,u=p.x.div(.62),v=p.z.div(.42),
    fila=T.floor(v),uu=u.add(T.fract(fila.mul(.37)).mul(.9)),giunto=T.max(T.smoothstep(.035,0,T.fract(uu)).add(T.smoothstep(.965,1,T.fract(uu))),T.smoothstep(.05,0,T.fract(v)).add(T.smoothstep(.95,1,T.fract(v)))),
    tono=T.mx_noise_float(T.vec3(T.floor(uu),fila,0).mul(.7)).mul(.06),n=T.mx_noise_float(p.mul(3)).mul(.05);
  m.colorNode=T.vec4(T.materialColor.rgb.mul(T.float(1).add(tono).add(n)).mul(T.float(1).sub(T.min(giunto,1).mul(.22))),1);
  const s=new THREE.Mesh(new THREE.PlaneGeometry(14,7.8),m);s.rotation.x=-Math.PI/2;s.position.set(-16.8,.015,ZE-3.9);s.receiveShadow=true;M.S.add(s);
  B(M.S,14,.14,.35,leccese,-16.8,0,ZE-7.8-.175)}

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
   - Fianco sul vicolo: intonaco consumato CC0 tinto del rosa della foto (la foto ripetuta si vedeva incollata).
   - Fasce, copertine e cappelli dei comignoli: pietra leccese. */
const LAB_W=2.675,LAB_H=13.85;
function convento(M){
const {THREE,TSL:T}=M,ZT=-3.73;
/* Velocità (giro 96): ogni tipo di materiale ha un solo grafo di nodi, condiviso da tutti i pezzi (un solo programma da compilare
   per tipo, invece di uno per pezzo); l'opacità della tela di ogni pezzo arriva da materialColor (colore × mappa del materiale).
   Pochi rumori per pixel: sono i calcoli più cari sul telefono. Texture a 512 px sul telefono (-tel.webp) */
const tess=(f,wt=THREE.RepeatWrapping)=>{const t=M.foto(f);t.wrapS=THREE.RepeatWrapping;t.wrapT=wt;return t};
const p=T.positionWorld,N=T.normalWorld,lungo=T.mix(p.x,p.z,T.step(T.abs(N.z),T.abs(N.x))),
  /* due rumori a bassa frequenza, condivisi dai muri: chiazze larghe e chiazze medie */
  nL=T.mx_noise_float(p.mul(T.vec3(.16,.12,.16)).add(3.1)),nM=T.mx_noise_float(p.mul(T.vec3(.8,.5,.8))),
  /* intonaco consumato a due scale (intonaco_diff.webp, media 0,6): 1 = tinta piena */
  consumato=(t=>T.mix(T.texture(t,T.vec2(lungo,p.y).div(2)).r,T.texture(t,T.vec2(lungo.negate(),p.y).div(3.3).add(.41)).r,T.smoothstep(-.1,.1,nL)).div(.6))(tess('intonaco_diff.webp'));
/* muri del convento (parapetti, comignoli, fianchi dell'edificio del Laboratorio): la foto del patio senza finestre. Sotto i 6 m la
   foto ha l'intonaco caduto del patio, che ripetuto fa una fila di macchie uguali: lì la stessa foto 6 m più in alto; piede sporcato a parte.
   Le scelte tra due campionature sono mescolanze, non select: un salto nelle uv lascia una riga sottile sul bordo */
function muroLab(){const t=tess('esterno_muro_lab.webp',THREE.ClampToEdgeWrapping),u=lungo.div(LAB_W),
    a=T.mix(T.texture(t,T.vec2(u,p.y.add(6).div(LAB_H).min(.993))),T.texture(t,T.vec2(u,p.y.div(LAB_H).min(.998))),T.step(6.5,p.y)).rgb,
    piede=T.smoothstep(1.6,.1,p.y.add(nM.mul(.5))),
    c=a.mul(nM.mul(.05).add(1)).mul(T.mix(T.vec3(1),T.vec3(.62,.56,.52),piede.mul(.8)));
  return {colore:c,rilievo:T.dot(a,T.vec3(.3,.5,.2))}}
/* pietra leccese di fasce e copertine: crema, macchie scure del tempo */
function leccese(){return {colore:T.vec3(.62,.55,.43).mul(T.float(1).sub(T.smoothstep(-.1,.6,nM).mul(.2))),rilievo:nM}}
/* terrazze e tetti (rifatti al giro 114 sui video dal drone): lastrico di pietra a filari stretti e irregolari, grigio bruno, con filari
   più chiari e il nero dei licheni a puntini, non a chiazze (Poly Haven, rustic_stone_wall_02, CC0: tetto_diff.webp, tessera 1,5 m presa a
   2,1). I filari corrono lungo x sui tetti alti e lungo z sulle terrazze sopra forni, patio e chiesa, come nelle riprese */
function terrazza(){const t=tess('tetto_diff.webp'),q=T.mix(T.vec2(p.z,p.x),T.vec2(p.x,p.z),T.step(-3.9,p.z)),
    n1=T.mx_noise_float(T.vec3(p.x,p.z,0).mul(.35)),n2=T.mx_noise_float(T.vec3(q.x.mul(.9),q.y.mul(4.5),0)),n3=T.mx_noise_float(T.vec3(p.x,p.z,4).mul(5)),
    tx=T.mix(T.texture(t,q.div(2.1)),T.texture(t,q.mul(T.vec2(-1,1)).div(3.3).add(.37)),T.smoothstep(-.12,.12,n1)).rgb,l=T.dot(tx,T.vec3(.3,.5,.2)),
    licheni=T.smoothstep(.05,.7,n3.add(n1.mul(.6))),chiaro=T.smoothstep(.15,.5,n2.add(n3.mul(.3)));
  let c=T.mix(tx,T.vec3(l).mul(T.vec3(1.03,1,.94)),.86).mul(l.sub(.19).mul(.7).add(1)).mul(.86);
  c=c.mul(n1.mul(.22).add(1)).mul(chiaro.mul(.28).add(.92));c=T.mix(c,T.vec3(.045,.043,.036),licheni.mul(.42));
  return {colore:c,rilievo:l.add(chiaro.mul(.1))}}
/* fianco sul vicolo: la foto ripetuta per 30 m si vedeva incollata (Francesco). Qui intonaco consumato (Poly Haven, red_plaster_weathered,
   CC0: intonaco_diff.webp reso grigio, tessera 2 m) a due scale, tinto del rosa della foto del patio, con chiazze larghe più chiare e più
   scure e l'umido che risale al piede */
function fianco(){const d=consumato,
    piede=T.smoothstep(1.7,.1,p.y.add(nM.mul(.5))),
    slavato=T.smoothstep(.05,.45,nL.add(nM.mul(.35))),annerito=T.smoothstep(.15,.55,nM.negate().sub(nL.mul(.3)));
  let c=T.vec3(...MEDIA_B).mul(.9).mul(d.sub(1).mul(1.25).add(1)).mul(nM.mul(.08).add(1));
  c=T.mix(c,T.vec3(.68,.40,.32),slavato.mul(.45));c=T.mix(c,c.mul(T.vec3(.7,.66,.64)),annerito.mul(.5));
  c=T.mix(c,c.mul(T.vec3(.62,.56,.52)),piede.mul(.8));
  return {colore:c,rilievo:d}}
/* asfalto vecchio (giro 115): grigio, schiarito a chiazze. La tela disegnata da vicino sembrava ghiaia: resta solo per
   le sfumature ai bordi */
function asfaltato(){const t=tess('intonaco_diff.webp'),q=T.vec2(p.x,p.z),a=T.texture(t,q.div(2.7)).r.div(.6),b=T.texture(t,T.vec2(p.z,p.x).div(.8).add(.3)).r.div(.6),
    n=T.mx_noise_float(T.vec3(p.x,p.z,2).mul(.55));
  return {colore:T.vec3(.172,.169,.163).mul(a.sub(1).mul(.55).add(1)).mul(b.sub(1).mul(.4).add(1)).mul(n.mul(.28).add(1)),rilievo:b}}
/* un grafo per tipo; cambia il materiale di un pezzo disegnato tenendo l'opacità della sua tela (sfumature, dissolvenza con lo zoom) */
const GRAFI={};
function grafo(f,forza){return GRAFI[f.name]??=(r=>({colore:T.vec4(r.colore,r.alfa?r.alfa.mul(T.materialColor.a):T.materialColor.a),normale:T.bumpMap(r.rilievo,T.float(forza))}))(f())}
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
[[-0.9,5.08+0.3295*(ZT+0.275)+.4],[-10.97,-5.85]].forEach(([x0,x1])=>{const da=Math.min(x0,x1),a=Math.max(x0,x1);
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
/* ---------- retro e giardino (giro 114) ----------
   Dietro il Deposito l'edificio finisce: la porta in cima alla scala (P5) dà su un cortile-giardino (Francesco). Visto sui suoi due
   video dal drone (riferimento, non nel progetto). Le misure vengono dal calcolo delle camere di tre fotogrammi, ancorato agli
   spigoli dell'edificio e alla soglia di P5 (scan): scarto medio 1 pixel. Lo stesso calcolo ridà le finestre di Laboratorio e
   Deposito sul vicolo dove le avevamo già.
   - Il retro è grigio, non rosa: intonaco e conci consumati; due piani di finestre, una porta al primo piano con la sua scaletta, i pluviali.
   - Il cortile è largo 7 m: alla soglia di P5 (2,62 m) davanti alla porta, sale fino a 5 m al portale ad arco sul vicolo.
   - In fondo un muro a secco che regge il terreno più alto. I pini che ci stanno sopra non ci sono (coprirebbero la vista e pesano). */
{const {LO,VX,VY,XS,FV,ZR,KV,segue}=M.comune,XA=-10.97,Y0=2.6,CIMA=LAB_H;
const terra=x=>Y0+Math.max(0,Math.min(2.37,.185*(x+6))),ripa=x=>Math.max(4.3,5.4+.15*(x+4.4));   /* quote del cortile (3 cm sotto la soglia del portale) e del muro a secco lungo x */
/* intonaco grigio con i conci che affiorano, chiazze scure e colature */
function retroGrigio(){const d=consumato,
    corsi=T.smoothstep(.06,.0,T.abs(T.fract(p.y.div(.31)).sub(.5))).mul(T.smoothstep(-.25,.35,nL.add(nM.mul(.4)))),
    scuro=T.smoothstep(.1,.9,nM.mul(.6).add(nL)),alto=T.smoothstep(9,13.8,p.y.add(nM.mul(1.5)));
  let c=T.vec3(.42,.395,.36).mul(d.sub(1).mul(.9).add(1));
  c=c.mul(corsi.mul(-.16).add(1)).mul(scuro.mul(-.3).add(1)).mul(alto.mul(-.22).add(1));
  return {colore:c,rilievo:d.sub(corsi.mul(.5))}}
/* cortile: terra battuta, ghiaia e ciuffi (Poly Haven, grass_path_2); sul terreno alto e sulle scarpate erba (leafy_grass). CC0.
   Dalle uv dei teli: u = opacità, v = quanta erba */
function cortile(){const t=tess('cortile_diff.webp'),e=tess('erba_diff.webp'),q=T.vec2(p.x,p.z),
    a=T.mix(T.texture(t,q.div(2.2)).rgb,T.texture(t,T.vec2(p.z.negate(),p.x).div(3).add(.37)).rgb,T.smoothstep(-.15,.15,nL)),
    b=T.texture(e,q.div(1.7)).rgb,verde=T.smoothstep(.0,.5,nM.add(nL)).mul(.35),su=T.uv().y,
    pr=T.vec3(.058,.075,.032).mul(T.dot(b,T.vec3(.3,.5,.2)).mul(5).add(.25)),c=T.mix(T.mix(a.mul(T.vec3(1.75,1.55,1.4)),pr,verde),pr.mul(nM.mul(.2).add(nL.mul(.3)).add(1)),su);
  return {colore:c,rilievo:T.dot(c,T.vec3(.3,.5,.2)),alfa:T.uv().x}}
/* muro a secco (Poly Haven, broken_wall, CC0, tessera 3 m), con il verde che scende dall'alto */
function muroSecco(){const a=T.texture(tess('muro_secco_diff.webp'),T.vec2(p.x,T.mix(p.y,p.z,T.step(.7,N.y))).div(3)).rgb,l=T.dot(a,T.vec3(.3,.5,.2)),
    q=p.y.sub(p.x.add(4.4).mul(.15).add(5.4).max(4.3)),verde=T.smoothstep(-.9,.1,q.add(nM.mul(.9)));
  return {colore:T.mix(a.mul(.85),T.vec3(.07,.10,.035).mul(l.mul(2.2).add(.3)),verde.mul(.75)),rilievo:l,alfa:T.smoothstep(-27.5,-23,p.x)}}
const x1=LO(ZR-.3)-.02;
const R=new THREE.Group();M.S.add(R);
/* finestre e porta: [x, larghezza, quota, altezza, tipo] */
const FR=[[1.66,.97,10.34,1.9],[-3.47,.96,10.12,2.0],[6.28,.58,11.7,.6],[1.79,.93,6.55,2.0],[-3.37,.93,6.33,2.0],[6.17,1.1,5.75,1.98,'porta'],[-5.475,.98,2.62,1.9,'porta']];
const grigio=nodo(retroGrigio);
M.parete({da:[XA,ZR-.15],a:[x1,ZR-.15],h:CIMA,base:1.5,sp:.3,mat:grigio,padre:R,fori:FR.map(([x,w,y0,h])=>({u:x-XA,w,h,y0}))});
const pietraL=nodo(leccese,.9,.008),legno=new THREE.MeshStandardNodeMaterial({color:0x4a2b22,roughness:.8}),scuro=new THREE.MeshStandardNodeMaterial({color:0x1c242b,roughness:.3}),ferro=new THREE.MeshStandardNodeMaterial({color:0x34302d,roughness:.7});
/* scaletta addossata al retro: pianerottolo (centro x, largo w, quota y) e nove gradini verso s (alzata a, pedata q) con il parapetto; b = quota del piede */
const scaletta=(x,w,y,s,a,q,b)=>{const L=[[w,y-b,1.05,x,b,ZR+.525],[w,.75,.14,x,y,ZR+.98]];
  for(let i=0;i<9;i++){const X=x+s*(w/2+(i+.5)*q),Y=y-(i+1)*a;L.push([q,Y-b,1.05,X,b,ZR+.525],[q,.5,.14,X,Y,ZR+.98])}return L};
{const LE=[],VE=[],PI2=[],FE=[];
FR.forEach(([x,w,y,h,k])=>{if(k!=='porta')return infisso(LE,VE,PI2,x,w,y,h,ZR);
  LE.push([w,h,.05,x,y,ZR-.13]);[-1,1].forEach(q=>[.12,.56].forEach(v=>LE.push([w*.38,h*.36,.02,x+q*w*.245,y+h*v,ZR-.095])));LE.push([.02,h,.02,x,y,ZR-.1]);
  PI2.push([w+.1,.05,.34,x,y-.05,ZR-.05])});
/* pluviali: allo spigolo sul vicolo e poco oltre P5 */
[[8.2,5.0],[-9.7,2.62]].forEach(([x,y])=>FE.push([.11,13.3-y,.11,x,y,ZR+.08],[.24,.22,.2,x,13.25,ZR+.09]));
/* porta al primo piano: la scaletta scende verso P5, il parapetto gira sul lato chiuso */
const SC=[...scaletta(6.35,2,5.7,-1,.155,.27,3),[.14,.75,1.05,7.28,5.7,ZR+.525]];
/* copertina in cima */
PI2.push([x1-XA+.2,.07,.42,(x1+XA)/2+.05,CIMA,ZR-.15]);
blocchi(M,LE,legno,R);blocchi(M,VE,scuro,R);blocchi(M,PI2,pietraL,R);blocchi(M,FE,ferro,R);blocchi(M,SC,grigio,R);fondi(M,R)}
/* cortile fino al muro e al portale (non oltre: spuntava sul vicolo, giro 115). Dietro il muro a secco il terreno alto scende
   verso il vicolo e, tutto attorno, fino a terra; accanto al vicolo (e sotto, dove l'asfalto sfuma) una scarpata: prima muretto, muro e portale stavano a mezz'aria */
const suolo=nodo(cortile,1,.03),sm=(a,b,x)=>THREE.MathUtils.smoothstep(x,a,b),VE0=VX(15)+3.1;
const colle=(x,z)=>{const y=(ripa(Math.min(x,9))-.1+(VY(15)-ripa(9)+.02)*sm(9.5,13,x))*(1-sm(VE0,VE0+11,x))*(1-sm(24,37,z))*sm(-31,-24,x)-.04;return [x,y,sm(-.02,.5,y),1]};
const Bx=z=>XS(Math.max(z,ZR))-.05;   /* il bordo del vicolo: la terra finisce 5 cm sotto l'asfalto */
const teli=[telo(M,[-28,-24,-18,-12,-9,-6,-4,-2,0,2,4,6,7,8.6,11.3],[ZR-.05,11.1,16.4],(c,z)=>{const x=Math.min(c,Bx(z));return [x,terra(x),sm(-27.5,-23,x),0]},suolo,R),
  telo(M,[-31,-28,-25,-22,-17,-11,-5,1,6,9,10,11,12,13,15,18.9,21,24,27,30],[16.45,18,21,24,27,30,33.5,37],colle,suolo,R)];
const scarpata=telo(M,[-1,0,1.2,3,5,7,9,11],[-7,-4.5,-2,.5,3,5.5,8,10.5,13,16.62],(d,z)=>{const y=VY(z)*(1-sm(0,11,d))-.04;return [d<0?Bx(z):VX(z)+3.1+d,y,sm(-.02,.3,y),.8]},suolo,M.S);
M.parete({da:[-28,16.4],a:[11.6,16.4],h:u=>ripa(u-28),base:1.8,sp:.5,mat:nodo(muroSecco,1,.05),padre:R});
/* muro dallo spigolo al portale e portale: arco, tettuccio, due ante scure con il ventaglio */
const chiaro=nodo(muroPortale);
function muroPortale(){const d=T.texture(tess('intonaco_diff.webp'),T.vec2(lungo,p.y).div(2.4)).r.div(.6),sporco=T.smoothstep(6.4,4.9,p.y.add(nM.mul(.8)));
  return {colore:T.vec3(.60,.50,.40).mul(d.sub(1).mul(.8).add(1)).mul(nM.mul(.12).add(1)).mul(sporco.mul(-.3).add(1)),rilievo:d}}
const PO=new THREE.Group();M.S.add(PO);   /* per conto suo: sta di lato al retro, e deve togliersi quando la vista passa di lì */
M.parete({da:[8.62,ZR-.1],a:[10.6,11.15],h:8.1,base:2.5,sp:.4,mat:chiaro,padre:PO});
const A0=[10.2,10.95],A1=[10.95,16.85],lp=Math.hypot(A1[0]-A0[0],A1[1]-A0[1]),ap=Math.atan2(-(A1[1]-A0[1]),A1[0]-A0[0]),uc=3.05,wp=2.2,yp=5.0,hp=3.65;
M.parete({da:A0,a:A1,h:9.6,base:2.5,sp:1.9,mat:chiaro,padre:PO,fori:[{u:uc,w:wp,y0:yp,h:hp,arco:true}]});
{const PG=new THREE.Group();PG.position.set(A0[0],0,A0[1]);PG.rotation.y=ap;PO.add(PG);const imp=yp+hp-wp/2,L=[];
  blocchi(M,[[lp+.16,.09,2.06,lp/2,9.6,0]],pietraL,PG);
  L.push([wp/2-.01,imp-yp,.07,uc-wp/4,yp,.5],[wp/2-.01,imp-yp,.07,uc+wp/4,yp,.5],[wp,.14,.12,uc,imp-.02,.5]);
  for(let i=-1;i<=1;i+=2)for(let k=0;k<3;k++)L.push([wp/2-.16,.09,.03,uc+i*wp/4,yp+.2+k*.95,.55]);
  blocchi(M,L,legno,PG);
  for(let i=0;i<7;i++){const s=blocchi(M,[[.1,wp/2-.08,.05,0,.05,0]],legno,PG);s.position.set(uc,imp,.5);s.rotation.z=(i-3)*.42}}
/* il retro continua a ovest fino all'ala degli Istituti: stessa pietra, due finestre alte, una porta con la scaletta verso est */
{const O=new THREE.Group(),XI=-24.5,FO=[[-14.8,.96,10.2,1.95],[-20.4,.96,10.1,2.0],[-14.2,.55,5.2,.55],[-17,1.1,4.5,1.85,'porta']],LE=[],VE=[],PI2=[];M.S.add(O);
  M.parete({da:[XI,ZR-.15],a:[XA,ZR-.15],h:CIMA,base:1.5,sp:.3,mat:grigio,padre:O,fori:FO.map(([x,w,y0,h])=>({u:x-XI,w,h,y0}))});
  FO.forEach(([x,w,y,h,k])=>k?LE.push([w,h,.05,x,y,ZR-.13]):infisso(LE,VE,PI2,x,w,y,h,ZR));PI2.push([XA-XI,.07,.42,(XA+XI)/2,CIMA,ZR-.15]);
  blocchi(M,LE,legno,O);blocchi(M,VE,scuro,O);blocchi(M,PI2,pietraL,O);blocchi(M,scaletta(-17,1.7,4.45,1,.18,.28,2.5),grigio,O);blocchi(M,[[.11,10.7,.11,-23.6,2.6,ZR+.08]],ferro,O);fondi(M,O);aFianco(M,O,'deposito',['laboratorio'],[2,14])}
/* pluviale all'angolo della facciata alta, sopra la terrazza dietro la scala */
blocchi(M,[[.11,6.6,.11,3.75,6.65,ZT-.17],[.24,.22,.2,3.75,13.2,ZT-.18]],ferro,G);
/* il terreno non fa ombra, ed è disegnato prima dell'asfalto, che in fondo al vicolo sfuma e deve lasciarlo vedere */
[...teli,scarpata].forEach(t=>{t.userData.senzaOmbra=true;t.renderOrder=-1});
fondi(M,PO);segue(PO,'deposito',[{x:10.2,z:10.95},{x:10.95,z:16.85}]);segue(R,'deposito',[{x:-5.5,z:ZR-.15},{x:x1,z:ZR-.15}]);segue(scarpata,'deposito');
/* muretto intonacato dall'altra parte del vicolo, con la copertina: piano fino a z = -7, poi segue la salita e la piega; sfuma in fondo */
function muretto(){return {colore:T.mix(T.vec3(.80,.72,.63),T.vec3(.88,.82,.74),T.step(.5,N.y)).mul(nM.mul(.06).add(1)),rilievo:nM,alfa:T.smoothstep(10.4,8.7,p.z)}}
{const m=nodo(muretto),A=[LO(ZE)+3.4,ZE-9],B2=[LO(13)+3.15,13],q=z=>[A[0]+(B2[0]-A[0])*(z-A[1])/(B2[1]-A[1])+(VX(z)-LO(z)),z];
  [[[A[1],-7]],[[-7,2.7],'laboratorio'],[[2.7,6.8,8.6,10.4],'deposito']].forEach(([zs,st])=>{const g=new THREE.Group();M.S.add(g);
    zs.slice(1).forEach((z1,i)=>{const z0=zs[i],da=q(z0),a=q(z1),l=Math.hypot(a[0]-da[0],z1-z0),su=y=>u=>VY(z0+(z1-z0)*u/l)+y;
      M.parete({da,a,h:su(.95),base:su(0),sp:.22,mat:m,padre:g});M.parete({da,a,h:su(1.03),base:su(.95),sp:.3,mat:m,padre:g})});
    fondi(M,g);if(st)segue(g,st);else M.esterno(g,[])})}
/* infissi delle finestre sul vicolo (vani in stanze/esterno.js); il vetro non fa ombra: dal Deposito il sole deve entrare.
   Il muro accanto al Deposito è spesso 10 cm: lì l'infisso va a filo, o si vede la spalletta bianca della sala */
Object.entries(FV).forEach(([st,L])=>{const z0=L[0][0],V=new THREE.Group();M.S.add(V);V.position.set(LO(z0),0,z0);V.rotation.y=Math.atan2(1,-.3295);
  finestre(M,V,L.map(([z,...r])=>[-(z-z0)*KV,...r]),[legno,scuro,pietraL],st==='deposito'?.07:0).userData.senzaOmbra=true;segue(V,st)})}
}
