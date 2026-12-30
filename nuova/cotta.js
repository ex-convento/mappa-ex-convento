/* ===== MAPPA LEGGERA (giro 201) =====
   La stessa mappa 3D, con luce, ombre e materiali già calcolati e dipinti sui pezzi: li prepara tools/cottura e stanno in cotta/. Serve ai computer vecchi: calcolare la luce a ogni
   movimento era l'80% del lavoro, e costruire le stanze il resto dell'attesa. Il motore (motore.js) è lo stesso: qui si leggono i pezzi pronti e si rimettono al loro posto, muri che
   sfumano, oggetti da toccare, zone e ripiani compresi.
   Ogni stanza: cotta/<id>.json (chi è chi), <id>.bin (forme) e una pagina di immagini per ogni luce (<id>-<luce>-<n>.ktx2) */
import * as THREE from 'three/webgpu';
import * as T from 'three/tsl';
import {KTX2Loader} from 'three/addons/loaders/KTX2Loader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
const DIR='../cotta/',vv='?v='+VERSIONE_COTTA,json=u=>fetch(u).then(r=>{if(!r.ok)throw Error(u);return r.json()});
/* senza scheda grafica (accelerazione spenta in Chrome, driver mancante) disegna il processore: niente bordi lisciati */
export const SENZA_SCHEDA=(()=>{try{const g=document.createElement('canvas').getContext('webgl2'),e=g.getExtension('WEBGL_debug_renderer_info'),n=g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER);g.getExtension('WEBGL_lose_context')?.loseContext();return/swiftshader|basic render|llvmpipe|software/i.test(n)}catch{return false}})();
const INDICE=json(DIR+'indice.json'+vv),STANZE=new Map();let L=null,FASE='giorno';
/* le parti dei moduli delle stanze che servono al motore (viste, lati, etichette): senza i moduli, che costruiscono le forme */
export const descrizioni=async ids=>{const I=await INDICE;return ids.map(id=>I.descrizioni[id]?{default:I.descrizioni[id]}:null)};
const luceDi=(s)=>s.luci.includes(FASE)?FASE:/notte|alba|tramonto/.test(FASE)?'notte':'giorno';
const pagina=(s,n,luce)=>fetch(`${DIR}${s.id}-${luce}-${n}.ktx2${vv}`).then(r=>{if(!r.ok)throw Error(r.url);return r.arrayBuffer()}).then(b=>new Promise((ok,no)=>L.parse(b,ok,no)));
/* le pagine di una stanza diventano gli strati di un'immagine sola: così un muro che sta su tre pagine si disegna una volta e non tre */
const impila=P=>{const a=P[0],m=a.mipmaps.map((q,k)=>{const n=q.data.length,d=new Uint8Array(n*P.length);P.forEach((p,i)=>d.set(p.mipmaps[k].data,i*n));return{data:d,width:q.width,height:q.height}}),t=new THREE.CompressedArrayTexture(m,a.image.width,a.image.height,P.length,a.format,a.type);
  t.colorSpace=THREE.NoColorSpace;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=false;t.anisotropy=SENZA_SCHEDA?1:4;t.needsUpdate=true;return t};
async function vesti(s){const luce=luceDi(s);if(s.luce===luce)return;s.luce=luce;const T=await Promise.all([s.pagine,s.alfa].map(async g=>g.length?impila(await Promise.all(g.map(n=>pagina(s,n,luce)))):null));
  if(s.luce!==luce){T.forEach(t=>t?.dispose());return}
  T.forEach((t,k)=>{if(!t)return;const v=s.nodi[k].value;s.nodi[k].value=t;if(v!==VUOTA)v.dispose()})}
