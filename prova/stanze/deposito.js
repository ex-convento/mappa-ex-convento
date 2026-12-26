/* Deposito realistico (giro 113): muri, volta, pedane, scala, finestra, binario, materiali e luce. Gli arredi sono in deposito_arredi.js (giro 163).
   Misure dallo scan di Francesco (3D Model Anything, dicembre 2026), portate nelle coordinate del Laboratorio facendo combaciare P1 e P2:
   la sala sta oltre il muro nord del Laboratorio, z da 2,90 a 7,78; x da −6,0 alla parete obliqua sul vicolo (6,28…7,88).
   Colori e materiali dalle foto dello scan, solo come riferimento. Specifiche e stime: docs/stanze/deposito.md */
/* mappa di luce (carte_luce.js), arredi, riflesso della sala nelle cose lucide (specchio.js) */
const [LUCE,{uvLuce},{default:arredi},{default:specchio}]=await Promise.all(['deposito_luce','carte_luce','deposito_arredi','specchio'].map(f=>import(`./${f}.js`+new URL(import.meta.url).search)));
export const Z0=2.9,Z1=7.78,ZM=5.34,RV=2.6,CV=2.17,IMP=3.07,PED=.58;
/* volta a botte: raggio 2,60 con il centro a 2,17 m; chiave 4,77 m */
const vy=z=>CV+Math.sqrt(Math.max(0,RV*RV-(z-ZM)**2));
/* parete est: sulla linea del muro del vicolo (stanze/esterno.js), 15 cm più in fuori del Laboratorio */
const EST=z=>5.23+.3295*(z+.275),KE=Math.hypot(1,.3295);
const X0=-6,XS=-4.95,XP=-4.75;            /* parete ovest, fianco della scala, faccia del parapetto verso la sala */
const FIN={z:5.17,w:1.1,y0:3.42,h:1.16};  /* nicchia della finestra */
/* faretti del binario, accesi nelle foto: x, z e direzione (come nel Laboratorio); la lente sta a 3,45 m. Li legge da qui anche tools/luce_sala.js */
export const FARETTI=[[-4.5,7.05,-.75,.35],[5.75,5.5,.41,-.71],[5.7,4.0,.21,-.66],[1.2,7.0,-.8,0],[-4.5,4.7,.2,.8,.2]];   /* i due a est guardano la parete del vicolo: puntati sulle macchie di luce misurate nello scan (giro 163); l'ultimo, sulla scala d'alluminio, è più debole degli altri (Francesco, giro 118) */
const BIN={y:3.63,x0:-4.6,x1:5.75,z0:3.36,z1:7.05};
export default {
  id:'deposito',soloLuci:['sole'],titolo:'Deposito',nota:'Deposito, dallo scan di Francesco.',
  tieni:['oggetti'],   /* solo il prestito degli attrezzi: gli arredi sono in deposito_arredi.js */
  luce:{cielo:false,emisfero:1.7,ambiente:.7,esposizione:1.15},
  lati:[{id:'ovest',asse:'x',piano:-6.05,s:-1},{id:'est',n:[1/KE,0,-.3295/KE],d:EST(0)/KE+.05},{id:'nord',asse:'z',piano:7.83,s:1},
    /* il muro in comune con il Laboratorio (P1 e P2): si apre passando di là, come l'arco e la facciata del patio */
    {id:'sud',asse:'z',piano:2.7,s:-1,confine:true},
    {id:'volta',n:[0,1,0],d:IMP+.05,banda:[-.4,2.5]}],
  viste:{insieme:{p:[13.5,12.5,18],t:[.6,.8,5.3],etichetta:'3D'},alto:{p:[.9,24,5.35],t:[.9,0,5.34],etichetta:"Dall'alto"},
    occhio:{p:[-2.6,1.7,4.45],t:[2,1.2,4.7],etichetta:'Dentro',interna:true}},
  costruisci
};

