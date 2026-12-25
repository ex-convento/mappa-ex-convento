/* Giardino (giro 165): ciò che sta nel giardino dietro il convento. Muri, scale, terreno, portale e corpi in fondo sono in prova/stanze/esterno.js.
   Posti e misure dalle foto dal drone e da terra di Francesco (aprile; solo riferimento, non nel progetto): calcolo delle camere, incertezza 10–20 cm.
   Una mesh con pezzi() per zona. Persone, scritte e nomi delle foto non si riportano; BAR è l'insegna fatta a mano.
   Quando si guarda il Deposito dal retro sparisce tutto insieme al muro (vedi via) */
export default {id:'giardino',soloLuci:['sole'],titolo:'Giardino',tieni:['oggetti'],lati:[],
  viste:{occhio:{p:[8.8,5.75,14.3],t:[-6,4.6,13.2]}},costruisci};

function costruisci(M){
const {THREE,S,TSL:T,pezzi,allOra,comune:{zone}}=M,PI=Math.PI,ZR=9.35,g0=x=>Math.max(1.8,2.62+.096*(x+5.5));
const caso=(s=>()=>((s=Math.imul(s^s>>>15,0x2c1b3c6d)+0x6d2b79f5|0)>>>0)/4294967296)(165);
const via=o=>{M.esterno?.(o,['deposito'],'muro',{es:[{x:-5.5,z:ZR-.15},{x:9,z:ZR-.15}],davanti:['laboratorio'],appeso:true});return o};
/* di sera gli oggetti prendono la luce delle due lampade sul muro: lo stesso conto del muro e del terreno (esterno.js), nessuna luce in più */
const SERA=T.uniform(0),LAMPADE=[[-6.24,5.75,[1,.62,.25],1],[-1.3,5.75,[.86,.95,1],1.5]].reduce((e,[x,y,c,f])=>{const d=T.vec3(x,y,ZR+.32).sub(T.positionWorld),q=d.length().add(.05),u=d.div(q);
  return e.add(T.vec3(...c).mul(T.normalWorldGeometry.dot(u).max(0).mul(T.smoothstep(-.1,.55,u.y)).div(q.mul(q).add(.35)).mul(f)))},T.vec3(0)).mul(T.diffuseColor.rgb).mul(SERA);
allOra(h=>{SERA.value=5*Math.max(0,Math.min(1,h-18),Math.min(1,7-h))});
const posa=(p,g)=>{const o=p.mesh(g);o.material=o.material.clone();o.material.emissiveNode=T.materialEmissive.add(LAMPADE);return via(o)};
/* ---------- sostanze ---------- */
const BANC={c:0x8d7f6d,r:.9,u:.7,p:.2,g:[1,0,0]},BANS={c:0x5d5245,r:.92,u:.7,p:.2,g:[1,0,0]},CUSC={c:0xe2e0da,r:.85,u:.15,p:.05},BLOC={c:0xa3a5a1,r:.95,u:.6,p:.2},CEPPO={c:0x7d6a55,r:.95,u:.7,p:.1},TAGLIO={c:0x8f6a48,r:.9,u:.6,p:.1},
  NERO={c:0x1d1d20,r:.7,u:.3,p:.1},PLASTICA={c:0x2c2f31,r:.5,u:.5,p:.3},FERRO={c:0x8f9496,r:.4,m:.6,u:.3},RUG={c:0x5a4038,r:.85,m:.1,u:.7},TELA={c:0xd2c7b6,r:.9,u:.25,p:.05},TENDA={c:0xb9a288,r:.9,u:.3},PALO={c:0x33302e,r:.55,m:.2,u:.3},
  ASSE=[{c:0xa88f6c,r:.7,u:.5,p:.2,g:[1,0,0]},{c:0x9b9184,r:.75,u:.55,p:.3,g:[1,0,0]},{c:0xb08a50,r:.65,u:.5,p:.2,g:[1,0,0]},{c:0x988b78,r:.75,u:.6,p:.3,g:[1,0,0]}],VERDE={c:0x14672f,r:1,u:.35},VASO={c:0xa3694a,r:.9,u:.4};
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
  /* bancone di bancali con il piano bianco e la ghiaia davanti */
  p.b(2.45,.045,.62,{c:0xd9d6ce,r:.5,u:.35},0,1.06,-1.12,0,.006);for(let k=0;k<2;k++)for(let i=0;i<7;i++)p.b(1.2,.095,.022,BANC,-.61+k*1.22,.06+i*.145,-1.37+(i%2)*.004);[-1.18,-.62,-.02,.02,.6,1.18].forEach(x=>p.b(.09,1.03,.09,BANS,x,.02,-1.31));p.b(2.3,.9,.02,NERO,0,.08,-1.2);
  /* onde di ceramica smaltata e la scritta fatta a mano */
  const F=-1.42,onda=(P,r,c,sq=.42)=>{const e=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(([a,b])=>new THREE.Vector3(-a,b,0))),P.length*5,r,6,false).scale(1,1,sq);p.agg(e,{c,r:.35,u:.35,p:.1},0,0,F)};
  const serie=(a,b,y,h,n)=>Array.from({length:n+1},(_,i)=>[a+(b-a)*i/n,y+(i%2?h:-h)]);
  onda(serie(-.92,.92,.93,.03,9),.062,0xa8482a);onda([[-1.06,.92],[-1.0,.74],[-1.1,.55],[-1.02,.36],[-1.06,.12]],.055,0xb98a2c);onda([[1.06,.92],[1.0,.72],[1.08,.52],[1.02,.32],[1.07,.12]],.055,0xb98a2c);
  onda([[-.86,.82],[-.62,.8],[-.55,.62],[-.78,.46],[-.84,.26],[-.66,.12]],.075,0x6d6862);onda([[-.42,.12],[-.36,.27],[-.18,.3],[-.06,.18],[.1,.16],[.26,.3],[.34,.4]],.055,0x9c4a48);onda([[.52,.82],[.76,.52],[1.0,.22]],.05,0x4d3340);onda([[.62,.12],[.68,.32],[.78,.12]],.07,0xc2a01e,.5);onda(serie(-.85,.9,.045,.018,6),.05,0x4b4a47);
  const B={c:0xdedacf,r:.6,u:.5,p:.1},gesso=(P,r=.042)=>{const e=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(([a,b])=>new THREE.Vector3(-a,b,0)),false,'centripetal'),P.length*4,r,7,false);p.agg(e,B,0,0,F-.03);P.forEach(([a,b])=>p.s(r*2.3,r*2.3,r*1.8,B,-a,b-r*1.15,F-.03,{seme:Math.round(a*50+b*9)&15,ammacca:.3,quadro:.9}))};
  gesso([[-.42,.26],[-.42,.5],[-.42,.76]]);gesso([[-.42,.76],[-.24,.74],[-.22,.6],[-.4,.52]]);gesso([[-.4,.52],[-.17,.48],[-.16,.32],[-.42,.27]]);
  gesso([[-.08,.27],[-.01,.52],[.05,.77]]);gesso([[.05,.77],[.12,.52],[.18,.29]]);gesso([[-.02,.46],[.14,.46]]);gesso([[.28,.28],[.28,.52],[.27,.76]]);gesso([[.27,.76],[.46,.74],[.47,.58],[.29,.52]]);gesso([[.33,.5],[.46,.38],[.54,.27]]);
  /* sul piano: secchiello, scatola, bicchieri, vassoio */
  p.t([[0,0],[.075,0],[.1,.19],[.092,.19],[.07,.01],[0,.01]],{c:0xa9b0ad,r:.4,u:.3},.05,1.105,-1.08,1,{seg:16});p.b(.3,.16,.22,{c:0x9a7751,r:.9,u:.3,g:[0,.5,0]},-.45,1.105,-1.05,[.12],.002);for(let i=0;i<7;i++)p.t([[0,0],[.03,0],[.036,.1],[.032,.1],[.027,.008],[0,.008]],{c:0xc9d3d2,r:.15,u:.1},.5+(i%4)*.09,1.105,-1.0-(i>3)*.1,1,{seg:9});
  /* frigo basso e mensola dietro */
  p.b(.62,.85,.6,{c:0xd3d4d2,r:.35,u:.3},-.8,.0,1.0,0,.015);p.b(1.1,.9,.4,BANS,.5,0,1.12);p.b(1.2,.03,.46,ASSE[1],.5,.9,1.12)});
