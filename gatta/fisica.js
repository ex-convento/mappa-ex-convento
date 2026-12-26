/* ===== OGGETTI CHE CADONO (gatta/, giro 177) =====
   Tazze, vasi e coccetti restano fusi nella mesh della loro zona (una sola, veloce sul telefono) finché Totore non li tocca. Quali sono lo dice la
   stanza con p.mobile() (prova/attrezzi.js): ogni mesh porta in userData.mobili i tratti del suo indice. Al primo urto il tratto si svuota e
   l'oggetto diventa una mesh sua con lo stesso materiale (nessun programma nuovo) e un corpo rigido.
   Conti ridotti al necessario, senza motore fisico:
   - contro la mappa: una ventina di punti estremi della forma; un punto è entrato in un piano se il segmento dal centro al punto lo attraversa;
   - tra oggetti e contro Totore: ogni oggetto è una colonnina di sfere;
   - chi sta fermo si addormenta e non costa più niente.
   Ricaricando la pagina tutto torna al suo posto. ===== */
const G=9.8,PASSO=1/120,SVEGLI=28;

export function creaOggetti(T,mondo,{suona=()=>{},fermi=()=>{}}={}){
  const corpi=[],v1=new T.Vector3(),v2=new T.Vector3(),v3=new T.Vector3(),n=new T.Vector3(),r=new T.Vector3(),q1=new T.Quaternion(),bb=new T.Box3(),m1=new T.Matrix4();
  let resto=0,mossi=0;

  /* ---------- raccolta: per ogni tratto il riquadro nel mondo; sfere e centro si ricavano da lì ---------- */
  function raccogli(o){const g=o.geometry,I=g.index.array,P=g.attributes.position;
    for(const [da,quanti] of o.userData.mobili){const box=new T.Box3();for(let i=da;i<da+quanti;i++)box.expandByPoint(v1.fromBufferAttribute(P,I[i]).applyMatrix4(o.matrixWorld));
      const c=box.getCenter(new T.Vector3()),h=box.getSize(new T.Vector3()).multiplyScalar(.5),R=(h.x+h.z)/2*.92,rs=Math.max(.004,Math.min(R,h.y)),k=Math.max(1,Math.min(5,Math.round(h.y/rs))),sfere=[];
      for(let i=0;i<k;i++)sfere.push(new T.Vector3(0,k>1?(-h.y+rs)+(2*h.y-2*rs)*i/(k-1):0,0));
      corpi.push({o,da,quanti,box,h,R:h.length(),rs,sfere,nel:sfere.map(s=>s.clone().add(c)),pos:c,q:new T.Quaternion(),v:new T.Vector3(),w:new T.Vector3(),me:null,sveglio:false,fermo:0,suono:0,tolto:false})}}

  /* ---------- stacco: dalla mesh della zona a una mesh propria ---------- */
  function stacca(b){const {o,da,quanti}=b,g=o.geometry,I=g.index.array,nuovi=new Map(),ix=[];
    for(let i=da;i<da+quanti;i++){const k=I[i];let j=nuovi.get(k);if(j===undefined){j=nuovi.size;nuovi.set(k,j)}ix.push(j)}
    const N=nuovi.size,G2=new T.BufferGeometry(),rot=new T.Quaternion(),sc=new T.Vector3(),pp=new T.Vector3();
    for(const nome in g.attributes){const a=g.attributes[nome],A=new a.array.constructor(N*a.itemSize);for(const [k,j] of nuovi)for(let e=0;e<a.itemSize;e++)A[j*a.itemSize+e]=a.array[k*a.itemSize+e];G2.setAttribute(nome,new T.BufferAttribute(A,a.itemSize,a.normalized))}
    /* vertici nel verso del mondo, attorno al centro: così pos e q del corpo bastano a disegnarlo */
    G2.applyMatrix4(m1.makeTranslation(-b.pos.x,-b.pos.y,-b.pos.z).multiply(o.matrixWorld));G2.setIndex(ix);G2.computeBoundingSphere();
    I.fill(0,da,da+quanti);g.index.needsUpdate=true;
    const P=G2.attributes.position,visti=new Set();b.punti=[];
    for(const y of [-1,0,1])for(let i=0;i<8;i++){const a=i*Math.PI/4;v1.set(Math.cos(a)/b.h.x,y*3/b.h.y,Math.sin(a)/b.h.z);let m=-1e9,k=0;for(let j=0;j<N;j++){const s=v2.fromBufferAttribute(P,j).dot(v1);if(s>m){m=s;k=j}}
      v2.fromBufferAttribute(P,k);const c=v2.toArray().map(x=>Math.round(x*400)).join();if(!visti.has(c)){visti.add(c);b.punti.push(v2.clone())}}
    b.pw=b.punti.map(()=>new T.Vector3());
    const me=b.me=new T.Mesh(G2,o.material);me.castShadow=o.castShadow;me.receiveShadow=o.receiveShadow;me.userData.gatta=true;me.layers.mask=o.layers.mask;
    /* dentro lo stesso gruppo della zona: stesse luci e stessa visibilità */
    b.inv=o.parent.matrixWorld.clone().invert();b.inv.decompose(pp,rot,sc);b.rot=rot;o.parent.add(me);
    /* massa 1 per tutti (gli urti tra oggetti si dividono a metà); inerzia di un cilindro */
    const Ra=(b.h.x+b.h.z)/2,H=2*b.h.y,lato=1/((3*Ra*Ra+H*H)/12);b.iI=new T.Vector3(lato,2/(Ra*Ra),lato);mossi++}

  function sveglia(b){if(b.tolto)return false;if(b.sveglio){b.fermo=0;return true}
    if(corpi.reduce((s,c)=>s+c.sveglio,0)>=SVEGLI)return false;
    const alto=b.pos.y+b.h.y;if(!b.me)stacca(b);b.sveglio=true;b.fermo=0;
    /* ciò che ci sta sopra (tazze impilate, tazza sul piatto) resta senza appoggio */
    for(const c of corpi)if(!c.sveglio&&!c.tolto&&c.pos.y>b.pos.y&&c.pos.y-c.h.y<alto+.012&&Math.hypot(c.pos.x-b.pos.x,c.pos.z-b.pos.z)<Math.max(b.h.x,b.h.z)+.3*Math.max(c.h.x,c.h.z))sveglia(c);
    return true}

  /* w += I⁻¹ (r × j·d), nel verso dell'oggetto */
  function gira(b,r,d,j){v3.crossVectors(r,d).multiplyScalar(j).applyQuaternion(q1.copy(b.q).conjugate()).multiply(b.iI).applyQuaternion(b.q);b.w.add(v3)}
  const rigido=(b,r,d)=>{v3.crossVectors(r,d).applyQuaternion(q1.copy(b.q).conjugate());return 1+v3.x*v3.x*b.iI.x+v3.y*v3.y*b.iI.y+v3.z*v3.z*b.iI.z};
  const spinta=(b,r,d,j)=>{b.v.addScaledVector(d,j);gira(b,r,d,j)};
  const velIn=(b,r,out)=>out.crossVectors(b.w,r).add(b.v);
  function urto(b,forza){const t=performance.now();if(forza>.45&&t-b.suono>70){b.suono=t;suona({forza,misura:b.R*2,x:b.pos.x,y:b.pos.y,z:b.pos.z})}}
  /* contatto con qualcosa di fermo: rimbalzo solo se arriva forte, poi attrito */
  function appoggio(b,r,n,rimbalzo=.22,mu=.5){const vn=velIn(b,r,v1).dot(n);if(vn>=0)return;
    const j=-(1+(vn<-.5?rimbalzo:0))*vn/rigido(b,r,n);spinta(b,r,n,j);urto(b,-vn);
    velIn(b,r,v1);v2.copy(v1).addScaledVector(n,-v1.dot(n));const l=v2.length();if(l>1e-4){v2.multiplyScalar(-1/l);const k=rigido(b,r,v2);spinta(b,r,v2,Math.min(l/k,mu*j))}}

  /* triangoli della mappa vicini a un corpo per questo fotogramma: [ax..cz, nx,ny,nz, d] */
  function vicini(b,dt){const m=b.R+b.v.length()*dt+.03;bb.min.copy(b.pos).addScalar(-m);bb.max.copy(b.pos).addScalar(m);const L=[];
    mondo.triangoli(bb,(a,b2,c)=>{v1.subVectors(b2,a);v2.subVectors(c,a);n.crossVectors(v1,v2);const l=n.length();if(l<1e-9)return;n.divideScalar(l);L.push([a.x,a.y,a.z,b2.x,b2.y,b2.z,c.x,c.y,c.z,n.x,n.y,n.z,n.dot(a)])});b.tri=L}
  const dentro=(t,x,y,z)=>{/* il punto (sul piano) è nel triangolo? */for(let i=0;i<9;i+=3){const k=(i+3)%9,ex=t[k]-t[i],ey=t[k+1]-t[i+1],ez=t[k+2]-t[i+2],px=x-t[i],py=y-t[i+1],pz=z-t[i+2];
    if((ey*pz-ez*py)*t[9]+(ez*px-ex*pz)*t[10]+(ex*py-ey*px)*t[11]<-1e-7)return false}return true};
  const cont=[];
  function mappa(b){cont.length=0;const c=b.pos;for(let i=0;i<b.punti.length;i++)b.pw[i].copy(b.punti[i]).applyQuaternion(b.q);
    for(const t of b.tri){const dc=c.x*t[9]+c.y*t[10]+c.z*t[11]-t[12];if(Math.abs(dc)>b.R)continue;const s=dc<0?-1:1;
      for(let i=0;i<b.pw.length;i++){const p=b.pw[i],dp=dc+p.x*t[9]+p.y*t[10]+p.z*t[11];if(dp*s>=0)continue;const u=dc/(dc-dp);
        if(dentro(t,c.x+p.x*u,c.y+p.y*u,c.z+p.z*u))cont.push([i,s*t[9],s*t[10],s*t[11],-dp*s])}}
    let fuori=0,fx=0,fy=0,fz=0;
    for(let giro=0;giro<3;giro++)for(const k of cont){n.set(k[1],k[2],k[3]);appoggio(b,b.pw[k[0]],n);if(!giro&&k[4]>fuori){fuori=k[4];fx=k[1];fy=k[2];fz=k[3]}}
    if(fuori>.0006){const s=Math.min(.01,(fuori-.0005)*.35);c.x+=fx*s;c.y+=fy*s;c.z+=fz*s}
    b.tocca=cont.length}

  const mondoSfere=b=>{for(let i=0;i<b.sfere.length;i++)b.nel[i].copy(b.sfere[i]).applyQuaternion(b.q).add(b.pos)};
  function traLoro(a){for(const b of corpi){if(b===a||b.tolto||b.sveglio&&corpi.indexOf(b)<corpi.indexOf(a))continue;const m=a.R+b.R;
      if(Math.abs(a.pos.x-b.pos.x)>m||Math.abs(a.pos.y-b.pos.y)>m||Math.abs(a.pos.z-b.pos.z)>m)continue;
      let meglio=0,A,B;for(const p of a.nel)for(const s of b.nel){const k=a.rs+b.rs-p.distanceTo(s);if(k>meglio){meglio=k;A=p;B=s}}
      if(!A)continue;n.subVectors(A,B);if(n.lengthSq()<1e-8)n.set(0,1,0);n.normalize();
      const ra=r.copy(A).addScaledVector(n,-a.rs).sub(a.pos).clone(),va=velIn(a,ra,new T.Vector3());
      let rb=null;if(b.sveglio){rb=B.clone().addScaledVector(n,b.rs).sub(b.pos);va.sub(velIn(b,rb,v2))}
      const vn=va.dot(n);if(vn<0){
        /* chi dorme si sveglia solo con un colpo vero, altrimenti fa da appoggio */
        if(!b.sveglio&&vn<-.35&&sveglia(b)){rb=B.clone().addScaledVector(n,b.rs).sub(b.pos)}
        if(b.sveglio&&rb){const j=-(1.25)*vn/(rigido(a,ra,n)+rigido(b,rb,n)),d=n.clone();spinta(a,ra,d,j);spinta(b,rb,d,-j);urto(a,-vn)}else appoggio(a,ra,n.clone(),.15,.3)}
      const s=Math.min(.004,meglio*.15);a.pos.addScaledVector(n,b.sveglio?s/2:s);if(b.sveglio)b.pos.addScaledVector(n,-s/2)}}

  /* ---------- Totore: un segmento lungo il corpo; sposta ciò che tocca di lato, mai verso il basso ---------- */
  const ga=new T.Vector3(),gb=new T.Vector3(),gv=new T.Vector3(),seg=new T.Line3(),RG=.085;let ALTA=.24;
  function gattaTocca(){let toccati=0;seg.start.copy(ga);seg.end.copy(gb);
    for(const b of corpi){if(b.tolto)continue;const m=b.R+RG+.2;if(Math.abs(b.pos.x-ga.x)>m||Math.abs(b.pos.z-ga.z)>m||Math.abs(b.pos.y-ga.y)>b.R+ALTA)continue;
      for(const s of b.nel){seg.closestPointToPoint(s,true,v1);/* il corpo è alto: conta la distanza in pianta finché la sfera è tra zampe e schiena */
        const dy=s.y-v1.y,dyv=Math.abs(dy)<.07?0:dy-Math.sign(dy)*.07;n.set(s.x-v1.x,dyv,s.z-v1.z);const l=n.length();if(l>=RG+b.rs)continue;
        if(!sveglia(b))break;toccati++;n.y=Math.max(0,n.y)*.3;if(n.lengthSq()<1e-6)n.set(gv.x||1,0,gv.z);n.normalize();
        r.copy(s).addScaledVector(n,-b.rs).sub(b.pos);const vuole=Math.max(.3,gv.dot(n)*1.1+.15),vn=velIn(b,r,v2).dot(n);
        if(vn<vuole){const d=n.clone();spinta(b,r.clone(),d,Math.min(2.5,vuole-vn)/rigido(b,r,d))}break}}
    return toccati}

  function passo(b){b.v.y-=G*PASSO;b.v.multiplyScalar(.9995);b.w.multiplyScalar(b.tocca?.985:.998);b.v.clampLength(0,8);b.w.clampLength(0,28);
    b.pos.addScaledVector(b.v,PASSO);const l=b.w.length();if(l>1e-5)b.q.premultiply(q1.setFromAxisAngle(v1.copy(b.w).divideScalar(l),l*PASSO)).normalize();
    mappa(b);mondoSfere(b);traLoro(b)}

  return{corpi,get mossi(){return mossi},
    aggiungi(L){L.forEach(raccogli)},
    /* gatta: {x,y,z} ai piedi, dir, velocità. Prima un controllo che costa poco: se nessuno è sveglio si guardano solo le distanze */
    muovi(dt,p,dir,vel){const sx=Math.sin(dir),sz=Math.cos(dir);ga.set(p.x-sx*.09,p.y+.14,p.z-sz*.09);gb.set(p.x+sx*.17,p.y+.14,p.z+sz*.17);gv.set(vel.x,0,vel.z);gattaTocca();
      const S=corpi.filter(b=>b.sveglio);if(!S.length){resto=0;return}
      S.forEach(b=>vicini(b,dt));resto=Math.min(.06,resto+dt);
      while(resto>=PASSO){resto-=PASSO;for(const b of corpi)if(b.sveglio){if(!b.tri)vicini(b,dt);passo(b)}}
      let addormentati=0;
      for(const b of corpi){if(!b.sveglio)continue;b.tri=null;
        if(b.pos.y<-1.2){b.tolto=true;b.sveglio=false;b.me.visible=false;continue}
        b.me.position.copy(b.pos).applyMatrix4(b.inv);b.me.quaternion.copy(b.rot).multiply(b.q);
        b.fermo=b.v.length()<.09&&b.w.length()<.9?b.fermo+dt:0;
        /* in bilico su un bordo può tremare per sempre: se in 1,2 s non si è spostato di un centimetro si ferma lo stesso */
        b.giro=(b.giro||0)+dt;if(b.giro>1.2){if(b.prima?.distanceTo(b.pos)<.01)b.fermo=1;b.prima=b.pos.clone();b.giro=0}
        if(b.fermo>.35){b.prima=null;b.giro=0;b.sveglio=false;b.v.set(0,0,0);b.w.set(0,0,0);addormentati++}}
      if(addormentati&&!corpi.some(b=>b.sveglio))fermi()},
    /* zampata: colpisce i più vicini (al massimo tre) davanti a Totore */
    zampata(p,dir){const sx=Math.sin(dir),sz=Math.cos(dir);v1.set(p.x+sx*.27,p.y+.12,p.z+sz*.27);const L=[];
      for(const b of corpi){if(b.tolto)continue;let d=9;for(const s of b.nel)d=Math.min(d,Math.hypot(s.x-v1.x,(s.y-v1.y)*.7,s.z-v1.z)-b.rs);if(d<.13)L.push([d,b])}
      L.sort((a,b)=>a[0]-b[0]);let k=0;for(const [,b] of L.slice(0,3)){if(!sveglia(b))continue;k++;const f=1.5-.3*k;b.v.x+=sx*f+sz*.35;b.v.z+=sz*f-sx*.35;b.v.y+=.7;r.set(0,b.h.y*.6,0);n.set(sx,0,sz);gira(b,r,n,.25);urto(b,.8)}
      return k}}}
