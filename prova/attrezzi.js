/* Attrezzi delle stanze realistiche: texture e materiali, primitive, muri, foto dei muri, sagome, pezzi dello scan.
   In fondo al file, le parti comuni del motore (renderer, cielo e luce diffusa, sole, post-produzione, spaccato, attesa dei caricamenti).
   Li usano il motore della prova (prova/motore.js) e quello della mappa nuova (nuova/motore.js): ogni stanza li riceve nell'oggetto M.
   S è il gruppo in cui la stanza costruisce (la scena nella prova, il gruppo della stanza nella mappa unica).
   Texture, foto e modelli stanno accanto a questo file (prova/texture, prova/modelli), qualunque sia la pagina che lo usa. */
import * as THREE from 'three/webgpu';
import * as TSL from 'three/tsl';
import {texture as nodoTexture,cubeTexture,uniform,mx_noise_float,uv as nodoUv,materialColor,vec4,vec3,float,mix,smoothstep,max,min,positionWorld,reflectVector,normalView,positionViewDirection} from 'three/tsl';
import {pass,mrt,output,renderOutput,Fn,dot,screenUV} from 'three/tsl';
import {ao} from 'three/addons/tsl/display/GTAONode.js';
import {bloom} from 'three/addons/tsl/display/BloomNode.js';
import {fxaa} from 'three/addons/tsl/display/FXAANode.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';   /* i modelli sono compressi (giro 146): un terzo dei byte */
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
const DIR=new URL('./',import.meta.url).href;
/* versione: la decide la pagina (attrezzi.js?v=…) e vale per foto e texture, così Safari non riusa i file vecchi */
const VER=new URL(import.meta.url).searchParams.get('v')||'dev';

/* versione snella della mappa incorporata (nuova/index.html, giro 199) */
export const SNELLA=typeof VERSIONE_SNELLA!=='undefined'&&VERSIONE_SNELLA;
/* quanto si vede chiara, da fuori, una sala chiusa (giri 174 e 175): chi sta al sole in cortile vede l'interno più scuro. 1 = come da dentro; lo muove il motore */
export const OCCHIO=uniform(1);
/* ora del giorno scelta con lo slider (oraDelGiorno, in fondo al file): le stanze la ascoltano con M.allOra(fn) per accendere le loro luci.
   fn riceve subito l'ora attuale (11 finché nessuno tocca lo slider) e poi ogni cambiamento */
let ORA_ATTUALE=11,LUCE_ORA=1;const ASCOLTA_ORA=new Set();   /* LUCE_ORA: quanto è giorno, 0–1 (la bozza dei materiali, di notte, non deve brillare) */
export function allOra(fn){ASCOLTA_ORA.add(fn);fn(ORA_ATTUALE)}

/* R renderer, S gruppo della stanza, telefono, sporca() chiede un nuovo fotogramma, dopoModello(m) quando arriva un modello */
/* cache delle texture comune a tutte le stanze (giro 82): patio e zona forni usano gli stessi tufo, lastre e pavimento, prima caricati due volte */
const TEX=new Map();
/* texture e modelli che possono aspettare (giro 121): tra trattieni() e libera() le richieste si mettono in fila, così la rete serve prima ciò che si vede subito */
let trattenuti=null;
export const CARICHI={foto:0,modelli:0,   /* foto: immagini chieste e non ancora arrivate */
    /* modelli ancora in viaggio: li aspetta il gioco della gatta */
  trattieni(){trattenuti??=[]},
  /* solo: libera adesso soltanto le richieste il cui nome passa; le altre alla prossima libera() (versione snella, giro 199) */
  libera(solo){const f=[...(trattenuti||[]),...rimandati];trattenuti=null;rimandati=[];f.forEach(x=>!solo||solo.test(x.u)?x.f():rimandati.push(x))}};
let rimandati=[];
const quando=(f,u)=>trattenuti?trattenuti.push({f,u}):f();
/* le luci della mappa esistono, spente, prima delle stanze che le usano (giro 145): l'insieme delle luci entra nei programmi dei materiali, e così una stanza
   si può mostrare prima che le altre siano costruite. {nome: fa ombra?}; faretto({nome}) riempie quella riservata */
const RISERVATE={};
export function riservaLuci(nomi,telefono){return Object.entries(nomi).map(([n,ombra])=>{const l=RISERVATE[n]=new THREE.SpotLight(0xffffff,0);l.name=n;l.castShadow=ombra;l.shadow.autoUpdate=false;
  l.shadow.mapSize.setScalar(telefono?1024:2048);   /* già la misura giusta: cambiarla dopo butta via una texture in uso */
  return l})}
/* la sagoma di una luce (il colore calcolato punto per punto) si dà prima del primo disegno: messa dopo, fa rifare i programmi di tutta la mappa (giro 146) */
export const sagomaLuce=(nome,f)=>{const l=RISERVATE[nome];if(l)l.colorNode=TSL.Fn(()=>f(TSL))};
/* stessi ingredienti per tutti (giro 153): un materiale con la foto ma senza la mappa di ruvidezza, o il contrario, è un programma in più, e sull'iPhone alla prima
   apertura ognuno costa circa un terzo di secondo. A chi non ha una mappa se ne dà una neutra di un punto (bianca, o piatta per il rilievo): stesso aspetto, stesso programma.
   Solo se la geometria ha le coordinate uv e il materiale non calcola quella proprietà da sé */
const punto=(c,srgb)=>{const t=new THREE.DataTexture(new Uint8Array(c),1,1);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t};
const BIANCA=punto([255,255,255,255],true),NEUTRA=punto([255,255,255,255]),NEUTRA_M=punto([255,255,255,255]),PIATTA=punto([128,128,255,255]);
export function stessiIngredienti(o){const senza=new Set(),M=new Set();o.traverse(m=>{if(m.isMesh)[].concat(m.material).forEach(x=>{if(!x.isMeshStandardNodeMaterial||x.isMeshPhysicalNodeMaterial)return;M.add(x);if(!m.geometry.attributes.uv)senza.add(x)})});
  M.forEach(x=>{if(senza.has(x)||x.userData.pari||x.name==='foglie'||x.positionNode)return;   /* chiome e tendoni: hanno normali finte, a palla; una mappa di rilievo le scurisce */
    x.userData.pari=true;
    if(!x.map&&(!x.colorNode||x.userData.polvere))x.map=BIANCA;if(!x.roughnessMap&&!x.roughnessNode)x.roughnessMap=NEUTRA;if(!x.metalnessMap&&!x.metalnessNode)x.metalnessMap=NEUTRA_M;
    if(!x.normalMap&&!x.bumpMap&&!x.normalNode)x.normalMap=PIATTA;x.needsUpdate=true})}
export function attrezzi({R,S,telefono,sporca=()=>{},dopoModello=()=>{},dopoModelli=()=>{},smusso=true}){
const GESTORE=THREE.DefaultLoadingManager;
const IL=new THREE.ImageLoader(),GL=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
/* come TextureLoader, ma la richiesta può aspettare (CARICHI) */
const TL={load(u){const t=new THREE.Texture();quando(()=>{CARICHI.foto++;IL.load(u,im=>{t.image=im;t.needsUpdate=true;CARICHI.foto--},undefined,()=>CARICHI.foto--)},u);return t}};
const ANISO=R.getMaxAnisotropy();
const SENZA_SMUSSO=!smusso;
/* ---------- texture: una per file (e per lato del tassello), condivisa da tutti i materiali che la usano ----------
   Il renderer WebGPU non condivide le immagini tra texture diverse: una per materiale riempirebbe la memoria del telefono.
   metri: lato del tassello ripetuto, con UV in metri (uvMetri); senza metri la texture copre la superficie una volta (foto dei muri) */
/* versione snella (giro 199): le poche foto che il telefono usa intere, più piccole (tools/foto_snella.py) */
const PICCOLE=new Set(SNELLA?['esterno_portone.webp','esterno_portone_ril.webp','esterno_grana.webp','esterno_facciata_ril.webp','esterno_portale.webp','esterno_portale_ril.webp','esterno_intonaco_a.webp','giardino_muro.webp','giardino_muro_nor.webp','giardino_intonaco.webp','giardino_terra.webp','tufo_diff.jpg','tufo_nor.jpg','tufo_rough.jpg']:[]);
function texture(file,{metri,srgb=true}={}){if(PICCOLE.has(file))file=file.replace(/\.\w+$/,'-snella.webp');const k=file+'@'+(metri||'');if(!TEX.has(k)){
  const t=TL.load(DIR+'texture/'+file+'?v='+VER);t.anisotropy=ANISO;if(srgb)t.colorSpace=THREE.SRGBColorSpace;
  if(metri){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/metri,1/metri)}TEX.set(k,t)}return TEX.get(k)}
/* texture CC0 (Poly Haven) in famiglie nome_diff/_nor/_rough.jpg; lato del tassello di ogni famiglia  */
const SCALA={tufo:1.4,lastre:1.2,legno:.8};
const tex=(nome,srgb)=>{const f=nome.split('_')[0];if(!SCALA[f])console.warn('texture senza scala in SCALA:',f);return texture(nome+'.jpg',{metri:SCALA[f]||1,srgb})};
/* foto ritoccate (muri, pavimento, nicchia): sul telefono la versione a metà risoluzione (file-tel.webp, da tools/foto_telefono.py),
   quattro volte più leggera da decodificare e da tenere in memoria */
const perTelefono=file=>telefono&&file.endsWith('.webp')?file.replace(/\.webp$/,'-tel.webp'):file;
const foto=file=>texture(perTelefono(file));
/* polvere e sporco ai piedi di oggetti e pietre: il colore sfuma verso la polvere del patio negli ultimi h metri sopra il pavimento
   (tutti i pavimenti sono a quota 0). Senza, gli oggetti sembrano appena usciti dal negozio */
const POLVERE=vec3(.56,.51,.44);
/* I nodi si riusano (giro 83): three.js traduce in programma un materiale per ogni grafo di nodi diverso, e due grafi uguali fatti
   di nodi nuovi contano come diversi. Rifatti a ogni materiale erano 1420 traduzioni per 230 programmi veri, secondi di attesa
   all'apertura sul telefono. Si riusano quando il colore di partenza è lo stesso nodo (materialColor, o il colore di vernice()) */
const NODI=new Map(),nodo=(k,f)=>{if(!NODI.has(k))NODI.set(k,f());return NODI.get(k)},idNodo=new WeakMap();let nNodi=0;
const chiave=n=>{if(!idNodo.has(n))idNodo.set(n,++nNodi);return idNodo.get(n)};
function polvere(m,h=.1,forza=.22){const c=m.colorNode||materialColor;if(c===materialColor)m.userData.polvere=true;
  m.colorNode=nodo(`polvere ${chiave(c)} ${h} ${forza}`,()=>{const k=float(1).sub(smoothstep(float(0),float(h),positionWorld.y)).mul(forza);return vec4(mix(c.rgb,POLVERE,k),c.a)});
  m.aoNode=m.aoNode?nodo(`ao ${chiave(m.aoNode)}`,()=>m.aoNode.mul(CIELO_VOL)):CIELO_VOL;return m}
/* luce del cielo per gli oggetti (volume cotto con Blender, tools/cuoci_volume.py; PERCORSO.md giro 42): una texture 3D con, per ogni
   punto della stanza, quanta luce del cielo arriva lì (1 libero, verso 0 vicino ai muri alti, sotto la scala, tra gli oggetti).
   Ogni materiale std e pietra la legge dove si trova e la usa come aoNode: scurisce solo la luce diffusa, il sole resta dinamico.
   Finché la stanza non chiama luceCielo() vale 1 ovunque. Il volume è nelle coordinate della stanza: la posizione nel mondo si riporta
   nella stanza con l'inversa della matrice del gruppo S (nella mappa unica la stanza è spostata e girata) */
/* il volume è un'immagine piana con le fette affiancate, non una texture 3D (giro 152): sull'iPhone un tipo di immagine in più costa circa 180 ms per programma alla prima
   apertura. Si leggono le due fette vicine e si mescolano: stesso risultato. VOL_N: punti in x, y, z e fette per riga */
const VOLUME=new THREE.DataTexture(new Uint8Array([255]),1,1,THREE.RedFormat),VOL_N=uniform(new THREE.Vector4(1,1,1,1));
VOLUME.minFilter=VOLUME.magFilter=THREE.LinearFilter;VOLUME.needsUpdate=true;
const STANZA_INV=new THREE.Matrix4(),VOL_O=uniform(new THREE.Vector3()),VOL_D=uniform(new THREE.Vector3(1,1,1));
const U_INV=uniform(STANZA_INV).onRenderUpdate(()=>STANZA_INV.copy(S.matrixWorld).invert()),PS=U_INV.mul(vec4(positionWorld,1)).xyz;
/* almeno 35%: nei passaggi stretti (la scala del patio) la luce rimbalzata dai muri al sole tiene chiare le pietre più di quanto dica il cielo */
const leggiVolume=p=>Fn(()=>{const N=VOL_N,q=TSL.clamp(p.sub(VOL_O).div(VOL_D).mul(N.xyz).sub(.5),vec3(0),N.xyz.sub(1)).toVar(),j=q.y.floor().toVar(),righe=N.y.div(N.w).ceil(),
  fetta=k=>nodoTexture(VOLUME,TSL.vec2(k.mod(N.w),k.div(N.w).add(.001).floor()).mul(N.xz).add(q.xz).add(.5).div(TSL.vec2(N.w,righe).mul(N.xz)));
  return mix(fetta(j),fetta(min(j.add(1),N.y.sub(1))),q.y.sub(j))})();   /* p nelle coordinate della stanza */
const CIELO_VOL=leggiVolume(PS).r.mul(.65).add(.35);
/* muffa e verde dell'umido su un materiale: quanto (nodo TSL, 0–1, di solito calcolato da posStanza) dice dove; il rumore la spezza in chiazze.
   La stanza lo usa con M.TSL e M.posStanza (posizione nelle coordinate della stanza, valida anche nella mappa unica) */
const MUFFA=vec3(.30,.34,.22);
function muschio(m,quanto,{forza=.8,grana=7}={}){const c=m.colorNode||materialColor,
    n=mx_noise_float(PS.mul(grana)).mul(.5).add(mx_noise_float(PS.mul(grana*3.1)).mul(.25)),
    k=smoothstep(float(.25),float(.75),quanto.add(n)).mul(forza);
  m.colorNode=vec4(mix(c.rgb,MUFFA,k),c.a);return m}

/* ---------- vetri che specchiano la stanza ----------
   Un vetro che non dà su una stanza arredata della mappa riflette ciò che ha davanti. Il riflesso viene da una ripresa a 360° della stanza
   (CubeCamera) fatta una volta sola, quando tutto è arrivato (catturaRiflessi, chiamata dal motore): niente costo a ogni fotogramma.
   La direzione riflessa si corregge con la scatola della stanza (min, max, coordinate della stanza): il riflesso di un muro cade dove deve
   e non "all'infinito". Fresnel: di fronte si vede ancora il vetro (base o la foto), di sbieco quasi solo lo specchio */
