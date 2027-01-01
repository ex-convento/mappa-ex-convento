/* Oggetti del Chiostro (giri 206 e 208): porta antincendio e porte, scala, davanzali, pozzo, nicchia con il vaso, rocchi, vasi, panche, pluviali, lampade, infissi alti.
   Posti e misure dallo scan, forme rifatte. Il divano è un modello di Sketchfab (prova/modelli/divano, crediti in prova/texture/FONTI.md) */
export default function(M,{LUCE,FIN,SACRO,NIC,FARETTI,ROSSO}){
const {THREE,S,TSL:T,metti,pezzi,modello}=M,{vec3,mix,smoothstep,float:float_}=T,N=T.mx_noise_float,W=T.positionWorld,
  {OE,OI,OM,EE,EI,EM,SE,SI,SM,CH,CO,CS,TERR,AO,ASX,AE,AS,HC,VE,SC,ARCHI,PORT1,PORT2}=LUCE;
const MARMO={c:0xd6cbb8,r:.42,u:.35,p:.35},SCALINO={c:0xc9b69a,r:.45,u:.4,p:.3},ALZATA={c:0xe9e3d6,r:.8,u:.4,p:.2},BATT={c:0x9c8b74,r:.6,u:.5,p:.5},LEGNO={c:0x50342a,r:.42,u:.4,p:.25,g:[.55,0,0]},LEGNOS={c:0x3a251d,r:.5,u:.4,p:.2,g:[.5,0,0]},PANCA={c:0x5f4133,r:.55,u:.6,p:.4,g:[.6,0,0]},
  NERO={c:0x17181a,r:.45,u:.3,p:.4},FERRO={c:0x2b2a2a,r:.55,m:.5,u:.5,p:.3},ACCIAIO={c:0xb9bcbd,r:.3,m:.85,u:.3,p:.1},VERDE={c:0x7f9f9d,r:.38,u:.22,p:.15},VERDES={c:0x6b8c8b,r:.42,u:.25,p:.2},BIANCO={c:0xe8e6e0,r:.5,u:.3,p:.3},
  COTTO={c:0xb0653f,r:.75,u:.5,p:.3},ARANCIO={c:0xb4551c,r:.24,u:.35,p:.25},AVORIO={c:0xe4dbc2,r:.4,u:.45,p:.3},SASSO={c:0x8d8675,r:.95,u:.9,p:.3},SASSOS={c:0x6f6a5d,r:.96,u:1,p:.3},CEMENTO={c:0x94918a,r:.95,u:.9,p:.3};
const A=pezzi(),PX={chiesa:pezzi(),ovest:pezzi(),est:pezzi(),sud:pezzi()};   /* ciò che sta su un muro di fondo sparisce con lui (lati in chiostro.js) */
const su=(id,o)=>M.lato(o,...[].concat(id));
/* rumore liscio tra -1 e 1, per le pietre rotte */
const H3=(x,y,z)=>{const k=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return(k-Math.floor(k))*2-1},rum=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),f=t=>t*t*(3-2*t),a=f(x-i),b=f(y-j),c=f(z-k),L=(p,q,t)=>p+(q-p)*t;
  return L(L(L(H3(i,j,k),H3(i+1,j,k),a),L(H3(i,j+1,k),H3(i+1,j+1,k),a),b),L(L(H3(i,j,k+1),H3(i+1,j,k+1),a),L(H3(i,j+1,k+1),H3(i+1,j+1,k+1),a),b),c)};

/* ---------- davanzali di marmo e soglie degli archi ---------- */
const davanzali=(L,f)=>L.forEach(([p,q,,,d])=>f((p+q)/2,q-p,d));
davanzali(ARCHI.sud,(c,w,d)=>A.b(w+.05,.045,SI-SE-(d<.3?-.07:.10),MARMO,c,d-.045,(SE+SI)/2+(d<.3?0:.03),[0,0,0],.008));
davanzali(ARCHI.ovest,(c,w,d)=>A.b(OE-OI-(d<.3?-.07:.06),.045,w+.05,MARMO,(OE+OI)/2-(d<.3?0:.02),d-.045,c,[0,0,0],.008));
davanzali(ARCHI.est,(c,w,d)=>A.b(EI-EE-(d<.3?-.07:.06),.045,w+.05,MARMO,(EE+EI)/2+(d<.3?0:.02),d-.045,c,[0,0,0],.008));
/* battiscopa di pietra lungo i muri interni */
{const di=(P,x0,z0,x1,z1)=>P.b(Math.hypot(x1-x0,z1-z0),.10,.03,BATT,(x0+x1)/2,0,(z0+z1)/2,[-Math.atan2(z1-z0,x1-x0)]);
  const g=(...x)=>di(A,...x),gs=(...x)=>di(PX.sud,...x),go=(...x)=>di(PX.ovest,...x),ge=(...x)=>di(PX.est,...x),gc=(...x)=>di(PX.chiesa,...x);
  gs(OM,SM,PORT1[0]-.24,SM);gs(PORT1[1]+.24,SM,EM,SM);go(OM,CS,OM,-.85);go(OM,.07,OM,SM);ge(EM,CH,EM,-3.5);ge(EM,-2.33,EM,SM);gs(CO,CS,OM,CS);gc(CO,CH,-7.34,CH);gc(-6.1,CH,OI,CH);gc(EI,CH,7.42,CH);gc(8.5,CH,EM,CH);
  [[OI,2.88],].length;ARCHI.sud.reduce((a,[p,q,,,d])=>{if(d<.3){g(a,SI,p,SI);return q}return a},OI);g(ARCHI.sud[5][1],SI,EI,SI);g(OI,ARCHI.ovest[0][1],OI,SI);g(EI,ARCHI.est[0][1],EI,SI);
  gs(VE.x0,VE.z0,VE.x0,VE.z1);gs(VE.x1,PORT2[1]+.2,VE.x1,VE.z1);gs(VE.x0,VE.z1,1.2,VE.z1);gs(2.37,VE.z1,VE.x1,VE.z1)}