/* il cielo e la luce seguono l'ora: ogni immagine è fatta con una luce, si prende la più vicina */
export async function luce(alt,mattina){FASE=alt<-6?'notte':alt<4?(mattina?'alba':'tramonto'):alt<18?(mattina?'mattina':'pomeriggio'):'giorno';cieloOra?.();await Promise.all([...STANZE.values()].map(s=>vesti(s).catch(e=>console.error(s.id,e))))}
let cieloOra=null;
export async function costruisci(a,{S,R,INTERO,AMB,RIPIANI,INSIEME,pick,zoneData,lati,mira}){const I=await INDICE;MIRA??=T.uniform(new THREE.Vector3()).setGroup(T.renderGroup).onRenderUpdate((_,u)=>u.value.copy(mira));
  if(!L){L=new KTX2Loader().setTranscoderPath('https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/libs/basis/').detectSupport(R);
    /* sui computer il formato più leggero (BC1/BC3: mezzo byte a punto) invece del BC7, che three.js sceglierebbe e pesa il doppio */
    if(L.workerConfig.dxtSupported)Object.assign(L.workerConfig,{bptcSupported:false,astcSupported:false,etc2Supported:false,etc1Supported:false});const F=new URLSearchParams(location.search).get('formato');if(F==='rgba')Object.assign(L.workerConfig,{dxtSupported:false,bptcSupported:false,astcSupported:false,etc2Supported:false,etc1Supported:false,pvrtcSupported:false});
    const c=S.children.find(o=>o.userData.cielo);if(c){const suo=new THREE.Color();cieloOra=()=>{c.material=c.userData.mio??=new THREE.MeshBasicMaterial({side:THREE.BackSide,fog:false,toneMapped:false});c.material.color.copy(suo.setHex(parseInt(I.cielo[FASE].slice(1),16),THREE.LinearSRGBColorSpace))};cieloOra()}
    S.children.forEach(o=>{if(o.isMesh&&!o.userData.cielo)o.visible=false})}   /* il terreno del motore è tra i pezzi dell'esterno */
  const d=I.descrizioni[a.id];a.LATI=lati(d.lati);if(a.id==='giardino')a.def.suolo=x=>Math.max(1.8,2.62+.096*(x+5.5));   /* come g0 in prova/stanze/giardino_muri.js */
  const [J,B]=await Promise.all([json(`${DIR}${a.id}.json${vv}`),fetch(`${DIR}${a.id}.bin${vv}`).then(r=>r.arrayBuffer()),MeshoptDecoder.ready]),s={id:a.id,luci:J.luci,pagine:J.pagine,alfa:J.alfa,luce:''},strato=T.attribute('strato','float');s.nodi=[0,1].map(()=>T.texture(VUOTA,T.uv()).depth(T.int(strato.add(.5))).bias(T.float(-.8)));
  const b=new Uint8Array(B),comuni=new Map(),inv=a.grp.matrixWorld.clone().invert(),pezzi=J.pezzi.map(p=>{
    const P=new Uint8Array(p.nv*p.pv),X=new Uint8Array(p.nv*4),N=new Uint8Array(p.ni*p.bi);
    MeshoptDecoder.decodeVertexBuffer(P,p.nv,p.pv,b.subarray(p.p[0],p.p[0]+p.p[1]));MeshoptDecoder.decodeVertexBuffer(X,p.nv,4,b.subarray(p.x[0],p.x[0]+p.x[1]));MeshoptDecoder.decodeIndexBuffer(N,p.ni,p.bi,b.subarray(p.i[0],p.i[0]+p.i[1]));
    const F=new Float32Array(p.nv*3),sv=new Float32Array(p.nv),q=p.pv===16?new Float32Array(P.buffer):new Uint16Array(P.buffer),o=p.o||[0,0,0],sc=p.pv===16?1:p.s;for(let i=0;i<p.nv;i++){for(let c=0;c<3;c++)F[i*3+c]=o[c]+q[i*4+c]*sc;sv[i]=q[i*4+3]}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(F,3));g.setAttribute('strato',new THREE.BufferAttribute(sv,1));g.setAttribute('uv',new THREE.BufferAttribute(new Uint16Array(X.buffer),2,true));g.setIndex(new THREE.BufferAttribute(p.bi===2?new Uint16Array(N.buffer):new Uint32Array(N.buffer),1));
    if(p.casella){const me=new THREE.Mesh(g,CASELLA);me.applyMatrix4(inv);a.grp.add(me);if(p.ud)Object.assign(me.userData,p.ud);return me}
    if(p.f){const Z=new Uint8Array(p.nv*16);MeshoptDecoder.decodeVertexBuffer(Z,p.nv,16,b.subarray(p.f[0],p.f[0]+p.f[1]));g.setAttribute('piede',new THREE.BufferAttribute(new Float32Array(Z.buffer),4))}
    g.userData.lod=p.lod;g.setDrawRange(0,p.lod[0][1]);g.computeBoundingSphere();if(p.lod.length>1)LONTANI.push(g);
    const mio=p.sfuma||p.tocca||p.vetro,k=(p.foglia?'f':'')+(p.via??''),nuovo=()=>{const m=new THREE.MeshBasicNodeMaterial({side:p.una?THREE.FrontSide:THREE.DoubleSide,transparent:!!p.vetro,alphaTest:p.foglia?.16:0,fog:false,toneMapped:false});m.colorNode=s.nodi[p.foglia||p.vetro?1:0];m.forceSinglePass=!!(p.foglia||p.vetro);/* muri e tetti che svaniscono: prima le facce dietro e poi quelle davanti, come nella mappa vera; insieme, metà tetto diventava nera (giro 203) */m.userData={cotto:true,op0:1,vetro:!!p.vetro};
        if(p.via!==undefined)abbassa(m,p.via);if(p.vetro)m.depthWrite=false;return m},m=mio?nuovo():comuni.get(k)||comuni.set(k,nuovo()).get(k);
    const me=new THREE.Mesh(g,m);me.name=p.nome||'';if(p.ud)Object.assign(me.userData,p.ud);
    if(p.intero){INTERO.add(me);me.userData.amb=a.id}else{me.applyMatrix4(inv);a.grp.add(me)}
    return me});
  const l=x=>x.map(i=>pezzi[i]);
  J.muri.forEach(w=>{const {pz,c,es,...r}=w;l(pz).forEach(me=>a.walls.push({...r,me,c:new THREE.Vector3(...c),...(es&&{es:es.map(p=>new THREE.Vector3(...p))})}))});
  a.volte.push(...l(J.volte));a.sospesi.push(...l(J.sospesi));
  /* pezzi sui lati di altre stanze: si agganciano quando ci sono tutte e due */
  DA_LEGARE.push(...J.lati.map(([st,id,p])=>[st,id,l(p)]));for(let i=DA_LEGARE.length;i--;){const [st,id,p]=DA_LEGARE[i],lt=AMB[st]?.LATI?.find(x=>x.id===id);if(lt){lt.objs.push(...p);DA_LEGARE.splice(i,1)}}
  J.zone.forEach(([st,n,p])=>zoneData(AMB[st],n).objs.push(...l(p)));
  J.ripiani.forEach(r=>{const t=((AMB[r.amb].CT.scaffali||{})[r.modulo]||[])[r.i]||{};zoneData(AMB[r.amb],r.zona).slots=true;const sl={amb:r.amb,vuoto:!t.titolo&&!t.descrizione,zona:r.zona,modulo:r.modulo,i:r.i,title:t.titolo||'Ripiano '+(r.i+1),desc:t.descrizione||'',meshes:l(r.pz)};
    RIPIANI.push(sl);l(r.caselle).forEach(o=>{o.userData.slot=sl})});
  J.insiemi.forEach(p=>{const L=l(p);L.forEach(o=>{pick.push(o);INSIEME.set(o,L)})});J.tocchi.forEach(p=>pick.push(...l(p)));
  STANZE.set(a.id,s);await vesti(s)}
