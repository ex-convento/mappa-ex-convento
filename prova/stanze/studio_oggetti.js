/* Oggetti dello Studio rifatti da vicino (giro 157), dalle foto di Francesco del 24/12/2026: truciolato del bancone, sgabelli cromati, bottiglie e bicchieri,
   porta del frigo, sedie rosse, chitarra, schermi accesi. Si fanno con gli attrezzi di studio_smalto.js; li posa studio_arredi.js. Etichette e schermi inventati, senza marchi. */
export default function oggetti(M,A){
const {THREE}=M,PI=Math.PI,{sm1,geo,posto,rete,uvDi,vaso,v,B1,B2,B3,mix}=A,G=A.vetri();

/* ---------- truciolato (OSB): scaglie larghe, un'immagine che si ripete ogni 1,1 m. La disegna tools/truciolato.js: farlo all'apertura costava due secondi sul telefono ---------- */
const PASSO=1.1,OSB=A.lucido(M.texture('studio_truciolato.webp',{metri:PASSO}));
/* tavola: UV in metri; il taglio (facce sullo spessore) è più scuro */
const LEGNO=sm1('tinta',0xffffff,0,{ru:.38,ri:.55}),TAGLIO=sm1('tinta',0xecd8b8,0,{ru:.8,ri:.1});let nT=0;
const tavola=(w,h,d,x,y,z)=>{posto({X:x,Z:z,y,giro:0});nT++;const D=[w,h,d],sp=D.indexOf(Math.min(w,h,d));
  [[0,1,2],[1,0,2],[2,0,1]].forEach(([k,a,b])=>{[-1,1].forEach(q=>{const su=k===0?[2,1]:k===1?[0,2]:[0,1],e=new THREE.PlaneGeometry(1,1),p=e.attributes.position,n=e.attributes.normal,u=e.attributes.uv;
    const giusto=(k===1?-1:1)*q*(k===0?-1:1);for(let i=0;i<4;i++){const c=[0,0,0],m=[0,0,0];c[su[0]]=p.getX(i)*giusto*D[su[0]];c[su[1]]=p.getY(i)*D[su[1]];c[k]=q*D[k]/2;m[k]=q;p.setXYZ(i,c[0],c[1]+h/2,c[2]);n.setXYZ(i,...m);u.setXY(i,(c[su[0]]+x+nT*.37)/PASSO,(c[su[1]]+y+k*.41)/PASSO)}
    geoUV(e,k===sp?LEGNO:TAGLIO)})})};
/* come geo(), ma con le UV così come sono (tele che si ripetono) */
const geoUV=(q,s)=>{const k0=A.U.length;geo(q,s);const c=q.attributes.uv;for(let i=0;i<c.count;i++){A.U[k0+i*2]=c.getX(i);A.U[k0+i*2+1]=c.getY(i)}};

/* ---------- sgabello cromato: due tubi a zeta, anello a terra con le due traverse, poggiapiedi a D, cuscino di similpelle bordato ---------- */
/* p.tubo tiene gli spigoli: qui la curva si ammorbidisce prima */
const morbido=(q,n)=>new THREE.CatmullRomCurve3(q.map(a=>new THREE.Vector3(...a)),false,'centripetal').getSpacedPoints(n).map(a=>a.toArray());
const sgabello=(p,x,z,ry,{CR,PELLE})=>p.con(x,0,z,ry,p=>{const giro=(r,y,q,n=36,x0=0,z0=0)=>{const c=[];for(let i=0;i<=n;i++){const a=i*2*PI/n;c.push([x0+Math.cos(a)*r,y,z0+Math.sin(a)*r])}p.tubo(c,q,CR,n)};
  p.t([[0,0],[.158,0],[.172,.008],[.178,.024],[.177,.046],[.168,.062],[.15,.071],[.08,.077],[0,.079]],PELLE,0,.735,0,1,{seg:34});[[.176,.744],[.1695,.796]].forEach(([r,y])=>{const c=[];for(let i=0;i<=30;i++){const a=i*PI/15;c.push([Math.cos(a)*r,y,Math.sin(a)*r])}p.tubo(c,.0026,PELLE,30)});
  giro(.164,.727,.0115);p.c(.15,.006,{c:0x1a1a1b,r:.6},0,.727,0,{seg:20});
  /* i due tubi: attaccati sotto il cuscino dal lato di chi si siede, dritti in diagonale fino al gomito quasi a terra, poi lungo la base. z verso il bancone */
  [-.05,.05].forEach(k=>{p.tubo(morbido([[k,.728,-.15],[k,.712,-.166],[k,.685,-.166],[k,.655,-.15],[k,.40,-.008],[k,.165,.122],[k,.135,.142],[k,.105,.150],[k,.04,.150],[k,.018,.142],[k,.013,.12],[k,.013,-.16]],46),.0122,CR,46);p.b(.03,.026,.03,{c:0x121213,r:.6},k,.722,-.158,0,.004)});
  giro(.182,.014,.0125,40);
  /* poggiapiedi a D: la barra dritta contro i due tubi, l'arco verso il bancone */
  {const y=.315,z=.028,c=[[0,y,z],[-.13,y,z],[-.152,y,z+.004],[-.158,y,z+.018]];for(let i=1;i<12;i++){const a=PI-i*PI/12;c.push([Math.cos(a)*.158,y+.012*Math.sin(a),z+.02+Math.sin(a)*.118])}c.push([.158,y,z+.018],[.152,y,z+.004],[.13,y,z],[0,y,z]);p.tubo(morbido(c,52),.0068,CR,52)}});

/* ---------- bottiglie: PET trasparente o bibite piene; etichetta stampata, tappo, luce sulle spalle ---------- */
const PET=[[0,.004],[.78,0],[.96,.025],[1,.07],[1,.3],[.95,.34],[.95,.58],[1,.62],[.97,.70],[.78,.80],[.48,.885],[.36,.915],[.36,.955]],COLA=[[0,.004],[.8,0],[.98,.03],[1,.1],[.9,.26],[.93,.36],[1,.5],[.97,.64],[.74,.78],[.44,.88],[.36,.91],[.36,.955]];
const bottiglia=([X,y,Z],r,h,{pieno,velo,tappo=0xf1efe9,et,forma=PET,seg=12,giro=0})=>{posto({X,Z,y,giro});const P=forma.map(([a,b])=>[a*r,b*h]);
  if(velo)G.giro(P.slice(1),X,y,Z,seg,velo);if(pieno!==undefined)tornito(P,sm1('tinta',pieno,0,{ru:.16,ri:1}),seg);
  tornito([[.41*r,h*.945],[.42*r,h*.952],[.42*r,h*.992],[.36*r,h],[0,h]],sm1('tinta',tappo,0,{ru:.35,ri:.6}),8);
  if(et)tornito([[r*1.012,h*.33],[r*1.012,h*.595]],sm1(et,0xffffff,0,{ru:.38,ri:.5}),seg,true)};
const tornito=(P,s,seg,uv)=>rete(P.map(([r,h])=>Array.from({length:seg},(_,i)=>{const a=i*2*PI/seg;return[Math.cos(a)*r,h,Math.sin(a)*r]})),seg,P.length,(j,u)=>({uv:uvDi(s.k,u,uv?1-(P.length-1-j)/(P.length-1):.3+.4*j/P.length),c:s.c,om:uv?1:Math.min(1,.7+j*.06),ru:s.ru,ri:s.ri,to:0,ac:0,su:1}));
const TIPI={acqua:{velo:[.62,.72,.75,.26],tappo:0xe0909c,et:'et0'},frizzante:{velo:[.05,.17,.40,.55],tappo:0x2a5fb0,et:'et2'},cola:{pieno:0x1d0c08,tappo:0xb01c20,et:'et1',forma:COLA},arancia:{pieno:0xd96a1c,tappo:0xf0b52c,et:'et3',forma:COLA},limone:{velo:[.16,.33,.07,.55],tappo:0xe6c52c,et:'et0'},blu:{velo:[.06,.22,.46,.45],tappo:0x1f58a8}};
/* pila di bicchieri di plastica */
const bicchieri=(X,y,Z,n=9)=>{for(let i=0;i<n;i++){const h=y+i*.0095;G.giro(i===0?[[0,.001],[.023,0],[.026,.004],[.0345,.082],[.0365,.083],[.0365,.0865]]:[[.0335,.073],[.0345,.082],[.0368,.083],[.0368,.0865],[.0345,.0865]],X,h,Z,16,[.9,.93,.93,i?.42:.3])}};
/* lastra di vetro piana (porta del frigo): angolo in basso, due lati */
const lastra=(o,u,w,velo)=>{const k=G.ini(),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...n);[[0,0],[1,0],[1,1],[0,1]].forEach(([a,b])=>G.pt(...o.map((q,i)=>q+u[i]*a+w[i]*b),...n.map(q=>q/l),velo));G.tri(k,k+1,k+2,k,k+2,k+3)};

