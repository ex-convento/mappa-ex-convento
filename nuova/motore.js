/* ===== MOTORE della MAPPA NUOVA (nuova/index.html): la mappa unica dell'Ex Convento verso lo stile realistico (PERCORSO.md giro 33).
   È il motore di index.html portato su three.js 0.187 con il renderer WebGPU (ripiega da solo su WebGL2) e la luce della prova:
   sole fisso con ombre, cielo azzurro, luce diffusa, post-produzione (GTAO, bloom, grading, FXAA).
   Le stanze disegnate sono gli stessi file della mappa (../stanze/<id>.js) con gli stessi testi
   (../contenuti/<id>.json): cambiano solo i materiali, da "fumetto" a fisici. Le stanze realistiche (tutte e quattro; il Laboratorio dal giro 111, solo materiali e luce) sono moduli
   in prova/stanze/ e ricevono gli attrezzi di prova/attrezzi.js; della stanza disegnata usano solo la descrizione per la mappa
   (posizione, porte, viste, riquadro "dentro"). */
import * as T from 'three/webgpu';
import {mrt,normalView,vec4,uniform,lights} from 'three/tsl';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const V=new URL(import.meta.url).searchParams.get('v')||'dev';
/* attrezzi delle stanze realistiche e parti comuni del motore (renderer, luce, sole, post-produzione, spaccato, scan, caricamenti) */
const AT=await import('../prova/attrezzi.js?v='+V);
const {NASCOSTO}=AT;
const Q=new URLSearchParams(location.search);
/* un gioco che usa la mappa (es. gatta/, giro 100): la pagina mette window.GIOCO prima di caricare il motore. Il motore costruisce
   le stesse stanze, ma niente OrbitControls, clic sugli oggetti, limiti della vista, sfumature e spaccato: camera e muri li guida il gioco.
   GIOCO.avvia(api) prima della preparazione dei programmi, GIOCO.passo(t) a ogni fotogramma, GIOCO.fov(w,h) per l'apertura della camera */
const GIOCO=window.GIOCO||null,{SNELLA}=AT;
/* mappa leggera (giro 201, nuova/cotta.js): le stesse stanze con luce, ombre e materiali già calcolati e dipinti sui pezzi (cotta/, fatta da tools/cottura). Si gira e si tocca come sempre;
   al computer resta solo da disegnare i pezzi con la loro immagine */
const COTTA=!GIOCO&&typeof LEGGERA!=='undefined'&&LEGGERA?await import('./cotta.js?v='+V):null;
/* l'interfaccia (giro 168) sta in nuova/pannello.js: la pagina la mette in window.UI prima di caricare il motore, che le dice cosa succede (stanza, scelta, vista, luce).
   Il motore dà in cambio window.MAPPA, i comandi. Senza UI (il gioco) la mappa funziona lo stesso */
const UI=window.UI||null;
/* i file delle stanze disegnate sono script classici scritti per three.js 0.147: usano THREE come variabile globale
   e t.encoding = THREE.sRGBEncoding per le texture a colori (oggi colorSpace) */
const THREE={...T,sRGBEncoding:3001};window.THREE=THREE;
Object.defineProperty(T.Texture.prototype,'encoding',{configurable:true,get(){return this.colorSpace===T.SRGBColorSpace?3001:3000},set(v){if(v===3001)this.colorSpace=T.SRGBColorSpace}});
/* stanze già rifatte nello stile realistico: id → modulo (la descrizione per la mappa resta in ../stanze/<id>.js) */
const REALISTICHE={patio:'../prova/stanze/patio.js','zona-forni':'../prova/stanze/forni.js',esterno:'../prova/stanze/esterno.js',
  /* geometria e oggetti restano quelli disegnati, il modulo cambia materiali e luce (giro 111) */
  laboratorio:'../prova/stanze/laboratorio.js',deposito:'../prova/stanze/deposito.js',studio:'../prova/stanze/studio.js',giardino:'../prova/stanze/giardino.js',
  chiostro:'../prova/stanze/chiostro.js'};
/* ===== MOTORE della mappa: rendering, stile, interazione, schede.
   Ogni stanza è descritta in stanze/<id>.js (geometria, oggetti, etichette); i suoi TESTI in contenuti/<id>.json.
   Per aggiungere una stanza: aggiungi il suo id ad AMBIENTI (vedi docs/NUOVA-STANZA.md).
   Tutte le stanze stanno nella stessa scena (mappa unica): ognuna in un suo gruppo, spostato e ruotato rispetto al
   Laboratorio, che fa da riferimento (def.posizione). La stanza "attiva" è quella di cui si vedono testi, zone ed etichette. ===== */
/* una pagina che usa il motore può chiedere solo alcune stanze (GIOCO.ambienti), e con aTappe averne subito una e le altre dopo, una alla volta (esplosa/, giro 197) */
const AMBIENTI=GIOCO?.ambienti||['laboratorio','patio','zona-forni','deposito','studio','giardino','chiostro','esterno'];
/* senza ?stanza la mappa parte da fuori, dalla facciata (giro 84) */
let ID=(q=>AMBIENTI.includes(q)?q:'esterno')(Q.get('stanza'));
const CONTENUTI=id=>`../contenuti/${id}.json`;
const DEF={},AMB={};let cur=null;   /* descrizioni registrate, stato di ogni stanza, stanza attiva */
let room=null,CT=null,ZONES=[],ZBY={};
function usa(a){cur=a;room=a.def;CT=a.CT;ZONES=a.ZONES;ZBY=a.ZBY}
const zoneData=n=>ZBY[n]||(ZBY[n]={n,name:'Zona '+n,desc:'',fare:'',tag:(room.etichette||{})[n]||[],objs:[],slots:false});
function applyContent(c){CT=Object.assign(CT,c||{});
  ZONES=(CT.zone||[]).map(z=>{const n=String(z.numero),o=zoneData(n);Object.assign(o,{name:z.nome||('Zona '+n),desc:z.descrizione||'',fare:z.cosaSiFaQui||'',forno:z.forno||''});return o});
  if(!ZONES.length)ZONES=Object.keys(room.etichette||{}).map(zoneData);cur.ZONES=ZONES;}
const el=(k,f)=>((CT.elementi||{})[k]||{})[f]||'';


const $=id=>document.getElementById(id);
const nomeDa=(id,st)=>(st&&st.nome)||id[0].toUpperCase()+id.slice(1);
function renderTexts(){cv.setAttribute('aria-label','Modello 3D: '+nomeDa(cur.id,CT.stanza));UI?.stanza(cur.id)}

const cv=$('c'),stage=$('stage');
const tagBox=$('tags'),TAGS=[];
/* mappa pulita (giro 98): per ora niente etichette sopra la mappa (porte, numeri delle zone, ripiani) né piastre delle porte; ?etichette=1 le rimette */
const ETICHETTE=Q.get('etichette')==='1';tagBox.hidden=!ETICHETTE;
/* etichetta sopra la mappa; p in coordinate della stanza che si sta costruendo */
function tag(txt,p,cls,on,zona){const t=document.createElement(on?'button':'div');t.className='tag'+(cls?' '+cls:'');t.textContent=txt;if(on){t.type='button';t.onclick=on}tagBox.appendChild(t);
  const v=new THREE.Vector3(...p);cur.grp.updateWorldMatrix(true,false);cur.grp.localToWorld(v);TAGS.push({el:t,v,cls:cls||'',zona,amb:cur.id})}
/* versione snella (nuova/index.html, giro 199): qualità del telefono anche sul computer, stanze costruite quando servono */
const telefono=matchMedia('(pointer:coarse)').matches||innerWidth<700||SNELLA;
const {R,pixel}=await AT.creaRenderer({Q,telefono,canvas:cv,esposizione:1,liscia:!!COTTA&&!COTTA.SENZA_SCHEDA,webgl:!!COTTA});if(COTTA){R.toneMapping=T.NoToneMapping;R.outputColorSpace=T.LinearSRGBColorSpace;/* le immagini sono già i colori dello schermo: niente passaggio in più a fine disegno */R.shadowMap.enabled=false}
const S=new THREE.Scene();
const NEAR=+(Q.get('near')||.05),cam=new THREE.PerspectiveCamera(42,1,NEAR,1400);
const ctl=new OrbitControls(cam,cv);
ctl.enabled=!GIOCO;ctl.enableDamping=true;ctl.maxPolarAngle=Math.PI*0.49;ctl.minDistance=1.2;ctl.maxDistance=85;ctl.screenSpacePanning=false;   /* due dita: la vista scorre sul pavimento, non in su e in giù (giro 110) */
let sporco=true;const sporca=()=>{sporco=true};ctl.addEventListener('change',sporca);ctl.addEventListener('end',()=>setTimeout(()=>inquadraOmbre(),300));
/* cielo azzurro uniforme attorno a tutto il convento */
const CM=[-4,0,-11];   /* centro della mappa (coordinate del Laboratorio) */
const CIELO=AT.cieloAzzurro(S,{Q,raggio:640,centro:CM});
/* terreno lontano, attorno al convento: riceve le ombre degli edifici. Sta 75 cm sotto i pavimenti: davanti alla gradinata del sagrato
   il terreno è più basso (giro 116); quello vicino, con le sue pendenze, è in prova/stanze/esterno.js */
const TERRA=new THREE.Mesh(new THREE.CircleGeometry(630,64),new THREE.MeshStandardMaterial({color:0xb9b2a6,roughness:1}));TERRA.rotation.x=-Math.PI/2;TERRA.position.set(CM[0],-.75,CM[2]);TERRA.receiveShadow=true;S.add(TERRA);
/* luce diffusa: riflessi d'ambiente tenui, cielo sopra, rimbalzo caldo da sotto */
const EMISFERO=AT.luceDiffusa(S,R,{Q,ambiente:.25,emisfero:.5});
/* sole fisso, caldo, come quello del patio (−60°/52°, giro 50: l'ombra taglia in diagonale il patio). La mappa delle ombre si ridisegna solo
   quando cambia l'ora, arriva un modello o si passa dalla vista da lontano a quella da vicino. ?sole=az,alt per provarne un altro */
const SOLE=AT.creaSole({S,Q,telefono,colore:0xffd2a0,intensita:3.2,az:-60,alt:52}),sun=SOLE.luce,dirSole=SOLE.dir;
const LUCI=new THREE.Group();S.add(LUCI);LUCI.add(...AT.riservaLuci({portone:true,arco:true,patio:Q.get('fo')!=='0',riflesso:false,palo:false},telefono));   /* le luci di tutte le stanze, sempre visibile: vedi l'apertura a tappe in fondo */
const ombre=()=>{sun.shadow.needsUpdate=true;sporco=true};
/* la mappa delle ombre copre un riquadro fisso (x min, x max, z min, z max, altezza), visto dal sole: da vicino gli edifici, da lontano anche
   i dintorni. Mai solo ciò che sta attorno al punto guardato: fuori dalla mappa delle ombre tutto risulta al sole, e guardando lontano da vicino
   il patio e l'arco si accendevano (giro 110) */
/* il terzo riquadro è per Laboratorio e Deposito (giro 113): stessa misura del primo, spostato in fondo; senza, il sole entrava nel Deposito dal tetto */
/* il quarto, da molto lontano, prende anche tutti gli Istituti (giro 117) */
let DRONE=null,ANTE=null,ultimoVolo=0,SCALA=null;   /* volo da drone: vedi più sotto. Qui perché le ombre e le misure si preparano prima */
const RIQUADRI=[[-13,6,-30,4,14],[-22,12,-40,12,14],[-13,9,-20,12,14],[-41,14,-40,18,16],[-19,14,-31,19,16]],mSole=new THREE.Matrix4(),vSole=new THREE.Vector3();let riquadro=-1;
function inquadraOmbre(forza,quale){if(DRONE&&!DRONE.attesa&&quale==null)return;const d=cam.position.distanceTo(ctl.target),q=quale??(d>(riquadro===3?44:48)?3:d>(riquadro===1?18:21)?1:ctl.target.z>(riquadro===2?-3.6:-3)?2:0);   /* il quinto, per il volo, prende tutto in una volta: niente ombre da rifare per strada */
  if(!forza&&q===riquadro)return;riquadro=q;
  const [x0,x1,z0,z1,h]=RIQUADRI[q],c=new THREE.Vector3((x0+x1)/2,0,(z0+z1)/2),mn=new THREE.Vector3(1e9,1e9,1e9),mx=mn.clone().negate();
  mSole.lookAt(dirSole,vSole.set(0,0,0),sun.up).transpose();
  for(const x of [x0,x1])for(const y of [0,h])for(const z of [z0,z1]){vSole.set(x-c.x,y,z-c.z).applyMatrix4(mSole);mn.min(vSole);mx.max(vSole)}
  sun.target.position.copy(c);sun.position.copy(c).addScaledVector(dirSole,60);
  Object.assign(sun.shadow.camera,{left:mn.x,right:mx.x,bottom:mn.y,top:mx.y});sun.shadow.camera.updateProjectionMatrix();ombre()}
Object.assign(sun.shadow.camera,{near:1,far:120});
SOLE.cambia=()=>inquadraOmbre(true);SOLE.punta(...SOLE.iniziale);

/* ---------- materiali disegnati (canvas), riferimento: foto e video ---------- */
function rnd(seed){let x=seed;return()=>((x=Math.imul(x^x>>>15,0x2c1b3c6d)+0x6d2b79f5|0)>>>0)/4294967296}
function canvasTex(size,draw,rep){const c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=4;t.repeat.set(rep,rep);return t}
function mottle(g,n,r,cols,a,seed){const q=rnd(seed),s=g.canvas.width;for(let i=0;i<n;i++){g.globalAlpha=a*q();g.fillStyle=cols[i%cols.length];g.beginPath();g.arc(q()*s,q()*s,r*(.4+q()),0,7);g.fill()}g.globalAlpha=1}
const stroke=(g,pts,col,w)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()};
/* venature ramificate e sottili, come nei riferimenti del marmo */
function veins(g,s,seed,col,n,wid){const q=rnd(seed);
  const walk=(x,y,a,len,w,d)=>{g.strokeStyle=col;g.lineCap='round';g.lineJoin='round';
    for(let i=0;i<len;i++){const nx=x+Math.cos(a)*7,ny=y+Math.sin(a)*7;g.lineWidth=w*(.5+q());const ex=Math.floor(nx/s)*s,ey=Math.floor(ny/s)*s;g.beginPath();g.moveTo(x-ex,y-ey);g.lineTo(nx-ex,ny-ey);g.stroke();
      x=nx;y=ny;a+=(q()-.5)*1.1;if(d<3&&q()<.07)walk(x,y,a+(q()-.5)*2.4,len*.4|0,w*.7,d+1)}};
  for(let i=0;i<n;i++)walk(q()*s,q()*s,q()*6.28,40+q()*50|0,wid,0)}
function clouds(g,s,seed,cols,n,r,a){const q=rnd(seed);for(let i=0;i<n;i++){const x0=q()*s,y0=q()*s,rr=r*(.5+q()),c=cols[i%cols.length];
  for(const ox of[-s,0,s])for(const oy of[-s,0,s]){const x=x0+ox,y=y0+oy;if(x+rr<0||y+rr<0||x-rr>s||y-rr>s)continue;
    const gr=g.createRadialGradient(x,y,0,x,y,rr);gr.addColorStop(0,`rgba(${c},${a})`);gr.addColorStop(1,`rgba(${c},0)`);g.fillStyle=gr;g.fillRect(x-rr,y-rr,rr*2,rr*2)}}}
