/* Gira il filmato fotogramma per fotogramma (giro 176): node tools/filmato/gira.js cartella 1280x720 24 [parte/parti] [passo]
   parte/parti (es. 1/2) divide il lavoro tra più browser; passo: un fotogramma ogni tanti, per controllare il percorso. I fotogrammi già fatti si saltano.
   Poi: ffmpeg -framerate 24 -i cartella/%05d.jpg -c:v libx264 -crf 18 -pix_fmt yuv420p -movflags +faststart filmato.mp4. Server e MAPPA_CDN187 come in schermate_comune.js */
const {apri,pronto,errori,BASE}=require('../schermate_comune.js'),{soloStanze}=require('../verifica/comune.js'),fs=require('fs'),path=require('path');
const SCENE=require('./percorso.js');
(async()=>{const [cartella,dim='1280x720',fps='24',parte='1/1',passo='1']=process.argv.slice(2),[W,H]=dim.split('x').map(Number),[k,n]=parte.split('/').map(Number);
 fs.mkdirSync(cartella,{recursive:true});
 let i=0;const F=[];SCENE.forEach((s,j)=>{const N=Math.round(s.s*fps);for(let f=0;f<N;f++,i++)if(f%passo===0||+passo>1&&f===N-1)F.push({i,j,u:f/(N-1),t:f/fps,resta:(N-1-f)/fps})});
 /* a blocchi interi di inquadrature consecutive, così ombre e ora non cambiano di continuo */
 const mie=F.slice(Math.round(F.length*(k-1)/n),Math.round(F.length*k/n)).filter(f=>!fs.existsSync(path.join(cartella,String(f.i).padStart(5,'0')+'.jpg')));
 console.log('fotogrammi',mie.length,'di',F.length);if(!mie.length)return;
 const {b,p,err}=await apri(false,[W,H]);
 await soloStanze(p,null,[['if(!sporco){','if(window.__salta){aggiornaSuggerimento();return}if(!sporco){'],/* intero: si sale più in alto dell'imposta, e la volta non deve aprirsi come nelle viste dall'alto */
  ['function spaccato(){','function spaccato(){if(window.__intero){Object.values(AMB).forEach(a=>(a.LATI||[]).forEach(l=>l.objs.forEach(o=>{if(!o.userData.svanito)o.layers.set(0)})));return}'],['window.scena=S;','window.scena=S;window.__V3=THREE;']]);
 await p.goto(BASE+'nuova/?riflessi=0&stanza=esterno');await pronto(p,err,400000);
 await p.addStyleTag({content:`.ui,#segno,#tags{display:none!important}#stage{position:fixed!important;left:0;top:0;width:${W}px!important;height:${H}px!important;min-height:0!important;z-index:99}#nero{position:fixed;inset:0;background:#000;z-index:100;opacity:0}#titolo{position:fixed;inset:0;display:grid;place-items:center;z-index:101;color:#fff;opacity:0;font:600 ${H*.085}px "Familjen Grotesk","DejaVu Sans",sans-serif;letter-spacing:.32em;text-indent:.32em;text-shadow:0 0 ${H*.04}px rgba(0,0,0,.55)}`});
 await p.evaluate(S=>{const d=document.createElement('div');d.id='nero';document.body.append(d);const q=document.createElement('div');q.id='titolo';q.innerHTML='EX CONVENTO';document.body.append(q);window.vista('occhio');   /* «da dentro»: niente muri che sfumano, l'edificio resta intero */
   const {CatmullRomCurve3:C,Vector3:V}=window.__V3;window.__C=S.map(s=>({p:new C(s.p.map(a=>new V(...a)),false,'centripetal'),m:s.m.map(a=>new V(...a))}));
   /* parte e arriva piano: velocità costante nel mezzo */
   const dolce=u=>{const a=.16,v=1/(1-a);return u<a?v*u*u/(2*a):u>1-a?1-v*(1-u)**2/(2*a):v*(u-a/2)};
   /* con i tempi scritti (k): cubica monotona, parte e arriva ferma e non torna mai indietro */
   const tempi=(k,u)=>{const n=k.length-1,T=u*k[n],d=[];for(let i=0;i<n;i++)d.push(1/(k[i+1]-k[i]));const v=k.map((_,i)=>i&&i<n?2*d[i-1]*d[i]/(d[i-1]+d[i]):0);
     let i=0;while(i<n-1&&T>k[i+1])i++;const h=k[i+1]-k[i],x=(T-k[i])/h,x2=x*x,x3=x2*x;return(i+(x3-2*x2+x)*h*v[i]+(-2*x3+3*x2)+(x3-x2)*h*v[i+1])/n};
   window.__posa=(j,u)=>{const s=S[j];window.__intero=!!s.intero;const c=__C[j],t=s.k?tempi(s.k,u):c.p.getUtoTmapping(dolce(u)),P=c.p.getPoint(t),q=t*(c.m.length-1),i=Math.min(c.m.length-2,Math.floor(q)),f=q-i,g=k=>c.m[Math.max(0,Math.min(c.m.length-1,k))],
       [a,b0,c0,d0]=[g(i-1),g(i),g(i+1),g(i+2)],h=k=>.5*(2*b0[k]+(c0[k]-a[k])*f+(2*a[k]-5*b0[k]+4*c0[k]-d0[k])*f*f+(3*b0[k]-a[k]-3*c0[k]+d0[k])*f**3);
     window.posa(P.toArray(),['x','y','z'].map(h),Array.isArray(s.fov)?s.fov[0]+(s.fov[1]-s.fov[0])*Math.max(0,Math.min(1,(u-.12)/.3))**2*(3-2*Math.max(0,Math.min(1,(u-.12)/.3))):s.fov)}},SCENE);
 await p.waitForTimeout(1200);
 let ora=null,scena=-1;const t0=Date.now();
 for(const [x,f] of mie.entries()){const s=SCENE[f.j],h=Array.isArray(s.ora)?Math.round((s.ora[0]+(s.ora[1]-s.ora[0])*f.u)*50)/50:s.ora;
  if(h!==ora){await p.evaluate(h=>window.ora(h),h);ora=h}
  const nero=Math.max(s.entra?1-f.t/s.entra:0,s.esce?1-f.resta/s.esce:0,0);
  const [ta,tb]=s.titolo||[9e9,9e9],titolo=Math.max(0,Math.min(1,(f.t-ta)/1,(tb-f.t)/1));
  /* a inizio inquadratura si lascia assestare (ombre, occhio al sole) senza disegnare */
  await p.evaluate(async([j,u,nero,titolo,assesta])=>{document.getElementById('titolo').style.opacity=titolo;const fermo=n=>new Promise(r=>{let k=0;const g=()=>++k>n?r():requestAnimationFrame(g);g()});document.getElementById('nero').style.opacity=nero;
    __posa(j,u);if(assesta){window.__salta=true;await fermo(60);window.__salta=false;__posa(j,u);await fermo(2)}await fermo(1)},[f.j,f.u,nero,titolo,scena!==f.j||+passo>1]);scena=f.j;
  const file=path.join(cartella,String(f.i).padStart(5,'0')+'.jpg');await p.screenshot({path:file+'.tmp',type:'jpeg',quality:95});fs.renameSync(file+'.tmp',file);
  if(x%50===49)console.log(x+1,((Date.now()-t0)/(x+1)/1000).toFixed(2)+' s a fotogramma')}
 console.log('finito',((Date.now()-t0)/mie.length/1000).toFixed(2),'s a fotogramma',errori(err).slice(0,600));await b.close()})();
