/* Il Laboratorio allestito per una serata di stand-up: pagina a sé (giro 122), senza il motore della mappa.
   Coordinate del Laboratorio (docs/stanze/laboratorio.md): metri, x da ovest (−6) a est, z da sud (−2,5) a nord (2,5), pavimento a y = 0.
   Muri e porte dallo scan. Arredi e pedana dalla foto di Francesco del 23/12/2026: camera della foto calcolata sui punti noti della sala
   (finestra, porta P2, spigoli), poi letti i piedi dei mobili sul pavimento. Incertezza: 10–20 cm. */
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const $=id=>document.getElementById(id);

/* ---------- la disposizione ---------- */
const SALA={
  pedana:{x0:3.95,x1:4.75,z0:.02,z1:1.22,h:.144},          /* un pallet EUR 80 × 120 */
  /* ingombri [x0, x1, z0, z1]: qui niente sedie */
  ingombri:{
    tavoliNord:[-2.62,-.45,1.42,2.5],mobiliSud:[-1.75,3.4,-2.5,-1.65],
    P1:[-4.1,-3.02,1.45,2.5],P2:[2.475,3.725,1.99,2.5],P3:[-3.87,-2.66,-2.5,-1.1],
    torni:[-6,-4.4,-2.5,2.5]},
  corridoio:[-1.65,-.78],     /* lungo i mobili della parete sud, dall'ingresso P3 fino alla pedana */
  nord:2.42,                  /* il muro, meno lo zoccolo */
  davanti:2.90,               /* bordo anteriore della prima fila: un metro abbondante dalla pedana */
  dietro:-4.08                /* schienale dell'ultima fila: quasi 40 cm dai torni */
};
/* sedie ISO impilabili (Francesco, 23/12/2026): struttura nera, cuscini in finta pelle bianca. 53 × 57 cm, alte 81: misure tipiche dei cataloghi, da
   controllare con il metro. gambe: spazio libero davanti alla sedia; senza, due posti finivano contro il tavolo */
const SEDIA={avanti:.285,indietro:.285,gambe:.25};
/* file parallele alla pedana, dalla prima (A) all'ultima; posti contati dal corridoio. Una sedia c'è se il suo rettangolo, gambe comprese, non tocca niente */
function filePer(davanti,posto,passo){
  const file=[],E=.005;
  for(let x=davanti-SEDIA.avanti;x-SEDIA.indietro>=SALA.dietro-E;x-=passo){
    const lettera=String.fromCharCode(65+file.length),fila=[];
    for(let z=SALA.corridoio[1];z+posto<=SALA.nord+E;z+=posto){
      const r=[x-SEDIA.indietro,x+SEDIA.avanti+SEDIA.gambe,z,z+posto];
      if(Object.values(SALA.ingombri).some(o=>r[0]<o[1]-E&&r[1]>o[0]+E&&r[2]<o[3]-E&&r[3]>o[2]+E))break;
      fila.push({id:lettera+(fila.length+1),fila:lettera,numero:fila.length+1,x,z:z+posto/2});
    }
    file.push(fila)}
  return file;
}
/* tutte le file possono arretrare di qualche decina di centimetri: si tiene la posizione che fa stare più sedie, la più vicina alla pedana a parità di posti */
export function disponi({posto=.55,passo=.8}={}){let bene=null;
  for(let i=0;i<=8;i++){const f=filePer(SALA.davanti-i*.05,posto,passo);if(!bene||f.flat().length>bene.flat().length)bene=f}return bene}

/* ---------- scena ---------- */
const cv=$('c'),R=new THREE.WebGLRenderer({canvas:cv,antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,2));R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.shadowMap.autoUpdate=false;
const S=new THREE.Scene();S.background=new THREE.Color(0x191411);
const cam=new THREE.PerspectiveCamera(45,1,.05,120),ctl=new OrbitControls(cam,cv);
ctl.enableDamping=true;ctl.maxPolarAngle=Math.PI*.495;ctl.minDistance=.05;ctl.maxDistance=45;ctl.screenSpacePanning=false;
let sporco=true;const sporca=()=>{sporco=true};ctl.addEventListener('change',sporca);
const ombre=()=>{R.shadowMap.needsUpdate=true;sporca()};

