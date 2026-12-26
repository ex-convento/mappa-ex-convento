/* Attrezzi dello Studio per le cose lucide (giri 156 e 157): ceramiche, bottiglie, schermi, legno dipinto.
   - il tornio: vaso() e compagni riempiono un mucchio di triangoli; chiudi(nome, materiale) ne fa una mesh sola.
   - la tela: le decorazioni disegnate dal codice, 1024 × 1536 punti in tutto. Nessuna foto.
   - stanza(ruvidezza): cosa riflette un punto, con una formula (applique, porta del Laboratorio, finestrella). Niente immagini dell'ambiente (giro 152).
   - lucido(tela): il materiale; con un'altra tela il programma grafico è lo stesso. vetri(): bottiglie, bicchieri, lastre.
   Posto di un pezzo: posto({X, Z, y, giro}) nelle coordinate della stanza, con giro come in pezzi().con; oppure u e d sui ripiani della vetrina (studio_vetrina.js). */
export default function smalto(M){
const {S,THREE,metti,TSL:T}=M,PI=Math.PI;
let sm=156;const Q=()=>((sm=(sm*16807)%2147483647)/2147483647),mix=(a,b,t)=>a+(b-a)*t,sfuma=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};

/* ---------- decorazioni ---------- */
const tela=document.createElement('canvas');tela.width=1024;tela.height=1536;const g=tela.getContext('2d');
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
/* arredi (giro 157): cassa della chitarra, schermi, etichette senza marchi. Qui i numeri casuali hanno un loro seme, per non spostare i pezzi della vetrina */
const smV=sm;sm=157;Object.assign(CEL,{chitarra:[0,640,256,256],schermo:[256,640,256,144],tablet:[256,784,256,112],et0:[512,640,256,64],et1:[768,640,256,64],et2:[512,704,256,64],et3:[768,704,256,64]});
cella('chitarra','#1d0c06',(w,h)=>{const l=g.createRadialGradient(w*.5,h*.62,10,w*.5,h*.58,w*.52);[[0,'#d9843a'],[.45,'#c4631f'],[.72,'#8a3511'],[.9,'#37130a'],[1,'#1d0c06']].forEach(q=>l.addColorStop(...q));g.fillStyle=l;g.fillRect(0,0,w,h);
  g.globalAlpha=.16;for(let i=0;i<70;i++){const x=Q()*w;linea([[x,0],[x+(Q()-.5)*4,h]],Q()<.5?'#ffcf90':'#3a1206',.8)}g.globalAlpha=1;g.translate(w*.5,h*.37);[[31,'#e8d9b0',2],[28,'#1a0d08',3],[25,'#c9a25c',1.6],[23,'#1a0d08',2]].forEach(([r,c,q])=>{g.strokeStyle=c;g.lineWidth=q;g.beginPath();g.arc(0,0,r,0,7);g.stroke()});goccia(0,0,21,21,0,'#060302')});
/* un paesaggio al tramonto e un pannello scuro: schermo acceso qualunque */
cella('schermo','#0d0f16',(w,h)=>{const l=g.createLinearGradient(0,20,0,h-22);[[0,'#23315f'],[.45,'#7c6f9c'],[.68,'#e2a07c'],[1,'#3a3350']].forEach(q=>l.addColorStop(...q));g.fillStyle=l;g.fillRect(34,20,140,86);g.save();g.beginPath();g.rect(34,20,140,86);g.clip();[['#54507c',74,16],['#37355c',86,14],['#1c1d38',98,10]].forEach(([c,y,a],k)=>{g.fillStyle=c;g.beginPath();g.moveTo(34,110);for(let x=34;x<=176;x+=7)g.lineTo(x,y+Math.sin(x*.07+k*2)*a*.4+Math.sin(x*.19+k)*a*.3);g.lineTo(176,110);g.fill()});for(let i=0;i<9;i++){g.globalAlpha=.4;goccia(40+Q()*130,30+Q()*26,14+Q()*12,2+Q()*2,0,'#f3c9b4')}g.globalAlpha=1;g.restore();
  g.fillStyle='#1b1e29';g.fillRect(0,0,w,11);g.fillRect(0,h-13,w,13);for(let i=0;i<9;i++){g.fillStyle=['#596079','#3f7fd0','#c9543f'][i%3];g.fillRect(184,22+i*10,8,7);g.fillStyle='#4a5066';g.fillRect(196,24+i*10,28+Q()*26,3)}for(let i=0;i<7;i++){g.fillStyle=['#4f8fe0','#e0b040','#5ab07a','#c95a4a'][i%4];g.fillRect(84+i*13,h-10,7,7)}g.fillStyle='#d8dbe6';g.fillRect(34,h-26,46,3);g.fillStyle='#d5463c';g.fillRect(34,h-31,90,2)});
