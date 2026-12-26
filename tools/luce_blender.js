/* Luce di una stanza intera con Blender (giro 155, prova sullo Studio): dalla pagina prende la stanza com'è adesso e la scrive per tools/luce_blender.py.
   Uso, col server su 8123 e MAPPA_CDN187 come per gli screenshot: node tools/luce_blender.js cartella
   poi (pip install bpy): python tools/luce_blender.py cartella
   → cartella/scena.bin: triangoli di tutta la mappa vicina con il colore medio (9 posizione + 3 colore); cartella/pezzi.json e pezzi.bin: i pezzi della stanza, vertice per vertice.
   Coordinate della stanza */
const {apri,pronto,BASE}=require('./schermate_comune.js'),fs=require('fs'),D=process.argv[2];
(async()=>{fs.mkdirSync(D,{recursive:true});const {b,p,err}=await apri(true);await p.goto(BASE+'nuova/?riflessi=0&unisci=0&pp=0&pari=0&blender=esporta&stanza=studio');await pronto(p,err,200000);await p.waitForTimeout(2000);
 const r=await p.evaluate(()=>{const S=window.scena;S.updateMatrixWorld(true);const V=S.position.constructor,L=window.studioPezzi,cache=new Map();let gs;S.traverse(o=>{if(!gs&&o.userData.amb==='studio')gs=o});const INV=gs.matrixWorld.clone().invert(),mw=INV.clone(),mi=INV.clone(),v=new V;
  const lin=x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4},b64=a=>{let s='';const u=new Uint8Array(a.buffer);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
  const media=t=>{if(!t?.image)return[1,1,1];if(!cache.has(t.uuid)){let m=[.5,.5,.5];try{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(t.image,0,0,32,32);const d=g.getImageData(0,0,32,32).data;m=[0,0,0];for(let i=0;i<4096;i+=4)for(let k=0;k<3;k++)m[k]+=lin(d[i+k])/1024}catch{}cache.set(t.uuid,m)}return cache.get(t.uuid)};
  const NOTI={wall:[.76,.73,.68],vault:[.36,.29,.19],floor:[.42,.34,.23],marble:[.66,.66,.65],marbleG:[.36,.34,.31],pine:[.55,.33,.15],wwood:[.78,.74,.68]};
  const colore=k=>(k.userData.riflette||NOTI[k.name]||(([x,y,z])=>[x*k.color.r,y*k.color.g,z*k.color.b])(media(k.map))).map(x=>Math.min(.85,x));
  const scena=[];S.traverse(m=>{if(!m.isMesh||m.name==='faretti'||m.name==='vetri_vetrina'||m.userData.cielo||m.userData.contesto||m.userData.k==='door'||[].concat(m.material).some(k=>k.name==='vetro'||k.name==='disegni'))return;   /* i disegni stanno appoggiati alle superfici: farebbero ombra a ciò che hanno sotto */
   const g=m.geometry,P=g.attributes.position,ix=g.index,n=ix?ix.count:P.count,ti=g.attributes.tinta,M=[].concat(m.material),I=M.map(k=>k.visible===false||k.transparent&&(k.userData.op0??k.opacity)<.5||!k.color||k.color.getHex()===0x33414c?null:colore(k)),gr=g.groups.length&&M.length>1?g.groups:[{start:0,count:n,materialIndex:0}];
   for(let c=0;c<(m.isInstancedMesh?m.count:1);c++){mw.multiplyMatrices(INV,m.matrixWorld);if(m.isInstancedMesh){m.getMatrixAt(c,mi);mw.multiply(mi)}
   gr.forEach(q=>{const k=I[q.materialIndex||0];if(!k)return;for(let i=q.start;i<Math.min(n,q.start+q.count);i+=3){const w=[];let via=true;for(let j=0;j<3;j++){v.fromBufferAttribute(P,ix?ix.getX(i+j):i+j).applyMatrix4(mw);w.push(v.x,v.y,v.z);if(Math.abs(v.x)<15&&Math.abs(v.z)<9&&v.y<7)via=false}
      if(via)continue;let a=k;if(ti){const e=ix?ix.getX(i):i;a=[ti.getX(e)**2,ti.getY(e)**2,ti.getZ(e)**2]}scena.push(...w,...a)}})}});
  const nm=mw.clone(),pz=[],dati=[];L.forEach(o=>{mw.multiplyMatrices(INV,o.matrixWorld);nm.copy(mw).invert().transpose();const g=o.geometry,P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,ix=g.index;
   pz.push({n:P.count,t:ix?ix.count:0,mat:o.material.name||'',tipo:o.name==='pavimento_studio'?'pavimento':o.material.normalMap&&!o.material.name&&o.material.colorNode&&o.material.userData.riflette?.[0]<.3?'volta':o.material.userData.riflette?'muro':'oggetto'});
   for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(mw);dati.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i).applyMatrix4(nm.clone().setPosition(0,0,0)).normalize();dati.push(v.x,v.y,v.z,U?U.getX(i):0,U?U.getY(i):0)}
   if(ix)for(let i=0;i<ix.count;i++)dati.push(ix.getX(i))});
  return{scena:b64(Float32Array.from(scena)),pz,dati:b64(Float32Array.from(dati))}});
 await b.close();fs.writeFileSync(D+'/scena.bin',Buffer.from(r.scena,'base64'));fs.writeFileSync(D+'/pezzi.bin',Buffer.from(r.dati,'base64'));fs.writeFileSync(D+'/pezzi.json',JSON.stringify(r.pz));
 console.log(fs.statSync(D+'/scena.bin').size/48,'triangoli ·',r.pz.length,'pezzi ·',r.pz.reduce((a,q)=>a+q.n,0),'vertici',JSON.stringify(r.pz.map(q=>q.tipo[0]+q.n)))})();