/* si disegnano la prima volta che servono (giro 145): farle tutte all'apertura costava mezzo secondo sul telefono, e quasi nessuna serve più */
const TX=(F=>new Proxy({},{get:(o,k)=>o[k]??=F[k]?.()}))({
  marble:()=>canvasTex(512,(g,s)=>{g.fillStyle='#f6f5f2';g.fillRect(0,0,s,s);clouds(g,s,7,['176,178,182','208,209,211'],26,90,.22);
    veins(g,s,17,'rgba(95,98,104,.55)',7,1.1);veins(g,s,27,'rgba(150,152,158,.35)',8,.8)},0.55),
  marbleG:()=>canvasTex(512,(g,s)=>{g.fillStyle='#707274';g.fillRect(0,0,s,s);clouds(g,s,9,['90,92,95','140,142,145'],30,80,.35);
    veins(g,s,19,'rgba(235,236,238,.55)',9,1.2);veins(g,s,29,'rgba(200,202,205,.35)',8,.8)},0.55),
  wwood:()=>canvasTex(256,(g,s)=>{g.fillStyle='#f1ede4';g.fillRect(0,0,s,s);const q=rnd(31);
    for(let i=0;i<8;i++){const y=q()*s,p=[];for(let x=-10;x<=s+10;x+=24)p.push([x,y+Math.sin(x/50+i)*4]);stroke(g,p,'rgba(190,176,150,.35)',1.2+q()*1.2)}},2),
  pine:()=>canvasTex(256,(g,s)=>{g.fillStyle='#ddb072';g.fillRect(0,0,s,s);const q=rnd(11);
    for(let i=0;i<9;i++){const y=q()*s,p=[];for(let x=-10;x<=s+10;x+=24)p.push([x,y+Math.sin(x/50+i)*4]);stroke(g,p,'rgba(160,104,52,.45)',1.4+q()*1.5)}},2),
  tiles:()=>canvasTex(512,(g,s)=>{g.fillStyle='#eadcc0';g.fillRect(0,0,s,s);const q=rnd(5);
    for(let i=0;i<2;i++)for(let j=0;j<2;j++){g.fillStyle=`rgba(255,250,238,${.15+q()*.25})`;g.fillRect(i*s/2+6,j*s/2+6,s/2-12,s/2-12)}
    g.strokeStyle='#cdb994';g.lineWidth=5;[0,s/2,s].forEach(v=>{stroke(g,[[v,0],[v,s]],'#cfbc98',5);stroke(g,[[0,v],[s,v]],'#cfbc98',5)})},1/0.84),
  plaster:()=>canvasTex(1024,(g,s)=>{g.fillStyle='#efece6';g.fillRect(0,0,s,s);clouds(g,s,41,['224,219,210','252,251,248'],70,150,.4);
    clouds(g,s,43,['204,182,140'],4,70,.13);const q=rnd(47);
    for(let i=0;i<2600;i++){const x=q()*s,y=q()*s,r=.5+q()*1.3;g.fillStyle=q()<.5?'rgba(165,158,147,.22)':'rgba(255,255,255,.4)';g.beginPath();g.arc(x,y,r,0,7);g.fill()}},0.2),
  tufo:()=>canvasTex(512,(g,s)=>{g.fillStyle='#d9b57c';g.fillRect(0,0,s,s);const q=rnd(13);
    for(let r=0;r<6;r++){const y=r*s/6;stroke(g,[[0,y],[s,y]],'rgba(170,128,72,.35)',2);for(let c=0;c<3;c++){const x=(c+(r%2)*.5)*s/3;stroke(g,[[x,y],[x,y+s/6]],'rgba(170,128,72,.3)',2)}}
    mottle(g,40,40,['#cfa86c','#e2c08b'],.3,13)},0.5),
  /* pietra leccese (tufo) intonacata di rosa, antica: grana fitta, porosità, corsi di conci appena visibili sotto l'intonaco.
     Una piastrella = 2 × 2 m (8 corsi da 25 cm, conci da 50 cm sfalsati); la usano la facciata del patio e tutto l'esterno */
  rosa:()=>canvasTex(512,(g,s)=>{g.fillStyle='#d99a86';g.fillRect(0,0,s,s);
    clouds(g,s,71,['236,184,166','196,128,108'],14,150,.10);
    const q=rnd(73),c=s/8;
    for(let r=0;r<8;r++){const y=r*c;for(let k=0;k<4;k++){const x=((k+(r%2)*.5)*s/4)%s;
        g.fillStyle=`rgba(${q()<.5?'240,200,180':'170,105,85'},${.03+q()*.05})`;g.fillRect(x,y,s/4,c);if(x+s/4>s)g.fillRect(x-s,y,s/4,c);
        stroke(g,[[x,y],[x,y+c]],'rgba(150,90,72,.24)',1.6)}
      stroke(g,[[0,y],[s,y]],'rgba(150,90,72,.26)',1.8)}
    for(let i=0;i<22000;i++){const x=q()*s,y=q()*s,v=q();g.fillStyle=v<.45?`rgba(120,70,55,${.08+q()*.14})`:v<.9?`rgba(255,235,220,${.08+q()*.16})`:`rgba(90,50,40,${.2+q()*.2})`;
      const r=v<.9?.6+q()*1.1:.8+q()*1.6;g.beginPath();g.arc(x,y,r,0,7);g.fill()}},0.5),
  /* lastre di pietra irregolari (pavimento di zona forni e patio) */
  lastre:()=>canvasTex(512,(g,s)=>{g.fillStyle='#cfc6b6';g.fillRect(0,0,s,s);const q=rnd(61);clouds(g,s,63,['186,176,160','222,214,200'],30,70,.35);
    let y=0;while(y<s){const h=s/5*(.8+q()*.5);let x=-q()*s/3;while(x<s){const w=s/3.2*(.7+q()*.7);stroke(g,[[x,y],[x,y+h]],'rgba(120,108,92,.55)',3);x+=w}stroke(g,[[0,y],[s,y]],'rgba(120,108,92,.55)',3);y+=h}
    mottle(g,300,3,['#a89c8a','#e6dfd2'],.35,67)},0.45)
});
const GM=(()=>{const t=new THREE.DataTexture(new Uint8Array([118,104,96,255,192,184,176,255,255,255,255,255]),3,1,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t})();
/* materiali fisici (nella mappa disegnata erano "a fumetto", con i contorni): stessi colori e texture, rugosità 0,85 se la stanza non la dice */
const std=(o)=>velato(new THREE.MeshStandardNodeMaterial(Object.assign({roughness:.85},o)));
/* un materiale trasparente (muri che si dissolvono) non scrive la sua normale per il GTAO: lascia quella di ciò che sta dietro,
   come fa con la profondità; altrimenti normali e profondità non combaciano e il GTAO riempie il muro di puntini */
/* se la scrive lo dice un numero, non il programma (OPACO in prova/attrezzi.js, giro 153): così un materiale pieno e lo stesso materiale che sfuma sono un programma solo */
function velato(m){if(m.transparent&&m.isNodeMaterial){m.userData.velato=true;m.needsUpdate=true;
  /* dei materiali trasparenti a due facce three.js disegna prima il retro e poi il davanti: due programmi e due disegni per ogni muro. Uno basta (giro 111) */
  m.forceSinglePass=true}return m}
const MK={
  wall:()=>std({map:TX.plaster,roughness:.95,side:THREE.DoubleSide,transparent:true}),
  vault:()=>std({map:TX.tufo,roughness:.95,side:THREE.DoubleSide,transparent:true}),
  floor:()=>std({map:TX.tiles,roughness:.55}),
  marble:()=>std({map:TX.marble}),
  marbleG:()=>std({map:TX.marbleG}),
  wwood:()=>std({map:TX.wwood}),
  pine:()=>std({map:TX.pine,roughness:.75}),
  white:()=>std({color:0xf4f2ec,roughness:.5}),
  plaster:()=>std({color:0xf3f0e8,roughness:.9}),
  metal:()=>std({color:0xb4b8bc,metalness:.55,roughness:.45}),
  steel:()=>std({color:0xc9cdd0,metalness:.7,roughness:.35}),
  grey:()=>std({color:0x8d9196,metalness:.3,roughness:.5}),
  dark:()=>std({color:0x5f6266,roughness:.6}),
  black:()=>std({color:0x26272a,roughness:.6}),
  blue:()=>std({color:0x2d55d6,roughness:.45}),
  lightblue:()=>std({color:0x7fb7d6,roughness:.4}),
  green:()=>std({color:0x4f8f62,roughness:.5}),
  wheel:()=>std({color:0x3e6d66,roughness:.4,metalness:.3}),
  orange:()=>std({color:0xf08a1c,roughness:.5}),
  yellow:()=>std({color:0xe9b81e,roughness:.5}),
  sponge:()=>std({color:0xf0d43c,roughness:.95}),
  bag:()=>std({color:0xe9e1cc,roughness:.95}),
  card:()=>std({color:0xb98d5c,roughness:.9}),
  ply:()=>std({color:0xe6d3a3,roughness:.8}),
  cream:()=>std({color:0xebe2c6}),
  plyb:()=>std({color:0xb98b5f}),
  dblue:()=>std({color:0x2449b8}),
  grille:()=>std({color:0x3a3b3e}),
  can:()=>std({color:0xb9b2a4,metalness:.6,roughness:.4}),
  chrome:()=>std({color:0xcfd3d6,metalness:.8,roughness:.3}),
  drawer:()=>std({color:0xdfe7ec,roughness:.3,transparent:true,opacity:.75}),
  clear:()=>std({color:0xe8eef2,roughness:.2,transparent:true,opacity:.45}),
  glass:()=>std({color:0x4d6d86,roughness:.2,emissive:0x2a4560,side:THREE.DoubleSide}),
  frame:()=>std({color:0x5b3a26}),
  rail:()=>std({color:0xf4f4f2,roughness:.4}),
  lastre:()=>std({map:TX.lastre}),
  muroTufo:()=>std({map:TX.tufo,side:THREE.DoubleSide,transparent:true}),
  muroGiallo:()=>std({map:TX.plaster,color:0xf2d9a2,side:THREE.DoubleSide,transparent:true}),
  muroRosa:()=>std({map:TX.rosa,side:THREE.DoubleSide,transparent:true}),
  wood:()=>std({color:0x5b3a26}),
  grigio:()=>std({color:0x9a9c9e,roughness:.7}),
  arancio:()=>std({color:0xe0782e,roughness:.5}),
  intonacoChiaro:()=>std({map:TX.plaster,color:0xf6f1e8,roughness:.95,side:THREE.DoubleSide,transparent:true}),
  jar:(c)=>std({color:c,roughness:.5})
};
/* il nome del materiale serve ai moduli realistici che lo rivestono (prova/stanze/laboratorio.js) */
const mk=(k,c)=>{const m=MK[k](c);m.name=k;return m};

/* primitive con base appoggiata a y0 */
function B(p,w,h,d,k,x,y0,z){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),typeof k==='string'?mk(k):k);o.position.set(x,y0+h/2,z);o.castShadow=o.receiveShadow=true;p.add(o);return o}
function C(p,r,h,k,x,y0,z,seg=18,rb){const o=new THREE.Mesh(new THREE.CylinderGeometry(r,rb??r,h,seg),typeof k==='string'?mk(k):k);o.position.set(x,y0+h/2,z);o.castShadow=o.receiveShadow=true;p.add(o);return o}
function zone(n){const g=new THREE.Group();g.userData.zone=n;cur.grp.add(g);zoneData(n).objs.push(g);return g}

/* geometria a facce separate, UV proiettate in metri, gruppi per materiale */
function build(pos,idx,classify,floorDiag){
  const out=[],P=new THREE.Vector3(),Q=new THREE.Vector3(),T=new THREE.Vector3(),n=new THREE.Vector3();
  for(let f=0;f<idx.length;f+=3){
    const a=idx[f]*3,b=idx[f+1]*3,c=idx[f+2]*3;P.set(pos[a],pos[a+1],pos[a+2]);Q.set(pos[b],pos[b+1],pos[b+2]);T.set(pos[c],pos[c+1],pos[c+2]);
    n.subVectors(Q,P).cross(T.clone().sub(P)).normalize();const cy=(P.y+Q.y+T.y)/3;
    const g=classify(n,cy);(out[g]=out[g]||[]).push([P.clone(),Q.clone(),T.clone(),n.clone()]);
  }
  const p=[],uv=[],nm=[],geo=new THREE.BufferGeometry();let start=0;
  const proj=(v,n)=>{const ax=Math.abs(n.x),ay=Math.abs(n.y),az=Math.abs(n.z);
    if(ay>=ax&&ay>=az)return floorDiag?[(v.x+v.z)*.7071,(v.x-v.z)*.7071]:[v.x,v.z];
    return ax>az?[v.z,v.y]:[v.x,v.y]};
  out.forEach((tris,gi)=>{if(!tris)return;tris.forEach(([A,B,C,N])=>{[A,B,C].forEach(v=>{p.push(v.x,v.y,v.z);nm.push(N.x,N.y,N.z);uv.push(...proj(v,N))})});
    geo.addGroup(start,tris.length*3,gi);start+=tris.length*3});
  geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(nm,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  return geo;
}

const pick=[];
const top=(n,y)=>(Math.abs(n.y)>.7&&y>.6)?0:1;
const PLAN={
  wall:{mats:['wall'],cls:()=>0},
  floor:{mats:['floor'],cls:()=>0,diag:true},
  window:{mats:['glass'],cls:()=>0},
  table:{mats:['marble','pine'],cls:top},
  chair:{mats:['yellow','chrome'],cls:(n,y)=>y>.35?0:1}
};
function addPart(pt){const sc=room.scan||{},SCANZ=sc.zone||{};
  if((sc.sostituiti||[]).includes(pt.id)||pt.k==='window'||pt.k==='chair')return;
  const pl=PLAN[pt.k];if(!pl)return;   /* porte, aperture, elettrodomestici: disegnati a mano nel file della stanza */
  const g=build(pt.p,pt.i,pl.cls,pl.diag);
  const mats=((sc.materiali||{})[pt.id]||pl.mats).map(k=>mk(k));
  const me=new THREE.Mesh(g,mats);me.userData=pt;
  me.castShadow=!['floor','window'].includes(pt.k);   /* muri e volte fanno ombra: l'edificio è uno solo (giro 88) */me.receiveShadow=pt.k!=='window';
  const sp=(sc.sposta||{})[pt.id];if(sp)me.position.set(...sp);
  cur.grp.add(me);
  if(pt.k==='window')addWindowFrame(pt);
  if(pt.k==='wall')registraMuro(cur,me);
  if(SCANZ[pt.id]){me.userData.zone=SCANZ[pt.id];zoneData(SCANZ[pt.id]).objs.push(me)}
  (sc.copie||[]).filter(k=>k.id===pt.id).forEach(k=>{const c=me.clone();c.material=mats.map(m=>m.clone());c.position.set(...k.pos);c.userData={...pt,zone:k.zona};cur.grp.add(c);zoneData(k.zona).objs.push(c);pick.push(c)});
  if(['table','chair','window'].includes(pt.k))pick.push(me);
}
function addWindowFrame(pt){
  const v=pt.p,xs=[],ys=[],zs=[];for(let i=0;i<v.length;i+=3){xs.push(v[i]);ys.push(v[i+1]);zs.push(v[i+2])}
  const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),z0=Math.min(...zs),z1=Math.max(...zs);
  const w=Math.hypot(x1-x0,z1-z0),h=y1-y0,ang=Math.atan2(x1-x0,z1-z0);
  const grp=new THREE.Group();grp.position.set((x0+x1)/2-0.03,(y0+y1)/2,(z0+z1)/2);grp.rotation.y=ang-Math.PI/2;const fm=mk('frame');
  [[w+.12,.07,0,h/2+.03],[w+.12,.07,0,-h/2-.03],[.07,h,-w/2-.03,0],[.07,h,w/2+.03,0],[.04,h,0,0],[w,.04,0,h*.1]].forEach(([a,b,x,y])=>{
    const m=new THREE.Mesh(new THREE.BoxGeometry(a,b,.08),fm);m.position.set(x,y,0);grp.add(m)});
  cur.grp.add(grp);
}