const RIFLESSI=[],MAT_RIFLESSO=new Set();
const STANZA_MONDO=new THREE.Matrix4(),U_MONDO=uniform(STANZA_MONDO).onRenderUpdate(()=>STANZA_MONDO.copy(S.matrixWorld));
function sonda(centro,mn,mx){const k=centro.join()+mn.join()+mx.join();let r=RIFLESSI.find(x=>x.k===k);if(r)return r;
  const rt=new THREE.CubeRenderTarget(telefono?256:512,{type:THREE.HalfFloatType,generateMipmaps:false});
  const cam=new THREE.CubeCamera(.05,80,rt);cam.children.forEach(c=>c.layers.enableAll());cam.position.set(...centro);S.add(cam);
  const P=PS,Rl=U_INV.mul(vec4(reflectVector,0)).xyz,t=max(vec3(...mx).sub(P).div(Rl),vec3(...mn).sub(P).div(Rl)),
    dir=U_MONDO.mul(vec4(P.add(Rl.mul(min(min(t.x,t.y),t.z))).sub(vec3(...centro)),0)).xyz;
  r={k,rt,cam,nodo:cubeTexture(rt.texture,dir).rgb};RIFLESSI.push(r);return r}
/* sul telefono (giro 96) e con ?riflessi=0 niente riprese a 360°: costavano all'apertura un centinaio di programmi in più (233 invece
   di 145) e 12 disegni di tutta la mappa, e sull'iPhone la mappa non partiva più. Il vetro resta lucido (riflette la luce d'ambiente)
   e, se ha la foto, mostra la foto con i suoi riflessi veri */
const SENZA_RIFLESSI=new URLSearchParams(location.search).get('riflessi')==='0';
const PIATTI=SENZA_RIFLESSI||telefono;
function riflesso({centro,min:mn,max:mx,map,colore=0x30363c,forza=.9}){
  if(PIATTI){const m=new THREE.MeshStandardNodeMaterial({color:map?0xffffff:colore,roughness:.3,metalness:0,...(map&&{map})});if(map)m.color.multiplyScalar(.85);return m}
  const r=sonda(centro,mn,mx);
  const m=new THREE.MeshStandardNodeMaterial({color:colore,roughness:.6,metalness:0,...(map&&{map})});
  const fr=float(1).sub(normalView.dot(positionViewDirection).abs()).pow(4);
  m.emissiveNode=r.nodo.mul(mix(float(.5),float(1),fr).mul(forza));if(map)m.colorNode=nodoTexture(map).rgb.mul(.2);
  MAT_RIFLESSO.add(m);return m}
/* con WebGPU i programmi di disegno per una destinazione nuova (la ripresa a 360°) si preparano in sottofondo e finché non sono pronti
   gli oggetti vengono saltati: la prima ripresa resta quasi vuota. Si ripete quindi due volte nei primi secondi (costa 6 disegni di tutta la mappa ogni volta: giro 82, erano quattro) */
function riprendi(){let sc=S;while(sc.parent)sc=sc.parent;
  /* via dalla fotografia i vetri (non riflettono se stessi) e i materiali con uscite proprie (mrtNode, nella mappa unica i muri
     che si dissolvono): scrivono solo le normali, e nella texture del riflesso, che ha un'uscita sola, non si disegnano
     (errori WebGL a centinaia; con WebGPU rischiano di far saltare tutta la fotografia) */
  const vetri=[];sc.traverse(o=>{if(o.material&&o.visible&&(MAT_RIFLESSO.has(o.material)||[].concat(o.material).some(m=>m.mrtNode||m.userData.velato))){vetri.push(o);o.visible=false}});
  RIFLESSI.forEach(r=>r.cam.update(R,sc));vetri.forEach(o=>o.visible=true);sporca()}
let primaRipresa=true;
/* ?riflessi=0: niente riprese (le usano gli script di screenshot per i controlli veloci: senza scheda grafica sono 36 disegni di tutta la mappa) */
function catturaRiflessi(){if(!RIFLESSI.length||PIATTI)return;riprendi();if(primaRipresa)[1500,5000].forEach(t=>setTimeout(riprendi,t));primaRipresa=false}
/* file: fette orizzontali affiancate (larghe nx, alte nz, dal basso), origine: il primo punto della griglia, passo in metri */
/* d: valori 0–255 in ordine x, poi z, poi y (fette orizzontali); n e passo come in luceCielo. Per una stanza senza volume cotto basta
   una riga lungo x (giro 83, zona forni: il cielo entra dal portone e dall'arco, al centro della sala ne arriva poco) */
function volumeCielo(d,{origine:[x0,y0,z0],passo,n:[nx,ny,nz]}){const c=Math.max(1,Math.round(Math.sqrt(ny*nz/nx))),w=c*nx,h=Math.ceil(ny/c)*nz,b=d.length/(nx*ny*nz),D=new Uint8Array(w*h*b);
  for(let j=0;j<ny;j++)for(let k=0;k<nz;k++){const a=(k*nx+j*nx*nz)*b;D.set(d.subarray?d.subarray(a,a+nx*b):d.slice(a,a+nx*b),((Math.floor(j/c)*nz+k)*w+j%c*nx)*b)}
  VOL_N.value.set(nx,ny,nz,c);VOLUME.image={data:D,width:w,height:h};VOLUME.needsUpdate=true;
  /* centri dei texel sui punti della griglia */
  VOL_O.value.set(x0-passo/2,y0-passo/2,z0-passo/2);VOL_D.value.set(nx*passo,ny*passo,nz*passo)}
/* colori:true: il file ha tre misure per punto (rosso, verde, blu), che la stanza legge con M.leggiVolume (Laboratorio, giro 111) */
function luceCielo(file,{colori=false,...griglia}){GESTORE.itemStart('volume');const [nx,ny,nz]=griglia.n,c4=colori?4:1;
  /* la texture nasce subito della misura giusta (tutta bianca) e poi si riempie: se la scheda grafica la crea da 1 punto e il file arriva dopo,
     WebGL2 non può più allargarla, e la stanza restava senza luce cotta (giro 111: succedeva una volta ogni tanto, secondo la rete) */
  if(colori)VOLUME.format=THREE.RGBAFormat;volumeCielo(new Uint8Array(nx*ny*nz*c4).fill(255),griglia);
  quando(()=>IL.load(DIR+'texture/'+file+'?v='+VER,img=>{const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
    const g=c.getContext('2d');g.drawImage(img,0,0);const px=g.getImageData(0,0,c.width,c.height).data,d=new Uint8Array(nx*ny*nz*c4);
    for(let j=0;j<ny;j++)for(let k=0;k<nz;k++)for(let i=0;i<nx;i++)for(let q=0;q<c4;q++)d[(i+k*nx+j*nx*nz)*c4+q]=px[4*(k*c.width+j*nx+i)+q];
    volumeCielo(d,griglia);sporca();GESTORE.itemEnd('volume')},
    undefined,e=>{console.error('volume',e);GESTORE.itemEnd('volume')}))}
/* ---------- sala con i faretti (Laboratorio giro 111, Deposito giro 113) ----------
   giorno: la luce diffusa cotta con i rimbalzi, da porte e finestre; sera: i faretti del binario. La luce diretta (cono, distanza, inclinazione
   della superficie) si calcola qui, nei soli materiali della stanza; ombre e rimbalzi sono nel volume (tools/luce_sala.js).
   Non sono luci di three.js: non pesano sul resto della mappa e non usano ombre.
   curva: quanto si comprimono giorno e sera; con la mappa di luce gli angoli scuri sono veri e si possono lasciare più scuri (giro 134).
   file, griglia: come luceCielo; faretti: [x, z, ax, az (rotazione del corpo), forza (1)]; quota: altezza della lente; lampade: intensità della sera.
   Restituisce illumina(materiale) e SERA, che va messo a lampade o a 0 secondo l'ora */
const FASCIO=[Math.cos(.95),Math.cos(.3)];   /* gli stessi angoli in tools/luce_sala.c (C0, C1) */
/* fascio (giro 209, chiostro): i due coseni tra cui la luce si spegne, se non sono faretti stretti; il sesto numero di una lampada è la sua altezza, se non vale quota */
function luceFaretti({file,chiusa=false,griglia,faretti,quota,fascio=FASCIO,passo=.12,ruotata=false,curva:{giorno:[ga,gb,gc],sera:[sa,sb],metallo=0}={giorno:[1.75,.5,.22],sera:[.4,.2]}}){
  luceCielo(file,{colori:true,...griglia});
  /* nella mappa la zona forni è girata di 90°: normali e direzioni si riportano nella sala, come le posizioni (PS) */
  const qui=v=>ruotata?U_INV.mul(vec4(v,0)).xyz:v,NS=qui(TSL.normalWorld),
    /* la normale della forma, senza il rilievo delle foto (giro 160) */
    NF=qui(TSL.normalWorldGeometry.mul(TSL.faceDirection)),VISTA=qui(TSL.cameraPosition.sub(positionWorld)).normalize();
  /* pagina «prima e dopo» (storia/, giro 188): ONDA va da 0 (sala vuota, faretti ancora da montare) a 1 (com'è oggi). Nella mappa non c'è */
  const STORIA=window.GIOCO?.storia?window.GIOCO.luce(file):null;
  const T=TSL,SERA=uniform(0),CHIARO=uniform(1),CALDA=vec3(1,.87,.70),ACCESI=STORIA?SERA.mul(STORIA.accesi??STORIA.onda):SERA,
    /* si legge un passo (12 cm, o meno se il volume è fitto) davanti alla superficie: il lato in ombra di un oggetto legge l'ombra, quello in luce la luce */
    V=leggiVolume(PS.add(NF.mul(passo))),
    /* la luce misurata nel volume si comprime come fa l'occhio (e la fotocamera di Francesco): gli angoli lontani dalle porte restano leggibili,
       accanto alle porte non si brucia */
    luceG=v=>v.mul(ga).div(v.add(gb)).add(gc),luceS=g=>g.mul(sa).div(g.add(sb)),GIORNO=luceG(V.r),
    /* sera, luce rimbalzata: nel volume è in radice; la stessa compressione toglie lo sbalzo tra il muro sotto un faretto e il centro della sala */
    RIMBALZO=luceS(V.g.mul(V.g));
  const VERSI=faretti.map(([,,ax,az])=>new THREE.Vector3(-Math.sin(az),-Math.cos(ax)*Math.cos(az),Math.sin(ax)).normalize()),
    DIREZIONI=T.uniformArray(VERSI.map(a=>new THREE.Vector4(a.x,a.y,a.z,0)),'vec4'),LENTI=T.uniformArray(faretti.map(([x,z,,,forza=1,y=quota],i)=>new THREE.Vector4(x+VERSI[i].x*.1,y+VERSI[i].y*.1,z+VERSI[i].z*.1,forza)),'vec4');
  /* x: luce diffusa; y: riflesso lucido (marmi, piastrelle e metalli con i faretti accesi: i lampi sul pavimento delle foto) */
  /* luce radente (giro 160): vicino alle lampade a muro i granelli dell'intonaco passavano di netto da luce a buio, a puntini. Il rilievo conta sempre meno quanto più la luce sfiora
     la superficie, e la luce media resta quella della forma */
  const diretta=T.Fn(()=>{const radente=d=>{const g=d.dot(nf).toVar();return max(max(g,0).add(d.dot(nv).sub(g).mul(T.saturate(g.mul(2.5)))),0)};const e=T.vec2(0).toVar(),oc=VISTA.toVar(),nv=NS.toVar(),nf=NF.toVar(),
      /* mai zero alla zero (giro 164): con la ruvidezza a 1 l'esponente è 0, e dove la luce arriva da dietro anche la base; l'iPhone risponde con un numero non valido, cioè nero */
      a2=max(T.roughness.pow(4),.002).toVar(),lucido=float(2).div(a2).sub(2).toVar();
    /* un ciclo su due elenchi (giro 144): prima il conto era ripetuto per esteso per ogni faretto in ogni materiale, e i programmi erano lunghi il doppio */
    T.Loop(faretti.length,({i})=>{const D=DIREZIONI.element(i),L4=LENTI.element(i),l=L4.xyz.sub(PS).toVar(),r=l.length().toVar(),d=l.div(r).toVar(),
        f=smoothstep(fascio[0],fascio[1],d.dot(D.xyz).negate()).mul(radente(d)).div(r.mul(r).add(1)).mul(L4.w).toVar();
      e.addAssign(T.vec2(f,f.mul(max(d.add(oc).normalize().dot(nv),.0001).pow(lucido)).mul(lucido.add(2)).mul(.005)))});
    return e})().toVar();
  /* un metallo quasi non ha colore suo: riflette. Senza questo le cromature di sera venivano bianche come vernice */
  const opaco=metallo?T.diffuseColor.rgb.mul(T.metalness.mul(metallo).oneMinus()):T.diffuseColor.rgb;
  const LUCE_SERA=T.materialEmissive.add(opaco.mul(diretta.x.mul(V.b).add(RIMBALZO)).add(diretta.y.mul(V.b)).mul(CALDA).mul(ACCESI));
  /* superfici grandi con la loro mappa di luce (giro 134, prova/stanze/laboratorio_luce.js): tre fasce in un'immagine, giorno a colori, sera rimbalzata
     a colori, faretti visti. Dove il punto non è su una carta (spalle dei vani, bordi dei piani) l'attributo 'luce' porta
     direttamente giorno e sera: niente volume qui, sarebbe una texture in più (sono 14 su 16, vedi CLAUDE.md).
     aoNode è un numero solo: la tinta del giorno (il legno e l'ocra del patio che si riflettono sui muri bianchi) va nel colore, e di sera si spegne */
  /* aperture (facoltative): {o, u, v, c} rettangoli di porte e finestre con il loro colore. Di giorno si specchiano nelle superfici lucide: il raggio riflesso
     incontra il rettangolo, e il bordo sfuma con la ruvidezza e la distanza. Un conto di poche righe al posto delle riprese a 360° (giro 135) */
  /* ovunque: ogni punto ha la sua luce, anche quelli senza carta (giro 155, Blender): lì l'attributo porta giorno, sera rimbalzata e, sotto lo 0,9, quanto si vedono i faretti */
  const oc=n=>chiusa?n.mul(OCCHIO):n;
  const cotta=(file,aperture=[],ovunque=false)=>{const t=IL_LUCE(file),L=T.attribute('luce','vec3'),su=T.step(.99,L.z).toVar(),fuori=L.x,leggi=(t,k)=>nodoTexture(t,T.vec2(L.x,L.y.add(k).div(3))).rgb,vuota=STORIA?.vuota?IL_LUCE(STORIA.vuota):null,fascia=k=>vuota?mix(leggi(vuota,k),leggi(t,k),STORIA.onda):leggi(t,k),
      LU=vec3(.2126,.7152,.0722),g=fascia(0).toVar(),e=fascia(1).toVar(),lg=g.dot(LU).toVar(),
      v=mix(fuori,lg.div(.7),su),ao=luceG(v),tinta=mix(vec3(1),g.div(max(lg,.02)),su.mul(T.saturate(SERA.mul(2)).oneMinus())),
      e2=e.mul(e),le=e2.dot(LU).toVar(),rim=mix(vec3(luceS(L.y)),e2.div(max(le,.0005)).mul(luceS(le)),su),visti=mix(ovunque?T.saturate(L.z.div(.9)):float(1),fascia(2).r,su),
      sera=T.materialEmissive.add(opaco.mul(vec3(diretta.x.mul(visti)).add(rim)).add(diretta.y.mul(visti)).mul(CALDA).mul(ACCESI)),colori=new Map(),
      specchi=T.Fn(()=>{const s=vec3(0).toVar(),oc=VISTA.toVar(),n=NS.toVar(),r=oc.negate().reflect(n).toVar(),fr=oc.dot(n).max(0).oneMinus().pow(5).mul(.96).add(.04).toVar();
        for(const {o,u,v:z,c} of aperture){const U=new THREE.Vector3(...u),Z=new THREE.Vector3(...z),lu=U.length(),lz=Z.length();U.divideScalar(lu);Z.divideScalar(lz);const N3=U.clone().cross(Z),k=vec3(N3.x,N3.y,N3.z),O=vec3(...o),
            t=O.sub(PS).dot(k).div(r.dot(k)).toVar(),q=PS.add(r.mul(t)).sub(O).toVar(),w=t.abs().mul(T.roughness.mul(T.roughness)).mul(1.5).add(.015).toVar(),dentro=(a,l)=>smoothstep(w.negate(),w,a).mul(smoothstep(w.negate(),w,float(l).sub(a)));
          s.addAssign(vec3(...c).mul(dentro(q.dot(vec3(U.x,U.y,U.z)),lu)).mul(dentro(q.dot(vec3(Z.x,Z.y,Z.z)),lz)).mul(T.step(0,t)).mul(T.min(1,float(.05).div(w).add(.35))))}
        return s.mul(fr).mul(CHIARO).mul(T.saturate(lg.mul(1.6)))})(),
      vesti=em=>m=>{const c=m.colorNode||materialColor;if(!colori.has(c))colori.set(c,(q=>vec4(q.rgb.mul(tinta),q.a))(vec4(c).toVar()));m.colorNode=colori.get(c);m.aoNode=oc(ao);m.emissiveNode=oc(em);return m};
    return[vesti(sera),vesti(sera.add(specchi))]};
  const GIORNO_=oc(GIORNO),SERA_=oc(LUCE_SERA);
  const illumina=m=>{m.aoNode=GIORNO_;m.emissiveNode=SERA_;return m};
  /* tutti gli oggetti della stanza, anche i modelli che arrivano dopo (zona forni, giro 137) */
  const tutto=salvo=>{ILLUMINA=m=>{if(m.isMeshStandardNodeMaterial&&!salvo.has(m)&&!m.userData.illuminato){m.userData.illuminato=true;illumina(m)}return m};S.traverse(o=>{if(o.isMesh)[].concat(o.material).forEach(ILLUMINA)})};
  return {SERA,CHIARO,cotta,tutto,illumina}}
