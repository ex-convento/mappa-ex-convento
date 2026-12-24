/* ===== Stanza: LABORATORIO =====
   Descrizione della stanza per il motore in index.html: geometria, oggetti, posizioni delle etichette.
   I TESTI stanno in contenuti/laboratorio.json; le specifiche in docs/stanze/laboratorio.md.
   Coordinate in metri, y verso l'alto, pavimento a y = 0. */
registraStanza({
  id:'laboratorio',
  geo:'lab.json',
  /* vani porta già tagliati nello scan */
  doors:[{id:'P1',p:[-3.52,1.1,2.5],w:1.0,h:2.21,wall:'nord'},{id:'P2',p:[3.1,1.1,2.5],w:1.25,h:2.21,wall:'nord'},{id:'P3',p:[-3.27,1.1,-2.5],w:1.21,h:2.15,wall:'sud'},{id:'P4',p:[-6,1,-0.79],w:1.14,h:1.91,wall:'ovest'}],
  /* posizione delle etichette numeriche di ogni zona (uno o più punti) */
  etichette:{'1':[[-5.8,1.8,-2.28]],'2':[[-4.85,1.25,-2.07]],'3–4':[[-0.57,1.45,-2.08]],'5':[[0.84,1.0,-2.2]],'6–7':[[2.0,1.55,-1.92]],'8':[[4.69,2.2,-0.6]],
    '9':[[4.42,1.5,1.65]],'10':[[0.8,1.25,1.9]],'11':[[-1.24,1.25,1.85]],'12':[[-4.95,1.25,1.4]],'13':[[-4.9,1.0,0.3]],
    '14':[[-2.41,1.25,-0.1],[-0.69,1.25,-0.1],[0.99,1.25,0.035],[2.7,1.25,-0.1]]},
  /* pezzi dello scan: a quale zona appartengono, quali sono sostituiti da modelli disegnati, con che materiali, copie aggiunte */
  scan:{
    zone:{table_other_rect_0:'2',table_other_rect_1:'3–4',table_dining_rect_1:'10',table_other_rect_2:'11',table_dining_rect_0:'14',table_dining_rect_2:'14',table_dining_rect_3:'14'},
    sostituiti:['table_other_rect_3','table_other_rect_4','table_other_rect_5','storage_shelf_0'],
    materiali:{table_other_rect_0:['white','pine'],table_other_rect_1:['wwood','wwood'],table_dining_rect_1:['marbleG','pine'],table_other_rect_2:['marbleG','pine']},
    copie:[{id:'table_dining_rect_3',pos:[1.71,0,-0.135],zona:'14'}]  /* il quarto tavolo da lavoro */
  },
  /* inquadrature: vista d'insieme, dall'alto, punto di vista "Dentro" */
  viste:{insieme:[[12.5,13.5,16],[0,1.2,0]],alto:[[0,30,0.01],[0,0,0]],occhio:[0.3,1.55,-0.1]},
  /* la camera è dentro la sala (le pareti non si dissolvono) */
  dentro:p=>Math.abs(p.x)<5.8&&Math.abs(p.z)<2.35&&p.y<4.4,
  /* area coperta dalle ombre del sole */
  ombra:{left:-8,right:8,top:6,bottom:-6},
  /* direzione da cui inquadrare una zona, se quella automatica non va bene */
  direzioneZoom:{'8':[-0.95,0,0.313]},
  /* i quattro tavoli dalla parte della P4, per il lungo: prima la camera finiva nel Deposito (giro 120) */
  /* con l'edificio chiuso la sala si vede solo dalla P3, attraverso il patio (motore, giro 123) */
  portali:[[[-3.95,0,-3.6],[-2.6,0,-3.6],[-2.6,2.7,-3.6],[-3.95,2.7,-3.6]]],
  visteZona:{'14':[[-5.2,3,-.4],[.2,.5,-.1]]},

  /* volta e binario dei faretti: costruiti subito, prima dello scan */
  struttura(M){
    const {S,mk,std,volte,sospesi}=M;
  /* volta a botte in tufo: arco ribassato dalle pareti di testa (imposta 3,19 m, chiave 4,77 m) */
  function vault(){
    const Rr=2.77,cy=2.0,nz=28,nx=36,pos=[],idx=[];
    const ex=z=>4.37+(z+2.5)/5*1.65;
    for(let j=0;j<=nz;j++){const z=-2.5+5*j/nz,y=cy+Math.sqrt(Rr*Rr-z*z);
      for(let i=0;i<=nx;i++){const x=-6+(ex(z)+6)*i/nx;pos.push(x,y,z)}}
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;idx.push(a,b,a+1,a+1,b,b+1)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
    const uv=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const k=(j*(nx+1)+i)*3,z=pos[k+2];uv.push(pos[k],Math.asin(Math.max(-1,Math.min(1,z/Rr)))*Rr)}
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    const me=new THREE.Mesh(g,mk('vault'));me.receiveShadow=true;S.add(me);volte.push(me);
  }
  vault();
  /* mappa nuova (giro 126): binario e faretti misurati sulla foto, in prova/stanze/laboratorio.js. Qui sotto quelli della mappa vecchia */
  if(M.realistica)M.comune={sospesi,mk,std,zone:M.zone,ripiano:M.ripiano,selectSlot:M.selectSlot,tag:M.tag,sulMuro:M.sulMuro};
  /* binario elettrificato bianco tutto intorno alla sala, sospeso con tiranti alla volta, con 5 faretti */
  else{const Y=3.65,Z=2.0,X0=-5.7,X1=4.6,rm=mk('rail');
    const bar=(x0,z0,x1,z1)=>{const len=Math.hypot(x1-x0,z1-z0),m=new THREE.Mesh(new THREE.BoxGeometry(len,.035,.045),rm);m.position.set((x0+x1)/2,Y,(z0+z1)/2);m.rotation.y=-Math.atan2(z1-z0,x1-x0);S.add(m);sospesi.push(m)};
    bar(X0,-Z,X1,-Z);bar(X0,Z,X1,Z);bar(X0,-Z,X0,Z);bar(X1,-Z,X1,Z);
    const vy=z=>2.0+Math.sqrt(2.77*2.77-z*z);
    for(let x=X0+.6;x<X1;x+=2.4)[-Z,Z].forEach(z=>{const h=vy(z)-Y,w=new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,h,4),mk('dark'));w.position.set(x,Y+h/2,z);S.add(w);sospesi.push(w)});
    const spot=(x,z,ax,az)=>{const g=new THREE.Group();g.position.set(x,Y-.02,z);S.add(g);sospesi.push(g);
      const st=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.1,8),rm);st.position.y=-.05;g.add(st);
      const bd=new THREE.Mesh(new THREE.CylinderGeometry(.055,.05,.16,16),rm);bd.position.y=-.14;bd.rotation.set(ax,0,az);g.add(bd);
      const lens=new THREE.Mesh(new THREE.CircleGeometry(.045,16),std({color:0xfff3c4,emissive:0x6a5a20}));lens.position.set(-Math.sin(az)*.08,-.14-Math.cos(ax)*Math.cos(az)*.081,Math.sin(ax)*.08);lens.rotation.set(Math.PI/2+ax,0,az);g.add(lens)};
    spot(X1,-1.0,0,-.7);spot(X1,.7,0,-.7);spot(-2.0,Z,.7,0);spot(1.5,-Z,-.7,0);spot(X0,.8,0,.7);}
  },

  /* oggetti disegnati: costruiti dopo lo scan */
  oggetti(M){
    const {S,B,C,mk,std,TX,rnd,canvasTex,zone,pick,tag,niche,ripiano,selectSlot,sulMuro}=M;
  /* fogli con disegni a china (fragole, cactus) appesi al muro */
  function sketchTex(seed){return canvasTex(256,(g,s)=>{g.fillStyle='#f7f5ef';g.fillRect(0,0,s,s);const q=rnd(seed);g.strokeStyle='#2a2522';g.lineWidth=2.2;
    for(let k=0;k<3+(q()*2|0);k++){const cx=s*(.25+q()*.5),cy=s*(.25+q()*.5),r=s*(.09+q()*.1);g.beginPath();
      for(let a=0;a<=6.3;a+=.35){const rr=r*(1+.18*Math.sin(a*5+k));const x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr*1.15;a?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();
      g.fillStyle='#2a2522';for(let d=0;d<14;d++){const a=q()*6.3,rr=q()*r*.8;g.beginPath();g.arc(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr,1.6,0,7);g.fill()}}
    g.font='12px sans-serif';g.fillText('Bozza',10,18)},1)}
  function wallDetails(){
    /* mappa nuova: le cose ai muri sono in prova/stanze/laboratorio_muri.js (giro 133) */
    if(M.realistica)return;
    /* disegni sopra la rastrelliera (parete sud) */
    const z=-2.43;
    [[1.25,1.92,.02,1],[1.2,1.55,-.03,2],[1.5,1.58,.04,3],[1.47,1.22,-.02,4],[1.18,1.2,.03,5]].forEach(([x,y,r,sd])=>{
      const m=std({map:sketchTex(sd)});m.map.repeat.set(1,1);const p=new THREE.Mesh(new THREE.PlaneGeometry(.21,.297),m);p.position.set(x,y,z);p.rotation.z=r;S.add(p)});
    /* rastrelliera a muro per nastri adesivi e strumenti da imballaggio, sopra il tavolo 3–4 verso P3 */
    const g=new THREE.Group();g.position.set(-1.35,0,-2.43);S.add(g);const bl=std({color:0x3557b8});
    const rod=(len,x,y,z,rz)=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,len,6),bl);c.position.set(x,y,z);c.rotation.z=rz;g.add(c)};
    rod(.6,-.27,1.65,.02,0);rod(.6,.27,1.65,.02,0);[1.4,1.6,1.82].forEach(y=>rod(.54,0,y,.06,Math.PI/2));
    const tape=(x,y,r,c,inner)=>{const t=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.05,24),std({color:c}));t.rotation.z=Math.PI/2;t.position.set(x,y,.06);t.castShadow=true;g.add(t);
      const h=new THREE.Mesh(new THREE.CylinderGeometry(inner,inner,.052,16),std({color:0xb08a5c}));h.rotation.z=Math.PI/2;h.position.copy(t.position);g.add(h)};
    [[-.17,1.82,.06,0x3a3a3a],[-.05,1.82,.07,0xd8c49a],[.1,1.82,.065,0xc0392b],[-.15,1.6,.07,0xd03b2f],[0,1.6,.06,0xf2f2f2],[.14,1.6,.065,0x9a6b3a],[-.1,1.4,.055,0xd8c49a],[.08,1.4,.06,0x3a3a3a]].forEach(([x,y,r,c])=>tape(x,y,r,c,r*.55));
    const sh=new THREE.Mesh(new THREE.BoxGeometry(.56,.025,.12),mk('pine'));sh.position.set(0,1.2,.06);g.add(sh);
    [[-.18,0xd03b2f],[-.08,0x2d55d6],[.02,0xe9b81e],[.15,0xd8c49a]].forEach(([x,c])=>{const b=new THREE.Mesh(new THREE.SphereGeometry(.035,14,10),std({color:c}));b.position.set(x,1.25,.06);g.add(b)});
    /* quadro elettrico ed estintore sopra il tavolo dei pennelli */
    {const q=new THREE.Group();q.position.set(-5.25,0,-2.43);S.add(q);
      const bx=(w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;q.add(o);return o};
      bx(.5,.62,.1,mk('white'),0,1.95,.05);bx(.42,.5,.02,std({color:0xb9bdc0}),0,1.97,.105);bx(.3,.08,.02,mk('dark'),0,2.05,.116);bx(.3,.08,.02,mk('dark'),0,1.9,.116);
      const ex=new THREE.Group();ex.position.set(-4.55,0,-2.36);S.add(ex);
      const body=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,.5,20),std({color:0xc62f24}));body.position.y=1.42;body.castShadow=true;ex.add(body);
      const cap=new THREE.Mesh(new THREE.SphereGeometry(.08,16,8,0,Math.PI*2,0,Math.PI/2),std({color:0xc62f24}));cap.position.y=1.67;ex.add(cap);
      const vl=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.08,10),mk('black'));vl.position.y=1.75;ex.add(vl);
      const lb=new THREE.Mesh(new THREE.PlaneGeometry(.1,.2),std({color:0xf4f2ec}));lb.position.set(0,1.42,.081);ex.add(lb);
      const st=new THREE.Mesh(new THREE.PlaneGeometry(.1,.035),std({color:0x2d55d6}));st.position.set(0,1.5,.082);ex.add(st);
      const hs=new THREE.Mesh(new THREE.CylinderGeometry(.01,.01,.35,6),mk('black'));hs.position.set(.09,1.55,.02);hs.rotation.z=.15;ex.add(hs);
      [q,ex].forEach(o=>o.traverse(m=>{if(m.isMesh){m.userData={k:o===q?'quadro':'estintore',sz:o===q?[.5,.62,.1]:[.16,.55,.16]};pick.push(m)}}));}
    /* pannello in OSB imbiancato all'angolo della porta P1, girato verso il tornio alto */
    {const tx=canvasTex(512,(g2,s2)=>{g2.fillStyle='#ebe5da';g2.fillRect(0,0,s2,s2);const q=rnd(77);
        for(let i=0;i<500;i++){const x=q()*s2,y=q()*s2,w=8+q()*26,h=3+q()*7;g2.save();g2.translate(x,y);g2.rotate((q()-.5)*.6);g2.fillStyle=q()<.5?'rgba(205,196,180,.45)':'rgba(250,248,242,.6)';g2.fillRect(-w/2,-h/2,w,h);g2.restore()}
        for(let i=0;i<700;i++){const x=q()*s2,y=s2*.74+q()*s2*.1;g2.fillStyle='rgba(120,118,112,.35)';g2.fillRect(x,y,2+q()*5,1+q()*3)}
        g2.fillStyle='#c0392b';g2.fillRect(s2*.42,s2*.3,s2*.2,s2*.13);g2.fillStyle='rgba(255,255,255,.85)';g2.fillRect(s2*.45,s2*.33,s2*.14,s2*.02);g2.beginPath();g2.arc(s2*.52,s2*.38,s2*.025,0,7);g2.fill()},1);
      const P=new THREE.Group(),L=1.0,ang=-0.56;P.position.set(-4.02,0,2.45);P.rotation.y=Math.PI+ang;S.add(P);
      const pm=[std({color:0xddd5c6}),std({color:0xddd5c6}),std({color:0xe2dbcd}),std({color:0xddd5c6}),std({map:tx}),std({map:tx})];
      const pn=new THREE.Mesh(new THREE.BoxGeometry(L,2.25,.025),pm);pn.position.set(L/2,1.125,0);pn.castShadow=pn.receiveShadow=true;P.add(pn);
    }
    /* bacheca nera accanto */
    const bd=new THREE.Mesh(new THREE.BoxGeometry(.38,.52,.02),mk('black'));bd.position.set(-2.15,1.55,-2.43);S.add(bd);
    const bdl=[bd];[[-2.23,1.62],[-2.07,1.5]].forEach(([x,y])=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(.14,.2),std({color:0xf4f1ea}));p.position.set(x,y,-2.418);S.add(p);bdl.push(p)});
    /* bacheca: selezionabile, punto di aggancio per la bacheca del gestionale */
    bdl.forEach(m=>{m.userData={k:'bacheca',sz:[.38,.52,.02]};pick.push(m)});
  }
  /* ---------- oggetti stilizzati delle zone ---------- */
  function oggetti(){
    let g,q=rnd(21);
    /* finestre: si dissolvono con il loro muro (punto del muro: x, quota, z) */
    sulMuro(niche([5.08,-0.275],Math.atan2(.313,.95),-1,1.3,1.8,2.85,.2,1.0,1.1,3.82,[0x33414c,0x101820],6,'finestraEst'),[5.12,3.8,-0.275]);
    sulMuro(niche([-5.95,-0.79],0,1,1.15,.88,2.72,.26,.85,.55,3.2,[0xd9c58a,0x5a4a1e],0,'finestraP4'),[-5.99,3.2,-0.79]);
    wallDetails();
    /* mappa nuova: oltre la P4 non c'è ancora lo Studio, solo il vuoto tra i muri. Un vano in ombra, visibile solo da dentro (giro 120) */
    if(M.realistica&&!M.ambienti?.includes('studio')){const v=new THREE.Mesh(new THREE.BoxGeometry(.6,1.96,1.2),std({color:0x2b2622,side:THREE.BackSide}));v.position.set(-6.33,.96,-.79);v.userData.senzaOmbra=true;S.add(v);sulMuro(v,[-5.99,1,-.79])}
    const VERI=!!M.realistica;
    /* 1 torretta: telaio grigio scuro, 6 cassetti trasparenti con i nomi, aperti verso la sala (non verso il tavolo) */
    if(!VERI){g=zone('1');const x=-5.8,z=-2.28;
      [[-1,-1],[-1,1],[1,-1],[1,1]].forEach(([a,b])=>B(g,.035,1.5,.035,'dark',x+a*.14,0,z+b*.18));
      B(g,.32,.03,.4,'dark',x,1.47,z);B(g,.32,.04,.4,'dark',x,.02,z);
      for(let i=0;i<6;i++){const y=.07+i*.233;B(g,.27,.21,.37,'drawer',x,y,z+.01);B(g,.15,.03,.012,'white',x-.03,y+.15,z+.2)}}
    /* 2 tavolo attrezzi: barattoli di pennelli e vaschetta */
    /* mappa nuova: tutte le cose di lavoro sono in prova/stanze/laboratorio.js (arredi), negli stessi posti (giri 130 e 131) */
    if(!VERI){g=zone('2');
    [[-5.3,-2.25],[-5.05,-2.1],[-4.75,-2.25]].forEach(([x,z],i)=>{C(g,.06,.13,i%2?'card':'clear',x,.89,z);
      for(let k=0;k<5;k++){const s=B(g,.012,.26,.012,'pine',x+(q()-.5)*.06,.92,z+(q()-.5)*.06);s.rotation.set((q()-.5)*.35,0,(q()-.5)*.35)}});
    B(g,.34,.06,.22,'white',-4.4,.89,-2.1);
    }
    /* 3–4 stampi in gesso sul tavolo e sul ripiano sotto */
    if(!VERI)g=zone('3–4');
    if(!VERI){B(g,.3,.22,.25,'plaster',-1.3,.95,-2.1);B(g,.24,.3,.24,'plaster',-0.8,.95,-2.15);C(g,.13,.16,'plaster',-0.25,.95,-2.05,24)}
    if(!VERI)B(g,2.2,.03,.6,'pine',-0.57,.18,-2.08);
    if(!VERI)[[-1.45,.32,.28],[-1.0,.28,.22],[-0.45,.34,.3],[0.1,.26,.25]].forEach(([x,w,h])=>B(g,w,h,.3,'plaster',x,.21,-2.1));
    /* 5 argilla bianca: bidone nero con coperchio verde */
    if(!VERI){g=zone('5');C(g,.24,.56,'black',.84,0,-2.2,24,.21);C(g,.26,.04,'green',.84,.56,-2.2,24)}
    /* 6 rastrelliera a doghe con stampo ottagonale, 7 tavolo in compensato con stampi grandi */
    g=zone('6–7');const cx6=1.535,cz=-1.92;
    [[-1,-1],[-1,1],[1,-1],[1,1]].forEach(([a,b])=>C(g,.018,.7,'steel',cx6+a*.36,0,cz+b*.42,10));
    [-1,1].forEach(b=>{B(g,.8,.05,.05,'pine',cx6,.68,cz+b*.43);B(g,.05,.05,.9,'pine',cx6+b*.38,.68,cz)});
    for(let i=0;i<7;i++)B(g,.06,.025,.86,'pine',cx6-.33+i*.11,.73,cz);
    if(!VERI){C(g,.2,.5,'plaster',cx6,.755,cz,8);C(g,.205,.04,'orange',cx6,.9,cz,8);
    C(g,.14,.25,'lightblue',cx6,0,cz,20,.11)}
    const cx7=2.49;
    [[-1,-1],[-1,1],[1,-1],[1,1]].forEach(([a,b])=>B(g,.06,.82,.06,'pine',cx7+a*.45,0,cz+b*.45));
    if(!VERI)B(g,1.0,.03,1.0,'marble',cx7,.82,cz);B(g,.94,.02,.94,'ply',cx7,.15,cz);
    if(!VERI){B(g,.32,.45,.3,'plaster',cx7-.2,.85,cz-.15);B(g,.33,.03,.31,'orange',cx7-.2,1.0,cz-.15);
    B(g,.3,.42,.34,'plaster',cx7+.22,.85,cz+.1);B(g,.31,.03,.35,'orange',cx7+.22,1.05,cz+.1);
    [[-.25,.3],[.12,.26],[.3,.22]].forEach(([dx,h])=>B(g,.28,h,.3,'plaster',cx7+dx,.17,cz))}
    /* 8 scaffali zincati con i contenuti per modulo */
    if(!VERI)shelves();
    /* 9 spianatrice: struttura crema in angolari, piano in multistrato, rulli d'acciaio, volantone verde */
    if(!VERI){g=zone('9');const sx=4.42,sz=1.65;
      [[-1,-1],[-1,1],[1,-1],[1,1]].forEach(([a,b])=>{B(g,.07,.8,.012,'cream',sx+a*.31,0,sz+b*.57);B(g,.012,.8,.07,'cream',sx+a*.34,0,sz+b*.54)});
      B(g,.7,.1,.012,'cream',sx,.7,sz-.6);B(g,.7,.1,.012,'cream',sx,.7,sz+.6);B(g,.012,.1,1.2,'cream',sx-.35,.7,sz);B(g,.012,.1,1.2,'cream',sx+.35,.7,sz);
      B(g,.74,.02,1.26,'cream',sx,.8,sz);B(g,.72,.035,1.24,'plyb',sx,.82,sz);
      [-1,1].forEach(a=>{B(g,.03,.32,.26,'cream',sx+a*.34,.82,sz);
        C(g,.012,.09,'steel',sx+a*.34,1.14,sz,8);C(g,.065,.02,'black',sx+a*.34,1.2,sz,20);C(g,.012,.07,'black',sx+a*.34,1.22,sz+.05,8)});
      B(g,.74,.045,.05,'wheel',sx,1.12,sz);
      [[.9,.04],[.985,.05]].forEach(([y,r])=>{const rl=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.66,20),mk('steel'));rl.rotation.z=Math.PI/2;rl.position.set(sx,y,sz);rl.castShadow=true;g.add(rl)});
      B(g,.45,.3,.35,'clear',sx,0,sz);
      const wh=new THREE.Group();wh.position.set(sx-.43,.93,sz);g.add(wh);
      const ring=new THREE.Mesh(new THREE.TorusGeometry(.38,.02,10,56),mk('wheel'));ring.rotation.y=Math.PI/2;ring.castShadow=true;wh.add(ring);
      for(let i=0;i<3;i++){const a=i*Math.PI*2/3+.3,sp=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.38,8),mk('wheel'));sp.rotation.x=a;sp.position.set(0,.19*Math.cos(a),.19*Math.sin(a));wh.add(sp)}
      const hub=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.12,14),mk('wheel'));hub.rotation.z=Math.PI/2;hub.position.x=.06;wh.add(hub);}
    /* 10 zona mista: solo il tavolo in marmo dello scan */
    /* 11 zona gesso: secchio sul tavolo e morsetti alla parete (spariscono con il muro entrando nel Deposito, giro 113) */
    if(!VERI){g=zone('11');C(g,.14,.26,'white',-1.55,.91,1.65,20,.12);
    for(let i=0;i<8;i++){const x=-1.85+i*.12;[B(g,.025,.72,.025,'steel',x,1.15,2.42),B(g,.07,.05,.06,'sponge',x,1.8,2.39),B(g,.07,.05,.06,'sponge',x,1.28,2.39)].forEach(o=>{o.userData.lati=['deposito:sud']})}}
    /* sgabello bianco con fori (come quelli del lab) */
    const stool=(p,x,z,y0=0)=>{C(p,.16,.035,'white',x,y0+.43,z,28);
      [[0,0],[.08,0],[-.08,0],[0,.08],[0,-.08],[.057,.057],[-.057,-.057]].forEach(([a,b])=>C(p,.016,.004,'dark',x+a,y0+.465,z+b,10));
      for(let i=0;i<4;i++){const a=i*Math.PI/2+.785,l=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.44,8),mk('white'));
        l.position.set(x+Math.cos(a)*.115,y0+.22,z+Math.sin(a)*.115);l.rotation.set(Math.sin(a)*.12,0,-Math.cos(a)*.12);l.castShadow=true;p.add(l)}
      const ft=new THREE.Mesh(new THREE.TorusGeometry(.125,.009,6,24),mk('white'));ft.rotation.x=Math.PI/2;ft.position.set(x,y0+.17,z);p.add(ft)};
    /* 12 tornio alto: piano in acciaio a L con l'angolo verso P1 ritagliato per il torniante (come nei vecchi torni a pedale),
       bordi rialzati sui lati paralleli ai muri di P4 (ovest) e P3 (sud), mobile blu con anta, testa del tornio sullo spigolo interno */
    if(!VERI){g=zone('12');const tx=-4.955,tz=1.395,W=tx-.5,E=tx+.5,Sz=tz-.43,N=tz+.43,cx=tx+.02,cz=tz+.02;
      const top=(x0,x1,z0,z1)=>B(g,x1-x0,.04,z1-z0,'steel',(x0+x1)/2,.74,(z0+z1)/2);
      top(W,cx,Sz,N);top(cx,E,Sz,cz);
      B(g,.025,.13,N-Sz,'steel',W+.012,.78,tz);B(g,E-W,.13,.025,'steel',tx,.78,Sz+.012);
      B(g,E-W-.06,.66,cz-Sz-.06,'blue',tx,.08,(Sz+cz)/2);
      [[W+.05,Sz+.05],[E-.05,Sz+.05],[E-.05,cz-.05],[W+.05,N-.05],[cx-.04,N-.05]].forEach(([x,z])=>B(g,.07,.74,.07,'blue',x,0,z));
      B(g,.012,.56,cz-Sz-.14,'dblue',E-.025,.13,(Sz+cz)/2);C(g,.015,.02,'steel',E-.015,.42,cz-.1,10).rotation.z=Math.PI/2;
      B(g,cx-W-.1,.1,.03,'blue',(W+cx)/2,.64,N-.04);B(g,.03,.1,N-cz-.06,'blue',cx-.03,.64,(cz+N)/2);B(g,E-cx-.06,.1,.03,'blue',(cx+E)/2,.64,cz-.03);
      C(g,.11,.03,'grey',cx-.22,.78,cz+.18,24);C(g,.055,.16,'grey',cx-.22,.81,cz+.18,16);C(g,.19,.035,'grey',cx-.22,.97,cz+.18,36);
      const lp=new THREE.Group();lp.position.set(W+.15,.78,Sz+.15);lp.rotation.y=-.8;g.add(lp);
      C(lp,.11,.06,'dark',0,0,0,28);C(lp,.03,.04,'white',0,.06,0,12);
      const a1=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.42,8),mk('white'));a1.position.set(.06,.29,0);a1.rotation.z=-.3;lp.add(a1);
      const a2=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.36,8),mk('white'));a2.position.set(.2,.57,0);a2.rotation.z=-1.2;lp.add(a2);
      const sh=new THREE.Mesh(new THREE.CylinderGeometry(.04,.1,.16,20,1,true),std({color:0xf4f2ec,side:THREE.DoubleSide}));sh.position.set(.36,.57,0);sh.rotation.z=.5;sh.castShadow=true;lp.add(sh);
      const pd=B(g,.15,.07,.28,'dark',cx-.12,0,cz+.42);pd.rotation.x=-.12;
      {const sx=(cx+E)/2+.04,sz2=(cz+N)/2+.06;
        B(g,.3,.035,.26,'pine',sx,.52,sz2);B(g,.05,.5,.05,'blue',sx+.05,.02,sz2+.04);B(g,.14,.03,.05,'blue',sx+.05,0,sz2+.04);
        const br=B(g,.04,.32,.04,'blue',sx-.08,.22,sz2-.1);br.rotation.x=.75;}}
    /* 13 tornio basso: corpo blu su gambe nere, grande vasca bianca, due vassoi laterali (ciotola dell'acqua e barattolo degli attrezzi), pedale, sgabelli */
    if(!VERI){g=zone('13');const lx=-4.9,lz=.3;
      [[-1,-1],[-1,1],[1,-1],[1,1]].forEach(([a,b])=>C(g,.035,.34,'black',lx+a*.13,0,lz+b*.2,12));
      B(g,.36,.17,.52,'blue',lx,.32,lz);
      const pan=new THREE.Mesh(new THREE.CylinderGeometry(.31,.27,.17,36,1,true),std({color:0xf4f2ec,side:THREE.DoubleSide}));pan.position.set(lx,.575,lz);pan.castShadow=true;g.add(pan);
      C(g,.27,.01,'white',lx,.49,lz,36);C(g,.17,.04,'grey',lx,.52,lz,32);
      B(g,.34,.035,.32,'white',lx,.47,lz+.44);B(g,.34,.035,.32,'white',lx,.47,lz-.44);
      const bowl=new THREE.Mesh(new THREE.CylinderGeometry(.13,.08,.11,24,1,true),std({color:0xf4f2ec,side:THREE.DoubleSide}));bowl.position.set(lx,.56,lz+.49);g.add(bowl);C(g,.08,.01,'white',lx,.505,lz+.49,20);
      C(g,.05,.12,'dblue',lx+.06,.505,lz-.48,16,.045);
      for(let k=0;k<3;k++){const t=B(g,.012,.2,.012,'pine',lx+.06+(k-1)*.015,.56,lz-.48);t.rotation.set((k-1)*.25,0,.15)}
      C(g,.05,.015,'black',lx-.1,.49,lz-.2,16);
      const pd=B(g,.14,.07,.26,'dark',lx-.28,0,lz+.22);pd.rotation.x=.1;
      stool(g,lx-.52,lz-.02);}
    /* cassa audio: sempre a terra davanti al tavolo attrezzi, all'ingresso */
    if(!VERI){const sp=new THREE.Group();sp.position.set(-4.25,0,-1.38);sp.rotation.y=.35;S.add(sp);
      B(sp,.36,.6,.32,'black',0,0,0);B(sp,.32,.5,.012,'grille',0,.05,.161);B(sp,.08,.02,.005,'steel',.02,.28,.168);B(sp,.2,.03,.08,'grille',0,.6,-.05);
      sp.traverse(o=>{if(o.isMesh){o.userData={k:'cassa',sz:[.36,.6,.32]};pick.push(o)}});}
  }
  function shelves(){
    const g=zone('8'),SCAF=['sinistro','centrale','destro'],SLOTS=[],c={x:4.687,z:-0.605},L=2.93,D=0.45,H=1.88,uw=L/3,lv=[0.08,0.5,0.92,1.34,1.84];
    g.position.set(c.x,0,c.z);g.rotation.y=Math.atan2(0.313,0.95);
    const q=rnd(42),mt=mk('metal');
    for(let u=0;u<3;u++){const z0=-L/2+u*uw;
      [[0,0],[0,1],[1,0],[1,1]].forEach(([i,j])=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.035,H,.035),mt);m.position.set(-D/2+i*D,H/2,z0+.02+j*(uw-.04));m.castShadow=true;g.add(m)});
      lv.forEach(y=>B(g,D,.025,uw-.05,mt,0,y-.0125,z0+uw/2));}
    const at=(u,f)=>-L/2+u*uw+.06+f*(uw-.12), Y=i=>lv[i]+.0125;
    const jars=(u,lvl,n,rows,caps)=>{for(let r=0;r<rows;r++)for(let i=0;i<n;i++){const z=at(u,(i+.5)/n),x=-.1+r*.15;
      const col=['#c9b9a2','#8a5a43','#d8d4c9','#b48b7a','#9eaa8c','#e6e0d2','#6e7b8c'][(i+r*3+u)%7];
      C(g,.04,.1,mk('jar',new THREE.Color(col)),x,Y(lvl),z,12);if(caps)C(g,.042,.025,mk('jar',new THREE.Color('#5d9ad8')),x,Y(lvl)+.1,z,12)}};
    const tubs=(u,lvl,n,lid)=>{for(let i=0;i<n;i++){const z=at(u,(i+.5)/n);B(g,.18,.14,.18,'white',0,Y(lvl),z);B(g,.19,.025,.19,mk('jar',new THREE.Color(lid[i%lid.length])),0,Y(lvl)+.14,z)}};
    /* modulo sinistro: barbottine, tornietti, engobbi, materiali da pittura */
    for(let i=0;i<3;i++)C(g,.13,.3,'white',0,Y(0),at(0,(i+.5)/3),20,.11);
    for(let i=0;i<3;i++){const z=at(0,(i+.5)/3);C(g,.06,.1,'black',0,Y(1),z,14,.08);C(g,.14,.025,'grey',0,Y(1)+.1,z,24)}
    jars(0,2,7,2,false);
    tubs(0,3,3,['#e24c3c','#3c8fd8','#f2c94c']);
    for(let i=0;i<6;i++)C(g,.035,.22,mk('jar',new THREE.Color(['#2a2a2a','#d9d9d9','#c0392b'][i%3])),-.05,Y(4),at(0,(i+.5)/6),10);
    /* modulo centrale: smalti a pennello e smalti in polvere */
    tubs(1,0,3,['#4f9a5a','#d8d2c4','#7a95c9']);tubs(1,1,4,['#4f9a5a','#c0392b','#3c8fd8','#d8d2c4']);
    jars(1,2,8,2,true);jars(1,3,6,1,true);B(g,.25,.18,.25,'card',0,Y(3),at(1,.85));
    B(g,.35,.25,.4,'black',0,Y(4),at(1,.3));
    /* modulo destro: stampi, buste di smalti in polvere, materiali per lo spazio, spugne */
    [[.2,.24],[.28,.3],[.22,.26]].forEach(([w,h],i)=>B(g,.32,h,w+.05,'plaster',0,Y(0),at(2,(i+.5)/3)));
    for(let i=0;i<3;i++){const b=B(g,.34,.3,.26,'bag',0,Y(1),at(2,(i+.5)/3));b.rotation.y=(q()-.5)*.4}
    for(let i=0;i<5;i++)C(g,.065,.13,'can',(i%2)*.12-.06,Y(2),at(2,(i+.5)/5),16);
    B(g,.16,.18,.14,'sponge',.08,Y(2),at(2,.92));
    B(g,.4,.06,.75,'dark',0,Y(3),at(2,.42));B(g,.34,.08,.6,'sponge',0,Y(3)+.06,at(2,.42));B(g,.16,.08,.14,'sponge',0,Y(3)+.14,at(2,.3));
    for(let i=0;i<3;i++)B(g,.18,.22,.14,'bag',0,Y(4),at(2,(i+.5)/3));
    /* ripiani cliccabili: contenuti raggruppati per modulo e livello */
    for(let u=0;u<3;u++){SLOTS[u]=[];for(let i=0;i<5;i++)SLOTS[u][i]=ripiano('8',SCAF[u],i)}
    [...g.children].forEach(c=>{if(c.material===mt)return;const u=Math.max(0,Math.min(2,Math.floor((c.position.z+L/2)/uw)));
      let i=0;lv.forEach((y,k)=>{if(c.position.y>=y)i=k});SLOTS[u][i].meshes.push(c)});
    const hm=new THREE.MeshBasicMaterial({visible:false});g.updateMatrixWorld(true);
    for(let u=0;u<3;u++)for(let i=0;i<5;i++){const h=i<4?lv[i+1]-lv[i]:.35,zc=-L/2+u*uw+uw/2;
      const hb=new THREE.Mesh(new THREE.BoxGeometry(D+.04,h-.03,uw-.06),hm);hb.position.set(0,lv[i]+h/2,zc);hb.userData.slot=SLOTS[u][i];g.add(hb);
      const p=g.localToWorld(new THREE.Vector3(-D/2-.02,lv[i]+Math.min(h,.4)*.6,zc));const sl=SLOTS[u][i];tag(sl.title,[p.x,p.y,p.z],'s',()=>selectSlot(sl),'8')}
  }
    oggetti();
  }
});