/* finestre in nicchia: imbotte in intonaco, infisso sottile, vetro unico (dalle foto) */
function niche(a,p,rotY,si,nw,nh,y0,dep,ww,wh,wy,glass,bars,info){
  /* bassorilievo: pannello a filo muro con lo sguincio dipinto in ombra, infisso appena sporgente */
  const g=new THREE.Group();g.position.set(p[0],0,p[1]);g.rotation.y=rotY;a.grp.add(g);
  const pm=c=>{const m=std({map:TX.plaster,color:c});m.userData.outlineParameters={visible:false};return m};
  const add=(sx,sy,sz,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),m);o.position.set(x,y,z);o.receiveShadow=true;g.add(o);return o};
  const yc=y0+nh/2,b=.11;
  add(.012,nh,nw,pm(0xe9e2d6),si*.008,yc,0);
  add(.014,b,nw,pm(0xd2c9b9),si*.011,y0+nh-b/2,0);
  add(.014,nh-b,b,pm(0xdcd4c6),si*.011,yc-b/2,-nw/2+b/2);add(.014,nh-b,b,pm(0xe2dbcd),si*.011,yc-b/2,nw/2-b/2);
  add(.014,b*.8,nw-2*b,pm(0xf5f1ea),si*.011,y0+b*.4,0);
  const f=mk('frame'),gm=std({color:glass[0],emissive:glass[1]});
  add(.01,wh,ww,gm,si*.016,wy,0);
  add(.025,.05,ww+.05,f,si*.02,wy+wh/2,0);add(.025,.05,ww+.05,f,si*.02,wy-wh/2,0);add(.025,wh,.05,f,si*.02,wy,-ww/2);add(.025,wh,.05,f,si*.02,wy,ww/2);
  for(let i=1;i<=bars;i++)add(.006,wh-.06,.015,mk('dark'),si*.022,wy,-ww/2+i*ww/(bars+1));
  selezionabile(g,{k:'window',sz:[ww,wh,.1],info});return g;
}
/* oggetto cliccabile come elemento: ogni sua parte apre la stessa scheda (k = chiave in contenuti → elementi) */
const INSIEME=new WeakMap();   /* da un pezzo a tutti i pezzi del suo oggetto: si evidenziano insieme */
function selezionabile(obj,ud){const l=[];obj.traverse(o=>{if(o.isMesh){o.userData={...ud};pick.push(o);l.push(o);INSIEME.set(o,l)}});return obj}
/* tavolo semplice: piano spesso 4 cm a quota h, quattro gambe di lato s agli angoli */
function tavolo(p,x0,x1,z0,z1,h,piano,gambe=piano,s=.04){
  B(p,x1-x0,.04,z1-z0,piano,(x0+x1)/2,h-.04,(z0+z1)/2);
  [[x0+s,z0+s],[x1-s,z0+s],[x0+s,z1-s],[x1-s,z1-s]].forEach(([x,z])=>B(p,s,h-.04,s,gambe,x,0,z))}
/* ripiano cliccabile di uno scaffale: titolo e descrizione da contenuti → scaffali → modulo */
function ripiano(zona,modulo,i){const r=((CT.scaffali||{})[modulo]||[])[i]||{};zoneData(zona).slots=true;
  const sl={amb:cur.id,vuoto:!r.titolo&&!r.descrizione,zona,modulo,i,title:r.titolo||('Ripiano '+(i+1)),desc:r.descrizione||'',meshes:[]};RIPIANI.push(sl);return sl}
const RIPIANI=[];
/* attrezzi a disposizione dei file delle stanze: S è il gruppo della stanza (coordinate della stanza) */
function registraMuro(a,me){me.updateMatrix();me.geometry.computeBoundingBox();const c=new THREE.Vector3();me.geometry.boundingBox.getCenter(c);c.applyMatrix4(me.matrix);a.walls.push({me,c})}
/* oggetti appesi a un muro (finestre, porte): si dissolvono con lui; c = punto del muro nelle coordinate della stanza */
/* materiali propri e trasparenti per un pezzo che si dissolve (op0: l'opacità di partenza) */
function trasparente(o){o.material=[].concat(o.material).map(m=>{m=m.clone();m.userData.op0=m.transparent?m.opacity:1;m.transparent=true;return velato(m)});if(o.material.length===1)o.material=o.material[0]}
function sulMuro(a,obj,c){obj.traverse(o=>{if(o.isMesh){trasparente(o);a.walls.push({me:o,c:new THREE.Vector3(...c),appeso:true})}})}
/* fanno ombra anche quando sfumano (giro 88): l'edificio è uno solo, sole e applique passano solo dalle aperture */
/* pezzi dell'esterno (facciate, tetti, terrazze): interi da lontano; avvicinando la camera (zoom) sfumano tutti insieme,
   a poco a poco, fino a lasciar vedere dentro (vedi SFUMA); i tetti spariscono anche nella vista dall'alto.
   copre = id delle stanze coperte: nella vista "Dentro" sparisce ciò che copre la stanza in cui si è.
   tetto = 'muro': muro esterno addossato a una stanza, sfuma solo quando sta tra la camera e la stanza (come i muri dello scan);
   (altro.es = estremi di un muro: finestre, porte e terreno addossati spariscono e tornano con lui, giro 114. altro.davanti = altre stanze
   che copre; con questo il muro resta pieno anche da vicino e si apre solo davanti alla stanza che si sta guardando. Il muro davanti alla stanza attiva si apre già alla distanza della sua vista d'insieme: kMio);
   se copre due stanze è il confine tra loro e segue confini() (giro 109); nella vista "Dentro" resta pieno.
   altro.appeso = non è un muro ma una cosa che sparisce con lui: si tocca, e non copre ciò che ha dietro (giardino, giro 165).
   userData.senzaOmbra = il pezzo non fa ombra (terreno, vetri) */
function esterno(a,obj,copre=[],tetto=false,altro={}){const insieme=altro.es&&altro.davanti?[]:null;obj.traverse(o=>{if(!o.isMesh)return;trasparente(o);o.castShadow=!o.userData.senzaOmbra;
  let w=a.walls.find(w=>w.me===o);if(!w)a.walls.push(w={me:o,c:new THREE.Vector3()});Object.assign(w,{copre:[].concat(copre),tetto,es:altro.es,davanti:altro.davanti,appeso:altro.appeso,soffitto:altro.soffitto,insieme});insieme?.push(w)})}
/* stanza a cielo aperto con i palazzi attorno (def.cortile: [x0, x1, z0, z1], giro 209, Chiostro): un pezzo dell'esterno la copre se il suo ingombro sta tra la camera e uno dei cinque punti
   del cortile (centro e angoli). Così si apre sempre la parte da cui si guarda, e solo quella, da qualunque angolo */
let nFrame=0;const RG=new THREE.Ray(),pG=new THREE.Vector3(),qG=new THREE.Vector3();
function ingombra(w,a){const [x0,x1,z0,z1]=a.def.cortile,P=a.cortileM??=[[(x0+x1)/2,(z0+z1)/2],[x0,z0],[x1,z0],[x0,z1],[x1,z1]].map(([x,z])=>a.grp.localToWorld(new THREE.Vector3(x,1,z)));
  /* un palazzo (insieme) si apre tutto: se ne copre il cortile un pezzo, se ne vanno anche travi, finestre e pluviali, o resterebbero a mezz'aria */
  if(w.insieme){const k=w.insieme;if(k.t!==nFrame){k.t=nFrame;k.si=k.some(q=>passaPer(q,P))}return k.si}return passaPer(w,P)}
function passaPer(w,P){const B=w.bb??=new THREE.Box3().setFromObject(w.me);
  return P.some(p=>{RG.origin.copy(cam.position);RG.direction.subVectors(p,cam.position);const d=RG.direction.length();RG.direction.divideScalar(d);return B.containsPoint(cam.position)||!!RG.intersectBox(B,qG)&&qG.distanceTo(cam.position)<d-.3})}
/* quanta mappa entra nello schermo (metri, sul lato corto, al punto che la camera guarda): così telefono e computer
   si comportano allo stesso modo. Oltre "lontano" l'esterno è pieno, sotto "vicino" è quasi sparito, in mezzo sfuma.
   Tetti e terrazze sfumano un po' prima dei muri (tetti: metri in più), tranne quando è attivo l'esterno */
const LIMITI=[-28,12,-34,19];   /* x min, x max, z min, z max del centro della vista: spostandola non si perde la mappa */
const SFUMA={lontano:21,vicino:15.5,tetti:4,mio:[19,23]};   /* mio: prima 23-28, che sul telefono lo zoom non raggiungeva: il retro restava velato (giro 117) */
/* la camera è dentro la stanza id (il suo riquadro "dentro")? allora i muri esterni in modo 'muro' restano pieni */
const vD=new THREE.Vector3(),dentroDi=id=>{const r=AMB[id];return!!(r&&r.def.dentro&&r.def.dentro(r.grp.worldToLocal(vD.copy(cam.position))))};
function campo(){return 2*cam.position.distanceTo(ctl.target)*Math.tan(cam.fov*Math.PI/360)*Math.min(1,cam.aspect)}
function sfuma(m,v,l){const s=Math.max(0,Math.min(1,(m-v)/(l-v)));return 0.04+0.96*s*s*(3-2*s)}
/* estremi orizzontali di un muro, in coordinate del mondo: servono a capire se il muro taglia la linea di vista */
function estremi(me){me.updateWorldMatrix(true,false);if(!me.geometry.boundingBox)me.geometry.computeBoundingBox();const b=me.geometry.boundingBox,P=[];
  [[b.min.x,b.min.z],[b.max.x,b.min.z],[b.min.x,b.max.z],[b.max.x,b.max.z]].forEach(([x,z])=>P.push(new THREE.Vector3(x,b.min.y,z).applyMatrix4(me.matrixWorld)));
  let m=[P[0],P[1]],d=-1;for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){const e=Math.hypot(P[i].x-P[j].x,P[i].z-P[j].z);if(e>d){d=e;m=[P[i],P[j]]}}return m}
const strumenti=a=>({S:a.grp,telefono,ambienti:AMBIENTI,B,C,mk,std,MK,TX,GM,rnd,canvasTex,mottle,stroke,veins,clouds,zone,pick,tag,ripiano,selectSlot,selezionabile,tavolo,volte:a.volte,sospesi:a.sospesi,
  niche:(...x)=>niche(a,...x),
  /* gruppo vuoto, già posizionato, dentro la stanza (o dentro p) */
  gruppo:(x=0,y=0,z=0,p=a.grp)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g},
  /* muro disegnato a mano che si dissolve come quelli dello scan */
  muro:me=>registraMuro(a,me),
  sulMuro:(obj,c)=>sulMuro(a,obj,c),
  esterno:(...x)=>esterno(a,...x),
  /* muro con spessore da [x,z] a [x,z]: h è l'altezza oppure una funzione u→altezza (u = metri dall'inizio);
     fori: aperture {u: centro, w, h, y0, arco:true per la parte alta a tutto sesto} */
  parete({da,a:fine,h,sp=0.2,fori=[],mat='wall'}){
    const dx=fine[0]-da[0],dz=fine[1]-da[1],L=Math.hypot(dx,dz),sh=new THREE.Shape(),alt=typeof h==='function'?h:()=>h;
    sh.moveTo(0,0);sh.lineTo(L,0);for(let i=24;i>=0;i--)sh.lineTo(L*i/24,alt(L*i/24));sh.lineTo(0,0);
    fori.forEach(f=>{const y0=f.y0||0,x0=f.u-f.w/2,x1=f.u+f.w/2,p=new THREE.Path();p.moveTo(x0,y0);p.lineTo(x1,y0);
      if(f.arco){const r=f.w/2,yc=y0+f.h-r;p.lineTo(x1,yc);for(let i=1;i<=16;i++){const t=Math.PI*i/16;p.lineTo(f.u+r*Math.cos(t),yc+r*Math.sin(t))}}
      else{p.lineTo(x1,y0+f.h);p.lineTo(x0,y0+f.h)}p.lineTo(x0,y0);sh.holes.push(p)});
    const g=new THREE.ExtrudeGeometry(sh,{depth:sp,bevelEnabled:false,curveSegments:16});g.translate(0,0,-sp/2);
    const me=new THREE.Mesh(g,typeof mat==='string'?mk(mat):mat);me.position.set(da[0],0,da[1]);me.rotation.y=Math.atan2(-dz,dx);
    me.castShadow=me.receiveShadow=true;a.grp.add(me);registraMuro(a,me);return me}});
/* centro della stanza nel mondo: le stanze non si spostano dopo la creazione, quindi si calcola una volta sola */
const centro=a=>a.cc||(a.cc=(c=>a.grp.localToWorld(new THREE.Vector3(c[0],0,c[1])))(a.def.centro||[0,0]));
/* la vista d'insieme dell'esterno sta abbastanza lontana, su ogni schermo, da non far cominciare la dissolvenza dei muri (SFUMA): sul telefono, stretto,
   si partiva già con la facciata mezza svanita (giro 202). DA_LONTANO: metri di mappa che entrano nel lato corto dello schermo */
const DA_LONTANO=29;
const vista=(a,k)=>{let v=a.def.viste[k];if(a.id==='esterno'&&k==='insieme'){const w=stage.clientWidth||16,h=stage.clientHeight||9,p=new THREE.Vector3(...v[0]),t=new THREE.Vector3(...v[1]),d=p.distanceTo(t),
    m=2*d*Math.tan((w<560?46:34)*Math.PI/360)*Math.min(1,w/h);v=[p.sub(t).multiplyScalar(Math.min(Math.max(1,DA_LONTANO/m),80/d)).add(t).toArray(),v[1]]}return[a.grp.localToWorld(new THREE.Vector3(...v[0])).toArray(),a.grp.localToWorld(new THREE.Vector3(...v[1])).toArray()]};

