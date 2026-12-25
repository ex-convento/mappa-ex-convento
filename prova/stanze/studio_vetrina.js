/* La vetrina ovale delle ceramiche dello Studio (giro 156): 1,0 × 0,44 m, alta 1,88. I pezzi sono quelli delle foto di Francesco (24/12/2026), scelti e posati uno a uno;
   misure stimate a occhio. Non riportati: la scritta sul vetro e i prezzi sui cartellini.
   - vaso(): un pezzo tornito con lo spessore vero, il labbro, l'orlo ondulato o il beccuccio, il piede senza smalto e l'interno più scuro.
   - le decorazioni (schizzi, fili, strisce, fiori) sono disegnate qui su una tela sola.
   - due materiali: 'smalto' (tutti i pezzi, i bordi dei ripiani) e 'vetro' (pannelli, ripiani, fondo). Tutti e due riflettono la stanza con una formula
     (applique, porta del Laboratorio, finestrella): niente immagini dell'ambiente, che sull'iPhone costano (giro 152).
   - il fondo è a specchio: i pezzi del ripiano basso hanno una copia capovolta dentro la base, vista attraverso una lastra scura.
   Assi di un ripiano: u da sinistra a destra per chi guarda dalla stanza (z della stanza), d verso chi guarda (−x della stanza). */
export default function vetrina(M,{gruppo,so,NEROF,NERO,CROMO,BIANCO}){
const {S,THREE,metti,TSL:T}=M,PI=Math.PI,VX=2.35,VZ=-.885,LZ=.28,RR=.22,PIANI=[.175,.50,.80,1.12,1.45];
let sm=156;const Q=()=>((sm=(sm*16807)%2147483647)/2147483647),mix=(a,b,t)=>a+(b-a)*t,sfuma=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};

/* ---------- decorazioni ---------- */
const tela=document.createElement('canvas');tela.width=tela.height=1024;const g=tela.getContext('2d');
/* celle: quelle larghe si avvolgono attorno al pezzo (il bordo destro continua a sinistra), quelle quadrate si vedono dall'alto */
const CEL={};{let i=0;['bianco','cotto','schizzi','fili','strisce','rosso','macchie','rosa','fiori','marmo','ocra','verde','blu','bruno','meta','graffi','spicchi','grezzo','tinta','fili2'].forEach(k=>{CEL[k]=[i%4*256,(i>>2)*128,256,128];i++});i=0;['pblu','pschizzi','plinee','psole','orec1','orec2','orec3','ventaglio'].forEach(k=>{CEL[k]=[i%8*128,896,128,128];i++})}
const cella=(k,fondo,f)=>{const [x,y,w,h]=CEL[k];g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);g.fillStyle=fondo;g.fillRect(0,0,w,h);f?.(w,h);g.restore()},
  giro=(w,f)=>[-w,0,w].forEach(o=>{g.save();g.translate(o,0);f();g.restore()}),
  linea=(pt,c,l)=>{g.strokeStyle=c;g.lineWidth=l;g.lineCap=g.lineJoin='round';g.beginPath();pt.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()},
  goccia=(x,y,a,b,r,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill()},
  /* le mani del vasaio: fasce orizzontali appena diverse, colature, qualche puntino */
  fasce=(w,h,n,col,f)=>{for(let i=0;i<n;i++){const y=Q()*h,a=2+Q()*9,L=w*(.25+Q()*.6),x=Q()*w,c=col[Q()*col.length|0];g.globalAlpha=f*(.4+Q()*.6);giro(w,()=>goccia(x,y,L/2,a/2,(Q()-.5)*.02,c))}g.globalAlpha=1},
  schizzi=(w,h,n,c,m=5)=>{for(let i=0;i<n;i++){const x=Q()*w,y=Q()*h,r=.6+m*Q()**3,a=Q()*PI,b=r*(.6+Q()*.5);giro(w,()=>goccia(x,y,r,b,a,c));if(r>m*.35)for(let k=0;k<3;k++){const e=x+(Q()-.5)*r*5,f=y+(Q()-.5)*r*5;goccia(e,f,.8,.8,0,c)}}},
  filo=(w,h,c,l,n=5)=>{let x=Q()*w,y=Q()*h,a=Q()*7;const p=[[x,y]];for(let i=0;i<n;i++){a+=(Q()-.5)*1.7;x+=Math.cos(a)*w*.16;y+=Math.sin(a)*h*.26;p.push([x,y])}giro(w,()=>linea(p,c,l))};
