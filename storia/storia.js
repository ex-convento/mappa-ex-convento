/* ===== PRIMA E DOPO (storia/, giro 188): il convento com'era ad agosto 2024, vuoto e impolverato, che si riempie ambiente per ambiente.
   La mappa è quella vera: come il gioco (gatta/), questo modulo mette window.GIOCO e carica nuova/motore.js.
   Tutto dipende da un numero solo, TEMPO (secondi della scena): così si va avanti, indietro e a pezzi trascinando la linea in basso.
   - Ogni ambiente ha un'onda che parte da un punto (AMBIENTI: da) e si allarga. Dove passa lo sporco sparisce, i faretti si accendono e gli oggetti si montano, un pezzo alla volta dal basso.
   - Ogni triangolo sta in uno di tre gruppi: muri e pavimenti (sporchi), cose che c'erano già (RESTA: ferme e più impolverate), cose arrivate dopo.
     I pezzi si fondono per materiale; quando nascono e attorno a che punto è scritto nei vertici (attributo 'nasce'), e il movimento lo fa la scheda grafica.
   - La luce calcolata della sala vuota è in storia/luce/ (tools/storia/luce_vuota.js): con quella di oggi resterebbero a terra le ombre dei tavoli.
   - Testi: contenuti/storia.json. Prove: tools/storia/scatti.js. ===== */
import * as T3 from 'three/webgpu';
import * as TSL from 'three/tsl';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const V=new URL(import.meta.url).searchParams.get('v')||'dev',Q=new URLSearchParams(location.search),$=id=>document.getElementById(id);
const TESTI=fetch('../contenuti/storia.json',{cache:'no-store'}).then(r=>r.json());

/* ---------- la scaletta: secondi e camere, nelle coordinate di ogni stanza ---------- */
const VUOTO=2.7,PASSA=2.8,MONTA=1.5,PIENO=2.6,DURATA=VUOTO+PASSA+MONTA+PIENO,INTRO=4.2,CODA=2.5;   /* CODA: l'ultima scena resta più a lungo */
/* stretta: dove si guarda con il telefono in verticale, dove le due pareti insieme non ci stanno: la camera si gira dall'una all'altra.
   cam: [da, a] posizioni, mira: [da, a]; da: dove nasce l'onda (x, z); largo: metri che percorre; vede: stanze accese; quadro: riquadro delle ombre (RIQUADRI nel motore) */
const AMBIENTI={
  'zona-forni':{cam:[[3.05,1.75,.1],[2.5,1.7,.05]],mira:[[-3,1.05,-.05],[-3,1.0,-.1]],stretta:[[-1.2,1.1,1.05],[-1.0,1.05,-1.35]],da:[-3.4,0],largo:7.2,vede:['patio','laboratorio','deposito'],quadro:1},
  patio:{cam:[[-1.0,2.7,-4.5],[-.5,2.3,-4.1]],mira:[[.35,.9,2.5],[.2,.8,2.5]],da:[.2,3.4],largo:8.4,vede:['laboratorio','zona-forni','deposito'],quadro:1},
  laboratorio:{cam:[[-5.5,1.75,-1.0],[-4.9,1.65,-.8]],mira:[[3,1.0,.25],[3,.95,.2]],stretta:[[2.6,1.0,1.75],[2.9,1.0,-.9]],da:[5.6,0],largo:11.2,vede:['deposito','patio','studio'],quadro:2},
  deposito:{cam:[[5.0,2.3,3.5],[4.4,2.2,3.7]],mira:[[-3,1.1,6.3],[-3,1.1,6.2]],da:[-5,6],largo:12.5,vede:['laboratorio'],quadro:2},
  studio:{cam:[[2.2,1.75,-1.45],[1.9,1.65,-1.2]],mira:[[-1.6,1.05,1.5],[-1.5,1.05,1.4]],da:[-2.4,2.2],largo:6.6,vede:['laboratorio'],quadro:1},
  giardino:{cam:[[9.1,6.0,14.4],[7.6,5.35,14.2]],mira:[[-6,4.0,13.3],[-6,3.9,13.4]],da:[-17,13],largo:28,vede:['deposito'],quadro:3}};
/* da vicino, con la struttura del Convento nella piazzetta alle spalle: ad agosto 2024 non risulta che ci fosse */
const INGRESSO={cam:[[2.2,3.4,-31],[-1.6,2.2,-26.2]],mira:[[-3.9,3.6,-19],[-3.6,2.3,-19]],vede:['zona-forni','patio']};
let ORDINE=Object.keys(AMBIENTI);