/* etichette: porte (arancio) e zone (scure) */
const PORTE=[];
function porte(){(room.doors||[]).forEach(d=>{
  /* si tocca il vano (giro 120): un pannello grande come la porta, mai disegnato. Prima era una piastra a terra, tolta con le etichette, e le porte non rispondevano */
  const y0=d.y0||0,me=new THREE.Mesh(new THREE.PlaneGeometry(d.w,d.h),new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
  if(d.lungoZ??(d.wall==='ovest'))me.rotation.y=Math.PI/2;me.position.set(d.p[0],y0+d.h/2,d.p[2]);me.userData={k:'door',id:d.id,d};me.visible=false;cur.grp.add(me);PORTE.push(me);
  if(ETICHETTE)tag(d.id,[d.p[0],y0+d.h*.6,d.p[2]]);
})}


/* selezione */
function glow(list,on,c=0x6a2408){sporco=true;list.forEach(o=>[].concat(o.material).forEach(m=>{if(m.userData.cotto){on?m.color.setRGB(1.75,1.3,1.05):m.color.setRGB(1,1,1);return}if(!m.emissive)return;if(m.userData.e===undefined)m.userData.e=m.emissive.getHex();m.emissive.setHex(on?c:m.userData.e)}))}
let selList=[];
let focus=null;
function focusOn(n){
  /* dove l'inquadratura automatica finisce dietro un mobile, la stanza dà la sua: visteZona {n:[[camera],[mira]]} (giro 120) */
  const vz=(room.visteZona||{})[n];if(vz){setOn('');out();focus=n;fly(...vz.map(p=>cur.grp.localToWorld(new THREE.Vector3(...p)).toArray()));return}
  const box3=new THREE.Box3();ZBY[n].objs.forEach(o=>box3.expandByObject(o));
  const c=box3.getCenter(new THREE.Vector3()),sz=box3.getSize(new THREE.Vector3());
  const rc=centro(cur);let dir=new THREE.Vector3(rc.x-c.x,0,rc.z-c.z);if(dir.length()<0.8)dir.set(0.25,0,1).transformDirection(cur.grp.matrixWorld);dir.normalize();
  const dz=(room.direzioneZoom||{})[n];if(dz)dir.set(...dz).transformDirection(cur.grp.matrixWorld);
  const span=Math.max(sz.x,sz.z,sz.y);let dist=(span*0.95+1.6)*1.25;
  /* sul telefono la mappa è stretta e la scheda ne copre un pezzo: ci si allontana, finché si resta nella stanza (giro 168) */
  if(cam.aspect<.8&&room.dentro)for(let k=1.4;k>1;k-=.1)if(room.dentro(cur.grp.worldToLocal(tmp.set(c.x+dir.x*dist*k,1,c.z+dir.z*dist*k)))){dist*=k;break}
  setOn('');out();focus=n;
  fly([c.x+dir.x*dist,c.y+Math.max(.9,dist*.45),c.z+dir.z*dist],[c.x,c.y*0.8,c.z]);
}
function selectZone(n,noFly){
  glow(selList,false);const z=ZBY[n];selList=[];segna(puntoZona(z));UI?.zona(z);
  if(!noFly&&!inside)focusOn(n);
}
function selectSlot(sl){
  glow(selList,false);selList=sl.meshes;glow(selList,true,0x5a2006);segna(puntoDi(sl.meshes));UI?.ripiano(sl,ZBY[sl.zona]);
}
function clearSel(){glow(selList,false);selList=[];focus=null;segna(null);UI?.niente()}
/* segnaposto sopra ciò che si è scelto (giro 168): un punto nel mondo, che la pagina disegna come un elemento sopra la mappa */
let segno=null;const segnoEl=$('segno'),segna=v=>{segno=v;sporco=true;if(!v&&segnoEl)segnoEl.hidden=true};
const puntoDi=L=>{const b=new THREE.Box3();L.forEach(o=>b.expandByObject(o));return b.isEmpty()?null:b.getCenter(new THREE.Vector3()).setY(b.max.y)};
const puntoZona=z=>puntoDi(z.objs)||((z.tag||[])[0]?cur.grp.localToWorld(new THREE.Vector3(...z.tag[0])):null);
function disegnaSegno(W,H){if(!segno||!segnoEl)return;tmp.copy(segno).project(cam);const fuori=tmp.z>=1||Math.abs(tmp.x)>1.05||Math.abs(tmp.y)>1.05;segnoEl.hidden=fuori;
  if(!fuori)segnoEl.style.transform=`translate(${((tmp.x+1)/2*W).toFixed(1)}px,${((1-tmp.y)/2*H).toFixed(1)}px)`}
const NAMES={table:'Tavolo',window:'Finestra',cassa:'Cassa audio',quadro:'Quadro elettrico',estintore:'Estintore',bacheca:'Bacheca'};
function select(hit){
  if(!hit){clearSel();return}
  let ga=hit;while(ga&&!ga.userData.amb)ga=ga.parent;if(ga&&ga.userData.amb!==cur.id)attiva(ga.userData.amb);
  if(hit.userData.slot){const sl=hit.userData.slot;if(focus===sl.zona)return selectSlot(sl);return selectZone(sl.zona)}
  let o=hit;while(o&&!o.userData.zone&&o.parent)o=o.parent;
  if(o&&o.userData.zone)return selectZone(o.userData.zone,focus===o.userData.zone);
  const u=hit.userData;clearSel();
  if(u.k==='door'){const d=(CT.porte||{})[u.id]||{};segna(hit.getWorldPosition(new THREE.Vector3()));UI?.porta({id:u.id,verso:d.collegaA||'',note:d.note||'',w:u.d.w,h:u.d.h});return}
  selList=INSIEME.get(hit)||[hit];glow(selList,true);segna(puntoDi(selList));const key=u.k==='window'?u.info:u.k;
  UI?.cosa({nome:el(key,'nome')||NAMES[u.k]||'Elemento',categoria:el(key,'categoria'),testo:el(key,'descrizione'),misure:u.sz});
}
/* porta la vista su un oggetto scelto dalla ricerca */
function vaiOggetto(o){const c=puntoDi(INSIEME.get(o)||[o]);if(!c)return;select(o);const rc=centro(cur),d=new THREE.Vector3(rc.x-c.x,0,rc.z-c.z);if(d.length()<.8)d.set(.25,0,1);d.normalize();
  setOn('');out();fly([c.x+d.x*3.4,c.y+1.3,c.z+d.z*3.4],[c.x,c.y*.85,c.z])}

/* tocco / click */
const ray=new THREE.Raycaster(),ptr=new THREE.Vector2();let down=null;
cv.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];UI?.tocco()});
cv.addEventListener('pointerup',e=>{if(GIOCO)return;
  if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)return;
  const r=cv.getBoundingClientRect();ptr.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);
  ray.setFromCamera(ptr,cam);
  const targets=[...pick],muri=new Set();Object.values(AMB).forEach(a=>{a.ZONES.forEach(z=>z.objs.forEach(o=>targets.push(o)));a.walls.forEach(w=>{if(!w.appeso)muri.add(w.me)})});
  /* un muro, una volta o una facciata che si vede copre ciò che sta dietro (giro 108: toccando la facciata si apriva la scheda di un forno).
     Quelli sfumati o tolti dallo spaccato no: si tocca ciò che si vede. 10 cm di margine per ciò che è appeso */
  const coprono=new Set(muri);Object.values(AMB).forEach(a=>{a.volte.forEach(v=>coprono.add(v));(a.LATI||[]).forEach(l=>l.objs.forEach(o=>coprono.add(o)))});
  const muro=ray.intersectObjects([...coprono],false).find(i=>i.object.visible&&i.object.parent?.visible!==false&&[].concat(i.object.material)[i.face?.materialIndex||0]?.opacity>.5);
  const h=ray.intersectObjects(targets,true).filter(i=>!muri.has(i.object)&&!(muro&&muro.distance<i.distance-.1));
  /* doppio tocco (o doppio clic) fuori dagli oggetti: la vista si avvicina al punto toccato */
  const ora=performance.now(),doppio=!h.length&&ultimoTocco&&ora-ultimoTocco.t<350&&Math.hypot(e.clientX-ultimoTocco.x,e.clientY-ultimoTocco.y)<30;
  ultimoTocco=doppio||h.length?null:{t:ora,x:e.clientX,y:e.clientY};
  if(doppio&&!inside){avvicina();return}
  /* le porte solo se non si è toccato un oggetto; stando in una stanza anche se l'oggetto è 3 m oltre la porta, cioè nella stanza dietro (da fuori no: i muri
     sono sfumati e il vano non si vede). Stanno fino a 60 cm dietro la faccia del muro (il portone, visto da fuori) */
  const oltre=inside||Object.keys(AMB).some(dentroDi)?3:1e9,
    porta=ray.intersectObjects(PORTE,false).find(i=>!(muro&&muro.distance<i.distance-.8)&&(!h.length||h[0].distance>i.distance+oltre));
  select(porta?porta.object:h.length?h[0].object:null);
});
let ultimoTocco=null;
function avvicina(){const p=ray.intersectObject(S,true).find(i=>i.object.visible&&i.object.isMesh&&[].concat(i.object.material)[0].opacity>0.5);
  /* da vicino, doppio tocco su un muro di confine (arco, facciata del patio): si passa nella stanza dietro (giro 109) */
  const c=p&&campo()<CONFINE.tocco&&CONFINI?.find(c=>Math.abs(c.n.dot(p.point)-c.d)<.35);
  if(c){const verso=-Math.sign(c.n.dot(cam.position)-c.d),t=p.point.clone().addScaledVector(c.n,verso*2.5).setY(1),
    v=cam.position.clone().sub(ctl.target).setLength(Math.max(7,cam.position.distanceTo(ctl.target))).add(t);fly(v.toArray(),t.toArray());return}
  const t=p?p.point:ctl.target.clone(),d=Math.max(ctl.minDistance*3,cam.position.distanceTo(ctl.target)*0.55),
    v=cam.position.clone().sub(ctl.target).normalize().multiplyScalar(d).add(t);fly(v.toArray(),t.toArray())}

/* viste */
let anim=null,inside=false;
/* volo da drone (giri 177 e 179, nuova/volo.js): la camera la muove lui, e il fotogramma segue una strada corta. I muri sono tutti chiusi, le ombre si fanno una volta sola alla partenza e si
   accendono solo le stanze che da lì si vedono (da fuori, con l'edificio chiuso, si disegnavano anche tutte le sale: un milione di triangoli) */
function porteVolo(k,lontano=true){ANTE??=(()=>{const p=[];S.traverse(o=>{if(o.name?.startsWith('anteP5'))p.push(o)});return p})();ANTE.forEach(o=>{if(o.name==='anteP5_fuori')o.visible=lontano;else o.rotation.y=o.userData.apre*k*1.5})}
/* [vale in questo punto?, stanze che si vedono]: conta la prima riga giusta. Se cambia la rotta o una porta, si ricontrolla con tools/verifica/volo.js (CONFRONTA=1) */
const TUTTE_SALE=['laboratorio','studio','deposito','patio','zona-forni'],SI_VEDE=[
  [p=>p.x<-6.45&&p.y<3.3&&p.z>-3.3&&p.z<2.2,['studio','laboratorio','deposito','patio']],
  [p=>p.z>-3.3&&p.z<2.7&&p.y<4.6&&p.x<6,TUTTE_SALE],
  [p=>p.z>=2.7&&p.z<9&&p.y<4.8&&p.x<6.6,p=>p.x<-3.6&&p.y>2.35?['deposito','laboratorio','esterno','giardino']:['deposito','laboratorio','patio','studio']],
  [p=>p.z>=9&&p.x<10,p=>p.z>11.8?['esterno','giardino']:['esterno','giardino','deposito']],
  [p=>p.z>2,['esterno','giardino','deposito']],
  /* fuori dal portone le stanze stanno accese da prima che si vedano (giro 183): dalla porticina si vede in fila fino al Deposito, e accese una alla volta sembravano ancora in carico; in salita i
     forni si spegnevano di colpo. Di lato alla porticina (x > 0) dentro si vedono solo i forni: Patio, Laboratorio e Deposito, che sono 170 pezzi, restano spenti */
  [p=>p.z<-17&&p.x>0,['esterno','zona-forni','giardino']],
  [p=>p.z>-19.45&&p.z<=-3.3&&p.x<-.9||p.z<-17,['esterno','zona-forni','patio','laboratorio','deposito']],[()=>true,['esterno','chiostro']]];
function fotogrammaVolo(t){if(DRONE.passo&&t-ultimoVolo<DRONE.passo-5)return;ultimoVolo=t;const k=DRONE.f(cam,ctl,t),p=cam.position;
  let v=SI_VEDE.find(([f])=>f(p))[1];if(typeof v==='function')v=v(p);if(DRONE.tutto)v=Object.keys(AMB);Object.values(AMB).forEach(a=>{a.grp.visible=v.includes(a.id)});porteVolo(k,!v.includes('deposito'));
  if(OCCHIO_SU){const g=Math.max(0,Math.min(1,(ORA_ORA-7)/2,(18-ORA_ORA)/2)),dentro=p.z<9&&p.y<4.8&&(p.x<-6.45&&p.z>-3.3||p.z>-2.9&&p.x<6),x=dentro?1:1-.5*g;AT.OCCHIO.value+=(x-AT.OCCHIO.value)*.1}
  sporco=false;rp?rp.render():R.render(S,cam)}
/* pezzi uguali fusi insieme, stanza per stanza (giro 180). Nel telefono ogni pezzo costa, a ogni immagine, conti e dati da mandare alla scheda grafica: fuori erano quasi 400, perché ogni muro deve poter sfumare
   da solo. In volo niente sfuma: due materiali che ora danno lo stesso risultato valgono come uno. Non si torna indietro: la pagina del volo, per tornare alla mappa, si ricarica */
let fuso=false;
function fondiPerVolo(){if(fuso||Q.get('fondi')==='0')return;fuso=true;const nid=new Map(),id=x=>x?(nid.has(x)||nid.set(x,nid.size+1),nid.get(x)):0;
  /* la tela dei muri porta solo la sfumatura ai bordi: se è tutta di un colore, è come non averla */
  const TELE=new Map(),tela=t=>{if(!t)return'';if(!TELE.has(t)){let k=t.uuid;const c=t.image;if(c?.getContext&&c.width*c.height<65536)try{const d=new Uint32Array(c.getContext('2d').getImageData(0,0,c.width,c.height).data.buffer);if(d.every(v=>v===d[0]))k='u'+d[0]}catch{}TELE.set(t,k)}return TELE.get(t)},
    NODI=['colorNode','normalNode','roughnessNode','metalnessNode','aoNode','emissiveNode','positionNode','opacityNode','mrtNode','alphaTestNode','lightsNode','castShadowPositionNode'],
    firmaM=m=>{const o0=m.userData.op0??1,velo=m.transparent&&!(o0===1&&m.opacity>.97);if(velo||m.emissiveMap||m.emissive?.getHex()&&!m.emissiveNode)return m.uuid;
      return[m.type,m.transparent,m.color?.getHex(),m.emissive?.getHex(),m.emissiveIntensity,m.roughness,m.metalness,m.side,m.alphaTest,m.vertexColors,m.flatShading,m.normalScale?.x,m.normalScale?.y,m.bumpScale,m.envMapIntensity,...['map','normalMap','roughnessMap','metalnessMap','aoMap','bumpMap','alphaMap'].map(k=>tela(m[k])),...NODI.map(k=>id(m[k])),m.userData.vena].join()},
    firmaG=g=>Object.keys(g.attributes).sort().map(k=>{const a=g.attributes[k];return a.isInterleavedBufferAttribute?null:k+a.itemSize+a.normalized+a.array.constructor.name}).join()+!!g.index;
  /* foglie: mezze trasparenti (devono poter sfumare con i muri) si tingevano del cielo dietro, blu; qui niente sfuma, e tornano piene (giro 184) */
  S.traverse(o=>{if(o.isMesh)[].concat(o.material).forEach(m=>{if(m.alphaTest>0&&m.transparent&&!m.opacityNode&&(m.userData.op0??1)===1&&m.opacity>.97){m.transparent=false;m.needsUpdate=true}})});
  let prima=0,dopo=0;S.updateMatrixWorld(true);
  Object.values(AMB).forEach(a=>{const per=new Map(),inv=a.grp.matrixWorld.clone().invert();
    a.grp.traverseVisible(o=>{const g=o.geometry,m=o.material;if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||Array.isArray(m)||o.children.length||o.name?.startsWith('anteP5')||o.renderOrder||!o.frustumCulled||o.customDepthMaterial||Object.keys(g.morphAttributes).length||!o.layers.isEnabled(0)||!(g.attributes.position.array instanceof Float32Array))return;   /* non i modelli compressi: con i numeri interi, spostarli li deforma */
      const mt=inv.clone().multiply(o.matrixWorld),f=firmaG(g);if(mt.determinant()<=0||f.includes('null'))return;prima++;
      const k=[firmaM(m),f,o.castShadow,o.receiveShadow].join('/');if(!per.has(k))per.set(k,[]);per.get(k).push([o,mt])});
    per.forEach(l=>{dopo++;if(l.length<2)return;const geo=mergeGeometries(l.map(([o,mt])=>{const g=o.geometry.clone();g.applyMatrix4(mt);return g}));if(!geo){dopo+=l.length-1;return}
      const o0=l[0][0],me=new THREE.Mesh(geo,o0.material);me.castShadow=o0.castShadow;me.receiveShadow=o0.receiveShadow;a.grp.add(me);l.forEach(([o])=>{o.removeFromParent();o.geometry.dispose()})})});
  return window.fusi=[prima,dopo]}
const VOLA={
  /* f(cam, ctl, ora) mette la camera e dice quanto sono aperte le ante; la promessa si compie quando muri e ombre sono pronti */
  async parti(f){if(ID!=='esterno')attiva('esterno');vistaDentro();anim=null;const giro=()=>new Promise(r=>requestAnimationFrame(r));DRONE={f,attesa:true};size();for(let i=0;i<50;i++)await giro();   /* finché i muri tornano pieni */
    if(!DRONE)return;tolti.forEach(o=>{o.visible=true});tolti=[];Object.values(AMB).forEach(a=>(a.LATI||[]).forEach(l=>l.objs.forEach(o=>{if(!o.userData.svanito)o.layers.set(0)})));infissi();fondiPerVolo();
    inquadraOmbre(true,4);LUCI.traverse(l=>{if(l.isLight&&l.castShadow)l.shadow.needsUpdate=true});DRONE.attesa=false;DRONE.tutto=true;for(let i=0;i<4;i++)await giro();if(DRONE)DRONE.tutto=false},
  tutto(si){if(DRONE)DRONE.tutto=si},
  /* per il video: misura scelta dell'immagine, qualunque sia lo schermo, e un fotogramma subito, senza aspettare quello dello schermo */
  quadro(w,h){R.setPixelRatio(1);R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()},disegna(){const p=DRONE.passo;DRONE.passo=0;fotogrammaVolo(performance.now());DRONE.passo=p},scala(x){SCALA=x;size()},definizione:()=>SCALA??pixel(),passo(ms){if(DRONE)DRONE.passo=ms},vuoto(si){if(DRONE)DRONE.vuoto=si},
  ferma(){DRONE=null;SCALA=null;porteVolo(0);Object.values(AMB).forEach(a=>{a.grp.visible=true});cam.up.set(0,1,0);out();size();inquadraOmbre(true);vistaInsieme('insieme')}};
