/* Il motore dell'app «Arreda la sala Lab»: la stanza vera, gli oggetti aggiunti, scelta e trascinamento.
   Lo stato è un oggetto semplice, così si salva e si manda:
     ex  cose che c'erano già e sono cambiate: {nome: 0 (tolta) | {x,z,r} | {m,s,y}}
     it  cose aggiunte: {i: numero, t: tipo, g: misura, c: colore} più il posto: {x,z,r} a terra, {m,s,y} al muro, {p: su cosa, k: ripiano, px, pz, r} appoggiata
   Coordinate come nella mappa 3D: x da ovest a est, z da sud a nord, metri */
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {PEZZI,VERTICI,INDICI} from './sala.js';
import {TIPI,ESISTENTI} from './catalogo.js';
import './catalogo2.js';
import {VERI,DATI} from './veri.js';
import {fondi,ombra,caricaPietre} from './oggetti.js';
import {oltre} from './oltre.js';
const PI=Math.PI,V3=THREE.Vector3;
/* muri: origine, direzione, verso la stanza, rotazione di ciò che ci sta appeso, lunghezza */
export const MURI={S:{o:[-5.95,-2.447],u:[1,0],n:[0,1],r:0,l:10.285,h:3.1,nome:'parete degli stampi'},N:{o:[5.95,2.447],u:[-1,0],n:[0,-1],r:PI,l:11.9,h:3.1,nome:'parete degli attrezzi'},E:{o:[4.335,-2.449],u:[.3131,.9497],n:[-.9497,.3131],r:-1.2523,l:5.157,h:3.05,nome:'parete in fondo'},O:{o:[-5.945,2.449],u:[0,-1],n:[1,0],r:PI/2,l:4.898,h:3.4,nome:'parete dei torni'}};
export const VISTE={spaccato:[[-6.9,9.9,-9.6],[.1,.4,.1],37],pianta:[[0,14,.02],[0,0,0],46],ingresso:[[-3.75,1.64,-1.15],[2.2,1.12,.12],58],fondo:[[1.5,1.62,.9],[4.9,1.3,-.35],64],nord:[[-.4,1.6,-1.9],[-.6,1.45,2.4],70],sud:[[.7,1.6,2.1],[.45,1.5,-2.4],70],ovest:[[-1.2,1.65,.7],[-5.9,1.35,.75],62]};
/* zone da lasciare libere: davanti alle porte (terra) e ai dispositivi di sicurezza (muro S: da, a, sotto, sopra) */
const PORTE=[['P1, verso il Deposito',-4.02,-3.02,1.55,2.45],['P2, verso il Deposito',2.48,3.72,1.55,2.45],['P3, verso il patio',-3.87,-2.67,-2.45,-1.55],['P4, verso lo Studio',-5.95,-5.05,-1.42,-.13]];
const MURO_LIBERO=[['N','la porta P1',8.97,9.97,0,2.2],['N','la porta P2',2.23,3.47,0,2.2],['S','la porta P3',2.08,3.28,0,2.15],['O','la porta P4',2.58,3.87,0,2.3],['S','il quadro elettrico',.45,.95,1.64,2.26],['S',"l'estintore",1.25,1.42,1.15,1.75],['E','la finestra',1.75,2.85,3.1,4.4]];
const byte=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer,arr=(n,k=1000)=>Math.round(n*k)/k;

