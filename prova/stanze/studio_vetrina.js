/* La vetrina ovale delle ceramiche dello Studio (giro 156): 1,0 × 0,44 m, alta 1,88. I pezzi sono quelli delle foto di Francesco (24/12/2026), scelti e posati uno a uno;
   misure stimate a occhio. Non riportati: la scritta sul vetro e i prezzi sui cartellini.
   - vaso(): un pezzo tornito con lo spessore vero, il labbro, l'orlo ondulato o il beccuccio, il piede senza smalto e l'interno più scuro.
   I pezzi si fanno con gli attrezzi di studio_smalto.js (tornio, decorazioni, materiali, riflessi).
   Il fondo è a specchio: i pezzi del ripiano basso hanno una copia capovolta dentro la base, vista attraverso una lastra scura.
   Assi di un ripiano: u da sinistra a destra per chi guarda dalla stanza (z della stanza), d verso chi guarda (−x della stanza). */
export default function vetrina(M,A,{gruppo,so,NEROF,NERO,CROMO,BIANCO}){
const {THREE}=M,PI=Math.PI,VX=2.35,VZ=-.885,LZ=.28,RR=.22,PIANI=[.175,.50,.80,1.12,1.45],
  {Q,V,N,U,TI,DA,I,PO,posto,uvDi,sm1,B1,B2,B3,CO,CO2,TE,NE,RO,IN,IB,D,vaso,geo,tubo,manico,punta,pumo,PR,v,SMER,mix,r8,col}=A;

/* ---------- i pezzi, ripiano per ripiano: [u, d, raggio d'ingombro, cosa, giro] ---------- */
const nero=(R,H,a,k='fili',de=NE)=>()=>{const r=v('tazza',R,H,{f:k==='tinta'?NE:D(k),dentro:de,sp:.004});manico(r,H,a,.82,.25,R*.75,.0055,NE)};
const RIPIANI=[
 [ /* 1, sul fondo a specchio: i colorati grandi */
  [-.385,.03,.05,()=>{v('bott',.05,.2,{f:RO,dentro:NE,n:15});}],
  [-.29,-.09,.05,()=>v('labbro',.047,.15,{f:D('rosso'),dentro:IN})],[-.225,.1,.1,()=>{vaso({p:PR.piatto,R:.105,H:.028,f:D('schizzi'),tutto:'pschizzi',alto:'pschizzi',dentro:D('pschizzi'),onda:[9,.006,.004,.2],n:6});PO.y+=.014;v('chiusa',.083,.085,{f:D('blu'),dentro:IN,sp:.007,seg:32})}],
  [-.105,-.01,.05,()=>v('bott',.052,.2,{f:D('ocra'),n:15,seg:28})],[-.16,-.13,.045,()=>v('labbro',.044,.14,{f:D('macchie'),dentro:IN})],[-.02,-.11,.05,()=>v('panciuto',.05,.13,{f:NE})],
  [-.02,.12,.045,nero(.038,.095,-.1,'fili',IN)],[.075,.075,.045,nero(.038,.1,.2,'fili2',IN)],[.165,.02,.06,()=>{const r=v('chiusa',.055,.1,{f:NE,dentro:IN});manico(r,.1,.25,.8,.28,.034,.0075,IN)}],[.085,-.1,.05,()=>{const r=v('coppa',.045,.085,{f:RO,dentro:IN});manico(r,.085,.2,.85,.3,.03,.0065,RO)}],
  [.205,-.13,.05,()=>v('calice',.047,.165,{f:D('strisce'),dentro:sm1('spicchi',0xffffff,0x2a1a14),n:15})],[.27,.09,.05,()=>{const r=v('bott',.052,.15,{f:D('verde'),dentro:IN,n:15,seg:28});manico(r,.15,1.1,.74,.32,.02,.0065,sm1('tinta',0x24506a))}],
  [.385,.03,.065,()=>v('chiusa',.063,.062,{f:D('graffi'),dentro:IB,alto:'psole',sp:.006,seg:32})],[.33,-.1,.05,()=>v('cilindro',.047,.17,{f:D('meta'),dentro:NE})]],
 [ /* 2: tazze nere coi fili, rossi, piatti schizzati, orecchini */
  [-.395,-.02,.05,()=>{v('coppa',.048,.06,{f:TE});PO.y+=.045;v('chiusa',.047,.062,{f:D('macchie'),dentro:IN})}],[-.29,-.1,.065,()=>v('ciotola',.066,.075,{f:D('spicchi'),dentro:D('spicchi'),onda:SMER(9,.007,.007)})],[-.3,.02,.042,()=>v('bott2',.04,.165,{f:RO,dentro:NE,n:15})],
  [-.375,.1,.045,()=>v('collo',.044,.115,{f:D('rosa'),dentro:IN})],[-.225,.12,.08,()=>{v('coppa',.082,.06,{f:TE,dentro:TE,sp:.007,becco:.4,seg:30});PO.y+=.012;PO.ry=.5;v('tazza',.028,.085,{f:D('verde',{c:0xb08a6a}),dentro:NE,becco:1.9})}],
  [-.19,.0,.045,()=>v('panciuto',.044,.1,{f:sm1('grezzo',0x7a4a30,0x8a5638),dentro:NE})],[-.13,-.12,.06,()=>v('panciuto',.06,.13,{f:TE})],
  [-.105,.07,.045,nero(.039,.112,-.6)],[-.005,.05,.045,nero(.04,.112,-.5,'fili2')],[.09,.035,.045,nero(.039,.11,.0,'tinta')],[.17,.075,.035,nero(.027,.066,.1)],[.18,.0,.035,nero(.027,.068,.3,'fili2')],
  [.03,-.09,.06,()=>v('coppa',.06,.095,{f:D('rosso',{c:0xffd0d0}),dentro:sm1('marmo',0xf08a8a,0xb03038)})],[.135,-.09,.055,()=>{v('piatto',.052,.012,{f:D('marmo'),dentro:D('marmo'),n:5});PO.y+=.008;const r=v('coppa',.04,.062,{f:D('marmo'),dentro:IB});manico(r,.062,.1,.82,.35,.024,.005,sm1('tinta',0xc2444c))}],
  [.225,-.13,.045,()=>pumo(.1,D('rosso'))],[.415,-.085,.045,()=>{const r=v('coppa',.043,.055,{f:sm1('grezzo',0xcdbfae,0xb09a86),dentro:IN,mano:.03});punta(.055,.03,.01,.02,.011,.009,.5,0,sm1('tinta',0xa8322f))}],
  [.335,-.045,.095,()=>{vaso({p:PR.piatto,R:.098,H:.018,f:D('schizzi'),tutto:'pschizzi',alto:'pschizzi',dentro:D('pschizzi'),n:5,seg:36});[0,1,2].forEach(i=>{PO.y+=i?.0085:.007;vaso({p:PR.piatto,R:.076-i*.0015,H:.02,f:sm1('tinta',[0x2d4a34,0x232a4c,0x17394c][i]),dentro:D('pblu'),alto:'pblu',n:5,seg:34})})}],
  [.31,.105,.065,()=>v('ciotola',.066,.05,{f:B1,dentro:IB,alto:'plinee',seg:34})],
  [.02,.158,0,()=>{const pz=(u,d,r,uv,s=D(uv))=>geo(new THREE.CylinderGeometry(r,r,.004,18).translate(u,.002,d),s,{uv}),qd=(u,d,w,h,ry,uv)=>geo(new THREE.BoxGeometry(w,.004,h).rotateY(ry).translate(u,.002,d),D(uv),{uv});
    pz(-.115,.012,.026,'orec3');pz(-.062,.012,.026,'orec3');punta(-.115,.008,.012,.014,.005,.01,0,.6,sm1('bianco',0xf0ece2));punta(-.112,.011,.014,.005,.003,.006,0,.2,sm1('tinta',0xb02a2a));punta(-.062,.008,.012,.015,.004,.008,0,.3,sm1('tinta',0xe6df9a));
    pz(.02,-.006,.024,'ventaglio');pz(.018,-.056,.0125,'orec1');pz(.045,-.054,.0125,'orec1');qd(-.028,-.048,.011,.03,.1,'orec2');qd(-.013,-.046,.011,.03,.1,'orec2');pz(.09,-.02,.011,'orec3',sm1('tinta',0xe8d41e));pz(.115,-.018,.011,'orec3',sm1('tinta',0xe8d41e));
    tubo([[-.09,.003,-.02],[-.05,.004,-.035],[-.02,.003,-.012],[-.05,.005,-.002],[-.075,.003,-.018],[-.04,.004,-.028]],.0014,sm1('tinta',0xd8cc3c),{seg:30,lati:5})}]],
 [ /* 3: bianchi e terrecotte */
  [-.405,-.01,.05,()=>v('brocca',.048,.13,{f:B2,becco:2.6})],[-.3,.075,.09,()=>[0,1,2].forEach(i=>{v('ciotola',.092-i*.013,.07-i*.004,{f:i%2?B2:B1,dentro:i%2?B2:B1,onda:SMER(12-i,.006,.006),seg:36,n:9});PO.y+=.03;PO.ry+=.4})],[-.315,-.11,.05,()=>v('panciuto',.05,.11,{f:B1})],
  [-.145,.135,.055,()=>v('anelli',.053,.12,{f:B1,sp:.006,seg:30,n:16})],[-.13,.03,.055,()=>v('labbro',.055,.145,{f:B2,sp:.006,seg:30})],[-.2,-.05,.055,()=>v('tonda',.055,.07,{f:B3,becco:1.2})],[-.19,-.14,.055,()=>v('ciotola',.058,.08,{f:B2})],
  [-.04,-.06,.05,()=>v('calice',.05,.095,{f:B1,onda:SMER(8,.004,.004)})],[-.045,.03,.045,()=>v('tonda',.046,.085,{f:B1})],[-.035,.14,.05,()=>{const r=v('cupola',.049,.115,{f:B1,chiuso:true,n:18,seg:30,storto:0,mano:0}),q=[];for(let i=0;i<=100;i++){const h=.05+.86*i/100;q.push([Math.cos(i*.5)*(r(h)-.0004),h*.115,Math.sin(i*.5)*(r(h)-.0004)])}tubo(q,.0017,B1,{seg:130,lati:3})}],
  [.055,.08,.045,()=>v('panciuto',.045,.105,{f:B1,p:[[.6,0],[.64,.04],[.5,.12],[.86,.3],[.9,.48],[.7,.68],[.62,.78],[.9,.94],[1,1]]})],[.05,-.04,.05,()=>v('anelli',.05,.11,{f:B2})],[.04,-.14,.055,()=>v('labbro',.056,.1,{f:B1})],[.155,-.14,.065,()=>v('ciotola',.066,.1,{f:B2,dentro:B1})],[.145,-.05,.04,()=>v('brocca',.042,.105,{f:B1,becco:.3,onda:[7,.003,.003]})],
  [.155,.04,.06,()=>v('panciuto',.062,.12,{f:CO,dentro:CO2,seg:30})],[.165,.145,.045,()=>v('cupola',.044,.066,{f:D('fiori'),chiuso:true,p:[[.96,0],[1,.08],[.98,.4],[.78,.75],[.4,.95],[0,1]]})],
  [.265,.1,.055,()=>v('rigato',.054,.125,{f:B1,n:24,seg:30,sp:.005})],[.265,-.07,.065,()=>v('doppio',.066,.12,{f:CO,dentro:CO2,seg:30,n:14})],[.375,.03,.085,()=>{v('piatto',.088,.032,{f:B1,dentro:B1,seg:34,n:7});PO.y+=.012;v('ciotola',.064,.052,{f:CO,dentro:CO,onda:SMER(10,.006,.005),seg:34})}],[.38,-.1,.045,()=>v('brocca',.043,.115,{f:B3,becco:1})]],
 [ /* 4: brocche, pila smerlata, fisarmonica, pumo */
  [-.4,.0,.052,()=>v('chiusa',.053,.09,{f:B1,p:[[.66,0],[.7,.05],[.98,.3],[1,.55],[.92,.8],[.86,1]]})],[-.33,.1,.08,()=>v('piede',.084,.07,{f:B1,seg:34,n:12})],[-.315,-.08,.065,()=>v('coppa',.066,.09,{f:B2})],[-.225,.0,.055,()=>v('coppa',.056,.09,{f:B1})],[-.2,-.13,.045,()=>v('brocca',.046,.12,{f:B1,onda:[8,.004,.005]})],
  [-.14,.09,.1,()=>{v('piatto',.108,.028,{f:B1,dentro:B1,seg:36,n:7});PO.y+=.008;v('fisa',.074,.125,{f:CO,dentro:CO2,seg:34,n:18,sp:.006})}],[-.1,-.05,.045,()=>v('collo',.047,.135,{f:B1,n:14})],[-.09,-.15,.04,()=>v('collo',.042,.145,{f:B2,n:14})],
  [.03,.165,.035,()=>pumo(.09,CO2)],[.0,-.0,.045,()=>v('brocca',.045,.115,{f:B2,becco:2.2,onda:[6,.003,.003]})],[.01,-.12,.05,()=>v('brocca',.05,.13,{f:B1,becco:.8})],[.095,.085,.05,()=>v('labbro',.052,.118,{f:B2,seg:34,sp:.006,onda:[14,.0025,.004,.85]})],
  [.125,-.12,.05,()=>v('brocca',.05,.135,{f:B1,becco:2.4})],[.195,-.02,.08,()=>[0,1,2,3].forEach(i=>{v('ciotola',.08-(i%2)*.004,.046,{f:i%2?B3:B2,dentro:B1,onda:SMER(12-i,.007,.007),seg:34,n:7,mano:.02});PO.y+=.021;PO.ry+=.5})],
  [.215,.135,.07,()=>{v('ciotola',.074,.048,{f:B1,dentro:B1,onda:SMER(9,.007,.007),seg:34});PO.y+=.01;v('coppa',.027,.058,{f:D('bruno'),dentro:NE,p:[[.8,0],[.82,.04],[.9,.5],[1,1]]})}],[.33,.08,.07,()=>v('tonda',.072,.088,{f:B1,seg:34,p:[[.6,0],[.62,.06],[.86,.3],[1,.55],[1,.8],[.97,1]]})],[.29,-.13,.05,()=>v('brocca',.05,.13,{f:B1,becco:.5})],[.4,-.05,.055,()=>v('panciuto',.055,.125,{f:B1})]],
 [ /* 5, in alto: campana, terrecotte spezzate, schizzati */
  [-.41,.0,.045,()=>v('tromba',.045,.148,{f:B1,n:18})],[-.375,.09,.035,()=>v('coppa',.033,.066,{f:B2,onda:[6,.004,.004,.6]})],[-.3,.05,.05,()=>{v('campana',.047,.135,{f:B1,chiuso:true,n:16,seg:30});geo(new THREE.TorusGeometry(.008,.0032,7,14).translate(0,.131,0),B1)}],[-.31,-.1,.05,()=>v('panciuto',.05,.1,{f:B2})],
  [-.215,.11,.045,()=>v('coppa',.04,.045,{f:CO2,dentro:CO2,onda:[3,.009,.007,.2],mano:.06,sp:.006})],[-.215,.0,.05,()=>v('ciotola',.05,.065,{f:CO,dentro:CO2,onda:[5,.009,.012,.2],mano:.06,sp:.007})],
  [-.1,-.03,.075,()=>{v('basso',.076,.088,{f:B1,seg:34});PO.y+=.08;PO.u+=.012;v('ciotola',.05,.062,{f:CO,dentro:CO2,onda:[3,.012,.016,.2],mano:.07,sp:.007})}],[-.12,.12,.045,()=>pumo(.092,D('schizzi'))],[-.01,.14,.045,()=>v('cilindro',.04,.08,{f:D('schizzi'),dentro:IB,quadro:true,seg:32,storto:0,mano:.004})],
  [.075,.03,.06,()=>v('cilindro',.058,.122,{f:B2,seg:34,sp:.006})],[.045,-.13,.05,()=>v('collo',.045,.12,{f:B1})],[.21,-.03,.075,()=>v('basso',.074,.1,{f:B1,seg:34})],[.19,.115,.035,()=>v('coppa',.031,.078,{f:D('bruno'),dentro:IN,p:[[.78,0],[.8,.03],[.88,.5],[1,1]]})],[.16,-.14,.045,()=>v('panciuto',.044,.11,{f:B3})],
  [.3,.06,.05,()=>v('imbuto',.05,.135,{f:B1,n:18,seg:30})],[.3,-.12,.055,()=>v('coppa',.055,.08,{f:B2,onda:[9,.004,.004]})],[.395,.055,.052,()=>v('coppa',.052,.072,{f:CO,dentro:CO2,seg:30})],[.4,-.06,.05,()=>v('brocca',.05,.11,{f:B1,becco:.2})]]];

/* i pezzi non si toccano: si scostano un poco finché ci stanno tutti dentro l'ovale */
RIPIANI.forEach((L,l)=>{for(let k=0;k<60;k++){L.forEach((a,i)=>L.slice(i+1).forEach(b=>{if(!a[2]||!b[2])return;const du=b[0]-a[0],dd=b[1]-a[1],q=Math.hypot(du,dd)||1e-4,m=a[2]+b[2]+.002-q;if(m>0){const s=m/q*.25;a[0]-=du*s;a[1]-=dd*s;b[0]+=du*s;b[1]+=dd*s}}));
    L.forEach(a=>{if(!a[2])return;const c=Math.max(-LZ,Math.min(LZ,a[0])),q=Math.hypot(a[0]-c,a[1]),lim=RR-.014-a[2];if(q>lim){a[0]=c+(a[0]-c)*lim/q;a[1]*=lim/q}})}
  const y=PIANI[l]+(l?.0045:.001),i0=V.length/3,t0=I.length;L.forEach(([u,d,,f],i)=>{posto({u,d,y,l:d<-.06?.86:d<.04?.94:1});if(L[i][2])PO.ry=(Q()-.5)*.3;f()});
  /* lo specchio del fondo: stessi pezzi capovolti, più scuri */
  if(!l){const i1=V.length/3,k=i1-i0;for(let i=i0;i<i1;i++){V.push(V[i*3],2*.174-V[i*3+1],V[i*3+2]);N.push(N[i*3],-N[i*3+1],N[i*3+2]);U.push(U[i*2],U[i*2+1]);TI.push(TI[i*4],TI[i*4+1],TI[i*4+2],TI[i*4+3]*.8);DA.push(DA[i*4],DA[i*4+1]*.4,DA[i*4+2],0)}const t1=I.length;for(let i=t0;i<t1;i+=3)I.push(I[i]+k,I[i+2]+k,I[i+1]+k)}});

/* ---------- ripiani, bordi, giunti, nastro, cartellini ---------- */
const ova=(r,n=14)=>{const L=[];[[1,0],[-1,PI]].forEach(([k,a0])=>{for(let i=0;i<=n;i++){const a=a0+PI*i/n;L.push([Math.cos(a)*r,k*LZ+Math.sin(a)*r])}});return L},lungo=(L)=>{const c=[...L,L[0]],s=[0];for(let i=1;i<c.length;i++)s.push(s[i-1]+Math.hypot(c[i][0]-c[i-1][0],c[i][1]-c[i-1][1]));return[c,s]};
/* nastro verticale lungo l'ovale da s0 a s1 (metri), tra y0 e y1 */
const VERDE=sm1('tinta',0x4f8f7b,0x4f8f7b,{ru:.12,ri:1}),fascia=(r,y0,y1,s,{da=0,a=9,om=1,sbieco=0}={})=>{const [c,L]=lungo(ova(r)),k0=V.length/3;let n=0;const met=(x,z,nx,nz,e)=>{col.set(s.c);[[y0,0],[y1,1]].forEach(([y,t])=>{V.push(VX+x,y+e*sbieco,VZ+z);N.push(nx,0,nz);U.push(...uvDi('tinta',.2,.5+t*.02));TI.push(r8(Math.sqrt(col.r)),r8(Math.sqrt(col.g)),r8(Math.sqrt(col.b)),r8(om));DA.push(r8(s.ru),r8(s.ri),0,0)});n++};
    for(let i=0;i<c.length;i++){const f=(q)=>{const t=(q-L[i-1])/(L[i]-L[i-1]),x=mix(c[i-1][0],c[i][0],t),z=mix(c[i-1][1],c[i][1],t),zc=Math.max(-LZ,Math.min(LZ,z)),m=Math.hypot(x,z-zc);met(x,z,x/m,(z-zc)/m,q-da)};if(i&&da>L[i-1]&&da<L[i])f(da);if(L[i]>=da&&L[i]<=a){const [x,z]=c[i],zc=Math.max(-LZ,Math.min(LZ,z)),m=Math.hypot(x,z-zc);met(x,z,x/m,(z-zc)/m,L[i]-da)}if(i&&a>L[i-1]&&a<L[i])f(a)}
    for(let i=0;i<n-1;i++){const q=k0+i*2;I.push(q,q+1,q+2,q+2,q+1,q+3,q,q+2,q+1,q+2,q+3,q+1)}};
PIANI.slice(1).forEach(y=>{fascia(RR-.012,y-.004,y+.004,VERDE);fascia(RR-.0118,y+.0028,y+.0042,sm1('tinta',0xb9dccb,0,{ru:.1}))});
/* giunti dei vetri: uno spigolo verde e una riga chiara */
const giro1=lungo(ova(RR))[1].at(-1),mezzo=PI*RR;[[0,1],[mezzo/2,0],[mezzo,1],[mezzo+2*LZ,1],[mezzo*1.5+2*LZ,0],[2*mezzo+2*LZ-.001,1]].forEach(([s,w])=>{const a=Math.max(0,s-.0018);fascia(RR+.0006,.172,1.82,sm1('tinta',w?0x9fbfb2:0x5d8f80,0,{ru:.1}),{da:a,a:a+.0035})});
/* il nastro di carta che tiene i vetri (foto) */
const NASTRO=sm1('grezzo',0xd8cba6,0,{ru:.85,ri:.06});fascia(RR+.0012,1.66,1.69,NASTRO,{da:mezzo+.0+2*LZ+.05,a:mezzo+2*LZ+.17,sbieco:.12});fascia(RR+.0012,1.63,1.66,NASTRO,{da:mezzo-.17,a:mezzo-.05,sbieco:-.1});fascia(RR+.0012,.42,.45,NASTRO,{da:.04,a:.2,sbieco:.35});
/* cartellini gialli piegati, senza prezzo */
[[.17,.172],[.24,.172],[.215,.183],[.27,.183],[.33,.162]].forEach(([u,d],l)=>{posto({u,d,y:PIANI[l]+(l?.0045:.001),ry:-.12+l*.05});const c=sm1('tinta',0xefe2a8,0,{ru:.8,ri:.05});geo(new THREE.BoxGeometry(.056,.055,.0012).rotateX(-.28).translate(0,.0265,.0),c,{uv:'tinta'});geo(new THREE.BoxGeometry(.056,.03,.0012).rotateX(1.2).translate(0,.006,-.021),c,{uv:'tinta',om:.7})});
A.chiudi('ceramiche');

/* ---------- struttura: base, corona, tondini, faretti, telecamera ---------- */
const ov=(r,buco)=>{const s=new THREE.Shape(ova(r,22).map(([a,b])=>new THREE.Vector2(a,-b)));if(buco)s.holes.push(new THREE.Path(ova(buco,22).map(([a,b])=>new THREE.Vector2(a,-b)).reverse()));return s},lam=(r,h,buco)=>new THREE.ExtrudeGeometry(ov(r,buco),{depth:h,bevelEnabled:false,curveSegments:1}).rotateX(-PI/2);
gruppo('vetrina',p=>{const LAC=so(0x141416,.3,.25,.25);
  p.agg(lam(RR+.03,.15,RR+.004),LAC,VX,0,VZ);p.agg(lam(RR+.016,.172,RR-.006),LAC,VX,0,VZ);p.agg(lam(RR,.004),so(0x0b0c0c,.6,0,0),VX,.004,VZ);
  p.agg(lam(RR+.016,.05,RR-.035),so(0x18181a,.42,.1,.3),VX,1.822,VZ);p.agg(lam(RR+.004,.012,RR-.04),so(0x101012,.5,0,0),VX,1.812,VZ);
  const PIENI=[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>[a*(RR-.018)*.8,b*(LZ+(RR-.018)*.6)]);
  PIENI.forEach(([x,z])=>{p.c(.003,1.64,CROMO,VX+x,.172,VZ+z,{seg:7});[...PIANI.slice(1),1.72].forEach(y=>{const a=Math.atan2(x,z-Math.sign(z)*LZ);p.con(VX+x,y-.011,VZ+z,a,p=>p.c(.0065,.026,CROMO,0,0,-.016,{seg:9,rot:[0,PI/2]}))})});
  /* faretti alogeni sui tiranti, col filo */
  [[1,.35],[-1,.6]].forEach(([k,t])=>{const [[x0,z],[x1]]=[PIENI[0],PIENI[2]].map(([x])=>[x,k*(LZ+(RR-.018)*.6)]),x=x0+(x1-x0)*t;p.tubo([[VX+x0,1.725,VZ+z],[VX+x1,1.725,VZ+z]],.0018,CROMO,2);p.t([[.006,.03],[.0085,.0],[.024,-.022],[.0235,-.024],[.007,-.002],[0,-.002]],CROMO,VX+x,1.7,VZ+z,1,{seg:14});p.c(.018,.0015,so(0xfff3da,.3),VX+x,1.684,VZ+z,{seg:14});p.c(.005,.03,PLASTICA,VX+x,1.712,VZ+z,{seg:8})});
  {const z=-(LZ+(RR-.018)*.6);p.tubo([[VX+.05,1.72,VZ+z],[VX+.12,1.70,VZ+z+.02],[VX+.172,1.5,VZ+z+.05],[VX+.18,1.2,VZ+z+.03],[VX+.176,.8,VZ+z+.055],[VX+.18,.18,VZ+z+.04]],.0016,NERO,36)}
  /* cerniere e serratura dell'anta */
  [1.785,.185].forEach(y=>[-LZ+.02,LZ-.02].forEach(z=>p.b(.012,.022,.034,CROMO,VX-RR-.002,y,VZ+z,0,.002)));
  p.t([[0,0],[.036,0],[.04,.02],[.024,.045],[0,.045]],BIANCO,VX-.02,1.871,VZ-.14,1,{seg:20});p.agg(new THREE.SphereGeometry(.042,24,16),BIANCO,VX-.02,1.952,VZ-.14);p.agg(new THREE.SphereGeometry(.027,18,12),NERO,VX-.042,1.955,VZ-.13)});

/* ---------- vetri ---------- */
{const G=A.vetri(),lastra=(r,y,velo)=>{const L=ova(r),k=G.ini();G.pt(VX,y,VZ,0,1,0,velo);L.forEach(([a,b])=>G.pt(VX+a,y,VZ+b,0,1,0,velo));L.forEach((_,i)=>G.tri(k,k+1+(i+1)%L.length,k+1+i))};
  lastra(RR-.004,.174,[.045,.05,.05,.42]);PIANI.slice(1).forEach(y=>lastra(RR-.012,y+.0035,[.42,.56,.5,.07]));lastra(RR-.03,1.83,[.7,.78,.75,.06]);
  const L=ova(RR,20),k=G.ini();[...L,L[0]].forEach(([a,b])=>{const c=Math.max(-LZ,Math.min(LZ,b)),m=Math.hypot(a,b-c);[.172,1.822].forEach(y=>G.pt(VX+a,y,VZ+b,a/m,0,(b-c)/m,[.74,.84,.8,.03]))});for(let i=0;i<L.length;i++){const q=k+i*2;G.tri(q,q+1,q+2,q+2,q+1,q+3)}
  G.chiudi('vetri_vetrina')}
}
const PLASTICA={c:0xd6d6d2,r:.16,u:.1,p:.1};