cella('tablet','#10151f',(w,h)=>{g.fillStyle='#1b2433';g.fillRect(0,0,w,12);for(let i=0;i<14;i++){const x=8+i%5*32,y=20+(i/5|0)*26;g.fillStyle='#202b3d';g.fillRect(x,y,28,20);g.fillStyle=['#d9b13a','#5fa8c9','#c9563f','#7cb46a'][i%4];g.fillRect(x+3,y+4,16,3);g.fillStyle='#8fa0b8';g.fillRect(x+3,y+11,10,3)}g.fillStyle='#18202d';g.fillRect(172,16,80,h-20);for(let i=0;i<5;i++){g.fillStyle='#5b6a82';g.fillRect(178,24+i*9,34+Q()*24,3)}g.fillStyle='#2f9e6e';g.fillRect(178,h-24,32,13);g.fillStyle='#3a74d8';g.fillRect(214,h-24,32,13)});
[['#f1f0ea','#3f8f4a','#d8667a'],['#7d2026','#d9a93a','#f1e7cf'],['#f3efe6','#2458ac','#7fb6e0'],['#f0b52c','#d8541f','#f7f1dc']].forEach(([a,b,c],k)=>cella('et'+k,a,(w,h)=>{[0,128].forEach(o=>{g.fillStyle=b;g.beginPath();g.moveTo(o,h*.62);g.bezierCurveTo(o+40,h*.2,o+80,h*.95,o+128,h*.5);g.lineTo(o+128,h);g.lineTo(o,h);g.fill();goccia(o+64,h*.38,17,13,0,c);goccia(o+64,h*.38,11,8,0,a);linea([[o+22,h*.2],[o+36,h*.2]],b,3);linea([[o+92,h*.2],[o+110,h*.2]],b,3)});g.fillStyle=c;g.fillRect(0,0,w,3);g.fillRect(0,h-3,w,3)}));
/* stoffe, adesivi, tastiera, scatole (giro 158) */
Object.assign(CEL,{tigre:[0,1024,256,256],scozzese:[256,1024,256,256],borse:[512,1024,256,256],adesivi:[768,1024,256,256],tasti:[0,1280,256,96],risma:[0,1376,256,64],libri:[0,1440,256,96],pacco:[256,1280,128,128],pacco2:[384,1280,128,128],rose:[256,1408,256,128],banco:[512,1280,256,256],onda:[768,1280,256,128],foglio:[768,1408,128,128],placca:[896,1408,128,128]});
cella('tigre','#6b5140',(w,h)=>{fasce(w,h,30,['#7a5f4b','#5a4233'],.4);for(let r=0;r<17;r++)for(let i=0;i<7;i++){const x=(i+(r%2)*.5+Q()*.35)*w/7,y=(r+.3+Q()*.5)*h/17,l=16+Q()*22,b=5+Q()*8,z=(Q()<.5?-1:1)*(4+Q()*6);giro(w,()=>{g.fillStyle='#14100e';g.beginPath();g.moveTo(x-l,y+z);g.quadraticCurveTo(x-l*.3,y-b*.6,x+l,y-z*.6);g.quadraticCurveTo(x,y+b*.55,x-l,y+z);g.fill()})}});
cella('scozzese','#13201f',(w,h)=>{[[0,22,'#1d3431'],[64,30,'#0b1212'],[118,14,'#24403a'],[160,34,'#0c1515'],[214,16,'#1a2c3c']].forEach(([a,l,c])=>{g.globalAlpha=.75;g.fillStyle=c;g.fillRect(a,0,l,h);g.fillRect(0,a,w,l)});g.globalAlpha=.5;[40,140,236].forEach(a=>{g.fillStyle='#3b5a55';g.fillRect(a,0,2,h);g.fillRect(0,a,w,2)});g.globalAlpha=1});
/* quattro borse di tela: stampe inventate */
cella('borse','#e3cda6',(w,h)=>{for(let i=0;i<900;i++){g.globalAlpha=.09;g.fillStyle=Q()<.5?'#a98b5c':'#fff4da';g.fillRect(Q()*w,Q()*h,Q()<.5?18:1.4,Q()<.5?1.2:16)}g.globalAlpha=1;
  g.fillStyle='#e2683a';[[26,52,70,9],[26,66,54,9],[26,82,62,5]].forEach(q=>g.fillRect(...q));goccia(64,34,11,11,0,'#e2683a');goccia(64,34,6,6,0,'#e3cda6');
  g.save();g.translate(128,0);g.fillStyle='#a8449a';g.fillRect(0,82,128,46);linea([[42,100],[42,46],[52,56],[62,46],[72,56],[82,46],[82,100],[42,100]],'#1d1a20',3);[56,66,76].forEach(y=>linea([[42,y+10],[82,y+10]],'#1d1a20',1.4));g.fillStyle='#a8449a';g.fillRect(22,16,84,13);g.restore();
  g.save();g.translate(0,128);g.strokeStyle='#3a86b8';g.lineWidth=5;for(let i=0;i<4;i++){g.beginPath();g.arc(64,58,12+i*9,.3+i,4.6+i);g.stroke()}g.restore();
  g.save();g.translate(128,128);linea([[64,92],[64,40]],'#3c5b34',3);for(let i=0;i<5;i++)[-1,1].forEach(k=>goccia(64+k*13,48+i*10,12,4.4,k*-.6,'#4c7440'));g.restore()});
