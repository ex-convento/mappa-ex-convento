/* ===== MOTORE della MAPPA NUOVA (nuova/index.html): la mappa unica dell'Ex Convento verso lo stile realistico (PERCORSO.md giro 33).
   È il motore di index.html portato su three.js 0.187 con il renderer WebGPU (ripiega da solo su WebGL2) e la luce della prova:
   sole fisso con ombre, cielo azzurro, luce diffusa, post-produzione (GTAO, bloom, grading, FXAA).
   Le stanze ancora disegnate (Laboratorio, zona forni, esterno) sono gli stessi file della mappa (../stanze/<id>.js) con gli stessi testi
   (../contenuti/<id>.json): cambiano solo i materiali, da "fumetto" a fisici. Le stanze già rifatte realistiche (oggi il patio) sono moduli
   in prova/stanze/ e ricevono gli attrezzi di prova/attrezzi.js; della stanza disegnata usano solo la descrizione per la mappa
   (posizione, porte, viste, riquadro "dentro"). */
import * as T from 'three/webgpu';
import {pass,mrt,output,normalView,renderOutput,Fn,vec3,vec4,float,uniform,mix,smoothstep,dot,screenUV} from 'three/tsl';
import {ao} from 'three/addons/tsl/display/GTAONode.js';
import {denoise} from 'three/addons/tsl/display/DenoiseNode.js';
import {bloom} from 'three/addons/tsl/display/BloomNode.js';
import {fxaa} from 'three/addons/tsl/display/FXAANode.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const V=new URL(import.meta.url).searchParams.get('v')||'dev';
const Q=new URLSearchParams(location.search);
/* i file delle stanze disegnate sono script classici scritti per three.js 0.147: usano THREE come variabile globale
   e t.encoding = THREE.sRGBEncoding per le texture a colori (oggi colorSpace) */
const THREE={...T,sRGBEncoding:3001};window.THREE=THREE;
Object.defineProperty(T.Texture.prototype,'encoding',{configurable:true,get(){return this.colorSpace===T.SRGBColorSpace?3001:3000},set(v){if(v===3001)this.colorSpace=T.SRGBColorSpace}});
/* stanze già rifatte nello stile realistico: id → modulo (la descrizione per la mappa resta in ../stanze/<id>.js) */
const REALISTICHE={patio:'../prova/stanze/patio.js'};
/* layer della camera: i muri delle stanze realistiche nascosti dallo spaccato passano qui; il sole li vede ancora (ombre ferme) */
const NASCOSTO=1;
/* ===== MOTORE della mappa: rendering, stile, interazione, schede.
   Ogni stanza è descritta in stanze/<id>.js (geometria, oggetti, etichette); i suoi TESTI in contenuti/<id>.json.
   Per aggiungere una stanza: aggiungi il suo id ad AMBIENTI (vedi docs/NUOVA-STANZA.md).
   Tutte le stanze stanno nella stessa scena (mappa unica): ognuna in un suo gruppo, spostato e ruotato rispetto al
   Laboratorio, che fa da riferimento (def.posizione). La stanza "attiva" è quella di cui si vedono testi, zone ed etichette. ===== */
const AMBIENTI=['laboratorio','patio','zona-forni','esterno'];
let ID=(q=>AMBIENTI.includes(q)?q:AMBIENTI[0])(Q.get('stanza'));
const CONTENUTI=id=>`../contenuti/${id}.json`;
const DEF={},AMB={};let cur=null;   /* descrizioni registrate, stato di ogni stanza, stanza attiva */
let room=null,CT=null,ZONES=[],ZBY={};
function usa(a){cur=a;room=a.def;CT=a.CT;ZONES=a.ZONES;ZBY=a.ZBY}
const zoneData=n=>ZBY[n]||(ZBY[n]={n,name:'Zona '+n,desc:'',fare:'',tag:(room.etichette||{})[n]||[],objs:[],slots:false});
function applyContent(c){CT=Object.assign(CT,c||{});
  ZONES=(CT.zone||[]).map(z=>{const n=String(z.numero),o=zoneData(n);Object.assign(o,{name:z.nome||('Zona '+n),desc:z.descrizione||'',fare:z.cosaSiFaQui||''});return o});
  if(!ZONES.length)ZONES=Object.keys(room.etichette||{}).map(zoneData);cur.ZONES=ZONES;}
const el=(k,f)=>((CT.elementi||{})[k]||{})[f]||'';


const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>n.toFixed(2).replace('.',',');
const nomeDa=(id,st)=>(st&&st.nome)||id[0].toUpperCase()+id.slice(1);
function renderTexts(){const st=CT.stanza||{};
  $('cerr').hidden=!cur.cerr;$('cpath').textContent=CONTENUTI(cur.id);$('zl').parentElement.hidden=!ZONES.length;
  $('rname').textContent=nomeDa(cur.id,st);cv.setAttribute('aria-label','Modello 3D: '+nomeDa(cur.id,st));$('ruso').textContent=st.descrizione||'';
  $('kpi').innerHTML=(st.numeri||[]).map(k=>`<div><div class="num">${esc(k.valore)} <small>${esc(k.unita)}</small></div><div class="l">${esc(k.etichetta)}</div></div>`).join('');
  $('rows').innerHTML=(st.caratteristiche||[]).map(r=>`<li><span>${esc(r.voce)}</span><b>${esc(r.valore)}</b></li>`).join('');
  $('zl').innerHTML=ZONES.map(z=>`<button data-z="${esc(z.n)}"><b>${esc(z.n)}</b>${esc(z.name)}</button>`).join('');}
/* selettore degli ambienti: un pulsante per stanza, il nome viene dal suo file contenuti; porta la vista sulla stanza */
function renderSelettore(){const nav=$('rooms'),span=nav.querySelector('span');
  nav.querySelectorAll('button').forEach(b=>b.remove());
  AMBIENTI.filter(id=>AMB[id]).forEach(id=>{const b=document.createElement('button');b.type='button';b.dataset.room=id;b.classList.toggle('on',id===ID);
    b.textContent=nomeDa(id,AMB[id].CT.stanza);if(id===ID)b.setAttribute('aria-current','page');
    b.onclick=()=>{if(id!==ID)attiva(id,true)};nav.insertBefore(b,span)});
  span.hidden=AMBIENTI.length>1;}

const cv=$('c'),stage=$('stage');
const tagBox=$('tags'),TAGS=[];
/* etichetta sopra la mappa; p in coordinate della stanza che si sta costruendo */
function tag(txt,p,cls,on,zona){const t=document.createElement(on?'button':'div');t.className='tag'+(cls?' '+cls:'');t.textContent=txt;if(on){t.type='button';t.onclick=on}tagBox.appendChild(t);
  const v=new THREE.Vector3(...p);cur.grp.updateMatrixWorld(true);cur.grp.localToWorld(v);TAGS.push({el:t,v,cls:cls||'',zona,amb:cur.id})}
