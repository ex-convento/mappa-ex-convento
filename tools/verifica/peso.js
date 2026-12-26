/* Peso della mappa intera sul telefono simulato: pezzi, triangoli, geometrie, programmi, texture per programma (mai più di 16).
   node tools/verifica/peso.js esterno */
const {apri,pronto,errori,BASE,soloStanze,file}=require('./comune.js');
(async()=>{const {b,p,err}=await apri(true);let byte=0;p.on('response',async r=>{try{if(r.url().includes('localhost'))byte+=(await r.body()).length}catch{}});
 await p.addInitScript(()=>{window.__n=0;window.__tex=0;const C=WebGL2RenderingContext.prototype,o=C.linkProgram;C.linkProgram=function(x){window.__n++;const r=o.call(this,x);if(this.getProgramParameter(x,this.LINK_STATUS)){let k=0;for(let i=0;i<this.getProgramParameter(x,this.ACTIVE_UNIFORMS);i++){const u=this.getActiveUniform(x,i);if([35678,35679,35680,35682,36289,36298,36306,36311].includes(u.type))k+=u.size}window.__tex=Math.max(window.__tex,k)}return r}});
 await p.goto(BASE+'nuova/?riflessi=0&stanza='+process.argv[2]);await pronto(p,err,110000);await p.waitForTimeout(1500);
 const r=await p.evaluate(()=>{let t=0,m=0,g=new Set,by=0,tx=new Map;const S=window.scena;S.traverse(o=>{if(!o.isMesh)return;m++;const G=o.geometry;t+=(G.index?G.index.count:G.attributes.position.count)/3*(o.count||1);if(!g.has(G)){g.add(G);for(const k in G.attributes)by+=G.attributes[k].array?.byteLength||0;by+=G.index?.array.byteLength||0}});return {mesh:m,tri:Math.round(t),geoMB:+(by/1e6).toFixed(1),programmi:window.__n,maxTexture:window.__tex}});
 console.log(process.env.MAPPA_PORTA||8123,process.argv[2],JSON.stringify(r),'MB scaricati',(byte/1e6).toFixed(1),errori(err));await b.close()})();
