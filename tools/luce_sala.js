/* Luce del Laboratorio (giro 134): dalla pagina prende la sala com'è adesso, calcola la luce (tools/luce_sala.c) e scrive le immagini (tools/luce_sala.py).
   Uso, col server su 8123 e MAPPA_CDN187 come per gli screenshot: node tools/luce_sala.js cartella [raggi=256]   (serve Embree: apt-get install libembree-dev)
   → prova/texture/lab_luce.webp (superfici grandi) e lab_luce_volume.webp (oggetti). Va rifatto se si spostano mobili grandi, muri o faretti.
   Con SOLO=1 non ricalcola: rifà solo le immagini da cartella/uscita.bin */
const {apri,pronto,BASE}=require('./schermate_comune.js'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const D=process.argv[2],N=process.argv[3]||'256',qui=f=>path.join(__dirname,f);
/* griglia del volume e faretti: uguali a prova/stanze/laboratorio.js */
const G={o:[-5.9,.1,-2.4],p:.1,n:[119,47,49]};
(async()=>{const L=await import('data:text/javascript;base64,'+fs.readFileSync(qui('../prova/stanze/laboratorio_luce.js')).toString('base64'));
 if(!process.env.SOLO){
 const {b,p,err}=await apri(true);await p.goto(BASE+'nuova/?riflessi=0&unisci=0&pp=0');await pronto(p,err,200000);await p.waitForTimeout(3000);
 const r=await p.evaluate(()=>{window.ora&&window.ora(11);const S=window.scena;S.updateMatrixWorld(true);const V=S.position.constructor,out=[],cache=new Map();let sole=null;
  const lin=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4};
  const media=t=>{if(!t?.image)return[1,1,1];if(!cache.has(t.uuid)){let m=[.5,.5,.5];try{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(t.image,0,0,32,32);const d=g.getImageData(0,0,32,32).data;m=[0,0,0];for(let i=0;i<4096;i+=4)for(let k=0;k<3;k++)m[k]+=lin(d[i+k])/1024}catch{}cache.set(t.uuid,m)}return cache.get(t.uuid)};
  /* colori medi delle superfici che si dipingono da sole (nodi): lineari, misurati sulla pagina */
  const NOTI={wall:[.76,.73,.68],vault:[.36,.29,.19],floor:[.44,.38,.29],marble:[.66,.66,.65],marbleG:[.36,.34,.31],pine:[.55,.33,.15],wwood:[.78,.74,.68]};
  const amb=o=>{while(o&&!o.userData.amb)o=o.parent;return o?.userData.amb};
  S.traverse(m=>{if(m.isDirectionalLight&&m.castShadow&&!sole)sole=m.position.clone().sub(m.target.position).normalize().toArray();
   if(!m.isMesh||m.isInstancedMesh||m.name==='faretti'||m.userData.cielo||m.userData.contesto||m.userData.k==='door')return;
   const s=amb(m);if(!s||s==='zona-forni')return;const M=[].concat(m.material),g=m.geometry,P=g.attributes.position,ix=g.index,n=ix?ix.count:P.count,v=new V,ti=g.attributes.tinta;
   const I=M.map(k=>{if(k.visible===false||(k.transparent&&(k.userData.op0??k.opacity)<.5))return null;const h=k.color?.getHex(),a=NOTI[k.name]&&s==='laboratorio'?NOTI[k.name]:(([x,y,z])=>[x*k.color.r,y*k.color.g,z*k.color.b])(media(k.map));
     return{a:a.map(x=>Math.min(.85,x)),t:s==='laboratorio'?(h===0x33414c||h===0xd9c58a?3:0):s==='deposito'?1:2}});
   if(m.parent?.position.y>3.5&&m.parent.position.y<3.7&&m.parent.children.length===3)return;   /* i corpi dei faretti */
   const gr=g.groups.length&&M.length>1?g.groups:[{start:0,count:n,materialIndex:0}];
   gr.forEach(q=>{const k=I[q.materialIndex||0];if(!k)return;for(let i=q.start;i<Math.min(n,q.start+q.count);i+=3){const w=[];for(let j=0;j<3;j++){v.fromBufferAttribute(P,ix?ix.getX(i+j):i+j).applyMatrix4(m.matrixWorld);w.push(v.x,v.y,v.z)}
      let a=k.a;if(ti){const e=ix?ix.getX(i):i;a=[ti.getX(e)**2,ti.getY(e)**2,ti.getZ(e)**2]}out.push(...w,...a,k.t)}})});
  let s='';const u=new Uint8Array(Float32Array.from(out).buffer);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));
  const vetri=[];S.traverse(m=>{if(m.isMesh&&amb(m)==='laboratorio'&&[].concat(m.material).some(k=>[0x33414c,0xd9c58a].includes(k.color?.getHex()))){const c=m.getWorldPosition(new V);vetri.push([c.x,c.y,c.z].map(x=>+x.toFixed(2)))}});
  return{t:btoa(s),n:out.length/13,sole,vetri}});
 await b.close();console.log(r.n,'triangoli · sole',r.sole.map(x=>x.toFixed(2)).join(),'· vetri',JSON.stringify(r.vetri));
 const pt=[];for(const c of L.CARTE){const [,,w,h]=c.r;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const [q,n]=L.punto(c,i/(w-1),j/(h-1));pt.push(...q,...n)}}
 const vo=[];for(let j=0;j<G.n[1];j++)for(let k=0;k<G.n[2];k++)for(let i=0;i<G.n[0];i++)vo.push(G.o[0]+i*G.p,G.o[1]+j*G.p,G.o[2]+k*G.p);
 const sorg=fs.readFileSync(qui('../prova/stanze/laboratorio.js'),'utf8'),Q=+/QUOTA=([\d.]+)/.exec(sorg)[1],FA=eval(/FARETTI=(\[\[[\s\S]*?\]\]);/.exec(sorg)[1]);
 const fa=FA.flatMap(([x,z,ax,az,f=1])=>{const d=[-Math.sin(az),-Math.cos(ax)*Math.cos(az),Math.sin(ax)],l=Math.hypot(...d),a=d.map(v=>v/l);return[x+a[0]*.1,Q+a[1]*.1,z+a[2]*.1,...a,f]});
 const F=a=>Buffer.from(Float32Array.from(a).buffer);
 fs.writeFileSync(D+'/entra.bin',Buffer.concat([Buffer.from(Int32Array.from([r.n,pt.length/6,vo.length/3,FA.length,L.APERTURE.length]).buffer),Buffer.from(r.t,'base64'),F(pt),F(vo),F(fa),F(L.APERTURE.flatMap(a=>[...a.o,...a.u,...a.v])),F(r.sole)]));
 execFileSync('gcc',['-O3','-march=native','-o',D+'/luce_sala',qui('luce_sala.c'),'-lembree4','-lm','-lpthread']);
 console.time('luce');execFileSync(D+'/luce_sala',[D+'/entra.bin',D+'/uscita.bin',N],{stdio:'inherit'});console.timeEnd('luce')}
 fs.writeFileSync(D+'/carte.json',JSON.stringify({lato:L.LATO,carte:L.CARTE.map(c=>c.r),volume:G.n}));
 execFileSync('python3',[qui('luce_sala.py'),D,qui('../prova/texture')],{stdio:'inherit'})})();
