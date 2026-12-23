/* Il Laboratorio allestito per una serata di stand-up: pagina a sé (giro 122), senza il motore della mappa.
   Coordinate del Laboratorio (docs/stanze/laboratorio.md): metri, x da ovest (−6) a est, z da sud (−2,5) a nord (2,5), pavimento a y = 0.
   Muri e porte dallo scan. Arredi e pedana dalla foto di Francesco del 23/12/2026: camera della foto calcolata sui punti noti della sala
   (finestra, porta P2, spigoli), poi letti i piedi dei mobili sul pavimento. Incertezza: 10–20 cm. */
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import * as A from './prenota.js?v=6';
const $=id=>document.getElementById(id);

/* ---------- la disposizione ---------- */
const SALA={pedana:{x0:3.42,x1:4.22,z0:-.01,z1:1.19,h:.144}};          /* un pallet EUR 80 × 120 */
/* le sedie come le hanno messe davvero: 41, in due blocchi con il corridoio in mezzo. Posizioni lette sulle piastrelle da 40 cm nelle foto di Francesco
   (23/12/2026, sera; giro 129): la griglia torna entro 1 cm, i tre muri a cui è ancorata entro circa 10. Piedi davanti della fila A a x 2,03, piedi dietro della
   fila G a x −2,80: 4,83 m, dodici piastrelle. x: centro della fila; nord e sud: centri dei posti, dal muro della P2 verso i mobili della P3 */
const FILE=[{x:1.8,nord:[2.17,1.625,1.09],sud:[.04,-.505,-1.05]},{x:1.067,nord:[2.15,1.605,1.06],sud:[.08,-.465,-1.01]},{x:.333,nord:[2.13,1.585,1.04],sud:[.12,-.42,-.965,-1.5]},{x:-.4,nord:[2.11,1.565,1.02],sud:[.17,-.375,-.92,-1.465]},
  {x:-1.16,nord:[1.01],sud:[.17,-.375,-.92,-1.465]},{x:-1.9,nord:[1.03],sud:[.17,-.375,-.92,-1.465]},{x:-2.65,nord:[1.08],sud:[.14,-.41,-.95,-1.49]}];
/* sedie ISO impilabili (Francesco, 23/12/2026): struttura nera, cuscini in finta pelle bianca. 53 × 57 cm, alte 81: misure tipiche dei cataloghi, da
   controllare con il metro. Posti numerati da sinistra guardando la pedana */
const disponi=()=>FILE.map((f,i)=>[...f.nord,...f.sud].sort((a,b)=>a-b).map((z,k)=>{const fila=String.fromCharCode(65+i);return{id:fila+(k+1),fila,numero:k+1,x:f.x,z}}));

/* ---------- scena ----------
   Nessuna luce accesa dal vivo: faretti, rimbalzi e ombre morbide sono calcolati prima (tools/serata_luce.*) e letti da luce.bin e luce_*.webp.
   - superfici grandi (pavimento, muri, volta): una mappa di luce ciascuna (SUPERFICI);
   - arredi, spalle dei muri, striscione, roll-up: luce nei vertici, nell'ordine in cui il codice li crea (DA_CUOCERE). Chi cambia un arredo rifà la luce;
   - sedie, che si spostano con le misure: un volume di luce per tutta la sala, la loro ombra propria nei vertici e un'ombra a terra per ciascuna;
   - riflessi: una ripresa della sala, presa una volta sola all'avvio. */
const Q=new URLSearchParams(location.search),CUOCI=Q.has('cuoci'),VER=new URL(import.meta.url).searchParams.get('v')||'dev';
const cv=$('c'),R=new THREE.WebGLRenderer({canvas:cv,antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,2));R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=.95;
const S=new THREE.Scene();S.background=new THREE.Color(0x120e0c);
const cam=new THREE.PerspectiveCamera(45,1,.05,120),ctl=new OrbitControls(cam,cv);
ctl.enableDamping=true;ctl.maxPolarAngle=Math.PI*.495;ctl.minDistance=.05;ctl.maxDistance=45;ctl.screenSpacePanning=false;
let sporco=true;const sporca=()=>{sporco=true};ctl.addEventListener('change',sporca);

const carica=new THREE.TextureLoader(),ATTESE=[];
const tex=(f,o={})=>{let fatto;ATTESE.push(new Promise(r=>{fatto=r}));const t=carica.load(f,()=>{fatto();sporca()},undefined,()=>{console.error('texture '+f);fatto()});
  t.anisotropy=8;if(o.metri){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/o.metri,1/o.metri)}if(o.colore!==false)t.colorSpace=THREE.SRGBColorSpace;if(o.canale)t.channel=o.canale;return t};
const T='../prova/texture/',locale=f=>f+'?v='+VER;

/* binario e faretti, misurati sulle foto (23/12/2026): i cavetti partono dalla volta, che è nota dallo scan, e danno tutti la stessa quota (3,35 m, ±1 cm)
   e la stessa distanza dalla mezzeria. b: attacco sul binario [x, z]; a: punto a cui guarda. Per la serata ne restano accesi due (Francesco): quello con i, intensità
   in candele, e c, semiapertura del fascio in gradi (piena, fino a zero): uno verso il palco, l'altro diffuso sulle sedie */
const BINARIO={y:3.35,S:-1.57,N:1.52,E:[3.40,3.81],O:-5.5};
export const FARETTI=[
  {b:[-4,-1.57],a:[-.2,.4,.35],i:62,c:[30,58]},{b:[-1.82,-1.57],a:[-2.35,0,-.75]},{b:[.62,-1.57],a:[.35,0,-1.15]},{b:[3,-1.57],a:[4.05,1.05,.62],i:46,c:[17,40]},
  {b:[-3.71,1.52],a:[-5.1,0,-.1]},{b:[-1.62,1.52],a:[-1.5,.3,2.0]},{b:[.71,1.52],a:[1.2,0,.9]},{b:[3.48,-.98],a:[3.9,0,-.6]},{b:[-5.5,.8],a:[-4.0,0,.35]},{b:[-5.5,-.95],a:[-4.6,0,-1]}];
/* C: snodo, dove il braccetto prende il faretto; v: direzione; p: appena fuori dal vetro, da qui parte la luce */
FARETTI.forEach(f=>{const A=new THREE.Vector3(f.b[0],BINARIO.y-.012,f.b[1]),g=new THREE.Vector3(...f.a),l=g.clone().sub(A).setY(0).normalize();f.A=A;f.C=A.clone().addScaledVector(l,.06).add(new THREE.Vector3(0,-.172,0));f.v=g.sub(f.C).normalize();f.p=f.C.clone().addScaledVector(f.v,.135).toArray()});
const TINTA_LUCE=[1,.98,.9];
/* i quattro PAR a LED, tenui: due sui tavoli che lisciano i muri di lato, due per terra dietro il tappeto che si incrociano a X sul muro di fondo.
   p: vetro del faro, a: punto a cui guarda. Rosso e blu insieme: magenta al centro, blu sul bordo del fascio */
export const PAR=[{p:[-.2,1.0,-2.3],a:[-.17,3.4,-2.52],k:.5},{p:[-1.55,1.0,2.3],a:[-1.55,3.4,2.52],k:.5},{p:[4.36,.14,-.6],a:[5.17,2.7,.05],k:.65},{p:[4.82,.14,1.5],a:[5.42,2.6,.6],k:.6}];
PAR.forEach(f=>{f.v=new THREE.Vector3(...f.a).sub(new THREE.Vector3(...f.p)).normalize()});
/* tutte le luci del calcolo: posizione, direzione, intensità, fascio, colore. Le ultime due stanno fuori dalla sala: la stanza accesa oltre la porta a ovest e il patio */
const LUCI=[...FARETTI.filter(f=>f.i).map(f=>({p:f.p,v:f.v.toArray(),i:f.i,c:f.c,t:TINTA_LUCE})),
  ...PAR.flatMap(f=>[{p:f.p,v:f.v.toArray(),i:60*f.k,c:[3,13],t:[.85,.03,1]},{p:f.p,v:f.v.toArray(),i:80*f.k,c:[6,26],t:[.13,.05,1]}]),{p:[-7.6,1.9,-.8],v:[0,-1,0],i:2.6,c:[190,200],t:[1,.8,.5]},{p:[-3.9,2.7,-4.1],v:[0,-1,0],i:3.2,c:[190,200],t:[.95,.9,.95]}];

/* ---------- materiali ---------- */
const lin=h=>new THREE.Color(h);
const SCALA_LUCE=30;   /* luce.bin e luce_*.webp tengono la radice della luce divisa per questo numero */
const uni={luceVol:{value:null},versoVol:{value:null},volMin:{value:new THREE.Vector3()},volPasso:{value:new THREE.Vector3(1,1,1)}};
/* ogni materiale: niente luce diffusa dalla ripresa (c'è già quella calcolata), riflessi corretti per la forma della sala e smorzati dove c'è poca luce.
   tipo: 'mappa' = mappa di luce, 'vertici' = attributo luce, 'volume' = sedie */
function illumina(m,tipo){m.defines={...m.defines,['LUCE_'+tipo.toUpperCase()]:1};m.customProgramCacheKey=()=>'sala-'+tipo;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,uni);
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
varying vec3 vMondo;
#ifdef LUCE_VERTICI
attribute vec3 luce;varying vec3 vLuce;
#endif
#ifdef LUCE_VOLUME
attribute float ombra;varying float vOmbra;varying vec3 vNorm;
#endif`).replace('#include <project_vertex>',`#include <project_vertex>
{vec4 q=vec4(transformed,1.);
#ifdef USE_INSTANCING
q=instanceMatrix*q;
#endif
vMondo=(modelMatrix*q).xyz;}
#ifdef LUCE_VERTICI
vLuce=luce*luce*${SCALA_LUCE.toFixed(1)};
#endif
#ifdef LUCE_VOLUME
vOmbra=ombra;vNorm=normalize(mat3(modelMatrix)*objectNormal);
#endif`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vMondo;
#ifdef LUCE_VERTICI
varying vec3 vLuce;
#endif
#ifdef LUCE_VOLUME
varying float vOmbra;varying vec3 vNorm;uniform highp sampler3D luceVol,versoVol;uniform vec3 volMin,volPasso;
#endif`).replace('#include <envmap_physical_pars_fragment>',THREE.ShaderChunk.envmap_physical_pars_fragment.replace('return PI * envMapColor.rgb * envMapIntensity;','return vec3(0.);')
      .replace('reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );',`reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
{vec3 a=(vec3(-6.,-.01,-2.5)-vMondo)/reflectVec,b=(vec3(5.2,4.3,2.5)-vMondo)/reflectVec,c=max(a,b);float k=max(min(min(c.x,c.y),c.z),0.);reflectVec=vMondo+reflectVec*k-vec3(0.,1.5,0.);}`))
      .replace('#include <lights_fragment_maps>',`#include <lights_fragment_maps>
#ifdef LUCE_VERTICI
irradiance+=vLuce;
#endif
#ifdef LUCE_VOLUME
{vec3 k=(vMondo-volMin)/volPasso,q=texture(luceVol,k).rgb,d=texture(versoVol,k).rgb,n=normalize(vNorm);if(!gl_FrontFacing)n=-n;
float m=max(dot(q,vec3(.3333)),1e-4);irradiance+=q/m*max(m+dot(d,n),.12*m)*vOmbra;}
#endif
#ifdef USE_ENVMAP
radiance*=clamp(dot(irradiance,vec3(.333))/3.,.05,1.);
#endif`)};return m}
const std=(o,tipo='vertici')=>illumina(new THREE.MeshStandardMaterial(o),tipo);
const legno=tex(T+'lab_pino.webp',{metri:.9});
/* colore nei vertici: pochi materiali per centinaia di pezzi. Il legno divide la venatura per il suo colore medio */
const M={legno:std({map:legno,vertexColors:true,roughness:.62}),opaco:std({vertexColors:true,roughness:.88,side:THREE.DoubleSide}),lucido:std({vertexColors:true,roughness:.36}),metallo:std({vertexColors:true,roughness:.3,metalness:.85}),
  pietra:std({map:tex(T+'lab_granito_scuro.webp',{metri:1}),vertexColors:true,roughness:.22}),granito:std({map:tex(T+'lab_granito.webp',{metri:1}),vertexColors:true,roughness:.24}),muro:std({vertexColors:true,roughness:.95,normalMap:tex(T+'lab_intonaco_nor.webp',{metri:1.6,colore:false})})};
M.legno.color.setRGB(1/.434,1/.172,1/.05);
const ALBEDO={legno:1,pietra:.13,granito:.35};   /* media delle texture, per il calcolo dei rimbalzi */
const C_={pino:0xd9b27c,pinoScuro:0xa97c4e,pallet:0xb08d63,grigioLegno:0x8d7a62,bianco:0xe9e6dd,nero:0x1c1b1b,gesso:0xe4dfd2,arancio:0xe2694a,giallo:0xe2b10f,lime:0x97a526,celeste:0x4e9fae,blu:0x2b50ac,rosso:0xb52a22,verde:0x6f9f3e,acciaio:0xc9ccce,zinco:0xa9adb0,carta:0xefeae0,viola:0x4a2733};

const gruppo=(...o)=>{const g=new THREE.Group();if(o.length)g.add(...o);S.add(g);return g};
const LATI={ovest:gruppo(),est:gruppo(),sud:gruppo(),nord:gruppo(),volta:gruppo()},ARREDI=gruppo();
const DA_CUOCERE=[],SUPERFICI=[];   /* mesh con la luce nei vertici; superfici con la mappa di luce */
let caso=7;const rnd=()=>(caso=(caso*16807)%2147483647)/2147483647;
/* pezzi: geometria + matrice + colore, raccolti per gruppo e materiale e uniti alla fine. Le UV sono in metri, con la venatura lungo il lato più lungo */
let dove=ARREDI;const PEZZI=new Map();
let spostaX=0;
function metti(m,col,g,mx){
  if(!g.index){const n=g.attributes.position.count;g.setIndex([...Array(n).keys()])}
  g.computeBoundingBox();const s=g.boundingBox.getSize(new THREE.Vector3()).toArray(),l=s.indexOf(Math.max(...s)),p=g.attributes.position,n=g.attributes.normal,N=p.count,uv=new Float32Array(N*2),co=new Float32Array(N*3),c=lin(C_[col]??col),k=m==='legno'?.84+rnd()*.3:.95+rnd()*.1,a=rnd()*3,b=rnd()*3;
  for(let i=0;i<N;i++){const q=[p.getX(i),p.getY(i),p.getZ(i)],w=[n.getX(i),n.getY(i),n.getZ(i)].map(Math.abs),f=w.indexOf(Math.max(...w)),r=[0,1,2].filter(t=>t!==f),v=r.includes(l)?l:r[1],u=r.find(t=>t!==v);
    uv[i*2]=q[u]+a;uv[i*2+1]=q[v]+b;co[i*3]=c.r*k;co[i*3+1]=c.g*k;co[i*3+2]=c.b*k}
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('color',new THREE.BufferAttribute(co,3));for(const q of Object.keys(g.attributes))if(!['position','normal','uv','color'].includes(q))g.deleteAttribute(q);
  if(mx)g.applyMatrix4(mx);if(spostaX)g.translate(spostaX,0,0);if(!PEZZI.has(dove))PEZZI.set(dove,new Map());const G=PEZZI.get(dove);if(!G.has(m))G.set(m,[]);G.get(m).push(g)}