THREE.DefaultLoadingManager.onLoad=sporca;
const carica=new THREE.TextureLoader(),T='../prova/texture/';
const tex=(f,metri=1,colore=true)=>{const t=carica.load(T+f,sporca);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/metri,1/metri);t.anisotropy=8;if(colore)t.colorSpace=THREE.SRGBColorSpace;return t};
const mat=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.75,...o});
const intonaco=tex('lab_intonaco_nor.webp',1.6,false),pino=tex('lab_pino.webp',.9);
const MURO=mat(0xe9e3d8,{roughness:.95,normalMap:intonaco,side:THREE.DoubleSide});MURO.normalScale.set(.7,.7);
const VOLTA=mat(0xd9c49c,{roughness:.95,map:tex('tufo_diff.jpg',2),normalMap:tex('tufo_nor.jpg',2,false),side:THREE.DoubleSide});VOLTA.color.setRGB(1.75,1.7,1.75);
const legno=(...c)=>{const m=mat(0xffffff,{map:pino});m.color.setRGB(...c);return m};   /* la texture è scura e rossiccia: il colore la riporta al pino */
const M={pino:legno(1.35,2.3,4.2),scuro:legno(.62,1.05,1.9),pietra:mat(0xffffff,{map:tex('lab_granito_scuro.webp',1),roughness:.35}),granito:mat(0xffffff,{map:tex('lab_granito.webp',1),roughness:.35}),
  bianco:mat(0xf1eee6,{roughness:.55}),nero:mat(0x242322,{roughness:.6}),acciaio:mat(0xc3c6c8,{metalness:.7,roughness:.35}),zinco:mat(0xa4a9ab,{metalness:.5,roughness:.5}),
  blu:mat(0x2d55c6,{roughness:.45}),gesso:mat(0xe9e5da,{roughness:.95}),arancio:mat(0xe0602a),giallo:mat(0xe3b21c,{roughness:.5}),lime:mat(0xa9b52a,{roughness:.5}),celeste:mat(0x5fa9b5,{roughness:.5})};

const gruppo=(...o)=>{const g=new THREE.Group();if(o.length)g.add(...o);S.add(g);return g};
const LATI={ovest:gruppo(),est:gruppo(),sud:gruppo(),nord:gruppo(),volta:gruppo()},ARREDI=gruppo();
/* UV in metri secondo la faccia: le texture hanno la stessa scala ovunque */
function uvMetri(g){g=g.index?g.toNonIndexed():g;g.computeVertexNormals();const p=g.attributes.position,n=g.attributes.normal,uv=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++){const a=[Math.abs(n.getX(i)),Math.abs(n.getY(i)),Math.abs(n.getZ(i))],k=a.indexOf(Math.max(...a));
    uv[i*2]=k===0?p.getZ(i):p.getX(i);uv[i*2+1]=k===1?p.getZ(i):p.getY(i)}
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2));return g}
/* i pezzi degli arredi si raccolgono per materiale e diventano una mesh sola ciascuno */
const PEZZI=new Map();
function metti(m,g,x=0,y=0,z=0,rx=0,ry=0,rz=0){g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)).setPosition(x,y,z));if(!PEZZI.has(m))PEZZI.set(m,[]);PEZZI.get(m).push(uvMetri(g))}
/* scatola da x0 a x1, da z0 a z1, da y0 a y1; cilindro verticale con la base a y0; tubo tra due punti */
const scatola=(m,x0,x1,y0,y1,z0,z1)=>metti(m,new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),(x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
const cil=(m,x,z,y0,h,r,r2=r,n=28)=>metti(m,new THREE.CylinderGeometry(r,r2,h,n),x,y0+h/2,z);
const geoTubo=(a,b,r)=>{const A=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(A),l=d.length(),g=new THREE.CylinderGeometry(r,r,l,8);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize()));g.translate(...A.addScaledVector(d,.5).toArray());return g};
const tubo=(m,a,b,r)=>metti(m,geoTubo(a,b,r));
const tavolo=(top,[x0,x1,z0,z1],h=.92,g=.075)=>{scatola(top,x0,x1,h-.03,h,z0,z1);const a=x0+.04,b=x1-.04,c=z0+.04,d=z1-.04;
  scatola(M.pino,a,b,h-.13,h-.03,c,c+.03);scatola(M.pino,a,b,h-.13,h-.03,d-.03,d);scatola(M.pino,a,a+.03,h-.13,h-.03,c,d);scatola(M.pino,b-.03,b,h-.13,h-.03,c,d);
  for(const x of [a,b-g])for(const z of [c,d-g])scatola(M.pino,x,x+g,0,h-.03,z,z+g);
  scatola(M.pino,a,a+.04,.25,.32,c,d);scatola(M.pino,b-.04,b,.25,.32,c,d)};