function costruisci(M){
if(window.GIOCO)M.S.userData.gioco={fermi:[[1.6,1.388,6.92],[.897,2.624,5.091],[-2.105,.71,5.405]]};   /* gioco della gatta (gatta/riconosci.js): seduta dello sgabello, foglie, spiedo */
const {THREE,S,TSL:T,lato,parete,volta,metti,uvMetri,texture,pietra,piastrelle,luceFaretti,allOra,sporca,pezzi}=M;
/* gli arredi per primi; allo spaccato non vanno per posizione: chi sta appeso a un muro dice da sé quale (lati) */
{const prima=new Set(S.children);arredi(M);S.children.forEach(o=>{if(!prima.has(o))o.userData.lati??=[]})}
/* ---------- materiali ---------- */
const N=T.mx_noise_float,P=T.positionWorld,C0=T.materialColor;
/* muri a calce: dove l'intonaco è caduto si vede la malta grigia (dalle foto): lungo la scala e sopra il parapetto, dietro gli scaffali a nord,
   a macchie piccole e fitte su tutta la parete est. [centro, quota, mezza larghezza, mezza altezza] */
const CAD_O=[[5.35,1.55,.42,.42],[6.15,2.3,.6,.42],[6.95,2.95,.6,.42],[7.6,3.35,.42,.55],[8.45,3.35,.5,.75]],CAD_P=[[6.75,1.55,.55,.38],[6.0,1.0,.16,.3]],
  CAD_N=[[.4,2.72,1.9,.17],[-1.25,2.62,.5,.24],[-.95,1.95,.4,.42],[-4.3,2.75,.42,.22],[3.3,2.9,.5,.08]];
const macchie=(q,L)=>L.map(([x,y,a,b])=>q.sub(T.vec2(x,y)).div(T.vec2(a,b)).length()).reduce((a,b)=>T.min(a,b));
const muroC=(()=>{const n=N(P.mul(.7)).add(N(P.mul(2.3)).mul(.45)).toVar(),n2=N(P.mul(5)).mul(.75).add(N(P.mul(16)).mul(.45)).add(N(P.mul(47)).mul(.22)).add(n.mul(.3)).toVar(),
    ovest=T.step(P.x,-5.1),par=T.step(P.x,-4.6).mul(ovest.oneMinus()).mul(T.step(5.3,P.z)),nord=T.step(7.7,P.z).mul(T.step(-4.6,P.x)),est=T.step(5.9,P.x).mul(nord.oneMinus()).mul(T.step(3.0,P.z)),
    /* est: macchie sparse, più fitte tra 1 e 3 m, e il muro ingiallito in basso */
    fitto=N(P.mul(T.vec3(5.2,3.6,5.2)).add(11)).mul(.7).add(N(P.mul(17)).mul(.55)).add(N(P.mul(44)).mul(.45)).sub(T.smoothstep(0,1.6,P.y.sub(2.1).abs()).mul(.45)).sub(.27),
    k=T.max(T.max(T.float(1).sub(macchie(P.zy,CAD_O)).add(n2.mul(.75)).sub(ovest.oneMinus().mul(9)),T.max(T.float(1).sub(macchie(P.zy,CAD_P)).add(n2.mul(.55)).sub(par.oneMinus().mul(9)),T.float(1).sub(macchie(P.xy,CAD_N)).add(n2.mul(.8)).sub(nord.oneMinus().mul(9)))),fitto.sub(est.oneMinus().mul(9))).toVar(),
caduto=T.smoothstep(0,.014,k).mul(est.mul(-.3).add(1)),orlo=T.smoothstep(.055,.012,k).mul(caduto),giallo=T.smoothstep(.25,1.1,n.add(.3)).mul(est.mul(.5).add(nord.mul(.22)).add(.06)),
    bianco=C0.rgb.mul(T.mix(T.vec3(1.02,1.01,.99),T.vec3(.94,.94,.93),T.smoothstep(-.5,.6,n))).mul(T.mix(T.vec3(1),T.vec3(.86,.78,.62),giallo)),
    /* sotto l'intonaco a strati, col bordo netto (foto da vicino, giri 161 e 163): rasante grigio, dove è caduto di più la malta di sabbia */
    strato=N(P.mul(1.9).add(7)).add(n2.mul(.34)).add(k.mul(.3)).toVar(),
    sotto=T.mix(T.mix(T.vec3(.43,.42,.395),T.vec3(.33,.325,.30),T.smoothstep(-.02,0,strato)),T.vec3(.50,.42,.29),T.smoothstep(.5,.515,strato)).mul(N(P.mul(210)).mul(.09).add(1)).mul(n2.mul(.1).add(1));
  return T.vec4(T.mix(bianco,sotto.mul(orlo.mul(-.28).add(1)),caduto),C0.a)})();
const intonaco=texture('lab_intonaco_nor.webp',{metri:1.6,srgb:false});
/* lo stesso rilievo a due scale, come nel Laboratorio (giro 135): il rullo e la grana che si vede da vicino */
const rilievo=T.normalMap(T.texture(intonaco,T.uv().div(1.6)).rgb.mul(.62).add(T.texture(intonaco,T.uv().mul(1.9).add(.31)).rgb.mul(.38)),T.vec2(1.15));
const calce=c=>{const m=new THREE.MeshStandardNodeMaterial({color:c,roughness:.95,side:THREE.DoubleSide});m.colorNode=muroC;m.normalNode=rilievo;return m};
const MURO=calce(0xf0ece4),OCRA=calce(0xbd9c7d);
/* fronte delle pedane: intonaco rosa ocra con gore più chiare, strisciate e il piede scurito (foto) */
{const n=N(P.mul(T.vec3(1.6,3.2,1.6))).add(N(P.mul(7)).mul(.45)).toVar(),g=N(P.mul(T.vec3(3,14,3)).add(5)),c=C0.rgb.mul(T.mix(T.vec3(.94,.92,.88),T.vec3(1.05,1.05,1.05),T.smoothstep(-.6,.6,n))),chiaro=T.smoothstep(.42,.5,n.add(g.mul(.2)));
  OCRA.colorNode=T.vec4(T.mix(c,T.vec3(.66,.55,.42),chiaro.mul(.55)).mul(T.mix(T.vec3(.80,.76,.70),T.vec3(1),T.smoothstep(.02,.16,P.y.add(n.mul(.03))))),1)}
/* volta in tufo: la pietra del Laboratorio, più calda; verso il vicolo restano le chiazze chiare della vecchia calce */
const VOLTA=pietra('tufo',0xffffff);{const n=N(P.mul(.9)).add(N(P.mul(3.1)).mul(.4)).toVar(),c=T.smoothstep(-.1,.5,n.add(P.x.sub(4.6).mul(.16)));
  VOLTA.colorNode=T.vec4(C0.rgb.mul(T.mix(T.vec3(.86,.84,.80),T.vec3(1.08,1.08,1.10),T.smoothstep(-.5,.7,n))).mul(T.mix(T.vec3(1),T.vec3(1.25,1.32,1.5),c.mul(T.smoothstep(1.5,5.5,P.x)))),1);
  VOLTA.color.setRGB(.86,.71,.47);VOLTA.normalScale.set(1.3,1.3)}
/* corridoio in diagonale, pedane e gradini diritti; sulle pedane la polvere bianca di gesso e argilla */
const PAV=new THREE.MeshStandardNodeMaterial();{const q=piastrelle(T.step(.1,P.y)),pv=T.smoothstep(.15,.75,N(P.mul(1.3)).add(N(P.mul(6)).mul(.5))).mul(T.step(.1,P.y).mul(.25).add(.04));
  Object.assign(PAV,q);PAV.colorNode=T.vec4(T.mix(q.colorNode.rgb,T.vec3(.60,.56,.49),pv),1);PAV.roughnessNode=q.roughnessNode.add(pv.mul(.5))}

/* di che colore riflettono, per il calcolo della luce (tools/luce_sala.js) */
MURO.userData.riflette=[.72,.68,.60];OCRA.userData.riflette=[.54,.38,.25];VOLTA.userData.riflette=[.38,.31,.21];PAV.userData.riflette=[.36,.28,.20];

/* ---------- muri ---------- */
/* in comune con il Laboratorio: riempie i 40 cm tra le due facce, con gli sguinci di P1 e P2 */
lato(parete({da:[-6.05,2.71],a:[EST(2.71)+.05,2.71],h:IMP+.02,sp:.38,mat:MURO,fori:[{u:-3.55+6.05,w:.97,h:2.40},{u:3.13+6.05,w:1.24,h:2.08}]}),'sud');
lato(parete({da:[XS,Z1+.15],a:[EST(Z1)+.25,Z1+.15],h:IMP+.02,sp:.3,mat:MURO}),'nord');
lato(parete({da:[X0-.1,2.7],a:[X0-.1,7.8],h:u=>vy(Math.min(7.78,Math.max(2.9,u+2.7)))+.03,sp:.2,mat:MURO}),'ovest');
{const a=2.7,b=7.95,dx=EST(b)-EST(a),k=Math.hypot(dx,b-a)/(b-a);   /* k: metri lungo il muro per metro di z */
  lato(parete({da:[EST(a)+.075,a],a:[EST(b)+.075,b],h:u=>vy(Math.min(7.78,Math.max(2.9,a+u/k)))+.03,sp:.15,mat:MURO,fori:[{u:(FIN.z-a)*k,w:FIN.w*k,y0:FIN.y0,h:FIN.h}]}),'est')}
/* ---------- volta: intera fino al fianco della scala, più corta sopra la scala, dove si apre il vano ---------- */
const TAGLIO=6.78;   /* dove la volta incontra il soffitto del vano */
{const v=volta({x0:XS,x1:z=>EST(z+ZM)+.03,W:(Z1-Z0)/2,y:z=>vy(z+ZM),mat:VOLTA,nz:36,nx:20});v.geometry.translate(0,0,ZM);v.receiveShadow=true;lato(v,'volta');
  const c=(Z0+TAGLIO)/2,w=volta({x0:X0-.02,x1:XS,W:(TAGLIO-Z0)/2,y:z=>vy(z+c),mat:VOLTA,nz:26,nx:3});w.geometry.translate(0,0,c);lato(w,'volta')}
/* vano della scala: soffitto in leggera salita, fianchi e il muro con la porta */
let SOTTO;
const soff=z=>4.34+(z-TAGLIO)*.17,ZF=8.95;
{const g=new THREE.BufferGeometry(),a=X0-.02,b=XS+.02;g.setAttribute('position',new THREE.Float32BufferAttribute([a,soff(TAGLIO),TAGLIO,b,soff(TAGLIO),TAGLIO,b,soff(ZF),ZF,a,soff(ZF),ZF],3));g.setIndex([0,1,2,0,2,3]);
  lato(metti(S,uvMetri(g),MURO),'volta');
  lato(parete({da:[XS+.1,TAGLIO],a:[XS+.1,ZF],base:u=>TAGLIO+u<Z1?vy(TAGLIO+u)-.02:2.2,h:u=>soff(TAGLIO+u),sp:.2,mat:MURO}),'nord');
  /* in basso, accanto alla porta, c'erano un buco e una fascia nera: sotto i 3 m la carta di luce non arriva. Una lastra sottile fino a terra, con la luce del bordo della carta, scritta più sotto (giro 176) */
  SOTTO=lato(parete({da:[XS+.006,7.775],a:[XS+.006,ZF],h:3.12,sp:.02,mat:MURO}),'nord');
  lato(parete({da:[X0-.1,7.8],a:[X0-.1,ZF],h:u=>soff(7.8+u),sp:.2,mat:MURO}),'ovest','nord');
  /* tra il filo della volta e il soffitto, sulla parete ovest */
  lato(parete({da:[X0-.1,TAGLIO],a:[X0-.1,7.8],base:3,h:u=>soff(TAGLIO+u),sp:.1996,mat:MURO}),'ovest');
  lato(parete({da:[X0,ZF+.05],a:[XS+.2,ZF+.05],base:2.3,h:soff(ZF),sp:.1,mat:MURO,fori:[{u:-5.475-X0,w:.98,y0:2.62,h:1.9}]}),'nord')}
/* parapetto della scala: resta sempre (nessuno: non segue lo spaccato) */
lato(parete({da:[-4.85,5.5],a:[-4.85,7.79],h:u=>1.7+u*.73,sp:.2,mat:MURO}),'nessuno');

/* ---------- pavimento, pedane e scala ---------- comincia dove finisce quello del Laboratorio (z 2,498): sovrapposti di 2 cm lasciavano una riga tratteggiata sulle porte (giro 154) */
{const g=new THREE.PlaneGeometry(9.8,4.222);g.rotateX(-Math.PI/2);g.translate(.72,.001,4.609);metti(S,uvMetri(g),PAV,false).name='pavimento_deposito'}
/* pedana: pianta [[x, z], ...] alta PED; sopra le piastrelle, davanti l'intonaco ocra */
function pedana(pts,h=PED,fronte=OCRA){const sh=new THREE.Shape(pts.map(([x,z])=>new THREE.Vector2(x,-z))),g=new THREE.ShapeGeometry(sh);g.rotateX(-Math.PI/2);g.translate(0,h,0);metti(S,uvMetri(g),PAV).castShadow=false;
  const f=new THREE.ExtrudeGeometry(sh,{depth:h-.002,bevelEnabled:false});f.rotateX(-Math.PI/2);metti(S,uvMetri(f),fronte)}
const NB=6.68,EB=5.55,SB=4.15;   /* bordi delle pedane: nord, est, sud */
/* in due pezzi, a nord e a est di z 5,02: ognuno ha la sua carta di luce (deposito_luce.js) */
pedana([[XP,Z1],[XP,5.02],[-4.1,5.02],[-4.1,NB],[EB,NB],[EB,5.02],[EST(5.02)+.05,5.02],[EST(Z1)+.05,Z1]]);
pedana([[EB,5.02],[EB,SB],[3.77,SB],[3.77,2.88],[EST(2.88)+.05,2.88],[EST(5.02)+.05,5.02]]);
pedana([[-3.08,2.88],[2.51,2.88],[2.51,SB],[-3.08,SB]]);
pedana([[X0,2.88],[-4.1,2.88],[-4.1,4.12],[-4.72,4.12],[-4.72,5.5],[XS,5.5],[XS,5.2],[X0,5.2]]);
/* due gradini verso il pianerottolo */
pedana([[-4.72,4.12],[-4.41,4.12],[-4.41,5.02],[-4.72,5.02]],.39,MURO);pedana([[-4.41,4.12],[-4.1,4.12],[-4.1,5.02],[-4.41,5.02]],.195,MURO);
/* scala: 12 alzate intonacate, pedate in pietra con un filo di sporgenza */
{const n=12,a=(2.62-PED)/n,z0=5.12,p=(8.45-z0)/(n-1),alz=[],ped=[],pieno=[],W=XS-X0,xc=(XS+X0)/2;
  for(let i=0;i<n;i++){const y=PED+a*(i+1),z=z0+p*i,d=i===n-1?ZF-z:p;
    const g=new THREE.BoxGeometry(W,a+.02,d+.02);g.translate(xc,y-a/2-.03,z+d/2);alz.push(uvMetri(g));
    const t=new THREE.BoxGeometry(W,.035,d+.03);t.translate(xc,y-.0175,z+d/2-.012);ped.push(uvMetri(t));
    if(z+d<Z1+.1&&i)pieno.push(uvMetri(new THREE.BoxGeometry(W-.02,y-a-.05,d).translate(xc,(y-a-.05)/2,z+d/2+.02)))}   /* sotto è piena: togliendo il muro ovest i gradini stavano a mezz'aria (giro 170) */
  pieno.forEach(g=>metti(S,g,MURO));
  /* gli ultimi due gradini stanno oltre il muro nord: vanno via con lui, o restano appesi in aria (giro 170) */
  const fuori=g=>{g.computeBoundingBox();return(g.boundingBox.min.z+g.boundingBox.max.z)/2>Z1};
  [[alz,MURO],[ped,PAV]].forEach(([L,m])=>L.forEach(g=>{const o=metti(S,g,m);if(fuori(g))lato(o,'nord')}))}

/* ---------- cose fisse: battiscopa, porta, finestra, binario ---------- */
const BATT={c:0x6d5a45,r:.5,u:.5,p:.5},LEGNO={c:0x3a2219,r:.6,u:.7,p:.3,g:[.9,0,0]},BIANCO={c:0xf3f2ee,r:.4,u:.1,p:.3},INFISSO={c:0x2b2230,r:.5,u:.5,p:.4};
{const p=pezzi(),b=(x0,z0,x1,z1)=>{const l=Math.hypot(x1-x0,z1-z0);p.b(l,.075,.014,BATT,(x0+x1)/2,0,(z0+z1)/2,[-Math.atan2(z1-z0,x1-x0)])};
  b(-4.1,NB-.006,EB,NB-.006);b(EB-.006,SB,EB-.006,NB);b(3.77,SB+.006,EB,SB+.006);b(-3.08,SB+.006,2.51,SB+.006);b(-3.08-.006,2.9,-3.08-.006,SB);b(-4.1+.006,2.9,-4.1+.006,4.12);b(2.51+.006,2.9,2.51+.006,SB);b(3.77-.006,2.9,3.77-.006,SB);b(-4.1+.006,5.02,-4.1+.006,NB);
  p.mesh()}
/* porta in cima alla scala: due ante di legno scuro con una stanga, e il telaio che chiude fino ai muri (restava una fessura di 3 cm, giro 170) */
{const p=pezzi();[-5.985,-4.962].forEach(x=>p.b(.05,1.93,.07,LEGNO,x,2.62,ZF-.035));p.b(1.07,.05,.07,LEGNO,-5.475,4.51,ZF-.035);lato(p.mesh(),'nord');
  /* le ante, una per una con il perno sul cardine: nel volo (nuova/volo.js) si aprono verso il giardino */
  [-1,1].forEach(k=>{const q=pezzi();q.b(.484,1.9,.05,LEGNO,-k*.245,0,0);[.12,1.02].forEach(y=>q.b(.38,.76,.02,LEGNO,-k*.24,y,-.03));if(k>0)q.b(.05,1.0,.025,{c:0x7c5232,r:.6,g:[1,0,0]},-.435,.33,-.045);
    const a=lato(q.mesh(),'nord');a.position.set(-5.475+k*.49,2.62,ZF-.04);a.name='anteP5';a.userData.apre=k})}
/* finestra: infisso scuro in fondo alla nicchia, davanzale inclinato; il vetro lascia passare il sole (non fa ombra) */
const VETRO=new THREE.MeshStandardNodeMaterial({color:0x33414c,roughness:.2,emissive:0xc9dcee,emissiveIntensity:1});
{const p=pezzi(),ang=Math.atan2(1,.3295),xf=EST(FIN.z)+.2;
  p.con(xf,0,FIN.z,-ang+Math.PI/2,q=>{const k=KE;   /* asse z locale lungo il muro */
    const L=.97*k,y0=3.72,h=.76;[[-1,0],[1,0]].forEach(([s])=>q.b(.07,h,.07,INFISSO,0,y0,s*(L/2-.035)));[y0,y0+h-.07].forEach(y=>q.b(.07,.07,L,INFISSO,0,y,0));
    /* spallette e davanzale */
    q.b(.26,.3,FIN.w*k,BIANCO,.02,FIN.y0-.02,0);[[-1],[1]].forEach(([s])=>q.b(.26,1.2,.06,BIANCO,.02,FIN.y0,s*(FIN.w*k/2+.0)));q.b(.26,.1,FIN.w*k,BIANCO,.02,y0+h,0)});
  /* niente ombra: da fuori il lato si toglie, ma l'ombra della cornice restava disegnata sul muro del vicolo (giro 115) */
  const m=p.mesh();m.castShadow=false;lato(m,'est');
  /* il vetro è in stanze/deposito.js perché si tocca: qui il materiale */
  S.traverse(o=>{if(o.userData.k==='finestra'){o.material=VETRO;o.castShadow=false}})}
/* binario elettrificato bianco, sospeso con cavetti, e i faretti */
const LENTE=new THREE.MeshStandardNodeMaterial({color:0xfff3c4,emissive:0xffe2ae,emissiveIntensity:.3});
{const p=pezzi(),{y,x0,x1,z0,z1}=BIN,xe=x1+.12,bar=(a,b,c,d)=>p.b(Math.hypot(c-a,d-b),.035,.04,BIANCO,(a+c)/2,y,(b+d)/2,[-Math.atan2(d-b,c-a)]);
  bar(x0,z0,x1,z0);bar(x0,z1,xe,z1);bar(x0,z0,x0,z1);bar(x1,z0,xe,z1);
  for(let x=x0+.7;x<x1;x+=2.1)[z0,z1].forEach(z=>{const h=vy(z)-y;p.c(.003,h,0x9a968f,x,y,z,{seg:4})});
  [...FARETTI,[-1.6,3.36,.7,0],[3.4,7.05,-.6,0]].forEach(([x,z,ax,az],i)=>{p.b(.03,.1,.03,BIANCO,x,y-.1,z);
    const a=new THREE.Vector3(-Math.sin(az),-Math.cos(ax)*Math.cos(az),Math.sin(ax)).normalize(),r=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,-1,0),a),'YXZ'),c=new THREE.Vector3(x,y-.12,z);
    /* corpo a campana: stretto dietro, largo davanti */
    p.t([[0,.08],[.045,.075],[.05,0],[.062,-.06],[.075,-.1],[.07,-.1],[.05,-.03]],BIANCO,c.x,c.y,c.z,1,{rot:[r.y,r.x,r.z],seg:18});
    if(i<FARETTI.length){const l=metti(S,new THREE.CircleGeometry(.06,16),LENTE,false);l.position.copy(c).addScaledVector(a,.085);l.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),a);lato(l,'volta')}});
  {const o=p.mesh();o.name='faretti';lato(o,'volta')}}

