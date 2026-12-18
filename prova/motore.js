/* Motore della prova realistica (docs/PERCORSO.md §18 e seguenti): tutto ciò che vale per ogni stanza.
   La pagina prova/index.html?stanza=<id> carica il motore e la stanza (prova/stanze/<id>.js), che riceve gli attrezzi del motore
   nell'oggetto M, come le stanze della mappa vera. La stanza dichiara: titolo, nota, scan, luce, lati, dentro, tetto, viste, costruisci(M).
   three.js 0.187 con il renderer WebGPU (ripiega da solo su WebGL2 dove WebGPU non c'è), moduli ES dall'importmap, nessuna build. */
import * as THREE from 'three/webgpu';
import {pass,mrt,output,normalView,renderOutput,Fn,vec3,vec4,float,uniform,mix,smoothstep,dot,screenUV} from 'three/tsl';
import {ao} from 'three/addons/tsl/display/GTAONode.js';
import {denoise} from 'three/addons/tsl/display/DenoiseNode.js';
import {bloom} from 'three/addons/tsl/display/BloomNode.js';
import {fxaa} from 'three/addons/tsl/display/FXAANode.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

/* versione: la decide la pagina (motore.js?v=…) e vale per stanza, foto e texture, così Safari non riusa i file vecchi */
export const VER=new URL(import.meta.url).searchParams.get('v')||'dev';
THREE.Cache.enabled=true;/* la stessa immagine chiesta due volte (es. tufo per i materiali e per i conci) si scarica e decodifica una volta */
/* layer della camera: gli oggetti nascosti dallo spaccato passano sul layer NASCOSTO, che la camera non vede ma il sole sì
   (così le loro ombre restano anche quando il muro sparisce) */
const NASCOSTO=1;

export async function avvia(stanza){
const Q=new URLSearchParams(location.search);
/* lo scan si chiede subito, mentre la scheda grafica si prepara */
const scanP=stanza.scan?fetch(stanza.scan.file).then(r=>r.json()):null;
const telefono=matchMedia('(pointer:coarse)').matches||innerWidth<700;

/* ---------- renderer, scena, camera ---------- */
/* ?gl=1 forza il ripiego WebGL2 (per confrontare) */
const R=new THREE.WebGPURenderer({antialias:false,forceWebGL:Q.get('gl')==='1'});await R.init();
/* se la scheda grafica perde il dispositivo WebGPU, si riapre la pagina sul ripiego WebGL2 (una volta sola) */
if(R.backend.isWebGPUBackend&&R.backend.device)R.backend.device.lost.then(info=>{if(info.reason!=='destroyed'&&Q.get('gl')!=='1'){Q.set('gl','1');location.search=Q.toString()}});
const pixel=()=>Math.min(devicePixelRatio,telefono?2:1.5);
R.setPixelRatio(pixel());R.setSize(innerWidth,innerHeight);
/* tono filmico ACES: più contrasto e colori più pieni di AgX; ?tm=agx per confrontare */
R.toneMapping=Q.get('tm')==='agx'?THREE.AgXToneMapping:THREE.ACESFilmicToneMapping;
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;
document.body.appendChild(R.domElement);
const S=new THREE.Scene();
/* luce della stanza (stanza.luce): all'aperto sole fermo con ombre e cielo azzurro; al chiuso niente sole, luce diffusa più forte e sfondo neutro */
const LU=stanza.luce||{},so=LU.sole;
R.toneMappingExposure=+(Q.get('esp')||LU.esposizione||1.25);
if(LU.cielo!==false){/* cielo: azzurro uniforme, su una sfera attorno alla stanza */
  const cielo=new THREE.Mesh(new THREE.SphereGeometry(120,16,8),new THREE.MeshBasicMaterial({color:+(Q.get('cielo')||0x6fa8dc),side:THREE.BackSide,fog:false,toneMapped:false}));cielo.userData.cielo=true;S.add(cielo)}
else S.background=new THREE.Color(LU.sfondo??0xd8d2c8);
{const pm=new THREE.PMREMGenerator(R);S.environment=pm.fromScene(new RoomEnvironment(),0.04,.1,100,{size:64}).texture;/* 64 px bastano: è solo un riflesso tenue, e a 256 bloccava l'avvio */S.environmentIntensity=LU.ambiente??.35;pm.dispose()}
const cam=new THREE.PerspectiveCamera(50,innerWidth/innerHeight,0.05,200);
let sporco=true;const sporca=()=>{sporco=true};
const ctl=new OrbitControls(cam,R.domElement);ctl.addEventListener('change',sporca);ctl.enableDamping=true;ctl.maxDistance=45;ctl.minDistance=0.3;

/* il sole non si muove: la mappa delle ombre si disegna una volta sola (e di nuovo quando arriva un modello o cambia il sole).
   La sua camera vede tutti i layer, anche gli oggetti nascosti dallo spaccato */
let sole=null;
/* la camera delle ombre si stringe sugli oggetti della stanza visti dal sole (non un quadrato fisso più grande): più pixel per metro, ombre nette */
const bS=new THREE.Box3(),bO=new THREE.Box3();
function stringiOmbre(){const c=sole.shadow.camera;sole.updateMatrixWorld(true);sole.target.updateMatrixWorld(true);
  c.position.copy(sole.position);c.lookAt(sole.target.position);c.updateMatrixWorld(true);bS.makeEmpty();
  S.traverse(o=>{if(!o.isMesh||!(o.castShadow||o.receiveShadow)||o.userData.cielo)return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
    bO.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).applyMatrix4(c.matrixWorldInverse);bS.union(bO)});
  if(bS.isEmpty())return;const m=.1;
  Object.assign(c,{left:bS.min.x-m,right:bS.max.x+m,bottom:bS.min.y-m,top:bS.max.y+m,near:Math.max(.1,-bS.max.z-1),far:-bS.min.z+1});c.updateProjectionMatrix()}
