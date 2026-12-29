/* La facciata sulla piazzetta, vera e non dipinta (giro 192): arco di pietra, ante, pluviale, cornici, targhe e cavo sono oggetti, con gli spigoli
   consumati e la loro ombra. I colori vengono dalle foto di Francesco: esterno_facciata.webp (muro, tools/facciata_rilievo.py) ed esterno_portone.webp
   (legno e pietra, tools/portone_da_foto.py); i file _ril portano la normale (rosso, verde) e quanto la superficie è ruvida (blu).
   esterno_grana.webp è lo stucco bucherellato CC0 che si vede solo da vicino.
   Coordinate: a = metri dallo spigolo sul vicolo verso la chiesa, y = quota, d = profondità dentro il muro (negativa = sporge). */
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const LARGO=9.92,ALTO=8.27,FILO=-.012;
/* immagine del portone: a da A0 a A0 + AW, y da 0 a AH */
const A0=1.40,AW=1401/452,AH=1971/452,C=2.95,R=1.17,YS=2.72,LC=.3;
const K=2048/LARGO,pa=x=>x/K,py=y=>ALTO*(1-y/1707);   /* dai punti della foto della facciata ai metri */

export default function facciata({M,G,W,contorno,radente,PORTA,FIN,PORTICINA,FINESTRELLA}){
const {THREE,TSL:T,std}=M;
/* rumore liscio e sempre uguale: consuma gli spigoli */
const caso=(x,y)=>{const f=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5453;return s-Math.floor(s)},i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,s=t=>t*t*(3-2*t),a=s(u),b=s(v);
  return (f(i,j)*(1-a)+f(i+1,j)*a)*(1-b)+(f(i,j+1)*(1-a)+f(i+1,j+1)*a)*b};

/* ---------- materiali ---------- */
const img=(f,srgb=false)=>M.texture(f,{srgb}),normale=(q,forza)=>T.normalMap(T.vec3(q.xy,1),T.vec2(forza,forza));
/* muro: foto, più la grana da vicino (tassello di 1,8 m) nel tono e nel rilievo */
const mMuro=radente(M,new THREE.MeshStandardNodeMaterial());
{const g=M.texture('esterno_grana.webp',{srgb:false,metri:1}),p=T.positionWorld,q=T.texture(g,T.vec2(p.x.negate(),p.y).div(1.8)),r=T.texture(img('esterno_facciata_ril.webp'),T.uv());
  mMuro.colorNode=T.vec4(T.texture(M.foto('esterno_facciata.webp'),T.uv()).rgb.mul(q.b.sub(.5).mul(.6).add(1)),1);
  mMuro.normalNode=T.normalMap(T.vec3(r.xy.sub(.5).mul(.5).add(q.xy.sub(.5).mul(.7)).add(.5),1),T.vec2(1,1));mMuro.roughnessNode=r.b}
/* legno e pietra del portone */
const mPorta=radente(M,new THREE.MeshStandardNodeMaterial());
{const r=T.texture(img('esterno_portone_ril.webp'),T.uv());mPorta.colorNode=T.vec4(T.texture(img('esterno_portone.webp',true),T.uv()).rgb,1);
  mPorta.normalNode=normale(r,1.1);mPorta.roughnessNode=r.b}

/* ---------- pezzi ---------- */
const MURO=[],PORTONE=[],uvM=(a,y)=>[a/LARGO,y/ALTO],uvP=(a,y)=>[(a-A0)/AW,y/AH];
/* da una geometria in (a, y, s = quanto sporge) al mondo; f dà le coordinate nella foto. Sui fianchi la foto continua a specchio, così non si stira */
let SPECCHIO=.13;   /* quanto della foto rilegge un fianco */
function posa(g,f,L){const p=g.attributes.position,n=g.attributes.normal,uv=new Float32Array(p.count*2),sMax=(g.computeBoundingBox(),g.boundingBox.max.z);
  for(let i=0;i<p.count;i++){const a=p.getX(i),y=p.getY(i),s=p.getZ(i),nz=Math.abs(n.getZ(i)),k=nz>.7?0:Math.min(SPECCHIO,(sMax-s)*(1-nz));uv.set(f(a-Math.sign(n.getX(i))*(Math.abs(n.getX(i))>.3?k:0),y-Math.sign(n.getY(i))*(Math.abs(n.getY(i))>.3?k:0)),i*2)}
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  for(let i=0;i<p.count;i++){const [x,y,z]=W(p.getX(i),p.getY(i),FILO-p.getZ(i));p.setXYZ(i,x,y,z);n.setXYZ(i,-n.getX(i),n.getY(i),-n.getZ(i))}
  L.push(g.index?g.toNonIndexed():g)}
