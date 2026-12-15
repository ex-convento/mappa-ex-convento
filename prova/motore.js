/* Motore della prova realistica (docs/PERCORSO.md §18 e seguenti): tutto ciò che vale per ogni stanza.
   La pagina prova/index.html?stanza=<id> carica il motore e la stanza (prova/stanze/<id>.js), che riceve gli attrezzi del motore
   nell'oggetto M, come le stanze della mappa vera. La stanza dichiara: titolo, nota, scan, luce, lati, dentro, tetto, viste, costruisci(M).
   three.js 0.187 con il renderer WebGPU (ripiega da solo su WebGL2 dove WebGPU non c'è), moduli ES dall'importmap, nessuna build. */
import * as THREE from 'three/webgpu';
import {pass,mrt,output,normalView,renderOutput,Fn,vec3,vec4,float,uniform,mix,smoothstep,dot,screenUV} from 'three/tsl';
import {ao} from 'three/addons/tsl/display/GTAONode.js';
import {bloom} from 'three/addons/tsl/display/BloomNode.js';
import {fxaa} from 'three/addons/tsl/display/FXAANode.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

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
const ombre=()=>{if(sole)sole.shadow.needsUpdate=true;sporco=true};
if(so){const centro=so.centro||[0,0,0],lato=so.lato||10;
  sole=new THREE.DirectionalLight(0xffe8cc,so.intensita??3.4);sole.target.position.set(...centro);
  /* direzione del sole: azimut (gradi, 0 = verso +x, 90 = verso +z) e altezza sull'orizzonte; ?sole=az,alt per provarla */
  window.sole=(az,alt)=>{const a=THREE.MathUtils.degToRad(az),e=THREE.MathUtils.degToRad(alt);
    sole.position.set(centro[0]+Math.cos(e)*Math.cos(a)*25,centro[1]+Math.sin(e)*25,centro[2]+Math.cos(e)*Math.sin(a)*25);ombre()};
  const q=(Q.get('sole')||'').split(',').map(Number);window.sole(...(q.length===2&&q.every(isFinite)?q:[so.az,so.alt]));
  sole.castShadow=true;sole.shadow.mapSize.set(2048,2048);sole.shadow.bias=-0.0004;sole.shadow.normalBias=0.03;sole.shadow.radius=3;
  sole.shadow.autoUpdate=false;sole.shadow.camera.layers.enableAll();
  Object.assign(sole.shadow.camera,{left:-lato,right:lato,top:lato,bottom:-lato,near:1,far:60});
  S.add(sole,sole.target)}
/* luce diffusa: cielo sopra, rimbalzo caldo da sotto (in un ambiente stretto la luce d'ombra arriva soprattutto dai muri al sole) */
S.add(new THREE.HemisphereLight(0xcddbee,0xdcae82,+(Q.get('emi')||LU.emisfero||.8)));

/* ---------- caricamenti: la pagina è "pronta" quando sono arrivati tutti (texture, foto, modelli) ---------- */
const GESTORE=THREE.DefaultLoadingManager;
let fermo=true,finito=()=>{};GESTORE.onStart=()=>{fermo=false};GESTORE.onLoad=()=>{fermo=true;finito()};
const TL=new THREE.TextureLoader(),GL=new GLTFLoader();
const ANISO=R.getMaxAnisotropy();
const scan=await scanP;

/* ---------- texture: una per file (e per lato del tassello), condivisa da tutti i materiali che la usano ----------
   Il renderer WebGPU non condivide le immagini tra texture diverse: una per materiale riempirebbe la memoria del telefono.
   metri: lato del tassello ripetuto, con UV in metri (uvMetri); senza metri la texture copre la superficie una volta (foto dei muri) */
const TEX=new Map();
function texture(file,{metri,srgb=true}={}){const k=file+'@'+(metri||'');if(!TEX.has(k)){
  const t=TL.load('texture/'+file+'?v='+VER);t.anisotropy=ANISO;if(srgb)t.colorSpace=THREE.SRGBColorSpace;
  if(metri){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/metri,1/metri)}TEX.set(k,t)}return TEX.get(k)}
/* texture CC0 (Poly Haven) in famiglie nome_diff/_nor/_rough.jpg; lato del tassello di ogni famiglia (la stanza può aggiungerne in M.SCALA) */
const SCALA={tufo:1.4,lastre:1.2,legno:.8,ruggine:.8};
const tex=(nome,srgb)=>{const f=nome.split('_')[0];if(!SCALA[f])console.warn('texture senza scala in M.SCALA:',f);return texture(nome+'.jpg',{metri:SCALA[f]||1,srgb})};
/* foto ritoccate (muri, pavimento, nicchia): sul telefono la versione a metà risoluzione (file-tel.webp, da tools/foto_telefono.py),
   quattro volte più leggera da decodificare e da tenere in memoria */
const perTelefono=file=>telefono&&file.endsWith('.webp')?file.replace(/\.webp$/,'-tel.webp'):file;
const foto=file=>texture(perTelefono(file));
function pietra(nome,colore,o={}){return new THREE.MeshStandardMaterial({map:tex(nome+'_diff',true),normalMap:tex(nome+'_nor',false),
  roughnessMap:tex(nome+'_rough',false),color:colore,normalScale:new THREE.Vector2(o.rilievo??1,o.rilievo??1),side:THREE.DoubleSide})}
