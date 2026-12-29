/* ===== DALLE STANZE AGLI OGGETTI (giri 188–191): smonta i pezzi della mappa, riconosce gli oggetti e li fonde per materiale, con il movimento scritto nei vertici.
   Lo usano la pagina «prima e dopo» (storia/storia.js) e la vista esplosa (esplosa/esplosa.js). Attributi: 'nasce' (centro dell'oggetto, istante), 'aria' (spostamento / VASTO, numero libero) ===== */
import * as T3 from 'three/webgpu';
import * as TSL from 'three/tsl';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const na=TSL.attribute('nasce','vec4'),ar=TSL.attribute('aria','vec4'),VASTO=16;
/* i modelli e le foto arrivano quando possono: si smonta quando ci sono tutti. Va importato prima del motore */
let inViaggio=0;const LM=T3.DefaultLoadingManager;for(const [k,d] of [['itemStart',1],['itemEnd',-1]]){const f=LM[k];LM[k]=function(u){inViaggio+=d;return f.call(LM,u)}}
export async function tuttoArrivato(AT){let zero=0;for(const t=performance.now();zero<4&&performance.now()-t<90000;){await new Promise(r=>setTimeout(r,60));zero=inViaggio>0||AT.CARICHI.modelli>0?0:zero+1}}

/* ---------- che cosa c'era già, che cosa è edificio ---------- */
const COLORI=(...c)=>c.map(h=>{const k=new T3.Color(h);return[k.r,k.g,k.b].map(x=>Math.round(Math.sqrt(x)*255)).join()});
const SCAFFALE=new Set(COLORI(0xb9bdb8,0x4e504e,0x9a8264));   /* angolari, asole e ripiani degli scaffali dei pezzi (ZINCO, ASOLA, PIANO in forni_scaffali.js) */
/* c: centro del pezzo, d: misure, t: colore del pezzo. Francesco: «il forno blu, la cabina a spruzzo senza compressore, i 4 scaffali vuoti, la spianatrice, uno scaffale in laboratorio» */
export const RESTA={
  'zona-forni':(z,c,d,t,m,n)=>z==='3'?c.x>-.02&&!(c.y<.52&&d.y<.5&&d.x<.5&&c.y>.02&&d.y>.005&&Math.max(d.x,d.y,d.z)<.6)
    :z==='4'?c.x<-.38&&c.x>-1.62&&!(n>2500&&c.y<1.5)/* il tubo a spirale del compressore */&&!(c.y>1.84&&c.x<-1.12)&&!(c.x<-1.25&&c.y<.4&&Math.max(d.x,d.y,d.z)<.35)&&!(c.y>.885&&c.y<1.35&&Math.max(d.x,d.y,d.z)<.42&&c.x>-1.4&&c.x<-.47&&c.z>-1.15&&c.z<-.52)
    :z==='8'&&SCAFFALE.has(t),
  laboratorio:(z,c,d,t,m)=>z==='9'||z==='8'&&m===52};
const EDIFICIO=/^#?(wall|vault|floor)$/,PATIO=new Set([0x2a2826,0x0e0d0c,0xc4b8a2,0xb8ae9c,0xf6dcb4,0x4a2c1e,0x7a3e1c,0x2c2824,0x2e3438,0x3a4248,0x26231f,0x1c1a18,0x3a3632]);
function edificio(a,o,zona,mod){const u=o.userData,m=[].concat(o.material)[0],img=(m.map?.image?.src||'').split('/').pop(),h=m.color?.getHex();
  let inf=false,nome='';for(let q=o;q&&q!==a.grp;q=q.parent){if(q.userData.infisso)inf=true;if(q.name)nome+=q.name+' '}
  if(u.k==='striscione')return false;   /* appeso dopo, anche se sparisce con il muro (giro 200) */
  if(a.id==='esterno'||inf||u.k==='window'||u.k==='finestra'||u.k==='quadro'||/anteP5|pavimento_|raccordo/.test(nome))return true;
  if(/faretti/.test(nome)||mod&&!/weed/.test(mod)||zona)return false;if(mod)return true;
  const g=o.geometry;g.boundingBox||g.computeBoundingBox();const d=g.boundingBox.getSize(new T3.Vector3());
  if(a.id==='giardino')return true;
  if(a.id==='patio')return /tufo|lastre|muro_|nicchia|pavimento/.test(img)||PATIO.has(h)&&!o.isInstancedMesh||o.isInstancedMesh&&h===0x2a2826;
  if(a.id==='studio'&&m.name==='pezzi'&&g.boundingBox.min.y>2.9)return true;   /* cornici della volta */
  if(m.name==='pezzi')return d.y<.13&&Math.max(d.x,d.z)>3||a.id==='deposito'&&(g.boundingBox.min.y>2.5&&d.x>1&&d.z<.1||g.boundingBox.min.y>3.3);   /* battiscopa, cornici, telaio di P5, infisso della finestrella */
  if(a.id==='laboratorio')return EDIFICIO.test(m.name);
  if(a.id==='deposito')return !/dettagli/.test(img)&&h!==0xfff3c4&&h!==0xc3cacd&&!(d.x<1&&d.y<.75&&g.boundingBox.min.z>7.2&&d.z<.6&&h===0xffffff);
  if(a.id==='studio')return /tufo/.test(img)||[0x1a1c22,0xefe7d6,0xbcae8c,0x33414c].includes(h)||/^pav|piastrelle/.test(m.name);
  if(a.id==='zona-forni')return h!==0xf2f0ea&&h!==0xfff6e8;
  return true}