/* ---------- sedia rossa: un guscio solo di pelle, sedile e schienale, con le cuciture; gambe piatte grigie ---------- */
const LATO=[[.225,.417],[.205,.432],[.12,.434],[-.05,.428],[-.15,.43],[-.195,.45],[-.216,.50],[-.228,.60],[-.248,.76],[-.268,.88]].map(([z,y])=>new THREE.Vector3(z,y,0)),CURVA=new THREE.CatmullRomCurve3(LATO,false,'centripetal');
const sedia=(p,x,z,ry,{GAMBA})=>{posto({X:x,Z:z,y:0,giro:ry});const n=22,m=9,R=.012,ROS=sm1('tinta',0xa5141c,0,{ru:.34,ri:.7}),largo=t=>(.425+.012*Math.sin(t*PI))-.05*Math.max(0,Math.abs(t-.5)*2-.93)/.07,
    P=[];for(let j=0;j<=n;j++){const t=j/n,c=CURVA.getPointAt(t),d=CURVA.getTangentAt(t),N=[d.y,-d.x],s=N[1]<0?-1:1,nz=N[0]*s,ny=N[1]*s,w=largo(t)/2-R,sp=j===0||j===n?.35:1;
      const giro=[];for(let i=0;i<=m;i++){const u=1-2*i/m;giro.push([u*w,R])}giro.push([-w-R*.7,R*.7],[-w-R,0],[-w-R*.7,-R*.7]);for(let i=0;i<=m;i++){const u=-1+2*i/m;giro.push([u*w,-R])}giro.push([w+R*.7,-R*.7],[w+R,0],[w+R*.7,R*.7]);
      P.push(giro.map(([u,q])=>{const im=q>0&&j>1&&j<n-1?.0035*Math.cos(u/w*1.4)*Math.sin(t*PI):0,k=(q*sp+im)-.012*(t>.55?(u/w)**2*-1:0)*Math.min(1,(t-.55)*4);return[u,c.y+ny*k,c.x+nz*k]}))}
  const seg=P[0].length,chiuso=(r)=>r.map(([,y,z])=>[r.reduce((a,q)=>a+q[0],0)/r.length,r.reduce((a,q)=>a+q[1],0)/r.length,r.reduce((a,q)=>a+q[2],0)/r.length]);
  const T=[P[0].map(([u,y,z])=>[u*.97,y,z]),...P,P[n].map(([u,y,z])=>[u*.97,y,z])];T[0]=chiuso(P[0]);T[T.length-1]=chiuso(P[n]);
  rete(T,seg,T.length,(j,u)=>({uv:uvDi('tinta',u,j/T.length),c:ROS.c,om:mix(.85,1,j/T.length),ru:ROS.ru,ri:ROS.ri,to:0,ac:0,su:1}));
  /* cuciture: due lungo il guscio, una di traverso in basso sullo schienale, davanti e dietro */
  const CU=sm1('tinta',0x6d0b11,0,{ru:.6,ri:.2}),punto=(t,u,q)=>{const c=CURVA.getPointAt(t),d=CURVA.getTangentAt(t),s=-d.x<0?-1:1;return[u,c.y-d.x*s*q,c.x+d.y*s*q]};
  [R+.0022,-R-.0004].forEach(q=>{[-.07,.07].forEach(u=>A.tubo(Array.from({length:14},(_,i)=>punto(.04+.92*i/13,u,q)),.0013,CU,{seg:26,lati:3}))});
  p.con(x,0,z,ry,p=>{[-1,1].forEach(k=>{p.b(.016,.425,.03,GAMBA,k*.196,0,.17,[0,-.04],.003);p.b(.016,.42,.03,GAMBA,k*.196,0,-.225,[0,.13],.003);p.b(.014,.022,.37,GAMBA,k*.196,.398,-.0,0,.003)});p.b(.38,.018,.02,GAMBA,0,.402,.13);p.b(.38,.018,.02,GAMBA,0,.402,-.13)})};