/* la texture del legno e quella della ruggine sono molto scure: si schiariscono moltiplicando il colore */
const piu=(m,k)=>(m.color.multiplyScalar(k),m);
const std=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.8,...o});
/* materiali comuni, creati solo se una stanza li usa (così non si scaricano texture inutili); la stanza può aggiungerne altri a M.MAT */
const FABBRICA={
  tufo:()=>pietra('tufo',0xe8d6b8,{rilievo:1.6}),
  parapetto:()=>pietra('tufo',0x8a8476,{rilievo:3}),
  chiaro:()=>pietra('tufo',0xf6ecdc,{rilievo:.5}),
  calce:()=>pietra('tufo',0xb8ab96,{rilievo:.5}),
  gradino:()=>pietra('lastre',0xeee4d2),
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
  new THREE.ImageLoader().load('texture/tufo_diff.jpg?v='+VER,im=>{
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
    m.map.needsUpdate=m.bumpMap.needsUpdate=true;sporco=true;
    GESTORE.itemEnd('conci')},undefined,e=>{console.error('conci',e);GESTORE.itemEnd('conci')});
  return m}

/* modelli 3D CC0 di Poly Haven (prova/modelli/<nome>/): un file si scarica una volta sola, ogni uso ne riceve una copia */
const MODELLI={};
function modello(nome,uso){GESTORE.itemStart('modello-'+nome);
  (MODELLI[nome]??=GL.loadAsync(`modelli/${nome}/${nome}.gltf`).then(g=>{g.scene.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});return g.scene}))
    .then(sc=>{const m=sc.clone();uso(m);S.add(m);classifica(m);ombre()},e=>console.error(nome,e)).finally(()=>GESTORE.itemEnd('modello-'+nome))}

/* ---------- primitive: base appoggiata a y0 (come nella mappa) ---------- */
/* mesh già pronta: ombre portate e ricevute, aggiunta al padre */
const metti=(p,g,m,ombra=true)=>{const o=new THREE.Mesh(g,m);o.castShadow=ombra;o.receiveShadow=true;p.add(o);return o};
/* anello (toro) orizzontale, o girato con rot; arco minore di 2π per i manici a mezzo giro */
const anello=(p,R,t,m,[x,y,z],{rot=[Math.PI/2,0,0],arco=Math.PI*2,seg=[8,32],ombra=true}={})=>{const o=metti(p,new THREE.TorusGeometry(R,t,seg[0],seg[1],arco),m,ombra);o.position.set(x,y,z);o.rotation.set(...rot);return o};
const SENZA_SMUSSO=Q.get('smusso')==='0';
/* geometrie uguali (gradini, sbarre, chiodi...) si costruiscono una volta sola e si condividono */
const GEO=new Map(),geo=(k,f)=>GEO.get(k)??GEO.set(k,f()).get(k);
const geoB=(w,h,d)=>geo(`B${w},${h},${d}`,()=>{const mn=Math.min(w,h,d);return mn>.025&&!SENZA_SMUSSO?new RoundedBoxGeometry(w,h,d,2,Math.min(.008,mn*.28)):new THREE.BoxGeometry(w,h,d)});
function B(p,w,h,d,m,x,y0,z){const o=metti(p,geoB(w,h,d),m);o.position.set(x,y0+h/2,z);return o}
function C(p,r,h,m,x,y0,z,seg=18,rb=r){const o=metti(p,geo(`C${r},${rb},${h},${seg}`,()=>new THREE.CylinderGeometry(r,rb,h,seg)),m);o.position.set(x,y0+h/2,z);return o}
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
  fori.forEach(f=>sh.holes.push(foro(f.u,f.w,f.y0||0,f.h,f.arco)));
  const g=new THREE.ExtrudeGeometry(sh,{depth:sp,bevelEnabled:false,curveSegments:24});g.translate(0,0,-sp/2);
  g.rotateY(Math.atan2(-dz,dx));g.translate(da[0],0,da[1]);
  return metti(padre,uvMetri(g),mat)}

/* foto di un muro: immagine ortogonale (foto ritoccata raddrizzata con tools/muro_da_foto_dritta.py) su un piano appena davanti al muro,
   con i fori di nicchie, finestre e arco, così restano incassati. Decisione di Francesco del 14 dicembre 2026 (PERCORSO.md §18).
   asse 'x': muro sul piano x = val, la foto va da z = a0 a z = a1; asse 'z': piano z = val, da x = a0 a x = a1; altezza da 0 a H;
   fori [centro, larghezza, quota, altezza, arco?]; alfa: la foto ha parti trasparenti (ritagli per oggetti 3D), altrimenti è opaca (più veloce) */
