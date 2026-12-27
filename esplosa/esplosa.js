/* ===== VISTA ESPLOSA (esplosa/, giro 191): una stanza senza muri, e i suoi oggetti che si allontanano l'uno dall'altro.
   Le stanze sono quelle della mappa (window.GIOCO, come il gioco e il «prima e dopo»); gli oggetti li riconosce storia/scena.js.
   Tutto dipende da QUANTO (0 al loro posto, 1 esploso): il movimento lo fa la scheda grafica. Toccando un oggetto si legge la scheda della sua zona (contenuti/<stanza>.json).
   Indirizzo: ?stanza=laboratorio ===== */
import * as T3 from 'three/webgpu';
import * as TSL from 'three/tsl';
const V=new URL(import.meta.url).searchParams.get('v')||'dev',Q=new URLSearchParams(location.search),$=id=>document.getElementById(id);
const {na,ar,VASTO,sorte,smonta,tuttoArrivato}=await import('../storia/scena.js?v='+V);
/* da: da che parte si guarda; quadro: riquadro delle ombre (RIQUADRI nel motore); terra: quota del pavimento, o funzione di x */
const STANZE={laboratorio:{da:[.62,.62,-.75],quadro:2},'zona-forni':{da:[-.45,.62,.9],quadro:1},patio:{da:[-.75,.7,-.6],quadro:1},deposito:{da:[.35,.65,-.9],quadro:2,terra:.6},studio:{da:[.6,.65,-.8],quadro:1},giardino:{da:[.55,.6,-.85],quadro:4,terra:x=>Math.max(1.8,2.62+.096*(x+5.5))}},ORDINE=Object.keys(STANZE);

/* ---------- movimento e scelta ---------- */
const QUANTO=TSL.uniform(0),SCELTO=TSL.uniform(new T3.Vector4(0,0,0,0)),VELO=TSL.uniform(0);
/* ognuno parte un po' dopo: prima ciò che sta in alto e fuori, per ultimi i mobili al centro (na.w, da 0 a 1) */
const RITARDO=.55,passo_=(k,w)=>{const x=Math.max(0,Math.min(1,k*(1+RITARDO)-w*RITARDO));return x*x*x*(x*(x*6-15)+10)};
const MUOVE=TSL.Fn(()=>{const x=TSL.saturate(QUANTO.mul(1+RITARDO).sub(na.w.mul(RITARDO))).toVar(),e=x.mul(x).mul(x).mul(x.mul(x.mul(6).sub(15)).add(10));
  return TSL.positionLocal.add(ar.xyz.mul(VASTO).mul(e))})();
/* con un oggetto scelto gli altri impallidiscono */
const altri=TSL.step(.0015,TSL.varying(na.xyz.sub(SCELTO.xyz).length())).mul(VELO).toVar();
function veste(m,id,gruppo){if(gruppo!=='dopo')return;m.positionNode=MUOVE;const c=TSL.vec4(m.colorNode||TSL.materialColor).toVar(),l=c.rgb.dot(TSL.vec3(.3,.59,.11));
  m.colorNode=TSL.vec4(TSL.mix(c.rgb,TSL.vec3(l.mul(.25).add(.42)),altri.mul(.8)),c.a)}

/* a terra restano le ombre calcolate con gli oggetti al loro posto: quando si alzano si passa alla luce della sala vuota (storia/luce/) */
const LUCI={'lab_luce_volume.webp':'lab_luce.webp','dep_luce_volume.webp':'dep_luce.webp','studio_luce_volume.webp':'studio_luce.webp','forni_luce_volume.webp':'forni_luce.webp'},
  luce=f=>LUCI[f]?{onda:TSL.smoothstep(.1,.7,QUANTO).oneMinus(),accesi:TSL.float(1),vuota:'../../storia/luce/'+LUCI[f]}:null;

