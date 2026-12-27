/* ===== PRIMA E DOPO (storia/, giro 188): il convento com'era ad agosto 2024, vuoto e impolverato, che si riempie ambiente per ambiente.
   La mappa è quella vera: come il gioco (gatta/), questo modulo mette window.GIOCO e carica nuova/motore.js.
   Tutto dipende da un numero solo, TEMPO (secondi della scena): così si va avanti, indietro e a pezzi trascinando la linea in basso.
   - Una ripresa sola, senza tagli (giro 189): la rotta è quella del volo da drone (nuova/volo.js), rallentata in ogni ambiente mentre si trasforma (SOSTE).
   - In ogni ambiente lo sporco si scioglie a chiazze e gli oggetti compaiono sospesi in aria, distanziati come in una vista esplosa; poi scendono ognuno al suo posto, i mobili per primi.
   - Ogni triangolo sta in uno di tre gruppi: muri e pavimenti (sporchi), cose che c'erano già (RESTA: ferme e più impolverate), cose arrivate dopo.
     I pezzi si fondono per materiale; quando nascono e attorno a che punto è scritto nei vertici ('nasce': centro dell'oggetto e istante; 'aria': dove sta sospeso), e il movimento lo fa la scheda grafica.
   - La luce calcolata della sala vuota è in storia/luce/ (tools/storia/luce_vuota.js): con quella di oggi resterebbero a terra le ombre dei tavoli.
   - Testi: contenuti/storia.json. Prove: tools/storia/scatti.js. ===== */
import * as T3 from 'three/webgpu';
import * as TSL from 'three/tsl';
const VOLO=await import('../nuova/volo.js?v='+(new URL(import.meta.url).searchParams.get('v')||'dev'));
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const V=new URL(import.meta.url).searchParams.get('v')||'dev',Q=new URLSearchParams(location.search),$=id=>document.getElementById(id);
const TESTI=fetch('../contenuti/storia.json',{cache:'no-store'}).then(r=>r.json());

/* ---------- la scaletta ---------- */
/* il volo è misurato in u, i «secondi» della ROTTA in nuova/volo.js. Ogni sosta rallenta tra u[0] e u[1]; tratto: dove finisce l'ambiente (scritte e linea in basso).
   cam, mira: dove si ferma la camera e che cosa guarda, nella stanza (ci arriva e riparte dalla rotta con un passaggio morbido).
   da: da che parte comincia (x, z nella stanza); aria: riquadro in cui stanno sospesi gli oggetti, [x0, x1, y0, y1, z0, z1] nella stanza */
const RITMO=.75,VIAGGIO=1.5,SOSTA=7.9,VUOTO=.9,U0=7,U1=87.5;   /* VIAGGIO: velocità tra una sosta e l'altra; VUOTO: quanto si guarda la stanza vuota, oltre all'arrivo */
const SPUNTA=.7,SOSPESO=2.05,SCENDE=1.3,SCAGLIONE=.95,CAMBIO=3.2;   /* un oggetto: compare in SPUNTA, comincia a scendere dopo SOSPESO, ci mette SCENDE; CAMBIO: quando «Agosto 2024» diventa «Oggi» */
const AMBIENTI={
  'zona-forni':{u:[9.9,11.5],tratto:12.7,da:[3,0],cam:[3.0,1.75,.1],mira:[-3,1.02,-.08],aria:[-3.1,2.7,.35,3.3,-1.75,1.75]},
  patio:{u:[13.3,14.5],tratto:22.9,da:[0,-4],cam:[-.9,2.55,-4.35],mira:[.3,.95,2.4],aria:[-2.0,2.1,.4,4.4,-3.4,3.0]},
  laboratorio:{u:[24.2,25.4],tratto:33.3,da:[-3,-2],cam:[-4.3,1.75,-1.3],mira:[3,.95,.4],aria:[-4.6,4.2,.35,3.5,-2.1,2.1]},
  studio:{u:[35.7,36.9],tratto:40.4,da:[2.5,0],cam:[2.15,1.75,-1.4],mira:[-1.55,1.05,1.45],aria:[-2.1,1.9,.35,3.2,-1.5,2.0]},
  deposito:{u:[42.9,44.6],tratto:54.2,da:[-3,3],cam:[-3.6,1.95,4.4],mira:[4.5,1.35,5.6],aria:[-4.4,7.0,.8,3.7,3.3,7.3]},
  giardino:{u:[64.0,65.6],tratto:69,da:[9,14],cam:[8.7,5.75,14.3],mira:[-6,4.0,13.2],aria:[-16.5,8,3.2,7.2,10.2,16.2]}};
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
const N=TSL.mx_noise_float;
/* a chiazze: ogni punto ha il suo istante, un po' più tardi lontano da dove si entra */
const chiazze=N(P.mul(1.15)).add(N(P.mul(4.1)).mul(.45)).mul(.75).add(1).toVar(),
  arriva=id=>P.xz.sub(ONDE[id].xy).length().mul(ONDE[id].w).add(ONDE[id].z).add(chiazze),
  passata=(id,s)=>TSL.smoothstep(0,s,TEMPO.sub(arriva(id)));
