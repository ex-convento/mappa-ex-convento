/* ===== I posti preferiti di Totore (giro 106) =====
   Quando Totore si ferma in uno di questi posti si accuccia subito e fa le fusa. La prima volta compare un avviso e il posto
   si conta tra quelli trovati (salvati nel telefono, localStorage). Le misure vengono dalla mappa: quota del piano (y, m),
   e la zona: cerchio (x, z, r) o rettangolo (x0..x1, z0..z1); più zone in `zone`. indizio: come si legge finché non è trovato (scoperte.js). Va bene stare fino a 25 cm sopra o 15 sotto la quota. */
export const POSTI=[
  {id:'sedia',nome:'sulle sedie rosse del patio',y:.4,x:-2.4,z:-6.4,r:.75,indizio:'Quattro in fila, rosse, nel patio. Una basta.'},
  {id:'tavolo',nome:'sul tavolo nero della zona forni',y:.82,x:-2.3,z:-15.7,r:.5,indizio:'Nella zona forni, dove sta tutto ciò che si può far cadere.'},
  {id:'scaffale',nome:'in cima allo scaffale del Laboratorio',y:1.9,x:3.79,z:-2.24,r:.75,indizio:'Il Laboratorio visto dall\'alto. Molto dall\'alto.'},
  {id:'muretto',nome:'sul muretto dall\'altra parte del vicolo',y:.95,x0:3.6,x1:7.2,z0:-25,z1:-11,indizio:'Fuori, oltre il vicolo: da lì si controlla chi passa.'},
  {id:'tastiera',nome:'sulla tastiera dello Studio',y:.93,x:-7.6,z:-1.9,r:.32,indizio:'Nello Studio qualcuno sta cercando di lavorare al computer.'},
  {id:'frigo',nome:'in cima al frigo dello Studio',y:1.8,x:-8.86,z:-2.8,r:.42,indizio:'Freddo dentro, tiepido sopra. Nello Studio, prima bisogna salire lì accanto.'},
  {id:'tamburo',nome:'sulla gran cassa del Deposito',y:1.23,x:4,z:5.4,r:.36,indizio:'Nel Deposito c\'è un letto rotondo che fa bum.'},
  {id:'lettino',nome:'su un lettino del giardino',indizio:'In giardino, stesa al sole come i soci.',zone:[[-2.6,3.32],[-.9,3.48],[.75,3.64],[2.5,3.81]].map(([x,y])=>({y,x0:x-.5,x1:x+.5,z0:9.8,z1:10.8}))}];

/* le altre due scoperte: non sono posti, le segna il gioco (scoperte.js) */
export const BRAVATE=[
  {id:'gomitolo',nome:'il gomitolo perduto',indizio:'Nel Laboratorio qualcosa di rosso e morbido è rotolato dietro un secchio.'},
  {id:'aloe',nome:'il vaso dell\'aloe in mille pezzi',indizio:'Nel patio ci sono due piante grasse. Per ora.'}];

export function postoIn(x,y,z){return POSTI.find(q=>(q.zone||[q]).some(p=>y>p.y-.15&&y<p.y+.25&&
  (p.r?Math.hypot(x-p.x,z-p.z)<p.r:x>p.x0&&x<p.x1&&z>p.z0&&z<p.z1)))||null}

const CHIAVE='totore-posti';
export function trovati(){try{return JSON.parse(localStorage.getItem(CHIAVE))||[]}catch(e){return[]}}
export function segnaTrovato(id){const t=trovati();if(t.includes(id))return false;t.push(id);try{localStorage.setItem(CHIAVE,JSON.stringify(t))}catch(e){}return true}

/* ---------- le fusa: sintetizzate (nessun file audio, nessuna licenza). Rumore scuro filtrato, pulsato a 25 colpi al secondo
   come le fusa vere, con il respiro lento (più forte in uscita). Il suono parte solo dopo un tocco o un tasto (regola dei browser). */
