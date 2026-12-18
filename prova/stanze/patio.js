/* Patio della prova realistica: geometria dallo scan (../patio.json, con le stesse sostituzioni di stanze/patio.js della mappa),
   muri e pavimento dalle foto ritoccate di Francesco (PERCORSO.md §18, giri 28–30), oggetti disegnati con le misure prese dal video.
   Coordinate del patio: x da −2,33 (muro giallo) a 2,42 (muro della scala), z da −4,65 (muro dell'arco) a 3,37 (facciata rosa). */
export default {
  id:'patio',titolo:'Patio',
  nota:'Prova dello stile realistico: solo il patio. La mappa vera resta quella di sempre.',
  scan:{file:'../patio.json',muro:'ocra',pavimento:'lastre',
    togli:['Wall_7','Wall_9','Wall_8','Wall_0','Floor_Transition_0','Wall_6','Wall_11','Wall_3','Wall_4','Wall_10','Wall_2'],
    materiali:{Wall_7:'ocra',Wall_1:'rosa',Wall_5:'rosa',Floor_Room_3:'lastreOmbra'},sposta:{Floor_Room_3:-.24,Wall_1:-.24,Wall_5:-.24},
    /* il passaggio verso il Laboratorio si vede solo da dentro il patio */
    fondale:['Floor_Room_3','Wall_1','Wall_5']},
  /* all'aperto: sole alto (giro 45). Quello basso d'inverno delle foto (az -120, alt 27) lasciava tutto il pavimento all'ombra dei muri e gli oggetti senza ombra */
  luce:{sole:{az:-100,alt:65,centro:[0,0,-.6]},emisfero:.8,esposizione:1.25},
  /* spaccato: piano di ogni muro e verso dell'esterno */
  lati:[{id:'giallo',asse:'x',piano:-2.38,s:-1},{id:'est',asse:'x',piano:2.47,s:1},{id:'arco',asse:'z',piano:-4.72,s:-1},{id:'facciata',asse:'z',piano:3.42,s:1}],
  /* sopra i muri lo scorcio della zona forni oltre l'arco non si vede (sbucherebbe sopra il muro) */
  tetto:6.6,
  viste:{insieme:{p:[9,15,-11],t:[0,1.2,-.6],etichetta:'3D'},alto:{p:[.05,26,-.59],t:[.05,0,-.6],etichetta:"Dall'alto"},
    occhio:{p:[.2,1.55,-3.8],t:[.2,1.6,1.5],etichetta:'Dentro',interna:true}},
  costruisci
};