/* i faretti si accendono piano, tutti insieme, mentre gli oggetti scendono */
const accesi=id=>TSL.smoothstep(1.2,3.8,TEMPO.sub(ONDE[id].z));
const SALE={'lab_luce_volume.webp':['laboratorio','lab_luce.webp'],'dep_luce_volume.webp':['deposito','dep_luce.webp'],'studio_luce_volume.webp':['studio','studio_luce.webp'],'forni_luce_volume.webp':['zona-forni','forni_luce.webp']};
const luce=file=>{const s=SALE[file];return s?{onda:accesi(s[0]),vuota:Q.has('senzaluce')?null:'../../storia/luce/'+s[1]}:null};

/* ---------- materiali ---------- */
/* polvere, colature e chiazze: di più per terra, sui ripiani e ai piedi dei muri. forza: 1 l'edificio, di più le cose rimaste lì */
function sporca(m,id,forza){const n=N(P.mul(.8)).add(N(P.mul(3.3)).mul(.55)).add(N(P.mul(13)).mul(.3)).toVar(),su=TSL.smoothstep(.35,.9,TSL.normalWorldGeometry.y).toVar(),
    c=TSL.vec4(m.colorNode||TSL.materialColor).toVar(),via=passata(id,1.1).oneMinus().toVar(),l=c.rgb.dot(TSL.vec3(.3,.59,.11)).toVar(),
    colature=N(TSL.vec3(P.x.mul(3.7),P.y.mul(.5),P.z.mul(3.7)).add(n.mul(.35))).smoothstep(.2,.75).mul(su.oneMinus()),
    k=TSL.saturate(n.mul(.55).add(.52)).toVar(),
    grigio=TSL.mix(c.rgb,TSL.vec3(l),.45).mul(TSL.mix(TSL.vec3(.90,.87,.80),TSL.vec3(.56,.51,.43),k.mul(TSL.mix(.62,1,su)))).mul(colature.mul(.3).oneMinus()),
    polv=TSL.mix(TSL.vec3(.30,.265,.21),TSL.vec3(.40,.36,.29),N(P.mul(34)).mul(.5).add(.5)),
    q=TSL.saturate(su.mul(k.mul(.5).add(.38)).add(k.mul(.12)).mul(forza));
  m.colorNode=TSL.vec4(TSL.mix(c.rgb,TSL.mix(grigio,polv,q),via),c.a);
  m.roughnessNode=TSL.mix(TSL.float(m.roughnessNode||TSL.materialRoughness),TSL.float(.96),via.mul(q.mul(.8).add(.2)));
  return m}
const na=TSL.attribute('nasce','vec4'),ar=TSL.attribute('aria','vec4'),VASTO=16;
const giro=(d,a)=>{const s=TSL.sin(a),c=TSL.cos(a);return TSL.vec3(d.x.mul(c).sub(d.z.mul(s)),d.y,d.x.mul(s).add(d.z.mul(c)))},morbida=x=>x.mul(x).mul(x).mul(x.mul(x.mul(6).sub(15)).add(10));
/* gli oggetti arrivati dopo: compaiono nel loro posto in aria, restano sospesi girando piano, poi scendono al loro posto */
const NASCE=TSL.Fn(()=>{const t=TEMPO.sub(na.w).toVar(),p=TSL.saturate(t.div(SPUNTA)).toVar(),q=p.oneMinus().toVar(),s=q.mul(q).mul(q).mul(-2.7).add(q.mul(q).mul(1.7)).add(1).max(0),
    su=morbida(TSL.saturate(t.sub(SOSPESO).div(SCENDE))).oneMinus().toVar(),d=TSL.positionLocal.sub(na.xyz);
  return giro(d,su.mul(ar.w).mul(t.mul(.16).add(.5))).mul(s).add(na.xyz).add(ar.xyz.mul(VASTO).mul(TSL.vec3(su,su.mul(su.mul(.35).add(.65)),su))).add(TSL.vec3(0,TSL.sin(t.mul(1.7).add(ar.w.mul(9))).mul(.03).mul(su).sub(q.mul(q).mul(.35)),0))})();
/* foglie e calcinacci: un mulinello attorno al centro della stanza; le sterpaglie si piegano, si staccano e spariscono */
const SPARISCE=TSL.Fn(()=>{const p=TSL.saturate(TEMPO.sub(na.w).div(1.1)).toVar(),d=TSL.positionLocal.sub(na.xyz);
  return giro(d,p.mul(p).mul(2)).mul(p.mul(p).oneMinus()).add(na.xyz).add(TSL.vec3(p.mul(p).mul(.5),p.mul(p).mul(.6),0))})();