const telefono=matchMedia('(pointer:coarse)').matches||innerWidth<700;
/* ?gl=1 forza il ripiego WebGL2 */
const R=new THREE.WebGPURenderer({canvas:cv,antialias:false,forceWebGL:Q.get('gl')==='1'});await R.init();
if(R.backend.isWebGPUBackend&&R.backend.device)R.backend.device.lost.then(info=>{if(info.reason!=='destroyed'&&Q.get('gl')!=='1'){Q.set('gl','1');location.search=Q.toString()}});
const pixel=()=>Math.min(devicePixelRatio,telefono?2:1.5);R.setPixelRatio(pixel());
R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=+(Q.get('esp')||1.25);
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;
const S=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(42,1,+(Q.get("near")||0.05),400);
const ctl=new OrbitControls(cam,cv);
ctl.enableDamping=true;ctl.maxPolarAngle=Math.PI*0.49;ctl.minDistance=1.2;ctl.maxDistance=46;
let sporco=true;const sporca=()=>{sporco=true};ctl.addEventListener('change',sporca);ctl.addEventListener('end',()=>setTimeout(()=>inquadraOmbre(),300));
/* cielo azzurro uniforme attorno a tutto il convento */
const CM=[-4,0,-11];   /* centro della mappa (coordinate del Laboratorio) */
{const cielo=new THREE.Mesh(new THREE.SphereGeometry(180,16,8),new THREE.MeshBasicMaterial({color:+(Q.get('cielo')||0x6fa8dc),side:THREE.BackSide,fog:false,toneMapped:false}));cielo.position.set(...CM);S.add(cielo)}
/* terreno attorno al convento (sotto i pavimenti delle stanze): riceve le ombre degli edifici */
{const t=new THREE.Mesh(new THREE.CircleGeometry(170,48),new THREE.MeshStandardMaterial({color:0xb9b2a6,roughness:1}));t.rotation.x=-Math.PI/2;t.position.set(CM[0],-.03,CM[2]);t.receiveShadow=true;S.add(t)}
{const pm=new THREE.PMREMGenerator(R);S.environment=pm.fromScene(new RoomEnvironment(),0.04,.1,100,{size:64}).texture;S.environmentIntensity=.35;pm.dispose()}
/* luce diffusa: cielo sopra, rimbalzo caldo da sotto */
S.add(new THREE.HemisphereLight(0xcddbee,0xdcae82,+(Q.get('emi')||.8)));
/* sole fisso (quello del patio: alto, perché entri nel cortile e gli oggetti facciano ombra). La mappa delle ombre non copre più tutto il convento:
   si stringe attorno al punto guardato, tanto più quanto più si è vicini, così da vicino le ombre sono nette.
   Si ridisegna solo quando la vista si ferma lontano da dove era stata disegnata. ?sole=az,alt per provarne un altro */
const sun=new THREE.DirectionalLight(0xffe8cc,3.4),dirSole=new THREE.Vector3(),cOmbra=new THREE.Vector3(1e9,0,0);let hOmbra=0;
const ombre=()=>{sun.shadow.needsUpdate=true;sporco=true};
/* centro e mezzo lato della mappa delle ombre: il centro va a passi di 64 pixel della mappa, così le ombre non tremano */
function inquadraOmbre(forza){const d=cam.position.distanceTo(ctl.target),h=Math.max(6,Math.min(26,Math.ceil(d*.9))),t=ctl.target,
    px=2*h/sun.shadow.mapSize.x*64,c=new THREE.Vector3(Math.round(t.x/px)*px,0,Math.round(t.z/px)*px);
  if(!forza&&h===hOmbra&&c.distanceTo(cOmbra)<h*.3)return;
  hOmbra=h;cOmbra.copy(c);sun.target.position.copy(c);sun.position.copy(c).addScaledVector(dirSole,40);
  Object.assign(sun.shadow.camera,{left:-h,right:h,top:h,bottom:-h});sun.shadow.camera.updateProjectionMatrix();ombre()}
window.sole=(az,alt)=>{const a=THREE.MathUtils.degToRad(az),e=THREE.MathUtils.degToRad(alt);
  dirSole.set(Math.cos(e)*Math.cos(a),Math.sin(e),Math.cos(e)*Math.sin(a));inquadraOmbre(true)};
