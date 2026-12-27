/* ===== TOTORE, la gattina del convento. Dal giro 102 è il gatto somalo animato di DreamNoms (Sketchfab, CC-BY), ridipinto come Totore
   da tools/prepara_totore.py (gatta/modelli/totore.glb): creaTotore(). La gattina semplice fatta di forme del giro 100 (creaSemplice)
   resta come riserva, se il modello non arriva, e con ?gatta=semplice. Chi la usa vede solo {grp, anima(dt, stato)}.
   Misure di una gattina: lunga circa 45 cm senza la coda, alta circa 25 cm alla schiena. Origine tra le zampe, a terra; avanti = +z. ===== */
/* colori di Totore (dalle foto di Francesco, giro 101): tigrata bruno-grigia con chiazze rame (torbie), mento bianco, naso rosa, occhi verdi */
export function creaSemplice(T,{pelo=0x7d6c58,bianco=0xe9e2d8,scuro=0x2a221c,strisce=0x3b3027,rame=0xb5793f,occhi=0x9aa86a,naso=0xc98f80}={}){
  const M=c=>new T.MeshStandardMaterial({color:c,roughness:.9});
  const mP=M(pelo),mB=M(bianco),mS=new T.MeshStandardMaterial({color:scuro,roughness:.35}),mR=M(strisce),mC=M(rame),mO=new T.MeshStandardMaterial({color:occhi,roughness:.25}),mN=M(naso);
  const grp=new T.Group();grp.name='totore';
  const sfera=(r,mat,p,s=[1,1,1],par=grp)=>{const o=new T.Mesh(new T.SphereGeometry(r,14,10),mat);o.position.set(...p);o.scale.set(...s);o.receiveShadow=true;par.add(o);return o};
  const corpo=new T.Group();grp.add(corpo);
  /* corpo, petto e una chiazza sul fianco color rame; strisce scure sulla schiena */
  sfera(.1,mP,[0,.19,0],[1.15,1,2.25],corpo);
  sfera(.075,mC,[0,.165,.12],[1.15,1.05,1.2],corpo);
  sfera(.05,mC,[.06,.2,-.08],[.6,.9,1.6],corpo);
  [-.15,-.07,.01,.09].forEach(z=>sfera(.03,mR,[0,.285,z],[2.7,.35,.6],corpo));[-1,1].forEach(s=>[-.08,.04].forEach(z=>sfera(.03,mR,[s*.1,.2,z],[.3,1.6,.5],corpo)));
  /* testa: muso rame, mento bianco, naso rosa, occhi verdi, orecchie */
  const testa=new T.Group();testa.position.set(0,.27,.2);corpo.add(testa);
  sfera(.075,mP,[0,0,0],[1.05,.92,.95],testa);
  sfera(.036,mC,[0,-.012,.058],[1.25,.85,.8],testa);
  sfera(.024,mB,[0,-.04,.05],[1.3,.7,.9],testa);
  sfera(.009,mN,[0,-.004,.09],[1.3,.8,1],testa);
  [-1,1].forEach(s=>{sfera(.014,mO,[s*.03,.014,.06],[1,1.1,.6],testa);sfera(.006,mS,[s*.03,.014,.067],[.5,1.4,.5],testa);
    const o=new T.Mesh(new T.ConeGeometry(.03,.06,4),mP);o.position.set(s*.042,.068,-.005);o.rotation.set(-.15,Math.PI/4,s*-.32);testa.add(o)});
  /* zampe: un perno alla spalla o all'anca, la zampa che pende, il piede */
  const zampe=[[-.048,.15,1],[.048,.15,1],[-.05,-.14,-1],[.05,-.14,-1]].map(([x,z,dav])=>{
    const p=new T.Group();p.position.set(x,.17,z);corpo.add(p);
    const g=new T.Mesh(new T.CylinderGeometry(.022,.019,.16,8),mP);g.position.y=-.08;p.add(g);
    sfera(.024,mP,[0,-.16,.008],[1,.6,1.3],p);p.userData.dav=dav;return p});
  /* coda: catena di perni dalla base, si alza e ondeggia */
  const coda=[];let par=corpo,pos=[0,.23,-.2];
  for(let i=0;i<5;i++){const p=new T.Group();p.position.set(...pos);par.add(p);
    const c=new T.Mesh(new T.CylinderGeometry(.017-i*.002,.019-i*.002,.075,7),i%2?mR:mP);c.position.y=.037;p.add(c);coda.push(p);par=p;pos=[0,.075,0]}
  /* per ora la gatta non fa ombra (giro 101, Francesco) */
  grp.traverse(o=>{if(o.isMesh){o.userData.gatta=true;o.castShadow=false}});
  let fase=0,ferma=0,seduta=0,tempo=0;
  /* stato: {v: velocità orizzontale (m/s), suolo, vy} */
  function anima(dt,{v,suolo,vy}){tempo+=dt;
    ferma=v<.05&&suolo?ferma+dt:0;
    seduta+=((ferma>1.6?1:0)-seduta)*Math.min(1,dt*4);
    fase+=dt*(4+v*5.5);
    const passo=Math.min(1,v/1.2),corsa=Math.max(0,Math.min(1,(v-1.4)/1)),s=Math.sin(fase);
    zampe.forEach((p,i)=>{const sf=i===0||i===3?0:Math.PI,
      ang=suolo?Math.sin(fase+sf+(corsa&&i>1?.6:0))*(.45+.35*corsa)*passo:(p.userData.dav>0?-.9:.8)*Math.min(1,Math.abs(vy)/2+.3);
      /* seduta: zampe dietro piegate avanti, quelle davanti dritte */
      p.rotation.x=ang*(1-seduta)+(p.userData.dav<0?-1.25:.1)*seduta;
      p.scale.y=p.userData.dav<0?1-.45*seduta:1});
    corpo.position.y=suolo?Math.abs(s)*.012*passo-.03*seduta:0;
    corpo.rotation.x=suolo?-.42*seduta:Math.max(-.35,Math.min(.35,-vy*.08));
    corpo.position.z=-.04*seduta;
    testa.rotation.x=.38*seduta+Math.sin(tempo*.7)*.04;testa.rotation.y=Math.sin(tempo*.37)*.25*(1-passo);
    coda.forEach((p,i)=>{p.rotation.x=(i?.42:-2.1+.5*seduta)+(i?Math.sin(tempo*2.2-i*.5)*.06:0)-corsa*(i?.25:-.5);
      p.rotation.z=Math.sin(tempo*(1.6+passo*2)-i*.6)*(.12+.1*passo)})}
  return {grp,anima,altezza:.31}}