/* massi ai lati del bancone, ghiaia, tappeto verde, tavolo bianco, bancali, bidoni, blocchi */
[[2.28,16.72,.34,.42],[5.25,16.8,.3,.4],[5.1,16.45,.3,.2]].forEach(([x,z,w,h],i)=>p.s(w,h,w*.9,{c:0x9c907c,r:.97,u:.6},x,g0(x)-.03,z,{seme:20+i,ammacca:.35,quadro:.55}));
const chino=(w,d,x,z,s,h=.012)=>p.b(w,h,d,s,x,g0(x)+.004,z,[0,0,.0957]);chino(2.2,3.0,6.75,18.6,VERDE);chino(3.3,.75,9.4,17.15,VERDE);for(let i=0;i<46;i++)p.b(.05+caso()*.06,.02,.04+caso()*.05,{c:0xb9b2a4,r:1,u:.3},2.4+caso()*2.9,g0(3.8)-.004+(caso()-.5)*.02,16.3+caso()*.32,[caso()*3]);
p.con(6.7,g0(6.7),17.25,.1,p=>{const B={c:0xdcdad4,r:.5,u:.3};p.b(.8,.035,.8,B,0,.72,0,0,.006);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([i,k])=>p.b(.05,.72,.05,B,i*.36,0,k*.36))});
bancale(p,9.6,g0(9.6),18.9,.1);bancale(p,9.62,g0(9.6)+.144,18.88,.14);p.t([[0,0],[.11,0],[.115,.13],[0,.13]],{c:0x59605f,r:.4,m:.3,u:.4},9.5,g0(9.6)+.29,18.8,1,{seg:16});p.t([[0,0],[.2,0],[.27,.16],[.255,.16],[.18,.012],[0,.012]],{c:0x2f7ba0,r:.4,u:.3},7.9,g0(7.9),19.6,1,{seg:20});
bidone(p,8.7,17.9,.27,.66);bidone(p,8.35,18.5,.27,.66);bidone(p,1.15,16.5,.26,.62);ceppo(p,.62,16.35,.27,.72);p.t([[0,0],[.05,0],[.1,.05],[.095,.055],[0,.01]],VASO,.6,g0(.6)+.7,16.3,1,{seg:16});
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
[[-1.72,10.1],[-.05,10.15],[1.62,10.2]].forEach(([x,z],i)=>{blocco(p,x,g0(x),z,PI/2);p.t([[0,0],[.07,0],[.1,.15],[.11,.15],[.11,.17],[.09,.17],[.06,.02],[0,.02]],VASO,x,g0(x)+.2,z-.05,1,{seg:16});p.s(.22,.2,.22,{c:0x3f5a26,r:.9},x,g0(x)+.33,z-.05,{seme:33+i,ammacca:.7,carta:true})});
/* ceppi e bidoni, pietre sparse, lastra ai piedi della scala corta */
ceppo(p,3.62,11.35,.25,.6);bidone(p,3.3,10.35,.24,.55,{c:0x5c6264,r:.5,u:.4});bidone(p,-6.55,9.85,.25,.6);bidone(p,-7.05,10.3,.23,.55,{c:0x27304a,r:.5,u:.4});bidone(p,-5.4,16.45,.27,.66);bidone(p,-6.0,16.4,.27,.66,PLASTICA);bidone(p,-3.7,16.3,.24,.55,{c:0x5c6264,r:.5,u:.4});
p.b(.95,.03,.5,TAGLIO,4.62,g0(4.6)+.16,10.55,[PI/2,0,.55]);for(let i=0;i<46;i++){const x=-10+caso()*20.5,z=9.8+caso()*6.6,w=.03+caso()*caso()*.2;p.s(w*1.4,w*.6,w,{c:[0xa79d8b,0xbab2a2,0x8f8675][i%3],r:1,u:.4},x,g0(x)-w*.15,z,{seme:i%7,ammacca:.3,quadro:.6,ry:caso()*3})}
posa(p,g)}

