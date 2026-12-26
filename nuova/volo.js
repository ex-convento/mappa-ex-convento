/* Volo da drone dentro la mappa, dal vivo (giro 177): una ripresa continua dalla piazzetta alle sale, al giardino e al vicolo. Si apre con ?volo=1.
   Dal vivo, oppure come video in Full HD disegnato dal telefono un'immagine alla volta (giro 180).
   ROTTA: [secondi, x, y, z] in coordinate della mappa. GUARDA: [da, a, x, y, z] secondi in cui si guarda un punto invece di dove si va; SFUMA: quanto dura il passaggio */
const RITMO=.75;   /* più basso = più veloce: moltiplica tutti i secondi qui sotto */
const ROTTA=[
 [0,34,30,-66],[3.4,17,17,-51],[6,4,6.5,-37],[8,-3.2,2.1,-26],[9.4,-3.56,1.4,-21],[10.1,-3.55,1.42,-19],[11.2,-3.35,1.6,-16.6],[12.6,-3.2,1.8,-13.6],[13.8,-3.3,2.1,-11],
 [15,-4.5,3.3,-8.6],[16.2,-4.5,4.8,-6],[17.3,-3,5.6,-5.1],[18.4,-1.9,5.2,-6.8],[19.5,-2.5,3.7,-8.9],[20.6,-3.5,2.1,-7.9],[21.6,-3.55,1.5,-5.8],[22.5,-3.49,1.42,-4],[23.3,-3.45,1.5,-2.5],
 [24.3,-2.9,1.8,-.9],[25.4,-.9,2,-.15],[26.7,2.1,2.05,-.05],[27.7,3.7,2.15,.55],[28.5,3.1,2.25,1.3],[29.6,1,2.2,.75],[30.9,-1.6,2,.05],[32.1,-3.9,1.65,-.6],[33,-5.6,1.55,-.76],[33.9,-7.2,1.6,-.75],
 [35,-9,1.75,-.55],[36.1,-10.3,1.85,.2],[37,-9.6,1.8,.85],[38,-8.2,1.7,.35],[39,-6.9,1.6,-.6],[39.8,-5.5,1.55,-.76],[40.9,-3.95,1.6,.3],[42,-3.55,1.58,2.2],[42.8,-3.52,1.6,3.6],
 [43.9,-2.2,1.8,4.55],[45.2,.6,1.9,4.6],[46.3,2.9,2.2,4.75],[47.2,3.5,2.7,5.5],[48.2,2,2.95,5.75],[49.5,-1,2.9,5.5],[50.8,-3.8,2.6,5.05],[51.7,-5.25,2.75,5.3],[52.6,-5.48,3.25,6.6],[53.6,-5.48,3.6,8.4],[54.3,-5.47,3.7,9.7],
 [55.4,-6.6,4.1,11.8],[56.8,-9.6,4.8,13.6],[58,-10.9,5.2,14.7],[59.1,-9,5,15.2],[60.6,-4.6,4.6,14.4],[62.2,.2,4.4,13.7],[63.8,4.6,4.9,13.9],[65.2,8,5.6,14.4],[66.5,11.1,6,14.25],
 [67.4,12.75,6.2,13],[68.3,11.9,6.1,10.8],[69.6,10,5.7,6.8],[71,8.6,5,2],[72.5,6.9,4.5,-3.6],[74,4.6,4,-9.4],[75.5,2.6,3.6,-15.4],[77,1.6,4,-21.5],[79,1.8,6.5,-30],[81.5,3.5,12,-41],[84.5,8,19,-53],[88,14,25,-62]].map(([t,...p])=>[t*RITMO,...p]);