cella('bianco','#fff',(w,h)=>{fasce(w,h,60,['#e6e9ee','#f3eee6','#fff','#ece8e4'],.4);schizzi(w,h,8,'rgba(120,90,70,.45)',.9)});
cella('cotto','#fff',(w,h)=>{fasce(w,h,70,['#ecd9c8','#fff','#dcc2ad','#f6e8da'],.4)});
cella('grezzo','#fff',(w,h)=>{fasce(w,h,40,['#d8bda6','#fff','#b98f74'],.5);schizzi(w,h,50,'rgba(90,50,30,.35)',5)});
cella('tinta','#fff',(w,h)=>{fasce(w,h,40,['#e6e6e6','#fff','#d2d2d2'],.4)});
cella('schizzi','#f4f2ec',(w,h)=>{schizzi(w,h,150,'#17171a',6.5);for(let i=0;i<9;i++)filo(w,h,'#17171a',.8,2)});
['fili','fili2'].forEach(k=>cella(k,'#1b1a1c',(w,h)=>{fasce(w,h,20,['#2a282b','#121113'],.6);for(let i=0;i<11;i++)filo(w,h,i%3?'#c9c04a':'#b98a5a',.9+Q()*.8,4);schizzi(w,h,20,'#d2c955',1.8)}));
cella('strisce','#a8683f',(w,h)=>{for(let i=0;i<14;i++){const x=i*w/14;g.fillStyle='#141214';g.beginPath();g.moveTo(x,h*.04);g.lineTo(x+9,h*.04);g.lineTo(x+7,h*.36);g.lineTo(x+2,h*.36);g.fill();if(i%2)g.fillRect(x-4,h*.5,17,h*.36)}[.41,.45,.9].forEach(y=>{for(let i=0;i<34;i++)goccia((i+.5)*w/34,h*y,2,1.6,0,'#141214')});linea([[0,h*.02],[w,h*.02]],'#141214',4)});
cella('rosso','#b3262a',(w,h)=>{fasce(w,h,50,['#c8383a','#8f161c','#a81e24'],.5);for(let i=0;i<8;i++){const x=i*32+Q()*10,y=h*(.84+Q()*.1);giro(w,()=>goccia(x,y,18,10+Q()*6,0,'#191316'))}for(let i=0;i<4;i++){const x=30+i*64+Q()*12,y=h*(.25+Q()*.35);for(let k=0;k<5;k++)goccia(x+Math.cos(k*1.26)*6,y+Math.sin(k*1.26)*5,4,3.4,0,i%2?'#1d2a24':'#17131a');for(let k=0;k<9;k++)goccia(x+20+k%3*4,y+(k/3|0)*4,.9,.9,0,'#1a1216')}});
cella('macchie','#b98056',(w,h)=>{fasce(w,h,40,['#cd9a72','#a06a45'],.5);for(let i=0;i<60;i++){const x=Q()*w,y=h*(.05+Q()*.6);g.globalAlpha=.55;goccia(x,y,2+Q()*3,1.2+Q()*1.5,Q()*3,'#a5322c');g.globalAlpha=1}for(let i=0;i<4;i++){const x=32+i*64,y=h*.55;goccia(x-5,y-3,8,6,.7,'#33507d');goccia(x+5,y-3,8,6,-.7,'#33507d');goccia(x,y+4,5,6,0,'#33507d')}});
cella('rosa','#1c1b26',(w,h)=>{fasce(w,h,30,['#2b2a3b','#121119'],.6);for(let k=0;k<4;k++)for(let i=0;i<7;i++){const x=20+k*64+Q()*14,y=h*(.42+i*.035+Q()*.02);linea([[x,y],[x+12+Q()*8,y-3],[x+28+Q()*14,y-1+Q()*4]],['#c9788a','#e2aab0','#a75266'][i%3],1.6)}});
cella('fiori','#f3f1ea',(w,h)=>{fasce(w,h,40,['#dfe3ea','#efe6da'],.35);for(let i=0;i<3;i++){const x=42+i*85,y=h*.42;linea([[x,y+6],[x-2,y+24],[x+2,y+42]],'#5d7a3c',2);goccia(x+9,y+28,9,3.4,-.5,'#6f9148');goccia(x-9,y+33,8,3,.5,'#4f7038');if(i!==1)for(let k=0;k<7;k++)goccia(x+Math.cos(k*.9)*6,y+Math.sin(k*.9)*5,4,3.4,0,k%2?'#e4c022':'#d6a916');else goccia(x+2,y+8,8,3,-1.1,'#7d9c50')}linea(Array.from({length:33},(_,i)=>[i*8,h*.9+Math.sin(i*PI/4)*2]),'rgba(90,110,130,.6)',1)});
cella('marmo','#d8878a',(w,h)=>{for(let i=0;i<46;i++){g.globalAlpha=.55;filo(w,h,['#c2444c','#f1c9c8','#b22f3a','#e9a8a8'][i%4],3+Q()*7,5)}g.globalAlpha=1});
{const [x,y,w,h]=CEL.ocra,l=g.createLinearGradient(0,y,0,y+h);[[0,'#b9803c'],[.45,'#c99a4a'],[.62,'#b99648'],[.68,'#5b7a4a'],[.76,'#2c5560'],[1,'#16303e']].forEach(q=>l.addColorStop(...q));g.fillStyle=l;g.fillRect(x,y,w,h);g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);fasce(w,h,30,['#fff3c8','#1b2a2a'],.12);g.restore()}
cella('verde','#6f8f2c',(w,h)=>{for(let i=0;i<60;i++){g.globalAlpha=.5;filo(w,h,['#93ac3a','#3f6426','#b7bf4c','#55802e'][i%4],4+Q()*8,3)}g.globalAlpha=1;for(let i=0;i<30;i++){g.globalAlpha=.05;goccia(w*.5+ (Q()-.5)*w*1.2,h*.2,60,26,0,'#28401c')}g.globalAlpha=1});
cella('blu','#f1efe8',(w,h)=>{fasce(w,h,40,['#dfe3ea','#efe6da'],.35);for(let i=0;i<9;i++){const x=12+i*28+Q()*8,y=h*(.26+Q()*.2),r=(Q()-.5)*1.4;goccia(x,y,6+Q()*2,15+Q()*5,r*.5,'#2c4a63');goccia(x-1,y-2,3,8,r*.5,'#476a86')}});
{const [x,y,w,h]=CEL.bruno,l=g.createLinearGradient(0,y,0,y+h);[[0,'#3c2117'],[.18,'#33222a'],[.45,'#243a5e'],[.72,'#2d4f7c'],[.9,'#3a2a2c'],[1,'#8a4a2c']].forEach(q=>l.addColorStop(...q));g.fillStyle=l;g.fillRect(x,y,w,h);g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);for(let i=0;i<90;i++){const a=Q()*w,b=h*(.1+Q()*.5);g.globalAlpha=.25;linea([[a,b],[a+(Q()-.5)*3,b+14+Q()*34]],Q()<.5?'#6f8fb6':'#1a1318',1.4)}g.globalAlpha=1;g.restore()}
cella('meta','#f1efe8',(w,h)=>{fasce(w,h,30,['#dfe3ea','#efe6da'],.35);g.fillStyle='#17161a';g.beginPath();g.moveTo(0,0);g.lineTo(w,0);for(let i=0;i<=32;i++)g.lineTo(w-i*w/32,h*.47+Math.sin(i*PI/8)*3);g.fill()});
cella('graffi','#17161a',(w,h)=>{for(let r=0;r<7;r++)for(let i=0;i<34;i++){const x=(i+(r%2)*.5)*w/34,y=h*(.12+r*.12);linea([[x,y-4],[x+1,y+4]],'#d9d3c4',2.2)}});
cella('spicchi','#b26c44',(w,h)=>{for(let i=0;i<9;i++){g.fillStyle='#1c2528';g.fillRect(i*w/9,0,w/20,h)}fasce(w,h,20,['#d99a70','#5a3020'],.25)});
/* viste dall'alto, centro della cella = centro del pezzo */
const tondo=(k,fondo,f)=>cella(k,fondo,(w,h)=>{g.translate(w/2,h/2);f(w/2)});
tondo('pblu','#17394c',R=>{for(let i=0;i<26;i++){g.globalAlpha=.3;goccia((Q()-.5)*R*2,(Q()-.5)*R*2,10+Q()*16,6+Q()*8,Q()*3,Q()<.5?'#0d2230':'#23566a')}g.globalAlpha=1;for(let i=0;i<13;i++){const a=Q()*7,b=a+PI*(.7+Q()*.6),r=R*(.5+Q()*.45),e=R*(.3+Q()*.6);g.strokeStyle=i%4===0?'#7b2440':'#d8cc3c';g.lineWidth=1+Q()*1.6;g.beginPath();g.moveTo(Math.cos(a)*r,Math.sin(a)*r);g.quadraticCurveTo((Q()-.5)*R*.6,(Q()-.5)*R*.6,Math.cos(b)*e,Math.sin(b)*e);g.stroke()}for(let i=0;i<34;i++)goccia((Q()-.5)*R*1.7,(Q()-.5)*R*1.7,.8+Q()*2.6,.8+Q()*1.8,Q()*3,i%5?'#dccf3e':'#8a2a46')});
tondo('pschizzi','#efede5',R=>{for(let i=0;i<150;i++){const r=.5+3.4*Q()**3;goccia((Q()-.5)*R*2,(Q()-.5)*R*2,r,r*(.6+Q()*.4),Q()*3,i%7?'#1c1c1e':'#4d6a58')}});
tondo('plinee','#f3f1ea',R=>{linea([[-R*.95,-R*.25],[-R*.32,-R*.05]],'#3c332f',2.2);linea([[R*.2,-R*.95],[R*.12,-R*.33]],'#3c332f',2.2);linea([[R*.2,R*.3],[R*.7,R*.7]],'#3c332f',1.6);for(let i=0;i<20;i++)goccia(Math.cos(i*PI/10)*R*.34,Math.sin(i*PI/10)*R*.34,1.9,1.9,0,'#3c332f');goccia(0,0,2.4,2.4,0,'#3c332f');g.strokeStyle='#3c332f';g.lineWidth=4;g.beginPath();g.arc(0,0,R*.965,0,7);g.stroke()});
tondo('psole','#ece7da',R=>{goccia(0,0,5,5,0,'#201c1c');[[.2,.33,16],[.4,.55,26],[.6,.72,36]].forEach(([a,b,n],k)=>{for(let i=0;i<n;i++){const f=i*2*PI/n;linea([[Math.cos(f)*R*a,Math.sin(f)*R*a],[Math.cos(f+.05)*R*b,Math.sin(f+.05)*R*b]],'#201c1c',2.2-k*.3)}})});
tondo('orec1','#f1eee4',R=>{goccia(0,0,R*.34,R*.34,0,'#c0302c');for(let i=0;i<14;i++){const f=i*PI/7;linea([[Math.cos(f)*R*.48,Math.sin(f)*R*.48],[Math.cos(f)*R*.86,Math.sin(f)*R*.86]],'#c0302c',5)}});
tondo('orec2','#f1eee4',R=>{for(let i=-5;i<6;i++)linea([[-R,i*R*.2],[R,i*R*.2]],'#b8392f',5.5)});
tondo('orec3','#e2bd2c',R=>{for(let i=0;i<20;i++){g.globalAlpha=.4;goccia((Q()-.5)*R*2,(Q()-.5)*R*2,8,4,Q()*3,Q()<.5?'#f1d862':'#c99a18')}g.globalAlpha=1});
tondo('ventaglio','#ece8dc',R=>{for(let i=0;i<40;i++){const f=i*PI/20;linea([[Math.cos(f)*R*.4,Math.sin(f)*R*.4],[Math.cos(f)*R*.88,Math.sin(f)*R*.88]],i%2?'#23303a':'#4f7a5c',2.4)}linea([[-R*.9,-R*.1],[R*.9,R*.1]],'#d9d2c2',9)});
const MAPPA=new THREE.CanvasTexture(tela);MAPPA.colorSpace=THREE.SRGBColorSpace;MAPPA.anisotropy=4;

