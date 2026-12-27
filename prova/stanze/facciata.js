/* La facciata sulla piazzetta, vera e non dipinta (giro 191): arco di pietra, ante, pluviale, cornici, targhe e cavo sono oggetti, con gli spigoli
   consumati e la loro ombra. I colori vengono dalle foto di Francesco: esterno_facciata.webp (muro, tools/facciata_rilievo.py) ed esterno_portone.webp
   (legno e pietra, tools/portone_da_foto.py); i file _ril portano la normale (rosso, verde) e quanto la superficie è ruvida (blu).
   esterno_grana.webp è lo stucco bucherellato CC0 che si vede solo da vicino.
   Coordinate: a = metri dallo spigolo sul vicolo verso la chiesa, y = quota, d = profondità dentro il muro (negativa = sporge). */
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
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
function posa(g,f,L){const p=g.attributes.position,n=g.attributes.normal,uv=new Float32Array(p.count*2),sMax=(g.computeBoundingBox(),g.boundingBox.max.z);
  for(let i=0;i<p.count;i++){const a=p.getX(i),y=p.getY(i),s=p.getZ(i),nz=Math.abs(n.getZ(i)),k=nz>.7?0:(sMax-s)*(1-nz);uv.set(f(a-Math.sign(n.getX(i))*(Math.abs(n.getX(i))>.3?k:0),y-Math.sign(n.getY(i))*(Math.abs(n.getY(i))>.3?k:0)),i*2)}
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
{const SP=.036,DENTRO=.132,passo=.05,L1=YS,LA=Math.PI*R,TOT=2*L1+LA;
  /* giunti (metri lungo il vano): gli stipiti hanno pezzi lunghi, l'arco nove conci */
  const GI=[.62,1.31,1.98];const giunti=[...GI,...GI.map(y=>TOT-y),...[1,2,3,4.5,6,7,8].map(k=>L1+LA*k/9).filter(s=>Math.abs(s-TOT/2)>.12)];
  const S=[];for(let s=0;s<TOT;s+=passo)S.push(s);S.push(TOT);giunti.forEach(j=>S.push(j-.007,j-.002,j+.002,j+.007));S.sort((a,b)=>a-b);
  /* sezione: w = metri dall'orlo interno verso fuori, s = quanto sporge; m = dove legge nella foto (a specchio nelle spalle) */
  const r=.014,Q=[[0,-DENTRO],[0,-.08],[0,-.03],[0,SP-r]];for(let i=1;i<=3;i++){const t=i/4*Math.PI/2;Q.push([r-r*Math.cos(t),SP-r+r*Math.sin(t)])}
  [r,.05,.1,.15,.2,.25,LC-r].forEach(w=>Q.push([w,SP]));for(let i=1;i<=3;i++){const t=i/4*Math.PI/2;Q.push([LC-r+r*Math.sin(t),SP-r+r*Math.cos(t)])}Q.push([LC,SP-r],[LC,-.004]);
  const pos=[],uv=[],idx=[],n=Q.length;
  S.forEach(s=>{let ca,cy,na,ny;if(s<L1){ca=C-R;cy=s;na=-1;ny=0}else if(s>L1+LA){ca=C+R;cy=TOT-s;na=1;ny=0}else{const t=(s-L1)/R;na=-Math.cos(t);ny=Math.sin(t);ca=C+R*na;cy=YS+R*ny}
    const g=Math.min(...giunti.map(j=>Math.abs(s-j))),fuga=g<.004?.007:0,destra=s>L1+LA*.62,mangia=destra&&cy<2.5?.011:.004;
    Q.forEach(([w,h])=>{const orlo=Math.exp(-((Math.min(w,LC-w)/.03)**2)),davanti=h>-.02,x=davanti?(caso(s*9+w*31,w*22+7)-.5)*mangia*2+(caso(s*31,w*60+3)-.5)*mangia-orlo*caso(s*14,w>.1?5:9)*.008-fuga:0;
      const hh=h+x,ww=w+(w<.02?1:w>LC-.02?-1:0)*(davanti?caso(s*17,w*9)*.004+fuga*.6:0);
      const [px,yy,z]=W(ca+na*ww,cy+ny*ww,FILO-hh);pos.push(px,yy,z);
      /* nella foto l'orlo interno è in ombra: si legge da 2,5 cm in su, e le spalle rileggono la stessa pietra all'indietro */
      const m=.026+(w<=0?Math.min(.2,SP-h):w)*(LC-.05)/LC;uv.push(...uvP(ca+na*m,Math.max(.02,cy+ny*m)))})});
  for(let i=0;i<S.length-1;i++)for(let j=0;j<n-1;j++){const a=i*n+j,b=a+n;idx.push(a,b,a+1,a+1,b,b+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();PORTONE.push(g.toNonIndexed());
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
  /* marcapiano (nella foto pende appena) e copertina */
  lastra([[0,py(181)],[LARGO,py(191)],[LARGO,py(139)],[0,py(131)]],-.05,.062,.016,uvM,MURO,[],3);
  lastra([[0,py(25)],[LARGO,py(27)],[LARGO,ALTO+.02],[0,ALTO+.02]],-.05,.05,.014,(a,y)=>uvM(a,Math.min(y,py(6))),MURO,[],3);
  const targa=(x0,y0,x1,y1,s,r)=>lastra(quadro(pa(x0),py(y1),pa(x1),py(y0)),0,s,r,uvM,MURO);
  targa(1009,1154,1078,1223,.014,.004);targa(976,1443,1058,1486,.01,.003);targa(977,1498,1114,1607,.055,.008);targa(1409,651,1462,712,.085,.012)}

/* ---------- ferro: pluviale con l'imbuto, collari, cavo ---------- */
const nero=std(0x17181a,{roughness:.48,metalness:.25}),grigio=std(0x6d6e70,{roughness:.7}),FERRO=[],mondo=g=>g.index?g.toNonIndexed():g;
{const tubo=(P,r,L,n=10,seg=P.length*4)=>L.push(mondo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(([a,y,d])=>new THREE.Vector3(...W(a,y,d)))),seg,r,n)));
  const a=y=>pa(1184)+(pa(1168)-pa(1184))*(y/5.4),rp=.055,D=FILO-rp-.018;
  tubo([[a(5.42),5.42,D],[a(4),4,D],[a(2),2,D],[a(.35),.35,D],[a(.14),.15,D-.01],[a(.05),.075,D-.09]],rp,FERRO,14,40);
  const giro=(pts,y)=>{const g=new THREE.LatheGeometry(pts.map(([r,h])=>new THREE.Vector2(r,h)),18);const [x,yy,z]=W(a(y),y,D);g.translate(x,yy,z);FERRO.push(mondo(g))};
  giro([[.05,0],[.062,.02],[.075,.09],[.165,.30],[.168,.42],[.16,.425],[.15,.40],[.05,.30]],5.38);
  [.95,2.35,3.9,5.1].forEach(y=>{giro([[.054,0],[.064,.004],[.064,.034],[.054,.038]],y);const g=new THREE.BoxGeometry(.03,.03,.06);const [x,yy,z]=W(a(y),y+.019,-.03);g.translate(x,yy,z);FERRO.push(mondo(g))});
  const cavo=[];tubo([[0,200],[95,194],[230,207],[500,212],[800,212],[1000,204],[1095,196],[1180,206],[1500,215],[1800,217],[2047,217]].map(([x,y])=>[pa(x),py(y),FILO-.014]),.0095,cavo,6,60);
  G.add(new THREE.Mesh(cavo[0],grigio))}

const una=(L,m,vano)=>{const g=mergeGeometries(L.map(q=>{Object.keys(q.attributes).forEach(k=>['position','normal','uv'].includes(k)||q.deleteAttribute(k));return q})),o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;if(vano)o.userData.vano=vano;G.add(o);return o};
una(MURO,mMuro).name='facciata';una(PORTONE,mPorta,'portone').name='portone';una(FERRO,nero);
return {muro:mMuro,porta:mPorta}}
