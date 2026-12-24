/* ===== Stanza: ZONA FORNI =====
   Sala d'ingresso del convento: portone di legno (x = +3,5), arco verso il patio (x = -3,5), volta a botte.
   I TESTI stanno in contenuti/zona-forni.json; le specifiche in docs/stanze/zona-forni.md.
   Coordinate dello scan in metri, y verso l'alto, pavimento a y = 0.
   Lato z = -2,1: forni, cabina a spruzzo, scaffale smalti; lato z = +2,1: scaffale dei pezzi, tavoli di appoggio. */
registraStanza({
  id:'zona-forni',
  geo:'forni.json',
  /* nella mappa unica: ruotata di 90°, l'arco combacia con quello del patio (muro di 20 cm) */
  posizione:{x:-3.22,z:-15.55,rot:Math.PI/2},
  centro:[0,0],
  doors:[
    {id:'Ingresso',p:[3.3,1.2,0],w:2.4,h:3.5,wall:'del portone',lungoZ:true},
    {id:'Arco',p:[-3.3,1.2,0.02],w:2.4,h:3.58,wall:'verso il patio',lungoZ:true},
    {id:'Porta',p:[-3.005,1.1,1.92],w:0.69,h:2.34,wall:'lunga, accanto all\'arco',lungoZ:false}
  ],
  etichette:{'1':[[2.4,1.95,-1.4]],'2':[[1.47,1.85,-1.4]],'3':[[0.45,1.85,-1.45]],'4':[[-0.93,2.05,-0.9]],'5':[[-1.8,1.2,-0.7]],
    '6':[[-2.46,2.15,-1.65]],'7':[[-2.35,1.25,1.55]],'8':[[0.45,2.2,1.75]],'9':[[1.72,1.15,0.95],[0.11,1.15,0.93]]},
  scan:{
    zone:{table_dining_rect_1:'9',table_dining_rect_0:'9'},
    /* muri dello scan con altezze incoerenti: ridisegnati (pareti, testate con la volta, arco); tavoli e forni disegnati a mano */
    sostituiti:['Wall_0','Wall_1','Wall_2','Wall_3','table_other_rect_0','table_other_rect_1','table_other_rect_2','table_other_rect_3'],
    materiali:{Floor_Room:['lastre'],table_dining_rect_1:['grigio','arancio'],table_dining_rect_0:['grigio','arancio']}
  },
  viste:{insieme:[[6.5,13.5,14],[0.3,0.6,0]],alto:[[-0.01,24,0],[0,0,0]],occhio:[0.2,1.55,0.6]},
  dentro:p=>Math.abs(p.x)<3.45&&Math.abs(p.z)<2.05&&p.y<5.1,
  ombra:{left:-6,right:6,top:6,bottom:-6},
  direzioneZoom:{'1':[-0.35,0,1],'2':[0,0,1],'3':[0,0,1],'4':[1,0,0.25],'5':[-0.3,0,1],'6':[0.15,0,1],'8':[0.3,0,-1]},
  /* davanti ai forni ci sono gli scaffali e i tavoli: la camera sta in mezzo alla sala (giro 120) */
  /* da dove si vede la sala con l'edificio chiuso (motore, giro 123): porticina, finestrella, arco */
  portali:[[[3.9,0,-.7],[3.9,0,.02],[3.9,2.1,.02],[3.9,2.1,-.7]],[[3.9,2.6,-1.15],[3.9,2.6,-.66],[3.9,3.05,-.66],[3.9,3.05,-1.15]],[[-3.6,0,-1.25],[-3.6,0,1.3],[-3.6,3.65,1.3],[-3.6,3.65,-1.25]]],
  visteZona:{'1':[[1.9,2.1,1.15],[2.45,.9,-1.5]],'2':[[1.1,2.1,1.15],[1.5,.9,-1.5]],'3':[[.75,2.1,1.15],[.45,.9,-1.5]],'5':[[-1.6,2.1,1.2],[-1.85,.7,-.75]],'9':[[2.9,3.1,-1.5],[.75,.5,1]]},

  /* muri e volta: costruiti subito, prima dello scan */
  struttura(M){
    const {S,mk,parete,volte}=M;
    /* volta a botte: imposta a 3,3 m, chiave a 4,7 m, larga 4,2 m */
    const R=2.275,CY=2.425,W=2.1,vy=z=>CY+Math.sqrt(Math.max(0,R*R-z*z));
    parete({da:[-3.55,-2.1],a:[3.55,-2.1],h:vy(W)+.01,sp:.1});
    parete({da:[-3.55,2.1],a:[3.55,2.1],h:vy(W)+.01,sp:.1});
    /* testate: verso il patio con l'arco (il muro di 20 cm è quello del patio), verso l'esterno con il portone */
    parete({da:[-3.48,-2.1],a:[-3.48,2.1],h:u=>vy(u-W),sp:.04,fori:[{u:2.15,w:2.2,h:3.5,arco:true}]});
    /* con il vano della porticina aperta nell'anta sinistra del portone (vista da dentro) e la finestrella quadrata in alto */
    parete({da:[3.52,-2.1],a:[3.52,2.1],h:u=>vy(u-W),sp:.1,fori:[{u:1.65,w:.6,h:2.0},{u:1.18,w:.34,h:.33,y0:2.65}]});
    const nz=24,nx=12,pos=[],idx=[],uv=[];
    for(let j=0;j<=nz;j++){const z=-W+2*W*j/nz,y=vy(z);for(let i=0;i<=nx;i++){const x=-3.5+7*i/nx;pos.push(x,y,z);uv.push(x,Math.asin(z/R)*R)}}
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;idx.push(a,a+1,b,a+1,b+1,b)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
    const me=new THREE.Mesh(g,mk('intonacoChiaro'));me.receiveShadow=true;S.add(me);volte.push(me);
  },

  oggetti(M){
    const {S,B,C,mk,std,TX,zone,rnd,sulMuro,gruppo,tavolo,selezionabile}=M;
    const nero=std({color:0x2b2d30}),grigio=mk('grigio'),bianco=mk('white'),legno=mk('frame');
    const q=rnd(31);
    /* scaffale metallico: montanti e n ripiani; restituisce le quote dei ripiani */
    function scaffale(p,x0,x1,z0,z1,h,n){const lv=[];
      [[x0,z0],[x1,z0],[x0,z1],[x1,z1]].forEach(([x,z])=>B(p,.035,h,.035,grigio,x+(x<0?.02:-.02),0,z));
      for(let i=0;i<n;i++){const y=.08+i*(h-.12)/(n-1);B(p,x1-x0,.025,z1-z0,grigio,(x0+x1)/2,y,(z0+z1)/2);lv.push(y+.025)}return lv}
    /* forno elettrico: corpo, sportello sul davanti (+z), maniglia, centralina sul fianco */
    function forno(p,x,z,w,d,h,y0,col,lato){
      const m=std({color:col});B(p,w,h,d,m,x,y0,z);
      B(p,w*.86,h*.86,.03,m,x,y0+h*.07,z+d/2+.01);
      C(p,.025,.08,'chrome',x+w*.32,y0+h*.55,z+d/2+.05,8).rotation.x=Math.PI/2;
      B(p,.06,.32,.2,m,x+lato*(w/2+.03),y0+h*.5,z+d*.2);
      B(p,.005,.05,.08,std({color:0x1a1a1a,emissive:0x331010}),x+lato*(w/2+.062),y0+h*.62,z+d*.2)}
    /* lastre refrattarie e rialzini (colonnine, tasselli) sotto i forni */
    const refr=std({color:0xd9cdb5});
    function lastre(p,x,z,n,y0){for(let i=0;i<n;i++)B(p,.03,.4,.45,refr,x+i*.05,y0,z).rotation.z=.12}
    function rialzini(p,x0,x1,z,y0){for(let x=x0;x<x1;x+=.07){C(p,.022,.05+q()*.12,refr,x,y0,z+(q()-.5)*.25,8)}}

    /* mappa nuova: tutti gli oggetti sono in prova/stanze/forni_arredi.js (giro 140) e forni_scaffali.js (giro 141) */
    if(M.realistica)M.comune={zone,gruppo,selezionabile};
    else{
    /* 1 · forno rosso */
    {const g=zone('1');tavolo(g,1.99,2.81,-2.05,-1.04,.71,grigio,grigio,.05);
      forno(g,2.4,-1.58,.78,.84,.86,.71,0xc8251e,1);lastre(g,2.1,-1.55,4,0);lastre(g,2.45,-1.6,3,0)}
    /* 2 · forno bianco Protec */
    {const g=zone('2');B(g,.86,.03,.8,nero,1.475,.15,-1.55);tavolo(g,1.03,1.92,-1.96,-1.13,.6,nero);
      forno(g,1.475,-1.55,.9,.84,.95,.6,0xf1ece0,1);rialzini(g,1.15,1.8,-1.55,.18);
      for(let i=0;i<4;i++)C(g,.1,.012,bianco,1.25+i*.02,.18+i*.013,-1.4,16)}
    /* 3 · forno blu Colorobbia (non compare nello scan: accanto al forno bianco) */
    {const g=zone('3'),griglia=std({color:0x1e3c78});tavolo(g,0.02,0.88,-1.98,-1.2,.6,nero);B(g,.82,.03,.74,nero,.45,.15,-1.59);
      forno(g,.45,-1.6,.86,.8,.95,.6,0x2f5aa8,-1);
      for(let i=0;i<6;i++)B(g,.6,.02,.01,griglia,.45,.95+i*.09,-1.19);
      lastre(g,.15,-1.6,3,.18);rialzini(g,.5,.8,-1.6,.18)}
    }
    /* 4 · cabina a spruzzo con turbina, compressore con la pistola */
    if(!M.realistica){const g=zone('4'),blu=std({color:0x2d63b5});
      tavolo(g,-1.48,-0.39,-1.41,-0.48,.8,blu);
      B(g,1.09,.9,.06,blu,-.935,.8,-1.38);[-1.455,-.415].forEach(x=>B(g,.05,.9,.9,blu,x,.8,-.945));B(g,1.09,.05,.9,blu,-.935,1.65,-.945);
      B(g,.8,.6,.02,std({color:0xf4f1ea}),-.935,.95,-1.33);
      C(g,.2,.22,blu,-.935,1.7,-1.2,20);C(g,.12,.18,grigio,-.935,1.92,-1.2,16);
      /* compressore giallo tra la cabina e il forno blu, con il tubo a spirale e la pistola appesa */
      const gl=std({color:0xf2c418});C(g,.15,.55,gl,-.2,-.075,-1.0,18).rotation.x=Math.PI/2;
      B(g,.2,.2,.3,nero,-.2,.35,-1.0);C(g,.07,.16,grigio,-.2,.4,-.82,12).rotation.x=Math.PI/2;
      [-.3,-.1].forEach(x=>C(g,.04,.04,nero,x,0,-.75,10));B(g,.03,.35,.03,gl,-.2,.35,-1.3);
      const spir=std({color:0x3b8fd0}),spira=new THREE.TorusGeometry(.045,.008,6,14);
      for(let i=0;i<10;i++){const t=new THREE.Mesh(spira,spir);t.position.set(-.3,.5+i*.06,-.55);t.rotation.x=Math.PI/2;g.add(t)}
      B(g,.04,.16,.03,nero,-.3,1.0,-.42)}
    if(!M.realistica){
    /* 5 · tavolino della smaltatura con la spugna */
    {const g=zone('5');tavolo(g,-2.08,-1.54,-1.0,-.4,.83,std({color:0xf0e6b8}),grigio);
      B(g,.3,.06,.24,std({color:0xe8c64a}),-1.84,.83,-.74);C(g,.06,.14,bianco,-1.68,.83,-.5,14)}
    /* 6 · scaffale di stampi, smalti e cristalline, con i secchi davanti */
    {const g=zone('6'),secchio=[0xf4f1ea,0xf4f1ea,0xf4f1ea,0xe9d36a,0xd9a0a0,0xa9c4e0,0xc8dca8,0xe8b04a].map(c=>std({color:c}));
      /* due scaffali separati, 5 ripiani più il piano in cima, pieni di secchi di smalti e cristalline */
      [[-3.45,-2.48],[-2.44,-1.47]].forEach(([x0,x1])=>{const lv=scaffale(g,x0,x1,-2.05,-1.53,1.84,6);
        lv.forEach(y=>{let x=x0+.04;for(;;){const r=.08+q()*.05;x+=r;if(x+r>x1-.04)break;
          C(g,r,.13+q()*.1,secchio[(q()*secchio.length)|0],x,y,-1.79,14,r*.9);x+=r+.03+q()*.05}})});
      [[-3.2,-1.25],[-2.85,-1.3],[-2.5,-1.22],[-2.15,-1.3],[-1.8,-1.22]].forEach(([x,z])=>{C(g,.15,.36,bianco,x,0,z,16,.13);C(g,.155,.02,grigio,x,.36,z,16)})}
    }
    /* 7 · due tavoli di appoggio per oggetti da cuocere o da asciugare, e lo sgabello; 8 · scaffale dei pezzi (mappa disegnata) */
    if(!M.realistica){
    {const g=zone('7'),pz=std({color:0xcbb79a}),pino=mk('pine');
      [[-3.34,-2.37],[-2.33,-1.36]].forEach(([x0,x1])=>tavolo(g,x0,x1,1.2,2.05,.84,pino,grigio));
      for(let i=0;i<9;i++)C(g,.04+q()*.05,.06+q()*.14,pz,-3.2+q()*1.7,.84,1.35+q()*.55,12,.04+q()*.04);
      C(S,.17,.02,bianco,-2.35,.48,1.26,16);[[-.1,-.1],[.1,-.1],[-.1,.1],[.1,.1]].forEach(([a,b])=>C(S,.012,.48,bianco,-2.35+a,0,1.26+b,6))}
    /* 8 · scaffale dei pezzi da cuocere e già cotti */
    {const g=zone('8'),W4=(3.49-.045)/4,cotto=std({color:0xc0683c}),crudo=std({color:0xe6dccb});
      /* quattro scaffali separati, ognuno con 5 ripiani; sopra i pezzi più grandi */
      for(let k=0;k<4;k++){const x0=-1.29+k*(W4+.015),x1=x0+W4,lv=scaffale(g,x0,x1,1.61,2.05,1.87,5);
        lv.forEach((y,i)=>{const alto=i===4;for(let x=x0+.1;x<x1-.06;x+=(alto?.22:.12)+q()*.12){const r=(alto?.08:.03)+q()*.05,cot=q()<.6;
          C(g,r,(alto?.25:.06)+q()*(alto?.25:.12),cot?cotto:crudo,x,y,1.83+(q()-.5)*.14,12,r*(.6+q()*.5))}})}}
    }
    /* 9 · tavoli A e F per preparare le infornate: dallo scan (piano grigio, gambe arancioni) */

    /* angolo accanto allo scaffale B: cartoni e secchi con il materiale da smaltire (x, z, larghezza, altezza, profondità, rotazione, quota) */
    if(!M.realistica){const g=gruppo(),cart=std({color:0xb58a58});
      [[2.55,1.75,.5,.4,.45,0,0],[2.95,1.8,.45,.35,.4,.2,0],[2.7,1.7,.42,.3,.38,.4,.4],[3.15,1.45,.4,.35,.4,-.3,0]].forEach(([x,z,w,h,d,r,y])=>{B(g,w,h,d,cart,x,y,z).rotation.y=r});
      [[2.5,1.2],[2.85,1.15]].forEach(([x,z])=>C(g,.15,.36,std({color:0x2b2d30}),x,0,z,16,.13));
      selezionabile(g,{k:'smaltimento',sz:[1.0,.8,.9]})}
    /* portone di legno (ingresso del convento) e porta bianca a doghe: nella mappa nuova sono nelle foto dei muri (prova/stanze/forni.js) */
    if(!M.realistica){const lg=std({color:0x4a2c1c}),sc=std({color:0x3e2416}),pt=gruppo();
      /* telaio */
      B(pt,.07,.12,2.56,legno,3.44,3.45,0);[-1.24,1.24].forEach(z=>B(pt,.07,3.57,.08,legno,3.44,0,z));
      /* anta destra (vista da dentro) piena; anta sinistra con il vano della porticina */
      B(pt,.05,3.45,1.18,lg,3.44,0,.6);for(let y=.4;y<3.3;y+=.72)B(pt,.02,.58,.95,sc,3.41,y,.6);
      B(pt,.05,2.65,.45,lg,3.44,0,-.975);B(pt,.05,.47,.45,lg,3.44,2.98,-.975);B(pt,.05,.33,.11,lg,3.44,2.65,-1.145);B(pt,.05,3.45,.15,lg,3.44,0,-.075);B(pt,.05,1.45,.6,lg,3.44,2.0,-.45);
      for(let y=2.14;y<3.3;y+=.72)B(pt,.02,.58,.55,sc,3.41,y,-.43);
      /* porticina aperta verso l'interno, come nei video */
      const cer=gruppo(3.42,0,-.75,pt);cer.rotation.y=-1.25;
      B(cer,.045,1.98,.6,lg,0,0,.3);B(cer,.01,1.7,.45,sc,-.03,.14,.3);
      /* luce esterna dal vano */
      const fuori=new THREE.Mesh(new THREE.PlaneGeometry(1.6,2.2),new THREE.MeshBasicMaterial({color:0xf6eedb}));fuori.position.set(3.9,1.1,-.45);fuori.rotation.y=-Math.PI/2;pt.add(fuori);
      const luce=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.62),new THREE.MeshBasicMaterial({color:0xf3e6c4,transparent:true,opacity:.55}));luce.rotation.x=-Math.PI/2;luce.position.set(2.75,.012,-.45);pt.add(luce);
      sulMuro(pt,[3.52,2.2,0]);
      /* porta bianca a doghe sul muro lungo accanto all'arco: si dissolve con il muro, come il portone */
      const pb=std({map:TX.plaster,color:0xf5f2ea}),doga=std({color:0xd8d2c4}),pd=gruppo();B(pd,.69,2.34,.04,pb,-3.005,0,2.035);
      for(let x=-3.3;x<-2.7;x+=.115)B(pd,.008,2.3,.045,doga,x,0,2.035);
      sulMuro(pd,[-3.005,1.2,2.1])}
  }
});
