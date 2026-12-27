/* Le sterpaglie del giardino ad agosto 2024 (giro 188), immaginate: di allora non ci sono foto. Tre forme (ciuffo secco, avena alta, stelo a ombrello) ripetute, più rovi.
   Spariscono al passaggio dell'onda: SPARISCE e l'istante di ognuna (quando) arrivano da storia.js */
import * as THREE from 'three/webgpu';
import * as T from 'three/tsl';
export default function sterpaglie({S,A,quando,SPARISCE,lightsNode,telefono,g0}){const POCO=telefono?.6:1;
let s=7;const caso=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const forma=()=>({P:[],N:[],C:[],I:[]}),chiudi=f=>{const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.Float32BufferAttribute(f.P,3));e.setAttribute('normal',new THREE.Float32BufferAttribute(f.N,3));e.setAttribute('color',new THREE.Float32BufferAttribute(f.C,3));e.setIndex(f.I);return e};
/* foglia o stelo: nastro che si piega verso fuori; largo w, alto h, piega o */
const filo=(f,x,z,a,h,w,o,c0,c1,n=4,y0=0)=>{const c=Math.cos(a),q=Math.sin(a),k=f.P.length/3;for(let i=0;i<=n;i++){const t=i/n,r=o*t*t,y=y0+h*(t-.28*o/h*t*t*t),l=w*(1-t*.92);for(const d of[-1,1]){f.P.push(x+c*r-q*l*d,y,z+q*r+c*l*d);f.N.push(c*.35,.9,q*.35);f.C.push(...[0,1,2].map(j=>c0[j]+(c1[j]-c0[j])*t))}
  if(i){const b=k+i*2;f.I.push(b-2,b-1,b,b-1,b+1,b)}}return[x+c*o,y0+h*(1-.28*o/h),z+q*o]};
const BASSO=[.20,.19,.08],SECCO=[.62,.49,.25],VERDE=[.33,.36,.13];
const ciuffo=()=>{const f=forma();for(let i=0;i<46;i++){const a=caso()*6.28,r=caso()*.13,h=.35+caso()*.6;filo(f,Math.cos(a)*r,Math.sin(a)*r,a+caso()-.5,h,.0042+caso()*.0035,h*(.15+caso()*.6),BASSO,caso()<.72?SECCO:VERDE)}return chiudi(f)};
const avena=()=>{const f=forma();for(let i=0;i<13;i++){const a=caso()*6.28,r=caso()*.16,h=.75+caso()*.5,o=h*(.12+caso()*.25),x=Math.cos(a)*r,z=Math.sin(a)*r;const p=filo(f,x,z,a,h,.0032,o,[.45,.40,.18],SECCO,5);
  for(let k=0;k<9;k++){const t=k/9,b=caso()*6.28;filo(f,p[0]-Math.cos(a)*o*.3*t,p[2]-Math.sin(a)*o*.3*t,b,-.035-caso()*.02,.007,.035,[.58,.46,.24],[.66,.54,.30],2,p[1]-t*h*.26)}}return chiudi(f)};
const ombrello=()=>{const f=forma(),SC_=[.42,.31,.18],CH=[.55,.43,.26];for(const [x,z,a,h] of[[0,0,.4,1.7],[.09,.05,2.6,1.35],[-.07,.08,4.4,1.5]]){for(const g of[0,1.57])filo(f,x,z,a+g*2,h,.008,.05,SC_,CH,4);
  for(let k=0;k<5;k++){const y=h*(.5+k*.11),b=k*2.4+a,p=filo(f,x+.02,z,b,.26,.005,.17,SC_,CH,2,y);for(let j=0;j<11;j++){const c=j*.571,q=filo(f,p[0],p[2],c,.06,.0022,.075,CH,CH,1,p[1]);filo(f,q[0],q[2],c,.012,.011,.012,[.5,.36,.2],[.62,.46,.27],1,q[1])}}}return chiudi(f)};
