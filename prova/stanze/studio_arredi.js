/* Studio, arredi (giro 143): posti e ingombri dallo scan, forme e colori dalle foto di Francesco (solo riferimento, non nel progetto).
   Marchi, scritte, nomi e ritratti non riportati: al loro posto righe, foglie e vasi disegnati qui. Ogni angolo è una mesh sola (pezzi).
   Nei gruppi «con» z viene verso chi guarda. Coordinate della stanza: vedi studio.js */
export default function arredi(M){
  const {S,pezzi,THREE,metti,lato}=M,PI=Math.PI,Q=(s=>()=>((s=Math.imul(s^s>>>15,0x2c1b3c6d)+0x6d2b79f5|0)>>>0)/4294967296)(143),
    gruppo=(nome,f,l)=>{const p=pezzi();f(p);const o=p.mesh();o.castShadow=o.receiveShadow=true;if(l)lato(o,l);return o},so=(c,r=.5,u=.3,p=.2,a)=>({c,r,u,p,...a});
  const OSB=so(0xb98548,.72,.2,.15,{g:[0,0,1]}),COSTA=so(0x9a6c3a,.85,.3,.2,{g:[0,0,.6]}),PINO=so(0xd9ad66,.55,.3,.15,{g:[.6,0,0]}),PINOV=so(0xb98647,.6,.9,.3,{g:[.8,0,0]}),BETULLA=so(0xd8c3a0,.5,.12,.15,{g:[.45,0,0]}),
    NERO=so(0x17181a,.45),NEROF=so(0x1c1c1d,.55,.4,.35),SCHERMO=so(0x07090c,.14,0,.1),GRIGIO=so(0x74777a,.45,.3,.3,{m:.35}),ALLU=so(0xb7b9ba,.38,.2,.2,{m:.45}),CROMO=so(0xc9ccce,.25,.1,.2,{m:.75}),BIANCO=so(0xeceae3,.42,.3,.25),BIANCOV=so(0xe2dccb,.45,.6,.35),
    ROSSO=so(0xa3121b,.34,.15,.12),CART=so(0xb58a56,.92,.3,.3,{g:[0,1,0]}),CARTA=so(0xf0ede4,.8,.05,.1),INCH=so(0x2c2a28,.8,0,0),ACQUA=so(0xb9d2d6,.12,.05,.1),BLU=so(0x2457a8,.2,.05,.1),VERDE=so(0x7fa35c,.3,.1,.1),ARANCIO=so(0xd7772c,.35,.1,.1),BRUNO=so(0x3a1d10,.15,.05,.1),TAPPOR=so(0xe39aa4,.5,0,0),GIALLO=so(0xd9ac12,.45,.4,.3),TELA=so(0xdcc9a2,.95,.3,.05),NEROT=so(0x1d1d20,.96,.5,.1),PLAST=so(0xd6d6d2,.16,.1,.1);

  /* ---------- pezzi che tornano ---------- */
  /* sedia rossa: scocca imbottita e gambe di tubo; il davanti verso z */
  const sedia=(p,x,z,ry)=>p.con(x,0,z,ry,p=>{p.b(.43,.035,.42,ROSSO,0,.435,.01,[0,.03],.016);p.b(.43,.05,.05,ROSSO,0,.432,-.2,[0,-.5],.02);p.b(.42,.43,.03,ROSSO,0,.465,-.225,[0,-.17],.014);p.b(.004,.40,.002,so(0x7c0c14,.4),0,.48,-.206,[0,-.17]);
    [-1,1].forEach(k=>{p.tubo([[k*.19,0,.21],[k*.19,.40,.18],[k*.19,.425,.12],[k*.19,.425,-.16],[k*.19,.38,-.19],[k*.19,0,-.25]],.011,GRIGIO,22)});p.b(.38,.018,.018,GRIGIO,0,.41,.12);p.b(.38,.018,.018,GRIGIO,0,.41,-.15)});
  /* bottiglia: raggio, altezza, colore, tappo, etichetta */
  const bott=(p,x,y,z,r,h,s,tap=BIANCO,et)=>{p.t([[0,0],[r,.0],[r,h*.62],[r*.92,h*.7],[r*.34,h*.88],[r*.34,h*.95],[0,h*.95]],s,x,y,z,1,{seg:9});p.c(r*.38,h*.06,tap,x,y+h*.94,z,{seg:8});if(et)p.t([[r+.001,h*.28],[r+.001,h*.5]],et,x,y,z,1,{seg:9})};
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
  inC('rosone',(w,h)=>{const c='#2f9c8e';g.translate(w/2,h/2);g.fillStyle=c;g.strokeStyle=c;const pet=(n,r0,r1,l,o=0)=>{for(let i=0;i<n;i++){g.save();g.rotate((i+o)*2*PI/n);g.beginPath();g.moveTo(r0,0);g.quadraticCurveTo((r0+r1)/2,l,r1,0);g.quadraticCurveTo((r0+r1)/2,-l,r0,0);g.fill();g.restore()}},
    punti=(n,r,q,o=0)=>{for(let i=0;i<n;i++){const f=(i+o)*2*PI/n;g.beginPath();g.arc(Math.cos(f)*r,Math.sin(f)*r,q,0,7);g.fill()}},giro=(r,l)=>{g.lineWidth=l;g.beginPath();g.arc(0,0,r,0,7);g.stroke()};
    punti(1,0,9);pet(10,10,40,12);giro(43,4);punti(18,52,7);pet(14,58,90,19);punti(14,74,6.5,.5);giro(92,4);punti(30,101,7);pet(22,100,126,17);punti(22,117,5.5,.5)});
  inC('quadro',(w,h)=>{g.fillStyle='#b9b08c';g.fillRect(0,0,w,h);for(let i=0;i<150;i++){const x=Q()*w,y=Q()*h;linea([[x,y],[x+(Q()-.5)*30,y+20+Q()*50]],`rgba(${Q()<.5?'60,56,48':'215,208,176'},${.08+Q()*.2})`,3+Q()*9)}
    for(let i=0;i<11;i++){const x=w*(.24+i*.052);linea([[w*.5,h*.16],[x,h*.4],[x+Math.sin(i)*12,h*.7],[x+(i-5)*5,h*.97]],'rgba(38,34,30,.75)',4+Q()*6)}linea([[w*.12,h*.2],[w*.3,h*.07],[w*.7,h*.07],[w*.9,h*.22],[w*.93,h*.45]],'rgba(176,30,32,.85)',9);linea([[w*.62,h*.9],[w*.8,h*.86]],'rgba(176,30,32,.8)',5)});
  const steccato=(w,h,f)=>{g.fillStyle='#ded8c4';g.fillRect(0,0,w,h);f();linea([[2,2],[w-2,2],[w-2,h-2],[2,h-2],[2,2]],'#2b2622',5)};
  inC('fiori',(w,h)=>steccato(w,h,()=>{linea([[60,h-14],[56,120],[46,70]],'#6b5a35',2.5);linea([[60,h-30],[78,150],[88,112]],'#6b5a35',2);for(let i=0;i<14;i++){const f=i*PI/7;linea([[46,56],[46+Math.cos(f)*22,56+Math.sin(f)*20]],'#96744a',2.5);if(i%2)linea([[88,104],[88+Math.cos(f)*11,104+Math.sin(f)*11]],'#7c5a36',2.5)}}));
  inC('cuore',(w,h)=>steccato(w,h,()=>{g.fillStyle='#8a6a45';g.beginPath();g.moveTo(64,98);g.quadraticCurveTo(26,62,42,42);g.quadraticCurveTo(56,30,64,48);g.quadraticCurveTo(74,30,88,42);g.quadraticCurveTo(102,62,64,98);g.fill()}));
  /* cartello dell'uscita: pittogramma, senza testo */
  inC('uscita',(w,h)=>{g.fillStyle='#0b7a4b';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(84,30,28,66);g.beginPath();g.arc(42,34,7,0,7);g.fill();linea([[40,46],[36,66],[48,78],[44,96]],'#fff',8);linea([[36,66],[22,84]],'#fff',7);linea([[39,48],[54,58]],'#fff',5);linea([[60,64],[76,64]],'#fff',5);linea([[69,57],[76,64],[69,71]],'#fff',5);g.fillRect(0,h-20,w,20)});
  inC('piatto',(w,h)=>{g.translate(w/2,h/2);g.fillStyle='#f1efe9';g.beginPath();g.arc(0,0,95,0,7);g.fill();for(let i=0;i<40;i++){g.save();g.rotate(i*PI/20);g.fillStyle='#33618f';g.beginPath();g.moveTo(94,-7);g.lineTo(80,0);g.lineTo(94,7);g.fill();g.restore()}for(let i=0;i<20;i++){g.save();g.rotate(i*PI/10);linea([[72,-8],[62,-4],[66,4],[56,8],[52,0]],'#4d79a3',2.4);g.restore()}});
  const TT=new THREE.CanvasTexture(tela);TT.colorSpace=THREE.SRGBColorSpace;TT.anisotropy=4;
  const MD=new THREE.MeshStandardNodeMaterial({map:TT,roughness:.85,alphaTest:.5,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:-3});MD.name='disegni';
  /* riquadro della tela su un piano: centro, misure, giro [y, x, z]; tagli: parte della cella [u0, v0, u1, v1] (0–1, v dall'alto) */
  const PIANI={};const figura=(k,l,x,y,z,w,h,[ry=0,rx=0,rz=0]=[],[u0,v0,u1,v1]=[0,0,1,1])=>{const [cx,cy,cw,ch]=CEL[k],q=new THREE.PlaneGeometry(w,h),uv=q.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,(cx+(u0+uv.getX(i)*(u1-u0))*cw)/1024,1-(cy+(v0+(1-uv.getY(i))*(v1-v0))*ch)/512);q.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z));(PIANI[l]??=[]).push(q)};

  /* ---------- 1. bancone di truciolato con i rosoni ---------- */
  gruppo('bancone',p=>{const x0=-.05,x1=2.0,zf=.75,h=1.05,sp=.022;
    p.b(x1-x0,h-sp,sp,OSB,(x0+x1)/2,0,zf+sp/2);p.b(sp,h-sp,.64,OSB,x0+sp/2,0,zf+.34);p.b(sp,h-sp,.64,OSB,x1-sp/2,0,zf+.34);
    p.b(x1-x0+.01,sp,.27,OSB,(x0+x1)/2,h-sp,zf+.13);p.b(.32,sp,.42,OSB,x0+.155,h-sp,zf+.46);p.b(.36,sp,.36,OSB,x1-.175,h-sp,zf+.43);
    p.b(x1-x0+.012,sp*.9,.003,COSTA,(x0+x1)/2,h-sp*.95,zf-.006);
    p.b(x1-x0-.05,.026,.56,PINO,(x0+x1)/2,.82,zf+.46,0,.004);p.b(.02,.80,.5,so(0xcfc8b8,.6),.98,0,zf+.28);[.3,1.5].forEach(x=>p.b(.04,.04,.5,PINO,x,.78,zf+.4));
    /* sopra (foto del 24/12, giro 144): a sinistra di chi arriva alzata col piatto e bauletto, a destra tablet e terminale, bicchieri in mezzo */
    p.t([[0,0],[.07,0],[.075,.01],[.035,.03],[.03,.075],[.06,.09],[.16,.098],[.165,.108],[0,.106]],so(0xdfe4e8,.25),1.80,h,zf+.17,1,{seg:26});[[1.76,.12],[1.85,.2],[1.79,.23]].forEach(([x,z],i)=>p.t([[0,0],[.012,0],[.009,.035],[.028,.05],[.044,.062],[.03,.052],[.0,.046]],so(i?0xe3b02c:0xefc650,.35),x,h+.108,zf+z,1,{seg:11}));
    p.con(1.76,h,zf+.47,PI+.15,p=>{const BA=so(0x4a3020,.6,.6),CU=so(0x5f2620,.6);p.b(.27,.13,.16,BA,0,0,0,0,.008);p.agg(new THREE.CylinderGeometry(.08,.08,.268,16,1,false,-PI/2,PI).rotateZ(PI/2).rotateX(0).scale(1,.75,1).translate(0,.13,0),BA,0,0,0);[-.085,.085].forEach(x=>{p.b(.02,.134,.166,CU,x,-.001,0);p.agg(new THREE.CylinderGeometry(.083,.083,.02,16,1,true,-PI/2,PI).rotateZ(PI/2).scale(1,.75,1).translate(0,.13,0),CU,x,0,0)});p.b(.03,.03,.008,CROMO,0,.1,.083);p.tubo([[-.04,.19,0],[-.03,.22,0],[.03,.22,0],[.04,.19,0]],.006,CU,10)});
    p.con(.13,h,zf+.34,PI+.5,p=>{p.b(.27,.18,.009,NERO,0,.005,0,[0,-.3]);p.b(.255,.162,.002,so(0x101a2c,.14,0,.05),0,.014,.0055,[0,-.3]);[0,1].forEach(r=>[0,1,2,3,4].forEach(c=>p.b(.026,.003,.001,so([0xd9b13a,0x5fa8c9,0xc9563f][(r+c)%3],.4),-.1+c*.036,.135-r*.035,.0075-(.135-r*.035)*.0,[0,-.3])));p.b(.24,.004,.1,NERO,0,0,-.06)});
    p.con(.24,h,zf+.17,PI+.35,p=>{p.b(.1,.05,.1,BIANCO,0,0,0,[0,.0],.016);p.b(.075,.003,.06,SCHERMO,0,.0505,.004)});
    p.t([[0,0],[.022,0],[.034,.1],[.036,.1],[.036,.13],[0,.13]],PLAST,1.05,h,zf+.2,1,{seg:12});
    /* sul piano di lavoro */
    const y=.846;p.b(.42,.1,.4,NEROF,1.55,y,zf+.5,0,.006);p.b(.36,.045,.004,so(0x2a2b2d,.5),1.55,y+.028,zf+.702);p.c(.012,.008,CROMO,1.55,y+.05,zf+.703,{seg:10,rot:[0,PI/2]});foglio(p,1.62,y+.1,zf+.45,.1,.07,.2,ARANCIO);foglio(p,1.46,y+.1,zf+.42,.15,.09,-.2);
    bott(p,.62,y,zf+.48,.031,.22,BLU,BLU,CARTA);
    foglio(p,.8,y,zf+.55,.15,.2,.25);p.t([[0,0],[.06,0],[.07,.06],[.073,.065],[0,.066]],so(0xe8d56a,.4),.42,y,zf+.42,1,{seg:16});p.c(.045,.11,so(0xe3b9a0,.6),1.86,y,zf+.5,{seg:14});scat(p,.2,y,zf+.38,.1,.16,.06,.2,false,CARTA);
    /* sotto: casse e bottiglie */
    scat(p,.27,0,zf+.4,.36,.3,.3,.1,true,so(0x2a2826,.8,.3));scat(p,.72,0,zf+.33,.3,.24,.26,-.1,true);
    file(p,1.12,zf+.2,6,3,.085,.09,(x,z,i,j)=>bott(p,x,0,z,.038,.3,i<3?ACQUA:i<5?VERDE:ARANCIO,i<3?TAPPOR:so(0xd8c42c,.5),i%2?CARTA:undefined));file(p,.2,zf+.5,3,1,.08,.1,(x,z)=>bott(p,x,.0,z+.04,.036,.29,ACQUA,TAPPOR,VERDE))});
  {const f=(x,y,a)=>figura('rosone','',x,y,.747,.38,.38*(a[3]-a[1]),[PI,0,0],a),I=[0,0,1,1],GIU=[0,.5,1,1];
    f(1.37,.52,I);f(.5,.24,I);f(1.80,1.05-.095,GIU);f(.36,1.05-.095,GIU);   /* i due in alto continuano sul piano */
    figura('rosone','',1.80,1.0525,.75+.095,.38,.19,[PI,-PI/2,0],GIU);figura('rosone','',.36,1.0525,.75+.095,.38,.19,[PI,-PI/2,0],GIU);figura('rosone','',.92,1.0525,.75+.13,.38,.24,[.0,-PI/2,0],[0,.18,1,.82]);
    figura('rosone','',-.053,.30,1.1,.36,.36,[-PI/2,0,0]);figura('rosone','',-.053,.95,1.16,.38,.19,[-PI/2,0,0],GIU);figura('rosone','',2.003,.55,1.05,.38,.38,[PI/2,0,0]);
    figura('piatto','',1.80,1.0595+.1,.92,.33,.33,[.4,-PI/2,0])}
  /* i due sgabelli neri con le gambe cromate a zeta, che prima erano nel Laboratorio */
  [[1.52,.42,.4],[.98,.36,-.2]].forEach(([x,z,ry])=>M.modello('sgabello_alto_nero',m=>{m.position.set(x,0,z);m.rotation.y=ry}));

  /* ---------- 2. frigoriferi e congelatori ---------- */
  gruppo('frigo',p=>{
    /* vetrina delle bibite nella nicchia: la bocca aperta fa da vetro */
    p.con(-.335,0,2.3,PI,p=>{const w=.62,h=1.8,d=.6;p.b(w,.3,d,so(0x55585b,.45,.6),0,0,0,0,.02);p.b(w,.17,d,ALLU,0,h-.17,0,0,.03);p.b(w,h-.47,.03,so(0xd5d6d2,.4),0,.3,-d/2+.015);[-1,1].forEach(k=>{p.b(.035,h-.47,d,so(0x232426,.4),k*(w/2-.0175),.3,0);p.b(.05,h-.4,.03,ALLU,k*(w/2-.025),.28,d/2,0,.01);p.b(.004,h-.5,.1,CARTA,k*(w/2-.037),.31,-.15)});p.b(w,.05,.03,ALLU,0,.28,d/2,0,.01);
      [.33,.62,.9,1.17,1.43].forEach((y,k)=>{p.b(w-.08,.008,d-.08,ALLU,0,y,0);p.b(w-.08,.03,.006,BIANCO,0,y,d/2-.04);const T=[[BLU,BLU],[VERDE,GIALLO],[ARANCIO,GIALLO],[BRUNO,ROSSO],[BRUNO,ROSSO]][k];
        file(p,-.225,-.12,6,3,.09,.12,(x,z,i,j)=>bott(p,x,y+.008,z,k===2&&i>3?.031:.032,k===2?.17:k===0?.2:.23,k===2&&i>3?ARANCIO:k===1&&i%3===0?ACQUA:T[0],T[1],k>2?so(0xb02a26,.5):k===2?undefined:CARTA))})});
    /* frigo basso bianco con le bottiglie d'acqua */
    p.con(.31,0,2.36,PI,p=>{p.b(.55,.82,.54,BIANCOV,0,.02,0,0,.012);p.b(.57,.03,.57,BIANCO,0,.84,.01,0,.008);p.b(.54,.004,.004,so(0x9b968a,.6),0,.76,.272);p.b(.16,.02,.001,INCH,-.05,.7,.272);[-.22,.22].forEach(x=>p.c(.015,.02,NERO,x,0,.22,{seg:8}));
      file(p,-.2,-.16,4,3,.075,.08,(x,z)=>bott(p,x,.87,z,.032,.22,ACQUA,TAPPOR,VERDE));file(p,.12,-.16,2,3,.075,.08,(x,z)=>bott(p,x,.87,z,.032,.22,BLU,BLU,CARTA))});
    /* congelatori contro il muro di ponente */
    p.con(2.33,0,1.43,-PI/2,p=>{p.b(.53,.84,.52,BIANCO,0,.02,0,0,.014);p.b(.52,.004,.003,so(0xa09c92,.6),0,.77,.262);p.b(.1,.02,.02,ALLU,-.2,.735,.268);p.b(.05,.02,.002,INCH,.0,.62,.262);
      p.b(.5,.045,.3,so(0x9a9c9c,.3,.4,.3,{m:.6}),0,.86,.03,0,.006);[-.12,.12].forEach(x=>p.c(.08,.012,NEROF,x,.905,.03,{seg:18}));[-.2,.2].forEach(x=>p.c(.016,.02,NERO,x,.88,.18,{seg:10,rot:[0,PI/2]}));
      p.t([[.02,0],[.1,0],[.1,.25],[.02,.25],[.02,0]],CARTA,-.12,.917,.03,1,{seg:22});p.t([[0,0],[.04,0],[.062,.05],[.058,.09],[.04,.115],[.046,.17],[.05,.175],[0,.17]],BIANCO,.13,.917,.05,1,{seg:18});p.t([[.0415,.115],[.048,.172]],so(0x8a3f26,.3),.13,.917,.05,1,{seg:18});
      for(let i=0;i<16;i++){const a=i*2.4,r=.02+.045*Math.sqrt(i/16),y=1.13+.06*(1-i/16)+Q()*.02;p.s(.04,.035,.04,so([0x7d4fa8,0xd48bb4,0x5c3f9a,0xe3b3c8][i%4],.8),.13+Math.cos(a)*r,y,.05+Math.sin(a)*r,{seme:i,ammacca:.5})}for(let i=0;i<9;i++)p.b(.022,.09,.004,so(0x4d7a3c,.7),.13+Math.cos(i*.7)*.04,1.08,.05+Math.sin(i*.7)*.04,[i*.7,.5]);
      p.s(.2,.08,.15,PLAST,.12,.86,-.19,{seme:4,ammacca:.5})});
    p.con(2.33,0,1.98,-PI/2,p=>{p.b(.55,.8,.52,BIANCOV,0,.03,0,0,.008);p.b(.56,.05,.53,BIANCO,0,.835,0,0,.006);[[-.15,.62,.13,.15,INCH],[.06,.66,.09,.08,ARANCIO],[.16,.55,.08,.1,so(0x9cc08e,.6)],[-.05,.45,.08,.1,ROSSO],[.12,.4,.1,.08,INCH],[-.18,.42,.07,.07,so(0x3d79b5,.6)],[-.02,.28,.12,.09,CARTA],[.17,.25,.07,.07,INCH],[-.17,.22,.09,.12,so(0xd8c42c,.6)]].forEach(([x,y,w,h,s],i)=>{p.b(w,h,.002,s,x,y,.261,[0,0,(i%3-1)*.12]);p.b(w*.6,h*.12,.003,s===CARTA?INCH:CARTA,x,y+h*.45,.261,[0,0,(i%3-1)*.12])})});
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
      p.con(-.3,y,-.03,.12,p=>{p.b(.3,.02,.24,NERO,0,0,0,0,.006);p.b(.05,.42,.04,NERO,0,.02,-.07);p.b(.54,.33,.03,NERO,0,.16,-.03,0,.006);p.b(.515,.295,.002,SCHERMO,0,.185,-.0145)});p.b(.42,.016,.13,NERO,-.2,y,.18,[.06],.004);for(let j=0;j<4;j++)p.b(.39,.004,.018,so(0x2c2d30,.6),-.2,y+.015,.137+j*.028,[.06]);p.s(.06,.032,.1,NERO,.18,y,.17,{seme:2,ammacca:.05});
      p.b(.12,.05,.08,GIALLO,.27,y,-.02,0,.004);[ROSSO,VERDE,ARANCIO,CARTA,BLU].forEach((s,i)=>p.b(.075,.009,.075,s,.36,y+i*.0092,.03,[i*.05]));p.c(.035,.1,NEROF,.31,y,-.12,{seg:12});for(let i=0;i<9;i++)p.c(.0035,.15,[ROSSO,BLU,GIALLO,NERO,VERDE][i%5],.31+(Q()-.5)*.04,y+.02,-.12+(Q()-.5)*.04,{seg:5,rot:[Q()*6,.15]});
      p.b(.17,.12,.12,so(0xc22d22,.45),.45,y,-.12,[.1],.012);foglio(p,.45,y,.1,.16,.22,.2);p.b(.15,.045,.1,CARTA,.45,y,.07,[.3]);scat(p,-.48,y,.02,.07,.1,.05,.2,false,CARTA);p.b(.08,.04,.07,CARTA,-.45,y,.13,[.3]);p.t([[.03,0],[.045,0],[.045,.018],[.03,.018],[.03,0]],so(0xd0a85a,.6),.05,y,.12,1,{seg:16});
      /* ripiano di mezzo e in basso */
      const m=.5;p.b(.3,.06,.24,CARTA,-.36,m,.08,[.05]);p.b(.29,.055,.23,so(0xd7642a,.6),-.35,m+.06,.09,[-.05]);p.b(.3,.05,.22,CARTA,-.36,m+.115,.08,[.1]);p.b(.32,.07,.24,so(0xd9d2de,.7),.03,m,.09);p.s(.18,.12,.16,PLAST,.08,m+.07,.08,{seme:9,ammacca:.6,carta:true});p.c(.11,.11,so(0x7b3b3c,.6,.4),.16,m+.0,-.12,{seg:18});p.c(.115,.03,so(0x3b2b2a,.6),.16,m+.11,-.12,{seg:18});p.b(.16,.05,.13,CARTA,.34,m,.12,[.1]);p.c(.035,.1,PLAST,.47,m,.12,{seg:12});scat(p,.4,m,-.1,.2,.14,.16);
      const b=.11;scat(p,.3,b,.02,.3,.2,.3,.05,true);p.b(.012+.04,.2,.001,NERO,.3,b,.172,[.05]);p.b(.24,.12,.2,so(0x962420,.7),-.02,b,.05,[.05]);p.b(.2,.07,.2,NERO,-.02,b+.12,.04);p.b(.18,.2,.22,CARTA,-.42,b,.08,[.1]);p.b(.1,.03,.001,NERO,-.42,b+.1,.192,[.1]);scat(p,-.22,b,-.05,.2,.16,.2);
      /* borsa di stoffa appesa di lato */
      p.con(.6,.22,.1,-PI/2,p=>{p.b(.26,.3,.07,so(0x1d7a3c,.6),0,0,0,[0,.0,.03],.02);p.b(.264,.13,.074,ROSSO,0,.0,0,[0,0,.03],.02);p.tubo([[-.07,.3,.02],[-.03,.4,-.02],[.03,.4,-.02],[.07,.3,.02]],.007,so(0x1d7a3c,.6),10)})});
    /* secchio blu con lo zaino, cestino della carta */
    p.t([[0,.01],[.13,.01],[.16,.27],[.165,.275],[.165,.26],[.135,0],[0,0]],so(0x1c2f6e,.35),-2.38,0,1.18,1,{seg:20});p.s(.3,.42,.24,so(0x34353a,.9,.4),-2.38,.12,1.18,{seme:12,ammacca:.45});p.s(.12,.16,.12,GIALLO,-2.27,.16,1.12,{seme:13,ammacca:.6});
    p.t([[0,.01],[.1,.01],[.135,.29],[.14,.295],[.13,.29],[.096,.02],[0,.02]],so(0x2b2c2e,.6),-.92,0,1.86,1,{seg:18});p.t([[.137,.24],[.15,.3],[.13,.31],[.12,.22]],PLAST,-.92,0,1.86,1,{seg:14});p.s(.16,.1,.16,CARTA,-.92,.2,1.86,{seme:14,ammacca:.6,carta:true})});
  gruppo('ventilconvettore',p=>{p.b(.88,.5,.2,BIANCOV,-1.72,.14,2.165,0,.045);for(let i=0;i<9;i++)p.b(.7,.004,.008,so(0x8f8a7c,.6),-1.72,.6385,2.09+i*.017)},'sud');
  gruppo('sgabello',p=>p.con(-1.62,0,.88,2.7,p=>{p.t([[0,.72],[.17,.72],[.178,.732],[.17,.75],[0,.752]],BIANCO,0,0,0,1,{seg:26});[-1,1].forEach(k=>{p.tubo([[k*.21,0,.2],[k*.16,.4,.15],[k*.13,.71,.1]],.011,BIANCO,14);p.tubo([[k*.21,0,-.2],[k*.17,.4,-.16],[k*.155,.72,-.14],[k*.16,.9,-.17]],.011,BIANCO,16)});p.tubo([[-.16,.9,-.17],[-.1,.96,-.2],[0,.975,-.21],[.1,.96,-.2],[.16,.9,-.17]],.011,BIANCO,18);
    const c=[];for(let i=0;i<=16;i++){const a=i*PI/8;c.push([Math.cos(a)*.185,.28,Math.sin(a)*.185])}p.tubo(c,.009,BIANCO,32)}));

  /* ---------- 4. vetrina ovale delle ceramiche, tra la nicchietta e la porta (foto del 24/12/2026, giro 144): 1,0 × 0,44 m, alta 1,88 ---------- */
  {const VX=2.35,VZ=-.885,LZ=.28,RR=.22,ova=(r,n=12)=>{const L=[];[[1,0],[-1,PI]].forEach(([k,a0])=>{for(let i=0;i<=n;i++){const a=a0+PI*i/n;L.push([Math.cos(a)*r,k*LZ+Math.sin(a)*r])}});return L},lam=(r,h)=>new THREE.ExtrudeGeometry(new THREE.Shape(ova(r).map(([a,b])=>new THREE.Vector2(a,-b))),{depth:h,bevelEnabled:false}).rotateX(-PI/2),
      ORLO=so(0x3f6d5e,.2,.05,.05),PIANI_V=[.2,.50,.80,1.12,1.45];
    gruppo('vetrina',p=>{p.agg(lam(RR+.012,.17),NEROF,VX,0,VZ);p.agg(lam(RR-.004,.005),so(0x8d9a95,.18,0,.1),VX,.172,VZ);p.agg(lam(RR+.016,.055),so(0x1a1a1b,.55,.1,0),VX,1.82,VZ);
      PIANI_V.slice(1).forEach(y=>{const L=ova(RR-.012);L.push(L[0]);p.tubo(L.map(([a,b])=>[VX+a,y,VZ+b]),.0035,ORLO,60)});ova(RR-.002,2).forEach(([a,b])=>p.c(.004,1.65,CROMO,VX+a,.17,VZ+b,{seg:6}));p.b(.02,.03,.03,CROMO,VX-RR-.004,1.77,VZ-.16);
      [-.3,.3].forEach(k=>p.t([[0,0],[.022,0],[.012,.03],[.005,.045]],CROMO,VX,1.7,VZ+k,1,{seg:10}));
      const SM=so(0xece9e1,.18,.12,.05),SMB=so(0xdfe2e4,.18,.12,.05),CO=so(0xa9602f,.3,.15,.05),NE=so(0x1b1a1c,.2,.05,.05),RS=so(0xa81c1f,.2,.05,.05),TU=so(0x173f49,.2,.05,.05),VE=so(0x6d8f2c,.2,.05,.05),OC=so(0xc58a2c,.3,.1,.05),
        F={vaso:[[0,0],[.045,0],[.062,.03],[.058,.07],[.036,.095],[.048,.12],[.043,.12],[.03,.095],[0,.09]],ciotola:[[0,0],[.035,0],[.06,.04],[.075,.065],[.07,.065],[.05,.035],[0,.012]],cilindro:[[0,0],[.045,0],[.047,.1],[.043,.1],[.04,.015],[0,.015]],anelli:[[0,0],[.04,0],[.054,.018],[.044,.036],[.056,.055],[.044,.074],[.05,.09],[.044,.09],[.036,.07],[0,.06]],piatto:[[0,0],[.05,0],[.095,.018],[.09,.02],[0,.008]],cupola:[[0,0],[.05,0],[.056,.03],[.04,.07],[.014,.095],[.018,.105],[0,.115]],bottiglia:[[0,0],[.045,0],[.055,.04],[.03,.1],[.013,.14],[.02,.165],[0,.16]]},
        K=Object.keys(F),metti1=(f,s,x,y,z,k)=>p.t(F[f],s,x,y,z,k,{seg:14});
      /* tre ripiani di bianchi e terrecotte, due di colorati; file sfalsate dentro l'ovale */
      PIANI_V.forEach((y,l)=>{const chiari=l>1;[-.1,.03,.13].forEach((dx,r)=>{const n=l===4?6:7;for(let i=0;i<n;i++){const z=-.4+.8*i/(n-1)+(r%2?.04:0),lim=LZ+Math.sqrt(Math.max(0,.165**2-dx*dx));if(Math.abs(z)>lim-.03||Q()<.12)continue;const f=K[(i*3+r*2+l)%K.length],s=chiari?(Q()<.16?CO:Q()<.5?SM:SMB):[NE,RS,CO,TU,VE,OC,SM,NE][(i+r*3+l)%8];metti1(f,s,VX-dx-.02,y+.004,VZ+z,.78+Q()*.34)}});
        /* cartellino del prezzo, senza scritta */
        p.b(.004,.055,.055,so(0xe9dfb6,.7,.05,0),VX-RR+.03,y+.01,VZ+.12,[0,0,.12])});
      /* telecamera bianca in cima */
      p.t([[0,0],[.036,0],[.04,.02],[.024,.045],[0,.045]],BIANCO,VX-.02,1.875,VZ-.14,1,{seg:16});p.agg(new THREE.SphereGeometry(.042,18,12),BIANCO,VX-.02,1.955,VZ-.14);p.agg(new THREE.SphereGeometry(.026,14,10),NERO,VX-.043,1.958,VZ-.13)});
    /* i vetri curvi: un velo che si schiarisce di taglio, disegnato una volta sola e senza ombra */
    const T=M.TSL,g=new THREE.ExtrudeGeometry(new THREE.Shape(ova(RR).map(([a,b])=>new THREE.Vector2(a,-b))),{depth:1.65,bevelEnabled:false}).rotateX(-PI/2),[,lati]=g.groups,k=new THREE.BufferGeometry();for(const a in g.attributes){const A=g.attributes[a];k.setAttribute(a,new THREE.BufferAttribute(A.array.slice(lati.start*A.itemSize,(lati.start+lati.count)*A.itemSize),A.itemSize))}
    const v=new THREE.MeshBasicNodeMaterial({color:0xcfe0da,transparent:true,depthWrite:false});v.opacityNode=T.normalView.dot(T.positionViewDirection).abs().oneMinus().pow(2.5).mul(.34).add(.05);v.mrtNode=T.mrt({normal:T.vec4(T.normalView,0)});v.name='vetro';v.opacity=.2;   /* il valore vero è opacityNode; questo dice al calcolo della luce che si passa */
    const o=metti(S,k.translate(VX,.17,VZ),v,false);o.castShadow=o.receiveShadow=false;o.userData.senzaOmbra=true;o.name='vetri_vetrina'}
  gruppo('nicchietta',p=>{p.c(.075,.055,so(0x8fa3a0,.6,.5),2.71,.992,-1.47,{seg:20});for(let i=0;i<9;i++)p.c(.009,.006,so(0x2b3942,.8),2.634+.002*Math.abs(i-4),1.012,-1.51+i*.01,{seg:6,rot:[-PI/2,PI/2]});p.s(.09,.06,.07,so(0xb7a48c,.7),2.71,1.045,-1.47,{seme:20,ammacca:.7});p.s(.06,.03,.08,so(0x6d8fb8,.8),2.67,1.0,-1.5,{seme:21,ammacca:.8})},'ovest');

  /* ---------- 5. nicchia grande: stampante 3D, valigia, quadro, chitarra, telo dei disegni, tavolo pieghevole ---------- */
  gruppo('nicchia a sinistra',p=>{const z=-2.42;
    /* cassettiera con la stampante 3D a torre */
    p.con(-1.42,0,-2.02,.5,p=>{p.b(.42,.5,.44,BETULLA,0,.05,0,0,.004);[.08,.23,.38].forEach((y,i)=>{p.b(.405,.135,.012,BETULLA,0,y,.226+(i===1?.09:0));p.b(.11,.02,.012,ALLU,0,y+.075,.238+(i===1?.09:0))});p.b(.38,.02,.1,NERO,0,.225,.26);[-.17,.17].forEach(x=>[-.18,.18].forEach(q=>p.c(.022,.045,NERO,x,0,q,{seg:8,rot:[0,0,0]})));
      const y=.55;p.b(.38,.06,.34,ALLU,0,y,0,0,.02);p.b(.4,.12,.36,BIANCO,0,y+.83,0,0,.02);[-1,1].forEach(k=>{p.b(.06,.8,.07,ALLU,k*.17,y+.05,.13,0,.02);p.c(.006,.75,CROMO,k*.12,y+.06,.05,{seg:6})});p.b(.07,.8,.06,ALLU,0,y+.05,-.15,0,.02);p.b(.3,.78,.004,so(0x2d3032,.25),0,y+.05,-.1);p.c(.11,.012,so(0x3a3c3e,.3),0,y+.06,.02,{seg:22});
      p.t([[0,0],[.008,.015],[.03,.05],[.03,.075],[0,.08]],NERO,0,y+.36,.03,1,{seg:10});[0,1,2].forEach(i=>{const a=i*2.09+.5;p.tubo([[Math.sin(a)*.03,y+.42,.03+Math.cos(a)*.03],[Math.sin(a)*.12,y+.7,.02+Math.cos(a)*.1]],.004,NERO,4)});p.b(.12,.035,.004,SCHERMO,0,y+.875,.181);p.c(.012,.01,ALLU,.11,y+.89,.18,{seg:10,rot:[0,PI/2]});
      p.t([[0,0],[.05,0],[.075,.07],[.07,.07],[0,.03]],so(0x9a6b3f,.6,.4),.08,y+.95,0,1,{seg:14});p.b(.12,.05,.09,so(0xc7b9a0,.7),-.09,y+.95,.02,[.2])});
    /* valigia nera degli attrezzi, con lo spigolo d'alluminio */
    p.con(-.98,0,-1.84,.35,p=>{p.b(.33,.62,.25,NERO,0,.04,0);[.04,.36,.46,.56,.655].forEach(y=>p.b(.336,.012,.256,ALLU,0,y,0));[-1,1].forEach(a=>[-1,1].forEach(b=>p.b(.014,.62,.014,ALLU,a*.162,.04,b*.122)));p.tubo([[-.07,.667,0],[-.06,.7,0],[.06,.7,0],[.07,.667,0]],.008,NERO,10);[-1,1].forEach(k=>p.c(.006,.4,ALLU,k*.09,.6,-.13,{seg:6}));p.b(.2,.03,.03,NERO,0,.99,-.13,0,.01);[-.1,.1].forEach(x=>[.42,.52,.62].forEach(y=>p.b(.03,.03,.008,CROMO,x,y,.128)));[-1,1].forEach(k=>p.c(.03,.02,NERO,k*.15,.0,-.1,{seg:12,rot:[PI/2,PI/2]}))});
    /* pedana di legno grezzo */
    p.b(1.32,.045,.36,so(0xcdb893,.85,.7,.6,{g:[1,0,0]}),-.72,.06,-2.39,[-.03],.006);[-1.3,-.15].forEach(x=>[-2.5,-2.28].forEach(q=>p.c(.022,.045,NERO,x,.014,q,{seg:8,rot:[0,0,0]})));
    /* tela dipinta appoggiata, dietro il telaio di ferro col casco e la borsa di tela */
    p.b(.5,.68,.022,so(0xb8ad8a,.8),-.98,.105,-2.5,[.08,-.12]);const F=so(0x5b4038,.6,.3,.3),t=(a,b)=>p.tubo([a,b],.011,F,2);
    t([-1.3,1.02,-2.52],[-1.02,1.02,-2.52]);t([-1.02,1.02,-2.52],[-1.02,1.22,-2.52]);t([-1.02,1.22,-2.52],[-.55,1.22,-2.52]);t([-.55,1.22,-2.52],[-.55,1.5,-2.52]);t([-.55,1.5,-2.52],[-.05,1.5,-2.52]);t([-.05,1.5,-2.52],[-.05,.1,-2.45]);t([-1.3,1.02,-2.52],[-1.3,.1,-2.5]);
    p.con(-1.0,1.12,-2.47,.3,p=>{p.agg(new THREE.SphereGeometry(.135,22,14,0,PI*2,0,PI*.62).scale(.92,1,1.12),NERO,0,.04,0);p.t([[.112,-.045],[.128,-.03],[.12,.0]],so(0x3a3b3d,.8),0,.04,0,1,{seg:20});p.b(.2,.1,.02,SCHERMO,0,.0,.13,[0,-.25],.009);p.c(.02,.006,ALLU,.125,.06,0,{seg:12,rot:[PI/2,PI/2]})});
    p.s(.3,.34,.09,TELA,-.46,.98,-2.47,{seme:31,ammacca:.25,quadro:.35});[-1,1].forEach(k=>p.tubo([[-.46+k*.06,1.3,-2.46],[-.47+k*.03,1.45,-2.47],[-.5,1.515,-2.52]],.009,TELA,8));p.b(.15,.03,.002,ARANCIO,-.46,1.12,-2.424);p.b(.1,.012,.002,ARANCIO,-.48,1.095,-2.424);
    /* chitarra */
    p.con(-.66,.11,-2.4,.1,p=>{const LG=so(0xb0571c,.22,.1,.1,{g:[.4,0,0]}),OR=so(0x3c1a0c,.25),s=new THREE.Shape();s.moveTo(0,0);s.bezierCurveTo(.2,0,.2,.2,.12,.25);s.bezierCurveTo(.1,.29,.14,.31,.13,.37);s.bezierCurveTo(.12,.45,.05,.46,0,.46);s.bezierCurveTo(-.05,.46,-.12,.45,-.13,.37);s.bezierCurveTo(-.14,.31,-.1,.29,-.12,.25);s.bezierCurveTo(-.2,.2,-.2,0,0,0);
      const e=(d,z,k)=>new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:10}).scale(k,k,1).translate(0,.23*(1-k),z);p.agg(e(.09,-.09,1),OR,0,0,0,[0,-.14]);p.agg(e(.004,.0,.93),LG,0,0,0,[0,-.14]);
      p.con(0,0,0,0,p=>{p.c(.045,.004,NERO,0,.29,-.034,{seg:20,rot:[0,PI/2-.14]});p.b(.1,.018,.01,OR,0,.12,-.012,[0,-.14]);p.b(.05,.4,.02,so(0x2a1710,.4),0,.36,-.044,[0,-.14]);p.b(.07,.15,.016,OR,0,.755,-.104,[0,-.2]);for(let i=0;i<3;i++)[-1,1].forEach(k=>p.c(.007,.02,BIANCO,k*.042,.78+i*.04,-.105-i*.007,{seg:6,rot:[0,0,k*PI/2]}));for(let i=0;i<7;i++)p.b(.05,.002,.002,CROMO,0,.42+i*.045,-.041-i*.0063,[0,-.14])})});
    /* lampada a spicchi di vetro verde, busta, pannello bianco */
    p.agg(new THREE.CylinderGeometry(.03,.13,.17,8,1,true).toNonIndexed().translate(0,.085,0),so(0x2c5c3c,.2),-.28,.115,-2.36);for(let i=0;i<8;i+=2){const a=(i+.5)*PI/4;p.con(-.28,.115,-2.36,a,p=>p.b(.055,.15,.002,so(0xa58b2a,.25),0,.012,.074,[0,-.53]))}p.c(.012,.05,so(0x8a6a2c,.4,.2,.2,{m:.5}),-.28,.28,-2.36,{seg:8});p.s(.17,.2,.15,PLAST,-.44,.105,-2.35,{seme:33,ammacca:.6,carta:true});p.b(.26,.34,.012,BIANCO,-.1,.105,-2.36,[-.35,-.25],.005);p.b(.12,.1,.002,so(0x1f7a62,.6),-.093,.2,-2.378,[-.35,-.25]);});
  figura('quadro','',-.98,.445,-2.525+.045,.46,.63,[.08,-.12,0]);
  /* il tavolo chiaro ora sta qui, davanti al telo, con le due sedie rosse; accanto il tavolo pieghevole chiuso, coi cassetti verso la sala (giro 144) */
  gruppo('nicchia a destra',p=>{p.con(.56,0,-2.235,PI/2,p=>{p.b(.74,.026,1.24,BETULLA,0,.735,0,0,.004);[-1,1].forEach(k=>{p.b(.62,.035,.07,GRIGIO,0,.02,k*.5,0,.01);p.b(.11,.68,.05,GRIGIO,0,.05,k*.5);p.b(.05,.62,.054,so(0x4d5052,.5,.2,.2,{m:.3}),0,.08,k*.5);p.b(.55,.03,.05,GRIGIO,0,.705,k*.5);[-.28,.28].forEach(x=>p.c(.02,.02,NERO,x,0,k*.5,{seg:8}))});p.b(.035,.09,1.0,GRIGIO,0,.62,0)});
    sedia(p,.30,-1.74,PI-.08);sedia(p,.86,-1.72,PI+.06);
    /* vasetti bianchi appena smaltati a sinistra */
    const y=.761,SM=so(0xf0eee8,.3,.1,.05);[[.10,-2.32,1],[.24,-2.42,.95],[.30,-2.24,.9],[.42,-2.34,.8],[.38,-2.10,.85]].forEach(([x,z,k],i)=>p.t([[0,0],[.04,0],[.062,.03],[.058,.055],[.04,.068],[.05,.085],[.045,.085],[.03,.06],[0,.05]],SM,x,y,z,k,{seg:18}));p.t([[0,0],[.045,0],[.062,.03],[.05,.065],[.055,.075],[.05,.075],[0,.05]],SM,.10,y+.085,-2.32,1,{seg:18});p.t([[0,0],[.05,0],[.052,.04],[.056,.042],[.054,.052],[.02,.06],[.012,.07],[0,.07]],SM,.20,y,-2.08,1,{seg:18});
    /* tavolo pieghevole: lato corto coi tre cassetti in vista, ali abbassate ai fianchi */
    p.con(1.43,0,-2.2,0,p=>{const w=.27,d=.78;p.b(w+.02,.026,d,PINOV,0,.75,0,0,.004);[-1,1].forEach(k=>{p.b(.022,.68,d,PINOV,k*(w/2+.028),.07,0);[-1,1].forEach(j=>p.b(.05,.75,.05,PINO,k*(w/2-.03),0,j*(d/2-.05)))});[.1,.315,.53].forEach(y=>{p.b(w-.09,.2,.02,PINO,0,y,d/2-.035);p.b(.05,.022,.004,so(0x2a1c10,.9),0,y+.17,d/2-.024)});p.b(w-.08,.05,.03,PINO,0,.03,d/2-.04);p.b(.01,.62,.62,so(0x5a3d22,.9),0,.1,0);
      p.con(-.02,.776,-.2,.5,p=>{p.b(.17,.025,.11,BIANCO,0,0,0,0,.01);p.c(.115,.09,BIANCO,0,.13,-.045,{seg:28,rot:[0,PI/2]});p.c(.098,.002,so(0x9c9a95,.6),0,.13,.046,{seg:28,rot:[0,PI/2]});for(let i=0;i<9;i++)p.b(.185-Math.abs(i-4)*.018,.005,.006,BIANCO,0,.048+i*.02,.048);p.b(.05,.012,.03,BIANCO,0,.235,-.03)});p.b(.11,.028,.08,NERO,.04,.776,.03,[.2],.005)});
    /* presa e filo nero lungo il battiscopa */
    p.b(.008,.09,.13,BIANCO,2.6,.3,-1.66,0,.003);p.tubo([[2.585,.33,-1.64],[2.5,.2,-1.7],[2.2,.05,-1.755],[1.9,.02,-1.74],[1.75,.02,-1.72]],.0045,NERO,18)});
  gruppo('disegni al muro',p=>{p.b(1.02,.012,.012,so(0x8d8474,.8),.77,1.68,-2.622);p.b(.17,.1,.002,CARTA,1.36,1.28,-2.624,[0,0,-.1]);[[.12,.17,.36,2.03],[.42,.13,.17,2.12]].forEach(([x,w,h,y])=>p.tubo([[x-w/2,y+h,-2.62],[x,y+h+.035,-2.62],[x+w/2,y+h,-2.62]],.0025,INCH,10))},'nord');
  figura('telo','nord',.77,1.24,-2.622,.98,.88);figura('fiori','nord',.12,2.03+.18,-2.622,.17,.36);figura('cuore','nord',.42,2.12+.085,-2.622,.13,.17);

  /* ---------- 6. appendiabiti e sedia accanto all'arco ---------- */
  gruppo('appendiabiti',p=>{const stelo=(x,z,h)=>{p.t([[0,0],[.2,0],[.205,.02],[.19,.045],[.05,.06],[0,.06]],so(0x3a3b3e,.6),x,0,z,1,{seg:26});p.c(.022,h-.05,GRIGIO,x,.05,z,{seg:12});p.t([[.14,0],[.15,.0],[.15,.02],[.14,.02],[.14,0]],NERO,x,.42,z,1,{seg:22});for(let i=0;i<8;i++){const a=i*PI/4,y=i%2?h-.12:h-.02,r=i%2?.13:.17;p.tubo([[x,y-.04,z],[x+Math.cos(a)*r,y,z+Math.sin(a)*r]],.009,GRIGIO,3);p.agg(new THREE.SphereGeometry(.024,10,8),NERO,x+Math.cos(a)*r,y,z+Math.sin(a)*r)}},
    /* capo appeso: cade dritto, più largo in basso, con le pieghe */
    capo=(x,z,a,r,y0,h,w,d,s,k)=>{const X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;p.con(X,y0,Z,-a+PI/2,p=>{const g=new THREE.CylinderGeometry(.35,.5,h,20,7),q=g.attributes.position;for(let i=0;i<q.count;i++){const y=q.getY(i)/h+.5,f=Math.atan2(q.getZ(i),q.getX(i)),e=1+.13*(1.15-y)*Math.sin(f*7+k)+.08*Math.sin(f*3+k*2+y*4);q.setXYZ(i,q.getX(i)*w*e*(.55+.45*Math.min(1,(1-y)*3+.15)),q.getY(i),q.getZ(i)*d*e)}g.computeVertexNormals();p.agg(g.translate(0,h/2,0),s,0,0,0)})};
    stelo(-2.12,-.76,1.74);stelo(-2.05,-1.52,1.72);
    [[.1,.15,.62,.98,.3,.13,TELA],[1.0,.14,.55,1.05,.28,.12,TELA],[2.1,.13,.42,1.18,.3,.13,NEROT],[3.3,.12,.5,1.12,.28,.12,so(0x5e5a62,.95,.3,.05)],[4.3,.14,.42,1.2,.3,.14,NEROT],[5.3,.15,.6,1.0,.28,.12,so(0xcab892,.95,.4,.05)]].forEach(([a,r,y,h,w,d,s],i)=>capo(-2.12,-.76,a,r,y,h,w,d,s,i));
    [[.3,.14,.62,1.0,.32,.14,so(0x8a5a36,.95)],[1.5,.13,.7,.92,.3,.13,so(0xc9c42e,.7)],[2.8,.12,.65,.98,.3,.13,so(0xd9d0bf,.95)],[5.2,.15,.55,1.08,.32,.15,so(0x1c2338,.95)]].forEach(([a,r,y,h,w,d,s],i)=>capo(-2.05,-1.52,a,r,y,h,w,d,s,i+9));});
  /* cordini rossi e neri appesi sulla spalla dell'arco; cartello dell'uscita */
  gruppo('cordini',p=>{const x=-2.66,z=-.62;[-1,1].forEach(k=>p.tubo([[x,2.08,z],[x+.004,1.9,z+k*.018],[x+.002,1.6,z+k*.022],[x+.004,1.42,z+k*.004]],.008,k>0?ROSSO:NERO,12));p.b(.012,.05,.02,CROMO,x+.004,1.37,z);p.tubo([[x+.006,2.05,z],[x+.01,1.8,z+.03],[x+.006,1.68,z+.045],[x+.008,1.6,z+.02]],.006,NERO,10);
    p.b(.02,.26,.2,BIANCO,XWM+.004,1.86,1.93)},'lab');
  figura('uscita','lab',XWM+.016,1.99,1.93,.19,.25,[PI/2,0,0]);

  Object.entries(PIANI).forEach(([l,L])=>{const n=L.reduce((a,q)=>a+q.index.count,0),P=[],N=[],U=[],I=[];L.forEach(q=>{const k=P.length/3;P.push(...q.attributes.position.array);N.push(...q.attributes.normal.array);U.push(...q.attributes.uv.array);q.index.array.forEach(i=>I.push(k+i))});
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));G.setIndex(I);const o=metti(S,G,MD,false);o.userData.senzaOmbra=true;if(l)lato(o,l)})
}
const XWM=-2.29;