/* ---------- il tornio ---------- */
const V=[],N=[],U=[],TI=[],DA=[],I=[],col=new THREE.Color(),r8=x=>Math.max(0,Math.min(255,Math.round(x*255)));
/* posto del pezzo che si sta facendo: centro sul ripiano, quota, giro, luce che ci arriva; specchio: copia capovolta sotto il fondo */
let PO={u:0,d:0,y:0,ry:0,l:1},PEZZO=0;
const vert=(x,y,z,nx,ny,nz,uv,c,om,ru,ri,to)=>{const s=Math.sin(PO.ry),k=Math.cos(PO.ry),X=x*k-z*s+PO.u,Z=x*s+z*k+PO.d;V.push(VX-Z,PO.y+y,VZ+X);const a=nx*k-nz*s,b=nx*s+nz*k;N.push(-b,ny,a);U.push(uv[0],uv[1]);
  col.set(c);TI.push(r8(Math.sqrt(col.r)),r8(Math.sqrt(col.g)),r8(Math.sqrt(col.b)),r8(om*PO.l));DA.push(r8(ru),r8(ri),r8(to),255)};
const uvDi=(k,u,v)=>{const [x,y,w,h]=CEL[k];return[(x+2+u*(w-4))/1024,1-(y+2+(1-v)*(h-4))/1024]};
/* striscia di anelli [r, h, …]: griglia chiusa in tondo; le normali vengono dai vicini, dopo le deformazioni */
const rete=(P,seg,righe,info)=>{const k0=V.length/3,at=(i,j)=>P[j][(i+seg)%seg];
  for(let j=0;j<righe;j++)for(let i=0;i<=seg;i++){const p=at(i,j),a=at(i-1,j),b=at(i+1,j),c=P[Math.max(0,j-1)][i%seg],d=P[Math.min(righe-1,j+1)][i%seg],
      e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[d[0]-c[0],d[1]-c[1],d[2]-c[2]];let n=[f[1]*e[2]-f[2]*e[1],f[2]*e[0]-f[0]*e[2],f[0]*e[1]-f[1]*e[0]],l=Math.hypot(...n);
    if(l<1e-12){n=[0,info(j,i/seg,p).su??1,0];l=1}const q=info(j,i/seg,p);vert(p[0],p[1],p[2],n[0]/l,n[1]/l,n[2]/l,q.uv,q.c,q.om,q.ru,q.ri,q.to)}
  for(let j=0;j<righe-1;j++)for(let i=0;i<seg;i++){const a=k0+j*(seg+1)+i,b=a+seg+1;I.push(a,b,a+1,a+1,b,b+1)}};