export async function crea(canvas,{avanza=()=>{},scelto=()=>{},mosso=()=>{},toccato=()=>{},base='img/'}={}){
  const R=new THREE.WebGLRenderer({canvas,antialias:true,stencil:true,powerPreference:'high-performance',preserveDrawingBuffer:true});
  R.setPixelRatio(Math.min(devicePixelRatio,2));R.toneMapping=THREE.NoToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.shadowMap.autoUpdate=false;
  const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(50,1,.05,60),ctl=new OrbitControls(cam,canvas);ctl.enableDamping=true;ctl.dampingFactor=.14;ctl.maxPolarAngle=1.62;
  const pm=new THREE.PMREMGenerator(R);S.environment=pm.fromScene(new RoomEnvironment(),.04).texture;
  const cielo=new THREE.HemisphereLight(0xfff4e2,0xd2b48c,1),sole=new THREE.DirectionalLight(0xfff0d8,1),riemp=new THREE.DirectionalLight(0xfff0dc,.5);
  sole.position.set(1.2,7.2,.6);sole.target.position.set(.4,0,-.05);sole.castShadow=true;sole.shadow.mapSize.set(2048,2048);Object.assign(sole.shadow.camera,{left:-7,right:7,top:4.5,bottom:-4.5,near:1,far:9});sole.shadow.radius=3.5;sole.shadow.bias=-.0008;sole.shadow.normalBias=.015;
  riemp.position.set(-4,2.6,-.4);riemp.target.position.set(4,1,.4);S.add(cielo,sole,sole.target,riemp,riemp.target);
  /* ---------- immagini ---------- */
  const T={},F={},car=new THREE.TextureLoader();let fatti=0;
  const luceFile=l=>Promise.all([...[0,1,2,3].map(async n=>{const t=await car.loadAsync(`${base}${l}${n}.webp`);t.colorSpace=THREE.SRGBColorSpace;t.flipY=false;t.anisotropy=8;T[l+n]=t;avanza(++fatti/7)}),(async()=>{const t=await car.loadAsync(`${base}veri-${l}.webp`);t.colorSpace=THREE.SRGBColorSpace;t.flipY=false;t.anisotropy=8;T[l+'V']=t;avanza(++fatti/7)})(),...['pav','vuoto'].map(async n=>{F[n+l]=(await car.loadAsync(`${base}${n}-${l}.webp`)).image;avanza(++fatti/7)})]);
  await Promise.all([luceFile('giorno'),caricaPietre(base)]);
  /* mobili veri: una sola immagine, giorno e notte */
  const VO=new THREE.MeshBasicMaterial({map:T.giornoV,side:THREE.DoubleSide}),VT=new THREE.MeshBasicMaterial({map:T.giornoV,side:THREE.DoubleSide,transparent:true,depthWrite:false}),VF=new THREE.MeshBasicMaterial({map:T.giornoV,side:THREE.DoubleSide,alphaTest:.3});let DV=null,posV=null;
  const MT=[0,1,2].map(n=>new THREE.MeshBasicMaterial({map:T['giorno'+n],side:THREE.DoubleSide})),MV=new THREE.MeshBasicMaterial({map:T.giorno3,transparent:true,side:THREE.DoubleSide,depthWrite:false}),MF=new THREE.MeshBasicMaterial({map:T.giorno3,alphaTest:.2,side:THREE.DoubleSide}),
    /* l'ombra sta esattamente sul pavimento: solo uno scarto fisso. Uno scarto che cresce di taglio la faceva passare sopra tappeti e pannelli, e sfarfallavano */SO=new THREE.ShadowMaterial({color:0x2a1a0c,opacity:.34,polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:-4});
  /* pavimento: la foto di oggi; dove si è spostato qualcosa si dipinge la sala vuota, con il bordo morbido */
  const cp=document.createElement('canvas'),cm=document.createElement('canvas');cp.width=cm.width=2048;cp.height=cm.height=854;const gp=cp.getContext('2d'),gm=cm.getContext('2d'),TP=new THREE.CanvasTexture(cp);TP.colorSpace=THREE.SRGBColorSpace;TP.flipY=false;TP.anisotropy=8;const MP=new THREE.MeshBasicMaterial({map:TP,side:THREE.DoubleSide});
  /* ---------- stanza ---------- */
  const vb=byte(VERTICI),ib=byte(INDICI),OGG=new Map(),fisso=new Map();let pv=0,pi=0;
  const tolti=[];   /* oggetti che si possono scegliere: id -> {id,ex,def,o,corpo,box,...} */
  const grezzi={};
  for(const p of PEZZI){const q=new Uint16Array(vb,pv,p.v*6),I=new Uint16Array(ib,pi,p.i);pv+=p.v*12;pi+=p.i*2;const P=new Float32Array(p.v*3),U=new Float32Array(p.v*2);for(let i=0;i<p.v;i++){for(let c=0;c<3;c++)P[i*3+c]=p.o[c]+q[i*6+c]*p.s;U[i*2]=q[i*6+3]/65535;U[i*2+1]=q[i*6+4]/65535}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex([...I]);
    let so=null;if(!p.t){const s=[];for(let i=0;i<p.i;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;if(Math.abs(ny)>.7*Math.hypot(nx,ny,nz))s.push(I[i],I[i+1],I[i+2])}
      if(s.length){so=new THREE.BufferGeometry();so.setAttribute('position',g.attributes.position);const n=new Float32Array(p.v*3);for(let i=1;i<n.length;i+=3)n[i]=1;so.setAttribute('normal',new THREE.BufferAttribute(n,3));so.setIndex(s)}}
    const m=p.n==='pavimento'?MP:p.t==='v'?MV:p.t==='f'?MF:MT[p.p];
    if(p.n==='pavimento')for(let i=0,u=g.attributes.uv;i<u.count;i++)u.setXY(i,(u.getX(i)*4096-41)/2406,(u.getY(i)*4096-2268)/1003);
    if(ESISTENTI[p.n])(grezzi[p.n]??=[]).push([g,m,so,p.w]);else{const k=(p.w||'-');if(!fisso.has(k))fisso.set(k,new Map());const K=fisso.get(k);(K.get(m)??K.set(m,[]).get(m)).push(g);if(so)(K.get(SO)??K.set(SO,[]).get(SO)).push(so)}}
  /* pareti imbiancate: un velo sopra i muri, con la stessa forma. {muro: [colonna, riga, inizio, altezza] in img/imbiancata-<luce>.webp, 48 punti al metro} */
  const VELO={N:[0,0,-5.9529,3.3],S:[0,160,-5.9531,3.3],E:[0,320,-.1063,5.3],O:[256,320,-2.55,5.3]},IM=new THREE.MeshBasicMaterial({side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:-4}),veli=[];
  const daMuro={N:(x,z)=>[z-2.449,x],S:(x,z)=>[z+2.449,x],E:(x,z)=>[(x-4.335)*.9497-(z+2.449)*.3131,(z+2.449)/.9497],O:(x,z)=>[x+5.95,z]};
  function faiVeli(){for(const g of FISSI){const k=g.userData.w,V=VELO[k];if(!V)continue;const P=[],U=[];for(const m of g.children){if(m.material===SO)continue;const q=m.geometry.attributes.position,I=m.geometry.index;for(let i=0;i<I.count;i+=3){const t=[0,1,2].map(j=>{const n=I.getX(i+j);return[q.getX(n),q.getY(n),q.getZ(n)]}),d=t.map(v=>daMuro[k](v[0],v[2]));if(d.some(v=>Math.abs(v[0])>.03))continue;/* infissi e vetri delle finestre no */const f={E:[1.74,2.86,3.08,4.64],O:[-1.26,-.26,3.56,4.55]}[k],ms=(d[0][1]+d[1][1]+d[2][1])/3,my=(t[0][1]+t[1][1]+t[2][1])/3;if(f&&ms>f[0]&&ms<f[1]&&my>f[2]&&my<f[3])continue;t.forEach((v,j)=>{P.push(...v);U.push((V[0]+(d[j][1]-V[2])*48)/576,(V[1]+(V[3]-v[1])*48)/576)})}}
      const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(P,3));b.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));const m=new THREE.Mesh(b,IM);m.visible=false;g.add(m);veli.push(m)}}
  let imbiancata=false;async function imbianca(si){imbiancata=!!si;if(si){const k=(notte?'notte':'giorno')+'I';if(!T[k]){const t=await car.loadAsync(`${base}imbiancata-${notte?'notte':'giorno'}.webp`);t.colorSpace=THREE.SRGBColorSpace;t.flipY=false;T[k]=t}IM.map=T[(notte?'notte':'giorno')+'I']||T[k];IM.needsUpdate=true;if(!veli.length)faiVeli()}veli.forEach(m=>{m.visible=imbiancata});sporca()}
  const unisci=(L,grp)=>{for(const[m,G]of L){const me=new THREE.Mesh(G.length>1?mergeGeometries(G):G[0],m);if(m===SO){me.receiveShadow=true;me.renderOrder=1}grp.add(me)}};
  const FISSI=[];for(const[w,K]of fisso){const g=new THREE.Group();unisci(K,g);g.userData.w=w==='-'?null:w;S.add(g);FISSI.push(g)}
  const fondo=(w,h,x,y,z,ry,c,n,l)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:c}));m.position.set(x,y,z);m.rotation.y=ry;m.userData={w:l,g:c,n};S.add(m);return m},FO=[fondo(2.2,2.6,-3.52,1.2,3,PI,0xcbbfa8,0x8d7350,'N'),fondo(2.2,2.6,3.1,1.2,3,PI,0xcbbfa8,0x8d7350,'N'),fondo(2.6,5,-6.6,2.4,-.7,PI/2,0xd3c8b2,0x967b55,'O'),fondo(2.4,3,-3.27,1.3,-4,0,0xdfe6dc,0x15181c,'S'),fondo(2,2,5.6,3.9,-.3,-PI/2,0xeaf2f6,0x10151d,'E')];
  /* ---------- oggetti ---------- */
  const muroDi=(x,z)=>{let b=null,d=9;for(const k in MURI){const w=MURI[k],q=Math.abs((x-w.o[0])*w.n[0]+(z-w.o[1])*w.n[1]);if(q<d){d=q;b=k}}return b};
  const metti=(h,p)=>{const o=h.o;if(p.p!==undefined){const su=OGG.get(p.p),P=su?.piani?.[p.k];if(!P){p={x:0,z:0,r:0}}else{if(o.parent!==su.o)su.o.add(o);o.position.set(p.px,P[0]+.001,p.pz);o.rotation.y=p.r||0;h.posto=p;return}}
    if(o.parent!==S)S.add(o);if(p.m){const w=MURI[p.m],d=.002;o.position.set(w.o[0]+w.u[0]*p.s+w.n[0]*d,p.y,w.o[1]+w.u[1]*p.s+w.n[1]*d);o.rotation.y=w.r}else{o.position.set(p.x,0,p.z);o.rotation.y=p.r||0}h.posto=p};
  for(const n in ESISTENTI){const d=ESISTENTI[n],L=grezzi[n];if(!L){console.error('manca',n);continue}
    const b=new THREE.Box3();L.forEach(([g])=>{g.computeBoundingBox();b.union(g.boundingBox)});const c=b.getCenter(new V3()),corpo=new THREE.Group(),o=new THREE.Group();let posto;
    if(d.k==='m'){const k=L.find(x=>x[3])?.[3]||muroDi(c.x,c.z),w=MURI[k];posto={m:k,s:arr((c.x-w.o[0])*w.u[0]+(c.z-w.o[1])*w.u[1]),y:arr(c.y)}}else posto={x:arr(c.x),z:arr(c.z),r:d.r||0};
    const K=new Map();L.forEach(([g,m,so])=>{(K.get(m)??K.set(m,[]).get(m)).push(g);if(so)(K.get(SO)??K.set(SO,[]).get(SO)).push(so)});unisci(K,corpo);o.add(corpo);
    const h={id:n,ex:1,def:d,o,corpo,posto0:posto,piani:d.piani,nome:d.n,k:d.k,tolto:false,orma:d.k==='t'?[b.min.x,b.max.x,b.min.z,b.max.z]:null};o.userData.h=h;OGG.set(n,h);metti(h,posto);o.updateMatrixWorld(true);corpo.matrixAutoUpdate=false;corpo.matrix.copy(o.matrixWorld).invert();
    const B=new THREE.Box3();L.forEach(([g])=>{const q=g.attributes.position,v=new V3();for(let i=0;i<q.count;i+=Math.max(1,Math.floor(q.count/900)))B.expandByPoint(v.fromBufferAttribute(q,i).applyMatrix4(corpo.matrix))});h.box=B}
  /* modelli già fatti: la stessa pianta due volte costa una volta sola */
  const faiVero=n=>{if(!DV){DV=byte(DATI);posV={};let o=0;for(const k in VERI)posV[k]=VERI[k].map(p=>{const q=[o,o+p.v*12];o=q[1]+p.i*(p.l?4:2);o+=(4-o%4)%4;return q})}
      const G=new THREE.Group();VERI[n].forEach((p,j)=>{const[a,b]=posV[n][j],q=new Uint16Array(DV,a,p.v*6),I=p.l?new Uint32Array(DV.slice(b,b+p.i*4)):new Uint16Array(DV,b,p.i),P=new Float32Array(p.v*3),U=new Float32Array(p.v*2);for(let i=0;i<p.v;i++){for(let c=0;c<3;c++)P[i*3+c]=p.o[c]+q[i*6+c]*p.s;U[i*2]=q[i*6+3]/65535;U[i*2+1]=q[i*6+4]/65535}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex(new THREE.BufferAttribute(I,1));const m=new THREE.Mesh(g,p.t==='v'?VT:p.t==='f'?VF:VO);m.castShadow=p.t!=='v';G.add(m)});return G};
  const MOD=new Map(),modello=(t,g,c)=>{const k=t+'|'+g+'|'+c;if(!MOD.has(k)){const d=TIPI[t];if(d.vero){const f=faiVero(d.vero),b=new THREE.Box3().setFromObject(f);if(d.extra){const e=new THREE.Group();e.add(...d.extra());fondi(e).children.slice().forEach(x=>f.add(x))}if(d.retro){f.children.forEach(m=>{m.position.z=-b.min.z});f.updateMatrixWorld(true);b.max.z-=b.min.z;b.min.z=0}f.add(ombra((b.max.x-b.min.x)*1.22,(b.max.z-b.min.z)*1.3,0,(b.min.z+b.max.z)/2,.004,.5));MOD.set(k,{f,b});return MOD.get(k)}const G=d.f(g,c);G.updateMatrixWorld(true);const b=new THREE.Box3(),v=new THREE.Box3();G.traverse(o=>{if(!o.isMesh||(o.userData.ombra&&!o.userData.calce))return;o.geometry.computeBoundingBox();b.union(v.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld))});
      const f=fondi(G);if(d.raggio){const r=d.raggio[g]??d.raggio[0];b.min.x=-r;b.max.x=r;b.min.z=-r;b.max.z=r}MOD.set(k,{f,b})}return MOD.get(k)};
  const costruisci=(h)=>{const{t,g,c}=h.dati,m=modello(t,g,c);if(h.corpo)h.o.remove(h.corpo);h.corpo=m.f.clone();h.corpo.children.forEach((x,i)=>{x.castShadow=m.f.children[i].castShadow;x.receiveShadow=m.f.children[i].receiveShadow;x.userData.ombra=m.f.children[i].material.userData.ombra&&!m.f.children[i].material.userData.calce});h.o.add(h.corpo);h.box=m.b;h.piani=TIPI[t].piani?.(g)||null};
  const nuovo=d=>{const def=TIPI[d.t],o=new THREE.Group(),h={id:d.i,ex:0,def,o,dati:{t:d.t,g:d.g||0,c:d.c||0},nome:def.n,k:def.k};o.userData.h=h;OGG.set(d.i,h);costruisci(h);return h};
  const figli=h=>[...OGG.values()].filter(x=>x.posto?.p===h.id);
  /* ---------- pavimento ---------- */
  const RG=o=>{const W=2048,H=854;return[(6.02-o[1])/12.02*W,(o[2]+2.5)/5*H,(o[1]-o[0])/12.02*W,(o[3]-o[2])/5*H]};let orme='';
  function pavimento(forza){const l=notte?'notte':'giorno',V=[...OGG.values()].filter(h=>h.orma&&(h.tolto||h.spostato)),k=l+V.map(h=>h.id).join();if(k===orme&&!forza)return;orme=k;gp.globalCompositeOperation='source-over';gp.drawImage(F['pav'+l],0,0,2048,854);
    if(V.length){gm.globalCompositeOperation='source-over';gm.clearRect(0,0,2048,854);gm.fillStyle='#000';for(const h of V){const[x,y,w,a]=RG(h.orma);for(let i=0;i<10;i++){gm.globalAlpha=.3;const e=44-i*4;gm.beginPath();gm.roundRect?gm.roundRect(x-e,y-e,w+e*2,a+e*2,e+6):gm.rect(x-e,y-e,w+e*2,a+e*2);gm.fill()}}
      gm.globalAlpha=1;gm.globalCompositeOperation='source-in';gm.drawImage(F['vuoto'+l],0,0,2048,854);gp.drawImage(cm,0,0)}TP.needsUpdate=true}
  /* ---------- luce ---------- */
  let notte=false,da=true;const sporca=(omb)=>{da=true;if(omb)R.shadowMap.needsUpdate=true};
  function luci(){const n=notte;cielo.intensity=n?1.15:2;cielo.color.set(n?0xffdcae:0xfff6e8);cielo.groundColor.set(n?0x9a7448:0xcdb48e);sole.intensity=n?1.3:1;sole.color.set(n?0xffd9a0:0xfff3de);riemp.intensity=n?.45:.75;riemp.color.set(n?0xffcf94:0xfff4e4);S.environmentIntensity=n?.22:.34;SO.opacity=n?.42:.3;S.background=new THREE.Color(n?0x1d1a18:0xe7e0d2);FO.forEach(m=>m.material.color.set(n?m.userData.n:m.userData.g))}
  async function sera(v){if(v&&!T.notte0)await luceFile('notte');notte=v;const l=v?'notte':'giorno';MT.forEach((m,n)=>{m.map=T[l+n]});MV.map=MF.map=T[l+3];VO.map=VT.map=VF.map=T[l+'V'];await OLTRE?.luce(l).catch(()=>{});for(const k in T)if(!k.startsWith(l))T[k].dispose();luci();pavimento(true);if(imbiancata)await imbianca(true).catch(()=>{});sporca()}
  /* ---------- muri che spariscono ---------- */
  const via={N:()=>cam.position.z>2.46,S:()=>cam.position.z<-2.46,O:()=>cam.position.x<-5.96,E:()=>(cam.position.x-4.335)*.9497-(cam.position.z+2.449)*.3131>.02,V:()=>cam.position.y>2+Math.sqrt(Math.max(0,7.67-Math.min(6.2,cam.position.z**2)))-.02};
  const nascosti={};function muri(){for(const k in via)nascosti[k]=via[k]();OLTRE?.muri(nascosti);FISSI.forEach(g=>{g.visible=!nascosti[g.userData.w]});FO.forEach(m=>{m.visible=!nascosti[m.userData.w]&&!nascosti.V});for(const h of OGG.values())h.o.visible=!h.tolto&&!(h.posto.m&&nascosti[h.posto.m])}
  ctl.addEventListener('change',()=>{const t=ctl.target;t.set(Math.min(5.4,Math.max(-5.6,t.x)),Math.min(2.8,Math.max(0,t.y)),Math.min(2.3,Math.max(-2.3,t.z)));muri();sporca()});
  /* ---------- oltre le porte, a sala già pronta ---------- */
  let OLTRE=null;const oltrePorte=()=>oltre(S,base).then(async o=>{OLTRE=o;for(const m of FO.splice(0))if(m.userData.w==='E')FO.push(m);else if(m.userData.w==='O'){/* resta solo per la finestrella sopra la P4 */m.scale.y=.5;m.position.y=3.6;FO.push(m)}else S.remove(m);if(notte)await o.luce('notte');muri();sporca()}).catch(e=>console.warn('oltre le porte',e));
  /* ---------- camera ---------- */
  const fovDi=f=>{const a=cam.aspect;return a>=1.5?f:Math.min(86,2*Math.atan(Math.tan(f*PI/360)*Math.min(1.75,1.5/a))*180/PI)};let volo=null,ora='spaccato';
  const misura=()=>{const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;cam.fov=fovDi(cam.userData.f||50);cam.updateProjectionMatrix();sporca()};new ResizeObserver(misura).observe(canvas);
  function vista(n,subito){ora=n;let[p,t,f]=VISTE[n];const dentro=p[1]<3;if(dentro){const d=new V3(...t).sub(new V3(...p)).setLength(.75);t=[p[0]+d.x,p[1]+d.y,p[2]+d.z]}ctl.maxDistance=dentro?2.6:18;ctl.minDistance=dentro?.3:2.5;ctl.rotateSpeed=dentro?.38:.6;cam.userData.f=f;const F=fovDi(f);
    if(subito||matchMedia('(prefers-reduced-motion:reduce)').matches){cam.position.set(...p);ctl.target.set(...t);cam.fov=F;cam.updateProjectionMatrix();ctl.update();muri();sporca()}else volo={t0:performance.now(),p0:cam.position.clone(),q0:ctl.target.clone(),f0:cam.fov,p:new V3(...p),q:new V3(...t),F}}
  /* ---------- ingombri ---------- */
  const angoli=(h,x,z,r)=>{const b=h.box,c=Math.cos(r),s=Math.sin(r);return[[b.min.x,b.min.z],[b.max.x,b.min.z],[b.max.x,b.max.z],[b.min.x,b.max.z]].map(([a,d])=>[x+a*c+d*s,z-a*s+d*c])};
  const dentroSala=(h,x,z,r)=>{for(let g=0;g<3;g++)for(const k in MURI){const w=MURI[k];let d=9;for(const[a,b]of angoli(h,x,z,r))d=Math.min(d,(a-w.o[0])*w.n[0]+(b-w.o[1])*w.n[1]);if(d<.004){x+=w.n[0]*(.004-d);z+=w.n[1]*(.004-d)}}return[x,z]};
  const tocca=(A,B,m=.03)=>{for(const[P,Q]of[[A,B],[B,A]])for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],n=[b[1]-a[1],a[0]-b[0]],l=Math.hypot(...n)||1;let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const p of P){const v=(p[0]*n[0]+p[1]*n[1])/l;a0=Math.min(a0,v);a1=Math.max(a1,v)}for(const p of Q){const v=(p[0]*n[0]+p[1]*n[1])/l;b0=Math.min(b0,v);b1=Math.max(b1,v)}if(a1-m<b0||b1-m<a0)return false}return true};
  const rett=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]],aTerra=()=>[...OGG.values()].filter(h=>!h.tolto&&h.posto?.x!==undefined);
  function avviso(h){const p=h.posto;if(!p||h.tolto)return'';if(p.x!==undefined){const A=angoli(h,p.x,p.z,p.r||0);for(const[n,a,b,c,d]of PORTE)if(tocca(A,rett(a,b,c,d),.06))return'È davanti alla porta '+n;
      if(h.ex&&!h.spostato)return'';if(h.def.libero)return'';for(const o of aTerra())if(o!==h&&!o.def.libero&&tocca(A,angoli(o,o.posto.x,o.posto.z,o.posto.r||0),.05))return'Si sovrappone a: '+o.nome}
    if(p.m){const a=p.s+h.box.min.x,b=p.s+h.box.max.x,c=p.y+h.box.min.y,d=p.y+h.box.max.y;if(h.ex&&!h.spostato)return'';for(const[m,n,e,f,g,i]of MURO_LIBERO)if(m===p.m&&a<f-.02&&b>e+.02&&c<i-.02&&d>g+.02)return(h.def.base||h.def.libero?'Passa su ':'Copre ')+n;
      if(!h.def.base&&!h.def.libero)for(const o of OGG.values())if(o!==h&&!o.tolto&&!o.def.base&&!o.def.libero&&o.posto.m===p.m&&a<o.posto.s+o.box.max.x-.02&&b>o.posto.s+o.box.min.x+.02&&c<o.posto.y+o.box.max.y-.02&&d>o.posto.y+o.box.min.y+.02)return'Si sovrappone a: '+o.nome}
    return''}
  /* ---------- trova il posto sotto il dito ---------- */
  const rc=new THREE.Raycaster(),ndc=new THREE.Vector2(),pl=new THREE.Plane(),tmp=new V3();
  const raggio=(x,y)=>{const r=canvas.getBoundingClientRect();ndc.set((x-r.left)/r.width*2-1,-(y-r.top)/r.height*2+1);rc.setFromCamera(ndc,cam);return rc.ray};
  const pezziDi=h=>h.corpo.children.filter(m=>m.material!==SO&&!m.userData.ombra);
  function pesca(x,y){raggio(x,y);const L=[];for(const h of OGG.values())if(h.o.visible&&!h.tolto&&(h.posto.p===undefined||OGG.get(h.posto.p)?.o.visible))pezziDi(h).forEach(m=>L.push(m));const H=rc.intersectObjects(L,false);if(!H.length)return null;let k=H[0];/* le tinte a calce stanno dietro a tutto */for(const q of H)if(!q.object.material.userData.calce){if(q.distance<k.distance+.08)k=q;break}
    let o=k.object;while(!o.userData.h)o=o.parent;return{h:o.userData.h,p:k.point}}
  const giuA=(ray,y)=>{pl.set(new V3(0,1,0),-y);return ray.intersectPlane(pl,new V3())};
  function postoTerra(h,x,z,r){/* accosta al muro i mobili che hanno un retro */
    if(h.def.retro){let m=null,best=.42;for(const k in MURI){const w=MURI[k],d=(x-w.o[0])*w.n[0]+(z-w.o[1])*w.n[1]+h.box.min.z;if(d<best){best=d;m=k}}if(m){const w=MURI[m];r=w.r;const d=(x-w.o[0])*w.n[0]+(z-w.o[1])*w.n[1],g=-h.box.min.z+.006-d;x+=w.n[0]*g;z+=w.n[1]*g}}
    [x,z]=dentroSala(h,x,z,r);return{x:arr(x),z:arr(z),r:arr(r)}}
  function postoMuro(h,ray,off,forzato){let best=null;for(const k in MURI){if(nascosti[k]&&!forzato)continue;if(forzato&&k!==forzato)continue;const w=MURI[k],n=new V3(w.n[0],0,w.n[1]);if(ray.direction.dot(n)>-.02)continue;pl.setFromNormalAndCoplanarPoint(n,new V3(w.o[0],0,w.o[1]));const q=ray.intersectPlane(pl,tmp);if(!q)continue;const s=(q.x-w.o[0])*w.u[0]+(q.z-w.o[1])*w.u[1],d=q.distanceTo(ray.origin);if(s<-.3||s>w.l+.3)continue;if(!best||d<best.d)best={d,k,s,y:q.y}}
    if(!best)return null;const w=MURI[best.k];let s=best.s-(off?.[0]||0),y=h.def.base?0:best.y-(off?.[1]||0);s=Math.min(w.l-h.box.max.x-.01,Math.max(-h.box.min.x+.01,s));if(!h.def.base)y=Math.min(w.h-h.box.max.y,Math.max(.02-h.box.min.y,y));
    /* allinea con quello che c'è già: stessa altezza o stesso centro */
    if(!h.def.base)for(const o of OGG.values())if(o!==h&&!o.tolto&&o.posto.m===best.k&&!o.def.base&&Math.abs(o.posto.s-s)<2.5){if(Math.abs(o.posto.y-y)<.035)y=o.posto.y;if(Math.abs(o.posto.s-s)<.035)s=o.posto.s}
    return{m:best.k,s:arr(s),y:arr(y)}}
  const discende=(h,id)=>{for(let q=h;q;q=OGG.get(q.posto?.p))if(q.id===id)return true;return false};
  function postoSopra(h,ray,r){let best=null;const o=new V3(),d=new V3(),inv=new THREE.Matrix4();for(const q of OGG.values()){if(!q.piani||q.tolto||!q.o.visible||discende(q,h.id))continue;q.o.updateWorldMatrix(true,false);inv.copy(q.o.matrixWorld).invert();o.copy(ray.origin).applyMatrix4(inv);d.copy(ray.direction).transformDirection(inv);
      q.piani.forEach((P,k)=>{const[y,x0,x1,z0,z1]=P,prova=(t,px,pz,pen)=>{if(t>0&&(!best||t+pen<best.t))best={t:t+pen,p:q.id,k,px:Math.min(x1,Math.max(x0,px)),pz:Math.min(z1,Math.max(z0,pz))}};
        if(d.y<0&&o.y>y){const t=(y-o.y)/d.y,x=o.x+d.x*t,z=o.z+d.z*t;if(x>x0-.04&&x<x1+.04&&z>z0-.06&&z<z1+.06)prova(t,x,z,0)}
        /* mensole viste di fronte o da sotto: conta il punto dove il raggio passa davanti al ripiano */
        const zm=(z0+z1)/2;if(Math.abs(d.z)>.05){const t=(zm-o.z)/d.z,x=o.x+d.x*t,yy=o.y+d.y*t;if(x>x0-.04&&x<x1+.04&&yy>y-.1&&yy<y+.34)prova(t,x,zm,.05+Math.abs(yy-y-.08)*.4)}})}
    const g=giuA(ray,0);if(g&&(!best||g.distanceTo(ray.origin)<best.t-.02)&&Math.abs(g.x)<7&&Math.abs(g.z)<2.6){const[x,z]=dentroSala(h,g.x,g.z,r);return{x:arr(x),z:arr(z),r}}
    return best?{p:best.p,k:best.k,px:arr(best.px),pz:arr(best.pz),r}:null}
  /* ---------- scelta ---------- */
  let sel=null;const bordo=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1,1,1)),new THREE.LineBasicMaterial({color:0x2f6fe0,depthTest:false,transparent:true}));bordo.renderOrder=20;bordo.visible=false;S.add(bordo);
  const cornice=()=>{bordo.visible=!!sel&&sel.o.visible&&!sel.tolto;if(!bordo.visible)return;const b=sel.box,c=b.getCenter(new V3()),d=b.getSize(new V3()).addScalar(.03);sel.o.updateWorldMatrix(true,false);bordo.matrixAutoUpdate=false;bordo.matrix.compose(c,new THREE.Quaternion(),d).premultiply(sel.o.matrixWorld)};
  function scegli(h,zitto){sel=h||null;cornice();sporca();if(!zitto)scelto(sel)}
  const segna=h=>{h.spostato=h.ex&&!h.tolto&&JSON.stringify(h.posto)!==JSON.stringify(h.posto0);if(h.ex&&h.k==='t'){/* ciò che si sposta fa ombra dal vero */const v=h.spostato;h.corpo.children.forEach(m=>{if(m.material!==SO)m.castShadow=v&&m.material!==MV});if(v&&!h.om){const b=h.box,w=b.max.x-b.min.x,d=b.max.z-b.min.z;h.om=ombra(w*1.25,d*1.25,(b.min.x+b.max.x)/2,(b.min.z+b.max.z)/2,.004,.42);h.o.add(h.om)}if(h.om)h.om.visible=v}};
  function aggiorna(omb=true){for(const h of OGG.values())if(h.ex)segna(h);pavimento();muri();cornice();sporca(omb)}
  /* ---------- dita ---------- */
  let tr=null,tap=null;const dito=canvas.parentElement,NUM=new Set();
  dito.addEventListener('pointerdown',e=>{if(e.target!==canvas)return;volo=null;NUM.add(e.pointerId);if(NUM.size>1){tap=null;return}tap={x:e.clientX,y:e.clientY,t:performance.now()};if(!sel||e.button)return;const q=pesca(e.clientX,e.clientY);if(!q||!discende(q.h,sel.id)&&q.h!==sel)return;
    ctl.enabled=false;const ray=raggio(e.clientX,e.clientY),h=sel;tr={h,id:e.pointerId,prima:JSON.stringify(h.posto),mosso:false};canvas.setPointerCapture?.(e.pointerId);
    if(h.posto.m){const w=MURI[h.posto.m],n=new V3(w.n[0],0,w.n[1]);pl.setFromNormalAndCoplanarPoint(n,new V3(w.o[0],0,w.o[1]));const p=ray.intersectPlane(pl,new V3());tr.off=p?[(p.x-w.o[0])*w.u[0]+(p.z-w.o[1])*w.u[1]-h.posto.s,p.y-h.posto.y]:[0,0]}
    else if(h.k==='t'){tr.y=q.p.y;tr.off=[q.p.x-h.posto.x,q.p.z-h.posto.z]}
    else{/* il dito resta sul pezzo, non sotto: si corregge la distanza sullo schermo */const v=h.o.getWorldPosition(new V3()).project(cam),r=canvas.getBoundingClientRect();tr.px=[(v.x+1)/2*r.width+r.left-e.clientX,(1-v.y)/2*r.height+r.top-e.clientY]}},true);
  addEventListener('pointermove',e=>{if(!tr||e.pointerId!==tr.id)return;if(!tr.mosso&&Math.hypot(e.clientX-tap?.x,e.clientY-tap?.y)<5)return;tr.mosso=true;const h=tr.h;let p=null;
    if(h.k==='m')p=postoMuro(h,raggio(e.clientX,e.clientY),tr.off);else if(h.k==='t'){const g=giuA(raggio(e.clientX,e.clientY),tr.y);if(g)p=postoTerra(h,g.x-tr.off[0],g.z-tr.off[1],h.posto.r||0)}else p=postoSopra(h,raggio(e.clientX+tr.px[0],e.clientY+tr.px[1]),h.posto.r||0);
    if(p){metti(h,p);aggiorna();toccato(h)}});
  const lascia=e=>{NUM.delete(e.pointerId);if(tr&&e.pointerId===tr.id){const t=tr;tr=null;ctl.enabled=true;if(t.mosso){if(JSON.stringify(t.h.posto)!==t.prima)mosso(t.h);tap=null;return}}
    if(tap&&e.type==='pointerup'&&e.target===canvas&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<9&&performance.now()-tap.t<600){const q=pesca(e.clientX,e.clientY);scegli(q?q.h:null)}tap=null};
  addEventListener('pointerup',lascia);addEventListener('pointercancel',lascia);
  dito.addEventListener('wheel',e=>{if(e.target===canvas)volo=null},{capture:true,passive:true});
  /* ---------- comandi ---------- */
  const libero=(h,x,z,r)=>{const A=angoli(h,x,z,r);return!aTerra().some(o=>o!==h&&!o.def.libero&&tocca(A,angoli(o,o.posto.x,o.posto.z,o.posto.r||0),.0))&&!PORTE.some(([,a,b,c,d])=>tocca(A,rett(a,b,c,d),.0))};
  function guardato(){const v=ora==='pianta'||ora==='spaccato'?new V3(3.9,0,.2):null;if(v)return v;const r=canvas.getBoundingClientRect(),g=giuA(raggio(r.left+r.width/2,r.top+r.height*.62),0);return g&&Math.abs(g.x)<6&&Math.abs(g.z)<2.5?g:new V3(3.9,0,.2)}
  function cercaPosto(h){const r=canvas.getBoundingClientRect();
    if(h.k==='m'){let k=({nord:'N',sud:'S',ovest:'O',fondo:'E',ingresso:'E'})[ora];if(!k||nascosti[k])k=nascosti.E?(nascosti.N?'S':'N'):'E';const d=new V3();cam.getWorldDirection(d);if(!({nord:1,sud:1,ovest:1,fondo:1,ingresso:1})[ora]){}else{let b=-2;for(const w in MURI){const v=-(d.x*MURI[w].n[0]+d.z*MURI[w].n[1]);if(!nascosti[w]&&v>b){b=v;k=w}}}
      const w=MURI[k],q=postoMuro(h,raggio(r.left+r.width/2,r.top+r.height/2),null,k),s0=q&&ora!=='spaccato'&&ora!=='pianta'?q.s:w.l/2,y0=h.def.y??1.6,ok=(s,y)=>{const p=h.posto;h.posto={m:k,s,y};const a=avviso(h);h.posto=p;return!a};const lim=s=>Math.min(w.l-h.box.max.x-.02,Math.max(-h.box.min.x+.02,s));
      for(const dy of h.def.base?[0]:[0,.3,.55,-.35,.8])for(let i=0;i<60;i++){const s=lim(s0+(i%2?1:-1)*Math.ceil(i/2)*.1);if(ok(s,y0+dy)&&y0+dy+h.box.max.y<w.h)return{m:k,s:arr(s),y:arr(y0+dy)}}return{m:k,s:arr(lim(s0)),y:arr(y0)}}
    if(h.k==='a'){const pr=sel&&(sel.piani?sel:OGG.get(sel.posto?.p)),C=[...(pr?[pr]:[]),...[...OGG.values()].filter(o=>o.piani&&o!==h&&o!==pr&&!o.tolto&&o.o.visible&&!o.ex&&o.def.cat!=='sed'),...['tav2','tav3','tav1','tav4'].map(n=>OGG.get(n)).filter(o=>!o.tolto)];const w=Math.min(.3,Math.max(.05,(h.box.max.x-h.box.min.x)/2));
      for(const o of C)for(let k=0;k<o.piani.length;k++){const[y,x0,x1,z0,z1]=o.piani[k],sopra=Math.min(...o.piani.filter(P=>P[0]>y+.05).map(P=>P[0]-y),9);if(h.box.max.y>sopra)continue;const su=figli(o).filter(f=>f.posto.k===k);for(let x=x0+Math.min(w,(x1-x0)/2);x<=x1-Math.min(w,(x1-x0)/2)+.001;x+=.04)if(!su.some(f=>Math.abs(f.posto.px-x)<w+Math.min(.3,(f.box.max.x-f.box.min.x)/2)+.01))return{p:o.id,k,px:arr(x),pz:arr((z0+z1)/2),r:0}}}
    const c=guardato();if(h.def.retro)for(const k of['E','N','S','O']){const w=MURI[k];for(let s=.3;s<w.l;s+=.15){const d=-h.box.min.z+.006,x=w.o[0]+w.u[0]*s+w.n[0]*d,z=w.o[1]+w.u[1]*s+w.n[1]*d,[X,Z]=dentroSala(h,x,z,w.r);if(Math.hypot(X-x,Z-z)<.01&&libero(h,X,Z,w.r)&&!(k==='E'&&false))return{x:arr(X),z:arr(Z),r:arr(w.r)}}}
    for(let i=0;i<260;i++){const t=i*2.4,d=.13*Math.sqrt(i),[x,z]=dentroSala(h,c.x+Math.cos(t)*d,c.z+Math.sin(t)*d,0);if(libero(h,x,z,0))return{x:arr(x),z:arr(z),r:0}}return{x:arr(c.x),z:arr(c.z),r:0}}
  let num=1;
  const API={
    OGG,T:THREE,cam,ctl,R,S,sera,vista,scegli,avviso,figli,MURI,misura,get scelto(){return sel},get vistaOra(){return ora},get notte(){return notte},
    aggiungi(t,g=0,c=0){const h=nuovo({i:num++,t,g,c});metti(h,cercaPosto(h));aggiorna();scegli(h);mosso(h);return h},
    togli(h){figli(h).forEach(f=>API.togli(f));if(h.ex){h.tolto=true}else{h.o.removeFromParent();OGG.delete(h.id)}if(sel===h)scegli(null);aggiorna()},
    rimetti(h){h.tolto=false;metti(h,{...h.posto0});aggiorna()},
    ruota(h,d){const p={...h.posto};p.r=arr(((p.r||0)+d)%(2*PI));if(p.x!==undefined)[p.x,p.z]=dentroSala(h,p.x,p.z,p.r).map(v=>arr(v));metti(h,p);aggiorna()},
    sposta(h,dx,dy){const p={...h.posto};if(p.m){const w=MURI[p.m];p.s=arr(Math.min(w.l-h.box.max.x,Math.max(-h.box.min.x,p.s+dx)));if(!h.def.base)p.y=arr(Math.min(w.h-h.box.max.y,Math.max(-h.box.min.y,p.y+dy)))}
      else if(p.p!==undefined){const P=OGG.get(p.p).piani[p.k];p.px=arr(Math.min(P[2],Math.max(P[1],p.px+dx)));p.pz=arr(Math.min(P[4],Math.max(P[3],p.pz-dy)))}
      else{/* le frecce seguono lo schermo */const d=new V3();cam.getWorldDirection(d);d.y=0;if(d.length()<.05)d.set(0,0,-1).applyQuaternion(cam.quaternion).setY(0),d.length()<.05&&d.set(0,1,0).applyQuaternion(cam.quaternion).setY(0);d.normalize();const R=[-d.z,d.x],[x,z]=dentroSala(h,p.x+R[0]*dx+d.x*dy,p.z+R[1]*dx+d.z*dy,p.r||0);p.x=arr(x);p.z=arr(z)}metti(h,p);aggiorna()},
    cambia(h,k,v){h.dati[k]=v;costruisci(h);const p=h.posto;figli(h).forEach(f=>{const P=h.piani?.[Math.min(f.posto.k,h.piani.length-1)];if(!P)return API.togli(f);f.posto.k=Math.min(f.posto.k,h.piani.length-1);f.posto.px=Math.min(P[2],Math.max(P[1],f.posto.px));metti(f,f.posto)});if(p.x!==undefined){const[x,z]=dentroSala(h,p.x,p.z,p.r||0);metti(h,{...p,x:arr(x),z:arr(z)})}else if(p.m){const w=MURI[p.m];metti(h,{...p,s:arr(Math.min(w.l-h.box.max.x-.01,Math.max(-h.box.min.x+.01,p.s))),y:h.def.base?0:arr(Math.min(w.h-h.box.max.y,Math.max(.02-h.box.min.y,p.y)))})}aggiorna()},
    duplica(h){const n=nuovo({i:num++,...h.dati}),C=figli(h),vecchio=sel;if(h.posto.p!==undefined)sel=OGG.get(h.posto.p);let p=cercaPosto(n);if(h.posto.m){const w=MURI[h.posto.m],L=h.box.max.x-h.box.min.x+.08;p={...h.posto};for(const s of[h.posto.s+L,h.posto.s-L,h.posto.s]){if(s+h.box.max.x<w.l&&s+h.box.min.x>0){p.s=arr(s);break}}}else if(h.posto.x!==undefined&&p.x!==undefined){const c=Math.cos(h.posto.r||0),s=Math.sin(h.posto.r||0),L=h.box.max.x-h.box.min.x+.06;for(const k of[1,-1,2,-2]){const x=h.posto.x+c*L*k,z=h.posto.z-s*L*k,[a,b]=dentroSala(n,x,z,h.posto.r||0);if(Math.hypot(a-x,b-z)<.02&&libero(n,a,b,h.posto.r||0)){p={x:arr(a),z:arr(b),r:h.posto.r||0};break}}}
      sel=vecchio;metti(n,p);C.forEach(f=>{if(!f.ex){const m=nuovo({i:num++,...f.dati});metti(m,{...f.posto,p:n.id})}});aggiorna();scegli(n);mosso(n)},
    stato(){const ex={},it=[];for(const h of OGG.values()){if(h.ex){if(h.tolto)ex[h.id]=0;else if(h.spostato)ex[h.id]=h.posto}else it.push({i:h.id,...h.dati,...h.posto})}return imbiancata?{v:1,ex,it,w:1}:{v:1,ex,it}},
    get imbiancata(){return imbiancata},imbianca,
    carica(s){if(imbiancata!==!!s.w)imbianca(s.w).catch(()=>{});scegli(null,true);for(const h of[...OGG.values()])if(!h.ex){h.o.removeFromParent();OGG.delete(h.id)}for(const h of OGG.values()){h.tolto=false;metti(h,{...h.posto0})}
      for(const k in s.ex||{}){const h=OGG.get(k);if(!h?.ex)continue;if(s.ex[k]===0)h.tolto=true;else if(h.k==='m'?MURI[s.ex[k].m]:s.ex[k].x!==undefined)metti(h,{...s.ex[k]})}
      num=1;const L=(s.it||[]).filter(d=>TIPI[d.t]);L.forEach(d=>{nuovo(d);num=Math.max(num,d.i+1)});/* prima chi regge, poi chi è appoggiato */L.forEach(d=>{const{i,t,g,c,...p}=d;const h=OGG.get(i);h.posto=p;if(p.p===undefined)metti(h,p)});for(let g=0;g<3;g++)L.forEach(d=>{if(d.p!==undefined){const{i,t,g:_,c,...p}=d;metti(OGG.get(i),p)}});aggiorna();scelto(null)},
    foto(w=1280,h=800){const v=[cam.aspect,cam.fov,R.getPixelRatio()],b=bordo.visible;bordo.visible=false;R.setPixelRatio(1);R.setSize(w,h,false);cam.aspect=w/h;cam.fov=fovDi(cam.userData.f||50);cam.updateProjectionMatrix();muri();R.shadowMap.needsUpdate=true;R.render(S,cam);const u=canvas.toDataURL('image/jpeg',.86);bordo.visible=b;[cam.aspect,cam.fov]=v;R.setPixelRatio(v[2]);misura();return u},
    modello,disegna(){muri();cornice();R.render(S,cam);da=false}};
  function giro(){requestAnimationFrame(giro);if(volo){const k=Math.min(1,(performance.now()-volo.t0)/800),e=k*k*(3-2*k);cam.position.lerpVectors(volo.p0,volo.p,e);ctl.target.lerpVectors(volo.q0,volo.q,e);cam.fov=volo.f0+(volo.F-volo.f0)*e;cam.updateProjectionMatrix();muri();da=true;if(k===1)volo=null}ctl.update();if(da){cornice();R.render(S,cam);da=false}}
  misura();luci();pavimento(true);vista('spaccato',true);aggiorna();if(!new URLSearchParams(location.search).has('fermo'))giro();API.oltre=oltrePorte();return API}