cella('adesivi','#e9e7e0',(w,h)=>{const T=(x,y,a,f)=>{g.save();g.translate(x,y);g.rotate(a);f();g.restore()},scritta=(l,c,n=2)=>{g.fillStyle=c;for(let r=0;r<n;r++){let x=-l/2;while(x<l/2-3){const q=3+Q()*7;g.fillRect(x,-n*4.4+r*9,q,6);x+=q+2}}};
  T(38,44,.03,()=>{g.fillStyle='#17171a';g.fillRect(-27,-33,54,66);scritta(44,'#e9e7e0',4)});T(100,34,-.1,()=>{for(let i=0;i<5;i++)linea([[-26+i*12,-14],[-18+i*11,12],[-10+i*12,-8]],'#26262a',3)});T(98,82,.06,()=>{g.fillStyle='#e0913a';g.fillRect(-24,-17,48,34);scritta(38,'#26201a',2)});
  T(168,42,.05,()=>{for(let i=0;i<9;i++)linea([[-34+i*8,-16+Q()*8],[-28+i*8,16-Q()*8]],'#3a3a40',3.4)});T(225,30,-.05,()=>{g.fillStyle='#17171a';g.fillRect(-24,-11,48,22);scritta(40,'#f1efe8',1)});
  [[170,96,20,'#17171a','#c9a25c'],[214,92,21,'#f4f2ea','#2a2a30'],[52,118,18,'#c2463a','#f4e9d0'],[232,140,20,'#2e6f8e','#f1efe8'],[120,140,19,'#17171a','#7aa65a'],[180,150,22,'#5d9ab0','#f1efe8']].forEach(([x,y,r,a,b],i)=>{goccia(x,y,r,r,0,a);g.strokeStyle=b;g.lineWidth=2;g.beginPath();g.arc(x,y,r*.8,0,7);g.stroke();for(let k=0;k<6;k++){const f=k*PI/3+i;linea([[x+Math.cos(f)*r*.2,y+Math.sin(f)*r*.2],[x+Math.cos(f+.5)*r*.6,y+Math.sin(f+.5)*r*.6]],b,2.4)}});
  T(60,180,.08,()=>{g.fillStyle='#3d79b5';g.fillRect(-20,-14,40,28);scritta(32,'#fff',2)});T(130,196,-.12,()=>{g.fillStyle='#d8c42c';g.fillRect(-16,-20,32,40);goccia(0,-3,9,9,0,'#17171a')});T(206,204,.05,()=>{g.fillStyle='#f6f4ee';g.fillRect(-28,-16,56,32);scritta(46,'#3a3a40',3)})});
