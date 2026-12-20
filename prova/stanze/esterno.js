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
const ZE=-19.45,X0=-.3,LARGO=9.92,ALTO=8.27;
const PORTA={c:2.95,w:2.34,y0:0,h:3.89,arco:true},FIN={c:8.365,w:.93,y0:2.16,h:1.55};
/* porticina e finestrella del portone aperte (giro 68): si vede dentro e fuori; le stesse aperture sono nella testata dei forni */
const PORTICINA={c:3.26,w:.56,y0:.01,h:2.0},FINESTRELLA={c:3.825,w:.39,y0:2.65,h:.35};

export default {
  id:'esterno',titolo:'Esterno',
  tieni:['geo','struttura','oggetti'],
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
convento(M);
}

const K=ALTO/7.13,Y=h=>h*K;
const MEDIA_A=[.415,.239,.196],MEDIA_B=[.542,.259,.181];
function chiesa(M,G){
const {THREE,B,TSL:T}=M;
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
  legno=M.std(0x4a2f20,{roughness:.75}),legnoChiaro=M.std(0x6a4a30,{roughness:.65}),buio=M.std(0x14110f,{roughness:1}),
  vetro=M.std(0x1f2a33,{roughness:.06,metalness:.3}),grigio=M.std(0x8d8a84,{roughness:.95});
const g=new THREE.Group();G.add(g);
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
B(g,XA-XB,Y(8.5),13.4,rosa,XC,0,ZE+SP+6.7);B(g,XA-XB+.1,.12,13.5,grigio,XC,Y(8.5),ZE+SP+6.7);

/* --- ala che viene avanti a destra della chiesa: porticina ad arco con la cornice di pietra, targa bianca, cornicione --- */
const XW=-17.9,ZW=ZE-4.8,HW=Y(6.9);
M.parete({da:[XW,ZW],a:[XW,ZE],h:HW,sp:.6,mat:rosa,fori:[{u:3.8,w:.86,h:Y(2.45),arco:true}],padre:g});
{const f=new THREE.Group();f.position.set(XW+.3,0,ZW+3.8);f.rotation.y=-Math.PI/2;g.add(f);
  lastra(cornice(0,1.3,Y(2.45)+.22,.86,Y(2.45),true),[],-.12,.13,leccese,f);
  lastra(arcata(0,.86,0,Y(2.45)),[],.2,.05,legno,f);
  B(g,.04,Y(.95),1.0,M.std(0xf1efe8,{roughness:.6}),XW+.32,Y(2.3),ZW+2.4)}
B(g,6,HW,4.8,rosa,XW-.3-3,0,ZW+2.4);
B(g,.75,Y(.3),5.1,leccese,XW+.05,HW,ZW+2.4);B(g,6.4,Y(.3),.6,leccese,XW-3,HW,ZW-.05);
/* muretto più basso che continua verso la strada */
B(g,.45,Y(3.2),4.2,rosa,XW,0,ZW-2.1);B(g,.55,Y(.15),4.2,leccese,XW,Y(3.2),ZW-2.1);

/* --- palazzo degli Istituti dietro l'ala: tre ordini di finestre, la fascia chiara della scritta, cornicione --- */
{const x0=XR,x1=-31.5,xc=(x0+x1)/2,HI=Y(11.1);B(g,x0-x1,HI,13,rosa,xc,0,ZE+6.5);B(g,x0-x1+.1,.12,13.1,grigio,xc,HI,ZE+6.5);
  B(g,x0-x1+.3,Y(.35),.5,leccese,xc,HI-Y(.35),ZE-.1);B(g,10.5,Y(1.2),.05,M.std(0xd8c8b0,{roughness:.95}),xc+1.2,Y(9.15),ZE-.025);
  const fin=(x,y,h,arco)=>{B(g,.95,h,.04,vetro,x,y,ZE-.02);B(g,1.15,.08,.18,leccese,x,y-.08,ZE-.06);
    if(arco){const a=new THREE.Mesh(new THREE.CircleGeometry(.475,16,0,Math.PI),vetro);a.position.set(x,y+h,ZE-.021);a.rotation.y=Math.PI;g.add(a)}};
  [-19.3,-21.2,-23.1,-25.1,-27.1,-29.1,-30.8].forEach(x=>{fin(x,Y(7.5),Y(1.15),true);if(x<-24){fin(x,Y(4.4),Y(1.4));fin(x,Y(1.3),Y(1.4))}})}

/* --- campanile: fusto di tufo dietro l'angolo della chiesa, cella con le arcate, cornice e cuspide a piramide --- */
{const x=-18.6,z=ZE+2.4,L=2.1,H0=Y(12.6),H1=Y(14);B(g,L,H0,L,tufoTorre,x,0,z);B(g,L+.2,Y(.2),L+.2,leccese,x,H0,z);
  B(g,L,H1-H0-Y(.2),L,tufoTorre,x,H0+Y(.2),z);
  [[0,-1],[0,1],[-1,0],[1,0]].forEach(([dx,dz])=>{const a=new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(arcata(0,.8,0,Y(1.05)))),buio);
    a.position.set(x+dx*(L/2+.005),H0+Y(.3),z+dz*(L/2+.005));a.rotation.y=Math.atan2(dx,dz);g.add(a)});
  B(g,L+.3,Y(.25),L+.3,leccese,x,H1,z);
  const cu=new THREE.Mesh(new THREE.ConeGeometry(1.25,Y(1.5),4),tufoTorre);cu.rotation.y=Math.PI/4;cu.position.set(x,H1+Y(.25)+Y(.75),z);cu.castShadow=true;g.add(cu)}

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
function leccese(){return {colore:T.vec3(.62,.55,.43).mul(T.float(1).sub(T.smoothstep(-.1,.6,nM).mul(.2))),rilievo:nM}}
/* terrazze e tetti: lastre di pietra vecchie (Poly Haven, precast_stone_paving, CC0: chianche_diff.webp, tessera 2,24 m), grigio scuro
   antico come nel video dal drone; la tessera è girata a chiazze perché non si ripeta, licheni quasi neri, qualche zona più chiara */
