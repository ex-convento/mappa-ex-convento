/* Giardino (giro 165): ciò che sta nel giardino dietro il convento. Muri, scale, terreno, portale e corpi in fondo sono in prova/stanze/esterno.js.
   Posti e misure dalle foto dal drone e da terra di Francesco (aprile; solo riferimento, non nel progetto): calcolo delle camere, incertezza 10–20 cm.
   Una mesh con pezzi() per zona. Persone, scritte e nomi delle foto non si riportano; BAR è l'insegna fatta a mano.
   Quando si guarda il Deposito dal retro sparisce tutto insieme al muro (vedi via) */
const v=new URL(import.meta.url).search,GIA=await import('./giardino_muri.js'+v),{SAGOME,AVANTI,FINESTRA,STRATO}=await import('./giardino_sagome.js'+v);
export default {id:'giardino',suolo:GIA.g0,soloLuci:['sole'],titolo:'Giardino',tieni:['oggetti'],lati:[],
  viste:{occhio:{p:[8.8,5.75,14.3],t:[-6,4.6,13.2]}},costruisci};

function costruisci(M){
if(window.GIOCO)M.S.userData.gioco={fermi:[[.62,3.901,16.35],[3.62,4.069,11.35],[.741,4.103,16.859]]};   /* gioco della gatta (gatta/riconosci.js): terra dei vasi, foglia della palma */
const {THREE,S,TSL:T,pezzi,allOra,comune:{zone}}=M,PI=Math.PI,ZR=9.35,{g0}=GIA;
const caso=(s=>()=>((s=Math.imul(s^s>>>15,0x2c1b3c6d)+0x6d2b79f5|0)>>>0)/4294967296)(165);
const via=o=>{M.esterno?.(o,['deposito'],'muro',{es:GIA.RETRO,davanti:['laboratorio'],appeso:true});return o};
/* di sera gli oggetti prendono la luce delle lampade (due sul muro, una a cupola nel gazebo): lo stesso conto del muro e del terreno (giardino_muri.js), nessuna luce in più */
const SERA=T.uniform(0),LAMPADE=GIA.luce(T,SERA,ZR).mul(T.diffuseColor.rgb);
allOra(h=>{SERA.value=GIA.quantoSera(h)});
const posa=(p,g)=>{const o=p.mesh(g);o.material=o.material.clone();o.material.emissiveNode=T.materialEmissive.add(LAMPADE);return via(o)};
/* ---------- sostanze ---------- */
const BANC={c:0x8d7f6d,r:.9,u:.7,p:.2,g:[1,0,0]},BANS={c:0x5d5245,r:.92,u:.7,p:.2,g:[1,0,0]},CUSC={c:0xe2e0da,r:.85,u:.15,p:.05},BLOC={c:0xa3a5a1,r:.95,u:.6,p:.2},CEPPO={c:0x7d6a55,r:.95,u:.7,p:.1},TAGLIO={c:0x8f6a48,r:.9,u:.6,p:.1},
  NERO={c:0x1d1d20,r:.7,u:.3,p:.1},PLASTICA={c:0x2c2f31,r:.5,u:.5,p:.3},FERRO={c:0x8f9496,r:.4,m:.6,u:.3},RUG={c:0x5a4038,r:.85,m:.1,u:.7},RETE={c:0x6b4a3c,r:.85,m:.1,u:.6},TELA={c:0xd2c7b6,r:.9,u:.25,p:.05},TENDA={c:0xb9a288,r:.9,u:.3},PALO={c:0x33302e,r:.55,m:.2,u:.3},
  ASSE=[{c:0x9f8d72,r:.75,u:.8,p:.3,g:[1,0,0]},{c:0x9b9184,r:.75,u:.55,p:.3,g:[1,0,0]},{c:0xa68c60,r:.72,u:.8,p:.3,g:[1,0,0]},{c:0x988b78,r:.75,u:.6,p:.3,g:[1,0,0]}],VERDE={c:0x1a6331,r:1,u:.12},VASO={c:0xa3694a,r:.9,u:.4};
/* ---------- forme ricorrenti ---------- */
/* bancale 1,2 × 0,8: assi sopra, tre morali, assi sotto */
const bancale=(p,x,y,z,ry=0,s=BANC)=>p.con(x,y,z,ry,p=>{for(let i=0;i<6;i++)p.b(1.2,.02,.1,s,0,.122,-.35+i*.14);[-.55,0,.55].forEach(X=>{p.b(.1,.02,.8,BANS,X,.1,0);[-.35,0,.35].forEach(Z=>p.b(.1,.08,.12,BANS,X,.02,Z))});[-.35,0,.35].forEach(Z=>p.b(1.2,.02,.1,s,0,0,Z))});
/* spalliera: mezzo bancale in piedi, un po' inclinato all'indietro */
const spalliera=(p,x,y,z,ry)=>p.con(x,y,z,ry,p=>{for(let i=0;i<5;i++)p.b(.95,.095,.02,BANC,0,.04+i*.145,.05-i*.03,[0,-.2,0]);[-.42,0,.42].forEach(X=>p.b(.09,.74,.07,BANS,X,0,-.03,[0,-.2,0]))});
/* seduta: due bancali tagliati, cuscino, spalliera con il cuscino appoggiato o no. Guarda +z */
const seduta=(p,x,z,ry,{dorso=true,storto=0}={})=>p.con(x,g0(x),z,ry,p=>{[0,.145].forEach((y,k)=>{for(let i=0;i<5;i++)p.b(.98,.02,.13,BANC,0,y+.122,-.37+i*.185);[-.44,0,.44].forEach(X=>p.b(.1,.11,.86,BANS,X,y+.01,0));p.b(.98,.09,.02,BANC,0,y+.02,.44)});
  p.b(.8,.13,.8,CUSC,0,.29,.04,[storto],.035);spalliera(p,0,.24,-.44,0);if(dorso)p.b(.78,.62,.13,CUSC,.02,.42,-.33,[storto*.6,-.24,0],.035)});
/* blocchi di cemento 50 × 25 × 25 con i fori */
const blocco=(p,x,y,z,ry=0,h=.2)=>p.con(x,y,z,ry,p=>{p.b(.5,h,.24,BLOC,0,0,0,0,.004);[-.115,.115].forEach(X=>[-1,1].forEach(k=>p.b(.16,h*.62,.002,NERO,X,h*.19,k*.1205)))});
const ceppo=(p,x,z,r,h)=>p.con(x,g0(x)-.03,z,caso()*6,p=>{p.t([[0,0],[r*1.12,0],[r*1.04,h*.12],[r,h*.6],[r*.97,h-.02],[r*.93,h]],CEPPO,0,0,0,1,{seg:16});p.t([[0,0],[r*.93,0],[r*.9,.012],[0,.014]],TAGLIO,0,h-.004,0,1,{seg:16});for(let i=0;i<9;i++)p.b(.035,h*.9,.02,CEPPO,Math.cos(i*.7)*r*1.0,0,Math.sin(i*.7)*r*1.0,[-i*.7+PI/2,0,.03])});
const bidone=(p,x,z,r=.24,h=.62,s=NERO)=>{p.t([[0,0],[r*.8,0],[r*.84,.02],[r,h-.05],[r*1.07,h-.04],[r*1.07,h],[r*.95,h],[r*.8,.06],[0,.06]],s,x,g0(x),z,1,{seg:20});p.s(r*1.9,.12,r*1.9,PLASTICA,x,g0(x)+h-.1,z,{seme:7,ammacca:.5})};

/* ---------- 1 · gazebo del bar ---------- */
{const g=zone('1'),p=pezzi(),X=3.85,Z=18.1,y=g0(X);
p.con(X,y,Z,0,p=>{const W=1.45;
  /* montanti con il pomello, telaio, tetto di tela a quattro falde con il secondo tettuccio */
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([i,k])=>{p.b(.075,2.12,.075,PALO,i*W,0,k*W);p.t([[0,0],[.045,0],[.05,.02],[.025,.05],[.04,.08],[.02,.13],[0,.14]],PALO,i*W,2.12,k*W,1,{seg:10});p.b(.16,.012,.16,PALO,i*W,0,k*W)});
  [-1,1].forEach(k=>{p.b(2*W,.05,.04,PALO,0,2.04,k*W);p.b(.04,.05,2*W,PALO,k*W,2.04,0)});
  const falda=(a,b,h0,h1,cu)=>{const V=[],I=[],n=8;for(let q=0;q<4;q++)for(let j=0;j<=4;j++)for(let i=0;i<=n;i++){const t=j/4,u=i/n*2-1,r=a+(b-a)*t,h=h0+(h1-h0)*t-cu*Math.sin(t*PI)*(1-.3*u*u)-.03*(1-u*u)*(1-t),c=[[u*r,-r],[r,u*r],[-u*r,r],[-r,-u*r]][q];V.push(c[0],h,c[1])}
      for(let q=0;q<4;q++)for(let j=0;j<4;j++)for(let i=0;i<n;i++){const A=q*45+j*9+i;I.push(A,A+9,A+1,A+1,A+9,A+10,A,A+1,A+9,A+1,A+10,A+9)}
      const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.Float32BufferAttribute(V,3));e.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(V.length/3*2),2));
      const N=[];for(let q=0;q<4;q++)for(let k=0;k<45;k++){const s=(h1-h0)/(a-b),l=Math.hypot(1,s);N.push(...[[0,1/l,-s/l],[s/l,1/l,0],[0,1/l,s/l],[-s/l,1/l,0]][q])}e.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));e.setIndex(I);return e};
  p.agg(falda(1.53,.42,2.1,2.66,.07),TELA,0,0,0);p.agg(falda(.52,.02,2.68,2.9,.02),TELA,0,0,0);
  [[0,-1],[1,0],[0,1],[-1,0]].forEach(([a,b])=>p.b(b?3.06:.008,.13,b?.008:3.06,TELA,a*1.53,1.99,b*1.53));
  /* tende: raccolte ai montanti davanti, chiuse dietro e ai lati */
  const telo=(L,h,on,am,s=TENDA)=>{const e=new THREE.PlaneGeometry(L,h,Math.max(6,Math.round(L*on*6)),4),q=e.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),v=q.getY(i)/h+.5;q.setZ(i,am*Math.sin(x*on*2*PI)*(.55+.6*(1-v))+.02*Math.sin(x*3+v*5))}e.computeVertexNormals();const r=e.clone(),I=[...r.index.array];for(let i=0;i<I.length;i+=3)[I[i],I[i+1]]=[I[i+1],I[i]];r.setIndex(I);r.computeVertexNormals();return[e,r]};
  const appendi=(L,h,on,am,x,y,z,ry)=>telo(L,h,on,am).forEach(e=>p.agg(e,TENDA,x,y+h/2,z,[ry]));
  appendi(2.7,1.9,1.6,.045,0,.12,1.4,0);appendi(1.7,1.9,1.6,.045,-1.4,.12,.5,PI/2);appendi(1.5,1.9,1.6,.045,1.4,.12,.6,PI/2);appendi(.5,1.95,5,.06,-1.38,.05,-1.2,PI/2);appendi(.55,1.95,5,.06,1.36,.05,-1.22,PI/2+.3);
  /* bancone rifatto al giro 166 sulla foto da vicino: assi e montanti dei bancali uno per uno, nei punti del ritaglio (510 per metro, centro 795, terra 1014) */
  const K=510,asse=(a,b,c,d,z,sp,s,rz=0)=>p.b((b-a)/K,(d-c)/K,sp,s,-((a+b)/2-795)/K,(1014-d)/K,z,[0,0,rz]),
    LG=[{c:0x8f8376,r:.92,u:.75,p:.1,g:[1,0,0]},{c:0x9b8d7a,r:.92,u:.7,p:.1,g:[1,0,0]},{c:0x807468,r:.92,u:.8,p:.1,g:[1,0,0]},{c:0xa79c8e,r:.92,u:.6,p:.1,g:[1,0,0]}],SCU={c:0x463c33,r:.95,u:.7,g:[1,0,0]};
  [[185,803,440,487],[806,1405,437,484],[190,512,536,590],[516,1046,538,588],[1050,1410,545,598],[187,531,645,695],[535,1046,642,692],[1050,1400,648,698],[300,525,770,825],[533,1030,780,832],[1055,1370,750,800],[300,520,872,920],[1060,1240,857,905],[190,803,966,1012],[806,1395,961,1012]]
    .forEach(([a,b,c,d],i)=>asse(a,b,c,d,-1.385-(i%3)*.003,.02,LG[(i*7+3)%4],((i*5)%3-1)*.004));
  [200,243,515,549,789,1019,1052,1319,1346,1378].forEach((x,i)=>asse(x,x+(i%3?17:36),446,1010,-1.335,.075,i%2?LG[2]:LG[0]));
  [[205,1390,496,535],[205,1390,606,648],[205,1390,716,760],[205,1390,836,880],[205,1390,926,962]].forEach(([a,b,c,d])=>asse(a,b,c,d,-1.235,.02,SCU));p.b(2.34,1.08,.02,{c:0x100e0c,r:1},0,.02,-1.0);[-1.17,1.17].forEach(x=>[.25,.55,.85].forEach(y=>p.b(.02,.09,.5,LG[1],x,y,-1.15)));
  /* il piano: una lastra di compensato dipinta di bianco, dai bordi irregolari, che sporge sulla destra */
  {const c=[],n=26;for(let i=0;i<=n;i++)c.push([-1.06+2.12*i/n,-.33+.008*Math.sin(i*1.7)+.006*Math.sin(i*4.1)]);for(let i=n;i>=0;i--)c.push([-1.06+2.12*i/n,.3+.006*Math.sin(i*2.3)]);
    p.agg(new THREE.ExtrudeGeometry(new THREE.Shape(c.map(q=>new THREE.Vector2(...q))),{depth:.032,bevelEnabled:false}).rotateX(PI/2),{c:0xe3e0d8,r:.7,u:.5,p:.05},.01,1.15,-1.13)}
  /* sul piano (foto): bottiglie scure, secchiello zincato, straccio arancio e straccio blu, scatola aperta, martello, carta */
  const Y=1.15,su=(px,z=-1.2)=>[-(px-795)/K,Y,z],VETRO={c:0x2a160c,r:.18,u:.1},bott=(px,z)=>{const [x,y,zz]=su(px,z);p.t([[0,0],[.03,0],[.032,.01],[.032,.12],[.028,.145],[.014,.17],[.013,.215],[.015,.217],[.015,.225],[0,.226]],VETRO,x,y,zz,1,{seg:14});p.t([[.0142,.168],[.0136,.214]],{c:0x8a332c,r:.7,u:.3},x,y,zz,1,{seg:12});p.t([[.0326,.035],[.0326,.085]],{c:0x9c3a30,r:.8,u:.4},x,y,zz,1,{seg:14})};
  bott(493,-1.16);bott(517,-1.24);bott(895,-1.0);bott(1287,-1.24);
  p.t([[0,0],[.052,0],[.066,.135],[.07,.137],[.07,.142],[.062,.142],[.05,.008],[0,.008]],{c:0xa9b1ad,r:.38,m:.35,u:.45},...su(773,-1.18),1,{seg:20});
  p.s(.17,.07,.12,{c:0xd0562c,r:.9,u:.4},...su(592,-1.2),{seme:41,ammacca:.75,carta:true});p.s(.14,.065,.11,{c:0x2c5f9e,r:.9,u:.4},...su(850,-1.2),{seme:44,ammacca:.7,carta:true});
  {const C={c:0xb08d68,r:.9,u:.3,g:[0,.6,0]},[x,y,z]=su(962,-1.16);p.con(x,y,z,.06,p=>{p.b(.21,.004,.17,C,0,0,0);[-1,1].forEach(k=>{p.b(.21,.12,.004,C,0,0,k*.083);p.b(.004,.12,.166,C,k*.103,0,0)});p.b(.2,.003,.07,C,0,.121,-.1,[0,.35,0]);p.b(.07,.003,.16,C,-.13,.105,0,[0,0,.4])})}
  p.tubo([[-(1105-795)/K,Y+.016,-1.2],[-(1160-795)/K,Y+.016,-1.38]],.013,{c:0xd9693a,r:.6,u:.3},1);p.b(.09,.028,.028,FERRO,-(1100-795)/K,Y+.004,-1.19,[.4]);p.b(.075,.02,.04,{c:0xd8c62c,r:.6,u:.3},-(1036-795)/K,Y,-1.3,[.7]);p.s(.2,.018,.1,{c:0xd8cbb4,r:.95,u:.3},...su(1200,-1.22),{seme:47,ammacca:.6,carta:true});
  /* lampadario nero a cupola appeso al centro (Francesco): la luce della sera è in giardino_muri.js */
  {const h=GIA.LAMP_H;p.t([[.215,0],[.22,.004],[.212,.04],[.185,.095],[.135,.145],[.075,.175],[.04,.185],[.036,.235],[.012,.245],[0,.246]],{c:0x17171a,r:.42,m:.25,u:.25},0,h,0,1,{seg:32});p.t([[.03,.172],[.07,.168],[.128,.139],[.178,.091],[.205,.038],[.213,.002]],{c:0xe6dfcf,r:.6,u:.15},0,h,0,1,{seg:32});
    p.tubo([[0,h+.24,0],[.004,h+.45,0],[0,2.72,0]],.005,NERO,3);p.tubo([[0,2.7,0],[.5,2.52,.5],[1.42,2.1,1.42]],.005,NERO,8);p.tubo([[-1.42,2.1,0],[0,2.66,0],[1.42,2.1,0]],.012,PALO,8)}
  /* controventi agli angoli */
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([i,k])=>{p.tubo([[i*1.45,1.72,k*1.45],[i*1.1,2.03,k*1.45]],.009,PALO,1);p.tubo([[i*1.45,1.72,k*1.45],[i*1.45,2.03,k*1.1]],.009,PALO,1)});
  /* frigo basso e mensola dietro */
  p.b(.62,.85,.6,{c:0xd3d4d2,r:.35,u:.3},-.8,.0,1.0,0,.015);p.b(1.1,.9,.4,BANS,.5,0,1.12);p.b(1.2,.03,.46,ASSE[1],.5,.9,1.12)});
