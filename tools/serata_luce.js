/* Rifà la luce della sala allestita (serata/luce.bin, luce.json, luce_*.webp, ombra_sedia.webp). Serve ogni volta che cambiano muri, arredi o faretti in
   serata/serata.js; non serve se le sedie si spostano di poco (il volume copre da x −3,1 a 2,5). Con il server acceso sulla porta 8123:
     node tools/serata_luce.js <cartella di lavoro> [raggi per punto, 256] [ombre per faretto, 12]      servono gcc, python3 con numpy, scipy e pillow (PYTHON=...) */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const W=process.argv[2],N=process.argv[3]||'256',ND=process.argv[4]||'12',Q=__dirname,PY=process.env.PYTHON||'python3';
const VOL={n:[40,8,32],origine:[-3.15,.07,-1.95],passo:.145};
(async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()==='error'&&console.log(m.text()));
  await p.goto('http://localhost:8123/serata/?cuoci');await p.waitForFunction(()=>window.pronto,null,{timeout:60000});
  const r=await p.evaluate(VOL=>{const d=window.daCuocere,THREE=window.serata.THREE,F=[],V=THREE.Vector3,B=a=>{const u=new Uint8Array(new Float32Array(a).buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
    const tri=[],pt=[];let vertici=0;const geo=(g,al,punti)=>{const P=g.attributes.position,n=g.attributes.normal,c=g.attributes.color,ix=g.index?g.index.array:[...Array(P.count).keys()],A=Array.isArray(al)?al:[al,al,al];
      for(let i=0;i<ix.length;i+=3){const q=[ix[i],ix[i+1],ix[i+2]];for(const k of q)tri.push(P.getX(k),P.getY(k),P.getZ(k));for(const f of ['getX','getY','getZ'])tri.push(q.reduce((s,k)=>s+n[f](k),0));for(const [j,f] of ['getX','getY','getZ'].entries())tri.push(Math.min(.9,A[j]*(c?q.reduce((s,k)=>s+c[f](k),0)/3:1)))}
      if(punti){vertici+=P.count;for(let i=0;i<P.count;i++)pt.push(P.getX(i),P.getY(i),P.getZ(i),n.getX(i),n.getY(i),n.getZ(i))}};
    d.DA_CUOCERE.forEach(m=>geo(m.geometry,m.userData.albedo??1,true));d.SUPERFICI.forEach(s=>geo(s.me.geometry,s.me.userData.albedo,false));
    const sup=d.SUPERFICI.map(s=>{for(let y=0;y<s.H;y++)for(let x=0;x<s.W;x++){const [a,n]=s.punto((x+.5)/s.W,(y+.5)/s.H);pt.push(...a,...n)}return{nome:s.nome,W:s.W,H:s.H}});
    const luci=d.FARETTI.flatMap(f=>{const a=new V(...f.p),v=f.v;return[a.x,a.y,a.z,v.x,v.y,v.z,f.i,Math.cos(f.c[0]*Math.PI/180),Math.cos(f.c[1]*Math.PI/180)]});
    const vol=[];for(let z=0;z<VOL.n[2];z++)for(let y=0;y<VOL.n[1];y++)for(let x=0;x<VOL.n[0];x++)vol.push(VOL.origine[0]+x*VOL.passo,VOL.origine[1]+y*VOL.passo,VOL.origine[2]+z*VOL.passo);
    const st=[],ps=[];for(const [dx,dz] of [[0,0],[0,.55],[0,-.55],[.685,0],[-.685,0]])for(const g of [d.geoTelaio,d.geoSeduta]){const P=g.attributes.position,i=g.index.array;for(const k of i)st.push(P.getX(k)+dx,P.getY(k),P.getZ(k)+dz)}
    for(const g of [d.geoTelaio,d.geoSeduta]){const P=g.attributes.position,n=g.attributes.normal;for(let i=0;i<P.count;i++)ps.push(P.getX(i),P.getY(i),P.getZ(i),n.getX(i),n.getY(i),n.getZ(i))}
    return{test:[tri.length/15,d.FARETTI.length,pt.length/6,vol.length/3,st.length/9,ps.length/6],dati:[tri,luci,d.TINTA_LUCE,pt,vol,st,ps].map(B),info:{vertici,sup,sedia:[d.geoTelaio,d.geoSeduta].map(g=>g.attributes.position.count),scala:d.SCALA_LUCE,tinta:d.TINTA_LUCE,...VOL}}},VOL);
  await b.close();console.log('triangoli, faretti, punti, volume, sedie:',r.test.join(' '));
  fs.writeFileSync(W+'/scena.bin',Buffer.concat([Buffer.from(new Int32Array(r.test).buffer),...r.dati.map(s=>Buffer.from(s,'base64'))]));fs.writeFileSync(W+'/scena.json',JSON.stringify(r.info));
  execFileSync('gcc',['-O3','-march=native','-ffast-math','-o',W+'/luce',Q+'/serata_luce.c','-lm','-lpthread'],{stdio:'inherit'});
  execFileSync(W+'/luce',[W+'/scena.bin',W+'/luce.out',N,ND],{stdio:'inherit'});
  execFileSync(PY,[Q+'/serata_luce.py',W,path.join(Q,'../serata')],{stdio:'inherit'});
})();