const mat4=(x,y,z,rx=0,ry=0,rz=0)=>new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z);
const passi=(l,t=.13)=>Math.max(1,Math.min(16,Math.round(l/t)));
/* scatola tra due spigoli, eventualmente girata attorno al suo centro; cil: base a y0; tubo tra due punti; palla schiacciata; lastra sottile */
const scatola=(m,col,x0,x1,y0,y1,z0,z1,r=[0,0,0])=>metti(m,col,new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0,passi(x1-x0),passi(y1-y0),passi(z1-z0)),mat4((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,...r));
const cil=(m,col,x,z,y0,h,r,r2=r,n=24,r3=[0,0,0])=>metti(m,col,new THREE.CylinderGeometry(r,r2,h,n,passi(h,.2)),mat4(x,y0+h/2,z,...r3));
const tubo=(m,col,a,b,r,n=8)=>{const A=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(A),l=d.length();metti(m,col,new THREE.CylinderGeometry(r,r,l,n,passi(l,.3)),new THREE.Matrix4().compose(A.addScaledVector(d,.5),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()),new THREE.Vector3(1,1,1)))};
const cavo=(col,P,r=.004)=>metti('opaco',col,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p=>new THREE.Vector3(...p))),P.length*7,r,5));
const palla=(m,col,x,y,z,a,b,c,rug=0,r=[0,0,0])=>{const g=new THREE.SphereGeometry(1,22,14);if(rug){const p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i),v=p.getY(i),w=p.getZ(i),k=1+rug*(Math.sin(u*5+v*3+x*9)*Math.cos(w*4.3+v*6)+.5*Math.sin(w*11+u*9));p.setXYZ(i,u*k,v*k,w*k)}g.computeVertexNormals()}g.scale(a,b,c);metti(m,col,g,mat4(x,y,z,...r))};
const tornito=(m,col,P,x,y,z,n=32,r=[0,0,0])=>metti(m,col,new THREE.LatheGeometry(P.map(p=>new THREE.Vector2(...p)).reverse(),n),mat4(x,y,z,...r));
const secchio=(col,x,z,h,r,r2,y=0)=>tornito('opaco',col,[[0,.012],[r2-.012,.012],[r-.012,h],[r+.012,h],[r+.012,h-.02],[r,h-.025],[r2,0],[0,0]],x,y,z);
const cassetta=(m,col,x0,x1,y0,y1,z0,z1)=>{const s=.012,n=3,h=(y1-y0)/n;scatola(m,col,x0,x1,y0,y0+.01,z0,z1);for(let i=0;i<n;i++){const a=y0+i*h+.01,b=a+h*.72;scatola(m,col,x0,x1,a,b,z0,z0+s);scatola(m,col,x0,x1,a,b,z1-s,z1);scatola(m,col,x0,x0+s,a,b,z0,z1);scatola(m,col,x1-s,x1,a,b,z0,z1)}
  for(const x of [x0+s,x1-s-.02])for(const z of [z0+s,z1-s-.02])scatola(m,col,x,x+.02,y0,y1,z,z+.02)};
function chiudi(){for(const [G,L] of PEZZI)for(const [m,gg] of L){const me=new THREE.Mesh(mergeGeometries(gg),M[m]);me.userData.albedo=ALBEDO[m]??1;G.add(me);DA_CUOCERE.push(me)}PEZZI.clear()}
/* disegni su tela */
const tela=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
function foglio(G,t,w,h,x,y,z,ry,o={}){const g=new THREE.PlaneGeometry(w,h,o.nx||2,o.ny||2);if(o.onda){const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,o.onda(p.getX(i)/w,p.getY(i)/h));g.computeVertexNormals()}
  const me=new THREE.Mesh(g,std({map:t,roughness:o.ruvido??.8,side:o.doppio?THREE.DoubleSide:THREE.FrontSide}));g.applyMatrix4(mat4(x,y,z,o.rx||0,ry,o.rz||0));me.userData.albedo=o.albedo||[.6,.55,.45];G.add(me);DA_CUOCERE.push(me);return me}

const xEst=z=>4.37+(z+2.5)*.33,yVolta=z=>2+Math.sqrt(2.77*2.77-Math.min(2.5,Math.abs(z))**2),INC=Math.atan(.33);

/* ---------- arredi, dalla foto ---------- */
const tavolo=(top,col,[x0,x1,z0,z1],h=.92,g=.08)=>{scatola(top,col,x0,x1,h-.028,h,z0,z1);const a=x0+.03,b=x1-.03,c=z0+.03,d=z1-.03;
  scatola('legno','pino',a,b,h-.13,h-.03,c,c+.03);scatola('legno','pino',a,b,h-.13,h-.03,d-.03,d);scatola('legno','pino',a,a+.03,h-.13,h-.03,c,d);scatola('legno','pino',b-.03,b,h-.13,h-.03,c,d);
  for(const x of [a,b-g])for(const z of [c,d-g])scatola('legno','pino',x,x+g,0,h-.03,z,z+g);
  scatola('legno','pino',a+.02,a+.06,.25,.33,c+g,d-g);scatola('legno','pino',b-.06,b-.02,.25,.33,c+g,d-g);scatola('legno','pino',a+g,b-g,.25,.33,d-.06,d-.02)};