const ombre=()=>{if(sole){stringiOmbre();sole.shadow.needsUpdate=true}sporco=true};
window.cameraOmbre=()=>sole&&(({left,right,top,bottom,near,far})=>({left,right,top,bottom,near,far}))(sole.shadow.camera);
if(so){const centro=so.centro||[0,0,0];
  sole=new THREE.DirectionalLight(0xffe8cc,so.intensita??3.4);sole.target.position.set(...centro);
  /* direzione del sole: azimut (gradi, 0 = verso +x, 90 = verso +z) e altezza sull'orizzonte; ?sole=az,alt per provarla */
  window.sole=(az,alt)=>{const a=THREE.MathUtils.degToRad(az),e=THREE.MathUtils.degToRad(alt);
    sole.position.set(centro[0]+Math.cos(e)*Math.cos(a)*25,centro[1]+Math.sin(e)*25,centro[2]+Math.cos(e)*Math.sin(a)*25);ombre()};
  const q=(Q.get('sole')||'').split(',').map(Number);window.sole(...(q.length===2&&q.every(isFinite)?q:[so.az,so.alt]));
  sole.castShadow=true;sole.shadow.mapSize.setScalar(telefono?2048:4096);sole.shadow.bias=-0.0003;sole.shadow.normalBias=0.02;sole.shadow.radius=1;
  sole.shadow.autoUpdate=false;sole.shadow.camera.layers.enableAll();
  S.add(sole,sole.target)}
/* luce diffusa: cielo sopra, rimbalzo caldo da sotto (in un ambiente stretto la luce d'ombra arriva soprattutto dai muri al sole) */
S.add(new THREE.HemisphereLight(0xcddbee,0xdcae82,+(Q.get('emi')||LU.emisfero||.8)));

/* ---------- caricamenti: la pagina è "pronta" quando sono arrivati tutti (texture, foto, modelli) ---------- */
const GESTORE=THREE.DefaultLoadingManager;
let fermo=true,finito=()=>{};GESTORE.onStart=()=>{fermo=false};GESTORE.onLoad=()=>{fermo=true;finito()};
const scan=await scanP;

const A=(await import('./attrezzi.js?v='+VER)).attrezzi({R,S,telefono,sporca:()=>{sporco=true},smusso:Q.get('smusso')!=='0',dopoModello:m=>{classifica(m);ombre()}});
const {TSL,posStanza,muschio,rilievoFoto,riflesso,catturaRiflessi,MAT,SCALA,std,pietra,piu,tex,texture,foto,fotoTassello,grana,polvere,luceCielo,Bp,geoPietra,conci,modello,B,C,Bm,geoB,gruppo,metti,anello,uvMetri,parete,fotoMuro,volta,tornito,tubo,costa,caso,copie,copieB}=A;