/* ---------- porta antincendio ---------- */
{const z=VE.z1,x0=1.24,x1=2.33,h=2.13,B=pezzi();
  /* telaio a Z di lamiera: la faccia larga sul muro e il risvolto dentro il vano, con la guarnizione nera */
  [[x0,1],[x1,-1]].forEach(([x,s])=>{B.b(.075,h+.035,.014,VERDES,x-s*.0275,0,z-.005,[0,0,0],.004);B.b(.014,h,.115,VERDES,x+s*.007,0,z+.055);B.b(.03,h-.01,.014,VERDES,x+s*.022,0,z+.075);B.b(.010,h-.01,.010,NERO,x+s*.018,0,z+.062)});
  B.b(x1-x0+.13,.075,.014,VERDES,(x0+x1)/2,h-.04,z-.005,[0,0,0],.004);B.b(x1-x0,.014,.115,VERDES,(x0+x1)/2,h-.014,z+.055);B.b(x1-x0,.03,.014,VERDES,(x0+x1)/2,h-.045,z+.075);B.b(x1-x0,.012,.10,ACCIAIO,(x0+x1)/2,.002,z+.05);
  /* anta aperta a 88 gradi verso il vestibolo: pannello di lamiera con la battuta su tre lati. Dentro con(): x lungo l'anta dal cardine, z lo spessore */
  const C=pezzi();C.con(x0+.012,.012,z-.012,Math.PI/2+.035,q=>{const w=x1-x0-.03,H=h-.035;
    q.b(w,H,.052,VERDE,w/2,0,0,[0,0,0],.006);q.b(w+.022,H+.012,.010,VERDE,w/2+.011,0,-.030,[0,0,0],.003);
    /* costa: serratura, scrocco e riscontro */
    q.b(.004,.235,.026,ACCIAIO,w+.001,.93,0);q.b(.014,.03,.014,ACCIAIO,w+.006,1.07,0,[0,0,0],.003);q.b(.010,.045,.012,{c:0x8a8d8e,r:.3,m:.8},w+.004,.965,0);
    /* maniglie con la placca, cilindro */
    [1,-1].forEach(s=>{const zz=s*.030-(s<0?.006:0);q.b(.044,.225,.009,NERO,w-.075,.925,zz,[0,0,0],.004);q.c(.011,.05,NERO,w-.075,1.05,zz+s*.004,{rot:[0,s*Math.PI/2,0]});q.tubo([[w-.075,1.05,zz+s*.05],[w-.10,1.05,zz+s*.055],[w-.20,1.048,zz+s*.054],[w-.212,1.047,zz+s*.04]],.0095,NERO,18);q.c(.012,.014,ACCIAIO,w-.075,.965,zz,{rot:[0,s*Math.PI/2,0]})});
    /* cardini, targhetta di omologazione, etichette */
    [.20,1.02,1.80].forEach(y=>{q.c(.011,.11,VERDES,-.008,y,-.03);q.b(.055,.10,.004,VERDES,.03,y+.005,-.036)});
    q.b(.11,.055,.002,ACCIAIO,w-.16,1.62,.027);q.b(.085,.13,.002,BIANCO,w-.16,1.46,-.036);q.b(.07,.02,.0024,{c:0x3a3a3a,r:.8},w-.16,1.545,-.0362)});
  {const o=C.mesh();o.name='porta_antincendio';su('sud',o);o.userData.senzaLuce=true}   /* un'anta non scurisce il muro a cui è appoggiata: nel calcolo della luce non c'è */
  /* oltre la porta: l'armadio bianco e due porte di legno lungo il corridoio (foto) */
  B.b(.34,1.85,.95,BIANCO,2.25,0,6.45,[0,0,0],.01);[0,1].forEach(i=>B.b(.06,2.05,.09,LEGNO,1.16,0,6.3+i*.85));B.b(.05,.09,.94,LEGNO,1.16,1.99,6.725);
  [[1.42,.08],[2.18,.08]].forEach(([x,w])=>B.b(w,2.05,.05,LEGNO,x,0,7.42));B.b(.84,.09,.05,LEGNO,1.80,1.97,7.42);B.b(.70,1.97,.03,{c:0x3b2a1e,r:.6,g:[.5,0,0]},1.80,0,7.44);
  su('sud',B.mesh())}

/* ---------- porte di legno e vetro (rifatte al giro 208 sulle foto 64, 67, 70, 74) ---------- */
/* vetro: si vede dentro, e specchia il cielo guardando in alto e il cortile chiaro guardando dritto, più forte di striscio. Di notte il riflesso si spegne */
const vetroCome=(tras)=>{const m=new THREE.MeshStandardNodeMaterial({color:tras?0x9fb0b4:0x10161a,roughness:.08,metalness:0,transparent:tras,opacity:tras?.16:1,side:THREE.DoubleSide,depthWrite:!tras}),g=T.uniform(1),V=T.cameraPosition.sub(W).normalize(),n=T.normalWorld,nv=T.abs(n.dot(V)),k=nv.oneMinus(),
    Ry=n.y.mul(n.dot(V)).mul(2).sub(V.y).add(N(W.mul(2.3)).mul(.10)),f=k.mul(k).mul(k).mul(.8).add(tras?.13:.20),c=mix(mix(vec3(.10,.085,.06),vec3(.44,.45,.44),smoothstep(-.25,.02,Ry)),vec3(.36,.52,.70),smoothstep(.04,.34,Ry));
  m.emissiveNode=c.mul(f).mul(g);if(tras){m.opacityNode=T.float(.10).add(f.mul(.9));m.userData.vetro=true}M.allOra(h=>{g.value=Math.max(.02,Math.min(1,(h-6)/2,(19.3-h)/2))});return m};
const VETRO=vetroCome(false),VETROT=vetroCome(true);VETRO.userData.illuminato=VETROT.userData.illuminato=true;   /* la luce della stanza non li tinge */
const vetro=(w,h,x,y,z,ry,m=VETRO)=>{const o=metti(S,new THREE.PlaneGeometry(w,h).rotateY(ry).translate(x,y+h/2,z),m);o.castShadow=false;return o};
/* anta: due montanti e tre traverse di 9,5 cm con gli spigoli smussati, fermavetro tutt'intorno sulle due facce, zoccolo basso, guarnizione; maniglia con la placca sulle due facce, tre cardini;
   maniglione: barra rossa antipanico fra due scatole nere */