/* ---------- il pelo (giro 187) ----------
   Tre cose in un materiale solo, quindi un programma solo per tutta la gatta: la pelle con il colore preso dalle foto, i peli (gusci sempre più larghi,
   bucati da un'immagine di puntini: restano le punte), l'occhio disegnato qui (iride verde grigia, pupilla a fessura, riflesso).
   Dal modello arriva _pelo: dove finisce la punta del pelo (unità del modello / 0,12) e, nel quarto numero, il tipo: 1 occhio, 2 palpebra, 3 baffo. */
const GUSCI=6,FITTO=[270,190];   /* quanti gusci; peli per unità del modello (circa 10 cm) su viso e corpo */
/* da lontano bastano tre gusci (giro 190): sono i primi nell'elenco dei triangoli, così si disegna solo l'inizio. LONTANO: metri dalla camera, con un po' di gioco */
const ORDINE=[2,4,6,3,5,1],POCHI=3,LONTANO=1.05;
async function impelliccia(T,m){
  const {attribute,texture,uv,float,vec3,mix,smoothstep,varying,length:lung,abs}=await import('three/tsl');
  const n=128,d=new Uint8Array(n*n*4);let q=7;const caso=()=>((q=Math.imul(q^q>>>15,0x2c1b3c6d)+0x6d2b79f5|0)>>>0)/4294967296;
  for(let i=0;i<n*n;i++){d[i*4]=caso()*255;d[i*4+1]=caso()*255;d[i*4+3]=255}
  const punti=new T.DataTexture(d,n,n);punti.wrapS=punti.wrapT=T.RepeatWrapping;punti.minFilter=T.LinearMipmapLinearFilter;punti.magFilter=T.LinearFilter;punti.generateMipmaps=true;punti.needsUpdate=true;
  const pezzi=[];m.traverse(o=>{if(o.isMesh&&o.geometry.attributes._pelo)pezzi.push(o)});
  const gusci=[];
  for(const o of pezzi){const g=o.geometry,A=g.attributes,N=A.position.count,ix=g.index.array,per=512/(o.material.userData.texel||100)*FITTO[/viso/.test(o.material.name)?0:1]/n,mappa=o.material.map;
    /* solo i triangoli con il pelo hanno i gusci */
    const lp=i=>Math.hypot(A._pelo.getX(i),A._pelo.getY(i),A._pelo.getZ(i)),fur=[];for(let i=0;i<ix.length;i+=3)if(lp(ix[i])+lp(ix[i+1])+lp(ix[i+2])>.12)fur.push(ix[i],ix[i+1],ix[i+2]);
    const K=GUSCI+1,pos=new Float32Array(N*K*3),dati=new Float32Array(N*K*4),G=new T.BufferGeometry(),ind=new Uint32Array(ix.length+fur.length*GUSCI);
    for(let k=0;k<K;k++){const s=k/GUSCI;for(let i=0;i<N;i++){const j=k*N+i;
        pos[j*3]=A.position.getX(i)+A._pelo.getX(i)*.12*s;pos[j*3+1]=A.position.getY(i)+A._pelo.getY(i)*.12*s;pos[j*3+2]=A.position.getZ(i)+A._pelo.getZ(i)*.12*s;
        dati[j*4]=s;dati[j*4+1]=Math.round(A._pelo.getW(i)*127/30);dati[j*4+2]=Math.min(1,lp(i)/.25);dati[j*4+3]=per}
      if(k){const o0=ix.length+ORDINE.indexOf(k)*fur.length;for(let i=0;i<fur.length;i++)ind[o0+i]=fur[i]+k*N}}
    ind.set(ix);
    const ripeti=(a,c,Tipo)=>{const r=new Tipo(N*K*c);for(let k=0;k<K;k++)for(let i=0;i<N;i++)for(let e=0;e<c;e++)r[(k*N+i)*c+e]=a.array[(a.isInterleavedBufferAttribute?i*a.data.stride+a.offset:i*a.itemSize)+e];return r};
    const nor=new Float32Array(N*K*3);for(let k=0;k<K;k++)for(let i=0;i<N;i++){nor[(k*N+i)*3]=A.normal.getX(i);nor[(k*N+i)*3+1]=A.normal.getY(i);nor[(k*N+i)*3+2]=A.normal.getZ(i)}
    G.setAttribute('position',new T.BufferAttribute(pos,3));G.setAttribute('normal',new T.BufferAttribute(nor,3));G.setAttribute('uv',new T.BufferAttribute(ripeti(A.uv,2,Float32Array),2));
    G.setAttribute('skinIndex',new T.BufferAttribute(ripeti(A.skinIndex,4,Uint8Array),4));G.setAttribute('skinWeight',new T.BufferAttribute(ripeti(A.skinWeight,4,Uint8Array),4,true));
    G.setAttribute('pelo',new T.BufferAttribute(dati,4));G.setIndex(new T.BufferAttribute(ind,1));
    mappa.anisotropy=4;
    const M=new T.MeshStandardNodeMaterial({metalness:0});M.name=o.material.name;
    const p=varying(attribute('pelo','vec4')),s=p.x,u=uv(),occhio=smoothstep(.6,.9,p.y).mul(smoothstep(1.4,1.1,p.y));
    const buco=texture(punti,u.mul(p.w)),c=texture(mappa,u).rgb;
    /* il pelo è più scuro alla radice e chiaro in punta; ogni ciuffo un po' diverso */
    const pel=c.mul(mix(float(1),mix(float(.70),float(1.34),s).mul(buco.g.mul(.36).add(.82)),p.z));
    /* occhio: coordinate da -1 a 1 attorno a dove guarda */
    const e=u.sub(2),r=lung(e),fes=lung(e.mul(vec3(3.9,1.45,0).xy)),iride=mix(vec3(.27,.285,.175),vec3(.12,.155,.105),smoothstep(.18,.62,r)).mul(buco.g.mul(.3).add(.85));
    const oc=mix(mix(iride,vec3(.012,.011,.01),smoothstep(.62,.76,r)),vec3(.004,.004,.004),smoothstep(.56,.46,fes));
    const luce=smoothstep(.11,.07,lung(e.sub(vec3(-.17,.24,0).xy)));
    M.colorNode=mix(pel,mix(oc,vec3(.9,.93,.95),luce),occhio);M.roughnessNode=mix(float(.88),float(.12),occhio);
    M.opacityNode=mix(float(1),smoothstep(-.04,.04,buco.r.sub(s.mul(.80).add(.12))),smoothstep(.01,.05,s));M.alphaTest=.5;
    o.geometry=G;o.material=M;gusci.push(n=>G.setDrawRange(0,ix.length+n*fur.length))}
  let ora=0;return d=>{const n=d>LONTANO*(ora===GUSCI?1.08:1)?POCHI:GUSCI;if(n!==ora){ora=n;gusci.forEach(f=>f(n))}}}

