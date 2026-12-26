/* Pezzi comuni al giardino e ai suoi muri (giro 166), usati da esterno.js (muri e terreno) e da giardino.js (oggetti).
   - luce(): le tre lampade della sera, le due sul muro e quella a cupola del bar. Un conto nei materiali, nessuna luce in più.
   - muroPietre(): la faccia del muro a secco con le pietre che sporgono davvero; rilievo e immagine vengono dallo stesso script (tools/muri_giardino.py).
   - VARCO: il contorno del passaggio sfondato in fondo, dalle foto: [0-1 da sinistra guardando il fondo, 0-1 dal basso] */
const {RILIEVO}=await import('./giardino_rilievo.js'+new URL(import.meta.url).search);
export const BAR={x:3.85,z:18.1},LAMP_H=2.0;   /* il gazebo; altezza da terra del bordo della cupola */
/* quota del terreno lungo il giardino: unica per terreno (esterno.js), oggetti (giardino.js: 2 cm più su) e cammino con lo zoom (motore). ripa: ciglio del muro a secco */
export const terra=(x,su=0)=>Math.max(1.8,2.6+su+.096*(x+5.5)),g0=x=>terra(x,.02),ripa=x=>Math.max(4.9,5.4+.15*(x+4.4));
/* estremi del retro: muro, terreno e oggetti del giardino spariscono insieme solo se li hanno uguali (giro 170) */
export const RETRO=[{x:-5.5,z:9.2},{x:8.53,z:9.2}];
/* pini dietro il giardino: [x, z, altezza]; chiome in dintorni.js, tronchi in giardino.js */
export const PINI=[[-4.6,19.8,11.5],[-5.2,27,12],[4.4,23.6,11],[9.6,24.2,11.5],[-12.8,22,8.5],[-12,29,11],[1,31.5,10],[8.5,31.5,9],[-20,29,10],[-28,29,9]];
/* quota del terreno alto dietro il muro a secco, dov'è il piede dei pini */
export const colle=(x,z)=>ripa(Math.min(x,9))-.1+.8*Math.min(1,Math.max(0,(z-17.05)/4.45));
/* nodo della luce serale su un punto (posizione e normale nel mondo), da moltiplicare per il colore; f = forza, 0 di giorno */
export function luce(T,f,ZR=9.35){const P=T.positionWorld,n=T.normalWorldGeometry,muro=[[-6.24,5.75,[1,.62,.25],1],[-1.3,5.75,[.86,.95,1],1.5]].reduce((e,[x,y,c,k])=>{const d=T.vec3(x,y,ZR+.32).sub(P),q=d.length().add(.05),u=d.div(q);
    return e.add(T.vec3(...c).mul(n.dot(u).max(0).mul(T.smoothstep(-.1,.55,u.y)).div(q.mul(q).add(.35)).mul(k)))},T.vec3(0));
  /* la cupola: la luce esce solo sotto il bordo; il bancone fa ombra davanti a sé (sotto la retta che passa per il suo piano); un po' rimbalza su teli e ghiaia */
  const y0=g0(BAR.x),d=T.vec3(BAR.x,y0+LAMP_H+.1,BAR.z).sub(P),q=d.length().add(.05),u=d.div(q),giu=T.smoothstep(.12,.42,u.y),fuori=P.z.negate().add(BAR.z-1.3),lato=P.x.sub(BAR.x).abs().mul(1.4).div(fuori.max(0).add(1.4)),
    libero=T.smoothstep(-.12,.12,P.y.sub(T.float(y0+LAMP_H).sub(fuori.add(1.3).mul(.62)))).max(T.step(fuori,0)).max(T.smoothstep(1.12,1.32,lato)),
    bar=n.dot(u).abs().mul(giu).mul(libero).div(q.mul(q).add(.3)).mul(1.15).add(T.float(.17).div(q.mul(q).add(.6)).mul(T.smoothstep(4.5,1,q)));
  return muro.mul(T.step(ZR-.4,P.z)).add(T.vec3(1,.66,.32).mul(bar)).mul(f)}