/* massi ai lati del bancone, ghiaia, tappeto verde, tavolo bianco, bancali, bidoni, blocchi */
/* i massi ai due lati sono in giardino_muri.js, con la pietra del muro; qui la corda nera e la corda bianca li legano ai montanti */
{const X=3.85,Z=18.1,y=g0(X),a=px=>X-(px-795)/510;
p.b(.05,.33,.035,BANC,a(1518),y+.0,Z-1.36,[0,0,.05]);
const N_={c:0x23241f,r:.9},C_={c:0xcfc9ba,r:.95,u:.4};[0,.018].forEach(q=>p.tubo([[a(22),y+.235+q,Z-1.49],[a(70),y+.22+q,Z-1.59],[a(131),y+.235+q,Z-1.6],[a(195),y+.25+q,Z-1.56],[a(255),y+.265+q,Z-1.44]],.006,N_,10));
p.tubo([[a(1328),y+.16,Z-1.45],[a(1390),y+.1,Z-1.52],[a(1450),y+.085,Z-1.56],[a(1510),y+.1,Z-1.53],[a(1556),y+.135,Z-1.49]],.0075,C_,10)}
const chino=(w,d,x,z,s,h=.012)=>p.b(w,h,d,s,x,g0(x)+.004,z,[0,0,.0957]);chino(2.2,3.0,6.75,18.6,VERDE);chino(3.3,.75,9.4,17.15,VERDE);for(let i=0;i<120;i++){const w=.008+caso()*caso()*.03,x=2.5+caso()*2.7;p.b(w*1.3,w*.7,w,{c:[0xd6cebd,0xc2b9a6,0xe2dccd][i%3],r:1,u:.2},x,g0(x)-.004,16.15+caso()*.5,[caso()*3,caso()*.6])}
p.con(6.7,g0(6.7),17.25,.1,p=>{const B={c:0xdcdad4,r:.5,u:.3};p.b(.8,.035,.8,B,0,.72,0,0,.006);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([i,k])=>p.b(.05,.72,.05,B,i*.36,0,k*.36))});
bancale(p,9.6,g0(9.6),18.9,.1);bancale(p,9.62,g0(9.6)+.144,18.88,.14);p.t([[0,0],[.11,0],[.115,.13],[0,.13]],{c:0x59605f,r:.4,m:.3,u:.4},9.5,g0(9.6)+.29,18.8,1,{seg:16});p.t([[0,0],[.2,0],[.27,.16],[.255,.16],[.18,.012],[0,.012]],{c:0x2f7ba0,r:.4,u:.3},7.9,g0(7.9),19.6,1,{seg:20});
bidone(p,8.7,17.9,.27,.66);bidone(p,8.35,18.5,.27,.66);bidone(p,1.15,16.5,.26,.62);ceppo(p,.62,16.35,.27,.72);p.t([[0,0],[.05,0],[.1,.05],[.095,.055],[0,.01]],VASO,.6,g0(.6)+.7,16.3,1,{seg:16});
/* assi sagomate e scritta BAR (giro 166): sagome piatte di compensato e OSB ricalcate dalla foto, spesse 1,8 cm, dipinte con bar_sagome.webp (tools/sagome_bar.py). Il taglio mostra gli strati del legno */
{const L=[],[F0,F1,F2,F3]=FINESTRA,SP=.018,DAV={rossa:.008,grigia:.008,viola:.021,nera:.024,B:.022,A:.022,R:.022};
Object.entries(SAGOME).forEach(([k,[c,...fori]])=>{const V=q=>q.map(([x,y])=>new THREE.Vector2(x/1000,y/1000)),sh=new THREE.Shape(V(c));fori.forEach(f=>sh.holes.push(new THREE.Path(V(f))));
  const e=new THREE.ExtrudeGeometry(sh,{depth:SP,bevelEnabled:false}),q=e.attributes.position,n=e.attributes.normal,u=e.attributes.uv,st=AVANTI.includes(k)?0:1,osb=k.length===1;
  for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i);if(Math.abs(n.getZ(i))>.5)u.setXY(i,(x-F0)/(F1-F0),1-((F2-y)/(F2-F3)*STRATO+st*STRATO)/1024);
    else u.setXY(i,(x*.83+y*.55)/2.8+.5,1-((osb?971:1000)+q.getZ(i)/SP*20)/1024)}
  L.push(e.rotateY(PI).translate(3.85,g0(3.85),18.1-1.396-(DAV[k]||0)))});