/* smalti: cella, tinta, colore dove lo smalto è sottile (labbro), ruvidezza, riflesso, segni del tornio */
const sm1=(k,c=0xffffff,l=c,o={})=>({k,c,l,ru:.2,ri:1,to:.5,...o}),
  B1=sm1('bianco',0xf6f5f1,0xe0d2c0),B2=sm1('bianco',0xeef1f4,0xdcd2c6),B3=sm1('bianco',0xf3eee4,0xd8c6b0),CO=sm1('cotto',0xb27c54,0x9c6540),CO2=sm1('cotto',0x9c6340,0x84502f,{ri:.8}),TE=sm1('grezzo',0xb07a55,0xa06a45,{ri:.35,ru:.5}),
  NE=sm1('tinta',0x1d1c1f,0x4a3428),RO=sm1('tinta',0xa8161b,0x7c1014),IN=sm1('cotto',0x9a5b3a,0x8a4c2e,{ri:.7}),IB=sm1('bianco',0xf0eee8,0xd9d2c6),D=(k,o)=>sm1(k,0xffffff,0xffffff,o);
/* p: profilo esterno [raggio 0–1, quota 0–1] dal piede al labbro; R e H in metri. onda: [numero, quanto sporge, quanto sale], becco: verso che direzione (radianti, π/2 = chi guarda),
   storto: quanto è ovale, chiuso: senza bocca, dentro: smalto interno, alto: l'interno si dipinge visto dall'alto, tutto: dall'alto anche fuori (piatti), mano: irregolarità */