/* ---------- lampade sul muro, pali di ferro con la rete lungo il muro a secco, fichi d'India, cycas ---------- */
{const p=pezzi(),CAVO={c:0xd3d0c8,r:.6};
p.con(-6.24,5.78,ZR+.02,0,p=>{p.b(.1,.1,.03,CAVO,0,0,0);p.tubo([[0,.05,.02],[0,.12,.16],[0,.07,.27]],.012,CAVO,4);p.t([[.02,.08],[.05,.05],[.13,0],[.125,0],[.045,.045],[0,.07]],{c:0xd9d6cc,r:.4,u:.2},0,-.04,.28,1,{seg:16})});
p.con(-1.3,5.72,ZR+.02,0,p=>{p.b(.04,.24,.2,NERO,0,0,.1);p.b(.34,.24,.05,NERO,0,0,.26,[0,.5,0],.01)});
p.tubo([[-6.2,5.8,ZR+.02],[-5.2,5.72,ZR+.02],[-4.9,5.5,ZR+.02],[-3.9,5.42,ZR+.02],[-2.6,5.5,ZR+.02],[-1.4,5.75,ZR+.02]],.008,CAVO,20);p.tubo([[-4.95,5.5,ZR+.02],[-4.93,3.4,ZR+.02]],.007,CAVO,1);p.b(.09,.14,.06,NERO,-4.93,3.3,ZR+.03);
/* pali: piede davanti al muro, cima oltre il ciglio; corrente orizzontale e rete */
const PZ=16.62,XP=[.95,-.72,-2.2,-3.8,-5.4,-7.0,-8.6];XP.forEach((x,i)=>{const y=g0(x);p.tubo([[x,y-.1,PZ],[x+.04,y+5.0,PZ+1.25]],.032,RUG,1);if(i)for(let k=0;k<3;k++){const a=(k-1)*.0;p.tubo([[XP[i-1],g0(XP[i-1])+3.3+k*.8,PZ+.85+k*.2],[x,y+3.3+k*.8,PZ+.85+k*.2]],.004,RUG,1)}
  for(let k=1;k<5&&i;k++){const t=k/5,X=XP[i-1]+(x-XP[i-1])*t,Y=g0(X);p.tubo([[X,Y+3.1,PZ+.8],[X+.03,Y+4.9,PZ+1.24]],.0035,RUG,1)}});
p.tubo([[1.15,g0(1.1)+1.32,PZ+.28],[-8.8,g0(-8.8)+1.32,PZ+.28]],.026,RUG,1);p.tubo([[1.0,g0(1)+4.0,PZ+1.0],[3.4,g0(3)+3.7,20.0]],.026,RUG,1);p.tubo([[1.0,g0(1)+3.1,PZ+.8],[3.0,g0(3)+3.0,19.8]],.024,RUG,1);
/* un palo nero e due aste appoggiate al muro */
p.tubo([[-9.6,g0(-9.6),15.9],[-10.2,g0(-9.6)+2.3,16.75]],.03,NERO,1);
/* fichi d'India sul muro in fondo: pale una sull'altra */
const pala=(x,y,z,h,ry,inc,liv)=>{const FI={c:[0x5f7a3c,0x6b8545,0x55703a,0x7d8c48][Math.floor(caso()*4)],r:.75,u:.35,p:.1},e=new THREE.SphereGeometry(1,8,6).scale(h*.36,h*.5,h*.075).translate(0,h*.48,0).rotateZ(inc).rotateY(ry);p.agg(e,FI,x,y,z);
  if(liv>0)for(let k=0;k<(liv>1?2:1+(caso()<.5));k++){const a=inc+(k?-.65:.55)*(.6+caso()*.6),d=h*.86;pala(x-Math.sin(inc)*d*Math.cos(ry),y+Math.cos(inc)*d,z+Math.sin(inc)*d*Math.sin(ry),h*(.78+caso()*.2),ry+(caso()-.5)*1.4,a,liv-1)}};
[[8.6,7.2,20.5,.42,3],[9.4,7.15,20.55,.46,3],[10.3,7.2,20.5,.4,3],[7.7,7.15,20.6,.42,3],[4.0,7.8,20.6,.44,3],[3.3,7.85,20.55,.4,2],[5.3,7.2,20.6,.38,2],[12.9,7.8,18.6,.45,3],[13.0,7.75,19.6,.42,3],[13.1,7.7,20.6,.44,3]].forEach(([x,y,z,h,l])=>{for(let k=0;k<2;k++)pala(x+(caso()-.5)*.3,y,z+(caso()-.5)*.2,h,caso()*3,(caso()-.5)*.6,l)});
/* cycas accanto al portale: fronde arcuate, le più basse secche */
const fronda=(x,y,z,a,L,alto,s)=>{const V=[],I=[],n=14;for(let i=0;i<=n;i++){const t=i/n,r=L*Math.sin(t*1.25)/.95,h=alto*Math.sin(t*2.15)-t*t*L*.25,l=.17*Math.sin(Math.min(1,t*1.15)*PI)**.6+.012,d=i%2?.55:1;[-l*d,0,l*d].forEach((o,k)=>V.push(r*Math.cos(a)-o*Math.sin(a),h+(k===1?0:-.035),r*Math.sin(a)+o*Math.cos(a)));if(i)for(let k=0;k<2;k++){const A=(i-1)*3+k,B=A+3;I.push(A,B,A+1,A+1,B,B+1,A,A+1,B,A+1,B+1,B)}}
  const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.Float32BufferAttribute(V,3));e.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(V.length/3*2),2));e.setAttribute('normal',new THREE.Float32BufferAttribute(V.map((_,i)=>i%3===1?1:0),3));e.setIndex(I);p.agg(e,s,x,y,z)};