const g1=new THREE.BufferGeometry();['position','normal','uv'].forEach(a=>{const A=L.map(e=>e.attributes[a]),o=new Float32Array(A.reduce((s,x)=>s+x.array.length,0));let i=0;A.forEach(x=>{o.set(x.array,i);i+=x.array.length});g1.setAttribute(a,new THREE.BufferAttribute(o,a==='uv'?2:3))});
const m=M.std(0xffffff,{map:M.texture('bar_sagome.webp'),roughness:.72});m.emissiveNode=T.materialEmissive.add(LAMPADE);via(M.metti(g,g1,m))}
posa(p,g)}

/* ---------- 2 · palco ---------- */
{const g=zone('2'),p=pezzi(),X0=-17.1,X1=-12.8,Z0=11.35,Z1=15.6,y=g0(-15),H=.98,Y=y+H;
/* telaio, gonna nera a pieghe, quattro pannelli di assi: ognuno invecchiato a modo suo */
p.b(X1-X0,.06,Z1-Z0,PALO,(X0+X1)/2,Y-.08,(Z0+Z1)/2);
for(let i=0;i<4;i++){const w=(X1-X0)/2,d=(Z1-Z0)/2,cx=X0+w*(.5+(i&1)),cz=Z0+d*(.5+(i>>1));for(let k=0;k<7;k++)p.b(w-.006,.022,d/7-.004,ASSE[i],cx,Y-.022,cz-d/2+(k+.5)*d/7)}
const gonna=(L,x,z,ry)=>{const e=new THREE.PlaneGeometry(L,H-.04,Math.round(L*14),2),q=e.attributes.position;for(let i=0;i<q.count;i++)q.setZ(i,.022*Math.sin(q.getX(i)*13+Math.sin(q.getX(i)*3)*2)*(1.2-q.getY(i)/H));e.computeVertexNormals();p.agg(e,NERO,x,y+(H-.04)/2-.02,z,[ry])};
gonna(Z1-Z0,X1+.02,(Z0+Z1)/2,PI/2);gonna(X1-X0,(X0+X1)/2,Z0-.02,PI);gonna(X1-X0,(X0+X1)/2,Z1+.02,0);gonna(Z1-Z0,X0-.02,(Z0+Z1)/2,-PI/2);
/* balaustra di tubi su tre lati */
const tubo=(a,b,r=.02)=>p.tubo([a,b],r,FERRO,1),lato=(a,b,n)=>{for(let i=0;i<=n;i++){const x=a[0]+(b[0]-a[0])*i/n,z=a[1]+(b[1]-a[1])*i/n;tubo([x,Y-.5,z],[x,Y+1.05,z],.023)}[.12,.58,1.05].forEach(h=>tubo([a[0],Y+h,a[1]],[b[0],Y+h,b[1]]))};
lato([X1-.05,Z0+.03],[X0+.03,Z0+.03],2);lato([X0+.03,Z0+.03],[X0+.03,Z1-.03],2);lato([X0+.03,Z1-.03],[X1-.05,Z1-.03],2);
/* scaletta di ferro davanti */
for(let i=0;i<4;i++)p.b(.24,.03,.92,{c:0x5b5f61,r:.5,m:.4,u:.4},X1+.17+(3-i)*.17,y+.2+i*.2,12.45);[-.47,.47].forEach(k=>{p.tubo([[X1+.02,Y-.05,12.45+k],[X1+.82,y+.02,12.45+k]],.022,FERRO,1);p.tubo([[X1+.8,y,12.45+k],[X1+.8,y+.3,12.45+k]],.02,FERRO,1)});
/* cassa di legno e coperta sul parapetto della scala lunga */
p.b(.5,.4,.4,BANS,-11.0,g0(-11),11.05,[.2]);{const T_={c:0x7a5f5c,r:1,u:.4};p.b(.55,.7,.03,T_,-11.9,3.0,10.72,[0,0,-.57],.01);p.b(.55,.03,.26,T_,-12.06,3.68,10.58,[0,0,-.57],.01);for(let i=0;i<6;i++)p.b(.5,.02,.034,{c:[0x4d3a44,0x9a8478][i%2],r:1},-11.9+(.35-i*.1)*-.54,3.05+i*.1*1.0,10.72,[0,0,-.57])}
posa(p,g)}

