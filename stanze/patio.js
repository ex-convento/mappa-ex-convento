/* ===== Stanza: PATIO =====
   Cortile scoperto tra la zona forni (arco) e il Laboratorio (porta P3). Solo da vedere: nessuna zona.
   I TESTI stanno in contenuti/patio.json; le specifiche in docs/stanze/patio.md.
   Coordinate dello scan in metri, y verso l'alto, pavimento a y = 0.
   Lato +z: facciata rosa con la porta del Laboratorio; lato -z: muro dell'arco verso la zona forni;
   x = +2,47: muro della scala; x = -2,38: muro del bagno. */
registraStanza({
  id:'patio',
  geo:'patio.json',
  /* nella mappa unica: spostato rispetto al Laboratorio, stesso orientamento */
  posizione:{x:-3.42,z:-7.19,rot:0},
  centro:[0.05,-0.6],
  /* con l'edificio chiuso il patio si vede solo dall'alto (motore, giro 123); i muri e ciò che ne esce restano */
  portali:[[[-2.5,6.6,-4.8],[2.6,6.6,-4.8],[2.6,6.6,3.5],[-2.5,6.6,3.5]]],chiusoSotto:6.2,
  /* la facciata alta nasconde ciò che sta dalla parte opposta, tranne che dai suoi vani: P3 e finestre, comprese quelle delle fasce ai lati
     (VANI in prova/stanze/esterno.js). Il muro parte da sotto terra, perché ciò che poggia sul pavimento conti come coperto (motore, giro 125) */
  schermi:[{lato:'facciata',muro:[[-8.25,-3,3.46],[8.3,-3,3.46],[8.3,13.7,3.46],[-8.25,13.7,3.46]],
    fori:[[-.5,.8,0,2.7],[-.27,.44,4.18,5.06],[-.64,.42,6.79,8.96],[-.62,.41,10.38,12.5],[4.74,5.8,6.6,8.96],[4.74,5.8,10.38,12.5],[-5.11,-4.05,7.42,8.96],[-5.11,-4.05,10.38,12.5],[-6.79,-5.73,7.42,8.96],[-6.79,-5.73,10.38,12.5]]
      .map(([x0,x1,y0,y1])=>[[x0,y0,3.46],[x1,y0,3.46],[x1,y1,3.46],[x0,y1,3.46]])}],
  doors:[
    {id:'Bagno',p:[-2.1,1.1,1.58],w:1.1,h:2.2,wall:'del bagno',lungoZ:true},
    {id:'Scala',p:[2.2,1,3.0],w:0.8,h:2.0,y0:3.0,wall:'in cima alla scala',lungoZ:true}
  ],
  etichette:{},
  scan:{
    /* Wall_9: muro dell'arco, ridisegnato con l'apertura ad arco; Wall_8: parapetto della scala (nello scan è alto come i muri);
       Wall_0: coincide con il muro del Laboratorio; Floor_Transition_0: il piccolo dislivello, tolto (pavimenti tutti alla stessa quota);
       Wall_11, Wall_3, Wall_4, Wall_10, Wall_2: la facciata rosa, spezzata nello scan (due spessori e due altezze): ridisegnata come un unico muro */
    sostituiti:['Wall_9','Wall_8','Wall_0','Floor_Transition_0','Wall_11','Wall_3','Wall_4','Wall_10','Wall_2'],
    materiali:{Floor_Room_1:['lastre'],Floor_Room_2:['lastre'],Floor_Room_3:['lastre'],
      Wall_6:['muroGiallo'],Wall_7:['muroTufo'],
      Wall_1:['intonacoChiaro'],Wall_5:['intonacoChiaro']},
    /* il passaggio verso il Laboratorio era 24 cm più alto: in realtà è una pendenza quasi impercettibile, qui tutto a quota 0 */
    sposta:{Floor_Room_3:[0,-0.24,0],Wall_1:[0,-0.24,0],Wall_5:[0,-0.24,0]}
  },
  viste:{insieme:[[10,17,2],[0,0.5,-0.6]],alto:[[0.05,30,-0.59],[0.05,0,-0.6]],occhio:[0.2,1.55,-1.5]},
  dentro:p=>p.x>-2.35&&p.x<2.45&&p.z>-4.6&&p.z<3.4&&p.y<6.5,
  ombra:{left:-8,right:8,top:8,bottom:-8},

  struttura(M){
    const {parete}=M;
    /* muro dell'arco verso la zona forni: 20 cm, arco a tutto sesto 2,41 × 3,53 m */
    parete({da:[-2.43,-4.76],a:[2.52,-4.76],h:6.0,sp:0.2,mat:'muroTufo',fori:[{u:0.255+2.43,w:2.41,h:3.53,arco:true}]});
    /* facciata rosa verso il Laboratorio: è quella dell'edificio del Laboratorio (terra e due piani, fino a 15 m con il parapetto),
       un unico muro con il vano del passaggio verso P3; le sue parti a destra e a sinistra e il tetto sono in stanze/esterno.js.
       Si comporta come l'esterno: da lontano resta intera e sfuma con lo zoom solo quando sta dal lato della camera,
       rispetto al Laboratorio o al patio (altrimenti spariva guardando il Laboratorio da sud) */
    M.esterno(parete({da:[-2.43,3.46],a:[2.52,3.46],h:15,sp:0.16,mat:'muroRosa',fori:[{u:0.15+2.43,w:1.23,h:2.63}]}),['laboratorio','patio'],'muro');
  },

  oggetti(M){
    const {S,B,C,mk,std,TX,parete,niche,sulMuro,gruppo}=M;
    const tufo=std({map:TX.tufo}),legno=mk('frame'),VETRI=[0x33414c,0x101820];
    /* scala addossata al muro est: 17 gradini fino al pianerottolo a +3 m */
    const Z0=-0.96,ZP=2.6,Y=3.0,N=17,t=(ZP-Z0)/N;
    for(let i=0;i<N;i++)B(S,1.08,(i+1)*Y/N,t+.002,tufo,1.93,0,Z0+(i+.5)*t);
    B(S,1.08,Y,3.44-ZP,tufo,1.93,0,(ZP+3.44)/2);
    /* parapetto in tufo che segue la rampa */
    const quota=z=>Math.max(0,Math.min(Y,(z-Z0)/(ZP-Z0)*Y));
    parete({da:[1.42,Z0-0.02],a:[1.42,3.42],h:u=>quota(Z0+u)+0.9,sp:0.14,mat:'muroTufo'});
    /* porta in cima alla scala (larga 0,8 m, alta 2 m) e le due finestre della scala (z, nicchia l × h × quota, vetro l × h × centro) */
    {const g=gruppo();B(g,.06,2.08,.92,'white',2.44,Y,3.0);B(g,.05,2.0,.8,legno,2.42,Y,3.0);C(g,.02,.03,'chrome',2.38,Y+1.0,3.28,8).rotation.z=Math.PI/2;
      sulMuro(g,[2.47,4,3.0])}
    [[1.49,.86,1.27,3.03,.7,1.08,3.66],[-2.265,.75,1.26,3.01,.6,1.06,3.64]].forEach(([z,nw,nh,y0,ww,wh,wy])=>
      sulMuro(niche([2.44,z],0,-1,nw,nh,y0,.2,ww,wh,wy,VETRI,0,'finestraScala'),[2.47,3.6,z]));

    /* muro giallo del bagno (x = -2,38): porta a vetri con telaio in legno e una sola traversa, finestra sopra,
       formelle in terracotta, due finte finestre a bassorilievo, pallet, V in corten, rete, bidoni, cuori di ferro */
    /* XM: faccia interna del muro del bagno (lo scan lo dà da x -2,43 a -2,33): tutto ciò che è appeso sta davanti;
       muroB: ciò che è appeso si dissolve con il muro */
    const XM=-2.32,muroB=(g,y,z)=>sulMuro(g,[-2.38,y,z]);
    {const g=gruppo(),tl=std({color:0x7a3e1c}),vetro=std({color:0x9fb6c0,transparent:true,opacity:.55}),formella=std({color:0xb8643c});
      const z0=1.58,w=1.0,h=2.2;
      /* stipiti e architrave; traverse in basso, a metà e in alto; i due vetri */
      [-1,1].forEach(s=>B(g,.05,h+.06,.06,tl,XM+.02,0,z0+s*(w/2+.03)));B(g,.05,.08,w+.12,tl,XM+.02,h,z0);
      [[0,.1],[1.05,.09],[h-.08,.08]].forEach(([y,ht])=>B(g,.04,ht,w,tl,XM+.03,y,z0));
      [[.1,.94],[1.14,.97]].forEach(([y,ht])=>B(g,.015,ht,w-.04,vetro,XM+.03,y,z0));
      C(g,.012,.12,'chrome',XM+.07,1.0,z0+w*.4,8).rotation.z=Math.PI/2;
      [1.72,1.47,1.22].forEach(y=>B(g,.02,.2,.2,formella,XM+.01,y,z0-w/2-.35));
      muroB(g,1.2,z0)}
    muroB(niche([-2.35,1.655],0,1,1.1,1.42,3.12,.2,.9,1.2,3.84,VETRI,0,'finestraBagno'),3.8,1.655);
    /* finte finestre a bassorilievo: cornice sporgente, fondo in ombra con le macchie di umidità in alto;
       in alto, alla stessa quota della finestra sopra il bagno (dai video) */
    const fondo=std({color:0x9c7e52}),cornice=std({color:0xc9a66c}),macchia=std({color:0x4a4234});
    [[-0.9,3.2],[-2.8,3.2]].forEach(([z,y0])=>{const g=gruppo(),w=.62,h=1.0;
      B(g,.01,h,w,fondo,XM+.005,y0,z);B(g,.02,.25,w,macchia,XM+.015,y0+h-.25,z);
      [-1,1].forEach(s=>B(g,.07,h+.1,.09,cornice,XM+.035,y0-.05,z+s*(w/2+.045)));
      B(g,.08,.06,w+.2,cornice,XM+.04,y0-.06,z);B(g,.06,.08,w+.2,cornice,XM+.03,y0+h,z);
      muroB(g,y0+.5,z)});
    /* pallet: due bancali sovrapposti contro il muro, con ciotole e tazze sopra */
    {const g=gruppo(),pl=std({color:0x8e4f33}),X0=-1.9,Z=-2.55;
      for(let k=0;k<2;k++){const y=k*.144;
        for(let i=0;i<3;i++)B(g,.8,.022,.1,pl,X0,y,Z-.55+i*.55);
        [-.55,0,.55].forEach(dz=>[-.35,0,.35].forEach(dx=>B(g,.1,.078,.1,pl,X0+dx,y+.022,Z+dz)));
        for(let i=0;i<7;i++)B(g,.1,.022,1.2,pl,X0-.35+i*.1167,y+.1,Z)}
      const T=.266,tazza=std({color:0x3d3a36});[[-2.1,-2.9],[-2.0,-2.8],[-1.9,-2.95],[-2.05,-2.65]].forEach(([x,z])=>C(g,.045,.08,tazza,x,T,z,10,.035));
      C(g,.09,.05,std({color:0xe8c418}),-2.1,T,-2.3,14,.06);C(g,.1,.05,'white',-1.85,T,-2.25,14);
      C(g,.06,.1,std({color:0x1e5a6a}),-2.2,T,-2.15,12);B(g,.32,.01,.32,'white',-1.75,T,-2.0).rotation.y=.3;
      C(g,.24,.32,std({color:0x5c6064}),-2.05,0,-1.6,16,.2);
      B(g,.02,.75,.45,std({color:0x3a3a3a}),-2.25,0,-1.85).rotation.x=.2}
    /* V in corten appoggiata al muro, rete metallica e bidoni neri verso l'angolo dell'arco */
    const corten=std({color:0x8a4a2a}),bidone=std({color:0x26282a});
    [[-3.45,-.3],[-3.05,.32]].forEach(([z,r])=>{B(S,.03,1.5,.32,corten,-2.28,0,z).rotation.x=r});
    {const g=gruppo(),fil=std({color:0x3a3530});
      for(let i=0;i<7;i++)B(g,.01,.9,.008,fil,XM+.01,1.1,-4.2+i*.13);for(let i=0;i<7;i++)B(g,.01,.008,.8,fil,XM+.012,1.1+i*.15,-3.81);
      muroB(g,1.5,-3.8)}
    [[-2.0,-4.0],[-1.45,-4.25]].forEach(([x,z])=>C(S,.26,.62,bidone,x,0,z,16,.21));
    {const g=gruppo(),cu=new THREE.Shape(),ferro=mk('dark');cu.moveTo(0,-.11);cu.bezierCurveTo(-.03,-.06,-.12,-.03,-.12,.04);cu.bezierCurveTo(-.12,.1,-.04,.12,0,.06);cu.bezierCurveTo(.04,.12,.12,.1,.12,.04);cu.bezierCurveTo(.12,-.03,.03,-.06,0,-.11);
      const geo=new THREE.ExtrudeGeometry(cu,{depth:.015,bevelEnabled:false});
      [[-1.55,1.55],[-2.55,1.45]].forEach(([z,y])=>{const h=new THREE.Mesh(geo,ferro);h.position.set(XM+.01,y,z);h.rotation.y=Math.PI/2;g.add(h)});muroB(g,1.5,-2.0)}

    /* sedie rosse: panca di 4 sedute a guscio su una trave nera, allineate davanti al parapetto della scala */
    {const rosso=std({color:0xc23a34}),ner=std({color:0x1e1e1e}),X=1.1,zs=[1.35,.8,.25,-.3];
      /* seduta, schienale e raccordo curvo (senza ombra propria), uguali per le quattro sedie */
      const seduta=new THREE.BoxGeometry(.44,.04,.46),schienale=new THREE.BoxGeometry(.04,.44,.44),raccordo=new THREE.CylinderGeometry(.06,.06,.44,10,1,false,0,Math.PI/2);
      B(S,.06,.06,1.95,ner,X+.02,.3,.52);
      [-.45,1.5].forEach(z=>{B(S,.05,.3,.05,ner,X+.02,0,z);B(S,.5,.03,.06,ner,X+.02,0,z)});
      zs.forEach(z=>{const g=gruppo(X,.36,z);
        const se=new THREE.Mesh(seduta,rosso);se.position.set(-.02,.08,0);se.rotation.z=-.06;g.add(se);
        const sc=new THREE.Mesh(schienale,rosso);sc.position.set(.2,.34,0);sc.rotation.z=-.2;g.add(sc);
        const gm=new THREE.Mesh(raccordo,rosso);gm.rotation.x=Math.PI/2;gm.position.set(.14,.16,0);g.add(gm);
        B(g,.05,.04,.05,ner,0,0,0)});
      [1.07,.52,-.03].forEach(z=>{B(S,.32,.025,.025,ner,X-.03,.62,z);B(S,.025,.27,.025,ner,X-.17,.36,z)})}

    /* cactus alto in vaso tra il parapetto e la porta del Laboratorio, con i bidoni */
    const terracotta=std({color:0xb5643c}),vaso=(x,z,r)=>C(S,r,r*1.3,terracotta,x,0,z,16,r*.75),verde=std({color:0x4e7a3a});
    /* fusto e bracci: raggio, altezza, x, quota, z */
    vaso(1.12,3.15,.2);[[.07,2.3,1.12,.26,3.15],[.055,1.1,1.24,1.0,3.15],[.05,.9,1.0,1.3,3.18],[.05,.7,1.15,1.5,3.05]].forEach(([r,h,x,y,z])=>C(S,r,h,verde,x,y,z,10));
    [[0.95,2.75],[-0.85,3.2]].forEach(([x,z])=>C(S,.2,.5,bidone,x,0,z,16,.17));
    vaso(1.75,-4.35,.16);const foglia=new THREE.ConeGeometry(.03,.6,4);
    for(let i=0;i<7;i++){const f=new THREE.Mesh(foglia,verde);f.position.set(1.75,.5,-4.35);f.rotation.set(Math.cos(i)*.6,0,Math.sin(i*1.7)*.6);S.add(f)}
    /* tavola appoggiata al muro e pluviale, a destra dell'arco; griglia di scolo davanti all'arco */
    B(S,.35,2.1,.04,std({color:0x8d7a64}),2.1,0,-4.55).rotation.x=-.12;
    C(S,.05,6,std({color:0x5a3a2a}),2.36,0,-4.56,10);
    B(S,.95,.01,.12,'dark',0.25,0,-3.6);
    /* finestre in colonna sopra la porta del Laboratorio (foto dal patio e foto frontale dal drone): una piccola tra la porta
       e il primo piano, poi una per piano, grandi e ben distanziate, in fila con quelle dell'edificio (stanze/esterno.js);
       vetro scuro, telaio in legno con la croce, davanzale chiaro */
    {const g=gruppo(),vt=std({color:0x2e3a42}),tl=std({color:0x5b3a26}),dv=std({color:0xe8dfcc}),Z=3.37,X=0.15;
      [[.55,.6,3.35],[.95,2.15,7.75],[.95,2.15,11.4]].forEach(([w,h,y])=>{B(g,w,h,.02,vt,X,y,Z);
        [-1,1].forEach(s=>B(g,.06,h,.04,tl,X+s*(w/2-.03),y,Z-.02));[0,1].forEach(k=>B(g,w,.06,.04,tl,X,y+k*(h-.06),Z-.02));
        B(g,.04,h,.04,tl,X,y,Z-.02);if(h>1)B(g,w,.04,.04,tl,X,y+h*.6,Z-.02);B(g,w+.14,.05,.12,dv,X,y-.05,Z-.05)});
      M.esterno(g,['laboratorio','patio'],'muro')}
    /* scala a pioli in legno appoggiata alla facciata rosa, nell'angolo con il muro del bagno, con le piante ai piedi */
    {const g=gruppo(-2.05,0,3.05),lgn=std({color:0xb3a58c});g.rotation.x=.12;
      [-.22,.22].forEach(x=>B(g,.06,2.5,.05,lgn,x,0,0));for(let y=.3;y<2.45;y+=.29)B(g,.46,.04,.08,lgn,0,y,0);
      for(let i=0;i<5;i++)C(S,.09+i%2*.03,.25,verde,-2.0+(i-2)*.12,0,3.1+(i%3)*.05,8,.03)}
  }
});