const mulinello=centro=>TSL.Fn(()=>{const p=TSL.saturate(TEMPO.sub(na.w).div(2.6)).toVar(),d=TSL.positionLocal.sub(na.xyz),r=na.xyz.sub(centro),a=p.mul(p).mul(TSL.fract(na.x.mul(7.3)).mul(1.6).add(2.4)),g=giro(r,a);
  return giro(d,p.mul(9)).mul(p.mul(p).mul(p).oneMinus()).add(centro).add(TSL.vec3(g.x.mul(p.mul(.45).oneMinus()),r.y.add(p.mul(p).mul(TSL.fract(na.z.mul(5.1)).mul(1.5).add(.7))),g.z.mul(p.mul(.45).oneMinus())))})();

/* ---------- la scena: smonta i pezzi della mappa e li rimette insieme per gruppo ---------- */
let G,cam,ctl;const RADICI={};
const semplice=(a,n)=>{const A=new Float32Array(n*a.itemSize);for(let i=0;i<n;i++)for(let e=0;e<a.itemSize;e++)A[i*a.itemSize+e]=a.getComponent(i,e);return new T3.BufferAttribute(A,a.itemSize)};
/* pezzi di una geometria senza elenco: i gruppi di triangoli che si toccano */
function isole(g){const A=g.attributes.position,n=A.count,I=g.index.array,H=new Map(),pd=new Int32Array(n),cima=i=>{while(pd[i]!==i)i=pd[i]=pd[pd[i]];return i};
  for(let i=0;i<n;i++){const k=Math.round(A.getX(i)*2e3)+','+Math.round(A.getY(i)*2e3)+','+Math.round(A.getZ(i)*2e3);pd[i]=H.get(k)??(H.set(k,i),i)}
  for(let t=0;t<I.length;t+=3){const a=cima(I[t]);pd[cima(I[t+1])]=a;pd[cima(I[t+2])]=a}
  const R=new Map(),N=[];for(let t=0;t<I.length;t+=3){const c=cima(I[t]);if(!R.has(c))R.set(c,[]);R.get(c).push(I[t],I[t+1],I[t+2])}
  const P=[];for(const l of R.values()){P.push([N.length,l.length]);for(const x of l)N.push(x)}g.setIndex(N);return P}
const sorte=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)};
const quando=(id,x,y,z,O)=>O[id].t0+1.0+1.1*sorte(x*.7,z*.7)*.5+Math.hypot(x-O[id].x,z-O[id].z)*O[id].v;   /* sterpaglie e foglie: come le chiazze di sporco */
/* da pezzi a oggetti: tavola e gambe insieme, il vaso appoggiato sopra no. Un pezzo: riquadro b [x0,y0,z0,x1,y1,z1] e chiave (gruppo dichiarato dalla stanza, o modello) */
function raggruppa(L){const n=L.length,pd=L.map((_,i)=>i),B=L.map(p=>[...p.b]),cima=i=>{while(pd[i]!==i)i=pd[i]=pd[pd[i]];return i},LUNGO=2.7,
    unisci=(i,j,forza)=>{i=cima(i);j=cima(j);if(i===j)return;const a=B[i],b=B[j],c=[0,1,2].map(k=>Math.min(a[k],b[k])).concat([3,4,5].map(k=>Math.max(a[k],b[k])));if(!forza&&Math.max(c[3]-c[0],c[4]-c[1],c[5]-c[2])>LUNGO)return;pd[j]=i;B[i]=c};
  const chi=new Map();L.forEach((p,i)=>{if(p.chiave){if(chi.has(p.chiave))unisci(chi.get(p.chiave),i,true);else chi.set(p.chiave,i)}});
  const S=L.map((_,i)=>i).sort((i,j)=>L[i].b[0]-L[j].b[0]);let vivi=[];
  for(const i of S){const a=L[i].b;vivi=vivi.filter(j=>L[j].b[3]>a[0]-.004);if(!L[i].solo)for(const j of vivi){const b=L[j].b;if(L[j].solo||L[i].chiave&&L[j].chiave)continue;
      const oz=Math.min(a[5],b[5])-Math.max(a[2],b[2]),oy=Math.min(a[4],b[4])-Math.max(a[1],b[1]),ox=Math.min(a[3],b[3])-Math.max(a[0],b[0]);if(oz<-.004||oy<-.004||ox<-.004)continue;
      const [su,giu]=a[1]>b[1]?[a,b]:[b,a],piccolo=q=>Math.max(q[3]-q[0],q[4]-q[1],q[5]-q[2])<.035,fino=q=>Math.min(q[3]-q[0],q[4]-q[1],q[5]-q[2])<.007;
      if(oy<.008&&su[1]>giu[4]-.008){if(Math.min(giu[3]-giu[0],giu[5]-giu[2])<.12&&giu[4]-giu[1]>.2||piccolo(su)||piccolo(giu)||fino(su))unisci(i,j);continue}
      if(Math.min(ox,oy,oz)>.003||fino(a)||fino(b)||piccolo(a)||piccolo(b))unisci(i,j)}vivi.push(i)}
  const R=new Map();L.forEach((p,i)=>{const k=cima(i);if(!R.has(k))R.set(k,{b:B[k],pezzi:[]});R.get(k).pezzi.push(p)});return[...R.values()]}
