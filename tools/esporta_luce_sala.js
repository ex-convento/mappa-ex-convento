/* Esporta i triangoli di una sala (laboratorio o deposito) e degli edifici attorno, con albedo ed emissione (vetri), per tools/cuoci_volume_sala.py (giri 111 e 113).
   Uso, col server su 8123: node tools/esporta_luce_sala.js cartella [laboratorio|deposito]   → cartella/tri.bin e cartella/tri_mat.bin */
const {apri,pronto,BASE}=require('./schermate_comune.js');const fs=require('fs');const SALA=process.argv[3]||'laboratorio';
(async()=>{const {b,p,err}=await apri(true);await p.goto(BASE+'nuova/?riflessi=0&unisci=0&pp=0');await pronto(p,err,200000);
 const r=await p.evaluate(SALA=>{const S=window.scena;S.updateMatrixWorld(true);const V=S.position.constructor,out=[],T=[];
  const amb=o=>{while(o&&!o.userData.amb)o=o.parent;return o?.userData.amb};
  S.traverse(m=>{if(!m.isMesh||m.userData.cielo||m.userData.contesto||m.userData.k==='door')return;   /* i pannelli invisibili delle porte e il volume dei solai (giri 120 e 121) chiudevano la sala: il giorno veniva buio */
   const s=amb(m);if(!s||s==='zona-forni')return;const mats=[].concat(m.material);if(mats[0].visible===false||(mats[0].transparent&&mats[0].opacity===0&&mats[0].type==='MeshBasicMaterial'))return;
   if(m.isInstancedMesh||m.name==='faretti')return;const g=m.geometry,P=g.attributes.position,ix=g.index,n=(ix?ix.count:P.count),v=new V;
   const c=mats[0].color,h=mats[0].color.getHexString();let al=mats[0].map?.75:(.3*c.r+.59*c.g+.11*c.b);if(s!==SALA)al=.45;const alb=mats[0].userData.albedo;if(s===SALA&&alb)al=alb;
   const ti=s===SALA&&g.attributes.tinta;   /* attrezzi.js, pezzi(): il colore è nei vertici, in radice */
   const em=s===SALA&&(h==='33414c'||h==='d9c58a')?1:0,lamp=s===SALA&&m.parent?.position.y>3.5&&m.parent.position.y<3.7&&m.parent.children.length===3?1:0;if(lamp)return;
   for(let i=0;i<n;i++){v.fromBufferAttribute(P,ix?ix.getX(i):i).applyMatrix4(m.matrixWorld);out.push(+v.x.toFixed(4),+v.y.toFixed(4),+v.z.toFixed(4))}
   for(let i=0;i<n/3;i++){let a=al;if(ti){const k=ix?ix.getX(i*3):i*3;a=.3*ti.getX(k)**2+.59*ti.getY(k)**2+.11*ti.getZ(k)**2}T.push(+a.toFixed(3),em)}});return {out,T}},SALA);
 fs.writeFileSync(process.argv[2]+'/tri.bin',Buffer.from(Float32Array.from(r.out).buffer));fs.writeFileSync(process.argv[2]+'/tri_mat.bin',Buffer.from(Float32Array.from(r.T).buffer));console.log(r.out.length/9,'triangoli');await b.close()})();