let ILLUMINA=null;
/* immagine di misure, non di colori: niente sRGB, niente ripetizione né versioni ridotte, la prima riga in basso */
function IL_LUCE(file){const t=TL.load(DIR+'texture/'+file+'?v='+VER);t.flipY=false;t.colorSpace=THREE.NoColorSpace;t.generateMipmaps=false;t.minFilter=t.magFilter=THREE.LinearFilter;return t}
/* piastrelle di pietra beige-rosata, semilucida (ambientCG), da 40 cm (Francesco), di Laboratorio e Deposito: dritte (nodo 0–1) dice dove sono diritte,
   altrove sono in diagonale (foto). Ognuna prende un pezzo diverso della lastra, con un tono un po' suo; fughe sottili, un po' più scure e appena incavate (foto, giro 133) */
/* il tono è quello dello Studio, approvato da Francesco (giro 150): le tre sale hanno lo stesso pavimento, si cambia solo qui */
function piastrelle(dritte){const T=TSL,P=positionWorld,N=mx_noise_float,q=P.xz,dg=T.vec2(q.x.add(q.y),q.x.sub(q.y)).mul(Math.SQRT1_2),u=mix(dg,q,dritte).div(.40),
    id=u.floor(),f=u.fract(),b=min(min(f.x,f.x.oneMinus()),min(f.y,f.y.oneMinus())),dentro=smoothstep(.004,.012,b),
    h=T.hash(id.x.add(id.y.mul(57)).add(4000)).toVar(),n=N(P.mul(1.7)).toVar(),
    lastra=nodoTexture(texture('lab_piastrella.webp',{metri:1}),f.mul(.46).add(T.vec2(h,h.mul(7.3).fract()))).rgb;
  return {map:null,colorNode:vec4(mix(vec3(.33,.28,.215),mix(vec3(.462,.397,.305),lastra,.62).mul(mix(vec3(.91,.92,.94),vec3(1.07,1.03,.97),h)).mul(n.mul(.06).add(1)),dentro).mul(vec3(1.06,.97,.84)),1),
    roughnessNode:mix(float(.9),float(.34).add(n.mul(.10)).add(h.mul(.06)),dentro),normalNode:T.bumpMap(dentro.mul(.0012))}}

/* ---------- tanti pezzi in una mesh sola (Deposito, giro 113) ----------
   Una stanza piena di cose vere sono centinaia di pezzi e decine di materiali: qui ogni gruppo di oggetti è una mesh, e colore, ruvidezza, metallo,
   usura e venatura (pino, cartone, truciolato: i tre canali di dep_dettagli.webp) stanno nei vertici. Un materiale, un programma, un disegno.
   Sostanza: {c: colore, r: ruvidezza, m: metallo, u: usura, p: polvere sulle facce in alto, g: [pino, cartone, truciolato]} oppure solo il colore.
   Ogni pezzo ha la base in (x, y0, z) e gira attorno a quel punto: rot = [y, x, z]. UV in metri, con la venatura lungo il lato più lungo.
   con(x, y, z, ry, f): dentro f le coordinate sono quelle di un oggetto spostato e girato; mesh(padre) chiude il gruppo.
   Nel gioco della gatta la mesh ricorda i pezzi che la compongono, e gatta/riconosci.js ne ricava gli oggetti che possono cadere (giro 181). mobile(f, {intero}): ciò che
   disegna f è un oggetto solo; intero: non si rompe (plastica, latta). Nella mappa non cambia niente */
function materialePezzi(){const m=new THREE.MeshStandardNodeMaterial({roughness:1,metalness:1});m.name='pezzi';
  return Object.assign(m,nodo('pezzi',()=>{const T=TSL,P=positionWorld,t=T.attribute('tinta','vec4'),d=T.attribute('dati','vec4'),g=T.attribute('grana','vec4'),
    det=nodoTexture(texture('dep_dettagli.webp',{metri:.8,srgb:false})).rgb.mul(2).sub(1),k=T.dot(det,g.xyz).add(1),
    n1=mx_noise_float(P.mul(3.1)).toVar(),n2=mx_noise_float(P.mul(17)).toVar(),
    sporco=smoothstep(.05,.7,n1.add(n2.mul(.35))).mul(d.z),su=smoothstep(.6,.95,TSL.normalWorld.y).mul(d.w).mul(n2.mul(.5).add(.75)).toVar(),
    base=t.rgb.mul(t.rgb).mul(k).mul(n1.mul(.09).add(1)).mul(float(1).sub(sporco.mul(.28)));
    return {colorNode:vec4(mix(base,POLVERE,su.mul(.45)),1),roughnessNode:min(float(1),d.x.add(n2.mul(.06)).add(sporco.mul(.2)).add(su.mul(.4))),metalnessNode:d.y.mul(su.mul(.6).oneMinus())}}))}
let MAT_PEZZI=null;
function pezzi(){
  const V=[],N=[],U=[],TI=[],DA=[],GR=[],I=[],mx=new THREE.Matrix4(),mq=new THREE.Quaternion(),me=new THREE.Euler(),v=new THREE.Vector3(),uno=new THREE.Vector3(1,1,1),col=new THREE.Color(),mn=new THREE.Matrix3();
  let base=new THREE.Matrix4(),PAR=[],TIPO=0,GRU=0,inMobile=0,INTERO=false;const b8=x=>Math.max(0,Math.min(255,Math.round(x*255)));
  function agg(g,s,x,y,z,rot=[0,0,0],scala){
    if(window.GIOCO){PAR.push([I.length,TIPO||(g.type==='LatheGeometry'?1:0),(s.m??0)>.25,inMobile,INTERO]);TIPO=0}
    if(typeof s==='number')s={c:s};mx.compose(v.set(x,y,z),mq.setFromEuler(me.set(rot[1]||0,rot[0]||0,rot[2]||0,'YXZ')),uno).premultiply(base);mn.getNormalMatrix(mx);
    const q=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv,k=V.length/3;col.set(s.c);
    const ti=[b8(Math.sqrt(col.r)),b8(Math.sqrt(col.g)),b8(Math.sqrt(col.b)),255],da=[b8(s.r??.65),b8(s.m??0),b8(s.u??.4),b8(s.p??.6)],gr=[...(s.g||[0,0,0]).map(b8),0];
    /* conti scritti per esteso (giro 158): è il ciclo più battuto all'apertura, con gli oggetti di three.js costava il doppio */
    const m=mx.elements,w=mn.elements,P3=q.array,N3=n.array,U2=uv.array,ku=k*.137%1,kv=k*.071%1,[t0,t1,t2,t3]=ti,[d0,d1,d2,d3]=da,[g0,g1,g2,g3]=gr;
    for(let i=0,j=0,u=0;i<q.count;i++,j+=3,u+=2){const X=P3[j],Y=P3[j+1],Z=P3[j+2],A=N3[j],B=N3[j+1],C=N3[j+2];V.push(m[0]*X+m[4]*Y+m[8]*Z+m[12],m[1]*X+m[5]*Y+m[9]*Z+m[13],m[2]*X+m[6]*Y+m[10]*Z+m[14]);
      let a=w[0]*A+w[3]*B+w[6]*C,b=w[1]*A+w[4]*B+w[7]*C,c=w[2]*A+w[5]*B+w[8]*C;const l=Math.sqrt(a*a+b*b+c*c);if(l>0){a/=l;b/=l;c/=l}else{a=0;b=1;c=0}N.push(a,b,c);U.push(U2[u]+ku,U2[u+1]+kv);TI.push(t0,t1,t2,t3);DA.push(d0,d1,d2,d3);GR.push(g0,g1,g2,g3)}
    if(g.index){const J=g.index.array;for(let i=0;i<J.length;i++)I.push(k+J[i])}else for(let i=0;i<q.count;i++)I.push(k+i);
    return P}
  /* scatola con UV in metri; smusso: raggio degli spigoli (cuscini, polistirolo) */
  const scatola=(w,h,d,smusso)=>geo(`pz${w},${h},${d},${smusso||0}`,()=>{const g=smusso?new RoundedBoxGeometry(w,h,d,1,Math.min(smusso,w/2.01,h/2.01,d/2.01)):new THREE.BoxGeometry(w,h,d),
      D=[w,h,d],l=D.indexOf(Math.max(w,h,d)),q=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
    for(let i=0;i<q.count;i++){const c=[q.getX(i),q.getY(i),q.getZ(i)],nn=[n.getX(i),n.getY(i),n.getZ(i)].map(Math.abs),k=nn.indexOf(Math.max(...nn)),a=[0,1,2].filter(j=>j!==k),vv=a.includes(l)?l:a[1],uu=a.find(j=>j!==vv);uv.setXY(i,c[uu],c[vv])}
    return g.translate(0,h/2,0)});
  const metriTondi=(g,r,h)=>{const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*r*6.28,uv.getY(i)*h);return g};
  const P={agg,
    b:(w,h,d,s,x,y0,z,rot,smusso)=>(TIPO=3,agg)(scatola(w,h,d,smusso),s,x,y0,z,rot),
    /* cilindro: rb raggio in basso, aperto: senza coperchi */
    c:(r,h,s,x,y0,z,{rb=r,seg=14,rot,aperto=false}={})=>(TIPO=rot?0:2,agg)(geo(`pzc${r},${h},${rb},${seg},${aperto}`,()=>metriTondi(new THREE.CylinderGeometry(r,rb,h,seg,1,aperto),r,h).translate(0,h/2,0)),s,x,y0,z,rot),
    /* tornito: profilo [[raggio, quota], ...] per la scala k (ceramiche, secchi) */
    t:(prof,s,x,y0,z,k=1,{seg=k<.16?11:16,rot}={})=>(TIPO=1,agg)(geo(`pzt${prof},${k},${seg}`,()=>metriTondi(new THREE.LatheGeometry(prof.map(([r,h])=>new THREE.Vector2(r*k,h*k)),seg),.1,.3)),s,x,y0,z,rot),
    /* sacco, straccio, busta: una palla schiacciata e ammaccata con la base piana; pieghe morbide (giro 133), o a spigoli
       come la carta accartocciata (carta: true) */
    s:(w,h,d,s,x,y0,z,{ry=0,seme=1,ammacca=.22,quadro=.55,carta=false}={})=>agg(geo(`pzs${w},${h},${d},${seme},${ammacca},${quadro},${carta}`,()=>{const g=new THREE.SphereGeometry(1,...(Math.max(w,h,d)<.2?[10,7]:carta?[20,14]:ammacca>.4?[24,16]:[18,12])),q=g.attributes.position,p=x=>Math.sign(x)*Math.abs(x)**quadro;
      for(let i=0;i<q.count;i++){const X=q.getX(i),Y=q.getY(i),Z=q.getZ(i),e=carta?1+ammacca*(2*rumore3(X*2.1+9,Y*2.1+9,Z*2.1+9,seme)-1)+ammacca*.5*(2*rumore3(X*5+9,Y*5+9,Z*5+9,seme+5)-1):1+ammacca*.8*(2*rumore3(X*1.9+9,Y*1.9+9,Z*1.9+9,seme)-1)-Math.min(.5,ammacca)*.34*Math.abs(2*rumore3(X*3.1+9+Y,Y*2.2+9,Z*3.1+9-Y,seme+5)-1)+Math.min(.5,ammacca)*.12*(2*rumore3(X*7+9,Y*4+9,Z*7+9,seme+3)-1);
        q.setXYZ(i,p(X)*w/2*e,Math.max(0,(p(Y)*e+1)*h/2),p(Z)*d/2*e)}
      g.computeVertexNormals();return metriTondi(g,w/2,h)}),s,x,y0,z,[ry]),
    tubo:(punti,r,s,seg)=>agg(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punti.map(a=>new THREE.Vector3(...a)),false,'catmullrom',.05),seg||punti.length*4,r,6,false),s,0,0,0),
    /* dove finisce un punto, nelle coordinate della stanza (per posare lì qualcosa fatto con altri attrezzi) */
    verso:ry=>ry+Math.atan2(base.elements[8],base.elements[0]),   /* il giro nella stanza di un pezzo che qui è girato di ry */
    punto:(x,y,z)=>new THREE.Vector3(x,y,z).applyMatrix4(base).toArray(),
    con(x,y,z,ry,f){const prima=base;base=prima.clone().multiply(new THREE.Matrix4().makeRotationY(ry).setPosition(x,y,z));f(P);base=prima;return P},
    mobile(f,{intero=false}={}){if(inMobile||!window.GIOCO)f(P);else{inMobile=++GRU;INTERO=intero;f(P);inMobile=0;INTERO=false}return P},
    mesh(p=S){const g=new THREE.BufferGeometry(),a=(k,A,n)=>g.setAttribute(k,new THREE.Float32BufferAttribute(A,n)),u=(k,A)=>g.setAttribute(k,new THREE.BufferAttribute(new Uint8Array(A),4,true));
      a('position',V,3);a('normal',N,3);a('uv',U,2);u('tinta',TI);u('dati',DA);u('grana',GR);
      /* via i triangoli schiacciati (punte dei torniti, fondi piatti dei sacchi) */
      const J=[],TR=[];let kp=0;for(let i=0;i<I.length;i+=3){while(kp<PAR.length&&PAR[kp][0]===i){const [,...d]=PAR[kp++];TR.push([J.length,0,...d])}const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,x=V[a],y=V[a+1],z=V[a+2],ex=V[b]-x,ey=V[b+1]-y,ez=V[b+2]-z,fx=V[c]-x,fy=V[c+1]-y,fz=V[c+2]-z,m=ey*fz-ez*fy,n=ez*fx-ex*fz,o=ex*fy-ey*fx;if(m*m+n*n+o*o>1e-18){J.push(I[i],I[i+1],I[i+2]);if(TR.length)TR[TR.length-1][1]+=3}}
      g.setIndex(J);
      const o=metti(p,g,MAT_PEZZI??=materialePezzi());if(TR.length)o.userData.parti=TR.filter(t=>t[1]);PAR=[];[V,N,U,TI,DA,GR,I].forEach(l=>{l.length=0});return o}};
  return P}