cella('tasti','#141416',(w,h)=>{const L=[1,14,14,14,13,8];for(let r=0;r<6;r++){const n=r===5?8:15,y=5+r*15;let x=4;for(let i=0;i<n;i++){const q=r===5?(i===3?70:12.4):10.6;g.fillStyle='#2c2d31';g.fillRect(x,y,q,12);g.fillStyle='#38393e';g.fillRect(x+1,y,q-2,8);g.fillStyle='rgba(225,228,235,.75)';if(!(r===5&&i===3))g.fillRect(x+3,y+3,2.6,2.6);x+=q+1.6}for(let i=0;i<4;i++){g.fillStyle='#303136';g.fillRect(196+i*14,y,12,12);g.fillStyle='rgba(225,228,235,.7)';g.fillRect(200+i*14,y+3,2.6,2.6)}}});
cella('risma','#f3f2ee',(w,h)=>{g.fillStyle='#7a3f8c';g.fillRect(0,0,92,h);g.fillStyle='#f3f2ee';[[12,16,58,7],[12,30,66,7],[12,46,40,4]].forEach(q=>g.fillRect(...q));g.fillStyle='#e0693a';g.beginPath();g.moveTo(112,46);g.lineTo(136,14);g.lineTo(140,34);g.lineTo(160,30);g.lineTo(126,52);g.fill();for(let i=0;i<26;i++){g.fillStyle='#1a1a1c';g.fillRect(200+i*1.8,14,Q()<.5?.7:1.3,34)}});
cella('libri','#2a2620',(w,h)=>{let x=0;while(x<w){const q=8+Q()*16,c=['#a8342e','#2f5fa0','#d8b23a','#e8e4d8','#3f7a4c','#c9653a','#23252c'][Q()*7|0];g.fillStyle=c;g.fillRect(x,Q()*14,q-1,h);g.fillStyle='rgba(255,255,255,.7)';g.fillRect(x+q*.3,24+Q()*10,q*.35,30);x+=q}});
const barre=(x,y,l,h)=>{g.fillStyle='#17171a';for(let i=0;i<l;i+=2)if(Q()<.62)g.fillRect(x+i,y,1.3,h)};
cella('pacco','#19191b',(w,h)=>{g.fillStyle='#b3282c';g.fillRect(0,h*.62,w,h*.38);g.save();g.translate(w*.52,h*.42);g.rotate(.12);g.fillStyle='#f1f0eb';g.fillRect(-44,-34,88,62);barre(-36,-26,50,16);[0,1,2,3].forEach(i=>{g.fillStyle='#3a3a40';g.fillRect(-36,-4+i*7,30+Q()*20,2.4)});for(let i=0;i<49;i++)if(Q()<.5){g.fillStyle='#17171a';g.fillRect(20+i%7*3,-24+(i/7|0)*3,3,3)}g.restore()});
cella('pacco2','#c9a274',(w,h)=>{fasce(w,h,20,['#d6b184','#b98f60'],.4);g.fillStyle='rgba(40,38,40,.88)';g.fillRect(0,h*.4,w,16);g.fillStyle='#e9e6dc';g.fillRect(12,14,40,24);barre(16,18,30,9)});
cella('rose','#efe9d8',(w,h)=>{for(let i=0;i<13;i++){const x=(i*37+Q()*16)%w,y=16+Q()*(h-32),r=9+Q()*7;giro(w,()=>{[-1,1].forEach(k=>goccia(x+k*r*1.2,y+r*.5,r*.8,r*.3,k*.5,'#4e6f3a'));goccia(x,y,r,r*.9,0,i%3?'#b8262c':'#d98a92');for(let k=0;k<3;k++){g.strokeStyle=i%3?'#7d141c':'#b8565f';g.lineWidth=1.3;g.beginPath();g.arc(x,y,r*(.25+k*.22),k,k+4);g.stroke()}})}});
cella('banco','#a87c49',(w,h)=>{for(let i=0;i<120;i++){const x=Q()*w;g.globalAlpha=.18;linea([[x,0],[x+(Q()-.5)*10,h*.5],[x+(Q()-.5)*8,h]],Q()<.5?'#6f4a24':'#c99a63',.8+Q()*2)}g.globalAlpha=1;for(let i=0;i<150;i++){g.globalAlpha=.75;const r=.6+Q()**3*5;goccia(Q()*w,Q()*h,r,r*(.5+Q()*.5),Q()*3,['#2f4a7a','#8a2a2a','#e8e2d0','#2a2a28','#c9a02c','#3f6b45','#5a3a22'][Q()*7|0])}for(let i=0;i<26;i++){g.globalAlpha=.4;const x=Q()*w,y=Q()*h,a=Q()*7;linea([[x,y],[x+Math.cos(a)*24,y+Math.sin(a)*24]],'#4a2f18',1)}g.globalAlpha=1});
cella('onda','#cfe0e2',(w,h)=>{for(let i=0;i<34;i++){g.globalAlpha=.5;const y=Q()*h;linea([[0,y],[w*.5,y+2],[w,y]],Q()<.5?'#8fb4c4':'#eef4f2',1+Q()*1.6)}g.globalAlpha=1;for(let i=0;i<240;i++){const t=Q(),x=30+t*190,y=h*.86-Math.sin(t*2.5)*h*.62+(Q()-.5)*(14+t*34),l=6+Q()*9;linea([[x,y],[x+l*.6,y-3],[x+l,y+(Q()-.5)*7]],['#4f7fb8','#7da6d0','#355f98','#a9c6de'][i%4],2+Q()*2.4)}for(let i=0;i<22;i++)goccia(70+Q()*160,h*(.62+Q()*.3),2+Q()*2.6,1.8+Q()*2,0,'#101418')});
cella('foglio','#f4f2ec',(w,h)=>{for(let i=0;i<15;i++){g.fillStyle='rgba(60,60,66,.55)';g.fillRect(16,16+i*6.6,40+Q()*52,1.6)}});
cella('placca','#1a1715',(w,h)=>{g.fillStyle='#a8261f';[[0,0],[w,0],[0,h],[w,h]].forEach(([x,y])=>{g.beginPath();g.moveTo(x,y);g.lineTo(x+(x?-26:26),y);g.lineTo(x,y+(y?-26:26));g.fill()});for(let i=0;i<9;i++){const f=i*.7;goccia(64+Math.cos(f)*20,64+Math.sin(f)*28,11,6,f,i%2?'#b9b4a8':'#8b867c')}goccia(64,64,11,15,0,'#d3cec2')});
sm=smV;
const MAPPA=new THREE.CanvasTexture(tela);MAPPA.colorSpace=THREE.SRGBColorSpace;MAPPA.anisotropy=4;