function costruisci(M){
const {THREE,S,MAT,rilievoFoto,std,pietra,piu,foto,fotoTassello,modello,B,C,Bm,Bp,geoPietra,gruppo,metti,anello,uvMetri,parete,fotoMuro,tornito,tubo,costa,caso,copie,copieB,lato,fondale}=M;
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
/* pavimento: texture a lastre ripetibile dalla foto ritoccata di Francesco (15 dicembre 2026), una tessera = 2,4 m; vale anche per lo scan */
MAT.lastre=fotoTassello('pavimento_lastre.webp',2.4);
/* nel passaggio verso il Laboratorio (sempre in ombra) la stessa foto, più scura */
MAT.lastreOmbra=fotoTassello('pavimento_lastre.webp',2.4,{color:0x8a8072});

/* ---------- muri ridisegnati ---------- */
/* muro dell'arco verso la zona forni: arco a tutto sesto 2,41 × 3,58 m */
lato(parete({da:[-2.43,-4.76],a:[2.52,-4.76],h:6.63,sp:.2,mat:MAT.ocra,fori:forati([ARCO],-2.43)}),'arco');
/* facciata rosa del Laboratorio (fino a 13,85 m, misurati con i raggi delle foto), con il vano del passaggio verso il Laboratorio */
lato(parete({da:[-2.43,3.46],a:[2.52,3.46],h:13.85,sp:.16,mat:MAT.rosa,fori:[{u:.15+2.43,w:1.23,h:2.63},...forati(FIN_FACCIATA,-2.43)]}),'facciata');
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
{const mn=new THREE.MeshStandardMaterial({map:foto('nicchia.webp'),roughness:1,side:THREE.DoubleSide,color:0xf2e8dc,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),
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
  clamp(smoothstep(1,6,gr).mul(.5).add(float(1).sub(fract(P.y.div(hS))).mul(.35)).add(lati.mul(.3)).add(.05),0,1),{forza:.9});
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
      if(cima(z1)>y+.03){const g=geoPietra(.07,H-.008,z1-z-.008,{r:.012,rugo:.004,sbecco:.016,seme:200+k}),q=g.attributes.position;
        for(let i=0;i<q.count;i++){v.fromBufferAttribute(q,i);const top=cima(zc+v.z)-.004-yc;if(v.y>top)q.setY(i,Math.max(top,-H/2+.002))}
        metti(S,g,tinte[k%3]).position.set(X,yc,zc)}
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
  facciata:{file:'muro_facciata.webp',asse:'z',val:3.371,a0:-2.33,a1:2.42,H:13.85,s:-1}};
const spallaMat=pietra('tufo',0xe8d2aa,{rilievo:1.2});
/* scatola allineata al muro m: r [centro, larghezza, quota, altezza], da/fino distanze dalla faccia verso la stanza */
function scatolaMuro(m,[c,w,y0,h],da,fino,mat){const d=fino-da,n=m.val+m.s*(da+d/2);return m.asse==='x'?B(S,d,h,w,mat,n,y0,c):B(S,w,h,d,mat,c,y0,n)}
function finestra(muro,[c,w,y0,h],{incasso=.1,cornice,davanzale}={}){const m=FM[muro],t=.025;
  lato(rilievoFoto(m,[c,w,y0,h],-incasso-.02,-incasso,.55),muro);
  [[c-w/2+t/2,t,y0,h],[c+w/2-t/2,t,y0,h],[c,w,y0+h-t,t],[c,w,y0,t]].forEach(r=>lato(scatolaMuro(m,r,-incasso,.005,spallaMat),muro));
  /* cornice: [da, a lungo il muro, quota di sotto, quota di sopra], sporge 5 cm */
  if(cornice){const [u0,u1,b,tp]=cornice;
    [[(u0+c-w/2)/2,c-w/2-u0,b,tp-b],[(c+w/2+u1)/2,u1-c-w/2,b,tp-b],[c,w,y0+h,tp-y0-h],[c,w,b,y0-b]].filter(r=>r[1]>.005&&r[3]>.005)
      .forEach(r=>lato(rilievoFoto(m,r,-.02,.05),muro))}
  /* davanzale: [da, a lungo il muro, quota di sotto, quota di sopra, sporgenza] */
  if(davanzale){const [u0,u1,b,tp,sp]=davanzale;lato(rilievoFoto(m,[(u0+u1)/2,u1-u0,b,tp-b],-.02,sp),muro)}}
finestra('est',FIN_EST[0],{cornice:[.935,2.064,2.93,4.354],davanzale:[.944,2.087,2.8,2.93,.1]});
finestra('est',FIN_EST[1],{cornice:[-2.871,-1.715,2.935,4.354],davanzale:[-2.922,-1.733,2.81,2.935,.1]});
finestra('giallo',FIN_GIALLO,{cornice:[1.086,2.063,2.81,4.628],davanzale:[1.086,2.08,2.65,2.81,.08]});
[[-.262,.452,4.16,4.2],[-.643,.42,6.735,6.79],[-.64,.43,10.325,10.38]].forEach((d,i)=>finestra('facciata',FIN_FACCIATA[i],{davanzale:[...d,.06]}));
/* porta a vetri in cima alla scala (fotogrammi 238–243): vano con le spalle in pietra, telaio in legno scuro incassato 12 cm,
   due vetri (sopra grande, sotto più corto) divisi da un traverso, come nella foto */
{const m=FM.est,[c,w,y0,h]=PORTA_SCALA,t=.06,vetroP=std(0x8e9ca6,{roughness:.06,metalness:.5}),lg=std(0x4a2c1e,{roughness:.6});
  [[c-w/2+.0125,.025,y0,h],[c+w/2-.0125,.025,y0,h],[c,w,y0+h-.025,.025]].forEach(r=>lato(scatolaMuro(m,r,-.12,.005,spallaMat),'est'));
  [[c-w/2+t/2+.025,t,y0,h-.025],[c+w/2-t/2-.025,t,y0,h-.025],[c,w-.05,y0+h-.025-t,t],[c,w-.05,y0,.1],[c,w-.05,y0+.62,.06]].forEach(r=>lato(scatolaMuro(m,r,-.16,-.12,lg),'est'));
  [[c,w-.05-2*t,y0+.1,.52],[c,w-.05-2*t,y0+.68,h-.025-t-.68]].forEach(r=>lato(scatolaMuro(m,r,-.15,-.14,vetroP),'est'));
  scatolaMuro(m,[c,w+.04,y0-.02,.04],-.12,.03,MAT.parapetto)}
/* porta a vetri del bagno (muro giallo) e le tre formelle in terracotta */
{const XM=-2.32,z0=1.58,w=.86,h=2.22,g=lato(gruppo(),'giallo'),scuro=std(0x2c2824,{roughness:.9}),lastra=std(0x7d8e98,{roughness:.06,metalness:.3,transparent:true,opacity:.42});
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
  /* foto del pavimento intero vista dall'alto (pavimento_patio.webp, immagine fatta da Francesco con l'intelligenza artificiale, 18 dicembre 2026):
     copre il rettangolo PAV una volta, con il lato dell'arco in alto come la luce cotta (stessi uv1). Le misure delle lastre sono indicative */
  const fp=M.foto('pavimento_patio.webp');fp.channel=1;fp.flipY=false;
  /* sopra, la grana fine della pietra (M.grana, sulle UV in metri): da vicino la foto intera (circa 215 pixel per metro) resta nitida */
  const mp=M.grana(new THREE.MeshStandardNodeMaterial({map:fp,aoMap:cielo,roughness:.92,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));
  const pav=metti(S,g,mp,false);pav.name='pavimento_patio'}
lato(fotoMuro({file:'muro_giallo.webp',asse:'x',val:-2.321,a0:-4.71,a1:3.38,H:6.6,fori:FORI_GIALLO,alfa:true}),'giallo');
lato(fotoMuro({file:'muro_est.webp',asse:'x',val:2.411,a0:-4.71,a1:3.4,H:6.63,fori:[...FIN_EST,PORTA_SCALA]}),'est');
/* il vano del passaggio nella foto è alto 2,6 m, nel muro 2,63 (il muro resta un poco più alto, dietro la foto) */
lato(fotoMuro({file:'muro_facciata.webp',asse:'z',val:3.371,a0:-2.33,a1:2.42,H:13.85,fori:[[.15,1.23,0,2.6],...FIN_FACCIATA]}),'facciata');
lato(fotoMuro({file:'muro_arco.webp',asse:'z',val:-4.651,a0:-2.33,a1:2.42,H:6.63,fori:[ARCO]}),'arco');
/* grata di fili sul muro giallo, nell'angolo dell'arco */
{const fil=std(0x3a3530,{metalness:.5,roughness:.6}),XM=-2.32;
  const g=lato(gruppo(),'giallo'),sette=f=>Array.from({length:7},(_,i)=>f(i));
  copieB(g,.01,.9,.008,fil,sette(i=>[XM+.01,.75,-4.55+i*.13]));copieB(g,.01,.008,.8,fil,sette(i=>[XM+.012,.75+i*.15,-4.16]))}

/* ---------- oggetti ---------- */
/* panca di 4 sedute rosse a guscio su trave nera, contro il parapetto. I punti del video la davano da z 0,4 a 2,6, ma tra la panca e la facciata
   ci sono bidone, contenitore e cactus (f00252, f00724): spostata 40 cm verso l'arco, e 5 cm via dal muro (i conci sporgono) */
{const rosso=std(0x8f3445,{roughness:.3}),ner=std(0x1a1a1a,{roughness:.45,metalness:.6}),X=.98,ZS=[1.93,1.38,.83,.28];
  /* trave quadra e due piedi a T alle estremità */
  B(S,.05,.05,2.3,ner,X+.04,.3,1.1);[.02,2.18].forEach(z=>{B(S,.05,.3,.05,ner,X+.04,0,z);B(S,.55,.035,.07,ner,X+.04,0,z)});
  /* guscio: profilo laterale (seduta concava che sale nello schienale curvo), estruso e arrotondato */
  const prof=[[-.24,.09],[-.2,.06],[-.1,.045],[.04,.04],[.13,.07],[.19,.16],[.23,.32],[.255,.5],[.265,.6],[.25,.66]],sp=.04,sh=new THREE.Shape();
  prof.forEach(([x,y],i)=>i?sh.lineTo(x,y):sh.moveTo(x,y));[...prof].reverse().forEach(([x,y])=>sh.lineTo(x-sp*.8,y+sp));
  const guscio=new THREE.ExtrudeGeometry(sh,{depth:.42,bevelEnabled:true,bevelThickness:.035,bevelSize:.02,bevelSegments:5,curveSegments:8});guscio.translate(0,0,-.21);
  ZS.forEach(z=>{const g=gruppo(X,.33,z);metti(g,guscio,rosso);B(g,.12,.03,.12,ner,0,-.02,0)});
  /* braccioli: tubo nero piegato a U rovesciata, dalla trave al bordo della seduta e indietro allo schienale */
  [2.2,1.655,1.105,.555,.01].forEach(z=>tubo(S,[[X+.04,.33,z],[X-.1,.4,z],[X-.2,.58,z],[X-.05,.62,z],[X+.14,.6,z],[X+.2,.5,z]],.012,ner))}

/* presa d'aria tonda con griglia sul muro giallo, accanto alla scala a pioli (posizione da f00325) */
{const g=gruppo(-2.31,2.5,2.62);metti(g,new THREE.CylinderGeometry(.085,.085,.03,20),std(0x1c1a18,{roughness:.7})).rotation.z=Math.PI/2;
  anello(g,.085,.012,std(0x3a3632,{roughness:.6}),[.015,0,0],{rot:[0,Math.PI/2,0],seg:[6,20]})}
/* inventario dai fotogrammi 105 e 521: pannello di legno arancione appoggiato al muro est e cuore di filo di ferro sul muro giallo.
   Il pannello è una tavola di legno dipinta (venature del legno sotto la tinta arancione), inclinata di 8° con la cima contro il muro */
{const g=gruppo(2.4-.015-1.7*Math.sin(.14),0,-2.53);g.rotation.z=-.14;Bm(g,.03,1.7,.86,piu(pietra('legno',0xffc878,{rilievo:1.4}),4.6),0,0,0)}
{const h=new THREE.Shape(),k=.07;h.moveTo(0,-k*1.1);h.bezierCurveTo(-k*1.6,k*.3,-k*.9,k*1.4,0,k*.6);h.bezierCurveTo(k*.9,k*1.4,k*1.6,k*.3,0,-k*1.1);
  const g=metti(S,new THREE.ExtrudeGeometry(h,{depth:.012,bevelEnabled:false}),std(0x26231f,{roughness:.5,metalness:.6}));g.rotation.y=Math.PI/2;g.position.set(-2.33,2.07,-3.04)}
/* contenitori: bidoni neri, secchio grigio, contenitore con coperchio bianco */
/* plastica nera vecchia, un poco sbiadita dal sole: non nero pieno (che sullo schermo diventa un buco) */
const nero=std(0x3a3c40,{roughness:.55});
/* bidoni neri: secchio scansionato (Sketchfab, zdenkoroman, CC-BY; alto 55 cm, largo 45 cm) scurito, scalato alle misure della foto e girato a caso */
const tinta=(m,c)=>m.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.color.set(c)}});
/* giro: il manico del modello va da un lato all'altro lungo z; quello vicino alla panca lo ha lungo x (con il manico lungo z entrava nella seduta) */
const secchio=(x,z,r,h,giro=caso()*6.3)=>modello('secchio',m=>{tinta(m,0x6a6a70);m.scale.set(2*r/.45,h/.55,2*r/.45);m.position.set(x,0,z);m.rotation.y=giro});
secchio(1.05,2.44,.21,.53,Math.PI/2);secchio(-1.5,3.07,.22,.52);secchio(-1.95,-4.05,.26,.62);secchio(-1.45,-4.3,.25,.6);
{const g=gruppo(1.13,0,2.82);B(g,.3,.38,.3,nero,0,0,0);B(g,.33,.05,.33,std(0xf2f0ea,{roughness:.5}),0,.38,0)}
/* vasca grigia piena di fango su un sottovaso (ristretta al 90% e spostata: toccava il pallet, il secchio bianco e il sacco) */
{const vasca=std(0x585c60,{roughness:.5}),fx=0,fz=0,g=gruppo(-1.46,0,-1.62);g.scale.set(.9,1,.9);
  tornito(g,[[.26,0],[.28,.01],[.33,.3],[.35,.31],[.35,.33],[.32,.33],[.27,.03],[0,.03]],vasca,fx,0,fz,48);
  anello(g,.345,.016,vasca,[fx,.325,fz],{seg:[8,48]});
  [-1,1].forEach(sg=>anello(g,.05,.011,vasca,[fx+sg*.355,.27,fz],{rot:[0,0,-sg*Math.PI/2],arco:Math.PI,seg:[6,12],ombra:false}));
  /* fango: disco irregolare con bernoccoli */
  const fg=new THREE.CircleGeometry(.315,40);fg.rotateX(-Math.PI/2);const fq=fg.attributes.position;for(let i=0;i<fq.count;i++){const x=fq.getX(i),z=fq.getZ(i);fq.setY(i,.012*Math.sin(x*23+z*11)*Math.cos(z*19-x*7)+.006*Math.sin(x*57)*Math.sin(z*49))}fg.computeVertexNormals();
  metti(g,fg,std(0xb3a58b,{roughness:.95}),false).position.set(fx,.255,fz);
  tornito(g,[[0,.05],[.28,.05],[.3,.12],[0,.12]],std(0x6b5a44,{roughness:1}),fx,.17,fz)}