/* i posti in aria: ognuno sale un po' sopra il suo, poi si spingono finché c'è spazio tra l'uno e l'altro, dentro il riquadro della stanza e lontano dalla camera */
function sospendi(id,OG,camere,O){const [x0,x1,y0,y1,z0,z1]=AMBIENTI[id].aria,o=O[id],n=OG.length,X=new Float32Array(n),Y=new Float32Array(n),Z=new Float32Array(n),R=new Float32Array(n),alto=id==='giardino'?2.2:1;
  OG.forEach((g,i)=>{const b=g.b,d=[b[3]-b[0],b[4]-b[1],b[5]-b[2]];g.c=[(b[0]+b[3])/2,(b[1]+b[4])/2,(b[2]+b[5])/2];g.r=Math.min(1.1,Math.hypot(...d)*.5);g.lungo=Math.max(...d);R[i]=g.r*.82+.035;
    const s=sorte(g.c[0]*3.1,g.c[2]*2.3+g.c[1]);X[i]=g.c[0]+(s-.5)*.5;Y[i]=g.c[1]+(.25+s*.8+Math.max(0,.5-g.r)*1.1)*alto;Z[i]=g.c[2]+(sorte(g.c[2],g.c[0]+g.c[1])-.5)*.7-Math.sign(g.c[2]-(z0+z1)/2)*.45});
  const chiudi=(v,a,b,r)=>{r=Math.min(r,(b-a)/2-.01);return Math.max(a+r,Math.min(b-r,v))},S=[...X.keys()];
  for(let k=0;k<16;k++){S.sort((i,j)=>X[i]-X[j]);
    for(let p=0;p<n;p++){const i=S[p];for(let q=p+1;q<n;q++){const j=S[q],dx=X[j]-X[i],m=R[i]+R[j];if(dx>R[i]+1)break;if(dx>=m)continue;const dy=Y[j]-Y[i],dz=Z[j]-Z[i];if(Math.abs(dy)>=m||Math.abs(dz)>=m)continue;const l=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-3;if(l>=m)continue;
        const f=(m-l)/l*.5,wi=R[j]/m,wj=R[i]/m;X[i]-=dx*f*wi;Y[i]-=dy*f*wi;Z[i]-=dz*f*wi;X[j]+=dx*f*wj;Y[j]+=dy*f*wj;Z[j]+=dz*f*wj}}
    for(let i=0;i<n;i++){for(const c of camere){const dx=X[i]-c.x,dy=Y[i]-c.y,dz=Z[i]-c.z,l=Math.hypot(dx,dy,dz)||1e-3,m=1.1+R[i]*2;if(l<m){const f=(m-l)/l;X[i]+=dx*f;Y[i]+=dy*f*.5;Z[i]+=dz*f}}
      X[i]=chiudi(X[i],x0,x1,R[i]);Y[i]=chiudi(Y[i],y0,y1,R[i]);Z[i]=chiudi(Z[i],z0,z1,R[i])}}
  OG.forEach((g,i)=>{const s=sorte(g.c[0]*5.3+g.c[1],g.c[2]*4.7);
    /* prima i mobili, poi il resto dal basso in alto: ciò che sta sopra arriva dopo ciò che lo regge */
    g.t=o.t0+SCAGLIONE*Math.min(1,(g.lungo>.75?0:.42)+.33*Math.min(1,Math.max(0,g.b[1]-o.y)/1.8)+.25*s*(g.lungo>.75?1.2:1));
    const sottile=g.lungo>1.4&&[0,1,2].map(k=>g.b[k+3]-g.b[k]).sort((a,b)=>a-b)[1]<.13||g.lungo>4;
    g.aria=sottile?[0,g.c[1]>2.3?0:.5/VASTO,0,0]:   /* binari, cavi, tubi: compaiono dove sono */
      [X[i]-g.c[0],Y[i]-g.c[1],Z[i]-g.c[2]].map(v=>Math.max(-1,Math.min(1,v/VASTO))).concat((s-.5)*2*(g.lungo>1.3?.35:1))})}
