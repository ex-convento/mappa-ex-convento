/* ===== OGGETTI CHE CADONO E SI ROMPONO (gatta/, giri 178 e 181) =====
   Quali sono lo dice riconosci.js. Restano fusi nella mesh della loro zona (una sola, veloce sul telefono) finché Totore non li tocca. Al primo urto i loro
   triangoli si svuotano e l'oggetto diventa una mesh sua con gli stessi materiali (nessun programma nuovo) e un corpo rigido.
   Conti ridotti al necessario, senza motore fisico:
   - contro la mappa: una ventina di punti estremi della forma; un punto è entrato in un piano se il segmento dal centro al punto lo attraversa;
   - tra oggetti piccoli e contro Totore: ogni oggetto è una colonnina di sfere;
   - gli oggetti grandi (scatole, secchi) sono anche una scatola: ferma Totore, che ci può salire, e regge ciò che ci cade sopra;
   - le ceramiche che arrivano forte vanno in cocci: la forma si taglia con piani attorno a punti a caso della superficie, ogni coccio ha il suo spessore.
     I cocci di un oggetto sono una mesh sola, spostata dal processore finché si muovono;
   - chi sta fermo si addormenta e non costa più niente.
   Ricaricando la pagina tutto torna al suo posto. ===== */
const G=9.8,PASSO=1/120,SVEGLI=28,GRANDE=.1,ROTTURA=2.3,COCCI=7,COCCI_MAX=260,SPESSO=.0035;