/* ---------- che cosa c'era già, che cosa è edificio ---------- */
const COLORI=(...c)=>c.map(h=>{const k=new T3.Color(h);return[k.r,k.g,k.b].map(x=>Math.round(Math.sqrt(x)*255)).join()});
const SCAFFALE=new Set(COLORI(0xb9bdb8,0x4e504e,0x9a8264));   /* angolari, asole e ripiani degli scaffali dei pezzi (ZINCO, ASOLA, PIANO in forni_scaffali.js) */
/* c: centro del pezzo, d: misure, t: colore del pezzo. Francesco: «il forno blu, la cabina a spruzzo senza compressore, i 4 scaffali vuoti, la spianatrice, uno scaffale in laboratorio» */
const RESTA={
  'zona-forni':(z,c,d,t,m,n)=>z==='3'?c.x>-.02&&!(c.y<.52&&d.y<.5&&d.x<.5&&c.y>.02&&d.y>.005&&Math.max(d.x,d.y,d.z)<.6)
    :z==='4'?c.x<-.38&&c.x>-1.62&&!(n>2500&&c.y<1.5)/* il tubo a spirale del compressore */&&!(c.y>1.84&&c.x<-1.12)&&!(c.x<-1.25&&c.y<.4&&Math.max(d.x,d.y,d.z)<.35)&&!(c.y>.885&&c.y<1.35&&Math.max(d.x,d.y,d.z)<.42&&c.x>-1.4&&c.x<-.47&&c.z>-1.15&&c.z<-.52)
    :z==='8'&&SCAFFALE.has(t),
  laboratorio:(z,c,d,t,m)=>z==='9'||z==='8'&&m===52};
const EDIFICIO=/^#?(wall|vault|floor)$/,PATIO=new Set([0x2a2826,0x0e0d0c,0xc4b8a2,0xb8ae9c,0xf6dcb4,0x4a2c1e,0x7a3e1c,0x2c2824,0x2e3438,0x3a4248,0x26231f,0x1c1a18,0x3a3632]);
function edificio(a,o,zona,mod){const u=o.userData,m=[].concat(o.material)[0],img=(m.map?.image?.src||'').split('/').pop(),h=m.color?.getHex();
  let inf=false,nome='';for(let q=o;q&&q!==a.grp;q=q.parent){if(q.userData.infisso)inf=true;if(q.name)nome+=q.name+' '}
  if(a.id==='esterno'||inf||u.k==='window'||u.k==='finestra'||u.k==='quadro'||/anteP5|pavimento_|raccordo/.test(nome))return true;
  if(/faretti/.test(nome)||mod&&!/weed/.test(mod)||zona)return false;if(mod)return true;
  const g=o.geometry;g.boundingBox||g.computeBoundingBox();const d=g.boundingBox.getSize(new T3.Vector3());
  if(a.id==='giardino')return true;
  if(a.id==='patio')return /tufo|lastre|muro_|nicchia|pavimento/.test(img)||PATIO.has(h)&&!o.isInstancedMesh||o.isInstancedMesh&&h===0x2a2826;
  if(m.name==='pezzi')return d.y<.13&&Math.max(d.x,d.z)>3||a.id==='deposito'&&(g.boundingBox.min.y>2.5&&d.x>1&&d.z<.1||g.boundingBox.min.y>3.3);   /* battiscopa, cornici, telaio di P5, infisso della finestrella */
  if(a.id==='laboratorio')return EDIFICIO.test(m.name);
  if(a.id==='deposito')return !/dettagli/.test(img)&&h!==0xfff3c4&&h!==0xc3cacd&&!(d.x<1&&d.y<.75&&g.boundingBox.min.z>7.2&&d.z<.6&&h===0xffffff);
  if(a.id==='studio')return /tufo/.test(img)||[0x1a1c22,0xefe7d6,0xbcae8c,0x33414c].includes(h)||/^pav|piastrelle/.test(m.name);
  if(a.id==='zona-forni')return h!==0xf2f0ea&&h!==0xfff6e8;
  return true}

/* ---------- tempo e onde ---------- */
const TEMPO=TSL.uniform(-99),P=TSL.positionWorld,ONDE={};   /* onda: x, z nel mondo, istante in cui parte, secondi per metro */
for(const id of ORDINE)ONDE[id]=TSL.uniform(new T3.Vector4(0,0,1e6,.3));
const arriva=id=>P.xz.sub(ONDE[id].xy).length().mul(ONDE[id].w).add(ONDE[id].z),
  passata=(id,s)=>TSL.smoothstep(0,s,TEMPO.sub(arriva(id)));
const SALE={'lab_luce_volume.webp':['laboratorio','lab_luce.webp'],'dep_luce_volume.webp':['deposito','dep_luce.webp'],'studio_luce_volume.webp':['studio','studio_luce.webp'],'forni_luce_volume.webp':['zona-forni','forni_luce.webp']};
const luce=file=>{const s=SALE[file];return s?{onda:passata(s[0],1.6),vuota:Q.has('senzaluce')?null:'../../storia/luce/'+s[1]}:null};