function vaso({p,R,H,f=B1,dentro=f,sp=.0045,seg=26,n=11,onda,becco,storto=.012,chiuso,alto,tutto,mano=.012,quadro}){
  /* quanti spicchi e anelli: meno in seconda e terza fila, che si vedono appena (la vetrina intera sta sotto i 100 000 triangoli) */
  const fine=PO.d<-.06?.58:PO.d<.045?.7:.85;seg=Math.max(12,Math.round(seg*fine));n=Math.max(4,Math.round(n*(.5+fine*.4)));if(quadro)seg=32;
  const cu=new THREE.CatmullRomCurve3(p.map(([r,h])=>new THREE.Vector3(r*R,h*H,0)),false,'centripetal'),E=cu.getSpacedPoints(n).map(q=>[Math.max(0,q.x),q.y]),s1=Q()*7,s2=Q()*7,s3=Q()*7,bocca=E[n][0],
    /* un anello in più subito sopra il piede e uno subito sotto il labbro: lì lo smalto cambia colore in due millimetri */
    A=E.map(([r,h])=>({r,h,q:0})),fra=(a,b,m)=>{const l=Math.hypot(b.r-a.r,b.h-a.h)||1,k=Math.min(.4,m/l);return{r:mix(a.r,b.r,k),h:mix(a.h,b.h,k),q:0}};if(onda)seg=Math.max(seg,onda[0]*(fine>.8?5:4));
  A.splice(1,0,fra(A[0],A[1],.0016));if(!chiuso)A.splice(n+1,0,fra(A[n+1],A[n],.0016));const J=chiuso?n+1:n+2;if(chiuso)A[J].r=0;
  else{A.push({r:bocca-sp*.5,h:H+sp*.35,q:1});const m=Math.max(3,Math.round(n*.42)),fondo=sp*1.5;for(let i=0;i<=m;i++){const t=n-i*n/m,a=E[Math.floor(t)],b=E[Math.min(n,Math.floor(t)+1)],k=t%1,h=mix(a[1],b[1],k);if(h<fondo+.001)break;A.push({r:Math.max(.001,mix(a[0],b[0],k)-sp),h,q:2})}
    const u=A[A.length-1];A.push({r:u.r*.72,h:fondo+.0006,q:2},{r:0,h:fondo,q:2})}
  const P=A.map(({r,h})=>{const t=h/H,o=onda?sfuma(onda[3]??.55,1,t):0,be=becco!==undefined?sfuma(.72,1,t):0;return Array.from({length:seg},(_,i)=>{const a=i*2*PI/seg;let q=r*(1+storto*Math.cos(2*a+s1)+mano*(Math.sin(3*a+s2+t*4)+Math.sin(5*a+s3-t*3)*.6)),y=h+mano*.25*H*t*Math.sin(a+s2);
      if(onda){const x=Math.sin(onda[0]*a+s3),w=.8*x*1.3/Math.sqrt(1+.7*x*x);q+=o*w*onda[1]*(r/bocca);y+=o*w*onda[2]}
      if(becco!==undefined){let e=a-becco;e=Math.atan2(Math.sin(e),Math.cos(e));const w=Math.exp(-((e/.42)**2)),z=Math.exp(-(((Math.abs(e)-.85)/.35)**2));q+=be*(w*.30-z*.10)*bocca;y+=be*w*.05*H}
      if(quadro)q*=mix(1,1/Math.max(Math.abs(Math.cos(a+PI/4)),Math.abs(Math.sin(a+PI/4)))*.86,.92);
      return[Math.cos(a)*q,y,Math.sin(a)*q]})});
  const apre=Math.min(1,.28+.55*bocca/H);
  rete(P,seg,P.length,(j,u,q)=>{const {h,q:z}=A[j],t=Math.min(1,h/H),e=z===2?dentro:f,cima=z===1||(!chiuso&&(j===J||j===J+2)),pia=z===2?alto:tutto,k=pia&&z===2?alto:pia?tutto:e.k;
    return{uv:pia?uvDi(k,.5+q[0]/R/2.06,.5-q[2]/R/2.06):uvDi(k,u,t),c:cima?e.l:j===0&&f.k!=='tinta'?0xc0a080:e.c,om:z===2?mix(apre,1,t*t):mix(.62,1,sfuma(0,.3,t)),ru:e.ru,ri:e.ri*(z===2?.75:1),to:z===1?0:e.to,su:z===2?1:chiuso?1:-1}});
  /* sotto: il piede senza smalto (si vede attraverso i ripiani) */
  const b=P[0];rete([Array.from({length:seg},()=>[0,.001,0]),b],seg,2,(j,u)=>({uv:uvDi('cotto',u,.5),c:0xa9764e,om:.55,ru:.8,ri:.1,to:0,su:-1}));
  return h=>{const t=Math.max(0,Math.min(1,h))*H;for(let i=0;i<n;i++)if(E[i+1][1]>=t)return mix(E[i][0],E[i+1][0],(t-E[i][1])/Math.max(1e-6,E[i+1][1]-E[i][1]));return E[n][0]}}
/* geometrie di three.js nello stesso mucchio (manici, foglie, morsetti): colore unico, un punto della tela */
const geo=(q,s,{om=1,uv}={})=>{const k0=V.length/3,a=q.attributes.position,b=q.attributes.normal,c=q.attributes.uv;for(let i=0;i<a.count;i++)vert(a.getX(i),a.getY(i),a.getZ(i),b.getX(i),b.getY(i),b.getZ(i),uvDi(uv||s.k,uv?c.getX(i):c.getX(i)*.9+.05,uv?c.getY(i):.3+.4*c.getY(i)),s.c,om,s.ru,s.ri,0);if(q.index)for(let i=0;i<q.index.count;i++)I.push(k0+q.index.getX(i));else for(let i=0;i<a.count;i++)I.push(k0+i)};
const tubo=(pt,r,s,{seg=10,lati=6,largo=1}={})=>{const c=new THREE.CatmullRomCurve3(pt.map(q=>new THREE.Vector3(...q))),q=new THREE.TubeGeometry(c,seg,r,lati,false);if(largo!==1)q.scale(1,1,largo);geo(q,s)};
/* manico ad ansa: verso a, tra le quote h0 e h1 (0–1), sporge di e */
const manico=(rag,H,a,h1,h0,e,r,s)=>{const c=Math.cos(a),d=Math.sin(a),q=(x,y)=>[c*x,y,d*x],r1=rag(h1)-.003,r0=rag(h0)-.003,m=(h0+h1)/2*H,x=Math.max(r0,r1);tubo([q(r1,h1*H),q(x+e*.75,h1*H+.004),q(x+e,mix(m,h1*H,.35)),q(x+e*.8,mix(m,h0*H,.5)),q(r0,h0*H)],r,s)};
const punta=(x,y,z,a,b,c,rz,ry,s)=>geo(new THREE.SphereGeometry(1,9,6).scale(a,b,c).applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0,ry,rz,'YXZ')).setPosition(x,y,z)),s);
/* pumo: il bocciolo pugliese, su un piedino, con quattro foglie arricciate */
const pumo=(H,f,fo=f)=>{vaso({p:[[.62,0],[.6,.05],[.3,.12],[.32,.2],[.8,.34],[1,.52],[.86,.72],[.5,.88],[.16,.97],[0,1]],R:H*.4,H,f,chiuso:true,n:15,seg:22,mano:.006});for(let i=0;i<4;i++){const a=i*PI/2+.5,c=Math.cos(a),s=Math.sin(a),q=(r,y)=>[c*r*H,y*H,s*r*H];tubo([q(.24,.3),q(.42,.42),q(.47,.56),q(.42,.63),q(.38,.57)],H*.055,fo,{seg:7,lati:5})}};