/* ---------- spaccato: un muro sparisce (con ciò che vi è appeso) quando la camera sta oltre il suo piano ----------
   Un lato è un piano con la normale verso l'esterno: {id, n:[x,y,z], d} (fuori quando n·p > d), oppure per i muri dritti {id, asse:'x'|'z', piano, s:±1};
   con n = [0,1,0] è il soffitto o la volta. Gli oggetti si assegnano a un lato in due modi:
   - esplicito: M.lato(oggetto, 'id', ...) (muri ridisegnati, foto, cose appese: da preferire);
   - per posizione, per tutto il resto (pezzi dello scan, oggetti di primo livello): il centro sta tra banda[0] dentro e banda[1] oltre il piano
     (di norma 16 cm dentro e 50 cm fuori). Un gruppo sparisce intero; vicino a un angolo un oggetto può appartenere a due lati */
const LATI=(stanza.lati||[]).map((l,i)=>{const n=l.n?new THREE.Vector3(...l.n).normalize():new THREE.Vector3(l.asse==='x'?l.s:0,0,l.asse==='z'?l.s:0);
  return {id:l.id??String(i),n,d:l.n?l.d:l.piano*l.s,banda:l.banda||[-.16,.5],objs:[]}});
const lato=(o,...ids)=>{o.userData.lati=ids;return o};
/* fondali: ciò che si vede solo da dentro la stanza (scorci oltre le porte) */
/* sottoTetto: si vede solo con la camera sotto stanza.tetto (scorci che dall'alto sbucherebbero sopra i muri); gli altri, come un passaggio
   oltre una porta, restano anche guardando dall'alto da dentro i muri, altrimenti nel vano si vedrebbe il cielo */
const FONDALI=[];const fondale=(g,sottoTetto=false)=>{FONDALI.push(g);g.traverse(o=>{if(o.isMesh){o.userData.sottoTetto=sottoTetto;FONDALI.push(o)}})};
const bx=new THREE.Box3(),cc=new THREE.Vector3();
function classifica(o){if(o.userData.cielo||o.isLight||FONDALI.includes(o))return;
  let scelti=o.userData.lati&&LATI.filter(l=>o.userData.lati.includes(l.id));
  if(!scelti){bx.setFromObject(o);if(bx.isEmpty())return;bx.getCenter(cc);scelti=LATI.filter(l=>{const d=cc.dot(l.n)-l.d;return d>l.banda[0]&&d<l.banda[1]})}
  if(!scelti.length)return;const mesh=[];o.traverse(m=>{if(m.isMesh)mesh.push(m)});scelti.forEach(l=>l.objs.push(...mesh));sporco=true}
/* camera dentro la stanza: stanza.dentro(p) se c'è, altrimenti dentro tutti i lati */
const fuoriDa=l=>cam.position.dot(l.n)-l.d>.05;
const dentro=()=>stanza.dentro?stanza.dentro(cam.position):!LATI.some(fuoriDa);
const mostra=(o,si)=>o.layers.set(si?0:NASCOSTO);
function spaccato(){const fuori=LATI.map(fuoriDa);
  LATI.forEach(l=>l.objs.forEach(o=>mostra(o,true)));LATI.forEach((l,i)=>{if(fuori[i])l.objs.forEach(o=>mostra(o,false))});
  const d=dentro(),sotto=cam.position.y<(stanza.tetto??Infinity);FONDALI.forEach(o=>mostra(o,d&&(sotto||!o.userData.sottoTetto)))}


const M={THREE,S,R,cam,Q,telefono,TSL,posStanza,muschio,rilievoFoto,riflesso,MAT,SCALA,std,pietra,piu,tex,texture,foto,fotoTassello,grana,polvere,luceCielo,Bp,geoPietra,conci,modello,B,C,Bm,geoB,gruppo,metti,anello,uvMetri,parete,fotoMuro,volta,tornito,tubo,costa,caso,copie,copieB,lato,fondale,sporca,ombre};
await stanza.costruisci(M);

/* ---------- scan: muri e pavimenti dal file della mappa, tolti quelli ridisegnati (dopo la stanza, che definisce i loro materiali) ---------- */
if(scan){const sc=stanza.scan;
  for(const pt of scan.parts){
    /* muri e pavimenti sempre; gli arredi (tavoli, scaffali...) solo se la stanza chiede sc.mobili, come segnaposto finché non sono ridisegnati */
    const tipo=pt.k==='wall'||pt.k==='floor'?pt.k:sc.mobili&&!['door','window','opening'].includes(pt.k)?'mobile':null;
    if(!tipo||sc.togli?.includes(pt.id))continue;
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pt.p,3));g.setIndex(pt.i);
    const me=metti(S,uvMetri(g),MAT[sc.materiali?.[pt.id]||{floor:sc.pavimento,wall:sc.muro,mobile:sc.mobili}[tipo]],tipo!=='floor');
    me.position.y=sc.sposta?.[pt.id]||0;if(sc.fondale?.includes(pt.id))fondale(me)}}


