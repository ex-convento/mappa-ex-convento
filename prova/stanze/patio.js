/* Patio della prova realistica: geometria dallo scan (../patio.json, con le stesse sostituzioni di stanze/patio.js della mappa),
   muri e pavimento dalle foto ritoccate di Francesco (PERCORSO.md §18, giri 28–30), oggetti da modelli Sketchfab e Poly Haven (prova/texture/FONTI.md) o disegnati con le misure prese dal video.
   Coordinate del patio: x da −2,33 (muro giallo) a 2,42 (muro della scala), z da −4,65 (muro dell'arco) a 3,37 (facciata rosa). */
export default {
  id:'patio',soloLuci:['sole','arco','patio','riflesso'],titolo:'Patio',
  nota:'Prova dello stile realistico: solo il patio. La mappa vera resta quella di sempre.',
  scan:{file:'../patio.json',muro:'ocra',pavimento:'lastre',
    togli:['Floor_Room_1','Floor_Room_2','Wall_7','Wall_9','Wall_8','Wall_0','Floor_Transition_0','Wall_6','Wall_11','Wall_3','Wall_4','Wall_10','Wall_2'],
    materiali:{Wall_7:'ocra',Wall_1:'passaggio',Wall_5:'passaggio',Floor_Room_3:'lastreOmbra'},sposta:{Floor_Room_3:-.24,Wall_1:-.24,Wall_5:-.24},
    /* il passaggio verso il Laboratorio si vede solo da dentro il patio */
    fondale:['Floor_Room_3','Wall_1','Wall_5']},
  /* all'aperto: sole alto (giro 45). Quello basso d'inverno delle foto (az -120, alt 27) lasciava tutto il pavimento all'ombra dei muri e gli oggetti senza ombra */
  /* luce (giro 50): sole caldo da −60°/52°, l'ombra taglia in diagonale muro di fondo e pavimento; esposizione più bassa e
     meno luce diffusa, così il sole non brucia la pietra chiara e le ombre restano profonde */
  luce:{sole:{az:-60,alt:52,centro:[0,0,-.6],colore:0xffd2a0,intensita:3.2},emisfero:.5,ambiente:.25,esposizione:1},
  /* spaccato: piano di ogni muro e verso dell'esterno */
  lati:[{id:'giallo',asse:'x',piano:-2.38,s:-1},{id:'est',asse:'x',piano:2.47,s:1},{id:'arco',asse:'z',piano:-4.72,s:-1,confine:true},{id:'facciata',asse:'z',piano:3.42,s:1,confine:true}],
  /* sopra i muri lo scorcio della zona forni oltre l'arco non si vede (sbucherebbe sopra il muro) */
  tetto:6.6,
  viste:{insieme:{p:[9,15,-11],t:[0,1.2,-.6],etichetta:'3D'},alto:{p:[.05,26,-.59],t:[.05,0,-.6],etichetta:"Dall'alto"},
    occhio:{p:[.2,1.55,-3.9],t:[.1,2.4,3.4],etichetta:'Dentro',interna:true}},
  costruisci
};

