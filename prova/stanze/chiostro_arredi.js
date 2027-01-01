/* Oggetti del Chiostro (giro 206): porta antincendio e porte, scala, davanzali, pozzo, nicchia con il vaso, rocchi, vasi, panche, pluviali, lampade, infissi alti.
   Posti e misure dallo scan, forme rifatte. Il divano è un modello di Sketchfab (prova/modelli/divano, crediti in prova/texture/FONTI.md) */
export default function(M,{LUCE,FIN,SACRO,NIC,FARETTI}){
const {THREE,S,TSL:T,metti,pezzi,modello}=M,{vec3,mix,smoothstep}=T,N=T.mx_noise_float,W=T.positionWorld,
  {OE,OI,OM,EE,EI,EM,SE,SI,SM,CH,CO,CS,TERR,AO,ASX,AE,AS,HC,VE,SC,ARCHI,PORT1,PORT2}=LUCE;
const MARMO={c:0xd6cbb8,r:.42,u:.35,p:.35},SCALINO={c:0xc9b69a,r:.45,u:.4,p:.3},ALZATA={c:0xe9e3d6,r:.8,u:.4,p:.2},BATT={c:0xb29a78,r:.6,u:.5,p:.5},LEGNO={c:0x6c4835,r:.5,u:.4,p:.35,g:[.5,0,0]},PANCA={c:0x6f4f3d,r:.55,u:.6,p:.4,g:[.6,0,0]},
  NERO={c:0x17181a,r:.45,u:.3,p:.4},FERRO={c:0x2b2a2a,r:.55,m:.5,u:.5,p:.3},ACCIAIO={c:0xb9bcbd,r:.3,m:.85,u:.3,p:.1},VERDE={c:0x7f9f9d,r:.38,u:.22,p:.15},VERDES={c:0x6b8c8b,r:.42,u:.25,p:.2},BIANCO={c:0xe8e6e0,r:.5,u:.3,p:.3},
  COTTO={c:0xb0653f,r:.75,u:.5,p:.3},ARANCIO={c:0xb4551c,r:.24,u:.35,p:.25},AVORIO={c:0xe4dbc2,r:.4,u:.45,p:.3},SASSO={c:0x8d8675,r:.95,u:.9,p:.3},SASSOS={c:0x6f6a5d,r:.96,u:1,p:.3},CEMENTO={c:0x94918a,r:.95,u:.9,p:.3};
const A=pezzi();

/* ---------- davanzali di marmo e soglie degli archi ---------- */
const davanzali=(L,f)=>L.forEach(([p,q,,,d])=>f((p+q)/2,q-p,d));
davanzali(ARCHI.sud,(c,w,d)=>A.b(w+.05,.045,SI-SE-(d<.3?-.07:.10),MARMO,c,d-.045,(SE+SI)/2+(d<.3?0:.03),[0,0,0],.008));
davanzali(ARCHI.ovest,(c,w,d)=>A.b(OE-OI-(d<.3?-.07:.06),.045,w+.05,MARMO,(OE+OI)/2-(d<.3?0:.02),d-.045,c,[0,0,0],.008));
davanzali(ARCHI.est,(c,w,d)=>A.b(EI-EE-(d<.3?-.07:.06),.045,w+.05,MARMO,(EE+EI)/2+(d<.3?0:.02),d-.045,c,[0,0,0],.008));
/* battiscopa di pietra lungo i muri interni */
{const g=(x0,z0,x1,z1)=>A.b(Math.hypot(x1-x0,z1-z0),.10,.03,BATT,(x0+x1)/2,0,(z0+z1)/2,[-Math.atan2(z1-z0,x1-x0)]);
  g(OM,SM,PORT1[0]-.24,SM);g(PORT1[1]+.24,SM,EM,SM);g(OM,CS,OM,-.85);g(OM,.07,OM,SM);g(EM,CH,EM,-3.5);g(EM,-2.33,EM,SM);g(CO,CS,OM,CS);g(CO,CH,-7.34,CH);g(-6.1,CH,OI,CH);g(EI,CH,7.42,CH);g(8.5,CH,EM,CH);
  [[OI,2.88],].length;ARCHI.sud.reduce((a,[p,q,,,d])=>{if(d<.3){g(a,SI,p,SI);return q}return a},OI);g(ARCHI.sud[5][1],SI,EI,SI);g(OI,ARCHI.ovest[0][1],OI,SI);g(EI,ARCHI.est[0][1],EI,SI);
  g(VE.x0,VE.z0,VE.x0,VE.z1);g(VE.x1,PORT2[1]+.2,VE.x1,VE.z1);g(VE.x0,VE.z1,1.2,VE.z1);g(2.37,VE.z1,VE.x1,VE.z1)}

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
  {const o=C.mesh();o.name='porta_antincendio';o.userData.senzaLuce=true}   /* un'anta non scurisce il muro a cui è appoggiata: nel calcolo della luce non c'è */
  /* oltre la porta: l'armadio bianco e due porte di legno lungo il corridoio (foto) */
  B.b(.34,1.85,.95,BIANCO,2.25,0,6.45,[0,0,0],.01);[0,1].forEach(i=>B.b(.06,2.05,.09,LEGNO,1.16,0,6.3+i*.85));B.b(.05,.09,.94,LEGNO,1.16,1.99,6.725);
  [[1.42,.08],[2.18,.08]].forEach(([x,w])=>B.b(w,2.05,.05,LEGNO,x,0,7.42));B.b(.84,.09,.05,LEGNO,1.80,1.97,7.42);B.b(.70,1.97,.03,{c:0x3b2a1e,r:.6,g:[.5,0,0]},1.80,0,7.44);
  B.mesh()}