export function creaFusa(){
  let ctx=null,scoppio=null,out=null,on=false,muto=false;
  try{muto=localStorage.getItem('totore-muto')==='1'}catch(e){}
  function prepara(){if(ctx)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    ctx=new AC();const sr=ctx.sampleRate,n=sr*2,buf=ctx.createBuffer(1,n,sr),d=buf.getChannelData(0);
    let b=0;for(let i=0;i<n;i++){b=(b+.02*(Math.random()*2-1))/1.02;d[i]=b*3.5}
    scoppio=ctx.createBuffer(1,sr*.06|0,sr);{const q=scoppio.getChannelData(0);for(let i=0;i<q.length;i++)q[i]=Math.random()*2-1}
    const src=ctx.createBufferSource();src.buffer=buf;src.loop=true;
    const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=90;
    const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=650;lp.Q.value=.9;
    /* colpi: onda a 25 Hz con armoniche in fase (picchi stretti); il guadagno va da 0 a 1 */
    const am=ctx.createGain();am.gain.value=.5;const colpi=ctx.createOscillator();colpi.frequency.value=25;
    colpi.setPeriodicWave(ctx.createPeriodicWave(new Float32Array([0,1,.7,.45,.25,.12]),new Float32Array(6)));
    const prof=ctx.createGain();prof.gain.value=.5;colpi.connect(prof).connect(am.gain);
    /* respiro: 0,4 al secondo */
    const resp=ctx.createGain();resp.gain.value=.65;const lfo=ctx.createOscillator();lfo.frequency.value=.4;
    const lfoG=ctx.createGain();lfoG.gain.value=.35;lfo.connect(lfoG).connect(resp.gain);
    out=ctx.createGain();out.gain.value=0;
    src.connect(hp).connect(lp).connect(am).connect(resp).connect(out).connect(ctx.destination);
    src.start();colpi.start();lfo.start()}
  /* il contesto, aperto da un gesto, resta acceso a volume zero: Safari sul telefono non lo riaccenderebbe fuori da un gesto */
  function fusa(si){si=si&&!muto;if(!ctx||si===on)return;on=si;const t=ctx.currentTime;
    if(ctx.state!=='running')ctx.resume();
    out.gain.cancelScheduledValues(t);out.gain.setValueAtTime(out.gain.value,t);out.gain.setTargetAtTime(si?.9:0,t,si?.5:.2)}
  /* ---------- un coccio che batte (giro 178): tre toni smorzati, più acuti se è piccolo, e un colpo secco di rumore ---------- */
  let ultimi=[];
  function colpo({forza,misura,lontano=1,rotto=false,sordo=false}){if(!ctx||muto||ctx.state!=='running')return;
    if(rotto){/* cocci: uno schianto e una manciata di pezzi che saltano */[0,.035,.08,.15,.24].forEach((r,i)=>setTimeout(()=>colpo({forza:3.2/(1+i*.5),misura:.12/(1+i*.7),lontano}),r*1000));return}
    const t=ctx.currentTime;ultimi=ultimi.filter(x=>x>t);if(ultimi.length>9)return;
    const vol=Math.min(1,forza/3)**1.3*.34/(1+lontano*lontano*.5);if(vol<.004)return;const f=(sordo?.22:1)*Math.max(480,Math.min(3400,210/misura))*(.9+Math.random()*.2),dur=.09+.12*Math.min(1,misura/.25);ultimi.push(t+dur*2);
    [[1,1,1],[2.32,.5,.6],[4.25,.28,.35]].forEach(([k,a,d])=>{const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f*k;g.gain.setValueAtTime(vol*a,t);g.gain.exponentialRampToValueAtTime(1e-4,t+dur*d*2);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+dur*d*2+.02)});
    const s=ctx.createBufferSource(),b=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=scoppio;b.type='bandpass';b.frequency.value=Math.min(5200,f*1.7);b.Q.value=.8;g.gain.setValueAtTime(vol*1.6,t);g.gain.exponentialRampToValueAtTime(1e-4,t+.045);s.connect(b).connect(g).connect(ctx.destination);s.start(t)}
  /* ---------- le note delle feste (giro 193): «punto» sale di tono con le rotture di fila, «scoperta» e «gioia» sono piccole melodie ---------- */
  const SCALA=[0,2,4,7,9];
  function note(che,k=1){if(!ctx||muto||ctx.state!=='running')return;const t0=ctx.currentTime+(che==='punto'?.05:.16);
    const L=che==='punto'?[SCALA[(k-1)%5]+12*Math.min(1,Math.floor((k-1)/5))+3]:che==='gioia'?[0,4,7,12,7,12,16,19]:[0,4,7,12],passo=che==='gioia'?.11:.085,vol=che==='punto'?.07:.13;
    L.forEach((n,i)=>{const t=t0+i*passo,dur=i===L.length-1&&che!=='punto'?.75:.22,g=ctx.createGain();g.gain.setValueAtTime(1e-4,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(1e-4,t+dur);g.connect(ctx.destination);
      [[1,'triangle'],[2.01,'sine']].forEach(([m,tipo])=>{const o=ctx.createOscillator();o.type=tipo;o.frequency.value=523.25*2**(n/12)*m;o.connect(g);o.start(t);o.stop(t+dur+.02)})})}
  return{note,colpo,sblocca(){prepara();if(ctx&&ctx.state!=='running')ctx.resume()},fusa,
    get muto(){return muto},set muto(v){muto=v;try{localStorage.setItem('totore-muto',v?'1':'0')}catch(e){}if(v)fusa(false)},
    get attive(){return on}}}