[[8.75,11.75,1],[9.5,12.4,.85]].forEach(([x,z,k])=>{const y=g0(x);p.t([[0,0],[.17,0],[.19,.15],[.15,.4],[.08,.46],[0,.46]],{c:0x5a4a3a,r:1,u:.6},x,y,z,k,{seg:12});for(let i=0;i<20;i++){const b=i<6;fronda(x,y+.36*k,z,i*2.4+k,(b?.95:1.05)*k,(b?.1:.45+(i%4)*.16)*k,b?{c:0x8f6f3c,r:.9,u:.3}:{c:[0x3d5a2c,0x476634][i%2],r:.8,u:.3})}});
/* rami del fico accanto al portale */
{const N={c:0x7d7468,r:.9,u:.4},R=[[[9.3,3.9,10.55],[9.2,5.0,10.7],[9.0,6.2,11.0],[8.6,7.2,11.3]],[[9.2,5.0,10.7],[8.5,5.9,11.4],[7.9,6.5,12.0]],[[9.1,5.6,10.85],[9.7,6.8,11.0],[9.8,7.7,11.2]]];R.forEach((c,i)=>p.tubo(c,i?.028:.05,N,10))}
posa(p,S)}
/* le due lampadine: accese di sera con la luce sul muro (esterno.js) */
{const m=new THREE.MeshStandardNodeMaterial({color:0xfff3d8,emissive:0xffd9a0,emissiveIntensity:0}),e=[new THREE.SphereGeometry(.05,8,6).translate(-6.24,5.74,ZR+.3),new THREE.BoxGeometry(.28,.02,.18).rotateX(.5).translate(-1.3,5.71,ZR+.29)];
 e.forEach(x=>{const o=via(M.metti(S,x,m,false));allOra(h=>{const on=Math.max(0,Math.min(1,h-18),Math.min(1,7-h));[].concat(o.material).forEach(q=>{q.emissiveIntensity=.05+4*on})})})}