/* case e alberi attorno si abbassano quando stanno tra la camera e il punto guardato: come abbassa() in prova/stanze/dintorni.js. piede: x, y, z e cima, qui nelle coordinate del mondo */
let MIRA=null;function abbassa(m,via){const F=T.attribute('piede','vec4'),A=T.cameraPosition,ab=MIRA.xz.sub(A.xz),r=F.xz.sub(A.xz),t=T.dot(r,ab).div(T.max(T.dot(ab,ab),1)),lato=T.length(r.sub(ab.mul(t))),vista=T.mix(A.y,MIRA.y,t.clamp(0,1)),
    mezzo=T.smoothstep(-.3,-.12,t).mul(T.smoothstep(1.08,.95,t)).mul(T.smoothstep(9,0,lato.sub(t.clamp(0,1).mul(12).add(6)))).mul(T.smoothstep(-2.5,1,F.w.sub(vista))),
    presso=T.smoothstep(via*1.7,via,T.length(r)).mul(T.smoothstep(-3,0,F.w.sub(A.y))).mul(T.smoothstep(-1,.6,A.y.sub(F.y))),k=T.max(mezzo,presso).oneMinus();m.positionNode=T.mix(F.xyz,T.positionLocal,k)}
/* di ogni pezzo c'è anche una versione più semplice: si usa quando la differenza è più piccola di un punto dello schermo. I pezzi sono tutti nelle coordinate del mondo */
const LONTANI=[],cL=new THREE.Vector3();
export function semplifica(cam,alto){const u=2*Math.tan(cam.fov*Math.PI/360)/alto*.9;cL.copy(cam.position);for(const g of LONTANI){const s=g.boundingSphere,e=Math.max(0,s.center.distanceTo(cL)-s.radius)*u;let k=0;const L=g.userData.lod;while(k+1<L.length&&L[k+1][2]<=e)k++;
  if(g.drawRange.start!==L[k][0]||g.drawRange.count!==L[k][1])g.setDrawRange(L[k][0],L[k][1])}}
const VUOTA=(()=>{const t=new THREE.DataArrayTexture(new Uint8Array([128,128,128,255]),1,1,1);t.needsUpdate=true;return t})();
const DA_LEGARE=[],CASELLA=new THREE.MeshBasicMaterial({visible:false});   /* le caselle dei ripiani: si toccano, non si vedono */
