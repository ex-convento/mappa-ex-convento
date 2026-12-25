/* Laboratorio: oggetti rifatti da vicino (giro 161), dalle 16 foto di Francesco del 25/12/2026 (solo riferimento, non nel progetto). Marchi, scritte e nomi non si riportano.
   Si usano da laboratorio_arredi.js e laboratorio_muri.js con pezzi(); ciò che è trasparente (bottiglie, buste, sacchetti) va in velo, una mesh sola. */
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export default function oggetti(M,illumina,{q,FERRO,NERO,PINO,FAGGIO,CRETA,CART}){
  const {THREE}=M,PI=Math.PI,col=(c,r=.45,m=0,u=.25)=>({c,r,m,u,p:.15}),SCOTCH=[0xefe4b8,.6];
  /* plastica trasparente: stesso materiale dei cassetti della torretta */
  let VELO=null;const velo=()=>{if(VELO)return VELO;const T=M.TSL,k=T.normalView.dot(T.positionViewDirection).abs().saturate().oneMinus().toVar();
    /* di fronte quasi non si vede, di taglio diventa chiara e coprente: così si legge la forma */
    VELO=M.comune.std({color:0xc3cacd,roughness:.22,transparent:true,opacity:.36,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true});VELO.colorNode=T.vec4(T.materialColor.rgb.mul(T.mix(T.float(.62),T.float(1.05),k.pow(1.5))),1);VELO.opacityNode=T.mix(T.float(.2),T.float(.85),k.pow(2.2));return illumina(VELO)};
  /* p.tubo tiene gli spigoli: fili e cavi si ammorbidiscono prima */
  const morbido=(P,n=P.length*7)=>new THREE.CatmullRomCurve3(P.map(a=>new THREE.Vector3(...a)),false,'centripetal').getSpacedPoints(n).map(a=>a.toArray());
  const veli=()=>{const G=[],m=new THREE.Matrix4(),A={
      giro:(P,x,y,z,k=1,seg=18)=>{G.push(new THREE.LatheGeometry(P.map(([r,h])=>new THREE.Vector2(r*k,h*k)),seg).toNonIndexed().translate(x,y,z));return A},
      agg:(g,x,y,z,ry=0)=>{G.push((g.index?g.toNonIndexed():g).applyMatrix4(m.makeRotationY(ry).setPosition(x,y,z)));return A},
      /* sacco di plastica: una palla ammaccata; aperto in alto se bocca */
      sacco:(w,h,d,x,y,z,seme=1,ry=0,bocca=false)=>{const g=new THREE.SphereGeometry(1,20,14,0,2*PI,bocca?.75:0,PI-(bocca?.75:0)),p=g.attributes.position,f=(a,b)=>Math.sin(a*5.1+seme*3.7+b*2.3)*.5+Math.sin(a*11.3-b*7.1+seme)*.3;
        for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),e=1+.09*f(Math.atan2(Z,X),Y*2);p.setXYZ(i,Math.sign(X)*Math.abs(X)**.8*w/2*e,Math.max(0,(Y*e+1)*h/2),Math.sign(Z)*Math.abs(Z)**.8*d/2*e)}g.computeVertexNormals();return A.agg(g,x,y,z,ry)},
      mesh:g=>{const o=new THREE.Mesh(mergeGeometries(G.map(k=>{const s=new THREE.BufferGeometry();['position','normal','uv'].forEach(a=>s.setAttribute(a,k.attributes[a]));return s})),velo());o.receiveShadow=true;g.add(o);return o}};return A};
  const PET=[[0,.003],[.036,0],[.043,.01],[.044,.07],[.038,.085],[.044,.1],[.044,.15],[.038,.165],[.044,.18],[.044,.215],[.036,.25],[.017,.285],[.014,.29],[.014,.305]],
    VETRO=[[0,.003],[.036,0],[.04,.008],[.04,.12],[.034,.15],[.016,.19],[.015,.215],[.018,.22]],VASETTO=[[0,0],[.9,0],[1,.1],[1,1.5],[.86,1.75],[.86,1.8],[0,1.8]],TAPPO=[[1,0],[1,.62],[.94,.68],[0,.68]];
  const bottiglia=(p,V,x,y,z,k=1,tappo=0x2c49c8,et=0xe8eef4)=>{V.giro(PET,x,y,z,k);p.c(.0155*k,.018*k,col(tappo,.4),x,y+.296*k,z,{seg:14});if(et!=null)p.t([[.0445,.105],[.0447,.108],[.0447,.142],[.0445,.145]],col(et,.4),x,y,z,k,{seg:18})};
  /* vasetto di colore: corpo pieno, tappo, etichetta scura con le strisce colorate */
  const vasetto=(p,r,x,y,z,c,tappo=0x2b78b8,et=0x1c1d22)=>{p.t(VASETTO,{c,r:.3,u:.25,p:.1},x,y,z,r,{seg:16});p.t(TAPPO,col(tappo,.45),x,y+r*1.78,z,r,{seg:16});if(et!=null)p.c(r*1.012,r*.95,{c:et,r:.4,u:.1},x,y+r*.35,z,{seg:16,aperto:true})};
  /* vaschetta di gelato riusata: corpo che si apre, coperchio col bordo tondo, sbavature di barbottina */
  const gelato=(p,x,y,z,ry,{c=0xcfcbc2,cop=0x7b4427,w=.15,d=.1,h=.095,et=0xe9e4da,pieno=0xb7b0a2}={})=>p.con(x,y,z,ry,p=>{p.agg(new THREE.CylinderGeometry(w*.62,w*.52,h,4,1).rotateY(PI/4).scale(1,1,d/w).translate(0,h/2,0),{c,r:.35,u:.5,p:.4},0,0,0);p.b(w*.92,.016,d*.96,{c:cop,r:.45,u:.4},0,h-.004,0,0,.007);p.b(w*.76,.004,d*.78,{c:pieno,r:.7,u:.8,p:.6},0,h+.0095,0,0,.002);if(et!=null)p.b(w*.38,h*.62,.002,{c:et,r:.5},w*.02,h*.18,d*.475,[0,.07,0])});

  /* ---------- rastrelliera blu dei nastri: cornice di filo, tre file di ganci doppi con l'occhiello, mensola di truciolato ---------- */
  const nastri=(p,cx,z,rotolo)=>{const F={c:0x1d2f78,r:.35,m:.25,u:.35,p:.1},w=.17,Y0=1.335,Y1=1.86,zz=z+.012;
    p.tubo([[cx-w,Y1,zz],[cx-w,Y0+.03,zz],[cx-w,Y0,zz+.03],[cx-w,Y0,zz+.2],[cx,Y0,zz+.205],[cx+w,Y0,zz+.2],[cx+w,Y0,zz+.03],[cx+w,Y0+.03,zz],[cx+w,Y1,zz],[cx,Y1+.002,zz],[cx-w,Y1,zz]],.0048,F,40);
    [Y1-.01,1.80,1.775,1.655,1.63,1.49,1.465].forEach(y=>p.c(.0028,w*2,F,cx+w,y,zz,{rot:[0,0,PI/2],seg:7}));
    const GX=[-.105,.005,.115],GY=[1.80,1.65,1.485];GY.forEach(y=>GX.forEach(d=>{const c=[],a=.009,l=.185;c.push([cx+d-a,y-.028,zz+.002],[cx+d-a,y,zz+.006]);for(let i=0;i<=8;i++){const t=PI-i*PI*1.0/8;c.push([cx+d+Math.cos(t)*a*(1+.5*Math.sin(t)),y+.03+Math.sin(t)*.004,zz+l+Math.sin(t)*.018])}c.push([cx+d+a,y,zz+.006],[cx+d+a,y-.028,zz+.002]);p.tubo(c,.0028,F,20)}));
    const R=(d,y,r,ri,l,s,o,dentro)=>rotolo(p,r,ri,l,s,cx+d,y-ri+.008,zz+.01+o,dentro),N=col(0x141416,.3),NA=(c,r=.5)=>col(c,r);
    R(-.105,1.80,.052,.043,.026,NA(0xeadfae,.6),.12);R(.005,1.80,.056,.037,.03,NA(0x9b9a97,.35),.06,NA(0xb9543a));R(.005,1.80,.054,.037,.024,NA(0xb08a5a),.02);
    R(-.105,1.65,.03,.02,.02,N,.13);R(.005,1.65,.066,.04,.045,NA(0xe9e6df),.0);for(let i=0;i<7;i++){const a=i*PI*2/7;p.agg(new THREE.CylinderGeometry(.0667,.0667,.0455,5,1,true,a,.46).rotateX(PI/2),NA(0xc12a2c),cx+.005,1.65-.04+.008,zz+.0325)}R(.005,1.65,.056,.034,.05,N,.05);R(.005,1.65,.055,.034,.045,N,.104,NA(0xc9c4b8));R(.115,1.65,.047,.032,.03,NA(0x8b2a2c,.4),.03,NA(0xd8d2c4));R(.115,1.65,.045,.032,.026,N,.064);
    R(-.105,1.485,.052,.036,.042,N,.09,NA(0xd8b53a));R(.005,1.485,.05,.02,.075,NA(0xd2492f,.4),.05,NA(0xe9e6df));R(.115,1.485,.034,.013,.02,NA(0xb92a2a,.35),.09);R(.115,1.485,.034,.013,.024,N,.112);
    /* scatola della pellicola appoggiata sui ganci alti, lembo aperto; grafica solo a macchie */
    p.con(cx+.0,1.838,zz+.075,-.06,p=>{const V={c:0xa9cdbb,r:.4,u:.3,p:.1};p.b(.33,.062,.062,V,0,0,0,0,.001);p.b(.09,.0625,.0625,{c:0x5f9f46,r:.4,u:.2},-.09,0,0);p.b(.05,.0625,.0625,{c:0x6fae52,r:.4,u:.2},.14,0,0);[[.045,.036,.1,.012],[.045,.018,.085,.005],[-.092,.038,.055,.011],[-.092,.014,.05,.014],[.14,.03,.032,.014]].forEach(([x,y,w,h],i)=>p.b(w,h,.001,{c:[0x23443a,0x4f7468,0xf1f2ea,0xdf9a2c,0xeef0e6][i],r:.5},x,y,.0318));p.b(.03,.002,.06,{c:0xd9d4c2,r:.6},-.15,.062,-.02,[0,0,.9])});
    /* grovigli di filo di ferro sui ganci bassi */
    for(let i=0;i<5;i++){const a=.07+(i%3)*.012,c=[];for(let k=0;k<=20;k++){const t=k*2*PI/20;c.push([cx-.05+Math.cos(t)*a*(1+.08*Math.sin(i*2+t*2)),1.42+Math.sin(t)*a*.95+(i%2)*.012,zz+.10+i*.011+.012*Math.sin(t*2+i)])}p.tubo(c,.0009,{c:0x5a5c60,r:.4,m:.5},26)}
    /* mensola: truciolato col bordo a vista, e le cose sopra */
    const y=Y0+.022,T={c:0xa98b5f,r:.9,u:.9,p:.4};p.b(.345,.02,.205,T,cx,Y0+.003,zz+.1,0,.001);for(let i=0;i<46;i++)p.b(.006+q()*.014,.003+q()*.004,.001,{c:[0x6d5130,0xd0b482,0x8a6b40][i%3],r:.95},cx-.165+q()*.33,Y0+.005+q()*.012,zz+.2032,[0,0,(q()-.5)*.7]);
    const G=(c,r=.5)=>({c,r,u:.4,p:.2});p.s(.06,.05,.055,G(0xa58e62,.95),cx-.145,y,zz+.13,{seme:201,ammacca:.2,quadro:1});vasetto(p,.019,cx-.1,y,zz+.16,0xd9b85a,0x3a7fb4,0x5a6b4a);p.b(.05,.045,.05,G(0xdccd8a),cx-.055,y,zz+.08,[.3],.01);p.s(.044,.044,.044,G(0x2a63c4,.35),cx-.005,y,zz+.165,{seme:202,ammacca:.03,quadro:1});p.s(.042,.042,.042,G(0xc58a6a,.6),cx-.04,y,zz+.165,{seme:203,ammacca:.05,quadro:1});p.b(.045,.012,.025,G(0xe0c53a),cx-.075,y,zz+.185,[.3],.003);
    p.c(.012,.1,G(0x5a2450,.4),cx+.0,y+.014,zz+.12,{rot:[1.2,PI/2,0],seg:12});p.c(.01,.09,G(0xb82f2a),cx+.055,y+.012,zz+.17,{rot:[-1.1,PI/2,0],seg:10});p.b(.028,.02,.03,G(0xe7dfcf),cx+.04,y,zz+.185,[.5],.003);p.c(.028,.05,G(0xb98f6a,.8),cx+.05,y,zz+.07,{seg:16,rot:[.4,PI/2,0]});p.t([[0,0],[.038,0],[.042,.028],[.04,.028],[.036,.003],[0,.003]],G(0xe6e1d6),cx+.12,y,zz+.13,1,{seg:22});[0,1,2,3].forEach(i=>p.b(.03,.006,.02,G([0xcfc7b6,0xa8432f,0x3b3b3e,0xd8d2c2][i]),cx+.12+(q()-.5)*.03,y+.006+i*.006,zz+.13,[q()*3]));
    /* due metri a nastro appesi col laccio nero */
    [[.045,1.29,0xd8dde0,0x2e74b0,.2],[.1,1.395,0xb9b08e,0x8c8468,.18]].forEach(([d,yy,c,c2,o])=>{p.tubo([[cx+d-.012,1.50,zz+o-.02],[cx+d-.006,yy+.05,zz+o],[cx+d+.006,yy+.05,zz+o],[cx+d+.012,1.50,zz+o-.02]],.0022,NERO,12);p.con(cx+d,yy,zz+o+.002,.4,p=>{p.c(.033,.026,G(c,.4),0,0,-.013,{rot:[0,PI/2,0],seg:20});p.c(.0332,.012,G(c2,.4),0,0,-.006,{rot:[0,PI/2,0],seg:20});p.c(.022,.001,G(c2,.4),0,0,.0132,{rot:[0,PI/2,0],seg:18});p.b(.05,.02,.024,G(c,.4),.012,-.034,0,0,.004)})});
    p.tubo([[cx-.13,1.33,zz+.12],[cx-.13,1.30,zz+.125],[cx-.12,1.275,zz+.13],[cx-.135,1.255,zz+.13],[cx-.15,1.265,zz+.13]],.0025,FERRO,14)};

  /* ---------- pistola termica arancione, posata sul fianco, col filo nero fino a terra ---------- */
  const pistola=(p,x,y,z,ry,filo)=>{const A={c:0xd8572f,r:.45,u:.6,p:.4},S={c:0x2b2d31,r:.5,u:.7,p:.3};p.con(x,y+.036,z,ry,p=>{const O=[0,0,-PI/2],c=(r,l,s,x0,o={})=>p.c(r,l,s,x0,0,0,{rot:O,seg:20,...o});
      p.t([[0,0],[.026,0],[.034,.008],[.036,.03],[.036,.12],[.033,.14],[0,.14]],A,-.12,0,0,1,{seg:22,rot:O});c(.036,.05,S,.018,{rb:.034});for(let i=0;i<10;i++){const a=i*PI/5;p.b(.05,.006,.008,S,.043,Math.cos(a)*.034-.003,Math.sin(a)*.034,[0,a,0])}c(.023,.05,{c:0x8f8a82,r:.4,m:.6,u:.8},.066);c(.02,.002,{c:0x17171a,r:.9},.1155);
      [-.016,-.008,0,.008,.016].forEach(d=>p.b(.03,.001,.004,{c:0x5a2212,r:.8},-.085,.0355,d));p.b(.045,.0012,.026,{c:0x26272b,r:.5},-.02,.0352,.0,[.05]);
      p.con(-.05,0,.02,.12,p=>{p.b(.042,.036,.15,A,0,-.02,.085,[0,0,0],.012);p.b(.044,.02,.03,{...A,c:0xc94d28},0,-.012,.168,0,.008);p.b(.012,.02,.05,S,.022,-.012,.05,0,.004);p.b(.03,.001,.07,{c:0xb9431f,r:.8,u:.8},0,.0165,.09)})});
    if(filo)p.tubo(morbido(filo,50),.0045,{c:0x17181b,r:.5,u:.3},50)};
  /* spugna gialla consumata */
  const spugna=(p,x,y,z,ry,c=0xd9b84a)=>p.s(.105,.045,.06,{c,r:.98,u:.6,p:.1},x,y,z,{ry,seme:211,ammacca:.12,quadro:.3});

  /* ---------- secchi degli scarti: argilla secca a cocci, colletti e riccioli di tornio ---------- */
  const scarti=(p,x,z,r,h,{c=0xe5e2da,fascia,n=26,alto=.26,umido=false})=>{p.t([[0,0],[r*.84,0],[r*.86,.01],[r,h-.03],[r*1.05,h-.03],[r*1.05,h],[r*.95,h],[r*.8,.03],[0,.03]],{c,r:.45,u:.7,p:.5},x,0,z,1,{seg:28});if(fascia)p.t([[r*.9,h*.25],[r*.905,h*.25],[r*.985,h*.78],[r*.98,h*.78]],{c:fascia,r:.4,u:.4},x,0,z,1,{seg:28});
    const K=umido?[0x7d776a,0x878071,0x716b5f]:[0x9a9384,0x8b8475,0xa89f8d,0x7f796c];p.s(r*1.8,alto*.8,r*1.8,{c:K[1],r:.97,u:.6,p:.1},x,h-.05,z,{seme:221,ammacca:.45,quadro:.9});
    for(let i=0;i<n;i++){const f=i/n,a=i*2.4,R=r*.86*Math.sqrt(1-f)*.95,y=h-.03+f*alto*.78,s={c:K[i%K.length],r:.96,u:.7,p:.1},X=x+Math.cos(a)*R,Z=z+Math.sin(a)*R,d=.05+q()*.055;
      if(!umido&&i%5===2)p.t([[.72,0],[.95,.5],[1,1.5],[.9,1.5],[.62,.05]],s,X,y,Z,d*.5,{seg:13,rot:[a,.6+q(),q()]});else if(!umido&&i%5===4)p.agg(new THREE.TorusGeometry(d*.45,d*.16,7,14,PI*1.5),s,X,y+.02,Z,[a,q()*2,q()*2]);else p.s(d*1.5,d*(.5+q()*.5),d*1.1,s,X,y,Z,{ry:a+q(),seme:230+i%9,ammacca:.5,quadro:.6})}
    if(umido){p.t([[0,0],[.055,.0],[.06,.02],[.05,.045],[0,.05]],{c:0x9a8f78,r:.9,u:.5},x+.02,h+alto*.74,z,1,{seg:20});p.agg(new THREE.TorusGeometry(.045,.018,8,20),{c:K[0],r:.95,u:.5},x+r*.7,h+.06,z+.05,[1.1,0,0])}};
  /* scopa col manico di legno appoggiata al muro, paletta blu alta col manico nero */
  const scopa=(p,x0,z0,x1,y1,z1,ry)=>{p.tubo([[x0,.075,z0],[(x0+x1)/2,(y1+.075)/2,(z0+z1)/2],[x1,y1,z1]],.0125,{c:0xb08a5e,r:.7,u:.6,p:.3,g:[0,.8,0]},4);p.tubo([0,.03].map(t=>[x1+(x0-x1)*(.02+t),y1+(.075-y1)*(.02+t),z1+(z0-z1)*(.02+t)]),.0131,{c:0xd9cfa8,r:.7},2);p.con(x0,0,z0,ry,p=>{p.b(.33,.035,.045,{c:0xb5232b,r:.4,u:.4},0,.06,0,[0,-.12,0],.012);for(let i=0;i<34;i++)p.b(.012,.066,.05,{c:i%3?0x2a2623:0x3a332c,r:.95,u:.2},-.16+i*.0097,-.002,.004,[0,(q()-.5)*.3,(i/33-.5)*.5+(q()-.5)*.12])})},
    paletta=(p,x,z,ry)=>p.con(x,0,z,ry,p=>{const B={c:0x1f3a9a,r:.4,u:.8,p:.4};p.b(.26,.008,.25,B,0,.004,0,[0,-.05,0],.002);p.b(.26,.12,.008,B,0,.006,-.125,[0,-.12,0],.003);[-1,1].forEach(k=>p.agg(new THREE.ExtrudeGeometry(new THREE.Shape([[-.125,0],[.12,0],[-.02,.075],[-.125,.12]].map(a=>new THREE.Vector2(...a))),{depth:.006,bevelEnabled:false}).rotateY(-PI/2),B,k*.128+.003,.006,0));
      p.c(.0115,.62,{c:0x3c3e43,r:.4,m:.3,u:.4},0,.1,-.135,{rot:[0,-.06,0],seg:12});p.c(.016,.12,NERO,0,.68,-.17,{rot:[0,-.06,0],seg:12});p.agg(new THREE.TorusGeometry(.014,.004,7,16),NERO,0,.815,-.178);for(let i=0;i<9;i++)p.s(.015+q()*.03,.004,.015+q()*.015,{c:0x8f93a0,r:.95},(q()-.5)*.2,.012,(q()-.5)*.18,{seme:240+i%4,ammacca:.5})});

  /* cavo arrotolato in terra o su un tavolo: anelli irregolari */
  const cavo=(p,x,y,z,r,c,n=5,capo)=>{for(let i=0;i<n;i++){const P=[];for(let k=0;k<=26;k++){const t=k*2*PI/26;P.push([x+Math.cos(t+i)*(r*(1.3-.07*i))+i*.008,y+.004+i*.0035,z+Math.sin(t+i)*(r*(.62+.05*i))+Math.sin(i*2)*.015])}p.tubo(P,.0032,{c,r:.5,u:.3},30)}if(capo)p.tubo(capo,.0032,{c,r:.5,u:.3},20)};
  return{morbido,velo,veli,bottiglia,vasetto,gelato,nastri,pistola,spugna,scarti,scopa,paletta,cavo,VETRO,PET}}