function smonta(O){const {AMB,S}=G,LIBERI={},cam_=CAMERE(),B=new T3.Box3(),v=new T3.Vector3(),nid=new Map(),id_=x=>x?(nid.has(x)||nid.set(x,nid.size+1),nid.get(x)):0,cose=window.cose={};
  const NODI=['colorNode','normalNode','roughnessNode','metalnessNode','aoNode','emissiveNode','positionNode','opacityNode','mrtNode','alphaTestNode','lightsNode','castShadowPositionNode'],
    firmaM=m=>{const velo=m.transparent&&!((m.userData.op0??1)===1&&m.opacity>.97);if(velo||m.emissiveMap||m.emissive?.getHex()&&!m.emissiveNode)return m.uuid;
      return[m.type,m.transparent,m.color?.getHex(),m.emissive?.getHex(),m.emissiveIntensity,m.roughness,m.metalness,m.side,m.alphaTest,m.vertexColors,m.flatShading,m.normalScale?.x,m.normalScale?.y,m.bumpScale,m.envMapIntensity,...['map','normalMap','roughnessMap','metalnessMap','aoMap','bumpMap','alphaMap'].map(k=>m[k]?.uuid),...NODI.map(k=>id_(m[k])),m.userData.vena].join()},
    firmaG=g=>Object.keys(g.attributes).sort().map(k=>k+g.attributes[k].itemSize+g.attributes[k].normalized+g.attributes[k].array.constructor.name).join();
  S.updateMatrixWorld(true);
  const per=new Map(),tardi=[],togli=[],stanza=o=>{let r=null;for(let q=o;q;q=q.parent)if(q.userData.amb&&AMB[q.userData.amb])r=q.userData.amb;return r};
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
      if(!ed){const g=o.geometry=o.geometry.clone(),A=new Float32Array(o.count*4),Q4=new Int16Array(o.count*4),m=new T3.Matrix4();g.computeBoundingBox();
        for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);B.copy(g.boundingBox).applyMatrix4(m);const c=B.getCenter(v).clone();A.set([c.x,c.y,c.z],i*4);B.applyMatrix4(W);(LIBERI[id]??=[]).push({b:[...B.min.toArray(),...B.max.toArray()],solo:true,copia:i,A,H:Q4})}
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
      const A=h.attributes.position,PZ=parti&&fette.length===1?parti.map(([da,n,,,gr])=>[da,n,gr]):mod?[[0,h.index.count]]:isole(h),I=h.index.array,ti=h.attributes.tinta,dopo=[],resta=[],R=RESTA[id],w=new Float32Array(A.count*4),e=new Int16Array(A.count*4);
      /* un mobile fatto di una mesh sola senza elenco dei pezzi (i tavoli del Laboratorio) è un oggetto; etichette e plastiche no */
      g.computeBoundingBox();const D=g.boundingBox.getSize(new T3.Vector3()),intero=!parti&&Math.max(D.x,D.y,D.z)<2.4&&!/dettagli/.test(f.m.map?.image?.src||'')&&f.m.color?.getHex()!==0xc3cacd&&!/disegni|smalto|vetro/.test(f.m.name);
      for(const [da,n,gr] of PZ){B.makeEmpty();for(let i=da;i<da+n;i++)B.expandByPoint(v.fromBufferAttribute(A,I[i]));const c=B.getCenter(new T3.Vector3()),d=B.getSize(new T3.Vector3());
        if(R&&R(z,c,d,ti?[0,1,2].map(e=>ti.array[I[da]*4+e]).join():'',parti?.length,n)){for(let i=da;i<da+n;i++)resta.push(I[i]);continue}
        const VV=new Set();for(let i=da;i<da+n;i++){VV.add(I[i]);dopo.push(I[i])}(LIBERI[id]??=[]).push({b:[...B.min.toArray(),...B.max.toArray()],chiave:mod?'m'+radice.id:gr?o.id+' '+gr:intero?'k'+o.id:'',V:[...VV],A:w,H:e})}
      if(resta.length){const r=h.clone();r.setIndex(resta);aggiungi(a,'resta',o,f.m,taglia(r))}
      if(dopo.length){h.setIndex(dopo);h.setAttribute('nasce',new T3.BufferAttribute(w,4));h.setAttribute('aria',new T3.BufferAttribute(e,4,true));tardi.push([a,o,f.m,h])}}});
  /* oggetti, posti in aria e istanti: scritti in ogni vertice */
  for(const [id,L] of Object.entries(LIBERI)){const OG=raggruppa(L);sospendi(id,OG,cam_[id],O);cose[id+' oggetti']=OG.length;
    for(const g of OG){const q=g.aria.map(x=>Math.round(x*32767));for(const p of g.pezzi){if(p.solo){p.A[p.copia*4+3]=g.t;p.H.set(q,p.copia*4)}else for(const v of p.V){p.A.set([...g.c,g.t],v*4);p.H.set(q,v*4)}}}}
  tardi.forEach(([a,o,m,h])=>aggiungi(a,'dopo',o,m,taglia(h)));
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
    const m=base.clone();m.name='pezzi';if(base.lightsNode)m.lightsNode=base.lightsNode;{const [x,X]=[x0+x1,z0+z1];m.positionNode=mulinello(TSL.uniform(new T3.Vector3(x/2,y,X/2)))}const me=new T3.Mesh(mergeGeometries(L),m);me.receiveShadow=true;me.frustumCulled=false;me.userData.gruppo='via';a.grp.add(me)}}