/* vasi in terracotta, cactus colonnare a coste, palma (yucca), agave e piante basse */
const verde=std(0x557a42,{roughness:.6}),verdeScuro=std(0x466b38,{roughness:.65}),terra=std(0x2e2118,{roughness:1});
/* vaso in terracotta: modello Poly Haven (alto 22 cm, largo 27 cm) scalato alle misure della foto, con la terra dentro */
const vaso=(x,z,r,h,y=0)=>{modello('planter_pot_clay',m=>{m.scale.set(2*r/.27,h/.222,2*r/.27);m.position.set(x,y,z)});C(S,r*.9,.01,terra,x,y+h*.8,z,14)};
/* fascio di foglie a ventaglio: n copie della stessa foglia, girate attorno all'asse e piegate in fuori */
const ventaglio=(g,geo,m,n,piega)=>copie(g,geo,m,Array.from({length:n},(_,i)=>[new THREE.Vector3(),new THREE.Euler(-piega(),i*2.4,0,'YXZ')]));
{vaso(.8,3.15,.21,.42);const g=gruppo(.8,.38,3.15);
  const spGeo=new THREE.ConeGeometry(.0016,.03,4);spGeo.translate(0,.015,0);spGeo.rotateZ(-Math.PI/2);/* punta verso +x */
  const spMat=std(0xe9dfc4,{roughness:.7});
  [[0,0,2.2,.085],[.13,.07,1.85,.075],[-.12,.06,1.6,.07],[.05,-.13,1.95,.072],[-.1,-.11,1.3,.065],[.16,-.05,1.05,.06],[-.02,.14,1.4,.062],[.09,.12,.8,.055],[-.16,-.02,.9,.055],[.2,.13,1.2,.05],[-.21,.1,1.0,.05],[.0,-.22,1.1,.05]].forEach(([dx,dz,h,r],i)=>{
    dx*=.78;dz*=.78;/* vaso più piccolo (21 cm): fusti più stretti e meno piegati, così non toccano la facciata né il contenitore */
    const f=metti(g,costa(r,h,5,.34),i%2?verdeScuro:verde);f.position.set(dx,h/2,dz);f.rotation.set(dz*.35+(caso()-.5)*.04,i,-dx*.35+(caso()-.5)*.04);
    /* spine: gruppetti da 3 su ogni cresta delle 5 coste, ogni 6 cm in altezza */
    const pose=[];
    for(let yy=-h/2+.08;yy<h/2-.05;yy+=.06)for(let j=0;j<5;j++){const a=j*2*Math.PI/5,tt=yy/h+.5,rr=r*(1-.3*tt*tt)*.995;
      for(let k=0;k<3;k++){const sa=a+(k-1)*.07;pose.push([new THREE.Vector3(rr*Math.cos(sa),yy+(k-1)*.006,rr*Math.sin(sa)),new THREE.Euler(0,-sa,(k-1)*.5+.15)])}}
    copie(f,spGeo,spMat,pose,false);
    const p=metti(g,new THREE.SphereGeometry(r*.7,8,6),f.material);p.scale.y=.6;p.position.set(dx*1.25,h-.01,dz*1.25)})}