const cavalletto=x=>{const z0=-2.38,z1=-1.79;for(const [z,s] of [[z0,1],[z1,-1]])for(const k of [-1,1])tubo('legno','pino',[x+k*.17,0,z],[x+k*.03,.86,z+s*.02],.028,4);scatola('legno','pino',x-.035,x+.035,.82,.89,z0-.03,z1+.05);for(const z of [z0,z1])scatola('legno','pino',x-.13,x+.13,.26,.32,z-.012,z+.012)};
/* sgabelli alti: modelli di sunhawk_kingdom (nero) e inven2000 (verde), Sketchfab, CC BY 4.0, senza texture e con le misure della foto (tools/sgabelli_alti.py) */
let SGABELLI_ALTI;
function sgabello(quale,x,z,ry){const f={cromo:['metallo',0xdcdee0],pelle:['lucido',0x1a1a1b],lime:['lucido','lime']};for(const [k,q] of Object.entries(SGABELLI_ALTI[quale]))metti(...f[k],geoSedia(q),mat4(x,0,z,0,ry))}
function arreda(){
  const {x0,x1,z0,z1}=SALA.pedana,L=x1-x0;
  /* pedana: pallet EUR, il lato lungo verso il pubblico */
  for(let i=0;i<5;i++){const x=x0+i*(L-.13)/4;scatola('legno','pallet',x,x+.13,.122,.144,z0,z1)}
  for(const z of [z0,(z0+z1)/2-.07,z1-.14]){scatola('legno','pallet',x0,x1,.1,.122,z,z+.14);scatola('legno','pallet',x0,x1,0,.022,z,z+.14);for(const x of [x0,x0+.33,x1-.14])scatola('legno','pallet',x,x+.14,.022,.1,z,z+.14)}
  /* tappeto, aste, cassa e PAR: palco() */
  /* parete nord: i due tavoli accostati. Nelle foto con le sedie stanno 25 cm più verso l'ingresso di quanto letto nella prima */
  spostaX=-.25;
  tavolo('granito',0xffffff,[-2.6,-1.54,1.42,2.45]);tavolo('pietra',0xffffff,[-1.5,-.47,1.42,2.45]);
  scatola('legno','pinoScuro',-1.42,-.55,.33,.36,1.5,2.4);cassetta('opaco','rosso',-1.4,-1.0,.36,.58,1.55,1.95);cassetta('opaco',0xd8d2c4,-1.45,-1.02,.36,.62,2.0,2.36);scatola('opaco','rosso',-.98,-.6,.36,.56,1.55,1.85);
  palla('opaco','blu',-.85,.56,2.08,.24,.2,.2,.08);palla('opaco',0x3f7a4d,-.68,.7,1.64,.12,.11,.11,.05);palla('opaco',0x5a4a3a,-.75,.42,1.98,.16,.1,.14,.08);
  for(let i=0;i<6;i++)scatola('legno',i%3===1?'giallo':'pino',-.93,-.56,.922+i*.03,.948+i*.03,1.5,1.74,[0,(rnd()-.5)*.16,0]);
  palla('opaco','verde',-1.05,1.06,1.98,.17,.17,.15,.12);for(const s of [-1,1])tubo('opaco','verde',[-1.05+s*.05,1.18,1.98],[-1.05+s*.02,1.29,1.98],.02,6);
  tornito('opaco','nero',[[0,0],[.17,0],[.235,.2],[.24,.22],[.22,.22],[0,.2]],-.98,.95,2.24);palla('opaco','bianco',-.98,1.17,2.24,.2,.05,.2);
  tornito('lucido','bianco',[[0,.03],[.11,.03],[.13,.055],[.14,.055],[.115,0],[0,0]],-1.62,.92,2.1);scatola('opaco','nero',-1.42,-1.24,.925,.985,1.72,1.92,[.25,.3,0]);scatola('opaco',0xdde6e2,-1.4,-1.26,.99,1.0,1.75,1.89,[.25,.3,0]);
  {const P=[];for(let i=0;i<34;i++){const a=i*.75,r=.15+.035*Math.sin(i*2.1);P.push([-1.95+Math.cos(a)*r*1.4,.928+i*.0009,1.78+Math.sin(a)*r*.62])}cavo('bianco',P,.0042);cavo('bianco',[[-1.4,.93,1.85],[-1.3,1.0,1.95],[-1.2,1.18,2.0],[-1.45,1.12,2.0],[-1.75,.94,1.95],[-2.05,.93,2.2]],.0045)}
  scatola('legno','pino',-1.95,-1.35,.922,.934,2.18,2.24,[0,.1,0]);
  spostaX=0;
  /* parete sud, dall'ingresso verso la pedana */
  scatola('granito',0xffffff,-1.5,.55,.89,.92,-2.45,-1.72);[-1.36,-.42,.42].forEach(cavalletto);
  scatola('legno','grigioLegno',-1.3,.4,.33,.35,-2.35,-1.85);palla('opaco',0xd8d2c0,-1.1,.44,-2.05,.3,.13,.2,.13);palla('opaco',0xcfc9b8,-.62,.43,-2.1,.26,.11,.2,.15);palla('opaco',0xb9b19c,-.95,.13,-2.1,.34,.14,.2,.14);scatola('legno','grigioLegno',-.25,.25,.35,.6,-2.3,-2.0);
  secchio('bianco',-.72,-1.92,.4,.15,.12);secchio('giallo',-1.72,-2.06,.46,.21,.165);palla('opaco',0xe6dfb0,-1.72,.45,-2.06,.2,.03,.2,.12);secchio('blu',-2.12,-2.2,.3,.16,.12);
  tubo('lucido','rosso',[-1.02,.965,-1.9],[-.82,.965,-1.86],.042,18);tubo('lucido','rosso',[-1.0,.95,-1.9],[-1.06,.935,-1.78],.02,12);tubo('lucido',0x262424,[-.83,.965,-1.862],[-.78,.965,-1.85],.045,18);tubo('lucido','bianco',[-.72,.95,-1.86],[-.42,.95,-1.9],.03,18);
  cavo('nero',[[-1.06,.935,-1.78],[-.9,.93,-1.74],[-.6,.9,-1.7],[-.55,.6,-1.7],[-.5,.3,-1.72],[-.2,.03,-1.85],[.2,.012,-2.0]],.0045);scatola('opaco','bianco',-.18,-.12,.42,.8,-1.77,-1.72);for(let i=0;i<4;i++)cil('opaco','nero',-.15,-1.72,.5+i*.075-.002,.004,.018,.018,14,[Math.PI/2,0,0]);
  scatola('opaco','gesso',-.75,-.5,.93,1.2,-2.42,-2.38,[-.2,0,.15]);palla('opaco',0xe8e2d2,-1.25,1.02,-2.2,.14,.11,.12,.14);palla('opaco',0xf0eee8,-1.02,1.0,-2.25,.11,.09,.1,.14);cil('lucido',0xb9c3c6,-.98,-2.1,.92,.12,.045);cil('lucido',0x8d6a4a,-1.12,-2.02,.92,.1,.04);
  for(let i=0;i<3;i++)palla('opaco',0xe9dcb4,.12+i*.13,.935,-1.86-i*.04,.12,.014,.09,.2);scatola('opaco',0xe9dcb4,.16,.27,.62,.93,-1.716,-1.708,[0,0,.08]);
  /* il tavolo dove nella foto era appoggiato lo striscione, che ora è sul muro */
  scatola('legno','grigioLegno',.56,1.18,.885,.91,-2.45,-1.72);for(const x of [.6,1.08])for(const z of [-2.4,-1.82])scatola('legno','pino',x,x+.06,0,.885,z,z+.06);scatola('legno','grigioLegno',.6,1.14,.24,.26,-2.4,-1.78);scatola('opaco',0x4a4038,.64,1.06,.26,.62,-2.35,-1.95);
  cil('lucido','bianco',.78,-2.18,.91,.24,.075,.085);cil('opaco','nero',.78,-2.18,1.15,.03,.08);cil('opaco','bianco',.98,-2.3,.91,.12,.06);
  /* carrello con lo stampo in gesso */
  for(const x of [1.25,1.68])for(const z of [-2.4,-1.7])cil('metallo','zinco',x,z,0,.78,.018,.018,12);scatola('legno','pino',1.22,1.71,.78,.805,-2.43,-1.67);scatola('legno','pino',1.22,1.71,.38,.4,-2.43,-1.67);
  scatola('opaco','gesso',1.26,1.67,.805,1.25,-2.3,-1.86);scatola('opaco','arancio',1.256,1.674,.92,.945,-2.304,-1.856);scatola('legno','pinoScuro',1.3,1.62,.4,.62,-2.35,-1.95);secchio('celeste',1.45,-1.86,.3,.145,.11);
  /* bancale a doghe con la tanica, poi il tavolino di marmo del grès: sulle piastrelle sta tra x 2 e 3, sporge fino a z −1,33 */
  scatola('legno','pino',1.73,1.98,.78,.81,-2.45,-1.66);scatola('legno','pinoScuro',1.75,1.8,0,.78,-2.43,-1.68);scatola('opaco','gesso',1.76,1.92,.81,1.2,-2.35,-2.17);for(const y of [.95,1.13])scatola('opaco','nero',1.755,1.925,y,y+.025,-2.355,-2.165);
  tavolo('granito',0xffffff,[2.0,3.0,-2.42,-1.31]);scatola('legno','pino',2.06,2.94,.33,.35,-2.36,-1.37);
  [[2.2,.17,.05],[2.2,.16,.06],[2.21,.16,.05],[2.2,.15,.06]].reduce((y,[x,r_,h])=>(cil('opaco','gesso',x,-1.58,y,h-.006,r_,r_,26),y+h),.35);[[.11,.12],[.13,.1],[.1,.09]].reduce((y,[r_,h])=>(cil('opaco','gesso',2.5,-1.62,y,h-.006,r_,r_,26),y+h),.35);
  scatola('opaco','gesso',2.64,2.86,.35,.55,-1.75,-1.45);scatola('opaco',0xd9d3c4,2.65,2.85,.556,.76,-1.74,-1.47,[0,.06,0]);scatola('opaco','gesso',2.3,2.75,.35,.62,-2.3,-1.9);cil('opaco','gesso',2.45,-1.45,0,.035,.17,.17,30);
  cil('opaco','gesso',2.24,-1.62,.92,.05,.13,.13,28);cil('opaco','bianco',2.52,-1.6,.92,.045,.14,.14,30);cil('opaco',0xd6cfbf,2.18,-2.2,.92,.12,.09);cil('opaco',0x3a3b40,2.18,-2.2,1.04,.05,.075);cil('opaco',0xded8c8,2.18,-2.2,1.09,.13,.075);cil('opaco','gesso',2.45,-2.15,.92,.15,.11);scatola('opaco','giallo',2.68,2.83,.92,1.11,-2.2,-2.05);scatola('opaco',0xa5cfc8,2.62,2.86,1.11,1.135,-2.24,-2.02,[0,.2,0]);
  /* scaffale zincato nell'angolo */
  {const [a,b,c,d]=[3.42,4.16,-2.45,-2.05];for(const x of [a,b-.035])for(const z of [c,d-.035])scatola('metallo','zinco',x,x+.035,0,1.9,z,z+.035);
    [.1,.55,1,1.42,1.86].forEach((y,i)=>{scatola('metallo','zinco',a,b,y,y+.022,c,d);if(i<4)for(let k=0;k<6;k++){const h=.1+.04*((i*2+k)%3),col=[0xd8d2bf,0x59351f,0xb9713f,0x8f9b8e,0xe6e1d6,0x3a3633][(i*2+k)%6];cil('lucido',col,a+.1+k*.11,-2.17-.1*(k%2),y+.022,h,.045);cil('opaco',k%2?0x2b2b2b:'bianco',a+.1+k*.11,-2.17-.1*(k%2),y+.022+h,.02,.046)}});scatola('opaco',0x6d7f5b,a+.02,b-.1,1.882,1.93,c+.02,d-.03)}
  /* torni (stanze/laboratorio.js, zone 12 e 13) */
  {const x=-4.955,z=1.395;scatola('metallo','acciaio',x-.5,x+.02,.74,.78,z-.43,z+.43);scatola('metallo','acciaio',x+.02,x+.5,.74,.78,z-.43,z+.02);scatola('metallo','acciaio',x-.5,x-.475,.78,.9,z-.43,z+.43);scatola('metallo','acciaio',x-.5,x+.5,.78,.9,z-.43,z-.405);scatola('lucido','blu',x-.47,x+.47,.08,.74,z-.4,z-.02);
    for(const [a,b] of [[-.48,-.41],[-.48,.36],[-.05,.36]])scatola('lucido','blu',x+a,x+a+.07,0,.74,z+b,z+b+.07);cil('metallo','zinco',x-.2,z+.2,.78,.2,.05);cil('metallo','zinco',x-.2,z+.2,.97,.035,.19,.19,36);scatola('legno','pino',x+.17,x+.47,.52,.555,z+.14,z+.42);scatola('lucido','blu',x+.3,x+.35,0,.52,z+.27,z+.32)}
  {const x=-4.9,z=.3;for(const a of [-.13,.13])for(const b of [-.2,.2])cil('opaco','nero',x+a,z+b,0,.34,.035);scatola('lucido','blu',x-.18,x+.18,.32,.49,z-.26,z+.26);
    tornito('lucido','bianco',[[0,.02],[.25,.02],[.3,.17],[.32,.17],[.27,0],[0,0]],x,.49,z,44);cil('opaco',0x8d8272,x,z,.51,.05,.17,.17,36);cil('opaco',0xa39782,x,z,.56,.012,.15,.15,36);
    scatola('lucido','bianco',x-.17,x+.17,.47,.505,z-.6,z-.3);scatola('lucido','bianco',x-.17,x+.17,.47,.505,z+.3,z+.6);cil('lucido',0x24346e,x+.06,z-.48,.505,.12,.05,.045);for(let i=0;i<6;i++)tubo('legno','pinoScuro',[x+.06,.54,z-.48],[x+.06+(rnd()-.5)*.1,.74,z-.48+(rnd()-.5)*.1],.006,6);
    tornito('lucido','bianco',[[0,.01],[.08,.01],[.12,.1],[.13,.1],[.09,0],[0,0]],x,.505,z+.46);for(let i=0;i<4;i++)palla('opaco',0x7d6f5c,x-.05+rnd()*.12,.51,z-.4+rnd()*.05,.03,.012,.025,.2)}
  /* angolo dell'ingresso: tavolo attrezzi, torretta dei kit e cassa restano al loro posto anche per la serata (Francesco); fuori dalla foto, misure della mappa */
  tavolo('lucido','bianco',[-5.62,-4.0,-2.46,-1.69],.88,.06);
  [[-5.3,-2.25],[-5.05,-2.1],[-4.75,-2.25]].forEach(([x,z],i)=>{tornito('lucido',i%2?0x9a6b3a:0xc9d2d4,[[0,.008],[.052,.008],[.056,.13],[.061,.13],[.058,0],[0,0]],x,.88,z,22);
    for(let k=0;k<7;k++){const a=k*.9+i,q=[x+Math.cos(a)*.05,1.1+rnd()*.07,z+Math.sin(a)*.05];tubo('legno','pino',[x+Math.cos(a)*.02,.9,z+Math.sin(a)*.02],q,.0045,6);if(k%2)tubo('opaco',0x4a3a2c,q,[q[0]+Math.cos(a)*.006,q[1]+.03,q[2]+Math.sin(a)*.006],.006,6)}});
  for(const [a,b,c,d] of [[-4.57,-4.23,-2.21,-2.2],[-4.57,-4.23,-2.0,-1.99],[-4.57,-4.56,-2.21,-1.99],[-4.24,-4.23,-2.21,-1.99]])scatola('lucido','bianco',a,b,.88,.94,c,d);scatola('lucido','bianco',-4.57,-4.23,.88,.89,-2.21,-1.99);
  {const x=-5.81,z=-2.27;for(const a of [-.14,.14])for(const b of [-.18,.18])scatola('opaco',0x3a3b3e,x+a-.0175,x+a+.0175,0,1.5,z+b-.0175,z+b+.0175);scatola('opaco',0x3a3b3e,x-.16,x+.16,1.47,1.5,z-.2,z+.2);scatola('opaco',0x3a3b3e,x-.16,x+.16,.02,.06,z-.2,z+.2);
    for(let i=0;i<6;i++){const y=.07+i*.233;scatola('lucido',0xb9c1c5,x-.12,x+.12,y,y+.2,z-.17,z+.185);scatola('lucido',0xd3dadd,x-.122,x+.122,y+.17,y+.2,z-.17,z+.195);scatola('opaco','bianco',x-.09,x+.05,y+.09,y+.13,z+.185,z+.189)}}
  {const m=mat4(-4.25,0,-1.38,0,.35),p=(m2,c,w,h,d,x,y,z)=>metti(m2,c,new THREE.BoxGeometry(w,h,d,2,4,2),m.clone().multiply(mat4(x,y+h/2,z)));p('opaco','nero',.36,.6,.32,0,0,0);p('opaco',0x333336,.32,.5,.012,0,.05,.161);p('metallo','acciaio',.08,.02,.005,.02,.28,.168);p('opaco',0x333336,.2,.03,.08,0,.6,-.05)}
  sgabello('verde',4.12,-1.8,.4);sgabello('nero',4.4,-1.46,1.4);sgabello('nero',5.15,2.24,-1.5);sgabello('verde',5.58,2.2,-2.2);

  palco();

  /* cose alle pareti: stanno con il loro muro, e spariscono con lui nella vista 3D */
  dove=LATI.sud;
  /* quadro elettrico ed estintore sopra il tavolo attrezzi */
  scatola('opaco','bianco',-5.5,-5.0,1.95,2.57,-2.5,-2.4);scatola('lucido',0xb9bdc0,-5.46,-5.04,2.0,2.5,-2.4,-2.385);for(const y of [2.08,2.28])scatola('opaco',0x2a2a2c,-5.4,-5.1,y,y+.08,-2.385,-2.379);
  {const x=-4.55,z=-2.39;tornito('lucido','rosso',[[0,.54],[.025,.54],[.04,.525],[.07,.49],[.08,.44],[.08,.015],[.07,0],[0,0]],x,1.17,z,28);cil('metallo','acciaio',x,z,1.705,.03,.022);scatola('opaco','nero',x-.02,x+.09,1.75,1.765,z-.012,z+.012,[0,0,.18]);scatola('opaco','nero',x-.02,x+.09,1.728,1.74,z-.012,z+.012);
    cavo('nero',[[x+.02,1.72,z],[x+.09,1.7,z+.01],[x+.105,1.55,z+.02],[x+.1,1.35,z+.02],[x+.095,1.24,z+.02]],.009);scatola('metallo','acciaio',x-.03,x+.03,1.5,1.6,-2.5,-2.46);
    for(const [c,a,b,h] of [['bianco',-.55,.55,[1.3,1.56]],['blu',-.55,.55,[1.51,1.55]]]){const g=new THREE.CylinderGeometry(c==='blu'?.082:.081,c==='blu'?.082:.081,h[1]-h[0],14,1,true,a,b-a);metti('opaco',c,g,mat4(x,(h[0]+h[1])/2,z))}}
  {const x=-1.05,z=-2.47;for(const y of [1.45,1.62,1.8,2.02])for(let i=0;i<4;i++)tubo('metallo',0x2a2a2c,[x-.32+i*.21,y,z],[x-.32+i*.21,y+.03,z+.2],.005,6);for(let i=0;i<7;i++)tubo('metallo',0x2a2a2c,[x-.34+i*.113,1.4,z],[x-.34+i*.113,2.08,z],.004,6);for(const y of [1.4,1.74,2.08])tubo('metallo',0x2a2a2c,[x-.34,y,z],[x+.34,y,z],.005,6);
    [[-.2,1.82,0x2b2b2b],[.02,1.82,0xd8cfae],[.18,1.82,0x202020],[-.22,1.64,'rosso'],[-.04,1.64,0xe6e0d2],[.12,1.64,'rosso'],[-.12,1.47,0x202020],[.1,1.47,'rosso'],[.24,1.47,0x9a6b3a]].forEach(([dx,y,c],i)=>{const r=.055+.012*(i%3);metti('opaco',c,new THREE.TorusGeometry(r*.72,r*.3,8,24),mat4(x+dx,y-r*.3,z+.1,0,Math.PI/2))});scatola('opaco',0xa9c4ad,x-.2,x+.22,2.09,2.2,z,z+.12)}
  {const x=-.5,z=-2.42;scatola('opaco','nero',x-.12,x+.12,2.66,2.82,z,z+.05,[-.5,0,0]);scatola('lucido',0xcfd6d8,x-.1,x+.1,2.68,2.8,z+.045,z+.052,[-.5,0,0]);cavo(0x8a867c,[[x,2.62,z-.04],[x+.01,2.2,z-.055],[x-.01,1.6,z-.05],[x,1.0,z-.05]],.004)}
  palla('opaco',0xb79f78,-.36,1.92,-2.47,.11,.13,.03,.05);cavo('nero',[[-.36,1.66,-2.46],[-.41,1.5,-2.45],[-.36,1.35,-2.46],[-.32,1.5,-2.45],[-.36,1.66,-2.46]],.005);for(const [a,b,w,h] of [[0,1.88,.05,.03],[0,1.68,.05,.03],[-.12,1.78,.015,.1],[.13,1.78,.015,.1],[2.35,1.72,.05,.025],[2.35,1.5,.05,.025],[2.2,1.61,.015,.1],[2.5,1.61,.015,.1]])scatola('opaco','nero',a-w/2,a+w/2,b-h/2,b+h/2,-2.5,-2.492);
  scatola('opaco',0x2f2c2a,.4,.7,1.7,2.04,-2.5,-2.475);scatola('opaco',0x8f8b84,.44,.66,1.74,2.0,-2.476,-2.472);
  dove=LATI.nord;
  /* seghetti e morsetti, bombetta e cappello, ombrello, cavi e pinze */
  for(let i=0;i<8;i++){const x=-1.36+i*.085,h=.62-.05*(i%3);scatola('metallo',0x2b2a29,x,x+.02,1.86-h,1.86,2.455,2.475);scatola('opaco',i<3?'giallo':'nero',x-.02,x+.06,1.83,1.88,2.43,2.48);scatola('opaco','nero',x-.02,x+.06,1.5-.04*(i%2),1.55,2.43,2.48)}
  for(const [x,y] of [[-2.18,1.84],[-1.55,1.82]]){palla('opaco','viola',x,y,2.46,.115,.13,.05,.02)}
  tubo('opaco',0x26252a,[-1.92,1.62,2.46],[-1.84,1.12,2.47],.028,10);metti('lucido',0xb06a1c,new THREE.TorusGeometry(.055,.015,10,20,Math.PI),mat4(-1.88,1.72,2.45));tubo('lucido',0xb06a1c,[-1.935,1.72,2.45],[-1.92,1.6,2.455],.015,10);
  cavo(0xd8d3c8,[[-1.62,2.2,2.47],[-1.6,2.0,2.485],[-1.66,1.5,2.485],[-1.7,1.0,2.48]],.004);cavo(0xd8d3c8,[[-.35,2.42,2.47],[-.36,2.0,2.485],[-.34,1.4,2.485],[-.4,1.0,2.48]],.004);cavo(0xc8b48a,[[-2.2,1.94,2.485],[-1.9,1.88,2.485],[-1.55,1.9,2.485],[-1.2,1.96,2.485]],.0025);
  for(const [x,y] of [[-1.62,2.24],[-.35,2.45]]){tubo('metallo','acciaio',[x,y-.05,2.49],[x-.02,y,2.4],.008);tornito('metallo','acciaio',[[.02,.07],[.075,0],[.07,0],[.015,.066]],x-.02,y-.02,2.38,20,[-.5,0,0])}
  scatola('opaco',0x6fb3bd,-1.3,-1.16,1.68,1.98,2.488,2.493,[0,0,-.25]);
  scatola('opaco',0xe6e6e0,2.86,3.24,2.78,2.92,2.45,2.498);
  dove=LATI.est;{const m=mat4(xEst(.8)-.006,1.24,.8,0,INC-Math.PI/2);metti('lucido','bianco',new THREE.BoxGeometry(.12,.08,.012),m)}
  dove=ARREDI;
}
/* quadro e disegni a china: qualche macchia di colore, non i lavori veri */
function appesi(){
  const g0=(g,w,h,c)=>{g.fillStyle=c;g.fillRect(0,0,w,h)};
  foglio(LATI.nord,tela(128,176,(g,w,h)=>{g0(g,w,h,'#7c6a2c');const k=['#a8862e','#3f4a22','#8e2f1d','#c0583a','#d2a24c','#2c2a1c','#b98a72'];for(let i=0;i<260;i++){g.fillStyle=k[(rnd()*k.length)|0];g.globalAlpha=.55;g.beginPath();const a=rnd()*w,b=rnd()*h,v=Math.hypot(a-w*.55,b-h*.5)<48;if(v)g.fillStyle=rnd()<.6?'#a8412c':'#c98a68';g.ellipse(a,b,4+rnd()*14,3+rnd()*8,rnd()*3,0,7);g.fill()}}),.36,.48,-2.55,2.0,2.47,Math.PI,{albedo:[.2,.12,.05],ruvido:.45});
  const china=s=>tela(96,136,(g,w,h)=>{g0(g,w,h,'#efece3');g.strokeStyle='#4a463f';g.lineWidth=1.3;for(let i=0;i<3+s%3;i++){const x=w*(.25+rnd()*.5),y=h*(.2+rnd()*.6),r=9+rnd()*15;g.beginPath();for(let a=0;a<=6.4;a+=.3){const q=r*(1+.22*Math.sin(a*5+s+i));g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q*1.2)}g.stroke()}if(s%2){g.fillStyle='rgba(190,196,80,.5)';g.beginPath();g.arc(w*.5,h*.66,14,0,7);g.fill()}});
  [[-2.16,1.6,1],[-2.17,1.33,3]].forEach(([x,y,s])=>foglio(LATI.nord,china(s),.2,.29,x,y,2.492,Math.PI,{rz:(rnd()-.5)*.08}));
  [[.72,1.74,2],[.7,1.5,4],[.9,1.55,5],[.74,1.25,6]].forEach(([x,y,s])=>foglio(LATI.sud,china(s),.2,.28,x,y,-2.492,0,{rz:(rnd()-.5)*.12}));
}