/* ---------- chitarra classica sfumata: tavola dipinta, fasce lucide, corde ---------- */
const chitarra=(p,x,y,z,ry,piega,{SCURO,ALLU,OSSO})=>{const s=new THREE.Shape();s.moveTo(0,0);s.bezierCurveTo(.2,0,.215,.2,.13,.265);s.bezierCurveTo(.1,.30,.15,.32,.14,.385);s.bezierCurveTo(.128,.46,.05,.475,0,.475);s.bezierCurveTo(-.05,.475,-.128,.46,-.14,.385);s.bezierCurveTo(-.15,.32,-.1,.30,-.13,.265);s.bezierCurveTo(-.215,.2,-.2,0,0,0);
  const e=(d,z0,k)=>new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:14}).scale(k,k,1).translate(0,.2375*(1-k),z0),mat=q=>q.applyMatrix4(new THREE.Matrix4().makeRotationX(piega));posto({X:x,Z:z,y,giro:ry});
  const FAS=sm1('tinta',0x3a160a,0,{ru:.16,ri:1}),FIL=sm1('tinta',0xe6d3a2,0,{ru:.3,ri:.6});geo(mat(e(.088,-.092,.985)),FAS);geo(mat(e(.003,-.004,1)),FIL);geo(mat(e(.003,-.0945,1)),FIL);
  const t=e(.002,-.0008,.982),u=t.attributes.uv,q=t.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,.5+q.getX(i)/.37,q.getY(i)/.475);geo(mat(t),sm1('chitarra',0xffffff,0,{ru:.2,ri:1}),{uv:'chitarra'});
  p.con(x,y,z,ry,p=>{const asse=(w,h,d,s,x,y,z,sm)=>{const c=Math.cos(piega),n=Math.sin(piega);p.b(w,h,d,s,x,y*c-z*n,y*n+z*c,[0,piega],sm)};
    asse(.11,.022,.011,SCURO,0,.095,.007,.004);asse(.075,.004,.004,OSSO,0,.107,.0145);asse(.052,.42,.014,SCURO,0,.345,.006,.002);for(let i=0;i<14;i++)asse(.052,.0016,.0012,ALLU,0,.36+.385*(1-Math.pow(.944,i))/(1-Math.pow(.944,14)),.0133);
    asse(.05,.005,.006,OSSO,0,.765,.013);asse(.07,.16,.014,SCURO,0,.77,-.004,.003);[-.018,.018].forEach(k=>asse(.009,.10,.004,{c:0x0a0504,r:.6},k,.80,.0045));
    for(let i=0;i<3;i++)[-1,1].forEach(k=>{asse(.022,.005,.005,ALLU,k*.045,.805+i*.036,-.002);asse(.010,.016,.007,OSSO,k*.058,.80+i*.036,-.002,.003)});
    for(let i=0;i<6;i++)asse(.0009,.675,.0009,i<3?{c:0x9d9584,r:.4}:{c:0x7d6c4c,r:.4},-.019+i*.0076,.1,.0162)})};