const semplice=(a,n)=>{const A=new Float32Array(n*a.itemSize);for(let i=0;i<n;i++)for(let e=0;e<a.itemSize;e++)A[i*a.itemSize+e]=a.getComponent(i,e);return new T3.BufferAttribute(A,a.itemSize)};
/* pezzi di una geometria senza elenco: i gruppi di triangoli che si toccano */
function isole(g){const A=g.attributes.position,n=A.count,I=g.index.array,H=new Map(),pd=new Int32Array(n),cima=i=>{while(pd[i]!==i)i=pd[i]=pd[pd[i]];return i};
  for(let i=0;i<n;i++){const k=Math.round(A.getX(i)*2e3)+','+Math.round(A.getY(i)*2e3)+','+Math.round(A.getZ(i)*2e3);pd[i]=H.get(k)??(H.set(k,i),i)}
  for(let t=0;t<I.length;t+=3){const a=cima(I[t]);pd[cima(I[t+1])]=a;pd[cima(I[t+2])]=a}
  const R=new Map(),N=[];for(let t=0;t<I.length;t+=3){const c=cima(I[t]);if(!R.has(c))R.set(c,[]);R.get(c).push(I[t],I[t+1],I[t+2])}
  const P=[];for(const l of R.values()){P.push([N.length,l.length]);for(const x of l)N.push(x)}g.setIndex(N);return P}
/* nel giardino palco e sedute sono pile di assi: restano interi */
const INSIEME=Object.assign((a,b)=>a.z===b.z&&(a.z==='2'||a.z==='3'),{lungo:5.2});
export const sorte=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)};
/* da pezzi a oggetti: tavola e gambe insieme, il vaso appoggiato sopra no. Un pezzo: riquadro b [x0,y0,z0,x1,y1,z1] e chiave (gruppo dichiarato dalla stanza, o modello) */
export function raggruppa(L,insieme=()=>false){const n=L.length,pd=L.map((_,i)=>i),B=L.map(p=>[...p.b]),cima=i=>{while(pd[i]!==i)i=pd[i]=pd[pd[i]];return i},LUNGO=insieme.lungo||2.7,
    unisci=(i,j,forza)=>{i=cima(i);j=cima(j);if(i===j)return;const a=B[i],b=B[j],c=[0,1,2].map(k=>Math.min(a[k],b[k])).concat([3,4,5].map(k=>Math.max(a[k],b[k])));if(!forza&&Math.max(c[3]-c[0],c[4]-c[1],c[5]-c[2])>LUNGO)return;pd[j]=i;B[i]=c};
  const chi=new Map();L.forEach((p,i)=>{if(p.chiave){if(chi.has(p.chiave))unisci(chi.get(p.chiave),i,true);else chi.set(p.chiave,i)}});
  const S=L.map((_,i)=>i).sort((i,j)=>L[i].b[0]-L[j].b[0]);let vivi=[];
  for(const i of S){const a=L[i].b;vivi=vivi.filter(j=>L[j].b[3]>a[0]-.004);if(!L[i].solo)for(const j of vivi){const b=L[j].b;if(L[j].solo||L[i].chiave&&L[j].chiave)continue;
      const oz=Math.min(a[5],b[5])-Math.max(a[2],b[2]),oy=Math.min(a[4],b[4])-Math.max(a[1],b[1]),ox=Math.min(a[3],b[3])-Math.max(a[0],b[0]);if(oz<-.004||oy<-.004||ox<-.004)continue;
      const [su,giu]=a[1]>b[1]?[a,b]:[b,a],piccolo=q=>Math.max(q[3]-q[0],q[4]-q[1],q[5]-q[2])<.035,fino=q=>Math.min(q[3]-q[0],q[4]-q[1],q[5]-q[2])<.007;
      if(oy<.008&&su[1]>giu[4]-.008){if(Math.min(giu[3]-giu[0],giu[5]-giu[2])<.12&&giu[4]-giu[1]>.2||piccolo(su)||piccolo(giu)||fino(su)||insieme(L[i],L[j]))unisci(i,j);continue}
      if(Math.min(ox,oy,oz)>.003||fino(a)||fino(b)||piccolo(a)||piccolo(b))unisci(i,j)}vivi.push(i)}
  const R=new Map();L.forEach((p,i)=>{const k=cima(i);if(!R.has(k))R.set(k,{b:B[k],pezzi:[]});R.get(k).pezzi.push(p)});return[...R.values()]}