/* ---------- striscione e roll-up (posti segnati da Francesco sulla schermata del 23/12/2026) ---------- */
function logo(q,x,y,h,f){const w=h*.66,r=w/2,yi=y-h+r,s=h/100,arco=(R,t)=>{q.beginPath();q.moveTo(x-R,y);q.lineTo(x-R,yi);q.arc(x,yi,R,Math.PI,0);q.lineTo(x+R,y);t?q.closePath():0};
  q.fillStyle='#fff';arco(r,1);q.fill();q.strokeStyle=f;q.lineWidth=4*s;q.setLineDash([3.2*s,2.6*s]);arco(r-4.5*s);q.stroke();q.setLineDash([]);
  q.fillStyle='#fff';[-1,1].forEach(k=>q.fillRect(x+k*(r-3*s)-5.5*s,yi-3*s,11*s,7*s));q.fillRect(x-3.5*s,y-h-2*s,7*s,12*s);
  q.fillStyle=f;[-1,1].forEach(k=>q.fillRect(x+k*(r-3*s)-3.5*s,yi-1*s,7*s,3*s));q.fillRect(x-1.2*s,y-h+1*s,2.4*s,7*s);
  q.lineWidth=1.3*s;const riga=(X,y0,y1)=>{q.beginPath();q.moveTo(x+X*s,y0);q.lineTo(x+X*s,y1);q.stroke()};
  riga(0,y-h+13*s,y);[-17,-13.5,7,9,11,19].forEach(X=>riga(X,yi-r+(r-Math.sqrt(Math.max(0,(r-9*s)**2-(X*s)**2)))+2*s,y-39*s));[-20,-10,-7.5,-5].forEach(X=>riga(X,y-37*s,y-6*s));
  q.fillRect(x-23*s,y-39*s,46*s,1.6*s);q.fillRect(x+1*s,y-37*s,17*s,30*s);q.fillRect(x-22*s,y-5*s,20*s,3.4*s);q.fillRect(x+2*s,y-5*s,20*s,3.4*s);
  q.fillStyle='#fff';q.beginPath();q.arc(x+4*s,y-23*s,1.5*s,0,7);q.fill();q.fillRect(x-r-32*s,y,w+64*s,2.4*s)}
/* lo stesso disegno della mappa (prova/stanze/esterno.js, striscione): se cambia là, va cambiato qui */
function disegnaStriscione(q,W,H){const f='#e2694a',TONDO='"Avenir Next","Century Gothic","Nunito","Trebuchet MS",Arial,sans-serif';q.scale(2,2);W/=2;H/=2;q.fillStyle=f;q.fillRect(0,0,W,H);
  q.fillStyle='rgba(255,240,225,.75)';for(let i=0;i<17;i++){const x=22+i*21;q.beginPath();q.moveTo(x,10);q.lineTo(x+19,10);q.lineTo(x+9.5,34);q.fill()}
  logo(q,136,300,212,f);const riga=(t,x,y,p,w)=>{q.font=`800 ${p}px ${TONDO}`;q.fillText(t,x,y,w)};q.fillStyle='#fff';q.textBaseline='alphabetic';
  riga('EX',26,398,80,150);riga('CONVENTO',26,450,49,300);q.fillRect(190,470,136,2);[['CENTRO',160],['CULTURALE',222],['E OPEN LAB',228]].forEach(([t,w],i)=>riga(t,30,590+i*36,33,w));
  let k=11;for(let i=0;i<15;i++)for(let j=0;j<15;j++){k=(k*16807)%2147483647;const a=(i<5||i>9)&&(j<5||j>9)&&!(i>9&&j>9),u=i%10,v=j%10;if(a?(u===0||v===0||u===4||v===4||(u===2&&v===2)):k%2)q.fillRect(30+i*7,690+j*7,7,7)}
  q.beginPath();q.ellipse(W+8,330,62,78,0,0,7);q.fill();q.beginPath();q.moveTo(W,462);q.bezierCurveTo(W-44,486,W-10,574,W-28,640);q.quadraticCurveTo(W-38,684,W-56,696);q.lineTo(W,708);q.fill();
  q.strokeStyle=f;q.lineWidth=3;q.setLineDash([3,5]);q.beginPath();q.moveTo(W-4,480);q.bezierCurveTo(W-30,502,W-2,578,W-17,640);q.quadraticCurveTo(W-26,676,W-41,688);q.stroke();q.setLineDash([]);
  q.beginPath();q.moveTo(W,740);q.lineTo(W-62,740);q.quadraticCurveTo(W-54,802,W,816);q.fill();
  q.fillStyle='#b9b3aa';[8,H*.25,H/2,H*.75,H-8].forEach(y=>[8,W-8].forEach(x=>{q.beginPath();q.arc(x,y,4,0,7);q.fill();q.fillStyle='#4a2a20';q.beginPath();q.arc(x,y,2,0,7);q.fill();q.fillStyle='#b9b3aa'}))}
/* lo striscione misurato sulla foto della sala vista dal fondo (giro 129); il roll-up sta tra i PAR e il muro, parallelo al muro e a 17 cm, tanto a sinistra
   che l'ombra del faretto del palco finisca prima dello striscione (Francesco) */
export const STRISCIONE={z:1.07,y0:.42,w:.87,h:1.98},ROLLUP={z:-.11,muro:.17,w:.85,h:2};
function manifesti(){
  const s=STRISCIONE,D=.035;   /* telo appeso: tira sugli occhielli in alto, qualche onda verticale più larga in basso */
  const x=xEst(s.z)-D*Math.cos(INC),z=s.z+D*Math.sin(INC),ry=INC-Math.PI/2;
  kefiah();
  foglio(LATI.est,tela(768,1760,disegnaStriscione),s.w,s.h,x,s.y0+s.h/2,z,ry,{nx:18,ny:26,ruvido:.55,albedo:[.6,.16,.08],doppio:true,onda:(u,v)=>.007*Math.sin(u*9+1)*(.7-v)+.004*Math.sin(u*17+v*5)*(.6-v)});
  dove=LATI.est;for(const u of [-s.w/2+.03,s.w/2-.03])for(const v of [s.y0+.03,s.y0+s.h-.03]){const zz=s.z+u*Math.cos(INC),X=xEst(zz);tubo('metallo','acciaio',[X,v+.02,zz],[X-.05,v,zz],.005)}
  /* roll-up: base in alluminio, telo dritto, asta dietro. Parallelo al muro obliquo: misure da −w/2 a w/2 lungo il muro, x verso il muro */
  dove=ARREDI;const r=ROLLUP,X0=xEst(r.z)-r.muro*Math.cos(INC),Z0=r.z+r.muro*Math.sin(INC),m=mat4(X0,0,Z0,0,INC),b=r.w/2+.015,q=(x,y,z,...g)=>m.clone().multiply(mat4(x,y,z,...g)),W=(x,y,z)=>new THREE.Vector3(x,y,z).applyMatrix4(m).toArray();
  metti('metallo','acciaio',new THREE.CapsuleGeometry(.045,2*b-.02,6,16).scale(1.6,1,1),q(.01,.05,0,Math.PI/2));for(const z of [-b+.08,b-.08])metti('metallo','acciaio',new THREE.BoxGeometry(.3,.012,.04,3,1,1),q(0,.006,z));
  metti('metallo','acciaio',new THREE.BoxGeometry(.024,.035,2*b-.024,1,1,8),q(0,.1075+r.h,0));tubo('metallo','zinco',W(.05,.08,0),W(.015,.1+r.h,0),.009,10);
  const f=(t,x,ry,o)=>{const c=W(x,.09+r.h/2,0);foglio(ARREDI,t,r.w,r.h,...c,INC+ry,o)};
  f(tex(locale('frisa.webp')),-.008,-Math.PI/2,{nx:6,ny:16,ruvido:.5,albedo:[.8,.6,.25]});f(tela(4,4,(g,w,h)=>{g.fillStyle='#c9c7c2';g.fillRect(0,0,w,h)}),.002,Math.PI/2,{nx:3,ny:8});
}

/* ---------- palco: tappeto, aste, cassa, PAR, mixer (foto di Francesco del 23/12/2026, posizioni lette sulle piastrelle) ---------- */
/* disegnato a mano sul modello del tappeto vero: un quarto, ripetuto a specchio. Ai lati corti le frange, ritagliate */
function disegnaTappeto(q,W,H){const fr=34,w=(W-2*fr)/2,h=H/2,N='#1d241f',O='#c79a45',R='#b13a35',V='#4f6130',C='#d9cfae';q.clearRect(0,0,W,H);
  q.strokeStyle='#cfc7b4';q.lineWidth=2;for(let y=2;y<H;y+=4.2)for(const [a,b] of [[fr+2,2],[W-fr-2,W-2]]){q.beginPath();q.moveTo(a,y);q.lineTo(b+(rnd()-.5)*4,y+(rnd()-.5)*7);q.stroke()}
  const quarto=()=>{const ret=(m,c)=>{q.fillStyle=c;q.fillRect(m,m,w-m+1,h-m+1)};ret(0,'#a5322f');ret(17,O);ret(20,N);ret(34,O);ret(37,N);ret(94,O);ret(97,N);ret(112,O);ret(115,R);
    /* file di rombi nelle due cornici sottili */
    q.fillStyle=O;for(const m of [27,104])for(let a=m;a<w;a+=11){for(const [x,y] of [[a,m],[m,a]])if(y<h){q.beginPath();q.moveTo(x-4,y);q.lineTo(x,y-4);q.lineTo(x+4,y);q.lineTo(x,y+4);q.fill()}}
    /* cornice grande: cartigli rossi e fiori chiari alternati */
    const cart=(x,y,v)=>{q.save();q.translate(x,y);if(v)q.rotate(Math.PI/2);q.fillStyle=O;ott(50,23);q.fillStyle='#8f3a34';ott(47,20);q.strokeStyle=V;q.lineWidth=3;for(const k of [-1,1]){q.beginPath();q.moveTo(k*8,-14);q.lineTo(k*24,0);q.lineTo(k*8,14);q.lineTo(k*36,14);q.stroke()}q.fillStyle=O;fiore(0,0,10,4);q.fillStyle=C;fiore(-30,0,5,4);fiore(30,0,5,4);q.restore()},
      ott=(a,b)=>{q.beginPath();[[-a+9,-b],[a-9,-b],[a,-b+9],[a,b-9],[a-9,b],[-a+9,b],[-a,b-9],[-a,-b+9]].forEach(p=>q.lineTo(...p));q.fill()},
      fiore=(x,y,r_,n)=>{for(let i=0;i<n*2;i++){const a=i*Math.PI/n;q.beginPath();q.ellipse(x+Math.cos(a)*r_*.62,y+Math.sin(a)*r_*.62,r_*.5,r_*.22,a,0,7);q.fill()}};
    for(let i=0;i<4;i++){cart(w-i*146,65.5,false);if(i<3){q.fillStyle=C;fiore(w-73-i*146,65.5,17,4);q.fillStyle=V;fiore(w-73-i*146,65.5,8,4)}}for(let i=0;i<3;i++){cart(65.5,h-i*146,true);q.fillStyle=C;fiore(65.5,h-73-i*146,17,4);q.fillStyle=V;fiore(65.5,h-73-i*146,8,4)}
    /* angolo verde a gradini */
    const gr=(d,c)=>{q.fillStyle=c;q.beginPath();q.moveTo(115,115);q.lineTo(115+190+d,115);for(let i=0;i<14;i++){const x=115+(190+d)*(1-i/14),y=115+(170+d)*(i+1)/14;q.lineTo(x,y);q.lineTo(x-(190+d)/14,y)}q.fill()};gr(9,O);gr(4,N);gr(-3,V);q.fillStyle='#2c3a22';for(let k=0;k<5;k++)q.fillRect(120,132+k*26,130-k*24,5);q.fillStyle=C;fiore(160,158,17,4);q.fillStyle='#8f3a34';fiore(160,158,8,3);q.fillStyle=O;fiore(210,140,9,3);fiore(140,212,9,3);
    /* fiori del campo, con i rametti */
    const ramo=(a,b,c,d)=>{q.strokeStyle='#7c6a2e';q.lineWidth=2.5;q.beginPath();q.moveTo(a,b);q.lineTo((a+c)/2+6,(b+d)/2-6);q.lineTo(c,d);q.stroke()},F=(x,y,r_,c1,c2)=>{q.fillStyle=N;fiore(x,y,r_*1.18,5);q.fillStyle=c1;fiore(x,y,r_,5);q.fillStyle=c2;fiore(x,y,r_*.5,4)};
    ramo(w,150,w-62,172);ramo(w-62,172,w-128,206);ramo(w-128,206,w-190,262);ramo(w-96,h-66,w-150,h-34);ramo(w-250,h-60,w-215,h-120);F(w,146,24,V,O);F(w-84,180,25,C,'#8f3a34');F(w-172,226,25,V,O);F(w-206,276,16,V,'#a9b04a');F(w-40,142,10,V,O);F(w-150,150,10,V,O);F(w-230,196,11,V,O);F(w-120,h-52,12,V,O);F(w-158,h-26,9,'#8f3a34',O);F(w-98,h-92,10,V,O);F(w-252,h-52,11,N,'#8f3a34');
    q.strokeStyle=O;q.lineWidth=12;q.beginPath();q.arc(w-226,h,42,Math.PI*1.05,Math.PI*1.75);q.stroke();q.strokeStyle=V;q.lineWidth=7;q.stroke();F(w-272,h,13,N,C);
    /* medaglione a croce */
    const cr=(d,c)=>{q.fillStyle=c;q.beginPath();q.moveTo(w+1,h-122-d);q.lineTo(w-26,h-122-d);q.lineTo(w-46-d,h-100-d*.6);q.lineTo(w-46-d,h-40-d);q.lineTo(w-84,h-56-d);q.lineTo(w-84-d,h-30-d*.5);q.lineTo(w-136-d*1.5,h);q.lineTo(w-136,h+1);q.lineTo(w+1,h+1);q.fill()};cr(9,N);cr(6,O);cr(0,N);F(w,h-92,13,O,'#8f3a34');F(w,h-56,9,'#8f3a34',O);F(w-26,h-72,7,O,V);F(w-86,h-14,12,V,O);F(w-28,h-24,7,O,V);q.fillStyle=O;q.beginPath();q.moveTo(w,h-38);q.lineTo(w-42,h);q.lineTo(w,h);q.fill();q.fillStyle=R;q.beginPath();q.moveTo(w,h-28);q.lineTo(w-31,h);q.lineTo(w,h);q.fill();q.fillStyle=C;q.beginPath();q.moveTo(w,h-12);q.lineTo(w-14,h);q.lineTo(w,h);q.fill()};
  for(const [a,b] of [[1,1],[-1,1],[1,-1],[-1,-1]]){q.save();q.translate(a>0?fr:W-fr,b>0?0:H);q.scale(a,b);q.beginPath();q.rect(0,0,w+.6,h+.6);q.clip();quarto();q.restore()}
  /* trama e polvere di gesso */
  q.globalCompositeOperation='source-atop';for(let y=0;y<H;y+=3){q.fillStyle=`rgba(0,0,0,${.05+.07*(y%2)})`;q.fillRect(0,y,W,1)}for(let i=0;i<70;i++){q.fillStyle='rgba(235,225,210,.05)';q.beginPath();q.ellipse(fr+rnd()*(W-2*fr),rnd()*H,6+rnd()*26,3+rnd()*12,rnd()*3,0,7);q.fill()}q.globalCompositeOperation='source-over'}
function tappeto(){const P=SALA.pedana,hh=P.h+.008,X=[3.2,4.58],Z=[-.36,1.47],nx=56,nz=76,gx=u=>X[0]+u*(X[1]-X[0]),gz=v=>Z[0]+v*(Z[1]-Z[0]),sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)},B=.075;
  /* steso sopra il pallet: sale, resta piano, scende. Il disegno segue la stoffa, che nel salire ne usa di più */
  const su=(x,z)=>hh*sm(P.x0-B,P.x0+.004,x)*(1-sm(P.x1-.004,P.x1+B,x))*sm(P.z0-B,P.z0+.004,z)*(1-sm(P.z1-.004,P.z1+B,z)),lung=(f,n)=>{const L=[0];for(let i=1;i<=n;i++){const a=f((i-1)/n),b=f(i/n);L.push(L[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]))}return L.map(l=>l/L[n])},Lu=lung(u=>[gx(u),su(gx(u),.6)],nx),Lv=lung(v=>[gz(v),su(3.8,gz(v))],nz);
  const g=new THREE.PlaneGeometry(1,1,nz,nx),p=g.attributes.position,uv=g.attributes.uv;
  for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){const k=i*(nz+1)+j;let x=gx(i/nx),z=gz(j/nz);const h=su(x,z),lato=Math.max(0,1-Math.abs(i/nx-0)*9),l=h>.004&&h<hh-.004?1:0;
    x+=.012*Math.sin(z*17+1)*lato+.01*Math.sin(z*7)*(1-i/nx);const y=.006+h+.006*l*(1+Math.sin(z*31+x*23))+(h<.004?.004*(1+Math.sin(x*21+z*13)):0)+.018*lato*Math.max(0,Math.sin(z*17+2.6))**6;
    p.setXYZ(k,x,y,z);uv.setXY(k,Lv[j],Lu[i])}
  /* la griglia va da −z a +z e da −x a +x: la faccia buona deve guardare in su */
  const I=g.index.array;for(let i=0;i<I.length;i+=3)[I[i+1],I[i+2]]=[I[i+2],I[i+1]];g.computeVertexNormals();if(g.attributes.normal.getY(900)<0){for(let i=0;i<I.length;i+=3)[I[i+1],I[i+2]]=[I[i+2],I[i+1]];g.computeVertexNormals()}
  const me=new THREE.Mesh(g,std({map:tela(1024,800,disegnaTappeto),color:0xb9ada2,roughness:.95,alphaTest:.5,side:THREE.DoubleSide}));me.userData.albedo=[.3,.09,.06];ARREDI.add(me);DA_CUOCERE.push(me)}