const m=new THREE.MeshStandardNodeMaterial({color:0xffffff,vertexColors:true,roughness:.92,side:THREE.DoubleSide});m.normalNode=T.normalViewGeometry;m.positionNode=SPARISCE;if(lightsNode)m.lightsNode=lightsNode;
const nasce=L=>new THREE.InstancedBufferAttribute(new Float32Array(L.flatMap(([x,z])=>[x,g0(x),z,quando(x,g0(x),z)])),4);
/* dove: tutto il giardino, più fitto lungo i muri, a chiazze */
const macchia=(x,z)=>.5+.5*Math.sin(x*.9+Math.sin(z*1.3)*1.4)*Math.cos(z*.8-x*.35),posti=(n,soglia)=>{const L=[];let g=0;while(L.length<n&&g++<n*30){const x=-20.5+caso()*31.5,z=9.45+caso()*(x>1.3?10.2:7.0);
  if(x>4.2&&z<11.2||x<-11&&z<11||x>9.4&&(z<11.8||z>17.2)||Math.hypot(x-8.8,z-14.3)<1.1||Math.hypot(x+5.5,z-9.4)<.7)continue;
  const bordo=Math.max(0,1-Math.min(z-9.4,Math.abs(16.6-z))/1.6);if(macchia(x,z)*.75+bordo*.5<caso()*soglia)continue;L.push([x,z,.62+macchia(x,z)*.45+bordo*.3+caso()*.25])}return L};
const G=new THREE.Group();G.name='sterpaglie';S.add(G);const o=new THREE.Object3D(),c=new THREE.Color();
const semina=(geo,L,k)=>{geo.setAttribute('nasce',nasce(L));const im=new THREE.InstancedMesh(geo,m,L.length);L.forEach(([x,z,h],i)=>{o.position.set(x,g0(x)-.02,z);o.rotation.set((caso()-.5)*.25,caso()*6.28,(caso()-.5)*.25);o.scale.set(h*k*(.9+caso()*.4),h*k,h*k*(.9+caso()*.4));o.updateMatrix();im.setMatrixAt(i,o.matrix);const v=.72+caso()*.4;im.setColorAt(i,c.setRGB(v,v*(.93+caso()*.09),v*(.8+caso()*.2)))});im.castShadow=im.receiveShadow=true;im.frustumCulled=false;G.add(im);return im};
for(let i=0;i<3;i++)semina(ciuffo(),posti(Math.round(760*POCO),.9),.85);for(let i=0;i<2;i++)semina(avena(),posti(Math.round(330*POCO),1.05),.88);semina(ombrello(),posti(95,1.2),.92);
/* rovi e arbusti secchi */
const R=posti(24,1.3).flatMap(([x,z,h])=>[0,1,2].map(()=>[x+(caso()-.5)*.9,z+(caso()-.5)*.8,h*(.4+caso()*.55)]));
A.copieModello('cespuglio',G,R.map(([x,z,h])=>[new THREE.Vector3(x,g0(x)-.1,z),new THREE.Euler((caso()-.5)*.7,caso()*6,(caso()-.5)*.7),new THREE.Vector3(h*(.7+caso()*.7),h*(.7+caso()*.9),h*(.7+caso()*.6))]),{
  materiale:q=>{const d=q.clone();d.color.setRGB(1.1,.72,.48);d.normalNode=T.normalViewGeometry;d.positionNode=SPARISCE;return d},
  fatto(im){R.forEach((_,i)=>{const v=.75+caso()*.35;im.setColorAt(i,caso()<.4?c.setRGB(v,.55*v,.36*v):c.setRGB(.66*v,.6*v,.32*v))});im.geometry=im.geometry.clone();im.geometry.setAttribute('nasce',nasce(R));im.frustumCulled=false;im.castShadow=im.receiveShadow=true;im.renderOrder=1}});
return G}