export function creaOggetti(T,mondo,OGG,{suona=()=>{},fermi=()=>{},rotto=()=>{}}={}){
  const corpi=[],rotti=[],V3=()=>new T.Vector3(),v1=V3(),v2=V3(),v3=V3(),n=V3(),r=V3(),q1=new T.Quaternion(),q2=new T.Quaternion(),bb=new T.Box3(),m1=new T.Matrix4(),m2=new T.Matrix4(),UNO=new T.Vector3(1,1,1);
  let resto=0,mossi=0;const daRompere=[],stanze=new Map();
  const stanza=st=>{if(!stanze.has(st)){const inv=st.matrixWorld.clone().invert(),p=V3(),q=new T.Quaternion();inv.decompose(p,q,V3());const g=new T.Quaternion();st.matrixWorld.decompose(V3(),g,V3());stanze.set(st,{inv,q,g})}return stanze.get(st)};

  const aggiungi=L=>{for(const o of L){const cl=new T.Vector3((o.x0+o.x1)/2,(o.y0+o.y1)/2,(o.z0+o.z1)/2),h=new T.Vector3((o.x1-o.x0)/2,(o.y1-o.y0)/2,(o.z1-o.z0)/2),R=(h.x+h.z)/2*.92,rs=Math.max(.004,Math.min(R,h.y)),k=Math.max(1,Math.min(5,Math.round(h.y/rs))),sfere=[],s=stanza(o.st);
    for(let i=0;i<k;i++)sfere.push(new T.Vector3(0,k>1?(-h.y+rs)+(2*h.y-2*rs)*i/(k-1):0,0));
    const pos=cl.clone().applyMatrix4(o.st.matrixWorld),q=s.g.clone(),mas=Math.max(1,Math.min(12,(8*h.x*h.y*h.z/.0015)**.7));
    const b={id:corpi.length,o,cl,h,R:h.length(),rs,sfere,nel:sfere.map(p=>p.clone().applyQuaternion(q).add(pos)),pos,q,v:V3(),w:V3(),mas,iM:1/mas,grande:Math.max(h.x,h.y,h.z)>GRANDE&&Math.min(h.x,h.y,h.z)>.03,rompe:o.rompe,me:null,sveglio:false,fermo:0,suono:0,tolto:false,fisso:false,verificato:o.sicuro};
    corpi.push(b)}};
  aggiungi(OGG);

  /* ---------- stacco ---------- */
  const daAggiornare=new Set();
  function estrai({o,tri},st,cl){
    /* le copie di un modello condividono la geometria: prima di toccarla se ne prende una sua */
    let mo=o;while(mo&&!mo.userData.modello)mo=mo.parent;if(mo&&!o.userData.sua){o.geometry=o.geometry.clone();o.userData.sua=true}
    const g=o.geometry,I=g.index?.array,P=g.attributes.position;
    /* tutta la mesh (un modello): basta una copia */
    if(I&&tri.length*3===I.length){const G1=g.clone();G1.applyMatrix4(m1.makeTranslation(-cl.x,-cl.y,-cl.z).multiply(stanza(st).inv).multiply(o.matrixWorld));I.fill(0);daAggiornare.add(g.index);return G1}
    const nuovi=new Map(),ix=[];
    for(const t of tri)for(let c=t*3;c<t*3+3;c++){const k=I?I[c]:c;let j=nuovi.get(k);if(j===undefined){j=nuovi.size;nuovi.set(k,j)}ix.push(j)}
    const N=nuovi.size,G2=new T.BufferGeometry();
    for(const nome in g.attributes){const a=g.attributes[nome];if(!a.array)continue;const z=a.itemSize,A=new a.array.constructor(N*z);for(const [k,j] of nuovi)for(let e=0;e<z;e++)A[j*z+e]=a.array[k*z+e];G2.setAttribute(nome,new T.BufferAttribute(A,z,a.normalized))}
    G2.applyMatrix4(m1.makeTranslation(-cl.x,-cl.y,-cl.z).multiply(stanza(st).inv).multiply(o.matrixWorld));G2.setIndex(ix);
    /* nella mesh della zona i triangoli diventano punti */
    if(I){for(const t of tri)I.fill(0,t*3,t*3+3);daAggiornare.add(g.index)}else{for(const t of tri)for(let c=t*9+3;c<t*9+9;c++)P.array[c]=P.array[t*9+c%3];daAggiornare.add(P)}
    return G2}
  /* punti estremi in alto, a metà e in basso, in otto direzioni */
  function estremi(PP,h,quanti=8){const visti=new Set(),L=[];
    for(const y of [-1,0,1])for(let i=0;i<quanti;i++){const a=i*2*Math.PI/quanti;v1.set(Math.cos(a)/Math.max(h.x,.002),y*3/Math.max(h.y,.002),Math.sin(a)/Math.max(h.z,.002));let m=-1e9,k=0;for(const P of PP)for(let j=0,u=3*Math.max(1,Math.floor(P.length/9000));j<P.length;j+=u){const s=P[j]*v1.x+P[j+1]*v1.y+P[j+2]*v1.z;if(s>m){m=s;v2.set(P[j],P[j+1],P[j+2])}}
      const c=Math.round(v2.x*400)+','+Math.round(v2.y*400)+','+Math.round(v2.z*400);if(!visti.has(c)){visti.add(c);L.push(v2.clone())}}
    return L}
  function stacca(b){const {st,fonti}=b.o,gr=b.me=new T.Group();
    for(const f of fonti){const me=new T.Mesh(estrai(f,st,b.cl),f.o.material);me.geometry.computeBoundingSphere();me.castShadow=f.o.castShadow;me.receiveShadow=f.o.receiveShadow;me.renderOrder=f.o.renderOrder;me.userData.gatta=true;me.userData.pezzi=f.pezzi;gr.add(me)}
    gr.position.copy(b.cl);st.add(gr);b.punti=estremi(gr.children.map(m=>m.geometry.attributes.position.array),b.h);b.pw=b.punti.map(V3);
    /* inerzia di un cilindro */
    const Ra=(b.h.x+b.h.z)/2,H=2*b.h.y,lato=12/(3*Ra*Ra+H*H);b.iI=new T.Vector3(lato,2/(Ra*Ra),lato).multiplyScalar(b.iM);mossi++}

  let quantiSvegli=0;
  /* Su cosa poggia, la prima volta che si sveglia: una griglia di punti sotto il fondo, ognuno con la superficie che ha sotto. L'oggetto si posa su quella più alta e i punti
     dove c'è appoggio diventano suoi punti di contatto (gli spigoli da soli cadrebbero tra le doghe di un pallet o ai lati di un vaso stretto).
     Risposta: 0 niente sotto, 1 il centro è fuori dall'appoggio (scopa contro il muro), 2 sta in piedi */
  function posa(b){const V=[],tol=Math.min(.02,.004+b.h.y*.15);for(const m of b.me.children){const P=m.geometry.attributes.position.array;for(let i=0;i<P.length;i+=3)if(P[i+1]<-b.h.y+tol)V.push([P[i],P[i+2]])}
    const inv=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),guscio=L=>{L=L.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const U=[];for(const R of [L,L.slice().reverse()]){const K=[];for(const p of R){while(K.length>1&&inv(K[K.length-2],K[K.length-1],p)<=1e-10)K.pop();K.push(p)}K.pop();U.push(...K)}return U};
    const H=guscio(V);if(!H.length)return 0;let x0=9,x1=-9,z0=9,z1=-9;for(const [x,z] of H){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}
    const in_=(H,x,z)=>H.length>2&&H.every((a,i)=>inv(a,H[(i+1)%H.length],[x,z])>=-1e-7),cx=(x0+x1)/2,cz=(z0+z1)/2,PT=H.filter((_,i)=>i%Math.ceil(H.length/12)===0).map(([x,z])=>[cx+(x-cx)*.97,cz+(z-cz)*.97]);
    for(let i=0;i<7;i++)for(let k=0;k<7;k++){const x=x0+(x1-x0)*(i+.5)/7,z=z0+(z1-z0)*(k+.5)/7;if(in_(H,x,z))PT.push([x,z])}
    const largo=Math.max(b.h.x,b.h.z),su=.015+largo*.03,giu=.012+largo*.1,A=[],p=V3(),d=V3().set(0,-1,0),sotto=corpi.filter(c=>c!==b&&!c.tolto&&Math.abs(c.pos.x-b.pos.x)<c.R+b.R&&Math.abs(c.pos.z-b.pos.z)<c.R+b.R&&Math.abs(c.pos.y+c.h.y-b.pos.y+b.h.y)<su+giu),reg=new Set();
    for(const [x,z] of PT){p.set(x,-b.h.y,z).applyQuaternion(b.q).add(b.pos);const fondo=p.y;p.y+=su;let y=-1e9,chi=null;for(const k of mondo.raggio(p,d,su+giu))if(k.p?.y>y){y=k.p.y;chi=null}
      for(const c of sotto){v1.copy(p).sub(c.pos).applyQuaternion(q2.copy(c.q).conjugate());const t=c.pos.y+c.h.y;if(Math.abs(v1.x)<c.h.x&&Math.abs(v1.z)<c.h.z&&t>y&&t<p.y&&t>fondo-giu){y=t;chi=c}}
      if(y>-1e8){A.push([x,z,y-fondo]);if(chi)reg.add(chi)}}
    if(!A.length)return 0;
    const alto=Math.max(...A.map(a=>a[2])),B=A.filter(a=>a[2]>alto-Math.max(.004,Math.min(giu,b.h.y*.5))),G=guscio(B);b.pos.y+=alto;b.sotto=[...reg];
    G.filter((_,i)=>i%Math.ceil(G.length/8)===0).forEach(([x,z])=>{const a=B.find(a=>a[0]===x&&a[1]===z);b.punti.push(V3().set(x,-b.h.y+a[2]-alto,z))});b.R=Math.max(b.R,...b.punti.map(p=>p.length()));
    /* la stanza è disegnata, non misurata: un oggetto può entrare di un dito nel muro o nel vicino. Quei punti si accorciano e quel tanto con il vicino è permesso, altrimenti al
       primo tocco salterebbe via. insieme: i riquadri si compenetrano (cose infilate, strette in fila), tra loro non si urtano */
    b.insieme=new Set();for(const c of corpi)if(c!==b&&!c.tolto&&!b.sotto.includes(c)&&Math.min(b.h.x+c.h.x-Math.abs(b.pos.x-c.pos.x),b.h.y+c.h.y-Math.abs(b.pos.y-c.pos.y),b.h.z+c.h.z-Math.abs(b.pos.z-c.pos.z))>.015){b.insieme.add(c);c.tolto=true}
    b.tolto=true;for(const p of b.punti){const l=p.length();if(l<1e-3)continue;d.copy(p).applyQuaternion(b.q).divideScalar(l);const k=mondo.raggio(b.pos,d,l)[0];if(k&&k.d<l-.001)p.multiplyScalar(Math.max(.15,(k.d-.001)/l))}b.tolto=false;for(const c of b.insieme)c.tolto=false;
    b.pw=b.punti.map(V3);sfereMondo(b);b.agio=new Map();for(const c of corpi)if(c!==b&&!c.tolto&&c.pos.distanceTo(b.pos)<b.R+c.R){let m=0;for(const p of b.nel)for(const q of c.nel)m=Math.max(m,b.rs+c.rs-p.distanceTo(q));if(m>0)b.agio.set(c,m)}
    return in_(G,0,0)?2:1}
  function sopra(b,alto,spostato=false){
    for(const c of corpi)if(!c.sveglio&&!c.tolto&&(!c.fisso||spostato)&&c.pos.y>b.pos.y-b.h.y&&c.pos.y-c.h.y<alto+.012&&(c.pos.y>b.pos.y||c.R<b.R*.8)&&Math.abs(c.pos.x-b.pos.x)<b.h.x+.3*c.h.x&&Math.abs(c.pos.z-b.pos.z)<b.h.z+.3*c.h.z){/* anche chi stava fermo perché legato a lui */if(c.fisso){if(c.pos.y<b.pos.y)continue;c.fisso=false}sveglia(c,true)}
    for(const R of rotti)for(const c of R.cocci)if(c&&!c.sveglio&&!c.tolto&&Math.abs(c.pos.x-b.pos.x)<b.R+c.R&&Math.abs(c.pos.z-b.pos.z)<b.R+c.R&&c.pos.y>b.pos.y-b.h.y&&c.pos.y<alto+.08){c.sveglio=true;c.fermo=0;c.veglia=0}}
  function sveglia(b,spinto=false){if(b.tolto||b.fisso)return false;if(b.sveglio){b.fermo=0;return true}
    if(quantiSvegli>=SVEGLI)return false;
    /* non si sapeva su cosa poggia: se sotto non c'è niente è appeso o avvitato, e resta lì */
    if(!b.verificato){b.verificato=true;v1.set(0,-1,0);let su=false;for(const [x,z] of [[0,0],[.6,.6],[-.6,.6],[.6,-.6],[-.6,-.6]]){v2.set(x*b.h.x,0,z*b.h.z).applyQuaternion(b.q).add(b.pos);if(mondo.raggio(v2,v1,b.h.y+.02).some(k=>k.d>b.h.y-.012)){su=true;break}}
      if(!su){const y=b.pos.y-b.h.y;su=corpi.some(c=>c!==b&&!c.tolto&&c.pos.y+c.h.y>y-.012&&c.pos.y-c.h.y<y&&c.pos.y<b.pos.y&&Math.abs(c.pos.x-b.pos.x)<c.h.x+.2*b.h.x&&Math.abs(c.pos.z-b.pos.z)<c.h.z+.2*b.h.z)}
      if(!su){b.fisso=true;return false}}
    const alto=b.pos.y+b.h.y;if(!b.me){stacca(b);b.posa=posa(b);if(!spinto&&!b.posa){b.fisso=true;return false}}b.sveglio=true;b.fermo=0;b.veglia=0;quantiSvegli++;
    /* ciò che ci sta sopra o dentro resta senza appoggio */
    sopra(b,alto);
    return true}
  const dormi=b=>{b.sveglio=false;b.v.set(0,0,0);b.w.set(0,0,0);b.prima=null;b.giro=0;if(!b.coccio)quantiSvegli--};

  /* w += I⁻¹ (r × j·d), nel verso dell'oggetto */
  function gira(b,r,d,j){v3.crossVectors(r,d).multiplyScalar(j).applyQuaternion(q1.copy(b.q).conjugate()).multiply(b.iI).applyQuaternion(b.q);b.w.add(v3)}
  const rigido=(b,r,d)=>{v3.crossVectors(r,d).applyQuaternion(q1.copy(b.q).conjugate());return b.iM+v3.x*v3.x*b.iI.x+v3.y*v3.y*b.iI.y+v3.z*v3.z*b.iI.z};
  const spinta=(b,r,d,j)=>{b.v.addScaledVector(d,j*b.iM);gira(b,r,d,j)};
  const velIn=(b,r,out)=>out.crossVectors(b.w,r).add(b.v);
  function urto(b,forza){if(b.rompe&&!b.coccio&&forza>ROTTURA&&!b.daRompere){b.daRompere=true;daRompere.push(b);return}
    const t=performance.now();if(forza>.45&&t-b.suono>(b.coccio?160:70)){b.suono=t;suona({forza:b.coccio?forza*.35:forza,misura:b.R*2,sordo:!b.coccio&&!b.rompe,x:b.pos.x,y:b.pos.y,z:b.pos.z})}}
  /* contatto con qualcosa di fermo: rimbalzo solo se arriva forte, poi attrito */
  /* k: il contatto ricorda la spinta già data nel passo e può restituirne: senza, ogni punto spinge troppo e una bottiglia ferma comincia a dondolare finché cade */
  function appoggio(b,r,n,rimbalzo=.22,mu=.5,k=null){const vn=velIn(b,r,v1).dot(n),prima=k?k[5]:0;if(vn>=0&&!prima)return;
    const j=Math.max(-prima,-(1+(vn<-.5?rimbalzo:0))*vn/rigido(b,r,n));if(k)k[5]+=j;spinta(b,r,n,j);if(j<=0)return;urto(b,-vn);
    velIn(b,r,v1);v2.copy(v1).addScaledVector(n,-v1.dot(n));const l=v2.length();if(l>1e-4){v2.multiplyScalar(-1/l);const k=rigido(b,r,v2);spinta(b,r,v2,Math.min(l/k,mu*j))}}

  /* triangoli della mappa vicini a un corpo per questo fotogramma: [ax..cz, nx,ny,nz, d]; più le facce degli oggetti grandi */
  const FACCE=[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]];
  function vicini(b,dt){const m=b.R+b.v.length()*dt+.03;bb.min.copy(b.pos).addScalar(-m);bb.max.copy(b.pos).addScalar(m);const L=[];
    const agg=(a,b2,c)=>{v1.subVectors(b2,a);v2.subVectors(c,a);n.crossVectors(v1,v2);const l=n.length();if(l<1e-9)return;n.divideScalar(l);L.push([a.x,a.y,a.z,b2.x,b2.y,b2.z,c.x,c.y,c.z,n.x,n.y,n.z,n.dot(a)])};
    mondo.triangoli(bb,agg);b.accanto=[];
    for(const c of corpi){if(c===b||c.tolto||b.insieme?.has(c)||c.insieme?.has(b))continue;const k=m+c.R+.04;if(Math.abs(c.pos.x-b.pos.x)>k||Math.abs(c.pos.y-b.pos.y)>k||Math.abs(c.pos.z-b.pos.z)>k)continue;
      if(c.grande||c.fisso||!c.sveglio&&b.sotto?.includes(c)){const S=[];for(let i=0;i<8;i++)S.push(V3().set(i&4?c.h.x:-c.h.x,i&2?c.h.y:-c.h.y,i&1?c.h.z:-c.h.z).applyQuaternion(c.q).add(c.pos));for(const f of FACCE){agg(S[f[0]],S[f[1]],S[f[2]]);agg(S[f[0]],S[f[2]],S[f[3]])}}
      if(!b.coccio)b.accanto.push(c)}
    b.tri=L}
  const dentro=(t,x,y,z)=>{/* il punto (sul piano) è nel triangolo? */for(let i=0;i<9;i+=3){const k=(i+3)%9,ex=t[k]-t[i],ey=t[k+1]-t[i+1],ez=t[k+2]-t[i+2],px=x-t[i],py=y-t[i+1],pz=z-t[i+2];
    if((ey*pz-ez*py)*t[9]+(ez*px-ex*pz)*t[10]+(ex*py-ey*px)*t[11]<-1e-7)return false}return true};
  const cont=[];
  function mappa(b){cont.length=0;const c=b.pos;for(let i=0;i<b.punti.length;i++)b.pw[i].copy(b.punti[i]).applyQuaternion(b.q);
    for(const t of b.tri){const dc=c.x*t[9]+c.y*t[10]+c.z*t[11]-t[12];if(Math.abs(dc)>b.R)continue;const s=dc<0?-1:1;
      for(let i=0;i<b.pw.length;i++){const p=b.pw[i],dp=dc+p.x*t[9]+p.y*t[10]+p.z*t[11];if(dp*s>=0)continue;const u=dc/(dc-dp);
        if(dentro(t,c.x+p.x*u,c.y+p.y*u,c.z+p.z*u))cont.push([i,s*t[9],s*t[10],s*t[11],-dp*s,0])}}
    let fuori=0,fx=0,fy=0,fz=0;
    /* prima una spinta sola nel mezzo dei punti che poggiano: chi sta in piedi resta fermo, senza che un angolo spinga prima degli altri */
    if(!b.coccio){let q=0;r.set(0,0,0);for(const k of cont)if(k[2]>.95){r.add(b.pw[k[0]]);q++}if(q>2){r.divideScalar(q);const M=[0,0,0,0,0,0];appoggio(b,r.clone(),n.set(0,1,0),.22,.5,M);for(const k of cont)if(k[2]>.95)k[5]=M[5]/q}}
    b.pari=!b.pari;
    for(let giro=0;giro<(b.coccio?2:4);giro++)for(let i=0;i<cont.length;i++){/* avanti e indietro: sempre lo stesso ordine farebbe girare l'oggetto */const k=cont[(giro&1)===(b.pari?1:0)?cont.length-1-i:i];n.set(k[1],k[2],k[3]);appoggio(b,b.pw[k[0]],n,.22,.5,k);if(!giro&&k[4]>fuori){fuori=k[4];fx=k[1];fy=k[2];fz=k[3]}}
    if(fuori>.0006){const s=Math.min(.01,(fuori-.0005)*.35);c.x+=fx*s;c.y+=fy*s;c.z+=fz*s}
    b.tocca=cont.length}

  /* il centro non attraversa mai una superficie: le cose sottili (cocci, piatti) altrimenti passerebbero sotto il pavimento */
  function oltre(b,ox,oy,oz){const c=b.pos;for(const t of b.tri){const d0=ox*t[9]+oy*t[10]+oz*t[11]-t[12],d1=c.x*t[9]+c.y*t[10]+c.z*t[11]-t[12];if(d0*d1>0||d0===d1)continue;const u=d0/(d0-d1);
      if(!dentro(t,ox+(c.x-ox)*u,oy+(c.y-oy)*u,oz+(c.z-oz)*u))continue;const s=d0<0?-1:1,k=s*.002-d1;c.x+=t[9]*k;c.y+=t[10]*k;c.z+=t[11]*k;const vn=b.v.x*t[9]+b.v.y*t[10]+b.v.z*t[11];if(vn*s<0){b.v.x-=t[9]*vn;b.v.y-=t[10]*vn;b.v.z-=t[11]*vn}}}
  const sfereMondo=b=>{for(let i=0;i<b.sfere.length;i++)b.nel[i].copy(b.sfere[i]).applyQuaternion(b.q).add(b.pos)};
  function traLoro(a){for(const b of a.accanto){if(b.tolto||b.fisso||b.sveglio&&b.id<a.id||!b.sveglio&&a.sotto?.includes(b))continue;const m=a.R+b.R;
      if(Math.abs(a.pos.x-b.pos.x)>m||Math.abs(a.pos.y-b.pos.y)>m||Math.abs(a.pos.z-b.pos.z)>m)continue;
      let meglio=a.agio?.get(b)||b.agio?.get(a)||0,A,B;const gia=meglio;for(const p of a.nel)for(const s of b.nel){const k=a.rs+b.rs-p.distanceTo(s);if(k>meglio){meglio=k;A=p;B=s}}
      if(!A)continue;n.subVectors(A,B);if(n.lengthSq()<1e-8)n.set(0,1,0);n.normalize();
      const ra=r.copy(A).addScaledVector(n,-a.rs).sub(a.pos).clone(),va=velIn(a,ra,V3());
      let rb=null;if(b.sveglio){rb=B.clone().addScaledVector(n,b.rs).sub(b.pos);va.sub(velIn(b,rb,v2))}
      const vn=va.dot(n);
      /* con un oggetto grande di mezzo gli urti li fanno le sue facce: qui si sveglia soltanto chi viene spinto */
      if(a.grande||b.grande){if(!b.sveglio&&vn<-.25&&a.mas>b.mas*.4)sveglia(b);if(!a.grande||b.grande)continue}
      if(vn<0){
        /* chi dorme si sveglia solo con un colpo vero, altrimenti fa da appoggio */
        if(!b.sveglio&&vn<-.35&&sveglia(b)){rb=B.clone().addScaledVector(n,b.rs).sub(b.pos)}
        if(b.sveglio&&rb){const j=-(1.25)*vn/(rigido(a,ra,n)+rigido(b,rb,n)),d=n.clone();spinta(a,ra,d,j);spinta(b,rb,d,-j);urto(a,-vn)}else appoggio(a,ra,n.clone(),.15,.3)}
      const s=Math.min(.004,(meglio-gia)*.15);a.pos.addScaledVector(n,b.sveglio?s/2:s);if(b.sveglio)b.pos.addScaledVector(n,-s/2)}}

  /* ---------- rottura ---------- */
  /* taglia un poligono [vertici come vettori di numeri] con il piano n·p <= d (n sui primi tre numeri) */
  function taglia(L,nx,ny,nz,d){const out=[];for(let i=0;i<L.length;i++){const a=L[i],b=L[(i+1)%L.length],da=a[0]*nx+a[1]*ny+a[2]*nz-d,db=b[0]*nx+b[1]*ny+b[2]*nz-d;if(da<=0)out.push(a);if(da<0&&db>0||da>0&&db<0){const t=da/(da-db);out.push(a.map((x,k)=>x+(b[k]-x)*t))}}return out}
  function rompi(b){b.tolto=true;if(b.sveglio)dormi(b);b.me.removeFromParent();
    /* una pianta nel vaso è una mesh sola di migliaia di triangoli: tagliarla costa un decimo di secondo. L'orlo del vaso è dove, salendo, non c'è più superficie tutto attorno */
    const pianta=b.me.children.find(m=>m.geometry.index.count>9000);let orlo=1e9;
    if(pianta){const P=pianta.geometry.attributes.position.array,F=24,G=new Float32Array(F*8);for(let i=0;i<P.length;i+=3){const f=Math.min(F-1,Math.max(0,Math.floor((P[i+1]+b.h.y)/(2*b.h.y)*F))),k=f*8+(Math.floor((Math.atan2(P[i+2],P[i])/Math.PI+1)*4)&7);G[k]=Math.max(G[k],Math.hypot(P[i],P[i+2]))}
      const giro=f=>Math.min(...G.subarray(f*8,f*8+8)),base=Math.max(giro(0),giro(1));let f=1;while(f<F&&giro(f)>base*.75)f++;if(f<F)orlo=-b.h.y+f/F*2*b.h.y}
    /* semi: punti a caso della superficie, lontani tra loro */
    const P0=(pianta||b.me.children.find(m=>m.userData.pezzi)).geometry.attributes.position,SE=[];for(let k=0;k<COCCI;k++){let m=-1,sc=null;for(let g=0;g<6;g++){do v1.fromBufferAttribute(P0,Math.random()*P0.count|0);while(v1.y>orlo);const d=SE.length?Math.min(...SE.map(s=>s.distanceTo(v1))):Math.random();if(d>m){m=d;sc=v1.clone()}}SE.push(sc)}
    const cocci=SE.map(()=>({P:[]})),mesh=[];if(pianta)cocci.push({P:[]});
    for(const me of b.me.children){const g=me.geometry;
      if(pianta){/* triangoli interi, ognuno al suo coccio; ciò che sta sopra l'orlo del vaso è la pianta, un pezzo solo */
        const P=g.attributes.position.array,I=g.index.array,ix=new Uint32Array(I.length),da=[],chi=[],doppi=new Map();
        for(let t=0;t<I.length;t+=3){const a=I[t]*3;let k=0,m=1e9;if(P[a+1]>orlo)k=COCCI;else for(let j=0;j<COCCI;j++){const s=SE[j],d=(P[a]-s.x)**2+(P[a+1]-s.y)**2+(P[a+2]-s.z)**2;if(d<m){m=d;k=j}}
          for(let c=0;c<3;c++){const v=I[t+c],q=v*8+k;let u=doppi.get(q);if(u===undefined){u=da.length;doppi.set(q,u);da.push(v);chi.push(k);cocci[k].P.push(P[v*3],P[v*3+1],P[v*3+2])}ix[t+c]=u}}
        const g2=new T.BufferGeometry();for(const nome in g.attributes){const a=g.attributes[nome],z=a.itemSize,A=new a.array.constructor(da.length*z);for(let i=0;i<da.length;i++)for(let e=0;e<z;e++)A[i*z+e]=a.array[da[i]*z+e];g2.setAttribute(nome,new T.BufferAttribute(A,z,a.normalized))}
        g2.setIndex(new T.BufferAttribute(ix,1));const m=new T.Mesh(g2,me.material);m.castShadow=me.castShadow;m.receiveShadow=me.receiveShadow;m.renderOrder=me.renderOrder;m.frustumCulled=false;m.userData.gatta=true;b.o.st.add(m);
        mesh.push({m,chi,p0:g2.attributes.position.array.slice(),n0:g2.attributes.normal?.array.slice()||null});continue}
      const nomi=Object.keys(g.attributes),dim=nomi.map(k=>g.attributes[k].itemSize),I=g.index.array;nomi.sort((x,y)=>(y==='position')-(x==='position')||(y==='normal')-(x==='normal'));const DIM=nomi.map(k=>g.attributes[k].itemSize),OUT=[],CHI=[];
      const leggi=i=>{const v=[];nomi.forEach(k=>{const a=g.attributes[k];for(let e=0;e<a.itemSize;e++)v.push(a.array[i*a.itemSize+e])});return v};
      const VV=[];for(let i=0;i<g.attributes.position.count;i++)VV.push(leggi(i));const nrm=DIM[1]===3&&nomi[1]==='normal';
      /* le celle sono convesse: un triangolo coi tre vertici nella stessa ci sta tutto, senza tagli */
      const CH=VV.map(v=>{let m=1e9,k=0;SE.forEach((s,j)=>{const d=(v[0]-s.x)**2+(v[1]-s.y)**2+(v[2]-s.z)**2;if(d<m){m=d;k=j}});return k});
      SE.forEach((s,k)=>{const bordi=new Map(),T3=[];
        for(let t=0;t<I.length;t+=3){const ca=CH[I[t]];if(ca===CH[I[t+1]]&&ca===CH[I[t+2]]){if(ca===k)T3.push([VV[I[t]],VV[I[t+1]],VV[I[t+2]]]);continue}
          let L=[VV[I[t]],VV[I[t+1]],VV[I[t+2]]];
          for(let j=0;j<SE.length&&L.length;j++){if(j===k)continue;const o=SE[j],nx=o.x-s.x,ny=o.y-s.y,nz=o.z-s.z;L=taglia(L,nx,ny,nz,(o.lengthSq()-s.lengthSq())/2)}
          for(let i=1;i+1<L.length;i++)T3.push([L[0],L[i],L[i+1]])}
        const ch=v=>Math.round(v[0]*5e3)+','+Math.round(v[1]*5e3)+','+Math.round(v[2]*5e3),metti=(v,n,giu)=>{const w=v.slice();if(nrm){if(giu){w[0]-=v[3]*SPESSO;w[1]-=v[4]*SPESSO;w[2]-=v[5]*SPESSO}if(n){w[3]=n[0];w[4]=n[1];w[5]=n[2]}}OUT.push(w);CHI.push(k)};
        for(const [a,c,d] of T3){metti(a);metti(c);metti(d);cocci[k].P.push(a[0],a[1],a[2],c[0],c[1],c[2],d[0],d[1],d[2]);
          if(!me.userData.pezzi||!nrm)continue;
          /* il rovescio, spostato in dentro, e il taglio lungo i bordi */
          [a,d,c].forEach(v=>metti(v,[-v[3],-v[4],-v[5]],true));[[a,c],[c,d],[d,a]].forEach(([p,q])=>{const x=ch(p),y=ch(q);if(x===y)return;const inv=y+'|'+x;if(bordi.has(inv))bordi.delete(inv);else bordi.set(x+'|'+y,[p,q])})}
        for(const [p,q] of bordi.values()){v1.set(q[0]-p[0],q[1]-p[1],q[2]-p[2]);v2.set(p[3],p[4],p[5]);v3.crossVectors(v1,v2);if(v3.lengthSq()<1e-14)continue;v3.normalize();const nn=v3.toArray();metti(p,nn,true);metti(q,nn,true);metti(q,nn);metti(p,nn,true);metti(q,nn);metti(p,nn)}});
      if(!OUT.length)continue;const g2=new T.BufferGeometry(),N=OUT.length;let da=0;nomi.forEach((nome,x)=>{const a=g.attributes[nome],z=DIM[x],A=new a.array.constructor(N*z),tondo=a.array.constructor!==Float32Array;for(let i=0;i<N;i++)for(let e=0;e<z;e++)A[i*z+e]=tondo?Math.round(OUT[i][da+e]):OUT[i][da+e];g2.setAttribute(nome,new T.BufferAttribute(A,z,a.normalized));da+=z});
      const m=new T.Mesh(g2,me.material);m.castShadow=me.castShadow;m.receiveShadow=me.receiveShadow;m.renderOrder=me.renderOrder;m.frustumCulled=false;m.userData.gatta=true;b.o.st.add(m);mesh.push({m,chi:CHI,p0:g2.attributes.position.array.slice(),n0:nrm?g2.attributes.normal.array.slice():null})}
    const R={st:b.o.st,mesh,cocci:[],sporco:true};
    cocci.forEach((c,k)=>{if(c.P.length<9){R.cocci.push(null);return}
      /* centro e misure del coccio; la forma resta nelle coordinate dell'oggetto intero */
      bb.makeEmpty();for(let i=0;i<c.P.length;i+=3)bb.expandByPoint(v1.set(c.P[i],c.P[i+1],c.P[i+2]));const cl=bb.getCenter(V3()),h=bb.getSize(V3()).multiplyScalar(.5),P=Float32Array.from(c.P,(x,i)=>x-cl.getComponent(i%3)),punti=estremi([P],h,4),rr=cl.clone().applyQuaternion(b.q),q=(h.x+h.y+h.z)/3,ine=2.5/(q*q+1e-6);
      const x={coccio:true,rotto:R,cl,h,R:Math.max(...punti.map(p=>p.length())),punti,pw:punti.map(V3),pos:rr.clone().add(b.pos),q:b.q.clone(),v:velIn(b,rr,V3()).multiplyScalar(.6),w:V3().set(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(9),iM:1,mas:1,iI:V3().setScalar(ine),sveglio:true,fermo:0,suono:0,tolto:false};
      /* si apre: ogni coccio parte verso fuori */
      v1.set(rr.x,Math.abs(rr.y)*.3,rr.z).normalize().multiplyScalar(.35+Math.random()*.6);x.v.add(v1);x.v.y+=.25+Math.random()*.5;
      /* nasce dalla stessa parte dell'oggetto intero, non oltre il pavimento o il ripiano su cui è caduto */
      const L=rr.length();if(L>1e-3){v2.copy(rr).divideScalar(L);const k=mondo.raggio(b.pos,v2.clone(),L+.004).find(k=>k.o);if(k)x.pos.copy(b.pos).addScaledVector(v2,Math.max(0,k.d-.008))}
      R.cocci.push(x)});
    b.me.children.forEach(m=>m.geometry.dispose());
    rotti.push(R);let tot=rotti.reduce((s,x)=>s+x.cocci.length,0);while(tot>COCCI_MAX){const v=rotti.shift();tot-=v.cocci.length;v.mesh.forEach(({m})=>{m.removeFromParent();m.geometry.dispose()})}
    rotto(b);suona({rotto:true,x:b.pos.x,y:b.pos.y,z:b.pos.z})}
  function disegna(R){const {inv}=stanza(R.st),M=R.cocci.map(c=>c&&m1.clone().compose(c.pos,c.q,UNO).premultiply(inv).multiply(m2.makeTranslation(-c.cl.x,-c.cl.y,-c.cl.z)).elements);
    for(const {m,chi,p0,n0} of R.mesh){const P=m.geometry.attributes.position,N=m.geometry.attributes.normal,A=P.array,B=N?.array;
      for(let i=0,j=0;i<chi.length;i++,j+=3){const e=M[chi[i]];if(!e){A[j]=A[j+1]=A[j+2]=0;continue}const x=p0[j],y=p0[j+1],z=p0[j+2];A[j]=e[0]*x+e[4]*y+e[8]*z+e[12];A[j+1]=e[1]*x+e[5]*y+e[9]*z+e[13];A[j+2]=e[2]*x+e[6]*y+e[10]*z+e[14];
        if(n0){const a=n0[j],b=n0[j+1],c=n0[j+2];B[j]=e[0]*a+e[4]*b+e[8]*c;B[j+1]=e[1]*a+e[5]*b+e[9]*c;B[j+2]=e[2]*a+e[6]*b+e[10]*c}}
      P.needsUpdate=true;if(n0)N.needsUpdate=true}}

  /* ---------- Totore: un segmento lungo il corpo; sposta ciò che tocca di lato, mai verso il basso ---------- */
  /* tra Totore e l'oggetto c'è un muro o un ripiano? Le cose dall'altra parte non si toccano */
  const libero=(da,b)=>{const d=v2.copy(b.pos).sub(da),l=d.length();if(l<b.rs+.02)return true;d.divideScalar(l);return !mondo.raggio(da,d.clone(),l-b.rs*.9).some(k=>k.o)};
  const ga=V3(),gb=V3(),gv=V3(),seg=new T.Line3(),RG=.085,ALTA=.24;
  function gattaTocca(piedi){seg.start.copy(ga);seg.end.copy(gb);
    for(const b of corpi){if(b.tolto||b.fisso)continue;const m=b.R+RG+.2;if(Math.abs(b.pos.x-ga.x)>m||Math.abs(b.pos.z-ga.z)>m||Math.abs(b.pos.y-ga.y)>b.R+ALTA)continue;
      if(b.grande&&(piedi>b.pos.y+b.h.y-.05||gv.lengthSq()<.04))continue;   /* ci è salita sopra, o ci sta solo accanto */
      for(const s of b.nel){seg.closestPointToPoint(s,true,v1);/* il corpo è alto: conta la distanza in pianta finché la sfera è tra zampe e schiena */
        const dy=s.y-v1.y,dyv=Math.abs(dy)<.07?0:dy-Math.sign(dy)*.07;n.set(s.x-v1.x,dyv,s.z-v1.z);const l=n.length();if(l>=RG+b.rs)continue;
        if(!b.sveglio){const t=n.clone();if(!libero(v1.clone(),b)||!sveglia(b))break;n.copy(t)}n.y=Math.max(0,n.y)*.3;if(n.lengthSq()<1e-6)n.set(gv.x||1,0,gv.z);n.normalize();
        r.copy(s).addScaledVector(n,-b.rs).sub(b.pos);const vuole=Math.max(.3,gv.dot(n)*1.1+.15)/(1+(b.mas-1)*.2),vn=velIn(b,r,v2).dot(n);
        if(vn<vuole){const d=n.clone();spinta(b,r.clone(),d,Math.min(2.5,vuole-vn)/rigido(b,r,d))}break}}
    /* i cocci si scansano */
    if(gv.lengthSq()>.04)for(const R of rotti)for(const c of R.cocci){if(!c||c.tolto||Math.abs(c.pos.y-piedi)>.12)continue;seg.closestPointToPoint(c.pos,true,v1);const dx=c.pos.x-v1.x,dz=c.pos.z-v1.z,l=Math.hypot(dx,dz);if(l>.07+c.R*.5||l<1e-4)continue;c.sveglio=true;c.fermo=0;const k=gv.length()*.7;c.v.x=dx/l*k*.5+gv.x*.5;c.v.z=dz/l*k*.5+gv.z*.5;c.v.y=Math.max(c.v.y,.25);c.w.set(dz,0,-dx).multiplyScalar(60*k)}}

  function passo(b){b.v.y-=G*PASSO;b.v.multiplyScalar(.9995);b.w.multiplyScalar(b.tocca?.985:.998);b.v.clampLength(0,8);b.w.clampLength(0,28);
    const ox=b.pos.x,oy=b.pos.y,oz=b.pos.z;b.pos.addScaledVector(b.v,PASSO);const l=b.w.length();if(l>1e-5)b.q.premultiply(q1.setFromAxisAngle(v1.copy(b.w).divideScalar(l),l*PASSO)).normalize();
    mappa(b);oltre(b,ox,oy,oz);if(!b.coccio){sfereMondo(b);traLoro(b)}}
  /* dopo i passi di un fotogramma: cadute nel vuoto e sonno */
  function riposa(b,dt){b.tri=null;if(b.daRompere)return;if(b.pos.y<-1.2){b.tolto=true;dormi(b);if(b.me){b.me.visible=false;b.me.children.forEach(m=>m.geometry.dispose())}return}
    b.fermo=b.v.length()<.09&&b.w.length()<(b.coccio?2:.9)?b.fermo+dt:0;
    /* in bilico su un bordo può tremare per sempre: se in 1,2 s non si è spostato di un centimetro si ferma lo stesso */
    b.giro=(b.giro||0)+dt;if(b.giro>(b.coccio?.7:1.2)){if(b.prima?.distanceTo(b.pos)<.01)b.fermo=1;b.prima=b.pos.clone();b.giro=0}
    /* incastrato in qualcosa di stretto: dopo sei secondi si ferma dov'è */
    b.veglia=(b.veglia||0)+dt;if(b.fermo>.35||b.veglia>6&&b.pos.y>-.5&&b.v.length()<1.2)dormi(b)}

  /* ---------- oggetti grandi come scatole, per la capsula e i raggi di Totore ---------- */
  const la=V3(),lb=V3(),pp=V3(),cc=V3();
  mondo.extra.urta=(sg,rag,contatti)=>{for(const b of corpi){if(!b.grande&&!b.fisso||b.tolto)continue;const m=b.R+rag+.15;if(Math.abs(b.pos.x-sg.start.x)>m||Math.abs(b.pos.y-sg.start.y)>m||Math.abs(b.pos.z-sg.start.z)>m)continue;q2.copy(b.q).conjugate();
      for(const t of [0,.5,1]){pp.lerpVectors(sg.start,sg.end,t).sub(b.pos).applyQuaternion(q2);cc.set(Math.max(-b.h.x,Math.min(b.h.x,pp.x)),Math.max(-b.h.y,Math.min(b.h.y,pp.y)),Math.max(-b.h.z,Math.min(b.h.z,pp.z)));
        const nn=pp.clone().sub(cc);let d=nn.length();if(d>=rag)continue;
        if(d<1e-6){/* dentro la scatola: si esce dal lato più vicino */const g=[b.h.x-Math.abs(pp.x),b.h.y-Math.abs(pp.y),b.h.z-Math.abs(pp.z)],i=g.indexOf(Math.min(...g));nn.set(0,0,0).setComponent(i,Math.sign(pp.getComponent(i))||1);d=-g[i]}else nn.divideScalar(d);
        nn.applyQuaternion(b.q);const k=rag-d;cc.applyQuaternion(b.q).add(b.pos);
        if(nn.y>.55){sg.start.y+=k/nn.y;sg.end.y+=k/nn.y}else{const s=Math.min(k,.05);sg.start.addScaledVector(nn,s);sg.end.addScaledVector(nn,s)}
        contatti.push({n:nn,y:cc.y,o:null})}}};
  mondo.extra.raggio=(o,dir,lontano,out)=>{for(const b of corpi){if(!b.grande||b.tolto)continue;la.copy(o).sub(b.pos);const lu=-la.dot(dir);if(la.lengthSq()-lu*lu>b.R*b.R)continue;q2.copy(b.q).conjugate();la.applyQuaternion(q2);lb.copy(dir).applyQuaternion(q2);
      let a=0,z=lontano,ok=true;for(let i=0;i<3&&ok;i++){const p=la.getComponent(i),d=lb.getComponent(i),h=b.h.getComponent(i);if(Math.abs(d)<1e-8){if(Math.abs(p)>h)ok=false;continue}let t0=(-h-p)/d,t1=(h-p)/d;if(t0>t1)[t0,t1]=[t1,t0];a=Math.max(a,t0);z=Math.min(z,t1);if(a>z)ok=false}
      if(ok&&a>0)out.push({d:a,o:null,p:o.clone().addScaledVector(dir,a)})}};

  let mosso=false;
  return{corpi,rotti,aggiungi,rompi,stacca,sveglia,dormi,get mossi(){return mossi},
    /* p: i piedi di Totore. Se nessuno è sveglio si guardano solo le distanze */
    muovi(dt,p,dir,vel){const sx=Math.sin(dir),sz=Math.cos(dir);ga.set(p.x-sx*.09,p.y+.14,p.z-sz*.09);gb.set(p.x+sx*.17,p.y+.14,p.z+sz*.17);gv.set(vel.x,0,vel.z);gattaTocca(p.y);
      const S=corpi.filter(b=>b.sveglio);for(const R of rotti)for(const c of R.cocci)if(c?.sveglio)S.push(c);
      if(S.length){mosso=true;S.forEach(b=>vicini(b,dt));resto=Math.min(.1,resto+dt);
        while(resto>=PASSO){resto-=PASSO;for(const b of S)if(b.sveglio&&!b.daRompere)passo(b);if(quantiSvegli){for(const b of corpi)if(b.sveglio&&!b.tri){vicini(b,dt);S.push(b)}}}
        const tocchi=new Set();for(const b of S){if(!b.sveglio)continue;if(b.coccio)tocchi.add(b.rotto);riposa(b,dt);if(b.me){/* si è spostato: chi ci stava sopra, se intanto dormiva, se ne accorge */if(!b.dove)b.dove=b.pos.clone();else if(b.dove.distanceTo(b.pos)>.015){b.dove.copy(b.pos);sopra(b,b.pos.y+b.h.y,true)}const s=stanza(b.o.st);b.me.position.copy(b.pos).applyMatrix4(s.inv);b.me.quaternion.copy(s.q).multiply(b.q)}}
        if(daRompere.length){rompi(daRompere.shift());tocchi.add(rotti[rotti.length-1])}
        tocchi.forEach(disegna)}
      else if(mosso){mosso=false;resto=0;fermi()}
      if(daAggiornare.size){daAggiornare.forEach(a=>{a.needsUpdate=true});daAggiornare.clear()}},
    /* zampata: colpisce i più vicini (al massimo tre) davanti a Totore */
    zampata(p,dir){const sx=Math.sin(dir),sz=Math.cos(dir);v1.set(p.x+sx*.27,p.y+.12,p.z+sz*.27);const L=[],zx=v1.x,zy=v1.y,zz=v1.z;
      for(const b of corpi){if(b.tolto||b.fisso)continue;let d=9;for(const s of b.nel)d=Math.min(d,Math.hypot(s.x-zx,(s.y-zy)*.7,s.z-zz)-b.rs);if(d<.13&&libero(v3.set(p.x,p.y+.14,p.z).clone(),b))L.push([d,b])}
      L.sort((a,b)=>a[0]-b[0]);let k=0;for(const [,b] of L){if(k===3)break;if(!sveglia(b))continue;k++;const f=(1.5-.3*k)/Math.sqrt(b.mas);b.v.x+=sx*f+sz*.35*f;b.v.z+=sz*f-sx*.35*f;b.v.y+=.7/Math.sqrt(b.mas);r.set(0,b.h.y*.6,0);n.set(sx,0,sz);gira(b,r,n,.25);urto(b,.8)}
      return k}}}
