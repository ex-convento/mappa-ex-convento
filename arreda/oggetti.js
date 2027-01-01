/* Oggetti delle proposte: piante, ceramiche, quadri, mensole, parete attrezzata. Misure in metri. Niente modelli scaricati: tutto disegnato qui */
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const PI=Math.PI,V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const caso=s=>()=>((s=Math.imul(s^s>>>15,0x2c1b3c6d)+0x6d2b79f5|0)>>>0)/4294967296;
const tela=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};

/* ---------- materiali ---------- */
const PIETRE={};export const caricaPietre=base=>Promise.all(['marmo','granito','granito_scuro','giallina'].map(async k=>{const t=await new THREE.TextureLoader().loadAsync(`${base}pietra-${k}.webp`);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;PIETRE[k]=t}));
const MAT=new Map();
const mat=(k,o)=>{if(!MAT.has(k)){const m=new THREE.MeshStandardMaterial({roughness:.8,...o});m.name=k;MAT.set(k,m)}return MAT.get(k)};
const grana=(w,h,base,riga,n,seme)=>tela(w,h,(g)=>{const q=caso(seme);g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<n;i++){g.strokeStyle=riga;g.globalAlpha=.04+q()*.16;g.lineWidth=.6+q()*2.4;const y=q()*h,a=q()*6,b=q()*PI*2;g.beginPath();for(let x=0;x<=w;x+=16)g.lineTo(x,y+Math.sin(x/w*PI*2+b)*a);g.stroke()}});
export const Tondo=RoundedBoxGeometry;
export const M={
  pino:()=>mat('pino',{map:(()=>{const t=grana(512,256,'#d9b27c','#8a5a2a',90,3);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})(),roughness:.65}),
  ply:()=>mat('ply',{map:(()=>{const t=grana(512,512,'#e2c79b','#a97c48',70,8);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})(),roughness:.7}),
  tinta:(c,r=.8,x={})=>mat('t'+c+r,{color:c,roughness:r,...x}),
  smalto:c=>mat('s'+c,{color:c,roughness:.22,envMapIntensity:1.1}),
  grezzo:c=>mat('g'+c,{color:c,roughness:.92}),
  foglia:()=>mat('foglia',{vertexColors:true,side:THREE.DoubleSide,roughness:.55}),
  /* pietre dei tavoli veri: immagini caricate all'inizio con caricaPietre() */
  pietra:k=>mat('pietra'+k,{map:PIETRE[k]||null,color:PIETRE[k]?0xffffff:0xd8d8d4,roughness:.28}),
  ferro:()=>mat('ferro',{color:0x2b2b2d,roughness:.5,metalness:.3})
};
const acciaio=()=>mat('acciaio',{color:0xb9bdbf,roughness:.35,metalness:.6});