/* asta con giraffa: [x, z] del centro, piedi a terra, snodo, direzione dell'inclinazione lungo z */
function asta([x,z],piedi,verso){const y0=.13,ys=.98,s=[x,ys,z],su=[x+.05,1.42,z+verso*.2],giu_=[x-.06,.55,z-verso*.33];
  cil('opaco','nero',x,z,.07,.075,.026,.036,18);palla('opaco','nero',x,.075,z,.037,.03,.037);cil('metallo',0x3a3a3c,x,z,y0,.5,.011,.011,12);cil('opaco','nero',x,z,.6,.09,.017,.017,14);cil('metallo',0x4b4b4e,x,z,.68,.3,.0075,.0075,12);
  for(const [a,b] of piedi){tubo('opaco','nero',[x,.115,z],[a,.02,b],.0085,10);const d=Math.hypot(a-x,b-z);tubo('opaco',0x111112,[a-(a-x)/d*.05,.03,b-(b-z)/d*.05],[a,.014,b],.0135,10)}
  palla('opaco','nero',x,ys,z,.022,.026,.026);tubo('opaco','nero',[x,ys+.02,z-verso*.012],[x-.045,ys+.02,z-verso*.012],.008,8);tubo('metallo',0x2c2c2f,giu_,su,.0065,10);tubo('opaco','nero',giu_,[giu_[0]+.012,giu_[1]+.05,giu_[2]+verso*.038],.013,10);
  /* microfono: inclinato verso chi parla (+x), testa in su */
  const v=new THREE.Vector3(.045,.115,verso*.1).normalize(),q=k=>[su[0]+v.x*k,su[1]+v.y*k,su[2]+v.z*k];tubo('opaco','nero',q(-.01),q(.05),.018,14);const m=new THREE.Matrix4().compose(new THREE.Vector3(...q(0)),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v),new THREE.Vector3(1,1,1));
  metti('opaco',0x202022,new THREE.CylinderGeometry(.0165,.0115,.13,18,2).translate(0,.065,0),m);metti('metallo',0x8b8c90,new THREE.CylinderGeometry(.024,.0185,.02,20).translate(0,.137,0),m);metti('metallo',0x55565a,new THREE.SphereGeometry(.0265,20,14).translate(0,.163,0),m);return q(-.005)}
function cassa(){const x=3.25,z=-1.62,m=mat4(x,0,z,0,-1.32),p=(mm,c,w,h,d,a,b,e,r=0)=>metti(mm,c,new THREE.BoxGeometry(w,h,d,3,5,3),m.clone().multiply(mat4(a,b,e,r)));   /* fronte: +z locale, girato verso il pubblico */
  cil('metallo',0x2a2a2c,x,z,.12,1.0,.019,.019,16);cil('metallo',0x3a3a3d,x,z,1.0,.96,.0155,.0155,16);cil('opaco','nero',x,z,.93,.12,.034,.034,18);cil('opaco','nero',x,z,.3,.06,.03,.03,18);cil('opaco','nero',x,z,1.1,.06,.027,.027,16);cil('opaco','nero',x,z,1.86,.09,.026,.026,16);
  for(const a of [2.29,4.4,6.4]){const c=Math.cos(a),s=Math.sin(a);tubo('opaco','nero',[x+c*.03,.97,z+s*.03],[x+c*.53,.03,z+s*.53],.0145,12);tubo('opaco','nero',[x+c*.03,.33,z+s*.03],[x+c*.31,.44,z+s*.31],.009,8);palla('opaco',0x0d0d0e,x+c*.54,.022,z+s*.54,.024,.022,.024)}
  /* cassa a due vie: mobile più stretto dietro, griglia, tromba, maniglia, targhetta */
  p('opaco',0x151516,.41,.66,.2,0,2.27,.07);p('opaco',0x151516,.33,.655,.17,0,2.27,-.1);p('opaco',0x242427,.37,.6,.012,0,2.27,.174);for(let i=0;i<17;i++)p('opaco',0x101011,.36,.005,.004,0,1.995+i*.034,.181);p('metallo','acciaio',.07,.016,.004,0,2.02,.184);p('opaco',0x2c2c2f,.012,.1,.12,.209,2.3,.05);p('opaco',0x2c2c2f,.012,.1,.12,-.209,2.3,.05);
  cavo('nero',[[x+.12,2.1,z],[x+.1,1.8,z+.03],[x+.03,1.4,z+.03],[x+.03,.8,z+.035],[x+.1,.2,z+.08],[x+.02,.012,z+.18],[x-.2,.012,z+.12],[x-.26,.4,z+.02],[2.96,.95,-1.6],[2.84,.98,-1.62]],.004)}
let PATIO=null;
function palco(){tappeto();
  const a=asta([3.2,-.18],[[2.86,-.36],[3.14,.17],[3.47,-.33]],1),b=asta([3.21,.87],[[2.8,.88],[3.32,.55],[3.34,1.17]],-1);
  /* i cavi scendono lungo le aste e vanno al mixer */
  cavo('nero',[a,[3.27,1.25,-.02],[3.22,.95,-.13],[3.18,.5,-.2],[3.24,.1,-.14],[3.1,.008,-.2],[2.9,.007,-.62],[2.55,.007,-.75],[2.6,.007,-1.02],[2.86,.007,-1.0],[2.8,.02,-1.22],[2.68,.45,-1.27],[2.7,.93,-1.3],[2.7,.965,-1.42]],.0032);
  cavo('nero',[b,[3.28,1.25,.7],[3.23,.95,.83],[3.19,.5,.87],[3.24,.1,.82],[3.02,.008,.62],[2.9,.007,.3],[2.98,.008,.02],[2.84,.009,.18],[3.0,.012,.3],[2.84,.01,-.05],[2.6,.007,-.3],[2.35,.007,-.55],[2.4,.007,-.95],[2.66,.007,-1.12],[2.74,.03,-1.25],[2.78,.5,-1.27],[2.79,.93,-1.3],[2.78,.965,-1.42]],.0032);
  cassa();
  /* mixer: scocca inclinata e pannello con manopole e cursori */
  scatola('opaco',0x17181a,2.55,2.95,.925,.965,-1.75,-1.4,[.1,0,0]);foglio(ARREDI,tela(256,224,(q,w,h)=>{q.fillStyle='#26272b';q.fillRect(0,0,w,h);for(let i=0;i<14;i++){const x=12+i*17.6;for(let k=0;k<6;k++){q.fillStyle=['#c9c9c4','#c9c9c4','#4b79b5','#4b79b5','#c23b34','#d8d8d2'][k];q.beginPath();q.arc(x,18+k*19,4.4,0,7);q.fill()}q.fillStyle='#0c0c0d';q.fillRect(x-1.5,138,3,76);q.fillStyle=i>11?'#d8a92c':'#e6e6e0';q.fillRect(x-5,150+((i*37)%46),10,9)}}),.385,.335,2.75,.972,-1.575,0,{rx:-Math.PI/2+.1,nx:3,ny:3,ruvido:.5,albedo:[.05,.05,.05]})}
