/* ===== VISTA ESPLOSA E CATALOGO (esplosa/, giri 191 e 194): una stanza senza muri, in tre modi. «In stanza»: gli oggetti al loro posto. «Esplosa»: si allontanano l'uno dall'altro, e ci si gira
   intorno. «Catalogo»: in piano davanti a chi guarda, per categoria, da scorrere come una pagina.
   Le stanze sono quelle della mappa (window.GIOCO, come il gioco e il «prima e dopo»); gli oggetti li riconosce storia/scena.js.
   Ogni vertice sa da dove parte ('aria') e dove va ('meta'): spostamento e giro; 'scala': quanto è grande prima e dopo. Tra i due si muove QUANTO, da 0 a 1, sulla scheda grafica.
   Categorie: contenuti/catalogo.json. Schede: contenuti/<stanza>.json. Indirizzo: ?stanza=laboratorio&modo=catalogo ===== */
import * as T3 from 'three/webgpu';
import * as TSL from 'three/tsl';
const V=new URL(import.meta.url).searchParams.get('v')||'dev',Q=new URLSearchParams(location.search),$=id=>document.getElementById(id);
const {na,ar,sorte,smonta,tuttoArrivato}=await import('../storia/scena.js?v='+V);
const CATALOGO=fetch('../contenuti/catalogo.json',{cache:'no-store'}).then(r=>r.json()).catch(e=>{console.error('catalogo',e);return{categorie:{varie:'Oggetti'},zone:{}}});
/* da: da che parte si guarda; quadro: riquadro delle ombre (RIQUADRI nel motore); terra: quota del pavimento, o funzione di x */
const STANZE={laboratorio:{da:[.62,.62,-.75],quadro:2},'zona-forni':{da:[-.45,.62,.9],quadro:1},patio:{da:[-.75,.7,-.6],quadro:1},deposito:{da:[.35,.65,-.9],quadro:2,terra:.6},studio:{da:[.6,.65,-.8],quadro:1},giardino:{da:[.55,.6,-.85],quadro:4,terra:x=>Math.max(1.8,2.62+.096*(x+5.5))}},ORDINE=Object.keys(STANZE);


/* ---------- movimento e scelta ---------- */
const VASTO=64,GRANDE=4,QUANTO=TSL.uniform(1),SCELTO=TSL.uniform(new T3.Vector4(0,0,0,0)),VELO=TSL.uniform(0),DA_FERMO=TSL.uniform(1),A_FERMO=TSL.uniform(1),PIANO=TSL.uniform(0);
const meta=TSL.attribute('meta','vec4'),scala=TSL.attribute('scala','vec2');
/* ognuno parte un po' dopo: prima ciò che sta in alto (na.w, da 0 a 1) */
const RITARDO=.55,liscio=x=>x*x*x*(x*(x*6-15)+10),avanza=(k,w)=>liscio(Math.max(0,Math.min(1,k*(1+RITARDO)-w*RITARDO)));
const giro=(d,a)=>{const s=TSL.sin(a),c=TSL.cos(a);return TSL.vec3(d.x.mul(c).sub(d.z.mul(s)),d.y,d.x.mul(s).add(d.z.mul(c)))};
const MUOVE=TSL.Fn(()=>{const x=TSL.saturate(QUANTO.mul(1+RITARDO).sub(na.w.mul(RITARDO))).toVar(),e=x.mul(x).mul(x).mul(x.mul(x.mul(6).sub(15)).add(10)).toVar(),a=TSL.mix(ar.w,meta.w,e).mul(Math.PI).toVar();
  TSL.normalLocal.assign(giro(TSL.normalLocal,a));
  return giro(TSL.positionLocal.sub(na.xyz),a).mul(TSL.mix(scala.x,scala.y,e).mul(GRANDE)).add(na.xyz).add(TSL.mix(ar.xyz,meta.xyz,e).mul(VASTO))})();
/* con un oggetto scelto gli altri impallidiscono */
const altri=TSL.step(.0015,TSL.varying(na.xyz.sub(SCELTO.xyz).length())).mul(VELO).toVar();
function veste(m,id,gruppo){if(gruppo!=='dopo')return;m.positionNode=MUOVE;const c=TSL.vec4(m.colorNode||TSL.materialColor).toVar(),l=c.rgb.dot(TSL.vec3(.3,.59,.11));
  m.colorNode=TSL.vec4(TSL.mix(c.rgb,TSL.vec3(l.mul(.25).add(.42)),altri.mul(.8)),c.a);
  /* nel catalogo la luce calcolata della stanza non vale più: un chiarore uguale per tutti */
  if(!m.isMeshBasicNodeMaterial)m.emissiveNode=TSL.vec3(m.emissiveNode||TSL.materialEmissive).add(TSL.diffuseColor.rgb.mul(PIANO).mul(TSL.normalWorld.y.mul(.12).add(.30)))}