sun.castShadow=true;sun.shadow.mapSize.setScalar(telefono?2048:4096);sun.shadow.bias=-0.0003;sun.shadow.normalBias=0.02;sun.shadow.radius=1;
sun.shadow.autoUpdate=false;sun.shadow.camera.layers.enableAll();
Object.assign(sun.shadow.camera,{near:1,far:90});
{const q=(Q.get('sole')||'').split(',').map(Number);window.sole(...(q.length===2&&q.every(isFinite)?q:[-100,65]))}
S.add(sun,sun.target);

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
const TX={
  marble:canvasTex(512,(g,s)=>{g.fillStyle='#f6f5f2';g.fillRect(0,0,s,s);clouds(g,s,7,['176,178,182','208,209,211'],26,90,.22);
    veins(g,s,17,'rgba(95,98,104,.55)',7,1.1);veins(g,s,27,'rgba(150,152,158,.35)',8,.8)},0.55),
  marbleG:canvasTex(512,(g,s)=>{g.fillStyle='#707274';g.fillRect(0,0,s,s);clouds(g,s,9,['90,92,95','140,142,145'],30,80,.35);
    veins(g,s,19,'rgba(235,236,238,.55)',9,1.2);veins(g,s,29,'rgba(200,202,205,.35)',8,.8)},0.55),
  wwood:canvasTex(256,(g,s)=>{g.fillStyle='#f1ede4';g.fillRect(0,0,s,s);const q=rnd(31);
    for(let i=0;i<8;i++){const y=q()*s,p=[];for(let x=-10;x<=s+10;x+=24)p.push([x,y+Math.sin(x/50+i)*4]);stroke(g,p,'rgba(190,176,150,.35)',1.2+q()*1.2)}},2),
  pine:canvasTex(256,(g,s)=>{g.fillStyle='#ddb072';g.fillRect(0,0,s,s);const q=rnd(11);
    for(let i=0;i<9;i++){const y=q()*s,p=[];for(let x=-10;x<=s+10;x+=24)p.push([x,y+Math.sin(x/50+i)*4]);stroke(g,p,'rgba(160,104,52,.45)',1.4+q()*1.5)}},2),
  tiles:canvasTex(512,(g,s)=>{g.fillStyle='#eadcc0';g.fillRect(0,0,s,s);const q=rnd(5);
    for(let i=0;i<2;i++)for(let j=0;j<2;j++){g.fillStyle=`rgba(255,250,238,${.15+q()*.25})`;g.fillRect(i*s/2+6,j*s/2+6,s/2-12,s/2-12)}
    g.strokeStyle='#cdb994';g.lineWidth=5;[0,s/2,s].forEach(v=>{stroke(g,[[v,0],[v,s]],'#cfbc98',5);stroke(g,[[0,v],[s,v]],'#cfbc98',5)})},1/0.84),
  plaster:canvasTex(1024,(g,s)=>{g.fillStyle='#efece6';g.fillRect(0,0,s,s);clouds(g,s,41,['224,219,210','252,251,248'],70,150,.4);
    clouds(g,s,43,['204,182,140'],4,70,.13);const q=rnd(47);
    for(let i=0;i<2600;i++){const x=q()*s,y=q()*s,r=.5+q()*1.3;g.fillStyle=q()<.5?'rgba(165,158,147,.22)':'rgba(255,255,255,.4)';g.beginPath();g.arc(x,y,r,0,7);g.fill()}},0.2),
  tufo:canvasTex(512,(g,s)=>{g.fillStyle='#d9b57c';g.fillRect(0,0,s,s);const q=rnd(13);
    for(let r=0;r<6;r++){const y=r*s/6;stroke(g,[[0,y],[s,y]],'rgba(170,128,72,.35)',2);for(let c=0;c<3;c++){const x=(c+(r%2)*.5)*s/3;stroke(g,[[x,y],[x,y+s/6]],'rgba(170,128,72,.3)',2)}}
    mottle(g,40,40,['#cfa86c','#e2c08b'],.3,13)},0.5),
  /* pietra leccese (tufo) intonacata di rosa, antica: grana fitta, porosità, corsi di conci appena visibili sotto l'intonaco.
     Una piastrella = 2 × 2 m (8 corsi da 25 cm, conci da 50 cm sfalsati); la usano la facciata del patio e tutto l'esterno */
  rosa:canvasTex(512,(g,s)=>{g.fillStyle='#d99a86';g.fillRect(0,0,s,s);
    clouds(g,s,71,['236,184,166','196,128,108'],14,150,.10);
    const q=rnd(73),c=s/8;
    for(let r=0;r<8;r++){const y=r*c;for(let k=0;k<4;k++){const x=((k+(r%2)*.5)*s/4)%s;
        g.fillStyle=`rgba(${q()<.5?'240,200,180':'170,105,85'},${.03+q()*.05})`;g.fillRect(x,y,s/4,c);if(x+s/4>s)g.fillRect(x-s,y,s/4,c);
        stroke(g,[[x,y],[x,y+c]],'rgba(150,90,72,.24)',1.6)}
      stroke(g,[[0,y],[s,y]],'rgba(150,90,72,.26)',1.8)}
    for(let i=0;i<22000;i++){const x=q()*s,y=q()*s,v=q();g.fillStyle=v<.45?`rgba(120,70,55,${.08+q()*.14})`:v<.9?`rgba(255,235,220,${.08+q()*.16})`:`rgba(90,50,40,${.2+q()*.2})`;
      const r=v<.9?.6+q()*1.1:.8+q()*1.6;g.beginPath();g.arc(x,y,r,0,7);g.fill()}},0.5),
  /* lastre di pietra irregolari (pavimento di zona forni e patio) */
  lastre:canvasTex(512,(g,s)=>{g.fillStyle='#cfc6b6';g.fillRect(0,0,s,s);const q=rnd(61);clouds(g,s,63,['186,176,160','222,214,200'],30,70,.35);
    let y=0;while(y<s){const h=s/5*(.8+q()*.5);let x=-q()*s/3;while(x<s){const w=s/3.2*(.7+q()*.7);stroke(g,[[x,y],[x,y+h]],'rgba(120,108,92,.55)',3);x+=w}stroke(g,[[0,y],[s,y]],'rgba(120,108,92,.55)',3);y+=h}
    mottle(g,300,3,['#a89c8a','#e6dfd2'],.35,67)},0.45)
};
const GM=(()=>{const t=new THREE.DataTexture(new Uint8Array([118,104,96,255,192,184,176,255,255,255,255,255]),3,1,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t})();
/* materiali fisici (nella mappa disegnata erano "a fumetto", con i contorni): stessi colori e texture, rugosità 0,85 se la stanza non la dice */
const std=(o)=>velato(new THREE.MeshStandardNodeMaterial(Object.assign({roughness:.85},o)));
/* un materiale trasparente (muri che si dissolvono) non scrive la sua normale per il GTAO: lascia quella di ciò che sta dietro,
   come fa con la profondità; altrimenti normali e profondità non combaciano e il GTAO riempie il muro di puntini */
function velato(m){if(m.transparent&&m.isNodeMaterial){m.mrtNode=mrt({normal:vec4(normalView,0)});m.needsUpdate=true}return m}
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
const mk=(k,c)=>MK[k](c);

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

const pick=[];let selKey=null;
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
  me.castShadow=['table','chair'].includes(pt.k);me.receiveShadow=pt.k!=='window';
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
function selezionabile(obj,ud){obj.traverse(o=>{if(o.isMesh){o.userData={...ud};pick.push(o)}});return obj}
/* tavolo semplice: piano spesso 4 cm a quota h, quattro gambe di lato s agli angoli */
function tavolo(p,x0,x1,z0,z1,h,piano,gambe=piano,s=.04){
  B(p,x1-x0,.04,z1-z0,piano,(x0+x1)/2,h-.04,(z0+z1)/2);
  [[x0+s,z0+s],[x1-s,z0+s],[x0+s,z1-s],[x1-s,z1-s]].forEach(([x,z])=>B(p,s,h-.04,s,gambe,x,0,z))}
/* ripiano cliccabile di uno scaffale: titolo e descrizione da contenuti → scaffali → modulo */
function ripiano(zona,modulo,i){const r=((CT.scaffali||{})[modulo]||[])[i]||{};zoneData(zona).slots=true;
  return{zona,modulo,i,title:r.titolo||('Ripiano '+(i+1)),desc:r.descrizione||'',meshes:[]}}
/* attrezzi a disposizione dei file delle stanze: S è il gruppo della stanza (coordinate della stanza) */
function registraMuro(a,me){me.updateMatrix();me.geometry.computeBoundingBox();const c=new THREE.Vector3();me.geometry.boundingBox.getCenter(c);c.applyMatrix4(me.matrix);a.walls.push({me,c})}
/* oggetti appesi a un muro (finestre, porte): si dissolvono con lui; c = punto del muro nelle coordinate della stanza */
/* materiali propri e trasparenti per un pezzo che si dissolve (op0: l'opacità di partenza) */
function trasparente(o){o.material=[].concat(o.material).map(m=>{m=m.clone();m.userData.op0=m.transparent?m.opacity:1;m.transparent=true;return velato(m)});if(o.material.length===1)o.material=o.material[0]}
function sulMuro(a,obj,c){obj.traverse(o=>{if(o.isMesh){trasparente(o);a.walls.push({me:o,c:new THREE.Vector3(...c),appeso:true})}})}
/* pezzi dell'esterno (facciate, tetti, terrazze): interi da lontano; avvicinando la camera (zoom) sfumano tutti insieme,
   a poco a poco, fino a lasciar vedere dentro (vedi SFUMA); i tetti spariscono anche nella vista dall'alto.
   copre = id delle stanze coperte: nella vista "Dentro" sparisce ciò che copre la stanza in cui si è.
   tetto = 'muro': muro esterno addossato a una stanza, sfuma solo quando sta tra la camera e la stanza (come i muri dello scan);
   nella vista "Dentro" e con la camera dentro una delle stanze coperte resta pieno */
function esterno(a,obj,copre=[],tetto=false){obj.traverse(o=>{if(!o.isMesh)return;trasparente(o);o.castShadow=false;
  let w=a.walls.find(w=>w.me===o);if(!w)a.walls.push(w={me:o,c:new THREE.Vector3()});Object.assign(w,{copre:[].concat(copre),tetto})})}
/* quanta mappa entra nello schermo (metri, sul lato corto, al punto che la camera guarda): così telefono e computer
   si comportano allo stesso modo. Oltre "lontano" l'esterno è pieno, sotto "vicino" è quasi sparito, in mezzo sfuma.
   Tetti e terrazze sfumano un po' prima dei muri (tetti: metri in più), tranne quando è attivo l'esterno */
const LIMITI=[-18,10,-34,12];   /* x min, x max, z min, z max del centro della vista: spostandola non si perde la mappa */
const SFUMA={lontano:21,vicino:15.5,tetti:4};
/* la camera è dentro la stanza id (il suo riquadro "dentro")? allora i muri esterni in modo 'muro' restano pieni */
const vD=new THREE.Vector3(),dentroDi=id=>{const r=AMB[id];return!!(r&&r.def.dentro&&r.def.dentro(r.grp.worldToLocal(vD.copy(cam.position))))};
function campo(){return 2*cam.position.distanceTo(ctl.target)*Math.tan(cam.fov*Math.PI/360)*Math.min(1,cam.aspect)}
function sfuma(m,v,l){const s=Math.max(0,Math.min(1,(m-v)/(l-v)));return 0.04+0.96*s*s*(3-2*s)}
/* estremi orizzontali di un muro, in coordinate del mondo: servono a capire se il muro taglia la linea di vista */
function estremi(me){me.updateWorldMatrix(true,false);if(!me.geometry.boundingBox)me.geometry.computeBoundingBox();const b=me.geometry.boundingBox,P=[];
  [[b.min.x,b.min.z],[b.max.x,b.min.z],[b.min.x,b.max.z],[b.max.x,b.max.z]].forEach(([x,z])=>P.push(new THREE.Vector3(x,b.min.y,z).applyMatrix4(me.matrixWorld)));
  let m=[P[0],P[1]],d=-1;for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){const e=Math.hypot(P[i].x-P[j].x,P[i].z-P[j].z);if(e>d){d=e;m=[P[i],P[j]]}}return m}