/* palma (yucca) */
{const x=2.15,z=-3.95;vaso(x,z,.17,.22);const g=gruppo(x,.2,z);C(g,.03,.35,std(0x6b5236),0,0,0,8);
  const foglia=new THREE.PlaneGeometry(.035,.55,1,6);foglia.translate(0,.275,0);const q=foglia.attributes.position;for(let i=0;i<q.count;i++){const tt=q.getY(i)/.55;q.setZ(i,tt*tt*.15)}foglia.computeVertexNormals();
  copie(g,foglia,std(0x55803e,{roughness:.6,side:THREE.DoubleSide}),Array.from({length:34},()=>{const a=caso()*Math.PI*2,e=.15+caso()*.9;return[new THREE.Vector3(0,.3+caso()*.1,0),new THREE.Euler(-e,a,0,'YXZ')]}))}
/* agave */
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
/* edera e piante basse ai piedi della scala a pioli: tante foglie piccole, anche in salita lungo i pioli (tre tinte, una copia multipla per tinta) */
/* foglia d'edera: cinque lobi a punta e base a cuore, 9 cm, appena incurvata lungo la nervatura */
{const fg=(()=>{const P=[[0,.06],[-.28,-.04],[-.5,.12],[-.62,.4],[-.36,.44],[-.24,.7],[0,1],[.24,.7],[.36,.44],[.62,.4],[.5,.12],[.28,-.04]];
    const g=new THREE.ShapeGeometry(new THREE.Shape(P.map(([x,y])=>new THREE.Vector2(x*.09,(y-.45)*.09))),2),q=g.attributes.position;
    for(let i=0;i<q.count;i++)q.setZ(i,-6*q.getX(i)**2);g.computeVertexNormals();return g})(),pose=[[],[],[]];
  /* le foglie non attraversano la scala: il legno (montanti e pioli) sta in una lastra spessa 10 cm, centrata a z 2,94 al piede
     e inclinata di 0,148 m per metro; ogni foglia sta davanti o dietro, a più di 5 cm, e prima della facciata */
  for(let i=0;i<130;i++){let p,q;do{q=caso();const h=.04+q*q*.95;p=new THREE.Vector3(-2.05+(caso()-.5)*(.55-h*.3),h,2.78+caso()*.54)}
    while(Math.abs(p.z-(2.94+p.y*.148))<.1||p.z>3.3);
    const e=new THREE.Euler((caso()-.5)*2.4-.5,caso()*6.3,0);pose[i%3].push([p,e,.7+caso()*.9])}
  [0x3f6a2c,0x2f5424,0x58803a].forEach((c,i)=>copie(S,fg,std(c,{roughness:.6,side:THREE.DoubleSide}),pose[i]))}