/* vasetti bianchi smaltati e la scatolina col coperchio, sul tavolo (foto) */
const vasetti=y=>{const at=(X,Z,giro=0,yy=0)=>posto({X,Z,y:y+yy,giro,fine:.95});at(.10,-2.32);v('tonda',.066,.078,{f:B1,sp:.006,seg:32});at(.102,-2.318,.8,.074);vaso({p:[[.72,0],[.78,.05],[1,.4],[1,.66],[.9,.92],[.88,1]],R:.066,H:.072,f:B1,sp:.006,seg:32});
  at(.205,-2.42);v('labbro',.052,.085,{f:B2});at(.27,-2.27,.4);v('panciuto',.055,.082,{f:B1,p:[[.66,0],[.72,.05],[1,.36],[.98,.55],[.78,.74],[.8,.84],[.95,.97],[.96,1]]});at(.40,-2.37);v('panciuto',.048,.086,{f:B1});at(.35,-2.13,1);v('panciuto',.057,.085,{f:B3,p:[[.62,0],[.68,.05],[.95,.34],[.98,.5],[.76,.7],[.78,.8],[1,.97],[1.02,1]]});
  at(.19,-2.07);vaso({p:[[.96,0],[1,.04],[.98,.3],[1,.6],[.98,1]],R:.053,H:.05,f:B2,onda:[17,.0012,.0,.0],seg:34});at(.19,-2.07,0,.048);vaso({p:[[1.02,0],[1.05,.2],[.95,.45],[.3,.6],[.16,.7],[.2,.92],[0,1]],R:.053,H:.024,f:B1,chiuso:true,n:12})};