const strumenti=a=>({S:a.grp,B,C,mk,std,MK,TX,GM,rnd,canvasTex,mottle,stroke,veins,clouds,zone,pick,tag,ripiano,selectSlot,selezionabile,tavolo,volte:a.volte,sospesi:a.sospesi,
  niche:(...x)=>niche(a,...x),
  /* gruppo vuoto, già posizionato, dentro la stanza (o dentro p) */
  gruppo:(x=0,y=0,z=0,p=a.grp)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g},
  /* muro disegnato a mano che si dissolve come quelli dello scan */
  muro:me=>registraMuro(a,me),
  sulMuro:(obj,c)=>sulMuro(a,obj,c),
  esterno:(obj,copre,tetto)=>esterno(a,obj,copre,tetto),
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
const vista=(a,k)=>{const v=a.def.viste[k];return[a.grp.localToWorld(new THREE.Vector3(...v[0])).toArray(),a.grp.localToWorld(new THREE.Vector3(...v[1])).toArray()]};

/* etichette: porte (arancio) e zone (scure) */
function porte(){(room.doors||[]).forEach(d=>{
  const along=d.lungoZ??(d.wall==='ovest');
  const g=new THREE.PlaneGeometry(along?0.5:d.w,along?d.w:0.5);g.rotateX(-Math.PI/2);
  /* nelle stanze realistiche la piastra arancione stonava: resta invisibile (si tocca lo stesso), la porta si riconosce dall'etichetta */
  const me=new THREE.Mesh(g,REALISTICHE[cur.id]?new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}):new THREE.MeshBasicMaterial({color:0xd8642e}));
  const y0=d.y0||0;me.position.set(d.p[0],y0+0.02,d.p[2]);me.userData={k:'door',id:d.id,d};cur.grp.add(me);pick.push(me);
  tag(d.id,[d.p[0],y0+d.h*.6,d.p[2]]);
})}


/* selezione */
function meshesOf(key){if(!key)return[];const out=[];
  const objs=key.startsWith('z:')?ZBY[key.slice(2)].objs:[key.obj];
  objs.forEach(o=>o.traverse(m=>{if(m.isMesh)out.push(m)}));return out}