const GUARDA=[[2,8.4,-3.8,2.6,-19.4],[59.8,63.4,3.85,4.2,17.6],[76.4,130,-5.5,4,-14]].map(([a,b,...p])=>[a*RITMO,b*RITMO,...p]),SFUMA=1.3,FINE=88*RITMO,PASSO=1/60;
/* posizione: curva che passa dai punti (tangenti pesate sui tempi) */
const N=ROTTA.length,TAN=ROTTA.map((q,i)=>[1,2,3].map(k=>{if(!i||i===N-1){const a=ROTTA[i?i-1:0],b=ROTTA[i?i:1];return i?0:(b[k]-a[k])/(b[0]-a[0])}
  const a=ROTTA[i-1],b=ROTTA[i+1],h0=q[0]-a[0],h1=b[0]-q[0];return((q[k]-a[k])/h0*h1+(b[k]-q[k])/h1*h0)/(h0+h1)}));
const punto=t=>{t=Math.max(0,Math.min(FINE,t));let i=0;while(i<N-2&&t>ROTTA[i+1][0])i++;const a=ROTTA[i],b=ROTTA[i+1],h=b[0]-a[0],x=(t-a[0])/h,x2=x*x,x3=x2*x;
  return[1,2,3].map(k=>(2*x3-3*x2+1)*a[k]+(x3-2*x2+x)*h*TAN[i][k-1]+(3*x2-2*x3)*b[k]+(x3-x2)*h*TAN[i+1][k-1])};
const liscia=(v,s)=>{const r=Math.round(3*s/PASSO),w=Array.from({length:2*r+1},(_,i)=>Math.exp(-.5*((i-r)*PASSO/s)**2)),W=w.reduce((a,b)=>a+b);return v.map((_,i)=>{let q=0;for(let j=-r;j<=r;j++)q+=w[j+r]*v[Math.max(0,Math.min(v.length-1,i+j))];return q/W})};
/* volo già calcolato, 60 punti al secondo: x, y, z, imbardata, beccheggio, rollio */
export const VOLO=(()=>{const n=Math.round(FINE/PASSO)+1,P=Array.from({length:n},(_,i)=>punto(i*PASSO)),X=[0,1,2].map(k=>liscia(P.map(p=>p[k]),.12)),at=(i,k)=>X[k][Math.min(n-1,i)];
  let y0=0;const yaw=[],pit=[];
  for(let i=0;i<n;i++){const t=i*PASSO,a=Math.round(.7/PASSO),v=[0,1,2].map(k=>i+a<n?at(i+a,k)-at(i,k):at(n-1,k)-at(n-1-a,k));let y=Math.atan2(v[0],v[2]),b=Math.atan2(v[1],Math.hypot(v[0],v[2]))*.75;
    const vicino=(q,r)=>q+Math.round((r-q)/(2*Math.PI))*2*Math.PI;y=vicino(y,y0);
    for(const [da,fa,x,yy,z] of GUARDA){const s=q=>{q=Math.max(0,Math.min(1,q));return q*q*(3-2*q)},w=s((t-da)/SFUMA)*s((fa-t)/SFUMA);if(w>0){const d=[x-at(i,0),yy-at(i,1),z-at(i,2)];y+=(vicino(Math.atan2(d[0],d[2]),y)-y)*w;b+=(Math.atan2(d[1],Math.hypot(d[0],d[2]))-b)*w}}
    y0=y;yaw.push(y);pit.push(b)}
  const Y=liscia(yaw,.3),B=liscia(pit,.3),R=liscia(Y.map((_,i)=>{const d=(Y[Math.min(n-1,i+1)]-Y[Math.max(0,i-1)])/(2*PASSO);return Math.max(-.42,Math.min(.42,d*.22))}),.22);
  return{n,X,Y,B,R}})();
export function stato(t){const f=Math.max(0,Math.min(VOLO.n-1,t/PASSO)),i=Math.min(VOLO.n-2,f|0),u=f-i,m=v=>v[i]+(v[i+1]-v[i])*u;return{p:VOLO.X.map(m),y:m(VOLO.Y),b:m(VOLO.B),r:m(VOLO.R)}}
/* mette la camera al secondo t; aprono: le due ante in cima alla scala del Deposito */
export function posa(cam,ctl,t){const s=stato(t),[x,y,z]=s.p,c=Math.cos(s.b);cam.position.set(x,y,z);const d=6;ctl.target.set(x+Math.sin(s.y)*c*d,y+Math.sin(s.b)*d,z+Math.cos(s.y)*c*d);cam.up.set(0,1,0);cam.lookAt(ctl.target);cam.rotateZ(s.r);
  const fov=cam.aspect<1?72:58;if(Math.abs(cam.fov-fov)>.01){cam.fov=fov;cam.updateProjectionMatrix()}const k=Math.max(0,Math.min(1,(t/RITMO-50.4)/1.7));return k*k*(3-2*k)}

