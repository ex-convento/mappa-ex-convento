/* Studio, arredi (giro 143): posti e ingombri dallo scan, forme e colori dalle foto di Francesco (solo riferimento, non nel progetto).
   Marchi, scritte, nomi e ritratti non riportati: al loro posto righe, foglie e vasi disegnati qui. Ogni angolo è una mesh sola (pezzi).
   Nei gruppi «con» z viene verso chi guarda. Coordinate della stanza: vedi studio.js */
/* tutti insieme: uno dopo l'altro, col telefono, ogni file aspettava il precedente */
const [smalto,oggetti,angoli,vetrina]=(await Promise.all(['smalto','oggetti','angoli','vetrina'].map(f=>import(`./studio_${f}.js`+new URL(import.meta.url).search)))).map(m=>m.default);
export default function arredi(M){
  const {S,pezzi,THREE,metti,lato}=M,PI=Math.PI,Q=(s=>()=>((s=Math.imul(s^s>>>15,0x2c1b3c6d)+0x6d2b79f5|0)>>>0)/4294967296)(143),
    gruppo=(nome,f,l)=>{const p=pezzi();f(p);const o=p.mesh();o.castShadow=o.receiveShadow=true;if(l)lato(o,l);return o},so=(c,r=.5,u=.3,p=.2,a)=>({c,r,u,p,...a});
  const OSB=so(0xb98548,.72,.2,.15,{g:[0,0,1]}),COSTA=so(0x9a6c3a,.85,.3,.2,{g:[0,0,.6]}),PINO=so(0xd9ad66,.55,.3,.15,{g:[.6,0,0]}),PINOV=so(0xb98647,.6,.9,.3,{g:[.8,0,0]}),BETULLA=so(0xd8c3a0,.5,.12,.15,{g:[.45,0,0]}),
    NERO=so(0x17181a,.45),NEROF=so(0x1c1c1d,.55,.4,.35),SCHERMO=so(0x07090c,.14,0,.1),GRIGIO=so(0x74777a,.45,.3,.3,{m:.35}),ALLU=so(0xb7b9ba,.38,.2,.2,{m:.45}),CROMO=so(0xc9ccce,.25,.1,.2,{m:.75}),BIANCO=so(0xeceae3,.42,.3,.25),BIANCOV=so(0xe2dccb,.45,.6,.35),
    ROSSO=so(0xa3121b,.34,.15,.12),CART=so(0xb58a56,.92,.3,.3,{g:[0,1,0]}),CARTA=so(0xf0ede4,.8,.05,.1),INCH=so(0x2c2a28,.8,0,0),ACQUA=so(0xb9d2d6,.12,.05,.1),BLU=so(0x2457a8,.2,.05,.1),VERDE=so(0x7fa35c,.3,.1,.1),ARANCIO=so(0xd7772c,.35,.1,.1),BRUNO=so(0x3a1d10,.15,.05,.1),TAPPOR=so(0xe39aa4,.5,0,0),GIALLO=so(0xd9ac12,.45,.4,.3),TELA=so(0xdcc9a2,.95,.3,.05),NEROT=so(0x1d1d20,.96,.5,.1),PLAST=so(0xd6d6d2,.16,.1,.1);

  const LUCIDI=smalto(M),VE=(()=>{vetrina(M,LUCIDI,{gruppo,so,NEROF,NERO,CROMO,BIANCO});return oggetti(M,LUCIDI)})(),AN=angoli(M,LUCIDI,VE,so),PELLE=so(0x131314,.34,.1,.12),CR=so(0x868a8c,.08,.05,.05,{m:1}),GAMBA=so(0x7f8284,.42,.2,.2,{m:.35});

  /* ---------- pezzi che tornano ---------- */
  /* bottiglia (studio_oggetti.js): raggio, altezza, tipo; seg: spicchi (meno in seconda fila) */
  const Q0=(s=>()=>((s=(s*16807)%2147483647)/2147483647)*6)(77),bott=(p,x,y,z,r,h,tipo,seg=12,giro=Q0())=>VE.bottiglia(p.punto(x,y,z),r,h,{...VE.TIPI[tipo],seg,giro});
  const file=(p,x0,z0,nx,nz,dx,dz,f)=>{for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)f(x0+i*dx,z0+j*dz,i,j)};
  /* scatola di cartone: aperta con i lembi, o chiusa col nastro */
  const scat=(p,x,y,z,w,h,d,ry=0,aperta=false,s=CART)=>p.con(x,y,z,ry,p=>{if(!aperta){p.b(w,h,d,s,0,0,0);p.b(.05,.002,d*.99,so(0xc9ad7c,.4),0,h,0);return}
    p.b(w,.006,d,s,0,0,0);[-1,1].forEach(k=>{p.b(.005,h,d,s,k*w/2,0,0);p.b(w,h,.005,s,0,0,k*d/2);p.b(.005,d*.42,d*.96,s,k*w/2,h,0,[0,0,-k*.95]);p.b(w*.96,w*.38,.005,s,0,h,k*d/2,[0,k*1.15,0])})});
  const righe=(p,w,h,n,s=INCH)=>{for(let i=0;i<n;i++){const l=w*(.45+Q()*.4);p.b(l,h*.045,.001,s,-w*.42+l/2,h*(.86-i*.72/n),.0015)}};
  /* foglio appoggiato in piano */
  const foglio=(p,x,y,z,w,d,ry=0,s=CARTA)=>p.b(w,.0015,d,s,x,y,z,[ry]);

  /* ---------- immagini piatte in una tela sola: telo dei disegni, rosoni del bancone, fiori secchi, piatto, quadro ---------- */
  const tela=document.createElement('canvas');tela.width=1024;tela.height=512;const g=tela.getContext('2d');
  const CEL={telo:[0,0,512,512],rosone:[512,0,256,256],quadro:[768,0,256,320],fiori:[512,256,128,256],cuore:[640,256,128,128],uscita:[640,384,128,128],piatto:[768,320,192,192]};
  const inC=(k,f)=>{const [x,y,w,h]=CEL[k];g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);f(w,h);g.restore()},linea=(pt,c,l)=>{g.strokeStyle=c;g.lineWidth=l;g.lineCap=g.lineJoin='round';g.beginPath();pt.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()};
  inC('telo',(w,h)=>{g.fillStyle='#14151f';g.fillRect(0,0,w,h);[.33,.66].forEach(k=>linea([[w*k,0],[w*k,h]],'rgba(60,62,80,.6)',2));linea([[0,h*.5],[w,h*.5]],'rgba(60,62,80,.6)',2);
    const POSTI=[[80,95,1],[170,80,0],[262,88,2],[358,70,3],[440,110,4],[70,230,1],[165,215,3],[250,205,0],[345,170,4],[415,235,2],[190,330,4],[285,300,1],[270,390,3],[215,440,2],[335,440,0]];
    POSTI.forEach(([x,y,t],i)=>{g.save();g.translate(x,y);g.rotate((Q()-.5)*.35);const a=38+Q()*9,b=50+Q()*10;g.fillStyle=['#f2efe8','#ece8de','#f6f4ee'][i%3];g.beginPath();for(let k=0;k<=22;k++){const f=k/22*PI*2,r=1+.09*Math.sin(f*3+i)+.05*Math.sin(f*5+i*2);g[k?'lineTo':'moveTo'](Math.cos(f)*a*r,Math.sin(f)*b*r)}g.fill();
      const c=['#2b2b30','#2b2b30','#c2282f','#2b2b30','#2f62b5'][t];
      if(t===0||t===3){linea([[0,b*.75],[0,-b*.7]],c,2);for(let k=-3;k<4;k++)[-1,1].forEach(s=>linea([[0,k*11],[s*11,k*11-9],[s*20,k*11-10]],c,1.8))}   /* foglia */
      else if(t===1){linea([[-10,-b*.6],[-8,-b*.35],[-22,-4],[-14,b*.55],[14,b*.55],[22,-4],[8,-b*.35],[10,-b*.6],[-10,-b*.6]],c,2.4);linea([[-21,2],[21,2]],c,1.6);linea([[-19,14],[19,14]],c,1.6)}   /* vaso */
      else if(t===2){linea([[-20,20],[-18,-16],[-9,-7],[9,-7],[18,-16],[20,20],[0,30],[-20,20]],c,2.6);[-8,8].forEach(q=>linea([[q,5],[q,8]],c,3.4));[-1,1].forEach(q=>linea([[q*6,16],[q*24,13]],c,1.4))}   /* gatto */
      else{for(let k=0;k<8;k++){const f=k*PI/4;linea([[Math.cos(f)*7,Math.sin(f)*7],[Math.cos(f+.25)*22,Math.sin(f+.25)*22],[Math.cos(f+.5)*7,Math.sin(f+.5)*7]],k%2?'#e0b21e':c,2.2)}}   /* fiore */
      g.restore()});linea([[4,4],[w-4,4]],'rgba(120,120,130,.5)',3)});
  /* rosone di pizzo dipinto a mascherina */
  inC('rosone',(w,h)=>{const c='#48aaa6';g.translate(w/2,h/2);g.fillStyle=c;g.strokeStyle=c;const pet=(n,r0,r1,l,o=0)=>{for(let i=0;i<n;i++){g.save();g.rotate((i+o)*2*PI/n);g.beginPath();g.moveTo(r0,0);g.quadraticCurveTo((r0+r1)/2,l,r1,0);g.quadraticCurveTo((r0+r1)/2,-l,r0,0);g.fill();g.restore()}},
    punti=(n,r,q,o=0)=>{for(let i=0;i<n;i++){const f=(i+o)*2*PI/n;g.beginPath();g.arc(Math.cos(f)*r,Math.sin(f)*r,q,0,7);g.fill()}},giro=(r,l)=>{g.lineWidth=l;g.beginPath();g.arc(0,0,r,0,7);g.stroke()};
    punti(1,0,9);pet(10,10,40,12);giro(43,4);punti(18,52,7);pet(14,58,90,19);punti(14,74,6.5,.5);giro(92,4);punti(30,101,7);pet(22,100,126,17);punti(22,117,5.5,.5);
    /* la vernice non ha preso nelle fessure tra le scaglie (foto) */
    g.globalCompositeOperation='destination-out';let s=5;const R=()=>((s=(s*16807)%2147483647)/2147483647);for(let i=0;i<420;i++){const x=(R()-.5)*w,y=(R()-.5)*h,l=5+R()*22,a=(R()-.5)*(R()<.7?1.5:3.1);linea([[x,y],[x+Math.cos(a)*l*.5,y+Math.sin(a)*l*.5+1],[x+Math.cos(a)*l,y+Math.sin(a)*l]],'#000',.7+R()*1.5)}});
  inC('quadro',(w,h)=>{let s=7;const R=()=>((s=(s*16807)%2147483647)/2147483647),cur=(p,c,l)=>{g.strokeStyle=c;g.lineWidth=l;g.lineCap='round';g.beginPath();g.moveTo(...p[0]);g.bezierCurveTo(...p[1],...p[2],...p[3]);g.stroke()};g.fillStyle='#bdb491';g.fillRect(0,0,w,h);
    for(let i=0;i<230;i++){const x=R()*w,y=R()*h,a=-1.2+R()*.7,l=14+R()*46;linea([[x,y],[x+Math.cos(a)*l,y+Math.sin(a)*l]],`rgba(${R()<.45?'104,100,78':'224,217,186'},${.10+R()*.22})`,2+R()*7)}
    /* un manto di capelli scuri che scende, dipinto a pennellate */
    for(let k=0;k<2;k++)for(let i=0;i<46;i++){const t=(i+R())/46,q=(t-.5)*2,x0=w*(.5+q*.10),x1=w*(.5+q*.30+(R()-.5)*.04),x2=w*(.5+q*.24+(R()-.5)*.08),x3=w*(.5+q*.34+(R()-.5)*.14);if(k&&Math.abs(q)<.45)continue;cur([[x0,h*(.16+.05*Math.abs(q))],[x1,h*.28],[x2+Math.sin(i)*8,h*.6],[x3,h*(.9+R()*.1)]],`rgba(${k?'22,20,18':'58,54,46'},${k?.55:.35})`,1+R()*(k?4:6))}
    for(let i=0;i<14;i++){const x=w*(.40+R()*.2);cur([[x,h*.36],[x+(R()-.5)*8,h*.42],[x+(R()-.5)*8,h*.5],[x+(R()-.5)*14,h*(.55+R()*.1)]],'rgba(214,206,176,.5)',5+R()*8)}
    /* tocchi e colature di rosso */
    for(let i=0;i<9;i++){const x=w*(.1+R()*.8),y=h*(.04+R()*.2),a=R()*3,l=10+R()*26;linea([[x,y],[x+Math.cos(a)*l*.5,y+Math.sin(a)*l*.5+3],[x+Math.cos(a)*l,y+Math.sin(a)*l]],'rgba(160,32,30,.62)',4+R()*7);linea([[x,y],[x+1,y+20+R()*40]],'rgba(160,32,30,.5)',1.5)}});
  const steccato=(w,h,f)=>{g.fillStyle='#ded8c4';g.fillRect(0,0,w,h);f();linea([[2,2],[w-2,2],[w-2,h-2],[2,h-2],[2,2]],'#2b2622',5)};
  inC('fiori',(w,h)=>steccato(w,h,()=>{linea([[60,h-14],[56,120],[46,70]],'#6b5a35',2.5);linea([[60,h-30],[78,150],[88,112]],'#6b5a35',2);for(let i=0;i<14;i++){const f=i*PI/7;linea([[46,56],[46+Math.cos(f)*22,56+Math.sin(f)*20]],'#96744a',2.5);if(i%2)linea([[88,104],[88+Math.cos(f)*11,104+Math.sin(f)*11]],'#7c5a36',2.5)}}));
  inC('cuore',(w,h)=>steccato(w,h,()=>{g.fillStyle='#8a6a45';g.beginPath();g.moveTo(64,98);g.quadraticCurveTo(26,62,42,42);g.quadraticCurveTo(56,30,64,48);g.quadraticCurveTo(74,30,88,42);g.quadraticCurveTo(102,62,64,98);g.fill()}));
  /* cartello dell'uscita: pittogramma, senza testo */
  inC('uscita',(w,h)=>{g.fillStyle='#0b7a4b';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(84,30,28,66);g.beginPath();g.arc(42,34,7,0,7);g.fill();linea([[40,46],[36,66],[48,78],[44,96]],'#fff',8);linea([[36,66],[22,84]],'#fff',7);linea([[39,48],[54,58]],'#fff',5);linea([[60,64],[76,64]],'#fff',5);linea([[69,57],[76,64],[69,71]],'#fff',5);g.fillRect(0,h-20,w,20)});
  inC('piatto',(w,h)=>{g.translate(w/2,h/2);g.fillStyle='#f1efe9';g.beginPath();g.arc(0,0,95,0,7);g.fill();for(let i=0;i<40;i++){g.save();g.rotate(i*PI/20);g.fillStyle='#33618f';g.beginPath();g.moveTo(94,-7);g.lineTo(80,0);g.lineTo(94,7);g.fill();g.restore()}for(let i=0;i<22;i++){g.save();g.rotate(i*PI/11);g.strokeStyle='#5b86ae';g.lineWidth=2;g.beginPath();g.arc(66,0,6,.3,4.6);g.stroke();g.beginPath();g.arc(55,5,3.6,2.4,7);g.stroke();g.fillStyle='#7ba0c2';g.beginPath();g.ellipse(61,-8,4,1.6,.6,0,7);g.fill();g.restore()}g.strokeStyle='#8fb0cc';g.lineWidth=1.4;[47,76].forEach(r=>{g.beginPath();g.arc(0,0,r,0,7);g.stroke()})});
  const TT=new THREE.CanvasTexture(tela);TT.colorSpace=THREE.SRGBColorSpace;TT.anisotropy=4;
  const MD=new THREE.MeshStandardNodeMaterial({map:TT,roughness:.85,alphaTest:.5,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:-3});MD.name='disegni';
  /* riquadro della tela su un piano: centro, misure, giro [y, x, z]; tagli: parte della cella [u0, v0, u1, v1] (0–1, v dall'alto) */
  const PIANI={};const figura=(k,l,x,y,z,w,h,[ry=0,rx=0,rz=0]=[],[u0,v0,u1,v1]=[0,0,1,1])=>{const [cx,cy,cw,ch]=CEL[k],q=new THREE.PlaneGeometry(w,h),uv=q.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,(cx+(u0+uv.getX(i)*(u1-u0))*cw)/1024,1-(cy+(v0+(1-uv.getY(i))*(v1-v0))*ch)/512);q.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z));(PIANI[l]??=[]).push(q)};

  /* ---------- 1. bancone di truciolato con i rosoni ---------- */
  gruppo('bancone',p=>{const x0=-.05,x1=2.0,zf=.75,h=1.05,sp=.022;
    /* tavole di truciolato: un mucchio a parte, con la sua tela */
    [[x1-x0,h-sp,sp,(x0+x1)/2,0,zf+sp/2],[sp,h-sp,.62,x0+sp/2,0,zf+.332],[sp,h-sp,.62,x1-sp/2,0,zf+.332],[x1-x0+.01,sp,.27,(x0+x1)/2,h-sp,zf+.13],[.32,sp,.42,x0+.155,h-sp,zf+.476],[.36,sp,.36,x1-.175,h-sp,zf+.446]].forEach(q=>VE.tavola(...q));LUCIDI.chiudi('truciolato',VE.OSB);
    p.b(x1-x0-.05,.026,.56,PINO,(x0+x1)/2,.82,zf+.46,0,.004);p.b(.02,.80,.5,so(0xcfc8b8,.6),.98,0,zf+.28);[.3,1.5].forEach(x=>p.b(.04,.04,.5,PINO,x,.78,zf+.4));
    /* sopra (foto del 24/12, giro 144): a sinistra di chi arriva alzata col piatto e bauletto, a destra tablet e terminale, bicchieri in mezzo */
    VE.alzata(1.80,h,zf+.17);
    p.con(1.76,h,zf+.47,PI+.15,p=>{const BA=so(0x6a4629,.38,.6,.2,{g:[.7,0,0]}),CU=so(0x6e2018,.35,.2,.1);p.b(.27,.13,.16,BA,0,0,0,0,.008);p.agg(new THREE.CylinderGeometry(.08,.08,.268,20,1,false,0,PI).rotateZ(PI/2).scale(1,.75,1).translate(0,.13,0),BA,0,0,0);[-.085,.085].forEach(x=>{p.b(.02,.134,.166,CU,x,-.001,0);p.agg(new THREE.CylinderGeometry(.083,.083,.02,20,1,true,0,PI).rotateZ(PI/2).scale(1,.75,1).translate(0,.13,0),CU,x,0,0)});p.b(.034,.03,.006,so(0x2a2420,.5,.2,.1,{m:.4}),0,.108,.083,0,.002);p.c(.006,.008,CROMO,0,.112,.086,{seg:10,rot:[0,PI/2]});p.b(.272,.003,.163,so(0x2f1d12,.8),0,.128,0);[-.13,.13].forEach(x=>[.0,.112].forEach(y=>p.b(.016,.016,.166,so(0x3a2a1c,.45,.1,.1,{m:.5}),x,y,0,0,.002)));p.tubo([[-.04,.19,0],[-.03,.22,0],[.03,.22,0],[.04,.19,0]],.006,CU,10)});
    p.con(.13,h,zf+.34,PI+.5,p=>{p.b(.27,.18,.009,NERO,0,.005,0,[0,-.3]);VE.schermo('tablet',p.punto(0,.0915,-.0195),.252,.158,PI+.5,-.3);p.b(.24,.004,.1,NERO,0,0,-.06)});
    p.con(.24,h,zf+.17,PI+.35,p=>{p.b(.095,.026,.115,BIANCO,0,0,0,0,.012);p.b(.095,.034,.05,BIANCO,0,.008,-.034,0,.014);p.b(.076,.003,.066,SCHERMO,0,.0305,.012,[0,.2],.001);p.b(.05,.001,.036,so(0x2f3f58,.3),0,.0325,.014,[0,.2])});
    VE.bicchieri(1.05,h,zf+.2,9);VE.bicchieri(1.13,h,zf+.215,4);
    /* sul piano di lavoro */
    const y=.846;p.b(.42,.1,.4,NEROF,1.55,y,zf+.5,0,.006);p.b(.36,.045,.004,so(0x2a2b2d,.5),1.55,y+.028,zf+.702);p.c(.012,.008,CROMO,1.55,y+.05,zf+.703,{seg:10,rot:[0,PI/2]});foglio(p,1.62,y+.1,zf+.45,.1,.07,.2,ARANCIO);foglio(p,1.46,y+.1,zf+.42,.15,.09,-.2);
    bott(p,.62,y,zf+.48,.033,.24,'blu',18);
    foglio(p,.8,y,zf+.55,.15,.2,.25);p.t([[0,0],[.06,0],[.07,.06],[.073,.065],[0,.066]],so(0xe8d56a,.4),.42,y,zf+.42,1,{seg:16});p.c(.045,.11,so(0xe3b9a0,.6),1.86,y,zf+.5,{seg:14});scat(p,.2,y,zf+.38,.1,.16,.06,.2,false,CARTA);
    /* sotto: casse e bottiglie */
    scat(p,.27,0,zf+.4,.36,.3,.3,.1,true,so(0x2a2826,.8,.3));scat(p,.72,0,zf+.33,.3,.24,.26,-.1,true);
    file(p,1.12,zf+.2,6,3,.085,.09,(x,z,i,j)=>bott(p,x,0,z,.038,.3,i<3?'acqua':i<5?'limone':'arancia',j===2?14:9));file(p,.2,zf+.5,3,1,.08,.1,(x,z)=>bott(p,x,.0,z+.04,.036,.29,'acqua'))});
  {const f=(x,y,a)=>figura('rosone','',x,y,.747,.38,.38*(a[3]-a[1]),[PI,0,0],a),I=[0,0,1,1],GIU=[0,.5,1,1];
    f(1.37,.52,I);f(.5,.24,I);f(1.80,1.05-.095,GIU);f(.36,1.05-.095,GIU);   /* i due in alto continuano sul piano */
    figura('rosone','',1.80,1.0525,.75+.095,.38,.19,[PI,-PI/2,0],GIU);figura('rosone','',.36,1.0525,.75+.095,.38,.19,[PI,-PI/2,0],GIU);figura('rosone','',.92,1.0525,.75+.13,.38,.24,[.0,-PI/2,0],[0,.18,1,.82]);
    figura('rosone','',-.053,.30,1.1,.36,.36,[-PI/2,0,0]);figura('rosone','',-.053,.95,1.16,.38,.19,[-PI/2,0,0],GIU);figura('rosone','',2.003,.55,1.05,.38,.38,[PI/2,0,0]);
    figura('piatto','',1.80,1.0595+.1,.92,.33,.33,[.4,-PI/2,0])}
  /* i due sgabelli neri con le gambe cromate a zeta, che prima erano nel Laboratorio */
  gruppo('sgabelli neri',p=>[[1.52,.42,-.5],[.98,.36,.65]].forEach(([x,z,ry])=>VE.sgabello(p,x,z,ry,{CR,PELLE})));

  /* ---------- 2. frigoriferi e congelatori ---------- */
  gruppo('frigo',p=>{
    /* vetrina delle bibite nella nicchia: la bocca aperta fa da vetro */
    p.con(-.335,0,2.3,PI,p=>{const w=.62,h=1.8,d=.6;p.b(w,.3,d,so(0x55585b,.45,.6),0,0,0,0,.02);p.b(w,.17,d,ALLU,0,h-.17,0,0,.03);p.b(w,h-.47,.03,so(0xd5d6d2,.4),0,.3,-d/2+.015);[-1,1].forEach(k=>{p.b(.035,h-.47,d,so(0x3a3d40,.32,.1,.1),k*(w/2-.0175),.3,0);p.b(.05,h-.4,.03,ALLU,k*(w/2-.025),.28,d/2,0,.01);p.b(.004,h-.5,.1,CARTA,k*(w/2-.037),.31,-.15)});p.b(w,.05,.03,ALLU,0,.28,d/2,0,.01);
      [.33,.62,.9,1.17,1.43].forEach((y,k)=>{p.b(w-.08,.008,d-.08,ALLU,0,y,0);p.b(w-.08,.03,.006,BIANCO,0,y,d/2-.04);const T=['frizzante','limone','arancia','cola','cola'][k];
        file(p,-.225,-.12,6,3,.09,.12,(x,z,i,j)=>bott(p,x,y+.008,z,.032,k===2?.185:k===0?.2:.23,k===1&&i%3===0?'acqua':T,j===2?14:8))});
      /* la porta: telaio nero, vetro che riflette, maniglia lunga; una riga di luce sotto il cielo */
      const q=(x,y,z)=>p.punto(x,y,z),o=q(-w/2+.05,.33,d/2+.012),a=q(w/2-.05,.33,d/2+.012),b=q(-w/2+.05,h-.18,d/2+.012),dif=(m,n)=>m.map((t,i)=>t-n[i]);VE.lastra(o,dif(a,o),dif(b,o),[.10,.13,.13,.10]);
      p.b(.014,.62,.02,CR,-w/2+.03,.75,d/2+.05,0,.005);[.78,1.33].forEach(y=>p.b(.012,.014,.04,CR,-w/2+.03,y,d/2+.03));const l=q(0,h-.195,d/2-.06);VE.schermo('tinta',l,w-.12,.014,PI,.5,1)});
    /* frigo basso bianco con le bottiglie d'acqua */
    p.con(.31,0,2.36,PI,p=>{p.b(.55,.82,.54,BIANCOV,0,.02,0,0,.012);p.b(.57,.03,.57,BIANCO,0,.84,.01,0,.008);p.b(.54,.004,.004,so(0x9b968a,.6),0,.76,.272);p.b(.16,.02,.001,INCH,-.05,.7,.272);[-.22,.22].forEach(x=>p.c(.015,.02,NERO,x,0,.22,{seg:8}));
      file(p,-.2,-.16,4,3,.075,.08,(x,z)=>bott(p,x,.87,z,.034,.25,'acqua',14));file(p,.12,-.16,2,3,.075,.08,(x,z)=>bott(p,x,.87,z,.034,.25,'frizzante',14))});
    /* congelatori contro il muro di ponente */
    p.con(2.33,0,1.43,-PI/2,p=>{p.b(.53,.84,.52,BIANCO,0,.02,0,0,.014);p.b(.52,.004,.003,so(0xa09c92,.6),0,.77,.262);p.b(.1,.02,.02,ALLU,-.2,.735,.268);p.b(.05,.02,.002,INCH,.0,.62,.262);
      p.b(.5,.045,.3,so(0x9a9c9c,.3,.4,.3,{m:.6}),0,.86,.03,0,.006);[-.12,.12].forEach(x=>p.c(.08,.012,NEROF,x,.905,.03,{seg:18}));[-.2,.2].forEach(x=>p.c(.016,.02,NERO,x,.88,.18,{seg:10,rot:[0,PI/2]}));
      p.t([[.02,0],[.1,0],[.1,.25],[.02,.25],[.02,0]],CARTA,-.12,.917,.03,1,{seg:22});AN.fiori(...p.punto(.13,.917,.05));
      p.s(.2,.08,.15,PLAST,.12,.86,-.19,{seme:4,ammacca:.5})});
    p.con(2.33,0,1.98,-PI/2,p=>{p.b(.55,.8,.52,BIANCOV,0,.03,0,0,.008);p.b(.56,.05,.53,BIANCO,0,.835,0,0,.006);AN.riquadro('adesivi',p.punto(0,.51,.2615),.54,.62,p.verso(0))});
    /* catino giallo */
    p.t([[0,.012],[.125,.012],[.17,.2],[.176,.205],[.176,.195],[.13,0],[0,0]],GIALLO,.86,0,2.05,1,{seg:24});p.s(.2,.08,.18,PLAST,.86,.06,2.05,{seme:7,ammacca:.7,carta:true})});
  gruppo('quadro elettrico',p=>{p.con(2.6,1.37,1.86,-PI/2,p=>{p.b(.32,.43,.03,BIANCO,0,0,.015,0,.008);p.b(.25,.33,.004,so(0x8f9698,.25),0,.05,.031);[.1,.19,.28].forEach(y=>p.b(.2,.03,.002,so(0x5d6366,.4),0,y+.02,.034))})},'ovest');
  /* listino in cornice e batacchio di ferro */
  gruppo('al muro sud',p=>{p.con(1.2,1.62,2.265,PI,p=>{p.b(.27,.46,.018,so(0x6e5138,.6,.3,.2,{g:[.6,0,0]}),0,0,.009);p.b(.235,.425,.003,CARTA,0,.0175,.019);p.con(0,.03,.02,0,p=>{p.b(.12,.016,.001,INCH,0,.36,.002);righe(p,.2,.33,8)})});
    p.con(-1.02,1.86,2.262,PI,p=>{p.c(.013,.02,CROMO,0,.23,.0,{seg:10,rot:[0,PI/2]});p.b(.012,.12,.008,GRIGIO,0,.12,.015);p.b(.11,.014,.008,GRIGIO,0,.13,.015,[0,0,.12]);p.t([[0,0],[.012,.04],[.02,.1],[0,.12]],GRIGIO,0,0,.018,1,{seg:7})});
    [[1.75,.35,.13,.09],[-1.75,1.25,.09,.09]].forEach(([x,y,w,h])=>p.b(w,h,.01,BIANCO,x,y,2.265,0,.003))},'sud');

  /* ---------- 3. scrivania con il computer, sgabello, ventilconvettore ---------- */
  gruppo('scrivania',p=>{p.con(-1.65,0,1.53,PI,p=>{const w=1.12,d=.56,h=.9;[-1,1].forEach(a=>[-1,1].forEach(b=>{p.b(.036,h,.036,NEROF,a*(w/2-.018),0,b*(d/2-.018));for(let y=.1;y<h;y+=.2)p.c(.006,.004,GRIGIO,a*(w/2-.018),y,b*(d/2+.001),{seg:6,rot:[0,PI/2]})}));[.07,.46].forEach(y=>{p.b(w-.02,.02,d-.02,NEROF,0,y+.02,0);[-1,1].forEach(b=>p.b(w,.045,.012,NEROF,0,y,b*(d/2-.006)))});[-1,1].forEach(b=>p.b(w,.045,.012,NEROF,0,h-.045,b*(d/2-.006)));[-1,1].forEach(a=>p.b(.012,.045,d,NEROF,a*(w/2-.006),h-.045,0));p.b(w+.02,.02,d+.03,PINO,0,h,0,0,.004);
      const y=h+.02;   /* sopra */
      p.con(-.3,y,-.03,.12,p=>{p.b(.3,.02,.24,NERO,0,0,0,0,.006);p.b(.05,.42,.04,NERO,0,.02,-.07);p.b(.54,.33,.03,NERO,0,.16,-.03,0,.006);VE.schermo('schermo',p.punto(0,.3325,-.0135),.515,.292,PI+.12,0,.75)});
      AN.scrivania(p,y,.5,.11,{BIANCO,NERO,CARTA,CART,ROSSO,BLU,GIALLO,PLAST,ALLU,BRUNO});
      /* borsa di stoffa appesa di lato */
      p.con(.6,.22,.1,-PI/2,p=>{p.b(.26,.3,.07,so(0x1d7a3c,.6),0,0,0,[0,.0,.03],.02);p.b(.264,.13,.074,ROSSO,0,.0,0,[0,0,.03],.02);p.tubo([[-.07,.3,.02],[-.03,.4,-.02],[.03,.4,-.02],[.07,.3,.02]],.007,so(0x1d7a3c,.6),10)})});
    /* secchio blu con lo zaino, cestino della carta */
    p.t([[0,.01],[.13,.01],[.16,.27],[.165,.275],[.165,.26],[.135,0],[0,0]],so(0x1c2f6e,.35),-2.38,0,1.18,1,{seg:20});p.s(.3,.42,.24,so(0x34353a,.9,.4),-2.38,.12,1.18,{seme:12,ammacca:.45});p.s(.12,.16,.12,GIALLO,-2.27,.16,1.12,{seme:13,ammacca:.6});
    p.t([[0,.01],[.1,.01],[.135,.29],[.14,.295],[.13,.29],[.096,.02],[0,.02]],so(0x2b2c2e,.6),-.92,0,1.86,1,{seg:18});p.t([[.137,.24],[.15,.3],[.13,.31],[.12,.22]],PLAST,-.92,0,1.86,1,{seg:14});p.s(.16,.1,.16,CARTA,-.92,.2,1.86,{seme:14,ammacca:.6,carta:true})});
  gruppo('ventilconvettore',p=>{p.b(.88,.5,.2,BIANCOV,-1.72,.14,2.165,0,.045);for(let i=0;i<9;i++)p.b(.7,.004,.008,so(0x8f8a7c,.6),-1.72,.6385,2.09+i*.017)},'sud');
  gruppo('sgabello',p=>p.con(-1.62,0,.88,2.7,p=>{const T=(q,n,r=.0125)=>p.tubo(VE.morbido(q,n),r,BIANCO,n);p.t([[0,.70],[.15,.70],[.172,.708],[.181,.724],[.178,.742],[.163,.752],[0,.755]],BIANCO,0,0,0,1,{seg:34});
    T([[-.23,0,-.17],[-.215,.25,-.165],[-.18,.52,-.15],[-.168,.68,-.13],[-.19,.80,-.12],[-.215,.88,-.14],[-.19,.945,-.185],[-.10,.968,-.215],[0,.965,-.222],[.10,.968,-.215],[.19,.945,-.185],[.215,.88,-.14],[.19,.80,-.12],[.168,.68,-.13],[.18,.52,-.15],[.215,.25,-.165],[.23,0,-.17]],60);
    [-1,1].forEach(k=>T([[k*.2,0,.2],[k*.165,.35,.15],[k*.13,.6,.1],[k*.09,.705,.06]],14));{const c=[];for(let i=0;i<=30;i++){const a=i*PI/15;c.push([Math.cos(a)*.195,.27,Math.sin(a)*.195])}p.tubo(c,.0095,BIANCO,30)}}));

  /* ---------- 4. vetrina ovale delle ceramiche, tra la nicchietta e la porta: in studio_vetrina.js (giro 156) ---------- */
  for(let i=0;i<224;i++)Q();   /* la vetrina di prima consumava 224 numeri casuali: così gli altri arredi restano dov'erano */
  AN.cavallini(2.705,.992,-1.47);

  /* ---------- 5. nicchia grande: stampante 3D, valigia, quadro, chitarra, telo dei disegni, tavolo pieghevole ---------- */
  gruppo('nicchia a sinistra',p=>{const z=-2.42;
    /* cassettiera con la stampante 3D a torre */
    p.con(-1.42,0,-2.02,.5,p=>AN.stampante(p,{BETULLA,ALLU,CROMO,NERO,BIANCO,CARTA,SCHERMO}));
    /* valigia nera degli attrezzi */
    p.con(-.98,0,-1.84,.35,p=>AN.valigia(p,{ALLU,NERO,CROMO,ROSSO}));
    /* pedana di legno grezzo */
    p.b(1.32,.045,.36,so(0xcdb893,.85,.7,.6,{g:[1,0,0]}),-.72,.06,-2.39,[-.03],.006);[-1.3,-.15].forEach(x=>[-2.5,-2.28].forEach(q=>p.c(.022,.045,NERO,x,.014,q,{seg:8,rot:[0,0,0]})));
    /* tela dipinta appoggiata, dietro il telaio di ferro col casco e la borsa di tela */
    p.b(.5,.68,.022,so(0xb8ad8a,.8),-.98,.105,-2.5,[.08,-.12]);const F=so(0x5b4038,.6,.3,.3),t=(a,b)=>p.tubo([a,b],.011,F,2);
    t([-1.3,1.02,-2.52],[-1.02,1.02,-2.52]);t([-1.02,1.02,-2.52],[-1.02,1.22,-2.52]);t([-1.02,1.22,-2.52],[-.55,1.22,-2.52]);t([-.55,1.22,-2.52],[-.55,1.5,-2.52]);t([-.55,1.5,-2.52],[-.05,1.5,-2.52]);t([-.05,1.5,-2.52],[-.05,.1,-2.45]);t([-1.3,1.02,-2.52],[-1.3,.1,-2.5]);
    p.con(-1.0,1.12,-2.47,.3,p=>{p.agg(new THREE.SphereGeometry(.135,22,14,0,PI*2,0,PI*.62).scale(.92,1,1.12),so(0x0c0c0e,.12,.05,.15),0,.04,0);p.t([[.112,-.045],[.128,-.03],[.12,.0]],so(0x3a3b3d,.8),0,.04,0,1,{seg:20});p.b(.2,.1,.02,SCHERMO,0,.0,.13,[0,-.25],.009);p.c(.02,.006,ALLU,.125,.06,0,{seg:12,rot:[PI/2,PI/2]})});
    p.s(.3,.34,.09,TELA,-.46,.98,-2.47,{seme:31,ammacca:.25,quadro:.35});[-1,1].forEach(k=>p.tubo([[-.46+k*.06,1.3,-2.46],[-.47+k*.03,1.45,-2.47],[-.5,1.515,-2.52]],.009,TELA,8));p.b(.15,.03,.002,ARANCIO,-.46,1.12,-2.424);p.b(.1,.012,.002,ARANCIO,-.48,1.095,-2.424);
    /* chitarra */
    VE.chitarra(p,-.66,.11,-2.4,.1,-.14,{SCURO:so(0x24130c,.3,.1,.1),ALLU:CROMO,OSSO:so(0xe9e0cc,.35)});
    /* lampada a spicchi di vetro verde, busta, pannello bianco */
    p.agg(new THREE.CylinderGeometry(.03,.13,.17,8,1,true).toNonIndexed().translate(0,.085,0),so(0x2c5c3c,.2),-.28,.115,-2.36);for(let i=0;i<8;i+=2){const a=(i+.5)*PI/4;p.con(-.28,.115,-2.36,a,p=>p.b(.055,.15,.002,so(0xa58b2a,.25),0,.012,.074,[0,-.53]))}p.c(.012,.05,so(0x8a6a2c,.4,.2,.2,{m:.5}),-.28,.28,-2.36,{seg:8});p.s(.17,.2,.15,PLAST,-.44,.105,-2.35,{seme:33,ammacca:.6,carta:true});p.b(.26,.34,.012,BIANCO,-.1,.105,-2.36,[-.35,-.25],.005);p.b(.12,.1,.002,so(0x1f7a62,.6),-.093,.2,-2.378,[-.35,-.25]);});
  figura('quadro','',-.98,.445,-2.525+.045,.46,.63,[.08,-.12,0]);
  /* il tavolo chiaro ora sta qui, davanti al telo, con le due sedie rosse; accanto il tavolo pieghevole chiuso, coi cassetti verso la sala (giro 144) */
  gruppo('nicchia a destra',p=>{p.con(.56,0,-2.235,PI/2,p=>{p.b(.74,.026,1.24,BETULLA,0,.735,0,0,.004);[-1,1].forEach(k=>{p.b(.62,.035,.07,GRIGIO,0,.02,k*.5,0,.01);p.b(.11,.68,.05,GRIGIO,0,.05,k*.5);p.b(.05,.62,.054,so(0x4d5052,.5,.2,.2,{m:.3}),0,.08,k*.5);p.b(.55,.03,.05,GRIGIO,0,.705,k*.5);[-.28,.28].forEach(x=>p.c(.02,.02,NERO,x,0,k*.5,{seg:8}))});p.b(.035,.09,1.0,GRIGIO,0,.62,0)});
    VE.sedia(p,.30,-1.74,PI-.08,{GAMBA});VE.sedia(p,.86,-1.72,PI+.06,{GAMBA});
    /* vasetti bianchi appena smaltati a sinistra */
    VE.vasetti(.762);
    /* tavolo pieghevole: lato corto coi tre cassetti in vista, ali abbassate ai fianchi */
    p.con(1.43,0,-2.2,0,p=>{const w=.27,d=.78;p.b(w+.02,.026,d,PINOV,0,.75,0,0,.004);[-1,1].forEach(k=>{p.b(.022,.68,d,PINOV,k*(w/2+.028),.07,0);[-1,1].forEach(j=>p.b(.05,.75,.05,PINO,k*(w/2-.03),0,j*(d/2-.05)))});[.1,.315,.53].forEach(y=>{p.b(w-.09,.2,.02,PINO,0,y,d/2-.035);p.b(.05,.022,.004,so(0x2a1c10,.9),0,y+.17,d/2-.024)});p.b(w-.08,.05,.03,PINO,0,.03,d/2-.04);p.b(.01,.62,.62,so(0x5a3d22,.9),0,.1,0);
      p.con(-.02,.776,-.2,.5,p=>AN.stufetta(p));AN.riquadro('banco',p.punto(0,.7768,0),w+.02,d,p.verso(0),-PI/2,{ru:.6,ri:.25});p.b(.075,.009,.155,so(0x17181b,.12,.05,.1),-.03,.777,.2,[.9],.004);p.tubo(VE.morbido([[-.09,.781,.155],[-.12,.785,.10],[0,.786,.06],[.10,.786,.12],[.13,.80,.05],[.05,.79,.03]],36),.0022,BIANCO,36);p.tubo(VE.morbido([[.0,.79,.03],[-.10,.785,.0],[-.13,.78,-.08],[-.06,.79,-.16]],14),.0025,NERO,14);p.b(.11,.028,.08,NERO,.04,.776,.03,[.2],.005)});
    /* presa e filo nero lungo il battiscopa */
    p.b(.008,.09,.13,BIANCO,2.6,.3,-1.66,0,.003);p.tubo([[2.585,.33,-1.64],[2.5,.2,-1.7],[2.2,.05,-1.755],[1.9,.02,-1.74],[1.75,.02,-1.72]],.0045,NERO,18)});
  gruppo('disegni al muro',p=>{p.b(1.02,.012,.012,so(0x8d8474,.8),.77,1.68,-2.622);p.b(.17,.1,.002,CARTA,1.36,1.28,-2.624,[0,0,-.1]);[[.12,.17,.36,2.03],[.42,.13,.17,2.12]].forEach(([x,w,h,y])=>p.tubo([[x-w/2,y+h,-2.62],[x,y+h+.035,-2.62],[x+w/2,y+h,-2.62]],.0025,INCH,10))},'nord');
  figura('telo','nord',.77,1.24,-2.622,.98,.88);figura('fiori','nord',.12,2.03+.18,-2.622,.17,.36);figura('cuore','nord',.42,2.12+.085,-2.622,.13,.17);

  /* ---------- 6. appendiabiti e sedia accanto all'arco ---------- */
  gruppo('appendiabiti',p=>{AN.appendiabiti(p,-2.12,-.76,1.74,{NERO,GRIGIO});AN.appendiabiti(p,-2.05,-1.52,1.72,{NERO,GRIGIO});AN.guardaroba(p)});
  /* cordini rossi e neri appesi sulla spalla dell'arco; cartello dell'uscita */
  gruppo('cordini',p=>{const x=-2.66,z=-.62;[-1,1].forEach(k=>p.tubo([[x,2.08,z],[x+.004,1.9,z+k*.018],[x+.002,1.6,z+k*.022],[x+.004,1.42,z+k*.004]],.008,k>0?ROSSO:NERO,12));p.b(.012,.05,.02,CROMO,x+.004,1.37,z);p.tubo([[x+.006,2.05,z],[x+.01,1.8,z+.03],[x+.006,1.68,z+.045],[x+.008,1.6,z+.02]],.006,NERO,10);
    p.b(.02,.26,.2,BIANCO,XWM+.004,1.86,1.93)},'lab');
  figura('uscita','lab',XWM+.016,1.99,1.93,.19,.25,[PI/2,0,0]);

  Object.entries(PIANI).forEach(([l,L])=>{const n=L.reduce((a,q)=>a+q.index.count,0),P=[],N=[],U=[],I=[];L.forEach(q=>{const k=P.length/3;P.push(...q.attributes.position.array);N.push(...q.attributes.normal.array);U.push(...q.attributes.uv.array);q.index.array.forEach(i=>I.push(k+i))});
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));G.setIndex(I);const o=metti(S,G,MD,false);o.userData.senzaOmbra=true;if(l)lato(o,l)})
  LUCIDI.chiudi('oggetti lucidi');VE.fine();
  return{LUCIDI}
}
const XWM=-2.29;