function pietra(nome,colore,o={}){return polvere(new THREE.MeshStandardNodeMaterial({map:tex(nome+'_diff',true),normalMap:tex(nome+'_nor',false),
  roughnessMap:tex(nome+'_rough',false),color:colore,normalScale:new THREE.Vector2(o.rilievo??1,o.rilievo??1),side:THREE.DoubleSide}))}
/* la texture del legno è molto scura: si schiariscono moltiplicando il colore */
const piu=(m,k)=>(m.color.multiplyScalar(k),m);
const std=(color,o={})=>polvere(new THREE.MeshStandardNodeMaterial({color,roughness:.8,...o}));
/* materiali comuni, creati solo se una stanza li usa (così non si scaricano texture inutili); la stanza può aggiungerne altri a M.MAT */
const FABBRICA={
  tufo:()=>pietra('tufo',0xe8d6b8,{rilievo:1.6}),
  parapetto:()=>pietra('tufo',0x8a8476,{rilievo:3}),
  calce:()=>pietra('tufo',0xb8ab96,{rilievo:.5}),
  /* per le stanze al chiuso, finché non arrivano le foto: intonaco chiaro, lastre di pietra, arredi dello scan in grigio */
  intonaco:()=>pietra('tufo',0xf0e8dc,{rilievo:.35}),
  lastre:()=>pietra('lastre',0xc8bba8),
  mobili:()=>std(0x9a958e,{roughness:.7}),
  tufoChiaro:()=>conci(0xf6dcb4,{seme:11})
};
const MAT=new Proxy({},{get:(o,k)=>o[k]??=FABBRICA[k]?.()});

/* muro a conci: filari da 27 cm, conci di lunghezza diversa sfalsati, giunti di malta incavati. Disegnato in canvas sopra la texture del tufo
   (la pietra è la CC0 di Poly Haven, i giunti li disegna il codice); tassello di 2,7 m, ripetibile */
function conci(colore,o={}){
  const T=2.7,N=10,H=T/N,PX=380,w=Math.round(T*PX),h=w,c=document.createElement('canvas'),cb=document.createElement('canvas');c.width=c.height=cb.width=cb.height=w;
  const g=c.getContext('2d'),gb=cb.getContext('2d');let k=o.seme||7;const r=()=>{k=(k*16807)%2147483647;return k/2147483647};
  const m=new THREE.MeshStandardMaterial({color:colore,roughness:.92,side:THREE.DoubleSide,normalMap:tex('tufo_nor',false),roughnessMap:tex('tufo_rough',false),
    normalScale:new THREE.Vector2(1.2,1.2)});
  gb.fillStyle='#fff';gb.fillRect(0,0,w,h);
  /* le texture si creano subito sulle tele vuote e si aggiornano quando il disegno è pronto: così il materiale non va ricompilato */
  const tela=cv=>{const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/T,1/T);t.anisotropy=ANISO;return t};
  m.map=tela(c);m.map.colorSpace=THREE.SRGBColorSpace;m.bumpMap=tela(cb);m.bumpScale=1.2;
  GESTORE.itemStart('conci');
  new THREE.ImageLoader().load(DIR+'texture/tufo_diff'+(SNELLA?'-snella.webp':'.jpg')+'?v='+VER,im=>{
    g.drawImage(im,0,0,w,h);
    const G=Math.max(3,Math.round(.008*PX));
    for(let row=0;row<N;row++){
      const y=row*H*PX,hh=H*PX;let L=[],sum=0;while(sum<T-.3){const l=.42+r()*.4;L.push(l);sum+=l}
      const last=T-sum;if(last<.3){L[L.length-1]+=last}else L.push(last);const tot=L.reduce((a,b)=>a+b);L=L.map(l=>l*T/tot);
      let x=-(r()*.5)*PX;
      L.forEach(l=>{const bw=l*PX,t=(r()-.5)*.16;
        g.fillStyle=t>0?`rgba(255,240,215,${t*1.1})`:`rgba(70,45,25,${-t*1.4})`;g.fillRect(x,y,bw,hh);
        /* bordo del concio un po' più chiaro in alto, giunto scuro sotto e di lato */
        g.fillStyle='rgba(96,70,48,.5)';g.fillRect(x,y+hh-G,bw,G);g.fillRect(x+bw-G,y,G,hh);
        g.fillStyle='rgba(255,246,228,.22)';g.fillRect(x,y,bw-G,Math.max(1,G*.4));
        gb.fillStyle='#555';gb.fillRect(x,y+hh-G,bw,G);gb.fillRect(x+bw-G,y,G,hh);
        x+=bw});
    }
    /* sbeccature e macchie scure sparse */
    for(let i=0;i<260;i++){const x=r()*w,y=r()*h,rr=(.004+r()*.02)*PX;g.fillStyle=`rgba(80,56,36,${.06+r()*.16})`;g.beginPath();g.ellipse(x,y,rr*1.6,rr,r()*3,0,6.3);g.fill()}
    m.map.needsUpdate=m.bumpMap.needsUpdate=true;sporca();
    GESTORE.itemEnd('conci')},undefined,e=>{console.error('conci',e);GESTORE.itemEnd('conci')});
  return m}

/* faretto (SpotLight) che si accende a una certa ora: da, verso nelle coordinate della stanza; angolo mezza apertura (radianti).
   Acceso dalle `dalle` alle `alle` (di notte: dalle 19 alle 6). Spento ha intensità 0 ma resta nella scena: accenderlo non ricompila i materiali.
   Ombre ferme come quelle del sole: si ridisegnano quando si accende e quando arriva un modello. ombra:false per le luci piccole senza ombre
   (applique della zona forni, giro 57): allora conviene distanza (metri), perché senza ombre la luce passa i muri */
const FARETTI=new Set();
/* rimbalzo: {da, verso, colore, intensita} la luce che il muro colpito dal faretto rimanda nella stanza: una luce larghissima (quasi mezza
   sfera, che sfuma verso i bordi come una superficie opaca) sulla chiazza illuminata, rivolta verso la stanza, con ombre morbide: arriva solo
   dove il muro "vede" (non dietro i muretti né dentro gli oggetti) e non illumina il muro da cui parte. Si accende con il faretto */
/* intensita: un numero, o una funzione dell'ora (per una luce sempre accesa che cambia dal giorno alla sera); lontano: fin dove fa ombra;
   morbida: raggio della sfumatura dell'ombra; mappa: lato della mappa delle ombre in pixel (di solito 1024 sul telefono, 2048 sul computer) */
function faretto({da,verso,colore=0xffc98a,intensita=6,angolo=.55,penombra=.6,dalle=19,alle=6,rimbalzo,ombra=true,distanza=0,lontano=8,morbida=1,mappa,nome}){
  /* nome: per soloLuci (nuova/motore.js); se la luce è già riservata si riempie quella */
  const l=RISERVATE[nome]||new THREE.SpotLight();if(nome)l.name=nome;l.color.set(colore);l.intensity=0;l.distance=distanza;l.angle=angolo;l.penumbra=penombra;l.decay=2;l.position.set(...da);l.target.position.set(...verso);
  l.castShadow=ombra;l.shadow.mapSize.setScalar(mappa??(telefono?1024:2048));l.shadow.bias=-.0005;l.shadow.normalBias=.02;
  l.shadow.camera.near=.05;l.shadow.camera.far=lontano;l.shadow.radius=morbida;l.shadow.autoUpdate=false;l.shadow.camera.layers.enableAll();
  S.add(l,l.target);if(ombra)FARETTI.add(l);
  let r=null;if(rimbalzo){r=RISERVATE.riflesso||new THREE.SpotLight();r.name='riflesso';r.color.set(rimbalzo.colore??0xf0b088);r.intensity=0;r.distance=10;r.angle=1.4;r.penumbra=1;r.decay=2;r.position.set(...rimbalzo.da);r.target.position.set(...rimbalzo.verso);
    r.castShadow=rimbalzo.ombra!==false;r.shadow.mapSize.setScalar(telefono?512:1024);r.shadow.radius=6;r.shadow.bias=-.001;r.shadow.normalBias=.03;
    r.shadow.camera.near=.05;r.shadow.camera.far=10;r.shadow.autoUpdate=false;r.shadow.camera.layers.enableAll();S.add(r,r.target);if(r.castShadow)FARETTI.add(r)}
  allOra(h=>{const on=h>=dalle||h<alle,v=on?(typeof intensita==='function'?intensita(h):intensita):0;if(l.intensity!==v){l.intensity=v;if(ombra)l.shadow.needsUpdate=true;
    if(r){r.intensity=on?rimbalzo.intensita:0;r.shadow.needsUpdate=true}sporca()}});return l}
/* modelli 3D CC0 di Poly Haven (prova/modelli/<nome>/): un file si scarica una volta sola, ogni uso ne riceve una copia */
const MODELLI={};
/* le ombre (faretti, e con dopoModelli quelle del sole) si ridisegnano una volta sola quando smettono di arrivare modelli (giro 82):
   una per modello, nei primi secondi, erano decine di ridisegni di tutta la mappa per ogni luce */
let tOmbre=0;const ombreFaretti=()=>{clearTimeout(tOmbre);tOmbre=setTimeout(()=>{FARETTI.forEach(l=>l.shadow.needsUpdate=true);dopoModelli();sporca()},250)};
const caricaModello=nome=>MODELLI[nome]??=new Promise(ok=>quando(()=>ok(GL.loadAsync(`${DIR}modelli/${nome}/${nome}.gltf?v=${VER}`)),'modelli/'+nome)).then(g=>{g.scene.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.material=polvere(aNodi(o.material))}});return g.scene});
/* p: dove metterlo (un gruppo di zona, per l'evidenziazione); di solito la stanza */
/* gioco della gatta: un modello piccolo può essere spinto e rotto, e i suoi vertici devono essere numeri semplici (nei glTF sono compressi e intrecciati).
   Si fa prima di disegnarlo, così il programma grafico è uno solo */
function sciogli(m){const q=new THREE.Box3().setFromObject(m).getSize(new THREE.Vector3());if(Math.max(q.x,q.y,q.z)>.75)return;
  m.traverse(o=>{const g=o.geometry;if(!o.isMesh||g.userData.sciolta)return;g.userData.sciolta=true;for(const k in g.attributes){const a=g.attributes[k],z=a.itemSize;if(!a.isInterleavedBufferAttribute&&!a.normalized&&a.array instanceof Float32Array)continue;
    const A=new Float32Array(a.count*z);for(let i=0;i<a.count;i++)for(let e=0;e<z;e++)A[i*z+e]=a.getComponent(i,e);g.setAttribute(k,new THREE.BufferAttribute(A,z))}})}
function modello(nome,uso,p=S){GESTORE.itemStart('modello-'+nome);CARICHI.modelli++;
  caricaModello(nome).then(sc=>{const m=sc.clone();uso(m);if(window.GIOCO){m.userData.modello=nome;sciogli(m)}if(ILLUMINA)m.traverse(o=>{if(o.isMesh)[].concat(o.material).forEach(ILLUMINA)});p.add(m);ombreFaretti();CARICHI.modelli--;return dopoModello(m)?.then(ombreFaretti)}).catch(e=>console.error(nome,e)).finally(()=>GESTORE.itemEnd('modello-'+nome))}
/* tante copie di un modello in una chiamata di disegno per pezzo del modello (giro 80: le ceramiche degli scaffali).
   pose = [[posizione, rotazione (Euler), scala (numero o Vector3), colore?], ...]: il colore moltiplica la texture (bianco = com'è).
   o.materiale(m): per cambiare il materiale del modello prima delle copie (una volta sola per modello); o.fatto(copie): appena ci sono */
function copieModello(nome,p,pose,o={}){if(!pose.length)return;GESTORE.itemStart('copie-'+nome);
  caricaModello(nome).then(sc=>{const attese=[];sc.updateMatrixWorld(true);sc.traverse(me=>{if(!me.isMesh)return;
      const g=me.geometry.clone().applyMatrix4(me.matrixWorld),m=o.materiale?o.materiale(me.material):me.material,im=copie(p,g,m,pose);
      if(pose.some(q=>q[3]!=null)){const c=new THREE.Color();pose.forEach((q,i)=>im.setColorAt(i,q[3]!=null?c.set(q[3]):c.set(0xffffff)));im.instanceColor.needsUpdate=true}
      o.fatto?.(im);attese.push(dopoModello(im))});ombreFaretti();return Promise.all(attese).then(ombreFaretti)}).catch(e=>console.error(nome,e)).finally(()=>GESTORE.itemEnd('copie-'+nome))}

/* materiale del glTF (MeshStandardMaterial) rifatto come materiale a nodi, per dargli la luce del cielo e la polvere */
const aNodi=m=>{if(m.isNodeMaterial)return m;const n=new THREE.MeshStandardNodeMaterial();
  for(const k of ['name','map','normalMap','roughnessMap','metalnessMap','aoMap','aoMapIntensity','emissiveMap','roughness','metalness','alphaTest','transparent','opacity','side','vertexColors'])n[k]=m[k];
  n.color.copy(m.color);n.emissive.copy(m.emissive);n.normalScale.copy(m.normalScale);return n};

/* vernice su lamiera (forni, scaffali, cabine; giro 71): una tinta unita con un lucido unico sembra plastica. Qui il tono e il lucido
   cambiano a chiazze larghe (usura, ditate), una buccia d'arancia finissima rompe i riflessi, sulle facce rivolte in alto si posa la
   polvere (chiara e opaca) e ai piedi resta quella di polvere(). metallo per acciaio e alluminio (ruvido più basso), buccia 0 per le
   superfici lisce, buccia alta per i refrattari. Coordinate del mondo: gli oggetti non si muovono */
function vernice(color,{ruvido=.55,metallo=0,...o}={}){return verniciato(new THREE.MeshStandardNodeMaterial({color,roughness:ruvido,metalness:metallo}),o)}
/* la stessa vernice su un materiale che c'è già (Laboratorio, giro 111): colore, ruvidezza e metallo restano i suoi */
function verniciato(m,{usura=1,polvere:pv=1,buccia=1}={}){
  /* i parametri stanno nel materiale (userData), non nel grafo: un solo programma per tutte le vernici (giro 97; prima ~40) */
  Object.assign(m.userData,{usura,polvereSu:.38*pv,buccia:.0025*buccia});
  Object.assign(m,nodo('vernice',nodiVernice));return polvere(m)}
