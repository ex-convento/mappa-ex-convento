/* Quello che si vede oltre le porte (giro 210): un pezzo di Deposito da P1 e P2, di patio da P3, di Studio da P4. È solo uno sfondo: non si sceglie e non si sposta.
   Ci sono soltanto i triangoli che si vedono dalle porte (tools/arreda/), e si disegnano soltanto dentro il vano: dall'alto il Deposito non spunta attorno alla sala.
   Si carica dopo la sala. Se non arriva restano i fondi in tinta di prima */
import * as THREE from 'three';
const PEZZI=[{"w":"N","t":null,"o":[-6.2,-0.002,2.498],"s":0.00021872465094987408,"v":35792,"i":57813,"l":0},{"w":"N","t":"v","o":[-4.6645,0.0083,3.0843],"s":0.00013585549706263828,"v":4138,"i":5121,"l":0},{"w":"S","t":null,"o":[-6.11,-0.1,-19.12],"s":0.0002536049439230945,"v":11952,"i":20673,"l":0},{"w":"S","t":"v","o":[-5.7318,0.0103,-11.975],"s":5.846921492332341e-05,"v":10,"i":12,"l":0},{"w":"S","t":"f","o":[-5.741,-0.002,-11.9],"s":0.00012344548714427405,"v":123,"i":249,"l":0},{"w":"O","t":null,"o":[-12.325,-0.0021,-3.17],"s":9.712397955291065e-05,"v":17878,"i":27744,"l":0},{"w":"O","t":"v","o":[-11.5844,0.172,-2.868],"s":6.537651636530097e-05,"v":282,"i":558,"l":0},{"w":"O","t":"f","o":[-11.2162,0.05,-1.87],"s":6.0608834973678184e-05,"v":52,"i":78,"l":0}];
const VANI=[['N',-3.52,2.5,1.0,2.21,0],['N',3.1,2.5,1.25,2.21,0],['S',-3.27,-2.5,1.21,2.15,0],['O',-6,-.79,1.3,2.38,Math.PI/2]];
export async function oltre(S,base){
  const r=await fetch(base+'oltre.dat');if(!r.ok)throw Error('oltre '+r.status);
  const B=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),car=new THREE.TextureLoader(),T={};
  const prendi=async l=>{if(!T[l]){const t=await car.loadAsync(`${base}oltre-${l}.webp`);t.colorSpace=THREE.SRGBColorSpace;t.flipY=false;t.anisotropy=4;T[l]=t}return T[l]};await prendi('giorno');
  /* ogni lato ha il suo numero: dalla porta del patio non si vede mai il Deposito */const N={N:1,S:2,O:3},dentro=w=>({stencilWrite:true,stencilRef:N[w],stencilFunc:THREE.EqualStencilFunc}),G=new THREE.Group(),M=[];let o=0;const pari=()=>{o+=(4-o%4)%4};
  for(const p of PEZZI){const q=new Uint16Array(B,o,p.v*3);o+=p.v*6;const u=new Uint16Array(B,o,p.v*2);o+=p.v*4;pari();const I=p.l?new Uint32Array(B,o,p.i):new Uint16Array(B,o,p.i);o+=p.i*(p.l?4:2);pari();
    const P=new Float32Array(p.v*3),U=new Float32Array(p.v*2);for(let i=0;i<P.length;i++)P[i]=p.o[i%3]+q[i]*p.s;for(let i=0;i<U.length;i++)U[i]=u[i]/65535;
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex(new THREE.BufferAttribute(I,1));
    const m=new THREE.MeshBasicMaterial({map:T.giorno,side:THREE.DoubleSide,transparent:p.t==='v',depthWrite:p.t!=='v',alphaTest:p.t==='f'?.16:0,...dentro(p.w)}),me=new THREE.Mesh(g,m);me.userData.w=p.w;me.renderOrder=p.t==='v'?-1:6;M.push(m);G.add(me)}
  /* dietro a tutto: il cielo sopra il patio, l'intonaco in fondo alle sale */
  const C=[['S',0,-30,0xdbe8ee,0x12151c,0],['N',0,12,0xcbbfa8,0x6f5a3e,Math.PI],['O',-16,0,0xcbbfa8,0x6f5a3e,Math.PI/2]].map(([w,x,z,g,n,ry])=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(90,50),new THREE.MeshBasicMaterial({color:g,...dentro(w)}));m.position.set(x,8,z);m.rotation.y=ry;m.renderOrder=7;m.userData={g,n,w};G.add(m);return m});
  /* il vano di ogni porta segna dove si può disegnare */
  VANI.forEach(([w,x,z,l,h,ry])=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(l+.12,h+.06),new THREE.MeshBasicMaterial({side:THREE.DoubleSide,colorWrite:false,depthWrite:false,stencilWrite:true,stencilRef:N[w],stencilZPass:THREE.ReplaceStencilOp}));m.position.set(x,h/2,z);m.rotation.y=ry;m.renderOrder=5;m.userData.w=w;G.add(m)});
  G.traverse(x=>{x.matrixAutoUpdate=false;x.updateMatrix();x.frustumCulled=false});S.add(G);
  return{muri:n=>G.children.forEach(m=>{m.visible=!n[m.userData.w]}),async luce(l){const t=await prendi(l);M.forEach(m=>{m.map=t});C.forEach(m=>m.material.color.set(l==='notte'?m.userData.n:m.userData.g))}}}
