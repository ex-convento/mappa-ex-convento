/* Mappa di luce del Laboratorio (giro 134): pavimento, muri, volta e piani dei tavoli hanno la luce calcolata punto per punto (circa 2 cm), a colori.
   Qui c'è solo dove sta ogni superficie nell'immagine; il calcolo è in tools/luce_sala.js, che legge questo stesso elenco.
   Ogni carta è un rettangolo: angolo o, lati u × w e v × h (metri, coordinate della sala), normale n, riquadro r = [x, y, larghezza, altezza] in punti.
   Se un mobile si sposta, il suo piano non combacia più con nessuna carta e torna da solo a una luce media: l'immagine va ricalcolata */
export const LATO=[1024,512],FILE='lab_luce.webp';
const k=Math.hypot(1,.3286),piano=(x0,x1,y,z0,z1,r)=>({o:[x0,y,z0],u:[1,0,0],w:x1-x0,v:[0,0,1],h:z1-z0,n:[0,1,0],r});
export const CARTE=[
  piano(-5.96,6.0,.001,-2.46,2.46,[1,1,598,246]),
  {o:[-5.96,0,-2.449],u:[1,0,0],w:10.32,v:[0,1,0],h:3.33,n:[0,0,1],r:[603,1,413,133]},
  {o:[-5.96,0,2.449],u:[1,0,0],w:11.94,v:[0,1,0],h:3.2,n:[0,0,-1],r:[1,251,477,128]},
  {o:[-5.95,0,-2.46],u:[0,0,1],w:4.92,v:[0,1,0],h:4.79,n:[1,0,0],r:[603,138,197,191]},
  {o:[5.145-.3286*2.46,0,-2.46],u:[.3286/k,0,1/k],w:4.92*k,v:[0,1,0],h:4.79,n:[-1/k,0,.3286/k],r:[804,138,207,191]},
  {volta:[2,2.77],o:[-5.96,0,0],w:12,h:2.19,r:[481,333,298,150]},
  piano(.397,1.583,.898,-.5,.566,[1,383,79,71]),piano(2.107,3.293,.898,-.635,.431,[83,383,79,71]),piano(-2.951,-1.865,.92,-.596,.406,[165,383,72,67]),
  piano(-1.211,-.174,.901,-.629,.417,[240,383,69,70]),piano(.257,1.341,.929,1.38,2.449,[312,383,72,71]),piano(1.99,2.99,.85,-2.42,-1.42,[387,383,67,67]),
  piano(-1.848,-.617,.915,1.246,2.449,[783,333,82,80]),piano(-1.741,-.56,.947,-2.449,-1.716,[868,333,79,49]),piano(-.56,.603,.947,-2.449,-1.716,[868,385,78,49])];
/* finestre e porta da cui entra il giorno: il calcolo ci manda apposta una parte dei raggi */
export const APERTURE=[{o:[-3.80,.0,-2.5],u:[1.06,0,0],v:[0,2.07,0]},{o:[5.145-.3286*.79-.005,3.08,-.79],u:[1.05*.3286,0,1.05],v:[0,1.53,0]},{o:[-5.70,2.72,-1.235],u:[0,0,.89],v:[0,.88,0]}];
/* punto (a, b da 0 a 1) di una carta: posizione e normale */
export function punto(c,a,b){if(c.volta){const f=(b-.5)*c.h,[y,r]=c.volta;return[[c.o[0]+a*c.w,y+r*Math.cos(f),r*Math.sin(f)],[0,-Math.cos(f),-Math.sin(f)]]}
  return[[0,1,2].map(i=>c.o[i]+c.u[i]*a*c.w+c.v[i]*b*c.h),c.n]}
/* carta e coordinate di un vertice (posizione p, normale n, nella sala); null se non sta su nessuna */
export function carta(p,n){for(const c of CARTE){
    if(c.volta){const [y,r]=c.volta,R=Math.hypot(p[1]-y,p[2]);if(Math.abs(R-r)>.04||n[1]>-.2||p[1]<y+.9)continue;return[c,(p[0]-c.o[0])/c.w,Math.atan2(p[2],p[1]-y)/c.h+.5]}
    if(n[0]*c.n[0]+n[1]*c.n[1]+n[2]*c.n[2]<.97)continue;const d=p.map((v,i)=>v-c.o[i]),s=q=>d[0]*q[0]+d[1]*q[1]+d[2]*q[2];if(Math.abs(s(c.n))>.02)continue;
    const a=s(c.u)/c.w,b=s(c.v)/c.h,t=c.n[1]>.5&&c.o[1]>.1?.01:.12;if(a<-t||a>1+t||b<-t||b>1+t)continue;return[c,a,b]}
  return null}
/* scrive in ogni geometria l'attributo 'luce': x, y nell'immagine (0–1) e 1 se il punto sta su una carta; altrimenti giorno, sera e 0, con valori
   medi della sala (spalle delle porte, bordi dei piani), più scuri sotto */
const giu=(y,a,b)=>y<-.5?a:b;
export function uvLuce(o,THREE,inv){const g=o.geometry=o.geometry.clone(),P=g.attributes.position,N=g.attributes.normal,L=new Float32Array(P.count*3),m=new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld),nm=new THREE.Matrix3().getNormalMatrix(m),p=new THREE.Vector3(),n=new THREE.Vector3();
  for(let i=0;i<P.count;i++){p.fromBufferAttribute(P,i).applyMatrix4(m);n.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();const q=carta(p.toArray(),n.toArray());if(!q){L[i*3]=giu(n.y,.12,.42);L[i*3+1]=giu(n.y,.03,.16);continue}
    const [c,a,b]=q,[x,y,w,h]=c.r;L[i*3]=(x+.5+a*(w-1))/LATO[0];L[i*3+1]=(y+.5+b*(h-1))/LATO[1];L[i*3+2]=1}
  /* un triangolo è sulla carta solo se lo sono tutti e tre i suoi vertici */
  const spegni=j=>{if(!L[j*3+2])return;const y=n.fromBufferAttribute(N,j).applyMatrix3(nm).normalize().y;L[j*3]=giu(y,.12,.42);L[j*3+1]=giu(y,.03,.16);L[j*3+2]=0};
  const I=g.index,t=I?I.count:P.count,id=i=>I?I.getX(i):i;for(let i=0;i<t;i+=3){const v=[id(i),id(i+1),id(i+2)];if(!v.every(j=>L[j*3+2]))v.forEach(spegni)}
  g.setAttribute('luce',new THREE.BufferAttribute(L,3))}