function nodiVernice(){const p=positionWorld,N=TSL.normalWorld,ref=k=>TSL.materialReference('userData.'+k,'float'),
    usura=ref('usura'),pv=ref('polvereSu'),buccia=ref('buccia'),
    n1=mx_noise_float(p.mul(3.1)),n2=mx_noise_float(p.mul(17)),chiazze=smoothstep(.05,.7,n1.add(n2.mul(.35))).mul(usura),
    /* colature: rumore stirato in verticale, più fitte in basso */
    rigo=smoothstep(.25,.85,mx_noise_float(p.mul(vec3(14,.9,14))).add(mx_noise_float(p.mul(40)).mul(.25))).mul(usura).mul(.55),
    /* spigoli smussati (normale a metà tra due assi): la vernice consumata schiarisce e diventa più liscia */
    asse=max(max(N.x.abs(),N.y.abs()),N.z.abs()),spigolo=smoothstep(.985,.9,asse).mul(smoothstep(-.1,.4,n2)).mul(usura),
    su=smoothstep(.55,.95,N.y).mul(smoothstep(-.5,.7,mx_noise_float(p.mul(16))).mul(.35).add(.65)).mul(pv);
  const tinta=materialColor.rgb,grigio=dot(tinta,vec3(.3,.59,.11)),
    base=mix(vec3(grigio),tinta,.86).mul(n1.mul(.09).add(1)).mul(float(1).sub(chiazze.mul(.22))),
    sporca=mix(base,base.mul(vec3(.62,.58,.52)),rigo),
    consumata=mix(sporca,sporca.mul(1.35).add(.06),spigolo.mul(.8));
  return {colorNode:vec4(mix(consumata,POLVERE,su),1),
    roughnessNode:min(float(1),TSL.materialRoughness.add(n2.mul(.07)).add(chiazze.mul(.25)).add(rigo.mul(.25)).sub(spigolo.mul(.15)).add(su.mul(.7))),
    normalNode:TSL.bumpMap(mx_noise_float(p.mul(240)).add(mx_noise_float(p.mul(55)).mul(.5)),buccia)}}
/* ---------- primitive: base appoggiata a y0 (come nella mappa) ---------- */
/* mesh già pronta: ombre portate e ricevute, aggiunta al padre */
const metti=(p,g,m,ombra=true)=>{const o=new THREE.Mesh(g,m);o.castShadow=ombra;o.receiveShadow=true;p.add(o);return o};
/* anello (toro) orizzontale, o girato con rot; arco minore di 2π per i manici a mezzo giro */
const anello=(p,R,t,m,[x,y,z],{rot=[Math.PI/2,0,0],arco=Math.PI*2,seg=[8,32],ombra=true}={})=>{const o=metti(p,new THREE.TorusGeometry(R,t,seg[0],seg[1],arco),m,ombra);o.position.set(x,y,z);o.rotation.set(...rot);return o};
/* geometrie uguali (gradini, sbarre, chiodi...) si costruiscono una volta sola e si condividono */
const GEO=new Map(),geo=(k,f)=>GEO.get(k)??GEO.set(k,f()).get(k);
const geoB=(w,h,d)=>geo(`B${w},${h},${d}`,()=>{const mn=Math.min(w,h,d);return mn>.025&&!SENZA_SMUSSO?new RoundedBoxGeometry(w,h,d,1,Math.min(.008,mn*.28)):new THREE.BoxGeometry(w,h,d)});
function B(p,w,h,d,m,x,y0,z){const o=metti(p,geoB(w,h,d),m);o.position.set(x,y0+h/2,z);return o}
function C(p,r,h,m,x,y0,z,seg=18,rb=r){const o=metti(p,geo(`C${r},${rb},${h},${seg}`,()=>new THREE.CylinderGeometry(r,rb,h,seg)),m);o.position.set(x,y0+h/2,z);return o}
/* ---------- pietra lavorata a mano: blocco con spigoli arrotondati e consumati, facce non piane, sbeccature sugli spigoli ----------
   Per gradini, copertine, soglie: una scatola perfetta sembra finta. Base a y0 come B, UV in metri.
   r raggio degli spigoli; rugo quanto ondulano le facce; sbecco profondità delle sbeccature; seme per avere ogni pietra diversa;
   pendenza: il blocco sale lungo z (dy/dz) restando con le teste verticali, come i conci delle copertine sulle scale */
function rumore3(x,y,z,s){const h=(i,j,k)=>{let n=Math.imul(i*374761393+j*668265263+k*2147483647+s*1274126177,1);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295};
  const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z),f=t=>t*t*(3-2*t),u=f(x-xi),v=f(y-yi),w=f(z-zi),l=(a,b,t)=>a+(b-a)*t;
  return l(l(l(h(xi,yi,zi),h(xi+1,yi,zi),u),l(h(xi,yi+1,zi),h(xi+1,yi+1,zi),u),v),l(l(h(xi,yi,zi+1),h(xi+1,yi,zi+1),u),l(h(xi,yi+1,zi+1),h(xi+1,yi+1,zi+1),u),v),w)}
function geoPietra(w,h,d,{r=.015,rugo=.004,sbecco=.012,seme=1,pendenza=0}={}){
  const passo=telefono?.05:.035,g0=new THREE.BoxGeometry(w,h,d,Math.max(2,Math.ceil(w/passo)),Math.max(2,Math.ceil(h/passo)),Math.max(2,Math.ceil(d/passo)));
  g0.deleteAttribute('uv');g0.deleteAttribute('normal');
  const g=mergeVertices(g0,1e-5),q=g.attributes.position,a=[w/2-r,h/2-r,d/2-r],v=new THREE.Vector3(),c=new THREE.Vector3(),n=new THREE.Vector3();
  for(let i=0;i<q.count;i++){v.fromBufferAttribute(q,i);
    c.set(Math.max(-a[0],Math.min(a[0],v.x)),Math.max(-a[1],Math.min(a[1],v.y)),Math.max(-a[2],Math.min(a[2],v.z)));
    n.subVectors(v,c);const L=n.length()||1;n.divideScalar(L);v.copy(c).addScaledVector(n,r);
    /* quanto il punto sta su uno spigolo: lì le sbeccature, sulle facce solo l'ondulazione */
    const sp=[Math.abs(v.x)>a[0],Math.abs(v.y)>a[1],Math.abs(v.z)>a[2]].filter(Boolean).length>1?1:0;
    const o=rumore3(v.x*9,v.y*9,v.z*9,seme)*.7+rumore3(v.x*31,v.y*31,v.z*31,seme+7)*.3;
    const sb=sp*Math.max(0,rumore3(v.x*14,v.y*14,v.z*14,seme+3)-.55)/.45;
    v.addScaledVector(n,rugo*(o-.5)*2-sbecco*sb);q.setXYZ(i,v.x,v.y+v.z*pendenza,v.z)}
  g.computeVertexNormals();return uvMetri(g)}
function Bp(p,w,h,d,m,x,y0,z,o={}){const k=`P${w},${h},${d},${JSON.stringify(o)}`,ob=metti(p,geo(k,()=>geoPietra(w,h,d,o)),m);ob.position.set(x,y0+h/2,z);return ob}
/* come B, ma con UV in metri e spigoli vivi: per legno e pietra con texture */
const Bm=(p,w,h,d,...r)=>{const o=B(p,w,h,d,...r);o.geometry=geo(`Bm${w},${h},${d}`,()=>uvMetri(new THREE.BoxGeometry(w,h,d)));return o};
const gruppo=(x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);S.add(g);return g};

/* UV in metri: ogni faccia proiettata sul piano a cui è più parallela */
function uvMetri(geo){geo=geo.index?geo.toNonIndexed():geo;const p=geo.attributes.position,uv=[],a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),n=new THREE.Vector3(),e=new THREE.Vector3();
  for(let i=0;i<p.count;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);
    n.subVectors(b,a).cross(e.subVectors(c,a));const ax=Math.abs(n.x),ay=Math.abs(n.y),az=Math.abs(n.z);
    [a,b,c].forEach(v=>uv.push(...(ay>=ax&&ay>=az?[v.x,v.z]:ax>az?[v.z,v.y]:[v.x,v.y])))}
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.computeVertexNormals();return geo}

/* foro in un profilo 2D: rettangolo o arco a tutto sesto, centro c, larghezza w, da y0 alto h */
function foro(c,w,y0,h,arco){const p=new THREE.Path(),x0=c-w/2,x1=c+w/2;p.moveTo(x0,y0);p.lineTo(x1,y0);
  if(arco){const r=w/2,yc=y0+h-r;p.lineTo(x1,yc);for(let i=1;i<=24;i++){const t=Math.PI*i/24;p.lineTo(c+r*Math.cos(t),yc+r*Math.sin(t))}}
  else{p.lineTo(x1,y0+h);p.lineTo(x0,y0+h)}p.lineTo(x0,y0);return p}

/* muro con spessore da [x,z] a [x,z], h altezza o funzione u→altezza, base idem, fori {u,w,h,y0,arco} (come M.parete nella mappa) */
function parete({da,a:fine,h,sp=.2,fori=[],mat,base=0,padre=S}){
  const dx=fine[0]-da[0],dz=fine[1]-da[1],L=Math.hypot(dx,dz),sh=new THREE.Shape(),alt=typeof h==='function'?h:()=>h,b=typeof base==='function'?base:()=>base;
  sh.moveTo(0,b(0));for(let i=1;i<=24;i++)sh.lineTo(L*i/24,b(L*i/24));for(let i=24;i>=0;i--)sh.lineTo(L*i/24,alt(L*i/24));sh.lineTo(0,b(0));
  fori.forEach(f=>sh.holes.push(f.punti?new THREE.Path(f.punti.map(q=>new THREE.Vector2(...q))):foro(f.u,f.w,f.y0||0,f.h,f.arco)));   /* punti: un varco dal contorno qualsiasi */
  const g=new THREE.ExtrudeGeometry(sh,{depth:sp,bevelEnabled:false,curveSegments:24});g.translate(0,0,-sp/2);
  g.rotateY(Math.atan2(-dz,dx));g.translate(da[0],0,da[1]);
  return metti(padre,uvMetri(g),mat)}

/* foto di un muro: immagine ortogonale (foto ritoccata raddrizzata con tools/muro_da_foto_dritta.py) su un piano appena davanti al muro,
   con i fori di nicchie, finestre e arco, così restano incassati. Decisione di Francesco del 14 dicembre 2026 (PERCORSO.md §18).
   asse 'x': muro sul piano x = val, la foto va da z = a0 a z = a1; asse 'z': piano z = val, da x = a0 a x = a1; altezza da 0 a H;
   fori [centro, larghezza, quota, altezza, arco?]; cima: funzione a→altezza per il bordo in alto (lunette sotto una volta), altrimenti H; alfa: la foto ha parti trasparenti (ritagli per oggetti 3D), altrimenti è opaca (più veloce) */
function fotoMuro({file,asse,val,a0,a1,H,fori=[],alfa=false,cima}){
  const bordo=cima?Array.from({length:49},(_,i)=>{const a=a1-(a1-a0)*i/48;return [a,Math.min(H,cima(a))]}):[[a1,H],[a0,H]];
  const sh=new THREE.Shape([[a0,0],[a1,0],...bordo].map(([a,b])=>new THREE.Vector2(a,b)));
  fori.forEach(([c,w,y0,h,arco])=>sh.holes.push(foro(c,w,y0,h,arco)));
  const g=new THREE.ShapeGeometry(sh),q=g.attributes.position,uv=g.attributes.uv;
  for(let i=0;i<q.count;i++)uv.setXY(i,(q.getX(i)-a0)/(a1-a0),q.getY(i)/H);
  /* uv1 in metri sul muro, per la grana fine della pietra (la foto copre il muro una volta, circa 200 pixel per metro sul telefono) */
  const m1=[];for(let i=0;i<q.count;i++)m1.push(q.getX(i),q.getY(i));g.setAttribute('uv1',new THREE.Float32BufferAttribute(m1,2));
  if(asse==='x'){g.rotateY(-Math.PI/2);g.translate(val,0,0)}else g.translate(0,0,val);
  /* solo unità, mai il fattore: cresce con l'inclinazione, e un muro visto di taglio finiva davanti alla facciata (lame di luce ai lati del portone, giro 118) */
  const m=new THREE.MeshStandardNodeMaterial({map:foto(file),alphaTest:alfa?.5:0,roughness:.95,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:-3});
  return metti(S,g,grana(m,1,.6),false)}

/* pezzo in rilievo (o incassato) di un muro fotografato: una scatola davanti al muro (da, fino: distanze dalla faccia del muro verso la stanza,
   negative dentro il muro) con sopra la stessa foto del muro proiettata di fronte. Davanzali, cornici, vetri delle finestre: i colori e i
   dettagli sono quelli veri della foto, e la forma dà ombre e spessore. m: {file,asse,val,a0,a1,H} come fotoMuro, piu s = verso della stanza
   (+1 o −1 lungo l'asse); r: [centro lungo il muro, larghezza, quota, altezza]; ruvido: 0,95 pietra, 0,2 vetro */
const FOTO_RILIEVO=new Map();
function rilievoFoto({file,asse,val,a0,a1,H,s},[c,w,y0,h],da,fino,ruvido=.95){const k=file+'@'+ruvido;
  if(!FOTO_RILIEVO.has(k))FOTO_RILIEVO.set(k,grana(new THREE.MeshStandardNodeMaterial({map:foto(file),roughness:ruvido}),1,ruvido>.5?.6:0));
  const d=fino-da,g=asse==='x'?new THREE.BoxGeometry(d,h,w):new THREE.BoxGeometry(w,h,d);
  g.translate(...(asse==='x'?[val+s*(da+d/2),y0+h/2,c]:[c,y0+h/2,val+s*(da+d/2)]));
  const q=g.attributes.position,uv=g.attributes.uv,m1=[];
  for(let i=0;i<q.count;i++){const a=asse==='x'?q.getZ(i):q.getX(i),y=q.getY(i);uv.setXY(i,(a-a0)/(a1-a0),y/H);m1.push(a,y)}
  g.setAttribute('uv1',new THREE.Float32BufferAttribute(m1,2));
  return metti(S,g,FOTO_RILIEVO.get(k))}

/* grana fine della pietra (pavimento_grana.webp, dal pavimento vecchio, tools/pavimento_ia.py) moltiplicata sopra il colore del materiale:
   da vicino le foto intere (muri, pavimento del patio) non sembrano sfocate. canale: UV in metri; forza 0,9 = ±45%. Solo materiali a nodi */
let GRANA=null;
function grana(m,canale=0,forza=.9,metri=2.4){
  if(!GRANA){GRANA=foto('pavimento_grana.webp');GRANA.colorSpace=THREE.NoColorSpace;GRANA.wrapS=GRANA.wrapT=THREE.RepeatWrapping}
  m.colorNode=nodo(`grana ${canale} ${forza} ${metri}`,()=>{const f=nodoTexture(GRANA,nodoUv(canale).div(metri)).r.sub(.5).mul(forza).add(1);
    return materialColor.mul(vec4(f,f,f,1))});return m}

/* pavimento unico di patio e zona forni (giro 61): le stesse lastre allineate al mondo, filari lungo x, una tessera = 3,2 m
   (pietre di circa 40 × 30 cm); stesse coordinate in tutte e due le stanze, così al passaggio sotto l'arco non c'è giunta */
const LASTRE_MONDO={metri:3.2,o:[-2.3,-15.55]};  /* giunta della tessera fuori dall'asse centrale (giro 62) */
function lastreMondo(map){const k=1/LASTRE_MONDO.metri;
  return nodoTexture(map,TSL.vec2(positionWorld.x.sub(LASTRE_MONDO.o[0]).mul(k),positionWorld.z.negate().add(LASTRE_MONDO.o[1]).mul(k)))}

/* pavimento da foto ripetibile (un tassello = metri), con UV in metri del mondo: va bene per i pezzi dello scan e per i box (uvMetri).
   La foto si guarda dall'alto con il nord in alto: v verso −z */
function fotoTassello(file,metri,o={}){const k=file+'@-'+metri;
  if(!TEX.has(k)){const t=TL.load(DIR+'texture/'+perTelefono(file)+'?v='+VER);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ANISO;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/metri,-1/metri);TEX.set(k,t)}
  return new THREE.MeshStandardMaterial({map:TEX.get(k),roughness:.92,...o})}

