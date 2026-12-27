/* ===== ESTERNO DEL CONVENTO =====
   Solo da vedere, disegnato a mano (nessuno scan, nessuna foto): facciata con il portone della zona forni,
   terrazza sopra i forni, terrazza della stanza dietro la scala del patio, l'edificio alto del Laboratorio
   (la sua facciata sul patio sta in stanze/patio.js; qui le parti a destra e a sinistra e il tetto),
   vicolo lungo il fianco, piazzetta davanti; verso destra (-x) tutto sfuma, sulle stanze non ancora disegnate.
   I TESTI stanno in contenuti/esterno.json; le specifiche in docs/stanze/esterno.md.
   Coordinate del mondo (quelle del Laboratorio), metri, y verso l'alto, pavimento a y = 0.
   Guardando il portone dalla piazzetta si guarda verso +z: a sinistra (+x) il vicolo, a destra (-x) le stanze non ancora disegnate.
   Ogni pezzo dice quali stanze copre (M.esterno): si dissolve quando una di quelle è attiva o ci si avvicina. */
registraStanza({
  id:'esterno',
  posizione:{x:0,z:0,rot:0},
  centro:[-3.2,-24],
  doors:[],
  etichette:{},
  viste:{insieme:[[11.1,16.8,-55.3],[-3.5,4.5,-20]],alto:[[-2,42,-11],[-2,0,-11.01]],occhio:[-2.6,1.6,-27]},
  /* la piazzetta e il vicolo: spostando lì la vista, l'esterno diventa la stanza attiva */
  dentro:p=>p.y<6&&((p.z<-19.6&&p.z>-30&&p.x>-14&&p.x<5)||(p.z<11&&p.z>-19.6&&p.x>-0.3+0.29*(p.z+19.45)&&p.x<2.7+0.29*(p.z+19.45))),
  ombra:{left:-16,right:16,top:16,bottom:-16},

  struttura(M){
    const {S,B,C,std,TX,canvasTex,mottle,stroke,parete,gruppo,rnd,esterno}=M,tel=M.telefono??matchMedia('(pointer:coarse)').matches;
    const FORNI=['zona-forni'],PATIO=['patio'],
      /* il Deposito c'è solo nella mappa nuova: nella vecchia ciò che lo copre vale per il Laboratorio (nominarlo la fermava con un errore, giro 114) */
      DEP=[M.realistica?'deposito':'laboratorio'],EDIFICIO=M.realistica?['laboratorio','deposito','studio']:DEP;
    /* filo interno del muro lungo il vicolo: prosegue il muro obliquo del Laboratorio (passa per lo spigolo dei forni) */
    const L=z=>5.08+0.3295*(z+0.275);
    const ZF=-19.13,SP=.32,ZE=ZF-SP;           /* facciata: faccia interna (dietro il portone) e faccia sulla piazzetta */
    const HT=7.3,HP=8.2;                        /* terrazza sopra i forni e cima del parapetto */
    /* faccia esterna del muro sul vicolo: i muri antichi sono spessi, e dalle foto lo spigolo sta 1,5 m a sinistra della cornice
       del portone (visto da fuori); da lì il muro si raccorda con quello del Laboratorio, al quale accanto al Laboratorio è parallelo.
       Misure della facciata prese sulle foto dal drone, con il portone (3 m di cornice) come metro */
    /* mappa nuova: ZR = faccia esterna del retro, dietro il Deposito; VX = filo del vicolo (giro 114). VY = quota della strada, rifatta al
       giro 116 sulla foto del fronte: sale subito dallo spigolo della facciata, allo spigolo del Laboratorio è già a 2,4 m (le sue finestre
       stanno 70 cm sopra la strada), poi quasi in piano fino al Deposito e di nuovo in salita fino al portale; davanti al sagrato scende */
    const QV=[[-40,-.7],[-30.8,-.68],[-26,-.045],[-19.6,-.04],[-18.25,0],[-16,.6],[-12,1.3],[-8,1.95],[-4,2.42],[0,2.6],[5,2.82],[8,3.3],[11.5,3.95],[15,4.25],[60,4.25]],
      quota=z=>{const i=Math.max(1,Math.min(QV.length-1,QV.findIndex(q=>q[0]>z))),[a,p]=QV[i-1],[b,q]=QV[i];return p+(q-p)*Math.max(0,Math.min(1,(z-a)/(b-a)))},
      VY=z=>[-1.2,-.6,0,.6,1.2].reduce((s,d)=>s+quota(z+d)/5,0);   /* media su 2,4 m: senza spigoli */
    const ZR=9.35,VX=z=>(z=Math.min(z,15),LO(z)+(z<7?0:z<11?.11*(z-7)**2:1.76+.88*(z-11))),
      /* bordo del vicolo verso l'edificio: dal retro in poi si allarga fino al muro e al portale */
      XS=z=>z<ZR?VX(z):z<11.4?8.5+(z-ZR)*1.0:Math.min(12.95,10.55+(z-11.4)*.185);
    /* pezzo addossato al muro sul vicolo (finestre, vicolo in salita): sparisce e torna con quel tratto di muro.
       es, davanti: vedi esterno() nel motore */
    const TRATTO={'zona-forni':[-19.45,-11.95],patio:[-11.95,-3.73],laboratorio:[-3.73,2.7],deposito:[2.7,ZR]},VICINO={'zona-forni':'patio',patio:['zona-forni','laboratorio'],laboratorio:'deposito',deposito:'laboratorio'},
      segue=(o,st,es=TRATTO[st].map(z=>({x:LO(z)-.2,z})),davanti=[].concat(VICINO[st]))=>esterno(o,[st],'muro',{es,davanti});
    /* finestre sul vicolo nella mappa nuova: [z del centro, larghezza, quota, altezza]. La prima è quella del Laboratorio */
    const FV={laboratorio:[[-.275,1.0,3.25,1.1],[1.5,.6,6.6,.95],[1.5,.75,10.65,1.3],[-.6,.42,10.9,.45]],deposito:[[5.17,1.03,3.72,.76]]};
    const ZT=-3.73,X0=-0.3,LO=z=>z<ZT?X0+(z-ZE)*(L(ZT)+.4-X0)/(ZT-ZE):L(z)+.4,XB=LO(ZE),KV=Math.hypot(.3295,1);   /* KV: metri di muro obliquo per metro di z */
    /* servono anche a prova/stanze/esterno.js, che ci mette infissi, muretto, terreno e portale */
    /* BM = filo del muretto dall'altra parte del vicolo: cinque viste danno la stessa retta (scarto 30 cm), larga 4,5-4,8 m e non 3 come si credeva;
       oltre il Deposito si raccorda con la curva verso il portale (giro 116) */
    const BM=z=>Math.max(.281*z+10.15,VX(z)+3.2);
    M.comune={LO,VX,VY,XS,BM,FV,ZR,KV,segue};

    /* --- materiali disegnati: texture su misura (1 texture = tutto il pezzo), con le sfumature dentro --- */
    /* tela di w × h metri (al massimo max px per metro; sul telefono metà, giro 82: memoria); disegna(g,px per metro) poi sfuma: {x0:[da,a]} metri in cui l'opacità va da 0 a 1, ecc. */
    function tela(w,h,disegna,sf={},max=96){
      /* mappa nuova: qui il colore lo mette il materiale realistico, della tela resta solo la sfumatura ai bordi (giro 115) */
      if(M.realistica&&disegna.soloBordi){max=8;disegna=(g,p,W,H)=>g.fillRect(0,0,W,H)}
      const ppm=(tel?.5:1)*Math.min(max,2048/Math.max(w,h)),c=document.createElement('canvas');
      c.width=Math.max(1,Math.round(w*ppm));c.height=Math.max(1,Math.round(h*ppm));const g=c.getContext('2d');disegna(g,ppm,c.width,c.height);
      g.globalCompositeOperation='destination-in';
      const bordo=(k,[a,b])=>{const vert=k==='y0'||k==='y1',lato=vert?c.height:c.width,pa=a*ppm,pb=b*ppm,
          gr=vert?g.createLinearGradient(0,k==='y0'?c.height-pa:pa,0,k==='y0'?c.height-pb:pb):g.createLinearGradient(k==='x0'?pa:lato-pa,0,k==='x0'?pb:lato-pb,0);
        [[0,0],[.35,.12],[.7,.5],[1,1]].forEach(([f,o])=>gr.addColorStop(f,`rgba(0,0,0,${o})`));g.fillStyle=gr;g.fillRect(0,0,c.width,c.height)};
      Object.entries(sf).forEach(([k,v])=>bordo(k,v));g.globalCompositeOperation='source-over';
      const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;t.repeat.set(1/w,1/h);return t}
    const lastre=(col,linea,seed,lw=3)=>(g,p,W,H)=>{g.fillStyle=col;g.fillRect(0,0,W,H);mottle(g,W*H/(p*p)*10|0,p*.12,['rgba(255,255,255,.4)','rgba(0,0,0,.25)'],.2,seed);
      const q=rnd(seed);let y=0;while(y<H){const h=p*(.7+q()*.5);let x=-q()*p;while(x<W){stroke(g,[[x,y],[x,y+h]],linea,lw);x+=p*(.8+q()*.9)}stroke(g,[[0,y],[W,y]],linea,lw);y+=h}};
    const mat=(t,o={})=>std(Object.assign({map:t,transparent:true,side:THREE.DoubleSide},o));

    /* lastra orizzontale: poligono [[x,z],...] a quota y, spessore sp; la texture copre il rettangolo che lo contiene */
    function lastra(pts,y,sp,disegna,sf,copre,tetto,max){const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
      const sh=new THREE.Shape(pts.map(([x,z])=>new THREE.Vector2(x,-z))),geo=sp?new THREE.ExtrudeGeometry(sh,{depth:sp,bevelEnabled:false}):new THREE.ShapeGeometry(sh);
      const t=tela(x1-x0,z1-z0,disegna,sf,max);t.offset.set(-x0/(x1-x0),z1/(z1-z0));
      const me=new THREE.Mesh(geo,mat(t,{side:THREE.FrontSide}));me.rotation.x=-Math.PI/2;me.position.y=y;me.receiveShadow=true;S.add(me);
      if(copre)esterno(me,copre,tetto);return me}
    /* muro dritto: come parete, con la texture su misura */
    function muro(da,a,h,sp,disegna,sf,copre,fori,tetto,altro){const lung=Math.hypot(a[0]-da[0],a[1]-da[1]),hm=typeof h==='function'?Math.max(...[0,.25,.5,.75,1].map(f=>h(f*lung))):h;
      const me=parete({da,a,h,sp,fori,mat:mat(tela(lung,hm,disegna,sf))});if(disegna.rosa)me.userData.rosa=true;esterno(me,copre,tetto,altro);return me}
    /* fascia orizzontale (marcapiano, copertina) da quota y, alta h: un muro basso sollevato */
    const pietraT=(g,p,W,H)=>{g.fillStyle='#e8dfcc';g.fillRect(0,0,W,H);mottle(g,W*H/(p*p)*20|0,p*.06,['rgba(160,140,110,.4)'],.2,3)};pietraT.soloBordi=true;
    function fascia(da,a,y,h,sp,sf,copre){const me=muro(da,a,h,sp,pietraT,sf,copre);me.position.y=y;me.userData.pietra=true;return me}
    /* striscia a terra lungo il muro del vicolo: da z0 a z1, da d0 a d1 metri dalla sua faccia esterna; la texture va di traverso e per il lungo */
    function striscia(z0,z1,d0,d1,y,disegna,sf,max){const P=[[LO(z0)+d0,z0],[LO(z0)+d1,z0],[LO(z1)+d1,z1],[LO(z1)+d0,z1]],g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(P.flatMap(([x,z])=>[x,y,z]),3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));
      g.setIndex([0,2,1,0,3,2]);g.computeVertexNormals();const t=tela(d1-d0,Math.hypot(P[3][0]-P[0][0],z1-z0),disegna,sf,max);t.repeat.set(1,1);
      const me=new THREE.Mesh(g,mat(t));me.receiveShadow=true;S.add(me);return me}

    /* grana fine: n puntini per m² chiari e scuri */
    /* mappa nuova (giro 121): i puntini si disegnano su un quadrato di 256 pixel e si ripetono; a uno a uno sul sagrato erano centinaia di migliaia */
    const grana=(g,p,W,H,n,seed,scuri=.12,chiari=.18)=>{if(M.realistica&&W*H>4*65536){const c=document.createElement('canvas');c.width=c.height=256;grana(c.getContext('2d'),p,256,256,n,seed,scuri,chiari);g.fillStyle=g.createPattern(c,'repeat');g.fillRect(0,0,W,H);return}
      const q=rnd(seed);for(let i=0;i<W*H/(p*p)*n;i++){const v=q();
      g.fillStyle=v<.5?`rgba(70,60,50,${scuri*q()})`:`rgba(255,252,245,${chiari*q()})`;g.fillRect(q()*W,q()*H,1+q()*1.4,1+q()*1.4)}};

    /* pietra chiara (leccese) per cornici, lesena, marcapiano e gradone: grana e qualche macchia */
    const pietraTX=canvasTex(256,(g,s)=>{g.fillStyle='#e6dcc8';g.fillRect(0,0,s,s);mottle(g,60,14,['#d8cbb2','#f1eadc'],.35,91);grana(g,256,s,s,1200,92,.2,.25)},1);
    /* --- a terra (non si dissolvono): sagrato lastricato davanti alla facciata, vicolo e strada in asfalto --- */
    /* sagrato: lastre chiare rettangolari in file parallele alla facciata, a giunti sfalsati, toni appena diversi;
       una fascia di lastre di traverso e la griglia davanti al portone (foto dal drone) */
    /* profilo del sagrato (foto dal drone): il gradone triangolare nell'angolo, dallo spigolo allo stipite, con la punta in fuori;
       dalla punta il bordo va in diagonale e curva fino a 6 m davanti al portone, poi corre parallelo alla facciata fino al pluviale,
       poi un blocco di pietra basso, e verso la chiesa il sagrato continua più profondo (sfuma) */
    /* mappa nuova (giro 117): si ferma dove comincia il lastricato della chiesa. Due superfici a un millimetro sfarfallavano davanti al portone */
    const PX0=M.realistica?-8.9:-16,PZ0=ZE-9.5,E=[[-1.0,ZE-1.7],[-2.9,ZE-4.3],[-3.5,ZE-5.3],[-4.1,ZE-5.9],[-4.8,ZE-6.2],...(M.realistica?[[-5.6,ZE-5.4],[-6.5,ZE-5.1],[-7.2,ZE-6.6],[-8.3,ZE-9],[-8.8,ZE-10.6]]:[[-6.5,ZE-6.2],[-9.0,ZE-7.8]])],
      SAG=[[PX0,ZE],[XB,ZE],...E,[PX0,PZ0]];
    const sagrato=(g,p,W,H)=>{g.fillStyle='#d8d2c6';g.fillRect(0,0,W,H);const q=rnd(5),X=x=>(x-PX0)*p,Y=z=>(z-PZ0)*p;
      let y=H;while(y>0){const h=p*(.38+q()*.12);let x=-q()*p*.6;
        while(x<W){const w=p*(.55+q()*.45),t=q();g.fillStyle=`rgba(${t<.5?'255,250,240':'150,140,125'},${.05+q()*.1})`;g.fillRect(x,y-h,w,h);
          stroke(g,[[x,y-h],[x,y]],'rgba(130,120,105,.55)',1.4);x+=w}
        stroke(g,[[0,y-h],[W,y-h]],'rgba(130,120,105,.55)',1.4);y-=h}
      /* fasce di lastre più scure: lungo il bordo, e due di traverso dalla facciata (al pluviale e verso la chiesa) */
      const fascia=(pts,w)=>{g.lineCap='butt';g.lineJoin='miter';g.strokeStyle='rgba(150,140,124,.35)';g.lineWidth=w*p;g.beginPath();pts.forEach(([x,z],k)=>k?g.lineTo(X(x),Y(z)):g.moveTo(X(x),Y(z)));g.stroke();
        g.strokeStyle='rgba(120,110,95,.55)';g.lineWidth=1.4;g.stroke()};
      fascia(E.slice(0,-1).map(([x,z],k)=>[x+(k<2?.15:0),z+.2]),.4);fascia([[-5.9,ZE],[-6.3,ZE-6.0]],.38);fascia([[-9.1,ZE],[-10.9,ZE-7.4]],.38);
      grana(g,p,W,H,900,6,.16,.22);
      /* griglia davanti al portone */
      g.strokeStyle='rgba(60,55,50,.85)';g.lineWidth=2.5;g.strokeRect(X(-3.45),Y(ZE-1.0),.5*p,.34*p);g.fillStyle='rgba(120,115,108,.4)';g.fillRect(X(-3.45),Y(ZE-1.0),.5*p,.34*p)};
    lastra(SAG,M.realistica?.015:.004,0,sagrato,M.realistica?{}:{x0:[0,6]},null,false,110).userData.sagrato=true;
    /* bordo: cordolo basso fino al pluviale, poi il blocco di pietra */
    {const pz=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),std({map:pietraTX}));
      const tra=(a,b,h,w)=>{const m=pz.clone(),l=Math.hypot(b[0]-a[0],b[1]-a[1]);m.scale.set(l,h,w);m.position.set((a[0]+b[0])/2,h/2,(a[1]+b[1])/2);m.rotation.y=-Math.atan2(b[1]-a[1],b[0]-a[0]);m.castShadow=m.receiveShadow=true;S.add(m)};
      /* nella mappa nuova il bordo è un muretto che scende con il terreno, in prova/stanze/esterno.js */
      if(M.realistica)M.comune.E=E;else{const n=E.length-1;for(let k=0;k<n-1;k++)tra(E[k],E[k+1],.04,.12);tra(E[n-1],E[n],.45,.42)}}
    /* gradone triangolare nell'angolo: pietra chiara, alto 20 cm, dallo spigolo allo stipite sinistro del portone (visto da fuori) */
    const TRI=[[XB,ZE],[-1.72,ZE],E[0]];
    {const sh=new THREE.Shape(TRI.map(([x,z])=>new THREE.Vector2(x,-z))),me=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.2,bevelEnabled:false}),std({map:pietraTX}));
      me.rotation.x=-Math.PI/2;me.castShadow=me.receiveShadow=true;S.add(me)}
    /* luci a terra lungo la facciata: una sul gradone, poi verso la lesena e oltre */
    {const anello=std({color:0x6d6a66}),vetro=std({color:0xf3ead2,emissive:0x5a4a2a});
      const T=[[-1.05,ZE-.35,.2],[-6.25,ZE-.6,0],[-9.5,ZE-.75,0],[-12.75,ZE-.75,0]];
      /* mappa nuova: la quinta davanti all'ala e i vetri accesi di sera (giro 131, foto di notte): la luce sul muro la fa prova/stanze/esterno.js */
      if(M.realistica){T.push([-17.35,ZE-.75,0]);M.comune.terra={T,vetro}}
      T.forEach(([x,z,y])=>{C(S,.13,.012,anello,x,y,z,20);C(S,.085,.016,vetro,x,y,z,20)})}
    /* asfalto: scuro e caldo, rattoppi più scuri, crepe sottili, grana */
    const asfalto=seed=>Object.assign((g,p,W,H)=>{g.fillStyle='#625c57';g.fillRect(0,0,W,H);const q=rnd(seed);
      for(let i=0;i<W*H/(p*p)*.08;i++){g.fillStyle=`rgba(${q()<.5?'40,36,34':'120,112,104'},${.12+q()*.12})`;g.fillRect(q()*W,q()*H,p*(.4+q()*1.4),p*(.3+q()*.9))}
      for(let i=0;i<W*H/(p*p)*.05;i++){let x=q()*W,y=q()*H;const pts=[[x,y]];for(let k=0;k<6;k++){x+=(q()-.5)*p*.3;y+=(q()-.3)*p*.25;pts.push([x,y])}stroke(g,pts,'rgba(30,27,25,.5)',1.2)}
      grana(g,p,W,H,1400,seed+1,.25,.16)},{soloBordi:true});
    /* vicolo largo 3 m lungo il muro, dalla facciata fin oltre il Laboratorio: sfuma in fondo */
    if(!M.realistica)striscia(ZE,13,0,3,0.003,asfalto(9),{y1:[0,6]},80);
    else{/* nella mappa nuova il vicolo sale (VY); oltre il Laboratorio piega verso est; davanti al sagrato scende e a destra sfuma nella terra */
      const strada=(a,b,n,t,xa,xb,uv,st)=>{const P=[],UV=[],I=[];for(let i=0;i<=n;i++){const z=a+(b-a)*i/n,y=VY(z)+.003;
          P.push(xa(z),y,z,xb(z),y,z);UV.push(uv(xa(z),z)[0],uv(xa(z),z)[1],uv(xb(z),z)[0],uv(xb(z),z)[1]);if(i)I.push(2*i-2,2*i,2*i-1,2*i,2*i+1,2*i-1)}
        const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();
        const me=new THREE.Mesh(g,t);me.receiveShadow=true;me.userData.asfalto=me.userData.senzaOmbra=true;S.add(me);if(st)segue(me,st)},
        ma=(w,h,sf)=>{const t=tela(w,h,asfalto(9),sf);t.repeat.set(1,1);return mat(t)},v=ma(4.6,38,{y1:[0,2.5]}),bordo=z=>XS(z)-(z<2.7?.03:.25);
      [[ZE,-11.95,8,'zona-forni'],[-11.95,-3.73,8,'patio'],[-3.73,2.7,7,'laboratorio'],[2.7,16.6,22,'deposito']].forEach(([a,b,n,st])=>
        strada(a,b,n,v,bordo,z=>BM(z)-.1,(x,z)=>[x<VX(z)+1?0:1,(z-ZE)/(16.6-ZE)],st));
      /* davanti ai gradini l'asfalto arriva fino al muro a destra (foto di Francesco, giro 116) */
      const D=ma(23,20,{x0:[0,1],y0:[0,5],x1:[0,1.2]}),PG=-18.6;for(const [a,b,n,xa] of [[-39.45,-31.4,8,PG],[-31.4,ZE,12,-8.6]])strada(a,b,n,D,()=>xa,z=>z>ZE-9?BM(z)-.1:Math.min(XB+4.7,BM(ZE-9)-.1+(ZE-9-z)),(x,z)=>[(x-PG)/(XB+4.7-PG),(z+39.45)/20])}
    /* asfalto davanti al sagrato, fino al suo bordo, dove scende il vicolo: sfuma verso destra e verso il fondo */
    if(!M.realistica)lastra([[PX0,-31],[PX0,PZ0],...E.slice().reverse(),[XB,ZE],[XB+3,ZE],[XB+4.7,-31]],0.002,0,asfalto(19),{x0:[0,7],y1:[0,5],x1:[0,2]},null,false,60).userData.asfalto=true;
    /* muretto basso intonacato dall'altra parte del vicolo, continuo, con la copertina: sfuma in fondo. Nella mappa nuova, dove il vicolo
       sale, è in prova/stanze/esterno.js */
    if(!M.realistica){const muretto=(g,p,W,H)=>{g.fillStyle='#ece2d6';g.fillRect(0,0,W,H);grana(g,p,W,H,500,31,.12,.2);g.fillStyle='rgba(190,160,140,.25)';g.fillRect(0,H*.82,W,H*.18)};
      const da=[XB+3.4,ZE-9],a=[LO(13)+3.15,13],cop=(g,p,W,H)=>{g.fillStyle='#f3ece2';g.fillRect(0,0,W,H)};
      muro(da,a,.95,.22,muretto,{x1:[0,8]},[]);muro(da,a,.08,.3,cop,{x1:[0,8]},[]).position.y=.95}

    /* --- facciata del convento: pietra leccese intonacata di rosa, portone ad arco con cornice in pietra chiara;
       finisce a destra con la lesena in pietra chiara oltre la finestra (dopo c'è la chiesa, non disegnata) --- */
    /* rosa: la stessa pietra intonacata della facciata del patio (TX.rosa, 2 m per piastrella), ripetuta sulla tela del pezzo */
    const rosa=(g,p,W,H)=>{const pt=g.createPattern(TX.rosa.image,'repeat'),k=2*p/TX.rosa.image.width;pt.setTransform(new DOMMatrix([k,0,0,k,0,H%(2*p)]));g.fillStyle=pt;g.fillRect(0,0,W,H)};rosa.rosa=rosa.soloBordi=true;
    /* mappa nuova (giro 116): XA e XT = dove finiscono verso la chiesa i tetti bassi e l'edificio alto, dalla foto del fronte */
    const XA=M.realistica?-11.3:-10.97,XT=M.realistica?-11.8:XA,ZC=ZF-SP/2;
    /* u = metri dall'inizio (XA) */
    const U=x=>x-XA,XP=-3.22,XW=-8.35;
    /* nella mappa nuova la facciata è realistica (prova/stanze/esterno.js, giri 66–67): la foto di Francesco con portone e finestra
       in vani veri (qui i vani sono 2 cm più larghi delle spalle: a filo, le due superfici si alternavano a tratti, giro 120); qui restano il muro (con i vani alle misure della foto) e la lesena. Portone, cornice, finestra, sirena, citofono,
       pluviale e marcapiano della facciata sono nella foto, quindi non si disegnano */
    const FOTO=!!M.realistica;
    muro([XA,ZC],[XB,ZC],HP,SP,rosa,{},FORNI,FOTO?[{u:U(-3.25),w:2.38,h:3.91,arco:true},{u:U(-8.665),w:.97,h:1.59,y0:2.14}]:[{u:U(XP),w:2.4,h:3.95,arco:true},{u:U(XW),w:.88,h:1.43,y0:2.03}]);
    const pietraChiara=std({map:pietraTX});
    /* lesena a destra della finestra: dove la facciata finisce */
    if(!FOTO)esterno(B(S,.75,HP+.35,SP+.16,pietraChiara,XA+.375,0,ZC),FORNI);
    /* marcapiano al livello della terrazza e copertina del parapetto: fino alla lesena e poi sul fianco del vicolo */
    if(!FOTO){fascia([XA+.7,ZC],[XB+.12,ZC],HT-.12,.16,SP+.24,{},FORNI);fascia([XA+.7,ZC],[XB+.06,ZC],HP,.07,SP+.12,{},FORNI)}
    /* cornice del portone: stipiti e arco in pietra chiara, imposte appena sporgenti e il concio di chiave */
    const arco=(w,h,n=24)=>{const r=w/2,pts=[[-r,0],[r,0]];for(let i=0;i<=n;i++){const t=Math.PI*i/n;pts.push([r*Math.cos(t),h-r+r*Math.sin(t)])}return pts};
    if(!FOTO){const g=gruppo(),sh=new THREE.Shape(arco(3.0,4.25).map(([x,y])=>new THREE.Vector2(x,y)));sh.holes.push(new THREE.Path(arco(2.4,3.95).map(([x,y])=>new THREE.Vector2(x,y))));
      const me=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.06,bevelEnabled:false}),pietraChiara);me.position.set(XP,0,ZE-.06);g.add(me);
      [-1,1].forEach(s=>B(g,.38,.13,.1,pietraChiara,XP+s*1.36,2.62,ZE-.05));B(g,.26,.34,.08,pietraChiara,XP,3.9,ZE-.07);
      esterno(g,FORNI)}
    /* portone (è anche nel logo): doghe verticali strette a coste, legno rossiccio con la vernice consumata e schiarita in basso,
       la parte alta un pezzo unico sopra la traversa a 2 m, sotto le ante a doghe sfalsate; porticina aperta fino alla traversa
       (a destra del centro, vista da fuori), finestrella quadrata in alto a destra (un buco: si vede dentro), zoccolo rossiccio,
       chiodi lungo la traversa, la piastrina bianca accanto alla porticina */
    if(!FOTO){const g=gruppo(XP,0,ZF-.04);
      const doghe=(g2,p,W,H)=>{const q=rnd(77),T=H-2.0*p;
        g2.fillStyle='#7b4532';g2.fillRect(0,0,W,H);
        /* doghe: larghezze 6-12 cm, ognuna con il suo tono, venature verticali ondulate e la costa (scuro + luce) sul bordo */
        const doghette=(y0,y1,seed)=>{const r=rnd(seed);let x=0;while(x<W){const w=p*(.06+r()*.06),t=r();
            g2.fillStyle=`rgb(${104+t*28|0},${58+t*14|0},${44+t*10|0})`;g2.fillRect(x,y0,w,y1-y0);
            for(let k=0;k<w/2.2;k++){const vx=x+r()*w,pts=[];for(let yy=y0;yy<=y1;yy+=p*.15)pts.push([vx+Math.sin(yy/(p*.4)+k)*p*.006,yy]);
              stroke(g2,pts,`rgba(${r()<.5?'60,30,20':'170,110,85'},${.08+r()*.14})`,.7+r()*.8)}
            stroke(g2,[[x,y0],[x,y1]],'rgba(32,15,9,.85)',2.8);stroke(g2,[[x+2.2,y0],[x+2.2,y1]],'rgba(205,150,120,.35)',1.2);
            /* costa a metà doga */
            if(w>p*.085){stroke(g2,[[x+w*.5,y0],[x+w*.5,y1]],'rgba(45,22,12,.45)',1.2);stroke(g2,[[x+w*.5+1.4,y0],[x+w*.5+1.4,y1]],'rgba(210,160,130,.25)',1)}
            x+=w}};
        doghette(0,T,11);doghette(T,H,13);
        /* patina: il legno è spento dal sole */
        g2.fillStyle='rgba(130,108,100,.14)';g2.fillRect(0,0,W,H);
        /* vernice consumata: strisce chiare verticali, fitte in basso; macchie scure */
        for(let i=0;i<800;i++){const x=q()*W,base=H-q()*q()*H*.95,l=p*(.05+q()*.5);g2.globalAlpha=.08+q()*.25;stroke(g2,[[x,base],[x+(q()-.5)*2,base-l]],q()<.7?'#cdb7a6':'#eee2d6',.8+q()*1.8)}
        g2.globalAlpha=1;
        for(let i=0;i<40;i++){const x=q()*W,y=q()*H,r=p*(.03+q()*.12),gr=g2.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(40,20,12,.18)');gr.addColorStop(1,'rgba(40,20,12,0)');g2.fillStyle=gr;g2.fillRect(x-r,y-r,2*r,2*r)}
        /* in alto, sotto l'arco, l'ombra della cornice */
        const ga=g2.createLinearGradient(0,0,0,p*.9);ga.addColorStop(0,'rgba(30,14,8,.45)');ga.addColorStop(1,'rgba(30,14,8,0)');g2.fillStyle=ga;g2.fillRect(0,0,W,p*.9);
        /* traversa: fessura scura e bordo chiaro, chiodi */
        g2.fillStyle='rgba(30,14,8,.85)';g2.fillRect(0,T-2,W,4);g2.fillStyle='rgba(225,180,150,.35)';g2.fillRect(0,T+2,W,2);
        for(let x=p*.08;x<W;x+=p*.2){g2.fillStyle='rgba(40,30,25,.8)';g2.beginPath();g2.arc(x,T-p*.05,1.8,0,7);g2.fill()}
        /* ante in basso: le fessure tra le ante e lo zoccolo rossiccio */
        [-.75,-.15,.55].forEach(xx=>{const cx=(xx+1.2)*p;stroke(g2,[[cx,T],[cx,H]],'rgba(25,12,6,.9)',3)});
        g2.fillStyle='#8f4a36';g2.fillRect(0,H-.17*p,W,.17*p);grana(g2,p,W,H,1600,79,.18,.14);
        stroke(g2,[[0,H-.17*p],[W,H-.17*p]],'rgba(30,14,8,.7)',2.5)};
      const t=tela(2.4,3.95,doghe,{},420);t.offset.set(.5,0);
      const sh=new THREE.Shape(arco(2.4,3.95).map(([x,y])=>new THREE.Vector2(x,y))),w=new THREE.Path();
      [[-.75,0],[-.15,0],[-.15,2.0],[-.75,2.0]].forEach(([x,y],i)=>i?w.lineTo(x,y):w.moveTo(x,y));sh.holes.push(w);
      const fq=new THREE.Path();[[-1.09,2.65],[-.75,2.65],[-.75,2.98],[-1.09,2.98]].forEach(([x,y],i)=>i?fq.lineTo(x,y):fq.moveTo(x,y));sh.holes.push(fq);
      const me=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:false}),mat(t));me.position.z=-.06;g.add(me);
      /* la parte sotto la traversa sta un dito più indietro: una sottile mensola d'ombra */
      B(g,2.38,.03,.025,std({color:0x4a2416}),0,1.985,-.072);
      B(g,.05,.08,.012,std({color:0xf4f2ec}),-.08,1.25,-.07);
      esterno(g,FORNI)}
    /* tra il portone e il pluviale: citofono (tre pulsanti) e il cartello rosso; pluviale, vaso con la palma; finestra con l'inferriata */
    if(!FOTO){const g=gruppo(),ferro=std({color:0x2a2724}),bianco=std({color:0xf2f0ea});
      [0,1,2].forEach(i=>B(g,.06,.09,.025,bianco,-5.07-i*.09,1.5,ZE-.01));
      B(g,.24,.17,.015,std({color:0xc23a34}),-5.15,.95,ZE-.01);B(g,.2,.05,.016,bianco,-5.15,1.03,ZE-.012);
      /* sirena rossa dell'allarme, in alto */
      B(g,.16,.22,.1,std({color:0xc8302c}),-7.16,4.65,ZE-.05);
      C(g,.055,HP-.2,std({color:0x4b3a33}),-6.0,0,ZE-.08,10);B(g,.16,.12,.16,std({color:0x4b3a33}),-6.0,HP-.25,ZE-.08);
      B(g,.88,1.43,.04,std({color:0x30383d}),XW,2.03,ZF-.1);
      for(let i=0;i<6;i++)C(g,.012,1.43,ferro,XW-.4+i*.16,2.03,ZE-.05,6);
      [2.5,3.05].forEach(y=>B(g,.9,.03,.03,ferro,XW,y,ZE-.05));
      B(g,1.05,.08,.12,pietraChiara,XW,1.96,ZE-.05);
      /* vaso di terracotta con una palma bassa (cycas): fronde lunghe e aperte, con le foglioline */
      const vx=-5.35,vz=ZE-.32;C(g,.19,.34,std({color:0xb5643c}),vx,0,vz,16,.14);C(g,.21,.05,std({color:0xa65a36}),vx,.3,vz,16);
      const verde=std({color:0x4f6e35}),fo=new THREE.BoxGeometry(.03,.62,.01);fo.translate(0,.31,0);const fg=new THREE.BoxGeometry(.16,.018,.006);
      for(let i=0;i<13;i++){const f=new THREE.Group(),a=i*2.4,n=new THREE.Mesh(fo,verde);f.add(n);
        for(let k=1;k<9;k++){const l=new THREE.Mesh(fg,verde);l.position.y=k*.07;l.scale.x=1-k*.09;f.add(l)}
        f.position.set(vx,.33,vz);f.rotation.set(.7+(i%3)*.25,a,0,'YXZ');f.scale.setScalar(.85+(i%4)*.1);g.add(f)}
      esterno(g,FORNI)}

    /* --- muro lungo il vicolo, tutto dello stesso rosa: accanto ai forni alto come la facciata (con marcapiano e copertina),
       accanto al patio parapetto della terrazza, accanto al Laboratorio alto come l'edificio del Laboratorio, e prosegue dietro
       il Deposito, dove sfuma --- */
    /* facciata dell'edificio del Laboratorio, cima del suo parapetto (foto frontale dal drone: circa 8 m sopra le terrazze).
       Nella mappa nuova è alta come la fascia centrale sul patio, misurata con i raggi delle foto: 13,85 m (giro 95) */
    const H2=M.realistica?13.85:15,/* d = metri tra il filo esterno e la mezzeria del muro: è obliquo, e senza la correzione il vano era 6 cm di lato rispetto all'infisso (giro 120) */
      vani=(st,z0,d)=>FV[st].map(([z,w,y0,h])=>({u:(z-z0)*KV+d*.3295/KV,w,h,y0}));
    const lato=(z0,z1,h,copre,modo,fori,altro)=>{const me=muro([LO(z0)-.2,z0],[LO(z1)-.2,z1],h,.4,rosa,{},copre,fori,modo,altro);me.userData.fianco=true};
    /* nella mappa nuova la cima sul vicolo cala piano verso il Laboratorio (da 8,2 a 7,5 m), senza il gradino a metà (foto del fronte) */
    const lungo=(z0,z1)=>Math.hypot(LO(z1)-LO(z0),z1-z0),cala=(z0,z1,h0,h1)=>M.realistica?u=>h0+(h1-h0)*u/lungo(z0,z1):h1,HM=M.realistica?7.85:HP;
    lato(ZE,-11.95,cala(ZE,-11.95,HP,HM),FORNI);lato(-11.95,ZT,cala(-11.95,ZT,HM,7.5),PATIO);
    /* accanto al Laboratorio: resta anche con il Laboratorio attivo, sparisce solo quando sta tra la camera e la stanza. Nella mappa nuova
       con le finestre che danno sul vicolo (Francesco, giro 114): FV, infissi e vetri in prova/stanze/esterno.js */
    lato(ZT,2.7,H2,['laboratorio'],'muro',M.realistica?vani('laboratorio',ZT,.2):[],{davanti:['deposito']});
    /* accanto al Deposito (giro 113): più sottile, perché lì la parete della sala è 15 cm più in fuori, con la finestra vera; oltre il vano della scala sfuma.
       Nella mappa nuova finisce allo spigolo con il retro (giro 114) e comincia a 2,62: i due muri hanno spessori diversi e a 2,7 restava una fessura */
    {const R=M.realistica,d=R?2.62:2.7,b=R?ZR:13;
      muro([LO(d)-.05,d],[LO(b)-.05,b],H2,.1,rosa,R?{}:{x1:[0,3.6]},DEP,R?vani('deposito',d,.05):[{u:(5.17-d)*KV,w:.97*KV,y0:3.72,h:.76}],'muro',{davanti:['laboratorio']}).userData.fianco=true}
    /* copertina del parapetto della terrazza dietro la scala, sul vicolo (mappa nuova, giro 95: le foto dal drone la mostrano) */
    if(M.realistica)fascia([LO(-11.95)-.2,-11.95],[LO(ZT)-.2,ZT],HM,.07,.52,{},PATIO).rotation.z=-Math.atan((HM-7.5)/lungo(-11.95,ZT));
    if(!FOTO)fascia([LO(ZE)-.2,ZE-.12],[LO(-11.95)-.2,-11.95],HT-.12,.16,.64,{},FORNI);   /* nella foto il marcapiano si ferma allo spigolo */
    fascia([LO(ZE)-.2,ZE-.06],[LO(-11.95)-.2,-11.95],HP,.07,.52,{},FORNI).rotation.z=-Math.atan((HP-HM)/lungo(ZE,-11.95));

    /* --- terrazze: lastre grigie, rialzi tutto intorno per non cadere, comignoli (nella mappa nuova bassi: dalla strada non si vedono) --- */
    const grigie=Object.assign(lastre('#a49f97','rgba(70,66,60,.45)',41,2),{soloBordi:true}),tufoP=std({color:0xd4b27c}),rosaP=std({color:0xd99a86});
    /* nella mappa nuova (prova/stanze/esterno.js) lastre, parapetti e copertine prendono i materiali realistici: qui si marcano */
    const terrazza=me=>(me.userData.terrazza=true,me),parapetto=me=>{me.userData.rosa=true;
      if(M.realistica){const p=me.geometry.parameters,c=B(S,p.width+.08,.07,p.depth+.08,std({color:0xe6dcc8}),me.position.x,me.position.y+p.height/2,me.position.z);
        c.userData.pietra=true;me.userData.copertina=c}return me},
      fuori=(me,copre,tetto)=>{esterno(me,copre,tetto);if(me.userData.copertina)esterno(me.userData.copertina,copre,tetto);return me};
    /* sopra i forni: davanti e sul vicolo il rialzo è la facciata stessa; verso il patio e verso destra un parapetto */
    terrazza(lastra([[-5.6,ZF],[LO(ZF)-.2,ZF],[LO(-11.95)-.2,-11.95],[-5.6,-11.95]],HT-.25,.25,grigie,{},FORNI,true));
    {const x1=LO(-11.95)-.3;fuori(parapetto(B(S,x1+5.6,.9,.25,tufoP,(x1-5.6)/2,HT,-11.95)),FORNI);
      fuori(parapetto(B(S,.25,.9,ZF+11.95,rosaP,-5.6,HT,(ZF-11.95)/2)),FORNI,true)}
    /* i muri del patio finiscono a 6,63 m e il solaio parte da 7,05: senza questa fascia sopra l'arco e sopra il muro giallo restava una fessura, da cui di notte si vedeva la luce dei forni (giro 118) */
    if(M.realistica)[[4.7,.25,-3.25,-11.95,FORNI],[.25,ZT+11.95,-5.6,(-11.95+ZT)/2,['zona-forni','patio']]].forEach(([w,d,x,z,copre],i)=>{const me=B(S,w,HT-6.55,d,tufoP,x,6.55,z);me.userData.rosa=true;esterno(me,copre,!!i)});
    {const g=gruppo(),hc=M.realistica?.6:1.25,cmn=std({color:0xd0ad78}),cap=std({color:0x8f8a83});
      [[-5.0,-18.4],[0.6,-13.2],[-1.2,-17.6]].forEach(([x,z])=>{B(g,.45,hc,.45,cmn,x,HT,z).userData.rosa=true;B(g,.65,.08,.65,cap,x,HT+hc,z).userData.pietra=true;B(g,.2,.15,.2,cap,x,HT+hc+.08,z).userData.pietra=true});
      esterno(g,FORNI,true)}
    /* comignolo chiaro dietro il parapetto sul vicolo (giro 116): posto e misure dall'incrocio tra la foto del fronte e due fotogrammi */
    if(FOTO){const g=gruppo();[[.62,3,.62,6.6],[.74,.12,.74,9.6]].forEach(([w,h,d,y])=>B(g,w,h,d,pietraChiara,2.2,y,-8.4).userData.pietra=true);esterno(g,PATIO,true)}
    /* dietro la scala del patio: terrazza a 6,6 m, con il parapetto sul patio e il gradino verso la terrazza dei forni */
    terrazza(lastra([[-0.85,-11.95],[LO(-11.95)-.2,-11.95],[LO(ZT)-.2,ZT],[-0.85,ZT]],6.4,.2,grigie,{},PATIO,true));
    fuori(parapetto(B(S,.2,.9,-11.95-ZT,tufoP,-0.85,6.6,(-11.95+ZT)/2)),PATIO);
    {const x1=LO(-11.95)-.3;fuori(parapetto(B(S,x1+.85,.7,.25,tufoP,(x1-.85)/2,6.6,-11.95)),PATIO)}

    /* --- edificio del Laboratorio (terra e due piani): la facciata sul patio è in patio.js; qui il tratto sopra la terrazza
       (porta finestra sulla terrazza, una finestra in alto) e il tratto verso destra fino alla lesena; tetto con il parapetto --- */
    {const xL=L(ZT)+.4,U2=x=>x+0.9;
      /* finestre come nella foto frontale dal drone: quattro colonne (sopra la terrazza dietro la scala, quella del patio in
         patio.js, due a 1,7 m l'una dall'altra sopra il tetto a destra dei forni), due piani di finestre circa 1 × 2,1 m
         con la cima a 9,9 e a 13,6 m; al piano basso porte finestre sulle terrazze nella prima e nella terza colonna */
      /* nella mappa nuova (giro 95) le due fasce ai lati di quella del patio sono in prova/stanze/esterno.js: la stessa foto del muro
         del patio e le sue finestre, alte come lei */
      if(!M.realistica){const SX=[[1.85,1,3.3,6.6],[1.85,.95,2.15,11.4]];
        muro([-0.9,ZT],[xL,ZT],H2,.16,rosa,{},PATIO,SX.map(([x,w,h,y])=>({u:U2(x),w,h,y0:y})));
        const U3=x=>x-XA,DX=[[-8,1,2.6,HT],[-9.68,.95,2.15,7.75],[-8,.95,2.15,11.4],[-9.68,.95,2.15,11.4]];
        muro([XA,ZT],[-5.85,ZT],H2,.16,rosa,{},PATIO,DX.map(([x,w,h,y])=>({u:U3(x),w,h,y0:y})));
        const g=gruppo(),vetro=std({color:0x2e3a42}),tel=std({color:0x5b3a26});
        [...SX,...DX].forEach(([x,w,h,y])=>{B(g,w,h,.03,vetro,x,y,ZT);B(g,w,.05,.05,tel,x,y+h/2,ZT-.03);B(g,.05,h,.05,tel,x,y,ZT-.03);B(g,w+.16,.06,.14,pietraChiara,x,y-.04,ZT-.08)});
        esterno(g,PATIO)}
      fascia([XT,ZT],[xL,ZT],H2,.07,.3,{},PATIO);
      const zf=M.realistica?ZR-.1:12.5;terrazza(lastra([[XT,ZT],[xL,ZT],[L(zf)+.3,zf],[XT,zf]],H2-.8,.2,grigie,M.realistica?{}:{y0:[0,3.4]},EDIFICIO,true))}

    /* --- il tetto delle stanze a destra dei forni, fino alla lesena: chiuso come la terrazza dietro la scala,
       in fondo dall'edificio del Laboratorio, verso il patio da un parapetto in tufo, a destra dal muro rosa del fianco sopra la lesena --- */
    {const SU=['zona-forni','patio'];terrazza(lastra([[XA,ZF],[-5.6,ZF],[-5.6,ZT],[XA,ZT]],HT-.2,.2,grigie,{},SU,true));
      fuori(parapetto(B(S,.25,.9,ZT+11.95,tufoP,-5.6,HT,(-11.95+ZT)/2)),SU,true);
      /* fianco verso la chiesa (che non è disegnata): muro rosa fino al rialzo, e il fianco dell'edificio del Laboratorio */
      muro([XA+.15,ZF],[XA+.15,ZT],HT+.9,.3,rosa,{},SU);fascia([XA+.15,ZF],[XA+.15,ZT],HT+.9,.07,.42,{},SU);
      const zf=M.realistica?ZR-.1:12.5,sf=M.realistica?{}:{x1:[0,3.6]};   /* mappa nuova: fin dentro il retro (a filo spuntava una striscia rossa sul grigio, giro 120), disegnato in prova/stanze/esterno.js */
      /* il muro verso il palazzo si apre dove c'è lo Studio, che ha la sua parete 30 cm più in là (giro 143) */
      muro([XT+.15,ZT],[XT+.15,zf],H2,.3,rosa,sf,EDIFICIO,M.realistica?[{u:-.55-ZT,w:5.9,y0:.0005,h:5.3}]:[]);fascia([XT+.15,ZT],[XT+.15,zf],H2,.07,.42,sf,EDIFICIO)}
  }
});