/* ---------- pagina: invito, volo dal vivo, video ---------- */
export function avvia(){const M=window.MAPPA,cv=document.getElementById('c'),el=(t,c,h='')=>{const e=document.createElement(t);e.className=c;e.innerHTML=h;return e};
  document.head.append(el('style','',`.in-volo .ui{display:none!important}.in-volo #stage{left:0!important;bottom:0!important}.in-video #stage{background:#000}.in-video #c{object-fit:contain}
#volo{position:fixed;inset:0;z-index:20;display:grid;place-content:center;justify-items:center;gap:10px;padding:16px;text-align:center;color:#fff;background:linear-gradient(rgba(12,18,24,.35),rgba(12,18,24,.6));font-size:17px}.in-video #volo{place-content:end center;background:linear-gradient(transparent 55%,rgba(12,18,24,.85))}
#volo[hidden]{display:none}#volo h2{font-size:30px;letter-spacing:.02em}#volo p{max-width:38ch;margin:0}#volo button{min-height:52px;padding:0 26px;border-radius:14px;font-weight:700;font-size:18px;background:var(--smalto,#1f4fa0);color:#fff}#volo .nota{font-size:14px;opacity:.8;max-width:none}#volo .torna{background:none;min-height:44px;font-weight:500;font-size:16px}#volo .chiaro{background:rgba(255,255,255,.18)}#volo .fila{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}#volo .luce{display:flex;gap:4px;padding:4px;border-radius:14px;background:rgba(255,255,255,.14)}#volo .luce button{min-height:44px;padding:0 16px;font-size:16px;font-weight:500;background:none}#volo .luce [aria-pressed=true]{background:#fff;color:#1b2327;font-weight:700}`));
  const box=el('div','');box.id='volo';document.body.append(box);document.documentElement.classList.add('in-volo');dispatchEvent(new Event('resize'));
  const pieno=Math.min(devicePixelRatio,1.5),giro=()=>new Promise(r=>requestAnimationFrame(r)),mediana=v=>[...v].sort((a,b)=>a-b)[v.length>>1],bottone=(t,f,c='')=>{const b=el('button',c,t);b.type='button';b.onclick=f;return b},
    mostra=(titolo,...x)=>{box.hidden=false;box.innerHTML='';box.append(el('h2','',titolo),...x)},torna=()=>bottone('Torna alla mappa',()=>{location.href=location.pathname},'torna');
  let fermo=null,oraVolo=9,scaldato=false,misura=null;cv.addEventListener('pointerdown',()=>fermo?.());
  const sveglio=()=>{const p=navigator.wakeLock?.request('screen').catch(()=>null);return()=>p?.then?.(w=>w?.release())};
  /* luce del volo: la si sceglie prima di partire, così in volo le ombre stanno ferme */
  const luce=()=>{const l=el('div','luce');[['Giorno',9],['Tramonto',18.4],['Sera',20.5]].forEach(([n,h])=>{const q=bottone(n,()=>{oraVolo=h;window.ora(h);l.querySelectorAll('button').forEach(z=>z.setAttribute('aria-pressed',z===q))});q.setAttribute('aria-pressed',h===oraVolo);l.append(q)});return l};
  const invito=(titolo='Volo nel convento',...extra)=>{const f=el('div','fila');f.append(bottone('Vola',vola),bottone('Crea il video',scegliVideo,'chiaro'));mostra(titolo,...(extra.length?extra:[el('p','','Un giro continuo di poco più di un minuto. Meglio con il telefono in orizzontale.')]),luce(),f,torna())};

  /* T: il secondo di volo da disegnare. Muri chiusi, pezzi fusi, ombre; poi la prova generale, coperta: tutta la rotta una volta, così in volo non si carica più niente */
  let T=0,orologio=null;
  async function prepara(dice,annulla){await M.volo.parti((cam,ctl,ora)=>{orologio?.(ora);return posa(cam,ctl,T)});
    if(!scaldato){for(T=0;T<=FINE&&!annulla();T+=.3){dice.textContent='Preparo il volo… '+Math.round(T/FINE*100)+'%';await giro()}scaldato=!annulla()}}

  /* dal vivo */
  async function vola(){let basta=false;fermo=()=>{basta=true};const dice=el('p','','Preparo il volo…');mostra('Un momento',dice);await prepara(dice,()=>basta);
    if(!misura&&!basta){dice.textContent='Regolo la qualità…';const tempi=async n=>{const v=[];let a=null;for(let i=0;i<n;i++){const t=await giro();if(a!=null)v.push(t-a);a=t}return mediana(v)};
      M.volo.vuoto(true);await tempi(5);const base=await tempi(16);M.volo.vuoto(false);const meta=Math.max(16.7,base),passo=base<12?16.7:0;M.volo.passo(passo);
      const peggio=async()=>{let p=0;for(const q of [3,6,9,16,28,46,61]){T=q;await giro();await giro();const v=await tempi(10);p=Math.max(p,passo?v*(v<12?2:1):v);if(basta)break}return p};
      /* prima alla definizione piena; più bassa solo se serve davvero, cioè se il tempo scende: quando il freno sono i conti, abbassarla sfoca e basta (errore del giro 179) */
      let s=1,p=await peggio();const tutti=[[1,p]];for(const x of [.8,.65]){if(p<meta*1.25||basta)break;M.volo.scala(x*pieno);const n=await peggio();tutti.push([x,n]);if(n<p*.85){s=x;p=n}else break}
      misura={base,scala:s*pieno,passo:p>meta*1.35&&p<34?33.4:passo,peggio:p,tutti}}
    if(basta){fermo=null;M.volo.ferma();return invito()}
    M.volo.scala(misura.scala);M.volo.passo(misura.passo);T=0;await giro();await giro();
    let t0=null,ultimo=0,dt=16.7,mio=0;const D=[],lascia=sveglio(),chiudi=()=>{fermo=null;orologio=null;M.volo.ferma();lascia();
      const m=mediana(D),media=D.reduce((a,b)=>a+b,0)/(D.length||1),salti=D.filter(d=>d>m*1.7).length;window.ultimaMisura={media,salti,n:D.length,...misura};
      invito('Volo finito',el('p','nota',`${Math.round(1000/media)} immagini al secondo, ${salti} scatti su ${D.length} · definizione ${misura.scala.toFixed(2)} · schermo ${Math.round(1000/misura.base)} · punto più lento ${Math.round(misura.peggio)} ms · blocchi ${window.fusi?.join('→')}`))};
    box.hidden=true;fermo=chiudi;
    /* il passo di ogni immagine è la media degli ultimi: le incertezze dell'orologio non diventano tremolii, e piano piano si riallinea al tempo vero */
    orologio=ora=>{if(t0==null){t0=ultimo=ora;return}const d=ora-ultimo;ultimo=ora;D.push(d);dt+=(Math.min(d,100)-dt)*.2;mio+=dt+(ora-t0-mio)*.08;T=mio/1000;if(T>=FINE+.5)setTimeout(()=>fermo===chiudi&&chiudi())}}

  /* video: il telefono disegna un'immagine alla volta, con calma, e la mette nel file. Non può scattare, e si fa in Full HD qualunque sia lo schermo */
  const CODEC=['avc1.640028','avc1.4d0028','avc1.42e028'],FPS=30,BIT=10e6;
  async function scegliVideo(){let ok=null;if(window.VideoEncoder)for(const codec of CODEC){const c={codec,width:1920,height:1080,bitrate:BIT,framerate:FPS};if((await VideoEncoder.isConfigSupported(c).catch(()=>null))?.supported){ok=codec;break}}
    if(!ok)return mostra('Video',el('p','','Questo browser non sa creare il file. Usa la registrazione dello schermo mentre voli.'),bottone('Indietro',()=>invito(),'chiaro'));
    const f=el('div','fila');f.append(bottone('Orizzontale',()=>video(1920,1080,ok)),bottone('Verticale',()=>video(1080,1920,ok)));
    mostra('Crea il video',el('p','','Full HD, un minuto. Il telefono lo disegna un’immagine alla volta, quindi non scatta: ci mette qualche minuto. Tieni aperta questa pagina.'),luce(),f,bottone('Indietro',()=>invito(),'torna'))}
  async function video(w,h,codec){let basta=false,errore=null;fermo=null;const dice=el('p','','Preparo il volo…');mostra('Creo il video',dice,bottone('Annulla',()=>{basta=true},'chiaro'));const lascia=sveglio();
    let file=null;try{const {Muxer,ArrayBufferTarget}=await import('./mp4-muxer.js'+new URL(import.meta.url).search);await prepara(dice,()=>basta);
      if(!basta){M.volo.vuoto(true);M.volo.passo(0);document.documentElement.classList.add('in-video');M.volo.quadro(w,h);
        const mux=new Muxer({target:new ArrayBufferTarget(),video:{codec:'avc',width:w,height:h,frameRate:FPS},fastStart:'in-memory'}),enc=new VideoEncoder({output:(c,m)=>mux.addVideoChunk(c,m),error:e=>{errore=e}});
        enc.configure({codec,width:w,height:h,bitrate:BIT,framerate:FPS,avc:{format:'avc'}});
        const fino=window.__finoA??FINE,N=Math.round(fino*FPS),da=performance.now();for(let i=0;i<10;i++){T=0;M.volo.disegna()}
        for(let i=0;i<N&&!basta&&!errore;i++){T=i/FPS;M.volo.disegna();const v=new VideoFrame(cv,{timestamp:Math.round(i*1e6/FPS),duration:Math.round(1e6/FPS)});enc.encode(v,{keyFrame:i%(FPS*2)===0});v.close();
          while(enc.encodeQueueSize>3&&!errore)await new Promise(r=>setTimeout(r,4));await giro();
          if(i%10===9){const s=(performance.now()-da)/(i+1)*(N-i-1)/1000;dice.textContent=Math.round((i+1)/N*100)+'% · '+(s>90?'ancora '+Math.round(s/60)+' minuti':'ancora '+Math.ceil(s)+' secondi')}}
        if(!basta&&!errore){await enc.flush();mux.finalize();file=new File([mux.target.buffer],'ex-convento'+(h>w?'-verticale':'')+'.mp4',{type:'video/mp4'});window.ultimoVideo=file}if(enc.state!=='closed')enc.close()}}
    catch(e){errore=e}
    if(errore)console.error('video',errore);document.documentElement.classList.remove('in-video');M.volo.ferma();dispatchEvent(new Event('resize'));lascia();
    if(errore)return invito('Il video non è riuscito',el('p','','Riprova, oppure usa la registrazione dello schermo mentre voli. ('+(errore.message||errore)+')'));if(!file)return invito();
    invito('Video pronto',bottone('Salva o condividi ('+Math.max(1,Math.round(file.size/1e6))+' MB)',()=>{if(navigator.canShare?.({files:[file]}))navigator.share({files:[file]}).catch(()=>{});else{const a=el('a','');a.href=URL.createObjectURL(file);a.download=file.name;a.click()}}))}

  window.volo={vola,video,ferma:()=>fermo?.(),FINE};
  /* si parte quando tutto è arrivato e i programmi grafici sono pronti */
  mostra('Volo nel convento',el('p','','Carico tutto il convento…'));
  const t1=performance.now(),aspetta=setInterval(()=>{if(window.pronto&&(window.preparato||performance.now()-t1>90000)){clearInterval(aspetta);window.ora(oraVolo);invito()}},400)}