/* ---------- attrezzi per le sagome: tornito (profilo [raggio, quota] fatto girare), tubo lungo una linea ---------- */
function tornito(p,prof,m,x,y,z,seg=32){const o=metti(p,new THREE.LatheGeometry(prof.map(([r,h])=>new THREE.Vector2(r,h)),seg),m);o.position.set(x,y,z);return o}
function tubo(p,punti,r,m,seg=24){const c=new THREE.CatmullRomCurve3(punti.map(a=>new THREE.Vector3(...a)),false,'catmullrom',.1);
  return metti(p,new THREE.TubeGeometry(c,seg,r,8,false),m)}
/* tinta di un modello (modello() condivide i materiali tra le copie): un materiale ritinto per ogni combinazione di materiale
   originale e tinta, condiviso da tutte le copie uguali. roughness e map facoltativi; solo = nome del materiale da ritingere */
const TINTE=new Map();
function tinta(m,colore,{roughness,map,solo}={}){const c=new THREE.Color(colore);
  m.traverse(o=>{if(!o.isMesh||(solo&&o.material.name!==solo))return;
    const k=[o.material.uuid,c.r,c.g,c.b,roughness,map===undefined?'':map?.uuid].join();let t=TINTE.get(k);
    if(!t){t=o.material.clone();t.color.copy(c);if(roughness!==undefined)t.roughness=roughness;if(map!==undefined){t.map=map;t.needsUpdate=true}TINTE.set(k,t)}
    o.material=t})}
/* numeri casuali ripetibili (stesso seme, stesse foglie a ogni apertura) */
let seme=7;const caso=()=>{seme=seme+0x6D2B79F5|0;let t=Math.imul(seme^seme>>>15,1|seme);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* tante copie della stessa mesh in una sola chiamata di disegno: pose = [[posizione, rotazione (Euler), scala (numero o Vector3)], ...] */
function copie(p,geo,m,pose,ombra=true){ILLUMINA?.(m);const im=new THREE.InstancedMesh(geo,m,pose.length),mx=new THREE.Matrix4(),qt=new THREE.Quaternion(),sc=new THREE.Vector3();
  pose.forEach(([pos,rot,s],i)=>{qt.setFromEuler(rot);if(s?.isVector3)sc.copy(s);else sc.setScalar(s??1);mx.compose(pos,qt,sc);im.setMatrixAt(i,mx)});
  im.castShadow=ombra;im.receiveShadow=true;p.add(im);return im}
/* tanti box uguali (sbarre, chiodi, pioli) in una sola chiamata di disegno: basi [x,y0,z] come in B */
const copieB=(p,w,h,d,m,basi)=>copie(p,geoB(w,h,d),m,basi.map(([x,y,z])=>[new THREE.Vector3(x,y+h/2,z),new THREE.Euler()]));

/* volta a botte lungo x, da x0 a x1 (anche funzioni di z, per le pareti oblique), sezione y(z) da z = −W a W: griglia con UV in metri */
function volta({x0,x1,W,y,mat,nz=24,nx=24}){const X0=typeof x0==='function'?x0:()=>x0,X1=typeof x1==='function'?x1:()=>x1,pos=[],idx=[],uv=[];
  for(let j=0;j<=nz;j++){const z=-W+2*W*j/nz,yy=y(z);let arco=0;if(j){const zp=z-2*W/nz;arco=uv[uv.length-1]+Math.hypot(z-zp,yy-y(zp))}
    for(let i=0;i<=nx;i++){const x=X0(z)+(X1(z)-X0(z))*i/nx;pos.push(x,yy,z);uv.push(x,arco)}}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;idx.push(a,b,a+1,a+1,b,b+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const m=metti(S,g,mat);m.material.side=THREE.DoubleSide;return m}
/* muri e pavimenti dello scan (stanza.scan: file, pavimento, muro, mobili, materiali, togli, sposta), nel gruppo S.
   Gli arredi (tavoli, scaffali...) solo se la stanza chiede sc.mobili, come segnaposto finché non sono ridisegnati.
   Si chiama dopo la stanza, che definisce i loro materiali; ogni pezzo passa a perOgni(mesh, pezzo) */
function pezziScan(scan,sc,perOgni=()=>{}){
  for(const pt of scan.parts){
    const tipo=pt.k==='wall'||pt.k==='floor'?pt.k:sc.mobili&&!['door','window','opening'].includes(pt.k)?'mobile':null;
    if(!tipo||sc.togli?.includes(pt.id))continue;
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pt.p,3));g.setIndex(pt.i);
    const me=metti(S,uvMetri(g),MAT[sc.materiali?.[pt.id]||{floor:sc.pavimento,wall:sc.muro,mobile:sc.mobili}[tipo]],tipo!=='floor');
    me.position.y=sc.sposta?.[pt.id]||0;perOgni(me,pt)}}
return {polvere,vernice,verniciato,leggiVolume,lastreMondo,TSL,posStanza:PS,pezziScan,faretto,allOra,muschio,rilievoFoto,riflesso,catturaRiflessi,MAT,std,pietra,piu,texture,foto,fotoTassello,grana,luceCielo,luceFaretti,piastrelle,pezzi,volumeCielo,Bp,geoPietra,modello,tinta,B,C,Bm,gruppo,metti,anello,uvMetri,parete,fotoMuro,volta,tornito,tubo,caso,copie,copieB,copieModello};
}

/* ===================== parti comuni del motore (mappa nuova; PERCORSO.md giro 51) =====================
   Valgono per tutta la mappa: ogni ritocco alla luce o alla post-produzione si fa qui una volta sola. */

/* layer della camera: gli oggetti nascosti dallo spaccato passano sul layer NASCOSTO, che la camera non vede ma il sole sì
   (così le loro ombre restano anche quando il muro sparisce) */
export const NASCOSTO=1;

/* renderer WebGPU (ripiega da solo su WebGL2; ?gl=1 lo forza), tono filmico ACES (?tm=agx per confrontare), ombre PCF.
   Se la scheda grafica perde il dispositivo WebGPU, la pagina si riapre sul ripiego WebGL2 (una volta sola).
   pixel(): densità dei pixel, al massimo 2 sul telefono e 1,5 sul computer */
export async function creaRenderer({Q,telefono,canvas,esposizione=1,liscia=false,webgl=false}){
  /* iPhone e iPad con WebGL2 (giro 149, misure di Francesco): la prima apertura è completa in 63 s invece di 140, le altre in 10 invece di 6. ?gl=0 per WebGPU */
  const WEBGL=Q.has('gl')?Q.get('gl')==='1':/iPhone|iPad|iPod/.test(navigator.userAgent)||/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
  const R=new THREE.WebGPURenderer({...(canvas&&{canvas}),antialias:!!liscia,forceWebGL:WEBGL||webgl});await R.init();
  /* ?primavolta=1 (giro 148): come su un telefono che non ha mai aperto la mappa. Il telefono tiene in memoria i programmi grafici già fatti e li riconosce dal testo: qui
     i numeri con la virgola cambiano di pochissimo (meno di un decimillesimo, mai uguali tra due aperture), e i programmi risultano tutti nuovi */
  if(Q.get('primavolta')){const k=1+(1+Math.random()*9)*1e-5,cambia=t=>t.replace(/\b\d+\.\d*[1-9]\d*\b(?![\w.])/g,n=>(+n*k).toFixed(12)),D=R.backend.device,W=R.backend.gl;
    if(D?.createShaderModule){const crea=D.createShaderModule.bind(D);D.createShaderModule=d=>crea({label:d.label,code:cambia(d.code)})}
    if(W){const testo=W.shaderSource.bind(W);W.shaderSource=(x,t)=>testo(x,cambia(t))}}
  if(R.backend.isWebGPUBackend&&R.backend.device)R.backend.device.lost.then(info=>{if(info.reason!=='destroyed')window.guasto?.(info)});
  /* giro 96: sul telefono 1,5 (prima 2): quasi metà dei pixel da calcolare a ogni fotogramma; ?px=2 per confrontare */
  const pixel=()=>Math.min(devicePixelRatio,+(Q.get('px')||1.5));R.setPixelRatio(pixel());
  R.toneMapping=Q.get('tm')==='agx'?THREE.AgXToneMapping:THREE.ACESFilmicToneMapping;R.toneMappingExposure=+(Q.get('esp')||esposizione);
  R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;
  /* ombre: di un materiale pieno serve solo la sagoma (giro 111). three.js 0.187 rifà invece per ogni materiale, nella passata delle ombre, tutto il
     suo colore (foto, rumori, polvere) solo per leggerne la trasparenza: un programma in più per ogni famiglia di materiali e una traduzione in più
     per ogni materiale. Lo si tiene solo dove i ritagli contano (alphaTest: foglie, foto con parti bucate). Funzione interna di three.js:
     cambiando versione va ricontrollata; se non c'è più, tutto funziona come prima */
  if(typeof R._getShadowNodes==='function'&&Q.get('ombrepiene')!=='0'){const diTre=R._getShadowNodes.bind(R),PIENO={colorNode:null,depthNode:null,positionNode:null};
    R._getShadowNodes=m=>m.alphaTest>0||m.alphaMap||m.alphaTestNode||m.opacityNode||m.maskNode||m.maskShadowNode||m.castShadowNode||m.positionNode||m.castShadowPositionNode||m.depthNode?diTre(m):PIENO}
  return {R,pixel}}

/* cielo azzurro uniforme su una sfera (?cielo=0x… per provarne un altro) */
export function cieloAzzurro(S,{Q,raggio,centro=[0,0,0]}){
  const cielo=new THREE.Mesh(new THREE.SphereGeometry(raggio,16,8),new THREE.MeshBasicMaterial({color:+(Q.get('cielo')||0x6fa8dc),side:THREE.BackSide,fog:false,toneMapped:false}));
  cielo.position.set(...centro);cielo.userData.cielo=true;S.add(cielo);return cielo}

/* luce diffusa: riflessi d'ambiente tenui (a 64 px: a 256 bloccavano l'avvio; ?amb=…) e luce dell'emisfero (?emi=…):
   cielo sopra azzurro freddo (le ombre tendono al blu come all'aperto), rimbalzo caldo da sotto (la luce d'ombra arriva dai muri al sole) */
/* la luce d'ambiente è una formula, non più una foto a cubo (giro 152). Sull'iPhone ogni tipo di immagine letta da un programma costa circa 180 ms alla prima apertura, e il
   cubo era in tutti; per crearlo ne servivano altri 8. La formula imita la stessa stanza (RoomEnvironment sfocata): un fondo che cambia piano con la direzione e sei luci, che si
   allargano con la ruvidezza r. Numeri trovati per tentativi sul cubo vero: scarto medio del 10% circa sulle superfici opache */
const LUCI_AMBIENTE=[[-0.0355, 0.347, 0.9372,0.60883,217.53],[0.0132, -0.8021, -0.5971,0.12192,5.684],[-0.7759, 0.5096, 0.3719,0.11491,656.93],[-0.0254, 0.999, 0.0377,0.073514,665.14],[-0.7248, 0.6075, -0.3249,0.063665,664.43],[0.5179, -0.8552, -0.0201,0.084416,8.541]];
const ambienteFormula=Fn(([d,r])=>{const r2=r.mul(r),a1=r2.mul(-0.0144).exp(),a2=r2.mul(-1.4457).exp(),k=r.pow(2.3322).mul(0.5092).toVar(),
  v=max(d.dot(vec3(0.1824,0.3653,0.0481)).mul(a1).add(d.x.mul(d.y).mul(0.7591).add(d.y.mul(d.z).mul(-0.5487)).add(d.x.mul(d.z).mul(-0.0016)).add(d.y.mul(d.y).mul(3).sub(1).mul(0.0694)).add(d.x.mul(d.x).sub(d.z.mul(d.z)).mul(0.0005)).mul(a2)).add(0.5039),0).toVar();
  for(const [x,y,z,a,l0] of LUCI_AMBIENTE){const l=float(1).div(k.add(1/l0));v.addAssign(l.mul(a).mul(l.mul(d.dot(vec3(x,y,z)).sub(1)).exp()))}
  return v}).setLayout({name:'ambienteFormula',type:'float',inputs:[{name:'d',type:'vec3'},{name:'r',type:'float'}]});
export function luceDiffusa(S,R,{Q,ambiente,emisfero}){
  if(Q.get('cubo')==='1'){const pm=new THREE.PMREMGenerator(R);S.environment=pm.fromScene(new RoomEnvironment(),0.04,.1,100,{size:64}).texture;pm.dispose()}   /* com'era, per confrontare */
  else S.environmentNode=Fn((_,b)=>vec3(ambienteFormula(b.context.getUV(null,b),b.context.getTextureLevel(null))))();
  S.environmentIntensity=+(Q.get('amb')||ambiente);
  const emi=new THREE.HemisphereLight(0xb4cbe8,0xcfa07a,+(Q.get('emi')||emisfero));S.add(emi);return emi}

/* sole fermo con ombre: la mappa delle ombre si disegna solo quando serve (autoUpdate spento) e la sua camera vede tutti i layer,
   anche gli oggetti nascosti dallo spaccato. Direzione: azimut (gradi, 0 = verso +x, 90 = verso +z) e altezza sull'orizzonte;
   ?sole=az,alt, ?solec=0x… e ?soli=… per provarne altri. sole.punta(az,alt) cambia direzione (anche window.sole), poi chiama sole.cambia():
   il motore lì decide dove mettere la luce e la camera delle ombre */
export function creaSole({S,Q,telefono,colore,intensita,az,alt}){
  const luce=new THREE.DirectionalLight(+(Q.get('solec')||colore),+(Q.get('soli')||intensita)),dir=new THREE.Vector3();
  luce.castShadow=true;luce.shadow.mapSize.setScalar(telefono?2048:4096);luce.shadow.bias=-0.0003;luce.shadow.normalBias=0.02;luce.shadow.radius=1;
  luce.shadow.autoUpdate=false;luce.shadow.camera.layers.enableAll();S.add(luce,luce.target);
  const q=(Q.get('sole')||'').split(',').map(Number);
  const sole={luce,dir,cambia:()=>{},iniziale:q.length===2&&q.every(isFinite)?q:[az,alt],
    punta(az,alt){const a=THREE.MathUtils.degToRad(az),e=THREE.MathUtils.degToRad(alt);dir.set(Math.cos(e)*Math.cos(a),Math.sin(e),Math.cos(e)*Math.sin(a));sole.cambia()}};
  window.sole=(az,alt)=>sole.punta(az,alt);return sole}

/* ombreggiatura degli angoli senza grana (giro 159). Il GTAO di three.js sposta i suoi pochi campioni a caso per ogni punto dello schermo, e il filtro che lo segue (DenoiseNode, anche lui a caso)
   ne lasciava un po': una grana grigia nelle ombre, ferma sul vetro mentre la vista si muoveva. Qui i campioni si spostano secondo uno schema di 4 × 4 punti che si ripete, e la media
   su 4 × 4 punti lo cancella esattamente: ogni punto vede tutti i 16 spostamenti, come se i campioni fossero 16 volte tanti. Il conto è lo stesso (Activision GTAO, da GTAONode di three.js, licenza MIT);
   usa i suoi campi interni: cambiando versione va ricontrollato. Restituisce quanta luce passa (0–1) */