function glow(list,on,c=0x6a2408){list.forEach(o=>[].concat(o.material).forEach(m=>{if(!m.emissive)return;if(m.userData.e===undefined)m.userData.e=m.emissive.getHex();m.emissive.setHex(on?c:m.userData.e)}))}
let selList=[];
let focus=null;
function focusOn(n){
  const box3=new THREE.Box3();ZBY[n].objs.forEach(o=>box3.expandByObject(o));
  const c=box3.getCenter(new THREE.Vector3()),sz=box3.getSize(new THREE.Vector3());
  const rc=centro(cur);let dir=new THREE.Vector3(rc.x-c.x,0,rc.z-c.z);if(dir.length()<0.8)dir.set(0.25,0,1).transformDirection(cur.grp.matrixWorld);dir.normalize();
  const dz=(room.direzioneZoom||{})[n];if(dz)dir.set(...dz).transformDirection(cur.grp.matrixWorld);
  const span=Math.max(sz.x,sz.z,sz.y),dist=(span*0.95+1.6)*1.25;
  setOn('');out();focus=n;
  fly([c.x+dir.x*dist,c.y+Math.max(.9,dist*.45),c.z+dir.z*dist],[c.x,c.y*0.8,c.z]);
}
function selectZone(n,noFly){
  glow(selList,false);const z=ZBY[n];selList=[];
  document.querySelectorAll('#zl button').forEach(b=>b.classList.toggle('on',b.dataset.z===n));
  const box=$('sel');box.hidden=false;
  box.innerHTML=`<div class="k">Zona ${esc(z.n)}</div><h3>${esc(z.name)}</h3><p>${esc(z.desc)}</p>`+(z.fare?`<p><b>Cosa si fa qui:</b> ${esc(z.fare)}</p>`:'')+(z.slots?'<p><b>Tocca un ripiano per vedere cosa contiene.</b></p>':'');mirror();
  if(!noFly&&!inside)focusOn(n);
}
function selectSlot(sl){
  glow(selList,false);selList=sl.meshes;glow(selList,true,0x5a2006);
  const box=$('sel');box.hidden=false;
  box.innerHTML=`<div class="k">Scaffale ${esc(sl.modulo)} · ripiano ${sl.i+1} dal basso</div><h3>${esc(sl.title)}</h3><p>${esc(sl.desc)}</p>`;mirror();
}
function mirror(){const o=$('ov');o.innerHTML='<button class="x" aria-label="Chiudi">×</button>'+$('sel').innerHTML;o.classList.add('show');stage.classList.add('ov');o.querySelector('.x').onclick=closeOv}
function closeOv(){$('ov').classList.remove('show');stage.classList.remove('ov')}
function clearSel(){closeOv();glow(selList,false);selList=[];focus=null;$('sel').hidden=true;document.querySelectorAll('#zl button').forEach(b=>b.classList.remove('on'))}
const NAMES={table:'Tavolo',window:'Finestra',cassa:'Cassa audio',quadro:'Quadro elettrico',estintore:'Estintore',bacheca:'Bacheca'};
function select(hit){
  if(!hit){clearSel();return}
  let ga=hit;while(ga&&!ga.userData.amb)ga=ga.parent;if(ga&&ga.userData.amb!==cur.id)attiva(ga.userData.amb);
  if(hit.userData.slot){const sl=hit.userData.slot;if(focus===sl.zona)return selectSlot(sl);return selectZone(sl.zona)}
  let o=hit;while(o&&!o.userData.zone&&o.parent)o=o.parent;
  if(o&&o.userData.zone)return selectZone(o.userData.zone,focus===o.userData.zone);
  const u=hit.userData;clearSel();const box=$('sel');box.hidden=false;
  if(u.k==='door'){box.innerHTML=`<div class="k">Porta · parete ${esc(u.d.wall)}</div><h3>${esc(u.id)}</h3><p>Larghezza ${fmt(u.d.w)} m · altezza ${fmt(u.d.h)} m<br>Collega a: ${esc(((CT.porte||{})[u.id]||{}).collegaA||'da indicare')}${((CT.porte||{})[u.id]||{}).note?'<br>'+esc(CT.porte[u.id].note):''}</p>`;mirror();return}
  selList=[hit];glow(selList,true);const s=u.sz;
  const key=u.k==='window'?u.info:u.k;
  const name=el(key,'nome')||NAMES[u.k]||'Elemento';
  const txt=el(key,'descrizione')||(s?`Ingombro ${fmt(s[0])} × ${fmt(s[2])} m · altezza ${fmt(s[1])} m`:'');
  box.innerHTML=`<div class="k">${esc(el(key,'categoria')||'Elemento')}</div><h3>${esc(name)}</h3><p>${esc(txt)}</p>`;mirror();
}
$('zl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;selectZone(b.dataset.z);const r=stage.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)stage.scrollIntoView({behavior:'smooth',block:'start'})});

/* tocco / click */
const ray=new THREE.Raycaster(),ptr=new THREE.Vector2();let down=null;
cv.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];closeOv()});
cv.addEventListener('pointerup',e=>{
  if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)return;
  const r=cv.getBoundingClientRect();ptr.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);
  ray.setFromCamera(ptr,cam);
  const targets=[...pick],muri=new Set();Object.values(AMB).forEach(a=>{a.ZONES.forEach(z=>z.objs.forEach(o=>targets.push(o)));a.walls.forEach(w=>{if(!w.appeso)muri.add(w.me)})});
  const h=ray.intersectObjects(targets,true).filter(i=>!muri.has(i.object));
  /* doppio tocco (o doppio clic) fuori dagli oggetti: la vista si avvicina al punto toccato */
  const ora=performance.now(),doppio=!h.length&&ultimoTocco&&ora-ultimoTocco.t<350&&Math.hypot(e.clientX-ultimoTocco.x,e.clientY-ultimoTocco.y)<30;
  ultimoTocco=doppio||h.length?null:{t:ora,x:e.clientX,y:e.clientY};
  if(doppio&&!inside){avvicina();return}
  select(h.length?h[0].object:null);
});
let ultimoTocco=null;
function avvicina(){const p=ray.intersectObject(S,true).find(i=>i.object.visible&&i.object.isMesh&&[].concat(i.object.material)[0].opacity>0.5);
  const t=p?p.point:ctl.target.clone(),d=Math.max(ctl.minDistance*3,cam.position.distanceTo(ctl.target)*0.55),
    v=cam.position.clone().sub(ctl.target).normalize().multiplyScalar(d).add(t);fly(v.toArray(),t.toArray())}

/* viste */
let anim=null,inside=false;
let sblocca=()=>{};   /* versione incorporata: toglie il blocco dell'inclinazione (vedi sotto) */
function fly(pos,tgt){sblocca();anim={p0:cam.position.clone(),t0:ctl.target.clone(),p1:new THREE.Vector3(...pos),t1:new THREE.Vector3(...tgt),s:performance.now()}}
function setOn(id){['v3d','vtop','vin'].forEach(b=>$(b).classList.toggle('on',b===id))}
function out(){inside=false;setTimeout(size);ctl.minDistance=1.2;ctl.maxPolarAngle=Math.PI*0.49;ctl.rotateSpeed=1;ctl.enableZoom=true}
$('v3d').onclick=()=>{setOn('v3d');out();clearSel();fly(...vista(cur,'insieme'))};
$('vtop').onclick=()=>{setOn('vtop');out();clearSel();fly(...vista(cur,'alto'))};
$('vin').onclick=()=>{setOn('vin');clearSel();inside=true;size();ctl.minDistance=0.01;ctl.maxPolarAngle=Math.PI*0.95;ctl.rotateSpeed=-0.4;ctl.enableZoom=false;
  const [ex,ey,ez]=cur.grp.localToWorld(new THREE.Vector3(...room.viste.occhio)).toArray();fly([ex+0.02,ey,ez],[ex-0.2,ey,ez])};

function size(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;R.setPixelRatio(pixel());R.setSize(w,h,false);cam.aspect=w/h;sporco=true;
  cam.fov=inside?(w<560?62:50):(w<560?46:34);cam.updateProjectionMatrix()}

const tmp=new THREE.Vector3(),tmp2=new THREE.Vector3(),hintEl=$('hint');
/* versione incorporata: la mappa non deve bloccare lo scorrimento della pagina che la contiene.
   Telefono: un dito in verticale scorre la pagina, di lato ruota; due dita per zoom e spostamento.
   Computer: la rotella scorre la pagina; Ctrl (⌘ su Mac) + rotella, o il pizzico sul trackpad, fa lo zoom. */
