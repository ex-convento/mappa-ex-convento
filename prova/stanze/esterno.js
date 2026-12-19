/* Esterno realistico (giri 66–67): la facciata sulla piazzetta dalle foto di Francesco del 19 dicembre 2026
   (tools/facciata_da_foto.py). Tutto il resto dell'esterno (lesena, terrazze, vicolo, sagrato, Laboratorio) resta quello
   disegnato in stanze/esterno.js: il modulo tiene geo, struttura e oggetti e aggiunge solo la facciata.
   - La foto copre il muro dallo spigolo sul vicolo (x = -0,3) alla lesena (x = -10,22), da terra alla copertina (8,27 m).
   - Portone e finestra sono vani veri: la foto ha i buchi, dentro ci sono le spalle e il fondo.
     Portone: le ante sono la foto ravvicinata del portone (esterno_portone.webp), 12 cm dentro il muro.
     Finestra: come quelle del patio, telaio in legno e vetro che specchia la piazzetta, 13 cm dentro; davanti l'inferriata
     di barre antracite opache (Francesco, 19 dicembre 2026).
   Misure in "a" = metri dallo spigolo sul vicolo verso la chiesa (x = -0,3 - a), quote da terra. Le altezze sono da misurare:
   la foto è stirata in altezza del 13% per arrivare agli 8,27 m della mappa (vedi docs/stanze/esterno.md). */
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
M.esterno?.(G,['zona-forni']);
}