S.updateMatrixWorld(true);S.children.forEach(classifica);
/* i programmi della scheda grafica si preparano mentre arrivano le foto, invece di bloccare il primo fotogramma */
await R.compileAsync(S,cam).catch(e=>console.warn('compileAsync',e));

/* ---------- viste e camera ---------- */
/* stanza.viste: {chiave:{p:[x,y,z], t:[x,y,z], etichetta, interna}}; interna = punto di vista di una persona (niente allontanamento sul telefono).
   I pulsanti in basso nascono da qui */
const VISTE=stanza.viste;
function vai(k){if(!VISTE[k])k=Object.keys(VISTE)[0];const {p,t,interna}=VISTE[k];
  /* schermo verticale (telefono): stessa direzione, camera più lontana perché la stanza entri in larghezza */
  const lontano=interna?1:Math.max(1,1.15/Math.min(1,innerWidth/innerHeight)**.75);
  cam.position.set(...p.map((v,i)=>t[i]+(v-t[i])*lontano));ctl.target.set(...t);cam.fov=telefono&&!interna?60:50;cam.updateProjectionMatrix();ctl.update();
  document.querySelectorAll('#barra button').forEach(b=>b.classList.toggle('on',b.dataset.v===k));sporco=true}
{const barra=document.getElementById('barra');
  Object.entries(VISTE).forEach(([k,v])=>{const b=document.createElement('button');b.dataset.v=k;b.textContent=v.etichetta||k;b.onclick=()=>vai(k);barra.append(b)})}
/* diagnostica: window.picca(u,v) dice quale oggetto sta sotto il pixel (u,v) in coordinate 0..1 */
window.scena=S;/* per gli strumenti (tools/cuoci_luce.py esporta la scena da qui) */
window.picca=(u,v)=>{const rc=new THREE.Raycaster();rc.setFromCamera(new THREE.Vector2(u*2-1,1-v*2),cam);
  return rc.intersectObjects(S.children,true).slice(0,4).map(i=>({d:+i.distance.toFixed(2),p:i.point.toArray().map(x=>+x.toFixed(2)),tipo:i.object.geometry?.type,mat:i.object.material?.map?.isCanvasTexture?'canvas':i.object.material?.color?.getHexString(),padre:i.object.parent?.type}))};
/* posa esatta per i confronti con le foto: posizione, punto guardato, fov verticale (gradi), rollio (gradi) */
window.posa=(p,t,fov=50,rollio=0)=>{cam.position.set(...p);ctl.target.set(...t);cam.fov=fov;cam.updateProjectionMatrix();ctl.update();
  cam.rotateZ(THREE.MathUtils.degToRad(rollio));ctl.enabled=!rollio;rendi()};
/* posa da matrice camera→mondo (colonne x, y, z della camera e posizione), fov verticale: per le pose ricavate dal video */
window.posaMatrice=(m,fov)=>{new THREE.Matrix4().fromArray(m).decompose(cam.position,cam.quaternion,new THREE.Vector3());
  cam.fov=fov;cam.updateProjectionMatrix();ctl.enabled=false;rendi()};
vai(Q.get('vista')||Object.keys(VISTE)[0]);
/* ?maschera=1: solo la luce diretta del sole, bianco dove batte e nero in ombra, cielo blu.
   Serve a regolare la direzione del sole confrontando le ombre con le foto */
const MASCHERA=Q.get('maschera')==='1';
if(MASCHERA){const bianco=new THREE.MeshLambertMaterial({color:0xffffff,side:THREE.DoubleSide});
  S.traverse(o=>{if(o.isMesh)o.userData.cielo?o.visible=false:o.material=bianco;if(o.isHemisphereLight)o.intensity=0});
  S.environment=null;S.background=new THREE.Color(0x0000ff);R.toneMapping=THREE.NoToneMapping;if(sole){sole.intensity=2.5;sole.color.set(0xffffff)}}

