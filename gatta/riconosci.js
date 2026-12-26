/* ===== QUALI COSE SI POSSONO MUOVERE (gatta/, giro 181) =====
   Le stanze fatte con pezzi() (prova/attrezzi.js) sono mesh uniche, ma nel gioco ogni mesh ricorda i pezzi che la compongono (userData.parti). Da qui, stanza
   per stanza e nelle sue coordinate, si ricavano gli oggetti:
   - pezzi che si compenetrano (tazza e manico, scatola ed etichetta) sono lo stesso oggetto; uno appoggiato sull'altro no;
   - un pezzo più lungo di mezzo metro (un vaso, di 65 cm) è un mobile, e ciò che gli è attaccato di lato o dentro resta fermo; ciò che ci sta sopra è un oggetto;
   - etichette, disegni e plastiche trasparenti stanno in altre mesh: i triangoli tutti dentro il riquadro di un oggetto lo seguono.
   La stanza può decidere lei con p.mobile(f, {intero}): un oggetto solo, che con intero non si rompe; oppure correggere con S.userData.gioco =
   {fermi, interi}: elenchi di punti [x, y, z]; l'oggetto che contiene il punto resta fermo, o non si rompe. ===== */
const MOBILE_MAX=.5,TORNITO_MAX=.65,INSIEME_MAX=.62,ATTACCO=.0035,LISTA=.007;
const visti=new WeakSet(),TIPI={LatheGeometry:1,CylinderGeometry:2,BoxGeometry:3};
/* dopo = false: all'avvio, le stanze con pezzi(). dopo = true: quando sono arrivati tutti i modelli, le stanze senza pezzi() (il patio) e i modelli nuovi delle altre */
export function riconosci(T,S,dopo=false){
  const stanze=new Map(),stanzaDi=o=>{let r=null;while(o){if(o.userData.amb)r=o;o=o.parent}return r};
  S.updateMatrixWorld(true);
  S.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o.userData.gatta||o.userData.contesto||o.userData.terreno||Array.isArray(o.material))return;
    const P=o.geometry?.attributes?.position;if(!P||P.isInterleavedBufferAttribute)return;const st=stanzaDi(o);if(!st||st===o)return;
    if(st.userData.amb==='esterno'||dopo&&(visti.has(o)||o.parent?.userData.gatta))return;
    if(!stanze.has(st))stanze.set(st,{pezzi:[],altre:[],conPezzi:false});if(o.userData.parti)stanze.get(st).conPezzi=true;
    /* un modello piccolo (vaso, secchio) è un oggetto intero; le sedute della panca no */
    let mo=o;while(mo&&!mo.userData.modello)mo=mo.parent;if(mo&&/weed|erba/.test(mo.userData.modello))return;   /* un prato è un riquadro di metri: terrebbe fermo tutto */
    if(mo&&!/seduta/.test(mo.userData.modello)){if(mo.userData.piccolo===undefined){const q=new T.Box3().setFromObject(mo).getSize(new T.Vector3());mo.userData.piccolo=Math.max(q.x,q.y,q.z)<=.7}
      if(mo.userData.piccolo){stanze.get(st).pezzi.push([o,[[0,(o.geometry.index||P).count,0,false,'m'+mo.id,!/pot|vaso|tazza|cup|ceram|clay|aloe/.test(mo.userData.modello)]]]);return}}
    if(o.userData.parti)stanze.get(st).pezzi.push([o,o.userData.parti]);else stanze.get(st).altre.push(o)});
  const oggetti=[],tolti=new Map(),segna=(o,t)=>{let f=tolti.get(o);if(!f)tolti.set(o,f=new Uint8Array((o.geometry.index||o.geometry.attributes.position).count/3));f[t]=1};
  const m=new T.Matrix4(),v=new T.Vector3();
  for(const [st,{pezzi,altre,conPezzi}] of stanze){
    if(!dopo){if(!conPezzi)continue;st.userData.conPezzi=true;altre.forEach(o=>visti.add(o));pezzi.forEach(([o])=>visti.add(o))}
    else if(!st.userData.conPezzi){/* il patio: i pezzi uniti dal motore si ricordano com'erano (userData.unite), gli altri valgono da soli */
      for(const o of altre.splice(0)){const n=(o.geometry.index||o.geometry.attributes.position).count;if(n>90000){altre.push(o);continue}
        let mo=o;while(mo&&!mo.userData.modello)mo=mo.parent;   /* un modello arrivato qui resta fermo (sedute, erbacce, mobili) */
        pezzi.push([o,(o.userData.unite||[[0,n,o.geometry.type]]).map(([da,k,t])=>[da,k,TIPI[t]||0,false,0,true,!!mo])])}}
    if(!pezzi.length)continue;const inv=st.matrixWorld.clone().invert(),PA=[];
    for(const [o,parti] of pezzi){m.multiplyMatrices(inv,o.matrixWorld);const e=m.elements.slice(),A=o.geometry.attributes.position.array,I=o.geometry.index?.array;
      for(const [da,n,tipo,metallo,gruppo,intero,blocca] of parti){let x0=1e9,y0=1e9,z0=1e9,x1=-1e9,y1=-1e9,z1=-1e9;
        for(let i=da;i<da+n;i++){const k=(I?I[i]:i)*3,a=A[k],b=A[k+1],c=A[k+2],x=e[0]*a+e[4]*b+e[8]*c+e[12],y=e[1]*a+e[5]*b+e[9]*c+e[13],z=e[2]*a+e[6]*b+e[10]*c+e[14];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z}
        const dx=x1-x0,dy=y1-y0,dz=z1-z0;PA.push({o,e,A,I,da,n,tipo,metallo,gruppo,intero,x0,y0,z0,x1,y1,z1,mobile:blocca||Math.max(dx,dy,dz)>(tipo===1?TORNITO_MAX:MOBILE_MAX),sottile:Math.min(dx,dy,dz)<LISTA,tondo:(tipo===1||tipo===2)&&Math.abs(dx-dz)<.03*dx+.001,padre:PA.length,fermo:false,poggia:false})}}
    const cima=i=>{while(PA[i].padre!==i)i=PA[i].padre=PA[PA[i].padre].padre;return i},unisci=(i,j)=>{i=cima(i);j=cima(j);if(i!==j)PA[j].padre=i};
    /* gli oggetti dichiarati dalla stanza */
    const G=new Map();PA.forEach((p,i)=>{if(!p.gruppo)return;const k=typeof p.gruppo==='string'?p.gruppo:p.o.id+' '+p.gruppo;if(G.has(k))unisci(G.get(k),i);else G.set(k,i);if(typeof p.gruppo==='number'||!p.mobile||Math.max(p.x1-p.x0,p.y1-p.y0,p.z1-p.z0)<=.7)p.mobile=false;p.tondo=false});
    /* quanto si toccano due pezzi: compenetrazione su ogni asse; i tondi contano come cerchi */
    /* i torniti hanno il loro profilo (raggio a ogni altezza): un pezzo tocca se un suo vertice ci entra. I riquadri da soli incollano un vaso alla cassa vicina */
    const vert=(p,f)=>{const {e,A,I}=p;for(let i=p.da;i<p.da+p.n;i++){const k=(I?I[i]:i)*3,x=A[k],y=A[k+1],z=A[k+2];if(f(e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]))return true}return false};
    const NP=24,profilo=p=>{if(p.prof)return p.prof;const F=p.prof=new Float32Array(NP),cx=(p.x0+p.x1)/2,cz=(p.z0+p.z1)/2,H=p.y1-p.y0||1e-3;const an=[];let pr=null;
      vert(p,(x,y,z)=>{an.push([(y-p.y0)/H*(NP-1),Math.hypot(x-cx,z-cz)]);return false});for(let i=0;i<an.length;i+=3)for(let c=0;c<3;c++){const [a,r]=an[i+c],[b,q]=an[i+(c+1)%3],n=Math.ceil(Math.abs(b-a))+1;for(let k=0;k<=n;k++){const t=k/n,j=Math.max(0,Math.min(NP-1,Math.round(a+(b-a)*t)));F[j]=Math.max(F[j],r+(q-r)*t)}}
      return F};
    const entra=(p,t)=>{const F=profilo(t),cx=(t.x0+t.x1)/2,cz=(t.z0+t.z1)/2,H=t.y1-t.y0||1e-3;return vert(p,(x,y,z)=>{const h=(y-t.y0)/H;return h>0&&h<1&&Math.hypot(x-cx,z-cz)<F[Math.round(h*(NP-1))]-.0008})};
    const tocco=(a,b)=>{let px=Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0),pz=Math.min(a.z1,b.z1)-Math.max(a.z0,b.z0);const py=Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0);if(px<-.0015||py<-.0015||pz<-.0015)return null;
      let pl=Math.min(px,pz);if(a.tondo||b.tondo){const [c,q]=a.tondo?[a,b]:[b,a],r=(c.x1-c.x0)/2,cx=(c.x0+c.x1)/2,cz=(c.z0+c.z1)/2;
        const d=q.tondo?Math.hypot(cx-(q.x0+q.x1)/2,cz-(q.z0+q.z1)/2)-(q.x1-q.x0)/2:Math.hypot(Math.max(q.x0-cx,0,cx-q.x1),Math.max(q.z0-cz,0,cz-q.z1));pl=Math.min(pl,r-d);if(pl<-.0015)return null}
      if(py>.0055&&pl>-.001&&!(a.tondo&&b.tondo&&Math.hypot(a.x0+a.x1-b.x0-b.x1,a.z0+a.z1-b.z0-b.z1)<.006)){const A1=a.tipo===1&&a.tondo,B1=b.tipo===1&&b.tondo;if((A1||B1)&&!(A1&&entra(b,a))&&!(B1&&entra(a,b)))return null}
      return[pl,py]};
    const griglia=new Map(),CE=.25,celle=(b,f)=>{for(let x=Math.floor((b.x0-.002)/CE);x<=(b.x1+.002)/CE;x++)for(let y=Math.floor((b.y0-.002)/CE);y<=(b.y1+.002)/CE;y++)for(let z=Math.floor((b.z0-.002)/CE);z<=(b.z1+.002)/CE;z++)f(x+','+y+','+z)};
    const visto=new Int32Array(PA.length).fill(-1);
    PA.forEach((a,i)=>celle(a,k=>{const L=griglia.get(k);if(!L){griglia.set(k,[i]);return}
      for(const j of L){if(visto[j]===i||j===i)continue;visto[j]=i;const b=PA[j];if(a.mobile&&b.mobile||a.gruppo&&b.gruppo)continue;const t=tocco(a,b);if(!t)continue;
        const [pl,py]=t,[su,giu]=a.y0>b.y0?[a,b]:[b,a],sopra=py<=.005&&su.y0>giu.y1-.0055;
        if(a.mobile||b.mobile){const [p,mob]=a.mobile?[b,a]:[a,b];if(sopra&&p===su)p.poggia=p.suMobile=true;else if(sopra){/* regge un mobile (gambe di una sedia, piedini) */if(pl>.004)p.fermo=true}else if(Math.min(pl,py)>(p.sottile?-.0015:typeof p.gruppo==='string'?.03:.0025))p.fermo=true;continue}
        if(sopra){su.poggia=true;if(su.sottile&&!giu.sottile&&!su.gruppo){unisci(i,j);continue}
          /* il centro è fuori da ciò che lo regge: non è appoggiato, è attaccato */
          (su.regge??=[]).push(j);const X=(su.x0+su.x1)/2,Z=(su.z0+su.z1)/2;if(X>giu.x0-.002&&X<giu.x1+.002&&Z>giu.z0-.002&&Z<giu.z1+.002)su.dritto=true;continue}
        const lista=(a.sottile&&!a.gruppo)||(b.sottile&&!b.gruppo);/* due cose vicine disegnate un po' una dentro l'altra (barattoli in fila, tappi compresi) restano due */
        const fianco=py>.0055&&(a.suMobile&&b.suMobile||a.tondo&&b.tondo)&&pl<.2*Math.min(a.x1-a.x0,a.z1-a.z0,b.x1-b.x0,b.z1-b.z0);
        if(Math.min(pl,py)>ATTACCO&&!fianco||lista)unisci(i,j)}
      L.push(i)}));
    const volume=p=>(p.x1-p.x0)*(p.y1-p.y0)*(p.z1-p.z0);
    PA.forEach((p,i)=>{if(!p.regge||p.dritto||p.suMobile||p.gruppo||p.regge.some(j=>PA[j].gruppo||volume(p)>volume(PA[j])*.5))return;
      const x0=Math.min(...p.regge.map(j=>PA[j].x0)),x1=Math.max(...p.regge.map(j=>PA[j].x1)),z0=Math.min(...p.regge.map(j=>PA[j].z0)),z1=Math.max(...p.regge.map(j=>PA[j].z1)),X=(p.x0+p.x1)/2,Z=(p.z0+p.z1)/2;
      if(p.regge.length<2||X<x0||X>x1||Z<z0||Z>z1)p.regge.forEach(j=>unisci(i,j))});
    /* chi non poggia su niente ma sfiora un oggetto (manico del secchio, anello di fil di ferro sull'attrezzo) è una sua parte */
    for(let g=0;g<2;g++){const GR=new Map();PA.forEach((p,i)=>{const k=cima(i);let c=GR.get(k);if(!c)GR.set(k,c={k,L:[],su:false,v:0,m:0,y:1e9});c.L.push(p);c.y=Math.min(c.y,p.y0);c.v+=volume(p);c.m=Math.max(c.m,p.x1-p.x0,p.y1-p.y0,p.z1-p.z0);if(p.mobile||p.fermo||p.suMobile||p.gruppo||p.regge?.some(j=>cima(j)!==k))c.su=true});
      const D=.004;for(const c of [...GR.values()]){if(c.su||c.m>.45)continue;let meglio=null,quanto=0;const conta=new Map();
        for(const p of c.L){const v=new Set();celle(p,k=>griglia.get(k)?.forEach(j=>v.add(j)));for(const j of v){const q=PA[j],k=cima(j);if(k===c.k||q.mobile||q.gruppo)continue;
          const t=Math.min(p.x1-q.x0,q.x1-p.x0,p.y1-q.y0,q.y1-p.y0,p.z1-q.z0,q.z1-p.z0)+D;if(t<=0)continue;const X=(p.x0+p.x1)/2,Z=(p.z0+p.z1)/2;
          /* impilati (piatti, ciotole, libri): uno sopra l'altro, larghi: restano due cose. Un manico è largo e sottile */
          if(Math.min(p.x1-p.x0,p.z1-p.z0)>.025&&X>q.x0&&X<q.x1&&Z>q.z0&&Z<q.z1&&Math.min(p.y1,q.y1)-Math.max(p.y0,q.y0)<.5*Math.min(p.y1-p.y0,q.y1-q.y0))continue;
          const e=GR.get(k);if(!e||e.m*1.3<c.m||c.y<e.y+.02)continue;   /* stesso piano: sono solo vicini */conta.set(k,(conta.get(k)||0)+t)}}
        for(const [k,t] of conta)if(t>quanto){quanto=t;meglio=k}if(meglio!==null)unisci(meglio,c.k)}}
    const M=new Map();PA.forEach((p,i)=>{const k=cima(i);if(!M.has(k))M.set(k,[]);M.get(k).push(p)});const nuovi=[];
    for(const L of M.values()){const dich=L.some(p=>p.gruppo),aMano=L.some(p=>typeof p.gruppo==='number'&&p.gruppo);if(L.some(p=>p.mobile)||!aMano&&L.some(p=>p.fermo))continue;
      const b={x0:1e9,y0:1e9,z0:1e9,x1:-1e9,y1:-1e9,z1:-1e9};let tri=0,torniti=0,metallo=0;for(const p of L){for(const k of['x','y','z']){b[k+0]=Math.min(b[k+0],p[k+0]);b[k+1]=Math.max(b[k+1],p[k+1])}tri+=p.n;if(p.tipo===1)torniti+=p.n;if(p.metallo)metallo+=p.n}
      const d=[b.x1-b.x0,b.y1-b.y0,b.z1-b.z0].sort((x,y)=>x-y);if(d[2]>(dich?.8:torniti>tri*.5?TORNITO_MAX:INSIEME_MAX)||d[1]<.018||d[0]<.004&&!dich)continue;
      const fondo=L.filter(p=>p.y0<b.y0+.012);
      nuovi.push({st,...b,parti:L,altri:[],sicuro:aMano||fondo.some(p=>p.poggia),rompe:L.some(p=>p.intero===false&&typeof p.gruppo==='string')||!L.some(p=>p.intero)&&metallo<tri*.2&&(dich||torniti>tri*.5)&&d[2]<.66,taglio:false})}
    /* etichette e plastiche: triangoli delle altre mesh tutti dentro il riquadro (4 mm di gioco); se uno è a cavallo, l'oggetto è legato a qualcos'altro e resta fermo */
    const gr2=new Map();nuovi.forEach(n=>celle(n,k=>{const L=gr2.get(k);L?L.push(n):gr2.set(k,[n])}));const w=[0,0,0,0,0,0,0,0,0];
    for(const o of altre){const P=o.geometry.attributes.position,I=o.geometry.index?.array,n=(I||P).length?I.length:P.count;if(n>150000)continue;m.multiplyMatrices(inv,o.matrixWorld);const A=P.array,e=m.elements;
      for(let t=0;t<n;t+=3){for(let c=0;c<3;c++){const k=(I?I[t+c]:t+c)*3,x=A[k],y=A[k+1],z=A[k+2];w[c*3]=e[0]*x+e[4]*y+e[8]*z+e[12];w[c*3+1]=e[1]*x+e[5]*y+e[9]*z+e[13];w[c*3+2]=e[2]*x+e[6]*y+e[10]*z+e[14]}
        const L=gr2.get(Math.floor(w[0]/CE)+','+Math.floor(w[1]/CE)+','+Math.floor(w[2]/CE));if(!L)continue;
        for(const b of L){let dentro=0,netti=0;for(let c=0;c<9;c+=3){const g=Math.min(w[c]-b.x0,b.x1-w[c],w[c+1]-b.y0,b.y1-w[c+1],w[c+2]-b.z0,b.z1-w[c+2]);if(g>-.004)dentro++;if(g>.006)netti++}
          if(dentro===3){b.altri.push([o,t/3]);break}if(netti)b.taglio=true}}}
    /* le correzioni della stanza; poi, chi regge qualcosa di fermo resta fermo anche lui */
    const {fermi=[],interi=[]}=st.userData.gioco||{},in_=(n,[x,y,z])=>x>n.x0-.003&&x<n.x1+.003&&y>n.y0-.003&&y<n.y1+.003&&z>n.z0-.003&&z<n.z1+.003;
    fermi.forEach(q=>nuovi.forEach(n=>{if(in_(n,q))n.taglio=true}));interi.forEach(q=>nuovi.forEach(n=>{if(in_(n,q))n.rompe=false}));
    const reg=(n,p)=>{const X=(p.x0+p.x1)/2,Z=(p.z0+p.z1)/2;return p.y0>n.y0+.004&&p.y0<n.y1+.006&&X>n.x0&&X<n.x1&&Z>n.z0&&Z<n.z1};
    for(let g=0,coda=nuovi.filter(n=>n.taglio);g<6&&coda.length;g++){const nn=[];for(const t of coda)for(const n of nuovi)if(!n.taglio&&reg(n,t)){n.taglio=true;nn.push(n)}coda=nn}
    for(const n of nuovi){if(n.taglio)continue;
      /* triangoli per mesh */
      const per=new Map(),agg=(o,t)=>{if(!per.has(o))per.set(o,[]);per.get(o).push(t);segna(o,t)};for(const p of n.parti)for(let t=p.da/3;t<(p.da+p.n)/3;t++)agg(p.o,t);n.altri.forEach(([o,t])=>agg(o,t));
      n.fonti=[...per].map(([o,tri])=>({o,tri,pezzi:!altre.includes(o)}));n.parti=n.altri=null;oggetti.push(n)}}
  return{oggetti,tolti}}