/* ---------- regia ---------- */
let fermi=0,prima='',provaGenerale=false,TOT=0,ora=0,suona=false,ultimo=null,partita=false,DATI=null,dopoOra=null,trattoOra=-2,ombreA=0,tocco=0,uPrima=0,ANTE=null;
/* tempo → punto della rotta: veloce tra una stanza e l'altra, lentissimo nelle soste, con passaggi morbidi */
const DT=1/30,ROTTA_U=[],ARRIVO={},FINE_TRATTO=[];
{const V=[];for(let u=U0;u<U1;){const s=ORDINE.map(id=>AMBIENTI[id].u).find(([a,b])=>u>=a&&u<b);let v=s?(s[1]-s[0])/SOSTA:VIAGGIO;if(!s)v*=Math.min(1,.3+(u-U0)/3)*Math.min(1,.22+(U1-u)/12);V.push(v);u+=v*DT}
  const k=Math.round(.55/DT),W=[];for(let i=-3*k;i<=3*k;i++)W.push(Math.exp(-.5*(i/k)**2));const w=W.reduce((a,b)=>a+b);let u=U0;
  for(let i=0;i<V.length;i++){let s=0;for(let j=-3*k;j<=3*k;j++)s+=W[j+3*k]*V[Math.max(0,Math.min(V.length-1,i+j))];ROTTA_U.push(u);u+=s/w*DT}
  TOT=(ROTTA_U.length-1)*DT;const quandoU=u=>{const i=ROTTA_U.findIndex(x=>x>=u);return i<0?TOT:i*DT};for(const id of ORDINE){ARRIVO[id]=quandoU(AMBIENTI[id].u[0]+(AMBIENTI[id].u[1]-AMBIENTI[id].u[0])*.06);FINE_TRATTO.push(quandoU(AMBIENTI[id].tratto))}}
const uDi=t=>{const f=Math.max(0,Math.min(ROTTA_U.length-1.001,t/DT)),i=f|0;return ROTTA_U[i]+(ROTTA_U[i+1]-ROTTA_U[i])*(f-i)};
const INGRESSO=ARRIVO[ORDINE[0]]-1.2,inizio=i=>i?FINE_TRATTO[i-1]:INGRESSO,fine=i=>FINE_TRATTO[i];
function onde(){const O={};G.S.updateMatrixWorld(true);for(const id of ORDINE){const s=AMBIENTI[id],g=G.AMB[id].grp,y=id==='giardino'?1.8:id==='deposito'?.6:0,p=g.localToWorld(new T3.Vector3(s.da[0],0,s.da[1])),v=id==='giardino'?.05:.09,t0=ARRIVO[id]+VUOTO;
  ONDE[id].value.set(p.x,p.z,t0,v);O[id]={x:s.da[0],z:s.da[1],y,t0,v}}return O}
/* la camera al secondo t: la rotta del volo, e nelle soste la sua inquadratura */
const vaA=new T3.Vector3(),vaB=new T3.Vector3(),liscio=x=>{x=Math.max(0,Math.min(1,x));return x*x*x*(x*(x*6-15)+10)};
function vistaDritta(t){const s=VOLO.stato(uDi(t)*RITMO),p=new T3.Vector3(...s.p);let y=s.y,b=s.b,w=0;
  for(const id of ORDINE){const q=AMBIENTI[id],a=ARRIVO[id],k=liscio((t-a+2.1)/3)*liscio((a+SOSTA+1-t)/2.9);if(!q.cam||k<=0)continue;w=k;const g=G.AMB[id].grp;
    g.localToWorld(vaA.set(...q.cam));g.localToWorld(vaB.set(...q.mira));vaA.lerp(vaB,.07*Math.max(0,Math.min(1,(t-a)/SOSTA)));p.lerp(vaA,k);vaB.sub(vaA);
    let Y=Math.atan2(vaB.x,vaB.z);/* da che parte girarsi si decide una volta per sosta, la strada più corta tra andata e ritorno: altrimenti a metà la camera si ribalta */
    q.giri??=(()=>{const i=VOLO.stato(uDi(a-1)*RITMO).y,f=VOLO.stato(uDi(a+SOSTA)*RITMO).y;let m=0,d=1e9;for(let n=-4;n<=4;n++){const e=Y+n*2*Math.PI,x=(e-i)**2+(e-f)**2;if(x<d){d=x;m=n}}return m})();Y+=q.giri*2*Math.PI;y+=(Y-y)*k;b+=(Math.atan2(vaB.y,Math.hypot(vaB.x,vaB.z))-b)*k}
  return{p,y,b,r:s.r*(1-w)}}