function arreda(){
  const [px0,px1,pz0,pz1]=[SALA.pedana.x0,SALA.pedana.x1,SALA.pedana.z0,SALA.pedana.z1];
  /* pedana: pallet EUR, il lato lungo verso il pubblico */
  for(let i=0;i<5;i++){const x=px0+i*(.8-.13)/4;scatola(M.scuro,x,x+.13,.122,.144,pz0,pz1)}
  for(const z of [pz0,(pz0+pz1)/2-.07,pz1-.14]){scatola(M.scuro,px0,px1,.1,.122,z,z+.14);scatola(M.scuro,px0,px1,0,.022,z,z+.14);for(const x of [px0,px0+.33,px1-.14])scatola(M.scuro,x,x+.14,.022,.1,z,z+.14)}
  /* l'asta del microfono dice dove sta chi si esibisce */
  {const x=4.2,z=.62,y=.144;cil(M.nero,x,z,y,.025,.13);cil(M.acciaio,x,z,y,1.4,.011,.011,10);tubo(M.nero,[x,y+1.4,z],[x-.09,y+1.47,z],.013);metti(M.acciaio,new THREE.SphereGeometry(.028,16,12),x-.11,y+1.485,z)}
  /* parete nord: i due tavoli accostati */
  tavolo(M.granito,[-2.6,-1.54,1.42,2.45]);tavolo(M.pietra,[-1.5,-.47,1.42,2.45]);
  scatola(M.scuro,-1.44,-.53,.33,.36,1.5,2.4);scatola(M.arancio,-1.3,-.9,.36,.55,1.6,1.95);scatola(M.blu,-1.05,-.62,.36,.66,2,2.35);
  for(let i=0;i<5;i++)scatola(i%2?M.giallo:M.scuro,-.86,-.6,.92+i*.035,.95+i*.035,1.5+i*.006,1.84);
  metti(M.nero,new THREE.TorusGeometry(.17,.012,8,28),-1.95,.935,1.75,Math.PI/2);scatola(M.nero,-1.3,-.9,.92,1.16,2.02,2.36);cil(M.bianco,-1.1,2.19,1.16,.05,.2,.17);
  /* parete sud, dall'ingresso verso la pedana: tavolo degli stampi, tavolo con il telo, carrello, tavoli, scaffale */
  scatola(M.granito,-1.5,.55,.89,.93,-2.45,-1.72);for(const x of [-1.38,-.42,.42])for(const s of [-1,1]){tubo(M.pino,[x,0,-2.085+s*.32],[x,.89,-2.085+s*.22],.03)}
  for(const x of [-1.38,-.42,.42])scatola(M.pino,x-.03,x+.03,.28,.34,-2.36,-1.82);
  scatola(M.gesso,-1.2,-.7,.05,.5,-2.35,-1.95);cil(M.bianco,-.85,-1.95,0,.42,.15,.12);scatola(M.arancio,-1.05,-.85,.93,1,-1.95,-1.87);scatola(M.gesso,-.4,-.1,.93,1.13,-2.35,-2.1);
  scatola(M.pino,.56,1.2,.88,.91,-2.45,-1.7);for(const x of [.6,1.1])for(const z of [-2.4,-1.8])scatola(M.pino,x,x+.06,0,.88,z,z+.06);
  for(const x of [1.25,1.68])for(const z of [-2.4,-1.7])cil(M.zinco,x,z,0,.78,.018,.018,10);scatola(M.pino,1.22,1.71,.78,.81,-2.43,-1.67);scatola(M.zinco,1.22,1.71,.38,.4,-2.43,-1.67);
  scatola(M.gesso,1.27,1.66,.81,1.24,-2.3,-1.85);scatola(M.arancio,1.265,1.665,.93,.955,-2.305,-1.845);cil(M.celeste,1.45,-1.88,0,.3,.14,.11);
  scatola(M.pino,1.8,2.36,.78,.81,-2.45,-1.66);for(const x of [1.8,2.3])scatola(M.scuro,x,x+.05,0,.78,-2.43,-1.68);scatola(M.scuro,1.85,2.3,.2,.23,-2.43,-1.7);
  scatola(M.pino,2.42,3.32,.89,.92,-2.45,-1.67);for(const x of [2.44,3.24])for(const z of [-2.43,-1.75])scatola(M.pino,x,x+.06,0,.89,z,z+.06);scatola(M.scuro,2.46,3.28,.18,.21,-2.43,-1.7);
  scatola(M.nero,2.6,2.98,.92,1.13,-2.15,-1.8);metti(M.gesso,new THREE.SphereGeometry(.16,20,12).scale(1.1,.45,.9),2.79,1.14,-1.97);
  {const [a,b,c,d]=[3.42,4.2,-2.45,-2.05];for(const x of [a,b-.035])for(const z of [c,d-.035])scatola(M.zinco,x,x+.035,0,1.85,z,z+.035);
    [.1,.55,1,1.4,1.82].forEach((y,i)=>{scatola(M.zinco,a,b,y,y+.02,c,d);if(i<4)for(let k=0;k<5;k++)cil([M.bianco,M.celeste,M.gesso,M.arancio][(i+k)%4],a+.12+k*.14,-2.22,y+.02,.12+.03*((i*2+k)%3),.05)})}
  /* secchio giallo e bidone blu ai piedi del tavolo degli stampi */
  cil(M.giallo,-1.75,-2.13,0,.45,.22,.17);
  /* torni (stanze/laboratorio.js, zone 12 e 13) e cassa audio, spostata contro la parete di fondo */
  {const x=-4.955,z=1.395;scatola(M.acciaio,x-.5,x+.02,.74,.78,z-.43,z+.43);scatola(M.acciaio,x+.02,x+.5,.74,.78,z-.43,z+.02);scatola(M.blu,x-.47,x+.47,.08,.74,z-.4,z-.02);
    for(const [a,b] of [[-.48,-.41],[-.48,.36],[-.05,.36]])scatola(M.blu,x+a,x+a+.07,0,.74,z+b,z+b+.07);cil(M.zinco,x-.2,z+.2,.78,.2,.05);cil(M.zinco,x-.2,z+.2,.97,.035,.19)}
  {const x=-4.9,z=.3;for(const a of [-.13,.13])for(const b of [-.2,.2])cil(M.nero,x+a,z+b,0,.34,.035);scatola(M.blu,x-.18,x+.18,.32,.49,z-.26,z+.26);
    metti(M.bianco,new THREE.LatheGeometry([[.25,0],[.27,0],[.32,.17],[.3,.17],[.255,.02],[0,.02]].map(p=>new THREE.Vector2(...p)),40),x,.49,z);cil(M.zinco,x,z,.52,.04,.17);
    scatola(M.bianco,x-.17,x+.17,.47,.505,z-.6,z-.28);scatola(M.bianco,x-.17,x+.17,.47,.505,z+.28,z+.6);cil(M.blu,x+.06,z-.48,.505,.12,.05,.045)}
  scatola(M.nero,-4.62,-4.26,0,.6,-2.4,-2.08);
  /* sgabelli alti negli angoli ai lati della pedana, come nella foto */
  for(const [x,z,m] of [[4.35,-1.75,M.lime],[5.35,2.05,M.lime],[4.95,2.08,M.nero]]){cil(M.acciaio,x,z,0,.015,.19);cil(M.acciaio,x,z,0,.7,.016,.016,10);cil(m,x,z,.7,.06,.18,.15)}
  /* binario con i faretti, appeso alla volta */
  for(const [m,L] of PEZZI){const me=new THREE.Mesh(mergeGeometries(L),m);me.castShadow=me.receiveShadow=true;ARREDI.add(me)}PEZZI.clear();
  /* il telo arancione sul tavolo */
  const tela=document.createElement('canvas');tela.width=256;tela.height=384;const g=tela.getContext('2d');g.fillStyle='#e0602a';g.fillRect(0,0,256,384);g.fillStyle='#f6e3d4';g.font='700 40px "Familjen Grotesk",Inter,sans-serif';g.textAlign='center';g.fillText('EX',128,190);g.fillText('CONVENTO',128,236);
  const tt=new THREE.CanvasTexture(tela);tt.colorSpace=THREE.SRGBColorSpace;const telo=mat(0xffffff,{map:tt,roughness:.9,side:THREE.DoubleSide}),v=new THREE.Mesh(new THREE.PlaneGeometry(.62,.8),telo);v.position.set(.88,.512,-1.688);
  const s=new THREE.Mesh(new THREE.PlaneGeometry(.62,.76),M.arancio);s.rotation.x=-Math.PI/2;s.position.set(.88,.914,-2.07);v.castShadow=v.receiveShadow=s.receiveShadow=true;ARREDI.add(v,s);
}