/* ---------- il gatto animato ----------
   Animazioni del modello: Idle, WalkClean, SitDown, SittingIdle, StandUp. La corsa è la camminata accelerata; il salto una posa:
   la camminata ferma a metà passo, con il corpo che si inclina in su salendo e in giù scendendo. Dopo un po' ferma si siede. */
const ZAMPA=[1.25,.35,-.8];   /* zampata: spalla in avanti, di lato, gomito (radianti) */
const ALTEZZA=.315;    /* dalle zampe alla punta delle orecchie (m) */
export async function creaTotore(T,{V='dev'}={}){
  if(new URLSearchParams(location.search).get('gatta')==='semplice')return creaSemplice(T);
  try{const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
    const g=await new GLTFLoader().loadAsync(new URL('./modelli/totore.glb?v='+V,import.meta.url).href);
    const grp=new T.Group(),perno=new T.Group(),m=g.scene;grp.name='totore';grp.add(perno);perno.add(m);const dettaglio=await impelliccia(T,m);
    m.traverse(o=>{if(o.isMesh){o.userData.gatta=true;o.castShadow=false;o.receiveShadow=true;o.frustumCulled=false}});
    /* misure e verso: la testa del modello guarda verso -z, nel gioco avanti è +z */
    m.rotation.y=Math.PI;m.updateMatrixWorld(true);
    const b=new T.Box3().setFromObject(m,true),k=ALTEZZA/(b.max.y-b.min.y);m.scale.setScalar(k);m.updateMatrixWorld(true);
    b.setFromObject(m,true);m.position.set(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2+.04);
    const mix=new T.AnimationMixer(m),A={};g.animations.forEach(c=>{A[c.name]=mix.clipAction(c)});
    A.SitDown.setLoop(T.LoopOnce,1);A.SitDown.clampWhenFinished=true;
    let ora=null,ferma=0,seduta=false,incl=0,resp=0,fu=0;
    const vai=(nome,dur=.25)=>{const a=A[nome];if(ora===a)return;a.reset().setEffectiveWeight(1).play();if(ora)ora.crossFadeTo(a,dur,false);ora=a};
    mix.addEventListener('finished',e=>{if(e.action===A.SitDown)vai('SittingIdle',.3)});
    vai('Idle',0);
    /* ---------- salto (giro 104): sopra la posa da ferma, le gambe ruotano (asse x delle ossa): alla spinta zampe davanti piegate sotto il petto e
       dietro distese all'indietro, poi scendendo quelle dietro si raccolgono sotto e quelle davanti si allungano verso il basso per atterrare.
       Piedi e cuscinetti (ossa a sé, bersagli delle animazioni) seguono la fine della gamba. Schiacciamento alla spinta e all'atterraggio. */
    const osso=n=>{let r=null;m.traverse(o=>{if(o.isBone&&o.name.startsWith(n))r=o});return r};
    const GAMBE=[['UpperArmL','ArmL','PawL',1],['UpperArmR','ArmR','PawR',1],['ThighL','HeelL','FootL',-1],['ThighR','HeelR','FootR',-1]]
      .map(([a,b,c,dav])=>({su:osso(a),giu:osso(b),piede:osso(c),dav})).filter(x=>x.su&&x.giu&&x.piede);
    mix.update(0);m.updateMatrixWorld(true);
    const w3=new T.Vector3();GAMBE.forEach(x=>{x.off=x.giu.worldToLocal(x.piede.getWorldPosition(w3).clone())});
    let aria=0,schiaccia=0,eraSuolo=true;
    function salto(dt,suolo,vy,v0){
      aria+=((suolo?0:1)-aria)*Math.min(1,dt*(suolo?14:16));
      if(eraSuolo&&!suolo&&vy>v0*.5)schiaccia=1;   /* spinta */
      if(!eraSuolo&&suolo)schiaccia=-1;            /* atterraggio */
      eraSuolo=suolo;schiaccia+=(0-schiaccia)*Math.min(1,dt*9);
      /* schiaccia > 0: si allunga partendo; < 0: si abbassa atterrando */
      const sy=1-Math.abs(schiaccia)*(schiaccia<0?.16:.06),sz=1+Math.max(0,schiaccia)*.1;perno.scale.set(1,sy,sz);
      if(aria<.01)return;
      const u=Math.max(0,Math.min(1,(v0-vy)/(2*v0)));   /* 0 alla spinta, 0,5 in cima, 1 in caduta */
      m.updateMatrixWorld(true);
      for(const x of GAMBE){const a=x.dav>0?.45+.25*u:-1.1+1.5*u;x.su.rotation.x+=a*aria;
        x.giu.rotation.x+=(x.dav>0?-1.1*(1-u)*(1-u):-.5*u)*aria;
        x.su.updateMatrixWorld(true);
        x.piede.parent.worldToLocal(x.giu.localToWorld(w3.copy(x.off)));x.piede.position.lerp(w3,aria)}}
    /* ---------- zampata (giro 178): la zampa davanti sinistra (quella senza piede, Totore usa quella: giro 190) si alza in avanti, spinge di lato e torna giù, in 0,42 s ---------- */
    const PULITE=GAMBE.flatMap(x=>[x.su,x.giu,x.piede]).map(o=>[o,o.quaternion.clone(),o.position.clone()]);
    /* ---------- palpebre (giro 187): le ossa degli occhi le girano attorno all'occhio. Ogni tanto sbatte; con le fusa e da seduta le socchiude ---------- */
    const LID=['EyeL','EyeR'].map(osso).filter(Boolean).map(o=>[o,o.quaternion.clone()]),gx=new T.Vector3(1,0,0),gq=new T.Quaternion();let chiusa=.52,batte=2;
    function occhi(dt,fusa){batte-=dt;if(batte<-.2)batte=2+Math.random()*4.5;
      chiusa+=((fusa?1.02:seduta?.62:.52)-chiusa)*Math.min(1,dt*3);const b=batte<0?Math.sin(Math.PI*Math.min(1,-batte/.2)):0,a=chiusa+(1.6-chiusa)*b;
      for(const [o,q] of LID)o.quaternion.copy(q).multiply(gq.setFromAxisAngle(gx,a))}
    let zampa=0;const ZA=GAMBE[0]?.dav>0?GAMBE[0]:null;
    function colpisci(dt){if(!zampa||!ZA)return;zampa+=dt/.42;if(zampa>=1){zampa=0;return}const u=zampa,su=Math.sin(Math.PI*Math.min(1,u*1.25)),la=Math.sin(Math.PI*2*Math.min(1,Math.max(0,u-.15)/.75));
      m.updateMatrixWorld(true);ZA.su.rotation.x+=ZAMPA[0]*su;ZA.su.rotation.z+=ZAMPA[1]*la*su;ZA.giu.rotation.x+=ZAMPA[2]*su;ZA.su.updateMatrixWorld(true);
      ZA.piede.parent.worldToLocal(ZA.giu.localToWorld(w3.copy(ZA.off)));ZA.piede.position.lerp(w3,Math.min(1,su*1.5))}
    const diag={mix,A,m,ferma:false,salto,zampa:()=>{zampa=1e-3},GAMBE,ZAMPA,occhi};
    function anima(dt,{v,suolo,vy,v0=6.3,fusa=false}){if(diag.ferma)return;
      ferma=v<.05&&suolo?ferma+dt:0;
      if(!suolo){vai('Idle',.1);seduta=false}
      else if(v>.05){vai('WalkClean',seduta?.35:.15);A.WalkClean.timeScale=Math.max(.6,Math.min(3.2,v/.45));seduta=false}
      else if(ferma>(fusa?.1:3)&&!seduta){seduta=true;vai('SitDown',.3)}
      else if(!seduta)vai('Idle',.3);
      /* in aria il corpo segue la traiettoria */
      const voluto=suolo?0:Math.max(-.45,Math.min(.45,-vy*.08));incl+=(voluto-incl)*Math.min(1,dt*10);perno.rotation.x=incl;
      perno.position.y=Math.max(0,incl)*.05;
      /* prima si tolgono le rotazioni aggiunte al fotogramma di prima: se la posa è ferma il mixer non riscrive l'osso, e zampate e salti restavano addosso (giro 181) */
      for(const [o,q,p] of PULITE){o.quaternion.copy(q);o.position.copy(p)}
      mix.update(dt);for(const [o,q,p] of PULITE){q.copy(o.quaternion);p.copy(o.position)}
      salto(dt,suolo,vy,v0);colpisci(dt);occhi(dt,fusa);
      /* fusa: il respiro, il petto che si gonfia piano (0,4 al secondo, come il suono) */
      resp+=dt;fu+=((fusa?1:0)-fu)*Math.min(1,dt*2);if(fu>.01){const k=Math.sin(resp*2.513)*.018*fu;perno.scale.x*=1+k;perno.scale.y*=1+k*.6}}
    return {grp,anima,altezza:ALTEZZA,diag,dettaglio,zampa(){zampa=1e-3;ferma=0;if(seduta){seduta=false;vai('Idle',.12)}}}}
  catch(e){console.warn('Totore: modello non caricato, uso la gattina semplice',e);return creaSemplice(T)}}