/* erbacce nelle fughe e ai piedi dei muri, dove nella foto del pavimento c'è il verde: modello scansionato CC0 di Poly Haven
   (weed_plant_02, cinque ciuffi alti 5–8 cm); ogni copia del modello dà cinque ciuffi, sparsi qui con un giro e una scala a caso */
{const P=[[-2.22,-4.3],[-2.2,-3.45],[-2.24,-.55],[-2.2,.45],[-2.23,1.25],[-2.18,2.25],[2.3,-4.45],[2.32,-3.0],[2.3,-2.05],[-1.35,-4.52],[.95,-4.5],
    [-.85,3.26],[.55,3.28],[1.25,-.5],[1.27,2.95]];
  for(let c=0;c<3;c++)modello('weed_plant_02',m=>{[...m.children].forEach((o,i)=>{const p=P[c*5+i];if(!p)return o.removeFromParent();
    o.position.set(p[0]+(caso()-.5)*.06,0,p[1]+(caso()-.5)*.06);o.rotation.y=caso()*6.3;o.scale.setScalar(.8+caso()*.6)})})}
/* pallet con tazze e ciotole, V in corten, zanzariera appoggiata, lastra bianca nell'angolo */
{const pl=piu(pietra('legno',0xa88672,{rilievo:1.5}),4.2),chiodo=std(0x3c3a38,{metalness:.7,roughness:.5}),X0=-1.78,Z=-2.55;for(let k=0;k<2;k++){const y=k*.144;
  for(let i=0;i<3;i++)Bm(S,.8,.022,.1,pl,X0,y,Z-.55+i*.55);[-.55,0,.55].forEach(dz=>[-.35,0,.35].forEach(dx=>Bm(S,.1,.078,.1,pl,X0+dx,y+.022,Z+dz)));
  /* assi di sopra non perfette: larghezza, lunghezza, quota e angolo leggermente diversi, un'asse spezzata, chiodi alle estremità */
  for(let i=0;i<7;i++){const rotta=(k===1&&i===4),Lg=rotta?.62:1.2-caso()*.05,xx=X0-.35+i*.1167+(caso()-.5)*.008,b=Bm(S,.1+(caso()-.5)*.014,.022+(caso()-.5)*.004,Lg,pl,xx,y+.1+(caso()-.5)*.004,Z+(rotta?-.28:(caso()-.5)*.03));
    b.rotation.y=(caso()-.5)*.025;if(rotta)b.rotation.x=.05;
    if(k===1)[-.55,0,.55].forEach(dz=>{if(rotta&&dz>0)return;C(S,.0045,.004,chiodo,xx+(caso()-.5)*.01,y+.122,Z+dz+(caso()-.5)*.01,6)})}}
  /* tazze e ciotole: profilo [raggio del fondo, raggio del bordo, altezza, spessore] */
  const T=.266,ciotola=(r0,r1,h,s=.005)=>[[r0,0],[r1,h],[r1-s,h],[r0-s,.005],[0,.005]],tazza=std(0x3d3a36,{roughness:.4});
  [[-2.1,-2.9],[-2.0,-2.8],[-1.9,-2.95],[-2.05,-2.65],[-1.8,-2.75],[-1.95,-2.55]].forEach(([x,z])=>tornito(S,ciotola(.035,.045,.07,.003),tazza,x+.12,T,z,16));
  tornito(S,ciotola(.03,.09,.05),std(0xe8c418,{roughness:.4}),-1.98,T,-2.3,20);
  tornito(S,ciotola(.04,.1,.05),std(0xf2f0ea,{roughness:.4}),-1.73,T,-2.25,20);
  tornito(S,ciotola(.03,.06,.09),std(0x1e5a6a,{roughness:.4}),-2.08,T,-2.15,16);
  B(S,.32,.01,.32,std(0xf2efe6),-1.63,T,-2.05).rotation.y=.3}
{const corten=piu(pietra('ruggine',0xc88a50,{rilievo:1.2}),2.2);const v=new THREE.Shape([[-.1,0],[.1,0],[.46,1.2],[.14,1.16],[0,.4],[-.14,1.16],[-.46,1.2]].map(a=>new THREE.Vector2(...a)));
  const m=metti(S,new THREE.ExtrudeGeometry(v,{depth:.012,bevelEnabled:false}),corten);m.rotation.y=Math.PI/2;m.position.set(-2.19,.03,-3.05);m.rotateX(-.1)}
{const g=gruppo(-2.12,0,-1.3);g.rotation.z=.22;const al=std(0xc8c8c4,{metalness:.7,roughness:.4});
  [-1,1].forEach(s=>B(g,.02,.9,.02,al,0,0,s*.3));[0,.88].forEach(y=>B(g,.02,.02,.62,al,0,y,0));B(g,.005,.88,.6,std(0x2a2a2a,{transparent:true,opacity:.6}),0,.01,0)}