/* a terra restano le ombre calcolate con gli oggetti al loro posto: quando si alzano si passa alla luce della sala vuota (storia/luce/) */
const LUCI={'lab_luce_volume.webp':'lab_luce.webp','dep_luce_volume.webp':'dep_luce.webp','studio_luce_volume.webp':'studio_luce.webp','forni_luce_volume.webp':'forni_luce.webp'},
  luce=f=>LUCI[f]?{onda:TSL.mix(DA_FERMO,A_FERMO,TSL.smoothstep(.1,.7,QUANTO)),accesi:TSL.float(1),vuota:'../../storia/luce/'+LUCI[f]}:null;

/* ---------- gli oggetti ---------- */
const DATI={},SOTTILE=g=>g.d[2]>1.2&&g.d[1]<.06;   /* cavi, binari, corrimano */
function disponi(id,OG){const I=[1e9,1e9,1e9,-1e9,-1e9,-1e9],T=STANZE[id].terra??0,terra=x=>typeof T==='function'?T(x):T;
  OG.forEach((g,i)=>{const b=g.b;g.i=i;g.m=[b[3]-b[0],b[4]-b[1],b[5]-b[2]];g.d=[...g.m].sort((a,b)=>a-b);g.c=[0,1,2].map(k=>(b[k]+b[k+3])/2);g.r=Math.min(1.15,Math.hypot(...g.m)/2);for(let k=0;k<3;k++){I[k]=Math.min(I[k],b[k]);I[k+3]=Math.max(I[k+3],b[k+3])}});
  const D=DATI[id]={c:[(I[0]+I[3])/2,terra((I[0]+I[3])/2),(I[2]+I[5])/2],I,OG,terra,modi:{}},alto=I[4]-I[1]||1;
  OG.forEach(g=>{g.aria=[0,0,0,g.i/32767];g.t=Math.max(0,Math.min(1,.55*(1-(g.c[1]-I[1])/alto)+.25*Math.min(1,g.r/1.1)+.2*sorte(g.c[0],g.c[2])));
    /* di che si tratta: zona della maggior parte dei pezzi, modello, forma */
    const conta=f=>{const z=new Map();g.pezzi.forEach(p=>{const v=f(p);if(v)z.set(v,(z.get(v)||0)+(p.n||1))});return[...z].sort((a,b)=>b[1]-a[1])[0]?.[0]||''};
    g.zona=conta(p=>p.z);g.k=g.pezzi.find(p=>p.k)?.k;g.mod=conta(p=>p.mod);g.mesh=conta(p=>p.mesh);g.tinta=conta(p=>p.tinta);const n=g.pezzi.reduce((s,p)=>s+(p.n||1),0);g.foglie=g.pezzi.length>12&&g.pezzi.every(p=>p.solo);g.tondo=g.pezzi.reduce((s,p)=>s+(p.tondo?p.n:0),0)/n;
    /* davanti: verso il centro della stanza, se sta contro un muro; altrimenti si mostra il lato lungo */
    const L=[[g.b[0]-I[0],1,0],[I[3]-g.b[3],-1,0],[g.b[2]-I[2],0,1],[I[5]-g.b[5],0,-1]].sort((a,b)=>a[0]-b[0])[0];g.davanti=L[0]<.75&&id!=='giardino'?[L[1],L[2]]:g.m[0]>=g.m[2]?[0,1]:[1,0]})}
const PIANTE=/aloe|cactus|yucca|weed|cespuglio|planter/,CONTENITORI=/secchio|vasca/;
function categoria(id,g,Z){const grande=g.d[2]>.72&&g.d[1]>.28,z=Z[id]?.[g.zona];
  if(g.mod==='faretti'||/estintore|quadro/.test(g.k||''))return'impianti';if(g.foglie||PIANTE.test(g.mod))return'piante';if(CONTENITORI.test(g.mod))return'contenitori';if(/seduta|sgabello/.test(g.mod))return'sedute';if(/pallet/.test(g.mod))return'mobili';if(/scopa|paletta|scala/.test(g.mod))return'attrezzi';
  if(id==='giardino')return z||'varie';if(z==='macchine')return g.d[2]>.42?'macchine':id==='zona-forni'?'infornata':'attrezzi';
  if(grande)return z==='imballaggi'||z==='musica'?z:'mobili';if(z)return z;
  if(id==='studio'){if(/bottiglie/.test(g.mesh))return'bevande';if(/ceramiche|lucidi/.test(g.mesh)||g.tondo>.5)return'ceramiche'}
  if(id==='patio'&&g.tondo>.4)return'contenitori';if(id==='laboratorio'&&g.c[1]>.9)return'attrezzi';return'varie'}
const MODELLI={aloe:'Aloe',cactus2:'Cactus',yucca:'Yucca',scala:'Scala a pioli',scopa2:'Scopa',paletta2:'Paletta',secchio:'Secchio',seduta:'Seduta della panca',pallet2:'Bancale',vasca:'Vasca',planter_pot_clay:'Vaso di terracotta',sgabello_alto_verde:'Sgabello alto',weed_plant_02:'Erba',cespuglio:'Cespuglio',faretti:'Faretti'};
function descrivi(id,g){const a=G.AMB[id],e=a.CT.elementi?.[g.k],n=g.copie>1?' × '+g.copie:'';if(e?.nome)return[e.nome+n,e.descrizione||''];const z=a.ZONES.find(z=>String(z.n)===g.zona);
  if(MODELLI[g.mod])return[MODELLI[g.mod]+n,z?.name?'Zona: '+z.name+'.':''];if(z?.name)return[z.name+n,z.desc||''];return[(CAT.categorie[g.cat]||'Oggetto')+n,'Per questo oggetto non c’è ancora una descrizione.']}