/* ---------- il tornio ---------- */
const V=[],N=[],U=[],TI=[],DA=[],I=[],col=new THREE.Color(),r8=x=>Math.max(0,Math.min(255,Math.round(x*255)));
/* posto del pezzo che si sta facendo: centro sul ripiano, quota, giro, luce che ci arriva; specchio: copia capovolta sotto il fondo */
const VX=2.35,VZ=-.885,PO={},posto=o=>{Object.assign(PO,{u:0,d:0,y:0,ry:0,l:1,X:VX,Z:VZ,fine:0},o);if(o.giro!==undefined)PO.ry=1.5*PI-o.giro;segna();return PO},
  /* nel gioco della gatta ogni posto() comincia un pezzo (userData.parti, come in pezzi(); gatta/riconosci.js) */
  PAR=[],segna=()=>{if(window.GIOCO)PAR.push([I.length,0,false,0,false])};posto({});
let gRy=NaN,gS=0,gC=1;const TINTE=new Map(),vert=(x,y,z,nx,ny,nz,uv,c,om,ru,ri,to,ac=0)=>{if(PO.ry!==gRy){gRy=PO.ry;gS=Math.sin(gRy);gC=Math.cos(gRy)}const s=gS,k=gC,X=x*k-z*s+PO.u,Z=x*s+z*k+PO.d;V.push(PO.X-Z,PO.y+y,PO.Z+X);const a=nx*k-nz*s,b=nx*s+nz*k;N.push(-b,ny,a);U.push(uv[0],uv[1]);
  let q=TINTE.get(c);if(!q){col.set(c);TINTE.set(c,q=[r8(Math.sqrt(col.r)),r8(Math.sqrt(col.g)),r8(Math.sqrt(col.b))])}TI.push(q[0],q[1],q[2],r8(om*PO.l));DA.push(r8(ru),r8(ri),r8(to),r8(ac))};
const uvDi=(k,u,v)=>{const [x,y,w,h]=CEL[k];return[(x+2+u*(w-4))/1024,1-(y+2+(1-v)*(h-4))/1536]};
/* striscia di anelli [r, h, …]: griglia chiusa in tondo; le normali vengono dai vicini, dopo le deformazioni */
const rete=(P,seg,righe,info)=>{const k0=V.length/3;
  for(let j=0;j<righe;j++){const R=P[j],S=P[j?j-1:0],G=P[j<righe-1?j+1:j];for(let i=0;i<=seg;i++){const k=i===seg?0:i,p=R[k],a=R[k?k-1:seg-1],b=R[k===seg-1?0:k+1],c=S[k],d=G[k],ex=b[0]-a[0],ey=b[1]-a[1],ez=b[2]-a[2],fx=d[0]-c[0],fy=d[1]-c[1],fz=d[2]-c[2];
      let x=fy*ez-fz*ey,y=fz*ex-fx*ez,z=fx*ey-fy*ex,l=Math.sqrt(x*x+y*y+z*z);const q=info(j,i/seg,p);if(l<1e-12){x=0;y=q.su??1;z=0;l=1}vert(p[0],p[1],p[2],x/l,y/l,z/l,q.uv,q.c,q.om,q.ru,q.ri,q.to)}}
  for(let j=0;j<righe-1;j++)for(let i=0;i<seg;i++){const a=k0+j*(seg+1)+i,b=a+seg+1;I.push(a,b,a+1,a+1,b,b+1)}};