const anta=(id,w,h,ry,x,z,{trav=.38,maniglione=false}={})=>{const P=pezzi();P.con(x,.045,z,ry,q=>{const r=.095,t=.052;[r/2,w-r/2].forEach(a=>q.b(r,h,t,LEGNO,a,0,0,[0,0,0],.008));
    const TR=[[0,.15],[h*trav,r],[h-r,r]];TR.forEach(([y,k])=>q.b(w-2*r,k,t-.004,LEGNO,w/2,y,0,[0,0,0],.006));[1,-1].forEach(s=>q.b(w-.05,.018,.016,LEGNOS,w/2,.012,s*(t/2+.004),[0,0,0],.004));
    [[.15,h*trav],[h*trav+r,h-r]].forEach(([a,b])=>{const W0=w-2*r,H0=b-a;[1,-1].forEach(s=>{const zz=s*.017;[r+.008,w-r-.008].forEach(c=>q.b(.016,H0,.013,LEGNOS,c,a,zz,[0,0,0],.004));[a,b-.016].forEach(y=>q.b(W0,.016,.013,LEGNOS,w/2,y,zz,[0,0,0],.004))});
      const c=q.punto(w/2,a,0);su(id,vetro(W0-.01,H0-.01,c[0],c[1]+.005,c[2],q.verso(0),VETROT)).renderOrder=2});
    [.22,h*.5,h-.30].forEach(y=>{q.c(.009,.085,NERO,-.004,y,t/2+.002);q.c(.0115,.012,NERO,-.004,y+.036,t/2+.002)});
    [1,-1].forEach(s=>{if(maniglione&&s>0)return;const zz=s*(t/2);q.b(.036,.215,.007,NERO,w-.048,.90,zz+(s>0?.0035:-.0035),[0,0,0],.003);q.c(.0095,.05,NERO,w-.048,1.03,zz,{rot:[0,s*Math.PI/2,0]});q.tubo([[w-.048,1.03,zz+s*.046],[w-.075,1.03,zz+s*.052],[w-.165,1.027,zz+s*.052],[w-.178,1.026,zz+s*.038]],.0085,NERO,18);q.c(.0085,.010,ACCIAIO,w-.048,.945,zz+(s<0?-.007:0)+s*.004,{rot:[0,s*Math.PI/2,0]})});
    if(maniglione){const zz=t/2;[.075,w-.075].forEach(a=>{q.b(.055,.135,.045,NERO,a,.93,zz+.022,[0,0,0],.008);q.b(.030,.05,.05,NERO,a,.965,zz+.06,[0,0,0],.008)});q.tubo([[.075,.992,zz+.082],[w/2,.992,zz+.084],[w-.075,.992,zz+.082]],.0125,{c:0x9c1f1d,r:.35,u:.25},10);q.b(.014,h-1.02,.014,NERO,w-.075,1.06,zz+.016);q.b(.014,.90,.014,NERO,w-.075,.03,zz+.016)}});su(id,P.mesh())};
/* telaio: due montanti e l'architrave con la battuta, coprifilo verso il portico (davanti: da che parte sta) e la soglia di marmo */
const telaio=(id,w,h,ry,x,z,{davanti=1}={})=>PX[id].con(x,0,z,ry,q=>{[[.035,1],[w-.035,-1]].forEach(([a,s])=>{q.b(.07,h,.10,LEGNO,a,0,0,[0,0,0],.005);q.b(.018,h-.05,.03,LEGNOS,a+s*.043,0,-davanti*.030,[0,0,0],.003);q.b(.062,h+.05,.014,LEGNO,a-s*.022,0,davanti*.054,[0,0,0],.005)});
  q.b(w,.07,.10,LEGNO,w/2,h-.07,0,[0,0,0],.005);q.b(w+.10,.062,.014,LEGNO,w/2,h-.012,davanti*.054,[0,0,0],.005);q.b(w-.1,.012,.16,MARMO,w/2,.001,0,[0,0,0],.003)});
telaio('chiesa',.92,2.16,0,7.50,CH-.055);anta('chiesa',.78,2.05,-1.30,8.345,CH+.02,{maniglione:true});   /* verso lo Studio, aperta contro il portico */
telaio('est',1.11,2.12,-Math.PI/2,EM+.06,-3.47,{davanti:1});anta('est',.97,2.0,-Math.PI/2,EM+.06,-3.40);   /* a levante, chiusa */
telaio('chiesa',.77,1.80,0,-7.10,CH-.2);anta('chiesa',.63,1.68,0,-7.03,CH-.2);   /* chiesa */
/* cornice bianca della porta della chiesa, con i rilievi a fiore e a rombo */
{const C=pezzi(),z=CH+.02,CAL={c:0xe4dfd3,r:.9,u:.5,p:.3};[-7.23,-6.20].forEach(x=>{C.b(.25,1.86,.05,CAL,x,0,z,[0,0,0],.012);C.b(.28,.16,.075,CAL,x,0,z,[0,0,0],.012);C.b(.29,.30,.065,CAL,x,1.84,z,[0,0,0],.014);
    /* riquadro scolpito in alto e rombo a metà, come nella foto: piastrine una sull'altra, con gli spigoli morbidi */
    C.b(.215,.225,.014,CAL,x,1.88,z+.034,[0,0,0],.004);for(let i=0;i<3;i++)for(let j=0;j<3;j++){const a=x-.066+i*.066,y=1.9265+j*.066;C.b(.044,.044,.014,CAL,a+.022,y,z+.044,[0,0,Math.PI/4],.005);C.agg(new THREE.SphereGeometry(.011,8,6),CAL,a,y+.031,z+.052)}
    C.con(x,1.09,z+.026,0,q=>{const d=(w,t)=>{const g=new THREE.ExtrudeGeometry(new THREE.Shape([[0,-w*1.45],[w,0],[0,w*1.45],[-w,0]].map(v=>new THREE.Vector2(...v))),{depth:t,bevelEnabled:true,bevelThickness:.004,bevelSize:.004,bevelSegments:2});q.agg(g,CAL,0,0,0)};d(.072,.012);d(.050,.026);d(.022,.038)})});
  C.b(1.28,.24,.05,CAL,-6.715,1.86,z,[0,0,0],.012);C.b(1.36,.05,.10,CAL,-6.715,2.12,z+.01,[0,0,0],.01);C.b(.17,.27,.08,CAL,-6.715,1.845,z,[0,0,0],.02);su('chiesa',C.mesh())}

/* ---------- scala ---------- */
{const p=pezzi(),w=SC.z1-SC.z0,z=(SC.z0+SC.z1)/2,PA=.2945,AL=.1725,X=2.80;
  for(let i=0;i<17;i++){const x=X+PA*i,y=AL*(i+1),l=i<16?PA+.05:.45;p.b(.02,AL-.015,w,ALZATA,x+.03,y-AL,z);p.b(l,.032,w,SCALINO,x-.005+l/2,y-.032,z,[0,0,0],.007)}
  /* corrimano tondo color avorio, con la pinza nera in basso */
  const m=x=>.95+.5857*(x-3.0);p.tubo([[3.0,m(3.0),SC.z1-.09],[5.3,m(5.3),SC.z1-.09],[7.6,m(7.6),SC.z1-.09]],.027,AVORIO,8);[3.3,4.7,6.1,7.4].forEach(x=>p.tubo([[x,m(x)-.01,SC.z1-.09],[x,m(x)-.07,SC.z1-.05],[x,m(x)-.07,SC.z1]],.009,NERO,10));su('sud',p.mesh())}