/* profili (raggio, quota) */
const PR={brocca:[[.62,0],[.66,.03],[.92,.2],[1,.36],[.9,.55],[.66,.72],[.62,.8],[.78,.95],[.84,1]],tromba:[[.98,0],[1,.05],[.86,.1],[.9,.17],[.74,.22],[.78,.29],[.55,.36],[.5,.55],[.6,.78],[.92,.96],[.95,1]],
  campana:[[.92,0],[.98,.03],[.7,.12],[.66,.18],[.95,.28],[1,.45],[.92,.62],[.68,.78],[.3,.9],[0,.94]],cilindro:[[.94,0],[.98,.04],[.97,.4],[1,.75],[.98,1]],labbro:[[.88,0],[.9,.04],[.9,.5],[.9,.84],[.97,.9],[1,.95],[1,1]],
  basso:[[.72,0],[.8,.06],[1,.35],[1,.62],[.93,.8],[.95,1]],imbuto:[[.8,0],[.84,.05],[.72,.12],[.78,.2],[.66,.27],[.72,.34],[.6,.42],[.7,.58],[.94,.85],[1,1]],coppa:[[.6,0],[.64,.05],[.8,.3],[1,.68],[1,.86],[.97,1]],
  ciotola:[[.48,0],[.5,.08],[.74,.34],[.93,.68],[1,1]],piede:[[.55,0],[.56,.06],[.46,.2],[.5,.34],[.8,.55],[.97,.82],[1,1]],tonda:[[.6,0],[.64,.06],[.93,.32],[1,.58],[.94,.84],[.9,1]],
  collo:[[.6,0],[.66,.03],[.94,.2],[1,.36],[.84,.54],[.5,.68],[.44,.8],[.52,.95],[.56,1]],panciuto:[[.62,0],[.68,.03],[.95,.24],[1,.44],[.88,.64],[.66,.78],[.66,.86],[.8,.97],[.82,1]],anelli:[[.88,0],[.98,.1],[.98,.22],[.86,.33],[.98,.44],[.98,.56],[.86,.66],[.95,.78],[.94,.88],[1,1]],
  fisa:[[.8,0],[.82,.1],[.97,.24],[.8,.4],[.8,.48],[1,.66],[.82,.84],[.84,.93],[.86,1]],doppio:[[.62,0],[.84,.12],[.86,.3],[.7,.44],[.78,.54],[1,.7],[.96,.84],[.72,.96],[.68,1]],cupola:[[.8,0],[.96,.1],[1,.3],[.9,.5],[.7,.7],[.42,.86],[.14,.96],[0,1]],
  tazza:[[.94,0],[1,.04],[1,.5],[.98,.95],[.98,1]],bott:[[.72,0],[.8,.03],[1,.22],[.98,.42],[.7,.62],[.34,.8],[.26,.9],[.32,1]],bott2:[[.8,0],[.9,.02],[1,.1],[1,.5],[.8,.66],[.34,.78],[.3,.93],[.36,1]],piatto:[[.55,0],[.56,.12],[.7,.35],[.94,.8],[1,1]],calice:[[.62,0],[.7,.05],[.9,.18],[.82,.34],[.62,.46],[.7,.56],[.98,.8],[1,1]],chiusa:[[.7,0],[.76,.05],[1,.36],[.98,.66],[.84,.88],[.78,1]],rigato:[[.86,0],[.96,.06],[.88,.11],[.96,.17],[.87,.22],[.94,.28],[.72,.36],[.68,.44],[.94,.58],[1,.68],[.96,.76],[1,.82],[.9,.93],[.84,1]]};
const v=(k,R,H,o={})=>vaso({p:PR[k],R,H,...o}),SMER=(n=11,a=.005,b=.005)=>[n,a,b,.6];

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
  const y=PIANI[l]+(l?.0045:.001),i0=V.length/3,t0=I.length;L.forEach(([u,d,,f],i)=>{PO={u,d,y,ry:0,l:d<-.06?.86:d<.04?.94:1};if(L[i][2])PO.ry=(Q()-.5)*.3;f()});
  /* lo specchio del fondo: stessi pezzi capovolti, più scuri */
  if(!l){const i1=V.length/3,k=i1-i0;for(let i=i0;i<i1;i++){V.push(V[i*3],2*.174-V[i*3+1],V[i*3+2]);N.push(N[i*3],-N[i*3+1],N[i*3+2]);U.push(U[i*2],U[i*2+1]);TI.push(TI[i*4],TI[i*4+1],TI[i*4+2],TI[i*4+3]*.8);DA.push(DA[i*4],DA[i*4+1]*.4,DA[i*4+2],255)}const t1=I.length;for(let i=t0;i<t1;i+=3)I.push(I[i]+k,I[i+2]+k,I[i+1]+k)}});