/* ---------- materiali ---------- */
const N=TSL.mx_noise_float;
/* polvere, colature e chiazze: di più per terra, sui ripiani e ai piedi dei muri. forza: 1 l'edificio, di più le cose rimaste lì */
function sporca(m,id,forza){const n=N(P.mul(.8)).add(N(P.mul(3.3)).mul(.55)).add(N(P.mul(13)).mul(.3)).toVar(),su=TSL.smoothstep(.35,.9,TSL.normalWorldGeometry.y).toVar(),
    c=TSL.vec4(m.colorNode||TSL.materialColor).toVar(),via=passata(id,.7).oneMinus().toVar(),l=c.rgb.dot(TSL.vec3(.3,.59,.11)).toVar(),
    colature=N(TSL.vec3(P.x.mul(3.7),P.y.mul(.5),P.z.mul(3.7)).add(n.mul(.35))).smoothstep(.2,.75).mul(su.oneMinus()),
    k=TSL.saturate(n.mul(.55).add(.52)).toVar(),
    grigio=TSL.mix(c.rgb,TSL.vec3(l),.45).mul(TSL.mix(TSL.vec3(.90,.87,.80),TSL.vec3(.56,.51,.43),k.mul(TSL.mix(.62,1,su)))).mul(colature.mul(.3).oneMinus()),
    polv=TSL.mix(TSL.vec3(.30,.265,.21),TSL.vec3(.40,.36,.29),N(P.mul(34)).mul(.5).add(.5)),
    q=TSL.saturate(su.mul(k.mul(.5).add(.38)).add(k.mul(.12)).mul(forza));
  m.colorNode=TSL.vec4(TSL.mix(c.rgb,TSL.mix(grigio,polv,q),via),c.a);
  m.roughnessNode=TSL.mix(TSL.float(m.roughnessNode||TSL.materialRoughness),TSL.float(.96),via.mul(q.mul(.8).add(.2)));
  /* il filo di luce dell'onda */
  const f=TEMPO.sub(arriva(id)).div(ONDE[id].w).toVar(),filo=TSL.exp(f.mul(f).mul(-38)).add(TSL.exp(f.sub(.25).mul(f.sub(.25)).mul(-5)).mul(.16));
  m.emissiveNode=TSL.vec3(m.emissiveNode||TSL.materialEmissive).add(TSL.vec3(1,.66,.30).mul(filo).mul(c.rgb.mul(.7).add(.3)).mul(.95));return m}
/* i pezzi arrivati dopo: cadono da poco più su, girando, e crescono con un piccolo rimbalzo; prima non ci sono */
const na=TSL.attribute('nasce','vec4');
const giro=(d,a)=>{const s=TSL.sin(a),c=TSL.cos(a);return TSL.vec3(d.x.mul(c).sub(d.z.mul(s)),d.y,d.x.mul(s).add(d.z.mul(c)))};
const NASCE=TSL.Fn(()=>{const p=TSL.saturate(TEMPO.sub(na.w).div(.75)).toVar(),q=p.oneMinus().toVar(),s=q.mul(q).mul(q).mul(-2.5).add(q.mul(q).mul(1.5)).add(1).max(0),d=TSL.positionLocal.sub(na.xyz);
  return giro(d,q.mul(q).mul(2.4)).mul(s).add(na.xyz).add(TSL.vec3(0,q.mul(q).mul(.7),0))})();
/* foglie, calcinacci e sterpaglie: al passaggio si alzano, girano e spariscono */
const SPARISCE=TSL.Fn(()=>{const p=TSL.saturate(TEMPO.sub(na.w).div(.85)).toVar(),d=TSL.positionLocal.sub(na.xyz);
  return giro(d,p.mul(p).mul(3)).mul(p.mul(p).oneMinus()).add(na.xyz).add(TSL.vec3(0,p.mul(p).mul(.55),0))})();

/* ---------- la scena: smonta i pezzi della mappa e li rimette insieme per gruppo ---------- */
let G,cam,ctl;const RADICI={};
const semplice=(a,n)=>{const A=new Float32Array(n*a.itemSize);for(let i=0;i<n;i++)for(let e=0;e<a.itemSize;e++)A[i*a.itemSize+e]=a.getComponent(i,e);return new T3.BufferAttribute(A,a.itemSize)};
/* pezzi di una geometria senza elenco: i gruppi di triangoli che si toccano */
function isole(g){const A=g.attributes.position,n=A.count,I=g.index.array,H=new Map(),pd=new Int32Array(n),cima=i=>{while(pd[i]!==i)i=pd[i]=pd[pd[i]];return i};
  for(let i=0;i<n;i++){const k=Math.round(A.getX(i)*2e3)+','+Math.round(A.getY(i)*2e3)+','+Math.round(A.getZ(i)*2e3);pd[i]=H.get(k)??(H.set(k,i),i)}
  for(let t=0;t<I.length;t+=3){const a=cima(I[t]);pd[cima(I[t+1])]=a;pd[cima(I[t+2])]=a}
  const R=new Map(),N=[];for(let t=0;t<I.length;t+=3){const c=cima(I[t]);if(!R.has(c))R.set(c,[]);R.get(c).push(I[t],I[t+1],I[t+2])}
  const P=[];for(const l of R.values()){P.push([N.length,l.length]);for(const x of l)N.push(x)}g.setIndex(N);return P}
