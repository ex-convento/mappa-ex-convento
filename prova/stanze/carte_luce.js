/* Mappe di luce delle sale (giri 134 e 136): attrezzi comuni a laboratorio_luce.js e deposito_luce.js, letti dalla pagina e da tools/luce_sala.js.
   Ogni carta è un rettangolo: angolo o, lati u × w e v × h (metri, coordinate della sala), normale n, riquadro r = [x, y, larghezza, altezza] in punti;
   foto: true per i muri fotografati, che a volte hanno la normale verso fuori. Oppure un pezzo di volta a botte lungo x: volta [quota del centro, raggio, z del centro], h = angolo, da = angolo di partenza dalla verticale (se manca, −h/2).
   Se un mobile si sposta, il suo piano non combacia più con nessuna carta e torna da solo a una luce media: l'immagine va ricalcolata */
export const piano=(x0,x1,y,z0,z1,r)=>({o:[x0,y,z0],u:[1,0,0],w:x1-x0,v:[0,0,1],h:z1-z0,n:[0,1,0],r});
/* sistema i riquadri nell'immagine, dai più alti, a file; passo = metri per punto di ogni carta */
export function impacca(C,[W,H]){const L=C.map(c=>{const l=c.volta?c.h*c.volta[1]:c.h;c.r=[0,0,Math.max(3,Math.round(c.w/c.passo)+1),Math.max(3,Math.round(l/c.passo)+1)];return c}).sort((a,b)=>b.r[3]-a.r[3]||b.r[2]-a.r[2]);
  const file=[];let y=0;for(const c of L){const [,,w,h]=c.r,a=w+2,b=h+2;let f=file.find(f=>f.x+a<=W&&b<=f.h);if(!f){f={y,x:0,h:b};y+=b;file.push(f)}c.r[0]=f.x+1;c.r[1]=f.y+1;f.x+=a}
  if(y>H)console.error('carte di luce: non ci stanno',y,H);return C}
/* punto (a, b da 0 a 1) di una carta: posizione e normale */
export function punto(c,a,b){if(c.volta){const f=(c.da??-c.h/2)+b*c.h,[y,r,z=0]=c.volta;return[[c.o[0]+a*c.w,y+r*Math.cos(f),z+r*Math.sin(f)],[0,-Math.cos(f),-Math.sin(f)]]}
  return[[0,1,2].map(i=>c.o[i]+c.u[i]*a*c.w+c.v[i]*b*c.h),c.n]}
/* coordinate (a, b) su una carta di un vertice (posizione p, normale n, nella sala); null se non ci sta */
/* poco oltre il bordo della carta (il pavimento finisce 4 cm più in là) si legge l'ultimo punto: due punti più in là l'immagine è nera, e sulle porte restava una riga scura (giro 170) */
const orlo=(a,n)=>{const m=.4/(n-1),k=3*m/.4;return a<-m&&a>-k?-m:a>1+m&&a<1+k?1+m:a};
const t01=x=>Math.max(0,Math.min(1,x));
function su(c,p,n){
  if(c.volta){const [y,r,z=0]=c.volta,R=Math.hypot(p[1]-y,p[2]-z),f=(Math.atan2(p[2]-z,p[1]-y)-(c.da??-c.h/2))/c.h;
    if(Math.abs(R-r)>.04||Math.abs(n[1]*(p[1]-y)+n[2]*(p[2]-z))<.9*R||f<-.06||f>1.06)return null;return[t01((p[0]-c.o[0])/c.w),t01(f)]}
  const vs=n[0]*c.n[0]+n[1]*c.n[1]+n[2]*c.n[2];if((c.foto?Math.abs(vs):vs)<.97)return null;const d=p.map((v,i)=>v-c.o[i]),s=q=>d[0]*q[0]+d[1]*q[1]+d[2]*q[2];if(Math.abs(s(c.n))>.02)return null;
  const a=s(c.u)/c.w,b=s(c.v)/c.h,t=c.margine??(c.n[1]>.5&&c.o[1]>.1?.01:.12);return a<-t||a>1+t||b<-(c.sotto||t)||b>1+t?null:[orlo(a,c.r[2]),orlo(b,c.r[3])]}
/* scrive in ogni geometria l'attributo 'luce', triangolo per triangolo: x, y nell'immagine (0–1) e 1 se i tre vertici stanno sulla stessa carta; altrimenti
   giorno, sera e 0, con valori medi della sala (spalle delle porte, bordi dei piani), più scuri sotto */
const giu=(y,a,b,sopra)=>y<-.5?sopra??a:b;
export function uvLuce({CARTE,LATO},o,THREE,inv){const g=o.geometry=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone(),P=g.attributes.position,N=g.attributes.normal,L=new Float32Array(P.count*3),m=new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld),nm=new THREE.Matrix3().getNormalMatrix(m),p=new THREE.Vector3(),n=new THREE.Vector3();
  for(let i=0;i<P.count;i+=3){const v=[0,1,2].map(k=>[p.fromBufferAttribute(P,i+k).applyMatrix4(m).toArray(),n.fromBufferAttribute(N,i+k).applyMatrix3(nm).normalize().toArray()]);let q=null,c;
    for(c of CARTE){q=v.map(([p,n])=>su(c,p,n));if(q.every(Boolean))break;q=null}
    const alto=v.every(([p])=>p[1]>1.8)||undefined;   /* sotto un'architrave la luce torna su dal pavimento: con il valore dei piani dei tavoli era una fascia bruna (giro 170) */
    v.forEach(([,n],k)=>{const j=(i+k)*3;if(!q){L[j]=giu(n[1],.12,.42,alto&&.36);L[j+1]=giu(n[1],.03,.16,alto&&.13);return}
      const [x,y,w,h]=c.r;L[j]=(x+.5+q[k][0]*(w-1))/LATO[0];L[j+1]=(y+.5+q[k][1]*(h-1))/LATO[1];L[j+2]=1})}
  g.setAttribute('luce',new THREE.BufferAttribute(L,3))}
