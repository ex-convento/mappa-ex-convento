/* Angoli dello Studio rifatti da vicino (giro 158), dalle foto di Francesco del 24/12/2026: appendiabiti con i vestiti, stampante 3D, valigia, cassettiera, scaffale della scrivania,
   stufetta, fiori, vaso dei cavallini. Attrezzi di studio_smalto.js e studio_oggetti.js; li posa studio_arredi.js. Marchi, scritte e volti non riportati: stampe ed etichette sono inventate. */
export default function angoli(M,A,O,so){
const {THREE}=M,PI=Math.PI,{sm1,geo,posto,rete,uvDi,vaso,tubo,punta,B1,B2,mix,sfuma}=A;
let s=158;const Q=()=>((s=(s*16807)%2147483647)/2147483647);
const stoffa=(k,c=0xffffff,o={})=>sm1(k,c,c,{ru:.95,ri:.03,to:0,...o}),spec=(x,n)=>Math.sign(x)*Math.abs(x)**n;

/* ---------- vestiti appesi: anelli che dal gancio si allargano nelle spalle e poi cadono, con le pieghe che si aprono verso il basso ----------
   X, Z: palo; a: verso; r: distanza dal palo; y: orlo; h, w, d: misure; n: pieghe; maniche: lunghezza (0–1) */
const capo=({X,Z,a,r,y,h,w,d,st,n=7,maniche=0,rip=1,ma=st,polso})=>{posto({X:X+Math.cos(a)*r,Z:Z+Math.sin(a)*r,y,giro:PI/2-a});const R=17,seg=38,f1=Q()*7,f2=Q()*7,f3=Q()*7,f4=Q()*7,P=[],F=[];
  const larg=k=>w/2*(.13+.87*sfuma(-.06,.40,k)**.8)*(1+.12*k),spes=k=>d/2*(.34+.66*sfuma(-.05,.22,k))*(1+.35*k);
  for(let j=0;j<=R;j++){const t=j/R,k=1-t,am=.05+.15*k**.7,ri=[],fo=[];for(let i=0;i<seg;i++){const f=i*2*PI/seg,c=Math.cos(f),z=Math.sin(f),e=am*Math.sin(n*f+f1+1.1*Math.sin(2*f+f2)+1.6*k*Math.sin(f3))+am*.5*Math.sin((2*n+1)*f+f4+k*2.4)+.03*Math.sin(3*f+k*9+f2);
      ri.push([larg(k)*spec(c,.8)*(1+e*.45),h*t+k**4*.022*Math.sin(3*f+f1),spes(k)*spec(z,.8)*(1+e*1.5)-.015*k]);fo.push(e)}P.push(ri);F.push(fo)}
  P.unshift(P[0].map(()=>[0,.03,-.015]));F.unshift(F[0]);
  rete(P,seg,P.length,(j,u)=>{const e=F[j][Math.round(u*seg)%seg],t=Math.max(0,j-1)/R;return{uv:uvDi(st.k,(u*rip)%1.0001,t),c:st.c,om:j===0?.2:Math.max(.42,Math.min(1,.80+e*2.1)),ru:st.ru,ri:st.ri,to:0,ac:0,su:1}});
  if(maniche)[-1,1].forEach(q=>{const N=12,m=14,g1=Q()*7,L=h*maniche,x0=larg(.3)*.86,T=[];for(let j=0;j<=N;j++){const t=j/N,k=1-t,cx=q*(x0+.035*Math.sin(k*2.6)),cz=.02+.05*k,rr=(polso&&j<2?.031:.05-.012*k)*(j===0?.86:1)*(t>.9?.7:1);T.push(Array.from({length:m},(_,i)=>{const f=i*2*PI/m,e=1+.10*Math.sin(k*30+2*Math.cos(f+g1)+g1)*(polso&&j<2?0:1);return[cx-q*.05*t**2+Math.cos(f)*rr*e,h*.86-L*k+(j===0?0:.004*Math.sin(f*2)),cz+Math.sin(f)*rr*.8*e]}))}
    T.unshift(T[0].map(()=>[q*(x0+.02),h*.86-L+.012,.07]));rete(T,m,T.length,(j,u)=>({uv:uvDi(ma.k,u*.45+.05,j/T.length*.8),c:ma.c,om:j===0?.2:.82+.18*Math.sin(u*2*PI),ru:ma.ru,ri:ma.ri,to:0,ac:0,su:1}))})};
/* borsa di tela: sacco piatto e molle, due manici fino al gancio, un po' inclinata. q: quale delle quattro stampe */
const borsa=({X,Z,a,r,y,w=.34,h=.38,man=.24,inc=0,q=0})=>{posto({X:X+Math.cos(a)*r,Z:Z+Math.sin(a)*r,y,giro:PI/2-a});const c=Math.cos(inc),n=Math.sin(inc),gi=([x,yy,z])=>[x*c-yy*n,x*n+yy*c,z],st=stoffa('borse',0xf4ead6),R=10,m=11,f1=Q()*7,f2=Q()*7,P=[],lato=m*2+2;
  for(let j=0;j<=R;j++){const t=j/R,yy=-man-h*(1-t),sp=.010+.034*Math.sin(PI*Math.min(1,(1-t)*1.1))**.8,ww=w/2*(1-.05*Math.sin(t*PI)-.36*t*t),ri=[];const onda=x=>(.012+.016*t)*Math.sin(x*(19+9*t)+f1+t*2.4)+(.007+.012*t)*Math.sin(x*41+f2-t*3);
    for(let i=0;i<=m;i++){const x=ww*(1-2*i/m);ri.push([x,yy+.006*Math.sin(x*25+f1)*(1-t),sp*Math.cos(x/ww*1.35)+onda(x)+.012])}for(let i=0;i<=m;i++){const x=-ww*(1-2*i/m);ri.push([x,yy+.006*Math.sin(x*25+f1)*(1-t),-sp*Math.cos(x/ww*1.35)+onda(x)*.6])}P.push(ri)}
  const G=P.map(l=>l.map(gi));G.unshift(G[0].map(()=>gi([0,-man-h+.004,.01])));
  rete(G,lato,G.length,(j,u)=>{const i=Math.round(u*lato)%lato,fr=i<=m,x=fr?1-i/m:(i-m-1)/m,t=Math.max(0,j-1)/R;return{uv:uvDi('borse',(q%2+mix(.04,.96,1-x))/2,(1-(q>>1)+mix(.04,.96,fr?t:.96))/2),c:st.c,om:fr?.84+.16*Math.sin(x*w*(19+9*t)-w/2*19+f1+t*2.4):.6,ru:.95,ri:.03,to:0,ac:0,su:1}});
  [-1,1].forEach(k=>[.014,-.004].forEach(z=>tubo([gi([k*w*.20,-man-.05,z]),gi([k*w*.10,-man*.5,z+.006]),gi([k*.012,-.004,z*.6])],.0105,stoffa('grezzo',0xe6d6b4),{seg:7,lati:5,largo:1})))};
/* palo con i pomoli, portaombrelli e base a cupola */
const appendiabiti=(p,x,z,h,{NERO,GRIGIO})=>{const BA=so(0x5b5e62,.55,.35,.35);p.t([[0,0],[.198,0],[.205,.008],[.2,.022],[.14,.045],[.06,.062],[.034,.066],[.034,.075]],BA,x,0,z,1,{seg:36});p.c(.0285,h-.07,GRIGIO,x,.07,z,{seg:18});p.c(.026,.004,so(0x2a2b2d,.7),x,h,z,{seg:16});
  [[h-.11,.165,0],[h-.30,.145,PI/4]].forEach(([y,l,o])=>{for(let i=0;i<4;i++){const a=o+i*PI/2,c=Math.cos(a),n=Math.sin(a);p.c(.0085,l,GRIGIO,x+c*.02,y,z+n*.02,{seg:8,rot:[-a+PI/2,PI/2]});p.c(.026,.034,NERO,x+c*(l+.008),y,z+n*(l+.008),{seg:16,rot:[-a+PI/2,PI/2]});p.c(.013,.006,so(0x4a4c4f,.4),x+c*(l+.042),y,z+n*(l+.042),{seg:12,rot:[-a+PI/2,PI/2]})}});
  p.t([[.030,0],[.046,.004],[.046,.05],[.030,.054]],NERO,x,.47,z,1,{seg:16});[.55,.55+PI].forEach(a=>p.t([[.050,.0],[.068,.0],[.074,.04],[.070,.044],[.064,.04],[.050,.01]],NERO,x+Math.cos(a)*.105,.475,z+Math.sin(a)*.105,1,{seg:22}))};
const guardaroba=p=>{const NAVY=stoffa('tinta',0x18203c),NEROT=stoffa('tinta',0x1b1b1f);let X=-2.12,Z=-.76;
  capo({X,Z,a:.75,r:.135,y:.50,h:.95,w:.30,d:.10,st:NEROT,n:6});capo({X,Z,a:2.3,r:.13,y:.56,h:.90,w:.28,d:.10,st:stoffa('tinta',0x54505a),n:6});capo({X,Z,a:-.95,r:.135,y:.62,h:.96,w:.31,d:.13,st:stoffa('scozzese'),n:7,maniche:.74,rip:2,ma:stoffa('scozzese')});
  capo({X,Z,a:3.6,r:.13,y:.70,h:.85,w:.28,d:.11,st:NEROT,n:6});
  [[2.0,.15,1.60,.07,2,.36],[1.55,.17,1.60,-.12,3,.36],[-.12,.19,1.40,-.05,1,.40],[1.15,.20,1.47,.12,0,.38],[.72,.225,1.44,-.10,2,.36],[.95,.262,1.42,.03,0,.35]].forEach(([a,r,y,inc,q,h],i)=>borsa({X,Z,a,r,y,inc,q,h,man:.20+i%2*.05}));
  /* lacci dei grembiuli fino a terra */
  const LA=stoffa('tinta',0x17171a);posto({X,Z,y:0,giro:0});[[[.13,.72,.10],[.10,.5,.12],[.14,.25,.09],[.10,.07,.13],[.02,.065,.19]],[[.17,.80,.0],[.16,.5,.03],[.18,.3,.05],[.17,.10,.10]],[[.08,.75,.17],[.05,.55,.18],[.06,.33,.17]]].forEach(l=>tubo(l,.0055,LA,{seg:16,lati:4}));
  X=-2.05;Z=-1.52;capo({X,Z,a:2.5,r:.11,y:.88,h:.68,w:.26,d:.09,st:stoffa('tinta',0xcfd23a),n:6});capo({X,Z,a:2.15,r:.13,y:.78,h:.80,w:.28,d:.12,st:stoffa('tinta',0xf1ede4),n:5,maniche:.62});
  capo({X,Z,a:1.30,r:.165,y:.62,h:.86,w:.27,d:.13,st:stoffa('tigre'),n:6,maniche:.76,rip:1,ma:stoffa('tigre')});capo({X,Z,a:.05,r:.165,y:.58,h:1.04,w:.27,d:.14,st:NAVY,n:6,maniche:.80,polso:true});capo({X,Z,a:-1.5,r:.12,y:.68,h:.9,w:.25,d:.10,st:NEROT,n:6});
  /* l'ombrello richiuso ai piedi */
  p.s(.24,.06,.10,so(0x2b2522,.8,.3),X+.13,.045,Z+.12,{ry:.6,seme:41,ammacca:.45});p.s(.12,.05,.09,so(0x6d6152,.9,.3),X+.05,.07,Z+.15,{ry:-.3,seme:42,ammacca:.5})};

/* ---------- cassettiera chiara con la stampante 3D: il cassetto di mezzo manca e si vedono i fogli ---------- */
const stampante=(p,{BETULLA,ALLU,CROMO,NERO,BIANCO,CARTA,SCHERMO})=>{const SC=so(0x3a342b,.9),y=.55,at=(x,yy,z)=>p.punto(x,yy,z);
  p.b(.42,.025,.44,BETULLA,0,.525,0,0,.003);p.b(.42,.02,.44,BETULLA,0,.05,0);[-1,1].forEach(k=>p.b(.018,.46,.44,BETULLA,k*.201,.065,0));p.b(.39,.46,.012,SC,0,.065,-.21);p.b(.39,.012,.42,BETULLA,0,.24,0);p.b(.39,.012,.42,BETULLA,0,.365,0);
  [[.056,.186],[.372,.150]].forEach(([q,h])=>{p.b(.41,h,.016,BETULLA,0,q,.214,0,.002);p.b(.11,.016,.014,ALLU,-.05,q+h*.62,.226,[0,.35],.003)});p.c(.008,.004,CROMO,.16,.50,.223,{seg:10,rot:[0,PI/2]});
  [[.02,.253,.02,.30,.21,.1],[-.05,.258,.04,.21,.30,.4],[.06,.262,.05,.21,.29,-.2]].forEach(([x,q,z,w,d,ry])=>p.b(w,.005,d,CARTA,x,q,z,[ry,.04]));p.b(.09,.05,.12,CARTA,.11,.262,.10,[.3]);p.b(.30,.02,.24,NERO,0,.252,-.02,[.05]);
  [-.17,.17].forEach(x=>[-.18,.18].forEach(z=>{p.c(.021,.02,NERO,x-.01,.022,z,{seg:14,rot:[PI/2+.3,PI/2]});p.c(.008,.03,CROMO,x,.03,z,{seg:6})}));
  /* torre: tre colonne scanalate d'alluminio, base e testa bianca */
  p.b(.40,.05,.36,so(0xd9d8d2,.4,.2,.2),0,y,0,0,.02);p.b(.42,.14,.38,BIANCO,0,y+.82,0,0,.014);p.b(.44,.008,.40,BIANCO,0,y+.96,0,0,.003);
  [[-.17,.13],[.17,.13],[0,-.15]].forEach(([x,z])=>{p.b(.072,.78,.075,ALLU,x,y+.045,z,0,.02);[-.018,0,.018].forEach(q=>p.b(.0025,.77,.002,so(0x94979a,.5,.1,.1,{m:.3}),x+q,y+.05,z+.0378))});
  p.b(.29,.78,.004,so(0xbdbcb6,.5,.2,.1),0,y+.05,-.105);[-1,1].forEach(k=>p.b(.004,.78,.22,so(0xb2b1ab,.5,.2,.1),k*.165,y+.05,.0));p.c(.135,.008,so(0x3c3f42,.18,.1,.2),0,y+.055,.02,{seg:36});p.c(.14,.006,ALLU,0,y+.05,.02,{seg:36});
  p.b(.13,.045,.004,so(0x101b3a,.12,0,0),-.01,y+.872,.191);O.schermo('tinta',at(-.01,y+.895,.1935),.085,.012,p.verso(0),0,.08);p.c(.016,.014,ALLU,.10,y+.892,.19,{seg:18,rot:[0,PI/2]});p.b(.012,.02,.003,NERO,-.11,y+.885,.191);p.b(.014,.014,.003,NERO,-.135,y+.888,.191);
  /* testina appesa ai tre carrelli, con le aste doppie e il fascio dei cavi */
  const e=[.0,y+.33,.02],T=[[-.13,y+.62,.10],[.13,y+.62,.10],[0,y+.62,-.08]];T.forEach(([x,q,z])=>{p.b(.05,.06,.03,NERO,x,q-.03,z,0,.004);[-.014,.014].forEach(o=>p.tubo([[x+o,q,z],[e[0]+x*.22+o,e[1]+.02,e[2]+(z-e[2])*.25]],.0042,so(0x6f7274,.35,.1,.1,{m:.5}),3))});
  p.c(.045,.012,NERO,...e,{seg:16});p.b(.042,.07,.045,so(0x232528,.4),e[0],e[1]+.012,e[2],0,.004);p.c(.018,.05,so(0x8d9092,.3,.1,.1,{m:.6}),e[0],e[1]-.045,e[2],{seg:10,rb:.004});
  p.tubo(O.morbido([[-.10,y+.80,.09],[-.09,y+.62,.10],[-.075,y+.42,.12],[-.03,y+.29,.12],[.02,y+.28,.09],[.02,y+.39,.03]],26),.0065,NERO,26);p.tubo(O.morbido([[-.10,y+.80,.09],[-.085,y+.55,.11],[-.05,y+.36,.13],[.0,y+.25,.11],[.035,y+.33,.05]],22),.004,so(0x3b3d40,.5),22);
  O.lastra(at(-.135,y+.05,.169),dif(at(.135,y+.05,.169),at(-.135,y+.05,.169)),dif(at(-.135,y+.81,.169),at(-.135,y+.05,.169)),[.8,.86,.86,.06]);
  /* sopra: scodelle a macchie, attrezzi, una foto */
  const c=at(.05,y+.969,-.02);posto({X:c[0],Z:c[2],y:c[1],fine:1});vaso({p:A.PR.ciotola,R:.075,H:.06,f:sm1('schizzi',0xc79a5c,0xa87a40),dentro:sm1('cotto',0xb98a52),n:8,seg:28});const c2=at(.07,y+1.0,-.06);posto({X:c2[0],Z:c2[2],y:c2[1],fine:.9});vaso({p:A.PR.tonda,R:.045,H:.055,f:sm1('schizzi',0xc79a5c,0xa87a40),dentro:sm1('cotto',0xb98a52),n:7,seg:22});
  p.b(.12,.012,.05,so(0xe0a53a,.4),-.08,y+.968,.10,[.2],.004);p.b(.09,.014,.035,so(0xc2352c,.35),-.10,y+.968,.14,[-.15],.005);p.b(.13,.012,.016,so(0x2c4f9a,.35),-.12,y+.968,.05,[.5],.004);p.b(.07,.09,.004,so(0x1c1c1e,.3),.15,y+.968,.10,[-.2,-.2]);p.b(.05,.055,.0045,so(0x8f8c88,.3),.15,y+.985,.1008,[-.2,-.2]);p.s(.13,.13,.11,so(0xe6e8e8,.2,.05,.05),-.07,y+.968,-.06,{seme:52,ammacca:.7,carta:true})};
const dif=(a,b)=>a.map((t,i)=>t-b[i]);

/* ---------- valigia degli attrezzi: pannelli neri, spigoli d'alluminio tondi, chiusure ---------- */
const valigia=(p,{ALLU,NERO,CROMO,ROSSO})=>{const w=.33,d=.26,h=.64,PN=so(0x141416,.5,.15,.2),AL=so(0xb9bcbe,.3,.15,.15,{m:.6});p.b(w,h,d,PN,0,.045,0,0,.004);
  [.045,.385,.485,.585,h+.045-.012].forEach((y,i)=>[-1,1].forEach(k=>{const al=i&&i<4?.018:.022;p.b(w+.006,al,.010,AL,0,y-(i===0?0:al/2),k*(d/2),0,.004);p.b(.010,al,d+.006,AL,k*(w/2),y-(i===0?0:al/2),0,0,.004);if(i&&i<4){p.b(w+.008,.002,.0115,so(0x55585a,.5),0,y,k*(d/2));p.b(.0115,.002,d+.008,so(0x55585a,.5),k*(w/2),y,0)}}));
  [-1,1].forEach(a=>[-1,1].forEach(b=>{p.c(.0125,h,AL,a*(w/2-.004),.045,b*(d/2-.004),{seg:12});p.agg(new THREE.SphereGeometry(.0145,12,8),AL,a*(w/2-.004),h+.043,b*(d/2-.004))}));p.b(w-.03,.003,d-.03,PN,0,h+.045,0);
  [.385,.485,.585].forEach(y=>{p.b(.026,.044,.008,CROMO,-.105,y-.022,d/2+.005,0,.003);p.c(.007,.012,CROMO,-.105,y+.004,d/2+.012,{seg:10,rot:[PI/2,PI/2]});p.b(.016,.02,.006,CROMO,-.105,y-.014,d/2+.011,0,.002)});
  p.b(.013,.31,.007,AL,-.065,.06,d/2+.002,0,.003);p.b(.045,.018,.012,CROMO,-.068,.24,d/2+.008,0,.004);[[.02],[.115]].forEach(([x])=>{p.b(.03,.03,.007,CROMO,x,.065,d/2+.005,0,.002);p.b(.022,.022,.008,CROMO,x,.09,d/2+.004,0,.002)});
  p.tubo(O.morbido([[-.075,h+.05,0],[-.07,h+.075,0],[-.045,h+.084,0],[.045,h+.084,0],[.07,h+.075,0],[.075,h+.05,0]],18),.0075,CROMO,18);[-1,1].forEach(k=>p.b(.028,.006,.04,CROMO,k*.075,h+.047,0,0,.002));
  [-1,1].forEach(k=>{p.b(.016,.42,.010,ALLU,k*.085,.6,-d/2-.012,0,.003);p.c(.032,.022,NERO,k*(w/2-.02),.034,-d/2+.01,{seg:18,rot:[PI/2,PI/2]});p.b(.03,.03,.03,NERO,k*(w/2-.03),.01,d/2-.03,0,.004)});p.b(.215,.032,.034,NERO,0,1.005,-d/2-.012,0,.012);p.b(.045,.006,.02,ROSSO,0,1.035,-d/2-.012,0,.002)};

/* ---------- stufetta: guscio tondo con la griglia a lamelle curve e il manico in alto ---------- */
const stufetta=p=>{const BI=so(0xeceae3,.35,.15,.15),SC=so(0x55534f,.8),s=new THREE.Shape();s.moveTo(-.082,0);s.lineTo(.082,0);s.lineTo(.092,.05);s.bezierCurveTo(.125,.10,.122,.21,.062,.245);s.bezierCurveTo(.03,.262,-.03,.262,-.062,.245);s.bezierCurveTo(-.122,.21,-.125,.10,-.092,.05);s.lineTo(-.082,0);
  const b=new THREE.Path();b.moveTo(-.034,.226);b.bezierCurveTo(-.02,.246,.02,.246,.034,.226);b.bezierCurveTo(.02,.218,-.02,.218,-.034,.226);s.holes.push(b);
  p.agg(new THREE.ExtrudeGeometry(s,{depth:.085,bevelEnabled:true,bevelThickness:.014,bevelSize:.010,bevelSegments:3,curveSegments:14}).translate(0,.012,-.045),BI,0,0,0,[0,-.06]);p.b(.19,.014,.13,BI,0,0,0,0,.005);
  p.c(.083,.004,SC,0,.128,.052,{seg:34,rot:[0,PI/2-.06]});for(let i=-7;i<=7;i++){const y=i*.0108,l=Math.sqrt(Math.max(0,.083**2-y*y));if(l>.01)p.tubo([[-l,.128+y,.054-y*.06],[-l*.4,.128+y+.009,.062-y*.06],[l*.4,.128+y+.009,.062-y*.06],[l,.128+y,.054-y*.06]],.0026,BI,8)}
  {const c=[];for(let i=0;i<=36;i++){const a=i*PI/18;c.push([Math.cos(a)*.084,.128+Math.sin(a)*.084,.055-Math.sin(a)*.005])}p.tubo(c,.005,BI,36)}[[-.05,.02],[.05,.02]].forEach(([x,y])=>{p.c(.012,.012,BI,x,y+.018,.054,{seg:14,rot:[0,PI/2]})});p.c(.004,.004,so(0xc2352c,.3),0,.036,.056,{seg:8,rot:[0,PI/2]})};

/* ---------- scrivania: oggetti sul piano e nei due ripiani (stesse posizioni di prima) ---------- */
const scrivania=(p,y,m,b,{BIANCO,NERO,CARTA,CART,ROSSO,BLU,GIALLO,PLAST,ALLU,BRUNO})=>{const at=(x,q,z)=>p.punto(x,q,z),cel=(k,x,q,z,w,h,ry,rx=0,c=0xffffff,o={})=>{posto({X:at(x,q,z)[0],Z:at(x,q,z)[2],y:q,giro:p.verso(ry)});geo(new THREE.PlaneGeometry(w,h).rotateX(rx),sm1(k,c,0,{ru:.55,ri:.3,...o}),{uv:k})};
  /* tastiera, mouse, foglio sotto */
  p.b(.21,.0015,.13,CARTA,-.22,y,.20,[.25]);p.b(.44,.014,.135,NERO,-.2,y+.002,.18,[.06,.05],.004);cel('tasti',-.2,y+.0178,.18,.43,.126,.06,-PI/2+.05,0xffffff,{ru:.5});p.s(.062,.036,.105,so(0x131315,.35,.05,.1),.17,y,.17,{ry:.15,seme:2,ammacca:.02,quadro:.75});p.tubo(O.morbido([[.16,y+.01,.12],[.15,y+.006,.06],[.19,y+.005,-.02],[.16,y+.005,-.1]],12),.0018,NERO,12);
  /* portapenne giallo e nero con le forbici */
  const PE=(x,z,n,s0)=>{for(let i=0;i<n;i++)p.c(.0036,.13+.03*Q(),[ROSSO,BLU,GIALLO,NERO,so(0x4f8a4a,.4),so(0xb06a3a,.5),BIANCO][(i*3+s0)%7],x+(Q()-.5)*.035,y+.035,z+(Q()-.5)*.035,{seg:6,rot:[Q()*6,.14]})};
  p.t([[0,0],[.037,0],[.04,.1],[.0375,.1],[.035,.006],[0,.006]],so(0xd9ac2c,.3,.15,.1),.26,y,-.12,1,{seg:20});PE(.26,-.12,8,0);p.t([[0,0],[.038,0],[.038,.09],[.0355,.09],[.0355,.006],[0,.006]],NERO,.35,y,-.13,1,{seg:20});PE(.35,-.13,7,3);
  [[-.012,.3],[.016,-.25]].forEach(([dx,r])=>{const c=[];for(let i=0;i<=16;i++){const a=i*PI/8;c.push([.285+dx*2.1+Math.cos(a)*.019,y+.225+Math.sin(a)*.026,-.125])}p.tubo(c,.005,NERO,16);p.b(.012,.11,.003,ALLU,.283+dx*.6,y+.09,-.125,[0,0,r*.35])});
  /* blocchetto a colori, scatola gialla, valigetta rossa col blocco, fogli */
  [0xf29bb0,0xf6d56a,0x9ad0a0,0x8fc3e0,0xf2a05c,0xf29bb0,0xf6e07a,0x9ad0a0].forEach((c,i)=>p.b(.078,.0075,.078,so(c,.8,.05,.05),.31,y+i*.0076,.02,[.04+i*.006]));p.b(.045,.03,.03,GIALLO,.39,y,.03,[.1],.004);p.b(.036,.075,.036,so(0xc9a52c,.25,.1,.1),.225,y,-.045,[.1],.004);
  p.b(.20,.085,.16,so(0xc22a22,.35,.15,.15),.46,y,-.09,[.08],.014);p.b(.204,.006,.164,so(0x8f1a16,.4),.46,y+.052,-.09,[.08],.003);p.b(.05,.012,.012,so(0x8f1a16,.4),.452,y+.04,-.004,[.08],.003);for(let i=0;i<5;i++)p.b(.12,.0025,.085,[BLU,CARTA,so(0x9fc4d6,.6),CARTA,so(0xc4d6c0,.6)][i],.47,y+.086+i*.0027,-.1,[.1+i*.03]);p.b(.07,.001,.07,so(0xc9e07a,.8),.42,y+.0862,-.05,[.5]);
  for(let i=0;i<9;i++)p.b(.15-.01*(i%3),.0035+.002*(i%2),.11,CARTA,.455+(Q()-.5)*.012,y+i*.0046,.12,[.12+(Q()-.5)*.16,(Q()-.5)*.02]);cel('foglio',.455,y+.0445,.12,.14,.1,.12,-PI/2);p.b(.16,.005,.018,BLU,.27,y,.11,[.02],.001);
  /* accanto allo schermo: scatoline, timbri, cavo arrotolato, cucitrice */
  p.b(.07,.09,.03,BIANCO,-.03,y,-.10,[.1],.002);p.b(.072,.022,.031,so(0xc2352c,.5),-.03,y+.066,-.1,[.1]);p.c(.012,.055,BIANCO,.03,y,-.06,{seg:14});p.c(.012,.045,BIANCO,.052,y,-.045,{seg:14});p.c(.022,.02,BLU,-.42,y,.06,{seg:18});p.c(.012,.05,so(0xaab6c4,.3),-.47,y,.04,{seg:12,rb:.017});p.b(.09,.05,.04,CARTA,-.49,y,-.05,[.2]);
  for(let i=0;i<4;i++){const c=[];for(let k=0;k<=22;k++){const a=k*PI/11;c.push([.10+Math.cos(a)*(.035+i*.004),y+.004+i*.0035,-.07+Math.sin(a)*(.03+i*.003)])}p.tubo(c,.0028,so(0x8d8f91,.5),22)}p.b(.10,.016,.022,BLU,.17,y,-.03,[-.15],.006);p.b(.10,.012,.02,so(0x2c4a9a,.35),.17,y+.019,-.031,[-.15,0,.06],.005);
  /* ripiano di mezzo */
  for(let i=0;i<11;i++)p.b(.29+Q()*.02,.0085,.22,i===4||i===5?so(0xd7642a,.6):CARTA,-.37+(Q()-.5)*.02,m+i*.0088,.06,[.1+(Q()-.5)*.2]);p.b(.30,.0025,.215,CARTA,-.37,m+.099,.07,[.22]);p.b(.05,.09,.06,so(0x1d1d1f,.4),-.17,m,.08,[.2],.003);p.b(.052,.02,.062,so(0xb3282c,.45),-.17,m+.04,.08,[.2]);
  p.s(.2,.1,.16,so(0x2a2a2d,.85,.3),-.13,m,-.10,{seme:61,ammacca:.35});p.b(.30,.062,.22,so(0xefeee9,.6),.06,m,.10,[.04]);{const c=.062;cel('risma',.0645,m+c/2,.2112,.30,c,.04)}for(let i=0;i<4;i++)p.b(.21,.002,.27,CARTA,.03+i*.006,m+.0625+i*.0022,.09,[.15+i*.08]);cel('foglio',.048,m+.0725,.09,.2,.2,.39,-PI/2);
  p.b(.085,.02,.105,BIANCO,.06,m+.071,.13,[-.15],.009);p.b(.062,.003,.06,so(0x101114,.12),.058,m+.0905,.12,[-.15],.001);p.s(.13,.16,.12,so(0xeef0f0,.25,.05,.05),.17,m+.066,.12,{seme:62,ammacca:.75,carta:true});
  {const [X,q,Z]=at(.17,m,-.12);posto({X,Z,y:q,fine:1});vaso({p:[[.97,0],[1,.03],[1,.95],[1.03,1]],R:.085,H:.19,f:sm1('rose',0xffffff,0xb9a06a,{to:0}),dentro:sm1('tinta',0x3a2f28),n:6,seg:30,mano:.002,storto:0})}
  for(let i=0;i<14;i++){p.b(.17,.004,.17,so(0xf3f1ea,.2,.05,.05),.36,m+i*.0085,-.02,[.05],.0018)}p.b(.10,.0025,.075,so(0xd9b98c,.8),.33,m+.119,.02,[.1]);p.b(.05,.0022,.07,so(0xd9b98c,.8),.345,m+.1215,.03,[-.1]);p.b(.19,.03,.13,so(0xd8602a,.5),.37,m,.13,[.05],.003);p.s(.10,.06,.09,so(0x494c50,.3,.1,.1),.33,m+.03,.14,{seme:63,ammacca:.6,carta:true});
  p.b(.075,.065,.06,CARTA,.33,m,.225,[.1]);cel('pacco2',.333,m+.032,.2562,.07,.058,.1,0,0xffffff);p.b(.075,.06,.075,CARTA,.46,m,.21,[-.1],.002);p.t([[0,0],[.028,0],[.036,.095],[.034,.095],[.026,.005],[0,.005]],so(0xc9ccd0,.35,.1,.1),.47,m+.03,.12,1,{seg:18});for(let i=0;i<9;i++)p.c(.0034,.13,[so(0x3f6b45,.5),so(0xb03a30,.5),NERO,so(0xd9a08a,.6)][i%4],.47+(Q()-.5)*.03,m+.05,.12+(Q()-.5)*.03,{seg:6,rot:[Q()*6,.12]});
  /* ripiano in basso */
  p.b(.21,.17,.2,BIANCO,-.43,b,.05,[.05],.002);cel('foglio',-.425,b+.09,.1515,.19,.15,.05);p.t([[.012,0],[.04,0],[.04,.1],[.012,.1],[.012,0]],so(0xf0cfc6,.75,.05,.05),-.28,b,.2,1,{seg:22});p.t([[0,0],[.055,0],[.055,.16],[.052,.16],[.05,.01],[0,.01]],so(0x242426,.35),-.26,b,.06,1,{seg:22});p.b(.12,.003,.1,CARTA,-.28,b+.163,.08,[.4,.1]);
  O.scatola(p,-.11,b,.06,.2,.17,.24,.03);posto({X:0,Z:0});{const [X,q,Z]=at(-.11,b+.165,.13);posto({X,Z,y:q,giro:p.verso(.06)});geo(new THREE.PlaneGeometry(.17,.09).rotateX(-.12),sm1('libri',0xffffff,0,{ru:.6,ri:.2}),{uv:'libri'})}p.b(.17,.075,.16,so(0x6d5a48,.8),-.11,b+.12,.05);p.b(.10,.03,.03,BLU,-.08,b+.2,.13,[.3,0,.2],.008);
  for(let i=0;i<6;i++)p.b(.22,.012,.25,[so(0x8a6f4c,.8),CARTA,so(0x3a3d44,.7),CARTA,so(0x9a7b52,.8),so(0x23252c,.6)][i],.13,b+i*.0125,.04,[(Q()-.5)*.12]);p.b(.21,.13,.012,so(0xe0c22c,.5),.13,b+.075,-.02,[.05,-.25]);p.b(.19,.125,.10,so(0x19191b,.4),.12,b+.075,.11,[.1,.12],.003);{const [X,q,Z]=at(.128,b+.142,.170);posto({X,Z,y:q,giro:p.verso(.1)});geo(new THREE.PlaneGeometry(.186,.122).rotateX(.12),sm1('pacco',0xffffff,0,{ru:.4,ri:.4}),{uv:'pacco'})}
  O.scatola(p,.38,b,.07,.27,.17,.28,-.04);{const [X,q,Z]=at(.374,b+.09,.2145);posto({X,Z,y:q,giro:p.verso(-.04)});geo(new THREE.PlaneGeometry(.268,.166),sm1('pacco2',0xffffff,0,{ru:.8,ri:.05}),{uv:'pacco2'})}p.b(.09,.16,.03,BIANCO,.35,b+.07,.10,[.1,0,-.3],.002);p.b(.092,.05,.031,so(0xb3282c,.5),.342,b+.16,.10,[.1,0,-.3]);p.s(.14,.12,.12,so(0xd9d3dc,.25,.05,.05),.44,b+.12,.08,{seme:64,ammacca:.7,carta:true});p.s(.2,.08,.18,so(0x2b2a2c,.8),.38,b+.08,.02,{seme:65,ammacca:.5})};

/* ---------- mazzo di fiori secchi viola e rosa, col vasetto ---------- */
const fiori=(X,y,Z)=>{posto({X,Z,y,fine:1});vaso({p:A.PR.tonda,R:.058,H:.10,f:B1,seg:28});const VI=stoffa('tinta',0x5a3aa0),VS=stoffa('tinta',0x3d2a86),RO=stoffa('tinta',0xe3a9bd),BI=stoffa('tinta',0xf0eee2),VE=stoffa('tinta',0x55703a),V2=stoffa('tinta',0x7f9a5a);
  for(let i=0;i<17;i++){const a=i*2.4,r=.025+.075*Math.sqrt(i/17),h=.20+.10*(1-r/.1)+Q()*.045,cx=Math.cos(a)*r,cz=Math.sin(a)*r;tubo([[cx*.2,.08,cz*.2],[cx*.6,h*.65,cz*.6],[cx,h,cz]],.0017,VE,{seg:5,lati:3});const c=[VI,RO,VS,BI,VI,RO][i%6],n=c===BI?5:9,R=c===BI?.012:.02;for(let k=0;k<n;k++){const f=k*2.4,t=Math.sqrt(k/n);geo(new THREE.IcosahedronGeometry(1,0).scale(.0085,.006,.0085).rotateX(Q()*2).rotateZ(Q()*2).translate(cx+Math.cos(f)*R*t,h+.012*(1-t)+Q()*.006,cz+Math.sin(f)*R*t),c,{om:.75+Q()*.25})}}
  [[.3,.24],[2.2,.20],[4.1,.22]].forEach(([a,h],i)=>{const g=new THREE.SphereGeometry(1,8,6).scale(.026,.052,.005);g.rotateX(-.5).rotateY(a).translate(Math.sin(a)*.045,h,Math.cos(a)*.045);geo(g,i?V2:VE)})};

/* ---------- vaso ovale con l'onda blu e i tre cavallini, nella nicchietta ---------- */
const cavallini=(X,y,Z)=>{const st=sm1('onda',0xffffff,0xffffff,{ru:.4,ri:.6}),P=[[0,0],[.074,0],[.078,.006],[.079,.05],[.077,.082],[.066,.092],[.03,.097],[0,.098]];posto({X,Z,y,giro:-PI/2});const seg=34;
  rete(P.map(([r,h])=>Array.from({length:seg},(_,i)=>{const a=i*2*PI/seg,q=1+.012*Math.sin(h*700);return[Math.cos(a)*r*q,h,Math.sin(a)*r*.8*q]})),seg,P.length,(j,u)=>({uv:uvDi('onda',(u+.25)%1.0001,P[j][1]/.098),c:0xffffff,om:.75+.25*P[j][1]/.098,ru:.4,ri:.6,to:0,ac:0,su:1}));
  const CR=sm1('bianco',0xeee4d2,0,{ru:.45,ri:.5}),CS=sm1('bianco',0xcbb79c,0,{ru:.5,ri:.4});[[-.035,.012,.35,1,CR],[-.012,.028,-.5,.72,CR],[.032,.004,2.7,1.05,CS]].forEach(([u,d,a,k,c])=>{const s=Math.sin(a),q=Math.cos(a),pt=(x,h,z)=>[u+(x*q-z*s)*k,.094+h*k,d+(x*s+z*q)*k];
    tubo([pt(-.022,.038,0),pt(-.012,.041,0),pt(.008,.040,0),pt(.02,.041,0)],.0098*k,c,{seg:6,lati:8});tubo([pt(.016,.043,0),pt(.026,.057,0),pt(.031,.066,0)],.0062*k,c,{seg:5,lati:7});tubo([pt(.028,.067,0),pt(.038,.061,0),pt(.045,.056,0)],.0048*k,c,{seg:5,lati:7});tubo([pt(-.022,.044,0),pt(-.031,.036,.002),pt(-.030,.02,.002)],.0028*k,CS,{seg:5,lati:5});tubo([pt(.014,.053,0),pt(.022,.066,0),pt(.029,.072,0)],.0028*k,CS,{seg:5,lati:5});
    [[-.018,-.006],[-.018,.006],[.014,-.006],[.014,.006]].forEach(([x,z])=>tubo([pt(x,.036,z),pt(x+.002,.018,z),pt(x,0,z)],.0032*k,c,{seg:4,lati:5}))})};
/* congelatore: porta con gli adesivi; tavolo da disegno: piano macchiato di colore */
const riquadro=(k,[X,y,Z],w,h,giro,rx=0,o={})=>{posto({X,Z,y,giro});geo(new THREE.PlaneGeometry(w,h).rotateX(rx),sm1(k,0xffffff,0,{ru:.4,ri:.5,...o}),{uv:k})};
return{appendiabiti,guardaroba,stampante,valigia,stufetta,scrivania,fiori,cavallini,riquadro}}