const xEst=z=>4.37+(z+2.5)*.33,yVolta=z=>2+Math.sqrt(2.77*2.77-Math.min(2.5,Math.abs(z))**2);
function muri(scan){
  const parte=id=>{const p=scan.parts.find(q=>q.id===id),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p.p,3));g.setIndex(p.i);return uvMetri(g)};
  const muro=(lato,g)=>{const m=new THREE.Mesh(g,MURO);m.receiveShadow=true;LATI[lato].add(m)};
  muro('nord',parte('Wall_0'));muro('sud',parte('Wall_3'));
  /* muri di testa con la curva della volta, come nella mappa (giro 121) */
  const testa=(lato,x,pend,fuori,[z0,z1,y0,y1])=>{const k=Math.hypot(1,pend),sh=new THREE.Shape();sh.moveTo(-2.5*k,0);sh.lineTo(2.5*k,0);
    for(let i=40;i>=0;i--){const z=-2.5+5*i/40;sh.lineTo(z*k,yVolta(z))}
    const f=new THREE.Path();f.moveTo(z0*k,y0);f.lineTo(z0*k,y1);f.lineTo(z1*k,y1);f.lineTo(z1*k,y0);f.closePath();sh.holes.push(f);
    const u=new THREE.Vector3(pend/k,0,1/k),v=new THREE.Vector3(0,1,0),w=u.clone().cross(v),g=new THREE.ExtrudeGeometry(sh,{depth:.1,bevelEnabled:false,curveSegments:4});
    g.translate(0,0,w.x*fuori>0?0:-.1);g.applyMatrix4(new THREE.Matrix4().makeBasis(u,v,w).setPosition(x,0,0));muro(lato,uvMetri(g))};
  testa('est',xEst(0),.33,1,[-.79,.26,3.08,4.5]);testa('ovest',-6,0,-1,[-1.36,-.22,0,1.91]);
  /* volta */
  {const nz=36,nx=2,p=[],uv=[],idx=[];for(let j=0;j<=nz;j++){const z=-2.5+5*j/nz,s=Math.asin(z/2.77)*2.77;for(let i=0;i<=nx;i++){const x=-6+(xEst(z)+6)*i/nx;p.push(x,yVolta(z),z);uv.push(x,s)}}
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;idx.push(a,a+1,b,a+1,b+1,b)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();LATI.volta.add(new THREE.Mesh(g,VOLTA))}
  /* finestra est, di sera; vani delle porte: P3 a vetri verso il patio, le altre in ombra */
  const pannello=(lato,m,w,h,x,y,z,ry)=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);q.position.set(x,y,z);q.rotation.y=ry;LATI[lato].add(q);return q};
  const incl=Math.atan2(5,-1.65)+Math.PI,vetro=new THREE.MeshBasicMaterial({color:0x33465f,side:THREE.DoubleSide}),ombra=new THREE.MeshBasicMaterial({color:0x2a221c,side:THREE.DoubleSide}),telaio=mat(0x4c3222);
  pannello('est',vetro,1.12,1.45,xEst(-.265)+.07,3.79,-.265,-Math.atan2(5,1.65));
  const asta=(lato,w,h,d,x,y,z,ry=0)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),telaio);q.position.set(x,y,z);q.rotation.y=ry;LATI[lato].add(q)};
  for(const [dz,y,w,h] of [[-.5,3.79,.06,1.42],[.5,3.79,.06,1.42],[0,3.13,1.04,.07],[0,4.46,1.04,.07]])asta('est',w,h,.05,xEst(-.265+dz)+.05,y,-.265+dz,-Math.atan2(5,1.65));
  pannello('nord',ombra,1.0,2.21,-3.52,1.105,2.56,Math.PI);pannello('nord',ombra,1.25,2.21,3.1,1.105,2.56,Math.PI);pannello('ovest',ombra,1.14,1.91,-6.09,.955,-.79,Math.PI/2);
  pannello('sud',vetro,1.21,2.15,-3.27,1.075,-2.53,0);for(const x of [-3.84,-3.27,-2.7])asta('sud',.07,2.15,.06,x,1.075,-2.5);asta('sud',1.21,.07,.06,-3.27,2.115,-2.5);
  /* binario elettrificato con i faretti */
  const Y=3.65,Z=2,X0=-5.7,X1=4.4,bn=mat(0xf0efeb),L=[];const bar=(a,b)=>L.push(geoTubo(a,b,.02));bar([X0,Y,-Z],[X1,Y,-Z]);bar([X0,Y,Z],[X1+.8,Y,Z]);bar([X0,Y,-Z],[X0,Y,Z]);bar([X1,Y,-Z],[X1+.8,Y,Z]);
  for(let x=X0+.6;x<X1;x+=2.4)for(const z of [-Z,Z])L.push(geoTubo([x,Y,z],[x,yVolta(z),z],.004));
  const luce=new THREE.MeshBasicMaterial({color:0xfff0cc});for(const [x,z] of [[-3.5,-Z],[-.5,-Z],[2,-Z],[-3.5,Z],[-.5,Z],[2,Z],[4.6,-1.2],[4.75,.9]]){const b=new THREE.CylinderGeometry(.055,.045,.15,18);b.translate(x,Y-.13,z);L.push(b);const c=new THREE.Mesh(new THREE.CircleGeometry(.045,18),luce);c.rotation.x=Math.PI/2;c.position.set(x,Y-.21,z);LATI.volta.add(c)}
  LATI.volta.add(new THREE.Mesh(mergeGeometries(L),bn));
}