const quando=(id,x,y,z,O)=>{const o=O[id];return o.t0+Math.hypot(x-o.x,z-o.z)*o.v+Math.min(1.1,Math.max(0,y-o.y)*.38)+.08*(Math.sin(x*4.7)+Math.sin(z*5.3))};
function smonta(O){const {AMB,S}=G,B=new T3.Box3(),v=new T3.Vector3(),nid=new Map(),id_=x=>x?(nid.has(x)||nid.set(x,nid.size+1),nid.get(x)):0,cose=window.cose={};
  const NODI=['colorNode','normalNode','roughnessNode','metalnessNode','aoNode','emissiveNode','positionNode','opacityNode','mrtNode','alphaTestNode','lightsNode','castShadowPositionNode'],
    firmaM=m=>{const velo=m.transparent&&!((m.userData.op0??1)===1&&m.opacity>.97);if(velo||m.emissiveMap||m.emissive?.getHex()&&!m.emissiveNode)return m.uuid;
      return[m.type,m.transparent,m.color?.getHex(),m.emissive?.getHex(),m.emissiveIntensity,m.roughness,m.metalness,m.side,m.alphaTest,m.vertexColors,m.flatShading,m.normalScale?.x,m.normalScale?.y,m.bumpScale,m.envMapIntensity,...['map','normalMap','roughnessMap','metalnessMap','aoMap','bumpMap','alphaMap'].map(k=>m[k]?.uuid),...NODI.map(k=>id_(m[k])),m.userData.vena].join()},
    firmaG=g=>Object.keys(g.attributes).sort().map(k=>k+g.attributes[k].itemSize+g.attributes[k].normalized+g.attributes[k].array.constructor.name).join();
  S.updateMatrixWorld(true);
  const per=new Map(),togli=[],stanza=o=>{let r=null;for(let q=o;q;q=q.parent)if(q.userData.amb&&AMB[q.userData.amb])r=q.userData.amb;return r};
  const zone=new Map();Object.values(AMB).forEach(a=>a.ZONES.forEach(z=>z.objs.forEach(o=>o.traverse(m=>zone.set(m,String(z.n))))));
  const aggiungi=(a,gruppo,o,m,g)=>{const k=[a.id,gruppo,firmaM(m),firmaG(g),o.castShadow,o.receiveShadow,o.renderOrder].join('/');if(!per.has(k))per.set(k,{a,gruppo,m,o,l:[]});per.get(k).l.push(g)};
  const variante=(m,id,gruppo)=>{const q=m.clone();q.name=m.name;q.userData={...m.userData};if(m.lightsNode)q.lightsNode=m.lightsNode;if(q.transparent&&/^(wall|vault)$/.test(m.name))q.transparent=false;if(q.alphaTest>0&&q.transparent&&!q.opacityNode)q.transparent=false;
    if(ONDE[id]){if(gruppo==='edificio')sporca(q,id,1);else if(gruppo==='resta')sporca(q,id,1.5);else q.positionNode=gruppo==='via'?SPARISCE:NASCE}return q};
  S.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh)return;const id=stanza(o);if(!id)return;const a=AMB[id];
    for(let q=o;q&&q!==a.grp&&q!==S;q=q.parent)if(!q.visible)return void togli.push(o);if(/_LOD[1-9]/.test(o.name))return void togli.push(o);
    let mod=null,radice=o;for(let q=o;q&&q!==a.grp;q=q.parent)if(q.userData.modello){mod=q.userData.modello;radice=q}
    if(o.name?.startsWith('anteP5')||o.userData.cielo||o.userData.contesto||o.userData.terreno)return;
    const z=zone.get(o)||(o.userData.k==='smaltimento'?'s':''),ed=edificio(a,o,z,mod),W=a.grp.matrixWorld.clone().invert().multiply(o.matrixWorld);
    if(id==='esterno'&&(o.isInstancedMesh||Array.isArray(o.material)||o.renderOrder))return;
    if(o.isInstancedMesh){if(ed&&!ONDE[id])return;const q=variante([].concat(o.material)[0],id,ed?'edificio':'dopo');
      if(!ed){const g=o.geometry=o.geometry.clone(),A=new Float32Array(o.count*4),m=new T3.Matrix4();g.computeBoundingBox();
        for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);B.copy(g.boundingBox).applyMatrix4(m);const c=B.getCenter(v).clone();A.set([c.x,c.y,c.z],i*4);c.applyMatrix4(W);A[i*4+3]=quando(id,c.x,c.y,c.z,O)}
        g.setAttribute('nasce',new T3.InstancedBufferAttribute(A,4));o.frustumCulled=false}
      o.material=q;return}
    let g=o.geometry;const parti=o.userData.parti;g=g.clone();for(const k of Object.keys(g.attributes)){const x=g.attributes[k];if(x.isInterleavedBufferAttribute||x.normalized&&!(x.array instanceof Uint8Array&&!mod))g.setAttribute(k,semplice(x,x.count));else if(!(x.array instanceof Float32Array)&&!x.normalized)g.setAttribute(k,semplice(x,x.count))}
    if(!g.index)g.setIndex([...Array(g.attributes.position.count).keys()]);
    /* più materiali: un pezzo per materiale */
    const mats=[].concat(o.material),fette=mats.length>1?g.groups.map(q=>({m:mats[q.materialIndex],da:q.start,n:Math.min(q.count,g.index.count-q.start)})):[{m:mats[0],da:0,n:g.index.count}];g.clearGroups();
    g.applyMatrix4(W);togli.push(o);
    for(const f of fette){if(!f.m||f.m.visible===false||f.n<3)continue;
      const h=g.clone();h.setIndex(Array.from(g.index.array.slice(f.da,f.da+f.n)));if(W.determinant()<0){const I=h.index.array;for(let i=0;i<I.length;i+=3)[I[i],I[i+1]]=[I[i+1],I[i]]}
      if(ed){aggiungi(a,'edificio',o,f.m,taglia(h));continue}
      const A=h.attributes.position,PZ=parti&&fette.length===1?parti.map(([da,n])=>[da,n]):mod?[[0,h.index.count]]:isole(h),I=h.index.array,ti=h.attributes.tinta,dopo=[],resta=[],R=RESTA[id],w=new Float32Array(A.count*4);
      let C=null;if(mod){B.setFromObject(radice);C=B.getCenter(new T3.Vector3()).applyMatrix4(a.grp.matrixWorld.clone().invert())}
      for(const [da,n] of PZ){B.makeEmpty();for(let i=da;i<da+n;i++)B.expandByPoint(v.fromBufferAttribute(A,I[i]));const c=C||B.getCenter(new T3.Vector3()),d=B.getSize(new T3.Vector3());
        if(R&&R(z,c,d,ti?[0,1,2].map(e=>ti.array[I[da]*4+e]).join():'',parti?.length,n)){for(let i=da;i<da+n;i++)resta.push(I[i]);continue}
        const t=quando(id,c.x,B.min.y,c.z,O);for(let i=da;i<da+n;i++){w.set([c.x,c.y,c.z,t],I[i]*4);dopo.push(I[i])}}
      if(resta.length){const r=h.clone();r.setIndex(resta);aggiungi(a,'resta',o,f.m,taglia(r))}
      if(dopo.length){h.setIndex(dopo);h.setAttribute('nasce',new T3.BufferAttribute(w,4));aggiungi(a,'dopo',o,f.m,taglia(h))}}});
  togli.forEach(o=>o.removeFromParent());
  per.forEach(({a,gruppo,m,o,l})=>{const g=l.length>1?mergeGeometries(l):l[0];if(!g)return console.error('storia: non si fondono',a.id,gruppo,m.name);const me=new T3.Mesh(g,variante(m,a.id,gruppo));
    me.castShadow=o.castShadow;me.receiveShadow=o.receiveShadow;me.renderOrder=o.renderOrder;me.userData.gruppo=gruppo;me.frustumCulled=gruppo!=='dopo';me.name='storia_'+gruppo;a.grp.add(me);cose[a.id+' '+gruppo]=(cose[a.id+' '+gruppo]||0)+1});
  return per}
