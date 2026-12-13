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
    {id:'Arco',p:[-3.3,1.2,0.05],w:2.2,h:3.5,wall:'verso il patio',lungoZ:true},
    {id:'Porta',p:[-3.005,1.1,1.92],w:0.69,h:2.34,wall:'lunga, accanto all\'arco',lungoZ:false}
  ],
  etichette:{'1':[[2.4,1.95,-1.4]],'2':[[1.47,1.85,-1.4]],'3':[[0.45,1.85,-1.45]],'4':[[-0.93,2.05,-0.9]],'5':[[-1.66,1.2,-0.75]],
    '6':[[-2.46,2.15,-1.65]],'7':[[-2.35,1.25,1.55]],'8':[[0.45,2.2,1.75]],'9':[[1.72,1.15,0.95],[0.11,1.15,0.93]]},
  scan:{
    zone:{table_dining_rect_1:'9',table_dining_rect_0:'9'},
    /* muri dello scan con altezze incoerenti: ridisegnati (pareti, testate con la volta, arco); tavoli e forni disegnati a mano */
    sostituiti:['Wall_0','Wall_1','Wall_2','Wall_3','table_other_rect_0','table_other_rect_1','table_other_rect_2','table_other_rect_3'],
    materiali:{Floor_Room:['lastre'],table_dining_rect_1:['grigio','arancio'],table_dining_rect_0:['grigio','arancio']}
  },
  viste:{insieme:[[6.5,13.5,14],[0.3,0.6,0]],alto:[[-0.01,24,0],[0,0,0]],occhio:[0.2,1.55,0.6]},
  dentro:p=>Math.abs(p.x)<3.45&&Math.abs(p.z)<2.05&&p.y<4.6,
  ombra:{left:-6,right:6,top:6,bottom:-6},
  direzioneZoom:{'1':[-0.35,0,1],'2':[0,0,1],'3':[0,0,1],'4':[0.3,0,1],'5':[0.2,0,1],'6':[0.15,0,1],'8':[0.3,0,-1]},

  /* muri e volta: costruiti subito, prima dello scan */
  struttura(M){
    const {S,mk,parete,volte}=M;
    /* volta a botte: imposta a 3,3 m, chiave a 4,7 m, larga 4,2 m */
    const R=2.275,CY=2.425,W=2.1,vy=z=>CY+Math.sqrt(Math.max(0,R*R-z*z));
    parete({da:[-3.55,-2.1],a:[3.55,-2.1],h:vy(W)+.01,sp:.1});
    parete({da:[-3.55,2.1],a:[3.55,2.1],h:vy(W)+.01,sp:.1});
    /* testate: verso il patio con l'arco (il muro di 20 cm è quello del patio), verso l'esterno con il portone */
    parete({da:[-3.48,-2.1],a:[-3.48,2.1],h:u=>vy(u-W),sp:.04,fori:[{u:2.15,w:2.2,h:3.5,arco:true}]});
    parete({da:[3.52,-2.1],a:[3.52,2.1],h:u=>vy(u-W),sp:.1});
    const nz=24,nx=12,pos=[],idx=[],uv=[];
    for(let j=0;j<=nz;j++){const z=-W+2*W*j/nz,y=vy(z);for(let i=0;i<=nx;i++){const x=-3.5+7*i/nx;pos.push(x,y,z);uv.push(x,Math.asin(z/R)*R)}}
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;idx.push(a,a+1,b,a+1,b+1,b)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
    const me=new THREE.Mesh(g,mk('intonacoChiaro'));me.receiveShadow=true;S.add(me);volte.push(me);
  },

  oggetti(M){
    const {S,B,C,mk,std,TX,zone,pick,rnd}=M;
    const ferro=mk('dark'),nero=std({color:0x2b2d30,roughness:.6}),grigio=mk('grigio'),bianco=mk('white'),legno=mk('frame');
    const q=rnd(31);
    /* tavolo semplice: quattro gambe e piano */
    function tavolo(p,x0,x1,z0,z1,h,piano,gambe,s=.04){
      B(p,x1-x0,.04,z1-z0,piano,(x0+x1)/2,h-.04,(z0+z1)/2);
      [[x0+s,z0+s],[x1-s,z0+s],[x0+s,z1-s],[x1-s,z1-s]].forEach(([x,z])=>B(p,s,h-.04,s,gambe,x,0,z))}
    /* scaffale metallico: montanti e n ripiani; restituisce le quote dei ripiani */
    function scaffale(p,x0,x1,z0,z1,h,n){const lv=[];
      [[x0,z0],[x1,z0],[x0,z1],[x1,z1]].forEach(([x,z])=>B(p,.035,h,.035,grigio,x+(x<0?.02:-.02)*Math.sign(x1-x0),0,z));
      for(let i=0;i<n;i++){const y=.08+i*(h-.12)/(n-1);B(p,x1-x0,.025,z1-z0,grigio,(x0+x1)/2,y,(z0+z1)/2);lv.push(y+.025)}return lv}
    /* forno elettrico: corpo, sportello sul davanti (+z), maniglia, centralina sul fianco */
    function forno(p,x,z,w,d,h,y0,col,lato){
      const m=std({color:col,roughness:.45});B(p,w,h,d,m,x,y0,z);
      B(p,w*.86,h*.86,.03,std({color:col,roughness:.35}),x,y0+h*.07,z+d/2+.01);
      C(p,.025,.08,mk('chrome'),x+w*.32,y0+h*.55,z+d/2+.05,8).rotation.x=Math.PI/2;
      B(p,.06,.32,.2,m,x+lato*(w/2+.03),y0+h*.5,z+d*.2);
      B(p,.005,.05,.08,std({color:0x1a1a1a,emissive:0x331010}),x+lato*(w/2+.062),y0+h*.62,z+d*.2)}
    /* lastre refrattarie e rialzini (colonnine, tasselli) sotto i forni */
    const refr=std({color:0xd9cdb5,roughness:.9});
    function lastre(p,x,z,n,y0){for(let i=0;i<n;i++){const l=B(p,.03,.4,.45,refr,x+i*.05,y0,z);l.rotation.z=.12}}
    function rialzini(p,x0,x1,z,y0){for(let x=x0;x<x1;x+=.07){C(p,.022,.05+q()*.12,refr,x,y0,z+(q()-.5)*.25,8)}}

    /* 1 · forno rosso */
    {const g=zone('1');tavolo(g,1.99,2.81,-2.05,-1.04,.71,grigio,grigio,.05);
      forno(g,2.4,-1.58,.78,.84,.86,.71,0xc8251e,1);lastre(g,2.1,-1.55,4,0);lastre(g,2.45,-1.6,3,0)}
    /* 2 · forno bianco Protec */
    {const g=zone('2');B(g,.86,.03,.8,nero,1.475,.15,-1.55);tavolo(g,1.03,1.92,-1.96,-1.13,.6,nero,nero);
      forno(g,1.475,-1.55,.9,.84,.95,.6,0xf1ece0,1);rialzini(g,1.15,1.8,-1.55,.18);
      for(let i=0;i<4;i++)C(g,.1,.012,bianco,1.25+i*.02,.18+i*.013,-1.4,16)}
    /* 3 · forno blu Colorobbia (non compare nello scan: accanto al forno bianco) */
    {const g=zone('3');tavolo(g,0.02,0.88,-1.98,-1.2,.6,nero,nero);B(g,.82,.03,.74,nero,.45,.15,-1.59);
      forno(g,.45,-1.6,.86,.8,.95,.6,0x2f5aa8,-1);
      for(let i=0;i<6;i++)B(g,.6,.02,.01,std({color:0x1e3c78}),.45,.95+i*.09,-1.19);
      lastre(g,.15,-1.6,3,.18);rialzini(g,.5,.8,-1.6,.18)}
    /* 4 · cabina a spruzzo Magnolfi Bigalli con turbina, e compressore PowerX con la pistola */
    {const g=zone('4'),blu=std({color:0x2d63b5,roughness:.45});
      tavolo(g,-1.48,-0.39,-1.41,-0.48,.8,blu,blu);
      B(g,1.09,.9,.06,blu,-.935,.8,-1.38);B(g,.05,.9,.9,blu,-1.455,.8,-.945);B(g,.05,.9,.9,blu,-.415,.8,-.945);B(g,1.09,.05,.9,blu,-.935,1.65,-.945);
      B(g,.8,.6,.02,std({color:0xf4f1ea}),-.935,.95,-1.33);
      C(g,.2,.22,blu,-.935,1.7,-1.2,20);C(g,.12,.18,grigio,-.935,1.92,-1.2,16);
      const gl=std({color:0xf2c418,roughness:.4}),tk=C(g,.17,.55,gl,-.75,.2,-.2,18);tk.rotation.z=Math.PI/2;tk.position.y=.24;
      B(g,.3,.2,.22,nero,-.75,.4,-.2);C(g,.05,.04,nero,-.95,0,-.12,10);C(g,.05,.04,nero,-.55,0,-.12,10);
      B(g,.04,.16,.03,nero,-.45,1.0,-.5)}
    /* 5 · tavolino della smaltatura con la spugna */
    {const g=zone('5');tavolo(g,-1.96,-1.36,-1.07,-.43,.83,bianco,grigio);
      B(g,.16,.05,.11,std({color:0xe8c64a,roughness:.95}),-1.7,.83,-.8);C(g,.13,.1,std({color:0x6d8fa8}),-1.55,.83,-.62,18,.1)}
    /* 6 · scaffale di stampi, smalti e cristalline, con i secchi davanti */
    {const g=zone('6'),lv=scaffale(g,-3.45,-1.47,-2.05,-1.53,1.84,5);
      const gesso=std({color:0xf1ede4,roughness:.95});
      lv.slice(1).forEach((y,i)=>{for(let x=-3.32;x<-1.6;x+=.18+q()*.1){
        if(i%2===0)B(g,.14,.1+q()*.12,.3,gesso,x,y,-1.79);
        else C(g,.05,.12+q()*.06,std({color:[0x3c7fb0,0x2e8b57,0xc0392b,0xe8e2d0,0xd99a2b][(q()*5)|0],roughness:.4}),x,y,-1.75,12)}});
      [[-3.2,-1.25],[-2.85,-1.3],[-2.5,-1.22],[-2.15,-1.3],[-1.8,-1.22]].forEach(([x,z])=>{C(g,.15,.36,bianco,x,0,z,16,.13);C(g,.155,.02,grigio,x,.36,z,16)})}
    /* 7 · due tavoli di appoggio per oggetti da cuocere o da asciugare, e lo sgabello */
    {const g=zone('7'),pz=std({color:0xcbb79a,roughness:.9});
      tavolo(g,-3.34,-2.37,1.2,2.05,.84,mk('pine'),grigio);tavolo(g,-2.33,-1.36,1.2,2.05,.84,mk('pine'),grigio);
      for(let i=0;i<9;i++)C(g,.04+q()*.05,.06+q()*.14,pz,-3.2+q()*1.7,.84,1.35+q()*.55,12,.04+q()*.04);
      C(S,.17,.02,bianco,-2.35,.48,1.26,16);[[-.1,-.1],[.1,-.1],[-.1,.1],[.1,.1]].forEach(([a,b])=>C(S,.012,.48,bianco,-2.35+a,0,1.26+b,6))}
    /* 8 · scaffale dei pezzi da cuocere e già cotti */
    {const g=zone('8'),lv=scaffale(g,-1.29,2.2,1.61,2.05,1.87,5);
      lv.forEach(y=>{for(let x=-1.15;x<2.1;x+=.14+q()*.16){const r=.04+q()*.06,cot=q()<.55;
        C(g,r,.08+q()*.2,std({color:cot?0xc0683c:0xe6dccb,roughness:.8}),x,y,1.83+(q()-.5)*.15,12,r*(.6+q()*.5))}})}
    /* 9 · tavoli A e F per preparare le infornate: dallo scan (piano grigio, gambe arancioni) */

    /* angolo accanto allo scaffale B: cartoni e secchi con il materiale da smaltire */
    {const g=new THREE.Group();S.add(g);const cart=std({color:0xb58a58,roughness:.95});
      [[2.55,1.75,.5,.4,.45,0],[2.95,1.8,.45,.35,.4,.2],[2.7,1.7,.42,.3,.38,.4],[3.15,1.45,.4,.35,.4,-.3]].forEach(([x,z,w,h,d,r],i)=>{const b=B(g,w,h,d,cart,x,i===2?.4:0,z);b.rotation.y=r});
      [[2.5,1.2],[2.85,1.15]].forEach(([x,z])=>C(g,.15,.36,std({color:0x2b2d30}),x,0,z,16,.13));
      g.traverse(o=>{if(o.isMesh){o.userData={k:'smaltimento',sz:[1.0,.8,.9]};pick.push(o)}})}
    /* portone di legno (ingresso del convento) e porta bianca a doghe */
    {const lg=std({color:0x4a2c1c,roughness:.7});B(S,.06,3.6,2.6,legno,3.45,0,0);
      [-.6,.6].forEach(z=>{B(S,.05,3.45,1.15,lg,3.41,0,z);for(let y=.5;y<3.4;y+=.75)B(S,.02,.6,.95,std({color:0x3e2416}),3.385,y,z)});
      B(S,.04,1.85,.6,lg,3.38,0,-.6);
      const pb=std({map:TX.plaster,color:0xf5f2ea});B(S,.69,2.34,.04,pb,-3.005,0,2.035);
      for(let x=-3.3;x<-2.7;x+=.115)B(S,.008,2.3,.045,std({color:0xd8d2c4}),x,0,2.035)}
  }
});