/* ---------- dove stanno nei tre modi: per ognuno spostamento e, giro a (in mezzi giri), scala s ---------- */
const FERMO=OG=>OG.map(()=>({e:[0,0,0],a:0,s:1}));
/* esplosa: tutti si allontanano dal centro e soprattutto salgono; poi si spingono finché tra l'uno e l'altro c'è aria */
function esplodi(id){const {OG,I,terra,c:[cx,,cz]}=DATI[id],n=OG.length,X=new Float32Array(n),Y=new Float32Array(n),Z=new Float32Array(n),R=new Float32Array(n),fuori=id==='giardino',lx=I[3]-I[0],lz=I[5]-I[2],kx=fuori?1:1.12+.9/Math.max(1,lx/4),kz=fuori?1.25:1.12+.9/Math.max(1,lz/4);
  OG.forEach((g,i)=>{const [x,y,z]=g.c,h=y-terra(x);R[i]=g.r*.86+.05;X[i]=cx+(x-cx)*kx;Z[i]=cz+(z-cz)*kz;Y[i]=terra(x)+Math.max(h*2.3+.35*Math.min(1,h*3)+(sorte(x*2.1,z*3.3)-.35)*.9,0)});
  const S=[...X.keys()];for(let k=0;k<26;k++){S.sort((i,j)=>X[i]-X[j]);for(let p=0;p<n;p++){const i=S[p];for(let q=p+1;q<n;q++){const j=S[q],dx=X[j]-X[i],m=R[i]+R[j];if(dx>R[i]+1.05)break;if(dx>=m)continue;const dy=Y[j]-Y[i],dz=Z[j]-Z[i];if(Math.abs(dy)>=m||Math.abs(dz)>=m)continue;
        const l=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-3;if(l>=m)continue;const f=(m-l)/l*.52,wi=R[j]/m,wj=R[i]/m;X[i]-=dx*f*wi;Y[i]-=dy*f*wi;Z[i]-=dz*f*wi;X[j]+=dx*f*wj;Y[j]+=dy*f*wj;Z[j]+=dz*f*wj}}
    for(let i=0;i<n;i++)Y[i]=Math.max(Y[i],terra(OG[i].c[0])+OG[i].m[1]/2)}
  return OG.map((g,i)=>({e:[X[i]-g.c[0],Y[i]-g.c[1],Z[i]-g.c[2]],a:0,s:1}))}
/* catalogo: file su un piano davanti a chi guarda, categoria per categoria, dal più grande al più piccolo. Si guarda un po' dall'alto (ALTO), gli oggetti di tre quarti (TREQUARTI).
   Le cose piccole sono ingrandite e le grandi rimpicciolite, perché si riconoscano tutte; quelle uguali stanno una dietro l'altra. Cavi e schegge non ci sono */
