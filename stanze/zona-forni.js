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

    if(M.realistica){
      /* forni rifatti sul video di Francesco (19 dicembre 2026, solo nella mappa nuova): sportello più grande del corpo, centralina
         sul fianco con il display, i dettagli di ciascuno (chiusura e colature del rosso, feritoie e targhetta del Protec, griglie e
         colonna di comando nera del Colorobbia), tavoli con il ripiano pieno di refrattari */
      /* giro 71: materiali e primitive degli attrezzi del patio (M.A, prova/attrezzi.js): spigoli smussati, polvere ai piedi, luce del
         cielo cotta, vernici con usura, buccia d'arancia e polvere sulle facce in alto; l'acciaio è metallo, i refrattari sono porosi */
      const A=M.A,B=A?A.B:M.B,C=A?A.C:M.C,
        std=o=>A?A.std(o.color,{roughness:.6,...o}):M.std(o),
        vern=(c,o)=>A?A.vernice(c,o):M.std({color:c,roughness:o?.ruvido,metalness:o?.metallo}),
        grigio=vern(0x8e9193,{ruvido:.45,metallo:.55,buccia:.4}),nero=vern(0x2a2c2f,{ruvido:.6}),bianco=vern(0xf1eee6,{ruvido:.4,buccia:.3});
      const scuro=vern(0x161718,{ruvido:.5,buccia:.6}),acciaio=vern(0xa9adb0,{metallo:.9,ruvido:.38,buccia:0,polvere:.5}),
        fibra=vern(0xe9e2d3,{ruvido:.97,buccia:4,usura:.5}),giallo=vern(0xd2b062,{ruvido:.95,buccia:4}),cotto=vern(0xcbbea6,{ruvido:.95,buccia:4});
      /* corpo del forno (sportello verso +z, cerniere dal lato -lato), restituisce il gruppo e le misure */
      function corpo(p,{x,z,w,d,h,y0,col,lato,lucido=.45}){const m=vern(col,{ruvido:lucido}),g=gruppo(x,y0,z,p);
        B(g,w,h,d,m,0,0,0);
        /* sportello: 2 cm più largo, spesso 5, con il bordo di fibra ceramica che si vede dal lato delle cerniere */
        B(g,w+.02,h*.94,.05,m,0,h*.03,d/2+.025);B(g,.012,h*.9,.05,fibra,-lato*(w/2+.006),h*.05,d/2+.01);
        [.2,.75].forEach(k=>C(g,.016,.1,acciaio,-lato*(w/2+.02),h*k,d/2+.03,10));
        return {g,m}}
      /* centralina: scatola sul fianco con il display e un pulsante */
      function centralina(g,{x,y,z,w=.07,h=.5,d=.2,mat,tasto}){B(g,w,h,d,mat,x,y,z);const s=Math.sign(x);
        B(g,.006,.07,.1,scuro,x+s*(w/2+.003),y+h*.72,z);B(g,.004,.035,.075,std({color:0x2a1210,emissive:0xff3a20,emissiveIntensity:.35}),x+s*(w/2+.007),y+h*.735,z);
        C(g,.014,.012,std({color:tasto,roughness:.4}),x+s*(w/2+.006),y+h*.4,z,12).rotation.z=Math.PI/2}
      /* ripiano sotto il tavolo: lastre appoggiate, colonnine e tasselli refrattari */
      function refrattari(p,x0,x1,z,y,mat,n=10){for(let i=0;i<n;i++){const x=x0+(x1-x0)*q(),hh=.05+q()*.16;
          (q()<.5?C(p,.022+q()*.012,hh,mat,x,y,z+(q()-.5)*.35,8):B(p,.05,hh,.05+q()*.06,mat,x,y,z+(q()-.5)*.35))}}
      function lastreR(p,x,z,n,y0){for(let i=0;i<n;i++)B(p,.025,.42,.44,cotto,x+i*.035,y0,z).rotation.z=.14}

      /* 1 · forno rosso: chiusura a vite al centro in alto, colature bianche di smalto che scendono, centralina rossa a destra */
      {const g=zone('1');tavolo(g,1.99,2.81,-2.05,-1.04,.71,grigio,grigio,.05);B(g,.78,.025,.95,grigio,2.4,.16,-1.55);
        const {g:f,m}=corpo(g,{x:2.4,z:-1.58,w:.78,d:.84,h:.86,y0:.71,col:0xd42a20,lato:1,lucido:.48});
        C(f,.045,.03,acciaio,0,.7,.47,16).rotation.x=Math.PI/2;C(f,.018,.07,scuro,0,.7,.51,10).rotation.x=Math.PI/2;
        const colata=std({color:0xe9c9bf,roughness:.22});for(let i=0;i<6;i++){const l=.2+q()*.4,x=(q()-.5)*.09;for(let k=0;k<4;k++){const lk=l*(1-k*.22);B(f,.007-k*.0012,lk/4,.004,colata,x+(q()-.5)*.006,.66-lk/4*(k+1)-l*k*.03,.473)}}
        B(f,.08,.08,.02,scuro,.39,.38,.45);C(f,.03,.05,scuro,.41,.38,.47,10).rotation.x=Math.PI/2;
        centralina(f,{x:.43,y:.25,z:.25,mat:m,tasto:0x2fb04a});
        lastreR(g,2.1,-1.55,4,.185);lastreR(g,2.5,-1.6,3,.185)}
      /* 2 · forno bianco Protec: due file di feritoie a trattini, targhetta in alto a sinistra, pomello nero, centralina grigia */
      {const g=zone('2');B(g,.86,.025,.8,nero,1.475,.15,-1.55);tavolo(g,1.03,1.92,-1.96,-1.13,.6,nero);
        const {g:f}=corpo(g,{x:1.475,z:-1.55,w:.9,d:.84,h:.95,y0:.6,col:0xeee8d8,lato:1,lucido:.55});
        [.86,.1].forEach(k=>{for(let i=0;i<7;i++)B(f,.075,.008,.004,scuro,-.33+i*.11,.95*k,.472)});
        B(f,.14,.045,.004,acciaio,-.25,.78,.473);B(f,.1,.012,.002,scuro,-.25,.795,.476);
        C(f,.035,.06,scuro,.4,.5,.48,12).rotation.x=Math.PI/2;
        centralina(f,{x:.49,y:.35,z:.2,w:.08,h:.42,mat:vern(0xb8b8b4,{ruvido:.5}),tasto:0x222222});
        /* sopra, due lastre refrattarie; sotto, colonnine, piatti, la scatola "fragile" e i guanti */
        B(g,.7,.02,.5,cotto,1.475,1.555,-1.6).rotation.z=.04;B(g,.6,.02,.45,cotto,1.43,1.58,-1.55).rotation.y=.1;
        refrattari(g,1.1,1.6,-1.55,.175,fibra,12);
        for(let i=0;i<4;i++)C(g,.11,.012,bianco,1.2,.175+i*.013,-1.38,18);
        B(g,.22,.16,.18,std({color:0xe9dfd0}),1.75,.175,-1.45);B(g,.221,.03,.181,std({color:0xc8302c}),1.75,.27,-1.45);
        B(g,.16,.05,.24,std({color:0xcdbb98,roughness:1}),1.78,.335,-1.7).rotation.y=.4}
      /* 3 · forno blu Colorobbia: due colonne di feritoie, stemma al centro, colonna di comando nera sul fianco sinistro */
      {const g=zone('3');tavolo(g,0.02,0.88,-1.98,-1.2,.6,nero);B(g,.82,.025,.74,nero,.45,.15,-1.59);
        const {g:f}=corpo(g,{x:.45,z:-1.6,w:.86,d:.8,h:.95,y0:.6,col:0x1f63c8,lato:-1,lucido:.42});
        [-.3,.3].forEach(cx=>{for(let i=0;i<16;i++)B(f,.13,.009,.004,std({color:0x0d2550,roughness:.7}),cx,.1+i*.048,.452)});
        B(f,.14,.04,.004,acciaio,0,.48,.453);['#e53','#f90','#ec3','#4a4','#36c','#839'].forEach((c,i)=>B(f,.018,.01,.002,std({color:c}),-.045+i*.018,.47,.456));
        /* colonna di comando nera, alta e stretta, con display e interruttore rosso */
        B(f,.13,.75,.24,scuro,-.53,.12,.12);B(f,.004,.06,.1,std({color:0x2a2a2a}),-.531,.7,.12);
        B(f,.003,.04,.08,std({color:0x10200e,emissive:0x40ff60,emissiveIntensity:.25}),-.535,.71,.12);
        B(f,.006,.035,.035,std({color:0xc8201a}),-.533,.45,.12);
        refrattari(g,.1,.8,-1.6,.175,giallo,16);B(g,.03,.4,.45,cotto,.12,.175,-1.62).rotation.z=.15}
    }else{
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
    /* 4 · cabina a spruzzo Magnolfi Bigalli con turbina, compressore PowerX con la pistola, quadro delle prese (giro 72, dal video).
       Mappa nuova: materiali degli attrezzi del patio; compressore e pistola fatti a mano (giri 73–74) */
    if(M.realistica&&M.A){const A=M.A,B=A.B,C=A.C,V=A.vernice,g=zone('4'),
        blu=V(0x2f5fae,{ruvido:.5}),scuro=V(0x1c1d1f,{ruvido:.55}),grigioQ=V(0xbfc0bb,{ruvido:.6,buccia:.3});
      /* cabina a spruzzo (giro 76, sul modello che Francesco ha indicato: la foto serve solo per la forma). Telaio in tubo quadro blu
         da terra fino al cielo; sopra il piano la cabina d'acciaio aperta davanti, con la feritoia d'aspirazione in alto e il fondo
         rientrato col filtro; sotto il piano la tramoggia che scarica nella vasca bianca con la pompa blu; sopra il cassone d'acciaio
         col condotto tondo e il motore blu verticale */
      const X0=-1.48,X1=-.39,Z0=-1.41,Z1=-.48,XC=(X0+X1)/2,ZC=(Z0+Z1)/2,W=X1-X0,D=Z1-Z0,YP=.9,YT=1.85,TQ=.04;
      const inox=V(0xc3c6c8,{metallo:.85,ruvido:.33,buccia:0,usura:.9}),bianca=V(0xe9ecea,{ruvido:.35,buccia:0,usura:.6});
      [[X0,Z0],[X1,Z0],[X0,Z1],[X1,Z1]].forEach(([x,z])=>B(g,TQ,YT,TQ,blu,x+(x<XC?TQ/2:-TQ/2),0,z+(z<ZC?TQ/2:-TQ/2)));
      [.08,YP-TQ,YT-TQ].forEach(y=>{B(g,W,TQ,TQ,blu,XC,y,Z0+TQ/2);B(g,W,TQ,TQ,blu,XC,y,Z1-TQ/2);B(g,TQ,TQ,D,blu,X0+TQ/2,y,ZC);B(g,TQ,TQ,D,blu,X1-TQ/2,y,ZC)});
      /* piano di lamiera, cabina: fianchi, fondo, cielo, fascia blu davanti in alto con la feritoia scura sotto */
      B(g,W-.02,.015,D-.02,inox,XC,YP,ZC);
      [X0+TQ+.006,X1-TQ-.006].forEach(x=>B(g,.012,YT-YP,D-2*TQ,inox,x,YP,ZC));
      B(g,W-2*TQ,YT-YP-.25,.012,inox,XC,YP+.12,Z0+.2);B(g,W-2*TQ,.012,.2,inox,XC,YP+.12,Z0+.1);
      B(g,W-2*TQ,.25,.012,inox,XC,YT-.25,Z0+TQ);B(g,W-2*TQ,.012,D-2*TQ,inox,XC,YT-.05,ZC);
      B(g,W,.1,.03,blu,XC,YT-.14,Z1-.015);B(g,W-2*TQ,.035,.2,scuro,XC,YT-.2,Z0+.3);
      B(g,W-.3,YT-YP-.45,.008,V(0xdfe1df,{ruvido:.7,buccia:1,usura:1.4}),XC,YP+.3,Z0+.207);
      /* vaschetta di raccolta in fondo al piano, inclinata, blu */
      B(g,W-2*TQ,.1,.1,blu,XC,YP,Z0+.25).rotation.x=-.5;
      /* girello sul piano */
      C(g,.035,.11,scuro,XC,YP+.015,ZC+.08,14);C(g,.06,.025,scuro,XC,YP+.015,ZC+.08,16);C(g,.15,.018,V(0xc9cccd,{metallo:.6,ruvido:.5,buccia:0}),XC,YP+.125,ZC+.08,32);
      /* tramoggia sotto il piano (piramide rovescia), tubo di scarico, vasca bianca con la pompa */
      {const t=new THREE.Mesh(new THREE.CylinderGeometry((W-.1)*.68,.07,.32,4,1,true),inox);t.rotation.y=Math.PI/4;t.scale.set(1,1,D/W);t.position.set(XC,YP-.16,ZC);t.castShadow=t.receiveShadow=true;g.add(t)}
      C(g,.035,.33,scuro,XC,YP-.65,ZC,12);
      B(g,.55,.36,.42,bianca,XC+.05,0,ZC-.02);B(g,.18,.012,.16,blu,XC-.1,.36,ZC-.05);
      C(g,.045,.14,blu,XC-.1,.372,ZC-.05,16);C(g,.03,.03,scuro,XC-.1,.512,ZC-.05,12);
      /* quadretto elettrico col pulsante rosso di emergenza, sul montante davanti a destra */
      B(g,.13,.17,.09,V(0xd4d5d2,{ruvido:.5,buccia:.3}),X1-.11,.62,Z1-.02);B(g,.07,.07,.004,V(0xf2c21b,{ruvido:.5,buccia:0}),X1-.11,.69,Z1+.027);
      C(g,.022,.025,V(0xc8201a,{ruvido:.4,buccia:0}),X1-.11,.725,Z1+.04,16).rotation.x=Math.PI/2;
      /* sopra: cassone d'acciaio verso il fondo, condotto tondo sul fianco sinistro, motore blu verticale con il cavo nero */
      const ZK=Z0+.3;B(g,W-.08,.3,.56,inox,XC,YT,ZK);
      {const d=C(g,.15,.26,inox,X0-.07,0,ZK,28);d.rotation.z=Math.PI/2;d.position.y=YT+.15}
      C(g,.085,.26,blu,XC+.1,YT+.3,ZK-.05,24);C(g,.095,.03,blu,XC+.1,YT+.3,ZK-.05,24);C(g,.05,.04,blu,XC+.1,YT+.56,ZK-.05,16);
      for(let i=0;i<10;i++){const a=i/10*Math.PI*2;B(g,.006,.2,.014,blu,XC+.1+Math.cos(a)*.085,YT+.34,ZK-.05+Math.sin(a)*.085).rotation.y=-a}
      A.tubo(g,[[XC+.18,YT+.5,ZK-.05],[X1-.05,YT+.45,ZK],[X1+.03,YT+.1,ZK+.1],[X1+.02,1.2,Z0+.15],[X1-.05,.75,Z0+.1]],.006,scuro,40);
      /* tubo corrugato bianco dal cassone giù lungo il fianco destro fino alla vasca */
      {const via=new THREE.CatmullRomCurve3([[X1-.1,YT+.1,Z0+.06],[X1+.04,YT,Z0+.08],[X1+.05,1.3,Z0+.1],[X1+.04,.7,Z0+.12],[X1-.1,.42,ZC-.1]].map(a=>new THREE.Vector3(...a)));
        const o=new THREE.Mesh(new THREE.TubeGeometry(via,120,.03,12,false),bianca);
        const P=o.geometry.attributes.position,N=o.geometry.attributes.normal;for(let i=0;i<P.count;i++){const k=Math.floor(i/13)%2?1:-1;P.setXYZ(i,P.getX(i)+N.getX(i)*.004*k,P.getY(i)+N.getY(i)*.004*k,P.getZ(i)+N.getZ(i)*.004*k)}
        o.geometry.computeVertexNormals();o.castShadow=o.receiveShadow=true;g.add(o)}
      /* compressore (giro 73, fatto a mano: il modello di Sketchfab ridotto aveva le facce rovinate). Dal video: serbatoio giallo con
         l'asse verso la stanza, maniglia a U davanti, due ruote dietro e il piede davanti; sopra il gruppo motore nero con la ventola
         grigia sul fianco, la testata alettata e il pressostato con i due manometri */
      {const cx=-.15,cz=-1.0,giallo=V(0xf2c21b,{ruvido:.34,usura:.7,buccia:.15}),nero=V(0x222325,{ruvido:.5,buccia:.5}),gomma=V(0x161616,{ruvido:.9,buccia:2}),
          grigio=V(0x7d8184,{metallo:.6,ruvido:.45,buccia:0}),alu=V(0xb9bdbf,{metallo:.8,ruvido:.38,buccia:0}),R=.15,LT=.56,YC=.21,
          k=new THREE.Group();k.position.set(cx,0,cz);g.add(k);
        /* serbatoio: cilindro con i fondi bombati (profilo girato attorno all'asse, poi coricato lungo z) */
        const pr=[];for(let i=0;i<=8;i++){const a=i/8*Math.PI/2;pr.push([Math.sin(a)*R,-LT/2-Math.cos(a)*.07])}
        for(let i=0;i<=8;i++){const a=i/8*Math.PI/2;pr.push([Math.cos(a)*R,LT/2+Math.sin(a)*.07])}
        const tk=A.tornito(k,pr,giallo,0,YC,0,40);tk.rotation.x=Math.PI/2;
        A.anello(k,R+.002,.006,giallo,[0,YC,-.16],{rot:[0,0,0]});A.anello(k,R+.002,.006,giallo,[0,YC,.16],{rot:[0,0,0]});
        /* ruote dietro, piede di gomma davanti */
        [-1,1].forEach(s=>{const w=C(k,.07,.035,gomma,s*(R+.02),0,-.22,24);w.rotation.z=Math.PI/2;w.position.y=.07;
          const m=C(k,.035,.04,grigio,s*(R+.02),0,-.22,16);m.rotation.z=Math.PI/2;m.position.y=.07});
        C(k,.012,.33,grigio,0,0,-.22,8).rotation.z=Math.PI/2;k.children.at(-1).position.y=.07;
        B(k,.14,.06,.05,gomma,0,0,.24);B(k,.18,.012,.06,grigio,0,.055,.24);
        /* maniglia a U gialla davanti */
        A.tubo(k,[[-.09,YC+.1,.12],[-.1,YC+.2,.2],[-.09,YC+.28,.24],[0,YC+.29,.25],[.09,YC+.28,.24],[.1,YC+.2,.2],[.09,YC+.1,.12]],.011,giallo,40);
        /* gruppo motore: piastra, motore nero, ventola grigia rotonda sul fianco, testata alettata, filtro */
        B(k,.2,.012,.3,grigio,0,YC+R-.01,-.05);
        B(k,.16,.15,.2,nero,-.01,YC+R,-.07);
        const vt=C(k,.08,.04,grigio,.1,0,-.07,28);vt.rotation.z=Math.PI/2;vt.position.y=YC+R+.08;
        for(let i=0;i<6;i++){const r=C(k,.012+i*.012,.004,nero,.122,0,-.07,24);r.rotation.z=Math.PI/2;r.position.y=YC+R+.08;r.scale.set(1,1,1)}
        B(k,.1,.07,.08,alu,-.02,YC+R+.15,.06);for(let i=0;i<5;i++)B(k,.12,.004,.1,alu,-.02,YC+R+.16+i*.012,.06);
        C(k,.035,.05,nero,-.02,YC+R+.22,.06,16);
        /* pressostato con due manometri e l'uscita dell'aria, sul davanti del serbatoio */
        B(k,.07,.06,.05,nero,.05,YC+R+.005,.12);
        [[-.03,.13],[.04,.16]].forEach(([dx,dz])=>{const m=C(k,.025,.015,alu,.05+dx,0,dz,20);m.rotation.x=Math.PI/2;m.position.y=YC+R+.08;
          const f=C(k,.021,.002,V(0xf4f2ea,{ruvido:.4,buccia:0}),.05+dx,0,dz+.008,20);f.rotation.x=Math.PI/2;f.position.y=YC+R+.08});
        C(k,.008,.04,alu,-.05,YC+R,.14,8)}
      /* tubo dell'aria a spirale blu: dall'uscita del compressore sale lungo il montante della cabina e arriva alla pistola sopra la cabina.
         Una vera elica avvolta attorno al percorso: passo largo dove pende, stretto dove il tubo si accumula in basso */
      {const via=new THREE.CatmullRomCurve3([[-.2,.39,-.86],[-.3,.46,-.62],[-.34,.75,-.45],[-.34,1.2,-.43],[-.35,1.7,-.44],[-.4,1.93,-.47],[-.52,1.88,-.56],[-.62,1.862,-.6]].map(a=>new THREE.Vector3(...a))),
          N=1400,giri=34,pt=[],fr=via.computeFrenetFrames(N,false);
        for(let i=0;i<=N;i++){const t=i/N,u=t<.08||t>.9?0:1,a=(t<.5?t*1.25:.625+(t-.5)*.75)*giri*Math.PI*2,r=.035*u,
            c=via.getPointAt(t),n=fr.normals[i],b=fr.binormals[i];
          pt.push(c.clone().addScaledVector(n,Math.cos(a)*r).addScaledVector(b,Math.sin(a)*r))}
        const cur=new THREE.CatmullRomCurve3(pt);const o=new THREE.Mesh(new THREE.TubeGeometry(cur,900,.0055,6,false)/* 26 tratti per giro: a 5 mm di spessore non si vede differenza (giro 111, erano 2800 per 8 lati) */,V(0x3b8fd0,{ruvido:.3,buccia:0,usura:.4}));
        o.castShadow=o.receiveShadow=true;g.add(o)}
      /* pistola a spruzzo (giro 74, fatta a mano come nel video): corpo blu, tazza bianca sopra, ugello e cappello d'aria di metallo,
         grilletto, attacco del tubo sotto l'impugnatura; in piedi sul cielo della cabina, col tubo blu attaccato */
      {const p=new THREE.Group(),bluP=V(0x2459b8,{ruvido:.35,buccia:0,usura:.6}),bianco=V(0xf4f2ec,{ruvido:.35,buccia:0,usura:.5}),
          met=V(0xb3b7ba,{metallo:.85,ruvido:.3,buccia:0}),nr=V(0x1d1e20,{ruvido:.5,buccia:0});
        p.position.set(-.62,1.85,-.6);p.rotation.y=.9;g.add(p);
        C(p,.009,.022,met,0,0,0,12);                                   /* attacco rapido del tubo */
        B(p,.026,.105,.034,bluP,0,.02,0).rotation.z=-.12;              /* impugnatura */
        B(p,.15,.042,.036,bluP,.035,.118,0);                          /* corpo */
        const u=C(p,.016,.03,met,.125,0,0,16);u.rotation.z=-Math.PI/2;u.position.y=.139;    /* ugello */
        const k=C(p,.022,.014,met,.146,0,0,18);k.rotation.z=-Math.PI/2;k.position.y=.139;   /* cappello d'aria */
        [-1,1].forEach(s=>B(p,.008,.014,.008,met,.152,.139+s*.024-.007,0));                 /* cornetti */
        [.0,.018].forEach((dy,n)=>{const r=C(p,.007,.03,met,-.05,0,0,10);r.rotation.z=Math.PI/2;r.position.y=.12+dy;
          C(p,.011,.012,nr,-.07,0,0,12).rotation.z=Math.PI/2;p.children.at(-1).position.y=.12+dy}); /* regolazioni dietro */
        A.tubo(p,[[.06,.12,0],[.085,.08,0],[.078,.04,0],[.06,.03,0]],.006,met,16);           /* grilletto */
        C(p,.008,.02,met,.06,.16,0,10);                               /* raccordo della tazza */
        A.tornito(p,[[0,0],[.03,0],[.044,.025],[.046,.085],[.04,.09],[.042,.098],[0,.1]],bianco,.06,.18,0,24)} /* tazza col coperchio */
      /* quadro delle prese sul muro, tra il forno blu e la cabina: scatola grigia, presa industriale blu e presa rossa, spine bianche */
      const qx=-.27,qy=1.05,qz=-2.05;B(g,.3,.42,.11,grigioQ,qx,qy,qz+.055);B(g,.26,.08,.005,V(0x8c8f92,{ruvido:.4}),qx,qy+.3,qz+.113);
      [[-.06,0x2f6fd8],[.07,0xc83226]].forEach(([dx,c])=>{const pr=C(g,.045,.06,V(c,{ruvido:.4,buccia:0}),qx+dx,qy+.12,qz+.11,20);pr.rotation.x=Math.PI/2;
        C(g,.03,.05,V(0xf2efe8,{ruvido:.5,buccia:0}),qx+dx,qy+.04,qz+.13,14).rotation.x=Math.PI/2});
      A.tubo(g,[[qx-.06,qy+.03,qz+.15],[qx-.08,qy-.2,qz+.16],[qx-.1,.5,qz+.2],[qx-.05,.02,qz+.35],[-.1,.01,-1.1],[-.1,.36,-.9]],.006,V(0xe8e6e0,{ruvido:.5,buccia:0}),40)}
    else{const g=zone('4'),blu=std({color:0x2d63b5});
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
    /* 5 · tavolino della smaltatura e 6 · scaffali degli smalti con i secchi e i sacchi neri (giro 73, dal video).
       Mappa nuova: attrezzi del patio. Secchi, vaschette e barattoli sono copie (una chiamata di disegno per tipo), ciascuna col suo colore */
    if(M.realistica&&M.A){const A=M.A,B=A.B,C=A.C,V=A.vernice,T=A.TSL;
      /* 5 · tavolino pieghevole: piano laminato giallino, vassoio giallo con lo smalto colato, brocca bianca, pennello rosso */
      {const g=zone('5'),gamba=V(0x6f7376,{metallo:.6,ruvido:.45,buccia:0});B(g,.56,.025,.6,V(0xeee2a8,{ruvido:.4,buccia:.2}),-1.81,.8,-.7);
        [[-2.04,-.97],[-1.58,-.97],[-2.04,-.43],[-1.58,-.43]].forEach(([x,z])=>B(g,.025,.8,.025,gamba,x,0,z));
        [-.95,-.45].forEach(z=>B(g,.48,.02,.02,gamba,-1.81,.15,z));
        B(g,.36,.035,.3,V(0xf0c23c,{ruvido:.35,buccia:0}),-1.86,.825,-.76);B(g,.32,.012,.26,V(0xe6a43a,{ruvido:.25,buccia:.5,usura:1.6}),-1.86,.86,-.76);
        A.tornito(g,[[0,0],[.06,0],[.065,.05],[.058,.15],[.068,.17],[0,.168]],V(0xf6f4ee,{ruvido:.3,buccia:0}),-1.64,.825,-.52,24);
        A.anello(g,.04,.008,V(0xf6f4ee,{ruvido:.3,buccia:0}),[-1.64,.92,-.58],{rot:[0,Math.PI/2,0],arco:Math.PI,seg:[6,12]}).rotation.z=Math.PI/2;
        B(g,.03,.012,.18,V(0xc8241e,{ruvido:.4,buccia:0}),-1.98,.86,-.55).rotation.y=.5}
      /* 6 · scaffali */
      const g=zone('6');
      /* scaffale di angolari zincati forati: montanti a L (le asole sono righe scure nel materiale), ripiani di lamiera con il bordo piegato */
      const ang=V(0x9ea2a3,{metallo:.65,ruvido:.42,buccia:0,usura:.8});
      {const p=T.positionWorld,asola=T.step(.62,T.fract(p.y.mul(28))).mul(T.step(.35,T.fract(p.x.add(p.z).mul(60))));
        ang.colorNode=T.vec4(ang.colorNode.rgb.mul(T.float(1).sub(asola.mul(.45))),1)}
      const lam=V(0xa3a6a6,{metallo:.55,ruvido:.5,buccia:0,usura:1.1});
      /* p: gruppo; piano: il materiale del ripiano (lamiera, o pannello di truciolato sopra la lamiera) */
      function scaffaleZ(x0,x1,z0,z1,h,n,p=g,piano=lam){const lv=[];
        [[x0,z0,1,1],[x1,z0,-1,1],[x0,z1,1,-1],[x1,z1,-1,-1]].forEach(([x,z,sx,sz])=>{B(p,.035,h,.003,ang,x+sx*.0175,0,z+sz*.0015);B(p,.003,h,.035,ang,x+sx*.0015,0,z+sz*.0175)});
        for(let i=0;i<n;i++){const y=.06+i*(h-.1)/(n-1);B(p,x1-x0-.01,.012,z1-z0-.01,piano,(x0+x1)/2,y,(z0+z1)/2);
          [z0+.012,z1-.012].forEach(z=>B(p,x1-x0-.01,.03,.004,lam,(x0+x1)/2,y-.018,z));lv.push(y+.012)}return lv}
      /* tre forme (al vero; le copie si scalano di poco): secchio col coperchio, vaschetta, barattolo */
      const lat=pr=>{const l=new THREE.LatheGeometry(pr.map(([r,h])=>new THREE.Vector2(r,h)),28);return l},
        FORME={secchio:{geo:lat([[0,0],[.128,0],[.132,.005],[.155,.245],[.162,.25],[.166,.262],[.163,.268],[.158,.272],[.15,.285],[0,.29]]),r:.15,h:.29},
          vasca:{geo:lat([[0,0],[.12,0],[.124,.004],[.135,.12],[.142,.125],[.143,.135],[.13,.14],[0,.142]]),r:.14,h:.142},
          vasetto:{geo:lat([[0,0],[.055,0],[.058,.1],[.05,.105],[.05,.125],[0,.127]]),r:.058,h:.127}};
      const plastica=V(0xffffff,{ruvido:.4,buccia:0,usura:.22,polvere:.5}),posa={secchio:[],vasca:[],vasetto:[]},etichette=[],righe=[];
      const SMALTI=[0xe8b0b0,0xf0d27a,0xb9d3a8,0xa9c3e6,0xc9b0dc,0xe8a070,0xd9d9cf],BIANCO=0xf3f1ea;
      /* etichette curve: un pezzo di cono attaccato alla parete del secchio (le etichette piatte finivano dentro la curva), carta bianca
         con la fascia rossa; per forma: [quota, altezza, raggio sotto, raggio sopra] della carta e della fascia */
      const ETI={secchio:[[.11,.06,.1455,.1512],[.152,.012,.1515,.1527]],vasca:[[.045,.05,.1283,.1331],[.078,.01,.1316,.1326]]},
        fascia=(r0,r1,h)=>{const c=new THREE.CylinderGeometry(r1+.0015,r0+.0015,h,10,1,true,-.33,.66);c.translate(0,h/2,0);return c},
        GETI={};Object.entries(ETI).forEach(([t,[[,h0,a0,a1],[,h1,b0,b1]]])=>GETI[t]=[fascia(a0,a1,h0),fascia(b0,b1+.0005,h1)]);
      const metti=(tipo,x,y,z,k,col,etichetta)=>{const f=FORME[tipo],ry=(q()-.5)*.8;posa[tipo].push([new THREE.Vector3(x,y,z),new THREE.Euler(0,(q()-.5)*.6,0),k,new THREE.Color(col)]);
        if(etichetta&&ETI[tipo]){etichette.push([tipo,0,new THREE.Vector3(x,y+ETI[tipo][0][0]*k,z),new THREE.Euler(0,ry,0),k]);
          if(q()<.8)righe.push([tipo,1,new THREE.Vector3(x,y+ETI[tipo][1][0]*k,z),new THREE.Euler(0,ry,0),k])}return f.h*k};
      [[-3.45,-2.48],[-2.44,-1.47]].forEach(([x0,x1],u)=>{const lv=scaffaleZ(x0,x1,-2.05,-1.53,1.84,6);
        lv.forEach((y,i)=>{const cima=i===5;let x=x0+.03;
          for(;;){const t=q(),tipo=cima?(t<.45?'secchio':t<.75?'vasetto':'vasca'):(t<.5?'secchio':t<.85?'vasca':'vasetto'),k=.85+q()*.2,r=FORME[tipo].r*k;
            if(x+2*r>x1-.03)break;x+=r;const z=-1.79+(q()-.5)*.08;
            const col=tipo==='vasca'||(tipo==='vasetto'&&q()<.7)?SMALTI[(q()*SMALTI.length)|0]:(q()<.12?0x9fc4a8:BIANCO);
            const hh=metti(tipo,x,y,z,k,col,tipo!=='vasetto'&&q()<.75);
            /* secchio impilato su un altro, se c'è posto sotto il ripiano di sopra */
            if(!cima&&tipo==='vasca'&&q()<.35)metti('vasca',x,y+hh,z,k*.95,SMALTI[(q()*SMALTI.length)|0],false);
            x+=r+.015+q()*.04}})});
      /* davanti agli scaffali, per terra: pile di secchi grandi (uno dei Pigini ha il coperchio arancio) */
      [[-3.22,-1.3,3],[-2.88,-1.25,2],[-2.56,-1.32,1],[-3.05,-.95,1]].forEach(([x,z,n])=>{let y=0;for(let i=0;i<n;i++)y+=metti('secchio',x+(q()-.5)*.02,y,z,1.25,BIANCO,q()<.8)});
      /* copie: una chiamata di disegno per forma, il colore per ogni copia */
      Object.entries(posa).forEach(([tipo,lista])=>{if(!lista.length)return;const im=A.copie(g,FORME[tipo].geo,plastica,lista.map(([p,r,k])=>[p,r,k]));
        lista.forEach(([,,,c],i)=>im.setColorAt(i,c));im.instanceColor.needsUpdate=true});
      const carta=V(0xfbfaf5,{ruvido:.8,buccia:0,usura:.4}),rosso=V(0xd8262a,{ruvido:.6,buccia:0,usura:.4});
      [[etichette,carta],[righe,rosso]].forEach(([lista,m])=>['secchio','vasca'].forEach(t=>{const l=lista.filter(e=>e[0]===t);
        if(l.length)A.copie(g,GETI[t][l[0][1]],m,l.map(([,,p,r,k])=>[p,r,k]),false)}));
      /* in cima: bottiglie e un sacchetto di plastica */
      [[-3.3,.04],[-3.22,.035],[-2.3,.04]].forEach(([x,r])=>A.tornito(g,[[0,0],[r,0],[r,.18],[r*.45,.23],[r*.4,.27],[0,.27]],V(0xe9eef0,{ruvido:.15,buccia:0,usura:.3}),x,1.79,-1.9,20));
      /* 6 · sacchi neri: due pile di dischi larghi avvolti nel nylon nero, sporchi di gesso, davanti allo scaffale di destra */
      const nylon=new THREE.MeshStandardNodeMaterial({color:0x17181a,roughness:.45});
      {const p=T.positionWorld,n=T.mx_noise_float(p.mul(5)).add(T.mx_noise_float(p.mul(17)).mul(.5)),
          gesso=T.smoothstep(.1,.9,n.add(T.mx_noise_float(p.mul(45)).mul(.35))).mul(T.smoothstep(-.3,.8,T.normalWorld.y).mul(.7).add(.3));
        nylon.colorNode=T.vec4(T.mix(T.materialColor.rgb,T.vec3(.7,.68,.64),gesso.mul(.6)),1);
        nylon.roughnessNode=T.mix(T.float(.42),T.float(.95),gesso);
        nylon.normalNode=T.bumpMap(T.mx_noise_float(p.mul(T.vec3(40,14,40))).add(T.mx_noise_float(p.mul(11)).mul(1.5)).add(T.mx_noise_float(p.mul(90)).mul(.3)),T.float(.05));A.polvere(nylon)}
      function sacco(x,y0,z,r,h,seme){const s=new THREE.SphereGeometry(1,40,24),P=s.attributes.position,v=new THREE.Vector3();
        for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);const a=Math.atan2(v.z,v.x),
            n=.05*Math.sin(7*a+seme)+.035*Math.sin(13*a+2*seme+v.y*4)+.02*Math.sin(29*a+v.y*9)+.012*Math.sin(53*a+v.y*13+seme),
            yy=Math.max(-1,Math.min(1,v.y*1.7)),rr=Math.sqrt(Math.max(0,1-yy*yy*yy*yy))*(1+n);
          P.setXYZ(i,v.x/(Math.hypot(v.x,v.z)||1)*rr*r,y0+(yy+1)/2*h+n*h*.3*(v.y>0?1:0),v.z/(Math.hypot(v.x,v.z)||1)*rr*r)}
        s.computeVertexNormals();const o=new THREE.Mesh(s,nylon);o.position.set(x,0,z);o.rotation.y=seme;o.castShadow=o.receiveShadow=true;g.add(o)}
      sacco(-2.2,0,-1.22,.3,.26,1);sacco(-2.2,.24,-1.22,.29,.25,2.3);sacco(-1.78,0,-1.28,.28,.27,3.7);sacco(-1.78,.25,-1.28,.27,.24,5.1);
      /* ---------- 7 · 8 · 9: tavoli di appoggio, scaffali dei pezzi, tavoli dell'infornata (giri 79–80, dal video di Francesco) ----------
         Giro 80: scaffali, ceramiche, cono, sacchi, cassette, scatole e sgabello sono modelli veri (Poly Haven CC0 e Sketchfab CC-BY,
         prova/texture/FONTI.md), le ceramiche in copie (copieModello: una chiamata di disegno per modello, ogni copia col suo colore).
         Restano tornite a mano solo le forme semplici smaltate (tazzine, ciotole, piatti, portacandele) e i pezzi unici del video */
      {const terraM=A.std(0xffffff,{roughness:.9}),smaltoM=A.std(0xffffff,{roughness:.22}),FIN={t:terraM,s:smaltoM};
        const PZ={tazza:lat([[0,0],[.8,0],[.85,.04],[1,1],[.9,1],[.78,.1],[0,.1]]),
          ciotola:lat([[0,0],[.5,0],[.55,.08],[.85,.45],[1,1],[.92,1],[.75,.5],[.45,.18],[0,.18]]),
          colonna:lat([[0,0],[1,0],[1,.08],[.55,.12],[.5,.88],[1,.92],[1,1],[0,1]]),
          piatto:lat([[0,0],[.7,0],[.75,.3],[1,1],[.94,1],[.7,.5],[0,.5]]),
          figura:lat([[0,0],[1,0],[.9,.15],[.45,.6],[.5,.75],[.62,.85],[.4,1],[0,1]])};
        /* modelli delle ceramiche, alti 1: larghezza a quell'altezza */
        const LARG={vaso_terracotta:1.227,fiasca:.773,ceramic_vase_01:.511,ceramic_vase_02:.706,ceramic_vase_03:.271,ceramic_vase_04:.529,jug_01:1.302,ceramic_pot:1.766};
        let ZN='7';const ZG={},posaP={},posaM={},
          pezzo=(forma,fin,x,y,z,r,h,col)=>{(posaP[ZN+'|'+forma+'|'+fin]??=[]).push([new THREE.Vector3(x,y,z),new THREE.Euler(0,q()*6.3,0),new THREE.Vector3(r,h,r),new THREE.Color(col)])},
          /* pezzo da modello: alto h, colore che moltiplica la texture; restituisce il raggio */
          pezzoM=(nome,x,y,z,h,col=0xffffff)=>{(posaM[ZN+'|'+nome]??=[]).push([new THREE.Vector3(x,y,z),new THREE.Euler(0,q()*6.3,0),h,col]);return LARG[nome]*h/2};
        const TERRA=[0xb8653a,0xc4703f,0xa95a33,0xc98454,0xb06a45],CRUDO=[0xd8c6aa,0xcdb99a,0xe2d4bd],BISC=[0xefe9de,0xe6dfd2],
          SMALTO=[0xf0d23a,0xeeeae0,0x2f5f9e,0xd85a3a,0x3c8a6a,0x232325,0xe88aa0,0x8fb6d8],
          COTTO=[0xffffff,0xf4e6dc,0xe8d2c4,0xfff0e6],   /* sul vaso di terracotta (texture già color cotto): varia appena il tono */
          a=l=>l[(q()*l.length)|0];
        const legno=A.std(0xa8622a,{roughness:.6}),grigioT=V(0x9a9c98,{metallo:.35,ruvido:.55,buccia:0,usura:.6}),
          telaio=V(0x8c8f90,{metallo:.55,ruvido:.45,buccia:0}),biancoP=V(0xf4f3ef,{ruvido:.35,buccia:0,usura:.3});
        const tav=(p,x0,x1,z0,z1,h,piano,gamba,sp=.03,lg=.045)=>{B(p,x1-x0,sp,z1-z0,piano,(x0+x1)/2,h-sp,(z0+z1)/2);
          [[x0,z0],[x1,z0],[x0,z1],[x1,z1]].forEach(([x,z])=>B(p,lg,h-sp,lg,gamba,x+(x<(x0+x1)/2?1:-1)*(lg/2+.02),0,z+(z<(z0+z1)/2?1:-1)*(lg/2+.02)));
          [z0+.04,z1-.04].forEach(z=>B(p,x1-x0-.08,.06,.02,gamba,(x0+x1)/2,h-sp-.06,z))};
        /* modello in un supporto: posizione, giro attorno alla verticale, poi uso(m) dentro il supporto */
        const pos=(nome,p,x,y,z,giro,uso)=>{const h=new THREE.Group();h.position.set(x,y,z);h.rotation.y=giro;p.add(h);A.modello(nome,uso,h);return h};
        /* sacco di carta (Poly Haven, sdraiato: alto 0,18, lungo 0,7) messo in piedi, appena appoggiato indietro */
        const sacco=(p,x,y,z,giro)=>pos('cement_bag',p,x,y,z,giro,m=>{m.rotation.x=Math.PI/2-.07;m.position.set(0,.35,-.07)});
        /* scatola di cartone (0,39 × 0,34 × 0,52) e cassetta di plastica (0,48 × 0,27 × 0,27) alle misure date */
        const scatola=(p,x,y,z,w,h,d,giro=0)=>pos('cardboard_box_01',p,x,y,z,giro,m=>m.scale.set(w/.388,h/.342,d/.517)),
          cassetta=(p,x,y,z,w,h,d,giro=0,col)=>pos('plastic_crate_03',p,x,y,z,giro,m=>{m.scale.set(w/.48,h/.266,d/.265);if(col)A.tinta(m,col)});
        /* --- 7 · tavolo col piano di lamiera grigia (sacchi d'argilla, busta azzurra, vaso crudo, spugna), tavolo di legno con le gambe
           arancioni (figurine rosa, coralli, filo nero); sotto la cassetta rossa, il bidone e i secchi; lo sgabello bianco coi buchi --- */
        {const g=ZG[7]=zone('7');ZN='7';tav(g,-3.34,-2.37,1.2,2.05,.84,grigioT,telaio,.02,.035);tav(g,-2.33,-1.36,1.2,2.05,.84,A.std(0xc08a4c,{roughness:.55}),legno);
          sacco(g,-2.95,.84,1.86,.1);sacco(g,-2.6,.84,1.88,-.18);
          {const bg=new THREE.SphereGeometry(.16,28,18),bp=bg.attributes.position,bv=new THREE.Vector3();
            for(let i=0;i<bp.count;i++){bv.fromBufferAttribute(bp,i);bv.multiplyScalar(1+.12*Math.sin(bv.x*60+bv.y*40)*Math.cos(bv.z*50)+.08*Math.sin(bv.y*90+bv.z*30));bp.setXYZ(i,bv.x,bv.y,bv.z)}
            bg.computeVertexNormals();const b=new THREE.Mesh(bg,new THREE.MeshStandardNodeMaterial({color:0x6aa8d8,roughness:.3,transparent:true,opacity:.8}));
            b.scale.set(1,.75,.85);b.position.set(-3.2,.95,1.75);b.castShadow=true;g.add(b)}
          pezzoM('ceramic_vase_02',-2.4,.84,1.62,.22,CRUDO[1]);B(g,.1,.03,.07,V(0xf3d23a,{ruvido:.9,buccia:0}),-3.15,.84,1.35);
          for(let i=0;i<9;i++)pezzo('figura','t',-2.15+q()*.35,.84,1.55+q()*.35,.03+q()*.015,.12+q()*.08,q()<.8?0xe9a3ad:0xf2f0ea);
          for(let i=0;i<5;i++){const s=new THREE.Mesh(new THREE.DodecahedronGeometry(.05,0),terraM.clone());s.material.color.set(q()<.6?0xc97b4f:0xf0ece2);
            s.position.set(-1.7+q()*.25,.88,1.4+q()*.5);s.scale.set(1,.7,1);s.rotation.set(q()*3,q()*3,0);s.castShadow=true;g.add(s)}
          A.anello(g,.09,.004,V(0x1d1d1d,{ruvido:.5,buccia:0}),[-1.62,.845,1.85],{rot:[Math.PI/2,0,0]});
          {const rosso=V(0xb32a24,{ruvido:.5,buccia:0,usura:.5});cassetta(g,-1.85,0,1.75,.5,.28,.36,Math.PI/2*0);
            for(let i=0;i<6;i++)pezzo('tazza','t',-2.0+q()*.3,.04,1.68+q()*.14,.035+q()*.015,.06+q()*.03,a(TERRA));
            C(g,.16,.42,rosso,-1.55,0,1.45,20,.14);A.tornito(g,[[0,0],[.13,0],[.15,.3],[.155,.31],[0,.31]],biancoP,-2.2,0,1.42,22)}
          C(g,.17,.42,A.std(0x9d958a,{roughness:.7}),-3.05,0,1.7,20,.15);C(g,.15,.36,biancoP,-2.7,0,1.75,20,.13);
          /* sgabello Marius (Sketchfab, CC-BY), nero nel modello: qui bianco come quello della sala */
          A.modello('sgabello_marius',m=>{A.tinta(m,0xf1f0ea,{map:null,roughness:.4});m.position.set(-2.7,0,.95);m.rotation.y=.4},g)}
        /* --- 8 · quattro scaffali (Poly Haven "worn metal rack", ricolorato: telaio zincato, ripiani di truciolato; ripiani a 0,42, 0,91,
           1,39 e 1,87 m), pieni di pezzi; sopra i pezzi grandi --- */
        {const g=ZG[8]=zone('8');ZN='8';const W4=(3.49-.045)/4,LV=[0,.423,.906,1.388,1.87];
          const nastro=[V(0xf2e23a,{ruvido:.8,buccia:0}),V(0xe6e2d6,{ruvido:.8,buccia:0}),V(0x5aa04a,{ruvido:.8,buccia:0})];
          for(let k=0;k<4;k++){const x0=-1.29+k*(W4+.015),x1=x0+W4;
            A.modello('worn_metal_rack',m=>{m.scale.set(W4/.916,1.87/1.9,.44/.6);m.position.set((x0+x1)/2,0,1.83)},g);
            LV.forEach((y,i)=>{if(i===4)return;
              if(i>0&&q()<.5)B(g,.1+q()*.1,.025,.004,a(nastro),x0+.15+q()*(W4-.35),y-.03,1.606);
              if(i===0){/* a terra: scatole e cassette */
                if(k===0)B(g,.36,.2,.34,A.std(0x7cc23a,{roughness:.7}),x0+.22,0,1.85);else scatola(g,x0+.22,0,1.85,.36,.22,.34,q()*.3);
                if(k===2)cassetta(g,x1-.25,0,1.84,.42,.24,.3,0,0x2a2b2d);else scatola(g,x1-.2,0,1.86,.3,.26,.32,.1);return}
              [[1.93,.7],[1.72,.35]].forEach(([zr,pieno])=>{let x=x0+.05;
                while(x<x1-.05){const t=q();
                  if(q()>pieno){x+=.06+q()*.08;continue}
                  if(t<.3){const h=.1+q()*.14,cotto=q()<.7,nome=cotto?'vaso_terracotta':a(['ceramic_vase_01','ceramic_vase_02','ceramic_vase_04','fiasca']),r=LARG[nome]*h/2;
                    if(x+2*r>x1-.03)break;x+=r;pezzoM(nome,x,y,zr,h,cotto?a(COTTO):q()<.5?a(CRUDO):a(BISC));x+=r+.02}
                  else if(t<.48){const n=2+(q()*4|0),s=q()<.5;
                    for(let j=0;j<n;j++){if(s){const r=.035;if(x+2*r>x1-.03)break;x+=r;pezzo('tazza','s',x,y,zr+(q()-.5)*.04,r,.08,a(SMALTO));x+=r+.008}
                      else{const r=.035;if(x+2*r>x1-.03)break;x+=r;pezzo('tazza','t',x,y,zr+(q()-.5)*.04,r,.075,a(q()<.6?TERRA:BISC));x+=r+.008}}}
                  else if(t<.6){const r=.05+q()*.05;if(x+2*r>x1-.03)break;x+=r;pezzo('ciotola',q()<.5?'s':'t',x,y,zr,r,r*.75,q()<.5?a(SMALTO):a(TERRA));x+=r+.02}
                  else if(t<.72){const h=.14+q()*.1,r=LARG.ceramic_vase_03*h/2;x+=r;pezzoM('ceramic_vase_03',x,y,zr,h,a(TERRA));x+=r+.02}
                  else if(t<.8){const r=.03;for(let j=0;j<3&&x+2*r<x1-.03;j++){x+=r;pezzo('colonna','t',x,y,zr,r,.24,a(BISC));x+=r+.02}}
                  else if(t<.86){const h=.13,nome=q()<.5?'jug_01':'ceramic_pot',r=LARG[nome]*h/2;if(x+2*r>x1-.03)break;x+=r;pezzoM(nome,x,y,zr,h);x+=r+.02}
                  else{const r=.08+q()*.04;if(x+2*r>x1-.03)break;x+=r;pezzo('piatto',q()<.6?'s':'t',x,y,zr,r,.03,q()<.6?a(SMALTO):a(BISC));x+=r+.02}}})})}
          /* sopra gli scaffali (1,87 m): vaso a onde, brocche, la scultura bianca accartocciata, la testa rosa, il vaso bianco, il cono, l'anfora */
          const Y=1.875;
          {const P=[];for(let i=0;i<=14;i++){const t=i/14;P.push([.11*(.75+.3*Math.sin(t*Math.PI)+.12*Math.sin(t*Math.PI*5)),t*.42])}P.push([.075,.42],[0,.4]);
            A.tornito(g,[[0,0],...P],A.std(0xbf7448,{roughness:.9}),-1.0,Y,1.85,32)}
          pezzoM('vaso_terracotta',-.72,Y,1.82,.2);pezzoM('jug_01',-.48,Y,1.86,.18,0xd08a5a);pezzo('tazza','s',-.33,Y,1.8,.045,.08,0x4a9a8a);
          {const s=new THREE.SphereGeometry(1,40,28),P=s.attributes.position,v=new THREE.Vector3();
            for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);const n=1+.13*Math.sin(5*v.x+3*v.y)*Math.cos(4*v.z-2*v.y)+.08*Math.sin(11*v.y+7*v.x);v.multiplyScalar(n);P.setXYZ(i,v.x*.15,(v.y+1)*.2,v.z*.13)}
            s.computeVertexNormals();const o=new THREE.Mesh(s,A.std(0xf1eee6,{roughness:.6}));o.position.set(.05,Y,1.84);o.castShadow=true;g.add(o)}
          {const tg=new THREE.Group();tg.position.set(.72,Y,1.82);g.add(tg);const pelle=A.std(0xf0b8a8,{roughness:.5}),nero=A.std(0x161616,{roughness:.4});
            C(tg,.1,.16,pelle,0,0,0,24,.11);C(tg,.105,.05,nero,0,.13,0,24);[-.045,.045].forEach(x=>{C(tg,.022,.14,nero,x,.16,0,12);C(tg,.023,.02,pelle,x,.24,0,12);
              const o=C(tg,.025,.005,biancoP,x,.06,-.1,14);o.rotation.x=Math.PI/2;const p=C(tg,.016,.006,nero,x,.06,-.104,12);p.rotation.x=Math.PI/2})}
          pezzoM('ceramic_vase_04',1.0,Y,1.86,.33);
          A.modello('coni',m=>{m.position.set(1.36,Y,1.8);m.rotation.y=.3},g);
          {const am=A.std(0xd08a66,{roughness:.85});A.tornito(g,[[0,0],[.05,0],[.06,.05],[.12,.25],[.13,.4],[.1,.52],[.045,.6],[.04,.66],[.05,.7],[0,.7]],am,1.62,Y,1.9,32);
            [-1,1].forEach(s=>A.tubo(g,[[1.62+s*.04,Y+.64,1.9],[1.62+s*.11,Y+.66,1.9],[1.62+s*.12,Y+.52,1.9],[1.62+s*.11,Y+.44,1.9]],.009,am,12))}
          A.tornito(g,[[0,0],[.06,0],[.05,.06],[.08,.12],[.1,.2],[0,.2]],A.std(0xe06a2a,{roughness:.25}),1.84,Y,1.76,24);
          A.tornito(g,[[0,0],[.09,0],[.1,.08],[0,.08]],A.std(0x3a4f7a,{roughness:.2}),1.84,Y+.2,1.76,24)}
        /* --- 9 · i due tavoli dell'infornata al posto di quelli dello scan (gambe e fascia arancioni): uno d'ardesia scura con la scatola
           col nastro nero sotto, uno di legno chiaro pieno di tazzine e vasetti di terracotta --- */
        {const g=ZG[9]=zone('9');ZN='9';const aranc=A.std(0xc8662a,{roughness:.55});
          S.children.forEach(o=>{if(['table_dining_rect_0','table_dining_rect_1'].includes(o.userData?.id))o.visible=false});
          tav(g,-.34,.56,.47,1.4,.82,A.std(0x34383b,{roughness:.55}),aranc,.035,.05);
          scatola(g,.1,0,.95,.5,.4,.4);{const nn=A.std(0x151515,{roughness:.4});B(g,.51,.004,.05,nn,.1,.4,.95);B(g,.05,.004,.41,nn,.1,.4,.95);B(g,.05,.4,.004,nn,.1,0,.748)}
          {A.tornito(g,[[0,0],[.06,0],[.04,.05],[.07,.09],[.09,.15],[.07,.22],[0,.24]],biancoP,.25,.82,.8,24);
            [-1,1].forEach(s=>{const c=C(g,.018,.08,biancoP,.25+s*.08,.97,.8,10,.004);c.rotation.z=-s*.7})}
          C(g,.07,.05,A.std(0xd8181e,{roughness:.3}),-.05,.82,.75,24);C(g,.02,.1,A.std(0xd8181e,{roughness:.3}),-.15,.82,.68,12);
          [[0,1.1,.3],[.12,1.15,-.2]].forEach(([x,z,r])=>{const t=B(g,.18,.22,.012,biancoP,x,.82,z);t.rotation.set(-.25,r,0)});
          tav(g,1.28,2.16,.54,1.39,.85,A.std(0xd9b277,{roughness:.6}),aranc,.03,.045);
          for(let i=0;i<22;i++){const t=q(),x=1.42+q()*.62,z=.66+q()*.6;if(t<.65)pezzo('tazza','t',x,.85,z,.03+q()*.015,.06+q()*.03,a(TERRA));else pezzoM('vaso_terracotta',x,.85,z,.08+q()*.06,a(COTTO))}
          pezzoM('vaso_terracotta',1.95,.85,.7,.2)}
        /* le copie: pezzi torniti (una chiamata per zona, forma e finitura) e pezzi da modello (una per zona e modello) */
        Object.entries(posaP).forEach(([k,lista])=>{const [zn,forma,fin]=k.split('|');
          const im=A.copie(ZG[zn],PZ[forma],FIN[fin],lista.map(([p,r,s])=>[p,r,s]));
          lista.forEach(([,,,c],i)=>im.setColorAt(i,c));im.instanceColor.needsUpdate=true});
        Object.entries(posaM).forEach(([k,lista])=>{const [zn,nome]=k.split('|');A.copieModello(nome,ZG[zn],lista)})}
    }
    else{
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
    if(!(M.realistica&&M.A)){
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
    {const g=gruppo(),cart=std({color:0xb58a58});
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