/* smalti: cella, tinta, colore dove lo smalto è sottile (labbro), ruvidezza, riflesso, segni del tornio */
const sm1=(k,c=0xffffff,l=c,o={})=>({k,c,l,ru:.2,ri:1,to:.5,...o}),
  B1=sm1('bianco',0xf6f5f1,0xe0d2c0),B2=sm1('bianco',0xeef1f4,0xdcd2c6),B3=sm1('bianco',0xf3eee4,0xd8c6b0),CO=sm1('cotto',0xb27c54,0x9c6540),CO2=sm1('cotto',0x9c6340,0x84502f,{ri:.8}),TE=sm1('grezzo',0xb07a55,0xa06a45,{ri:.35,ru:.5}),
  NE=sm1('tinta',0x1d1c1f,0x4a3428),RO=sm1('tinta',0xa8161b,0x7c1014),IN=sm1('cotto',0x9a5b3a,0x8a4c2e,{ri:.7}),IB=sm1('bianco',0xf0eee8,0xd9d2c6),D=(k,o)=>sm1(k,0xffffff,0xffffff,o);
/* p: profilo esterno [raggio 0–1, quota 0–1] dal piede al labbro; R e H in metri. onda: [numero, quanto sporge, quanto sale], becco: verso che direzione (radianti, π/2 = chi guarda),
   storto: quanto è ovale, chiuso: senza bocca, dentro: smalto interno, alto: l'interno si dipinge visto dall'alto, tutto: dall'alto anche fuori (piatti), mano: irregolarità */
function vaso({p,R,H,f=B1,dentro=f,sp=.0045,seg=26,n=11,onda,becco,storto=.012,chiuso,alto,tutto,mano=.012,quadro}){if(PAR.length)PAR[PAR.length-1][1]=1;
  /* quanti spicchi e anelli: meno in seconda e terza fila, che si vedono appena (la vetrina intera sta sotto i 100 000 triangoli) */
  const fine=PO.fine||(PO.d<-.06?.58:PO.d<.045?.7:.85);seg=Math.max(12,Math.round(seg*fine));n=Math.max(4,Math.round(n*(.5+fine*.4)));if(quadro)seg=32;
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
const geo=(q,s,{om=1,uv}={})=>{const k0=V.length/3,a=q.attributes.position,b=q.attributes.normal,c=q.attributes.uv;for(let i=0;i<a.count;i++)vert(a.getX(i),a.getY(i),a.getZ(i),b.getX(i),b.getY(i),b.getZ(i),uvDi(uv||s.k,uv?c.getX(i):c.getX(i)*.9+.05,uv?c.getY(i):.3+.4*c.getY(i)),s.c,om,s.ru,s.ri,0,s.ac);if(q.index)for(let i=0;i<q.index.count;i++)I.push(k0+q.index.getX(i));else for(let i=0;i<a.count;i++)I.push(k0+i)};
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

/* chiude il mucchio in una mesh (via i triangoli schiacciati) e ricomincia */
const chiudi=(nome,m=SMALTO,padre=S)=>{const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(V,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));q.setAttribute('tinta',new THREE.BufferAttribute(new Uint8Array(TI),4,true));q.setAttribute('dati',new THREE.BufferAttribute(new Uint8Array(DA),4,true));
  const J=[],TR=[];let kp=0;for(let i=0;i<I.length;i+=3){while(kp<PAR.length&&PAR[kp][0]===i){const [,...d]=PAR[kp++];TR.push([J.length,0,...d])}const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,x=V[a],y=V[a+1],z=V[a+2],ex=V[b]-x,ey=V[b+1]-y,ez=V[b+2]-z,fx=V[c]-x,fy=V[c+1]-y,fz=V[c+2]-z,m=ey*fz-ez*fy,n=ez*fx-ex*fz,o=ex*fy-ey*fx;if(m*m+n*n+o*o>1e-20){J.push(I[i],I[i+1],I[i+2]);if(TR.length)TR[TR.length-1][1]+=3}}q.setIndex(J);PAR.length=0;[V,N,U,TI,DA,I].forEach(l=>{l.length=0});const o=metti(padre,q,m);o.name=nome;o.castShadow=o.receiveShadow=true;/* la vetrina è chiusa: lì niente si muove */if(TR.length&&nome!=='ceramiche')o.userData.parti=TR.filter(t=>t[1]);return o};