/* alzata di ceramica (il piatto dipinto è una figura a parte) e i fiorellini di vetro giallo */
const alzata=(X,y,Z)=>{posto({X,Z,y,fine:1.15});vaso({p:[[.44,0],[.46,.08],[.34,.2],[.25,.3],[.25,.55],[.33,.68],[.9,.86],[1,.93],[1,.985],[.96,1],[0,1]],R:.166,H:.108,f:B1,chiuso:true,n:22,seg:40,mano:.002,storto:.002});
  [[-.045,-.02],[.03,.03],[-.01,.055]].forEach(([a,b],i)=>{posto({X:X+a,Z:Z+b,y:y+.108,giro:i,fine:1});vaso({p:[[1,0],[.9,.1],[.55,.3],[.6,1]],R:.013,H:.034,f:sm1('tinta',0xe9e7dc,0,{ru:.12}),chiuso:true,n:5,seg:14});posto({X:X+a,Z:Z+b,y:y+.14,giro:i,fine:1});vaso({p:[[.25,0],[.4,.1],[.8,.6],[1,1]],R:.026,H:.018,f:sm1('tinta',[0xe8b93a,0xf0d060,0xdca52c][i],0xf6e6a0,{ru:.1}),sp:.002,onda:[6,.003,.004,.3],n:5,seg:30})})};
/* schermo acceso: una cella della tela su un riquadro già orientato [centro, larghezza, altezza, giro y, piega x] */
const schermo=(k,[X,y,Z],w,h,ry,rx,luce=.8)=>{posto({X,Z,y,giro:ry});geo(new THREE.PlaneGeometry(w,h).rotateX(rx),sm1(k,0xffffff,0,{ru:.2,ri:.7,ac:luce}),{uv:k})};
/* scatola di cartone aperta, coi lembi */
const scatola=(p,x,y,z,w,h,d,ry=0)=>p.con(x,y,z,ry,p=>{const C={c:0xb58a56,r:.92,u:.3,p:.3,g:[0,1,0]};p.b(w,.005,d,C,0,0,0);[-1,1].forEach(k=>{p.b(.005,h,d,C,k*w/2,0,0);p.b(w,h,.005,C,0,0,k*(d/2-.001));p.b(.004,d*.3,d*.95,C,k*w/2,h,0,[0,0,-k*2.3])})});
return{scatola,OSB,morbido,tavola,sgabello,bottiglia,TIPI,bicchieri,lastra,sedia,chitarra,vasetti,alzata,schermo,fine:()=>G.chiudi('vetri_bottiglie')}}