function fotoMuro({file,asse,val,a0,a1,H,fori=[],alfa=false}){
  const sh=new THREE.Shape([[a0,0],[a1,0],[a1,H],[a0,H]].map(([a,b])=>new THREE.Vector2(a,b)));
  fori.forEach(([c,w,y0,h,arco])=>sh.holes.push(foro(c,w,y0,h,arco)));
  const g=new THREE.ShapeGeometry(sh),q=g.attributes.position,uv=g.attributes.uv;
  for(let i=0;i<q.count;i++)uv.setXY(i,(q.getX(i)-a0)/(a1-a0),q.getY(i)/H);
  if(asse==='x'){g.rotateY(-Math.PI/2);g.translate(val,0,0)}else g.translate(0,0,val);
  const m=new THREE.MeshStandardMaterial({map:foto(file),alphaTest:alfa?.5:0,roughness:.95,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  return metti(S,g,m,false)}

/* pavimento da foto ripetibile (un tassello = metri), con UV in metri del mondo: va bene per i pezzi dello scan e per i box (uvMetri).
   La foto si guarda dall'alto con il nord in alto: v verso −z */
function fotoTassello(file,metri,o={}){const k=file+'@-'+metri;
  if(!TEX.has(k)){const t=TL.load('texture/'+perTelefono(file)+'?v='+VER);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ANISO;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/metri,-1/metri);TEX.set(k,t)}
  return new THREE.MeshStandardMaterial({map:TEX.get(k),roughness:.92,...o})}

/* ---------- attrezzi per le sagome: tornito (profilo [raggio, quota] fatto girare), tubo lungo una linea, colonna a coste ---------- */
function tornito(p,prof,m,x,y,z,seg=32){const o=metti(p,new THREE.LatheGeometry(prof.map(([r,h])=>new THREE.Vector2(r,h)),seg),m);o.position.set(x,y,z);return o}
function tubo(p,punti,r,m,seg=24){const c=new THREE.CatmullRomCurve3(punti.map(a=>new THREE.Vector3(...a)),false,'catmullrom',.1);
  return metti(p,new THREE.TubeGeometry(c,seg,r,8,false),m)}
function costa(r,h,coste=6,prof=.16,seg=40){const g=new THREE.CylinderGeometry(r,r,h,coste*8,seg),q=g.attributes.position;
  for(let i=0;i<q.count;i++){const x=q.getX(i),z=q.getZ(i),a=Math.atan2(z,x),k=(1-prof+prof*Math.abs(Math.cos(a*coste/2))**.6)*(1-.3*(q.getY(i)/h+.5)**2);q.setX(i,x*k);q.setZ(i,z*k)}
  g.computeVertexNormals();return g}
/* numeri casuali ripetibili (stesso seme, stesse foglie a ogni apertura) */
let seme=7;const caso=()=>{seme=seme+0x6D2B79F5|0;let t=Math.imul(seme^seme>>>15,1|seme);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* tante copie della stessa mesh in una sola chiamata di disegno: pose = [[posizione, rotazione (Euler), scala], ...] */
function copie(p,geo,m,pose,ombra=true){const im=new THREE.InstancedMesh(geo,m,pose.length),mx=new THREE.Matrix4(),qt=new THREE.Quaternion(),sc=new THREE.Vector3();
  pose.forEach(([pos,rot,s],i)=>{qt.setFromEuler(rot);sc.setScalar(s??1);mx.compose(pos,qt,sc);im.setMatrixAt(i,mx)});
  im.castShadow=ombra;im.receiveShadow=true;p.add(im);return im}
/* tanti box uguali (sbarre, chiodi, pioli) in una sola chiamata di disegno: basi [x,y0,z] come in B */
const copieB=(p,w,h,d,m,basi)=>copie(p,geoB(w,h,d),m,basi.map(([x,y,z])=>[new THREE.Vector3(x,y+h/2,z),new THREE.Euler()]));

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

/* volta a botte lungo x, da x0 a x1 (anche funzioni di z, per le pareti oblique), sezione y(z) da z = −W a W: griglia con UV in metri */
function volta({x0,x1,W,y,mat,nz=24,nx=24}){const X0=typeof x0==='function'?x0:()=>x0,X1=typeof x1==='function'?x1:()=>x1,pos=[],idx=[],uv=[];
  for(let j=0;j<=nz;j++){const z=-W+2*W*j/nz,yy=y(z);let arco=0;if(j){const zp=z-2*W/nz;arco=uv[uv.length-1]+Math.hypot(z-zp,yy-y(zp))}
    for(let i=0;i<=nx;i++){const x=X0(z)+(X1(z)-X0(z))*i/nx;pos.push(x,yy,z);uv.push(x,arco)}}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;idx.push(a,b,a+1,a+1,b,b+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const m=metti(S,g,mat);m.material.side=THREE.DoubleSide;return m}

const M={THREE,S,R,cam,Q,telefono,MAT,SCALA,std,pietra,piu,tex,texture,foto,fotoTassello,conci,modello,B,C,Bm,geoB,gruppo,metti,anello,uvMetri,parete,fotoMuro,volta,tornito,tubo,costa,caso,copie,copieB,lato,fondale,sporca,ombre};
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
    lit=col.mul(mix(float(1),ap.getTextureNode().r,.9))}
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
ombre();requestAnimationFrame(()=>requestAnimationFrame(()=>{window.pronto=true}))}