/* secchio bianco di plastica con polvere grigia dentro, maniglia di filo, nervature; dietro un barattolo grigio col coperchio; sacco di nylon grigio (posizioni da f00450) */
{const bianco=std(0xe9e7e1,{roughness:.42}),X=-1.93,Z=-1.35;
  C(S,.2,.3,bianco,X,0,Z,28,.17);[.08,.16,.23].forEach(h=>anello(S,.2-.03*h/.3+.003,.004,bianco,[X,h,Z],{seg:[6,28],ombra:false}));
  anello(S,.2,.012,bianco,[X,.3,Z],{seg:[8,28]});
  C(S,.185,.01,std(0x8e8b85,{roughness:1}),X,.255,Z,24);
  anello(S,.19,.0035,std(0x9a9a98,{metalness:.8,roughness:.4}),[X,.3,Z],{rot:[0,.4,0],arco:Math.PI,seg:[6,20]});
  const zinco=std(0x8a8c8e,{metalness:.5,roughness:.5});C(S,.11,.2,zinco,-2.0,0,-1.69,20,.1);C(S,.115,.03,zinco,-2.0,.2,-1.69,20);
  const sacco=metti(S,new THREE.SphereGeometry(.22,14,10),std(0x9b9890,{roughness:.55,transparent:true,opacity:.9}));sacco.scale.set(1.15,.4,.8);sacco.position.set(-1.36,.09,-1.1);sacco.rotation.y=.5}
{const g=gruppo(-.93,0,-4.55);g.rotation.x=.35;B(g,.45,.6,.015,std(0xeceae4,{roughness:.4}),0,0,0)}