/* solo i vertici usati */
function taglia(g){const I=g.index.array,M=new Map(),J=new Uint32Array(I.length);for(let i=0;i<I.length;i++){let k=M.get(I[i]);if(k===undefined)M.set(I[i],k=M.size);J[i]=k}
  if(M.size===g.attributes.position.count)return g;const r=new T3.BufferGeometry();for(const k in g.attributes){const a=g.attributes[k],s=a.itemSize,A=new a.array.constructor(M.size*s);M.forEach((n,v)=>{for(let e=0;e<s;e++)A[n*s+e]=a.array[v*s+e]});r.setAttribute(k,new T3.BufferAttribute(A,s,a.normalized))}
  r.setIndex(new T3.BufferAttribute(J,1));return r}

/* foglie secche, calcinacci e fili di polvere a terra, più fitti lungo i muri: con il materiale dei pezzi della stanza, così prendono la sua luce */
const DETRITI={'zona-forni':[-3.4,3.35,-2.0,2.0,0,330],patio:[-2.2,1.3,-4.5,3.2,0,420],laboratorio:[-5.85,4.6,-2.4,2.4,0,330],deposito:[-3.9,5.4,4.3,4.95,0,60],studio:[-2.4,2.5,-1.7,2.2,0,200]};
function detriti(O){let s=5;const caso=()=>{s=(s*16807)%2147483647;return s/2147483647};
  for(const [id,[x0,x1,z0,z1,y,n]] of Object.entries(DETRITI)){const a=G.AMB[id];let base=null;a.grp.traverse(o=>{if(!base&&o.userData.gruppo==='dopo'&&o.material.name==='pezzi')base=o.material});a.grp.traverse(o=>{if(!base&&o.userData.gruppo==='dopo'&&o.geometry.attributes.tinta)base=o.material});
    if(!base){base=null;for(const b of Object.values(G.AMB))b.grp.traverse(o=>{if(b.id!=='laboratorio'&&!base&&o.material?.name==='pezzi'&&b.id==='giardino')base=o.material});if(!base)continue}
    const L=[],q=new T3.Object3D(),k=new T3.Color();for(let i=0;i<n;i++){let x=x0+caso()*(x1-x0),z=z0+caso()*(z1-z0);const r=caso();if(r<.6){const e=caso()*caso()*.55;if(caso()<.5*(z1-z0)/(x1-x0+z1-z0)*2)x=caso()<.5?x0+e:x1-e;else z=caso()<.5?z0+e:z1-e}
      const f=caso(),foglia=f<.62,l=foglia?.028+caso()*.045:.008+caso()*caso()*.05,g=foglia?new T3.PlaneGeometry(l,l*.55,3,1).rotateX(-Math.PI/2):new T3.DodecahedronGeometry(l,0);const A=g.attributes.position;
      if(foglia)for(let j=0;j<A.count;j++){const u=A.getX(j)/l*2;A.setZ(j,A.getZ(j)*(1-u*u*.85));A.setY(j,.35*l*u*u+.003)}else g.scale(1,.55,.8);
      const h=g.index?g:g;if(!h.index)h.setIndex([...Array(A.count).keys()]);if(foglia){const I=[...h.index.array];h.setIndex([...I,...I.map((_,j)=>I[j%3===0?j+1:j%3===1?j-1:j])])}
      q.position.set(x,y+(foglia?.004:l*.35),z);q.rotation.set((caso()-.5)*(foglia?.5:3),caso()*6.3,(caso()-.5)*(foglia?.5:3));q.updateMatrix();h.applyMatrix4(q.matrix);h.computeVertexNormals();if(foglia){const M=h.attributes.normal;for(let j=0;j<M.count;j++)M.setXYZ(j,0,1,0)}
      k.setHex(foglia?[0x7a5a34,0x8d6c40,0x5f4526,0x9a8150][i%4]:[0xb5aa98,0x8f8474,0xcfc6b6][i%3]);const m=A.count,b=v=>Math.round(v*255),T=new Uint8Array(m*4),D=new Uint8Array(m*4),R=new Uint8Array(m*4),w=new Float32Array(m*4),t=quando(id,x,y,z,O);
      for(let j=0;j<m;j++){T.set([b(Math.sqrt(k.r)),b(Math.sqrt(k.g)),b(Math.sqrt(k.b)),255],j*4);D.set([235,0,80,30],j*4);w.set([x,y,z,t],j*4)}
      h.setAttribute('tinta',new T3.BufferAttribute(T,4,true));h.setAttribute('dati',new T3.BufferAttribute(D,4,true));h.setAttribute('grana',new T3.BufferAttribute(R,4,true));h.setAttribute('nasce',new T3.BufferAttribute(w,4));L.push(h)}
    const m=base.clone();m.name='pezzi';if(base.lightsNode)m.lightsNode=base.lightsNode;m.positionNode=SPARISCE;const me=new T3.Mesh(mergeGeometries(L),m);me.receiveShadow=true;me.frustumCulled=false;me.userData.gruppo='via';a.grp.add(me)}}