/* pavimento: piastrelle da 42 cm, diritte dall'ingresso fino a x = −2,36, in diagonale oltre (come nella mappa) */
function pavimento(){
  const cx=document.createElement('canvas');cx.width=cx.height=1024;const g=cx.getContext('2d'),t=new THREE.CanvasTexture(cx);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.repeat.set(1/1.68,1/1.68);
  const img=new Image();img.onload=()=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.save();g.translate(i*256+128,j*256+128);g.rotate(((i*3+j*5)%4)*Math.PI/2);g.drawImage(img,(i*61+j*97)%200,(i*113+j*37)%200,300,300,-128,-128,256,256);g.restore();
      g.fillStyle=`rgba(${(i*7+j*3)%2?'255,240,220':'120,95,70'},${.03+.05*((i*5+j*11)%3)})`;g.fillRect(i*256,j*256,256,256)}
    g.strokeStyle='#e2d6c0';g.lineWidth=5;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*256,0);g.lineTo(i*256,1024);g.moveTo(0,i*256);g.lineTo(1024,i*256);g.stroke()}t.needsUpdate=true;sporca()};img.src=T+'lab_piastrella.webp';
  const m=mat(0xffffff,{map:t,roughness:.42});
  const pezzo=(P,diag)=>{const sh=new THREE.Shape(P.map(([x,z])=>new THREE.Vector2(x,-z))),q=new THREE.ShapeGeometry(sh);q.rotateX(-Math.PI/2);const p=q.attributes.position,uv=q.attributes.uv;
    for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);uv.setXY(i,diag?(x+z)*Math.SQRT1_2:x,diag?(x-z)*Math.SQRT1_2:z)}const me=new THREE.Mesh(q,m);me.receiveShadow=true;S.add(me)};
  pezzo([[-6.05,-2.55],[-2.36,-2.55],[-2.36,2.55],[-6.05,2.55]],false);pezzo([[-2.36,-2.55],[4.4,-2.55],[6.08,2.55],[-2.36,2.55]],true);
  /* il corridoio, segnato a terra */
  const [a,b]=SALA.corridoio,seg=mat(0xe2703a,{transparent:true,opacity:.85,polygonOffset:true,polygonOffsetFactor:-2}),L=[];
  for(let x=-2.5;x<3.7;x+=.4){const q=new THREE.PlaneGeometry(.2,.025);q.rotateX(-Math.PI/2);q.translate(x+.1,.004,b-.02);L.push(q)}S.add(new THREE.Mesh(mergeGeometries(L),seg));
}