/* ---------- pozzo ---------- */
const POZZO=[],cx=-1.33,cz=-1.255;
{const C=new THREE.MeshStandardNodeMaterial({roughness:.95}),n=N(W.mul(2.3)).add(N(W.mul(9)).mul(.5)).toVar(),Y=T.normalWorld.y;C.colorNode=T.vec4(mix(mix(vec3(.37,.36,.33),vec3(.25,.245,.225),smoothstep(-.3,.6,n.add(N(W.mul(34)).mul(.55)))),vec3(.17,.195,.09),smoothstep(.10,.34,n.add(N(W.mul(27)).mul(.45)).add(Y.oneMinus().mul(.5)).sub(.14)).mul(.85)),1);C.normalNode=T.bumpMap(N(W.mul(38)).mul(.003).add(n.mul(.004)));
  POZZO.push(metti(S,new THREE.LatheGeometry([[1.10,-.02],[1.108,.10],[1.105,.185],[1.09,.205],[1.06,.212],[.001,.215]].map(q=>new THREE.Vector2(...q)),72).translate(cx,0,cz),C));
  /* coperchio di lamiera: vernice avorio e ruggine */
  const R=new THREE.MeshStandardNodeMaterial({roughness:.7,metalness:.15}),r=N(W.mul(2.6)).add(N(W.mul(8)).mul(.6)).add(N(W.mul(31)).mul(.28)).toVar();R.colorNode=T.vec4(mix(vec3(.52,.49,.43),mix(vec3(.42,.185,.08),vec3(.22,.10,.06),smoothstep(.2,.8,r)),smoothstep(-.08,.16,r)),1);R.normalNode=T.bumpMap(smoothstep(-.08,.16,r).mul(.002));
  const p=(w,h,d,x,y,z)=>POZZO.push(metti(S,M.uvMetri(new THREE.BoxGeometry(w,h,d).translate(x,y+h/2,z)),R));p(1.19,.012,1.19,-1.345,.258,-1.262);[[-.585,0],[.585,0]].forEach(([a])=>{p(.02,.045,1.19,-1.345+a,.214,-1.262);p(1.19,.045,.02,-1.345,.214,-1.262+a)});
  const q=pezzi();q.tubo([[-1.9,.272,-1.30],[-1.9,.31,-1.30],[-1.9,.31,-1.20],[-1.9,.272,-1.20]],.008,FERRO,12);[-.95,-1.55].forEach(z=>q.c(.014,.09,FERRO,-.765,.268,z,{rot:[0,Math.PI/2,0]}));
  /* base di colonna rovesciata, con la pianta; mattone e legnetto */
  q.t([[.198,0],[.205,.045],[.193,.10],[.168,.125],[.176,.165],[.165,.215],[.10,.245],[0,.25]],SASSO,-.49,.212,cz,1,{seg:26});q.b(.12,.035,.09,COTTO,-1.62,.213,-.36,[.4,0,0],.004);q.b(.34,.02,.05,{c:0x6b5a48,r:.9,g:[.6,0,0]},-.78,.275,-.75,[.9,0,0]);POZZO.push(q.mesh())}

/* ---------- nicchia: mensola a gradini e vaso con gli anelli (foto 21, 24, 38) ---------- */
{const p=pezzi(),c=(NIC[0]+NIC[1])/2,z=CH-.13,R={c:0x54291b,r:.5,u:.5,p:.35},R2={c:0x3f1d13,r:.55,u:.5,p:.3},B={c:0xe6e2dc,r:.22,u:.25,p:.12},Y=1.444;
  /* piedistallo: zoccolo, guscio, dado con le baccellature, collarino, piano a due gradini */
  p.b(.47,.050,.285,R,c,Y,z,[0,0,0],.007);p.b(.435,.026,.262,R,c,Y+.050,z,[0,0,0],.010);p.b(.36,.165,.215,R2,c,Y+.076,z,[0,0,0],.004);
  for(let i=0;i<7;i++)p.c(.0185,.135,R,c-.147+i*.049,Y+.091,z+.104,{seg:12});[1,-1].forEach(s=>{for(let i=0;i<4;i++)p.c(.0185,.135,R,c+s*.176,Y+.091,z-.075+i*.049,{seg:12})});
  p.b(.385,.018,.236,R,c,Y+.241,z,[0,0,0],.006);p.b(.415,.028,.255,R,c,Y+.259,z,[0,0,0],.009);p.b(.44,.024,.272,R,c,Y+.287,z,[0,0,0],.006);
  /* vaso: corpo bianco marmorizzato di rosa, collo stretto con il labbro */
  const y=Y+.311,CORPO={c:0xd9c8c2,r:.2,u:.8,p:.1};p.t([[0,0],[.050,0],[.054,.006],[.052,.014],[.060,.026],[.072,.046],[.0795,.072],[.079,.096],[.071,.122],[.057,.148],[.044,.170],[.036,.190],[.0325,.210],[.0325,.226],[.038,.242],[.041,.249],[.038,.252],[.030,.246],[.027,.225],[0,.215]],CORPO,c,y,z,1,{seg:40});
  const an=(x,yy,rx,ry,a=0,b=6.283,r=.0066)=>{const n=40,L=[];for(let i=0;i<=n;i++){const t=a+(b-a)*i/n;L.push([c+x+rx*Math.cos(t),yy+ry*Math.sin(t),z+.002*Math.sin(t*3)])}p.tubo(L,r,B,n*2)};
  an(0,2.216,.047,.052);an(0,2.070,.073,.086,-.85,Math.PI+.85);[1,-1].forEach(s=>{an(s*.086,1.987,.045,.047);an(s*.083,1.852,.021,.029)});[[0,2.166],[.060,2.023],[-.060,2.023]].forEach(([x,yy])=>p.agg(new THREE.SphereGeometry(.0125,14,10),B,c+x,yy,z));SACRO.push(p.mesh())}