/* ---------- regia ---------- */
let fermi=0,prima='',provaGenerale=false,TOT=0,ora=0,suona=false,ultimo=null,partita=false,DATI=null,scenaOra=-2,dopoOra=null,ombreA=0,tocco=0;
const inizio=i=>INTRO+i*DURATA,liscia=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
function onde(){const O={};G.S.updateMatrixWorld(true);ORDINE.forEach((id,i)=>{const s=AMBIENTI[id],g=G.AMB[id].grp,y=id==='giardino'?1.8:id==='deposito'?.6:0,p=g.localToWorld(new T3.Vector3(s.da[0],0,s.da[1])),v=PASSA/s.largo,t0=inizio(i)+VUOTO;
  ONDE[id].value.set(p.x,p.z,t0,v);O[id]={x:s.da[0],z:s.da[1],y,t0,v}});TOT=inizio(ORDINE.length)+CODA;return O}
const mondo=(id,p)=>{const v=new T3.Vector3(...p);return id?G.AMB[id].grp.localToWorld(v):v},va=new T3.Vector3();
function inquadra(){const i=ora<INTRO?-1:Math.min(ORDINE.length-1,Math.floor((ora-INTRO)/DURATA)),id=ORDINE[i],s=id?AMBIENTI[id]:INGRESSO,ta=id?inizio(i):0,len=id?DURATA+(i===ORDINE.length-1?CODA:0):INTRO,k=liscia((ora-ta)/len*.94+.03);
  if(i!==scenaOra){scenaOra=i;const V=new Set(['esterno',...(id?[id]:[]),...s.vede]);Object.values(G.AMB).forEach(a=>{a.grp.visible=V.has(a.id)});window.GIOCO.riquadro=s.quadro??1;ombreA=0;const t=id&&DATI.ambienti.find(a=>a.stanza===id);
    $('testo').querySelector('h2').textContent=t?t.nome:'';dopoOra=null;s.P=s.cam.map(p=>mondo(id,p));s.M=s.mira.map(p=>mondo(id,p));s.V=(s.stretta||s.mira).map(p=>mondo(id,p))}
  /* in verticale si vede meno di lato: la camera guarda più larga */
  cam.position.lerpVectors(s.P[0],s.P[1],k);{const M=innerWidth<innerHeight?s.V:s.M;ctl.target.lerpVectors(M[0],M[1],k)}cam.up.set(0,1,0);cam.lookAt(ctl.target);
  /* dissolvenza al nero tra una scena e l'altra */
  const bordo=Math.min(ora-ta,ta+len-ora);$('nero').style.opacity=ora>=TOT-.02||ora<=.02?0:Math.max(0,1-bordo/.42);
  const dopo=!!id&&ora>ta+VUOTO+PASSA*(id==='giardino'?.8:.68);if(dopo!==dopoOra){dopoOra=dopo;const t=id&&DATI.ambienti.find(a=>a.stanza===id);$('data').children[0].classList.toggle('via',dopo);$('data').children[1].classList.toggle('via',!dopo);$('testo').querySelector('p').textContent=t?(dopo?t.dopo:t.prima):''}
  /* le ombre del sole si rifanno mentre le cose arrivano: spesso all'aperto, di rado nelle sale chiuse */
  const mosso=id&&ora>ta+VUOTO-.1&&ora<ta+VUOTO+PASSA+MONTA+.6;if(ombreA<3||mosso&&ombreA%(id==='giardino'||id==='patio'?3:id==='zona-forni'?6:12)===0||!mosso&&ombreA%90===0&&suona)G.ombre();ombreA++;
  TEMPO.value=ora;
  [...$('tratti').children].forEach((q,j)=>{const a=j?inizio(j-1):0,b=j?a+DURATA+(j===ORDINE.length?CODA:0):INTRO;q.style.setProperty('--k',Math.max(0,Math.min(1,(ora-a)/(b-a)))*100+'%')})}
