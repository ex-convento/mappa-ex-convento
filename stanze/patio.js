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
  doors:[
    {id:'Bagno',p:[-2.1,1.1,1.58],w:1.1,h:2.2,wall:'del bagno',lungoZ:true},
    {id:'Scala',p:[2.2,1,3.0],w:0.8,h:2.0,y0:3.0,wall:'in cima alla scala',lungoZ:true}
  ],
  etichette:{},
  scan:{
    /* Wall_9: muro dell'arco, ridisegnato con l'apertura ad arco; Wall_8: parapetto della scala (nello scan è alto come i muri);
       Wall_0: coincide con il muro del Laboratorio; Floor_Transition_0: il piccolo dislivello, tolto (pavimenti tutti alla stessa quota) */
    sostituiti:['Wall_9','Wall_8','Wall_0','Floor_Transition_0'],
    materiali:{Floor_Room_1:['lastre'],Floor_Room_2:['lastre'],Floor_Room_3:['lastre'],
      Wall_6:['muroTufo'],Wall_7:['muroTufo'],Wall_11:['muroRosa'],Wall_3:['muroRosa'],Wall_4:['muroRosa'],Wall_10:['muroRosa'],
      Wall_1:['intonacoChiaro'],Wall_2:['intonacoChiaro'],Wall_5:['intonacoChiaro']},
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
  },

  oggetti(M){
    const {S,B,C,mk,std,TX,parete,niche,sulMuro}=M;
    const tufo=std({map:TX.tufo,roughness:.95}),legno=mk('frame');
    /* scala addossata al muro est: 17 gradini fino al pianerottolo a +3 m */
    const Z0=-0.96,ZP=2.6,Y=3.0,N=17,t=(ZP-Z0)/N;
    for(let i=0;i<N;i++)B(S,1.08,(i+1)*Y/N,t+.002,tufo,1.93,0,Z0+(i+.5)*t);
    B(S,1.08,Y,3.44-ZP,tufo,1.93,0,(ZP+3.44)/2);
    /* parapetto in tufo che segue la rampa */
    const quota=z=>Math.max(0,Math.min(Y,(z-Z0)/(ZP-Z0)*Y));
    parete({da:[1.42,Z0-0.02],a:[1.42,3.42],h:u=>quota(Z0+u)+0.9,sp:0.14,mat:'muroTufo'});
    /* porta in cima alla scala e porta del bagno (con la finestra sopra) */
    const porta=(x,y0,z,w,h,si)=>{const g=new THREE.Group();S.add(g);B(g,.06,h+.08,w+.12,mk('white'),x,y0,z);B(g,.05,h,w,legno,x+si*.02,y0,z);C(g,.02,.03,mk('chrome'),x+si*.06,y0+1.0,z+w*.35,8).rotation.z=Math.PI/2;return g};
    sulMuro(porta(2.44,Y,3.0,0.8,2.0,-1),[2.47,4,3.0]);
    porta(-2.35,0,1.58,1.1,2.2,1);
    niche([-2.35,1.655],0,1,1.1,1.42,3.12,.2,.9,1.2,3.84,[0x33414c,0x101820],0,'finestraBagno');
    sulMuro(niche([2.44,1.49],0,-1,.86,1.27,3.03,.2,.7,1.08,3.66,[0x33414c,0x101820],0,'finestraScala'),[2.47,3.6,1.49]);
    sulMuro(niche([2.44,-2.265],0,-1,.75,1.26,3.01,.2,.6,1.06,3.64,[0x33414c,0x101820],0,'finestraScala'),[2.47,3.6,-2.265]);
    /* sedie rosse sotto la scala */
    const rosso=std({color:0xc2362b,roughness:.5});
    [[1.05,1.3],[1.05,0.72],[1.02,0.32],[0.99,-0.32]].forEach(([x,z])=>{
      B(S,.44,.04,.42,rosso,x,.44,z);B(S,.04,.42,.42,rosso,x+.2,.48,z);
      [[-.19,-.18],[.19,-.18],[-.19,.18],[.19,.18]].forEach(([a,b])=>C(S,.015,.44,mk('dark'),x+a,0,z+b,6))});
    /* cactus in vaso accanto alla porta del Laboratorio, yucca accanto all'arco */
    const vaso=(x,z,r)=>C(S,r,r*1.3,std({color:0xb5643c}),x,0,z,16,r*.75);
    vaso(-0.9,3.05,.2);const verde=std({color:0x4e7a3a});
    C(S,.07,1.1,verde,-0.9,.26,3.05,10);C(S,.05,.5,verde,-0.78,.6,3.05,10);C(S,.05,.4,verde,-1.02,.75,3.05,10);
    vaso(1.75,-4.35,.16);for(let i=0;i<7;i++){const f=new THREE.Mesh(new THREE.ConeGeometry(.03,.6,4),verde);f.position.set(1.75,.5,-4.35);f.rotation.set(Math.cos(i)*.6,0,Math.sin(i*1.7)*.6);S.add(f)}
    /* tavola appoggiata al muro e pluviale, a destra dell'arco */
    const tv=B(S,.35,2.1,.04,std({color:0x8d7a64}),2.1,0,-4.55);tv.rotation.x=-.12;
    C(S,.05,6,std({color:0x5a3a2a}),2.36,0,-4.56,10);
    /* pedane di legno e bidoni neri a sinistra dell'arco */
    const pal=std({color:0xb08a5c});
    for(let k=0;k<3;k++)B(S,1.0,.12,.8,pal,-1.85,k*.14,-3.7);
    [[-1.3,-4.3],[-0.95,-4.4]].forEach(([x,z])=>C(S,.24,.6,std({color:0x26282a}),x,0,z,16,.2));
    /* griglia di scolo davanti all'arco */
    B(S,.95,.01,.12,mk('dark'),0.25,0,-3.6);
    /* V in corten e cuori di ferro sul muro del bagno */
    const corten=std({color:0x8a4a2a});
    const v=B(S,.03,.8,.12,corten,-2.3,0,-3.2);v.rotation.x=.35;const v2=B(S,.03,.8,.12,corten,-2.3,0,-2.95);v2.rotation.x=-.35;
    [-2.0,-1.4].forEach(z=>C(S,.1,.015,mk('dark'),-2.32,1.5,z,12).rotation.z=Math.PI/2);
    /* scala a pioli appoggiata alla facciata rosa */
    const sc=new THREE.Group();sc.position.set(-1.6,0,3.2);sc.rotation.x=.18;S.add(sc);const al=mk('chrome');
    [-.22,.22].forEach(x=>B(sc,.04,2.6,.03,al,x,0,0));for(let y=.3;y<2.5;y+=.3)B(sc,.44,.025,.025,al,0,y,0);
  }
});