/* lastra con lo spigolo tondo: contorno P [[a, y]...] in senso antiorario, da s0 a s1 (quanto sporge) */
function lastra(P,s0,s1,raggio,f,L,fori=[],passi=2){const v=P=>P.map(([a,y])=>new THREE.Vector2(a,y)),sh=new THREE.Shape(v(P));fori.forEach(h=>sh.holes.push(new THREE.Path(v(h))));
  const g=new THREE.ExtrudeGeometry(sh,{depth:s1-s0-raggio,bevelEnabled:true,bevelThickness:raggio,bevelSize:raggio,bevelOffset:-raggio,bevelSegments:passi,curveSegments:4});
  /* lo smusso esce da tutte e due le parti: quello dietro sta dentro il muro */
  g.translate(0,0,s0);posa(g,f,L)}
const quadro=(a0,y0,a1,y1)=>[[a0,y0],[a1,y0],[a1,y1],[a0,y1]];

/* ---------- arco di pietra: una sezione tonda fatta scorrere lungo il vano, spezzata nei conci ---------- */
/* serve anche alla porticina dell'ala (giro 198), più piccola: r e ys sono raggio e imposta, mondo porta (a, y, d) nel suo posto; la pietra si legge sempre dall'arco del portone */
function arcoPietra(Rv,ysv,mondo,LISTA,DENTRO=.132){const R=Rv,YS=ysv,SP=.036,passo=.05,L1=YS,LA=Math.PI*R,TOT=2*L1+LA;
  /* giunti (metri lungo il vano): gli stipiti hanno pezzi lunghi, l'arco nove conci */
  const GI=[.62,1.31,1.98].filter(y=>y<YS-.2);const giunti=[...GI,...GI.map(y=>TOT-y),...[1,2,3,4.5,6,7,8].map(k=>L1+LA*k/9).filter(s=>Math.abs(s-TOT/2)>.12)];
  const S=[];for(let s=0;s<TOT;s+=passo)S.push(s);S.push(TOT);giunti.forEach(j=>S.push(j-.007,j-.002,j+.002,j+.007));S.sort((a,b)=>a-b);
  /* sezione: w = metri dall'orlo interno verso fuori, s = quanto sporge; m = dove legge nella foto (a specchio nelle spalle) */
  const r=.014,Q=[[0,-DENTRO],[0,-.08],[0,-.03],[0,SP-r]];for(let i=1;i<=3;i++){const t=i/4*Math.PI/2;Q.push([r-r*Math.cos(t),SP-r+r*Math.sin(t)])}
  [r,.05,.1,.15,.2,.25,LC-r].forEach(w=>Q.push([w,SP]));for(let i=1;i<=3;i++){const t=i/4*Math.PI/2;Q.push([LC-r+r*Math.sin(t),SP-r+r*Math.cos(t)])}Q.push([LC,SP-r],[LC,-.004]);
  const pos=[],uv=[],idx=[],n=Q.length;
  S.forEach(s=>{let ca,cy,na,ny;if(s<L1){ca=C-R;cy=s;na=-1;ny=0}else if(s>L1+LA){ca=C+R;cy=TOT-s;na=1;ny=0}else{const t=(s-L1)/R;na=-Math.cos(t);ny=Math.sin(t);ca=C+R*na;cy=YS+R*ny}
    const g=Math.min(...giunti.map(j=>Math.abs(s-j))),fuga=g<.004?.007:0,destra=s>L1+LA*.62,mangia=destra&&cy<2.5?.011:.004;
    Q.forEach(([w,h])=>{const orlo=Math.exp(-((Math.min(w,LC-w)/.03)**2)),davanti=h>-.02,x=davanti?(caso(s*9+w*31,w*22+7)-.5)*mangia*2+(caso(s*31,w*60+3)-.5)*mangia-orlo*caso(s*14,w>.1?5:9)*.008-fuga:0;
      const hh=h+x,ww=w+(w<.02?1:w>LC-.02?-1:0)*(davanti?caso(s*17,w*9)*.004+fuga*.6:0);
      const [px,yy,z]=mondo(ca+na*ww,cy+ny*ww,-hh);pos.push(px,yy,z);
      /* nella foto l'orlo interno è in ombra: si legge da 2,5 cm in su, e le spalle rileggono la stessa pietra all'indietro */
      const m=.026+(w<=0?Math.min(.2,SP-h):w)*(LC-.05)/LC;const arco=s>=L1&&s<=L1+LA,ra=1.17+m,yr=2.72;uv.push(...(arco?uvP(C+na*ra,yr+ny*ra):uvP(C+na*ra,Math.max(.02,cy*Math.min(1,2.55/YS)))))})});
  for(let i=0;i<S.length-1;i++)for(let j=0;j<n-1;j++){const a=i*n+j,b=a+n;idx.push(a,b,a+1,a+1,b,b+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();LISTA.push(g.toNonIndexed())}
{arcoPietra(R,YS,(a,y,d)=>W(a,y,FILO+d),PORTONE);
  /* imposte e concio di chiave, appena più in fuori */
  [[C-R-LC-.025,C-R+.012],[C+R-.012,C+R+LC+.025]].forEach(([a0,a1])=>lastra(quadro(a0,2.605,a1,2.80),-.13,.066,.011,uvP,PORTONE));
  lastra([[C-.098,YS+R-.012],[C+.098,YS+R-.012],[C+.132,4.30],[C-.132,4.30]],-.13,.058,.011,uvP,PORTONE)}

/* ---------- ante: quattro sotto, due sopra, lo zoccolo, le borchie; quella della porticina è aperta (prova/stanze/forni.js) ---------- */
{const F=-.108,E=.0025,X=[C-R,2.421,PORTICINA.c-PORTICINA.w/2,PORTICINA.c+PORTICINA.w/2,C+R],YT=2.012,cima=a=>YS+Math.sqrt(Math.max(0,R*R-(a-C)**2));
  [[0,1,0],[1,2,.004],[3,4,.002]].forEach(([i,j,k])=>{lastra(quadro(X[i]+E,.222,X[j]-E,YT-E),F-.045,F+k,.005,uvP,PORTONE);lastra(quadro(X[i]+E,.012,X[j]-E,.215),F-.045,F+k+.012,.005,uvP,PORTONE)});
  const mezza=(a0,a1)=>{const P=[[a0,YT+E],[a1,YT+E]];for(let i=0;i<=16;i++){const a=a1+(a0-a1)*i/16;P.push([a,cima(a)])}return P.filter(([a,y],i)=>i<2||y>YT+.05)};
  const f=FINESTRELLA;lastra(mezza(X[0]+E,X[2]-E),F-.045,F+.007,.005,uvP,PORTONE);lastra(mezza(X[2]+E,X[4]-E),F-.045,F+.007,.005,uvP,PORTONE,[quadro(f.c-f.w/2,f.y0,f.c+f.w/2,f.y0+f.h)]);
  const q=(x,y)=>[A0+x/322.6,AH-y/322.6];
  [[478,604,.007],[478,560,.007],[542,559,.007],[543,603,.007],[240,963,0],[259,963,0],[749,967,.002],[768,966,.002]].forEach(([x,y,k])=>{const [a,h]=q(x,y),g=new THREE.SphereGeometry(.0125,10,5,0,Math.PI*2,0,Math.PI/2);g.rotateX(Math.PI/2);g.scale(1,1,.5);g.translate(a,h,F+k-.001);posa(g,()=>uvP(a,h),PORTONE)});
  {const [a,y]=q(490,946);lastra(quadro(a-.028,y-.045,a+.028,y+.045),F,F+.022,.004,uvP,PORTONE)}
  /* il buio nelle fessure */
  const g=new THREE.ShapeGeometry(Object.assign(new THREE.Shape(contorno(PORTA).map(([a,y])=>new THREE.Vector2(a,y))),{holes:[PORTICINA,FINESTRELLA].map(f=>new THREE.Path(contorno(f).map(([a,y])=>new THREE.Vector2(a,y))))}),16);
  g.rotateY(Math.PI);g.translate(...W(0,0,.15));const b=new THREE.Mesh(g,std(0x120b08,{roughness:1}));b.userData.vano='portone';G.add(b)}

/* ---------- muro, cornici, targhe: tutto dalla stessa foto ---------- */
{const v=P=>P.map(([a,y])=>new THREE.Vector2(a,y)),sh=new THREE.Shape(v(quadro(0,0,LARGO,ALTO)));[PORTA,FIN].forEach(f=>sh.holes.push(new THREE.Path(v(contorno(f)))));posa(new THREE.ShapeGeometry(sh,24),uvM,MURO);
  /* il tratto fino alla lesena, dove la foto finisce: a specchio */
  posa(new THREE.ShapeGeometry(new THREE.Shape(v(quadro(LARGO,0,10.5,ALTO)))),(a,y)=>uvM(2*LARGO-a,y),MURO);
  /* spigolo sul vicolo (giro 196): il muro di fianco è obliquo e la sua testa sporgeva liscia. Qui una fascia di intonaco gonfia e consumata lo avvolge; fino allo spigolo la foto, dopo la pietra del vicolo (la veste fianco() in esterno.js) */
  {const zf=-19.45,tz=.2865,cs=Math.cos(tz),sn=Math.sin(tz),cx=-.5+.2*cs,cz=zf-.2*sn,F=[-cs,sn],V=[sn,cs],nF=[-sn,-cs],nV=[cs,-sn],e=.03,ra=.056,ox=cx+F[0]*e+V[0]*e,oz=cz+F[1]*e+V[1]*e,Q=[];
    Q.push([-.72,zf+FILO-.002,.42]);Q.push([-.55,zf+FILO-.02,.25]);[.17,.08].forEach(d=>Q.push([cx+F[0]*d+nF[0]*.024,cz+F[1]*d+nF[1]*.024,d]));
    for(let i=0;i<=5;i++){const k=i/5*Math.PI/2,c=Math.cos(k),s=Math.sin(k);Q.push([ox+(nF[0]*c+nV[0]*s)*ra,oz+(nF[1]*c+nV[1]*s)*ra,.035-i*.014,1])}
    [[.09,.02],[.2,.01],[.32,-.004]].forEach(([d,o])=>Q.push([cx+V[0]*d+nV[0]*o,cz+V[1]*d+nV[1]*o,-d]));
    const pos=[],uv=[],n=Q.length,NY=70;for(let j=0;j<=NY;j++){const y=-.35+j/NY*8.6;Q.forEach(([x,z,a,tondo],i)=>{const f=i&&i<n-1?(caso(j*.55,i*.8)-.5)*.012+(tondo?-caso(j*.31+9,3)*.012:0):0;pos.push(x+(cx-ox)*f*10,y,z+(cz-oz)*f*10);uv.push(...uvM(Math.max(.02,a+.02),Math.max(.26,y)))})}
    const META=7,parte=(i0,i1)=>{const g=new THREE.BufferGeometry(),K=[];for(let j=0;j<NY;j++)for(let i=i0;i<i1;i++){const a=j*n+i,b=a+n;K.push(a,a+1,b,a+1,b+1,b)}
      g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      /* le normali di tutta la fascia, così sullo spigolo le due parti hanno la stessa luce */
      const T0=[];for(let j=0;j<NY;j++)for(let i=0;i<n-1;i++){const a=j*n+i,b=a+n;T0.push(a,a+1,b,a+1,b+1,b)}g.setIndex(T0);g.computeVertexNormals();
      const N=g.attributes.normal;if(N.getZ(1)>0){for(let i=0;i<N.count;i++)N.setXYZ(i,-N.getX(i),-N.getY(i),-N.getZ(i));for(let i=0;i<K.length;i+=3)[K[i+1],K[i+2]]=[K[i+2],K[i+1]]}
      g.setIndex(K);return g.toNonIndexed()};
    MURO.push(parte(0,META));const lato=new THREE.Mesh(parte(META,n-1),new THREE.MeshStandardNodeMaterial({roughness:.95}));lato.userData.fianco=true;lato.castShadow=lato.receiveShadow=true;lato.name='spigolo';G.add(lato)}
  /* marcapiano (nella foto pende appena) e copertina */
  lastra([[0,py(181)],[LARGO,py(191)],[LARGO,py(139)],[0,py(131)]],-.05,.062,.016,uvM,MURO,[],3);
  lastra([[0,py(25)],[LARGO,py(27)],[LARGO,ALTO+.02],[0,ALTO+.02]],-.05,.05,.014,(a,y)=>uvM(a,Math.min(y,py(6))),MURO,[],3);
  const targa=(x0,y0,x1,y1,s,r)=>lastra(quadro(pa(x0),py(y1),pa(x1),py(y0)),0,s,r,uvM,MURO);
  targa(977,1498,1114,1607,.055,.008);
  /* cartello rosso e tre tastierini (metri) */
  [[4.737,1.108,5.122,1.252,.01,.003],[4.778,1.60,4.888,1.70,.03,.006],[4.905,1.59,4.987,1.70,.03,.006],[5.01,1.60,5.092,1.69,.03,.006]].forEach(([a0,y0,a1,y1,s,r])=>lastra(quadro(a0,y0,a1,y1),0,s,r,uvM,MURO))}

/* ---------- ferro: pluviale con l'imbuto, collari, cavo ---------- */
const nero=std(0x3a2b26,{roughness:.5,metalness:.2}),grigio=std(0x6d6e70,{roughness:.7}),FERRO=[],mondo=g=>g.index?g.toNonIndexed():g;
{const tubo=(P,r,L,n=10,seg=P.length*4)=>L.push(mondo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(([a,y,d])=>new THREE.Vector3(...W(a,y,d)))),seg,r,n)));
  const a=y=>pa(1184)+(pa(1168)-pa(1184))*(y/5.4),rp=.055,D=FILO-rp-.018;
  tubo([[a(5.42),5.42,D],[a(4),4,D],[a(2),2,D],[a(.35),.35,D],[a(.14),.15,D-.01],[a(.05),.075,D-.09]],rp,FERRO,14,40);
  const giro=(pts,y)=>{const g=new THREE.LatheGeometry(pts.map(([r,h])=>new THREE.Vector2(r,h)),18);const [x,yy,z]=W(a(y),y,D);g.translate(x,yy,z);FERRO.push(mondo(g))};
  giro([[.05,0],[.062,.02],[.075,.09],[.165,.30],[.168,.42],[.16,.425],[.15,.40],[.05,.30]],5.38);
  [.95,2.35,3.9,5.1].forEach(y=>{giro([[.054,0],[.064,.004],[.064,.034],[.054,.038]],y);const g=new THREE.BoxGeometry(.03,.03,.06);const [x,yy,z]=W(a(y),y+.019,-.03);g.translate(x,yy,z);FERRO.push(mondo(g))});
  const cavo=[];tubo([[0,200],[95,194],[230,207],[500,212],[800,212],[1000,204],[1095,196],[1180,206],[1500,215],[1800,217],[2047,217]].map(([x,y])=>[pa(x),py(y),FILO-.014]),.0095,cavo,6,60);
  /* i cavi che girano lo spigolo e la matassa appesa; il faro sullo spigolo */
  const giri=(ac,yc,ra,ry,n,seme,L)=>{for(let i=0;i<n;i++){const P=[],da=(caso(i*7+seme,1)-.5)*.1,dy=(caso(i*5+seme,2)-.5)*.12,q=.75+caso(i*3+seme,3)*.5;for(let k=0;k<=14;k++){const t=k/14*Math.PI*2;P.push([ac+da+Math.sin(t)*ra*q,yc+dy+Math.cos(t)*ry*(.85+q*.2),FILO-.02-i*.006-caso(i+k*.4,seme)*.02])}tubo(P,.0055,L,5,28)}};
  giri(.62,6.62,.13,.27,9,4,cavo);giri(.42,6.72,.17,.2,2,11,cavo);
  tubo([[.62,7.36,-.02],[.61,7.1,-.03],[.63,6.88,-.035]],.006,cavo,5,12);
  tubo([[1.3,7.22,FILO-.014],[.7,7.30,-.05],[.25,7.27,-.05],[-.03,7.2,-.06],[-.09,7.02,.1],[-.1,6.95,.35]],.0085,cavo,5,30);tubo([[1.1,7.24,FILO-.014],[.5,7.22,-.04],[.12,7.02,-.06],[-.05,6.88,-.07],[-.09,6.8,.12]],.006,cavo,5,30);
  {const f=new THREE.BoxGeometry(.34,.07,.24);f.rotateX(.55);f.rotateZ(-.12);f.translate(...W(-.3,7.86,-.12));cavo.push(mondo(f));tubo([[.02,7.95,.05],[-.12,7.97,-.02],[-.24,7.9,-.08]],.014,cavo,6,10)}
  una(cavo,grigio)}