export const quantoSera=h=>5*Math.max(0,Math.min(1,h-18),Math.min(1,7-h));
/* rilievo 0-1 a u, v (in giri di 4 m) */
const alt=(u,v)=>{const N=64,x=((u%1+1)%1)*N-.5,y=Math.max(0,Math.min(N-1.001,v*N-.5)),i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,q=(i,j)=>RILIEVO[j*N+(i+N)%N]/255;
  return (q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b};
/* da, a: estremi [x, z] della faccia; fuori: verso in cui guarda [x, z]; h(m), base(m): quote lungo la faccia; terra(m): quota del suolo; sporge: rilievo massimo */
export function muroPietre({THREE},{da,a,fuori,h,base,terra,sporge=.13,passo=4/64,u0=0}){
  const L=Math.hypot(a[0]-da[0],a[1]-da[1]),tx=(a[0]-da[0])/L,tz=(a[1]-da[1])/L,nu=Math.round(L/passo),H=Math.max(...Array.from({length:60},(_,i)=>h(L*i/59)-base(L*i/59))),nv=Math.round(H/passo),V=[],U=[],I=[];
  for(let j=0;j<=nv+1;j++)for(let i=0;i<=nu;i++){const m=L*i/nu,b=base(m),y=j>nv?h(m):b+(h(m)-b)*j/nv,v=(y-terra(m))/4,u=m/4+u0,ai=Math.min(1,Math.min(m,L-m)/.12),cima=j>nv?0:Math.min(1,(nv-j)/2+.45),s=j>nv?-.12:sporge*alt(u,v)*(.35+.65*ai)*cima+.004;
    V.push(da[0]+tx*m+fuori[0]*s,y,da[1]+tz*m+fuori[1]*s);U.push(u,v)}
  const gira=(tx*fuori[1]-tz*fuori[0])>0;   /* il verso dei triangoli deve guardare fuori */
  for(let j=0;j<=nv;j++)for(let i=0;i<nu;i++){const A=j*(nu+1)+i,B=A+1,C=A+nu+1,D=C+1;gira?I.push(A,B,C,B,D,C):I.push(A,C,B,B,C,D)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
  /* le curve larghe della forma, il resto lo fa l'immagine del rilievo: normali a metà strada verso il muro piatto */
  const n=g.attributes.normal,w=new THREE.Vector3();for(let i=0;i<n.count;i++){w.set(n.getX(i)+fuori[0]*.7,n.getY(i),n.getZ(i)+fuori[1]*.7).normalize();n.setXYZ(i,w.x,w.y,w.z)}
  return g}
/* le uv di un muro dritto di M.parete, per lo stesso materiale */
export function uvPietre(o,terra){const g=o.geometry,q=g.attributes.position,u=g.attributes.uv;for(let i=0;i<q.count;i++)u.setXY(i,(q.getX(i)+q.getZ(i))/4,(q.getY(i)-terra(q.getX(i)))/4);return o}
export const VARCO=[[0,0],[.025,.08],[.0,.17],[.02,.27],[-.015,.36],[.012,.43],[.05,.50],[.035,.58],[.075,.66],[.055,.75],[.08,.82],[.065,.875],[.13,.895],[.19,.905],[.235,.93],[.245,1],[.62,1.005],[.99,1],[.975,.93],[.95,.87],[.972,.80],[.955,.73],[.99,.665],[1.03,.61],[1.02,.53],[.985,.46],[1.025,.39],[1.0,.31],[1.035,.23],[1.0,.14],[1.02,.06],[1.01,0]];
/* sasso spaccato: una palla tagliata da piani a caso, con gli spigoli vivi; base a quota 0. Le uv pescano nell'immagine del muro: tra v0 e v0+.2 (sotto .3 è roccia, sopra pietre) */
export function masso({THREE},w,h,d,seme=1,{fine=3,v0=.04,u0:uf,tagli=15,sporge=.06}={}){const c=(s=>()=>((s=Math.imul(s^s>>>15,0x2c1b3c6d)+0x6d2b79f5|0)>>>0)/4294967296)(seme*7919+3),P=[],e=new THREE.IcosahedronGeometry(1,fine),q=e.attributes.position,u=e.attributes.uv,D=new THREE.Vector3(),u0=c();
  [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].forEach(n=>P.push([new THREE.Vector3(n[0]+(c()-.5)*.35,n[1]+(c()-.5)*.35,n[2]+(c()-.5)*.35).normalize(),.78+c()*.14]));for(let i=6;i<tagli;i++)P.push([new THREE.Vector3(c()-.5,c()-.5,c()-.5).normalize(),.84+c()*.14]);
  const f=[c()*6,c()*6,c()*6],uo=uf??u0;for(let i=0;i<q.count;i++){D.fromBufferAttribute(q,i);let r=1.25;P.forEach(([n,k])=>{const a=n.dot(D);if(a>.05)r=Math.min(r,k/a)});r*=1+sporge*(Math.sin(D.x*5+f[0])*Math.sin(D.y*6+f[1])+.6*Math.sin(D.z*11+f[2])*Math.sin(D.x*9+D.y*7));
    const X=D.x*r*w/2,Y=(D.y*r+.85)*h/2,Z=D.z*r*d/2;q.setXYZ(i,X,Math.max(0,Y),Z);u.setXY(i,uo+(Math.abs(D.x)>Math.abs(D.z)?Z:X)/3,v0+(Y+(Math.abs(D.y)>.75?(Math.abs(D.x)>Math.abs(D.z)?X:Z):0))/3)}
  /* normali: metà lisce e metà a faccette, così gli spigoli restano */
  e.computeVertexNormals();const F=e.attributes.normal.clone(),T=new Map(),K=i=>[q.getX(i),q.getY(i),q.getZ(i)].map(x=>Math.round(x*2e3)).join();for(let i=0;i<q.count;i++){const k=K(i),a=T.get(k)||new THREE.Vector3();T.set(k,a.add(D.fromBufferAttribute(F,i)))}
  for(let i=0;i<q.count;i++){D.fromBufferAttribute(F,i).multiplyScalar(.6).add(T.get(K(i)).clone().normalize());D.normalize();e.attributes.normal.setXYZ(i,D.x,D.y,D.z)}
  return e}
/* tutti i sassi del giardino fatti con la pietra del muro: massi ai lati del bar, bordi rotti del varco in fondo e calcinacci. Rende una geometria sola */
export function sassi(M,unisci){const L=[],m4=new M.THREE.Matrix4(),e=new M.THREE.Euler(),c=(s=>()=>((s=Math.imul(s^s>>>15,0x2c1b3c6d)+0x6d2b79f5|0)>>>0)/4294967296)(77),
    su=(w,h,d,x,y,z,ry,o,s=Math.floor(c()*999),rz=0)=>L.push(masso(M,w,h,d,s,o).applyMatrix4(m4.makeRotationFromEuler(e.set(0,ry,rz)).setPosition(x,y,z)));
  const y=g0(BAR.x),a=px=>BAR.x-(px-795)/510;
  su(.33,.56,.32,a(131),y-.08,BAR.z-1.44,.1,{fine:5,sporge:.035,tagli:10},12);su(.29,.72,.27,a(1450),y-.2,BAR.z-1.44,.5,{fine:5,sporge:.06},31,.08);su(.32,.17,.26,a(1520),g0(a(1520))-.03,BAR.z-1.64,.35,{fine:4,sporge:.03,tagli:9,u0:.36,v0:.78},5);
  /* varco: pietre rotte lungo gli stipiti, nello spessore del muro; in alto resta sano, sotto l'architrave */
  const zv=A=>14.8+.775-A*1.55,yv=B=>1.5+B*1.95;let giro=0;
  VARCO.forEach(([A1,B1],i)=>{if(i<4||i>28)return;const [A0,B0]=VARCO[i-1];if(B0>.99&&B1>.99)return;const n=Math.max(1,Math.round(Math.hypot((A1-A0)*1.55,(B1-B0)*1.95)/.15));
    for(let k=0;k<n;k++){const t=(k+.5)/n,A=A0+(A1-A0)*t,B=B0+(B1-B0)*t,sopra=B>.88&&A<.245,w=.2+c()*.16,h=.15+c()*.12,lato=A<.5?1:-1;
      [-.17,.07].forEach(dx=>su(.26+c()*.1,h,w,-21.3+dx+(c()-.5)*.06,yv(B)-h/2+(sopra?h*.38:0),zv(A)+(sopra?0:lato*w*.36),(c()-.5)*.5,{fine:2,v0:.34+c()*.4}));giro++}});
  /* i sassi piccoli prendono la faccia di una sola pietra dell'immagine: a cavallo di un giunto venivano neri. Centri delle pietre grandi, in giri */
  const FACCE=[[.38,.81],[.64,.47],[.235,.915],[.94,.6],[.085,.56],[.44,.71],[.90,.80],[.16,.64]],faccia=w=>{const [a,b]=FACCE[Math.floor(c()*FACCE.length)];return{fine:w>.14?2:1,u0:a,v0:b-w*.12}};
  for(let i=0;i<26;i++){const w=.05+c()*c()*.24;su(w*1.2,w*.7,w,-20.95+(c()-.4)*.9,1.77,zv(-.08+c()*1.9),c()*3,faccia(w))}
  su(.34,.5,.28,-20.87,1.74,zv(-.17),.4,{fine:4,sporge:.05},8);
  /* cornici, architravi e davanzali del corpo in fondo: lastre di pietra con gli spigoli consumati. Punti della foto (vedi giardino.js) */
  const qz=x=>15.575-(x-145)/294,qy=y=>1.5+(825-y)/254,ru=(a,b,k)=>Math.sin(a*37+b*61+k*13)*.6+Math.sin(a*91-b*47+k*29)*.4,
    la=(a,b,c_,d,sp,rz=0)=>{const w=(b-a)/294,h=(d-c_)/254,g=new M.THREE.BoxGeometry(sp+.06,h,w,2,Math.max(2,Math.round(h/.05)),Math.max(2,Math.round(w/.05))),q=g.attributes.position,u=g.attributes.uv,n=g.attributes.normal,k=c()*9,uo=c(),vo=.02+c()*.1;
      for(let i=0;i<q.count;i++){const X=q.getX(i),Y=q.getY(i),Z=q.getZ(i),b1=X>sp/2,b2=Math.abs(Y)>h/2-.004,b3=Math.abs(Z)>w/2-.004,o=(b1+b2+b3-1)*(.008+.016*Math.max(0,ru(Y*1.7,Z*1.3,k)));u.setXY(i,uo+(Z+(Math.abs(n.getZ(i))>.5?X:0))/3,vo+(Y+(Math.abs(n.getY(i))>.5?X:0))/3);
        q.setXYZ(i,X-(b1?Math.max(0,o)+.007*ru(Y,Z,k):0),Y-Math.sign(Y)*(b2?Math.max(0,o):0),Z-Math.sign(Z)*(b3?Math.max(0,o):0))}
      const e2=g.toNonIndexed();e2.computeVertexNormals();L.push(e2.applyMatrix4(m4.makeRotationX(rz).setPosition(-21.05+sp/2-.03,qy((c_+d)/2),qz((a+b)/2))))};
  [[118,330,302,326,.15,.01],[332,560,300,325,.17,-.012],[562,662,306,328,.11,.02],[300,600,22,66,.09,.004],[300,342,68,300,.05],[554,592,70,150,.07,.01],[558,590,152,205,.05,-.02],[556,596,207,300,.07,.012],[344,556,258,298,.1,-.006],
   [1085,1396,12,62,.1,.006],[1100,1158,64,296,.06],[1356,1394,64,300,.05],[1150,1262,232,300,.11,.03],[1264,1356,240,298,.08,-.02],[1016,1034,352,720,.045,.006],[1036,1098,485,720,.05,-.006],[1112,1392,350,384,.06,.004],[1112,1290,386,412,.045,-.02],[1292,1392,388,430,.03,.012],[1396,1452,350,440,.055,-.02],[1394,1412,442,720,.05,.004],[918,1592,714,726,.33]].forEach(a=>la(...a));
  /* pietre sparse nel giardino */
  for(let i=0;i<40;i++){const x=-10+c()*20.5,z=9.9+c()*6.4,w=.04+c()*c()*.2;if(z>15.2&&x>1.8&&x<6.2)continue;su(w*1.4,w*.7,w,x,g0(x)-w*.15,z,c()*3,faccia(w))}
  return unisci(L)}