/* ---------- porte di legno e vetro ---------- */
const VETRO=new THREE.MeshStandardNodeMaterial({color:0x3a4a56,roughness:.12,metalness:.1});
const vetro=(w,h,x,y,z,ry)=>{const o=metti(S,new THREE.PlaneGeometry(w,h).rotateY(ry).translate(x,y+h/2,z),VETRO);o.castShadow=false;return o};
const anta=(P,w,h,ry,x,z,{trav=.38,v=true}={})=>P.con(x,.06,z,ry,q=>{const r=.095;[r/2,w-r/2].forEach(a=>q.b(r,h,.05,LEGNO,a,0,0,[0,0,0],.005));[0,h*trav,h-r].forEach((y,i)=>q.b(w-2*r,i?r:.14,.05,LEGNO,w/2,y,0,[0,0,0],.005));
  if(v)[[.14,h*trav],[h*trav+r,h-r]].forEach(([a,b])=>{const c=q.punto(w/2,a,0);vetro(w-2*r,b-a,c[0],c[1],c[2],q.verso(0)).material.side=THREE.DoubleSide});
  q.b(.035,.2,.012,NERO,w-.05,.92,.03);q.tubo([[w-.05,1.02,.035],[w-.05,1.02,.07],[w-.16,1.02,.07]],.008,NERO,12)});