/* toccandoli si apre la scheda. Il materiale è tutto loro: l'evidenziazione colora il materiale, e con quello in comune si tingeva di rosso ogni oggetto della stanza (giro 208) */
[['pozzo',POZZO,[2.3,.6,2.3]],['nicchia',SACRO,[1.3,2.2,.5]]].forEach(([k,L,sz])=>{const suoi=new Map();L.forEach(o=>{if(!suoi.has(o.material))suoi.set(o.material,o.material.clone());o.material=suoi.get(o.material)});M.selezionabile?.({traverse:f=>L.forEach(f)},{k,sz})});

/* ---------- finestre: inferriata, infissi alti ---------- */
{const F=PX.chiesa,z=CH-.03;for(let i=0;i<6;i++)F.c(.011,1.27,FERRO,4.70+i*.122,1.95,z,{seg:8});[2.08,2.35,2.84,3.09].forEach(y=>F.b(.77,.032,.008,FERRO,5.005,y,z+.012));
  F.b(.74,.07,.05,LEGNO,5.005,1.96,CH-.2);F.b(.74,.07,.05,LEGNO,5.005,3.14,CH-.2);[4.665,5.005,5.345].forEach(x=>F.b(.07,1.25,.05,LEGNO,x,1.96,CH-.2));su('chiesa',vetro(.75,1.27,5.005,1.95,CH-.21,0));
  /* davanzali e telai: a = lungo il muro, pt porta nel mondo, ry = da che parte guarda */
  const AL={ovestA:pezzi(),sudA:pezzi()},fin=(id,a0,a1,y0,y1,pt,ry,{grata=false,chiusa=false,legno=LEGNO}={})=>{const F=AL[id]||PX[id],w=a1-a0,c=(a0+a1)/2,[x,zz]=pt(c,-.11);F.con(x,y0,zz,ry,q=>{const h=y1-y0;[[-w/2+.035,.07],[w/2-.035,.07],...(w>.8?[[0,.06]]:[])].forEach(([a,l])=>q.b(l,h,.05,legno,a,0,0));[0,h-.07].forEach(y=>q.b(w,.07,.05,legno,0,y,0));
      if(chiusa)for(let i=0;i<9;i++)q.b(w-.1,.055,.02,{c:0x9a5a26,r:.6,g:[.5,0,0]},0,.09+i*(h-.18)/9,.02,[0,.5,0]);if(grata){for(let i=0;i<7;i++)q.c(.009,h,FERRO,-w/2+.08+i*(w-.16)/6,0,.15,{seg:6});[.25,.5,.75].forEach(k=>q.b(w,.02,.008,FERRO,0,h*k,.15))}});
    const [x2,z2]=pt(c,-.125);su(id,vetro(w,y1-y0,x2,y0,z2,ry));const [x3,z3]=pt(c,-.02);F.b(w+.08,.05,.22,{c:0xa8977a,r:.95,u:.7},x3,y0-.05,z3,[ry])};
  fin('chiesa',-.83,.40,4.86,6.88,(a,e)=>[a,CH+e],0);FIN.ovest.forEach(([a,b,c,d])=>fin('ovestA',a,b,c,d,(q,e)=>[AO+e,q],Math.PI/2));FIN.sud.forEach(([a,b,c,d])=>fin('sudA',a,b,c,d,(q,e)=>[q,SE+.02-e],Math.PI));
  FIN.est.forEach(([a,b,c,d],i)=>fin('est',a,b,c,d,(q,e)=>[AE-e,q],-Math.PI/2,{chiusa:i===2}));FIN.sudA.forEach(([a,b,c,d])=>fin('sud',a,b,c,d,(q,e)=>[q,AS-e],Math.PI,{grata:true}));
  /* porta del torrino sul terrazzo, chiusa */
  PX.sud.b(.85,2.05,.05,LEGNO,7.675,TERR,3.44);[7.29,7.675,8.06].forEach(x=>PX.sud.b(.07,1.95,.02,LEGNOS,x,TERR+.05,3.405));[.05,1.0,1.93].forEach(y=>PX.sud.b(.80,.07,.02,LEGNOS,7.675,TERR+y,3.405));
  su(['ovestA'],AL.ovestA.mesh());su(['sudA','ovestA'],AL.sudA.mesh())}