const TOCCO=matchMedia('(pointer:coarse)').matches;let avviso='',avvisoFino=0;
if(EMBED){cv.style.touchAction='pan-y';stage.appendChild($('rooms'));
  stage.addEventListener('wheel',e=>{if(inside)return;ctl.enableZoom=e.ctrlKey||e.metaKey;if(!ctl.enableZoom){avviso='Tieni premuto Ctrl (⌘ su Mac) e usa la rotella per lo zoom';avvisoFino=Date.now()+1800}},{capture:true,passive:true});
  cv.addEventListener('pointerdown',()=>{if(!inside)ctl.enableZoom=true},true);
  /* con un dito l'inclinazione resta ferma: lo scorrimento verticale va alla pagina e non inclina la vista (per inclinarla: 3D / Dall'alto);
     il blocco resta qualche istante dopo il gesto, finché finisce l'inerzia; se il gesto diventa uno scorrimento della pagina
     (pointercancel), l'inerzia rimasta si azzera subito */
  const dita=new Set();let lim=null,tS=0;
  sblocca=()=>{clearTimeout(tS);if(lim){[ctl.minPolarAngle,ctl.maxPolarAngle]=lim;lim=null}};
  cv.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'||inside)return;dita.add(e.pointerId);clearTimeout(tS);
    if(!lim){lim=[ctl.minPolarAngle,ctl.maxPolarAngle];ctl.minPolarAngle=ctl.maxPolarAngle=ctl.getPolarAngle()}},true);
  const via=e=>{if(!dita.delete(e.pointerId))return;
    if(e.type==='pointercancel'){const d=ctl.enableDamping;ctl.enableDamping=false;ctl.update();ctl.enableDamping=d}
    if(!dita.size)tS=setTimeout(sblocca,1500)};
  cv.addEventListener('pointerup',via,true);cv.addEventListener('pointercancel',via,true);
  $('vfull').onclick=()=>window.open(location.pathname+'?stanza='+encodeURIComponent(ID),'_blank','noopener')}
/* dissolvenza di un muro verso l'opacità o; finché si muove, la scena va ridisegnata */
function fade(m,o){[].concat(m.material).forEach(x=>{const t=o*(x.userData.op0??1),d=(t-x.opacity)*0.15;if(Math.abs(d)>.0005){x.opacity+=d;sporco=true}x.depthWrite=x.opacity>0.9})}
function frame(t){
  if(telefono){const d=cam.position.distanceTo(ctl.target),k=inside?1:Math.max(0,Math.min(1,(22-d)/8));if(Math.abs(k-aoForza.value)>.01)aoForza.value=k}
  if(anim){sporco=true;let k=Math.min(1,(t-anim.s)/900);k=k<.5?2*k*k:1-(-2*k+2)**2/2;
    cam.position.lerpVectors(anim.p0,anim.p1,k);ctl.target.lerpVectors(anim.t0,anim.t1,k);if(k>=1){anim=null;inquadraOmbre()}}
  ctl.update();
  /* il centro della vista resta sopra il convento */
  if(!anim&&!inside){const t=ctl.target,x=Math.max(LIMITI[0],Math.min(LIMITI[1],t.x)),z=Math.max(LIMITI[2],Math.min(LIMITI[3],t.z)),y=Math.max(0,Math.min(8,t.y));
    if(x!==t.x||z!==t.z||y!==t.y){const d=tmp.set(x-t.x,y-t.y,z-t.z);t.add(d);cam.position.add(d);sporco=true}}
  const high=cam.position.y>20;
  /* per ogni stanza, nelle sue coordinate: le pareti tra la camera e il centro della stanza si dissolvono
     (non quando la camera guarda quasi dall'alto, come nella vista "Dall'alto") */
  /* i muri delle altre stanze si dissolvono anche quando stanno tra la camera e la stanza attiva */
  const cm=campo(),kEst=sfuma(cm,SFUMA.vicino,SFUMA.lontano),kTet=cur.id==='esterno'?kEst:sfuma(cm,SFUMA.vicino+SFUMA.tetti,SFUMA.lontano+SFUMA.tetti),ac=centro(cur),vx=ac.x-cam.position.x,vz=ac.z-cam.position.z,vl=vx*vx+vz*vz,lato=vl>(0.35*cam.position.y)**2;
  Object.values(AMB).forEach(a=>{const lc=a.grp.worldToLocal(tmp2.copy(cam.position)),[ox,oz]=a.def.centro||[0,0];
    const cx=lc.x-ox,cz=lc.z-oz,cl=Math.hypot(cx,cz)||1,within=a.def.dentro?a.def.dentro(lc):false;
    a.walls.forEach(w=>{
      if(w.copre){let op;
        if(inside)op=w.tetto!=='muro'&&w.copre.includes(cur.id)?0.04:1;
        else if(w.tetto==='muro'){const [e0,e1]=w.es||(w.es=estremi(w.me)),mx=(e0.x+e1.x)/2,mz=(e0.z+e1.z)/2;
          op=w.copre.some(dentroDi)?1:w.copre.some(id=>{const c=centro(AMB[id]),ax=mx-c.x,az=mz-c.z,bx=cam.position.x-c.x,bz=cam.position.z-c.z;return(ax*bx+az*bz)/((Math.hypot(ax,az)*Math.hypot(bx,bz))||1)>0.3})?kEst:1}
        else op=w.tetto?(high&&!lato?0.04:kTet):kEst;
        fade(w.me,op);w.me.visible=op>0.05||[].concat(w.me.material)[0].opacity>0.05;return}
      const wx=w.c.x-ox,wz=w.c.z-oz,wl=Math.hypot(wx,wz)||1,d=(wx*cx+wz*cz)/(wl*cl);
      let via=!inside&&!within&&d>0.3&&cl>0.35*lc.y;
      /* un muro lungo conta per tutta la sua lunghezza, non solo per il centro: 5 punti tra i due estremi */
      if(!via&&a!==cur&&!inside&&lato){const [e0,e1]=w.es||(w.es=estremi(w.me));
        for(let k=0;k<=4&&!via;k++){const f=k/4,px=e0.x+(e1.x-e0.x)*f-cam.position.x,pz=e0.z+(e1.z-e0.z)*f-cam.position.z,t=(px*vx+pz*vz)/vl;
          via=t>0.05&&t<0.97&&Math.hypot(px-t*vx,pz-t*vz)<1.6}}
      fade(w.me,via?0.1:1)});
    a.volte.forEach(v=>{fade(v,inside?1:high?0.0:a===cur?0.25:0.1);v.visible=v.material.opacity>0.02});
    a.sospesi.forEach(r=>{const v=inside||!high;if(r.visible!==v){r.visible=v;sporco=true}})});
  tagBox.style.visibility=inside?'hidden':'';
  if(!sporco){aggiornaSuggerimento();return}
  sporco=false;spaccato();rp?rp.render():R.render(S,cam);
  const W=stage.clientWidth,H=stage.clientHeight;
  let near=0;
  /* numeri delle zone e porte di tutte le stanze: compaiono avvicinandosi (pieni entro 15 m dalla camera, spariti oltre 18 m),
     qualunque sia la stanza attiva; i ripiani solo nella zona inquadrata */
  TAGS.forEach(d=>{let show=d.cls==='s'?d.amb===cur.id&&focus===d.zona:!focus,op=1;
    if(show&&d.cls!=='s'){op=Math.max(0,Math.min(1,(18-cam.position.distanceTo(d.v))/3));show=op>0}
    if(!show){d.el.style.display='none';return}
    tmp.copy(d.v).project(cam);if(tmp.z>=1){d.el.style.display='none';return}
    if(d.cls==='z')near++;
    d.el.style.left=(tmp.x+1)/2*W+'px';d.el.style.top=(1-tmp.y)/2*H+'px';d.el.style.display='';d.el.style.opacity=op;d.el.style.pointerEvents=op>.5?'':'none'});
  aggiornaSuggerimento(near)}