/* ---------- 3 · salottini di bancali ---------- */
{const g=zone('3'),p=pezzi();
[[-2.57,.06,1],[-.88,-.03,0],[.78,.05,1],[2.47,-.04,1]].forEach(([x,s,d],i)=>seduta(p,x,10.2+i*.05,s*2,{dorso:!!d,storto:s}));
seduta(p,5.05,12.05,.08,{dorso:false,storto:.03});seduta(p,7.0,11.95,-.06,{dorso:false,storto:-.04});
/* tavolini di blocchi, uno con lo straccio nero; tra una seduta e l'altra blocchi con i vasi */
[[-2.34,11.9,1],[.19,12.05,1],[2.38,12.2,2]].forEach(([x,z,n],i)=>{for(let k=0;k<n;k++)[-.125,.125].forEach(d=>blocco(p,x,g0(x)+k*.203,z+d,(k%2?.02:0)+i*.1))});p.s(.3,.12,.26,NERO,2.38,g0(2.38)+.4,12.2,{seme:31,ammacca:.7,carta:true});
[[-1.72,10.1],[-.05,10.15],[1.62,10.2]].forEach(([x,z],i)=>{blocco(p,x,g0(x),z,PI/2);p.t([[0,0],[.07,0],[.1,.15],[.11,.15],[.11,.17],[.09,.17],[.06,.02],[0,.02]],VASO,x,g0(x)+.2,z-.05,1,{seg:16});for(let k=0;k<18;k++){const a=k*2.4,l=.17+.05*(k%4),e=new THREE.SphereGeometry(1,7,5).scale(l*.5,.006,.034).translate(l*.5,0,0).rotateZ(.25+.24*(k%5)).rotateY(-a);p.agg(e,{c:[0x4f7a2e,0x5f8a38,0x3f6a28][k%3],r:.7,u:.3},x,g0(x)+.36+.012*(k%4),z-.05)}});
/* ceppi e bidoni, pietre sparse, lastra ai piedi della scala corta */
ceppo(p,3.62,11.35,.25,.6);bidone(p,3.3,10.35,.24,.55,{c:0x5c6264,r:.5,u:.4});bidone(p,-6.55,9.85,.25,.6);bidone(p,-7.05,10.3,.23,.55,{c:0x27304a,r:.5,u:.4});bidone(p,-5.4,16.45,.27,.66);bidone(p,-6.0,16.4,.27,.66,PLASTICA);bidone(p,-3.7,16.3,.24,.55,{c:0x5c6264,r:.5,u:.4});
p.b(.95,.03,.5,TAGLIO,4.62,g0(4.6)+.16,10.55,[PI/2,0,.55]);posa(p,g)}