/* PAR piatti a LED: corpo nero ad anello, staffa ad U, dodici LED rossi e blu */
const FASCI=[];
function fari(){const led=tela(128,128,q=>{q.fillStyle='#07060c';q.fillRect(0,0,128,128);const P=[];for(let i=0;i<3;i++)P.push([64+17*Math.cos(i*2.094),64+17*Math.sin(i*2.094)]);for(let i=0;i<9;i++)P.push([64+43*Math.cos(i*.698),64+43*Math.sin(i*.698)]);P.forEach(([x,y],i)=>{const g=q.createRadialGradient(x,y,1,x,y,13),c=i%2?'255,60,70':'70,60,255';g.addColorStop(0,'#fff');g.addColorStop(.3,`rgb(${c})`);g.addColorStop(1,`rgba(${c},0)`);q.fillStyle=g;q.fillRect(x-13,y-13,26,26)})}),lente=new THREE.MeshBasicMaterial({map:led,color:new THREE.Color(2.6,2.2,3)}),
    alone=tela(128,128,q=>{const g=q.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(190,120,255,.8)');g.addColorStop(.2,'rgba(120,50,255,.35)');g.addColorStop(1,'rgba(70,20,255,0)');q.fillStyle=g;q.fillRect(0,0,128,128)});
  PAR.forEach((f,i)=>{dove=ARREDI;const v=f.v,base=i<2?.92:0,C=new THREE.Vector3(...f.p).addScaledVector(v,-.03),l=new THREE.Vector3(v.x,0,v.z).normalize(),w=new THREE.Vector3(-l.z,0,l.x),Y=w.clone().cross(v),m=new THREE.Matrix4().makeBasis(w,Y,v).setPosition(C),giro=(mm,c,P)=>metti(mm,c,new THREE.LatheGeometry(P.map(a=>new THREE.Vector2(...a)),26).rotateX(Math.PI/2),m);
    giro('opaco',0x141416,[[0,-.05],[.06,-.05],[.072,-.035],[.088,-.012],[.088,.026],[.08,.026],[.078,.012]]);for(let k=0;k<8;k++)metti('opaco',0x1f1f22,new THREE.BoxGeometry(.012,.03,.04).translate(0,.086,.0),m.clone().multiply(new THREE.Matrix4().makeRotationZ(k*Math.PI/4)));
    const d=new THREE.Mesh(new THREE.CircleGeometry(.078,26),lente);d.applyMatrix4(m.clone().multiply(new THREE.Matrix4().makeTranslation(0,0,.014)));ARREDI.add(d);
    for(const s of [-1,1]){const g=C.clone().addScaledVector(w,s*.1);tubo('opaco','nero',C.clone().addScaledVector(w,s*.088).toArray(),g.toArray(),.012,10);tubo('opaco','nero',g.toArray(),[g.x-l.x*.03,base+.008,g.z-l.z*.03],.007,6);tubo('opaco','nero',[g.x-l.x*.08,base+.007,g.z-l.z*.08],[g.x+l.x*.05,base+.007,g.z+l.z*.05],.007,6)}
    const a=new THREE.Sprite(new THREE.SpriteMaterial({map:alone,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));a.position.copy(C).addScaledVector(v,.05);a.scale.setScalar(.42);a.userData.alone=v;ARREDI.add(a);ALONI.push(a)});
  cavo('nero',[[4.33,.06,-.63],[4.45,.007,-.76],[4.65,.007,-.74],[4.83,.007,-.69],[4.92,.02,-.66],[4.955,.25,-.65]],.003)}
/* kefiah appesa sopra la porta a ovest: la stoffa cede tra i due angoli in alto */
function kefiah(){const t=tela(1024,1024,(q,W)=>{q.fillStyle='#ece8e0';q.fillRect(0,0,W,W);const n='#17161a',fascia=(a,b,v)=>{q.fillStyle='rgba(28,27,33,.55)';v?q.fillRect(a,0,b-a,W):q.fillRect(0,a,W,b-a);q.fillStyle='rgba(28,27,33,.75)';for(const k of [a-5,b+3])v?q.fillRect(k,0,2,W):q.fillRect(0,k,W,2)},V=[[92,120],[212,240],[784,812],[904,932]];V.forEach(([a,b])=>{fascia(a,b,true);fascia(a,b,false)});
    q.fillStyle=n;for(const [a,b] of V)for(const [c,d] of V)q.fillRect(a,c,b-a,d-c);
    /* rete al centro, foglie d'olivo tra le fasce */
    q.save();q.beginPath();q.rect(262,262,500,500);q.clip();q.strokeStyle=n;q.lineWidth=5;for(let i=-14;i<32;i++){const x=262+i*36;for(const s of [1,-1]){q.beginPath();for(let k=0;k<=20;k++)q.lineTo(x+s*k*25+(k%2?4:-4),262+k*25);q.stroke()}}q.fillStyle=n;for(let i=0;i<15;i++)for(let k=0;k<29;k++){q.beginPath();q.arc(262+i*36+(k%2)*18,262+k*18,6,0,7);q.fill()}q.restore();
    const onde=(x0,y0,x1,y1,v)=>{q.save();q.beginPath();q.rect(x0,y0,x1-x0,y1-y0);q.clip();q.strokeStyle=n;q.lineWidth=5;const L=v?y1-y0:x1-x0,A=v?x1-x0:y1-y0;for(let a=-20;a<L+20;a+=17){q.beginPath();for(let b=0;b<=4;b++){const s=a+(b%2?11:0),z=b*A/4;v?q.lineTo(x0+z,y0+s):q.lineTo(x0+s,y0+z)}q.stroke()}q.restore()};
    for(const [a,b] of [[132,200],[824,892]]){onde(262,a,762,b,false);onde(a,262,b,762,true);for(const [c,d] of [[132,200],[824,892]])onde(a,c,b,d,false)}});
  const w=1.16,h=1.2,cz=-.77,y1=3.14,N=30,g=new THREE.PlaneGeometry(w,h,N,N),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const u=p.getX(i)/w*2,v=.5-p.getY(i)/h,a=1-u*u;p.setXYZ(i,p.getX(i)*(1-.03*v),-v*h-.085*a*(1-.35*v),.018+.012*Math.sin(u*9+v*5)*v+.03*a*(1-v)*.6+.01*Math.sin(u*4-v*9))}g.computeVertexNormals();
  /* frange lungo i bordi */
  g.applyMatrix4(mat4(-5.99,y1,cz,0,Math.PI/2));const me=new THREE.Mesh(g,std({map:t,roughness:.92,side:THREE.DoubleSide}));me.userData.albedo=[.5,.48,.46];LATI.ovest.add(me);DA_CUOCERE.push(me);
  dove=LATI.ovest;const pp=g.attributes.position,V3=k=>[pp.getX(k),pp.getY(k),pp.getZ(k)],nappa=(k,dz,dy)=>{const q=V3(k);tubo('opaco',0xdcd7cc,q,[q[0]+.004,q[1]+dy,q[2]+dz],.0045,5)};
  for(let i=0;i<=N;i++){nappa(N*(N+1)+i,0,-.032);if(i>0){nappa(i*(N+1),.02,-.012);nappa(i*(N+1)+N,-.02,-.012)}if(i%2)nappa(i,0,.018)}for(const k of [0,N,N*(N+1),N*(N+1)+N]){const q=V3(k);palla('opaco',0xdcd7cc,q[0]+.008,q[1]-.015,q[2],.02,.024,.024);tubo('opaco',0xdcd7cc,[q[0]+.008,q[1]-.02,q[2]],[q[0]+.008,q[1]-.085,q[2]],.014,8)}
  dove=ARREDI}

/* ---------- muri, volta, porte, finestra ---------- */
/* superficie con la mappa di luce: punto e normale da (u,v) tra 0 e 1, servono anche a tools/serata_luce.js */
function superficie(G,nome,mat,g,punto,W,H,albedo){const me=new THREE.Mesh(g,mat);me.userData.albedo=albedo;G.add(me);SUPERFICI.push({nome,mat,me,punto,W,H});return me}
function muri(){
  const nor=tex(T+'lab_intonaco_nor.webp',{metri:1.6,colore:false}),calce=n=>{const m=std({map:tex(locale(n+'.webp'),{canale:1}),normalMap:nor,roughness:.92},'mappa');m.normalScale.set(.75,.75);return m};
  /* faccia interna piana: contorno e vani in (a, y), a = z o x; uv in metri, uv1 su tutta la parete */
  const faccia=(lato,nome,contorno,vani,[a0,a1,h],pos,n,W,H)=>{const sh=new THREE.Shape(contorno.map(p=>new THREE.Vector2(...p)));vani.forEach(v=>sh.holes.push(new THREE.Path(v.map(p=>new THREE.Vector2(...p)))));
    const g=new THREE.ShapeGeometry(sh),p=g.attributes.position,uv=new Float32Array(p.count*2),u1=uv.slice(),no=new Float32Array(p.count*3),ix=g.index.array;
    for(let i=0;i<p.count;i++){const a=p.getX(i),y=p.getY(i),q=pos(a,y);uv.set([a,y],i*2);u1.set([(a-a0)/(a1-a0),y/h],i*2);no.set(n,i*3);p.setXYZ(i,...q)}
    const A=new THREE.Vector3(...pos(0,0)),B=new THREE.Vector3(...pos(1,0)).sub(A),U=new THREE.Vector3(0,1,0);if(B.cross(U).dot(new THREE.Vector3(...n))<0)for(let i=0;i<ix.length;i+=3)[ix[i],ix[i+1]]=[ix[i+1],ix[i]];
    g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('uv1',new THREE.BufferAttribute(u1,2));g.setAttribute('normal',new THREE.BufferAttribute(no,3));
    superficie(LATI[lato],nome,calce(nome),g,(u,v)=>[pos(a0+u*(a1-a0),v*h),n],W,H,[.79,.76,.69]);
    /* spessore del muro: spalle dei vani e bordo in alto, 4 mm dietro la faccia */
    const e=lato==='est'?.42:.24,x=new THREE.ExtrudeGeometry(sh,{depth:e,bevelEnabled:false,steps:2,curveSegments:1}),P=x.attributes.position,k=lato==='est'||lato==='ovest';
    for(let i=0;i<P.count;i++){const q=pos(P.getX(i),P.getY(i)),d=P.getZ(i)+.004;P.setXYZ(i,q[0]-n[0]*d,q[1],q[2]-n[2]*d)}
    {const q=x.attributes.position;const v=(i)=>new THREE.Vector3().fromBufferAttribute(q,i),nn=v(1).sub(v(0)).cross(v(2).sub(v(0)));if(nn.dot(new THREE.Vector3(...n))<0===false){/* la prima faccia dell'estrusione è quella davanti */}else for(let i=0;i<q.count;i+=3){const a=v(i),b=v(i+1);q.setXYZ(i,b.x,b.y,b.z);q.setXYZ(i+1,a.x,a.y,a.z)}}
    x.computeVertexNormals();dove=LATI[lato];metti('muro',0xddd6c8,x)};
  const vano=(a,b,y0,y1)=>[[a,y0],[b,y0],[b,y1],[a,y1]],arco=[];for(let i=0;i<=40;i++){const z=2.5-5*i/40;arco.push([z,yVolta(z)])}
  faccia('nord','muro_nord',[[-6,0],[6.02,0],[6.02,3.193],[-6,3.193]],[vano(-4.02,-3.02,.0,2.21),vano(2.475,3.725,0,2.21)],[-6.05,6.09,3.17],(x,y)=>[x,y,2.5],[0,0,-1],404,106);
  faccia('sud','muro_sud',[[-6,0],[4.37,0],[4.37,3.193],[-6,3.193]],[vano(-3.875,-2.665,0,2.15)],[-6.05,4.41,3.33],(x,y)=>[x,y,-2.5],[0,0,1],349,111);
  const fin=[[-.85,3.05],[.32,3.05],[.32,4.4]];for(let i=1;i<10;i++){const a=i/10*Math.PI;fin.push([-.265+.585*Math.cos(a),4.4+.24*Math.sin(a)])}fin.push([-.85,4.4]);
  faccia('est','muro_est',[[-2.5,0],[2.5,0],...arco],[fin],[-2.55,2.55,4.8],(z,y)=>[xEst(z),y,z],[-Math.cos(INC),0,Math.sin(INC)],170,160);
  faccia('ovest','muro_ovest',[[-2.5,0],[2.5,0],...arco],[vano(-1.36,-.22,0,1.91)],[-2.55,2.55,4.8],(z,y)=>[-6,y,z],[1,0,0],170,160);
  /* volta */
  {const nz=48,nx=8,p=[],n=[],uv=[],u1=[],idx=[],s1=Math.asin(2.5/2.77),pt=(u,v)=>{const a=(v*2-1)*s1,z=2.77*Math.sin(a);return[[-6+u*12.05,2+2.77*Math.cos(a),z],[0,-Math.cos(a),-Math.sin(a)]]};
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const z=2.77*Math.sin((j/nz*2-1)*s1),u=(xEst(z)+6)/12.05*i/nx,[a,b]=pt(u,j/nz);p.push(...a);n.push(...b);uv.push(a[0],(j/nz*2-1)*s1*2.77);u1.push(u,j/nz)}
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;idx.push(a,a+1,b,a+1,b+1,b)}
    const g=new THREE.BufferGeometry(),A=(k,v,s)=>g.setAttribute(k,new THREE.Float32BufferAttribute(v,s));A('position',p,3);A('normal',n,3);A('uv',uv,2);A('uv1',u1,2);g.setIndex(idx);
    const m=std({map:tex(locale('volta.webp'),{canale:1}),normalMap:tex(T+'tufo_nor.jpg',{metri:1.4,colore:false}),roughness:.95},'mappa');m.normalScale.set(.9,.9);superficie(LATI.volta,'volta',m,g,pt,302,148,[.42,.36,.25])}
  /* zoccolo in pietra, interrotto dalle porte */
  const zoc=(lato,L)=>{dove=LATI[lato];L.forEach(([a,b])=>{if(lato==='nord'||lato==='sud'){const z=lato==='nord'?2.5:-2.5,s=lato==='nord'?-.014:.014;scatola('opaco',0x7b6a55,a,b,0,.085,Math.min(z,z+s),Math.max(z,z+s))}
    else metti('opaco',0x7b6a55,new THREE.BoxGeometry(.014,.085,(b-a)/(lato==='est'?Math.cos(INC):1),1,1,8),mat4((lato==='est'?xEst((a+b)/2)-.008:-5.993),.0425,(a+b)/2,0,lato==='est'?INC:0))})};
  zoc('nord',[[-6,-4.02],[-3.02,2.475],[3.725,6]]);zoc('sud',[[-6,-3.875],[-2.665,4.37]]);zoc('est',[[-2.48,2.48]]);zoc('ovest',[[-2.5,-1.36],[-.22,2.5]]);
  /* oltre le porte: un passaggio in ombra */
  const stanzino=(lato,x0,x1,y1,z0,z1,col,manca)=>{dove=LATI[lato];const g=new THREE.BoxGeometry(x1-x0,y1,z1-z0,6,8,6).toNonIndexed(),p=g.attributes.position,P=[],n=[],N=g.attributes.normal;
    for(let i=0;i<p.count;i+=3){const w=[N.getX(i),N.getY(i),N.getZ(i)];if(w.every((v,k)=>Math.abs(v-manca[k])<.1))continue;for(const j of [i+1,i,i+2]){P.push(p.getX(j),p.getY(j),p.getZ(j));n.push(-w[0],-w[1],-w[2])}}
    const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));metti('muro',col,q,mat4((x0+x1)/2,y1/2,(z0+z1)/2))};
  stanzino('nord',2.4,3.8,2.3,2.745,3.5,0xc9bda4,[0,0,-1]);stanzino('nord',-4.1,-2.95,2.3,2.745,3.4,0xa89c86,[0,0,-1]);stanzino('ovest',-8.6,-6.245,2.3,-1.75,.15,0xcdbf9f,[1,0,0]);
  /* soglie della porta sul patio e di quella a ovest: stanno con il loro muro */
  dove=LATI.sud;scatola('opaco',0xb9a88e,-3.875,-2.665,-.02,.005,-2.74,-2.5);dove=LATI.ovest;scatola('opaco',0xb9a88e,-6.245,-6,-.02,.005,-1.36,-.22);
  /* porta a vetri sul patio (P3): un'anta sola, aperta verso fuori, con il maniglione rosso e i fogli attaccati (foto di Francesco) */
  dove=LATI.sud;{const z0=-2.62,z1=-2.54,f=0x4a2c1e;scatola('legno',f,-3.875,-3.79,0,2.15,z0,z1);scatola('legno',f,-2.75,-2.665,0,2.15,z0,z1);scatola('legno',f,-3.875,-2.665,2.06,2.15,z0,z1);
    const A=mat4(-2.76,0,-2.6,0,Math.PI*.61),L=1.02,p=(m,c,x0,x1,y0,y1,a,b)=>metti(m,c,new THREE.BoxGeometry(x1-x0,y1-y0,b-a,passi(x1-x0),passi(y1-y0),1),A.clone().multiply(mat4((x0+x1)/2,(y0+y1)/2,(a+b)/2)));
    p('legno',f,0,.09,.02,2.05,-.025,.025);p('legno',f,L-.09,L,.02,2.05,-.025,.025);for(const [a,b] of [[.02,.16],[.86,.98],[1.96,2.05]])p('legno',f,.09,L-.09,a,b,-.025,.025);
    for(const x of [.02,L-.08])p('opaco','nero',x,x+.06,.98,1.16,-.085,-.025);p('opaco','nero',L-.05,L-.03,.04,2.03,-.05,-.026);for(const y of [.04,1.92])p('opaco','nero',L-.07,L-.02,y,y+.1,-.06,-.026);
    metti('lucido',0x9c1f2a,new THREE.CylinderGeometry(.017,.017,L-.1,12,8).rotateZ(Math.PI/2),A.clone().multiply(mat4(L/2,1.03,-.1)));
    const carta=(t,w,h,x,y)=>{const g=new THREE.PlaneGeometry(w,h,2,3).applyMatrix4(A.clone().multiply(mat4(x,y,-.006,0,Math.PI))),m=new THREE.Mesh(g,std({map:t,roughness:.8,side:THREE.DoubleSide}));m.userData.albedo=[.5,.5,.45];LATI.sud.add(m);DA_CUOCERE.push(m)};
    const righe=(q,x,y,w,n,d,c)=>{q.fillStyle=c;for(let i=0;i<n;i++){const l=w*(.55+.45*rnd());q.fillRect(x+(w-l)/2,y+i*d,l,d*.38)}};
    carta(tela(256,360,(q,w,h)=>{q.fillStyle='#e9e6dd';q.fillRect(0,0,w,h);logo(q,128,62,44,'#222');righe(q,30,84,196,26,9.6,'#55524c')}),.28,.4,.66,1.62);
    carta(tela(256,360,(q,w,h)=>{q.fillStyle='#e4dfd2';q.fillRect(0,0,w,h);q.fillStyle='#19181b';q.fillRect(10,10,w-20,h-20);q.fillStyle='#efeae0';q.font='800 32px "Nunito","Trebuchet MS",sans-serif';q.textAlign='center';q.fillText('SCANSIONA',128,62);q.fillText('IL CODICE QR',128,98,220);q.fillRect(96,150,64,64);q.fillStyle='#19181b';for(let i=0;i<120;i++)q.fillRect(100+(rnd()*14|0)*4,154+(rnd()*14|0)*4,4,4);righe(q,40,270,176,5,13,'#cfc8ba')}),.28,.4,.33,1.62);
    carta(tela(128,176,(q,w,h)=>{q.fillStyle='#b99468';q.fillRect(0,0,w,h);righe(q,16,24,96,6,24,'#7d3f2c')}),.19,.27,.42,1.24);
    const g=new THREE.PlaneGeometry(L-.18,1.9).applyMatrix4(A.clone().multiply(mat4(L/2,1.06,0)));const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0x8fa6b8,transparent:true,opacity:.1,side:THREE.DoubleSide,depthWrite:false}));LATI.sud.add(m)}
  /* il patio di sera: lastre di pietra e, di là, l'arco acceso della zona forni */
  dove=LATI.sud;for(let i=0;i<4;i++)for(let k=0;k<3;k++){const w=.86,x=-4.75+i*w+(k%2)*.3;scatola('opaco',[0x8d867a,0x9a9284,0x847c70][(i+k*2)%3],x,x+w-.015,-.06,-.015,-2.76-(k+1)*.62,-2.76-k*.62-.015)}
  {const t=tela(512,320,(q,w,h)=>{const a=q.createLinearGradient(0,0,0,h);a.addColorStop(0,'#3b3d47');a.addColorStop(1,'#55534f');q.fillStyle=a;q.fillRect(0,0,w,h);for(let i=0;i<150;i++){q.fillStyle=rnd()<.5?'rgba(20,22,30,.12)':'rgba(150,150,160,.07)';q.fillRect(rnd()*w,(rnd()*20|0)*16,30+rnd()*50,15)}
      const arco=()=>{q.beginPath();q.moveTo(196,h);q.lineTo(196,140);q.arc(266,140,70,Math.PI,0);q.lineTo(336,h);q.closePath()};arco();q.fillStyle='#cf9d5c';q.fill();q.save();arco();q.clip();q.fillStyle='#6b4a33';q.fillRect(210,120,112,90);q.strokeStyle='#4c2810';q.lineWidth=2;for(let x=210;x<=322;x+=28)q.strokeRect(x,120,28,90);q.fillStyle='#1b2430';q.fillRect(240,210,34,86);q.fillStyle='#8a5a2a';q.fillRect(276,236,44,8);q.fillRect(280,244,5,46);q.fillRect(312,244,5,46);q.fillStyle='#a98560';q.fillRect(196,292,140,30);q.restore()}),
    m=new THREE.Mesh(new THREE.PlaneGeometry(5,3.1),new THREE.MeshBasicMaterial({map:t,color:0x9a9a9a}));m.position.set(-3.6,1.48,-4.65);LATI.sud.add(m);PATIO=m}
  const buio=new THREE.MeshStandardMaterial({color:0x05070c,roughness:.08,metalness:0,side:THREE.DoubleSide});illumina(buio,'vertici');
  const vetro=(G,w,h,x,y,z,ry)=>{const g=new THREE.PlaneGeometry(w,h).applyMatrix4(mat4(x,y,z,0,ry)),m=new THREE.Mesh(g,buio);m.userData.albedo=[.02,.025,.04];G.add(m);DA_CUOCERE.push(m)};
  /* finestra cieca sopra la porta a ovest */
  dove=LATI.ovest;vetro(LATI.ovest,.74,.72,-5.985,3.62,-.76,Math.PI/2);for(const [y0,y1,z0,z1] of [[3.2,3.26,-1.2,-.32],[3.98,4.04,-1.2,-.32],[3.26,3.98,-1.2,-1.13],[3.26,3.98,-.39,-.32]])scatola('muro',0xe6e0d4,-6,-5.96,y0,y1,z0,z1);
  /* finestra alta: infisso scuro in fondo alla nicchia, fuori è notte */
  dove=LATI.est;{const d=.3,cz=-.31,w=1.06,F=(a,b,y0,y1)=>{const c=(a+b)/2+cz;metti('legno',0x50321f,new THREE.BoxGeometry(.06,y1-y0,b-a,1,6,6),mat4(xEst(c)+d*Math.cos(INC),(y0+y1)/2,c-d*Math.sin(INC)+.0,0,INC))};F(-w/2,-w/2+.09,3.28,4.64);F(w/2-.09,w/2,3.28,4.64);F(-w/2,w/2,3.28,3.37);F(-w/2,w/2,4.52,4.62);
    metti('muro',0xddd6c8,new THREE.BoxGeometry(.3,.23,1.3,2,2,6),mat4(xEst(-.265)+.32,3.165,-.36,0,INC));vetro(LATI.est,1.3,1.6,xEst(cz)+(d+.02)*Math.cos(INC),3.95,cz-(d+.02)*Math.sin(INC),INC-Math.PI/2)}
  /* binario elettrificato bianco: profilo a C con la fessura scura sotto, chiuso ad anello e appeso alla volta con un cavetto ogni 91 cm */
  dove=LATI.volta;const {y:Y,S:zS,N:zN,E:[xS,xN],O:xO}=BINARIO,bar=(a,b)=>{const A=new THREE.Vector3(...a),v=new THREE.Vector3(...b).sub(A),l=v.length(),q=new THREE.Matrix4().lookAt(new THREE.Vector3(),v,new THREE.Vector3(0,1,0)).setPosition(A.addScaledVector(v,.5)),k=(m,c,w,h,x,y)=>metti(m,c,new THREE.BoxGeometry(w,h,l,1,1,passi(l,.4)).translate(x,y,0),q);
    k('lucido','bianco',.035,.01,0,.012);k('lucido','bianco',.008,.026,-.0135,-.004);k('lucido','bianco',.008,.026,.0135,-.004);k('opaco',0x2a2826,.019,.004,0,.004);k('metallo',0xa8784a,.003,.004,-.006,.001);k('metallo',0xa8784a,.003,.004,.006,.001)};
  bar([xO,Y,zS],[xS,Y,zS]);bar([xO,Y,zN],[xN,Y,zN]);bar([xS,Y,zS],[xN,Y,zN]);bar([xO,Y,zS],[xO,Y,zN]);for(const [x,z] of [[xS,zS],[xN,zN],[xO,zS],[xO,zN]])scatola('lucido','bianco',x-.026,x+.026,Y-.02,Y+.02,z-.026,z+.026);
  const cavetto=(x,z)=>{const h=yVolta(z);tubo('opaco',0x6d6455,[x,Y+.02,z],[x,h,z],.0016,5);cil('lucido',0xd8d4ca,x,z,Y+.016,.022,.006,.006,10);cil('opaco',0x4a4236,x,z,h-.02,.03,.013,.013,10)};
  for(let k=0;k<9;k++){const x=-5.35+k*.91;cavetto(x,zS);cavetto(x+.05,zN)}for(const z of [-.75,.75]){cavetto(xS+(xN-xS)*(z-zS)/(zN-zS),z);cavetto(xO,z)}
  /* il faretto: braccetto curvo, portalampada a bicchiere, lampada a campana con la ghiera bianca, filo ad anello dietro */
  const alone=tela(128,128,g=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,236,200,.9)');q.addColorStop(.14,'rgba(255,222,176,.42)');q.addColorStop(.42,'rgba(255,208,156,.1)');q.addColorStop(1,'rgba(255,200,150,0)');g.fillStyle=q;g.fillRect(0,0,128,128)}),
    /* vetro acceso: bulbo al centro e spicchi del riflettore */
    vetro_=tela(128,128,g=>{g.fillStyle='#b98a55';g.fillRect(0,0,128,128);for(let j=0;j<4;j++)for(let i=0;i<20;i++){g.fillStyle=(i+j)%2?'#ffe3b4':'#d9a86c';g.beginPath();g.arc(64,64,62-j*12,i*Math.PI/10,(i+1)*Math.PI/10);g.lineTo(64,64);g.fill()}const q=g.createRadialGradient(64,64,4,64,64,56);q.addColorStop(0,'#fff');q.addColorStop(.35,'rgba(255,250,238,.96)');q.addColorStop(1,'rgba(255,240,210,.15)');g.fillStyle=q;g.fillRect(0,0,128,128)}),
    lente=new THREE.MeshBasicMaterial({map:vetro_,color:new THREE.Color(9,8.2,6.8)}),spenta=new THREE.MeshBasicMaterial({color:0x2b2a2e});
  FARETTI.forEach(f=>{const {A,C,v}=f,q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,-1,0),v),m=new THREE.Matrix4().compose(C,q,new THREE.Vector3(1,1,1)),giro=(mat,col,P)=>metti(mat,col,new THREE.LatheGeometry(P.map(a=>new THREE.Vector2(...a)),28),m);   /* nel verso del faretto: la bocca è a y = −0,095 */
    const sud=Math.abs(A.x-xO)<.01||f.b[0]>xS;scatola('lucido','bianco',A.x-(sud?.016:.05),A.x+(sud?.016:.05),Y-.036,Y-.012,A.z-(sud?.05:.016),A.z+(sud?.05:.016));cil('lucido','bianco',A.x,A.z,Y-.05,.016,.011,.011,16);
    const l=new THREE.Vector3(v.x,0,v.z).normalize(),w=new THREE.Vector3(-l.z,0,l.x),lato=C.clone().addScaledVector(w,.037),su=k=>new THREE.Vector3(A.x,Y-k,A.z);
    metti('lucido','bianco',new THREE.TubeGeometry(new THREE.CatmullRomCurve3([su(.045),su(.08),su(.105).addScaledVector(w,.03),lato.clone().addScaledVector(w,.04).add(new THREE.Vector3(0,.035,0)),lato.clone().addScaledVector(w,.026).add(new THREE.Vector3(0,.004,0)),lato]),26,.0062,10));
    /* bicchiere, ghierina, campana (vetro specchiato: grigio, mai bianco), ghiera davanti */
    giro('lucido','bianco',[[.026,-.004],[.03,0],[.0335,.01],[.0335,.062],[.03,.068],[0,.07]]);giro('opaco',0x3a3835,[[.0345,-.006],[.0345,.002],[.031,.002]]);tubo('lucido','bianco',lato.toArray(),C.clone().addScaledVector(w,.03).toArray(),.009,12);
    giro('lucido',0xb9b5ad,[[.0605,-.088],[.056,-.076],[.045,-.055],[.034,-.034],[.0275,-.018],[.026,-.004]]);giro('lucido','bianco',[[.0475,-.09],[.0475,-.097],[.064,-.097],[.0665,-.092],[.0665,-.083],[.06,-.081]]);
    /* filo: esce dal fondo del bicchiere, fa un anello e torna al binario */
    const fondo=C.clone().addScaledVector(v,-.068);metti('opaco',0x8f867a,new THREE.TubeGeometry(new THREE.CatmullRomCurve3([fondo,fondo.clone().addScaledVector(v,-.035).addScaledVector(w,-.01),fondo.clone().addScaledVector(v,-.05).addScaledVector(w,.03).add(new THREE.Vector3(0,.012,0)),fondo.clone().addScaledVector(w,.06).add(new THREE.Vector3(0,.02,0)),su(.085).addScaledVector(w,.012),su(.05)]),30,.0021,6));
    const d=new THREE.Mesh(new THREE.CircleGeometry(.048,28).rotateX(Math.PI/2),f.i?lente:spenta);d.applyMatrix4(m.clone().multiply(new THREE.Matrix4().makeTranslation(0,-.0925,0)));LATI.volta.add(d);
    if(!f.i)return;const a=new THREE.Sprite(new THREE.SpriteMaterial({map:alone,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));a.position.set(...f.p);a.scale.setScalar(.62);a.userData.alone=v;LATI.volta.add(a);ALONI.push(a)});
  fari();dove=ARREDI;
}
function pavimento(){
  const a=[-6.05,-2.55],w=[12.13,5.1],pt=(u,v)=>[[a[0]+u*w[0],0,a[1]+(1-v)*w[1]],[0,1,0]],m=std({map:tex(locale('pavimento.webp'),{canale:1}),roughness:.24},'mappa');
  const sh=[[[-6,-2.5],[4.37,-2.5],[6.02,2.5],[-6,2.5]],[[-4.02,2.5],[-3.02,2.5],[-3.02,2.745],[-4.02,2.745]],[[2.475,2.5],[3.725,2.5],[3.725,2.745],[2.475,2.745]]],
    g=new THREE.ShapeGeometry(sh.map(q=>new THREE.Shape(q.map(([x,z])=>new THREE.Vector2(x,-z))))).rotateX(-Math.PI/2),p=g.attributes.position,u=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++)u.set([(p.getX(i)-a[0])/w[0],1-(p.getZ(i)-a[1])/w[1]],i*2);g.setAttribute('uv1',new THREE.BufferAttribute(u,2));superficie(ARREDI,'pavimento',m,g,pt,404,170,[.5,.41,.32]);
}
const ALONI=[],verso=new THREE.Vector3();