let nearUltimo=0;
function aggiornaSuggerimento(near=nearUltimo){nearUltimo=near;
  const ht=Date.now()<avvisoFino?avviso:EMBED&&!inside&&!focus?(TOCCO?(near?'Tocca un numero per aprire la zona':'Trascina di lato per ruotare · due dita per zoom e spostamento'):(near?'Tocca un numero per aprire la zona':'Trascina per ruotare · Ctrl + rotella per lo zoom')):inside?'Trascina per guardarti intorno':focus?(ZBY[focus].slots?'Tocca un ripiano per vedere cosa contiene':'Trascina per girare intorno · 3D per tornare alla vista intera'):!ZONES.length?(TOCCO?'Trascina per ruotare · pizzica o tocca due volte per avvicinarti':'Trascina per ruotare · rotella o doppio clic per avvicinarti'):near?'Tocca un numero per aprire la zona':'Avvicinati con lo zoom per vedere le zone, oppure scegline una dall\'elenco';
  if(hintEl.textContent!==ht)hintEl.textContent=ht;
}

/* avvio: carica le descrizioni di tutte le stanze (stanze/<id>.js) e i loro testi, poi gli scan */
const ro=new ResizeObserver(size);ro.observe(stage);
/* rende attiva una stanza: testi, zone, etichette, sole; con vola=true la vista ci si sposta */
function attiva(id,vola){const a=AMB[id];if(!a)return;clearSel();usa(a);ID=id;
  renderTexts();renderSelettore();
  if(vola){setOn('v3d');out();fly(...vista(a,'insieme'));history.replaceState(null,'','?'+(EMBED?'embed=1&':'')+'stanza='+encodeURIComponent(id))}}
/* spostando la vista a mano, la stanza su cui punta la camera diventa attiva (testi, zone, selettore): la mappa si naviga anche senza il selettore */
function stanzaInVista(){if(anim||focus||inside)return;const t=ctl.target;
  const id=Object.keys(AMB).find(k=>{const a=AMB[k];if(!a.def.dentro)return false;const p=a.grp.worldToLocal(new THREE.Vector3(t.x,1,t.z));return a.def.dentro(p)});
  if(id&&id!==cur.id)attiva(id)}
/* solo se il centro della vista si è spostato (trascinamento a due dita): un tocco su un oggetto non deve cambiare stanza */
let tIV=0;const t0IV=new THREE.Vector3();ctl.addEventListener('start',()=>t0IV.copy(ctl.target));
ctl.addEventListener('end',()=>{clearTimeout(tIV);tIV=setTimeout(()=>{if(ctl.target.distanceTo(t0IV)>0.3)stanzaInVista()},500)});
window.registraStanza=def=>{DEF[def.id]=def};
const carica=src=>new Promise(ok=>{const e=document.createElement('script');e.src=src;e.onload=ok;e.onerror=()=>{console.error('Stanza non trovata: '+src);ok()};document.head.appendChild(e)});
const VUOTO=()=>({stanza:{},porte:{},zone:[],scaffali:{},elementi:{}});

/* ---------- stanze realistiche: costruite dal loro modulo con gli attrezzi di prova/attrezzi.js, nel gruppo della stanza ----------
   Spaccato come nella prova: un muro sparisce (con ciò che vi è appeso) quando la camera, nelle coordinate della stanza, sta oltre il suo piano.
   Lati: {id, asse:'x'|'z', piano, s:±1} o {id, n:[x,y,z], d}; gli oggetti si assegnano con M.lato(oggetto,'id') o, se non lo dicono, per posizione */
const GESTORE=THREE.DefaultLoadingManager;
let fermo=true,finito=()=>{};GESTORE.onStart=()=>{fermo=false};GESTORE.onLoad=()=>{fermo=true;finito()};
const bx=new THREE.Box3(),cc=new THREE.Vector3(),camL=new THREE.Vector3();
function classificaLati(a,o){if(o.isLight)return;
  let scelti=o.userData.lati&&a.LATI.filter(l=>o.userData.lati.includes(l.id));
  if(!scelti){bx.setFromObject(o);if(bx.isEmpty())return;a.grp.worldToLocal(bx.getCenter(cc));scelti=a.LATI.filter(l=>{const d=cc.dot(l.n)-l.d;return d>l.banda[0]&&d<l.banda[1]})}
  if(!scelti.length)return;const mesh=[];o.traverse(m=>{if(m.isMesh)mesh.push(m)});scelti.forEach(l=>l.objs.push(...mesh));sporco=true}
function spaccato(){Object.values(AMB).forEach(a=>{if(!a.LATI)return;a.grp.worldToLocal(camL.copy(cam.position));
  const fuori=a.LATI.map(l=>camL.dot(l.n)-l.d>.05);
  a.LATI.forEach(l=>l.objs.forEach(o=>o.layers.set(0)));a.LATI.forEach((l,i)=>{if(fuori[i])l.objs.forEach(o=>o.layers.set(NASCOSTO))})})}
async function realistica(a,mod){const st=mod.default;
  const {attrezzi}=await import('../prova/attrezzi.js?v='+V);
  a.LATI=(st.lati||[]).map((l,i)=>({id:l.id??String(i),n:l.n?new THREE.Vector3(...l.n).normalize():new THREE.Vector3(l.asse==='x'?l.s:0,0,l.asse==='z'?l.s:0),d:l.n?l.d:l.piano*l.s,banda:l.banda||[-.16,.5],objs:[]}));
  const A=attrezzi({R,S:a.grp,telefono,sporca,smusso:Q.get('smusso')!=='0',dopoModello:m=>{m.updateMatrixWorld(true);classificaLati(a,m);ombre()}});a.catturaRiflessi=A.catturaRiflessi;
  /* M.mappa: la stanza sa di stare nella mappa unica (niente scorci oltre le porte: ci sono le stanze vere); i fondali restano sempre visibili */
  const M={THREE,...A,S:a.grp,R,cam,Q,telefono,mappa:true,lato:(o,...ids)=>{o.userData.lati=ids;return o},fondale:()=>{},sporca,ombre};
  const scanP=st.scan?fetch(st.scan.file).then(r=>r.json()):null;
  await st.costruisci(M);
  const scan=await scanP,sc=st.scan;
  if(scan)for(const pt of scan.parts){
    const tipo=pt.k==='wall'||pt.k==='floor'?pt.k:sc.mobili&&!['door','window','opening'].includes(pt.k)?'mobile':null;
    if(!tipo||sc.togli?.includes(pt.id))continue;
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pt.p,3));g.setIndex(pt.i);
    const me=A.metti(a.grp,A.uvMetri(g),A.MAT[sc.materiali?.[pt.id]||{floor:sc.pavimento,wall:sc.muro,mobile:sc.mobili}[tipo]],tipo!=='floor');
    me.position.y=sc.sposta?.[pt.id]||0}
  a.grp.updateMatrixWorld(true);a.grp.children.forEach(o=>classificaLati(a,o))}