/* la mappa è in uso: dita sullo schermo, o alzate da poco, o vista che vola. Mentre si carica, il lavoro pesante aspetta (giro 154) */
const premute=new Set();let tUso=-1e9;const inUso=()=>!!anim||premute.size>0||performance.now()-tUso<350;
cv.addEventListener('pointerdown',e=>premute.add(e.pointerId),true);cv.addEventListener('wheel',()=>{tUso=performance.now()},{passive:true,capture:true});
['pointerup','pointercancel'].forEach(k=>addEventListener(k,e=>{if(premute.delete(e.pointerId))tUso=performance.now()},true));
/* aspetta che la mappa sia ferma, ma non più di max millisecondi */
const quieto=async max=>{for(const t=performance.now();inUso()&&performance.now()-t<max;)await new Promise(r=>setTimeout(r,60))};
function fly(pos,tgt){anim={p0:cam.position.clone(),t0:ctl.target.clone(),p1:new THREE.Vector3(...pos),t1:new THREE.Vector3(...tgt),s:performance.now()}}
function setOn(k){UI?.vista(k)}
function out(){inside=false;setTimeout(size);ctl.minDistance=1.2;ctl.maxPolarAngle=Math.PI*0.49;ctl.rotateSpeed=1;ctl.enableZoom=true}
function vistaInsieme(k='insieme'){setOn(k);out();clearSel();fly(...vista(cur,k))}
function vistaDentro(){setOn('occhio');clearSel();inside=true;size();ctl.minDistance=0.01;ctl.maxPolarAngle=Math.PI*0.95;ctl.rotateSpeed=-0.4;ctl.enableZoom=false;
  /* da dove e verso dove: viste.occhio del modulo realistico (giro 115); senza, da viste.occhio della stanza disegnata verso -x */
  const {p,t}=cur.occhio||{p:room.viste.occhio},mondo=v=>cur.grp.localToWorld(new THREE.Vector3(...v)),o=mondo(p),g=t?mondo(t).sub(o).setLength(.2):new THREE.Vector3(-.2,0,0);
  fly(o.toArray(),o.clone().add(g).toArray())}

/* computer lento (giro 199): se mentre si gira la mappa i fotogrammi sono pochi, in movimento si disegna con meno punti; da fermi torna nitida */
let RIDOTTA=1,mossa=0,tFr=0,lenti=[];
function fluida(t){const muove=inUso()||performance.now()-mossa<250;if(inUso())mossa=performance.now();
  if(muove&&sporco){const d=t-tFr;if(tFr&&d<1000&&window.riposo)lenti.push(d);if(lenti.length>9){const m=[...lenti].sort((a,b)=>a-b)[5];lenti=[];if(m>45&&RIDOTTA>.45){RIDOTTA*=.75;size()}}tFr=t}
  else{tFr=0;lenti.length=0}
  if(RIDOTTA<1&&muove!==fluida.muove){fluida.muove=muove;size()}}
function size(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;R.setPixelRatio(SCALA??pixel()*(RIDOTTA<1&&fluida.muove?RIDOTTA:1));R.setSize(w,h,false);cam.aspect=w/h;sporco=true;
  cam.fov=GIOCO?.fov?GIOCO.fov(w,h):inside?(w<560?62:50):(w<560?46:34);sposta()}
/* la scheda aperta copre il basso della mappa: il centro della vista sale in ciò che resta scoperto (giro 168). coperto: punti, quello di adesso insegue quello voluto */
let copertoV=0,coperto=0;
function sposta(){const w=stage.clientWidth,h=stage.clientHeight;if(coperto>.5)cam.setViewOffset(w,h,0,coperto/2,w,h);else if(cam.view){cam.clearViewOffset()}cam.updateProjectionMatrix();sporco=true}

const tmp=new THREE.Vector3(),tmp2=new THREE.Vector3();let detto='';const dici=x=>{if(x===detto)return;detto=x;if(UI)UI.suggerimento(x);else if($('hint'))$('hint').textContent=x};
/* versione incorporata, su computer: la rotella scorre la pagina che contiene la mappa; Ctrl (⌘ su Mac) + rotella, o il pizzico sul trackpad, fa lo zoom.
   Col dito si gira in ogni direzione come nella mappa intera (Francesco, giro 202: prima in verticale scorreva la pagina e la vista non si inclinava) */
const TOCCO=matchMedia('(pointer:coarse)').matches;let avviso='',avvisoFino=0;
if(EMBED){
  stage.addEventListener('wheel',e=>{if(inside)return;ctl.enableZoom=e.ctrlKey||e.metaKey;if(!ctl.enableZoom){avviso='Tieni premuto Ctrl (⌘ su Mac) e usa la rotella per lo zoom';avvisoFino=Date.now()+1800}},{capture:true,passive:true});
  cv.addEventListener('pointerdown',()=>{if(!inside)ctl.enableZoom=true},true)}
/* dissolvenza di un muro verso l'opacità o; finché si muove, la scena va ridisegnata */
function fade(m,o){[].concat(m.material).forEach(x=>{const t=o*(x.userData.op0??1),d=(t-x.opacity)*0.15;if(Math.abs(d)>.0005){x.opacity+=d;sporco=true}x.depthWrite=x.opacity>0.9&&!x.userData.vetro;
  /* mappa leggera: un muro pieno si disegna da pieno, così copre ciò che ha dietro e il computer non lo disegna */
  if(x.userData.cotto){const v=x.opacity<.985||!!x.userData.vetro;if(x.transparent!==v){x.transparent=v;x.needsUpdate=true}}})}
/* pezzo sfumato del tutto: non si disegna più, ma fa ancora ombra (giri 88 e 109: l'edificio è uno solo, il sole entra solo dalle aperture).
   Va sul livello NASCOSTO, che la camera non vede e il sole sì, non visible=false, che toglieva anche l'ombra */
function svanisci(m,via){if(!!m.userData.svanito===via)return;m.userData.svanito=via;m.layers.set(via?NASCOSTO:0);sporco=true}
/* muri di confine tra due stanze (lati con confine:true: arco e facciata del patio, giro 109). Restano in piedi finché si guarda la stanza
   da questa parte: così si capisce in che stanza si è. Si dissolvono quando il punto guardato è entrato nella stanza dietro (40 cm
   oltre il muro; si richiudono tornando indietro: mai a metà, giro 110) e la vista è abbastanza vicina: si aprono sotto `vicino` e si richiudono oltre `lontano`, senza restare mezzi
   trasparenti davanti a un edificio pieno (giro 114). k: opacità a cui tendono, 0,04 o 1; o: quella di adesso, per la dissolvenza */
const CONFINE={apre:.4,chiude:0,vicino:15.5,lontano:17.5,tocco:21};
const OCCHIO_SU=!GIOCO&&Q.get('occhio')!=='0',CHIUSE=['laboratorio','deposito','studio'];let ORA_ORA=11;AT.allOra(h=>{ORA_ORA=h});
let CONFINI=null;const pW=new THREE.Vector3();
function confini(cm){
  if(!CONFINI){CONFINI=[];Object.values(AMB).forEach(a=>(a.LATI||[]).forEach(l=>{if(!l.confine)return;
    const n=l.n.clone().transformDirection(a.grp.matrixWorld),p=a.grp.localToWorld(l.n.clone().multiplyScalar(l.d));CONFINI.push({l,n,d:n.dot(p),k:1,o:1})}))}
  CONFINI.forEach(c=>{const dc=c.n.dot(cam.position)-c.d,dt=c.n.dot(ctl.target)-c.d,oltre=dc*dt<0?Math.abs(dt):-Math.abs(dt);
    if(oltre>CONFINE.apre)c.aperto=true;else if(oltre<CONFINE.chiude)c.aperto=false;if(cm<CONFINE.vicino)c.vicino=true;else if(cm>CONFINE.lontano)c.vicino=false;
    c.k=!inside&&c.aperto&&c.vicino?.04:1;c.o+=(c.k-c.o)*.15;const via=c.o<.06;if(c.l.nascosto!==via){c.l.nascosto=via;sporco=true}})}
/* il confine a cui appartiene un pezzo: il piano più vicino al suo centro */
const confineDi=w=>w.confine||(w.confine=(()=>{const [e0,e1]=estremi(w.me);pW.addVectors(e0,e1).multiplyScalar(.5);
  return CONFINI.reduce((m,c)=>Math.abs(c.n.dot(pW)-c.d)<Math.abs(m.n.dot(pW)-m.d)?c:m)})());
/* pizzicare è camminare (giro 110): da lontano lo zoom avvicina al punto guardato; da vicino (sotto i 14 m, del tutto sotto gli 8,5: abbastanza indietro da vedere la stanza intera) il punto guardato avanza
   nella direzione della vista, così si attraversano le stanze una dopo l'altra e i muri di confine si aprono al passaggio. L'inclinazione resta quella
   scelta; guardando dall'alto in basso non si avanza, ci si avvicina. Si cammina solo dentro le stanze e all'ingresso: contro un muro si scivola di lato
   o ci si avvicina e basta. rPrima: distanza prima dello zoom */
const PASSO={da:14,a:8.5},pD=new THREE.Vector3(),pN=new THREE.Vector3();
const calpestabile=(x,z)=>Object.values(AMB).some(a=>a.def.dentro&&a.def.dentro(a.grp.worldToLocal(pN.set(x,1,z))));
let rVista=null;
function cammina(rPrima){const r=cam.position.distanceTo(ctl.target),dr=rPrima-r;if(dr<1e-4||r>PASSO.da)return;
  pD.subVectors(ctl.target,cam.position).divideScalar(r);const oriz=Math.hypot(pD.x,pD.z);if(oriz<.2)return;
  const w=Math.min(1,(PASSO.da-r)/(PASSO.da-PASSO.a))*oriz*oriz,p=dr*w/oriz,t=ctl.target,px=pD.x*p,pz=pD.z*p,
    /* tra due stanze (in fila lungo z) c'è lo spessore del muro: vale se entro 2 m più avanti c'è di nuovo una stanza */
    ok=(dx,dz)=>{if(Math.hypot(dx,dz)<p*.25)return false;if(calpestabile(t.x+dx,t.z+dz))return true;if(Math.abs(dz)<p*.25)return false;
      for(let k=.5;k<=2;k+=.5)if(calpestabile(t.x+dx,t.z+dz+Math.sign(dz)*k))return true;return false};
  const m=ok(px,pz)?[px,pz]:ok(0,pz)?[0,pz]:ok(px,0)?[px,0]:null;if(!m)return;
  /* dentro una stanza coperta il cammino tende piano verso la sua mezzeria */
  const st=Object.values(AMB).find(a=>a.id!=='esterno'&&a.def.dentro?.(a.grp.worldToLocal(pN.set(t.x,1,t.z))));
  if(st)m[0]+=(centro(st).x-t.x)*Math.min(1,p*.15);
  guarda();   /* il nome e i testi seguono la stanza in cui si entra */
  const dy=((st?.def.suolo?.(t.x,t.z)||0)+1.2-t.y)*Math.min(1,p*.3);   /* nel giardino il terreno non è a zero (giro 165) */
  /* la distanza tolta dallo zoom si restituisce per la parte camminata: la camera avanza insieme al punto guardato */
  t.x+=m[0];t.y+=dy;t.z+=m[1];cam.position.copy(t).addScaledVector(pD,-(r+dr*w));sporco=true}
function frame(t){nFrame++;
  if(telefono){const d=cam.position.distanceTo(ctl.target),k=inside?1:Math.max(0,Math.min(1,(22-d)/8));if(Math.abs(k-aoForza.value)>.01)aoForza.value=k}
  if(coperto!==copertoV){const d=copertoV-coperto;coperto=Math.abs(d)<1?copertoV:coperto+d*.22;sposta()}
  if(anim){sporco=true;let k=Math.min(1,(t-anim.s)/900);k=k<.5?2*k*k:1-(-2*k+2)**2/2;
    cam.position.lerpVectors(anim.p0,anim.p1,k);ctl.target.lerpVectors(anim.t0,anim.t1,k);if(k>=1){anim=null;inquadraOmbre()}}
  if(DRONE&&!DRONE.attesa){if(!DRONE.vuoto)fotogrammaVolo(t);return}
  if(GIOCO){if(GIOCO.passo(t)===false)return;inquadraOmbre(false,GIOCO.riquadro);sporco=false;rp?rp.render():R.render(S,cam);return}
  if(DRONE){porteVolo(DRONE.f(cam,ctl,t));sporco=false}
  else{const r=cam.position.distanceTo(ctl.target);ctl.update();if(!anim&&!inside)cammina(rVista??r);rVista=cam.position.distanceTo(ctl.target)}
  /* il centro della vista resta sopra il convento */
  if(!anim&&!inside){const t=ctl.target,x=Math.max(LIMITI[0],Math.min(LIMITI[1],t.x)),z=Math.max(LIMITI[2],Math.min(LIMITI[3],t.z)),y=Math.max(0,Math.min(8,t.y));
    if(x!==t.x||z!==t.z||y!==t.y){const d=tmp.set(x-t.x,y-t.y,z-t.z);t.add(d);cam.position.add(d);sporco=true}}
  /* il piano vicino si allontana con lo zoom: la profondità resta precisa e le superfici accostate non sfarfallano da lontano (giro 117) */
  {const n=inside||GIOCO?NEAR:Math.max(NEAR,Math.min(1.5,cam.position.distanceTo(ctl.target)*.025));if(Math.abs(n-cam.near)>cam.near*.1){cam.near=n;cam.updateProjectionMatrix();sporco=true}}
  const high=cam.position.y>20;
  /* per ogni stanza, nelle sue coordinate: le pareti tra la camera e il centro della stanza si dissolvono
     (non quando la camera guarda quasi dall'alto, come nella vista "Dall'alto") */
  /* i muri delle altre stanze si dissolvono anche quando stanno tra la camera e la stanza attiva */
  const cm=campo(),kEst=sfuma(cm,SFUMA.vicino,SFUMA.lontano),kMio=sfuma(cm,...SFUMA.mio),kTet=cur.id==='esterno'?kEst:sfuma(cm,SFUMA.vicino+SFUMA.tetti,SFUMA.lontano+SFUMA.tetti),ac=centro(cur),vx=ac.x-cam.position.x,vz=ac.z-cam.position.z,vl=vx*vx+vz*vz,lato=vl>(0.35*cam.position.y)**2;
  const qui=Object.keys(AMB).filter(dentroDi);   /* le stanze in cui sta la camera */
  confini(cm);
  /* l'occhio al sole (giri 174 e 175; ?occhio=0 lo spegne): da patio, forni, giardino e piazzetta, di giorno, le sale chiuse si vedono più scure; entrando si torna in un attimo alla luce piena */
  if(OCCHIO_SU){const h=ORA_ORA,g=Math.max(0,Math.min(1,(h-7)/2,(18-h)/2)),fuori=qui.length&&!qui.some(id=>CHIUSE.includes(id)),v=1-(fuori?.5*g:0),d=v-AT.OCCHIO.value;if(Math.abs(d)>.004){AT.OCCHIO.value+=d*.12;sporco=true}}
  Object.values(AMB).forEach(a=>{const lc=a.grp.worldToLocal(tmp2.copy(cam.position)),[ox,oz]=a.def.centro||[0,0];
    const cx=lc.x-ox,cz=lc.z-oz,cl=Math.hypot(cx,cz)||1,within=a.def.dentro?a.def.dentro(lc):false;let aperta=false;
    a.walls.forEach(w=>{
      if(w.copre){let op;
        /* soffitto (giro 209): il pezzo resta, e si apre solo guardando la sua stanza da più in alto di tanti metri */
        if(w.tetto==='soffitto')op=!inside&&w.copre.includes(cur.id)&&cam.position.y>w.soffitto?kMio:1;
        else if(inside)op=w.tetto!=='muro'&&w.copre.includes(cur.id)?0.04:1;
        else if(w.tetto==='muro'&&w.copre.length>1&&CONFINI.length)op=confineDi(w).k;
        else if(w.tetto==='muro'){const [e0,e1]=w.es||(w.es=estremi(w.me)),mx=(e0.x+e1.x)/2,mz=(e0.z+e1.z)/2;
          const mio=w.copre.includes(cur.id)||!!w.davanti?.includes(cur.id);
          op=w.copre.some(id=>qui.includes(id))||w.me.userData.aTerra&&!lato?1:   /* strada, scarpate e muretto del vicolo (aTerra): dall'alto non coprono niente, e sparendo a tratti la strada restava tagliata (giro 170) */
            (mio?[...w.copre,cur.id]:w.davanti?[]:w.copre).some(id=>{const c=centro(AMB[id]),ax=mx-c.x,az=mz-c.z,bx=cam.position.x-c.x,bz=cam.position.z-c.z;return(ax*bx+az*bz)/((Math.hypot(ax,az)*Math.hypot(bx,bz))||1)>0.3})?(mio?kMio:kEst):1}
        else op=w.tetto?(high&&!lato?0.04:kTet):kEst;
        if(cur.def.cortile&&cur.LATI?.length&&a!==cur&&op>kMio&&!inside&&!qui.includes(cur.id)&&!w.me.userData.aTerra&&ingombra(w,cur))op=kMio;
        fade(w.me,op);svanisci(w.me,op<=0.05&&[].concat(w.me.material)[0].opacity<=0.05);return}
      const wx=w.c.x-ox,wz=w.c.z-oz,wl=Math.hypot(wx,wz)||1,d=(wx*cx+wz*cz)/(wl*cl);
      let via=!inside&&!within&&d>0.3&&cl>0.35*lc.y;
      /* un muro lungo conta per tutta la sua lunghezza, non solo per il centro: 5 punti tra i due estremi */
      if(!via&&a!==cur&&!inside&&lato){const [e0,e1]=w.es||(w.es=estremi(w.me));
        for(let k=0;k<=4&&!via;k++){const f=k/4,px=e0.x+(e1.x-e0.x)*f-cam.position.x,pz=e0.z+(e1.z-e0.z)*f-cam.position.z,t=(px*vx+pz*vz)/vl;
          via=t>0.05&&t<0.97&&Math.hypot(px-t*vx,pz-t*vz)<1.6}}
      /* muro in comune con una stanza in cui si è entrati (Laboratorio e Deposito, giro 113): via del tutto, come il suo lato di là */
      const comune=!inside&&(w.presso||(w.presso=CONFINI.filter(c=>Math.abs(c.n.dot(a.grp.localToWorld(pW.copy(w.c)))-c.d)<.4))).some(c=>c.l.nascosto);
      /* via del tutto, come i lati delle altre stanze: lasciati al 10% erano un velo grigio a grana davanti al Laboratorio (giro 118) */
      const no=comune||via;fade(w.me,no?0:1);svanisci(w.me,no&&[].concat(w.me.material)[0].opacity<=.03);if(comune)aperta=true});
    /* la volta c'è finché la camera sta sotto l'imposta, come nelle altre sale */
    a.volte.forEach(v=>{fade(v,inside?1:aperta||lc.y>3.2?0:1);svanisci(v,v.material.opacity<=0.02)});
    a.sospesi.forEach(r=>{const v=inside||!high;if(r.visible!==v){r.visible=v;sporco=true}})});
  tagBox.style.visibility=inside?'hidden':'';
  if(SNELLA){fluida(t);if(cm<RICHIAMA)serve()}
  if(!sporco){aggiornaSuggerimento();return}
  sporco=false;spaccato();infissi();const intero=toglieCoperti();COTTA?.semplifica(cam,R.domElement.height);rp?rp.render():R.render(S,cam);if(intero)sporco=true;
  const W=stage.clientWidth,H=stage.clientHeight;disegnaSegno(W,H);
  let near=0;
  /* numeri delle zone e porte di tutte le stanze: compaiono avvicinandosi (pieni entro 15 m dalla camera, spariti oltre 18 m),
     qualunque sia la stanza attiva; i ripiani solo nella zona inquadrata */
  if(ETICHETTE)TAGS.forEach(d=>{let show=(d.cls==='s'?d.amb===cur.id&&focus===d.zona:!focus)&&AMB[d.amb]?.grp.visible!==false,op=1;
    if(show&&d.cls!=='s'){op=Math.max(0,Math.min(1,(18-cam.position.distanceTo(d.v))/3));show=op>0}
    if(!show){d.el.style.display='none';return}
    tmp.copy(d.v).project(cam);if(tmp.z>=1){d.el.style.display='none';return}
    if(d.cls==='z')near++;
    d.el.style.left=(tmp.x+1)/2*W+'px';d.el.style.top=(1-tmp.y)/2*H+'px';d.el.style.display='';d.el.style.opacity=op;d.el.style.pointerEvents=op>.5?'':'none'});
  aggiornaSuggerimento(near)}