const telaio=(P,w,h,ry,x,z)=>P.con(x,0,z,ry,q=>{[.04,w-.04].forEach(a=>q.b(.08,h,.11,LEGNO,a,0,0));q.b(w,.08,.11,LEGNO,w/2,h-.08,0)});
telaio(A,.92,2.16,0,7.50,CH-.14);anta(A,.76,2.02,-1.30,8.34,CH-.06);   /* verso lo Studio, aperta */
telaio(A,1.11,2.12,-Math.PI/2,EM+.09,-3.47);anta(A,.96,2.0,-Math.PI/2,EM+.09,-3.395);   /* a levante, chiusa */
telaio(A,.77,1.80,0,-7.10,CH-.2);anta(A,.62,1.68,0,-7.03,CH-.2);   /* chiesa */
/* cornice bianca della porta della chiesa, con i rilievi a fiore e a rombo */
{const C=pezzi(),z=CH+.02,CAL={c:0xe4dfd3,r:.9,u:.5,p:.3};[-7.23,-6.20].forEach(x=>{C.b(.25,1.86,.05,CAL,x,0,z,[0,0,0],.012);C.b(.28,.16,.075,CAL,x,0,z,[0,0,0],.012);C.b(.29,.30,.065,CAL,x,1.84,z,[0,0,0],.014);
    /* riquadro scolpito in alto e rombo a metà, come nella foto: piastrine una sull'altra, con gli spigoli morbidi */
    C.b(.215,.225,.014,CAL,x,1.88,z+.034,[0,0,0],.004);for(let i=0;i<3;i++)for(let j=0;j<3;j++){const a=x-.066+i*.066,y=1.9265+j*.066;C.b(.044,.044,.014,CAL,a+.022,y,z+.044,[0,0,Math.PI/4],.005);C.agg(new THREE.SphereGeometry(.011,8,6),CAL,a,y+.031,z+.052)}
    C.con(x,1.09,z+.026,0,q=>{const d=(w,t)=>{const g=new THREE.ExtrudeGeometry(new THREE.Shape([[0,-w*1.45],[w,0],[0,w*1.45],[-w,0]].map(v=>new THREE.Vector2(...v))),{depth:t,bevelEnabled:true,bevelThickness:.004,bevelSize:.004,bevelSegments:2});q.agg(g,CAL,0,0,0)};d(.072,.012);d(.050,.026);d(.022,.038)})});
  C.b(1.28,.24,.05,CAL,-6.715,1.86,z,[0,0,0],.012);C.b(1.36,.05,.10,CAL,-6.715,2.12,z+.01,[0,0,0],.01);C.b(.17,.27,.08,CAL,-6.715,1.845,z,[0,0,0],.02);C.mesh()}

/* ---------- scala ---------- */
{const p=pezzi(),w=SC.z1-SC.z0,z=(SC.z0+SC.z1)/2,PA=.2945,AL=.1725,X=2.80;
  for(let i=0;i<17;i++){const x=X+PA*i,y=AL*(i+1),l=i<16?PA+.05:.45;p.b(.02,AL-.015,w,ALZATA,x+.03,y-AL,z);p.b(l,.032,w,SCALINO,x-.005+l/2,y-.032,z,[0,0,0],.007)}
  /* corrimano tondo color avorio, con la pinza nera in basso */
  const m=x=>.95+.5857*(x-3.0);p.tubo([[3.0,m(3.0),SC.z1-.09],[5.3,m(5.3),SC.z1-.09],[7.6,m(7.6),SC.z1-.09]],.027,AVORIO,8);[3.3,4.7,6.1,7.4].forEach(x=>p.tubo([[x,m(x)-.01,SC.z1-.09],[x,m(x)-.07,SC.z1-.05],[x,m(x)-.07,SC.z1]],.009,NERO,10));p.mesh()}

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
POZZO.forEach(o=>{o.userData.k='pozzo'});