/* ---------- dove va ogni oggetto ---------- */
/* tutti si allontanano dal centro della stanza, di più in alto; poi si spingono finché tra l'uno e l'altro c'è aria */
const DATI={};
function disponi(id,OG){const n=OG.length,X=new Float32Array(n),Y=new Float32Array(n),Z=new Float32Array(n),R=new Float32Array(n),I=[1e9,1e9,1e9,-1e9,-1e9,-1e9],T=STANZE[id].terra??0,terra=x=>typeof T==='function'?T(x):T,fuori=id==='giardino';
  OG.forEach(g=>{const b=g.b;g.c=[0,1,2].map(k=>(b[k]+b[k+3])/2);g.r=Math.min(1.15,Math.hypot(b[3]-b[0],b[4]-b[1],b[5]-b[2])/2);for(let k=0;k<3;k++){I[k]=Math.min(I[k],b[k]);I[k+3]=Math.max(I[k+3],b[k+3])}});
  const cx=(I[0]+I[3])/2,cz=(I[2]+I[5])/2,lx=I[3]-I[0],lz=I[5]-I[2],kx=fuori?1:1.12+.9/Math.max(1,lx/4),kz=fuori?1.25:1.12+.9/Math.max(1,lz/4);
  OG.forEach((g,i)=>{const [x,y,z]=g.c,h=y-terra(x);R[i]=g.r*.86+.05;X[i]=cx+(x-cx)*kx;Z[i]=cz+(z-cz)*kz;Y[i]=terra(x)+Math.max(h*2.3+.35*Math.min(1,h*3)+(sorte(x*2.1,z*3.3)-.35)*.9,0)});
  const S=[...X.keys()];for(let k=0;k<26;k++){S.sort((i,j)=>X[i]-X[j]);for(let p=0;p<n;p++){const i=S[p];for(let q=p+1;q<n;q++){const j=S[q],dx=X[j]-X[i],m=R[i]+R[j];if(dx>R[i]+1.05)break;if(dx>=m)continue;const dy=Y[j]-Y[i],dz=Z[j]-Z[i];if(Math.abs(dy)>=m||Math.abs(dz)>=m)continue;
        const l=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-3;if(l>=m)continue;const f=(m-l)/l*.52,wi=R[j]/m,wj=R[i]/m;X[i]-=dx*f*wi;Y[i]-=dy*f*wi;Z[i]-=dz*f*wi;X[j]+=dx*f*wj;Y[j]+=dy*f*wj;Z[j]+=dz*f*wj}}
    for(let i=0;i<n;i++)Y[i]=Math.max(Y[i],terra(OG[i].c[0])+(OG[i].b[4]-OG[i].b[1])/2)}
  const D={c:[cx,terra(cx),cz],prima:new T3.Box3(),dopo:new T3.Box3(),OG},v=new T3.Vector3(),alto=I[4]-I[1]||1;
  OG.forEach((g,i)=>{const e=[X[i]-g.c[0],Y[i]-g.c[1],Z[i]-g.c[2]].map(x=>Math.max(-15.9,Math.min(15.9,x)));g.sposta=e;g.aria=e.map(x=>x/VASTO).concat(0);
    g.t=Math.max(0,Math.min(1,.55*(1-(g.c[1]-I[1])/alto)+.25*Math.min(1,g.r/1.1)+.2*sorte(g.c[0],g.c[2])));
    D.prima.expandByPoint(v.fromArray(g.b)).expandByPoint(v.fromArray(g.b,3));D.dopo.expandByPoint(v.set(X[i]-g.r,Y[i],Z[i]-g.r)).expandByPoint(v.set(X[i]+g.r,Y[i]+g.r*.6,Z[i]+g.r));
    /* di che si tratta: il nome del modello, o la zona della maggior parte dei suoi pezzi */
    const z=new Map();g.pezzi.forEach(p=>{if(p.z)z.set(p.z,(z.get(p.z)||0)+1)});g.zona=[...z].sort((a,b)=>b[1]-a[1])[0]?.[0]||'';g.k=g.pezzi.find(p=>p.k)?.k;g.mod=g.pezzi.find(p=>p.mod)?.mod});DATI[id]=D}
const MODELLI={aloe:'Aloe',cactus2:'Cactus',yucca:'Yucca',scala:'Scala a pioli',scopa2:'Scopa',paletta2:'Paletta',secchio:'Secchio',seduta:'Seduta della panca',pallet2:'Bancale',vasca:'Vasca',planter_pot_clay:'Vaso di terracotta',sgabello_alto_verde:'Sgabello alto',weed_plant_02:'Erba',cespuglio:'Cespuglio',faretti:'Faretti'};
function descrivi(id,g){const a=G.AMB[id],e=a.CT.elementi?.[g.k];if(e?.nome)return[e.nome,e.descrizione||''];const z=a.ZONES.find(z=>String(z.n)===g.zona);
  if(MODELLI[g.mod])return[MODELLI[g.mod],z?.name?'Zona: '+z.name+'.':''];if(z?.name)return[z.name,z.desc||''];return['Oggetto senza scheda','Per questo oggetto non c’è ancora una descrizione.']}