const ALTO=.40,TREQUARTI=.42,GIU=[0,-Math.cos(ALTO),Math.sin(ALTO)];
function catalogo(id){const D=DATI[id],{OG,c}=D,a=innerWidth/innerHeight,W=a<1?2.3:Math.min(6.4,2.6*a+.5),P=FERMO(OG).map(p=>({...p,s:0})),gruppi=new Map();D.W=W;D.sezioni=[];D.celle=[];
  for(const g of OG){g.cat=categoria(id,g,CAT.zone);g.copie=1;if(SOTTILE(g)||g.d[2]<.045||g.d[1]<(g.d[2]>.3?.04:.012))continue;const k=[g.cat,g.tinta,...g.d.map(x=>Math.round(Math.log(Math.max(x,.01))*9)),g.tondo>.5].join();if(!gruppi.has(k))gruppi.set(k,[]);gruppi.get(k).push(g)}
  const C0=[c[0]-W/2,c[1]+1,c[2]],cosA=Math.cos(ALTO),sinA=Math.sin(ALTO);let v=0;
  for(const cat of Object.keys(CAT.categorie)){const L=[...gruppi.values()].filter(q=>q[0].cat===cat).map(q=>{const g=q[0],s=Math.max(.4,Math.min(3,Math.sqrt((cat==='mobili'||cat==='macchine'||cat==='bar'||cat==='palco'?.42:.34)/g.d[2]))),[fx,fz]=g.davanti,lato=Math.abs(fx)>.5,w0=lato?g.m[2]:g.m[0],d0=lato?g.m[0]:g.m[2],piatto=d0<.07,b=piatto||g.tondo>.8?0:TREQUARTI,w=(w0*Math.cos(b)+d0*Math.sin(b))*s,d=(d0*Math.cos(b)+w0*Math.sin(b))*s;
      return{q,g,s,w,h:g.m[1]*s*cosA+d*sinA,a:(Math.atan2(fx,fz)+b)/Math.PI}}).sort((x,y)=>y.h-x.h||y.w-x.w);if(!L.length)continue;
    if(v)v+=.16;const sez={cat,nome:CAT.categorie[cat],n:L.reduce((s,x)=>s+x.q.length,0),v};D.sezioni.push(sez);v+=a<1?.2:.24;
    /* ogni fila comincia dal più alto rimasto e si riempie con ciò che ci sta, cercando poco più avanti; lo spazio che avanza si divide */
    while(L.length){const F=[L.shift()];let u=F[0].w;for(let j=0;j<Math.min(L.length,14);)if(u+L[j].w+.09<=W){u+=L[j].w+.09;F.push(...L.splice(j,1))}else j++;
      const h=Math.max(...F.map(o=>o.h)),aria=.09+Math.min(.16,(W-u)/Math.max(1,F.length-1));let x=0;for(const o of F){const cu=x+o.w/2,cv=v+h-o.h/2;x+=o.w+aria;D.celle.push({g:o.g,u0:cu-o.w/2-.04,u1:cu+o.w/2+.04,v0:v+h-o.h-.03,v1:v+h+.04});
        o.q.forEach((g,k)=>{const f=k<4?k:0,z=-f*Math.min(.16,o.w*.35);P[g.i]={e:[C0[0]+cu+f*.022-g.c[0],C0[1]+GIU[1]*cv+f*.012-g.c[1],C0[2]+GIU[2]*cv+z-g.c[2]],a:o.a>1?o.a-2:o.a<-1?o.a+2:o.a,s:k<4?o.s:0};g.copie=o.q.length})}
      v+=h+.13}}
  D.alto=v;D.C0=C0;return P}

/* ---------- la scena ---------- */
let G,CAT,cam,ctl,cur=null,modo='stanza',k=1,scelto=null,velo=0,sporco=3,ultimo=0,vola=null,DA=null,A=null,inizio=null;const FATTI={};
async function avvia(api){G=api;cam=api.cam;ctl=api.ctl;CAT=await CATALOGO;window.ora?.(11);G.S.background=new T3.Color(0xe7ebea);await monta(G.ID)}
/* una stanza alla volta: prima quella che si vuole vedere, le altre mentre la si guarda (il motore chiama GIOCO.stanza) */
async function monta(id){await tuttoArrivato(G.AT);smonta(G,{sale:new Set([id]),solo:true,veste,disponi});if(!DATI[id])return;DATI[id].OG.forEach(g=>{delete g.pezzi});
  /* a che oggetto appartiene ogni vertice (arriva in aria.w), e i posti di partenza e arrivo */
  {const L=FATTI[id]=[];G.AMB[id].grp.traverse(o=>{const g=o.geometry,q=g?.attributes.aria;if(!q||!g.attributes.nasce)return;const n=q.count,chi=new Uint16Array(n);for(let i=0;i<n;i++)chi[i]=q.array[i*4+3];const nuovo=(A,s)=>q.isInstancedBufferAttribute?new T3.InstancedBufferAttribute(A,s,true):new T3.BufferAttribute(A,s,true),
      B=nuovo(new Int16Array(n*4),4),M=nuovo(new Int16Array(n*4),4),C=nuovo(new Int16Array(n*2).fill(Math.round(32767/GRANDE)),2);for(const x of[B,M,C])x.setUsage(T3.DynamicDrawUsage);g.setAttribute('aria',B);g.setAttribute('meta',M);g.setAttribute('scala',C);L.push({chi,B,M,C,g})})}
  /* via cielo, terreno e muri in comune: della scena restano le luci e le stanze */
  for(const o of [...G.S.children])if(!o.isLight&&!o.isCamera&&!Object.values(G.AMB).some(a=>a.grp===o)){let l=false;o.traverse(q=>{if(q.isLight)l=true});if(l)o.traverse(q=>{if(q.isMesh)q.visible=false});else o.visible=false}
  /* dei muri resta solo il pavimento */
  {const via=[],T=STANZE[id].terra;G.AMB[id].grp.traverse(o=>{if(!o.isMesh||o.userData.gruppo==='dopo')return;if(o.isInstancedMesh){if(!o.geometry.attributes.nasce)via.push(o);return}if(o.geometry.attributes.nasce)return;o.geometry.computeBoundingBox();const b=o.geometry.boundingBox,m=b.max,n=b.min;if(m.y-n.y>.75||m.y>.75||(m.x-n.x)*(m.z-n.z)<6||o.name?.startsWith('anteP5'))via.push(o)});via.forEach(o=>o.removeFromParent())}
  /* un piano chiaro sotto tutto, che prende le ombre: la stanza non galleggia nel vuoto */
  {const D=DATI[id],r=Math.max(D.I[3]-D.I[0],D.I[5]-D.I[2])*1.15,g=new T3.CircleGeometry(r,72).rotateX(-Math.PI/2),T=STANZE[id].terra;if(typeof T==='function'){const q=g.attributes.position;for(let i=0;i<q.count;i++)q.setY(i,T(q.getX(i)+D.c[0])-D.c[1])}
    const m=new T3.MeshStandardNodeMaterial({color:0xe7ebea,roughness:1}),d=TSL.positionLocal.xz.length().div(r);m.colorNode=TSL.vec3(.80,.83,.82);m.opacityNode=TSL.smoothstep(1,.45,d);m.transparent=true;let ln=null;G.AMB[id].grp.traverse(o=>{ln??=o.material?.lightsNode});if(ln)m.lightsNode=ln;
    const o=new T3.Mesh(g,m);o.position.set(D.c[0],D.c[1]-(id==='giardino'?0:.035),D.c[2]);o.receiveShadow=true;o.renderOrder=-1;G.AMB[id].grp.add(o);o.userData.gruppo='piano'}
  {const L=PAVIMENTI[id]=[];G.AMB[id].grp.traverse(o=>{if(o.isMesh&&!o.geometry.attributes.nasce)L.push(o)})}}