function costruisci(M){
if(window.GIOCO)M.S.userData.gioco={fermi:[[-1.46,.16,-1.62],[.74,.26,3.05]]};   /* gioco della gatta (gatta/riconosci.js): la vasca piena d'acqua, il vaso del cactus grande */
const {THREE,S,MAT,tinta,rilievoFoto,riflesso,std,pietra,piu,foto,fotoTassello,modello,B,C,Bm,Bp,geoPietra,gruppo,metti,anello,uvMetri,parete,fotoMuro,tornito,tubo,caso,copie,copieB,lato,fondale}=M;
/* fori misurati sulle foto ritoccate (giro 30), in coordinate del patio: [centro lungo il muro, larghezza, quota, altezza, arco?].
   Ogni foro si scrive una volta sola e serve al muro, alla sua foto e al telaio */
const ARCO=[.22,2.405,0,3.58,true];
const FIN_GIALLO=[1.536,.64,3.22,1.11],FIN_EST=[[1.481,.73,2.946,1.21],[-2.265,.73,2.946,1.21]];
/* porta a vetri in cima alla scala, sul muro est: misurata proiettando un rettangolo sui fotogrammi 238, 240 e 243 con le loro pose */
const PORTA_SCALA=[2.52,.6,2.2,1.65];
/* finestre in colonna sulla facciata rosa, sopra il passaggio: [centro x, larghezza, quota, altezza] */
const FIN_FACCIATA=[[.086,.67,4.21,.82],[-.11,1.0,6.82,2.11],[-.107,.97,10.41,2.06]];
/* fori di un muro lungo z che parte da z = z0 (o lungo x da x = x0): centro spostato all'inizio del muro */
const forati=(fori,da)=>fori.map(([c,w,y0,h,arco])=>({u:c-da,w,y0,h,arco}));
/* tinte prese dal video (prova/texture/FONTI.md); la texture neutra ha media 0,8, da qui il ritocco */
MAT.ocra=pietra('tufo',0xfacb8e);
MAT.rosa=pietra('tufo',0xf7aa94);
/* pareti del passaggio verso il Laboratorio: intonaco chiaro, non rosa (foto di Francesco, giro 133) */
MAT.passaggio=pietra('tufo',0xf3e6d2,{rilievo:.35});
/* pavimento: texture a lastre ripetibile dalla foto ritoccata di Francesco (15 dicembre 2026), una tessera = 2,4 m; vale anche per lo scan */
MAT.lastre=fotoTassello('pavimento_lastre.webp',2.4);
/* nel passaggio verso il Laboratorio (sempre in ombra) la stessa foto, più scura */
MAT.lastreOmbra=fotoTassello('pavimento_lastre.webp',2.4,{color:0x8a8072});

/* ---------- muri ridisegnati ---------- */
/* muro dell'arco verso la zona forni: arco a tutto sesto 2,41 × 3,58 m */
lato(parete({da:[-2.43,-4.76],a:[2.52,-4.76],h:6.63,sp:.2,mat:MAT.ocra,fori:forati([ARCO],-2.43)}),'arco');
/* facciata rosa del Laboratorio (fino a 13,85 m, misurati con i raggi delle foto), con il vano del passaggio verso il Laboratorio */
const FACCIATA=lato(parete({da:[-2.43,3.46],a:[2.52,3.46],h:13.85,sp:.16,mat:MAT.rosa,fori:[{u:.15+2.43,w:1.23,h:2.63},...forati(FIN_FACCIATA,-2.43)]}),'facciata');
/* sopra la porta, in fondo al passaggio, si vedeva il bianco del muro del Laboratorio, illuminato dalla sala: ora è intonaco come i fianchi (giro 170) */
if(M.mappa)lato(parete({da:[-.6,4.575],a:[.9,4.575],h:2.8,base:2.15,sp:.03,mat:MAT.passaggio}),'facciata');
/* e il soffitto, che mancava: guardando in su dal patio si vedeva la volta del Laboratorio */
if(M.mappa)lato(B(S,1.5,.25,1.1,MAT.passaggio,.15,2.45,4.04),'facciata');
FACCIATA.userData.vano='P3';   /* l'anta a vetri del Laboratorio resta finché si vede questa faccia o quella interna (giro 139) */
/* muro est (quello della scala), disegnato al posto del pezzo dello scan per avere i fori veri di finestre e porta, così vetri e porta stanno incassati */
lato(parete({da:[2.47,-4.71],a:[2.47,3.49],h:6.63,base:-.1,sp:.1,mat:MAT.ocra,fori:forati([...FIN_EST,PORTA_SCALA],-4.71)}),'est');
/* muro giallo (ovest) con due nicchie davvero incassate: lastra interna spessa 36 cm con i due vani e il foro della finestra,
   lastra esterna piena (salvo la finestra) che fa da fondo. La faccia interna resta dov'era, a x = −2,33 */
const NICCHIE=[[-.82,2.03],[-4.15,2.03]],NW=.95,NH=1.45;
const FORI_GIALLO=[FIN_GIALLO,...NICCHIE.map(([z,y0])=>[z,NW,y0,NH])];
lato(parete({da:[-2.51,-4.71],a:[-2.51,3.38],h:6.63,base:-.1,sp:.36,mat:MAT.ocra,fori:forati(FORI_GIALLO,-4.71)}),'giallo');
lato(parete({da:[-2.72,-4.71],a:[-2.72,3.38],h:6.63,base:-.1,sp:.06,mat:MAT.ocra,fori:forati([FIN_GIALLO],-4.71)}),'giallo');
/* interno delle nicchie, dalle foto di Francesco del 15 dicembre 2026 (tools/nicchia_texture.py): profonde 36 cm, spalle che si stringono verso il fondo
   (da 95 a 60 cm), soffitto che scende (da 145 a 117 cm). Atlante 1024×768: fondo, spalla sinistra, spalla destra, soffitto */
{const mn=new THREE.MeshStandardMaterial({map:foto('nicchia.webp'),roughness:1,side:THREE.DoubleSide,color:0xf2e8dc,polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:-2}),
    XF=-2.33,XB=-2.683,wb=.3,hb=1.17;
  const tile=([x,y,w2,h2])=>[[x,y],[x+w2,y],[x+w2,y+h2],[x,y+h2]].map(([a,b])=>[a/1024,1-b/768]);
  const quad=(P,t)=>{const g=new THREE.BufferGeometry(),u=tile(t);g.setAttribute('position',new THREE.Float32BufferAttribute([...P[0],...P[1],...P[2],...P[0],...P[2],...P[3]],3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute([...u[0],...u[1],...u[2],...u[0],...u[2],...u[3]],2));g.computeVertexNormals();return g};
  NICCHIE.forEach(([z,y0])=>{
    const FTL=[XF,y0+NH,z+NW/2],FTR=[XF,y0+NH,z-NW/2],FBL=[XF,y0,z+NW/2],FBR=[XF,y0,z-NW/2],BTL=[XB,y0+hb,z+wb],BTR=[XB,y0+hb,z-wb],BBL=[XB,y0,z+wb],BBR=[XB,y0,z-wb];
    [[[BTL,BTR,BBR,BBL],[0,0,400,520]],[[FTL,BTL,BBL,FBL],[400,0,200,520]],[[BTR,FTR,FBR,BBR],[600,0,200,520]],[[FTL,FTR,BTR,BTL],[0,520,400,200]]]
      .forEach(([P,t])=>lato(metti(S,quad(P,t),mn,false),'giallo'));
    lato(metti(S,quad([FBL,FBR,BBR,BBL].map(([x,y,z])=>[x,y+.004,z]),[0,520,40,40]),MAT.parapetto,false),'giallo');
    /* davanzale in pietra che sporge dal muro */
    lato(B(S,.26,.05,NW+.1,MAT.parapetto,XF-.1,y0-.05,z),'giallo')})}

/* (giro 89) tolto il tetto invisibile dei forni "solo per il sole" (giro 46): sporgeva 2,4 m davanti alla facciata e ci faceva una
   striscia d'ombra; ora fa ombra il tetto vero (giro 88) */
/* ---------- scorci oltre le porte (si vedono solo da dentro il patio) ---------- */
/* nella mappa unica (M.mappa) non servono: oltre le porte ci sono le stanze vere */
const legnoPorta=std(0x7a3e1c,{roughness:.6});
if(!M.mappa){
/* zona forni vista dall'arco: sala lunga a volta, pareti a calce, porta luminosa in fondo, scaffali a destra e il forno blu a sinistra */
{const P=new THREE.Group(),L=9,z0=-4.86,zc=z0-L/2,xc=.25,W=4;S.add(P);
  Bm(P,W,.02,L,MAT.lastre,xc,-.02,zc);[-1,1].forEach(k=>B(P,.2,2.6,L,MAT.calce,xc+k*(W/2+.1),0,zc));
  const v=metti(P,uvMetri(new THREE.CylinderGeometry(W/2+.1,W/2+.1,L,32,1,true,0,Math.PI)),MAT.calce);
  v.rotation.set(Math.PI/2,0,Math.PI/2);v.position.set(xc,2.6,zc);
  B(P,W+.6,.3,L,MAT.calce,xc,4.75,zc);
  parete({da:[xc-W/2-.2,z0-L],a:[xc+W/2+.2,z0-L],h:5,sp:.2,mat:MAT.calce,fori:[{u:W/2+.2,w:1.0,h:2.2}],padre:P});
  B(P,1.0,2.2,.02,new THREE.MeshBasicMaterial({color:0xfff3e0}),xc,0,z0-L-.25);
  [-1,1].forEach(k=>B(P,.08,2.3,.12,legnoPorta,xc+k*.56,0,z0-L+.02));
  const scur=std(0x4a3a2e,{roughness:.8}),scatole=[0xb06a40,0x8a8a80,0xd8c8a8,0x6a7a8a].map(c=>std(c));
  for(let i=0;i<3;i++){const z=z0-1.6-i*1.3;B(P,.4,1.9,1.1,scur,xc+W/2-.25,0,z);
    for(let j=0;j<5;j++)B(P,.36,.25,.25,scatole[(i+j)%4],xc+W/2-.27,.15+j*.36,z+((j%3)-1)*.3)}
  B(P,.7,1.1,.6,std(0x2f5f9a,{roughness:.5}),xc-W/2+.55,0,z0-1.6);B(P,.6,1.2,.6,std(0xe6e2da),xc-W/2+.55,0,z0-2.5);
  B(P,1.2,.75,.7,std(0x7a5a3e),xc+.2,0,z0-4.5);
  fondale(P,true)}
/* passaggio verso il Laboratorio: muro di fondo con la porta, anta a vetri aperta contro la parete sinistra */
{const P=new THREE.Group();S.add(P);
  parete({da:[-.55,4.66],a:[.85,4.66],h:2.9,sp:.1,mat:MAT.calce,fori:[{u:.7,w:.9,h:2.15}],padre:P});
  B(P,.9,2.15,.02,std(0x1c1713,{roughness:.95}),.15,0,4.74);
  B(P,1.45,.12,1.3,MAT.calce,.15,2.6,4.06);
  const a=new THREE.Group();a.position.set(.72,0,4.05);P.add(a);[-.5,.5].forEach(z=>B(a,.05,2.4,.06,legnoPorta,0,0,z));B(a,.05,.07,1.06,legnoPorta,0,2.33,0);B(a,.05,.1,1.06,legnoPorta,0,0,0);
  B(a,.01,2.2,.95,std(0x9fb6c0,{roughness:.1,transparent:true,opacity:.45}),0,.1,0);
  fondale(P)}
}

/* ---------- scala, parapetto, porte e finestre (misure di stanze/patio.js) ---------- */
const Z0=-.96,ZP=3.0,Y=2.2,N=16,t=(ZP-Z0)/N;
/* gradini: alzata in tufo e pedata in pietra lavorata a mano (M.Bp: spigoli consumati, facce non piane, sbeccature), ognuna un po' diversa */
/* muffa dei gradini (fotogramma f00190): verde-grigia sulle alzate, più fitta in basso, ai lati contro i muri e sui gradini alti
   (dal quarto in su, all'ombra); sulle pedate solo una striscia in fondo, dove l'acqua si ferma contro l'alzata dopo */
const {float,smoothstep,clamp,fract,floor}=M.TSL,P=M.posStanza,s_=P.z.sub(Z0).div(t),gr=floor(s_),hS=Y/N;
const lati=float(1).sub(smoothstep(.07,.2,P.x.sub(1.39))).max(smoothstep(-.2,-.07,P.x.sub(2.46)));
const alzata=M.muschio(pietra('tufo',0xe0d2b6,{rilievo:1.6}),
  clamp(smoothstep(1,6,gr).mul(.5).add(float(1).sub(fract(P.y.div(hS))).mul(.35)).add(lati.mul(.3)).add(.05),0,1).mul(smoothstep(.9,.5,M.TSL.normalWorldGeometry.x.abs())),{forza:.9});   /* non sul fianco: aprendo il muro la scala sembrava piena di verde (giro 174) */
const pedata=M.muschio(pietra('lastre',0xeee4d2),
  clamp(smoothstep(.78,.97,fract(s_.add(.017/t))).mul(.75).add(lati.mul(.4)).sub(.1),0,1),{forza:.75,grana:11});
for(let i=0;i<N;i++){B(S,1.08,(i+1)*Y/N-.045,t+.002,alzata,1.93,0,Z0+(i+.5)*t);
  const p=Bp(S,1.1,.045,t+.035,pedata,1.93+(caso()-.5)*.02,(i+1)*Y/N-.045,Z0+(i+.5)*t-.017,{r:.014,rugo:.003,sbecco:.014,seme:i+1});p.rotation.y=(caso()-.5)*.016}
B(S,1.08,Y,3.44-ZP,MAT.tufo,1.93,0,(ZP+3.44)/2);
const quota=z=>Math.max(0,Math.min(Y,(z-Z0)/(ZP-Z0)*Y));
parete({da:[1.42,Z0-.02],a:[1.42,3.42],h:u=>quota(Z0+u)+.8,sp:.16,mat:MAT.tufoChiaro});
/* fianco del muretto verso il patio: conci veri di tufo (geoPietra: spigoli consumati, facce non piane, sbeccature), alti 27 cm, lunghi 45–80 cm,
   a giunti sfalsati, sporgenti 4 cm dal muro; dietro una lastra di malta che si vede nei giunti. In cima i conci seguono la pendenza della scala */
{const H=.27,X=1.335,zA=Z0-.02,zB=3.42,cima=z=>quota(z)+.8,tinte=[0xf2d8ae,0xe8cca0,0xf7e1be].map(c=>pietra('tufo',c,{rilievo:1.6}));
  parete({da:[X,zA+.03],a:[X,zB],h:u=>cima(zA+.03+u),sp:.012,mat:std(0xc4b8a2,{roughness:1})});
  const v=new THREE.Vector3();let k=0;
  for(let y=0;y<cima(zB)-.03;y+=H){let z=zA,primo=true;
    while(z<zB-.01){let z1=Math.min(z+(primo&&k%2?.2+caso()*.3:.45+caso()*.35),zB);if(zB-z1<.22)z1=zB;primo=false;
      const zc=(z+z1)/2,yc=y+H/2;
      /* il concio si taglia sotto la pendenza; nei filari alti, dove la pendenza scende sotto la base del filare (z < zTaglio),
         si accorcia anche in lunghezza: prima veniva schiacciato sulla base del filare e ne restava una lastrina sopra la copertina */
      if(cima(z1)>y+.03){const g=geoPietra(.07,H-.008,z1-z-.008,{r:.012,rugo:.004,sbecco:.016,seme:200+k}),q=g.attributes.position,
          zTaglio=Z0+(y+.01-.8)/Y*(ZP-Z0);
        for(let i=0;i<q.count;i++){v.fromBufferAttribute(q,i);if(zc+v.z<zTaglio){v.z=zTaglio-zc;q.setZ(i,v.z)}
          const top=cima(zc+v.z)-.004-yc;if(v.y>top)q.setY(i,Math.max(top,-H/2+.002))}
        g.computeVertexNormals();metti(S,g,tinte[k%3]).position.set(X,yc,zc)}
      z=z1;k++}}}
/* copertina del muretto: conci di pietra lavorata in pendenza (60–80 cm, giunti di 6 mm), con le teste verticali come sulle scale vere:
   il primo parte a filo della fine del muro; in cima uno piano. Sporgono 3,5 cm per lato */
{const pz=Y/(ZP-Z0);let z=Z0-.02,k=0;
  while(z<ZP-.05){const z1=Math.min(z+.55+caso()*.2,ZP),zc=(z+z1)/2;
    Bp(S,.23,.15,z1-z-.006,MAT.parapetto,1.42+(caso()-.5)*.008,quota(zc)+.8,zc,{r:.02,rugo:.005,sbecco:.02,seme:40+k++,pendenza:pz});z=z1}
  Bp(S,.23,.15,3.44-ZP,MAT.parapetto,1.42,Y+.8,(ZP+3.44)/2,{r:.02,rugo:.005,sbecco:.02,seme:60})
  /* malta nei giunti: una fascia continua appena più stretta e più bassa dei conci */
  parete({da:[1.42,Z0+.06],a:[1.42,3.42],base:u=>quota(Z0+.06+u)+.8,h:u=>quota(Z0+.06+u)+.9,sp:.18,mat:std(0xb8ae9c,{roughness:1})})}

/* finestre dalle foto dei muri (giro 44): la foto ha già la finestra vera (telaio, vetro con i riflessi, cornice in pietra, davanzale).
   Il foro del muro è il telaio; dentro, la stessa foto su un vetro incassato 10 cm (poco lucido: con il vetro liscio il riflesso del sole faceva una macchia bianca sfocata), con le spalle del vano in pietra; la cornice
   e il davanzale tornano fuori dal muro in rilievo, sempre con la foto sopra (rilievoFoto). Misure dalle foto, in metri sul muro */
const FM={est:{file:'muro_est.webp',asse:'x',val:2.411,a0:-4.71,a1:3.4,H:6.63,s:-1},giallo:{file:'muro_giallo.webp',asse:'x',val:-2.321,a0:-4.71,a1:3.38,H:6.6,s:1},
  facciata:{file:'muro_facciata.webp',asse:'z',val:3.371,a0:-2.33,a1:2.42,H:13.85,s:-1},arco:{file:'muro_arco.webp',asse:'z',val:-4.651,a0:-2.33,a1:2.42,H:6.63,s:1}};
const spallaMat=pietra('tufo',0xe8d2aa,{rilievo:1.2});
/* scatola allineata al muro m: r [centro, larghezza, quota, altezza], da/fino distanze dalla faccia verso la stanza */
function scatolaMuro(m,[c,w,y0,h],da,fino,mat){const d=fino-da,n=m.val+m.s*(da+d/2);return m.asse==='x'?B(S,d,h,w,mat,n,y0,c):B(S,w,h,d,mat,c,y0,n)}
/* vetri che specchiano il patio (giro 46): nessuna finestra e nessuna porta a vetri del patio dà su una stanza arredata della mappa
   (danno sui piani di sopra e sul bagno, che non sono modellati), quindi tutte riflettono. Scatola del patio per correggere il riflesso */
const SPECCHIO={centro:[.05,1.6,-.6],min:[-2.33,0,-4.66],max:[2.42,14,3.37]};
function finestra(muro,[c,w,y0,h],{incasso=.1,cornice,davanzale,info}={}){const m=FM[muro],t=.025;
  {const v=lato(rilievoFoto(m,[c,w,y0,h],-incasso-.02,-incasso,.55),muro);v.material=riflesso({...SPECCHIO,map:v.material.map});
    /* nella mappa si tocca: la scheda è in contenuti/patio.json → elementi (giro 120) */
    if(info)M.selezionabile?.(v,{...v.userData,k:'window',info,sz:[w,h,.1]})}
  [[c-w/2+t/2,t,y0,h],[c+w/2-t/2,t,y0,h],[c,w,y0+h-t,t],[c,w,y0,t]].forEach(r=>lato(scatolaMuro(m,r,-incasso,.005,spallaMat),muro));
  /* cornice: [da, a lungo il muro, quota di sotto, quota di sopra], sporge 5 cm */
  if(cornice){const [u0,u1,b,tp]=cornice;
    [[(u0+c-w/2)/2,c-w/2-u0,b,tp-b],[(c+w/2+u1)/2,u1-c-w/2,b,tp-b],[c,w,y0+h,tp-y0-h],[c,w,b,y0-b]].filter(r=>r[1]>.005&&r[3]>.005)
      .forEach(r=>lato(rilievoFoto(m,r,-.02,.05),muro))}
  /* davanzale: [da, a lungo il muro, quota di sotto, quota di sopra, sporgenza] */
  if(davanzale){const [u0,u1,b,tp,sp]=davanzale;lato(rilievoFoto(m,[(u0+u1)/2,u1-u0,b,tp-b],-.02,sp),muro)}}
finestra('est',FIN_EST[0],{cornice:[.935,2.064,2.93,4.354],davanzale:[.944,2.087,2.8,2.93,.1],info:'finestraScala'});
finestra('est',FIN_EST[1],{cornice:[-2.871,-1.715,2.935,4.354],davanzale:[-2.922,-1.733,2.81,2.935,.1],info:'finestraScala'});
finestra('giallo',FIN_GIALLO,{cornice:[1.086,2.063,2.81,4.628],davanzale:[1.086,2.08,2.65,2.81,.08],info:'finestraBagno'});
[[-.262,.452,4.16,4.2],[-.643,.42,6.735,6.79],[-.64,.43,10.325,10.38]].forEach((d,i)=>finestra('facciata',FIN_FACCIATA[i],{davanzale:[...d,.06]}));
/* porta a vetri in cima alla scala (fotogrammi 238–243): vano con le spalle in pietra, telaio in legno scuro incassato 12 cm,
   due vetri (sopra grande, sotto più corto) divisi da un traverso, come nella foto */
{const m=FM.est,[c,w,y0,h]=PORTA_SCALA,t=.06,vetroP=riflesso({...SPECCHIO,colore:0x3a4248}),lg=std(0x4a2c1e,{roughness:.6});
  [[c-w/2+.0125,.025,y0,h],[c+w/2-.0125,.025,y0,h],[c,w,y0+h-.025,.025]].forEach(r=>lato(scatolaMuro(m,r,-.12,.005,spallaMat),'est'));
  [[c-w/2+t/2+.025,t,y0,h-.025],[c+w/2-t/2-.025,t,y0,h-.025],[c,w-.05,y0+h-.025-t,t],[c,w-.05,y0,.1],[c,w-.05,y0+.62,.06]].forEach(r=>lato(scatolaMuro(m,r,-.16,-.12,lg),'est'));
  [[c,w-.05-2*t,y0+.1,.52],[c,w-.05-2*t,y0+.68,h-.025-t-.68]].forEach(r=>lato(scatolaMuro(m,r,-.15,-.14,vetroP),'est'));
  scatolaMuro(m,[c,w+.04,y0-.02,.04],-.12,.03,MAT.parapetto)}
/* porta a vetri del bagno (muro giallo) e le tre formelle in terracotta */
{const XM=-2.32,z0=1.58,w=.86,h=2.22,g=lato(gruppo(),'giallo'),scuro=std(0x2c2824,{roughness:.9}),lastra=riflesso({...SPECCHIO,colore:0x2e3438});
  [-1,1].forEach(s=>B(g,.05,h+.06,.06,legnoPorta,XM+.02,0,z0+s*(w/2+.03)));B(g,.05,.08,w+.12,legnoPorta,XM+.02,h,z0);
  [[0,.1],[1.05,.09],[h-.08,.08]].forEach(([y,ht])=>B(g,.04,ht,w,legnoPorta,XM+.03,y,z0));
  [[.1,.94],[1.14,.97]].forEach(([y,ht])=>{B(g,.004,ht,w-.04,scuro,XM+.012,y,z0);B(g,.015,ht,w-.04,lastra,XM+.03,y,z0)});
  const cotto=std(0xb8643c);[1.72,1.47,1.22].forEach(y=>B(g,.02,.2,.2,cotto,XM+.01,y,z0-w/2-.35))}

/* foto dei muri e del pavimento (giro 30: foto ritoccate raddrizzate con tools/muro_da_foto_dritta.py, fori presi dalle foto) */
/* PAV: il rettangolo del pavimento, x0, x1, z0, z1; uv1 lo copre una volta, per la luce del cielo cotta con Blender (tools/cuoci_luce.py) */
const PAV=[-2.33,2.42,-4.66,3.40];
/* luce del cielo per gli oggetti: volume cotto con tools/cuoci_volume.py dalla scena esportata, un punto ogni 15 cm da 5 cm a 3,35 m di quota,
   scala 5,5 (uguale alla luce cotta del pavimento nella fetta più bassa). Va rifatto quando si spostano muri o oggetti grandi */
M.luceCielo('patio_cielo_volume.png',{origine:[-2.4,.05,-4.75],passo:.15,n:[34,23,56]});
{const g0=new THREE.PlaneGeometry(PAV[1]-PAV[0],PAV[3]-PAV[2]);g0.rotateX(-Math.PI/2);g0.translate((PAV[0]+PAV[1])/2,.004,(PAV[2]+PAV[3])/2);const g=uvMetri(g0);
  const p=g.attributes.position,uv1=[];for(let i=0;i<p.count;i++)uv1.push((p.getX(i)-PAV[0])/(PAV[1]-PAV[0]),(p.getZ(i)-PAV[2])/(PAV[3]-PAV[2]));
  g.setAttribute('uv1',new THREE.Float32BufferAttribute(uv1,2));
  /* luce del cielo cotta (pavimento_cielo.webp, lineare): scurisce solo la luce diffusa, vicino ai muri alti, sotto la scala e attorno agli oggetti;
     il sole resta dinamico. L'immagine ha in alto il lato dell'arco (v = 0), da qui flipY = false */
  const cielo=M.texture('pavimento_cielo.webp',{srgb:false});cielo.channel=1;cielo.flipY=false;
  /* giro 61–62: le pietre sono quelle ripetibili della zona forni (M.lastreMondo: stessa misura, stesso verso, nessuna giunta sotto l'arco).
     La muffa non viene più dalla foto del pavimento intero (la sua fascia centrale si ripeteva): è disegnata (M.muschio) con
     quanto = più forte negli angoli e lungo i muri, poche macchie sparse dal rumore, nulla davanti all'arco (il pavimento entra pulito nei forni) */
  const T=M.TSL,pl=T.positionLocal,W=PAV[1]-PAV[0],L=PAV[3]-PAV[2];
  const dx=T.min(pl.x.sub(PAV[0]),T.float(PAV[1]).sub(pl.x)),dz=T.min(pl.z.sub(PAV[2]),T.float(PAV[3]).sub(pl.z));
  const muro=T.float(1).sub(T.smoothstep(.1,1.1,T.min(dx,dz)));
  const angolo=T.float(1).sub(T.smoothstep(0,1.5,dx)).mul(T.float(1).sub(T.smoothstep(0,1.5,dz)));
  const macchie=T.smoothstep(.42,.75,T.mx_noise_float(T.vec3(pl.x,0,pl.z).mul(.55).add(7.3))).mul(.7);
  const arco=T.smoothstep(.9,1.8,T.length(T.vec2(pl.x.sub(.2),pl.z.sub(PAV[2]))));
  const mp=new THREE.MeshStandardNodeMaterial({aoMap:cielo,roughness:.92,aoMapIntensity:.8});
  /* la muffa scurisce e inverdisce la pietra senza coprirne la trama (giro 64: il colore pieno di M.muschio sembrava vernice) */
  const q=muro.mul(+(M.Q?.get('mm')||.9)).add(angolo.mul(.9)).add(macchie).mul(arco).sub(.15),
    n=T.mx_noise_float(pl.mul(5)).mul(.5).add(T.mx_noise_float(pl.mul(15.5)).mul(.25)),
    k=T.smoothstep(.2,.85,q.add(n)).mul(.95);
  mp.colorNode=M.lastreMondo(MAT.lastre.map).rgb.mul(T.mix(T.vec3(1),T.vec3(.5,.56,.4),k));
  const pav=metti(S,g,mp,false);pav.name='pavimento_patio'}
lato(fotoMuro({...FM.giallo,fori:FORI_GIALLO,alfa:true}),'giallo');
lato(fotoMuro({...FM.est,fori:[...FIN_EST,PORTA_SCALA]}),'est');
/* il vano del passaggio nella foto è alto 2,6 m, nel muro 2,63 (il muro resta un poco più alto, dietro la foto) */
lato(fotoMuro({...FM.facciata,fori:[[.15,1.23,0,2.6],...FIN_FACCIATA]}),'facciata');
lato(fotoMuro({...FM.arco,fori:[ARCO]}),'arco');
/* grata di fili sul muro giallo, nell'angolo dell'arco */
{const fil=std(0x3a3530,{metalness:.5,roughness:.6}),XM=-2.32;
  const g=lato(gruppo(),'giallo'),sette=f=>Array.from({length:7},(_,i)=>f(i));
  copieB(g,.01,.9,.008,fil,sette(i=>[XM+.01,.75,-4.55+i*.13]));copieB(g,.01,.008,.8,fil,sette(i=>[XM+.012,.75+i*.15,-4.16]))}

/* ---------- oggetti ---------- */
/* panca di 4 sedute rosse a guscio su trave nera, contro il parapetto. I punti del video la davano da z 0,4 a 2,6, ma tra la panca e la facciata
   ci sono bidone, contenitore e cactus (f00252, f00724): spostata 40 cm verso l'arco, e 5 cm via dal muro (i conci sporgono) */
{const ner=std(0x1a1a1a,{roughness:.45,metalness:.6}),X=.98,ZS=[1.93,1.38,.83,.28];
  /* trave quadra e due piedi a T alle estremità: la trave sta 5 cm sotto il fondo delle sedute (prima le attraversava) */
  B(S,.05,.05,2.3,ner,X+.04,.23,1.1);[.02,2.18].forEach(z=>{B(S,.05,.23,.05,ner,X+.04,0,z);B(S,.55,.035,.07,ner,X+.04,0,z)});
  /* sedute: guscio di plastica rossa (modello Sketchfab di ClearMeshStudio, CC-BY: una seduta della sua panca da tre, ingrandita al 125%,
     larga 45 cm), girato verso il patio, sulla staffa nera sopra la trave */
  /* plastica rossa vecchia, sbiadita dal sole e opaca come nelle foto */
  ZS.forEach(z=>{modello('seduta',m=>{tinta(m,new THREE.Color(.82,.62,.66),{roughness:.6});m.rotation.y=-Math.PI/2;m.position.set(X+.02,.335,z)});
    B(S,.1,.055,.1,ner,X+.04,.28,z)});
  /* braccioli: tubo nero piegato a U rovesciata, dalla trave al bordo della seduta e indietro allo schienale */
  [2.2,1.655,1.105,.555,.01].forEach(z=>tubo(S,[[X+.04,.27,z],[X-.1,.4,z],[X-.2,.58,z],[X-.05,.62,z],[X+.14,.6,z],[X+.2,.5,z]],.012,ner))}

/* presa d'aria tonda con griglia sul muro giallo, accanto alla scala a pioli (posizione da f00325) */
{const g=gruppo(-2.31,2.5,2.62);metti(g,new THREE.CylinderGeometry(.085,.085,.03,20),std(0x1c1a18,{roughness:.7})).rotation.z=Math.PI/2;
  anello(g,.085,.012,std(0x3a3632,{roughness:.6}),[.015,0,0],{rot:[0,Math.PI/2,0],seg:[6,20]})}
/* inventario dai fotogrammi 105 e 521: pannello di legno arancione appoggiato al muro est e cuore di filo di ferro sul muro giallo.
   Il pannello è una tavola di legno dipinta (venature del legno sotto la tinta arancione), inclinata di 8° con la cima contro il muro */
{const g=lato(gruppo(2.4-.015-1.7*Math.sin(.14),0,-2.53),'est');g.rotation.z=-.14;Bm(g,.03,1.7,.86,piu(pietra('legno',0xffc878,{rilievo:1.4}),4.6),0,0,0)}
{const h=new THREE.Shape(),k=.07;h.moveTo(0,-k*1.1);h.bezierCurveTo(-k*1.6,k*.3,-k*.9,k*1.4,0,k*.6);h.bezierCurveTo(k*.9,k*1.4,k*1.6,k*.3,0,-k*1.1);
  const g=metti(S,new THREE.ExtrudeGeometry(h,{depth:.012,bevelEnabled:false}),std(0x26231f,{roughness:.5,metalness:.6}));g.rotation.y=Math.PI/2;g.position.set(-2.33,2.07,-3.04)}
/* contenitori: bidoni neri, secchio grigio, contenitore con coperchio bianco */
/* plastica nera vecchia, un poco sbiadita dal sole: non nero pieno (che sullo schermo diventa un buco) */
const nero=std(0x3a3c40,{roughness:.55});
/* bidoni neri: secchio scansionato (Sketchfab, zdenkoroman, CC-BY; alto 55 cm, largo 45 cm) scurito, scalato alle misure della foto e girato a caso */
/* giro: il manico del modello va da un lato all'altro lungo z; quello vicino alla panca lo ha lungo x (con il manico lungo z entrava nella seduta) */
/* il modello non ha il fondo: un disco di plastica nera appena sopra il pavimento */
const fondoSecchio=std(0x2c2d30,{roughness:.7});
const secchio=(x,z,r,h,giro=caso()*6.3)=>{modello('secchio',m=>{tinta(m,0x6a6a70);m.scale.set(2*r/.45,h/.55,2*r/.45);m.position.set(x,0,z);m.rotation.y=giro});C(S,r*.74,.012,fondoSecchio,x,.006,z,24)};
secchio(1.05,2.44,.21,.53,Math.PI/2);secchio(-1.5,3.07,.22,.52);secchio(-1.95,-4.05,.26,.62);secchio(-1.45,-4.3,.25,.6);
/* contenitore spostato verso il muro est (giro 50): con il vaso grande del cactus si compenetravano */
{const g=gruppo(1.29,0,2.84);B(g,.3,.38,.3,nero,0,0,0);B(g,.33,.05,.33,std(0xf2f0ea,{roughness:.5}),0,.38,0)}
/* vasca grigia piena d'argilla: catino di plastica (Sketchfab, plaggy, CC-BY; largo 73 cm, alto 31) tinto grigio, ristretto all'86%
   (toccava il pallet e il secchio bianco), con l'argilla dentro: disco irregolare con bernoccoli */
{const x=-1.46,z=-1.62;modello('vasca',m=>{tinta(m,0x5d6165,{map:null});m.scale.set(.86,1,.86);m.position.set(x,0,z)});
  const fg=new THREE.CircleGeometry(.27,40);fg.rotateX(-Math.PI/2);const fq=fg.attributes.position;for(let i=0;i<fq.count;i++){const a=fq.getX(i),b=fq.getZ(i);fq.setY(i,.012*Math.sin(a*23+b*11)*Math.cos(b*19-a*7)+.006*Math.sin(a*57)*Math.sin(b*49))}fg.computeVertexNormals();
  metti(S,fg,std(0xb3a58b,{roughness:.95}),false).position.set(x,.22,z)}

/* vasi in terracotta, cactus, palma (yucca), aloe e piante basse */
const terra=std(0x2e2118,{roughness:1});
/* vaso in terracotta: modello Poly Haven (alto 22 cm, largo 27 cm) scalato alle misure della foto, con la terra dentro */
const vaso=(x,z,r,h,y=0)=>{modello('planter_pot_clay',m=>{m.scale.set(2*r/.27,h/.222,2*r/.27);m.position.set(x,y,z)});C(S,r*.9,.01,terra,x,y+h*.8,z,14)};
/* cactus (Cereus peruvianus): nelle foto di Francesco un tronco chiaro e legnoso fino a metà altezza, poi 4–5 bracci verdi
   fino a circa 2,7 m, in un vaso grande di terracotta. Modello fatto con tools/cactus_cereus.py dalla scansione di matousekfoto */
{const x=.74,z=3.02;vaso(x,z,.31,.52);modello('cactus2',m=>{tinta(m,new THREE.Color(.8,.86,.8));m.position.set(x,.41,z);m.rotation.y=.5})}
/* yucca nel suo vaso di terracotta (Sketchfab, Roberto Domínguez / vmmaniac, CC-BY; alta 1,1 m) */
modello('yucca',m=>{m.position.set(2.13,0,-3.95);m.rotation.y=2.2});
/* aloe scansionata in vaso di terracotta (Sketchfab, thesidekick, CC-BY; alta 50 cm): qui al posto dell'agave e sul terzo gradino */
const aloe=(x,y,z,h,giro)=>modello('aloe',m=>{m.scale.setScalar(h/.5);m.position.set(x,y,z);m.rotation.y=giro});
aloe(2.15,0,-1.25,.5,1.2);
/* sui gradini (posizioni dai raggi di f00190 contro i gradini del modello): vasetto bianco, aloe in vaso di terracotta, secchio bianco semitrasparente con coperchio */
{const yg=i=>(i+1)*Y/N,bianco=std(0xeeebe4,{roughness:.55}),lattiginoso=std(0xe4e0d6,{roughness:.4,transparent:true,opacity:.92});
  const quadro=metti(S,new THREE.CylinderGeometry(.115,.095,.2,4,1,true),bianco);quadro.rotation.y=Math.PI/4;quadro.position.set(2.2,yg(2)+.1,-.46);
  C(S,.09,.01,std(0x4a3a2c),2.2,yg(2)+.01,-.46,4).rotation.y=Math.PI/4;
  aloe(2.2,yg(3),-.1,.55,3.6);
  C(S,.13,.24,lattiginoso,2.26,yg(5),.28,20);C(S,.14,.025,bianco,2.26,yg(5)+.24,.28,20)}
/* lastra grigia appoggiata sul tombino davanti al bidone (da f00335) */
B(S,.55,.025,.45,pietra('tufo',0x9a9892,{rilievo:1.4}),-1.55,0,2.52).rotation.y=.25;
tornito(S,[[.13,0],[.15,.26],[.155,.26],[.155,.28],[.14,.28],[.12,.02],[0,.02]],std(0xeeeeea,{roughness:.5}),1.7,0,-1.35);
B(S,.12,.18,.12,std(0xf4f4f0,{roughness:.6}),1.55,0,-1.05);
/* scala a pioli messa di sbieco nell'angolo tra muro giallo e facciata (giro 65, come nella foto: un montante su un muro e uno sull'altro,
   a 45°). Scala, faro, cavo ed edera sono descritti come prima (scala davanti alla facciata, piede a z 2,95, cima a x −2, z 3,33)
   e portati nell'angolo da sc(): la cima della scala va sulla diagonale fra i due punti d'appoggio, larga 58 cm */
const SC={o:[-2.0,3.33],c:[-2.321+.215,3.371-.215],t:-Math.PI/4};
function sc([x,y,z]){const dx=x-SC.o[0],dz=z-SC.o[1],c=Math.cos(SC.t),s=Math.sin(SC.t);return[SC.c[0]+dx*c+dz*s,y,SC.c[1]-dx*s+dz*c]}
/* edera e piante basse ai piedi della scala a pioli: tante foglie piccole, anche in salita lungo i pioli (tre tinte, una copia multipla per tinta) */
/* foglia d'edera: cinque lobi a punta e base a cuore, 9 cm, appena incurvata lungo la nervatura */
{const fg=(()=>{const P=[[0,.06],[-.28,-.04],[-.5,.12],[-.62,.4],[-.36,.44],[-.24,.7],[0,1],[.24,.7],[.36,.44],[.62,.4],[.5,.12],[.28,-.04]];
    const g=new THREE.ShapeGeometry(new THREE.Shape(P.map(([x,y])=>new THREE.Vector2(x*.09,(y-.45)*.09))),2),q=g.attributes.position;
    for(let i=0;i<q.count;i++)q.setZ(i,-6*q.getX(i)**2);g.computeVertexNormals();return g})(),pose=[[],[],[]];
  /* le foglie non attraversano la scala: il legno (montanti e pioli) sta in una lastra spessa 10 cm, centrata a z 2,94 al piede
     e inclinata di 0,148 m per metro; ogni foglia sta davanti o dietro, a più di 5 cm, e prima della facciata */
  for(let i=0;i<130;i++){let p,q,w;do{q=caso();const h=.04+q*q*.95;p=new THREE.Vector3(-2.05+(caso()-.5)*(.55-h*.3),h,2.78+caso()*.54);w=sc([p.x,p.y,p.z])}
    while(Math.abs(p.z-(2.94+p.y*.148))<.1||w[0]<-2.27||w[2]>3.32);
    p.set(...w);const e=new THREE.Euler((caso()-.5)*2.4-.5,caso()*6.3,0);pose[i%3].push([p,e,.7+caso()*.9])}
  [0x3f6a2c,0x2f5424,0x58803a].forEach((c,i)=>copie(S,fg,std(c,{roughness:.6,side:THREE.DoubleSide}),pose[i]))}

/* erbacce nelle fughe e ai piedi dei muri, dove nella foto del pavimento c'è il verde: modello scansionato CC0 di Poly Haven
   (weed_plant_02, cinque ciuffi alti 5–8 cm); ogni copia del modello dà cinque ciuffi, sparsi qui con un giro e una scala a caso */
{const P=[[-2.22,-4.3],[-2.2,-3.45],[-2.24,-.55],[-2.2,.45],[-2.23,1.25],[-2.18,2.25],[2.3,-4.45],[2.32,-3.0],[2.3,-2.05],[-1.35,-4.52],[.95,-4.5],
    [-.85,3.26],[.55,3.28],[1.25,-.5],[1.27,2.95]];
  for(let c=0;c<3;c++)modello('weed_plant_02',m=>{[...m.children].forEach((o,i)=>{const p=P[c*5+i];if(!p)return o.removeFromParent();
    o.position.set(p[0]+(caso()-.5)*.06,0,p[1]+(caso()-.5)*.06);o.rotation.y=caso()*6.3;o.scale.setScalar(.8+caso()*.6)})})}
/* pallet con tazze e ciotole, zanzariera appoggiata, lastra bianca nell'angolo (la V in corten è stata tolta, giro 46) */
/* due pallet EUR (Sketchfab, Wittybacon, CC-BY; 120 × 80 × 14,4 cm) uno sull'altro, il secondo girato; legno ingrigito con la tinta */
{const X0=-1.78,Z=-2.55;/* modello pulito, il legno nuovo è tinto verso il grigio-bruno delle foto */
  [0,1].forEach(k=>modello('pallet2',m=>{tinta(m,new THREE.Color(.66,.58,.5));m.rotation.y=Math.PI/2+k*Math.PI;m.position.set(X0+(k?.015:0),k*.144,Z+(k?-.01:0))}));
  /* tazze e ciotole: profilo [raggio del fondo, raggio del bordo, altezza, spessore] */
  const T=.288,ciotola=(r0,r1,h,s=.005)=>[[r0,0],[r1,h],[r1-s,h],[r0-s,.005],[0,.005]],tazza=std(0x3d3a36,{roughness:.4});
  [[-2.1,-2.9],[-2.0,-2.8],[-1.9,-2.95],[-2.05,-2.65],[-1.8,-2.75],[-1.95,-2.55]].forEach(([x,z])=>tornito(S,ciotola(.035,.045,.07,.003),tazza,x+.12,T,z,16));
  tornito(S,ciotola(.03,.09,.05),std(0xe8c418,{roughness:.4}),-1.98,T,-2.3,20);
  tornito(S,ciotola(.04,.1,.05),std(0xf2f0ea,{roughness:.4}),-1.73,T,-2.25,20);
  tornito(S,ciotola(.03,.06,.09),std(0x1e5a6a,{roughness:.4}),-2.08,T,-2.15,16);
  B(S,.32,.01,.32,std(0xf2efe6),-1.63,T,-2.05).rotation.y=.3}
{const g=lato(gruppo(-2.12,0,-1.3),'giallo');g.rotation.z=.22;const al=std(0xc8c8c4,{metalness:.7,roughness:.4});
  [-1,1].forEach(s=>B(g,.02,.9,.02,al,0,0,s*.3));[0,.88].forEach(y=>B(g,.02,.02,.62,al,0,y,0));B(g,.005,.88,.6,std(0x2a2a2a,{transparent:true,opacity:.6}),0,.01,0)}
/* secchio bianco di plastica con polvere grigia dentro, maniglia di filo, nervature; dietro un barattolo grigio col coperchio (posizioni da f00450; il sacco è stato tolto, giro 46) */
{const bianco=std(0xe9e7e1,{roughness:.42}),X=-1.93,Z=-1.35;
  C(S,.2,.3,bianco,X,0,Z,28,.17);[.08,.16,.23].forEach(h=>anello(S,.2-.03*h/.3+.003,.004,bianco,[X,h,Z],{seg:[6,28],ombra:false}));
  anello(S,.2,.012,bianco,[X,.3,Z],{seg:[8,28]});
  C(S,.185,.01,std(0x8e8b85,{roughness:1}),X,.255,Z,24);
  anello(S,.19,.0035,std(0x9a9a98,{metalness:.8,roughness:.4}),[X,.3,Z],{rot:[0,.4,0],arco:Math.PI,seg:[6,20]});
  const zinco=std(0x8a8c8e,{metalness:.5,roughness:.5});C(S,.11,.2,zinco,-2.0,0,-1.69,20,.1);C(S,.115,.03,zinco,-2.0,.2,-1.69,20);}
{const g=lato(gruppo(-.93,0,-4.55),'arco');g.rotation.x=.35;B(g,.45,.6,.015,std(0xeceae4,{roughness:.4}),0,0,0)}

/* angolo a destra dell'arco: due tavole alte appoggiate al muro, scopa rossa e paletta appoggiate alle tavole; pluviale; griglia di scolo */
{const legnoT=piu(pietra('legno',0xb08460),4.5),legnoC=piu(pietra('legno',0xd2a878),5.5);
  lato(Bm(S,.5,2.4,.03,legnoT,1.95,0,-4.47),'arco').rotation.x=-.14;lato(Bm(S,.32,2.0,.03,legnoC,1.62,0,-4.52),'arco').rotation.x=-.1;
  /* scopa rossa (modello Sketchfab "Broom", CC-BY-SA, manico e testa ridipinti in rosso; scelta da Francesco) appoggiata alla tavola chiara
     (le tavole girano attorno al loro centro: la faccia davanti di quella chiara sta a z −4,405 − 0,1·y) */
  modello('scopa2',m=>{lato(m,'arco');tinta(m,0xb01c22,{roughness:.45,solo:'beige-brown'});
    m.rotation.x=-.124;m.position.set(1.62,0,-4.36)});
  /* paletta (modello Sketchfab, KargaEntiti, CC-BY; larga 28 cm) in piedi sul bordo, con il dorso e il manico appoggiati alla tavola scura */
  modello('paletta2',m=>{lato(m,'arco');tinta(m,0x2f3236);m.rotation.x=1.25;m.position.set(1.95,0,0);m.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(m);
    m.position.y=-bb.min.y;m.position.z=-4.31-bb.min.z})}
{lato(C(S,.05,6.6,std(0x5a3a2a,{roughness:.5}),2.36,0,-4.56,12),'arco','est');const staffa=std(0x333333);for(let y=.8;y<6.6;y+=1.5)lato(B(S,.12,.04,.04,staffa,2.4,y,-4.6),'arco','est')}
/* griglia di scolo: canaletta scura appena sopra il pavimento, telaio e sbarre di ferro ben sopra (da lontano, con pochi millimetri
   di differenza, sul telefono il pavimento le tagliava a pezzi) */
{const g=gruppo(.25,0,-3.6),ferro=std(0x2a2826,{metalness:.6,roughness:.55});B(g,.93,.008,.12,std(0x0e0d0c,{roughness:1}),0,.004,0);
  [-1,1].forEach(s=>{B(g,.95,.02,.012,ferro,0,.006,s*.064);B(g,.012,.02,.14,ferro,s*.469,.006,0)});
  copieB(g,.008,.018,.12,ferro,Array.from({length:17},(_,i)=>[-.424+i*.053,.008,0]))}
/* scala a pioli in legno grezzo di sbieco nell'angolo fra facciata e muro del bagno (sc(), sopra), con un cavo bianco che pende */
/* la scala (modello) ha il piede 38 cm davanti alla cima e sale di 34 cm su 2,3 m: il faro e il cavo seguono la stessa pendenza, davanti ai pioli */
{const g=lato(gruppo(...sc([-2.0,0,2.95])),'facciata'),cavo=std(0xf2f2f0,{roughness:.5});g.rotation.order='YXZ';g.rotation.y=SC.t;g.rotation.x=Math.atan(.34/2.3);
  modello('scala',m=>{lato(m,'facciata');m.position.set(...sc([-2.0,0,3.12]));m.rotation.y=Math.PI+SC.t});
  B(g,.17,.1,.08,std(0x161616,{roughness:.4}),0,.95,-.11).castShadow=false;/* il faretto non fa ombra alla sua luce */
  /* la sua luce (foto di Francesco, sera del 18 dicembre): dalle 19 si accende, calda, verso l'alto a 45° e dentro l'angolo.
     Esce davanti al faro. L'ombra della scala sui muri c'è ma leggera (intensità e sfocatura dell'ombra: giro 65; ?fo=0 la toglie) */
  {const da=[-2.0,1.03,3.03],d=[0,.707,.707];const l=M.faretto({da:sc(da),verso:sc(da.map((v,i)=>v+d[i]*2)),angolo:1.2,penombra:.85,nome:'patio',intensita:12,ombra:M.Q?.get('fo')!=='0',
    /* luce riflessa dal muro illuminato (giro 55): calda come il muro, dalla chiazza di luce sopra la scala a pioli verso il patio */
    rimbalzo:{da:sc([-2.0,2.6,3.3]),verso:sc([-2.0,2.1,2.3]),colore:0xf0b088,intensita:2.5,ombra:false}});
    l.shadow.intensity=+(M.Q?.get('fi')||.75);l.shadow.radius=4}
  /* cavo: un tubo liscio che scende ondeggiando dal faro a terra */
  tubo(g,Array.from({length:10},(_,i)=>{const y=.95-i*.105;return[.04+Math.sin(y*9)*.03,Math.max(.004,y),-.1]}),.0045,cavo,48)}
/* la facciata rosa è la facciata dell'edificio del Laboratorio e il muro dell'arco è anche della zona forni (giro 98): si comportano come
   le parti dell'esterno dello stesso edificio. Con la camera dal lato del patio sfumano con lo zoom e lasciano vedere la stanza dietro;
   dall'altra parte le toglie lo spaccato; con la camera dentro il patio (da vicino, sotto i 6,5 m), dentro la stanza coperta e nella vista "Dentro" restano pieni (giro 99) */
const ACCANTO={facciata:['laboratorio','patio'],arco:['zona-forni','patio']};
[...S.children].forEach(o=>{const l=o.userData.lati?.find(k=>ACCANTO[k]);if(l)M.esterno?.(o,ACCANTO[l],'muro')})
}