function terrazza(){const t=tess('chianche_diff.webp'),q=T.vec2(p.x,p.z),
    n1=T.mx_noise_float(T.vec3(p.x,0,p.z).mul(.45)),n2=T.mx_noise_float(T.vec3(p.x,0,p.z).mul(2.3)),
    tx=T.mix(T.texture(t,q.div(2.24)),T.texture(t,T.vec2(p.z.negate(),p.x).add(.83).div(2.24)),T.smoothstep(.1,.2,n1)).rgb,l=T.dot(tx,T.vec3(.3,.5,.2)),
    licheni=T.smoothstep(.2,.65,n1.add(n2.mul(.5))),chiaro=T.smoothstep(.35,.75,n2.negate().add(n1.mul(.4)));
  /* valori lineari: grigio scuro sporco (circa #6a665f), licheni quasi neri */
  let c=T.mix(tx,T.vec3(l),.75).mul(.75);
  c=T.mix(c,T.vec3(.035,.035,.03),licheni.mul(.6));c=T.mix(c,c.mul(1.5),chiaro.mul(.3));
  return {colore:c,rilievo:l}}
/* fianco sul vicolo: la foto ripetuta per 30 m si vedeva incollata (Francesco). Qui intonaco consumato (Poly Haven, red_plaster_weathered,
   CC0: intonaco_diff.webp reso grigio, tessera 2 m) a due scale, tinto del rosa della foto del patio, con chiazze larghe più chiare e più
   scure e l'umido che risale al piede */
function fianco(){const t=tess('intonaco_diff.webp'),
    d=T.mix(T.texture(t,T.vec2(lungo,p.y).div(2.0)).r,T.texture(t,T.vec2(lungo.negate(),p.y).div(3.3).add(.41)).r,T.smoothstep(-.1,.1,nL)).div(.6),
    piede=T.smoothstep(1.7,.1,p.y.add(nM.mul(.5))),
    slavato=T.smoothstep(.05,.45,nL.add(nM.mul(.35))),annerito=T.smoothstep(.15,.55,nM.negate().sub(nL.mul(.3)));
  let c=T.vec3(...MEDIA_B).mul(.9).mul(d.sub(1).mul(1.25).add(1)).mul(nM.mul(.08).add(1));
  c=T.mix(c,T.vec3(.68,.40,.32),slavato.mul(.45));c=T.mix(c,c.mul(T.vec3(.7,.66,.64)),annerito.mul(.5));
  c=T.mix(c,c.mul(T.vec3(.62,.56,.52)),piede.mul(.8));
  return {colore:c,rilievo:d}}
/* un grafo per tipo; cambia il materiale di un pezzo disegnato tenendo l'opacità della sua tela (sfumature, dissolvenza con lo zoom) */
const GRAFI={};
function grafo(f,forza){return GRAFI[f.name]??=(r=>({colore:T.vec4(r.colore,T.materialColor.a),normale:T.bumpMap(r.rilievo,T.float(forza))}))(f())}
function veste(o,f,ruvido=.95,forza=.012){const g=grafo(f,forza);[].concat(o.material).forEach(m=>{if(!m.isNodeMaterial)return;
  m.colorNode=g.colore;m.normalNode=g.normale;m.roughness=ruvido;m.color?.set(0xffffff);m.needsUpdate=true})}
M.S.traverse(o=>{if(!o.isMesh)return;const d=o.userData;
  if(d.fianco)veste(o,fianco);else if(d.rosa)veste(o,muroLab);else if(d.pietra)veste(o,leccese,.9,.008);else if(d.terrazza)veste(o,terrazza,.97,.02)});

/* --- le due fasce dell'edificio del Laboratorio ai lati di quella del patio: stesso muro, stessa altezza, stesse finestre ---
   Le colonne di finestre sono quelle della foto frontale dal drone (vicolo: x = 1,85; verso la chiesa: x = -8 e -9,68), le quote
   quelle della fascia centrale: in alto da 10,41 a 12,47 m, in basso fino a 8,93 m. Sopra la terrazza dietro la scala (6,6 m)
   la finestra bassa è una porta finestra; sopra il tetto verso la chiesa (7,3 m) le finestre basse partono 15 cm sopra il tetto.
   Ogni finestra è il ritaglio della finestra corrispondente della foto (FIN: [centro sul patio, larghezza, quota, altezza]),
   adattato al vano: vetro 10 cm dentro, spalle in pietra, davanzale di 6 cm */
const FAC={file:'muro_facciata.webp',a0:-2.33,a1:2.42,H:13.85},FIN={basso:[-.11,1.0,6.82,2.11],alto:[-.107,.97,10.41,2.06]},
  DAV={basso:[-.643,.42,6.735,6.79],alto:[-.64,.43,10.325,10.38]};
const VANI=[[1.85,6.62,2.31,'basso'],[1.85,10.41,2.06,'alto'],[-8,7.45,1.48,'basso'],[-9.68,7.45,1.48,'basso'],[-8,10.41,2.06,'alto'],[-9.68,10.41,2.06,'alto']];
const FACCIA=ZT-.08,muro=new THREE.MeshStandardNodeMaterial({roughness:.95});{const g=grafo(muroLab,.012);muro.colorNode=g.colore;muro.normalNode=g.normale}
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
}