const PAVIMENTI={};
const v1=new T3.Vector3(),v2=new T3.Vector3();
const posti=(id,m)=>DATI[id].modi[m]??=m==='esplosa'?esplodi(id):m==='catalogo'?catalogo(id):FERMO(DATI[id].OG);
/* dov'è adesso un oggetto */
const adesso=g=>{const e=avanza(k,g.t),p=DA[g.i],q=A[g.i];return{e:p.e.map((x,i)=>x+(q.e[i]-x)*e),a:p.a+(q.a-p.a)*e,s:p.s+(q.s-p.s)*e}};
function scrivi(id,da,a){const q=x=>Math.max(-32767,Math.min(32767,Math.round(x*32767))),n=da.length,X=new Int16Array(n*4),Y=new Int16Array(n*4),Z=new Int16Array(n*2);for(let i=0;i<n;i++){for(let j=0;j<3;j++){X[i*4+j]=q(da[i].e[j]/VASTO);Y[i*4+j]=q(a[i].e[j]/VASTO)}X[i*4+3]=q(da[i].a);Y[i*4+3]=q(a[i].a);Z[i*2]=q(da[i].s/GRANDE);Z[i*2+1]=q(a[i].s/GRANDE)}
  for(const {chi,B,M,C} of FATTI[id]){const b=B.array,m=M.array,c=C.array;for(let i=0;i<chi.length;i++){const o=chi[i]*4,p=i*4;b[p]=X[o];b[p+1]=X[o+1];b[p+2]=X[o+2];b[p+3]=X[o+3];m[p]=Y[o];m[p+1]=Y[o+1];m[p+2]=Y[o+2];m[p+3]=Y[o+3];c[i*2]=Z[o/2];c[i*2+1]=Z[o/2+1]}B.needsUpdate=M.needsUpdate=C.needsUpdate=true}}
/* distanza e punto guardato perché gli oggetti stiano nella parte libera dello schermo: si provano le distanze proiettando i riquadri */
function misura(id,d,P0){const D=DATI[id],g=G.AMB[id].grp,a=innerWidth/innerHeight,f=Math.tan(cam.fov*Math.PI/360),q=new T3.Matrix4().lookAt(d,new T3.Vector3(),new T3.Vector3(0,1,0)),x=new T3.Vector3(),y=new T3.Vector3(),z=new T3.Vector3();q.extractBasis(x,y,z);
  const vuoto=innerHeight<480?[.06,.2]:a<1?[.13,.24]:[.12,.2],c=g.localToWorld(new T3.Vector3(...D.c)),P=D.OG.filter(o=>o.r>.04&&(o.zona||o.mod&&o.mod!=='faretti'||o.c[1]-D.c[1]<2.4)).map(o=>[g.localToWorld(new T3.Vector3(...o.c.map((v,i)=>v+P0[o.i].e[i]))).sub(c),o.r*.7]).map(([p,r])=>[p.dot(x),p.dot(y),p.dot(z),r]);
  let s=0,h=0,l=20;const pct=(v,t)=>v.sort((a,b)=>a-b)[Math.round(t*(v.length-1))];for(let i=0;i<14;i++){const X0=[],X1=[],Y0=[],Y1=[];for(const [u,v,w,r] of P){const e=Math.max(.5,l-w);X0.push((u-s-r)/e);X1.push((u-s+r)/e);Y0.push((v-h-r)/e);Y1.push((v-h+r)/e)}
    const a0=pct(X0,.012),a1=pct(X1,.988),b0=pct(Y0,.012),b1=pct(Y1,.988),W=(a1-a0)/(2*f*a*.96),H=(b1-b0)/(2*f*(1-vuoto[0]-vuoto[1]));s+=(a0+a1)/2*l;h+=((b0+b1)/2-f*(vuoto[1]-vuoto[0]))*l;l=Math.max(2.5,Math.min(70,l*Math.max(W,H)))}
  return{l,c:c.addScaledVector(x,s).addScaledVector(y,h)}}