/* ---------- verde: edera sul pluviale e sul muro, siepe che ricade dal ciglio, arbusto accanto al palco, fico ---------- */
{const L=[],V=[[.27,.27,.19],[.33,.33,.22],[.22,.23,.16],[.40,.38,.24]],met=(x,y,z,w,h,d,c)=>L.push([x,y,z,w,h,d,c||V[Math.floor(caso()*4)]]);
for(let i=0;i<17;i++){const y=2.3+i*.47,w=(i<4?.5:i<12?.75:.95)*(.8+caso()*.5);met(-9.8+(caso()-.5)*(i<4?.2:.5),y,ZR+.05,w,.75,.3)}
for(let i=0;i<20;i++){const x=-17+i*.42+caso()*.3;met(x,3.4+caso()*1.4,16.75+caso()*.2,1.1,1.2+caso()*.6,.55);if(i%2)met(x,4.6+caso()*.5,17.2,1.3,1.1,1.0)}
[[-12.6,1.9,16.1,1.3,2.0,1.0],[-12.4,3.0,16.1,1.7,2.1,1.3],[-12.9,4.2,16.2,1.5,1.8,1.2],[-13.4,2.9,16.4,1.2,1.7,.8]].forEach(a=>met(...a,[.27,.27,.20]));
[[8.5,6.4,11.3],[7.9,6.1,12.0],[9.0,7.0,11.0],[9.8,7.2,11.2],[9.4,5.9,10.7],[8.3,7.1,11.6]].forEach(a=>met(...a,1.5,1.15,1.4,[.66,.60,.30]));
for(let i=0;i<9;i++)met(-7+i*1.05+caso()*.4,g0(-7+i)+2.55+caso()*.2,17.3+caso()*.4,1.0,.65,.9,[.52,.48,.28]);
M.copieModello('cespuglio',S,L.map(([x,y,z,w,h,d])=>[new THREE.Vector3(x,y,z),new THREE.Euler(0,(caso()-.5)*(d<w*.6?.5:6),0),new THREE.Vector3(w,h,d)]),{
  materiale:m=>{let d=m.userData.giardino;if(!d){d=m.clone();d.normalNode=T.normalViewGeometry;m.userData.giardino=d}return d},
  fatto(im){const c=new THREE.Color();L.forEach((b,i)=>im.setColorAt(i,c.setRGB(...b[6])));im.frustumCulled=false;im.castShadow=true;via(im)}})}
}
