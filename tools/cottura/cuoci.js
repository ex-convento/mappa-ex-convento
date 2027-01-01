/* Mappa leggera (giro 201): prende le stanze della mappa vera, alleggerisce le forme, le stende su pagine e ci dipinge sopra luce, ombre e materiali, con i programmi della mappa stessa.
     node tools/cottura/cuoci.js cartella-di-lavoro [stanze] [luci]        (poi tools/cottura/impacca.py)
   Serve la mappa su http://localhost:8123, python3 con xatlas, numpy, scipy, pillow, e npm meshoptimizer. CHROME: il programma di Chrome; NODI: la cartella node_modules */
const N=process.env.NODI||'node_modules',{chromium}=require(N+'/playwright-core'),fs=require('fs'),http=require('http'),path=require('path'),{execFileSync}=require('child_process');
const [D='cottura',ST='',LU='']=process.argv.slice(2);fs.mkdirSync(D,{recursive:true});
const TUTTE=['esterno','patio','zona-forni','laboratorio','deposito','studio','giardino','chiostro'],LUCI={esterno:['giorno','notte','alba','mattina','pomeriggio','tramonto']},PAG=4096;
const stanze=ST?ST.split(','):TUTTE,luciDi=s=>(LUCI[s]||['giorno','notte']).filter(l=>!LU||LU.split(',').includes(l));
http.createServer((q,r)=>{r.setHeader('access-control-allow-origin','*');const f=path.join(D,q.url.slice(1));if(q.method==='POST'){fs.mkdirSync(path.dirname(f),{recursive:true});const w=fs.createWriteStream(f);q.pipe(w);w.on('finish',()=>r.end('ok'))}else fs.createReadStream(f).on('error',()=>{r.statusCode=404;r.end()}).pipe(r)}).listen(8150);
(async()=>{const {MeshoptSimplifier:MS}=await import(path.resolve(N,'meshoptimizer/index.js'));await MS.ready;const t0=Date.now(),dt=()=>((Date.now()-t0)/1e3|0)+'s';
const b=await chromium.launch({executablePath:process.env.CHROME,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--js-flags=--max-old-space-size=4096']});
const p=await(await b.newContext({viewport:{width:860,height:484}})).newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(/error/.test(m.type())||/^!/.test(m.text()))console.log(m.text().slice(0,400))});await p.route(/fonts\.g|script\.google/,r=>r.abort());
/* senza jsdelivr: MAPPA_CDN187 è la cartella di three 0.187, come in schermate_comune.js */if(process.env.MAPPA_CDN187)await p.route(/cdn\.jsdelivr\.net\/npm\/three@0\.187\.0\//,r=>r.fulfill({path:path.join(process.env.MAPPA_CDN187,r.request().url().split('three@0.187.0/')[1].replace('.min.js','.js')),contentType:'text/javascript'}));

await p.exposeFunction('perso',()=>{console.log('KO scheda grafica persa');process.exit(1)});await p.addInitScript(()=>addEventListener('DOMContentLoaded',()=>document.getElementById('c')?.addEventListener('webglcontextlost',()=>perso())));
await p.goto('http://localhost:8123/nuova/?embed=1&leggera=0&px=1&cottura=1&unisci=0&ora=12');await p.waitForFunction(()=>window.riposo,null,{timeout:400000});await p.evaluate(()=>MAPPA.vai('laboratorio'));await p.waitForFunction(()=>window.pronto,null,{timeout:600000});await p.waitForTimeout(3000);
console.log(dt(),'mappa pronta');
/* le ore di oggi con quelle luci */
const ORE=await p.evaluate(()=>{const {AT}=COTTURA,o=AT.oraRoma(),al=h=>AT.soleVero(new Date(Date.now()+(h-o)*36e5)),cerca=(a,da,A)=>{let m=da,d=1e9;for(let h=da;h<A;h+=.02){const x=Math.abs(al(h)[1]-a);if(x<d){d=x;m=h}}return m};
  return{giorno:cerca(90,9,15),notte:22,alba:cerca(0,4,11),mattina:cerca(11,4,11.5),pomeriggio:cerca(11,12,20),tramonto:cerca(0,12,20)}});console.log(ORE);
await p.evaluate(()=>{const M=COTTURA;M.R.setAnimationLoop(null);
  /* pezzi che fanno solo ombra (solai dentro i muri): stanno sempre sul livello nascosto, e non si vedono mai */
  const delLato=new Set(Object.values(M.AMB).flatMap(a=>(a.LATI||[]).flatMap(l=>l.objs)));window.SOLO_OMBRA=new Set();M.S.traverse(o=>{if(o.isMesh&&(!o.layers.isEnabled(0)&&!o.userData.svanito&&!o.userData.infisso/* porte e striscione: nascosti insieme al loro muro */&&!delLato.has(o)||[].concat(o.material).every(m=>m.colorWrite===false)))SOLO_OMBRA.add(o)});console.log('!solo ombra: '+[...SOLO_OMBRA].map(o=>o.name||o.id).join());
  window.piena=()=>{M.rimetti();Object.values(M.AMB).forEach(a=>{a.grp.visible=true;a.sospesi.forEach(o=>{o.visible=true})});M.S.traverse(o=>{if(!o.isMesh)return;o.layers.set(0);o.userData.svanito=false;[].concat(o.material).forEach(m=>{if(m.userData.op0!==undefined){m.opacity=m.userData.op0;m.depthWrite=m.opacity>.9}})});
    Object.values(M.AMB).forEach(a=>[...a.volte,...a.walls.map(w=>w.me)].forEach(v=>[].concat(v.material).forEach(m=>{m.opacity=m.userData.op0??1;m.depthWrite=true})));/* i muri non hanno op0: se uno era a metà della dissolvenza finiva tra i vetri */M.AT.OCCHIO.value=1};
  window.STANZA_DI=o=>{let q=o;while(q&&!q.userData.amb)q=q.parent;return q?.userData.amb||'esterno'};piena();
  /* le facce si disegnano da tutti e due i lati: sulla pagina una carta può essere rovesciata */
  const gl=M.R.backend.gl,e=gl.enable.bind(gl);window.taglia=true;gl.enable=c=>{if(c===gl.CULL_FACE&&!window.taglia)return;e(c)}});
/* ---------- descrizioni: ciò che il motore prende dai moduli ---------- */
const descr=await p.evaluate(async st=>{const V=new URL(performance.getEntriesByType('resource').map(x=>x.name).find(x=>/motore\.js/.test(x))).searchParams.get('v'),F={patio:'patio','zona-forni':'forni',esterno:'esterno',laboratorio:'laboratorio',deposito:'deposito',studio:'studio',giardino:'giardino',chiostro:'chiostro'},R={};
  for(const id of st){const d=(await import(`../prova/stanze/${F[id]}.js?v=${V}`)).default;R[id]=JSON.parse(JSON.stringify({lati:d.lati,suolo:typeof d.suolo==='function'?undefined:d.suolo,insieme:d.insieme,viste:d.viste,etichette:d.etichette,direzioneZoom:d.direzioneZoom,visteZona:d.visteZona,tieni:d.tieni}));if(typeof d.suolo==='function')R[id].suoloFn=1}return R},TUTTE);
fs.writeFileSync(D+'/descrizioni.json',JSON.stringify(descr));console.log(Object.entries(descr).map(([k,v])=>k+(v.suoloFn?' (suolo è una funzione)':'')).join());
for(const st of stanze){fs.mkdirSync(`${D}/${st}`,{recursive:true});
 /* ---------- 1. pezzi della stanza, con chi li usa ---------- */
 const J=await p.evaluate(async st=>{const M=COTTURA,{THREE,S,AMB,RIPIANI,INSIEME,pick,CIELO}=M,G0=AMB[st].grp;piena();S.updateMatrixWorld(true);
  window.svuota=()=>{window.COTTI?.forEach(c=>{c.me.removeFromParent();c.me.geometry.dispose();c.m.dispose();c.a?.dispose()});window.COTTI=[]};svuota();window.COTTI=[];const P=window.PEZZI=[],J=[],buf=[];let o8=0;const metti=a=>{const o=o8;buf.push(new Uint8Array(a.buffer,a.byteOffset,a.byteLength));o8+=a.byteLength;return o},v=new THREE.Vector3,nm=new THREE.Matrix3,q4=new THREE.Matrix4;
  /* chi è chi */
  const R=new Map(),r=o=>{let x=R.get(o);if(!x)R.set(o,x={});return x},agg=(o,k,v)=>{const x=r(o);(x[k]??=[]).push(v)};
  const A=AMB[st];A.walls.forEach((w,i)=>agg(w.me,'muro',i));A.volte.forEach((o,i)=>o.traverse(m=>agg(m,'volta',i)));A.sospesi.forEach((o,i)=>o.traverse(m=>agg(m,'sospeso',1)));
  Object.values(AMB).forEach(b=>{(b.LATI||[]).forEach(l=>new Set(l.objs).forEach(o=>agg(o,'lato',b.id+'|'+l.id)));Object.values(b.ZBY).forEach(z=>z.objs.forEach(o=>o.traverse(m=>agg(m,'zona',b.id+'|'+z.n))))});
  RIPIANI.forEach((s,i)=>s.meshes.forEach(o=>agg(o,'ripiano',i)));const ins=new Map();let ni=0;pick.forEach(o=>o.traverse(m=>{const L=INSIEME.get(m);if(L){if(!ins.has(L))ins.set(L,ni++);r(m).insieme=ins.get(L)}else r(m).tocco=m.id}));
  const zonaDi=o=>{while(o&&!o.userData.zone&&o.parent)o=o.parent;return o?.userData.zone},pulito=(u,o)=>{const x={};for(const k of ['k','id','info','sz','zone','infisso','vano','aTerra','w','h','apre','d'])if(u[k]!==undefined)try{x[k]=JSON.parse(JSON.stringify(u[k]))}catch{}const z=zonaDi(o);if(z)x.zone=z;return x};
  const tutti=[];S.traverse(o=>{if(!o.isMesh||o===CIELO||SOLO_OMBRA.has(o)||STANZA_DI(o)!==st||o.userData.k==='door')return;let q=o;while(q){if(!q.visible&&q!==G0)return;q=q.parent}tutti.push(o)});
  for(const o of tutti){let G=o.geometry;const ms=[].concat(o.material);
   if(o.userData.slot||ms.every(m=>m.visible===false)){if(!o.userData.slot)continue}
   if(o.isInstancedMesh){const g=new THREE.BufferGeometry(),n=G.attributes.position.count,k=o.count,at={};for(const c in G.attributes){const a=G.attributes[c],s=a.itemSize,X=new Float32Array(n*k*s);for(let i=0;i<k;i++){o.getMatrixAt(i,q4);nm.getNormalMatrix(q4);for(let j=0;j<n;j++){if(c==='position'||c==='normal'){v.fromBufferAttribute(a,j);c==='position'?v.applyMatrix4(q4):v.applyMatrix3(nm).normalize();v.toArray(X,(i*n+j)*3)}else for(let z=0;z<s;z++)X[(i*n+j)*s+z]=a.getComponent(a.isInstancedBufferAttribute?i:j,z)}}g.setAttribute(c,new THREE.BufferAttribute(X,s))}
     if(o.instanceColor){const X=new Float32Array(n*k*3);for(let i=0;i<n*k;i++)for(let z=0;z<3;z++)X[i*3+z]=o.instanceColor.array[(i/n|0)*3+z];g.setAttribute('color',new THREE.BufferAttribute(X,3));g.userData.colori=true}
     const I0=G.index,I=[];for(let i=0;i<k;i++)for(let j=0;j<(I0?I0.count:n);j++)I.push((I0?I0.getX(j):j)+i*n);g.setIndex(I);G=g}
   const pos=G.attributes.position,I=G.index,n=Math.min(I?I.count:pos.count,G.drawRange.count===Infinity?1e12:G.drawRange.count);if(!G.attributes.normal)G.computeVertexNormals();nm.getNormalMatrix(o.matrixWorld);
   const gr=Array.isArray(o.material)&&G.groups.length?G.groups:[{start:0,count:n,materialIndex:0}];
   gr.forEach(q=>{const m=ms[q.materialIndex]||ms[0];if(!m)return;const idx=[],mp=new Map(),ori=[];for(let i=q.start;i<Math.min(n,q.start+q.count);i++){const a=I?I.getX(i):i;let k=mp.get(a);if(k===undefined){k=ori.length;mp.set(a,k);ori.push(a)}idx.push(k)}if(idx.length<3)return;
    const X=new Float32Array(ori.length*3),Y=new Float32Array(ori.length*3);ori.forEach((a,i)=>{v.fromBufferAttribute(pos,a).applyMatrix4(o.matrixWorld).toArray(X,i*3);v.fromBufferAttribute(G.attributes.normal,a).applyMatrix3(nm).normalize().toArray(Y,i*3)});
    const op=m.userData.op0??m.opacity,foglia=m.alphaTest>0,vetro=!foglia&&(op<.99||!!m.opacityNode),x=R.get(o)||{};
    const rif={...x,ud:pulito(o.userData,o),nome:/^anteP5/.test(o.name)?o.name:undefined,intero:o.parent?.parent===S&&!o.parent.userData.amb||o.parent===S?1:undefined,casella:o.userData.slot?RIPIANI.indexOf(o.userData.slot)+1:undefined,via:G.attributes.piede&&m.userData.via!==undefined?m.userData.via:undefined};
    if(rif.nome&&rif.nome!=='anteP5_fuori')rif.tr=[...o.matrixWorld.elements].map(x=>+x.toFixed(4)).join();
    P.push({o,G,ori:new Uint32Array(ori),m});const piede=rif.via===undefined?undefined:new Float32Array(ori.length*4);if(piede)ori.forEach((a,i)=>{for(let c=0;c<4;c++)piede[i*4+c]=G.attributes.piede.getComponent(a,c)});
    J.push({rif,piede:piede&&metti(piede),classe:foglia?'f':vetro?'v':'o',doppia:m.side===THREE.DoubleSide,nv:ori.length,ni:idx.length,p:metti(X),n:metti(Y),i:metti(new Uint32Array(idx))})})}
  await fetch(`http://localhost:8150/${st}/grezzi.bin`,{method:'POST',body:new Blob(buf)});
  const muri=A.walls.map(w=>({c:w.c.toArray(),copre:w.copre,tetto:w.tetto,davanti:w.davanti,appeso:w.appeso,es:(w.es||M.estremi(w.me)).map(p=>[p.x,p.y||0,p.z])}));
  const occhio=st==='giardino'?M.vista(A,'insieme')[0]:G0.localToWorld(new THREE.Vector3((A.def.centro||[0,0])[0],1.8,(A.def.centro||[0,0])[1])).toArray();
  return {pezzi:J,muri,occhio,ripiani:RIPIANI.map((s,i)=>({i0:i,amb:s.amb,zona:s.zona,modulo:s.modulo,i:s.i}))}},st);
 const tri=J.pezzi.reduce((t,x)=>t+x.ni/3,0);
 /* due giri: al primo si scopre quali pezzi hanno parti trasparenti (strade e terreni che sfumano ai bordi), al secondo quelli vanno sulle pagine con la trasparenza */
 for(const giro of [1,2]){
 /* ---------- 2. meno triangoli, grana secondo la distanza, normali dalla parte che si vede ---------- */
 const X=fs.readFileSync(`${D}/${st}/grezzi.bin`),ab=X.buffer.slice(X.byteOffset,X.byteOffset+X.length),out=[];let o8=0,dopo=0;const metti=a=>{const o=o8,b=Buffer.from(a.buffer,a.byteOffset,a.byteLength);out.push(Buffer.from(b));o8+=b.length;return o},Z=[];
 const fuori=['esterno','giardino'].includes(st),chiusa=['laboratorio','deposito','studio'].includes(st),occ=st==='esterno'?[8,14,-42]:J.occhio;
 /* quanto può spostarsi una superficie, in metri: dentro 3-4 mm, fuori 1 cm, i dintorni lontani 4 cm. Permissive: anche attraverso gli spigoli vivi, che altrimenti bloccano tutto */
 const errore=P=>{if(st!=='esterno')return st==='giardino'?.008:chiusa?.0035:.0045;let m=1e9;for(let i=0;i<P.length;i+=3)m=Math.min(m,Math.hypot(Math.max(-13-P[i],P[i]-6,0),Math.max(-32-P[i+2],P[i+2]-14,0)));return m>25?.04:.01};
 J.pezzi.forEach((q,k)=>{const P=new Float32Array(ab,q.p,q.nv*3),Nn=new Float32Array(ab,q.n,q.nv*3),I=new Uint32Array(ab,q.i,q.ni);let r=I;
  if(q.ni>300&&!q.rif.casella)r=MS.simplifyWithAttributes(I,P,3,Nn,3,Array(3).fill(st==='esterno'&&errore(P)<.02?.014:.004)/* le normali contano più della forma: altrimenti gli spigoli dei gradini si macchiano a triangoli */,null,0,errore(P)*(st==='esterno'&&q.ni<12000?.15:1)/* terreni e strade stanno uno sull'altro a pochi centimetri */,['ErrorAbsolute','Permissive',...(st==='esterno'&&errore(P)<.02?[]:['Prune'])/* Prune toglie i pezzetti sciolti: vicino al convento sono le foglie delle piante */])[0];if(!r.length)r=I;dopo+=r.length/3;
  /* un foglio sottile a due facce si illumina dalla parte da cui si guarda; un solido chiuso ha già le normali giuste */
  let gira=false;if(q.doppia){const id=new Map(),chi=i=>{const s=Math.round(P[i*3]*2e3)+','+Math.round(P[i*3+1]*2e3)+','+Math.round(P[i*3+2]*2e3);let x=id.get(s);if(x===undefined)id.set(s,x=id.size);return x},lati=new Map();
    for(let i=0;i<r.length;i+=3){const t=[chi(r[i]),chi(r[i+1]),chi(r[i+2])];for(let j=0;j<3;j++){const a=t[j],b=t[(j+1)%3],s=a<b?a+'_'+b:b+'_'+a;lati.set(s,(lati.get(s)||0)+1)}}let soli=0;lati.forEach(n=>{if(n===1)soli++});gira=soli>lati.size*.03}
  /* grana (metri per punto): sale 5 mm; fuori cresce con la distanza dal convento */
  const area=(a,b,c)=>{const u=[0,1,2].map(j=>P[b*3+j]-P[a*3+j]),w=[0,1,2].map(j=>P[c*3+j]-P[a*3+j]);return Math.hypot(u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0])/2};
  const grana=(a,b,c)=>{if(!fuori)return chiusa?.005:st==='chiostro'?.0103:.0065;/* il chiostro è grande e le sue foto hanno un punto al centimetro */const x=(P[a*3]+P[b*3]+P[c*3])/3,z=(P[a*3+2]+P[b*3+2]+P[c*3+2])/3,y=(P[a*3+1]+P[b*3+1]+P[c*3+1])/3,
       /* conta il punto più vicino del triangolo: i prati sono fatti di triangoli grandi */
       lontano=(x,z)=>Math.hypot(Math.max(-13-x,x-6,0),Math.max(-32-z,z-(st==='giardino'?20:14),0)),d=Math.min(lontano(x,z),...[a,b,c].map(i=>lontano(P[i*3],P[i*3+2])));
     let g=st==='giardino'?.013:z<-16.5&&z>-32&&x>-19&&x<3&&y<9?.013:.021;g*=2**Math.round(Math.log2(Math.max(1,d/7)));const ar=area(a,b,c);if(ar>300)g=Math.max(g,Math.sqrt(ar)/500);return g*(q.classe==='f'?st==='esterno'?3:1.5:1)};
  const per=new Map();for(let i=0;i<r.length;i+=3){const g=q.rif.casella?1:grana(r[i],r[i+1],r[i+2]);const kk=g.toPrecision(3);if(!per.has(kk))per.set(kk,[g,[]]);per.get(kk)[1].push(r[i],r[i+1],r[i+2])}
  per.forEach(([g,ix])=>{const mp=new Map(),ori=[],I2=new Uint32Array(ix.length);ix.forEach((a,j)=>{let k=mp.get(a);if(k===undefined){k=ori.length;mp.set(a,k);ori.push(a)}I2[j]=k});const A=new Float32Array(ori.length*3),C=new Float32Array(ori.length*3),F=new Uint8Array(ori.length+(4-ori.length%4)%4);
    ori.forEach((a,j)=>{let s=1;if(gira){const e=[0,1,2].reduce((t,c)=>t+Nn[a*3+c]*(occ[c]-P[a*3+c]),0);if(e<0)s=-1}F[j]=s<0?1:0;for(let c=0;c<3;c++){A[j*3+c]=P[a*3+c];C[j*3+c]=s*Nn[a*3+c]}});
    const pd=q.piede===undefined?null:new Float32Array(ab,q.piede,q.nv*4),pe=pd&&new Float32Array(ori.length*4);if(pd)ori.forEach((a,j)=>pe.set(pd.subarray(a*4,a*4+4),j*4));
    Z.push({piede:pe?metti(pe):undefined,da:k,classe:q.classe,doppia:q.doppia,casella:!!q.rif.casella,nv:ori.length,ni:ix.length,p:metti(A),n:metti(C),i:metti(I2),ori:metti(new Uint32Array(ori)),gira:metti(F),k:1/g})})});
 fs.writeFileSync(`${D}/${st}/pezzi.bin`,Buffer.concat(out));fs.writeFileSync(`${D}/${st}/pezzi.json`,JSON.stringify(Z));fs.writeFileSync(`${D}/${st}/chi.json`,JSON.stringify({...J,luci:luciDi(st)}));
 console.log(dt(),st,'pezzi',J.pezzi.length,'triangoli',tri|0,'→',dopo|0);
 /* ---------- 3. stesi sulle pagine ---------- */
 console.log(execFileSync('python3',[path.join(__dirname,'stendi.py'),`${D}/${st}`,String(PAG)],{maxBuffer:1e8}).toString().trim(),dt());
 /* ---------- 4. dipinti ---------- */
 const pag=await p.evaluate(async st=>{const M=COTTURA,{THREE,S}=M,T=await import('three/tsl'),pr=u=>fetch(`http://localhost:8150/${st}/`+u),U=(svuota(),await(await pr('uv.json')).json()),J=await(await pr('pezzi.json')).json(),ub=await(await pr('uv.bin')).arrayBuffer(),pb=await(await pr('pezzi.bin')).arrayBuffer(),mats=new Map(),alfa=new Map(),mondo=new Map();
  const stesa=T.vec4(T.attribute('uvc','vec2').mul(2).sub(1),.5,1);window.STESA=stesa;
  const cotto=m0=>{let m;if(m0.isNodeMaterial)m=m0.clone();else{m=new(m0.isMeshBasicMaterial?THREE.MeshBasicNodeMaterial:THREE.MeshStandardNodeMaterial)();for(const c of ['color','map','alphaMap','alphaTest','vertexColors','roughness','metalness','normalMap','normalScale','roughnessMap','metalnessMap','aoMap','emissive','emissiveMap','emissiveIntensity','envMapIntensity'])if(m0[c]!==undefined&&m[c]!==undefined)m[c]=m0[c]?.isColor||m0[c]?.isVector2?m0[c].clone():m0[c]}
     m.userData={...m0.userData};m.lightsNode=m0.lightsNode;/* con vertexNode three.js ricava la posizione dalla pagina, non dal mondo: i faretti (palo, patio, portone, arco) risultavano lontanissimi e spenti (giro 203) */m.contextNode=T.context({positionView:T.cameraViewMatrix.mul(T.vec4(T.positionWorld,1)).xyz});m.transparent=false;m.depthTest=m.depthWrite=false;m.vertexNode=stesa;if(m.userData.via!==undefined)m.positionNode=null;m.side=THREE.FrontSide;m.fog=false;return m};
  J.forEach((j,k)=>{const u=U.p[k];if(!u||j.casella)return;const q=PEZZI[j.da],x=new Uint32Array(ub,u.x,u.nv),uv=new Float32Array(ub,u.uv,u.nv*2),pg=new Uint32Array(ub,u.pg,u.nv),I=new Uint32Array(ub,u.i,u.ni),sc=new Uint32Array(pb,j.ori,j.nv),gi=new Uint8Array(pb,j.gira,j.nv);
   const G=q.G,geo=new THREE.BufferGeometry(),src=Uint32Array.from(x,a=>q.ori[sc[a]]);for(const n in G.attributes){const a=G.attributes[n],s=a.itemSize,A=new Float32Array(u.nv*s);for(let i=0;i<u.nv;i++){const g=n==='normal'&&gi[x[i]]?-1:1;for(let c=0;c<s;c++)A[i*s+c]=g*a.getComponent(src[i],c)}geo.setAttribute(n,new THREE.BufferAttribute(A,s))}
   geo.setAttribute('uvc',new THREE.BufferAttribute(new Float32Array(uv),2));
   if(!mats.has(q.m)){const m=cotto(q.m);if(j.classe!=='v')m.opacity=1;else m.outputNode=T.vec4(T.output.rgb,1);if(j.classe==='f'){m.alphaTest=0;m.outputNode=T.vec4(T.output.rgb,1)}if(G.userData.colori)m.vertexColors=true;mats.set(q.m,m);if(j.classe!=='o'||q.m.transparent){const a=cotto(q.m);if(j.classe!=='v')a.opacity=1;a.alphaTest=0;a.outputNode=T.vec4(T.vec3(T.diffuseColor.a),1);alfa.set(q.m,a)}}
   const per=new Map();for(let t=0;t<I.length;t+=3){const g=pg[I[t]];if(g>999)continue;if(!per.has(g))per.set(g,[]);per.get(g).push(I[t],I[t+1],I[t+2])}
   per.forEach((ix,g)=>{const gg=new THREE.BufferGeometry();for(const n in geo.attributes)gg.setAttribute(n,geo.attributes[n]);gg.setIndex(ix);const me=new THREE.Mesh(gg,mats.get(q.m));me.frustumCulled=false;me.receiveShadow=q.o.receiveShadow;me.userData={...q.o.userData,amb:st};me.matrixAutoUpdate=false;me.matrix.copy(q.o.matrixWorld);me.matrixWorld.copy(q.o.matrixWorld);me.visible=false;S.add(me);COTTI.push({da:q.m,me,g,m:mats.get(q.m),a:alfa.get(q.m)})})});
  window.BIANCO=new THREE.MeshBasicNodeMaterial({color:0xffffff,depthTest:false,depthWrite:false});BIANCO.vertexNode=stesa;return {n:U.pagine,w:U.w,h:U.h,alfa:U.alfa}},st);
 for(const [i,luce] of luciDi(st).entries()){if(giro===1&&i)break;
  /* luce e ombre con la mappa intera, poi ferme */
  const cielo=await p.evaluate(async([st,h])=>{const M=COTTURA,{THREE,S,R,rp,LUCI,sun,CIELO}=M;window.taglia=true;const L=S.children.filter(o=>COTTI.some(c=>c.me===o));L.forEach(o=>o.visible=false);piena();R.setPixelRatio(1);R.setSize(860,484,false);window.oraVera(h);const v=M.vista(M.AMB[st],'insieme');M.cam.position.set(...v[0]);M.ctl.target.set(...v[1]);M.cam.lookAt(M.ctl.target);M.cam.updateMatrixWorld();M.inquadraOmbre(true,st==='esterno'?3:st==='giardino'?1:st==='laboratorio'||st==='deposito'||st==='studio'?2:0);S.traverse(l=>{if(l.isLight&&l.castShadow){l.shadow.autoUpdate=false;l.shadow.needsUpdate=true}});M.AT.OCCHIO.value=1;
    /* lampade e neon cambiano con l'ora: il materiale steso prende i valori di adesso (giro 203) */COTTI.forEach(({da,m})=>{for(const c of['color','emissive'])if(da[c]?.isColor&&m[c]?.isColor)m[c].copy(da[c]);for(const c of['emissiveIntensity','roughness','metalness'])if(da[c]!==undefined)m[c]=da[c]});
    rp.outputNode=rp.vera;rp.needsUpdate=true;for(let i=0;i<2;i++){R._nodes.nodeFrame.update();rp.render()}
    /* il cielo come si vede: un punto sopra l'orizzonte */
    const pz=M.cam.position.clone(),q=M.cam.quaternion.clone();rp.vig.value=0;rp.outputNode=rp.cotta;rp.needsUpdate=true;M.cam.position.set(-4,60,-11);M.cam.lookAt(100,400,-200);M.cam.updateMatrixWorld();R._nodes.nodeFrame.update();rp.render();const c=document.createElement('canvas').getContext('2d');c.drawImage(document.getElementById('c'),-430,-242);const d=c.getImageData(0,0,1,1).data;M.cam.position.copy(pz);M.cam.quaternion.copy(q);M.cam.updateMatrixWorld();
    S.traverse(l=>{if(l.isLight&&l.castShadow)l.shadow.needsUpdate=false});return'#'+[d[0],d[1],d[2]].map(x=>x.toString(16).padStart(2,'0')).join('')},[st,ORE[luce]]);
  if(st==='esterno'){const f=D+'/cielo.json',C=fs.existsSync(f)?JSON.parse(fs.readFileSync(f)):{};C[luce]=cielo;fs.writeFileSync(f,JSON.stringify(C))}
  for(let g=0;g<pag.n;g++)for(const modo of giro===1?['alfa']:['cotta',...(i?[]:['maschera']),...(pag.alfa.includes(g)&&!i?['alfa']:[])]){
   const n=await p.evaluate(async([st,g,w,h,modo,nome])=>{const M=COTTURA,{R,rp,THREE,S}=M;window.taglia=false;R.backend.gl.disable(R.backend.gl.CULL_FACE);window.VERI=[];S.traverse(o=>{if(o.isMesh&&o.visible)VERI.push(o)});VERI.forEach(o=>{o.visible=false});COTTI.forEach(c=>{c.me.visible=c.g===g;c.me.material=modo==='cotta'?c.m:modo==='alfa'?c.a||BIANCO:BIANCO});
     R.setPixelRatio(1);R.setSize(w,h,false);const tm=R.toneMapping;R._nodes.nodeFrame.update();if(modo==='cotta'){rp.vig.value=0;rp.outputNode=rp.cotta;rp.needsUpdate=true;rp.render()}else{R.toneMapping=0;R.render(S,M.cam);R.toneMapping=tm}
     const b=await new Promise(r=>document.getElementById('c').toBlob(r,'image/png'));await fetch(`http://localhost:8150/${st}/${nome}`,{method:'POST',body:b});COTTI.forEach(c=>{c.me.visible=false;c.me.material=c.m});VERI.forEach(o=>{if(!COTTI.some(c=>c.me===o))o.visible=true});return b.size},[st,g,pag.w,pag.h,modo,modo==='cotta'?`${luce}-${g}.png`:`${modo}-${g}.png`]);
   if(giro===2)console.log(dt(),st,luce,modo,g,(n/1e6).toFixed(1)+' MB')}}
 if(giro===1){const L=JSON.parse(execFileSync('python3',[path.join(__dirname,'sfumati.py'),`${D}/${st}`],{maxBuffer:1e8}).toString());L.forEach(k=>{J.pezzi[k].classe='v'});console.log(dt(),st,'sfumati',L.length)}}}
console.log(dt(),'FATTO');await b.close();process.exit(0)})().catch(e=>{console.log('KO',(e.stack||e.message).slice(0,1200));process.exit(1)});