export {mat,acciaio,tela};
/* ---------- attrezzi ---------- */
export const su=(g,m,x=0,y=0,z=0,ry=0,rx=0,rz=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=true;o.receiveShadow=true;return o};
export const box=(w,h,d,m,x=0,y=0,z=0,ry=0,r=0)=>{const g=r?new RoundedBoxGeometry(w,h,d,3,r):new THREE.BoxGeometry(w,h,d);if(m.map){const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,s=(x*.7+y*1.3+z*.9);for(let i=0;i<p.count;i++){const a=[p.getX(i),p.getY(i),p.getZ(i)],k=[n.getX(i),n.getY(i),n.getZ(i)].map(Math.abs),j=k.indexOf(Math.max(...k)),e=[0,1,2].filter(t=>t!==j),dim=[w,h,d],L=dim[e[0]]>=dim[e[1]]?e:[e[1],e[0]];u.setXY(i,a[L[0]]*.9+s,a[L[1]]*1.6+s)}}return su(g,m,x,y+h/2,z,ry)};
export const cil=(r,h,m,x=0,y=0,z=0,r2=r,n=24)=>su(new THREE.CylinderGeometry(r2,r,h,n),m,x,y+h/2,z);
export const tornito=(P,m,x=0,y=0,z=0,n=36)=>su(new THREE.LatheGeometry(P.map(p=>new THREE.Vector2(Math.max(p[0],.0001),p[1])),n),m,x,y,z);
export const liscio=(P,n=40)=>new THREE.CatmullRomCurve3(P.map(p=>V(p[0],p[1],0))).getPoints(n).map(p=>[p.x,p.y]);
export const tubo=(P,r,m,n=20)=>su(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p=>V(...p))),n,r,6),m);
export const gruppo=(...L)=>{const g=new THREE.Group();L.flat(9).forEach(o=>o&&g.add(o));return g};
export const a=(o,x,y,z,ry=0,s=1)=>{o.position.set(x,y,z);o.rotation.y=ry;o.scale.setScalar(s);return o};
/* ombra morbida dipinta dove un oggetto tocca */
let OMB;export const ombra=(w,d,x=0,z=0,y=.004,k=.55,muro=false)=>{OMB??=tela(128,128,(g)=>{const r=g.createRadialGradient(64,64,10,64,64,64);r.addColorStop(0,'rgba(40,28,18,1)');r.addColorStop(.45,'rgba(40,28,18,.6)');r.addColorStop(1,'rgba(40,28,18,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({map:OMB,transparent:true,opacity:k,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));if(muro)m.position.set(x,y,z);else{m.rotation.x=-PI/2;m.position.set(x,y,z)}m.renderOrder=2;m.userData.ombra=1;return m};

/* ---------- foglie: strisce con il colore nei vertici ---------- */
export class Foglie{constructor(){this.p=[];this.c=[];this.i=[]}
  /* asse: punti; larg(t): mezza larghezza; lato: direzione della lama; col(t,s): colore */
  lama(P,larg,lato,col,piega=.25){const b=this.p.length/3,n=P.length;P.forEach((p,k)=>{const t=k/(n-1),w=larg(t);for(const s of[-1,0,1]){const q=p.clone().addScaledVector(lato,s*w);if(s)q.y+=w*piega;this.p.push(q.x,q.y,q.z);const c=col(t,s);this.c.push(c.r,c.g,c.b)}});
    for(let k=0;k<n-1;k++)for(let s=0;s<2;s++){const a=b+k*3+s;this.i.push(a,a+1,a+3,a+1,a+4,a+3)}}
  mesh(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(this.p.length/3*2),2));g.setIndex(this.i);g.computeVertexNormals();return su(g,M.foglia())}}
export const col=h=>new THREE.Color(h),misto=(a,b,t)=>a.clone().lerp(b,t),arco=(o,d,l,cade,n=8,rigido=1)=>{const P=[];for(let k=0;k<=n;k++){const t=k/n;P.push(V(o.x+d.x*l*t,o.y+d.y*l*t*rigido-cade*t*t*l,o.z+d.z*l*t))}return P};
export const ellisse=(w,pos=.5)=>t=>w*Math.sin(PI*Math.pow(Math.min(1,t),pos<.5?.75:1.15))**.8+.0008;
export const PIANTE={
  kentia(h=1.9,seme=1){const q=caso(seme),F=new Foglie(),V1=col(0x2f5a2c),V2=col(0x5d8a42),S=[];
    for(let f=0;f<9;f++){const an=f*2.4+q()*.4,inc=.16+f*.075+q()*.06,l=h*(.62+q()*.3),d=V(Math.cos(an)*Math.sin(inc),Math.cos(inc),Math.sin(an)*Math.sin(inc)),P=arco(V(Math.cos(an)*.02,.02,Math.sin(an)*.02),d,l*1.12,.16+inc*.42,26),lat=V(-Math.sin(an),0,Math.cos(an));
      S.push(tubo(P.filter((_,i)=>i%5==0||i==26).map(p=>p.toArray()),.0065,M.tinta(0x6d8c46,.6),22));
      for(let k=9;k<=26;k++){const t=(k-9)/17,tg=P[k].clone().sub(P[k-1]).normalize(),L=(.20+.30*Math.sin(PI*(.12+t*.8)))*h*.42;
        for(const s of[-1,1]){const dd=lat.clone().multiplyScalar(s*.86).addScaledVector(tg,.5+t*.55).normalize(),c=misto(V1,V2,q()*.6+t*.3);F.lama(arco(P[k],dd,L,.42+q()*.12,6),ellisse(.0135+.004*q(),.3),tg,()=>c,.1)}}}
    return gruppo(S,F.mesh())},
  aspidistra(h=.6,seme=2,n=20){const q=caso(seme),F=new Foglie(),A=col(0x23491f),B=col(0x447034);
    for(let i=0;i<n;i++){const an=q()*PI*2,r=.07*Math.sqrt(q()),inc=.1+q()*.42,d=V(Math.cos(an)*Math.sin(inc),Math.cos(inc),Math.sin(an)*Math.sin(inc)),l=h*(.72+q()*.42),lat=V(-Math.sin(an),0,Math.cos(an)),c=misto(A,B,q());F.lama(arco(V(Math.cos(an)*r,0,Math.sin(an)*r),d,l,.12+inc*.45,11),t=>t<.3?.004:.004+.046*Math.sin(PI*((t-.3)/.7)**.8),lat,(t,s)=>s?c:misto(c,B,.5),.35)}
    return F.mesh()},
  falangio(r=.32,seme=3,figli=0){const q=caso(seme),F=new Foglie(),G=col(0x4f8a3a),C=col(0xe8edc0),S=[],ciuffo=(o,r,n)=>{for(let i=0;i<n;i++){const an=i*2.4+q(),inc=.25+q()*.85,d=V(Math.cos(an)*Math.sin(inc),Math.cos(inc),Math.sin(an)*Math.sin(inc));F.lama(arco(o,d,r*(.9+q()*.55),.95,9),t=>.0085*r/.3*(1-t*.9)+.0008,V(-Math.sin(an),0,Math.cos(an)),(t,s)=>s?G:C,.3)}};
    ciuffo(V(0,0,0),r,46);for(let i=0;i<figli;i++){const an=.6+i*2.1,l=.35+q()*.25,e=V(Math.cos(an)*(r*.75),-l,Math.sin(an)*(r*.6));S.push(tubo([[0,.03,0],[e.x*.6,.07,e.z*.6],[e.x*.95,-.08,e.z*.95],e.toArray()],.0022,M.tinta(0xc9cf8e,.7),14));ciuffo(e,r*.34,14)}return gruppo(S,F.mesh())},
  felce(r=.42,seme=4,n=34,giu=.75){const q=caso(seme),F=new Foglie(),A=col(0x3c7030),B=col(0x86b055);
    for(let f=0;f<n;f++){const an=f*2.39996+q()*.2,inc=.3+(f/n)*.95,d=V(Math.cos(an)*Math.sin(inc),Math.cos(inc),Math.sin(an)*Math.sin(inc)),P=arco(V(0,0,0),d,r*(1.05+q()*.5),giu,18),lat=V(-Math.sin(an),0,Math.cos(an)),c=misto(A,B,q());
      for(let k=1;k<=18;k++){const t=k/18,tg=P[k].clone().sub(P[k-1]).normalize(),L=r*.15*Math.sin(PI*(.1+t*.88))+.006;for(const s of[-1,1])F.lama([P[k],P[k].clone().addScaledVector(lat,s*L*.55).addScaledVector(tg,L*.12),P[k].clone().addScaledVector(lat,s*L).addScaledVector(tg,L*.3)],u=>r*.021*(1-u*.75),tg,()=>c,0)}}
    return F.mesh()},
  calatea(h=.42,seme=5,n=15){const q=caso(seme),F=new Foglie(),A=col(0x2b5a30),B=col(0xa9c98a),S=[];
    for(let i=0;i<n;i++){const an=i*2.4+q()*.5,inc=.15+q()*.6,d=V(Math.cos(an)*Math.sin(inc),Math.cos(inc),Math.sin(an)*Math.sin(inc)),l=h*(.45+q()*.3),e=d.clone().multiplyScalar(l),d2=V(Math.cos(an)*.9,.35-inc*.3,Math.sin(an)*.9).normalize(),L=h*(.42+q()*.12);S.push(tubo([[0,0,0],[e.x*.45,e.y*.6,e.z*.45],e.toArray()],.0028,M.tinta(0x6b8a4a,.7),8));
      F.lama(arco(e,d2,L,.35,16),ellisse(h*.15,.4),V(-Math.sin(an),0,Math.cos(an)),(t,s)=>s?(Math.floor(t*16)%2?A:misto(A,B,.35)):B,.12)}return gruppo(S,F.mesh())},
  cadente(l=.7,seme=6,n=9,c1=0x3f6f35,c2=0x86a95c){const q=caso(seme),F=new Foglie(),A=col(c1),B=col(c2),S=[];
    for(let i=0;i<n;i++){const an=i/n*PI*2+q()*.5,r=.07+q()*.07,L=l*(.45+q()*.6),P=[];for(let k=0;k<=16;k++){const t=k/16;P.push(V(Math.cos(an+t*.5)*r*(1+t*.3),.05*Math.sin(PI*Math.min(1,t*3))-Math.max(0,t-.12)*L,Math.sin(an+t*.5)*r*(1+t*.3)))}S.push(tubo(P.filter((_,i)=>i%2==0).map(p=>p.toArray()),.0022,M.tinta(0x7a8a4f,.8),16));
      P.forEach((p,k)=>{for(const s of[-1,1]){const d=V(Math.cos(an+s*1.1+q()*.5),-.25+q()*.4,Math.sin(an+s*1.1)).normalize(),c=misto(A,B,q()),L=.042+q()*.022;F.lama(arco(p,d,L,.25,5),ellisse(.0155),V(-d.z,0,d.x).normalize(),()=>c,.2)}})}
    return gruppo(S,F.mesh())},
  peperomia(r=.13,seme=7,n=34){const q=caso(seme),F=new Foglie(),A=col(0x3a6b3a),B=col(0x9dbb72);for(let i=0;i<n;i++){const an=i*2.4,inc=.2+(i/n)*1.2,d=V(Math.cos(an)*Math.sin(inc),Math.cos(inc),Math.sin(an)*Math.sin(inc)),e=d.clone().multiplyScalar(r*(.6+q()*.5)),d2=V(Math.cos(an),.25,Math.sin(an)).normalize(),c=misto(A,B,q()*.8);F.lama(arco(e,d2,r*.55,.3,6),ellisse(r*.24),V(-Math.sin(an),0,Math.cos(an)),(t,s)=>s?c:B,.15)}return F.mesh()}
};

/* ---------- ceramiche ---------- */
export const spess=(P,s)=>[...P,...P.slice().reverse().filter(p=>p[1]>P[0][1]+s).map(p=>[Math.max(.002,p[0]-s),p[1]]),[.001,P[0][1]+s]];
export const SM={bianco:0xd9d3c4,verde:0x2c6349,blu:0x24457f,ocra:0xb07c2f,terra:0x9c5a3b,nero:0x23211f,salvia:0x80927b,celeste:0x7f9fa9,rosso:0x8f3826,crema:0xc4b391};
export const CER={
  bottiglia:(h,c)=>tornito(spess(liscio([[.0,0],[h*.2,.002],[h*.25,h*.22],[h*.19,h*.45],[h*.07,h*.64],[h*.055,h*.88],[h*.085,h]]),.004),M.smalto(c)),
  panciuto:(h,c)=>tornito(spess(liscio([[0,0],[h*.22,.002],[h*.42,h*.38],[h*.36,h*.72],[h*.2,h*.88],[h*.24,h]]),.005),M.smalto(c)),
  cilindro:(h,c,g)=>tornito(spess([[0,0],[h*.24,0],[h*.255,.006],[h*.25,h*.5],[h*.26,h]],.005),g?M.grezzo(c):M.smalto(c)),
  anfora(h,c){const b=tornito(spess(liscio([[0,0],[h*.13,.002],[h*.12,h*.05],[h*.3,h*.42],[h*.27,h*.66],[h*.1,h*.82],[h*.1,h*.92],[h*.15,h]]),.005),M.smalto(c));return gruppo(b,[-1,1].map(s=>tubo([[s*h*.1,h*.91,0],[s*h*.27,h*.9,0],[s*h*.32,h*.75,0],[s*h*.25,h*.62,0]],h*.022,M.smalto(c))))},
  ciotola:(r,c,c2)=>gruppo(tornito(liscio([[0,.004],[r*.45,0],[r*.5,.006],[r*.85,r*.35],[r,r*.62]]),M.smalto(c)),tornito(liscio([[r,r*.62],[r*.82,r*.36],[r*.45,r*.06],[.001,r*.05]]),mat('int'+(c2??c),{color:c2??c,roughness:.2,side:THREE.DoubleSide}))),
  tazza:(h,c)=>gruppo(tornito(spess([[0,0],[h*.4,0],[h*.44,.005],[h*.44,h]],.004),M.smalto(c)),tubo([[h*.43,h*.82,0],[h*.78,h*.78,0],[h*.78,h*.3,0],[h*.43,h*.25,0]],h*.055,M.smalto(c))),
  brocca(h,c){return gruppo(tornito(spess(liscio([[0,0],[h*.2,.002],[h*.33,h*.35],[h*.2,h*.72],[h*.17,h*.85],[h*.23,h]]),.005),M.smalto(c)),tubo([[h*.18,h*.9,0],[h*.45,h*.92,0],[h*.48,h*.55,0],[h*.31,h*.42,0]],h*.035,M.smalto(c)))},
  /* il pumo, il bocciolo portafortuna dei balconi grottagliesi */
  pumo(h,c){const g=gruppo(tornito(liscio([[0,0],[h*.24,0],[h*.25,h*.05],[h*.12,h*.12],[h*.11,h*.2],[h*.2,h*.27],[h*.13,h*.33],[h*.3,h*.55],[h*.24,h*.8],[h*.06,h*.96],[0,h]],60),M.smalto(c)));for(let i=0;i<4;i++){const an=i*PI/2+.3,P=[];for(let k=0;k<=8;k++){const t=k/8,y=h*(.34+t*.42),r=h*(.14+.19*Math.sin(PI*(.12+t*.62)))+h*.012+(t>.8?h*.05*(t-.8)*5:0);P.push([Math.cos(an)*r,y,Math.sin(an)*r])}const t=su(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p=>V(...p))),16,h*.06,8),M.smalto(c));t.scale.set(1,1,1);g.add(t)}return g},
  scultura(h,c,k=0){const m=M.grezzo(c);if(k==0){const L=[];for(let i=0;i<4;i++)L.push(a(tornito(liscio([[0,0],[h*.13,h*.01],[h*.17,h*.12],[h*.12,h*.24],[0,h*.25]]),m),0,h*.235*i,0,0,1-i*.13));return gruppo(L)}
    if(k==1)return gruppo(cil(h*.16,h*.08,m),su(new THREE.TorusGeometry(h*.3,h*.095,18,40),m,0,h*.44,0,.3),su(new THREE.SphereGeometry(h*.1,20,14),M.smalto(SM.ocra),0,h*.86,0));
    return gruppo(tornito(liscio([[0,0],[h*.12,0],[h*.1,h*.2],[h*.2,h*.45],[h*.09,h*.66],[h*.14,h*.82],[0,h]]),m))}
};
/* piatto da muro dipinto: disco con bordo, guarda verso +z */
const PIATTI=new Map();
export const piatto=(r,k)=>{if(!PIATTI.has(k))PIATTI.set(k,tela(256,256,(g,w)=>{const c=w/2,q=caso(k*77+5),[f,s,o]=[['#ece6d6','#1f4fa0','#c98a2b'],['#2f7a55','#e9e4d6','#c98a2b'],['#c98a2b','#3a2415','#e9e4d6'],['#e9e4d6','#2f7a55','#a63a24'],['#1f4fa0','#e9e4d6','#c98a2b'],['#b5643c','#f0e2c4','#2b211a'],['#dfe6e2','#1b2327','#8fb6c2']][k%7];
    g.fillStyle=f;g.fillRect(0,0,w,w);g.strokeStyle=s;g.fillStyle=s;g.lineCap='round';const t=k%5;
    g.lineWidth=7;g.beginPath();g.arc(c,c,c*.84,0,7);g.stroke();
    if(t==0){for(let i=0;i<20;i++){const a=i/20*PI*2;g.beginPath();g.ellipse(c+Math.cos(a)*c*.68,c+Math.sin(a)*c*.68,13,6,a,0,7);g.fill()}g.fillStyle=o;g.beginPath();g.arc(c,c,26,0,7);g.fill();for(let i=0;i<8;i++){const a=i/8*PI*2;g.fillStyle=s;g.beginPath();g.ellipse(c+Math.cos(a)*48,c+Math.sin(a)*48,20,9,a,0,7);g.fill()}}
    if(t==1){for(let i=0;i<5;i++){g.lineWidth=5+i*1.5;g.beginPath();g.arc(c,c,12+i*17,i,i+5.2);g.stroke()}}
    if(t==2){g.lineWidth=5;for(let i=0;i<9;i++){g.beginPath();g.moveTo(c-80,c-64+i*16);g.bezierCurveTo(c-30,c-90+i*16,c+30,c-38+i*16,c+80,c-64+i*16);g.stroke()}}
    if(t==3){g.lineWidth=6;g.beginPath();g.moveTo(c,c+76);g.quadraticCurveTo(c+10,c,c-6,c-74);g.stroke();for(let i=0;i<6;i++)for(const d of[-1,1]){g.beginPath();g.ellipse(c+d*28,c+54-i*22,26-i*2,8,d*-.6,0,7);g.fill()}g.fillStyle=o;g.beginPath();g.arc(c-6,c-78,11,0,7);g.fill()}
    if(t==4){for(let i=0;i<70;i++){g.globalAlpha=.9;g.fillStyle=i%4?s:o;g.beginPath();g.arc(c+(q()-.5)*w*.72,c+(q()-.5)*w*.72,2+q()*9,0,7);g.fill()}g.globalAlpha=1}}));
  const P=liscio([[.001,.006],[r*.6,.006],[r*.72,.012],[r*.98,.026],[r,.03]],24),g=new THREE.LatheGeometry(P.map(p=>new THREE.Vector2(...p)),48),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,.5+p.getX(i)/r/2,.5-p.getZ(i)/r/2);g.rotateX(PI/2);const m=su(g,mat('pi'+k,{map:PIATTI.get(k),roughness:.25,side:THREE.DoubleSide}));m.position.z=.004;return gruppo(m)};