/* ---------- lampade sul muro, pali di ferro con la rete lungo il muro a secco, fichi d'India, cycas ---------- */
{const p=pezzi(),CAVO={c:0xd3d0c8,r:.6};
p.con(-6.24,5.78,ZR+.02,0,p=>{p.b(.1,.1,.03,CAVO,0,0,0);p.tubo([[0,.05,.02],[0,.12,.16],[0,.07,.27]],.012,CAVO,4);p.t([[.02,.08],[.05,.05],[.13,0],[.125,0],[.045,.045],[0,.07]],{c:0xd9d6cc,r:.4,u:.2},0,-.04,.28,1,{seg:16})});
p.con(-1.3,5.72,ZR+.02,0,p=>{p.b(.04,.24,.2,NERO,0,0,.1);p.b(.34,.24,.05,NERO,0,0,.26,[0,.5,0],.01)});
p.tubo([[-6.2,5.8,ZR+.02],[-5.2,5.72,ZR+.02],[-4.9,5.5,ZR+.02],[-3.9,5.42,ZR+.02],[-2.6,5.5,ZR+.02],[-1.4,5.75,ZR+.02]],.008,CAVO,20);p.tubo([[-4.95,5.5,ZR+.02],[-4.93,3.4,ZR+.02]],.007,CAVO,1);p.b(.09,.14,.06,NERO,-4.93,3.3,ZR+.03);
/* tubi di corten (giro 166): davanti al muro, il piede staccato e la testa appoggiata al ciglio; non attraversano le pietre. La retta: a h metri da terra il palo sta a z = zp(h).
   Dietro, alla quota dove la roccia diventa muro, il corrente legato con i morsetti; la rete elettrosaldata, dal corrente in su, addossata al muro ma sempre davanti: le pietre arrivano al massimo a z = 16,87, la rete resta almeno 4 cm davanti (Francesco, giro 167) */
const zp=h=>16.48+.118*h,XP=[.95,-.72,-2.2,-3.8,-5.4,-7.0,-8.6],pu=(x,h,dz=0)=>[x+.008*h,g0(x)+h,zp(h)+dz];XP.forEach((x,i)=>{p.tubo([pu(x,-.1),pu(x,5)],.03,RUG,1);p.b(.085,.05,.1,{c:0x3d2f2b,r:.8,m:.2,u:.7},...pu(x,1.29,.025));p.b(.1,.012,.1,RUG,x,g0(x)-.004,zp(0));if(i)for(let k=0;k<15;k++)p.tubo([pu(XP[i-1],1.4+k*.25,.028),pu(x,1.4+k*.25,.028)],.008,RETE,1);
  for(let k=1;k<7&&i;k++){const X=XP[i-1]+(x-XP[i-1])*k/7;p.tubo([pu(X,1.33,.028),pu(X,4.97,.028)],.008,RETE,1)}});
p.tubo([pu(1.15,1.32,.056),pu(-8.8,1.32,.056)],.026,RUG,1);p.tubo([pu(1.0,4.0),[3.4,g0(3)+3.9,20.0]],.026,RUG,1);p.tubo([pu(1.0,3.55),[3.0,g0(3)+3.3,19.8]],.024,RUG,1);
/* la stessa rete tra i due tubi che scavalcano verso il gazebo (foto) */
{const A=[pu(1.0,4.0),[3.4,g0(3)+3.9,20.0]],B=[pu(1.0,3.55),[3.0,g0(3)+3.3,19.8]],q=([a,b],t)=>a.map((v,i)=>v+(b[i]-v)*t),m=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);for(let i=1;i<14;i++)p.tubo([q(A,i/14),q(B,i/14)],.008,RETE,1);for(let i=1;i<3;i++)p.tubo([m(A[0],B[0],i/3),m(A[1],B[1],i/3)],.008,RETE,1)}