/* angolo a destra dell'arco: due tavole alte appoggiate al muro, scopa rossa e paletta appoggiate alle tavole; pluviale; griglia di scolo */
{const legnoT=piu(pietra('legno',0xb08460),4.5),legnoC=piu(pietra('legno',0xd2a878),5.5);
  Bm(S,.5,2.4,.03,legnoT,1.95,0,-4.47).rotation.x=-.14;Bm(S,.32,2.0,.03,legnoC,1.62,0,-4.52).rotation.x=-.1;
  /* scopa appoggiata alla tavola chiara (le tavole girano attorno al loro centro: la faccia davanti di quella chiara sta a z −4,405 − 0,1·y):
     la testa tocca quasi la tavola in basso, il manico la tocca a 1,4 m */
  {const g=gruppo(1.62,0,-4.36),rosso=std(0xb81e26,{roughness:.4});g.rotation.x=-.124;C(g,.012,1.3,rosso,0,.1,0,10);B(g,.3,.07,.05,std(0x1d1b19,{roughness:.9}),0,0,0);B(g,.3,.03,.04,rosso,0,.07,0)}
  /* paletta (modello Sketchfab, c_irby_paint, CC-BY; larga 30 cm) in piedi sul bordo, con il dorso e il manico appoggiati alla tavola scura */
  modello('paletta',m=>{m.rotation.x=1.25;m.position.set(1.95,0,0);m.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(m);
    m.position.y=-bb.min.y;m.position.z=-4.31-bb.min.z})}
{C(S,.05,6.6,std(0x5a3a2a,{roughness:.5}),2.36,0,-4.56,12);const staffa=std(0x333333);for(let y=.8;y<6.6;y+=1.5)B(S,.12,.04,.04,staffa,2.4,y,-4.6)}
{const g=gruppo(.25,0,-3.6);B(g,.95,.012,.14,std(0x1a1a1a,{metalness:.5,roughness:.6}),0,0,0);copieB(g,.01,.016,.12,std(0x0c0c0c),Array.from({length:18},(_,i)=>[-.45+i*.053,0,0]))}
/* scala a pioli in legno grezzo appoggiata alla facciata, nell'angolo con il muro del bagno, con un cavo bianco che pende */
/* la scala (modello) ha il piede a z 2,95 e sale verso la facciata di 34 cm su 2,3 m: il faro e il cavo seguono la stessa pendenza, davanti ai pioli */
{const g=gruppo(-2.0,0,2.95),cavo=std(0xf2f2f0);g.rotation.x=Math.atan(.34/2.3);
  modello('scala',m=>{m.position.set(-2.0,0,3.12);m.rotation.y=Math.PI});
  B(g,.17,.1,.08,std(0x161616,{roughness:.4}),0,.95,-.11);const pezzi=[];for(let y=0;y<.9;y+=.05)pezzi.push([.04+Math.sin(y*9)*.03,y,-.1]);copieB(g,.008,.05,.008,cavo,pezzi)}
}