/* ---------- ripiani, bordi, giunti, nastro, cartellini ---------- */
const ova=(r,n=14)=>{const L=[];[[1,0],[-1,PI]].forEach(([k,a0])=>{for(let i=0;i<=n;i++){const a=a0+PI*i/n;L.push([Math.cos(a)*r,k*LZ+Math.sin(a)*r])}});return L},lungo=(L)=>{const c=[...L,L[0]],s=[0];for(let i=1;i<c.length;i++)s.push(s[i-1]+Math.hypot(c[i][0]-c[i-1][0],c[i][1]-c[i-1][1]));return[c,s]};
/* nastro verticale lungo l'ovale da s0 a s1 (metri), tra y0 e y1 */
const VERDE=sm1('tinta',0x4f8f7b,0x4f8f7b,{ru:.12,ri:1}),fascia=(r,y0,y1,s,{da=0,a=9,om=1,sbieco=0}={})=>{const [c,L]=lungo(ova(r)),k0=V.length/3;let n=0;const met=(x,z,nx,nz,e)=>{col.set(s.c);[[y0,0],[y1,1]].forEach(([y,t])=>{V.push(VX+x,y+e*sbieco,VZ+z);N.push(nx,0,nz);U.push(...uvDi('tinta',.2,.5+t*.02));TI.push(r8(Math.sqrt(col.r)),r8(Math.sqrt(col.g)),r8(Math.sqrt(col.b)),r8(om));DA.push(r8(s.ru),r8(s.ri),0,255)});n++};
    for(let i=0;i<c.length;i++){const f=(q)=>{const t=(q-L[i-1])/(L[i]-L[i-1]),x=mix(c[i-1][0],c[i][0],t),z=mix(c[i-1][1],c[i][1],t),zc=Math.max(-LZ,Math.min(LZ,z)),m=Math.hypot(x,z-zc);met(x,z,x/m,(z-zc)/m,q-da)};if(i&&da>L[i-1]&&da<L[i])f(da);if(L[i]>=da&&L[i]<=a){const [x,z]=c[i],zc=Math.max(-LZ,Math.min(LZ,z)),m=Math.hypot(x,z-zc);met(x,z,x/m,(z-zc)/m,L[i]-da)}if(i&&a>L[i-1]&&a<L[i])f(a)}
    for(let i=0;i<n-1;i++){const q=k0+i*2;I.push(q,q+1,q+2,q+2,q+1,q+3,q,q+2,q+1,q+2,q+3,q+1)}};
PIANI.slice(1).forEach(y=>{fascia(RR-.012,y-.004,y+.004,VERDE);fascia(RR-.0118,y+.0028,y+.0042,sm1('tinta',0xb9dccb,0,{ru:.1}))});
/* giunti dei vetri: uno spigolo verde e una riga chiara */
const giro1=lungo(ova(RR))[1].at(-1),mezzo=PI*RR;[[0,1],[mezzo/2,0],[mezzo,1],[mezzo+2*LZ,1],[mezzo*1.5+2*LZ,0],[2*mezzo+2*LZ-.001,1]].forEach(([s,w])=>{const a=Math.max(0,s-.0018);fascia(RR+.0006,.172,1.82,sm1('tinta',w?0x9fbfb2:0x5d8f80,0,{ru:.1}),{da:a,a:a+.0035})});
/* il nastro di carta che tiene i vetri (foto) */
const NASTRO=sm1('grezzo',0xd8cba6,0,{ru:.85,ri:.06});fascia(RR+.0012,1.66,1.69,NASTRO,{da:mezzo+.0+2*LZ+.05,a:mezzo+2*LZ+.17,sbieco:.12});fascia(RR+.0012,1.63,1.66,NASTRO,{da:mezzo-.17,a:mezzo-.05,sbieco:-.1});fascia(RR+.0012,.42,.45,NASTRO,{da:.04,a:.2,sbieco:.35});
/* cartellini gialli piegati, senza prezzo */
[[.17,.172],[.24,.172],[.215,.183],[.27,.183],[.33,.162]].forEach(([u,d],l)=>{PO={u,d,y:PIANI[l]+(l?.0045:.001),ry:-.12+l*.05,l:1};const c=sm1('tinta',0xefe2a8,0,{ru:.8,ri:.05});geo(new THREE.BoxGeometry(.056,.055,.0012).rotateX(-.28).translate(0,.0265,.0),c,{uv:'tinta'});geo(new THREE.BoxGeometry(.056,.03,.0012).rotateX(1.2).translate(0,.006,-.021),c,{uv:'tinta',om:.7})});

const chiudi=(o)=>{const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(V,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));q.setAttribute('tinta',new THREE.BufferAttribute(new Uint8Array(TI),4,true));q.setAttribute('dati',new THREE.BufferAttribute(new Uint8Array(DA),4,true));
  const J=[],p=i=>[V[i*3],V[i*3+1],V[i*3+2]];for(let i=0;i<I.length;i+=3){const [a,b,c]=[p(I[i]),p(I[i+1]),p(I[i+2])],e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];if(Math.hypot(e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0])>1e-10)J.push(I[i],I[i+1],I[i+2])}q.setIndex(J);return q};

/* ---------- la stanza riflessa: una formula (coordinate della stanza) ---------- */
const {vec3,float,smoothstep,saturate}=T,W=T.positionWorld,PST=vec3(W.x.add(9.2).negate(),W.y,W.z.add(.52).negate()),GIORNO=T.uniform(1),
  LAMPADE=[[2.44,2.84,-1.4],[2.44,2.84,1.88],[-2.13,2.84,1.8],[-2.13,2.84,-1.42]];
