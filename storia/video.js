/* Il «prima e dopo» come file video (giro 196), con il metodo del volo (nuova/volo.js, giro 180): il telefono disegna un'immagine alla volta, con calma, e la mette nell'MP4.
   Non può scattare e non dipende dallo schermo. Le scritte della pagina qui si disegnano sopra ogni immagine. */
const CODEC=['avc1.640028','avc1.4d0028','avc1.42e028'],FPS=30,BIT=8e6;
export async function codec(){if(!window.VideoEncoder)return null;for(const c of CODEC)if((await VideoEncoder.isConfigSupported({codec:c,width:1920,height:1080,bitrate:BIT,framerate:FPS}).catch(()=>null))?.supported)return c;return null}
/* a capo quando non ci sta */
function righe(g,t,l){const R=[];let r='';for(const p of t.split(' ')){const q=r?r+' '+p:p;if(r&&g.measureText(q).width>l){R.push(r);r=p}else r=q}if(r)R.push(r);return R}
const F='"Familjen Grotesk",system-ui,sans-serif';
/* scritte: [{t, data, nome, testo}] in ordine di tempo; ognuna sfuma nella successiva */
function sovrapponi(g,w,h,t,S,nota){const v=h>w,m=Math.round(w*(v?.055:.035)),u=v?w/390:h/620;let i=S.length-1;while(i>0&&S[i].t>t)i--;const e=S[i],p=S[i-1]||e,k=Math.min(1,Math.max(0,(t-e.t)/.45));
  const velo=(y0,y1,a,b)=>{const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,`rgba(20,26,30,${a})`);q.addColorStop(1,`rgba(20,26,30,${b})`);g.fillStyle=q;g.fillRect(0,Math.min(y0,y1),w,Math.abs(y1-y0))};velo(0,h*.2,.5,0);velo(h,h*.62,.72,0);
  g.fillStyle='#fff';g.textBaseline='alphabetic';const scrivi=(x,a,su)=>{g.globalAlpha=a;const D=v?44*u:56*u;g.font=`700 ${D}px ${F}`;if(su.data)g.fillText(x.data,m,m+D*.8+(v?h*.03:0));if(!su.testo)return;
    const T=v?17*u:21*u,N=v?28*u:34*u;g.font=`400 ${T}px ${F}`;const R=righe(g,x.testo,Math.min(w-2*m,T*36)),y=h-(v?h*.09:h*.1);R.forEach((r,j)=>g.fillText(r,m,y-(R.length-1-j)*T*1.35));g.font=`700 ${N}px ${F}`;g.fillText(x.nome,m,y-R.length*T*1.35-N*.12)};
  const cd=e.data!==p.data,ct=e.testo!==p.testo;scrivi(e,1,{data:!cd,testo:!ct});if(k<1){scrivi(p,1-k,{data:cd,testo:ct})}if(cd||ct)scrivi(e,k,{data:cd,testo:ct});
  g.globalAlpha=.75;g.font=`400 ${(v?12:13)*u}px ${F}`;g.fillText(nota,m,h-(v?h*.045:h*.04));g.globalAlpha=1}
/* disegna(t): l'immagine al secondo t, sulla tela della scena, già della misura giusta; nero(t): quanto sfuma alla fine */
export async function registra({w,h,codec:c,tela,durata,disegna,nero,scritte,nota,avanti,basta,ritmo=1}){const {Muxer,ArrayBufferTarget}=await import('../nuova/mp4-muxer.js'+new URL(import.meta.url).search);await Promise.all(['400','700'].map(p=>document.fonts.load(p+' 40px "Familjen Grotesk"'))).catch(()=>{});
  const q=Object.assign(document.createElement('canvas'),{width:w,height:h}),g=q.getContext('2d');let errore=null;const mux=new Muxer({target:new ArrayBufferTarget(),video:{codec:'avc',width:w,height:h,frameRate:FPS},fastStart:'in-memory'}),enc=new VideoEncoder({output:(k,m)=>mux.addVideoChunk(k,m),error:e=>{errore=e}});
  enc.configure({codec:c,width:w,height:h,bitrate:BIT,framerate:FPS,avc:{format:'avc'}});const N=Math.round(durata*FPS/ritmo),da=performance.now();
  try{for(let i=0;i<N&&!basta()&&!errore;i++){const t=i/FPS*ritmo;disegna(t);g.drawImage(tela,0,0,w,h);sovrapponi(g,w,h,t,scritte,nota);const b=nero(t);if(b>0){g.fillStyle=`rgba(27,35,39,${b})`;g.fillRect(0,0,w,h)}
      const f=new VideoFrame(q,{timestamp:Math.round(i*1e6/FPS),duration:Math.round(1e6/FPS)});enc.encode(f,{keyFrame:i%(FPS*2)===0});f.close();while(enc.encodeQueueSize>3&&!errore)await new Promise(r=>setTimeout(r,4));await new Promise(r=>requestAnimationFrame(()=>r()));
      if(i%10===9)avanti((i+1)/N,(performance.now()-da)/(i+1)*(N-i-1)/1000)}
    if(errore)throw errore;if(basta())return null;await enc.flush();mux.finalize();return new File([mux.target.buffer],'ex-convento-prima-e-dopo'+(h>w?'-verticale':'')+'.mp4',{type:'video/mp4'})}
  finally{if(enc.state!=='closed')enc.close()}}