/* false: non c'è niente da disegnare (si sta caricando, o si aspetta «Inizia») */
function passo(t){if(!window.pronto||!partita&&!provaGenerale&&!window.__prova)return false;if(ultimo!=null&&suona){ora=Math.min(TOT,ora+Math.min(.1,(t-ultimo)/1000));if(ora>=TOT)ferma()}ultimo=t;
  /* fermi: dopo qualche fotogramma non si ridisegna più (batteria) */
  const chiave=ora+' '+innerWidth+' '+innerHeight;fermi=chiave===prima?fermi+1:0;prima=chiave;if(fermi>5)return false;
  if(document.activeElement!==$('tempo')||suona)$('tempo').value=ora/TOT*1000;inquadra();document.body.classList.toggle('quieta',suona&&t-tocco>2600)}
const ICONE={si:'<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>',no:'<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg>',capo:'<svg viewBox="0 0 24 24"><path d="M12 5V1L6 6l6 5V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z"/></svg>'};
let sveglio=null;
function ferma(){suona=false;bottone();sveglio?.then?.(w=>w?.release());sveglio=null}
function vai(){if(ora>=TOT-.05)ora=0;suona=true;ultimo=null;bottone();sveglio=navigator.wakeLock?.request('screen').catch(()=>null)}
function bottone(){const b=$('play');b.innerHTML=suona?ICONE.si:ora>=TOT-.05?ICONE.capo:ICONE.no;b.setAttribute('aria-label',suona?'Pausa':ora>=TOT-.05?'Da capo':'Avanti')}