/* ---------- la scena ---------- */
let G,cam,ctl,cur=null,quanto=0,verso=0,scelto=null,velo=0,sporco=3,raggio0=8,raggio1=14,ultimo=0,mosse=0;
async function avvia(api){G=api;cam=api.cam;ctl=api.ctl;await tuttoArrivato(G.AT);window.ora?.(11);
  /* disponi() legge i pezzi, che servono ancora a smonta() per scrivere i vertici: si liberano dopo */
  smonta(G,{sale:new Set(ORDINE),veste,disponi(id,OG){const p=OG.map(g=>g.pezzi);disponi(id,OG);OG.forEach((g,i)=>{g.pezzi=p[i]})}});for(const d of Object.values(DATI))d.OG.forEach(g=>{delete g.pezzi});
  /* via cielo, terreno e muri in comune: della scena restano le luci e le stanze */
  for(const o of [...G.S.children])if(!o.isLight&&!o.isCamera&&!Object.values(G.AMB).some(a=>a.grp===o)){let l=false;o.traverse(q=>{if(q.isLight)l=true});if(l)o.traverse(q=>{if(q.isMesh)q.visible=false});else o.visible=false}G.S.background=new T3.Color(0xe7ebea);
  /* dei muri resta solo il pavimento */
  for(const id of ORDINE){const via=[],T=STANZE[id].terra;G.AMB[id].grp.traverse(o=>{if(!o.isMesh||o.userData.gruppo==='dopo')return;if(o.isInstancedMesh){if(!o.geometry.attributes.nasce)via.push(o);return}o.geometry.computeBoundingBox();const b=o.geometry.boundingBox,m=b.max,n=b.min;if(m.y-n.y>.75||m.y>.75||(m.x-n.x)*(m.z-n.z)<6||o.name?.startsWith('anteP5'))via.push(o)});via.forEach(o=>o.removeFromParent())}
  /* un piano chiaro sotto tutto, che prende le ombre: la stanza non galleggia nel vuoto */
  for(const id of ORDINE){const D=DATI[id];if(!D)continue;const s=D.dopo.getSize(new T3.Vector3()),r=Math.max(s.x,s.z)*.75,g=new T3.CircleGeometry(r,72).rotateX(-Math.PI/2),T=STANZE[id].terra;if(typeof T==='function'){const q=g.attributes.position;for(let i=0;i<q.count;i++)q.setY(i,T(q.getX(i)+D.c[0])-D.c[1])}
    const m=new T3.MeshStandardNodeMaterial({color:0xe7ebea,roughness:1}),d=TSL.positionLocal.xz.length().div(r);m.colorNode=TSL.vec3(.80,.83,.82);m.opacityNode=TSL.smoothstep(1,.45,d);m.transparent=true;let ln=null;G.AMB[id].grp.traverse(o=>{ln??=o.material?.lightsNode});if(ln)m.lightsNode=ln;
    const o=new T3.Mesh(g,m);o.position.set(D.c[0],D.c[1]-(id==='giardino'?0:.035),D.c[2]);o.receiveShadow=true;o.renderOrder=-1;G.AMB[id].grp.add(o)}}
const v1=new T3.Vector3(),v2=new T3.Vector3();
/* distanza e punto guardato perché gli oggetti stiano nella parte libera dello schermo: si provano le distanze proiettando i riquadri */
function misura(id,d){const D=DATI[id],g=G.AMB[id].grp,a=innerWidth/innerHeight,f=Math.tan(cam.fov*Math.PI/360),q=new T3.Matrix4().lookAt(d,new T3.Vector3(),new T3.Vector3(0,1,0)),x=new T3.Vector3(),y=new T3.Vector3(),z=new T3.Vector3();q.extractBasis(x,y,z);
  const basso=a<1?.27:.24,alto=a<1?.13:.12,vuoto=innerHeight<480?[.06,.2]:[alto,basso];
  return[0,1].map(k=>{const c=g.localToWorld(new T3.Vector3(D.c[0],D.c[1],D.c[2])),P=D.OG.filter(o=>o.r>.04&&(o.zona||o.mod||o.c[1]-D.c[1]<2.4))/* non i faretti e i cavi sul soffitto */.map(o=>[g.localToWorld(new T3.Vector3(...o.c.map((v,i)=>v+o.sposta[i]*k))).sub(c),o.r*.7]).map(([p,r])=>[p.dot(x),p.dot(y),p.dot(z),r]);
    /* centro e distanza, a turno */
    let s=0,h=0,l=20;const pct=(v,t)=>v.sort((a,b)=>a-b)[Math.round(t*(v.length-1))];for(let i=0;i<14;i++){const X0=[],X1=[],Y0=[],Y1=[];for(const [u,v,w,r] of P){const e=Math.max(.5,l-w);X0.push((u-s-r)/e);X1.push((u-s+r)/e);Y0.push((v-h-r)/e);Y1.push((v-h+r)/e)}
      const a0=pct(X0,.012),a1=pct(X1,.988),b0=pct(Y0,.012),b1=pct(Y1,.988),W=(a1-a0)/(2*f*a*.96),H=(b1-b0)/(2*f*(1-vuoto[0]-vuoto[1]));s+=(a0+a1)/2*l;h+=((b0+b1)/2-f*(vuoto[1]-vuoto[0]))*l;l=Math.max(2.5,Math.min(70,l*Math.max(W,H)))}
    return{l,c:c.addScaledVector(x,s).addScaledVector(y,h)}})}