/* la posa della camera: attorno agli oggetti, o davanti al catalogo (v: a che altezza della pagina) */
const suPiano=(id,u,v,w)=>{const D=DATI[id];return G.AMB[id].grp.localToWorld(w.set(D.C0[0]+u,D.C0[1]+GIU[1]*v,D.C0[2]+GIU[2]*v))};
function cornice(id){const f=Math.tan(cam.fov*Math.PI/360),a=innerWidth/innerHeight,l=DATI[id].W/2/(f*a)*(a<1?1.1:1.16),mezza=l*f;return{l,mezza,sopra:mezza*2*(a<1?.135:.17),sotto:mezza*2*(innerHeight<480?.3:a<1?.25:.22)}}
function posa(id,m,P0,v=0){const g=G.AMB[id].grp;if(m==='catalogo'){const c=cornice(id),d=new T3.Vector3(0,Math.sin(ALTO),Math.cos(ALTO)).transformDirection(g.matrixWorld),t=suPiano(id,DATI[id].W/2,v+c.mezza-c.sopra,new T3.Vector3());return{t,p:t.clone().addScaledVector(d,c.l)}}
  const D=DATI[id],q=new T3.Vector3(...STANZE[id].da),lx=D.I[3]-D.I[0],lz=D.I[5]-D.I[2];
  /* con il telefono in verticale si guarda lungo la stanza, dall'alto */
  if(innerWidth<innerHeight)q.set(lx>lz?Math.sign(q.x):.28,.95,lx>lz?.28:Math.sign(q.z));const d=q.normalize().transformDirection(g.matrixWorld),{l,c}=misura(id,d,P0);return{t:c,p:c.clone().addScaledVector(d,l)}}
function comandiCamera(){const c=modo==='catalogo';ctl.enableRotate=!c;ctl.touches={ONE:c?T3.TOUCH.PAN:T3.TOUCH.ROTATE,TWO:T3.TOUCH.DOLLY_PAN};ctl.mouseButtons={LEFT:c?T3.MOUSE.PAN:T3.MOUSE.ROTATE,MIDDLE:T3.MOUSE.DOLLY,RIGHT:T3.MOUSE.PAN};ctl.enableZoom=true;ctl.zoomSpeed=1;ctl.panSpeed=1;ctl.minDistance=.8;ctl.maxDistance=60;ctl.maxPolarAngle=Math.PI*.56;ctl.rotateSpeed=.8;ctl.screenSpacePanning=true}
function vai(m,{subito=false,durata=1.9}={}){scegli(null);const id=cur;DA=k>=1?A:DATI[id].OG.map(adesso);A=posti(id,m);DA_FERMO.value=modo==='stanza'?1:0;A_FERMO.value=m==='stanza'?1:0;const p0=PIANO.value;modo=m;scrivi(id,DA,A);k=subito?1:0;QUANTO.value=k;
  const p=posa(id,m,A);inizio={p0,p1:m==='catalogo'?1:0,durata};if(subito){cam.position.copy(p.p);ctl.target.copy(p.t);PIANO.value=inizio.p1}else vola={t:0,d:durata*.95,a:ctl.target.clone(),b:p.t,c:cam.position.clone(),d1:p.p};cam.up.set(0,1,0);
  /* pavimento e piano: nel catalogo non servono */
  pavimento();comandiCamera();barra();sporco=8;history.replaceState(null,'','?stanza='+id+'&modo='+m+(Q.get('gl')?'&gl='+Q.get('gl'):''))}
const pavimento=()=>PAVIMENTI[cur].forEach(o=>{o.visible=modo!=='catalogo'||k<.35});
function barra(){[...$('modi').children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.modo===modo));document.body.dataset.modo=modo;const D=DATI[cur];
  $('categorie').hidden=modo!=='catalogo';$('categorie').replaceChildren(...(modo==='catalogo'?D.sezioni.map(s=>{const b=document.createElement('button');b.type='button';b.textContent=s.nome;b.onclick=()=>scorri(s.v);return b}):[]));
  $('titoli').replaceChildren(...(modo==='catalogo'?D.sezioni.map(s=>{const h=document.createElement('h2');h.textContent=s.nome;const n=document.createElement('span');n.textContent=s.n;h.append(n);return h}):[]))}
function scorri(v){scegli(null);const p=posa(cur,'catalogo',A,v);limita(p);vola={t:0,d:.7,a:ctl.target.clone(),b:p.t,c:cam.position.clone(),d1:p.p};sporco=4}
/* la pagina non scappa: il punto guardato resta tra la prima e l'ultima fila */
const locale=(p,w)=>{const D=DATI[cur];G.AMB[cur].grp.worldToLocal(w.copy(p));const x=w.x-D.C0[0],y=w.y-D.C0[1],z=w.z-D.C0[2];return[x,y*GIU[1]+z*GIU[2]]};
function limita(p){const D=DATI[cur],c=cornice(cur),l=p.p.distanceTo(p.t),z=l/c.l,[u,v]=locale(p.t,v1),mez=c.mezza*z,alt=c.sopra*z,bas=c.sotto*z,v0=mez-alt,v2_=Math.max(v0,D.alto-mez+bas),V=Math.max(v0,Math.min(v2_,v)),lu=Math.max(0,D.W/2*(1-z)),Uc=Math.max(D.W/2-lu,Math.min(D.W/2+lu,u));if(Math.abs(V-v)+Math.abs(Uc-u)<1e-4)return false;
  suPiano(cur,Uc,V,v1);suPiano(cur,u,v,v2);v1.sub(v2);p.t.add(v1);p.p.add(v1);return true}