function una(L,m,vano){const g=mergeGeometries(L.map(q=>{Object.keys(q.attributes).forEach(k=>['position','normal','uv'].includes(k)||q.deleteAttribute(k));return q})),o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;if(vano)o.userData.vano=vano;G.add(o);return o}
/* ---------- cose piccole, un pezzo solo con il colore nei vertici: sirena, adesivi, vaso con la palma, paracarro ---------- */
const COSE=[],tinge=(g,h)=>{g=mondo(g);const c=new THREE.Color(h),n=g.attributes.position.count,C=new Float32Array(n*3);for(let i=0;i<n;i++)C.set([c.r,c.g,c.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(C,3));COSE.push(g);return g};
{const s=new THREE.CylinderGeometry(.1,.1,.27,18,1,false,0,Math.PI);s.rotateY(Math.PI/2);s.scale(1,1,.85);s.translate(...W(6.95,4.97,FILO-.005));tinge(s,0x9c1019);
  [[2.10,.07,0xe8e6df],[1.99,.05,0x2f3a5c],[1.90,.075,0xc8703a],[1.76,.07,0xdddcd6],[1.66,.07,0xe6e4de],[1.58,.05,0xd8d6cf],[1.49,.08,0xeae8e2]].forEach(([y,h,c])=>{const g=new THREE.CylinderGeometry(.0562,.0562,h,8,1,true,Math.PI-.62,1.05);g.translate(...W(pa(1184)-(y/5.4)*.078,y,FILO-.073));tinge(g,c)});
  /* vaso di terracotta con la palma, e quello piccolo accanto (foto di Francesco) */
  const X=-5.62,Z=-19.45-.36,vaso=(x,z,k,c)=>{const g=new THREE.LatheGeometry([[0,.012],[.125,0],[.18,.27],[.2,.275],[.205,.33],[.185,.335],[.175,.29],[0,.285]].map(([r,h])=>new THREE.Vector2(r*k,h*k)),22);g.translate(x,.02,z);tinge(g,c)};
  vaso(X,Z,1.05,0xa9573a);vaso(X+.36,Z+.08,.42,0xb07350);
  {const t=new THREE.CylinderGeometry(.075,.1,.22,9);t.translate(X,.42,Z);tinge(t,0x4a3a2a)}
  const pos=[],foglia=(a,su,L)=>{const N=15,P=[];for(let k=0;k<=N;k++){const t=k/N,r=L*Math.sin(t*1.25)/Math.sin(1.25)*.95,y=.5+su*t*L-(t*t*t)*L*(.38+su*.3);P.push([X+Math.cos(a)*r,y,Z+Math.sin(a)*r])}
    const la=[-Math.sin(a),Math.cos(a)],tri=(A,B,C)=>pos.push(...A,...B,...C);
    for(let k=1;k<=N;k++){const A=P[k-1],B=P[k],l=.23*Math.sin(Math.min(1,(k+1.5)/N*1.25)*Math.PI*.86+.15);tri(A,B,[B[0]+la[0]*.006,B[1]+.004,B[2]+la[1]*.006]);
      [-1,1].forEach(s=>{for(let q=0;q<2;q++){const u=q*.5,M0=[0,1,2].map(i=>A[i]+(B[i]-A[i])*u),M1=[0,1,2].map(i=>A[i]+(B[i]-A[i])*(u+.4)),v=[B[0]-A[0],B[1]-A[1],B[2]-A[2]];
        tri(M0,M1,[M1[0]+la[0]*s*l+v[0]*1.3,M1[1]+l*.42+v[1]*1.3,M1[2]+la[1]*s*l+v[2]*1.3])}})}};
  for(let i=0;i<34;i++){const a=i*2.39996,g=i/34;foglia(a,1.5-g*1.3,.74*(.8+caso(i,5)*.4)*(Math.sin(a)>.2?.5:1))}   /* verso il muro più corte */
  {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();const n=g.attributes.normal;for(let i=0;i<n.count;i++)n.setY(i,Math.abs(n.getY(i))*.6+.4);g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n.count*2),2));tinge(g,0x4c6b2a)}
  /* paracarro bianco sulla punta del gradone */
  {const g=new THREE.CylinderGeometry(.115,.13,.27,16);g.translate(-.72,.12,-19.45-1.83);tinge(g,0xcfcabd)}}