let nearUltimo=0;
function aggiornaSuggerimento(near=nearUltimo){nearUltimo=near;if(!ETICHETTE)near=0;
  /* il gesto di base una volta sola (lo toglie la pagina al primo tocco); quello della vista da dentro e della mappa incorporata quando serve */
  dici(Date.now()<avvisoFino?avviso:inside?'Trascina per guardarti intorno':EMBED?(TOCCO?'Trascina per girare, due dita per avvicinarti':'Trascina per girare, Ctrl e rotella per avvicinarti')
    :TOCCO?'Trascina per girare, pizzica per avvicinarti, tocca una cosa per sapere cos’è':'Trascina per girare, rotella per avvicinarti, clicca una cosa per sapere cos’è');
}

/* avvio: carica le descrizioni di tutte le stanze (stanze/<id>.js) e i loro testi, poi gli scan */
const ro=new ResizeObserver(size);ro.observe(stage);
/* versione snella: serve() chiede le altre stanze; prima c'è solo l'esterno. Si chiamano scegliendo una stanza o avvicinandosi abbastanza da vedere dentro (RICHIAMA, metri come SFUMA) */
let serve=()=>{};const RICHIAMA=SFUMA.lontano+1.5,servono=SNELLA?new Promise(r=>{serve=()=>{serve=()=>{};if(window.riposo){avviso='Apro le stanze…';avvisoFino=Date.now()+6e4}r()}}):null;
/* cosa cercata in una stanza non ancora costruita: ci si va appena è pronta (giro 199) */
let POI=null;const poiVai=id=>{if(POI?.id!==id)return;const f=POI.f;POI=null;f()};
/* rende attiva una stanza: testi, zone, etichette, sole; con vola=true la vista ci si sposta */
function attiva(id,vola){const a=AMB[id];if(!a)return;clearSel();usa(a);ID=id;if(id!=='esterno')serve();
  renderTexts();
  if(vola){setOn('insieme');out();fly(...vista(a,'insieme'));history.replaceState(null,'','?'+(EMBED?'embed=1&':'')+'stanza='+encodeURIComponent(id))}}
/* spostando la vista a mano, la stanza su cui punta la camera diventa attiva (testi, zone, selettore): la mappa si naviga anche senza il selettore */
function stanzaInVista(){if(anim||inside)return;const t=ctl.target;if(focus){if(!segno||t.distanceTo(segno)<4)return;clearSel()}
  const id=Object.keys(AMB).find(k=>{const a=AMB[k];if(!a.def.dentro)return false;const p=a.grp.worldToLocal(new THREE.Vector3(t.x,1,t.z));return a.def.dentro(p)});
  if(id&&id!==cur.id)attiva(id)}
/* solo se il centro della vista si è spostato (trascinamento a due dita): un tocco su un oggetto non deve cambiare stanza */
let tIV=0;const t0IV=new THREE.Vector3();/* alzando il primo di due diti OrbitControls manda un altro 'start': il confronto resta con l'inizio del gesto (giro 110) */
const guarda=()=>{clearTimeout(tIV);tIV=setTimeout(()=>{tIV=0;if(ctl.target.distanceTo(t0IV)>0.3){t0IV.copy(ctl.target);stanzaInVista()}},500)};
ctl.addEventListener('start',()=>{if(!tIV)t0IV.copy(ctl.target)});
ctl.addEventListener('end',guarda);
/* un file JSON: quello che la pagina ha già chiesto (PRESTO in index.html, giro 121) o, se manca o non è arrivato, chiesto adesso */
const leggi=(u,o)=>{const p=typeof PRESTO==='undefined'?null:PRESTO[u],ora=()=>fetch(u,o).then(r=>r.json());if(!p)return ora();delete PRESTO[u];return p.catch(ora)};
window.registraStanza=def=>{DEF[def.id]=def};
const carica=src=>new Promise(ok=>{const e=document.createElement('script');e.src=src;e.onload=ok;e.onerror=()=>{console.error('Stanza non trovata: '+src);ok()};document.head.appendChild(e)});
const VUOTO=()=>({stanza:{},porte:{},zone:[],scaffali:{},elementi:{}});

/* ---------- stanze realistiche: costruite dal loro modulo con gli attrezzi di prova/attrezzi.js, nel gruppo della stanza ----------
   Spaccato come nella prova: un muro sparisce (con ciò che vi è appeso) quando la camera, nelle coordinate della stanza, sta oltre il suo piano.
   Lati: {id, asse:'x'|'z', piano, s:±1} o {id, n:[x,y,z], d}; gli oggetti si assegnano con M.lato(oggetto,'id') o, se non lo dicono, per posizione */
const attendiCaricamenti=AT.attesaCaricamenti();
const camL=new THREE.Vector3();
/* pezzi fermi uniti (giro 97): ogni pezzo è un disegno a sé per la scheda grafica (e uno in più per ogni ombra), e i telefoni ne reggono pochi.
   Prima della prima preparazione, i pezzi con lo stesso materiale e le stesse regole (ombre, livello, lati dello spaccato)
   diventano un pezzo solo. Restano soli i pezzi che qualcuno usa da sé: cliccabili (pick, userData), muri e volte che sfumano, sospesi,
   oggetti delle zone, quelli con un nome, specchiati, con più materiali o con geometrie molto grandi
   (i gruppi delle geometrie, come le 6 facce di un box, con un materiale solo non contano). ?unisci=0 lo spegne */
function unisciFermi(a){
  const tenuti=new Set(),tieni=o=>o&&o.traverse?.(m=>tenuti.add(m));
  pick.forEach(tieni);a.walls.forEach(w=>tieni(w.me));a.volte.forEach(tieni);a.sospesi.forEach(tieni);Object.values(a.ZBY).forEach(z=>z.objs.forEach(o=>tenuti.add(o)));
  /* anche i lati delle altre stanze: ciò che è appeso al muro in comune sparisce con quello (giro 113) */
  const lati=new Map();Object.values(AMB).flatMap(b=>b.LATI||[]).forEach(l=>l.objs.forEach(o=>{if(!lati.has(o))lati.set(o,[]);lati.get(o).push(l)}));
  const firma=g=>Object.keys(g.attributes).sort().map(k=>{const at=g.attributes[k];return at.isInterleavedBufferAttribute?null:k+at.itemSize+at.normalized+at.array.constructor.name}).join()+(g.index?'i'+g.index.array.constructor.name:'');
  /* il pezzo unito va nell'antenato più vicino che conta (la stanza, una zona, un gruppo tenuto o con dati propri): i gruppi intermedi
     senza ruolo servono solo a costruire e non separano i pezzi */
  /* materiali equivalenti (giro 97): mk() ne fa uno nuovo per ogni pezzo; due materiali con le stesse proprietà valgono come uno.
     Non quelli che cambiano mentre si guarda la mappa: trasparenti (sfumano) e con un bagliore (selezione, luci della sera) */
  const idn=new WeakMap();let nid=0;const id=x=>x?(idn.has(x)||idn.set(x,++nid),idn.get(x)):0;
  const NODI=['colorNode','normalNode','roughnessNode','metalnessNode','aoNode','emissiveNode','positionNode','opacityNode','mrtNode','alphaTestNode'];
  const firmaMat=m=>m.transparent||m.emissiveMap||m.emissive?.getHex()?m.uuid:[m.type,m.color?.getHex(),m.roughness,m.metalness,m.side,m.alphaTest,m.vertexColors,m.flatShading,
    m.depthWrite,m.opacity,m.normalScale?.x,m.normalScale?.y,m.bumpScale,m.aoMapIntensity,m.envMapIntensity,m.wireframe,...['map','normalMap','roughnessMap','metalnessMap','aoMap','bumpMap','alphaMap'].map(k=>m[k]?.uuid),...NODI.map(k=>id(m[k])),JSON.stringify(m.userData)].join();
  /* gli oggetti di un ripiano si uniscono solo tra loro, e il ripiano riceve il pezzo unito: è ciò che si accende toccandolo
     (giro 108: dal giro 97 il ripiano teneva i pezzi vecchi, tolti dalla scena, e non si accendeva niente) */
  const ripianoDi=new Map();RIPIANI.forEach((sl,i)=>sl.meshes.forEach(o=>ripianoDi.set(o,i)));
  const ancora=o=>{let p=o.parent;while(p!==a.grp&&!tenuti.has(p)&&!p.name&&!Object.keys(p.userData).length)p=p.parent;return p};
  a.grp.updateMatrixWorld(true);const inv=new THREE.Matrix4(),per=new Map();
  a.grp.traverseVisible(o=>{const g=o.geometry,m=o.material;
    if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o.children.length||tenuti.has(o)||o.name||Object.keys(o.userData).some(k=>k!=='lati')||Array.isArray(m)||
      !g||Object.keys(g.morphAttributes).length||g.attributes.position.count>20000||o.renderOrder||!o.frustumCulled||o.customDepthMaterial)return;
    const p=ancora(o),mt=inv.copy(p.matrixWorld).invert().multiply(o.matrixWorld);if(mt.determinant()<=0)return;const f=firma(g);if(f.includes('null'))return;
    const lt=(lati.get(o)||[]).map(id).join('|')+(o.userData.lati||''),k=[p.uuid,firmaMat(m),f,o.castShadow,o.receiveShadow,o.layers.mask,lt,ripianoDi.get(o)??''].join('/');
    if(!per.has(k))per.set(k,{p,l:[],mt:[]});const e=per.get(k);e.l.push(o);e.mt.push(mt.clone())});
  let prima=0,dopo=0;
  for(const {p,l,mt} of per.values()){if(l.length<2)continue;
    const geo=mergeGeometries(l.map((o,i)=>{const g=o.geometry.clone();g.applyMatrix4(mt[i]);return g}));if(!geo)continue;
    const o0=l[0],me=new THREE.Mesh(geo,o0.material);me.castShadow=o0.castShadow;me.receiveShadow=o0.receiveShadow;me.layers.mask=o0.layers.mask;if(o0.userData.lati)me.userData.lati=o0.userData.lati;
    if(GIOCO){let da=0;me.userData.unite=l.map(({geometry:g})=>{const n=(g.index||g.attributes.position).count,r=[da,n,g.type];da+=n;return r})}   /* da quali pezzi è fatto: gatta/riconosci.js */
    p.add(me);const via=new Set(l);(lati.get(o0)||[]).forEach(lt=>{lt.objs=lt.objs.filter(o=>!via.has(o));lt.objs.push(me)});
    const sl=RIPIANI[ripianoDi.get(o0)];if(sl)sl.meshes=sl.meshes.filter(o=>!via.has(o)).concat(me);
    l.forEach(o=>o.removeFromParent());prima+=l.length;dopo++}
  return [prima,dopo]}
function classificaLati(a,o){if(AT.assegnaLati(a.LATI,o,a.grp))sporco=true}
/* ciò che è chiuso dentro l'edificio non si disegna (giro 123). Vista da fuori la mappa disegnava anche tutti gli oggetti delle stanze, coperti da muri e
   tetti pieni: due terzi del lavoro di ogni fotogramma. Quando ciò che copre una stanza è tutto pieno, dei suoi pezzi restano solo quelli che la camera
   può vedere da un'apertura: def.portali = [[4 angoli]] in coordinate della stanza (porticina, arco, cima del patio); un pezzo resta se la sua sfera
   tocca la piramide dalla camera all'apertura. Ciò che esce sopra def.chiusoSotto resta sempre. Le ombre servono intere: quando una luce le ridisegna
   il fotogramma è completo, e si riduce a quello dopo.
   Anche con i tetti aperti un muro di confine pieno nasconde ciò che gli sta dietro (def.schermi, la facciata alta del patio): si toglie un pezzo se la sua
   sfera sta tutta oltre il muro, dentro la piramide dalla camera al muro e fuori da quelle dei suoi fori */