function stanza(id,subito){cur=id;G.AMB[id]||(cur=id=ORDINE[0]);scegli(null);Object.values(G.AMB).forEach(a=>{a.grp.visible=a.id===id});window.GIOCO.riquadro=STANZE[id].quadro;quanto=QUANTO.value=0;verso=0;
  const D=DATI[id],g=G.AMB[id].grp,s=D.prima.getSize(new T3.Vector3()),stretto=innerWidth<innerHeight,q=new T3.Vector3(...STANZE[id].da);
  /* con il telefono in verticale si guarda lungo la stanza, dall'alto */
  if(stretto)q.set(s.x>s.z?Math.sign(q.x):.28,.95,s.x>s.z?.28:Math.sign(q.z));const d=q.normalize().transformDirection(g.matrixWorld);FUOCO=misura(id,d);[raggio0,raggio1]=FUOCO.map(m=>m.l);
  ctl.target.copy(FUOCO[0].c);cam.position.copy(ctl.target).addScaledVector(d,raggio0);cam.up.set(0,1,0);ctl.update();
  $('nome').textContent=G.AMB[id].CT.stanza?.nome||id;$('conto').textContent='circa '+Math.round(D.OG.length/10)*10+' pezzi';[...$('stanze').children].forEach(b=>b.dataset.id===id?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));$('stanze').querySelector('[aria-current]')?.scrollIntoView({inline:'center',block:'nearest'});
  history.replaceState(null,'','?stanza='+id+(Q.get('gl')?'&gl='+Q.get('gl'):''));sporco=6;if(!subito)setTimeout(()=>{if(cur===id)apri(1)},700)}
function apri(k){verso=k;bottone()}
function bottone(){$('esplodi').textContent=verso>.5?'Ricomponi':'Esplodi'}
let FUOCO=null;
function cambia(k){/* la distanza segue l'apertura, ma lo zoom fatto con le dita resta */
  const l=q=>raggio0+(raggio1-raggio0)*q,f=l(k)/l(quanto),dp=v1.copy(FUOCO[1].c).sub(FUOCO[0].c).multiplyScalar(k-quanto);if(!scelto){cam.position.sub(ctl.target).multiplyScalar(f).add(ctl.target);cam.position.add(dp);ctl.target.add(dp)}quanto=k;QUANTO.value=k;if(document.activeElement!==$('quanto')||!trascina)$('quanto').value=k*100;sporco=4}
let trascina=false,vola=null;
function scegli(g){scelto=g;$('scheda').hidden=!g;if(!g){vola=null;sporco=4;return}SCELTO.value.set(...g.c,1);const [n,t]=descrivi(cur,g);$('scheda').children[0].textContent=n;$('scheda').children[1].textContent=t;$('scheda').children[1].hidden=!t;sporco=4;
  const p=G.AMB[cur].grp.localToWorld(posto(g,new T3.Vector3())),d=Math.max(2.4,g.r*5.5),q=cam.position.clone().sub(ctl.target).normalize();vola={t:0,a:ctl.target.clone(),b:p,c:cam.position.clone(),d:p.clone().addScaledVector(q,Math.min(d,cam.position.distanceTo(ctl.target)))}}