/* ---------- lastrone, rocchi di colonna, pietre, bancale (rifatti al giro 208 sulle foto 19, 20, 58, 59) ---------- */
{/* pietra antica: calcare chiaro e dorato, licheni grigi e quasi neri a macchie tonde, croste bianche, fori; verde dove tocca terra */
  const PIETRA=new THREE.MeshStandardNodeMaterial({roughness:.97});{const n=N(W.mul(3.3)).toVar(),n2=N(W.mul(11)).toVar(),f=N(W.mul(47)).toVar(),g=N(W.mul(120)).toVar(),y=M.posStanza.y,sopra=smoothstep(-.2,.9,T.normalWorld.y),
      lich=smoothstep(-.10,.55,n2.add(n.mul(.7)).add(f.mul(.45)).add(g.mul(.18)).add(sopra.mul(.20)).sub(.06)),nero=smoothstep(.22,.62,N(W.mul(23)).add(f.mul(.55)).add(g.mul(.2)).add(lich.mul(.22)).sub(.10)),bianco=smoothstep(.24,.62,N(W.mul(21).add(9)).add(f.mul(.55)).sub(n.mul(.25))),buchi=smoothstep(.36,.60,f.add(N(W.mul(26)).mul(.6))),verde=smoothstep(.34,.10,y.add(n2.mul(.10)).add(n.mul(.06))).mul(smoothstep(-.2,.3,n2.add(f.mul(.5)))),caldo=smoothstep(.15,.6,N(W.mul(2.1).add(31)).add(n2.mul(.35)));
    PIETRA.colorNode=T.vec4(mix(mix(mix(mix(mix(mix(vec3(.40,.355,.285),vec3(.50,.465,.395),smoothstep(-.4,.5,n)),vec3(.52,.385,.235),caldo.mul(.55)),vec3(.235,.225,.20),lich.mul(.72)),vec3(.085,.082,.074),nero.mul(.45)),vec3(.60,.585,.54),bianco.mul(.40)),vec3(.10,.115,.04),verde.mul(.75)).mul(g.mul(.12).add(.80)).mul(buchi.mul(.42).oneMinus()),1);
    PIETRA.normalNode=T.bumpMap(f.mul(.0045).add(g.mul(.0012)).add(n2.mul(.006)).sub(buchi.mul(.007)).add(bianco.mul(.0012)))}PIETRA.userData.riflette=[.40,.37,.31];
  /* rocchio: cilindro di cento spicchi con il fusto appena panciuto, sbreccato sugli spigoli e con le teste rotte; seme: ogni rocchio è diverso. testa: quanto è spezzata la prima testa (metri) */
  const rocchio=(x,y,z,r,l,ry,seme,{testa=.03,giro=0}={})=>{const NS=64,NL=26,NT=7,p=[],ix=[],riga=(ray,t,k)=>{for(let i=0;i<=NS;i++){const a=i/NS*Math.PI*2+giro,c=Math.cos(a),s=Math.sin(a),
          big=rum(c*1.3+seme,s*1.3,t*2.1),med=rum(c*3.1+seme,s*3.1+4,t*7),fin=rum(c*9+seme,s*9,t*23),capo=Math.min(t,l-t),sb=Math.max(0,1-capo/.055),
          R=ray*(1+.012*Math.sin(Math.PI*t/l)+big*.022+med*.014+fin*.006-sb*sb*(.06+.10*Math.max(0,rum(c*2.3+seme*2,s*2.3,t<l/2?3:8)))),rott=(t<l/2?-1:1)*(k?k*(rum(c*ray*9+seme,s*ray*9,t<l/2?1:6)*(t<l/2?testa:.022)+rum(c*ray*27,s*ray*27+seme,2)*.007):0);
          p.push(R*c,R*s,t-l/2+rott)}};
      const ring=[];for(let j=NT;j>=1;j--)ring.push([r*(1-j/NT)**.8,0,1]);for(let j=0;j<=NL;j++)ring.push([r,l*(.5-.5*Math.cos(Math.PI*j/NL)),j===0||j===NL?1:0]);for(let j=1;j<=NT;j++)ring.push([r*(1-j/NT)**.8,l,1]);ring.forEach(q=>riga(Math.max(q[0],.0005),q[1],q[2]));
      for(let j=0;j<ring.length-1;j++)for(let i=0;i<NS;i++){const a=j*(NS+1)+i,b=a+NS+1;ix.push(a,a+1,b,a+1,b+1,b)}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
      /* la cucitura: la stessa normale ai due capi */const q=g.attributes.normal;for(let j=0;j<ring.length;j++){const a=j*(NS+1),b=a+NS;for(let c=0;c<3;c++){const v=(q.getComponent(a,c)+q.getComponent(b,c))/2;q.setComponent(a,c,v);q.setComponent(b,c,v)}}
      g.rotateY(ry);g.translate(x,y,z);g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(p.length/3*2),2));return metti(S,g,PIETRA)};
  rocchio(3.03,.352,-4.87,.172,.82,-.13,3.1,{testa:.05});rocchio(3.42,.345,-4.89,.160,.79,-.03,7.7,{testa:.03,giro:1});rocchio(3.24,.640,-4.84,.186,.84,-.12,12.3,{testa:.075,giro:2});rocchio(3.79,.350,-4.91,.166,.80,-.04,21.9,{testa:.035,giro:.5});
  /* due capitelli rotti, ridotti a sassi */
  const sasso=(w,h,d,x,y,z,seme)=>{const g=new THREE.SphereGeometry(1,40,28),q=g.attributes.position,e=v=>Math.sign(v)*Math.abs(v)**.55;for(let i=0;i<q.count;i++){const X=q.getX(i),Y=q.getY(i),Z=q.getZ(i),k=1+rum(X*1.6+seme,Y*1.6,Z*1.6)*.20+rum(X*4+seme,Y*4,Z*4)*.09+rum(X*11,Y*11+seme,Z*11)*.03;q.setXYZ(i,e(X)*w/2*k,Math.max(-.48,e(Y)*.5*k)*h,e(Z)*d/2*k)}g.computeVertexNormals();metti(S,g.translate(x,y+h*.48,z),PIETRA)};
  sasso(.30,.40,.31,2.66,.0,-5.18,31);sasso(.28,.29,.30,2.70,.0,-4.70,47);
  /* lastrone di cemento contro la chiesa: chiaro e macchiato sopra, muschio sul bordo e sui fianchi */
  const CEM=new THREE.MeshStandardNodeMaterial({roughness:.95});{const n=N(W.mul(1.6)).toVar(),n2=N(W.mul(6.5)).toVar(),f=N(W.mul(40)).toVar(),su_=smoothstep(.5,.9,T.normalWorld.y),L=M.posStanza,orlo=smoothstep(.16,.0,T.min(T.min(L.x.sub(.09),float_(2.39).sub(L.x)),float_(-4.32).sub(L.z)).add(n2.mul(.05)));
    CEM.colorNode=T.vec4(mix(mix(mix(vec3(.47,.455,.415),vec3(.585,.57,.53),smoothstep(-.35,.5,n.add(n2.mul(.5)))),vec3(.30,.285,.245),smoothstep(.15,.6,n2.add(n.mul(.4)).add(f.mul(.2)))),vec3(.085,.10,.03),T.max(su_.oneMinus().mul(.75),orlo.mul(.9)).mul(smoothstep(-.45,.25,n2.add(f.mul(.6))))).mul(f.mul(.06).add(1)),1);CEM.normalNode=T.bumpMap(f.mul(.0022).add(n2.mul(.003)))}CEM.userData.riflette=[.5,.48,.44];
  {const g=new THREE.BoxGeometry(2.3,.335,1.10,28,4,14),q=g.attributes.position;for(let i=0;i<q.count;i++){const X=q.getX(i),Y=q.getY(i),Z=q.getZ(i),b=Math.max(0,Math.abs(X)-1.10)+Math.max(0,Z-.50);q.setXYZ(i,X+rum(X*3,Y*6,Z*3)*.010*(Math.abs(X)>1.14?1:0),Y+rum(X*2.3+3,7,Z*2.3)*.006+(Y>.16?-b*.16:0),Z+(Z>.54?rum(X*4+2,Y*7,1)*.012:0))}g.computeVertexNormals();metti(S,M.uvMetri(g.translate(1.24,.1675,-4.87)),CEM)}
  const P=pezzi(),L={c:0x6d5a45,r:.95,u:.9,g:[.7,0,0]},L2={c:0x54453a,r:.96,u:1,g:[.6,0,0]};[-4.53,-4.72,-4.91,-5.10,-5.28].forEach((z,i)=>P.b(i===0?.72:1.10,.022,.105,i%2?L2:L,i===0?3.61:3.42,.145,z,[i===0?.02:0,0,0],.003));[2.95,3.42,3.88].forEach(x=>P.b(.095,.078,.84,L2,x,.065,-4.9,[0,0,0],.004));[-4.53,-4.9,-5.28].forEach(z=>P.b(1.10,.022,.10,L,3.42,.042,z,[0,0,0],.003));
  /* schegge di legno marcio cadute davanti */
  for(let i=0;i<9;i++)P.b(.16+.05*(i%3),.010,.030+.008*(i%2),i%2?L:L2,2.96+i*.055,.002+.012*(i%4),-4.44+.022*(i%5),[.35*Math.sin(i*2.1),.10*Math.sin(i),.10*Math.cos(i*3)]);
  /* bottiglia di terracotta sullo spigolo del lastrone */
  P.t([[0,0],[.050,.001],[.056,.012],[.058,.06],[.0575,.125],[.052,.150],[.036,.170],[.021,.182],[.0165,.198],[.017,.214],[.021,.226],[.0215,.233],[.018,.235],[.014,.228],[.0125,.21],[0,.205]],COTTO,2.28,.335,-5.16,1,{seg:32});P.mesh()}