/* ---------- nicchia: mensola a gradini e vaso con gli anelli ---------- */
{const p=pezzi(),c=(NIC[0]+NIC[1])/2,z=CH-.13,R={c:0x5a2a1a,r:.7,u:.5,p:.4},B={c:0xe9e7e2,r:.28,u:.2,p:.2};
  p.b(.46,.085,.27,R,c,1.44,z,[0,0,0],.006);p.b(.345,.175,.215,R,c,1.525,z);for(let i=0;i<5;i++)p.b(.038,.13,.012,R,c-.132+i*.066,1.547,z+.108);p.b(.415,.055,.25,R,c,1.70,z,[0,0,0],.008);
  const y=1.755;p.t([[.055,0],[.064,.015],[.078,.045],[.079,.08],[.066,.12],[.047,.165],[.034,.20],[.033,.225],[.036,.248],[0,.25]],B,c,y,z,1,{seg:22});
  const an=(x,yy,rx,ry,a=0,b=6.283,r=.0062)=>{const n=22,L=[];for(let i=0;i<=n;i++){const t=a+(b-a)*i/n;L.push([c+x+rx*Math.cos(t),yy+ry*Math.sin(t),z])}p.tubo(L,r,B,n*2)};
  an(0,2.214,.047,.053);an(0,2.068,.072,.086,-.85,Math.PI+.85);[1,-1].forEach(s=>{an(s*.085,1.985,.046,.048);an(s*.080,1.842,.022,.030)});p.agg(new THREE.SphereGeometry(.014,8,6),B,c,2.168,z);SACRO.push(p.mesh());SACRO.forEach(o=>{o.userData.k='nicchia'})}
[['pozzo',POZZO],['nicchia',SACRO]].forEach(([k,L])=>L.forEach(o=>M.selezionabile?.(o,k)));

/* ---------- finestre: inferriata, infissi alti ---------- */
{const F=pezzi(),z=CH-.03;for(let i=0;i<6;i++)F.c(.011,1.27,FERRO,4.70+i*.122,1.95,z,{seg:8});[2.08,2.35,2.84,3.09].forEach(y=>F.b(.77,.032,.008,FERRO,5.005,y,z+.012));
  F.b(.74,.07,.05,LEGNO,5.005,1.96,CH-.2);F.b(.74,.07,.05,LEGNO,5.005,3.14,CH-.2);[4.665,5.005,5.345].forEach(x=>F.b(.07,1.25,.05,LEGNO,x,1.96,CH-.2));vetro(.75,1.27,5.005,1.95,CH-.21,0);
  /* davanzali e telai: a = lungo il muro, pt porta nel mondo, ry = da che parte guarda */
  const fin=(a0,a1,y0,y1,pt,ry,{grata=false,chiusa=false,legno=LEGNO}={})=>{const w=a1-a0,c=(a0+a1)/2,[x,zz]=pt(c,-.11);F.con(x,y0,zz,ry,q=>{const h=y1-y0;[[-w/2+.035,.07],[w/2-.035,.07],...(w>.8?[[0,.06]]:[])].forEach(([a,l])=>q.b(l,h,.05,legno,a,0,0));[0,h-.07].forEach(y=>q.b(w,.07,.05,legno,0,y,0));
      if(chiusa)for(let i=0;i<9;i++)q.b(w-.1,.055,.02,{c:0x9a5a26,r:.6,g:[.5,0,0]},0,.09+i*(h-.18)/9,.02,[0,.5,0]);if(grata){for(let i=0;i<7;i++)q.c(.009,h,FERRO,-w/2+.08+i*(w-.16)/6,0,.15,{seg:6});[.25,.5,.75].forEach(k=>q.b(w,.02,.008,FERRO,0,h*k,.15))}});
    const [x2,z2]=pt(c,-.125);vetro(w,y1-y0,x2,y0,z2,ry);const [x3,z3]=pt(c,-.02);F.b(w+.08,.05,.22,{c:0xa8977a,r:.95,u:.7},x3,y0-.05,z3,[ry])};
  fin(-.83,.40,4.86,6.88,(a,e)=>[a,CH+e],0);FIN.ovest.forEach(([a,b,c,d])=>fin(a,b,c,d,(q,e)=>[AO+e,q],Math.PI/2));FIN.sud.forEach(([a,b,c,d])=>fin(a,b,c,d,(q,e)=>[q,SE+.02-e],Math.PI));
  FIN.est.forEach(([a,b,c,d],i)=>fin(a,b,c,d,(q,e)=>[AE-e,q],-Math.PI/2,{chiusa:i===2}));FIN.sudA.forEach(([a,b,c,d])=>fin(a,b,c,d,(q,e)=>[q,AS-e],Math.PI,{grata:true}));
  /* la porta che dà sul terrazzino, chiusa */
  F.b(.95,2.0,.06,LEGNO,3.0,TERR,AS-.02);[.06,.50,.94].forEach(a=>F.b(.07,1.9,.02,{c:0x5c2d1b,r:.5,g:[.5,0,0]},2.525+a*.95,TERR+.05,AS-.055));F.b(1.15,.14,.10,{c:0xb09c7a,r:.95,u:.7},3.0,TERR+2.0,AS-.03);
  F.mesh()}