const stanza=T.Fn(()=>{const n=T.normalWorld,occhio=T.cameraPosition.sub(W).normalize(),rw=occhio.negate().reflect(n),r=vec3(rw.x.negate(),rw.y,rw.z.negate()).toVar(),P=PST.toVar(),
    s=T.mix(T.mix(vec3(.62,.55,.43),vec3(.30,.235,.15),smoothstep(.05,-.35,r.y)),vec3(.10,.088,.07),smoothstep(.35,.75,r.y)).mul(GIORNO.mul(.25).add(.75)).toVar();
  for(const q of LAMPADE){const l=vec3(...q).sub(P).toVar(),d2=l.dot(l).toVar(),c=r.dot(l.div(d2.sqrt())).sub(1).toVar();s.addAssign(vec3(1,.86,.66).mul(c.mul(d2.mul(95)).exp().mul(15).add(c.mul(d2.mul(9)).exp().mul(1.5))))}
  /* la porta del Laboratorio e la finestrella della lunetta: rettangoli su un piano x = costante */
  for(const [x,y0,y1,z0,z1,k] of [[-3.18,0,2.3,-.4,.88,1],[-2.44,3.62,4.53,-.2,.68,1.6]]){const t=float(x).sub(P.x).div(r.x).toVar(),y=P.y.add(r.y.mul(t)),z=P.z.add(r.z.mul(t)),b=float(.09),in1=(v,a,c)=>smoothstep(float(a).sub(b),float(a).add(b),v).mul(smoothstep(float(c).add(b),float(c).sub(b),v));
    s.addAssign(T.mix(vec3(1.5,1.15,.75).mul(k===1?1:.5),vec3(2.6,2.9,3.3).mul(k),GIORNO).mul(in1(y,y0,y1)).mul(in1(z,z0,z1)).mul(T.step(0,t)))}
  return s})();
const taglio=()=>T.normalView.dot(T.positionViewDirection).abs().saturate().oneMinus();

/* ---------- smalto ---------- */
const ti=T.attribute('tinta','vec4'),da=T.attribute('dati','vec4'),SMALTO=new THREE.MeshStandardNodeMaterial({roughness:.2,metalness:0});SMALTO.name='smalto';
SMALTO.colorNode=T.vec4(T.texture(MAPPA,T.uv()).rgb.mul(ti.rgb.mul(ti.rgb)).mul(ti.a),1);SMALTO.roughnessNode=da.x;SMALTO.userData.riflette=[.55,.5,.44];
/* i segni delle dita sul tornio: anelli di pochi millimetri che piegano appena la normale; da lontano spariscono */
{const y=W.y.toVar(),f=saturate(float(1).sub(y.fwidth().mul(330))).mul(da.z),q=y.mul(820).add(W.x.mul(60)).add(W.z.mul(47)).sin().mul(.05).add(y.mul(330).add(W.z.mul(35)).sin().mul(.05)).mul(f);
  SMALTO.normalNode=T.normalView.add(T.cameraViewMatrix.mul(T.vec4(0,q,0,0)).xyz).normalize()}
const oggetti=metti(S,chiudi(),SMALTO);oggetti.name='ceramiche';oggetti.castShadow=oggetti.receiveShadow=true;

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

/* ---------- vetri: ogni punto ha la sua velatura (attributo velo: colore e quanto copre); il riflesso si somma ---------- */
{const vp=[],vn=[],vv=[],vi=[],ini=()=>vp.length/3,lastra=(r,y,velo)=>{const L=ova(r),k=ini();vp.push(VX,y,VZ);vn.push(0,1,0);vv.push(...velo);L.forEach(([a,b])=>{vp.push(VX+a,y,VZ+b);vn.push(0,1,0);vv.push(...velo)});L.forEach((_,i)=>vi.push(k,k+1+(i+1)%L.length,k+1+i))};
  lastra(RR-.004,.174,[.045,.05,.05,.42]);PIANI.slice(1).forEach(y=>lastra(RR-.012,y+.0035,[.42,.56,.5,.07]));lastra(RR-.03,1.83,[.7,.78,.75,.06]);
  const L=ova(RR,20),k=ini(),v2=[.74,.84,.8,.03];[...L,L[0]].forEach(([a,b])=>{const c=Math.max(-LZ,Math.min(LZ,b)),m=Math.hypot(a,b-c);[.172,1.822].forEach(y=>{vp.push(VX+a,y,VZ+b);vn.push(a/m,0,(b-c)/m);vv.push(...v2)})});for(let i=0;i<L.length;i++){const q=k+i*2;vi.push(q,q+1,q+2,q+2,q+1,q+3)}
  const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(vp,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(vn,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(vp.length/3*2),2));q.setAttribute('velo',new THREE.Float32BufferAttribute(vv,4));q.setIndex(vi);
  const m=new THREE.MeshBasicNodeMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor}),ve=T.attribute('velo','vec4'),F=taglio().pow(5).mul(.9).add(.042).toVar();
  m.colorNode=T.vec4(ve.rgb.mul(ve.a).add(stanza.mul(F)),1);m.opacityNode=saturate(ve.a.add(F.mul(.6)));m.mrtNode=T.mrt({normal:T.vec4(T.normalView,0)});m.name='vetro';m.opacity=.2;   /* il valore vero è opacityNode; questo dice al calcolo della luce che si passa */
  const o=metti(S,q,m,false);o.castShadow=o.receiveShadow=false;o.userData.senzaOmbra=true;o.name='vetri_vetrina'}

/* dopo che la luce della sala è pronta (studio.js): lo smalto somma il riflesso della stanza. ora(g): 1 di giorno, 0 di notte */
return{lucida:()=>{const F=taglio().pow(5).mul(.75).add(.05);SMALTO.emissiveNode=T.vec3(SMALTO.emissiveNode).add(stanza.mul(F).mul(da.y).mul(ti.a))},ora:g=>{GIORNO.value=g}}}
const PLASTICA={c:0xd6d6d2,r:.16,u:.1,p:.1};