function angoliLisci(ap){const T=TSL,{vec2,int}=T,PI=Math.PI,depth=ap.depthNode,normale=ap.normalNode,
    dove=(u,d)=>T.getViewPosition(u,d,ap._cameraProjectionMatrixInverse),
    /* i 16 spostamenti: rotazione regolare, passo in ordine inverso dei bit, sparsi nel quadrato (Bayer) */
    BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],inv=i=>((i&1)<<3|(i&2)<<1|(i&4)>>1|(i&8)>>3)/16,SPOSTA=T.uniformArray(BAYER.map(i=>new THREE.Vector4((i+.5)/16,inv(i)+1/32,0,0)),'vec4');
  /* mai oltre il taglio: sui bordi le normali smussate guardano un po' indietro e il conto dava nero (orlo del rotolo, gambi dei fiori) */
  const versoChiGuarda=(n,V)=>n.add(V.mul(max(0,float(.15).sub(T.dot(n,V))))).normalize();
  ap.setup=function(builder){
    this._ao=Fn(()=>{const dim=vec2(T.textureSize(depth,0)).toConst(),u=T.uv().toVar(),d=depth.sample(u).x.toVar();
      /* a metà risoluzione il centro cade tra quattro punti dello schermo: si tiene il più vicino a chi guarda */
      T.If(this._resolutionScale.lessThan(.99),()=>{const c=T.uv().toConst();d.assign(2);for(const [x,y] of [[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5]]){const q=c.add(vec2(x,y).div(dim)).toConst(),e=depth.sample(q).x.toConst();T.If(e.lessThan(d),()=>{d.assign(e);u.assign(q)})}});
      T.isBackgroundDepth(d).discard();
      const P=dove(u,d).toConst(),V=P.negate().normalize().toConst(),N=versoChiGuarda(normale.sample(u).rgb.normalize(),V).toConst(),clip=this._cameraProjectionMatrix.mul(vec4(P,1)).toConst(),mio=u.mul(dim).floor().toConst(),
        px=T.ivec2(T.screenCoordinate.xy).toConst(),sp=SPOSTA.element(px.y.bitAnd(int(3)).mul(4).add(px.x.bitAnd(int(3)))).toConst(),DIREZIONI=3,PASSI=Math.ceil(this.samples.value/DIREZIONI),somma=float(0).toVar();
      T.Loop({start:int(0),end:int(DIREZIONI),type:'int',condition:'<'},({i})=>{
        const a=float(i).add(sp.x).div(DIREZIONI).mul(PI).toConst(),D=vec3(T.cos(a),T.sin(a),0).toConst(),raggio=this._cameraProjectionMatrix.mul(vec4(D,0)).mul(this.radius).toConst(),
          B=T.cross(D,V).normalize().toConst(),t=T.cross(B,V).toConst(),n0=N.sub(B.mul(T.dot(N,B))).toConst(),nl=n0.length().toConst(),n=n0.div(max(nl,.0001)).toConst(),
          ns=T.dot(n,t).toConst(),nc=T.clamp(T.dot(n,V),0,1).toConst(),an=ns.greaterThanEqual(0).select(float(1),float(-1)).mul(T.acos(nc)).toConst(),
          c0=T.dot(V,T.cross(n,B)).toConst(),oriz=vec2(c0,c0.negate()).toVar();
        T.Loop({end:int(PASSI),type:'int',name:'j',condition:'<'},({j})=>{const q=float(j).add(1).add(sp.y.mul(2)).div(PASSI).toConst(),passo=raggio.mul(q.mul(q)).toConst();
          for(const [k,verso] of [['x',1],['y',-1]]){const us=T.getScreenPositionFromClip(clip.add(passo.mul(verso))).toConst(),dv=dove(us,depth.sample(us).x).sub(P).toConst(),l=dv.length().toConst(),
              h=T.dot(V,dv).div(max(l,.0001)),lon=min(l.div(this.radius),1),pt=us.mul(dim).floor().toConst();
            T.If(us.x.greaterThan(0).and(us.x.lessThan(1)).and(us.y.greaterThan(0)).and(us.y.lessThan(1)).and(pt.x.notEqual(mio.x).or(pt.y.notEqual(mio.y))).and(T.abs(dv.z).lessThan(this.thickness)),()=>{oriz[k].assign(mix(max(oriz[k],h),oriz[k],lon.mul(lon)))})}});
        const hp=T.acos(oriz.y).toConst(),hn=T.acos(oriz.x).negate().toConst(),term=h=>T.cos(h.mul(2).sub(an)).negate().add(nc).add(h.mul(2).mul(ns));
        somma.addAssign(nl.mul(term(hp).add(term(hn)).mul(.25)))});
      /* cielo e colline: a quella distanza il conto è solo errore di arrotondamento (righe sul cielo) */
      return mix(T.pow(T.clamp(somma.div(DIREZIONI),0,1),this.scale),float(1),smoothstep(15,25,P.z.negate()))});
    this._sharedContext=builder.getSharedContext();this._currentSamples=this.samples.value;this._material.contextNode=T.context(this._sharedContext);this._material.fragmentNode=this._ao();this._material.needsUpdate=true;return this._textureNode};
  /* media: 4 × 4 letture a un punto di distanza. Contano solo i punti sullo stesso piano (distanza dal piano, in proporzione a quanto è lontano); se non ce n'è nessuno, tutti.
     Due volte: una sola lasciava un reticolo leggerissimo dove l'ombra sfuma. La prima alla risoluzione dell'ombreggiatura (sul telefono un quarto dei punti) */
  const media=luce=>Fn(()=>{const u=T.uv(),d=depth.sample(u).x.toVar(),vero=float(1).toVar();
    T.If(T.isBackgroundDepth(d).not(),()=>{const P=dove(u,d).toConst(),N=normale.sample(u).rgb.normalize().toConst(),tol=P.z.abs().mul(.012).add(.006).toConst(),s=float(0).toVar(),w=float(0).toVar();
      T.Loop({start:int(0),end:int(16),type:'int',condition:'<'},({i})=>{const o=vec2(float(i.mod(4)).sub(1.5),float(i.div(4)).sub(1.5)),q=u.add(o.div(ap._resolution)).toConst(),
          k=float(1).sub(T.abs(T.dot(dove(q,depth.sample(q).x).sub(P),N)).div(tol)).saturate().add(.015).toConst();s.addAssign(luce.sample(q).r.mul(k));w.addAssign(k)});
      vero.assign(s.div(w))});
    return vero})();
  const prima=T.rtt(vec4(vec3(media(ap.getTextureNode())),1),null,null,{type:THREE.UnsignedByteType,depthBuffer:false});prima.setResolutionScale?.(ap.resolutionScale);
  return media(prima)}

/* post-produzione "da motore di gioco" in TSL: ombreggiatura negli angoli (GTAO, ?ao=0 la spegne, ?ao=vedi mostra solo quella), alone sulle alte luci (bloom, solo computer),
   tono filmico, poi grading caldo (ombre verso il bruno, luci verso l'ambra, saturazione e contrasto leggeri), vignettatura e FXAA.
   ?pp=0 la spegne (restituisce null: si disegna con R.render). aoForza: uniform 0–1 per attenuare il GTAO (sul telefono da lontano) */