/* ---------- lastrone, rocchi di colonna, pietre, bancale ---------- */
{const P=pezzi();P.b(2.3,.335,1.10,CEMENTO,1.24,0,-4.87,[0,0,.0],.02);
  const roc=(x,y,z,r,l,ry,k)=>P.con(x,y,z,ry,q=>{const pr=[[0,0],[r*.86,.004],[r*.985,.018],[r,.05],[r*1.012,l*.35],[r*.99,l*.62],[r*1.005,l-.05],[r*.975,l-.015],[r*.85,l-.003],[0,l]];q.t(pr,k,0,0,-l/2,1,{seg:26,rot:[0,Math.PI/2,0]})});
  roc(3.03,.36,-4.87,.172,.82,-.13,SASSO);roc(3.42,.36,-4.89,.155,.78,-.03,SASSOS);roc(3.25,.672,-4.83,.185,.82,-.12,SASSO);roc(3.77,.43,-4.91,.162,.78,-.04,SASSOS);
  P.s(.27,.40,.29,SASSOS,2.68,.02,-5.20,{seme:3,ammacca:.5,quadro:.7});P.s(.26,.27,.27,SASSO,2.70,.02,-4.72,{seme:8,ammacca:.5,quadro:.7});
  const L={c:0x6d5a45,r:.95,u:.9,g:[.7,0,0]};[-4.53,-4.72,-4.91,-5.10,-5.28].forEach(z=>P.b(1.10,.022,.12,L,3.42,.165,z));[2.95,3.42,3.88].forEach(x=>P.b(.10,.085,.84,L,x,.08,-4.9));[-4.53,-4.9,-5.28].forEach(z=>P.b(1.10,.022,.10,L,3.42,.058,z));
  P.t([[.05,0],[.055,.02],[.056,.12],[.05,.15],[.022,.175],[.016,.20],[.02,.228],[.013,.235],[.012,.2],[0,.2]],COTTO,2.28,.335,-5.16,1,{seg:16});P.mesh()}

/* ---------- vasi sui davanzali ---------- */
{const V=pezzi(),G=[[.10,0],[.165,0],[.172,.02],[.165,.045],[.215,.08],[.272,.16],[.297,.235],[.290,.28],[.255,.34],[.222,.385],[.235,.41],[.257,.44],[.245,.45],[.212,.425],[.20,.39],[.18,.30],[0,.29]];
  V.t(G,ARANCIO,-3.715,.40,.115,1,{seg:34});V.t(G,ARANCIO,-1.36,.40,1.12,.86,{seg:34});
  V.t([[.115,0],[.118,.015],[.11,.035],[.06,.05],[.042,.07],[.048,.09],[.10,.11],[.17,.15],[.21,.215],[.222,.265],[.235,.285],[.232,.295],[.212,.29],[.20,.262],[0,.255]],AVORIO,-3.70,.40,-2.63,1,{seg:34});V.c(.196,.012,{c:0x2c2018,r:1,u:.5},-3.70,.648,-2.63,{seg:22});
  for(let i=0;i<4;i++)V.con(-3.70,.40,-2.63,i*Math.PI/2+.4,q=>{q.tubo([[.215,.27,0],[.262,.285,0],[.285,.25,0],[.262,.205,0],[.222,.20,0]],.010,AVORIO,16);for(let j=0;j<4;j++)q.agg(new THREE.SphereGeometry(.02,6,5),AVORIO,.20-j*.012,.245-j*.022,.02*(j%2?1:-1))});
  [[-1.13,.40,.98],[-3.72,.40,-1.18],[6.86,.18,-5.18],[6.9,.42,-.72],[5.05,.497,2.86]].forEach(([x,y,z])=>V.t([[.034,0],[.036,.004],[.046,.06],[.05,.10],[.045,.10],[.04,.05],[0,.02]],COTTO,x,y,z,1,{seg:16}));V.mesh()}