/* sale: gli ambienti da smontare; resta: che cosa resta fermo (RESTA o niente); veste(materiale, stanza, gruppo): cambia il materiale di un gruppo;
   solo: le altre stanze non si toccano; disponi(stanza, oggetti): dà a ogni oggetto c (centro), aria (spostamento / VASTO, più un numero libero) e t */
export function smonta({AMB,S},{sale,solo=false,resta:RESTANO={},veste,disponi}){const LIBERI={},B=new T3.Box3(),v=new T3.Vector3(),nid=new Map(),id_=x=>x?(nid.has(x)||nid.set(x,nid.size+1),nid.get(x)):0,cose=window.cose={};
  const NODI=['colorNode','normalNode','roughnessNode','metalnessNode','aoNode','emissiveNode','positionNode','opacityNode','mrtNode','alphaTestNode','lightsNode','castShadowPositionNode'],
    firmaM=m=>{const velo=m.transparent&&!((m.userData.op0??1)===1&&m.opacity>.97);if(velo||m.emissiveMap||m.emissive?.getHex()&&!m.emissiveNode)return m.uuid;
      return[m.type,m.transparent,m.color?.getHex(),m.emissive?.getHex(),m.emissiveIntensity,m.roughness,m.metalness,m.side,m.alphaTest,m.vertexColors,m.flatShading,m.normalScale?.x,m.normalScale?.y,m.bumpScale,m.envMapIntensity,...['map','normalMap','roughnessMap','metalnessMap','aoMap','bumpMap','alphaMap'].map(k=>m[k]?.uuid),...NODI.map(k=>id_(m[k])),m.userData.vena].join()},
    firmaG=g=>Object.keys(g.attributes).sort().map(k=>k+g.attributes[k].itemSize+g.attributes[k].normalized+g.attributes[k].array.constructor.name).join();
  S.updateMatrixWorld(true);
  const per=new Map(),tardi=[],togli=[],stanza=o=>{let r=null;for(let q=o;q;q=q.parent)if(q.userData.amb&&AMB[q.userData.amb])r=q.userData.amb;return r};
  const zone=new Map();Object.values(AMB).forEach(a=>a.ZONES.forEach(z=>z.objs.forEach(o=>o.traverse(m=>zone.set(m,String(z.n))))));
  /* dove: i muri in comune tra due stanze (facciata alta del patio, arco) stanno fuori dal gruppo della stanza e si vedono sempre, anche se la stanza è spenta;
     fuori: vetri e infissi visti solo dal vicolo, che il calcolo della luce salta (soloFuori, giro 167) */
  const aggiungi=(a,gruppo,o,m,g)=>{let comune=true,fuori=false;for(let q=o;q;q=q.parent){if(q===a.grp)comune=false;if(q.userData.soloFuori)fuori=true}const k=[a.id,gruppo,comune,fuori,firmaM(m),firmaG(g),o.castShadow,o.receiveShadow,o.renderOrder].join('/');if(!per.has(k))per.set(k,{a,gruppo,m,o,comune,fuori,l:[]});per.get(k).l.push(g)};
  const variante=(m,id,gruppo)=>{const q=m.clone();q.name=m.name;q.userData={...m.userData};if(m.lightsNode)q.lightsNode=m.lightsNode;if(q.transparent&&/^(wall|vault)$/.test(m.name))q.transparent=false;if(q.alphaTest>0&&q.transparent&&!q.opacityNode)q.transparent=false;
    if(sale.has(id))veste(q,id,gruppo);return q};
  S.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh)return;const id=stanza(o);if(!id||solo&&!sale.has(id))return;const a=AMB[id];
    for(let q=o;q&&q!==a.grp&&q!==S;q=q.parent)if(!q.visible)return void togli.push(o);if(/_LOD[1-9]/.test(o.name))return void togli.push(o);
    let mod=null,radice=o;for(let q=o;q&&q!==a.grp;q=q.parent)if(q.userData.modello){mod=q.userData.modello;radice=q}
    if(o.name?.startsWith('anteP5')||o.userData.cielo||o.userData.contesto||o.userData.terreno)return;
    let nome=mod;for(let q=o;q&&q!==a.grp&&!nome;q=q.parent)if(q.name==='faretti')nome='faretti';
    const z=zone.get(o)||(o.userData.k==='smaltimento'?'s':''),ed=edificio(a,o,z,mod),W=a.grp.matrixWorld.clone().invert().multiply(o.matrixWorld);
    if(id==='esterno'&&(o.isInstancedMesh||Array.isArray(o.material)||o.renderOrder))return;
    if(o.isInstancedMesh){if(ed&&!sale.has(id))return;const q=variante([].concat(o.material)[0],id,ed?'edificio':'dopo');
      if(!ed){const g=o.geometry=o.geometry.clone(),A=new Float32Array(o.count*4),Q4=new Int16Array(o.count*4),m=new T3.Matrix4();g.computeBoundingBox();o.computeBoundingBox();
        /* le foglie di una pianta sono un oggetto solo: copie fitte in poco spazio */
        const D=o.boundingBox.getSize(new T3.Vector3()),C=o.boundingBox.getCenter(new T3.Vector3()),pianta=o.count>12&&Math.max(D.x,D.y,D.z)<1.3?'f'+id+[C.x,C.y,C.z].map(x=>Math.round(x/.6)):'';
        for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);B.copy(g.boundingBox).applyMatrix4(m);const c=B.getCenter(v).clone();A.set([c.x,c.y,c.z],i*4);B.applyMatrix4(W);(LIBERI[id]??=[]).push({b:[...B.min.toArray(),...B.max.toArray()],solo:true,copia:i,A,H:Q4,z,k:o.userData.k,mod:nome,chiave:pianta})}
        g.setAttribute('nasce',new T3.InstancedBufferAttribute(A,4));g.setAttribute('aria',new T3.InstancedBufferAttribute(Q4,4,true));o.frustumCulled=false}
      o.material=q;return}
    let g=o.geometry;const parti=o.userData.parti;g=g.clone();for(const k of Object.keys(g.attributes)){const x=g.attributes[k];if(x.isInterleavedBufferAttribute||x.normalized&&!(x.array instanceof Uint8Array&&!mod))g.setAttribute(k,semplice(x,x.count));else if(!(x.array instanceof Float32Array)&&!x.normalized)g.setAttribute(k,semplice(x,x.count))}
    if(!g.index)g.setIndex([...Array(g.attributes.position.count).keys()]);
    /* più materiali: un pezzo per materiale */
    const mats=[].concat(o.material),fette=mats.length>1?g.groups.map(q=>({m:mats[q.materialIndex],da:q.start,n:Math.min(q.count,g.index.count-q.start)})):[{m:mats[0],da:0,n:g.index.count}];g.clearGroups();
    g.applyMatrix4(W);togli.push(o);
    for(const f of fette){if(!f.m||f.m.visible===false||f.n<3)continue;
      const h=g.clone();h.setIndex(Array.from(g.index.array.slice(f.da,f.da+f.n)));if(W.determinant()<0){const I=h.index.array;for(let i=0;i<I.length;i+=3)[I[i],I[i+1]]=[I[i+1],I[i]]}
      if(ed){aggiungi(a,'edificio',o,f.m,taglia(h));continue}
      const A=h.attributes.position,PZ=parti&&fette.length===1?parti.map(([da,n,tipo,,gr])=>[da,n,gr,tipo]):mod?[[0,h.index.count]]:isole(h),I=h.index.array,ti=h.attributes.tinta,dopo=[],resta=[],R=RESTANO[id],w=new Float32Array(A.count*4),e=new Int16Array(A.count*4);
      /* un mobile fatto di una mesh sola senza elenco dei pezzi (i tavoli del Laboratorio) è un oggetto; etichette e plastiche no */
      g.computeBoundingBox();const D=g.boundingBox.getSize(new T3.Vector3()),intero=!parti&&Math.max(D.x,D.y,D.z)<2.4&&!/dettagli/.test(f.m.map?.image?.src||'')&&f.m.color?.getHex()!==0xc3cacd&&!/disegni|smalto|vetro/.test(f.m.name);
      for(const [da,n,gr,tipo] of PZ){B.makeEmpty();for(let i=da;i<da+n;i++)B.expandByPoint(v.fromBufferAttribute(A,I[i]));const c=B.getCenter(new T3.Vector3()),d=B.getSize(new T3.Vector3());
        if(R&&R(z,c,d,ti?[0,1,2].map(e=>ti.array[I[da]*4+e]).join():'',parti?.length,n)){for(let i=da;i<da+n;i++)resta.push(I[i]);continue}
        const VV=new Set();for(let i=da;i<da+n;i++){VV.add(I[i]);dopo.push(I[i])}(LIBERI[id]??=[]).push({b:[...B.min.toArray(),...B.max.toArray()],chiave:mod?'m'+radice.id:gr?o.id+' '+gr:intero?'k'+o.id:'',V:[...VV],A:w,H:e,z,k:o.userData.k,mod:nome,tondo:tipo===1,n,mesh:o.name||o.parent?.name||'',tinta:ti?[0,1,2].map(e=>ti.array[I[da]*4+e]>>4).join():f.m.color?.getHexString()})}
      if(resta.length){const r=h.clone();r.setIndex(resta);aggiungi(a,'resta',o,f.m,taglia(r))}
      if(dopo.length){h.setIndex(dopo);h.setAttribute('nasce',new T3.BufferAttribute(w,4));h.setAttribute('aria',new T3.BufferAttribute(e,4,true));tardi.push([a,o,f.m,h])}}});
  /* oggetti, posti in aria e istanti: scritti in ogni vertice */
  for(const [id,L] of Object.entries(LIBERI)){const OG=raggruppa(L,id==='giardino'?INSIEME:undefined);disponi(id,OG);cose[id+' oggetti']=OG.length;
    for(const g of OG){const q=g.aria.map(x=>Math.round(x*32767));for(const p of g.pezzi){if(p.solo){p.A[p.copia*4+3]=g.t;p.H.set(q,p.copia*4)}else for(const v of p.V){p.A.set([...g.c,g.t],v*4);p.H.set(q,v*4)}}}}
  tardi.forEach(([a,o,m,h])=>aggiungi(a,'dopo',o,m,taglia(h)));
  togli.forEach(o=>o.removeFromParent());
  per.forEach(({a,gruppo,m,o,comune,fuori,l})=>{const g=l.length>1?mergeGeometries(l):l[0];if(!g)return console.error('storia: non si fondono',a.id,gruppo,m.name);const me=new T3.Mesh(g,variante(m,a.id,gruppo));
    me.castShadow=o.castShadow;me.receiveShadow=o.receiveShadow;me.renderOrder=o.renderOrder;me.userData.gruppo=gruppo;me.frustumCulled=gruppo!=='dopo';me.name='storia_'+gruppo;a.grp.add(me);if(fuori)me.userData.soloFuori=true;if(comune&&gruppo==='edificio'){me.userData.amb=a.id;S.attach(me)}cose[a.id+' '+gruppo]=(cose[a.id+' '+gruppo]||0)+1});
  return per}
/* solo i vertici usati */
function taglia(g){const I=g.index.array,M=new Map(),J=new Uint32Array(I.length);for(let i=0;i<I.length;i++){let k=M.get(I[i]);if(k===undefined)M.set(I[i],k=M.size);J[i]=k}
  if(M.size===g.attributes.position.count)return g;const r=new T3.BufferGeometry();for(const k in g.attributes){const a=g.attributes[k],s=a.itemSize,A=new a.array.constructor(M.size*s);M.forEach((n,v)=>{for(let e=0;e<s;e++)A[n*s+e]=a.array[v*s+e]});r.setAttribute(k,new T3.BufferAttribute(A,s,a.normalized))}
  r.setIndex(new T3.BufferAttribute(J,1));return r}