export const VASI={
  cotto:(r,h)=>gruppo(tornito(spess([[0,0],[r*.68,0],[r*.94,h*.8],[r*1.04,h*.8],[r*1.06,h],[r*.97,h]],.008),M.grezzo(0xa35c39)),cil(r*.9,.01,M.grezzo(0x3a2a1e),0,h*.86,0)),
  smaltato:(r,h,c)=>gruppo(tornito(spess(liscio([[0,0],[r*.7,.003],[r,h*.35],[r*1.02,h*.7],[r*.93,h]]),.008),M.smalto(c)),cil(r*.88,.01,M.grezzo(0x3a2a1e),0,h*.88,0)),
  dritto:(r,h,c)=>gruppo(tornito(spess([[0,0],[r*.96,0],[r,.01],[r,h]],.009),M.smalto(c)),cil(r*.95,.01,M.grezzo(0x3a2a1e),0,h*.9,0))
};
/* pianta nel suo vaso: y della terra */
export const inVaso=(vaso,h,p,ry=0)=>{p.position.y+=h*.87;p.rotation.y=ry;return gruppo(vaso,p)};

/* ---------- quadri (segnaposto: vanno quelli dei soci) ---------- */
export const DIS={
  vasi(g,w,h){g.fillStyle='#d8a24a';g.fillRect(0,0,w,h);g.fillStyle='#8f3d22';g.fillRect(0,h*.68,w,h*.32);const v=(x,y,s,c,k)=>{g.fillStyle=c;g.beginPath();g.moveTo(x-s*.18,y);g.bezierCurveTo(x-s*.6,y-s*.35,x-s*.45,y-s*.85,x-s*.12,y-s*.95);g.lineTo(x-s*(k?.1:.2),y-s*1.35);g.lineTo(x+s*(k?.1:.2),y-s*1.35);g.lineTo(x+s*.12,y-s*.95);g.bezierCurveTo(x+s*.45,y-s*.85,x+s*.6,y-s*.35,x+s*.18,y);g.fill()};v(w*.28,h*.8,h*.36,'#f0e7d2',1);v(w*.56,h*.86,h*.46,'#1f4fa0',0);v(w*.8,h*.79,h*.28,'#2f7a55',1)},
  colline(g,w,h){const C=['#e9d9b4','#dfae58','#c27536','#7d8a4a','#4d6a3d','#8b3f27'];g.fillStyle=C[0];g.fillRect(0,0,w,h);g.fillStyle='#c8442a';g.beginPath();g.arc(w*.68,h*.3,h*.13,0,7);g.fill();for(let i=1;i<6;i++){g.fillStyle=C[i];g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=8)g.lineTo(x,h*(.34+i*.115)+Math.sin(x/w*PI*(1.4+i*.3)+i*1.7)*h*.06);g.lineTo(w,h);g.fill()}},
  archi(g,w,h){g.fillStyle='#ede4d0';g.fillRect(0,0,w,h);const C=['#a63a24','#d9953a','#2d5f6b','#8ea58a'];for(let i=0;i<4;i++){const x=w*(.14+i*.24),r=w*.1;g.fillStyle=C[i];g.beginPath();g.moveTo(x-r,h*.9);g.lineTo(x-r,h*.42);g.arc(x,h*.42,r,PI,0);g.lineTo(x+r,h*.9);g.fill();g.fillStyle='rgba(27,35,39,.85)';g.beginPath();const s=r*.5;g.moveTo(x-s,h*.9);g.lineTo(x-s,h*.56);g.arc(x,h*.56,s,PI,0);g.lineTo(x+s,h*.9);g.fill()}},
  foglie(g,w,h){g.fillStyle='#e6e0cc';g.fillRect(0,0,w,h);const q=caso(9),C=['#2f6a45','#5d8a42','#c98a2b','#1d4a43'];for(let i=0;i<16;i++){g.save();g.translate(w*(.14+.24*(i%4)+.07*(q()-.5)),h*(.15+.235*Math.floor(i/4)+.07*(q()-.5)));g.rotate(q()*7);g.fillStyle=C[i%4];g.beginPath();g.ellipse(0,0,h*.042,h*.135,0,0,7);g.fill();g.strokeStyle='#e6e0cc';g.lineWidth=3;g.beginPath();g.moveTo(0,-h*.12);g.lineTo(0,h*.12);g.stroke();g.restore()}},
  gesto(g,w,h){g.fillStyle='#efe8d8';g.fillRect(0,0,w,h);const q=caso(4);g.strokeStyle='#1b2327';g.lineCap='round';for(let i=0;i<26;i++){g.globalAlpha=.5;g.lineWidth=3+q()*9;g.beginPath();g.arc(w/2+(q()-.5)*14,h/2+(q()-.5)*14,Math.min(w,h)*(.3+q()*.05),.4+q()*.5,6+q()*.3);g.stroke()}g.globalAlpha=1;g.fillStyle='#b5422a';g.fillRect(w*.72,h*.76,w*.06,w*.06)},
  mare(g,w,h){const G=g.createLinearGradient(0,0,0,h);G.addColorStop(0,'#e8dcc0');G.addColorStop(.42,'#e9c48a');G.addColorStop(.46,'#2d6d84');G.addColorStop(1,'#173e52');g.fillStyle=G;g.fillRect(0,0,w,h);const q=caso(8);for(let i=0;i<90;i++){g.globalAlpha=.25;g.strokeStyle=i%3?'#bcd6d2':'#e9c48a';g.lineWidth=1+q()*4;const y=h*(.47+q()*.52),x=q()*w;g.beginPath();g.moveTo(x,y);g.lineTo(x+w*(.05+q()*.2),y);g.stroke()}g.globalAlpha=1},
  segno(g,w,h,k){g.fillStyle='#f3eee0';g.fillRect(0,0,w,h);g.strokeStyle=g.fillStyle='#22272a';g.lineWidth=w*.014;g.lineJoin='round';const c=w/2;g.beginPath();if(k%4==0){g.moveTo(c-w*.1,h*.8);g.bezierCurveTo(c-w*.42,h*.62,c-w*.3,h*.38,c-w*.07,h*.34);g.lineTo(c-w*.09,h*.2);g.lineTo(c+w*.09,h*.2);g.lineTo(c+w*.07,h*.34);g.bezierCurveTo(c+w*.3,h*.38,c+w*.42,h*.62,c+w*.1,h*.8);g.closePath();g.stroke();for(let i=0;i<4;i++){g.beginPath();g.moveTo(c-w*.24,h*(.5+i*.05));g.lineTo(c+w*.24,h*(.5+i*.05));g.stroke()}}
    if(k%4==1){g.moveTo(c,h*.84);g.quadraticCurveTo(c+w*.06,h*.5,c,h*.16);g.stroke();for(let i=0;i<5;i++)for(const s of[-1,1]){g.beginPath();g.ellipse(c+s*w*.15,h*(.72-i*.12),w*.14,h*.032,s*-.5,0,7);i%2?g.fill():g.stroke()}}
    if(k%4==2){g.moveTo(w*.2,h*.82);g.lineTo(w*.2,h*.45);g.arc(c,h*.45,w*.3,PI,0);g.lineTo(w*.8,h*.82);g.stroke();g.beginPath();g.moveTo(w*.36,h*.82);g.lineTo(w*.36,h*.52);g.arc(c,h*.52,w*.14,PI,0);g.lineTo(w*.64,h*.82);g.fill()}
    if(k%4==3){for(let i=0;i<7;i++){g.beginPath();g.ellipse(c,h*.52,w*(.06+i*.045),h*(.04+i*.038),.2,0,7);g.stroke()}}}
};
/* tela senza cornice; quadro con cornice e passepartout. Guardano verso +z, appoggiati al muro in z 0 */
export const telaDip=(w,h,n)=>{const d=.035,m=mat('tela'+n+w+'x'+h,{map:tela(Math.round(512*Math.max(1,w/h)),Math.round(512*Math.max(1,h/w)),(g,W,H)=>{DIS[n](g,W,H);const q=caso(2);g.globalAlpha=.018;for(let i=0;i<W;i+=3){g.fillStyle=q()>.5?'#fff':'#000';g.fillRect(i,0,1,H)}for(let i=0;i<H;i+=3){g.fillStyle=q()>.5?'#fff':'#000';g.fillRect(0,i,W,1)}}),roughness:.95}),f=su(new THREE.PlaneGeometry(w,h),m,0,0,d+.021);return gruppo(box(w,h,d,M.tinta(0xe6ddc8,.95),0,-h/2,.02+d/2),f,ombra(w*1.14,h*1.16,.0,.004,-.03,.5,true))};
export const quadro=(w,h,k,c='pino')=>{const s=.018,mm=c==='pino'||c==null?M.pino():M.tinta(c,.5),img=su(new THREE.PlaneGeometry(w-s*2,h-s*2),mat('seg'+k+w+'x'+h,{map:tela(384,Math.round(384*h/w),(g,W,H)=>{g.fillStyle='#faf7ef';g.fillRect(0,0,W,H);g.save();g.translate(W*.13,H*.12);g.beginPath();g.rect(0,0,W*.74,H*.76);g.clip();DIS[typeof k==='string'?k:'segno'](g,W*.74,H*.76,k);g.restore()}),roughness:.35}),0,0,.014);img.castShadow=false;
  return gruppo(img,box(w,s,.025,mm,0,h/2-s,.0125),box(w,s,.025,mm,0,-h/2,.0125),box(s,h-s*2,.025,mm,-w/2+s/2,-h/2+s,.0125),box(s,h-s*2,.025,mm,w/2-s/2,-h/2+s,.0125),ombra(w*1.16,h*1.16,0,.003,-.02,.4,true))};