/* ---------- rendering ---------- */
/* post-produzione "da motore di gioco" in TSL: ombreggiatura negli angoli (GTAO, ?ao=0 la spegne), alone sulle alte luci (bloom, solo desktop),
   tono filmico ACES, poi grading caldo (ombre verso il bruno, luci verso l'ambra, saturazione e contrasto leggeri), vignettatura e FXAA. ?pp=0 li spegne */
let rp=null;
if(!MASCHERA&&Q.get('pp')!=='0'){
  const sp=pass(S,cam);sp.setMRT(mrt({output,normal:normalView}));
  const col=sp.getTextureNode('output');let lit=col;
  if(Q.get('ao')!=='0'){const ap=ao(sp.getTextureNode('depth'),sp.getTextureNode('normal'),cam);ap.radius.value=.6;ap.distanceExponent.value=1.5;ap.thickness.value=1;ap.scale.value=1.2;
    if(telefono){ap.resolutionScale=.5;ap.samples.value=8}/* sul telefono a metà risoluzione: si vede uguale, costa un quarto */
    /* il GTAO a pochi campioni fa una grana a puntini sugli oggetti (sul telefono molto visibile): il filtro la ammorbidisce rispettando i bordi */
    const liscio=denoise(ap.getTextureNode(),sp.getTextureNode('depth'),sp.getTextureNode('normal'),cam);
    lit=col.mul(mix(float(1),liscio.r,.9))}
  if(!telefono)lit=lit.add(bloom(lit,+(Q.get('bloom')||.18),.7,.88));
  const sat=uniform(+(Q.get('sat')||.95)),caldo=uniform(+(Q.get('caldo')||.5)),vig=uniform(.28);
  const grading=Fn(([c])=>{const x=c.rgb.toVar();const l=dot(x,vec3(.2126,.7152,.0722)).toVar();
    x.assign(mix(vec3(l),x,sat));
    x.mulAssign(mix(vec3(1),vec3(1.05,1,.9),caldo.mul(smoothstep(.2,.9,l))));                     /* luci verso l'ambra */
    x.addAssign(vec3(.022,.008,-.004).mul(caldo).mul(float(1).sub(smoothstep(0,.45,l))));          /* ombre verso il bruno caldo */
    x.assign(mix(x,x.mul(x).mul(float(3).sub(x.mul(2))),.22));                                    /* curva a S leggera */
    const d=screenUV.sub(.5);x.mulAssign(float(1).sub(vig.mul(smoothstep(.25,.85,dot(d,d).mul(2)))));
    return vec4(x,1)});
  rp=new THREE.RenderPipeline(R);rp.outputColorTransform=false;
  rp.outputNode=fxaa(grading(renderOutput(lit,R.toneMapping,R.outputColorSpace)))}
function rendi(){spaccato();rp?rp.render():R.render(S,cam)}
window.rendi=rendi;
/* ridimensionamento: su iPhone la barra di Safari cambia l'altezza mentre si trascina; i buffer vanno rifatti alla misura vera
   e ridisegnati dopo un attimo, quando la misura si è fermata */
let tRidim=0;
function ridimensiona(){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();R.setPixelRatio(pixel());R.setSize(innerWidth,innerHeight);sporco=true}
function ridimensionaConCalma(){ridimensiona();clearTimeout(tRidim);tRidim=setTimeout(ridimensiona,250)}
addEventListener('resize',ridimensionaConCalma);addEventListener('orientationchange',ridimensionaConCalma);
window.visualViewport?.addEventListener('resize',ridimensionaConCalma);
/* ripiego WebGL2: se il contesto si perde (app in secondo piano sul telefono) si aspetta che torni e si ridisegnano anche le ombre */
R.domElement.addEventListener('webglcontextlost',e=>e.preventDefault());R.domElement.addEventListener('webglcontextrestored',ombre);
R.setAnimationLoop(()=>{if(ctl.enabled)ctl.update();if(sporco){sporco=false;rendi()}});
window.motore=R.backend.isWebGPUBackend?'WebGPU':'WebGL2';document.title=stanza.titolo+' · Prova realistica · Ex Convento';document.getElementById('nota').textContent=stanza.nota+' · Motore: '+window.motore;
/* pronta quando tutto è arrivato (window.pronto serve agli script degli screenshot) */
if(!fermo)await new Promise(r=>{finito=r});
/* prima le ombre, poi (al fotogramma dopo) la ripresa per i vetri che specchiano */
ombre();requestAnimationFrame(()=>{catturaRiflessi();requestAnimationFrame(()=>requestAnimationFrame(()=>{window.pronto=true}))})}