async function avvia(api){G=api;cam=api.cam;ctl=api.ctl;cam.near=.05;cam.updateProjectionMatrix();DATI=await TESTI;
  ORDINE=DATI.ambienti.map(a=>a.stanza).filter(id=>AMBIENTI[id]);
  await tuttoArrivato();window.ora?.(+(Q.get('ora')||10));
  const O=onde();window.gruppi=smonta(O);if(Q.has('cuoci'))return;detriti(O);
  const [{default:sterpaglie},{g0}]=await Promise.all([import('./sterpaglie.js?v='+V),import('../prova/stanze/giardino_muri.js?v='+V)]),gia=G.AMB.giardino;let ln=null;gia.grp.traverse(o=>{ln??=o.material?.lightsNode});
  sterpaglie({S:gia.grp,A:gia.A,quando:(x,y,z)=>quando('giardino',x,y,z,O),SPARISCE,lightsNode:ln,telefono:G.telefono,g0});await tuttoArrivato();
  TEMPO.value=0}
/* i modelli e le foto arrivano quando possono: si smonta quando ci sono tutti */
let inViaggio=0;const LM=T3.DefaultLoadingManager;for(const [k,d] of [['itemStart',1],['itemEnd',-1]]){const f=LM[k];LM[k]=function(u){inViaggio+=d;return f.call(LM,u)}}
async function tuttoArrivato(){let zero=0;for(const t=performance.now();zero<4&&performance.now()-t<90000;){await new Promise(r=>setTimeout(r,60));zero=inViaggio>0||G.AT.CARICHI.modelli>0?0:zero+1}}

window.GIOCO={storia:true,luce,riquadro:1,avvia,passo,fov:(w,h)=>w<h?Math.min(88,62*Math.pow(h/w,.42)):w/h>1.9?50:58};
window.storia={vai,ferma,metti(t){ora=t;ultimo=null},get TOT(){return TOT},get ora(){return ora},inizio,DURATA,VUOTO,PASSA,pronta:()=>!!window.pronto};
TESTI.then(d=>{document.title=d.titolo;$('invito').querySelector('h1').textContent=d.titolo;$('data').children[0].textContent=d.prima;$('data').children[1].textContent=d.dopo;$('nota').textContent=d.nota;
  $('tratti').innerHTML='<i style="flex:'+INTRO+'"></i>'+d.ambienti.map((_,i)=>`<i style="flex:${DURATA+(i===d.ambienti.length-1?CODA:0)}"></i>`).join('')});
const linea=$('tempo');linea.addEventListener('input',()=>{ferma();ora=linea.value/1000*TOT;tocco=performance.now();bottone()});
$('play').onclick=()=>suona?ferma():vai();let nascosti=false;addEventListener('pointerdown',()=>{nascosti=document.body.classList.contains('quieta');tocco=performance.now()},true);addEventListener('pointermove',()=>{tocco=performance.now()},true);
$('stage').addEventListener('click',()=>{if(partita&&suona&&!nascosti)ferma()/* il primo tocco fa solo ricomparire i comandi */});
addEventListener('keydown',e=>{if(!partita||e.target.closest?.('button,a'))return;if(e.code==='Space'){e.preventDefault();suona?ferma():vai()}
  if(e.target!==linea&&(e.code==='ArrowRight'||e.code==='ArrowLeft')){const i=Math.floor((ora-INTRO)/DURATA)+(e.code==='ArrowRight'?1:-1);ora=i<0?0:Math.min(TOT-.1,inizio(Math.min(ORDINE.length-1,i)));tocco=performance.now()}});
bottone();
await import('../nuova/motore.js?v='+V);
const attesa=setInterval(async()=>{if(!window.pronto||!DATI)return;clearInterval(attesa);if(window.__prova)return void $('invito').remove();
  /* prova generale, coperta dall'invito: ogni scena si disegna una volta vuota e una piena, così dopo non si carica più niente */
  provaGenerale=true;const giro=()=>new Promise(r=>requestAnimationFrame(r)),N=ORDINE.length;for(let i=-1;i<N;i++){$('dice').textContent='Preparo gli ambienti… '+Math.round((i+1)/(N+1)*100)+'%';for(const k of i<0?[1]:[1,VUOTO+PASSA*.6,DURATA-1]){ora=i<0?k:inizio(i)+k;await giro();await giro()}}
  ora=0;await giro();await giro();provaGenerale=false;$('dice').textContent=DATI.invito;const b=document.createElement('button');b.type='button';b.textContent='Inizia';b.onclick=()=>{$('invito').remove();partita=true;ora=0;vai()};$('invito').append(b);b.focus()},300);