let copertiPronti=false,tolti=[];const SFERE=new WeakMap();
const sferaDi=o=>{let s=SFERE.get(o);if(!s){const g=o.isInstancedMesh?o:o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();o.updateWorldMatrix(true,false);SFERE.set(o,s=g.boundingSphere.clone().applyMatrix4(o.matrixWorld))}return s};
const pieno=m=>[].concat(m.material).every(x=>x.opacity>.99*(x.userData.op0??1));
function toglieCoperti(){
  tolti.forEach(o=>{o.visible=true});tolti=[];
  if(!copertiPronti||GIOCO)return false;
  if(!COTTA&&(LUCI.children.some(l=>l.castShadow&&(l.shadow.needsUpdate||l.shadow.autoUpdate))||sun.shadow.needsUpdate))return true;
  const via=new Set(),c=cam.position,saldo=k=>k.k===1&&k.o>.99&&!k.l.nascosto,
    /* piramide dalla camera a un'apertura o a un muro: piani con il dentro dalla parte positiva */
    cono=q=>{const m=q[0].clone().add(q[2]).multiplyScalar(.5);return q.map((p,i)=>{const n=new THREE.Plane().setFromCoplanarPoints(c,p,q[(i+1)%4]),d=n.distanceToPoint(m);
      if(Math.abs(d)<.01)n.constant=1e9;/* camera sul piano dell'apertura: nel dubbio non si toglie niente */return d<0&&d<=-.01?n.negate():n})},
    tocca=(k,s)=>k.every(n=>n.distanceToPoint(s.center)>-s.radius-.1),contiene=(k,s)=>k.every(n=>n.distanceToPoint(s.center)>s.radius+.05),
    ciascuno=(a,f)=>{const sosp=new Set(a.sospesi);a.grp.traverseVisible(o=>{if(o.isMesh&&!sosp.has(o)&&!via.has(o)&&f(sferaDi(o)))via.add(o)})},
    mondo=(a,L)=>L.map(q=>q.map(p=>a.grp.localToWorld(new THREE.Vector3(...p))));
  if(!inside&&CONFINI?.every(saldo)&&!Object.keys(AMB).some(id=>id!=='esterno'&&dentroDi(id)))Object.values(AMB).forEach(a=>{if(!a.def.portali)return;
    a.coperture??=Object.values(AMB).flatMap(b=>b.walls.filter(w=>w.copre?.includes(a.id)).map(w=>w.me));
    if(!a.coperture.length||!a.coperture.every(pieno))return;
    const coni=(a.portaliM??=mondo(a,a.def.portali)).map(cono);
    ciascuno(a,s=>s.center.y+s.radius<=(a.def.chiusoSotto??1e9)&&!coni.some(k=>tocca(k,s)))});
  Object.values(AMB).forEach(b=>(b.def.schermi||[]).forEach(h=>{const k=CONFINI?.find(k=>k.l===b.LATI?.find(l=>l.id===h.lato));if(!k||!saldo(k))return;
    const dc=k.n.dot(c)-k.d;if(Math.abs(dc)<.5)return;h.m??=mondo(b,[h.muro,...h.fori]);const [muro,...fori]=h.m.map(cono);
    Object.values(AMB).forEach(a=>{if(a.id!=='esterno')ciascuno(a,s=>-Math.sign(dc)*(k.n.dot(s.center)-k.d)>s.radius+.1&&contiene(muro,s)&&!fori.some(q=>tocca(q,s)))})}));
  tolti=[...via];tolti.forEach(o=>{o.visible=false});return false}
function spaccato(){Object.values(AMB).forEach(a=>{if(a.LATI)AT.spaccaLati(a.LATI,a.grp.worldToLocal(camL.copy(cam.position)))})}
/* porte aperte che stanno nello spessore di un muro con due facce, una per stanza (porticina del portone, P3; Francesco, giro 139): restano finché si
   vede almeno una delle due facce e se ne vanno solo quando sono sparite tutte e due. Prima seguivano solo la faccia della loro stanza, e dall'altra
   parte il vano restava senza porta. M.infisso(oggetto, nome) la porta; userData.vano = nome le facce del muro, in qualunque stanza */
let INFISSI=null;
function infisso(obj,nome){obj.userData.lati=[];obj.traverse(o=>{if(o.isMesh){trasparente(o);o.userData.infisso=nome}});return obj}
function infissi(){
  if(!INFISSI){INFISSI={};S.traverse(o=>{const n=o.userData.vano||o.userData.infisso;if(n)(INFISSI[n]??={muri:[],porte:[]})[o.userData.vano?'muri':'porte'].push(o)})}
  Object.values(INFISSI).forEach(({muri,porte})=>{
    const k=Math.max(...muri.map(o=>o.layers.isEnabled(0)?Math.min(...[].concat(o.material).map(m=>m.transparent?m.opacity/(m.userData.op0??1):1)):0));
    porte.forEach(o=>{[].concat(o.material).forEach(m=>{m.opacity=k*(m.userData.op0??1);m.depthWrite=m.opacity>.9&&!m.userData.vetro;if(m.userData.cotto){const v=m.opacity<.985||!!m.userData.vetro;if(m.transparent!==v){m.transparent=v;m.needsUpdate=true}}});o.layers.set(k<=.05?NASCOSTO:0)})})}
/* gli attrezzi del patio (prova/attrezzi.js) per una stanza realistica: li usa il modulo e, con M.A, anche gli oggetti disegnati che la stanza
   tiene (giro 71: i forni con la stessa polvere, luce del cielo e vernici del patio). Uno solo per stanza, creato prima degli oggetti */
/* le luci che una stanza chiusa può ricevere (giro 144). Tutti i materiali della mappa calcolavano tutte le luci: sole, faretti del patio, del portone e
   dell'arco, palo del piazzale, quattro ombre. Dentro Laboratorio, Deposito e Studio arrivano solo il cielo e, da porte e finestre, il sole: ogni modulo dice con
   soloLuci quali gli servono ('sole' e i nomi dati a faretto()), e i suoi programmi si accorciano. */
const GRUPPILUCI={};
function soloLuci(a,o){const L=a.soloLuci;if(!L)return;const n=GRUPPILUCI[L.join()]??=lights([EMISFERO,...L.map(n=>n==='sole'?sun:LUCI.getObjectByName(n)).filter(Boolean)]);
  o.traverse(m=>{if(m.isMesh)[].concat(m.material).forEach(x=>{if(!x.isMeshBasicMaterial)x.lightsNode=n})})}
/* un modello che arriva quando la sua stanza è già preparata si vede solo a programmi pronti: altrimenti il telefono si ferma a farli (giro 146) */
let prepara=null;const preparaTardi=m=>{if(!prepara||!m.visible)return;m.visible=false;return prepara(m).catch(e=>console.warn('compileAsync',e)).then(()=>{m.visible=true;sporco=true})};
const attrezziDi=a=>a.A||(a.A=AT.attrezzi({R,S:a.grp,telefono,sporca,smusso:Q.get('smusso')!=='0',dopoModello:m=>{m.updateMatrixWorld(true);classificaLati(a,m);AT.stessiIngredienti(m);soloLuci(a,m);sporca();return a.pronta&&preparaTardi(m)},dopoModelli:ombre}));
async function realistica(a,mod){const st=mod.default,prima=new Set(a.grp.children);
  a.LATI=AT.preparaLati(st.lati);if(st.suolo)a.def.suolo=st.suolo;
  const A=attrezziDi(a);a.catturaRiflessi=A.catturaRiflessi;
  /* M.mappa: la stanza sa di stare nella mappa unica (niente scorci oltre le porte: ci sono le stanze vere); i fondali restano sempre visibili */
  const M={THREE,...A,S:a.grp,R,cam,Q,telefono,mappa:true,lato:AT.lato,fondale:()=>{},sporca,ombre,
    /* i pezzi dell'esterno sfumano con lo zoom (giro 67: la facciata realistica) */
    esterno:a.M?.esterno,
    /* ciò che la stanza disegnata presta al suo modulo: misure e attrezzi (oggi solo l'esterno) */
    comune:a.M?.comune,selezionabile,infisso,ambienti:AMBIENTI,
    /* per i dintorni (giro 117): il terreno lontano e il punto guardato (nel gioco non c'è: la camera segue la gatta) */
    terra:TERRA,mira:GIOCO?null:ctl.target};
  const scanP=st.scan&&!st.tieni?.includes('geo')?leggi(st.scan.file):null;
  st.costruisci(M);
  /* le luci passano subito nel loro gruppo, sempre visibile; e i testi tornano alla stanza attiva prima di qualunque attesa */
  {const l=[];a.grp.traverse(o=>{if(o.isLight){l.push(o);if(o.target)l.push(o.target)}});l.forEach(o=>LUCI.attach(o));LUCI.children.sort((a,b)=>a.id-b.id)}usa(AMB[ID]);   /* sempre nello stesso ordine: l'ordine delle luci entra nella chiave dei programmi, e ogni cambio li fa rifare tutti (giro 146) */
  /* se il modulo ridisegna il pavimento (un oggetto chiamato 'pavimento_…'), quello della geometria disegnata sotto non serve: a pochi millimetri,
     da lontano i due si alternavano a chiazze mentre si sposta la vista (giro 63) */
  if(a.grp.children.some(o=>!prima.has(o)&&o.name?.startsWith('pavimento_')))[...prima].forEach(o=>{if(o.userData?.k==='floor')a.grp.remove(o)});
  const scan=await scanP;if(scan)A.pezziScan(scan,st.scan);
  /* allo spaccato vanno solo le cose del modulo: gli oggetti disegnati che la stanza tiene seguono le loro regole */
  a.grp.updateMatrixWorld(true);a.grp.children.forEach(o=>{if(!prima.has(o))classificaLati(a,o)})}

/* ---------- post-produzione (prova/attrezzi.js): GTAO negli angoli, bloom sulle alte luci (solo computer), tono ACES, grading caldo, vignettatura, FXAA.
   ?pp=0 la spegne, ?ao=0 spegne solo il GTAO. Sul telefono, da lontano (viste d'insieme), il GTAO sporcava di grigio i muri che si dissolvono:
   lì si attenua con aoForza, ed è pieno solo da vicino (camera entro 14 m dal punto guardato, nulla oltre 22 m) ---------- */
const aoForza=uniform(1),rp=COTTA?null:AT.postProduzione({R,S,cam,Q,telefono,vignetta:GIOCO?.vignetta??.2,aoForza});
/* ora del giorno (giro 52): lo slider sopra i pulsanti delle viste porta la luce dall'alba alla notte; alle 11 è la luce di sempre.
   ?ora=h la sceglie dall'indirizzo. Quando lo slider si ferma, i vetri riprendono il riflesso con la luce nuova */
{const ORA=AT.oraDelGiorno({R,S,sole:SOLE,cielo:CIELO,emisfero:EMISFERO,caldo:rp?.caldo});let tR=0;
  const fatta=()=>{sporco=true;COTTA?.luce(ORA.altezza,ORA.mattina).then(sporca);clearTimeout(tR);tR=setTimeout(()=>Object.values(AMB).forEach(a=>a.pronta&&a.catturaRiflessi?.()),600)};let segue=false,ultima=0;
  window.ora=h=>{segue=false;ORA.imposta(h);UI?.ora(h,ORA.testo(h));fatta()};
  /* l'ora vera (giro 199, Francesco: «se sono le 8 appare il convento alle 8»): il sole di oggi sopra Grottaglie, che va avanti da solo. oraVera(h): oggi alle h (lo slider); senza h, adesso.
     Dal giro 212 il sole sale più in alto del vero (AT.soleVero con alto); la mappa leggera tiene quello vero finché non si rifà. ?ora= e le prove (?riflessi=0) tengono l'arco semplice, il gioco e il volo pure */
  window.oraVera=h=>{const o=AT.oraRoma(),x=h??o,s=AT.soleVero(new Date(Date.now()+(x-o)*36e5),!COTTA);segue=h==null;ultima=performance.now();ORA.imposta(x,s);UI?.ora(x,ORA.testo(x),s[1]>-.8,segue);fatta()};
  const passa=()=>{if(segue&&!document.hidden&&performance.now()-ultima>24e4)window.oraVera()};setInterval(passa,6e4);document.addEventListener('visibilitychange',passa);
  const q=parseFloat(Q.get('ora'));if(isFinite(q))window.ora(Math.max(6,Math.min(22,q)));else if(!GIOCO&&Q.get('riflessi')!=='0'&&Q.get('volo')!=='1')window.oraVera();else UI?.ora(11,ORA.testo(11))}
cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',ombre);
/* diagnostica e screenshot: window.posa(p,t,fov) mette la camera; window.pronto quando tutto è arrivato */
window.scena=S;window.renderer=R;if(Q.has('cottura'))window.COTTURA={THREE:T,S,R,cam,ctl,rp,AMB,AT,LUCI,CIELO,TERRA,sun,RIPIANI,INSIEME,pick,ombre,frame,inquadraOmbre,vista,estremi,rimetti(){tolti.forEach(o=>{o.visible=true});tolti=[]}};/* per gli strumenti di diagnostica */
window.stato=()=>[cam.position.toArray(),ctl.target.toArray()];
window.posa=(p,t,fov)=>{anim=null;cam.position.set(...p);ctl.target.set(...t);if(fov){cam.fov=fov;cam.updateProjectionMatrix()}ctl.update();rVista=null;   /* non è uno zoom: niente cammina() (giro 113) */
  inquadraOmbre();sporco=true};
window.vista=k=>k==='occhio'?vistaDentro():vistaInsieme(k);
/* i comandi per la pagina (nuova/pannello.js) */
const GIRO=['esterno','zona-forni','patio','laboratorio','deposito','studio','giardino','chiostro'];   /* le stanze nell'ordine in cui si incontrano entrando */
const conNome=o=>{const u=o.userData,k=u.k==='window'?u.info:u.k;let g=o;while(g&&!g.userData.amb)g=g.parent;const a=g&&AMB[g.userData.amb];return a&&k?{a,k,e:(a.CT.elementi||{})[k]}:null};
window.MAPPA={
  stanze:()=>GIRO.filter(id=>AMB[id]).map(id=>{const a=AMB[id];return{id,nome:nomeDa(id,a.CT.stanza),testi:a.CT,zone:a.ZONES,errore:a.cerr?CONTENUTI(id):''}}),
  attiva:()=>ID,
  vai(id){const dentro=inside;attiva(id,!dentro);if(dentro)vistaDentro()},   /* chi sta guardando da dentro resta dentro, nella stanza nuova */
  vista:k=>window.vista(k),annulla:clearSel,copri(px){copertoV=px},
  zona(id,n){if(!AMB[id].pronta){attiva(id,true);POI={id,f:()=>window.MAPPA.zona(id,n)};return}if(ID!==id)attiva(id);if(!ZBY[n]?.objs.length&&!(room.visteZona||{})[n]){attiva(id,true);selectZone(n,true)}else{if(inside)out();selectZone(n)}},
  ripiano(sl){window.MAPPA.zona(sl.amb,sl.zona);selectSlot(sl)},
  oggetto(o){if(inside)out();if(o.presto){const {amb,k}=o.presto;attiva(amb,true);POI={id:amb,f:()=>{const m=pick.find(x=>{const c=conNome(x);return c?.a.id===amb&&c.k===k});if(m)vaiOggetto(m)}};return}vaiOggetto(o)},
  volo:VOLA,
  ripiani:()=>RIPIANI.filter(sl=>!sl.vuoto),
  oggetti(){const visti=new Map();pick.forEach(o=>{const c=conNome(o);if(c&&(c.e?.nome||NAMES[c.k])&&!visti.has(c.a.id+c.k))visti.set(c.a.id+c.k,{amb:c.a.id,o,nome:c.e?.nome||NAMES[c.k],testo:c.e?.descrizione||''})});
    /* stanze non ancora costruite: i nomi si sanno già dai testi */
    Object.values(AMB).forEach(a=>{if(!a.pronta)Object.entries(a.CT.elementi||{}).forEach(([k,e])=>{if(e?.nome&&!visti.has(a.id+k))visti.set(a.id+k,{amb:a.id,o:{presto:{amb:a.id,k}},nome:e.nome,testo:e.descrizione||''})})});
    return[...visti.values()]}};

