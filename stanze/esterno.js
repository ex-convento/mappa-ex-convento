/* ===== ESTERNO DEL CONVENTO =====
   Solo da vedere, disegnato a mano (nessuno scan, nessuna foto): facciata con il portone della zona forni,
   terrazza sopra i forni con il piano alto arretrato, tetto della stanza dietro la scala del patio,
   vicolo lungo il fianco, piazzetta davanti, e appena accennati (sfumati) la casa accanto e la chiesa.
   I TESTI stanno in contenuti/esterno.json; le specifiche in docs/stanze/esterno.md.
   Coordinate del mondo (quelle del Laboratorio), metri, y verso l'alto, pavimento a y = 0.
   Guardando il portone dalla piazzetta si guarda verso +z: a sinistra (+x) il vicolo, a destra (-x) la chiesa.
   Ogni pezzo dice quali stanze copre (M.esterno): si dissolve quando una di quelle è attiva o ci si avvicina. */
registraStanza({
  id:'esterno',
  posizione:{x:0,z:0,rot:0},
  centro:[-3.2,-24],
  doors:[],
  etichette:{},
  viste:{insieme:[[7,10,-40],[-3,4,-17]],alto:[[-2,42,-11],[-2,0,-11.01]],occhio:[-2.6,1.6,-27]},
  /* la piazzetta e il vicolo: spostando lì la vista, l'esterno diventa la stanza attiva */
  dentro:p=>p.y<6&&((p.z<-19.6&&p.z>-30&&p.x>-14&&p.x<5)||(p.z<2.3&&p.z>-19.6&&p.x>5.5+0.3295*(p.z+0.275)&&p.x<8.6+0.3295*(p.z+0.275))),
  ombra:{left:-16,right:16,top:16,bottom:-16},

  struttura(M){
    const {S,B,C,std,mk,canvasTex,mottle,stroke,parete,esterno,gruppo,rnd}=M;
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
        gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,1)');g.fillStyle=gr;g.fillRect(0,0,c.width,c.height)};
      Object.entries(sf).forEach(([k,v])=>bordo(k,v));g.globalCompositeOperation='source-over';
      const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;t.repeat.set(1/w,1/h);return t}
    const intonaco=(col,seed)=>(g,p,W,H)=>{g.fillStyle=col;g.fillRect(0,0,W,H);mottle(g,W*H/(p*p)*12|0,p*.16,['rgba(255,255,255,.5)','rgba(120,70,50,.35)'],.16,seed);
      const q=rnd(seed+1);for(let i=0;i<W*H/(p*p)*40;i++){g.fillStyle=q()<.5?'rgba(110,80,60,.18)':'rgba(255,255,255,.3)';g.fillRect(q()*W,q()*H,1.5,1.5)}};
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

    /* --- piazzetta e vicolo: a terra, non si dissolvono (non coprono niente) --- */
    const pietra=lastre('#d9d0bf','rgba(140,124,100,.5)',5);
    lastra([[-15,ZE],[L(ZE)+3.9,ZE],[L(ZE)+3.9+1.2,-30],[-15,-30]],0.002,0,pietra,{x0:[0,5],x1:[0,2.5],y1:[0,5]});
    /* vicolo largo 3,5 m, asfalto, dal fianco dei forni fino all'altezza del Laboratorio */
    const asfalto=(g,p,W,H)=>{g.fillStyle='#8f8a82';g.fillRect(0,0,W,H);mottle(g,W*H/(p*p)*8|0,p*.3,['#7d7870','#a39e95'],.4,9)};
    const V0=0.35,V1=3.85,v=(z,d)=>[L(z)+d,z];
    lastra([v(ZE,V0),v(ZE,V1),v(2.6,V1),v(2.6,V0)],0.003,0,asfalto,{y0:[0,4]});
    /* parapetto bianco sul lato opposto del vicolo, a tratti */
    for(let z=ZE-1;z<2.3;z+=3.1){const z1=Math.min(z+3,2.4),me=parete({da:[L(z)+V1+.1,z],a:[L(z1)+V1+.1,z1],h:.9,sp:.22,mat:std({color:0xf2efe8})});esterno(me,[])}

    /* --- facciata del convento: intonaco rosa, portone ad arco con cornice in pietra chiara --- */
    const XA=-9.2,XB=L(ZF-SP/2)+.38,rosa=intonaco('#d99a86',21);
    /* u = metri dall'inizio (XA) */
    const U=x=>x-XA,XP=-3.22;
    muro([XA,ZF-SP/2],[XB,ZF-SP/2],HP,SP,rosa,{x0:[0,2.8]},FORNI,[{u:U(XP),w:2.4,h:3.95,arco:true},{u:U(-6.7),w:.95,h:1.25,y0:1.45}]);
    /* marcapiano in pietra chiara al livello della terrazza e copertina del parapetto */
    const pietraChiara=std({color:0xe8dfcc});
    [[HT-.1,.16,.12],[HP,.07,.06]].forEach(([y,h,s])=>{const me=B(S,XB-XA-2.4,h,SP+2*s,pietraChiara,(XA+2.4+XB)/2,y,ZF-SP/2);esterno(me,FORNI)});
    /* cornice dell'arco: anello di pietra chiara sporgente */
    const arco=(w,h,n=20)=>{const r=w/2,pts=[[-r,0],[r,0]];for(let i=0;i<=n;i++){const t=Math.PI*i/n;pts.push([r*Math.cos(t),h-r+r*Math.sin(t)])}return pts};
    {const sh=new THREE.Shape(arco(3.0,4.25).map(([x,y])=>new THREE.Vector2(x,y))),hole=new THREE.Path(arco(2.4,3.95).map(([x,y])=>new THREE.Vector2(x,y)));sh.holes.push(hole);
      const me=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.06,bevelEnabled:false}),pietraChiara);me.position.set(XP,0,ZE-.06);S.add(me);esterno(me,FORNI)}
    /* le due ante del portone viste da fuori (legno scuro, riquadri), la lunetta e la porticina aperta (a destra, da fuori) */
    {const g=gruppo(XP,0,ZF-.04),lg=std({color:0x4a2c1c}),sc=std({color:0x3a2215});
      const sh=new THREE.Shape(arco(2.4,3.95).map(([x,y])=>new THREE.Vector2(x,y))),w=new THREE.Path();
      /* porticina: da x -0,75 a -0,15 rispetto al centro (verso -x), alta 1,7 */
      [[-.75,0],[-.15,0],[-.15,1.7],[-.75,1.7]].forEach(([x,y],i)=>i?w.lineTo(x,y):w.moveTo(x,y));sh.holes.push(w);
      const me=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:false}),lg);me.position.z=-.06;g.add(me);
      /* riquadri in rilievo e la traversa della lunetta */
      [-.6,.6].forEach(x=>{for(let y=.35;y<3.0;y+=.75){if(x<0&&y<1.75)continue;B(g,.9,.55,.03,sc,x,y,-.08)}});
      B(g,2.4,.12,.05,sc,0,3.45-.06,-.08);B(g,.08,3.45,.05,sc,0,0,-.08);
      esterno(g,FORNI)}
    /* apertura scura in alto a destra del portone, pluviale, finestra con l'inferriata, vaso */
    {const g=gruppo(),ferro=std({color:0x2a2724}),scuro=std({color:0x2f2925});
      B(g,.36,.36,.02,scuro,-4.85,4.35,ZE-.01);
      C(g,.055,HP-.2,std({color:0x6b4a38}),-4.75,0,ZE-.08,10);
      B(g,.95,1.25,.04,std({color:0x30383d}),-6.7,1.45,ZF-.1);
      for(let i=0;i<6;i++)C(g,.012,1.25,ferro,-7.12+i*.17,1.45,ZE-.05,6);
      [1.75,2.3].forEach(y=>B(g,.98,.03,.03,ferro,-6.7,y,ZE-.05));
      B(g,1.15,.08,.12,pietraChiara,-6.7,1.38,ZE-.05);
      C(g,.28,.45,std({color:0xb5643c}),-5.6,0,ZE-.45,16,.22);
      const verde=std({color:0x4e7a3a});for(let i=0;i<6;i++)C(g,.05,.5+i%3*.15,verde,-5.6+Math.cos(i)*.12,.4,ZE-.45+Math.sin(i)*.12,6);
      esterno(g,FORNI)}

    /* --- muro lungo il vicolo: alto come la facciata accanto ai forni, poi come i muri del patio --- */
    muro([L(ZE)+.2,ZE],[L(-11.9)+.2,-11.9],HP,.4,rosa,{},FORNI);
    muro([L(-11.9)+.2,-11.9],[L(-2.35)+.2,-2.35],6.9,.4,intonaco('#e3b9a5',23),{x1:[0,2]},PATIO);

    /* --- terrazza sopra i forni: lastre scure, parapetti in tufo, comignoli --- */
    const scure=lastre('#5d5853','rgba(30,28,26,.6)',41,2);
    lastra([[-5.6,ZF],[L(ZF),ZF],[L(-11.95),-11.95],[-5.6,-11.95]],HT-.25,.25,scure,{},FORNI,true);
        const tufoP=std({color:0xd4b27c});
    {const x1=L(-11.95)+.1;esterno(B(S,x1+5.6,.9,.25,tufoP,(x1-5.6)/2,HT,-11.95),FORNI)}
    /* piano alto arretrato: quattro finestre verso la piazzetta, tetto piano; dall'alto sparisce tutto (coprirebbe i forni) */
    {const z0=-16.6,z1=-12.2,x0=-5.5,x1=-0.4,top=11.0;
      muro([x0,z0],[x1,z0],top,.25,intonaco('#e2a993',25),{},FORNI,[0,1,2,3].map(i=>({u:.8+i*1.15,w:.75,h:1.3,y0:HT+1.1})),true);
      muro([x0,z1],[x1,z1],top,.25,intonaco('#e2a993',26),{},FORNI,undefined,true);
      muro([x0,z0],[x0,z1],top,.25,intonaco('#e2a993',27),{},FORNI,undefined,true);muro([x1,z0],[x1,z1],top,.25,intonaco('#e2a993',28),{},FORNI,undefined,true);
      lastra([[x0-.1,z0-.1],[x1+.1,z0-.1],[x1+.1,z1+.1],[x0-.1,z1+.1]],top,.18,scure,{},FORNI,true);
      const g=gruppo(),vetro=std({color:0x2e3a42}),pers=std({color:0x6f8a6a});
      [0,1,2,3].forEach(i=>{const x=x0+.8+i*1.15;B(g,.75,1.3,.03,vetro,x,HT+1.1,z0+.05);[-1,1].forEach(s=>B(g,.36,1.3,.03,pers,x+s*.58,HT+1.1,z0-.15));B(g,.9,.06,.2,pietraChiara,x,HT+1.06,z0-.2)});
      esterno(g,FORNI,true)}
    {const g=gruppo(),cmn=std({color:0xd0ad78}),cap=std({color:0x5d5853});
      [[-5.0,-18.4],[0.6,-13.2],[-1.2,-17.6]].forEach(([x,z])=>{B(g,.45,1.2,.45,cmn,x,HT,z);B(g,.65,.08,.65,cap,x,HT+1.25,z);B(g,.2,.15,.2,cap,x,HT+1.33,z)});
      esterno(g,FORNI,true)}

    /* --- tetto della stanza dietro la scala del patio (tra il muro della scala e il vicolo) --- */
    lastra([[-0.85,-11.95],[L(-11.95),-11.95],[L(-3.72),-3.72],[-0.85,-3.72]],6.6,.2,scure,{},PATIO,true);
    esterno(B(S,.2,.6,8.2,tufoP,-0.85,6.6,-7.83),PATIO);

    /* --- appena accennati: la casa accanto (tetto) e la chiesa, sfumate --- */
    lastra([[-9.5,ZF],[-5.6,ZF],[-5.6,-3.0],[-9.5,-3.0]],HT-.2,.2,lastre('#6d6760','rgba(30,28,26,.5)',43,2),{x0:[0,3.5],y0:[0,4]},['zona-forni','patio'],true);
    {const XC0=-17,XC1=XA+.05,chiesa=(g,p,W,H)=>{intonaco('#efe3cc',51)(g,p,W,H);
        /* lesene e cornicione disegnati, porta con la nicchia sopra */
        [1.2,W/p-1.2].forEach(x=>{g.fillStyle='rgba(180,160,130,.35)';g.fillRect((x-.35)*p,0,.7*p,H)});
        g.fillStyle='rgba(170,150,120,.45)';g.fillRect(0,H-8.6*p,W,.35*p);
        const cx=W/2;g.fillStyle='#4b3426';g.fillRect(cx-.8*p,H-3.4*p,1.6*p,3.4*p);
        g.fillStyle='rgba(90,70,55,.55)';g.beginPath();g.arc(cx,H-5.2*p,.45*p,Math.PI,0);g.lineTo(cx+.45*p,H-4.2*p);g.lineTo(cx-.45*p,H-4.2*p);g.fill()};
      muro([XC0,ZE-.1],[XC1,ZE-.1],12,.3,chiesa,{x0:[0,5.5],y1:[0,4]},FORNI)}
  }
});