/* luci di sala calde e un faro sulla pedana */
S.add(new THREE.HemisphereLight(0xffeedd,0x8a705a,1.5));
{const d=new THREE.DirectionalLight(0xffe2ba,1.5);d.position.set(3,11,-3.5);d.target.position.set(-.2,0,0);d.castShadow=true;d.shadow.mapSize.set(2048,2048);Object.assign(d.shadow.camera,{left:-7,right:7,top:4.5,bottom:-4.5,near:1,far:20});d.shadow.bias=-.0004;d.shadow.normalBias=.02;d.shadow.radius=4;S.add(d,d.target);
  const f=new THREE.SpotLight(0xffd9a0,90,9,.36,.55,2);f.position.set(1.4,3.6,-.4);f.target.position.set(4.45,.55,.62);S.add(f,f.target)}

/* ---------- sedie: tre mesh in copie multiple (telaio, seduta con il colore del posto, sigla) ---------- */
const SEDIE=gruppo();let POSTI=[],scelto=null,sedute=null;
const PELLE=new THREE.Color(0xf3f0ea),SCELTO=new THREE.Color(0xff5a1f);
/* modello di kreems (Sketchfab, CC BY 4.0), senza texture e portato alle misure della sedia: già girato verso la pedana (+x) */
const geoSedia=q=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(q.p,v=>v/1e4),3));g.setAttribute('normal',new THREE.BufferAttribute(Float32Array.from(q.n,v=>v/100),3));g.setIndex(q.i);return g};
let geoTelaio,geoSeduta;
const geoTocco=new THREE.BoxGeometry(.55,.82,1).translate(0,.425,0);
/* le sigle: un foglio unico con tutti i posti, letto con la pedana in alto */
function sigle(P){const n=8,r=Math.ceil(P.length/n),c=document.createElement('canvas'),q=128;c.width=n*q;c.height=r*q;const g=c.getContext('2d');g.textAlign='center';g.textBaseline='middle';g.fillStyle='#2a1509';g.font='700 62px "Familjen Grotesk",Inter,system-ui,sans-serif';
  const L=P.map((p,i)=>{const u=i%n,v=i/n|0;g.fillText(p.id,(u+.5)*q,(v+.54)*q);const a=new THREE.PlaneGeometry(.32,.32),uv=a.attributes.uv;for(let k=0;k<4;k++)uv.setXY(k,(u+uv.getX(k))/n,1-(v+1-uv.getY(k))/r);
    /* piano steso: il lato alto del testo verso +x (la pedana), la lettura verso +z */
    a.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0,0,1),new THREE.Vector3(1,0,0),new THREE.Vector3(0,1,0)).setPosition(p.x+.06,.497,p.z));return a});
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return new THREE.Mesh(mergeGeometries(L),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}))}
const mTelaio=mat(0x3b3a39,{metalness:.1,roughness:.42}),mSeduta=mat(0xffffff,{roughness:.38}),mTocco=new THREE.MeshBasicMaterial({visible:false});let tocco=null;
const misure={posto:.55,passo:.8};
function prepara(){
  SEDIE.children.forEach(o=>{if(o.isInstancedMesh)o.dispose();else{o.geometry.dispose();o.material.map.dispose();o.material.dispose()}});SEDIE.clear();
  const file=disponi(misure);POSTI=file.flat();scelto=null;$('posto').hidden=true;
  const m4=new THREE.Matrix4(),copie=(g,m,sz)=>{const o=new THREE.InstancedMesh(g,m,POSTI.length);POSTI.forEach((p,i)=>o.setMatrixAt(i,m4.makeScale(1,1,sz).setPosition(p.x,0,p.z)));o.computeBoundingSphere();SEDIE.add(o);return o};
  const tl=copie(geoTelaio,mTelaio,1);sedute=copie(geoSeduta,mSeduta,1);tocco=copie(geoTocco,mTocco,misure.posto);[tl,sedute].forEach(o=>{o.castShadow=o.receiveShadow=true});
  POSTI.forEach((p,i)=>sedute.setColorAt(i,PELLE));SEDIE.add(sigle(POSTI));
  $('n').textContent=POSTI.length;$('righe').textContent=`${file.length} file, dalla A davanti alla ${file.at(-1)[0].fila} in fondo`;
  document.querySelectorAll('.scelte button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===misure[b.parentElement.dataset.k]));
  ombre()}
function scegli(p){if(scelto)sedute.setColorAt(POSTI.indexOf(scelto),PELLE);scelto=p;if(p)sedute.setColorAt(POSTI.indexOf(p),SCELTO);sedute.instanceColor.needsUpdate=true;$('posto').hidden=!p;
  if(p){$('sigla').textContent=p.id;$('dove').textContent=`Fila ${p.fila}, posto ${p.numero}`;const d=Math.hypot(p.x-4.2,p.z-.62);$('dist').textContent=`a ${d.toFixed(1).replace('.',',')} m dal microfono`}sporca()}

/* ---------- viste ---------- */
let volo=null,modo='sala',mossa=false;
const ANG=[];for(const y of [0,2.6])for(const [x,z] of [[-6.05,-2.55],[4.4,-2.55],[6.08,2.55],[-6.05,2.55]])ANG.push(new THREE.Vector3(x,y,z));ANG.push(new THREE.Vector3(5.2,4.77,0));
/* camera lungo una direzione, alla distanza giusta perché la sala stia tutta tra il titolo e i pulsanti */
function inquadra(dir,su,punti){const w=innerWidth,h=innerHeight,sopra=1-2*Math.min(.24,118/h),sotto=-1+2*Math.min(.2,86/h),c=new THREE.PerspectiveCamera(40,w/h,.05,120),t=new THREE.Vector3(0,.4,0),v=new THREE.Vector3();dir=new THREE.Vector3(...dir).normalize();c.up.set(...su);
  let d=5;for(let k=0;k<60;k++){c.position.copy(t).addScaledVector(dir,d);c.lookAt(t);c.updateMatrixWorld();let a=[9,-9,9,-9];for(const p of punti){v.copy(p).project(c);a=[Math.min(a[0],v.x),Math.max(a[1],v.x),Math.min(a[2],v.y),Math.max(a[3],v.y)]}
    const e=Math.max((a[1]-a[0])/1.9,(a[3]-a[2])/(sopra-sotto));d*=1+(e-1)*.6;
    /* ricentra */
    const cx=(a[0]+a[1])/2,cy=(a[2]+a[3])/2-(sopra+sotto)/2,m=c.matrixWorld.elements,s=d*Math.tan(Math.PI/9);t.addScaledVector(new THREE.Vector3(m[0],m[1],m[2]),cx*s*c.aspect*.7).addScaledVector(new THREE.Vector3(m[4],m[5],m[6]),cy*s*.7)}
  c.position.copy(t).addScaledVector(dir,d);return{p:c.position.clone(),t,fov:40}}
const MIC=new THREE.Vector3(4.2,1.35,.62),largo=()=>innerWidth>innerHeight;
const interna=(p,t,fov)=>{p=new THREE.Vector3(...p);t=t.clone?t:new THREE.Vector3(...t);/* il perno appena davanti agli occhi: trascinando ci si guarda attorno */
  return{p,t:p.clone().addScaledVector(t.clone().sub(p).normalize(),.3),fov:largo()?fov*.8:fov}};
const VISTE={sala:()=>inquadra(largo()?[-.55,.85,-.95]:[-1,1.05,-.42],[0,1,0],ANG),
  alto:()=>largo()?inquadra([0,1,.0001],[0,0,-1],ANG.slice(0,8)):inquadra([-.0001,1,0],[1,0,0],ANG.slice(0,8)),
  ingresso:()=>interna([-5.55,1.65,-1.25],[2.5,1.1,.25],74),palco:()=>interna([4.72,1.82,.62],[-2,.75,0],74),posto:()=>interna([scelto.x-.02,1.18,scelto.z],MIC,66)};
function vista(n,subito){if(n==='posto'&&!scelto)return;modo=n;mossa=false;const v=VISTE[n]();document.querySelectorAll('[data-vista]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.vista===n));
  $('misure').hidden=true;$('apri').setAttribute('aria-expanded',false);ctl.enablePan=ctl.enableZoom=n==='sala'||n==='alto';ctl.maxPolarAngle=ctl.enableZoom?Math.PI*.495:Math.PI*.8;
  if(subito||matchMedia('(prefers-reduced-motion:reduce)').matches){volo=null;cam.position.copy(v.p);ctl.target.copy(v.t);cam.fov=v.fov;cam.updateProjectionMatrix();ctl.update();sporca();return}
  volo={da:{p:cam.position.clone(),t:ctl.target.clone(),fov:cam.fov},a:v,t0:performance.now()};ctl.enabled=false;sporca()}
ctl.addEventListener('start',()=>{mossa=true});

function fotogramma(t){requestAnimationFrame(fotogramma);
  if(volo){const k=Math.min(1,(t-volo.t0)/900),e=k*k*(3-2*k);cam.position.lerpVectors(volo.da.p,volo.a.p,e);ctl.target.lerpVectors(volo.da.t,volo.a.t,e);cam.fov=volo.da.fov+(volo.a.fov-volo.da.fov)*e;cam.updateProjectionMatrix();cam.lookAt(ctl.target);sporco=true;if(k>=1){volo=null;ctl.enabled=true}}
  else ctl.update();
  if(!sporco)return;sporco=false;
  /* spaccato: spariscono i muri tra la camera e la sala, e la volta quando si guarda da sopra */
  const c=cam.position;LATI.ovest.visible=c.x>-6;LATI.sud.visible=c.z>-2.5;LATI.nord.visible=c.z<2.5;LATI.est.visible=c.x<xEst(c.z);LATI.volta.visible=c.y<yVolta(c.z)&&LATI.ovest.visible&&LATI.sud.visible&&LATI.nord.visible&&LATI.est.visible;
  R.render(S,cam)}
function misuraFinestra(){R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();if(!mossa)vista(modo,true);sporca()}
addEventListener('resize',misuraFinestra);

/* tocco su una sedia: dito alzato quasi dove si era appoggiato */
const raggio=new THREE.Raycaster(),pt=new THREE.Vector2();let giu=null,dita=0;
cv.addEventListener('pointerdown',e=>{giu=++dita===1?[e.clientX,e.clientY]:null});
for(const k of ['pointerup','pointercancel'])cv.addEventListener(k,e=>{dita=Math.max(0,dita-1);if(k==='pointercancel'||!giu||Math.hypot(e.clientX-giu[0],e.clientY-giu[1])>8)return;
  pt.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);raggio.setFromCamera(pt,cam);const h=raggio.intersectObject(tocco)[0];scegli(h&&POSTI[h.instanceId]!==scelto?POSTI[h.instanceId]:null)});
document.querySelectorAll('[data-vista]').forEach(b=>b.onclick=()=>vista(b.dataset.vista));
$('siedi').onclick=()=>vista('posto');
$('apri').onclick=()=>{const m=$('misure');m.hidden=!m.hidden;$('apri').setAttribute('aria-expanded',!m.hidden)};
document.querySelectorAll('.scelte button').forEach(b=>b.onclick=()=>{misure[b.parentElement.dataset.k]=+b.dataset.v;prepara();if(modo==='posto')vista('sala')});

/* ---------- avvio ---------- */
try{
  const leggi=f=>fetch(f).then(r=>{if(!r.ok)throw Error(f+' '+r.status);return r.json()}),[scan,sedia]=await Promise.all([leggi('../lab.json'),leggi('sedia.json')]);
  geoTelaio=geoSedia(sedia.struttura);geoSeduta=geoSedia(sedia.cuscini);
  await Promise.race([document.fonts?.load('700 62px "Familjen Grotesk"'),new Promise(r=>setTimeout(r,1500))]).catch(()=>{});
  muri(scan);pavimento();arreda();prepara();misuraFinestra();vista('sala',true);requestAnimationFrame(fotogramma);$('attesa').remove();
  window.serata={vista,scegli:id=>scegli(POSTI.find(p=>p.id===id)||null),get posti(){return POSTI},disponi,cam,ctl,THREE};window.pronto=true;
}catch(e){console.error(e);$('attesa').innerHTML='La sala non si è caricata.<br><br><button onclick="location.reload()">Riprova</button>'}