/* ---------- vasi sui davanzali ---------- */
{const V=pezzi(),G=[[.10,0],[.165,0],[.172,.02],[.165,.045],[.215,.08],[.272,.16],[.297,.235],[.290,.28],[.255,.34],[.222,.385],[.235,.41],[.257,.44],[.245,.45],[.212,.425],[.20,.39],[.18,.30],[0,.29]];
  V.t(G,ARANCIO,-3.715,.40,.115,1,{seg:34});V.t(G,ARANCIO,-1.36,.40,1.12,.86,{seg:34});
  V.t([[.115,0],[.118,.015],[.11,.035],[.06,.05],[.042,.07],[.048,.09],[.10,.11],[.17,.15],[.21,.215],[.222,.265],[.235,.285],[.232,.295],[.212,.29],[.20,.262],[0,.255]],AVORIO,-3.70,.40,-2.63,1,{seg:34});V.c(.196,.012,{c:0x2c2018,r:1,u:.5},-3.70,.648,-2.63,{seg:22});
  for(let i=0;i<4;i++)V.con(-3.70,.40,-2.63,i*Math.PI/2+.4,q=>{q.tubo([[.215,.27,0],[.262,.285,0],[.285,.25,0],[.262,.205,0],[.222,.20,0]],.010,AVORIO,16);for(let j=0;j<4;j++)q.agg(new THREE.SphereGeometry(.02,6,5),AVORIO,.20-j*.012,.245-j*.022,.02*(j%2?1:-1))});
  [[-1.13,.40,.98],[-3.72,.40,-1.18],[6.86,.18,-5.18],[6.9,.42,-.72],[5.05,.497,2.86]].forEach(([x,y,z])=>V.t([[.034,0],[.036,.004],[.046,.06],[.05,.10],[.045,.10],[.04,.05],[0,.02]],COTTO,x,y,z,1,{seg:16}));V.mesh()}

/* ---------- pluviali neri con l'imbuto ---------- */
{const P=pezzi(),pl=(x,z,y0,y1)=>{P.c(.05,y1-y0,NERO,x,y0,z,{seg:16});for(let y=y0+.7;y<y1-.3;y+=1.45){P.c(.058,.035,NERO,x,y,z,{seg:16});P.b(.02,.02,.10,NERO,x,y+.01,z)}P.t([[.05,0],[.056,.02],[.125,.235],[.132,.24],[.132,.27],[.12,.27],[.05,.05]],NERO,x,y1-.02,z,1,{seg:20})};
  pl(6.52,CH+.09,.05,3.45);pl(6.50,SE-.09,.05,3.42);pl(OE+.09,SE-.09,.05,3.3);P.mesh();pl(3.38,AS-.09,TERR,10.1);su('sud',P.mesh())}

/* ---------- panche di legno ---------- */
const panca=(id,x,z,ry,l)=>{const P=pezzi();P.con(x,0,z,ry,q=>{   /* a muro in z = 0, si siede verso +z */
  [.17,.285,.40,.515].forEach((d,i)=>q.b(l,.03,.095,PANCA,0,.45,d+.02,[0,i===3?.06:0,0],.005));q.b(l-.1,.07,.03,PANCA,0,.375,.50);[[.62,.115],[.83,.08]].forEach(([y,d])=>q.b(l,.10,.025,PANCA,0,y,d,[0,-.14,0],.005));
  [-l/2+.12,0,l/2-.12].forEach(a=>{q.b(.045,.52,.055,PANCA,a,.44,.075,[0,-.14,0]);const s=new THREE.Shape([[.08,0],[.50,0],[.50,.05],[.42,.15],[.43,.27],[.56,.37],[.56,.45],[.08,.45]].map(v=>new THREE.Vector2(...v))),g=new THREE.ExtrudeGeometry(s,{depth:.04,bevelEnabled:false});g.rotateY(-Math.PI/2);g.translate(.02,0,0);q.agg(g,PANCA,a,0,0)})});su(id,P.mesh())};
panca('ovest',OM+.02,1.70,Math.PI/2,2.28);panca('sud',5.46,SM-.02,Math.PI,2.28);