/* ---------- arredi ---------- */
/* mensola da muro con staffe: centrata, piano a y 0 */
export const mensola=(l,p=.25,m=M.pino(),n=Math.ceil(l/.9)+1)=>gruppo(box(l,.028,p,m,0,-.028,p/2+.004),Array.from({length:n},(_,i)=>{const x=-l/2+.15+i*(l-.3)/(n-1);return[box(.022,.2,.006,M.ferro(),x,-.228,.005),box(.022,.006,p*.82,M.ferro(),x,-.034,p*.41),tubo([[x,-.2,.01],[x,-.12,p*.28],[x,-.036,p*.72]],.005,M.ferro(),8)]}),ombra(l*1.02,.34,0,.003,-.13,.45,true));
/* pannello forato 250 × 122 con pioli, staccato dal muro di 3 cm */
export const pannello=(w,h,c)=>{const t=tela(1500,Math.round(1500*h/w),(g,W,H)=>{if(c){g.fillStyle=c;g.fillRect(0,0,W,H)}else{g.fillStyle='#e2c79b';g.fillRect(0,0,W,H);const q=caso(12);for(let i=0;i<200;i++){g.strokeStyle='#a97c48';g.globalAlpha=.05+q()*.13;g.lineWidth=.6+q()*2.6;const y=q()*H,b=q()*7,k=q()*16;g.beginPath();for(let x=0;x<=W;x+=20)g.lineTo(x,y+Math.sin(x/W*7+b)*k);g.stroke()}g.globalAlpha=1}
    const s=W/w*.1;for(let y=s*.6;y<H;y+=s)for(let x=s/2;x<W;x+=s){g.fillStyle='#2a1c10';g.beginPath();g.arc(x,y,W/w*.009,0,7);g.fill();g.strokeStyle='rgba(255,240,210,.45)';g.lineWidth=1.5;g.beginPath();g.arc(x,y+.8,W/w*.0095,.3,2.8);g.stroke()}});
  const f=su(new THREE.PlaneGeometry(w,h),mat('pann'+c+w,{map:t,roughness:.75}),0,0,.0482);return gruppo(box(w,h,.018,M.ply(),0,-h/2,.039),f,ombra(w*1.05,h*1.1,0,.004,-.05,.55,true))};