function stanza(id,subito){if(!DATI[id]||!PAVIMENTI[id]||!G.AMB[id].pronta){attendi(id);return}cur=id;velo_('');$('torna').href='../nuova/?stanza='+id;scegli(null);window.GIOCO.riquadro=STANZE[id].quadro;const m=modo;A=posti(id,'stanza');k=1;modo='stanza';PIANO.value=0;
  $('nome').textContent=G.AMB[id].CT.stanza?.nome||id;[...$('stanze').children].forEach(b=>b.dataset.id===id?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));$('stanze').querySelector('[aria-current]')?.scrollIntoView({inline:'center',block:'nearest'});
  if(!subito&&m!=='stanza')posti(id,m);   /* i posti si calcolano adesso, a stanza ferma: dopo farebbero uno scatto */
  vai('stanza',{subito:true});if(!subito&&m!=='stanza'){const c=cur;setTimeout(()=>{if(cur===c&&modo==='stanza')vai(m)},650)}}
/* una stanza non ancora smontata passa davanti alle altre; intanto lo si dice */
let voluta=null;
function velo_(t){$('invito').classList.toggle('via',!t);if(t){$('invito').querySelector('h1').textContent=t;$('dice').textContent='Un momento, metto in ordine gli oggetti…'}}
function attendi(id){voluta=id;velo_(G.AMB[id].CT.stanza?.nome||id);const q=setInterval(()=>{if(voluta!==id)return clearInterval(q);if(PAVIMENTI[id]&&G.AMB[id].pronta){clearInterval(q);voluta=null;stanza(id)}},150)}
function scegli(g){scelto=g;$('scheda').hidden=!g;if(!g){sporco=4;return}SCELTO.value.set(...g.c,1);const [n,t]=descrivi(cur,g);$('scheda').children[0].textContent=n;$('scheda').children[1].textContent=t;$('scheda').children[1].hidden=!t;sporco=4;
  const q=adesso(g),p=G.AMB[cur].grp.localToWorld(new T3.Vector3(...g.c.map((c,i)=>c+q.e[i]))),l=cam.position.distanceTo(ctl.target),d=Math.min(l,Math.max(modo==='catalogo'?1.5:2.4,g.r*q.s*(innerWidth<innerHeight?8:5.5))),v=cam.position.clone().sub(ctl.target).normalize(),su=new T3.Vector3(0,1,0).applyQuaternion(cam.quaternion);
  /* un po' più in alto del centro: sotto c'è la scheda */
  p.addScaledVector(su,-d*Math.tan(cam.fov*Math.PI/360)*.3);vola={t:0,d:.7,a:ctl.target.clone(),b:p,c:cam.position.clone(),d1:p.clone().addScaledVector(v,d)}}
/* che cosa si è toccato. Nel catalogo la casella sotto il dito; altrimenti il raggio contro il riquadro di ogni oggetto, dov'è adesso */
const rc=new T3.Raycaster(),inv=new T3.Matrix4(),ray=new T3.Ray(),bx=new T3.Box3();
function tocca(x,y){rc.setFromCamera(new T3.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),cam);
  if(modo==='catalogo'){const n=new T3.Vector3(0,Math.sin(ALTO),Math.cos(ALTO)).transformDirection(G.AMB[cur].grp.matrixWorld),p=rc.ray.intersectPlane(new T3.Plane().setFromNormalAndCoplanarPoint(n,suPiano(cur,0,0,v2)),new T3.Vector3());if(!p)return null;const [u,v]=locale(p,v1);return DATI[cur].celle.find(c=>u>c.u0&&u<c.u1&&v>c.v0&&v<c.v1)?.g||null}
  inv.copy(G.AMB[cur].grp.matrixWorld).invert();ray.copy(rc.ray).applyMatrix4(inv);let m=null,md=1e9;
  for(const g of DATI[cur].OG){if(SOTTILE(g))continue;/* cavi e binari: si tocca ciò che c'è dietro */const {e}=adesso(g),h=g.m.map(x=>Math.max(x/2,.02));bx.min.set(...g.c.map((c,i)=>c+e[i]-h[i]));bx.max.set(...g.c.map((c,i)=>c+e[i]+h[i]));if(!ray.intersectBox(bx,v2))continue;const d=v2.distanceTo(ray.origin)+g.r*.35;if(d<md){md=d;m=g}}return m}