/* ---------- pluviali neri con l'imbuto ---------- */
{const P=pezzi(),pl=(x,z,y0,y1)=>{P.c(.05,y1-y0,NERO,x,y0,z,{seg:16});for(let y=y0+.7;y<y1-.3;y+=1.45){P.c(.058,.035,NERO,x,y,z,{seg:16});P.b(.02,.02,.10,NERO,x,y+.01,z)}P.t([[.05,0],[.056,.02],[.125,.235],[.132,.24],[.132,.27],[.12,.27],[.05,.05]],NERO,x,y1-.02,z,1,{seg:20})};
  pl(6.52,CH+.09,.05,3.45);pl(6.50,SE-.09,.05,3.42);pl(OE+.09,SE-.09,.05,3.3);pl(AE-.08,CH+.2,TERR+.1,9.0);P.mesh()}

/* ---------- panche di legno ---------- */
const panca=(x,z,ry,l)=>{const P=pezzi();P.con(x,0,z,ry,q=>{   /* a muro in z = 0, si siede verso +z */
  [.17,.285,.40,.515].forEach((d,i)=>q.b(l,.03,.095,PANCA,0,.45,d+.02,[0,i===3?.06:0,0],.005));q.b(l-.1,.07,.03,PANCA,0,.375,.50);[[.62,.115],[.83,.08]].forEach(([y,d])=>q.b(l,.10,.025,PANCA,0,y,d,[0,-.14,0],.005));
  [-l/2+.12,0,l/2-.12].forEach(a=>{q.b(.045,.52,.055,PANCA,a,.44,.075,[0,-.14,0]);const s=new THREE.Shape([[.08,0],[.50,0],[.50,.05],[.42,.15],[.43,.27],[.56,.37],[.56,.45],[.08,.45]].map(v=>new THREE.Vector2(...v))),g=new THREE.ExtrudeGeometry(s,{depth:.04,bevelEnabled:false});g.rotateY(-Math.PI/2);g.translate(.02,0,0);q.agg(g,PANCA,a,0,0)})});P.mesh()};
panca(OM+.02,1.70,Math.PI/2,2.28);panca(5.46,SM-.02,Math.PI,2.28);