/* ---------- luce calcolata ---------- */
async function luci(){
  const tot=DA_CUOCERE.reduce((n,m)=>n+m.geometry.attributes.position.count,0),leggi=(f,t)=>fetch(locale(f)).then(r=>{if(!r.ok)throw Error(f+' '+r.status);return r[t]()});
  const [info,buf]=await Promise.all([leggi('luce.json','json'),leggi('luce.bin','arrayBuffer')]);
  if(info.vertici!==tot)console.error(`luce.bin è vecchio: ${info.vertici} vertici, la sala ne ha ${tot}. Rifarla con tools/serata_luce.js`);
  let o=0;for(const m of DA_CUOCERE){const n=m.geometry.attributes.position.count*3;m.geometry.setAttribute('luce',new THREE.BufferAttribute(o+n<=info.vertici*3?new Uint8Array(buf,o,n):new Uint8Array(n).fill(90),3,true));o+=n}
  o=info.vertici*3;geoTelaio.setAttribute('ombra',new THREE.BufferAttribute(new Uint8Array(buf,o,info.sedia[0]),1,true));o+=info.sedia[0];geoSeduta.setAttribute('ombra',new THREE.BufferAttribute(new Uint8Array(buf,o,info.sedia[1]),1,true));o+=info.sedia[1];
  const h=THREE.DataUtils.toHalfFloat,[nx,ny,nz]=info.n,N=nx*ny*nz,v=new Uint8Array(buf,o,N*6),q=new Uint16Array(N*4),w=new Uint16Array(N*4);
  for(let i=0;i<N;i++){let m=0;for(let k=0;k<3;k++){const e=(v[i*6+k]/255)**2*SCALA_LUCE;m+=e/3;q[i*4+k]=h(e)}for(let k=0;k<3;k++)w[i*4+k]=h((v[i*6+3+k]/127.5-1)*2*m)}
  const cubo=d=>Object.assign(new THREE.Data3DTexture(d,nx,ny,nz),{format:THREE.RGBAFormat,type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,needsUpdate:true});uni.luceVol.value=cubo(q);uni.versoVol.value=cubo(w);
  const s=info.passo;uni.volMin.value.set(...info.origine.map(a=>a-s/2));uni.volPasso.value.set(nx*s,ny*s,nz*s);
  /* mappe di luce: radice in 8 bit, rimesse lineari in mezza precisione così le sfumature non fanno gradini */
  await Promise.all(SUPERFICI.map(async p=>{const im=new Image();im.src=locale(`luce_${p.nome}.webp`);await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);
    const d=g.getImageData(0,0,c.width,c.height).data,W=c.width,H=c.height,a=new Uint16Array(d.length);for(let y=0;y<H;y++)for(let i=0;i<W*4;i++)a[(H-1-y)*W*4+i]=h(i%4===3?1:(d[y*W*4+i]/255)**2*SCALA_LUCE);
    const l=new THREE.DataTexture(a,W,H,THREE.RGBAFormat,THREE.HalfFloatType);Object.assign(l,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,channel:1,needsUpdate:true});p.mat.lightMap=l;p.mat.needsUpdate=true}));
}
/* ripresa della sala per i riflessi: sedie escluse, tutti i muri accesi */
function riflessi(){try{const v=Object.values(LATI).map(l=>l.visible),t=new THREE.WebGLCubeRenderTarget(256,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter}),k=new THREE.CubeCamera(.1,40,t);k.position.set(0,1.5,0);
  Object.values(LATI).forEach(l=>{l.visible=true});SEDIE.visible=false;const al=[];LATI.volta.traverse(o=>{if(o.userData.alone){al.push(o);o.visible=false}});k.update(R,S);al.forEach(o=>{o.visible=true});SEDIE.visible=true;Object.values(LATI).forEach((l,i)=>{l.visible=v[i]});
  const g=new THREE.PMREMGenerator(R);S.environment=g.fromCubemap(t.texture).texture;g.dispose();t.dispose();sporca()}catch(e){console.warn('riflessi',e)}}

/* ---------- sedie: tre mesh in copie multiple (telaio, seduta con il colore del posto, sigla) ---------- */
let modo='sala';const SEDIE=gruppo();let POSTI=[],scelto=null,sedute=null;
const PELLE=new THREE.Color(0xe8e0cf),SCELTO=new THREE.Color(0xff5a1f),PRESO=new THREE.Color(0x1d1a18),MIO=new THREE.Color(0x4f9a5a);
/* scelti: i posti toccati e non ancora prenotati (scelto è l'ultimo); presi: quelli occupati in archivio; miei: prenotati da questo telefono */
let scelti=[],presi=new Set(),miei=new Set(),aperte=false,massimo=6,sentito=false;
/* modello di kreems (Sketchfab, CC BY 4.0), senza texture e portato alle misure della sedia: già girato verso la pedana (+x) */
const geoSedia=q=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(q.p,v=>v/1e4),3));g.setAttribute('normal',new THREE.BufferAttribute(Float32Array.from(q.n,v=>v/100),3));g.setIndex(q.i);return g};
let geoTelaio,geoSeduta;
const geoTocco=new THREE.BoxGeometry(.55,.82,1).translate(0,.425,0);
/* le sigle: un foglio unico con tutti i posti, letto con la pedana in alto */
function sigle(P){const n=8,r=Math.ceil(P.length/n),c=document.createElement('canvas'),q=128;c.width=n*q;c.height=r*q;const g=c.getContext('2d');g.textAlign='center';g.textBaseline='middle';g.fillStyle='#2a1509';g.font='700 62px "Familjen Grotesk",Inter,system-ui,sans-serif';
  const L=P.map((p,i)=>{const u=i%n,v=i/n|0,no=presi.has(p.id)&&!miei.has(p.id);g.fillStyle=no?'#efe6d8':'#2a1509';g.font=`700 ${no?96:62}px "Familjen Grotesk",Inter,system-ui,sans-serif`;g.fillText(no?'✕':p.id,(u+.5)*q,(v+.54)*q);const a=new THREE.PlaneGeometry(.32,.32),uv=a.attributes.uv;for(let k=0;k<4;k++)uv.setXY(k,(u+uv.getX(k))/n,1-(v+1-uv.getY(k))/r);
    /* piano steso: il lato alto del testo verso +x (la pedana), la lettura verso +z */
    a.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0,0,1),new THREE.Vector3(1,0,0),new THREE.Vector3(0,1,0)).setPosition(p.x+.06,.497,p.z));return a});
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return new THREE.Mesh(mergeGeometries(L),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}))}
const mTelaio=std({color:0x2a2a2c,roughness:.42},'volume'),mSeduta=std({color:0xffffff,roughness:.42},'volume'),mTocco=new THREE.MeshBasicMaterial({visible:false});let tocco=null;
/* ombra di una sedia sul pavimento, calcolata una volta: si moltiplica sopra le piastrelle */
const geoOmbra=new THREE.PlaneGeometry(1.6,1.6).rotateX(-Math.PI/2).translate(0,.0025,0),mOmbra=new THREE.MeshBasicMaterial({map:CUOCI?null:tex(locale('ombra_sedia.webp'),{colore:false}),blending:THREE.MultiplyBlending,premultipliedAlpha:true,transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1});
let SIGLE=null;const mostraSigle=()=>modo==='sala'||modo==='alto';
function prepara(){
  SEDIE.children.forEach(o=>{if(o.isInstancedMesh)o.dispose();else{o.geometry.dispose();o.material.map.dispose();o.material.dispose()}});SEDIE.clear();
  const file=disponi();POSTI=file.flat();scelto=null;scelti=[];SIGLE=null;$('posto').hidden=true;
  const m4=new THREE.Matrix4(),copie=(g,m,sz)=>{const o=new THREE.InstancedMesh(g,m,POSTI.length);POSTI.forEach((p,i)=>o.setMatrixAt(i,m4.makeScale(1,1,sz).setPosition(p.x,0,p.z)));o.computeBoundingSphere();SEDIE.add(o);return o};
  const tl=copie(geoTelaio,mTelaio,1);sedute=copie(geoSeduta,mSeduta,1);tocco=copie(geoTocco,mTocco,.53);{const o=copie(geoOmbra,mOmbra,1);o.renderOrder=1}
  colora();
  $('n').textContent=POSTI.length;$('righe').textContent=`${file.length} file, dalla A davanti alla ${file.at(-1)[0].fila} in fondo`;
  sporca()}