/* ---------- la stanza riflessa: una formula (coordinate della stanza) ---------- */
const {vec3,float,smoothstep,saturate}=T,W=T.positionWorld,PST=vec3(W.x.add(9.2).negate(),W.y,W.z.add(.52).negate()),GIORNO=T.uniform(1),
  LAMPADE=[[2.44,2.84,-1.4],[2.44,2.84,1.88],[-2.13,2.84,1.8],[-2.13,2.84,-1.42]];
/* a: quanto sfoca la ruvidezza oltre lo smalto (che è già nelle misure); l'energia resta la stessa, quindi la macchia larga è più debole */
const stanza=T.Fn(([ru])=>{const a=ru.sub(.2).max(0).toVar(),a4=a.pow(4).mul(2).toVar(),lob=(k,i)=>{const q=float(1).div(float(1).div(k).add(a4)).toVar();return[q,q.div(k).mul(i)]};const n=T.normalWorld,occhio=T.cameraPosition.sub(W).normalize(),rw=occhio.negate().reflect(n),r=vec3(rw.x.negate(),rw.y,rw.z.negate()).toVar(),P=PST.toVar(),
    s=T.mix(T.mix(vec3(.62,.55,.43),vec3(.30,.235,.15),smoothstep(.05,-.35,r.y)),vec3(.10,.088,.07),smoothstep(.35,.75,r.y)).mul(GIORNO.mul(.25).add(.75)).toVar();
  for(const q of LAMPADE){const l=vec3(...q).sub(P).toVar(),d2=l.dot(l).toVar(),c=r.dot(l.div(d2.sqrt())).sub(1).toVar();const [k1,i1]=lob(d2.mul(95),15),[k2,i2]=lob(d2.mul(9),1.5);s.addAssign(vec3(1,.86,.66).mul(c.mul(k1).exp().mul(i1).add(c.mul(k2).exp().mul(i2))))}
  /* la porta del Laboratorio e la finestrella della lunetta: rettangoli su un piano x = costante */
  for(const [x,y0,y1,z0,z1,k] of [[-3.18,0,2.3,-.4,.88,1],[-2.44,3.62,4.53,-.2,.68,1.6]]){const t=float(x).sub(P.x).div(r.x).toVar(),y=P.y.add(r.y.mul(t)),z=P.z.add(r.z.mul(t)),b=a.mul(1.4).add(.09),in1=(v,a,c)=>smoothstep(float(a).sub(b),float(a).add(b),v).mul(smoothstep(float(c).add(b),float(c).sub(b),v));
    s.addAssign(T.mix(vec3(1.5,1.15,.75).mul(k===1?1:.5),vec3(2.6,2.9,3.3).mul(k),GIORNO).mul(in1(y,y0,y1)).mul(in1(z,z0,z1)).mul(T.step(0,t)))}
  return s});
const taglio=()=>T.normalView.dot(T.positionViewDirection).abs().saturate().oneMinus();

/* ---------- materiali ---------- */
const ti=T.attribute('tinta','vec4'),da=T.attribute('dati','vec4'),LUCIDI=[];
/* dati: ruvidezza, quanto riflette, segni del tornio, quanto è acceso (schermi) */
const lucido=(mappa)=>{const m=new THREE.MeshStandardNodeMaterial({roughness:.2,metalness:0});m.name='smalto';const c=T.texture(mappa,T.uv()).rgb.mul(ti.rgb.mul(ti.rgb)).toVar();
  m.colorNode=T.vec4(c.mul(ti.a),1);m.roughnessNode=da.x;m.userData.riflette=[.55,.5,.44];m.userData.acceso=c.mul(da.w).mul(1.3);
  /* i segni delle dita sul tornio: anelli di pochi millimetri che piegano appena la normale; da lontano spariscono */
  const y=W.y.toVar(),f=saturate(float(1).sub(y.fwidth().mul(330))).mul(da.z),q=y.mul(820).add(W.x.mul(60)).add(W.z.mul(47)).sin().mul(.05).add(y.mul(330).add(W.z.mul(35)).sin().mul(.05)).mul(f);
  m.normalNode=T.normalView.add(T.cameraViewMatrix.mul(T.vec4(0,q,0,0)).xyz).normalize();LUCIDI.push(m);return m};