/* ---------- lastra di marmo appoggiata, pannello arrotolabile, ferri, lampade, cartelli ---------- */
const ACCESO=new THREE.MeshStandardNodeMaterial({color:0xf4f1e8,roughness:.4,emissive:0xffe6c0,emissiveIntensity:0});ACCESO.userData.accesa=3.2;
{const P=pezzi();P.b(.022,1.06,1.86,{c:0xbdbab2,r:.55,u:1,p:.2},OM+.19,.0,-1.52,[0,0,.30]);
  P.con(8.15,0,SM-.10,Math.PI-.06,q=>{q.b(.86,.07,.16,ACCIAIO,0,0,0,[0,0,0],.01);q.b(.80,1.98,.006,BIANCO,0,.07,0);q.b(.80,.72,.007,{c:0x7d9a4a,r:.6},0,1.0,.001);q.b(.80,.10,.007,{c:0x22302a,r:.6},0,1.78,.001);q.b(.82,.03,.03,ACCIAIO,0,2.04,0)});
  /* scala di ferro arrugginita con la catena, appesa nel vestibolo */
  const R={c:0x4d2a1c,r:.95,u:1,p:.2};P.con(VE.x0+.22,2.95,4.9,.5,q=>{[0,.26].forEach(a=>q.b(.03,.03,.62,R,a,0,0));[-.24,0,.24].forEach(z=>q.b(.30,.03,.03,R,.13,.01,z));for(let i=0;i<9;i++)q.agg(new THREE.TorusGeometry(.02,.005,5,9),R,.13,-.03-i*.034,.2,[i%2*Math.PI/2,0,0])});
  /* plafoniere: dove sono i faretti del calcolo */
  FARETTI.forEach(([x,z,ax,az])=>{const ry=ax?0:Math.PI/2,w=.36;P.b(...(ax?[w,.115,.055]:[.055,.115,w]),{c:0xcfcdc6,r:.5,u:.3,p:.5},x+(az>0?.05:az<0?-.05:0),2.44,z+(ax?(z<0?.05:.05)*(z<0?1:1):0),[0,0,0],.012);
    const o=metti(S,new THREE.BoxGeometry(...(ax?[w-.04,.085,.03]:[.03,.085,w-.04])).translate(x+(az>0?.015:az<0?-.015:0),2.4975,z+(ax?.015:0)),ACCESO,false);o.name='faretti'});
  /* uscite di sicurezza */
  const V={c:0x0f7a4a,r:.45,u:.1,p:.2},C=(x,y,z,ry)=>P.con(x,y,z,ry,q=>{q.b(.31,.155,.008,BIANCO,0,0,0);q.b(.30,.145,.010,V,0,.005,0);q.b(.055,.10,.012,BIANCO,-.10,.028,0);q.b(.07,.014,.012,BIANCO,-.025,.072,0);q.b(.022,.022,.012,BIANCO,.055,.112,0);q.b(.02,.055,.012,BIANCO,.06,.06,0,[0,0,.35]);q.b(.055,.012,.012,BIANCO,.06,.085,0,[0,0,-.4]);q.b(.05,.014,.012,BIANCO,.045,.045,0,[0,0,.5]);q.b(.05,.014,.012,BIANCO,.09,.042,0,[0,0,-.7])});
  C(-5.0,1.62,CH+.006,0);C(6.95,1.7,SM-.008,Math.PI);
  /* scatolette elettriche */
  [[.72,.30,VE.z0+.9,0]].length;P.b(.02,.09,.13,BIANCO,VE.x1-.01,.42,5.1,[0,0,0],.005);P.b(.14,.20,.012,{c:0x9fa39d,r:.6},-.66,.62,SI+.006);P.mesh()}
A.mesh();

/* ---------- divano di pelle a due posti (Sketchfab) ---------- */
modello('divano',m=>{m.position.set(-.10,0,SM-.05);m.rotation.y=Math.PI});

/* ---------- erba: sul ceppo del pozzo, tra i rocchi e ai piedi dei muri ---------- */
{let q=5;const r=()=>(q=q*16807%2147483647)/2147483647,E=[[-.52,.44,-1.22,1.7],[-.46,.44,-1.30,1.4],[3.98,0,-4.62,1.3],[2.50,0,-4.28,1.1],[4.45,0,-5.25,1.2],[5.6,0,-5.25,1.1],[-3.2,0,-4.0,1.3],[-3.25,0,-3.6,1.1],[-.35,0,-2.45,1.2],[-.1,0,-2.1,1.1],[-.0,0,-1.5,1.1],[.2,0,-.75,1.0],[-3.1,0,-2.4,1.0],[1.0,0,.55,.9],[-.15,0,-1.05,1.2]];
for(let c=0;c<3;c++)modello('weed_plant_02',m=>{[...m.children].forEach((o,i)=>{const e=E[c*5+i];if(!e)return o.removeFromParent();o.position.set(e[0],e[1],e[2]);o.rotation.set(0,r()*6.3,0);o.scale.setScalar(e[3]*(.55+r()*.25))})})}
return {LUCI:[ACCESO]}}