const posto=(g,v)=>{const k=passo_(quanto,g.t);return v.set(g.c[0]+g.sposta[0]*k,g.c[1]+g.sposta[1]*k,g.c[2]+g.sposta[2]*k)};
/* che cosa si è toccato: il raggio contro il riquadro di ogni oggetto, dov'è adesso; tra due colpiti quasi alla stessa distanza vince il più piccolo */
const rc=new T3.Raycaster(),inv=new T3.Matrix4(),ray=new T3.Ray(),bx=new T3.Box3();
function tocca(x,y){rc.setFromCamera(new T3.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),cam);inv.copy(G.AMB[cur].grp.matrixWorld).invert();ray.copy(rc.ray).applyMatrix4(inv);let m=null,md=1e9;
  for(const g of DATI[cur].OG){const b=g.b,m3=[0,1,2].map(k=>b[k+3]-b[k]).sort((a,b)=>a-b);if(m3[2]>1.2&&m3[1]<.06)continue;/* cavi e binari: si tocca ciò che c'è dietro */const p=posto(g,v1),h=[0,1,2].map(k=>Math.max((b[k+3]-b[k])/2,.02));bx.min.set(p.x-h[0],p.y-h[1],p.z-h[2]);bx.max.set(p.x+h[0],p.y+h[1],p.z+h[2]);if(!ray.intersectBox(bx,v2))continue;const d=v2.distanceTo(ray.origin)+g.r*.35;if(d<md){md=d;m=g}}return m}
function passo(t){if(!window.pronto||!cur)return false;const dt=Math.min(.05,(t-ultimo)/1000);ultimo=t;ctl.enabled=true;ctl.minDistance=.8;ctl.maxDistance=60;ctl.maxPolarAngle=Math.PI*.56;ctl.enableZoom=true;ctl.rotateSpeed=.8;ctl.screenSpacePanning=true;
  if(!trascina&&Math.abs(verso-quanto)>1e-4){const d=verso-quanto;cambia(Math.abs(d)<dt/2.6?verso:quanto+Math.sign(d)*dt/2.6);G.ombre()}
  if(vola){vola.t=Math.min(1,vola.t+dt/.8);const k=vola.t,e=k*k*(3-2*k);ctl.target.lerpVectors(vola.a,vola.b,e);cam.position.lerpVectors(vola.c,vola.d,e);if(k>=1)vola=null;sporco=4}
  const w=scelto?1:0;if(velo!==w){velo=Math.abs(w-velo)<dt/.3?w:velo+Math.sign(w-velo)*dt/.3;VELO.value=velo;sporco=4}
  if(ctl.update())sporco=4;if(sporco<=0)return false;if(sporco===6)G.ombre();sporco--}

window.GIOCO={storia:true,luce,riquadro:2,avvia,passo,fov:()=>38};
window.esplosa={stanza,apri,metti(k){verso=k;cambia(k);G.ombre();sporco=6},tocca,scegli,get quanto(){return quanto},DATI,STANZE,sveglia(){sporco=6}};
$('esplodi').onclick=()=>{scegli(null);apri(verso>.5?0:1)};
$('quanto').addEventListener('input',e=>{trascina=true;verso=e.target.value/100;cambia(verso);G.ombre();bottone()});['change','pointerup','blur'].forEach(k=>$('quanto').addEventListener(k,()=>{trascina=false}));
$('chiudi').onclick=()=>scegli(null);addEventListener('keydown',e=>{if(e.key==='Escape')scegli(null)});addEventListener('resize',()=>{sporco=6});
{const cv=$('c');let giu=null,dita=0;cv.addEventListener('pointerdown',e=>{dita++;giu=dita===1?[e.clientX,e.clientY,performance.now()]:null;vola=null;sporco=4});cv.addEventListener('pointercancel',()=>{dita=Math.max(0,dita-1);giu=null});
  cv.addEventListener('pointerup',e=>{dita=Math.max(0,dita-1);if(giu&&Math.hypot(e.clientX-giu[0],e.clientY-giu[1])<9&&performance.now()-giu[2]<500)scegli(tocca(e.clientX,e.clientY));giu=null})}
await import('../nuova/motore.js?v='+V);
const attesa=setInterval(()=>{if(!window.pronto)return;clearInterval(attesa);
  $('stanze').append(...ORDINE.filter(id=>DATI[id]).map(id=>{const b=document.createElement('button');b.type='button';b.dataset.id=id;b.textContent=G.AMB[id].CT.stanza?.nome||id;b.onclick=()=>stanza(id);return b}));
  stanza(STANZE[Q.get('stanza')]?Q.get('stanza'):'laboratorio',!!window.__prova);setTimeout(()=>$('invito').classList.add('via'),150)},200);