export function postProduzione({R,S,cam,Q,telefono,vignetta=.2,aoForza}){
  if(Q.get('pp')==='0')return null;
  /* pieno o che sfuma: stesso programma (giro 153). OPACO: 1 se il materiale scrive la sua normale, 0 se è trasparente; three.js di suo aggiunge ai pieni
     una riga che porta l'opacità a 1, inutile perché i pieni non si mescolano con ciò che hanno dietro */
  const OPACO=uniform(1).onObjectUpdate(({material})=>material.transparent?0:1);const pieno=THREE.NodeBuilder.prototype.isOpaque;
  THREE.NodeBuilder.prototype.isOpaque=function(){return this.material.alphaTest>0&&pieno.call(this)};   /* alle foglie ritagliate serve: la loro foto ha bordi mezzi trasparenti, e si scurivano */
  /* la normale che serve all'ombreggiatura è quella della forma, senza il rilievo delle foto (giro 160): con i granelli dell'intonaco l'ombra negli angoli cambiava punto per punto e sfarfallava */
  const sp=pass(S,cam);sp.setMRT(mrt({output,normal:vec4(TSL.normalViewGeometry.mul(TSL.faceDirection),OPACO)}));
  const col=sp.getTextureNode('output');let lit=col;
  if(Q.get('ao')!=='0'&&!SNELLA){const ap=ao(sp.getTextureNode('depth'),sp.getTextureNode('normal'),cam);ap.radius.value=.32;ap.distanceExponent.value=1.5;ap.thickness.value=.3;   /* corto (giro 160): l'ombra larga è già nella luce calcolata delle sale; a 60 cm i fiori sporcavano il muro dietro */
    ap.scale.value=1.2;
    if(telefono){ap.resolutionScale=.5;ap.samples.value=8}/* sul telefono a metà risoluzione: si vede uguale, costa un quarto */
    if(Q.get('ao')==='vedi')lit=vec4(vec3(angoliLisci(ap)),1);else   /* ?ao=vedi: solo l'ombreggiatura, per controllarla */
    lit=col.mul(mix(float(1),angoliLisci(ap),aoForza?aoForza.mul(.9):.9))}
  if(!telefono)lit=lit.add(bloom(lit,+(Q.get('bloom')||.18),.7,.88));
  const sat=uniform(+(Q.get('sat')||.95)),caldo=uniform(+(Q.get('caldo')||.5)),vig=uniform(vignetta);
  const grading=Fn(([c])=>{const x=c.rgb.toVar();const l=dot(x,vec3(.2126,.7152,.0722)).toVar();
    x.assign(mix(vec3(l),x,sat));
    x.mulAssign(mix(vec3(1),vec3(1.05,1,.9),caldo.mul(smoothstep(.2,.9,l))));                     /* luci verso l'ambra */
    x.addAssign(vec3(.022,.008,-.004).mul(caldo).mul(float(1).sub(smoothstep(0,.45,l))));          /* ombre verso il bruno caldo */
    x.assign(mix(x,x.mul(x).mul(float(3).sub(x.mul(2))),.22));                                    /* curva a S leggera */
    const d=screenUV.sub(.5);x.mulAssign(float(1).sub(vig.mul(smoothstep(.25,.85,dot(d,d).mul(2)))));
    return vec4(x,1)});
  const rp=new THREE.RenderPipeline(R);rp.outputColorTransform=false;
  rp.outputNode=fxaa(grading(renderOutput(lit,R.toneMapping,R.outputColorSpace)));rp.caldo=caldo;
  if(Q.has('cottura'))Object.assign(rp,{vig,vera:rp.outputNode,cotta:grading(renderOutput(lit,R.toneMapping,R.outputColorSpace))});   /* per tools/cottura: senza vignettatura né FXAA (giro 201) */
  /* prepara i programmi di un gruppo (o di tutta la scena) per la passata vera, che scrive colore e normali insieme (giro 111). R.compileAsync da solo
     li prepara per lo schermo, dove con la post-produzione non si disegna mai niente: programmi doppi e inutili, e quelli giusti nascevano
     al primo fotogramma, bloccandolo */
  const misura=new THREE.Vector2();
  /* la preparazione va avanti a pezzi, tra un fotogramma e l'altro, e alla fine di ogni pezzo three.js rimette la destinazione che c'era alla
     chiamata (la passata a due uscite): i fotogrammi in mezzo disegnavano lì. Ogni pezzo rimette invece quella di prima della preparazione */
  let prima=null;/* il primo pezzo parte già dentro la chiamata, a destinazione cambiata */
  let solo=null;/* solo questi materiali (completa) */
  const inizio=R._beginPreCompile;R._beginPreCompile=function(st){if(st.item){st.outputRenderTarget=prima?prima[0]:this._renderTarget;st.outputMRT=prima?prima[1]:this._mrt}return inizio.call(this,st)};
  /* three.js prepara i materiali a pezzi di 8 ms e dopo ogni pezzo aspetta un fotogramma intero (CompileScheduler). Finché si prepara, quell'attesa diventa un
     passo di coda: il telefono ridisegna e sente le dita lo stesso, tra un pezzo e l'altro. Si riconosce dalla funzione senza argomenti (il ciclo dei fotogrammi ne
     ha due); un'attesa vera ogni 12 pezzi, per sicurezza (giro 146: da solo guadagna poco, il grosso erano i programmi rifatti) */
  let inCorso=0,pezzi=0;const RAF=self.requestAnimationFrame.bind(self),coda=new MessageChannel(),attesa=[];coda.port1.onmessage=()=>attesa.shift()?.(performance.now());
  /* mentre si tocca lo schermo (rp.inUso) l'attesa torna vera: un pezzo di 8 ms per fotogramma, e la mappa si muove fluida (giro 154) */
  rp.inUso=()=>false;
  self.requestAnimationFrame=f=>{if(inCorso&&!f.length&&!rp.inUso()&&++pezzi%12){attesa.push(f);coda.port2.postMessage(0);return 0}return RAF(f)};
  /* si prepara ciò che la camera vede (tutto = true: anche il resto) e al livello di disegno (_callDepth) della passata vera (la terza: schermo, FXAA, scena): altrimenti al primo fotogramma three.js rifà il lavoro, e la mappa si blocca (giro 146) */
  let fila=Promise.resolve();/* una preparazione alla volta: three.js non ne regge due insieme */
  const subito=(o,tutto,mats)=>{inCorso++;const rt=R.getRenderTarget(),mr=R.getMRT(),b=sp.renderTarget,v=o.visible;b.samples=R.samples;b.texture.type=R.getOutputBufferType();R.getDrawingBufferSize(misura);sp.setSize(misura.x,misura.y);
    /* gli oggetti si raccolgono subito, dentro la chiamata: basta accendere il gruppo per un istante */
    o.visible=true;const fuori=[];if(tutto)o.traverseVisible(m=>{if(m.frustumCulled){m.frustumCulled=false;fuori.push(m)}});
    prima=[rt,mr];R.setRenderTarget(b);R.setMRT(sp.getMRT());R._callDepth+=2;solo=mats||null;const p=o===S?R.compileAsync(S,cam):R.compileAsync(o,cam,S);R._callDepth-=2;solo=null;R.setRenderTarget(rt);R.setMRT(mr);prima=null;
    fuori.forEach(m=>{m.frustumCulled=true});o.visible=v;
    return p.finally(()=>{inCorso--})};
  rp.prepara=(o,tutto,mats)=>{const p=fila.then(()=>subito(o,tutto,mats));fila=p.catch(()=>{});return p};
  /* prima la bozza, poi i materiali veri (giro 149; a pezzi dal giro 147). Un telefono che non ha mai visto la mappa impiega da mezzo secondo a un secondo per programma, e
     sono più di cento. I materiali non ancora pronti (NON) si disegnano con la bozza: tinta unita, un programma uguale per tutti. Poi si preparano pochi alla volta, da quelli
     che occupano più schermo, e prendono il suo posto. La mappa così si vede quasi subito, tutta */
  const NON=new Set(),VISTI=new WeakSet(),BOZZE=new Map(),MEDIE=new WeakMap();let luciBozza=null;
  const tela=document.createElement('canvas').getContext('2d',{willReadFrequently:true});tela.canvas.width=tela.canvas.height=4;
  /* tinta media di un'immagine; null finché non è arrivata */
  const media=im=>{if(!im||!(im.width>0)||im.complete===false||im.data)return null;if(MEDIE.has(im))return MEDIE.get(im);let c=null;
    try{tela.clearRect(0,0,4,4);tela.drawImage(im,0,0,4,4);const d=tela.getImageData(0,0,4,4).data,t=[0,0,0,0];for(let i=0;i<64;i+=4){const a=d[i+3];t[3]+=a;for(let k=0;k<3;k++)t[k]+=d[i+k]*a}
      if(t[3]>0)c=new THREE.Color().setRGB(t[0]/t[3]/255,t[1]/t[3]/255,t[2]/t[3]/255,THREE.SRGBColorSpace)}catch{}
    MEDIE.set(im,c);return c};
  function bozza(x){let b=BOZZE.get(x);if(!b){const T=[];if(x.map&&x.map!==BIANCA)T.push(x.map);x.colorNode?.traverse?.(n=>{if(n.isTextureNode&&n.value?.colorSpace===THREE.SRGBColorSpace)T.push(n.value)});
      const m=new THREE.MeshLambertNodeMaterial({side:THREE.DoubleSide});m.name='bozza';if(luciBozza)m.lightsNode=luciBozza;BOZZE.set(x,b={m,T,nodo:!!x.colorNode,fatta:false})}
    if(!b.fatta){let c=null;const buio=c=>c.r+c.g+c.b<.03;for(const t of b.T){c=media(t.image);if(c&&!buio(c))break;c=null}b.fatta=!!c||!b.T.length;b.m.color.copy(x.color||b.m.color);if(c)b.m.color.multiply(c);if(b.nodo&&(!c||buio(b.m.color)))b.m.color.setHex(0xb3a48c);b.m.emissive.copy(b.m.color).multiplyScalar(x.userData.sala?.45:.3*LUCE_ORA)}   /* un po' di luce propria: alla bozza mancano i riflessi del cielo, e le facce in ombra erano nere */
    /* foglie ritagliate, vetri e muri che stanno svanendo: senza bozza */
    return x.alphaTest>0||x.alphaTestNode||x.opacityNode||x.opacity<.5?null:b.m}
  const vero=R.renderObject;R.renderObject=function(o,sc,c,g,x,...r){if(NON.size&&sc===S&&!S.overrideMaterial){if(solo){if(!solo.has(x))return}else if(NON.has(x)&&!(x=bozza(x)))return}return vero.call(this,o,sc,c,g,x,...r)};
  const sfera=new THREE.Sphere(),vista=new THREE.Frustum(),mv=new THREE.Matrix4();
  rp.luciBozza=n=>{luciBozza=n};
  /* mette in bozza i materiali nuovi di un gruppo e prepara ciò che serve per mostrarlo; restituisce i materiali da preparare davvero, con i loro pezzi */
  rp.abbozza=async(...gruppi)=>{const L=new Map();gruppi.forEach(o=>o.traverse(m=>{if(m.isMesh)[].concat(m.material).forEach(x=>{if(!x.visible||x.isMeshBasicMaterial||VISTI.has(x)&&!L.has(x))return;VISTI.add(x);NON.add(x);if(!L.has(x))L.set(x,[]);L.get(x).push(m)})}));
    for(const o of gruppi)await rp.prepara(o,true).catch(e=>console.warn('compileAsync',e));return L};
  /* materiali con lo stesso programma (giro 164): sono più di 400 per un centinaio di programmi, e a pesare è il primo disegno di ogni programma, non di ogni materiale */
  const GIA=new Set(),chiave=x=>{let k='';try{k=x.customProgramCacheKey()}catch{}return[x.type,k,x.side,x.transparent,x.alphaTest>0,!!x.map,!!x.normalMap,!!x.roughnessMap,!!x.vertexColors,!!x.flatShading,x.fog,x.toneMapped].join()};
  /* prepara davvero n programmi di L, dai materiali più grandi sullo schermo, con tutti i materiali che li usano, e li toglie da L; restituisce i gruppi pronti, da mostrare con rp.svela
     (per primo quello dei programmi già visti), e la parte dello schermo che resta in bozza (0–1) */
  rp.completa=async(L,n)=>{cam.updateMatrixWorld();vista.setFromProjectionMatrix(mv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
    const P=[...L].map(([x,ms])=>[x,ms.reduce((t,m)=>{const g=m.isInstancedMesh?m:m.geometry;if(!g.boundingSphere)g.computeBoundingSphere();sfera.copy(g.boundingSphere).applyMatrix4(m.matrixWorld);
      const r=sfera.radius,d=Math.max(sfera.center.distanceTo(cam.position),r,.1);
      /* prima gli edifici e i pavimenti, poi i dintorni: prati e colline (enormi) e alberi (copie) contano meno */
      return t+(vista.intersectsSphere(sfera)&&cam.layers.test(m.layers)?Math.min(1,(r/d)**2)*(m.isInstancedMesh?.15:r>35?.25:m.name.startsWith('pavimento')?4:1):0)},0)]).sort((a,b)=>b[1]-a[1]);
    const G=new Map(),pronti=[];let resto=0;for(const [x,a] of P){const k=chiave(x);if(GIA.has(k))pronti.push(x);else if(G.has(k))G.get(k).push(x);else if(G.size<n)G.set(k,[x]);else{resto+=a;continue}L.delete(x)}
    const q=[...(pronti.length?[pronti]:[]),...G.values()];for(const k of G.keys())GIA.add(k);await rp.prepara(S,true,new Set(q.flat())).catch(e=>console.warn('compileAsync',e));
    return[q,resto/(rp.tutto=Math.max(rp.tutto||0,P.reduce((t,p)=>t+p[1],0))||1)]};
  rp.svela=g=>g.forEach(x=>{NON.delete(x);BOZZE.get(x)?.m.dispose();BOZZE.delete(x)});
  return rp}

/* ---------- spaccato: un muro sparisce (con ciò che vi è appeso) quando la camera sta oltre il suo piano ----------
   Un lato è un piano con la normale verso l'esterno: {id, n:[x,y,z], d} (fuori quando n·p > d), oppure per i muri dritti {id, asse:'x'|'z', piano, s:±1};
   con n = [0,1,0] è il soffitto o la volta. Gli oggetti si assegnano a un lato in due modi:
   - esplicito: M.lato(oggetto, 'id', ...) (muri ridisegnati, foto, cose appese: da preferire);
   - per posizione, per tutto il resto (pezzi dello scan, oggetti di primo livello): il centro sta tra banda[0] dentro e banda[1] oltre il piano
     (di norma 16 cm dentro e 50 cm fuori). Un gruppo sparisce intero; vicino a un angolo un oggetto può appartenere a due lati.
   Tutto nelle coordinate della stanza (grp: il suo gruppo) */
export const preparaLati=lati=>(lati||[]).map((l,i)=>({id:l.id??String(i),n:l.n?new THREE.Vector3(...l.n).normalize():new THREE.Vector3(l.asse==='x'?l.s:0,0,l.asse==='z'?l.s:0),
  d:l.n?l.d:l.piano*l.s,confine:!!l.confine,banda:l.banda||[-.16,.5],objs:[]}));
export const lato=(o,...ids)=>{o.userData.lati=ids;return o};
const bxL=new THREE.Box3(),ccL=new THREE.Vector3();
/* assegna l'oggetto ai suoi lati; true se ne ha trovato almeno uno */
export function assegnaLati(LATI,o,grp){if(o.isLight)return false;
  let scelti=o.userData.lati&&LATI.filter(l=>o.userData.lati.includes(l.id));
  if(!scelti){bxL.setFromObject(o);if(bxL.isEmpty())return false;grp.worldToLocal(bxL.getCenter(ccL));scelti=LATI.filter(l=>{const d=ccL.dot(l.n)-l.d;return d>l.banda[0]&&d<l.banda[1]})}
  if(!scelti.length)return false;const mesh=[];o.traverse(m=>{if(m.isMesh)mesh.push(m)});scelti.forEach(l=>l.objs.push(...mesh));return true}
/* camL: la camera nelle coordinate della stanza. Prima tutto visibile, poi via i lati oltre i quali sta la camera */
/* l.nascosto (vero o falso) lo decide il motore per i muri di confine tra due stanze (confine:true, giro 109), al posto della regola del piano;
   svanito: pezzo sfumato del tutto, resta sul livello NASCOSTO (non si vede ma fa ombra) */
export function spaccaLati(LATI,camL){const fuori=LATI.map(l=>l.nascosto??camL.dot(l.n)-l.d>.05);
  LATI.forEach(l=>l.objs.forEach(o=>o.layers.set(o.userData.svanito?NASCOSTO:0)));LATI.forEach((l,i)=>{if(fuori[i])l.objs.forEach(o=>o.layers.set(NASCOSTO))})}

/* ---------- attesa dei caricamenti: la pagina è "pronta" quando sono arrivati tutti (texture, foto, modelli) ----------
   Va chiamata prima che comincino; restituisce attendi(), una promessa che si risolve quando non c'è più niente in arrivo */
export function attesaCaricamenti(){const G=THREE.DefaultLoadingManager;let fermo=true,finito=()=>{};
  G.onStart=()=>{fermo=false};G.onLoad=()=>{fermo=true;finito()};
  return ()=>fermo?Promise.resolve():new Promise(r=>{finito=r})}

/* ---------- il sole vero sopra Grottaglie (giro 199) ----------
   Azimut e altezza in gradi, con gli angoli della mappa (est 0, sud −90, ovest −180). Formule brevi dell'almanacco: sbagliano di un centesimo di grado */
export function soleVero(d=new Date(),alto=false){const r=Math.PI/180,g=d/864e5-10957.5,M=(357.528+.9856003*g)*r,l=(280.46+.9856474*g+1.915*Math.sin(M)+.02*Math.sin(2*M))*r,e=23.439*r,
  ar=Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l)),de=Math.asin(Math.sin(e)*Math.sin(l)),H=(18.697374558+24.06570982441908*g)*15*r+17.4327*r-ar,f=40.5358*r;
  const alt=Math.asin(Math.sin(f)*Math.sin(de)+Math.cos(f)*Math.cos(de)*Math.cos(H)),nord=Math.atan2(-Math.sin(H),Math.tan(de)*Math.cos(f)-Math.sin(f)*Math.cos(H));
  let az=90-nord/r;if(az>90)az-=360;
  /* alto (giro 212, Francesco: «cambia l'arco che fa il sole, non entra quasi per niente»): i cortili hanno muri da 9 a 13 metri, e d'inverno il sole vero (26° a mezzogiorno) non ne tocca mai il pavimento.
     Alba, tramonto e direzione restano quelli veri di oggi; l'altezza invece sale fino a 74°, come a giugno, in ogni stagione. x: da 0 (alba o tramonto) a 1 (mezzogiorno) */
  if(alto&&alt>0){const x=Math.max(0,1-Math.abs(Math.atan2(Math.sin(H),Math.cos(H)))/Math.acos(-Math.tan(f)*Math.tan(de)))**1.15;return[az,74*(1-(1-x)**3)]}
  return[az,alt/r]}
/* che ore sono a Grottaglie, in ore e decimi: vale anche se il computer è su un altro fuso */
export const oraRoma=(d=new Date())=>{const [h,m]=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Rome',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(d).split(':');return +h+m/60};

/* ---------- ora del giorno: la luce dall'alba alla notte (PERCORSO.md giro 52) ----------
   Il sole fa un arco semplice: sorge a est alle 7 (azimut 0, verso +x), è a sud alle 13 (−90), tramonta a ovest alle 19 (−180),
   altezza massima 60°. Alle 11 è esattamente la luce di sempre (−60°/52°, giro 50): i valori "di giorno" si leggono dalla scena com'è.
   Sotto l'orizzonte il sole si spegne e la stessa luce fa da luna (fredda, da sud-ovest, con le ombre). Tra un punto e l'altro
   (quota del sole in gradi) colori e intensità si mescolano. cielo: la sfera del cielo; emisfero: la luce diffusa;
   caldo: l'uniform del grading caldo della post-produzione (rp.caldo), più forte al tramonto e spento di notte */
export function oraDelGiorno({R,S,sole,cielo,emisfero,caldo={value:0}}){
  const L=sole.luce,c=x=>new THREE.Color(x);
  const giorno={a:30,sc:L.color.clone(),si:L.intensity,ci:cielo.material.color.clone(),ec:emisfero.color.clone(),et:emisfero.groundColor.clone(),
    ei:emisfero.intensity,am:S.environmentIntensity,es:R.toneMappingExposure,lu:0,ca:caldo.value};
  const K=[
    {a:-12,sc:c(0x8fa8e8),si:0,lu:.4,ci:c(0x08101f),ec:c(0x40568a),et:c(0x14161c),ei:.1,am:.02,es:1.2,ca:0},   /* notte: luna */
    {a:-4,sc:c(0xff6030),si:0,lu:0,ci:c(0x34446e),ec:c(0x6070a8),et:c(0x504048),ei:.18,am:.06,es:1.15,ca:.15},  /* crepuscolo */
    {a:2,sc:c(0xff8c40),si:1.6,lu:0,ci:c(0xe0a080),ec:c(0xc8b8c8),et:c(0xc08060),ei:.32,am:.15,es:1.1,ca:.7},   /* alba e tramonto */
    {a:15,sc:c(0xffbf80),si:2.8,lu:0,ci:c(0x7aa6d6),ec:c(0xb8c8e0),et:c(0xd0a07a),ei:.45,am:.22,es:1.05,ca:.6}, /* mattino e pomeriggio */
    giorno];
  const LUNA=[-120,45];
  const posizione=h=>{const t=(h-7)/12;return[-180*t,60*Math.sin(Math.PI*t)]};
  /* con il sole vero (giro 199) le luci delle stanze, che ragionano con le ore dell'arco semplice, ricevono l'ora che dà la stessa luce: si accendono quando il sole è a 3°, a
     qualunque ora succeda. 18 = sole a 3°, 19 = −3°, 20 = −9°; al mattino lo stesso, a specchio */
  const comeOra=([az,alt])=>{const s=alt>3?18-5*Math.min(1,(alt-3)/57):alt>-3?18+(3-alt)/6:Math.min(22,19-(alt+3)/6);return az>-90?26-s:s};
  /* vero: [azimut, altezza] del sole vero (soleVero); senza, l'arco semplice */
  function imposta(h,vero){const [az,alt]=vero||posizione(h);ORA_ATTUALE=vero?comeOra(vero):h;esce.altezza=alt;esce.mattina=az>-90;LUCE_ORA=Math.max(.06,Math.min(1,(alt+6)/16));ASCOLTA_ORA.forEach(f=>f(ORA_ATTUALE));
    let i=K.findIndex(k=>k.a>alt);if(i<0)i=K.length;const A=K[Math.max(0,i-1)],B=K[Math.min(K.length-1,i)],
      f=A===B?0:(alt-A.a)/(B.a-A.a),n=(p,q)=>p+(q-p)*f,col=(p,q,o)=>o.copy(p).lerp(q,f);
    cielo.material.color.copy(A.ci).lerp(B.ci,f);col(A.ec,B.ec,emisfero.color);col(A.et,B.et,emisfero.groundColor);
    emisfero.intensity=n(A.ei,B.ei);caldo.value=n(A.ca,B.ca);S.environmentIntensity=n(A.am,B.am);R.toneMappingExposure=n(A.es,B.es);
    L.color.copy(A.sc).lerp(B.sc,f);
    if(alt>-4){L.intensity=n(A.si,B.si);sole.punta(az,alt)}else{L.intensity=n(A.lu,B.lu);sole.punta(...LUNA)}}
  /* ora scritta: 6.5 → "6:30" */
  const testo=h=>{const m=Math.round(h*60);return Math.floor(m/60)+':'+String(m%60).padStart(2,'0')};
  const esce={imposta,testo,posizione,altezza:52,mattina:true};return esce}