/* i titoli delle categorie stanno sul piano, scritti dalla pagina */
function titoli(){const D=DATI[cur],on=modo==='catalogo'&&k>.6;$('titoli').style.opacity=on&&!scelto?1:0;if(!on)return;let vicina=0;D.sezioni.forEach((s,i)=>{suPiano(cur,0,s.v,v1).project(cam);const x=(v1.x+1)/2*innerWidth,y=(1-v1.y)/2*innerHeight,h=$('titoli').children[i];if(h)h.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;if(y<innerHeight*.42)vicina=i});
  [...$('categorie').children].forEach((b,i)=>{const s=i===vicina;if((b.getAttribute('aria-current')==='true')!==s){s?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current');if(s){const p=$('categorie');p.scrollTo({left:b.offsetLeft-p.clientWidth/2+b.offsetWidth/2,behavior:'smooth'})}}})}
function passo(t){if(!cur)return false;for(const id in G.AMB)G.AMB[id].grp.visible=id===cur;const dt=Math.min(.05,(t-ultimo)/1000);ultimo=t;ctl.enabled=true;
  if(k<1){k=Math.min(1,k+dt/inizio.durata);QUANTO.value=k;PIANO.value=inizio.p0+(inizio.p1-inizio.p0)*liscio(Math.min(1,k*1.3));pavimento();G.ombre();sporco=6}
  if(vola){vola.t=Math.min(1,vola.t+dt/vola.d);const e=liscio(vola.t);ctl.target.lerpVectors(vola.a,vola.b,e);cam.position.lerpVectors(vola.c,vola.d1,e);if(vola.t>=1)vola=null;sporco=4}
  const w=scelto?1:0;if(velo!==w){velo=Math.abs(w-velo)<dt/.3?w:velo+Math.sign(w-velo)*dt/.3;VELO.value=velo;sporco=4}
  if(ctl.update())sporco=4;if(modo==='catalogo'&&!vola&&!scelto&&limita({p:cam.position,t:ctl.target}))sporco=4;
  if(sporco<=0)return false;if(sporco===6)G.ombre();sporco--;cam.updateMatrixWorld();titoli()}

window.GIOCO={storia:true,ambienti:ORDINE,aTappe:true,stanza:monta,prossima:L=>L.find(a=>a.id===voluta),luce,vignetta:0,riquadro:2,avvia,passo,fov:()=>38};
window.esplosa={stanza,vai,tocca,scegli,scorri,get k(){return k},get modo(){return modo},DATI,STANZE};
[...$('modi').children].forEach(b=>{b.onclick=()=>{if(b.dataset.modo!==modo)vai(b.dataset.modo)}});
$('chiudi').onclick=()=>scegli(null);addEventListener('keydown',e=>{if(e.key==='Escape')scegli(null)});
/* girando il telefono le file si rifanno */
let largo=innerWidth;addEventListener('resize',()=>{sporco=8;if(!cur||Math.abs(innerWidth-largo)<40)return;largo=innerWidth;Object.values(DATI).forEach(d=>{delete d.modi.catalogo});setTimeout(()=>{if(modo==='catalogo')A=posti(cur,'catalogo');vai(modo,{subito:true})},120)});
{const cv=$('c');let giu=null,dita=0;cv.addEventListener('pointerdown',e=>{dita++;giu=dita===1?[e.clientX,e.clientY,performance.now()]:null;vola=null;sporco=4});cv.addEventListener('pointercancel',()=>{dita=Math.max(0,dita-1);giu=null});
  cv.addEventListener('pointerup',e=>{dita=Math.max(0,dita-1);if(giu&&Math.hypot(e.clientX-giu[0],e.clientY-giu[1])<9&&performance.now()-giu[2]<500)scegli(tocca(e.clientX,e.clientY));giu=null});
  /* nel catalogo la rotella scorre, come in una pagina; con Ctrl (o il pizzico) ingrandisce */
  cv.addEventListener('wheel',e=>{if(modo!=='catalogo'||e.ctrlKey)return;e.preventDefault();e.stopImmediatePropagation();const g=2*Math.tan(cam.fov*Math.PI/360)*cam.position.distanceTo(ctl.target)/innerHeight;suPiano(cur,0,e.deltaY*g,v1).sub(suPiano(cur,0,0,v2));ctl.target.add(v1);cam.position.add(v1);vola=null;sporco=4},{capture:true,passive:false})}
/* senza aspettarlo: il motore finisce solo quando ha tutte le stanze, e la prima si può già guardare */
import('../nuova/motore.js?v='+V).catch(window.guasto);
const attesa=setInterval(()=>{if(!window.tempoVisibile||window.__prova&&!window.pronto)return;clearInterval(attesa);
  $('stanze').append(...ORDINE.map(id=>{const b=document.createElement('button');b.type='button';b.dataset.id=id;b.textContent=G.AMB[id].CT.stanza?.nome||id;b.onclick=()=>{voluta=null;stanza(id)};return b}));
  modo=['stanza','esplosa','catalogo'].includes(Q.get('modo'))?Q.get('modo'):'catalogo';stanza(G.ID,!!window.__prova)},60);