una(MURO,mMuro).name='facciata';una(PORTONE,mPorta,'portone').name='portone';una(FERRO,nero);
{COSE.forEach(g=>Object.keys(g.attributes).forEach(k=>['position','normal','uv','color'].includes(k)||g.deleteAttribute(k)));const m=radente(M,new THREE.MeshStandardNodeMaterial({vertexColors:true,roughness:.72,side:THREE.DoubleSide})),o=new THREE.Mesh(mergeGeometries(COSE),m);o.castShadow=o.receiveShadow=true;o.name='cose_facciata';G.add(o)}

/* ---------- portale della chiesa (giro 195), dalla foto frontale: tools/portale_da_foto.py. b = metri dall'asse, verso destra di chi guarda ---------- */
return {
/* fronte dell'ala a destra della chiesa (giro 200), dalla foto frontale: tools/ala_da_foto.py. Muro, cornice liscia della porta, anta a due riquadri, soglia, lapide a Umberto I,
   cartello del finanziamento, sirena. u = metri dalla chiesa verso la strada (x KU: nella mappa il muro finisce a 6,16), il filo del muro è s = 0; padre: x fuori dal muro, z = -u */
ala(padre){SPECCHIO=.07;const Lp=[],KU=6.16/5.95,PX=5.95/1024,b=776/1024,uvA=(a,y)=>[a/KU/5.95,1-(1-y/5.1)*b],q=P=>P.map(([u,y])=>[u*KU,y]),
    pezzo=(P,s0,s1,rg,fori=[],passi=2,f=uvA)=>lastra(q(P),s0,s1,rg,f,Lp,fori.map(q),passi),
    arcoA=(cx,cy,r,t0=0,n=26)=>Array.from({length:n+1},(_,i)=>{const t=t0+(Math.PI-2*t0)*i/n;return[cx+r*Math.cos(t),cy+r*Math.sin(t)]}),vano=(k=0,y0=0)=>[[1.645-.545-k,y0],[1.645+.545+k,y0],...arcoA(1.645,2.10,.545+k)];
  /* muro, un velo davanti a quello che regge; lo spigolo verso la strada è tondo e gira l'angolo */
  pezzo([[0,0],[4.98,0],[5.95,0],[5.95,5.1],[0,5.1]],-.05,0,.022,[vano(.03)],3);
  {const g=new RoundedBoxGeometry(.5,5.1,.42,3,.022);g.translate(6.158-.25,2.55,-.212);const p=g.attributes.position,uv=[];for(let i=0;i<p.count;i++)uv.push(...uvA(5.95+p.getZ(i),p.getY(i)));posa(g,uvA,Lp);Lp.at(-1).attributes.uv.array.set(uv)}   /* di lato la foto continua verso l'interno */
  /* cornice dipinta, liscia, con le imposte appena più larghe dell'arco */
  pezzo([...[[1.645+.545,0],[2.425,0],[2.425,2.345],[2.345,2.345]],...arcoA(1.65,2.127,.728,.303),[.955,2.345],[.872,2.345],[.86,0],[1.645-.545,0],...arcoA(1.645,2.10,.545).reverse()],-.20,.022,.009,[],3);
  /* anta: tavola, telaio con i due riquadri, cornicette, serratura */
  const F=-.135;pezzo(vano(.02,.17),F-.05,F,.003);
  pezzo(vano(.01,.17),F-.03,F+.017,.006,[[[1.215,1.29],[2.135,1.29],...arcoA(1.675,2.135,.46)].map(([x,y])=>[x,y]),[[1.215,.43],[2.135,.43],[2.135,1.185],[1.215,1.185]]],2);
  [[1.262,1.335,2.09,2.135,1],[1.262,.475,2.09,1.14,0]].forEach(([x0,y0,x1,y1,tondo])=>{const r=(x1-x0)/2,c=(x0+x1)/2;pezzo(tondo?[[x0,y0],[x1,y0],...arcoA(c,y1,r)]:quadro(x0,y0,x1,y1),F-.02,F+.009,.006,[],2)});
  {const g=new THREE.SphereGeometry(.021,12,8);g.scale(1,1,.8);g.translate(1.353*KU,1.235,F+.045);posa(g,()=>uvA(1.355*KU,1.235),Lp)}
  pezzo(quadro(1.07,-.02,2.22,.185),-.24,.03,.014,[],3);
  /* lapide: cornice di marmo in quattro pezzi, listello, lastra; si legge nel riquadro in basso a sinistra dell'immagine */
  const LX=3.855,LY=2.142,LW=1.32,LH=.915,uvL=(a,y)=>[(a/KU-LX)/LW*372/1024,(1-(1-(y-LY)/LH)*1)*(248/1024)*.992+.002],pl=(x0,y0,x1,y1,s0,s1,r)=>pezzo(quadro(LX+x0*LW,LY+y0*LH,LX+x1*LW,LY+y1*LH),s0,s1,r,[],2,uvL);
  pl(.05,.07,.95,.93,-.03,.012,.002);[[0,.925,1,1],[0,0,1,.075],[0,.0755,.05,.9245],[.945,.0755,1,.9245]].forEach(q=>pl(...q,-.03,.038,.005));
  [[.05,.905,.945,.925],[.05,.075,.945,.095],[.05,.0955,.066,.9045],[.931,.0955,.945,.9045]].forEach(q=>pl(...q,-.03,.026,.005));
  /* cartello con le quattro viti */
  pezzo(quadro(2.505,2.005,2.93,2.31),-.02,.012,.0015,[],1,(a,y)=>[(380.8+(a/KU-2.505)/.425*158.4)/1024,(1024-890.2+(y-2.005)/.305*113.4)/1024]);
  [[2.52,2.02],[2.915,2.02],[2.52,2.295],[2.915,2.295]].forEach(([u,y])=>{const g=new THREE.CylinderGeometry(.008,.009,.012,10);g.rotateX(Math.PI/2);g.translate(u*KU,y,.014);posa(g,()=>uvA(2.6*KU,2.75),Lp)});
  /* sirena d'allarme: scatola bombata */
  {const g=new RoundedBoxGeometry(.225*KU,.262,.085,4,.034),p=g.attributes.position;for(let i=0;i<p.count;i++){const z=p.getZ(i);if(z>0)p.setZ(i,z+.018*(1-(p.getY(i)/.131)**2))}g.computeVertexNormals();g.translate(.3145*KU,4.018,.042);posa(g,uvA,Lp)}
  const m=radente(M,new THREE.MeshStandardNodeMaterial()),rl=T.texture(img('esterno_ala_ril.webp'),T.uv()),p=T.positionWorld,gr=T.texture(M.texture('esterno_grana.webp',{srgb:false,metri:1}),T.vec2(T.mix(p.z,p.x,T.step(.7,T.abs(T.normalWorldGeometry.z))),p.y).div(1.8)),muro=T.smoothstep(.86,.9,rl.b);
  m.colorNode=T.vec4(T.texture(img('esterno_ala.webp',true),T.uv()).rgb.mul(gr.b.sub(.5).mul(muro).mul(.34).add(1)),1);m.normalNode=T.normalMap(T.vec3(rl.xy.add(gr.xy.sub(.5).mul(muro).mul(.3)),1),T.vec2(1,1));m.roughnessNode=rl.b;
  const o=una(Lp,m);o.name='ala';o.rotation.y=-Math.PI/2;o.position.set(W(0,0,0)[2],0,.3);padre.add(o);return o},
portale(padre,XC){SPECCHIO=.07;const Lp=[],c=-.3-XC,B0=-1.26,BW=1020/340,Y1=1612/340,uvT=(a,y)=>[(a-c-B0)/BW,y/Y1],q=P=>P.map(([b,y])=>[b+c,y]),
    pezzo=(P,s0,s1,rg,fori=[],passi=2)=>lastra(q(P),s0,s1,rg,uvT,Lp,fori.map(q),passi),R=1.15,ys=3.51,giro=(r,n=32,y=ys)=>Array.from({length:n+1},(_,i)=>{const t=Math.PI*i/n;return[r*Math.cos(t),y+r*Math.sin(t)]}),
    nicchia=(k=0)=>[[-.275-k,3.31-k],[.275+k,3.31-k],...Array.from({length:17},(_,i)=>{const t=Math.PI*i/16;return[(.275+k)*Math.cos(t),3.97+(.39+k)*Math.sin(t)]})];
  pezzo([[-R,0],[-.7,0],[-.7,2.72],[.7,2.72],[.7,0],[R,0],...giro(R)],-.25,.055,.014,[nicchia()],3);
  /* ghiera, gradino dei dentelli, mensole */
  const anello=(r1,r0)=>[...giro(r1),...giro(r0).reverse()];pezzo(anello(R+.005,1.0),0,.125,.02,[],3);pezzo(anello(1.01,.935),0,.088,.008);
  [-1,1].forEach(k=>{pezzo(quadro(k*1.055-.095,3.12,k*1.055+.095,3.44),0,.12,.018,[],3);pezzo(quadro(k*1.055-.11,3.44,k*1.055+.11,3.50),0,.145,.01)});
  /* cornice della nicchia, fondo, mensolina con la ceramica rossa */
  pezzo([[-.42,3.12],[.42,3.12],[.42,4.27],[.31,4.31],[.16,4.45],[0,4.51],[-.16,4.45],[-.31,4.31],[-.42,4.27]],0,.115,.026,[nicchia()],3);
  pezzo(nicchia(.03),-.21,-.17,.004);pezzo(quadro(-.175,3.30,.175,3.43),-.18,-.03,.01);
  [[-.035,3.545,.082,.112,.055],[.04,3.54,.068,.118,.055]].forEach(([b,y,rx,ry,rz])=>{const g=new THREE.SphereGeometry(1,14,10),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=.8+caso(p.getX(i)*2.3+b*40,p.getY(i)*2.3+p.getZ(i))*.45;p.setXYZ(i,p.getX(i)*k*rx+c+b,p.getY(i)*k*ry+y,p.getZ(i)*k*rz-.09)}g.computeVertexNormals();posa(g,()=>uvT(c+b,y+.02),Lp)});
  /* porta: due ante, ossatura in rilievo e borchie a punta */
  const F=-.215;pezzo(quadro(-.705,.05,-.003,2.715),F-.03,F,.004);pezzo(quadro(.003,.05,.705,2.715),F-.03,F,.004);
  const listello=(b0,y0,b1,y1,s=.022)=>pezzo(quadro(b0,y0,b1,y1),F-.02,F+s,.007);
  [[-.70,-.585],[-.085,-.006],[.006,.066],[.585,.70]].forEach(([b0,b1])=>listello(b0,.05,b1,2.70,.02));
  [[-.585,-.085],[.066,.585]].forEach(([b0,b1])=>{[[2.545,2.70],[1.905,2.035],[1.30,1.40],[.675,.785],[.07,.32]].forEach(([y0,y1])=>listello(b0,y0,b1,y1,y1-y0>.2?.014:.028));
    const n=9;for(let i=0;i<n;i++){const w=(b1-b0)/n;listello(b0+i*w+.004,.325,b0+(i+1)*w-.004,.668,.012)}});
  [[2.42,2.09],[1.80,1.48],[1.17,.85]].flat().forEach(y=>[-.51,-.195,.175,.49].forEach(b=>{const g=new THREE.ConeGeometry(.036,.024,4,1);g.rotateY(Math.PI/4);g.rotateX(Math.PI/2);g.translate(c+b,y,F+.012);posa(g.toNonIndexed(),()=>uvT(c+b,y),Lp)}));
  /* soglia di marmo e targa */
  pezzo(quadro(-.77,-.02,.77,.05),-.25,.075,.008);lastra([[c+1.375,1.735],[c+1.70,1.735],[c+1.70,1.915],[c+1.375,1.915]],0,.016,.003,uvT,Lp);
  const m=radente(M,new THREE.MeshStandardNodeMaterial()),rl=T.texture(img('esterno_portale_ril.webp'),T.uv());m.colorNode=T.vec4(T.texture(img('esterno_portale.webp',true),T.uv()).rgb,1);m.normalNode=normale(rl,1.1);m.roughnessNode=rl.b;
  const o=una(Lp,m);o.name='portale';padre.add(o);return o}}}