/* lo sguardo è la media di un attimo prima e un attimo dopo: niente strappi */
const PESI=[.35,.7,1,.7,.35].map(x=>x/3.1);
function vista(t){const s=vistaDritta(t);let y=0,b=0;PESI.forEach((w,i)=>{const q=vistaDritta(Math.max(0,Math.min(TOT,t+(i-2)*.22)));y+=q.y*w;b+=q.b*w});s.y=y;s.b=b;return s}
const CAMERE=()=>Object.fromEntries(ORDINE.map(id=>[id,[0,.25,.5,.75,1].map(k=>G.AMB[id].grp.worldToLocal(vista(ARRIVO[id]+VUOTO+k*4.6).p.clone()))]));
/* stanze che si vedono da un punto: come SI_VEDE nel motore (giri 179 e 183) */
const SALE_TUTTE=['laboratorio','studio','deposito','patio','zona-forni'];
const siVede=p=>p.x<-6.45&&p.y<3.3&&p.z>-3.3&&p.z<2.2?['studio','laboratorio','deposito','patio']:p.z>-3.3&&p.z<2.7&&p.y<4.6&&p.x<6?SALE_TUTTE
  :p.z>=2.7&&p.z<9&&p.y<4.8&&p.x<6.6?(p.x<-3.6&&p.y>2.35?['deposito','laboratorio','esterno','giardino']:['deposito','laboratorio','patio','studio'])
  :p.z>=9&&p.x<10?(p.z>11.8?['esterno','giardino']:['esterno','giardino','deposito']):p.z>2?['esterno','giardino','deposito']
  :p.z<-17&&p.x>0&&ora>TOT/2?['esterno','zona-forni','giardino']:['esterno','zona-forni','patio','laboratorio','deposito'];
function inquadra(){const u=uDi(ora),s=vista(ora),c=Math.cos(s.b),kP=Math.max(0,Math.min(1,(u-50.4)/1.7)),k=kP*kP*(3-2*kP);   /* k: ante in cima alla scala del Deposito, come in posa() del volo */
  /* rollio da drone solo quando si va veloci */
  const veloce=Math.min(1,(uDi(ora+.05)-uDi(ora-.05))/.1/VIAGGIO);cam.position.copy(s.p);ctl.target.set(s.p.x+Math.sin(s.y)*c*6,s.p.y+Math.sin(s.b)*6,s.p.z+Math.cos(s.y)*c*6);cam.up.set(0,1,0);cam.lookAt(ctl.target);cam.rotateZ(s.r*veloce*.75);
  const V=new Set(siVede(cam.position));Object.values(G.AMB).forEach(a=>{a.grp.visible=ombreA<3||V.has(a.id)});
  ANTE??=(()=>{const L=[];G.S.traverse(o=>{if(o.name?.startsWith('anteP5'))L.push(o)});return L})();ANTE.forEach(o=>{if(o.name==='anteP5_fuori')o.visible=!V.has('deposito');else o.rotation.y=o.userData.apre*k*1.5});
  /* scritte */
  const i=ora<INGRESSO?-1:ORDINE.findIndex((_,j)=>ora<fine(j)),id=ORDINE[i],finale=ora>=fine(ORDINE.length-1);
  if(i!==trattoOra||finale!==(trattoOra===-3)){trattoOra=finale?-3:i;const t=id&&DATI.ambienti.find(a=>a.stanza===id);$('testo').querySelector('h2').textContent=t?t.nome:'';dopoOra=null}
  const dopo=finale||!!id&&ora>ARRIVO[id]+VUOTO+CAMBIO;if(dopo!==dopoOra){dopoOra=dopo;const t=id&&DATI.ambienti.find(a=>a.stanza===id);$('data').children[0].classList.toggle('via',dopo);$('data').children[1].classList.toggle('via',!dopo);$('testo').querySelector('p').textContent=t?(dopo?t.dopo:t.prima):''}
  /* le ombre del sole si rifanno solo all'aperto e ai forni, mentre le cose si muovono; dopo un salto sulla linea, una volta */
  const salto=Math.abs(u-uPrima)>1;uPrima=u;if(salto&&ombreA>3)ombreA=0;
  const mosso=/forni|patio|giardino/.test(id)&&ora>ARRIVO[id]+VUOTO&&ora<ARRIVO[id]+VUOTO+5.2;if(ombreA<3||mosso&&ombreA%3===0)G.ombre();ombreA++;
  $('nero').style.opacity=ora<=.02?0:Math.max(0,1-(TOT-ora)/.9)*(ora>=TOT-.02?0:1);
  TEMPO.value=ora;
  [...$('tratti').children].forEach((q,j)=>{const a=j?inizio(j-1):0,b=j>ORDINE.length?TOT:j?fine(j-1):INGRESSO,a2=j>ORDINE.length?fine(ORDINE.length-1):a;q.style.setProperty('--k',Math.max(0,Math.min(1,(ora-a2)/(b-a2)))*100+'%')})}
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
  await tuttoArrivato();window.ora?.(+(Q.get('ora')||10));
  const O=onde();window.gruppi=smonta(O);if(Q.has('cuoci'))return;detriti(O);
  const [{default:sterpaglie},{g0}]=await Promise.all([import('./sterpaglie.js?v='+V),import('../prova/stanze/giardino_muri.js?v='+V)]),gia=G.AMB.giardino;let ln=null;gia.grp.traverse(o=>{ln??=o.material?.lightsNode});
  sterpaglie({S:gia.grp,A:gia.A,quando:(x,y,z)=>quando('giardino',x,y,z,O),SPARISCE,lightsNode:ln,telefono:G.telefono,g0});await tuttoArrivato();
  TEMPO.value=0}