/* ---------- luce ---------- */
const {SERA,CHIARO,illumina,cotta}=luceFaretti({file:'dep_luce_volume.webp',chiusa:true,passo:.07,curva:{giorno:[2.3,.65,.06],sera:[.6,.45],metallo:.85},griglia:{origine:[-5.9,.1,3.0],passo:.1,n:[139,47,49]},faretti:FARETTI,quota:3.45});
/* riflettono la sala (giro 163): muri, pavimento, volta, la finestrella, P1 e P2 verso il Laboratorio */
const SPECCHIO=specchio(M,{muro:[.58,.52,.42],volta:[.17,.14,.085],terra:[.26,.20,.13],aperture:[['x',7.05,3.7,4.5,4.65,5.7,1.6,.05],['z',2.7,0,2.4,-4.03,-3.07,.4,.8],['z',2.7,0,2.08,2.51,3.75,.4,.8]]}),MURI=new Set([MURO,OCRA,VOLTA,PAV]);
const visti=new Set();S.traverse(o=>{if(!o.isMesh)return;[].concat(o.material).forEach(m=>{if(visti.has(m)||!m.isMeshStandardNodeMaterial||m===LENTE||m===VETRO)return;visti.add(m);illumina(m);if(!MURI.has(m))SPECCHIO.lucida(m)})});
/* muri, volta, pedane e pavimento leggono la loro mappa di luce, punto per punto (giro 136) */
{const [su,lucido]=cotta(LUCE.FILE,LUCE.APERTURE.map(a=>({...a,c:[1.75,1.95,2.2]}))),G=new Set([MURO,OCRA,VOLTA,PAV]),inv=new THREE.Matrix4();S.updateMatrixWorld(true);inv.copy(S.matrixWorld).invert();
  S.traverse(o=>{if(o.isMesh&&G.has(o.material))uvLuce(LUCE,o,THREE,inv)});
  {const p=SOTTO.geometry.attributes.position,l=SOTTO.geometry.attributes.luce;for(let i=0;i<p.count;i++){const t=Math.max(0,Math.min(1,(p.getZ(i)-7.8)/1.1));l.setXYZ(i,.03-.024*t,.07-.045*t,0)}}
  [MURO,OCRA,VOLTA].forEach(su);lucido(PAV)}
/* la sala ha solo una finestrella e due porte interne: i faretti restano accesi anche di giorno, come nelle foto; di sera sono l'unica luce */
allOra(h=>{const on=h>=18||h<7;SERA.value=on?2.6:2.8;LENTE.emissiveIntensity=on?9:7;const g=Math.max(0,Math.min(1,(h-6)/2,(20-h)/2));VETRO.emissiveIntensity=.02+1.1*g;CHIARO.value=g;SPECCHIO.ora(g);sporca()});
}