/* ---------- avvio: descrizioni delle stanze (../stanze/<id>.js) e i loro testi, poi scan, oggetti e stanze realistiche ---------- */
try{
  const cts=await Promise.all(AMBIENTI.map(id=>carica(`../stanze/${id}.js?v=${V}`).then(()=>DEF[id]?leggi(CONTENUTI(id),{cache:'no-store'}).catch(e=>{console.error(e);return null}):null)));
  const moduli=COTTA?await COTTA.descrizioni(AMBIENTI):await Promise.all(AMBIENTI.map(id=>REALISTICHE[id]&&DEF[id]?import(REALISTICHE[id]+'?v='+V).catch(e=>{console.error(id,e);return null}):null));
  AMBIENTI.forEach((id,i)=>{const def=DEF[id];if(!def)return;
    /* stanza realistica: della descrizione disegnata restano posizione, porte, viste e riquadro "dentro"; muri, scan e oggetti li fa il modulo,
       salvo quelli che il modulo tiene (tieni: ['geo','oggetti'] nella zona forni, giro 56: rifatti solo muri e volta) */
    if(moduli[i])['geo','struttura','oggetti'].forEach(k=>{if(!moduli[i].default.tieni?.includes(k))def[k]=null});
    const a=AMB[id]={id,def,grp:new THREE.Group(),CT:VUOTO(),ZONES:[],ZBY:{},walls:[],volte:[],sospesi:[],cerr:!cts[i],soloLuci:moduli[i]?.default.soloLuci,occhio:moduli[i]?.default.viste?.occhio};
    /* il modulo realistico può dare la sua vista d'insieme (Laboratorio, giro 118); la mappa vecchia tiene quella della descrizione */
    if(moduli[i]?.default.insieme)def.viste.insieme=moduli[i].default.insieme;
    /* idem per i numeri e le inquadrature delle zone che nella mappa nuova hanno cambiato posto (giro 132) */
    ['etichette','direzioneZoom','visteZona'].forEach(k=>{const n=moduli[i]?.default[k];if(n)def[k]={...def[k],...n}});
    const pz=def.posizione||{};a.grp.position.set(pz.x||0,0,pz.z||0);a.grp.rotation.y=pz.rot||0;a.grp.userData.amb=id;S.add(a.grp);a.grp.updateMatrixWorld(true);
    a.M=strumenti(a);a.M.realistica=!!moduli[i];usa(a);applyContent(cts[i]);a.grp.visible=false});
  if(!AMB[ID])ID=Object.keys(AMB)[0];
  moduli.forEach(m=>Object.entries(m?.default.sagome||{}).forEach(e=>AT.sagomaLuce(...e)));
  attiva(ID);const v=vista(cur,'insieme');cam.position.set(...v[0]);ctl.target.set(...v[1]);cam.lookAt(ctl.target);size();
  /* apertura a tappe (giri 84 e 145). Si costruisce e si mostra solo la stanza da cui si parte; le altre si costruiscono dopo, con la mappa già in uso,
     una alla volta, dalla più vicina al punto che si guarda. Prima si costruivano tutte prima di mostrare la prima: su un telefono lento era metà dell'attesa.
     L'esterno parte con il patio, perché la facciata alta è un muro del patio (giro 114). Il gioco le vuole tutte subito */
  const tappe=window.tappe=[],tappa=(...x)=>tappe.push([...x,Math.round(performance.now())]);   /* diagnostica: quando ogni stanza è costruita e pronta */
  const INTERO=new THREE.Group(),ATTESA=new THREE.Group();ATTESA.visible=false;S.add(INTERO,ATTESA);const fatte=new Set(),pausa=()=>new Promise(r=>setTimeout(r,20));
  async function costruisciStanza(id,respiro){const i=AMBIENTI.indexOf(id),a=AMB[id];if(!a||fatte.has(id))return;fatte.add(id);
    const geo=a.def.geo&&!COTTA?await leggi('../'+a.def.geo):null,torna=()=>usa(AMB[ID]);
    if(COTTA){try{usa(a);porte();torna();await COTTA.costruisci(a,{S,R,INTERO,AMB,RIPIANI,INSIEME,pick,zoneData:(b,n)=>{const c=cur;usa(b);const z=zoneData(n);usa(c);return z},lati:AT.preparaLati,mira:ctl.target});a.grp.visible=false}catch(e){console.error(id,e)}}
    else{try{usa(a);if(a.def.struttura)a.def.struttura(a.M);porte();if(geo)geo.parts.forEach(addPart);torna();if(respiro)await respiro();
      usa(a);if(moduli[i])a.M.A=attrezziDi(a);if(a.def.oggetti)a.def.oggetti(a.M);torna();if(respiro)await respiro();
      usa(a);if(moduli[i])await realistica(a,moduli[i]);
    /* una stanza che si rompe non ferma la mappa: le altre si vedono lo stesso */
    }catch(e){console.error(id,e)}
    /* il numero di una zona di un'altra stanza rende attiva quella stanza */
    if(ETICHETTE){usa(a);Object.values(a.ZBY).forEach(z=>z.tag.forEach(p=>tag(z.n,p,'z',()=>{if(cur.id!==id)attiva(id);selectZone(z.n)})))}torna();
    /* pezzi che stanno sul lato di un'altra stanza (M.lato(o,'patio:facciata'), giro 98): lo spaccato di quella stanza li toglie insieme al suo muro */
    Object.values(AMB).forEach(b=>b.grp.traverse(o=>(o.userData.lati||[]).forEach(k=>{const [r,l]=k.split(':'),lt=l&&AMB[r]?.LATI?.find(x=>x.id===l);
      if(lt)o.traverse(m=>{if(m.isMesh&&!lt.objs.includes(m))lt.objs.push(m)})})));
    if(Q.get('pari')!=='0')AT.stessiIngredienti(a.grp);soloLuci(a,a.grp);a.grp.visible=true;if(Q.get('unisci')!=='0'){const [p,d]=unisciFermi(a);window.uniti=(window.uniti||'')+id+' '+p+'→'+d+' '}a.grp.visible=false;a.grp.updateMatrixWorld(true);
    /* i muri in comune tra due stanze (facciata alta del patio, arco) sono dell'edificio, non di una stanza: si vedono da subito (giro 114) */
    if(id!=='esterno')a.walls.forEach(w=>{if(w.copre&&w.copre.length>1){(window.tempoVisibile?ATTESA:INTERO).attach(w.me);w.me.userData.amb=a.id}});
    }
    /* ciò che il motore si era segnato sui muri di confine e sulle porte si rifà con la stanza nuova; i muri già aperti restano aperti */
    const vecchi=CONFINI;CONFINI=null;INFISSI=null;Object.values(AMB).forEach(b=>b.walls.forEach(w=>{w.confine=w.presso=undefined}));
    tappa(id,'costruita');
    if(vecchi){confini(campo());vecchi.forEach(v=>{const n=CONFINI.find(c=>c.l===v.l);if(n)Object.assign(n,{aperto:v.aperto,vicino:v.vicino,k:v.k,o:v.o});if(n)n.l.nascosto=v.o<.06})}
    sporco=true}
  const PRIMA=ID;for(const id of GIOCO?(GIOCO.aTappe?[PRIMA]:[PRIMA,...AMBIENTI]):PRIMA==='esterno'?['esterno','patio']:[PRIMA]){if(id!==PRIMA&&!GIOCO)AT.CARICHI.trattieni();await costruisciStanza(id)}   /* foto e modelli della seconda aspettano che la mappa si veda (giro 121) */
  S.updateMatrixWorld(true);
  /* il gioco riceve la scena prima della preparazione dei programmi: i suoi materiali si preparano con quelli della mappa */
  if(GIOCO){Object.values(AMB).forEach(a=>{a.grp.visible=true});await GIOCO.avvia({THREE:T,S,R,cam,ctl,AMB,AT,ID,telefono,Q,fade,sporca,ombre,NASCOSTO,disegna:()=>rp?rp.render():R.render(S,cam),misure:size})}
  Object.values(AMB).forEach(a=>{a.grp.visible=a.id===PRIMA});
  /* i programmi si preparano per la passata vera (rp.prepara), non per lo schermo: metà dell'attesa della prima stanza era lavoro doppio (giro 111) */
  prepara=COTTA?async()=>{}:rp?.prepara||(o=>{const v=o.visible;o.visible=true;const p=o===S?R.compileAsync(S,cam):R.compileAsync(o,cam,S);o.visible=v;return p});
  size();AMB[PRIMA].pronta=true;
  /* apertura con la bozza (giro 149): tutto l'edificio in tinta unita, poi i materiali veri. Se il telefono ha già i programmi in memoria sono pronti in un attimo e la
     bozza non si vede: per questo si aspetta fino a 1,5 s prima di mostrarla */
  const A_BOZZA=!GIOCO&&rp?.abbozza&&Q.get('bozza')!=='0',DA_FARE=new Map(),
    /* con WebGL2 l'iPhone ne prepara tanti insieme: 10 in 2,8 s invece di 7,4 (giro 151, prova/misura). Con WebGPU uno alla volta */
    MINIMO=R.backend.isWebGPUBackend?2:10;let n=Math.max(4,MINIMO),resta=1;
  /* i materiali pronti si mostrano pochi per volta (giro 154): il primo disegno di ognuno ferma l'iPhone per un decimo di secondo, e dieci insieme erano uno scatto di un secondo.
     Mentre si tocca lo schermo si aspetta che le dita si fermino, ma non più di 0,4 s, e solo se l'ultimo ha fermato la mappa (giro 164: con 0,7 s per ognuno di 400
     materiali, a mappa in uso ci volevano 79 s). Intanto si preparano i prossimi. Ogni voce di CODA è un gruppo di materiali con lo stesso programma */
  const CODA=[];let svelando=null;const fotogramma=()=>new Promise(r=>{requestAnimationFrame(t=>r(t));setTimeout(r,200)});
  const svela=async()=>{let g=1,minimo=1e3,scatto=1e3;while(CODA.length){await quieto(scatto<60?60:400);const t=performance.now();CODA.splice(0,inUso()?1:g).forEach(rp.svela);sporco=true;await fotogramma();await fotogramma();
    /* se il telefono li disegna senza fermarsi (programmi già in memoria) il gruppo cresce; a mano ferma almeno tre per volta */
    const dt=performance.now()-t;scatto=dt;minimo=Math.min(minimo,dt);g=dt<minimo+25?Math.min(g*2,16):3}svelando=null};
  const passo=async L=>{const t=performance.now(),r=await rp.completa(L,n);resta=r[1];if(window.tempoVisibile){CODA.push(...r[0]);svelando??=svela()}else r[0].forEach(rp.svela);const dt=performance.now()-t;n=dt<400?Math.min(n*2,32):Math.max(MINIMO,n>>1);sporco=true;return dt};
  if(rp)rp.inUso=inUso;
  if(A_BOZZA){rp.luciBozza(lights([EMISFERO,sun]));const L=await rp.abbozza(S);DA_FARE.set(PRIMA,L);
    for(const t=performance.now();L.size&&resta>.1&&performance.now()-t<1500;)await passo(L)}
  else await prepara(S).catch(e=>console.warn('compileAsync',e));
  /* snella: del patio, per ora, solo la facciata alta che si vede da fuori */
  AT.CARICHI.libera(SNELLA?/muro_facciata|esterno|tufo|intonaco/:null);$('load').remove();size();inquadraOmbre(true);R.setAnimationLoop(frame);window.tempoVisibile=performance.now()|0;if(SNELLA)parent.postMessage({mappa:'visibile'},'*');/* diagnostica: ms dall'apertura alla mappa visibile */
  window.motore=R.backend.isWebGPUBackend?'WebGPU':'WebGL2';const sec=ms=>(ms/1000).toFixed(1).replace('.',',')+' s',riga=x=>UI?.tempi('Motore grafico '+window.motore+', aperta in '+sec(window.tempoVisibile)+x);riga('');UI?.aperta();   /* i tempi in fondo alla pagina: li legge Francesco dal suo telefono */
  const tutteLeOmbre=()=>{LUCI.traverse(l=>{if(l.isLight&&l.castShadow)l.shadow.needsUpdate=true});ombre()};
  const lontana=a=>{const c=centro(a);return Math.hypot(c.x-ctl.target.x,c.z-ctl.target.z)},vicina=l=>l.reduce((m,x)=>lontana(x)<lontana(m)?x:m);
  const finita=id=>{if(!DA_FARE.get(id)?.size){DA_FARE.delete(id);tappa(id,'pronta')}};
  /* se i programmi sono in memoria si finisce prima la stanza che si guarda; altrimenti prima tutte le stanze in bozza, poi una alla volta quelle vere */
  if(A_BOZZA){for(const L=DA_FARE.get(PRIMA);L.size&&await passo(L)<400;);finita(PRIMA)}else tappa(PRIMA,'pronta');
  /* versione snella: qui ci si ferma finché le altre stanze non servono (giro 199) */
  if(servono){tutteLeOmbre();for(const L=DA_FARE.get(PRIMA);L?.size;)await passo(L);while(svelando)await svelando;finita(PRIMA);while(AT.CARICHI.foto){await pausa();await fotogramma();sporco=true}ombre();window.riposo=performance.now()|0;parent.postMessage({mappa:'pronta'},'*');postMessage({memoria:1},location.origin);await servono;AT.CARICHI.libera()}
  for(;;){const manca=Object.values(AMB).filter(a=>GIOCO?.aTappe?!a.pronta:!a.grp.visible);if(!manca.length)break;await pausa();await quieto(800);
    const a=GIOCO?.prossima?.(manca)||vicina(manca),id=a.id;
    await costruisciStanza(id,()=>pausa().then(()=>quieto(800)));if(GIOCO?.aTappe)await GIOCO.stanza(id);
    /* le sale hanno le lampade: di sera la loro bozza non è buia come fuori (giro 199) */
    if(SNELLA&&(CHIUSE.includes(id)||id==='zona-forni'))a.grp.traverse(m=>{if(m.isMesh)[].concat(m.material).forEach(x=>{x.userData.sala=true})});
    if(A_BOZZA)DA_FARE.set(id,await rp.abbozza(ATTESA,a.grp));else{await prepara(ATTESA).catch(()=>{});await prepara(a.grp).catch(e=>console.warn('compileAsync',id,e))}
    [...ATTESA.children].forEach(o=>INTERO.attach(o));a.pronta=a.grp.visible=true;tutteLeOmbre();poiVai(id);
    if(A_BOZZA)finita(id);else tappa(id,'pronta')}
  if(avviso.startsWith('Apro'))avvisoFino=0;
  if(A_BOZZA)tappa('bozza','pronta');
  while(DA_FARE.size){await quieto(500);const id=DA_FARE.has(ID)?ID:vicina([...DA_FARE.keys()].map(k=>AMB[k])).id;await passo(DA_FARE.get(id));finita(id)}
  while(svelando)await svelando;
  await attendiCaricamenti();tappa('scaricamenti','finiti');
  /* prima le ombre, poi (al fotogramma dopo) la ripresa per i vetri che specchiano, stanza per stanza */
  ombre();requestAnimationFrame(()=>{Object.values(AMB).forEach(a=>a.catturaRiflessi?.());requestAnimationFrame(()=>requestAnimationFrame(()=>{window.pronto=copertiPronti=true;sporco=true;riga(', completa in '+sec(performance.now())+' ('+tappe.filter(t=>t[1]!=='costruita').map(t=>t[0]+' '+sec(t[2])).join(', ')+', '+(R._pipelines?.caches.size||0)+' programmi'+(Q.get('primavolta')?', come la prima volta':'')+')');
    /* a mappa completa, in sottofondo, i programmi di ciò che finora era fuori dall'inquadratura: così girando la vista non ci si ferma (giro 146) */
    if(rp?.prepara)(async()=>{for(const g of [AMB[ID].grp,INTERO,...Object.values(AMB).map(a=>a.grp)]){await rp.prepara(g,true);await pausa()}window.preparato=performance.now()|0})().catch(e=>console.warn('compileAsync',e))}))})
}catch(e){window.guasto(e)}