const SMALTO=lucido(MAPPA);
/* vetro e plastica trasparente: ogni punto ha la sua velatura (attributo velo: colore e quanto copre); il riflesso si somma */
const ve=T.attribute('velo','vec4'),Fv=taglio().pow(5).mul(.9).add(.042).toVar(),VETRO=new THREE.MeshBasicNodeMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor});
VETRO.colorNode=T.vec4(ve.rgb.mul(ve.a).add(stanza(float(.2)).mul(Fv)),1);VETRO.opacityNode=saturate(ve.a.add(Fv.mul(.6)));VETRO.mrtNode=T.mrt({normal:T.vec4(T.normalView,0)});VETRO.name='vetro';VETRO.opacity=.2;   /* il valore vero è opacityNode; questo dice al calcolo della luce che si passa */
const vetri=()=>{const vp=[],vn=[],vv=[],vi=[],PV=[],A={ini:()=>{if(window.GIOCO)PV.push([vi.length,0,1,false,0,false]);return vp.length/3},pt:(x,y,z,a,b,c,velo)=>{vp.push(x,y,z);vn.push(a,b,c);vv.push(...velo)},tri:(...q)=>vi.push(...q),
    /* tornito attorno a (X, Z): profilo in metri [r, y] */
    giro:(prof,X,y,Z,seg,velo)=>{const k=A.ini(),n=prof.length;prof.forEach(([r,h],j)=>{const [r0,h0]=prof[Math.max(0,j-1)],[r1,h1]=prof[Math.min(n-1,j+1)],l=Math.hypot(r1-r0,h1-h0)||1,a=(h1-h0)/l,b=(r0-r1)/l;for(let i=0;i<=seg;i++){const f=i*2*PI/seg,c=Math.cos(f),s=Math.sin(f);A.pt(X+c*r,y+h,Z+s*r,c*a,b,s*a,velo)}});
      for(let j=0;j<n-1;j++)for(let i=0;i<seg;i++){const a=k+j*(seg+1)+i,b=a+seg+1;vi.push(a,b,a+1,a+1,b,b+1)}},
    chiudi:nome=>{const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(vp,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(vn,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(vp.length/3*2),2));q.setAttribute('velo',new THREE.Float32BufferAttribute(vv,4));q.setIndex(vi);
      const o=metti(S,q,VETRO,false);o.castShadow=o.receiveShadow=false;o.userData.senzaOmbra=true;o.name=nome;if(PV.length&&nome!=='vetri_vetrina'){PV.forEach((p,i)=>{p[1]=(PV[i+1]?.[0]??vi.length)-p[0]});o.userData.parti=PV}return o}};return A};
/* dopo che la luce della sala è pronta (studio.js): lo smalto e tutti gli oggetti fatti con pezzi() sommano il riflesso della stanza; negli angoli bui meno (aoNode) */
const lucida=altri=>{const nv=taglio().toVar();LUCIDI.forEach(m=>{m.emissiveNode=T.vec3(m.emissiveNode).add(stanza(da.x).mul(nv.pow(5).mul(.75).add(.05)).mul(da.y).mul(ti.a)).add(m.userData.acceso)});
  altri.forEach(m=>{const f0=T.mix(vec3(.04),T.diffuseColor.rgb.sqrt().mul(1.15),T.metalness.mul(T.metalness)).toVar(),lis=saturate(float(1).sub(T.roughness)).toVar();m.emissiveNode=T.vec3(m.emissiveNode).add(stanza(T.roughness).mul(f0.add(nv.pow(5).mul(lis.mul(lis)).mul(.7))).mul(lis.mul(.8).add(.2)).mul(T.mix(saturate(T.float(m.aoNode)),float(1),T.metalness.mul(.6))))})};
return{Q,CEL,V,N,U,TI,DA,I,PO,posto,vert,uvDi,rete,sm1,B1,B2,B3,CO,CO2,TE,NE,RO,IN,IB,D,vaso,geo,tubo,manico,punta,pumo,PR,v,SMER,chiudi,lucido,vetri,lucida,mix,sfuma,r8,col,tela,ora:g=>{GIORNO.value=g}}}
