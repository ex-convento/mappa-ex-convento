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
  viste:{insieme:[[7,10,-40],[-3,4,-17]],alto:[[-2,42,-11],[-2,0,-11.01]],occhio:[-2.6,1.6,-27]},
  /* la piazzetta e il vicolo: spostando lì la vista, l'esterno diventa la stanza attiva */
  dentro:p=>p.y<6&&((p.z<-19.6&&p.z>-30&&p.x>-14&&p.x<5)||(p.z<9&&p.z>-19.6&&p.x>5.5+0.3295*(p.z+0.275)&&p.x<8.6+0.3295*(p.z+0.275))),
  ombra:{left:-16,right:16,top:16,bottom:-16},

  struttura(M){
    const {S,B,C,std,TX,mottle,stroke,parete,esterno,gruppo,rnd}=M;
    const FORNI=['zona-forni'],PATIO=['patio'];
    /* filo interno del muro lungo il vicolo: prosegue il muro obliquo del Laboratorio (passa per lo spigolo dei forni) */
    const L=z=>5.08+0.3295*(z+0.275);
    const ZF=-19.13,SP=.32,ZE=ZF-SP;           /* facciata: faccia interna (dietro il portone) e faccia sulla piazzetta */
    const HT=7.3,HP=8.2;                        /* terrazza sopra i forni e cima del parapetto */

    /* --- materiali disegnati: texture su misura (1 texture = tutto il pezzo), con le sfumature dentro --- */
    /* tela di w × h metri; disegna(g,px per metro) poi sfuma: {x0:[da,a]} metri in cui l'opacità va da 0 a 1, ecc. */
    function tela(w,h,disegna,sf={}){const ppm=Math.min(96,2048/Math.max(w,h)),c=document.createElement('canvas');
      c.width=Math.round(w*ppm);c.height=Math.round(h*ppm);const g=c.getContext('2d');disegna(g,ppm,c.width,c.height);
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
    function lastra(pts,y,sp,disegna,sf,copre,tetto){const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
      const sh=new THREE.Shape(pts.map(([x,z])=>new THREE.Vector2(x,-z))),geo=sp?new THREE.ExtrudeGeometry(sh,{depth:sp,bevelEnabled:false}):new THREE.ShapeGeometry(sh);
      const t=tela(x1-x0,z1-z0,disegna,sf);t.offset.set(-x0/(x1-x0),z1/(z1-z0));
      const me=new THREE.Mesh(geo,mat(t,{side:THREE.FrontSide}));me.rotation.x=-Math.PI/2;me.position.y=y;me.receiveShadow=true;S.add(me);
      if(copre)esterno(me,copre,tetto);return me}
    /* muro dritto: come parete, con la texture su misura */
    function muro(da,a,h,sp,disegna,sf,copre,fori,tetto){const lung=Math.hypot(a[0]-da[0],a[1]-da[1]),hm=typeof h==='function'?Math.max(...[0,.25,.5,.75,1].map(f=>h(f*lung))):h;
      const me=parete({da,a,h,sp,fori,mat:mat(tela(lung,hm,disegna,sf))});esterno(me,copre,tetto);return me}
    /* fascia orizzontale (marcapiano, copertina) da quota y, alta h: un muro basso sollevato */
    const pietraT=(g,p,W,H)=>{g.fillStyle='#e8dfcc';g.fillRect(0,0,W,H);mottle(g,W*H/(p*p)*20|0,p*.06,['rgba(160,140,110,.4)'],.2,3)};
    function fascia(da,a,y,h,sp,sf,copre){const me=muro(da,a,h,sp,pietraT,sf,copre);me.position.y=y;return me}
    /* striscia a terra lungo il muro del vicolo: da z0 a z1, da d0 a d1 metri dal muro; la texture va di traverso e per il lungo */
    function striscia(z0,z1,d0,d1,y,disegna,sf){const P=[[L(z0)+d0,z0],[L(z0)+d1,z0],[L(z1)+d1,z1],[L(z1)+d0,z1]],g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(P.flatMap(([x,z])=>[x,y,z]),3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));
      g.setIndex([0,2,1,0,3,2]);g.computeVertexNormals();const t=tela(d1-d0,Math.hypot(P[3][0]-P[0][0],z1-z0),disegna,sf);t.repeat.set(1,1);
      const me=new THREE.Mesh(g,mat(t));me.receiveShadow=true;S.add(me);return me}

    /* --- piazzetta e vicolo: a terra, non si dissolvono (non coprono niente) --- */
    const pietra=lastre('#d9d0bf','rgba(140,124,100,.5)',5);
    lastra([[-16,ZE],[L(ZE)+3.9,ZE],[L(ZE)+3.9+1.2,-30],[-16,-30]],0.002,0,pietra,{x0:[0,7],x1:[0,2.5],y1:[0,5]});
    /* vicolo largo 3,5 m, asfalto, dal fianco dei forni fin oltre il Laboratorio e la stanza accanto: sfuma sul lato esterno e in fondo (niente parapetto) */
    const asfalto=(g,p,W,H)=>{g.fillStyle='#8f8a82';g.fillRect(0,0,W,H);mottle(g,W*H/(p*p)*8|0,p*.3,['#7d7870','#a39e95'],.4,9)};
    striscia(ZE,10,.35,3.85,0.003,asfalto,{x1:[0,1.2],y1:[0,6]});

    /* --- facciata del convento: intonaco rosa, portone ad arco con cornice in pietra chiara; verso destra sfuma piano --- */
    /* rosa: la stessa pietra intonacata della facciata del patio (TX.rosa, 2 m per piastrella), ripetuta sulla tela del pezzo */
    const rosa=(g,p,W,H)=>{const pt=g.createPattern(TX.rosa.image,'repeat'),k=2*p/TX.rosa.image.width;pt.setTransform(new DOMMatrix([k,0,0,k,0,H%(2*p)]));g.fillStyle=pt;g.fillRect(0,0,W,H)};
    const XA=-14,XB=L(ZF-SP/2)+.38,ZC=ZF-SP/2;
    /* u = metri dall'inizio (XA) */
    const U=x=>x-XA,XP=-3.22;
    muro([XA,ZC],[XB,ZC],HP,SP,rosa,{x0:[0,7]},FORNI,[{u:U(XP),w:2.4,h:3.95,arco:true},{u:U(-6.7),w:.95,h:1.25,y0:1.45}]);
    /* marcapiano al livello della terrazza e copertina del parapetto: lungo tutta la facciata e poi sul fianco del vicolo */
    fascia([XA,ZC],[XB+.12,ZC],HT-.12,.16,SP+.24,{x0:[0,7]},FORNI);fascia([XA,ZC],[XB+.06,ZC],HP,.07,SP+.12,{x0:[0,7]},FORNI);
    const pietraChiara=std({color:0xe8dfcc});
    /* cornice del portone: stipiti e arco in pietra chiara, imposte e chiave */
    const arco=(w,h,n=20)=>{const r=w/2,pts=[[-r,0],[r,0]];for(let i=0;i<=n;i++){const t=Math.PI*i/n;pts.push([r*Math.cos(t),h-r+r*Math.sin(t)])}return pts};
    {const g=gruppo(),sh=new THREE.Shape(arco(3.0,4.25).map(([x,y])=>new THREE.Vector2(x,y)));sh.holes.push(new THREE.Path(arco(2.4,3.95).map(([x,y])=>new THREE.Vector2(x,y))));
      const me=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.06,bevelEnabled:false}),pietraChiara);me.position.set(XP,0,ZE-.06);g.add(me);
      [-1,1].forEach(s=>B(g,.4,.16,.12,pietraChiara,XP+s*1.37,2.6,ZE-.05));B(g,.3,.46,.1,pietraChiara,XP,3.88,ZE-.07);
      esterno(g,FORNI)}
    /* portone a doghe verticali (legno rossiccio consumato): traversa a 2 m, porticina aperta fino alla traversa
       (a destra del centro, vista da fuori), finestrella quadrata in alto a destra (un buco: si vede dentro), zoccolo più chiaro */
    {const g=gruppo(XP,0,ZF-.04),sc=std({color:0x3a2215});
      const doghe=(g2,p,W,H)=>{g2.fillStyle='#6f3a22';g2.fillRect(0,0,W,H);const q=rnd(77);
        for(let x=0;x<W;x+=p*.13){g2.fillStyle=`rgba(${q()<.5?'150,90,60':'60,30,18'},${.1+q()*.15})`;g2.fillRect(x,0,p*.13,H);stroke(g2,[[x,0],[x,H]],'rgba(35,18,10,.65)',2)}
        for(let i=0;i<60;i++){const x=q()*W,y=H*(.4+q()*.6);stroke(g2,[[x,y],[x,y-p*(.1+q()*.5)]],'rgba(210,170,140,.25)',1.5)}
        g2.fillStyle='#8a4a30';g2.fillRect(0,H-.2*p,W,.2*p);stroke(g2,[[0,H-.2*p],[W,H-.2*p]],'rgba(35,18,10,.6)',2);stroke(g2,[[W/2,0],[W/2,H-2.05*p]],'rgba(25,12,6,.8)',3)};
      const t=tela(2.4,3.95,doghe);t.offset.set(.5,0);
      const sh=new THREE.Shape(arco(2.4,3.95).map(([x,y])=>new THREE.Vector2(x,y))),w=new THREE.Path();
      [[-.75,0],[-.15,0],[-.15,2.0],[-.75,2.0]].forEach(([x,y],i)=>i?w.lineTo(x,y):w.moveTo(x,y));sh.holes.push(w);
      const fq=new THREE.Path();[[-1.09,2.65],[-.75,2.65],[-.75,2.98],[-1.09,2.98]].forEach(([x,y],i)=>i?fq.lineTo(x,y):fq.moveTo(x,y));sh.holes.push(fq);
      const me=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:false}),mat(t));me.position.z=-.06;g.add(me);
      B(g,2.36,.08,.03,sc,0,2.0,-.075);
      esterno(g,FORNI)}
    /* pluviale, finestra con l'inferriata, pianta in vaso (foglie aperte, a ventaglio) */
    {const g=gruppo(),ferro=std({color:0x2a2724});
      C(g,.055,HP-.2,std({color:0x6b4a38}),-4.75,0,ZE-.08,10);
      B(g,.95,1.25,.04,std({color:0x30383d}),-6.7,1.45,ZF-.1);
      for(let i=0;i<6;i++)C(g,.012,1.25,ferro,-7.12+i*.17,1.45,ZE-.05,6);
      [1.75,2.3].forEach(y=>B(g,.98,.03,.03,ferro,-6.7,y,ZE-.05));
      B(g,1.15,.08,.12,pietraChiara,-6.7,1.38,ZE-.05);
      const vx=-5.15,vz=ZE-.4;C(g,.2,.32,std({color:0xb5643c}),vx,0,vz,16,.15);
      const verde=std({color:0x5d7d3e}),fo=new THREE.BoxGeometry(.06,.6,.012);fo.translate(0,.3,0);
      for(let i=0;i<11;i++){const f=new THREE.Mesh(fo,verde),a=i*2.4;f.position.set(vx,.3,vz);f.rotation.set(.55+(i%3)*.2,a,0,'YXZ');f.scale.y=.8+(i%4)*.15;g.add(f)}
      esterno(g,FORNI)}

    /* --- muro lungo il vicolo, tutto dello stesso rosa: accanto ai forni alto come la facciata (con marcapiano e copertina),
       accanto al patio parapetto della terrazza, accanto al Laboratorio alto come l'edificio del Laboratorio, e prosegue dietro
       la stanza accanto al Laboratorio (quasi speculare, da disegnare), dove sfuma --- */
    const ZT=-3.73,H2=12;                       /* facciata dell'edificio del Laboratorio sul patio, cima del suo parapetto */
    const lato=(z0,z1,h,copre,sf={},modo)=>muro([L(z0)+.2,z0],[L(z1)+.2,z1],h,.4,rosa,sf,copre,undefined,modo);
    lato(ZE,-11.95,HP,FORNI);lato(-11.95,ZT,7.5,PATIO);/* accanto al Laboratorio: resta anche con il Laboratorio attivo, sparisce solo quando sta tra la camera e la stanza */
    lato(ZT,10,H2,['laboratorio'],{x1:[0,4]},'muro');
    fascia([L(ZE)+.2,ZE-.12],[L(-11.95)+.2,-11.95],HT-.12,.16,.64,{},FORNI);fascia([L(ZE)+.2,ZE-.06],[L(-11.95)+.2,-11.95],HP,.07,.52,{},FORNI);

    /* --- terrazze: lastre grigie, rialzi tutto intorno per non cadere, comignoli --- */
    const grigie=lastre('#a49f97','rgba(70,66,60,.45)',41,2),tufoP=std({color:0xd4b27c}),rosaP=std({color:0xd99a86});
    /* sopra i forni: davanti e sul vicolo il rialzo è la facciata stessa; verso il patio e verso destra un parapetto */
    lastra([[-5.6,ZF],[L(ZF),ZF],[L(-11.95),-11.95],[-5.6,-11.95]],HT-.25,.25,grigie,{},FORNI,true);
    {const x1=L(-11.95)+.1;esterno(B(S,x1+5.6,.9,.25,tufoP,(x1-5.6)/2,HT,-11.95),FORNI);
      esterno(B(S,.25,.9,ZF+11.95,rosaP,-5.6,HT,(ZF-11.95)/2),FORNI,true)}
    {const g=gruppo(),cmn=std({color:0xd0ad78}),cap=std({color:0x8f8a83});
      [[-5.0,-18.4],[0.6,-13.2],[-1.2,-17.6]].forEach(([x,z])=>{B(g,.45,1.2,.45,cmn,x,HT,z);B(g,.65,.08,.65,cap,x,HT+1.25,z);B(g,.2,.15,.2,cap,x,HT+1.33,z)});
      esterno(g,FORNI,true)}
    /* dietro la scala del patio: terrazza a 6,6 m, con il parapetto sul patio e il gradino verso la terrazza dei forni */
    lastra([[-0.85,-11.95],[L(-11.95),-11.95],[L(ZT),ZT],[-0.85,ZT]],6.4,.2,grigie,{},PATIO,true);
    esterno(B(S,.2,.9,-11.95-ZT,tufoP,-0.85,6.6,(-11.95+ZT)/2),PATIO);
    {const x1=L(-11.95)+.1;esterno(B(S,x1+.85,.7,.25,tufoP,(x1-.85)/2,6.6,-11.95),PATIO)}

    /* --- edificio del Laboratorio (terra e due piani): la facciata sul patio è in patio.js; qui il tratto sopra la terrazza
       (porta finestra sulla terrazza, una finestra in alto) e il tratto verso destra che sfuma; tetto con il parapetto --- */
    {const xL=L(ZT)+.4,U2=x=>x+0.9;
      muro([-0.9,ZT],[xL,ZT],H2,.16,rosa,{},PATIO,[{u:U2(0.9),w:.9,h:2.3,y0:6.6},{u:U2(2.7),w:.6,h:1.3,y0:9.0}]);
      muro([-16,ZT],[-5.85,ZT],H2,.16,rosa,{x0:[0,8]},PATIO);
      fascia([-16,ZT],[xL,ZT],H2,.07,.3,{x0:[0,8]},PATIO);
      const g=gruppo(),vetro=std({color:0x2e3a42}),tel=std({color:0x5b3a26});
      [[0.9,.9,2.3,6.6],[2.7,.6,1.3,9.0]].forEach(([x,w,h,y])=>{B(g,w,h,.03,vetro,x,y,ZT);B(g,w,.05,.05,tel,x,y+h/2,ZT-.03);B(g,.05,h,.05,tel,x,y,ZT-.03);B(g,w+.16,.06,.14,pietraChiara,x,y-.04,ZT-.08)});
      esterno(g,PATIO);
      lastra([[-16,ZT],[xL,ZT],[L(4)+.4,4],[-16,4]],H2-.8,.2,grigie,{x0:[0,8],y0:[0,3]},['laboratorio'],true)}

    /* --- appena accennato: il tetto delle stanze a destra dei forni, sfumato --- */
    lastra([[-14,ZF],[-5.6,ZF],[-5.6,ZT],[-14,ZT]],HT-.2,.2,grigie,{x0:[0,7]},['zona-forni','patio'],true);
  }
});