/* un palo nero e due aste appoggiate al muro */
p.tubo([[-9.6,g0(-9.6),15.9],[-10.2,g0(-9.6)+2.3,16.66]],.03,NERO,1);
/* tronchi dei pini: rastremati, un po' storti, con i rami che entrano nelle chiome */
{const CO={c:0x6a574a,r:.97,u:.9},ram=(P,r0,r1,n=8)=>{const c=new THREE.CatmullRomCurve3(P.map(a=>new THREE.Vector3(...a))),e=new THREE.TubeGeometry(c,P.length*3,1,n,false),q=e.attributes.position,k=P.length*3+1,o=new THREE.Vector3();for(let i=0;i<k;i++){const t=i/(k-1),r=r0+(r1-r0)*t;c.getPointAt(t,o);for(let j=0;j<=n;j++){const m=i*(n+1)+j,b=1+.13*Math.sin(j*2.4+i*.9)*(j%n?1:0);q.setXYZ(m,o.x+(q.getX(m)-o.x)*r*b,o.y+(q.getY(m)-o.y)*r*b,o.z+(q.getZ(m)-o.z)*r*b)}}e.computeVertexNormals();p.agg(e,CO,0,0,0)};
GIA.PINI.forEach(([x,z,h],i)=>{const y=GIA.colle(x,z)-.6,a=i*2.1,l=h*.05,X=t=>[x+Math.cos(a)*l*Math.sin(t*3),y+t*h*.72,z+Math.sin(a)*l*Math.sin(t*3)];ram([X(0),X(.25),X(.5),X(.75),X(1)],h*.024,h*.012);
  for(let k=0;k<4;k++){const b=a+k*1.6,s=X(.62+k*.1),d=h*(.2-k*.02);ram([s,[s[0]+Math.cos(b)*d*.5,s[1]+h*.05,s[2]+Math.sin(b)*d*.5],[s[0]+Math.cos(b)*d,s[1]+h*.13,s[2]+Math.sin(b)*d]],h*.008,h*.003,5)}})}
/* fichi d'India sul muro in fondo: pale una sull'altra */
const pala=(x,y,z,h,ry,inc,liv)=>{const FI={c:[0x5f7a3c,0x6b8545,0x55703a,0x7d8c48][Math.floor(caso()*4)],r:.75,u:.35,p:.1},e=new THREE.SphereGeometry(1,8,6).scale(h*.36,h*.5,h*.075).translate(0,h*.48,0).rotateZ(inc).rotateY(ry);p.agg(e,FI,x,y,z);
  if(liv>0)for(let k=0;k<(liv>1?2:1+(caso()<.5));k++){const a=inc+(k?-.65:.55)*(.6+caso()*.6),d=h*.86;pala(x-Math.sin(inc)*d*Math.cos(ry),y+Math.cos(inc)*d,z+Math.sin(inc)*d*Math.sin(ry),h*(.78+caso()*.2),ry+(caso()-.5)*1.4,a,liv-1)}};