/* ---------- post-produzione (come nella prova): GTAO negli angoli, bloom sulle alte luci (solo computer), tono ACES, grading caldo, vignettatura, FXAA.
   ?pp=0 la spegne, ?ao=0 spegne solo il GTAO ---------- */
let rp=null;const aoForza=uniform(1);
if(Q.get('pp')!=='0'){
  const sp=pass(S,cam);sp.setMRT(mrt({output,normal:normalView}));
  const col=sp.getTextureNode('output');let lit=col;
  if(Q.get('ao')!=='0'){const ap=ao(sp.getTextureNode('depth'),sp.getTextureNode('normal'),cam);ap.radius.value=.6;ap.distanceExponent.value=1.5;ap.thickness.value=1;ap.scale.value=1.2;
    if(telefono){ap.resolutionScale=.5;ap.samples.value=8}
    /* il GTAO dà un'ombreggiatura a puntini (pochi campioni per pixel): il filtro la ammorbidisce, rispettando bordi e profondità.
       Senza, da lontano i muri e i pavimenti sembravano granulosi */
    const liscio=denoise(ap.getTextureNode(),sp.getTextureNode('depth'),sp.getTextureNode('normal'),cam);
    /* sul telefono, da lontano (viste d'insieme), il GTAO sporcava di grigio i muri che si dissolvono: lì si attenua,
       ed è pieno solo da vicino (camera entro 14 m dal punto guardato, nulla oltre 22 m) */
    lit=col.mul(mix(float(1),liscio.r,aoForza.mul(.9)))}
  if(!telefono)lit=lit.add(bloom(lit,+(Q.get('bloom')||.18),.7,.88));
  const sat=uniform(.95),caldo=uniform(.5),vig=uniform(.2);
  const grading=Fn(([c])=>{const x=c.rgb.toVar();const l=dot(x,vec3(.2126,.7152,.0722)).toVar();
    x.assign(mix(vec3(l),x,sat));
    x.mulAssign(mix(vec3(1),vec3(1.05,1,.9),caldo.mul(smoothstep(.2,.9,l))));
    x.addAssign(vec3(.022,.008,-.004).mul(caldo).mul(float(1).sub(smoothstep(0,.45,l))));
    x.assign(mix(x,x.mul(x).mul(float(3).sub(x.mul(2))),.22));
    const d=screenUV.sub(.5);x.mulAssign(float(1).sub(vig.mul(smoothstep(.25,.85,dot(d,d).mul(2)))));
    return vec4(x,1)});
  rp=new THREE.RenderPipeline(R);rp.outputColorTransform=false;
  rp.outputNode=fxaa(grading(renderOutput(lit,R.toneMapping,R.outputColorSpace)))}
cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',ombre);
/* diagnostica e screenshot: window.posa(p,t,fov) mette la camera; window.pronto quando tutto è arrivato */
window.posa=(p,t,fov)=>{anim=null;cam.position.set(...p);ctl.target.set(...t);if(fov){cam.fov=fov;cam.updateProjectionMatrix()}ctl.update();inquadraOmbre();sporco=true};
window.vista=k=>{const b={insieme:'v3d',alto:'vtop',occhio:'vin'}[k];if(b)$(b).click()};

/* ---------- avvio: descrizioni delle stanze (../stanze/<id>.js) e i loro testi, poi scan, oggetti e stanze realistiche ---------- */
try{
  const cts=await Promise.all(AMBIENTI.map(id=>carica(`../stanze/${id}.js?v=${V}`).then(()=>DEF[id]?fetch(CONTENUTI(id),{cache:'no-store'}).then(r=>r.json()).catch(e=>{console.error(e);return null}):null)));
  const moduli=await Promise.all(AMBIENTI.map(id=>REALISTICHE[id]&&DEF[id]?import(REALISTICHE[id]+'?v='+V):null));
  AMBIENTI.forEach((id,i)=>{const def=DEF[id];if(!def)return;
    /* stanza realistica: della descrizione disegnata restano posizione, porte, viste e riquadro "dentro"; muri, scan e oggetti li fa il modulo */
    if(moduli[i])Object.assign(def,{geo:null,struttura:null,oggetti:null});
    const a=AMB[id]={id,def,grp:new THREE.Group(),CT:VUOTO(),ZONES:[],ZBY:{},walls:[],volte:[],sospesi:[],cerr:!cts[i]};
    const pz=def.posizione||{};a.grp.position.set(pz.x||0,0,pz.z||0);a.grp.rotation.y=pz.rot||0;a.grp.userData.amb=id;S.add(a.grp);a.grp.updateMatrixWorld(true);
    a.M=strumenti(a);usa(a);applyContent(cts[i]);if(def.struttura)def.struttura(a.M);porte()});
  if(!AMB[ID])ID=Object.keys(AMB)[0];
  attiva(ID);const v=vista(cur,'insieme');cam.position.set(...v[0]);ctl.target.set(...v[1]);size();
  const geos=await Promise.all(AMBIENTI.map(id=>AMB[id]&&AMB[id].def.geo?fetch('../'+AMB[id].def.geo).then(r=>r.json()):null));
  for(const [i,id] of AMBIENTI.entries()){const a=AMB[id];if(!a)continue;usa(a);
    if(geos[i])geos[i].parts.forEach(addPart);if(a.def.oggetti)a.def.oggetti(a.M);
    if(moduli[i])await realistica(a,moduli[i]);
    /* il numero di una zona di un'altra stanza rende attiva quella stanza */
    Object.values(ZBY).forEach(z=>z.tag.forEach(p=>tag(z.n,p,'z',()=>{if(cur.id!==id)attiva(id);selectZone(z.n)})))}
  usa(AMB[ID]);S.updateMatrixWorld(true);
  /* i programmi della scheda grafica si preparano mentre arrivano foto e texture */
  await R.compileAsync(S,cam).catch(e=>console.warn('compileAsync',e));
  $('load').remove();size();inquadraOmbre(true);R.setAnimationLoop(frame);
  window.motore=R.backend.isWebGPUBackend?'WebGPU':'WebGL2';$('motore').textContent='Motore grafico: '+window.motore;
  if(!fermo)await new Promise(r=>{finito=r});
  /* prima le ombre, poi (al fotogramma dopo) la ripresa per i vetri che specchiano, stanza per stanza */
  ombre();requestAnimationFrame(()=>{Object.values(AMB).forEach(a=>a.catturaRiflessi?.());requestAnimationFrame(()=>requestAnimationFrame(()=>{window.pronto=true}))})
}catch(e){$('load').textContent='Modello non disponibile';console.error(e)}
