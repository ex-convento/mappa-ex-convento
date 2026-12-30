/* comprime le forme (meshoptimizer) e prepara di ognuna le versioni più semplici, da usare quando è lontana: lo chiama impacca.py. NODI: node_modules */
import fs from 'fs';import path from 'path';const d=process.argv[2]+'/',{MeshoptEncoder:E,MeshoptSimplifier:S}=await import(path.resolve(process.env.NODI||'node_modules','meshoptimizer/index.js'));await E.ready;await S.ready;
/* senza 'Prune' fino a 2,5 cm: toglieva a una a una le foglie piccole e la pianta accanto al portone restava spoglia (giro 203).
   Metri di errore ammessi: una versione si usa quando il suo errore, a quella distanza, è meno di un punto dello schermo */
const ERRORI=[.008,.025,.07],Z=JSON.parse(fs.readFileSync(d+'z.json'));let quale=0;
const B=fs.readFileSync(d+'g.bin'),M=JSON.parse(fs.readFileSync(d+'m.json')),out=[],R=[];let o=0;const metti=u=>{const r=[o,u.length];out.push(Buffer.from(u));o+=u.length;return r};
for(const [da,a,x,i,pv,nv,ni,bi,e] of M){const c=(s,l)=>new Uint8Array(B.subarray(s,s+l)),P=c(da,a),X=c(da+a,x),I=new Uint32Array(c(da+a+x,i).buffer),F=e?c(da+a+x+i,e):null;
  /* ordine buono per la scheda grafica, poi compressione */
  const [mappa,usati]=E.reorderMesh(I,true,true),P2=new Uint8Array(usati*pv),X2=new Uint8Array(usati*4),F2=e?new Uint8Array(usati*16):null;for(let k=0;k<nv;k++){const n=mappa[k];if(n===0xffffffff)continue;P2.set(P.subarray(k*pv,k*pv+pv),n*pv);X2.set(X.subarray(k*4,k*4+4),n*4);if(e)F2.set(F.subarray(k*16,k*16+16),n*16)}
  const z=Z[quale++],V=new Float32Array(usati*3),W=new Float32Array(usati*2),q=pv===8?new Uint16Array(P2.buffer):new Float32Array(P2.buffer),w=new Uint16Array(X2.buffer);for(let k=0;k<usati;k++){for(let c=0;c<3;c++)V[k*3+c]=pv===8?q[k*4+c]*z[0]:q[k*4+c];W[k*2]=w[k*2]/65535;W[k*2+1]=w[k*2+1]/65535}
  const liste=[I],lod=[[0,ni,0]];if(z[1])for(const er of ERRORI){const da=liste[liste.length-1];if(da.length<90)break;const r=S.simplifyWithAttributes(da,V,3,W,2,[z[2],z[2]],null,0,er,er>.05?['ErrorAbsolute','Prune']:['ErrorAbsolute'])[0];if(r.length>da.length*.8)continue;const o=lod[lod.length-1];lod.push([o[0]+o[1],r.length,er]);liste.push(r);if(!r.length)break}
  const T=new Uint32Array(lod[lod.length-1][0]+lod[lod.length-1][1]);liste.forEach((l,k)=>T.set(l,lod[k][0]));
  R.push([metti(E.encodeVertexBuffer(P2,usati,pv)),metti(E.encodeVertexBuffer(X2,usati,4)),metti(E.encodeIndexBuffer(new Uint8Array(bi===2?Uint16Array.from(T).buffer:T.buffer),T.length,bi)),usati,e?metti(E.encodeVertexBuffer(F2,usati,16)):0,lod])}
fs.writeFileSync(d+'out.bin',Buffer.concat(out));fs.writeFileSync(d+'r.json',JSON.stringify(R));