[[8.6,7.2,20.5,.42,3],[9.4,7.15,20.55,.46,3],[10.3,7.2,20.5,.4,3],[7.7,7.15,20.6,.42,3],[4.0,7.8,20.6,.44,3],[3.3,7.85,20.55,.4,2],[5.3,7.2,20.6,.38,2],[12.9,7.8,18.6,.45,3],[13.0,7.75,19.6,.42,3],[13.1,7.7,20.6,.44,3]].forEach(([x,y,z,h,l])=>{for(let k=0;k<2;k++)pala(x+(caso()-.5)*.3,y,z+(caso()-.5)*.2,h,caso()*3,(caso()-.5)*.6,l)});
/* cycas accanto al portale: fronde arcuate, le più basse secche */
const fronda=(x,y,z,a,L,alto,s)=>{const V=[],I=[],n=14;for(let i=0;i<=n;i++){const t=i/n,r=L*Math.sin(t*1.25)/.95,h=alto*Math.sin(t*2.15)-t*t*L*.25,l=.17*Math.sin(Math.min(1,t*1.15)*PI)**.6+.012,d=i%2?.55:1;[-l*d,0,l*d].forEach((o,k)=>V.push(r*Math.cos(a)-o*Math.sin(a),h+(k===1?0:-.035),r*Math.sin(a)+o*Math.cos(a)));if(i)for(let k=0;k<2;k++){const A=(i-1)*3+k,B=A+3;I.push(A,B,A+1,A+1,B,B+1,A,A+1,B,A+1,B+1,B)}}
  const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.Float32BufferAttribute(V,3));e.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(V.length/3*2),2));e.setAttribute('normal',new THREE.Float32BufferAttribute(V.map((_,i)=>i%3===1?1:0),3));e.setIndex(I);p.agg(e,s,x,y,z)};
[[8.75,11.75,1],[9.5,12.4,.85]].forEach(([x,z,k])=>{const y=g0(x);p.t([[0,0],[.17,0],[.19,.15],[.15,.4],[.08,.46],[0,.46]],{c:0x5a4a3a,r:1,u:.6},x,y,z,k,{seg:12});for(let i=0;i<20;i++){const b=i<6;fronda(x,y+.36*k,z,i*2.4+k,(b?.95:1.05)*k,(b?.1:.45+(i%4)*.16)*k,b?{c:0x8f6f3c,r:.9,u:.3}:{c:[0x4d6b2e,0x5a7a36][i%2],r:.8,u:.3})}});
/* rami del fico accanto al portale */
{const N={c:0x7d7468,r:.9,u:.4},R=[[[9.3,3.9,10.55],[9.2,5.0,10.7],[9.0,6.2,11.0],[8.6,7.2,11.3]],[[9.2,5.0,10.7],[8.5,5.9,11.4],[7.9,6.5,12.0]],[[9.1,5.6,10.85],[9.7,6.8,11.0],[9.8,7.7,11.2]]];R.forEach((c,i)=>p.tubo(c,i?.028:.05,N,10))}
/* ciuffi d'erba e pianticelle basse, più fitti ai bordi */
{const e=new THREE.BufferGeometry(),V=[],N=[],I=[];for(let i=0;i<15;i++){const a=i*2.4,r=.012+.014*(i%4),h=.055+.075*((i*7)%5)/4,w=.0035,c=Math.cos(a),s=Math.sin(a),k=V.length/3,o=.03+.03*(i%3);V.push(c*r-s*w,0,s*r+c*w,c*r+s*w,0,s*r-c*w,c*(r+o*.45)-s*w*.7,h*.7,s*(r+o*.45)+c*w*.7,c*(r+o),h,s*(r+o));for(let j=0;j<4;j++)N.push(c*.25,.95,s*.25);I.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+1,k,k+2,k+3,k+1)}
e.setAttribute('position',new THREE.Float32BufferAttribute(V,3));e.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));e.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(V.length/3*2),2));e.setIndex(I);
for(let i=0;i<230;i++){const q=caso(),z=q<.42?9.5+caso()*.9:q<.8?15.5+caso()*1.2:11+caso()*4.5,x=-12.3+caso()*20.6;if(z>15&&x>1.2||x>4&&z<11)continue;p.agg(e,{c:[0x7d8436,0x989248,0x6b7430,0xb3a263][i%4],r:.9,u:.3},x,g0(x)-.01,z,[caso()*6,(caso()-.5)*.3])}
/* erba sul ciglio del muro */
for(let i=0;i<110;i++){const x=-16.5+caso()*17.6;p.agg(e.clone().scale(1.5,1.7+caso(),1.5),{c:[0x6d7f35,0x7f8c42,0x586c2f,0x9a9450][i%4],r:.9,u:.3},x,GIA.colle(x,17)+.12,16.99+caso()*.5,[caso()*6,(caso()-.6)*.4])}
/* sul muro a secco, dai giunti (foto): qualche ciuffo */
for(let i=0;i<26;i++){const x=-9+caso()*9.8;p.agg(e,{c:[0x5c7034,0x6f8038,0x8a8c48][i%3],r:.9,u:.3},x,g0(x)+.25+caso()*1.4,16.93,[caso()*6,-.9])}}
/* ---------- in fondo, dal lato opposto al portale (giro 166): il passaggio sfondato, le due finestrelle, la porta murata, il pluviale. Punti presi dalla foto:
   qz() dal bordo sinistro del varco, 294 punti per metro in largo; qy() 254 in alto. La sagoma del varco è VARCO in giardino_muri.js, il muro in esterno.js */
{const XM=-21.05,qz=x=>15.575-(x-145)/294,qy=y=>1.5+(825-y)/254,CH={c:0xa79f92,r:.95,u:.8,p:.2},SC={c:0x6d675e,r:.97,u:.8,p:.1},TU={c:0x8a7a63,r:.98,u:.8},CE={c:0x85857f,r:.95,u:.6},
  /* lastra sul muro: x0,x1,y0,y1 nei punti della foto, sp quanto sporge */
  la=(a,b,c,d,sp,s,rz=0)=>p.b(sp+.06,(d-c)/254,(b-a)/294,s,XM+sp/2-.03,qy(d),qz((a+b)/2),[0,rz,0],.012),
  sasso=(px,py,w,h,sp,s,i)=>p.s(sp,h,w,s,XM,qy(py)-h/2,qz(px),{seme:50+i,ammacca:.5,quadro:.45});
/* architrave, cornici e davanzali di pietra sono in giardino_muri.js (sassi), con la pietra del muro; qui le scheggiature, i cementi e i legni */
for(let i=0;i<7;i++)sasso(140+i*75+caso()*30,331,.14+caso()*.1,.05,.16,SC,i);
/* dentro: due pali e una tavola, appena visibili nel buio */
p.tubo([[-22.2,1.5,qz(392)],[-22.15,3.5,qz(385)]],.045,{c:0x4a2f22,r:1,u:.6},1);p.tubo([[-22.6,1.5,qz(215)],[-22.3,3.4,qz(300)]],.035,{c:0x3a2a20,r:1,u:.6},1);p.b(.03,.1,.42,{c:0x77726a,r:1,u:.6},-22.5,2.5,qz(300),[0,.1,0]);

/* rattoppo di cemento accanto al varco */
la(598,652,345,488,.012,{c:0x676c64,r:.97,u:.8},.01);
[[596,140],[590,205],[575,262]].forEach(([x,y],i)=>sasso(x,y,.09,.1,.12,SC,i));
[[1140,250],[1200,300],[1310,300]].forEach(([x,y],i)=>sasso(x,y,.12,.08,.14,SC,i+4));
p.b(.03,.62,.05,BANS,-21.42,3.84,qz(1262),[0,.03,0]);p.b(.02,.6,.2,{c:0x3a302a,r:1,u:.6},-21.45,3.84,qz(1200),[0,-.02,0]);
/* pluviale: chiaro sopra, bruno sotto, con i collari */
{const z=qz(887);p.c(.085,1.95,{c:0x98999a,r:.7,u:.7},XM+.13,3.5,z,{seg:14});p.c(.08,1.8,{c:0x2c1c18,r:.6,u:.5},XM+.13,1.72,z,{seg:14});p.c(.1,.12,{c:0x8a8b8b,r:.7,u:.6},XM+.13,3.46,z,{seg:14});[4.2,5.0,2.3].forEach(y=>p.b(.2,.035,.2,FERRO,XM+.08,y,z));p.s(.14,.12,.16,SC,XM+.05,5.3,z,{seme:7})}
/* porta murata: riquadro di cemento a sinistra, spalle chiare sbeccate, architrave rotta, blocchi grigi dentro; davanti un muretto basso */
la(916,1012,350,720,.02,{c:0x767571,r:.96,u:.8});la(1036,1112,352,432,.035,{c:0x5b564d,r:.97,u:.8},.02);sasso(1066,458,.18,.16,.08,{c:0x37332d,r:1,u:.6},9);
for(let r_=0;r_<4;r_++)for(let k=0;k<3;k++){const o=r_%2?-48:0,a=Math.max(1102,1102+k*98+o),b=Math.min(1392,1102+(k+1)*98+o+(k===2?60:0));if(b-a>14)la(a+1,b-1,440+r_*70+1,440+(r_+1)*70-1,.012+.006*caso(),{c:[0x82827d,0x8b8a84,0x7a7a76][(r_+k)%3],r:.96,u:.7})}
la(920,1240,722,822,.30,CE);la(1242,1590,726,822,.28,{...CE,c:0x7b7a72});}
posa(p,S)}
/* le tre lampadine: accese di sera con la luce sui materiali */
{const m=new THREE.MeshStandardNodeMaterial({color:0xfff3d8,emissive:0xffd9a0,emissiveIntensity:0}),e=[new THREE.SphereGeometry(.05,12,8).translate(3.85,g0(3.85)+GIA.LAMP_H+.075,18.1),new THREE.SphereGeometry(.05,8,6).translate(-6.24,5.74,ZR+.3),new THREE.BoxGeometry(.28,.02,.18).rotateX(.5).translate(-1.3,5.71,ZR+.29)];
 e.forEach(x=>{const o=via(M.metti(S,x,m,false));allOra(h=>{const on=Math.max(0,Math.min(1,h-18),Math.min(1,7-h));[].concat(o.material).forEach(q=>{q.emissiveIntensity=.05+4*on})})})}