/* i modelli e le foto arrivano quando possono: si smonta quando ci sono tutti */
let inViaggio=0;const LM=T3.DefaultLoadingManager;for(const [k,d] of [['itemStart',1],['itemEnd',-1]]){const f=LM[k];LM[k]=function(u){inViaggio+=d;return f.call(LM,u)}}
async function tuttoArrivato(){let zero=0;for(const t=performance.now();zero<4&&performance.now()-t<90000;){await new Promise(r=>setTimeout(r,60));zero=inViaggio>0||G.AT.CARICHI.modelli>0?0:zero+1}}

window.GIOCO={storia:true,luce,riquadro:4,avvia,passo,fov:(w,h)=>w<h?72:58};
window.storia={vai,ferma,metti(t){ora=t;ultimo=null},get TOT(){return TOT},get ora(){return ora},ARRIVO,VUOTO,ORDINE,uDi,vista};
TESTI.then(d=>{document.title=d.titolo;$('invito').querySelector('h1').textContent=d.titolo;$('data').children[0].textContent=d.prima;$('data').children[1].textContent=d.dopo;$('nota').textContent=d.nota;
  $('tratti').innerHTML=[INGRESSO,...ORDINE.map((_,i)=>fine(i)-inizio(i)),TOT-fine(ORDINE.length-1)].map(s=>`<i style="flex:${s}"></i>`).join('')});
const linea=$('tempo');linea.addEventListener('input',()=>{ferma();ora=linea.value/1000*TOT;tocco=performance.now();bottone()});
$('play').onclick=()=>suona?ferma():vai();let nascosti=false;addEventListener('pointerdown',()=>{nascosti=document.body.classList.contains('quieta');tocco=performance.now()},true);addEventListener('pointermove',()=>{tocco=performance.now()},true);
$('stage').addEventListener('click',()=>{if(partita&&suona&&!nascosti)ferma()/* il primo tocco fa solo ricomparire i comandi */});
addEventListener('keydown',e=>{if(!partita||e.target.closest?.('button,a'))return;if(e.code==='Space'){e.preventDefault();suona?ferma():vai()}
  if(e.target!==linea&&(e.code==='ArrowRight'||e.code==='ArrowLeft')){const L=[0,...ORDINE.map(id=>ARRIVO[id])],av=e.code==='ArrowRight';ora=av?L.find(x=>x>ora+.1)??TOT-.1:[...L].reverse().find(x=>x<ora-1)??0;tocco=performance.now()}});
bottone();
await import('../nuova/motore.js?v='+V);
const attesa=setInterval(async()=>{if(!window.pronto||!DATI)return;clearInterval(attesa);if(window.__prova)return void $('invito').remove();
  /* prova generale, coperta dall'invito: ogni scena si disegna una volta vuota e una piena, così dopo non si carica più niente */
  provaGenerale=true;const giro=()=>new Promise(r=>requestAnimationFrame(r)),T=[0,INGRESSO];for(const id of ORDINE)T.push(ARRIVO[id],ARRIVO[id]+VUOTO+1.8,ARRIVO[id]+SOSTA);T.push(TOT-6);
  for(let i=0;i<T.length;i++){$('dice').textContent='Preparo gli ambienti… '+Math.round((i+1)/T.length*100)+'%';ora=T[i];await giro();await giro()}
  ora=0;await giro();await giro();provaGenerale=false;$('dice').textContent=DATI.invito;const b=document.createElement('button');b.type='button';b.textContent='Inizia';b.onclick=()=>{$('invito').remove();partita=true;ora=0;vai()};$('invito').append(b);b.focus()},300);
