/* Luce delle sale (Laboratorio, giro 134; Deposito, giro 136; zona forni, giro 137; Studio, giro 143): dalla pagina prende la sala com'è adesso, calcola la luce (tools/luce_sala.c) e scrive le
   immagini (tools/luce_sala.py). Uso, col server su 8123 e MAPPA_CDN187 come per gli screenshot: node tools/luce_sala.js cartella [raggi=256] [laboratorio|deposito|zona-forni|studio|chiostro]
   (serve Embree: apt-get install libembree-dev)
   → prova/texture/lab_luce.webp o dep_luce.webp (superfici grandi) e *_luce_volume.webp (oggetti). Va rifatto se si spostano mobili grandi, muri o faretti.
   Per Laboratorio, Deposito e Studio, dopo: python3 tools/cuci_porte.py cartella_laboratorio cartella_deposito cartella_studio (giro 154), o sulle soglie torna un gradino di luce.
   Con SOLO=1 non ricalcola: rifà solo le immagini da cartella/uscita.bin */
const {apri,pronto,BASE}=require('./schermate_comune.js'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const D=process.argv[2],N=process.argv[3]||'256',SALA=process.argv[4]||'laboratorio',NOME=SALA==='zona-forni'?'forni':SALA,qui=f=>path.join(__dirname,f),STANZE=qui('../prova/stanze/');
(async()=>{fs.mkdirSync(D,{recursive:true});fs.writeFileSync(D+'/package.json','{"type":"module"}');[NOME+'_luce.js','carte_luce.js'].forEach(f=>fs.copyFileSync(STANZE+f,D+'/'+f));
 const L=await import(path.resolve(D,NOME+'_luce.js')),{punto}=await import(path.resolve(D,'carte_luce.js')),C=L.CALCOLO,G=C.volume;
 if(!process.env.SOLO){
 const {b,p,err}=await apri(true);await p.goto(BASE+'nuova/?riflessi=0&unisci=0&pp=0&pari=0');await pronto(p,err,200000);await p.waitForTimeout(3000);
 const r=await p.evaluate(SALA=>{window.ora&&window.ora(11);const S=window.scena;S.updateMatrixWorld(true);const V=S.position.constructor,out=[],cache=new Map();let sole=null;
  const lin=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4};
  const media=t=>{if(!t?.image)return[1,1,1];if(!cache.has(t.uuid)){let m=[.5,.5,.5];try{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(t.image,0,0,32,32);const d=g.getImageData(0,0,32,32).data;m=[0,0,0];for(let i=0;i<4096;i+=4)for(let k=0;k<3;k++)m[k]+=lin(d[i+k])/1024}catch{}cache.set(t.uuid,m)}return cache.get(t.uuid)};
  /* colori medi delle superfici che si dipingono da sole (nodi): lineari, misurati sulla pagina */
  const NOTI={wall:[.76,.73,.68],vault:[.36,.29,.19],floor:[.44,.38,.29],marble:[.66,.66,.65],marbleG:[.36,.34,.31],pine:[.55,.33,.15],wwood:[.78,.74,.68]};
  const amb=o=>{while(o&&!o.userData.amb)o=o.parent;return o?.userData.amb};
  /* tutto nelle coordinate della sala: la zona forni nella mappa è girata */
  let gs;S.traverse(o=>{if(!gs&&o.userData.amb===SALA)gs=o});const INV=gs.matrixWorld.clone().invert(),mw=INV.clone(),mi=INV.clone();
  S.traverse(m=>{if(m.isDirectionalLight&&m.castShadow&&!sole)sole=m.position.clone().sub(m.target.position).transformDirection(INV).toArray();
   if(!m.isMesh||m.name==='faretti'||m.userData.cielo||m.userData.contesto||m.userData.k==='door'||m.userData.senzaLuce)return;
   for(let q=m;q;q=q.parent)if(q.userData.soloFuori)return;   /* gli infissi del vicolo visti da fuori: il loro vetro scuro tappava la finestrella del Deposito (giro 167) */
   const s=amb(m);if(!s||(s==='zona-forni'&&SALA!=='zona-forni'&&SALA!=='chiostro'))return;const M=[].concat(m.material),g=m.geometry,P=g.attributes.position,ix=g.index,n=ix?ix.count:P.count,v=new V,ti=g.attributes.tinta;
   const I=M.map(k=>{if(k.visible===false||(k.transparent&&(k.userData.op0??k.opacity)<.5))return null;const h=k.color?.getHex(),a=NOTI[k.name]&&s==='laboratorio'?NOTI[k.name]:(([x,y,z])=>[x*k.color.r,y*k.color.g,z*k.color.b])(media(k.map));
     const ri=k.userData.riflette;   /* colore medio detto dalla stanza, per i materiali che si dipingono con i nodi */
     return{a:(ri||a).map(x=>Math.min(.85,x)),t:s===SALA?(h===0x33414c||h===0xd9c58a?3:0):(s==='laboratorio'||s==='deposito'||s==='studio')&&SALA!=='zona-forni'&&SALA!=='chiostro'?1:2}});
   if(SALA!=='zona-forni'&&SALA!=='chiostro'&&m.parent?.position.y>3.5&&m.parent.position.y<3.7&&m.parent.children.length===3)return;   /* i corpi dei faretti */
   const gr=g.groups.length&&M.length>1?g.groups:[{start:0,count:n,materialIndex:0}];
   for(let c=0;c<(m.isInstancedMesh?m.count:1);c++){mw.multiplyMatrices(INV,m.matrixWorld);if(m.isInstancedMesh){m.getMatrixAt(c,mi);mw.multiply(mi)}
   gr.forEach(q=>{const k=I[q.materialIndex||0];if(!k)return;for(let i=q.start;i<Math.min(n,q.start+q.count);i+=3){const w=[];for(let j=0;j<3;j++){v.fromBufferAttribute(P,ix?ix.getX(i+j):i+j).applyMatrix4(mw);w.push(v.x,v.y,v.z)}
      let a=k.a;if(ti){const e=ix?ix.getX(i):i;a=[ti.getX(e)**2,ti.getY(e)**2,ti.getZ(e)**2]}out.push(...w,...a,k.t)}})}});
  let s='';const u=new Uint8Array(Float32Array.from(out).buffer);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));
  const vetri=[];S.traverse(m=>{if(m.isMesh&&amb(m)===SALA&&[].concat(m.material).some(k=>[0x33414c,0xd9c58a].includes(k.color?.getHex()))){const c=m.getWorldPosition(new V);vetri.push([c.x,c.y,c.z].map(x=>+x.toFixed(2)))}});
  return{t:btoa(s),n:out.length/13,sole,vetri}},SALA);
 await b.close();console.log(r.n,'triangoli · sole',r.sole.map(x=>x.toFixed(2)).join(),'· vetri',JSON.stringify(r.vetri));
 const pt=[];for(const c of L.CARTE){const [,,w,h]=c.r;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const [q,n]=punto(c,i/(w-1),j/(h-1)),e=c.volta?.03:0;   /* la volta è a spicchi piani: qualche punto dell'arco vero cadrebbe dietro */
   pt.push(...q.map((v,k)=>v+n[k]*e),...n)}}
 const vo=[];for(let j=0;j<G.n[1];j++)for(let k=0;k<G.n[2];k++)for(let i=0;i<G.n[0];i++)vo.push(G.o[0]+i*G.p,G.o[1]+j*G.p,G.o[2]+k*G.p);
 const g=C.griglia,gr=[];for(let j=0;j<g.n[1];j++)for(let k=0;k<g.n[2];k++)for(let i=0;i<g.n[0];i++)gr.push([g.o[0]+i*.2,g.o[1]+j*.2,g.o[2]+k*.2]);
 /* i faretti delle sale accanto entrano dalle porte (giro 154): senza, la luce si fermava di colpo sul filo del muro. x, z, gira: dove sta la sala nella mappa; forza: quanto valgono di sera (SERA) */
 const SALE={laboratorio:{forza:2.3},deposito:{forza:2.6},studio:{x:-9.2,z:-.52,gira:true,forza:2.3}},VICINE={laboratorio:['deposito','studio'],deposito:['laboratorio'],studio:['laboratorio']},
  leggiFari=file=>{const t=fs.readFileSync(qui('../prova/stanze/'+file+'.js'),'utf8');return[+/(?:QUOTA=|quota:)([\d.]+)/.exec(t)[1],eval(/FARETTI=(\[\[[\s\S]*?\]\]);/.exec(t)[1])]},
  /* dalla sala alla mappa e viceversa è lo stesso conto: mezzo giro attorno a un punto. p: posizione (non direzione) */
  gira=(s,[x,y,z],p)=>s.gira?[(p?s.x:0)-x,y,(p?s.z:0)-z]:[x,y,z],
  vicini=(VICINE[SALA]||[]).map(k=>{const [Q,L]=leggiFari(k);return L.flatMap(([x,z,ax,az,f=1])=>{const d=[-Math.sin(az),-Math.cos(ax)*Math.cos(az),Math.sin(ax)],l=Math.hypot(...d),a=d.map(v=>v/l);
   return[...gira(SALE[SALA],gira(SALE[k],[x+a[0]*.1,Q+a[1]*.1,z+a[2]*.1],true),true),...gira(SALE[SALA],gira(SALE[k],a,false),false),f*SALE[k].forza/SALE[SALA].forza,2]})});
 const sorg=fs.readFileSync(qui('../prova/stanze/'+C.file+'.js'),'utf8'),Q=+/(?:QUOTA=|quota:)([\d.]+)/.exec(sorg)[1],FA=eval(/FARETTI=(\[\[[\s\S]*?\]\]);/.exec(sorg)[1]);
 const fa=FA.flatMap(([x,z,ax,az,f=1,y=Q])=>{const d=[-Math.sin(az),-Math.cos(ax)*Math.cos(az),Math.sin(ax)],l=Math.hypot(...d),a=d.map(v=>v/l);return[x+a[0]*.1,y+a[1]*.1,z+a[2]*.1,...a,f,0]}).concat((C.solo||[]).flatMap(s=>[...s,1]),vicini.flat());
 const F=a=>Buffer.from(Float32Array.from(a).buffer);
 fs.writeFileSync(D+'/entra.bin',Buffer.concat([Buffer.from(Int32Array.from([r.n,pt.length/6,vo.length/3,fa.length/8,L.APERTURE.length,...C.griglia.n]).buffer),Buffer.from(r.t,'base64'),F(pt),F(vo),F(fa),F(L.APERTURE.flatMap(a=>[...a.o,...a.u,...a.v])),F(r.sole),
  F([...C.griglia.o,...C.accanto.flat(),...(C.lungo||[0,0,0])]),F(gr.map(p=>+L.dentro(p,.02))),F(Array.from({length:pt.length/6},(_,i)=>+L.dentro([0,1,2].map(k=>pt[i*6+k]+pt[i*6+3+k]*.02),.008))),F(Array.from({length:vo.length/3},(_,i)=>+L.dentro(vo.slice(i*3,i*3+3),.01)))]));
 execFileSync('gcc',['-O3','-march=native','-o',D+'/luce_sala',qui('luce_sala.c'),'-lembree4','-lm','-lpthread']);
 console.time('luce');execFileSync(D+'/luce_sala',[D+'/entra.bin',D+'/uscita.bin',N],{stdio:'inherit',env:{...process.env,...(C.solare&&{SOLE_DENTRO:'1'}),...(C.fascio&&{FASCIO:C.fascio.join(' ')}),...(C.lente&&{LENTE:String(C.lente)})}});console.timeEnd('luce')}
 fs.writeFileSync(D+'/carte.json',JSON.stringify({lato:L.LATO,carte:L.CARTE.map(c=>c.r),volume:G.n,nome:C.nome,livelli:C.livelli,tinta:C.tinta}));
 execFileSync('python3',[qui('luce_sala.py'),D,qui('../prova/texture')],{stdio:'inherit'})})();