/* colore dei cuscini e sigle secondo lo stato di ogni posto */
function colora(){POSTI.forEach((p,i)=>sedute.setColorAt(i,scelti.includes(p)?SCELTO:miei.has(p.id)?MIO:presi.has(p.id)?PRESO:PELLE));sedute.instanceColor.needsUpdate=true;
  const k=[...presi,'|',...miei].join();if(!SIGLE||SIGLE.userData.k!==k){if(SIGLE){SEDIE.remove(SIGLE);SIGLE.geometry.dispose();SIGLE.material.map.dispose();SIGLE.material.dispose()}SIGLE=sigle(POSTI);SIGLE.userData.k=k;SIGLE.visible=mostraSigle();SEDIE.add(SIGLE)}sporca()}
const elenco=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' e '+l.at(-1);
/* tocco su un posto: libero si aggiunge o si toglie dalla scelta, preso si dice e basta. Senza prenotazioni se ne guarda uno alla volta */
function scegli(p){let detto='';
  if(!p){if(!A.ATTIVE)scelti=[]}
  else if(scelti.includes(p))scelti=scelti.filter(q=>q!==p);
  else if(miei.has(p.id))detto=`${p.id} è già tuo.`;
  else if(presi.has(p.id))detto=`${p.id} è già prenotato.`;
  else if(A.ATTIVE&&scelti.length>=massimo)detto=`Al massimo ${massimo} posti per prenotazione.`;
  else scelti=A.ATTIVE?[...scelti,p]:[p];
  scelto=scelti.at(-1)||null;mostra(detto)}
function mostra(detto=''){colora();$('avviso').textContent=detto;$('avviso').hidden=!detto;
  $('posto').hidden=!scelto;if(scelto){const n=scelti.length;$('sigla').textContent=scelti.map(p=>p.id).join(' ');$('dove').textContent=n>1?`${n} posti scelti`:`Fila ${scelto.fila}, posto ${scelto.numero}`;
    const d=Math.hypot(scelto.x-3.3,scelto.z-.35);$('dist').textContent=n>1?'Tocca una sedia per aggiungerla o toglierla':`a ${d.toFixed(1).replace('.',',')} m dal microfono`}
  $('prenota').hidden=!A.ATTIVE||!sentito||!aperte;
  const m=A.mie();$('tuoi').hidden=!!scelto||!m.length;$('tuoiposti').textContent=elenco(m.flatMap(q=>q.posti));
  if(A.ATTIVE&&sentito){const l=POSTI.filter(p=>!presi.has(p.id)).length;$('n').textContent=l;$('nota-n').textContent=`${l===1?'posto libero':'posti liberi'} su ${POSTI.length}`;
    $('righe').textContent=(A.PROVA?'Prova: niente viene salvato. ':'')+(aperte?'Tocca le sedie per scegliere i posti':'Le prenotazioni sono chiuse')}}

/* ---------- prenotazioni ---------- */
function ricevi(d){presi=new Set(d.occupati);aperte=!!d.aperte;massimo=d.massimo||6;sentito=true;
  /* se una mia prenotazione è stata tolta dall'archivio, qui non risulta più */
  for(const q of A.mie()){const p=q.posti.filter(x=>presi.has(x));if(!p.length)A.dimentica(q.codice);else if(p.length<q.posti.length)A.ricorda({...q,posti:p})}
  miei=new Set(A.mie().flatMap(q=>q.posti));const via=scelti.filter(p=>presi.has(p.id));scelti=scelti.filter(p=>!presi.has(p.id));scelto=scelti.at(-1)||null;return via.map(p=>p.id)}
const persi=v=>v.length?`${elenco(v)}: ${v.length>1?'appena prenotati':'appena prenotato'} da un'altra persona.`:'';
let inCorso=false;
async function aggiorna(){if(!A.ATTIVE||inCorso||document.hidden)return;
  try{const d=await A.stato();if(inCorso)return;const v=persi(ricevi(d));if(v||$('avviso').dataset.rete){delete $('avviso').dataset.rete;mostra(v)}else mostra($('avviso').textContent)}
  catch(e){if(!sentito){mostra('Non riesco a leggere i posti liberi. Riprovo tra poco.');$('avviso').dataset.rete=1}}}
const ERRORI={chiuse:'Le prenotazioni sono chiuse.',troppi:'Troppi posti in una prenotazione sola.',richiesta:'Controlla il nome e i posti scelti.',occupato:'C\'è molta gente che prenota. Riprova tra qualche secondo.'};
let tentativo=null;
$('prenota').onclick=()=>{$('mposti').textContent=elenco(scelti.map(p=>p.id));$('errore').textContent='';$('modulo').showModal()};
$('chiudi').onclick=()=>$('modulo').close();
$('dati').onsubmit=async e=>{e.preventDefault();if(inCorso)return;const nome=$('nome').value.trim(),tel=$('telefono').value.trim(),posti=scelti.map(p=>p.id);if(!nome){$('errore').textContent='Scrivi il tuo nome.';$('nome').focus();return}
  /* stesso codice se si riprova con gli stessi posti: l'archivio riconosce la richiesta e non la salva due volte */
  if(tentativo?.k!==posti.join())tentativo={k:posti.join(),codice:A.nuovoCodice()};
  inCorso=true;$('conferma').disabled=true;$('conferma').textContent='Prenoto…';$('errore').textContent='';
  try{const d=await A.prenota(tentativo.codice,posti,nome,tel);
    if(d.ok){A.ricorda({codice:tentativo.codice,posti:d.posti||posti,nome});tentativo=null;ricevi(d);scelti=[];scelto=null;$('modulo').close();mostra(A.PROVA?'Fatto (solo una prova).':`Prenotato a nome ${nome}. Ci vediamo stasera!`)}
    else{const v=d.occupati?ricevi(d):[];mostra(persi(v));if(d.errore==='presi'){$('modulo').close()}else $('errore').textContent=ERRORI[d.errore]||'Non è andata. Riprova.'}}
  catch(x){$('errore').textContent='Collegamento perso. Tocca di nuovo «Conferma»: non rischi di prenotare due volte.'}
  finally{inCorso=false;$('conferma').disabled=false;$('conferma').textContent='Conferma'}};
let sicuro=0;
$('disdici').onclick=async()=>{const b=$('disdici');if(!sicuro){b.textContent='Sicuro? Disdici';sicuro=setTimeout(()=>{sicuro=0;b.textContent='Disdici'},4000);return}
  clearTimeout(sicuro);sicuro=0;if(inCorso)return;inCorso=true;b.disabled=true;b.textContent='Disdico…';let detto='Prenotazione disdetta.';
  try{for(const q of A.mie()){const d=await A.disdici(q.codice);if(!d.ok)throw 0;A.dimentica(q.codice);ricevi(d)}}catch(x){detto='Non sono riuscito a disdire. Riprova.'}
  inCorso=false;b.disabled=false;b.textContent='Disdici';mostra(detto)};
if(A.ATTIVE){setInterval(aggiorna,20000);document.addEventListener('visibilitychange',aggiorna)}

/* ---------- viste ---------- */
let volo=null,mossa=false;
const ANG=[];for(const y of [0,2.6])for(const [x,z] of [[-6.05,-2.55],[4.4,-2.55],[6.08,2.55],[-6.05,2.55]])ANG.push(new THREE.Vector3(x,y,z));ANG.push(new THREE.Vector3(5.2,4.77,0));
/* camera lungo una direzione, alla distanza giusta perché la sala stia tutta tra il titolo e i pulsanti */
function inquadra(dir,su,punti,fondo=86){const w=innerWidth,h=innerHeight,sopra=1-2*Math.min(.24,118/h),sotto=-1+2*Math.min(fondo>86?.36:.2,fondo/h),c=new THREE.PerspectiveCamera(40,w/h,.05,120),t=new THREE.Vector3(0,.4,0),v=new THREE.Vector3();dir=new THREE.Vector3(...dir).normalize();c.up.set(...su);
  let d=5;for(let k=0;k<60;k++){c.position.copy(t).addScaledVector(dir,d);c.lookAt(t);c.updateMatrixWorld();let a=[9,-9,9,-9];for(const p of punti){v.copy(p).project(c);a=[Math.min(a[0],v.x),Math.max(a[1],v.x),Math.min(a[2],v.y),Math.max(a[3],v.y)]}
    const e=Math.max((a[1]-a[0])/1.9,(a[3]-a[2])/(sopra-sotto));d*=1+(e-1)*.6;
    /* ricentra */
    const cx=(a[0]+a[1])/2,cy=(a[2]+a[3])/2-(sopra+sotto)/2,m=c.matrixWorld.elements,s=d*Math.tan(Math.PI/9);t.addScaledVector(new THREE.Vector3(m[0],m[1],m[2]),cx*s*c.aspect*.7).addScaledVector(new THREE.Vector3(m[4],m[5],m[6]),cy*s*.7)}
  c.position.copy(t).addScaledVector(dir,d);return{p:c.position.clone(),t,fov:40}}
const MIC=new THREE.Vector3(3.75,1.4,.55),largo=()=>innerWidth>innerHeight;
const interna=(p,t,fov)=>{p=new THREE.Vector3(...p);t=t.clone?t:new THREE.Vector3(...t);/* il perno appena davanti agli occhi: trascinando ci si guarda attorno */
  return{p,t:p.clone().addScaledVector(t.clone().sub(p).normalize(),.3),fov:largo()?fov*.8:fov}};
/* per prenotare: la platea vicina, sopra il riquadro della scelta; la pedana spunta in alto */
const PLATEA=[[-2.85,-2.3],[3.3,-2.3],[3.3,2.5],[-2.85,2.5]].map(([x,z])=>new THREE.Vector3(x,.4,z));
const VISTE={sala:()=>inquadra(largo()?[-.55,.85,-.95]:[-1,1.05,-.42],[0,1,0],ANG),
  alto:()=>largo()?inquadra([0,1,.0001],[0,0,-1],ANG.slice(0,8)):inquadra([-.0001,1,0],[1,0,0],A.ATTIVE?PLATEA:ANG.slice(0,8),A.ATTIVE?200:86),
  ingresso:()=>interna([-5.55,1.65,-1.25],[2.5,1.1,.25],74),palco:()=>interna([3.98,1.86,.59],[-2,.75,0],74),posto:()=>interna([scelto.x-.02,1.18,scelto.z],MIC,66)};
function vista(n,subito){if(n==='posto'&&!scelto)return;modo=n;mossa=false;if(SIGLE)SIGLE.visible=mostraSigle();const v=VISTE[n]();document.querySelectorAll('[data-vista]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.vista===n));
  $('misure').hidden=true;$('apri').setAttribute('aria-expanded',false);ctl.enablePan=ctl.enableZoom=n==='sala'||n==='alto';ctl.maxPolarAngle=ctl.enableZoom?Math.PI*.495:Math.PI*.8;
  if(subito||matchMedia('(prefers-reduced-motion:reduce)').matches){volo=null;cam.position.copy(v.p);ctl.target.copy(v.t);cam.fov=v.fov;cam.updateProjectionMatrix();ctl.update();sporca();return}
  volo={da:{p:cam.position.clone(),t:ctl.target.clone(),fov:cam.fov},a:v,t0:performance.now()};ctl.enabled=false;sporca()}
ctl.addEventListener('start',()=>{mossa=true});

function fotogramma(t){requestAnimationFrame(fotogramma);
  if(volo){const k=Math.min(1,(t-volo.t0)/900),e=k*k*(3-2*k);cam.position.lerpVectors(volo.da.p,volo.a.p,e);ctl.target.lerpVectors(volo.da.t,volo.a.t,e);cam.fov=volo.da.fov+(volo.a.fov-volo.da.fov)*e;cam.updateProjectionMatrix();cam.lookAt(ctl.target);sporco=true;if(k>=1){volo=null;ctl.enabled=true}}
  else ctl.update();
  if(!sporco)return;sporco=false;
  /* spaccato: spariscono i muri tra la camera e la sala, e la volta quando si guarda da sopra */
  const c=cam.position;LATI.ovest.visible=c.x>-6;LATI.sud.visible=c.z>-2.5;LATI.nord.visible=c.z<2.5;LATI.est.visible=c.x<xEst(c.z);LATI.volta.visible=c.y<yVolta(c.z)&&LATI.ovest.visible&&LATI.sud.visible&&LATI.nord.visible&&LATI.est.visible;if(PATIO)PATIO.visible=LATI.volta.visible;   /* il fondale del patio serve solo da dentro */
  /* l'alone c'è solo guardando il faretto dalla parte del vetro */
  for(const a of ALONI)a.material.opacity=.7*Math.max(0,verso.copy(c).sub(a.position).normalize().dot(a.userData.alone))**1.3;
  R.render(S,cam)}
function misuraFinestra(){R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();if(!mossa)vista(modo,true);sporca()}
addEventListener('resize',misuraFinestra);

/* tocco su una sedia: dito alzato quasi dove si era appoggiato */
const raggio=new THREE.Raycaster(),pt=new THREE.Vector2();let giu=null,dita=0;
cv.addEventListener('pointerdown',e=>{giu=++dita===1?[e.clientX,e.clientY]:null});
for(const k of ['pointerup','pointercancel'])cv.addEventListener(k,e=>{dita=Math.max(0,dita-1);if(k==='pointercancel'||!giu||Math.hypot(e.clientX-giu[0],e.clientY-giu[1])>8)return;
  pt.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);raggio.setFromCamera(pt,cam);const h=raggio.intersectObject(tocco)[0];scegli(h?POSTI[h.instanceId]:null)});
document.querySelectorAll('[data-vista]').forEach(b=>b.onclick=()=>vista(b.dataset.vista));
$('siedi').onclick=()=>vista('posto');
$('apri').onclick=()=>{const m=$('misure');m.hidden=!m.hidden;$('apri').setAttribute('aria-expanded',!m.hidden)};

/* ---------- avvio ---------- */
try{
  const [sedia,alti]=await Promise.all(['sedia.json','sgabelli.json'].map(f=>fetch(locale(f)).then(r=>{if(!r.ok)throw Error(f+' '+r.status);return r.json()})));SGABELLI_ALTI=alti;geoTelaio=geoSedia(sedia.struttura);geoSeduta=geoSedia(sedia.cuscini);
  await Promise.race([Promise.all(['700 62px "Familjen Grotesk"','800 40px "Nunito"'].map(f=>document.fonts?.load(f))),new Promise(r=>setTimeout(r,1500))]).catch(()=>{});
  muri();pavimento();arreda();appesi();manifesti();chiudi();
  if(CUOCI)window.daCuocere={DA_CUOCERE,SUPERFICI,LUCI,TINTA_LUCE,SCALA_LUCE,geoTelaio,geoSeduta};
  else{await Promise.all([luci(),...ATTESE]);prepara();misuraFinestra();vista(A.ATTIVE?'alto':'sala',true);riflessi();mostra();aggiorna();requestAnimationFrame(fotogramma);$('attesa').remove()}
  window.serata={vista,S,R,LATI,scegli:id=>scegli(POSTI.find(p=>p.id===id)||null),get stato(){return{scelti:scelti.map(p=>p.id),presi:[...presi],miei:[...miei]}},get posti(){return POSTI},disponi,cam,ctl,THREE};window.pronto=true;
}catch(e){console.error(e);$('attesa').innerHTML='La sala non si è caricata.<br><br><button onclick="location.reload()">Riprova</button>'}