/* ---------- lampade incassate, placche cieche, pannello arrotolabile, ferri, cartelli ---------- */
/* vetro opalino: spento è verde scuro (foto), acceso è più chiaro al centro */
const ACCESO=new THREE.MeshStandardNodeMaterial({color:0x2c3a33,roughness:.16,emissive:0xffe2b8,emissiveIntensity:0});ACCESO.userData.accesa=2.6;
{const P=pezzi(),CORN={c:0xd8d4ca,r:.45,u:.35,p:.2},VITE={c:0x77736a,r:.35,m:.7},PLACCA={c:0x8d9089,r:.5,m:.25,u:.5,p:.3},inc=(Q,x,y,z,ry,f)=>Q.con(x,y,z,ry,f);
  /* x, z sul filo del muro; ry: da che parte guarda */
  [['sud',-1.51,.60,SM,Math.PI],['sud',5.25,.53,SM,Math.PI],['ovest',OM,.55,2.06,Math.PI/2],['est',EM,.69,-4.42,-Math.PI/2],['est',EM,.70,2.46,-Math.PI/2],['sud',-7.08,.70,CS,Math.PI]].forEach(([id,x,y,z,ry])=>{inc(PX[id],x,y,z,ry,q=>{
      [-1,1].forEach(s=>{q.b(.036,.255,.010,CORN,s*.1095,-.1275,.004,[0,0,0],.003);q.b(.183,.036,.010,CORN,0,s>0?.0915:-.1275,.004,[0,0,0],.003);[-1,1].forEach(t=>q.c(.0055,.004,VITE,s*.1095,t*.1095,.009,{seg:10,rot:[0,Math.PI/2,0]}));
        q.b(.004,.183,.018,LEGNOS,s*.0905,-.0915,-.004);q.b(.183,.004,.018,LEGNOS,0,s>0?.0875:-.0915,-.004)})});
    const o=metti(S,new THREE.PlaneGeometry(.186,.186).rotateY(ry).translate(x+Math.sin(ry)*.004,y,z+Math.cos(ry)*.004),ACCESO,false);o.castShadow=false;o.name='faretti';su(id,o)});
  /* sui pilastri di fronte le stesse scatole sono chiuse da una placca di metallo */
  [[.81,.50,SI,0],[OI,.51,-3.46,-Math.PI/2],[EI,.50,1.19,Math.PI/2]].forEach(([x,y,z,ry])=>inc(P,x,y,z,ry,q=>{q.b(.235,.20,.006,PLACCA,0,-.10,.003,[0,0,0],.002);[-1,1].forEach(s=>[-1,1].forEach(t=>q.c(.006,.004,VITE,s*.100,t*.082,.005,{seg:10,rot:[0,Math.PI/2,0]})))}));
  /* luci di emergenza, lunghe e bianche, in alto */
  const EME=(Q,x,y,z,ry,w=.56)=>inc(Q,x,y,z,ry,q=>{q.b(w,.15,.035,{c:0xc9c6bd,r:.5,u:.35,p:.4},0,0,.017,[0,0,0],.008);q.b(w-.05,.10,.012,{c:0xe9e7df,r:.35,u:.2},0,.025,.038,[0,0,0],.005)});
  EME(PX.sud,.41,1.96,SM,Math.PI);EME(PX.chiesa,7.96,2.30,CH,0);EME(PX.ovest,CO,2.06,-4.72,Math.PI/2);EME(PX.sud,VE.x0,2.36,4.45,Math.PI/2,.50);
  /* prese e interruttori */
  const PRESA=(Q,x,y,z,ry)=>inc(Q,x,y,z,ry,q=>{q.b(.118,.078,.012,BIANCO,0,0,.006,[0,0,0],.004);q.b(.068,.045,.004,{c:0x55554f,r:.5},0,.0165,.0125,[0,0,0],.002)});
  PRESA(PX.chiesa,-7.60,.40,CH,0);PRESA(PX.est,EM,.58,-3.76,-Math.PI/2);PRESA(PX.sud,VE.x0,.40,3.55,Math.PI/2);PRESA(PX.sud,7.95,.58,SM,Math.PI);
  PX.sud.con(8.15,0,SM-.10,Math.PI-.06,q=>{q.b(.86,.07,.16,ACCIAIO,0,0,0,[0,0,0],.01);q.b(.80,1.98,.006,BIANCO,0,.07,0);q.b(.80,.72,.007,{c:0x7d9a4a,r:.6},0,1.0,.001);q.b(.80,.10,.007,{c:0x22302a,r:.6},0,1.78,.001);q.b(.82,.03,.03,ACCIAIO,0,2.04,0)});
  /* scala di ferro arrugginita con la catena, appesa nel vestibolo */
  const R={c:0x4d2a1c,r:.95,u:1,p:.2};PX.sud.con(VE.x0+.22,2.95,4.9,.5,q=>{[0,.26].forEach(a=>q.b(.03,.03,.62,R,a,0,0));[-.24,0,.24].forEach(z=>q.b(.30,.03,.03,R,.13,.01,z));for(let i=0;i<9;i++)q.agg(new THREE.TorusGeometry(.02,.005,5,9),R,.13,-.03-i*.034,.2,[i%2*Math.PI/2,0,0])});
  /* uscite di sicurezza */
  const V={c:0x0f7a4a,r:.45,u:.1,p:.2},C=(P,x,y,z,ry)=>P.con(x,y,z,ry,q=>{q.b(.31,.155,.008,BIANCO,0,0,0);q.b(.30,.145,.010,V,0,.005,0);q.b(.055,.10,.012,BIANCO,-.10,.028,0);q.b(.07,.014,.012,BIANCO,-.025,.072,0);q.b(.022,.022,.012,BIANCO,.055,.112,0);q.b(.02,.055,.012,BIANCO,.06,.06,0,[0,0,.35]);q.b(.055,.012,.012,BIANCO,.06,.085,0,[0,0,-.4]);q.b(.05,.014,.012,BIANCO,.045,.045,0,[0,0,.5]);q.b(.05,.014,.012,BIANCO,.09,.042,0,[0,0,-.7])});
  C(PX.chiesa,-5.0,1.62,CH+.006,0);C(PX.sud,6.95,1.7,SM-.008,Math.PI);
  P.mesh()}
A.mesh();Object.entries(PX).forEach(([id,P])=>su(id,P.mesh()));

/* ---------- divano di pelle a due posti (Sketchfab) ---------- */
modello('divano',m=>{m.position.set(-.10,0,SM-.05);m.rotation.y=Math.PI});

/* ---------- erba: sul ceppo del pozzo, tra i rocchi e ai piedi dei muri ---------- */
{let q=5;const r=()=>(q=q*16807%2147483647)/2147483647,E=[[-.52,.44,-1.22,1.7],[-.46,.44,-1.30,1.4],[3.98,0,-4.62,1.3],[2.50,0,-4.28,1.1],[4.45,0,-5.25,1.2],[5.6,0,-5.25,1.1],[-3.2,0,-4.0,1.3],[-3.25,0,-3.6,1.1],[-.35,0,-2.45,1.2],[-.1,0,-2.1,1.1],[-.0,0,-1.5,1.1],[.2,0,-.75,1.0],[-3.1,0,-2.4,1.0],[1.0,0,.55,.9],[-.15,0,-1.05,1.2]];
for(let c=0;c<3;c++)modello('weed_plant_02',m=>{[...m.children].forEach((o,i)=>{const e=E[c*5+i];if(!e)return o.removeFromParent();o.position.set(e[0],e[1],e[2]);o.rotation.set(0,r()*6.3,0);o.scale.setScalar(e[3]*(.55+r()*.25))})})}
return {LUCI:[ACCESO]}}