export const piolo=(x,y,l=.09)=>{const c=su(new THREE.CylinderGeometry(.008,.008,l,10),M.pino(),x,y,.048+l/2,0,PI/2-.08);return c};
export const scuro=()=>mat('noce',{color:0x80502c,roughness:.6});
export const ATT={
  mattarello:()=>gruppo(su(new THREE.CylinderGeometry(.026,.026,.3,18),scuro(),0,-.23,.03),su(new THREE.CylinderGeometry(.011,.014,.09,12),scuro(),0,-.035,.03),su(new THREE.CylinderGeometry(.014,.011,.09,12),scuro(),0,-.425,.03)),
  spatola:(c=0)=>gruppo(box(.024,.15,.012,scuro(),0,-.16,.02),box(.055,.11,.006,c?acciaio():scuro(),0,-.27,.02)),
  miretta:()=>gruppo(su(new THREE.CylinderGeometry(.007,.009,.15,10),M.tinta(0xa63a24,.5),0,-.1,.02),su(new THREE.TorusGeometry(.019,.0018,6,20),acciaio(),0,-.195,.02)),
  tagliafilo:()=>gruppo(tubo([[-.05,-.03,.02],[-.07,-.18,.02],[0,-.25,.02],[.07,-.18,.02],[.05,-.03,.02]],.0012,acciaio()),su(new THREE.CylinderGeometry(.009,.009,.07,10),scuro(),-.05,-.03,.02,0,0,PI/2),su(new THREE.CylinderGeometry(.009,.009,.07,10),scuro(),.05,-.03,.02,0,0,PI/2)),
  calibro:()=>gruppo(su(new THREE.TorusGeometry(.085,.006,8,30,PI*1.15),scuro(),-.005,-.11,.018,0,0,1.2),su(new THREE.TorusGeometry(.085,.006,8,30,PI*1.15),scuro(),.005,-.11,.024,0,0,-1.5)),
  grembiule:(c)=>{const g=new THREE.PlaneGeometry(.46,.78,24,18),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),t=(y+.39)/.78,w=t>.68?.45-(t-.68)*.5:1;p.setX(i,x*w*.85);p.setZ(i,.035+Math.sin(x*34+t*2)*.016*(1-t*.5))}g.computeVertexNormals();return gruppo(su(g,mat('grem'+c,{color:c,roughness:.95,side:THREE.DoubleSide}),0,-.5,0),tubo([[-.07,-.115,.04],[-.02,0,.05],[.02,0,.05],[.07,-.115,.04]],.004,M.tinta(0x3a2a1e,.9)))},
  barattolo:(c,k=1)=>{const q=caso(k),L=[CER.cilindro(.13,c)];for(let i=0;i<6;i++){const x=(q()-.5)*.04,z=(q()-.5)*.04,t=(q()-.5)*.35;L.push(su(new THREE.CylinderGeometry(.0035,.0035,.2,6),i%2?scuro():M.tinta(0x2f4f6a,.5),x+t*.05,.16,z,0,0,-t),su(new THREE.ConeGeometry(.008,.035,8),M.tinta(i%2?0x3a2a1e:0xe2d6bd,.9),x+t*.13,.275,z,0,0,-t))}return gruppo(L)},
  spugna:(c=0xe3c235)=>box(.1,.05,.07,M.tinta(c,1),0,0,0,0,.012)
};
/* tenda di cotone grezzo su bastone */
export const tenda=(w,h,c,seme=1)=>{const g=new THREE.PlaneGeometry(w,h,Math.round(w*90),10),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),t=.5-p.getY(i)/h;p.setZ(i,(Math.sin(x*42+seme)*.018+Math.sin(x*17+seme*2)*.012)*(.55+t*.6))}g.computeVertexNormals();return gruppo(su(g,mat('tenda'+c,{color:c,roughness:1,side:THREE.DoubleSide}),0,h/2+.02,0),su(new THREE.CylinderGeometry(.007,.007,w+.06,10),M.ferro(),0,h+.025,0,0,0,PI/2))};
/* panca contenitore: fronte verso +z, retro in z 0 */
export const panca=(l,p=.45,h=.43,cusc=[],m=M.ply())=>gruppo(box(l,.03,p,m,0,h-.03,p/2),box(.03,h-.03,p-.02,m,-l/2+.015,0,p/2),box(.03,h-.03,p-.02,m,l/2-.015,0,p/2),Array.from({length:Math.round(l/.6)},(_,i,n=Math.round(l/.6))=>{const w=(l-.06)/n;return[box(w-.008,h-.09,.018,m,-l/2+.03+w*(i+.5),.05,p-.03),su(new THREE.CylinderGeometry(.018,.018,.006,20),M.tinta(0x2a1c10,1),-l/2+.03+w*(i+.5),h-.09,p-.02,0,PI/2)]}),cusc.map(([x,w,c,s])=>s?su(new RoundedBoxGeometry(w,w*.9,.13,4,.055),M.tinta(c,.95),x,h+.05+w*.42,.13,0,-.2,(x*7%1)*.12):box(w,.055,p-.03,M.tinta(c,.95),x,h,p/2,0,.022)),ombra(l*1.1,p*1.7,0,p*.55,.004,.6));
export const tavolino=(r,h,c)=>{const t=tela(512,512,(g,w)=>{const q=caso(21);g.fillStyle='#efe7d4';g.fillRect(0,0,w,w);const C=['#1f4fa0','#2f7a55','#c98a2b','#b5643c','#8fb6c2','#e9e4d6','#a63a24'];for(let i=0;i<8;i++)for(let j=0;j<8;j++){g.fillStyle=C[Math.floor(q()*7)];g.save();g.translate(i*64+32,j*64+32);g.rotate((q()-.5)*.1);g.fillRect(-29,-29,58,58);g.restore()}}),g=new THREE.CircleGeometry(r-.01,48);return gruppo(su(g,mat('mosaico',{map:t,roughness:.25}),0,h+.001,0,0,-PI/2),cil(r,.03,M.pino(),0,h-.03,0,r,48),[0,1,2].map(i=>{const an=i*PI*2/3+.3;return tubo([[Math.cos(an)*r*.45,h-.03,Math.sin(an)*r*.45],[Math.cos(an)*r*.82,0,Math.sin(an)*r*.82]],.014,M.pino(),4)}),ombra(r*3,r*3,0,0,.004,.55))};
export const sgabello=(h=.62,L=M.pino())=>gruppo(cil(.16,.032,L,0,h-.032,0,.16,32),[0,1,2,3].map(i=>{const an=i*PI/2+PI/4;return tubo([[Math.cos(an)*.1,h-.03,Math.sin(an)*.1],[Math.cos(an)*.17,0,Math.sin(an)*.17]],.013,M.pino(),4)}),su(new THREE.TorusGeometry(.143,.007,6,4),M.pino(),0,h*.32,0,0,PI/2,0),ombra(.5,.5,0,0,.004,.5));
export const plinto=(l,h,c=0xe9e4d8)=>gruppo(box(l,h,l,M.tinta(c,.9),0,0,0),ombra(l*1.9,l*1.9,0,0,.004,.6));
/* vaso appeso a una staffa a muro: muro in z 0, gancio a y 0 */
export const appeso=(p,giu=.45,sp=.32,c=SM.bianco,r=.12)=>gruppo(box(.025,.22,.008,M.ferro(),0,-.16,.004),tubo([[0,.04,.006],[0,.05,sp*.5],[0,0,sp]],.006,M.ferro(),12),[0,1,2].map(i=>{const an=i*PI*2/3;return tubo([[0,0,sp],[Math.cos(an)*r,-giu,sp+Math.sin(an)*r]],.0022,M.tinta(0xc9b48a,1),2)}),a(VASI.smaltato(r,r*1.5,c),0,-giu-r*1.5,sp),a(p,0,-giu-r*.15,sp));
export const faretto=(x,y,z,tx,ty,tz)=>{const d=V(tx-x,ty-y,tz-z).normalize(),c=su(new THREE.CylinderGeometry(.045,.035,.12,20),M.tinta(0xf2f0ea,.4),x,y,z);c.quaternion.setFromUnitVectors(V(0,-1,0),d);return gruppo(c,su(new THREE.CylinderGeometry(.008,.008,.14,8),M.tinta(0xf2f0ea,.4),x,y+.1,z))};

/* un solo pezzo per materiale: meno lavoro per il telefono */
export const fondi=(g,dentro)=>{g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),K=new Map(),via=[];g.traverse(o=>{if(!o.isMesh)return;let q=o.geometry.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld));if(o.matrixWorld.determinant()<0&&q.index)q.index.array.reverse();if(!q.index)q.setIndex([...Array(q.attributes.position.count).keys()]);for(const n in q.attributes)if(!['position','normal','uv','color'].includes(n)||(n==='color'&&!o.material.vertexColors))q.deleteAttribute(n);if(dentro&&(o.material.vertexColors||/^t7179334/.test(o.material.name)))dentro(q);const k=o.material;if(!K.has(k))K.set(k,[]);K.get(k).push(q);o.userData.ombra&&(k.userData.ombra=1)});
  const r=new THREE.Group();r.userData=g.userData;for(const[m,L]of K){const o=new THREE.Mesh(mergeGeometries(L),m);o.castShadow=o.receiveShadow=!m.userData.ombra;if(m.userData.ombra)o.renderOrder=2;r.add(o)}return r};