/* ---------- verde: edera sul pluviale e sul muro, siepe che ricade dal ciglio, arbusto accanto al palco, fico ---------- */
{const L=[],V=[[.27,.30,.17],[.33,.36,.19],[.22,.26,.14],[.40,.42,.20]],ED=[[.36,.58,.24],[.46,.70,.28],[.28,.48,.20]],met=(x,y,z,w,h,d,c)=>L.push([x,y,z,w,h,d,c||V[Math.floor(caso()*4)]]);
for(let i=0;i<30;i++){const y=2.25+i*.27,w=(i<6?.55:i<20?.85:1.1)*(.8+caso()*.4);met(-9.8+(caso()-.5)*(i<6?.2:.5),y,ZR+.07,w,.8,.34,ED[i%3])}
for(let i=0;i<20;i++){const x=-17+i*.42+caso()*.3;met(x,3.4+caso()*1.4,16.75+caso()*.2,1.1,1.2+caso()*.6,.55);if(i%2)met(x,4.6+caso()*.5,17.2,1.3,1.1,1.0)}
[[-12.6,1.9,16.1,1.3,2.0,1.0],[-12.4,3.0,16.1,1.7,2.1,1.3],[-12.9,4.2,16.2,1.5,1.8,1.2],[-13.4,2.9,16.4,1.2,1.7,.8]].forEach(a=>met(...a,[.27,.27,.20]));
[[8.5,6.4,11.3],[7.9,6.1,12.0],[9.0,7.0,11.0],[9.8,7.2,11.2],[9.4,5.9,10.7],[8.3,7.1,11.6]].forEach(a=>met(...a,1.5,1.15,1.4,[.66,.60,.30]));
for(let i=0;i<9;i++)met(-7+i*1.05+caso()*.4,g0(-7+i)+2.55+caso()*.2,17.3+caso()*.4,1.0,.65,.9,[.52,.48,.28]);
M.copieModello('cespuglio',S,L.map(([x,y,z,w,h,d])=>[new THREE.Vector3(x,y,z),new THREE.Euler(0,(caso()-.5)*(d<w*.6?.5:6),0),new THREE.Vector3(w,h,d)]),{
  materiale:m=>{let d=m.userData.giardino;if(!d){d=m.clone();d.normalNode=T.normalViewGeometry;m.userData.giardino=d}return d},
  fatto(im){const c=new THREE.Color();L.forEach((b,i)=>im.setColorAt(i,c.setRGB(...b[6])));im.frustumCulled=false;im.castShadow=true;via(im);im.renderOrder=1}   /* dopo i muri: disegnate prima, dai bordi delle foglie si vedeva il cielo al posto del muro (giro 170) */})}
}
