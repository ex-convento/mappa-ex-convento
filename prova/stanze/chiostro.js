/* Chiostro realistico (giri 206 e 209): muri, archi, volte, portali di pietra, scala, facciate alte, terrazzino e luce. Gli oggetti sono in chiostro_arredi.js.
   Misure dallo scan di Francesco (3D Model Anything, 30 dicembre 2026), raddrizzate: stanno in chiostro_luce.js, le stesse del calcolo della luce. Le foto sono servite solo come
   riferimento: pavimento, intonaco, pietra e lastre sono quelli delle altre stanze. Coordinate e porte in stanze/chiostro.js, stime in docs/stanze/chiostro.md */
import {toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js';
const LUCE=await import('./chiostro_luce.js'+new URL(import.meta.url).search),{uvLuce}=await import('./carte_luce.js'+new URL(import.meta.url).search),
  arredi=(await import('./chiostro_arredi.js'+new URL(import.meta.url).search)).default;
const {OE,OI,OM,EE,EI,EM,SE,SI,SM,CH,CO,CS,IMP,TERR,AO,ASX,AE,AS,HC,HO,HE,VE,SC,ARCHI,PORT1,PORT2,quota,quotaV}=LUCE;
/* le lampade vere (giro 209): quadrati di vetro incassati nel muro in fondo al portico, a mezzo metro da terra, trovati raddrizzando le foto dello scan: x, z (7 cm dentro il muro: il conto le porta
   3 cm fuori), direzione, forza, altezza. Due stanno dietro le panche. L'ultima è la plafoniera del vestibolo. Le legge da qui anche tools/luce_sala.js */
export const FARETTI=[[-1.51,3.17,-Math.PI/2,0,1,.60],[5.25,3.17,-Math.PI/2,0,1,.53],[-5.67,2.06,0,-Math.PI/2,1,.55],[8.87,-4.42,0,Math.PI/2,1,.69],[8.87,2.46,0,Math.PI/2,1,.70],[-7.08,-3.93,-Math.PI/2,0,1,.70],[1.02,4.45,0,-Math.PI/2,.3,2.42]];
export default {id:'chiostro',soloLuci:['sole'],titolo:'Chiostro',tieni:['oggetti'],viste:{occhio:{p:[-2.9,1.6,.2],t:[5,2,-2.5]}},costruisci,
  /* spaccato (giro 209): girandoci attorno sparisce il lato da cui si guarda, con il suo pezzo di portico, di tetto e di facciata alta; gli archi verso il cortile restano sempre.
     banda [1, 0]: niente per posizione, ogni pezzo dice da sé il suo lato */
  lati:[{id:'chiesa',asse:'z',piano:-5.47,s:-1},{id:'ovest',asse:'x',piano:-5.65,s:-1},{id:'est',asse:'x',piano:8.84,s:1},{id:'sud',asse:'z',piano:3.14,s:1},{id:'ovestA',asse:'x',piano:-3.66,s:-1},{id:'sudA',asse:'z',piano:.8,s:1}].map(l=>({...l,banda:[1,0]}))};

function costruisci(M){
const {THREE,S,TSL:T,metti,uvMetri,texture,fotoTassello,piastrelle,luceFaretti,allOra,sporca,pezzi}=M,{vec3,float,mix,smoothstep}=T;
const N=T.mx_noise_float,W=T.positionWorld,L3=M.posStanza,UV=T.uv();
/* ---------- materiali ---------- */
/* calce: la stessa dello Studio (colore, rilievo, intonaco caduto), con i guasti dove sono nelle foto: in basso verso la chiesa e sul muro di ponente, dove colano anche muffa e verde */
const muroC=(()=>{const n=N(W.mul(.7)).add(N(W.mul(2.3)).mul(.45)).toVar(),n2=N(W.mul(5.5)).mul(.7).add(N(W.mul(17)).mul(.5)).toVar(),grana=N(W.mul(58)).add(N(W.mul(140)).mul(.7)).toVar(),
    fuori=T.step(OE-.02,L3.x).mul(T.step(L3.x,EE+.02)).mul(T.step(L3.z,SE+.02)).toVar(),ponente=smoothstep(-2.4,-3.3,L3.x).toVar(),corridoio=smoothstep(-3.2,-4.4,L3.z).mul(ponente),
    basso=smoothstep(1.35,.15,L3.y).toVar(),zoccolo=smoothstep(.42,.05,L3.y).mul(fuori),
    fitto=n2.add(n.mul(.5)).sub(.98).add(basso.mul(ponente).mul(.50)).add(basso.mul(corridoio).mul(.22)).add(zoccolo.mul(.62)).add(basso.mul(.06)).toVar(),
    caduto=smoothstep(-.02,.10,fitto.add(grana.mul(.10))).toVar(),orlo=smoothstep(-.16,-.03,fitto).mul(caduto.oneMinus()),umido=smoothstep(.0,.8,n.add(basso.mul(.5)).sub(.15)),
    bianco=mix(vec3(.86,.845,.80),vec3(.74,.715,.645),umido).mul(grana.mul(.012).add(n2.mul(.022)).add(1)).add(orlo.mul(.05)),
    sotto=mix(vec3(.60,.52,.41),vec3(.50,.47,.41),smoothstep(-.3,.5,n)).mul(n2.mul(.16).add(grana.mul(.08)).add(1)),
    /* colature verdi: righe verticali sotto un metro e mezzo, solo all'aperto a ponente */
    righe=N(vec3(L3.x.mul(9),L3.y.mul(.8),L3.z.mul(26))).mul(.6).add(n2.mul(.35)),verde=smoothstep(.12,.5,righe.add(smoothstep(1.5,.9,L3.y).mul(smoothstep(.3,.7,L3.y)).mul(.45)).sub(.12)).mul(fuori).mul(ponente).mul(smoothstep(1.7,1.1,L3.y)).mul(.55);
  return T.vec4(mix(mix(bianco,sotto,caduto.mul(.9)),vec3(.26,.28,.15),verde),1)})();
const intonaco=texture('lab_intonaco_nor.webp',{metri:1.6,srgb:false}),rilievo=T.normalMap(T.texture(intonaco,UV.div(1.6)).rgb.mul(.62).add(T.texture(intonaco,UV.mul(1.9).add(.31)).rgb.mul(.38)),T.vec2(.9));
const calce=()=>{const m=new THREE.MeshStandardNodeMaterial({roughness:.95,side:THREE.DoubleSide});m.colorNode=muroC;m.normalNode=rilievo;return m};
const MURO=calce(),MUROV=calce();   /* MUROV: sguinci e spigoli, che non hanno una carta di luce e la prendono dal volume */
/* muro di conci: filari di tufo con i giunti di malta. fila e lungo in metri; col: tre colori; rovina 0–1: quanto la faccia è mangiata dal tempo */
const conci=(fila,lungo,col,{rovina=float(0),giunti=.35,seme=500}={})=>{const n=N(W.mul(.55)).toVar(),n2=N(W.mul(4)).mul(.6).add(N(W.mul(13)).mul(.5)).toVar(),fine=N(W.mul(46)).toVar(),
    y=UV.y.add(N(vec3(UV.x.mul(.9),UV.y.mul(.9),3)).mul(.035)).div(fila).toVar(),r=y.floor().toVar(),largo=T.hash(r.add(seme)).mul(.5).add(.75),x=UV.x.div(float(lungo).mul(largo)).add(T.hash(r.add(seme+91)).mul(7)).toVar(),id=T.hash(x.floor().add(r.mul(57)).add(seme+4000)).toVar(),
    d=T.min(T.min(y.fract(),y.fract().oneMinus()).mul(fila),T.min(x.fract(),x.fract().oneMinus()).mul(lungo)).add(n2.mul(.005)),giunto=smoothstep(.016,.004,d).toVar(),
    buchi=smoothstep(.25,.62,N(W.mul(31)).mul(.7).add(N(W.mul(9)).mul(.45)).add(fine.mul(.45)).add(rovina.mul(.22)).sub(.06)).toVar(),
    c=mix(mix(col[0],col[1],id),col[2],smoothstep(-.25,.6,n.add(n2.mul(.3)))).mul(n2.mul(.13).add(fine.mul(.07)).add(1)).mul(buchi.mul(rovina.mul(.16).add(.12)).oneMinus());
  return {colore:mix(c,c.mul(.62).add(vec3(.05,.045,.035)),giunto.mul(giunti)),rilievo:fine.mul(.004).add(n2.mul(rovina.mul(.022).add(.007))).sub(giunto.mul(.010)).sub(buchi.mul(rovina.mul(.016).add(.006)))}};
const diPietra=({colore,rilievo:r})=>{const m=new THREE.MeshStandardNodeMaterial({roughness:.96,side:THREE.DoubleSide});m.colorNode=T.vec4(colore,1);m.normalNode=T.bumpMap(r);return m};
/* volte: conci di tufo a vista, color miele bruno, come la volta dello Studio ma pulita (foto) */
const VOLTA=diPietra(conci(.24,.46,[vec3(.60,.515,.37),vec3(.70,.61,.455),vec3(.54,.475,.36)],{giunti:.30,rovina:float(.25)}));
/* chiesa e facciate alte: la chiesa è più vecchia, mangiata in basso e sbiancata dalla calce; le facciate sono più dorate e regolari */
const FACCIATA=(()=>{const chiesa=T.step(L3.z,CH+.3).toVar(),basso=smoothstep(3.6,.6,L3.y.add(N(W.mul(.8)).mul(.9))).mul(chiesa).toVar(),q=conci(.27,.52,[mix(vec3(.66,.565,.41),vec3(.60,.52,.415),chiesa),mix(vec3(.75,.655,.49),vec3(.69,.615,.50),chiesa),mix(vec3(.69,.625,.50),vec3(.56,.50,.42),chiesa)],{rovina:basso.mul(.85).add(.08),giunti:.28,seme:900}),
    calcina=smoothstep(.16,.44,N(W.mul(1.3)).mul(.75).add(N(W.mul(5.5)).mul(.55)).add(N(W.mul(19)).mul(.48)).add(N(W.mul(47)).mul(.30)).add(basso.mul(.20)).sub(.10)).mul(chiesa).mul(.58),scuro=smoothstep(HC-2.6,HC,L3.y.add(N(vec3(L3.x.mul(3),L3.y.mul(.5),1)).mul(1.1))).mul(chiesa).mul(.38),piede=smoothstep(.5,.0,L3.y.add(N(W.mul(3)).mul(.2))).mul(chiesa);
  return diPietra({colore:mix(mix(mix(q.colore,vec3(.80,.765,.69).mul(N(W.mul(9)).mul(.10).add(1)),calcina),vec3(.27,.24,.20),scuro),vec3(.20,.21,.13),piede.mul(.6)),rilievo:q.rilievo})})();
/* portali e cornici: conci di pietra chiara, mossi dal tempo */
const PIETRA=diPietra(conci(.42,.9,[vec3(.68,.57,.40),vec3(.76,.655,.48),vec3(.66,.58,.43)],{giunti:.22,rovina:float(.35),seme:77}));
const PAV=new THREE.MeshStandardNodeMaterial();Object.assign(PAV,piastrelle(float(0)));
/* cortile: le lastre del patio, qui grigie e coperte di muschio; lungo i muri e davanti all'arco grande la pietra resta scoperta (foto) */
const TERRA=(()=>{const m=new THREE.MeshStandardNodeMaterial({roughness:.95}),l=M.lastreMondo(fotoTassello('pavimento_lastre.webp',2.4).map).rgb.toVar(),g=l.dot(vec3(.3,.5,.2)).toVar(),n=N(W.mul(.55)).add(N(W.mul(1.9)).mul(.55)).toVar(),n2=N(W.mul(7)).mul(.55).add(N(W.mul(23)).mul(.5)).toVar(),f=N(W.mul(90)).toVar(),
    bordo=smoothstep(.0,.9,T.min(T.min(L3.x.sub(OE),float(EE).sub(L3.x)),float(SE).sub(L3.z))),centro=smoothstep(-3.2,-.6,L3.x),
    pietra=mix(vec3(.36),mix(vec3(g),l,.45),.66).mul(vec3(.74,.72,.66)).mul(n2.mul(.16).add(n.mul(.10)).add(1)),k=smoothstep(-.10,.22,n.mul(.50).add(n2.mul(.95)).add(f.mul(.22)).add(bordo.mul(.20)).add(centro.mul(.22)).sub(.30).add(smoothstep(.55,.25,g).mul(.10))).toVar(),
    verde=mix(vec3(.040,.048,.012),vec3(.105,.112,.030),smoothstep(-.6,.7,n2.add(f.mul(.8)).add(n.mul(.4))));
  m.colorNode=T.vec4(mix(pietra,verde,k.mul(.86)),1);m.normalNode=T.bumpMap(k.mul(f.mul(.35).add(1)).mul(.007).add(g.mul(.006)));return m})();
MURO.userData.riflette=MUROV.userData.riflette=[.78,.75,.69];VOLTA.userData.riflette=[.60,.52,.38];FACCIATA.userData.riflette=[.66,.58,.45];PIETRA.userData.riflette=[.68,.58,.42];PAV.userData.riflette=[.42,.34,.23];TERRA.userData.riflette=[.24,.25,.15];

/* ---------- muri: lastre vere con gli archi tagliati dentro e gli spigoli dell'intonaco arrotondati ---------- */
const V2=q=>new THREE.Vector2(...q),liscia=g=>toCreasedNormals(g,.6);
const sagoma=([p,q,cima,f],y0,n=28)=>{const r=(q-p)/2,c=(p+q)/2;return[[p,y0],[q,y0],...Array.from({length:n+1},(_,i)=>{const t=Math.PI*i/n;return[c+r*Math.cos(t),cima-f+f*Math.sin(t)]})]},
  rett=(a,b,y0,y1)=>[[a,y0],[b,y0],[b,y1],[a,y1]];
/* le facce piane che hanno una carta di luce da una parte, tutto il resto (sguinci, spigoli) dall'altra */
function dividi(g,m,asse){const P=g.attributes.position,Q=g.attributes.normal,A=[[],[]],x=new THREE.Vector3(),y=new THREE.Vector3(),z=new THREE.Vector3();
  const n=new THREE.Vector3();for(let i=0;i<P.count;i+=3){x.fromBufferAttribute(P,i);y.fromBufferAttribute(P,i+1);z.fromBufferAttribute(P,i+2);n.copy(y).sub(x).cross(z.sub(x)).normalize();const piana=Math.abs(asse==='z'?n.x:n.z)>.9995;
    /* conta la faccia, non le normali ai vertici: accanto ai vani lo spigolo tondo le piegava, e mezza parete finiva senza carta, con righe e ombre sporche attorno agli archi (giro 209) */
    if(piana)for(let k=0;k<3;k++)Q.setXYZ(i+k,n.x,n.y,n.z);A[piana?0:1].push(i)}   /* i fianchi dritti dei vani non hanno una carta: con la luce media della sala si staccavano di netto dalla curva dell'arco (giro 209) */
  return A.map((L,j)=>{if(!L.length)return;const k=new THREE.BufferGeometry();for(const a in g.attributes){const s=g.attributes[a],n=s.itemSize,o=new Float32Array(L.length*3*n);L.forEach((i,t)=>o.set(s.array.subarray(i*n,(i+3)*n),t*3*n));k.setAttribute(a,new THREE.BufferAttribute(o,n))}return metti(S,k,j?m===MURO?MUROV:m:m)})}
/* asse 'x': il muro corre lungo x, tra z0 e z1; asse 'z': corre lungo z, tra x0 e x1. tondo: raggio degli spigoli dei vani */
function muro(asse,a0,a1,y0,y1,d0,d1,fori=[],{m=MURO,tondo=.035}={}){const t=fori.length?tondo:0,e=t,sotto=fori.some(f=>f.some(q=>q[1]<y0))?.3:0,s=new THREE.Shape(rett(a0-e,a1+e,y0-e-sotto,y1+e).map(V2));   /* i vani che arrivano a terra passano sotto il pavimento, e il muro con loro */
 fori.forEach(f=>s.holes.push(new THREE.Path(f.map(V2))));
  const g=new THREE.ExtrudeGeometry(s,{depth:d1-d0-2*t,bevelEnabled:!!t,bevelThickness:t,bevelSize:t,bevelOffset:-t,bevelSegments:3});g.translate(0,0,d0+t);if(asse==='z')g.applyMatrix4(new THREE.Matrix4().set(0,0,1,0, 0,1,0,0, 1,0,0,0, 0,0,0,1));
  /* lo scambio degli assi rovescia le facce */
  let q=g.index?g.toNonIndexed():g;if(asse==='z'){const p=q.attributes.position;for(let i=0;i<p.count;i+=3)for(let k=0;k<3;k++){const b=p.getComponent(i+1,k);p.setComponent(i+1,k,p.getComponent(i+2,k));p.setComponent(i+2,k,b)}}
  return dividi(liscia(rivesti(uvMetri(q),fori,asse,d0)),m,asse)}
/* fianchi e volta dei vani: la grana dell'intonaco segue la curva, una striscia sola da terra a terra (prima cambiava verso a ogni spicchio) */
function rivesti(g,fori,asse,d0){if(!fori.length)return g;const P=g.attributes.position,U=g.attributes.uv,LU=fori.map(f=>{let l=0;return f.map((q,i)=>{if(i)l+=Math.hypot(q[0]-f[i-1][0],q[1]-f[i-1][1]);return l})}),x=new THREE.Vector3(),y=new THREE.Vector3(),z=new THREE.Vector3(),n=new THREE.Vector3();
  for(let i=0;i<P.count;i+=3){x.fromBufferAttribute(P,i);y.fromBufferAttribute(P,i+1);z.fromBufferAttribute(P,i+2);n.copy(y).sub(x).cross(z.clone().sub(x)).normalize();if(Math.abs(asse==='z'?n.x:n.z)>.98)continue;
    const ca=(asse==='z'?x.z+y.z+z.z:x.x+y.x+z.x)/3,cy=(x.y+y.y+z.y)/3;let m=.1,k=-1;fori.forEach((f,j)=>f.forEach((q,a)=>{const b=f[a+1];if(!b)return;const dx=b[0]-q[0],dy=b[1]-q[1],t=Math.max(0,Math.min(1,((ca-q[0])*dx+(cy-q[1])*dy)/(dx*dx+dy*dy||1))),d=Math.hypot(ca-q[0]-t*dx,cy-q[1]-t*dy);if(d<m){m=d;k=j}}));if(k<0)continue;
    [x,y,z].forEach((v,e)=>{const A=asse==='z'?v.z:v.x,f=fori[k];let m=1e9,l=0;f.forEach((q,a)=>{const b=f[a+1];if(!b||a===0)return;const dx=b[0]-q[0],dy=b[1]-q[1],t=Math.max(0,Math.min(1,((A-q[0])*dx+(v.y-q[1])*dy)/(dx*dx+dy*dy||1))),d=Math.hypot(A-q[0]-t*dx,v.y-q[1]-t*dy);if(d<m){m=d;l=LU[k][a]+t*(LU[k][a+1]-LU[k][a])}});U.setXY(i+e,(asse==='z'?v.x:v.z)-d0,l)})}
  return g}
/* a quale lato dello spaccato appartengono i pezzi fatti da f */
const lato=(id,f)=>{const n=S.children.length;f();S.children.slice(n).forEach(o=>M.lato(o,...[].concat(id)))};
/* il fianco che coincide con il muro della chiesa passa 5 cm dietro: due facce nello stesso piano sfarfallano */
const archi=L=>L.map(A=>sagoma(A,A[4]-.03).map(([a,y])=>[a<CH+.001?a-.05:a,y])),scatola=(x0,x1,y0,y1,z0,z1,m)=>metti(S,uvMetri(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0).translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2)),m);
/* le tre arcate verso il cortile */
muro('x',OI,EI,0,TERR-.14,SE,SI,archi(ARCHI.sud));
muro('z',CH-.3,SI,0,3.3,OI,OE,archi(ARCHI.ovest));muro('z',CH-.3,SI,0,TERR-.14,EE,EI,archi(ARCHI.est));
/* a ponente, sopra gli archi, il muro rientra con uno scivolo */
{const g=new THREE.BufferGeometry(),p=[[OE,3.3,CH],[OE,3.3,SE],[AO,3.9,SE],[AO,3.9,CH]];g.setAttribute('position',new THREE.Float32BufferAttribute([0,2,1,0,3,2].flatMap(i=>p[i]),3));metti(S,uvMetri(g),MUROV)}
/* muri in fondo al portico, con i vani: portale verso il vestibolo, nicchia a ponente, porta a levante */
const P1=sagoma([PORT1[0]-.02,PORT1[1]+.02,PORT1[2]+.02,PORT1[3]],-.1);
lato('sud',()=>muro('x',OM-.3,EM+.3,0,3.84,SM,SM+.25,[P1],{tondo:0}));
lato('ovest',()=>{muro('z',CS,SM,0,3.84,OM-.35,OM,[rett(-.83,.05,-.1,1.95)],{tondo:.02});scatola(OM-.45,OM-.35,0,2.1,-.95,.17,MUROV)});
lato('est',()=>muro('z',CH,SM,0,3.9,EM,EM+.3,[rett(-3.47,-2.36,-.1,2.12)],{tondo:.02}));
/* corridoio verso il piazzale */
lato('sud',()=>muro('x',CO-.3,OM,0,2.85,CS,CS+.3));lato('ovest',()=>muro('z',CH,CS,0,2.85,CO-.35,CO,[rett(-5.17,CS+.05,-.1,1.93)],{tondo:.02}));
/* muro della chiesa: bianco sotto il portico, pietra all'aperto */
lato('chiesa',()=>{muro('x',CO-.35,OE,0,2.95,CH-.4,CH,[rett(-7.10,-6.33,-.1,1.80)],{tondo:.02});muro('x',EE,EM+.3,0,3.9,CH-.4,CH,[rett(7.50,8.42,-.1,2.16)],{tondo:.02});muro('x',EE,AE+.3,3.9,HC,CH-.45,CH,[],{m:FACCIATA,tondo:0})});
const NIC=[.87,1.75,3.10,.44];
/* il foro nel muro è 5 cm più largo della nicchia e lo copre la cornice: due facce nello stesso piano sfarfallavano girando la mappa (giro 209) */
lato('chiesa',()=>muro('x',OE,EE,0,HC,CH-.45,CH,[sagoma([NIC[0]-.05,NIC[1]+.05,NIC[2]+.05,NIC[3]+.05],1.37),rett(4.63,5.38,1.95,3.22),rett(-.83,.40,4.86,6.88)],{m:FACCIATA,tondo:0}));
/* vestibolo della porta antincendio */
lato('sud',()=>{
muro('z',VE.z0-.01,VE.z1,0,3.8,VE.x0-.2,VE.x0);muro('z',VE.z0-.01,VE.z1,0,3.8,VE.x1,VE.x1+.2,[sagoma([PORT2[0]-.02,PORT2[1]+.02,PORT2[2]+.02,PORT2[3]],-.1)],{tondo:0});
muro('x',VE.x0,VE.x1,0,3.8,VE.z1,VE.z1+.22,[rett(1.24,2.33,-.1,2.13)],{tondo:.015});});
/* dietro la porta antincendio c'è un corridoio non ancora nella mappa: due metri, poi buio */
const BUIO=M.std(0x1a1c22,{roughness:1}),buio=(w,h,x,y,z,ry)=>{const o=metti(S,new THREE.PlaneGeometry(w,h).rotateY(ry).translate(x,y,z),BUIO);o.userData.senzaOmbra=true};
lato('sud',()=>{muro('z',VE.z1+.22,7.5,0,2.5,1.0,1.14);muro('z',VE.z1+.22,7.5,0,2.5,2.45,2.6);scatola(1.0,2.6,2.45,2.55,VE.z1+.2,7.5,MUROV);
muro('x',1.0,2.6,0,2.5,7.46,7.6)});lato('chiesa',()=>{buio(.95,2.3,7.96,1.1,-5.84,0);buio(.9,2,-6.72,.95,-5.84,0)});lato('est',()=>buio(1.15,2.2,EM+.28,1.08,-2.92,-Math.PI/2));lato('ovest',()=>buio(1.2,2.1,CO-.34,1,-4.6,Math.PI/2));
/* scala */
lato('sud',()=>{muro('x',SC.x0,SC.x1,0,SC.tetto,SC.z0-.2,SC.z0);muro('x',SC.x0,SC.x1,0,SC.tetto,SC.z1,SC.z1+.2);muro('z',SC.z0,SC.z1,2.6,SC.tetto,SC.x1,SC.x1+.2);scatola(VE.x1,SC.x1+.2,SC.tetto,SC.tetto+.1,SC.z0-.2,SC.z1+.2,MUROV);});

/* ---------- volte ---------- */
/* foglio di punti f(i/nu, j/nv) → [x, y, z]; uv: metri lungo la volta e lungo l'arco; le facce guardano in giù */
function foglio(f,nu,nv,m){const p=[],uv=[],ix=[];for(let i=0;i<=nu;i++){let l=0,q0;for(let j=0;j<=nv;j++){const q=f(i/nu,j/nv);if(q0)l+=Math.hypot(q[0]-q0[0],q[1]-q0[1],q[2]-q0[2]);q0=q;p.push(q[0],q[1],q[2]);uv.push(q[3],l)}}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;ix.push(a,b,a+1,a+1,b,b+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  if(g.attributes.normal.getY(Math.floor(nv/2))>0){for(let i=0;i<ix.length;i+=3)[ix[i+1],ix[i+2]]=[ix[i+2],ix[i+1]];g.setIndex(ix);g.computeVertexNormals()}return metti(S,g,m)}
const cos=v=>(1-Math.cos(Math.PI*v))/2,P=1.6;
const SOPRA=[],volta=(id,f,nu,nv)=>{const o=foglio(f,nu,nv,VOLTA);M.lato(o,...[].concat(id));SOPRA.push(o)};
volta('sud',(u,v)=>{const d=cos(v)*P,x=OM+d+(EM-OM-2*d)*u,z=SM-d;return[x,quota(x,z),z,x]},230,26);
volta('ovest',(u,v)=>{const d=cos(v)*P,z=CH+(SM-d-CH)*u,x=OM+d;return[x,quota(x,z),z,z]},110,24);volta('est',(u,v)=>{const d=cos(v)*P,z=CH+(SM-d-CH)*u,x=EM-d;return[x,quota(x,z),z,z]},110,24);
volta('ovest',(u,v)=>{const x=CO+(OM+.0-CO)*u,z=CH+(CS-CH)*cos(v);return[x,quota(Math.min(x,OM-.001),z),z,x]},30,24);
volta('sud',(u,v)=>{const x=VE.x0+(VE.x1-VE.x0)*u,z=VE.z0+(VE.z1-VE.z0)*v;return[x,quotaV(x,z),z,x]},36,40);
/* sottarco degli archi alti (rifatto al giro 209 sulle foto 64, 92, 163, 164, 278): davanti 15 cm di intonaco, poi i conci a vista che continuano senza stacco nella volta; sotto l'imposta è tutto
   intonaco. Un foglio 6 mm davanti all'intonaco: i bordi rientrano nel muro, e all'angolo verso il portico segue lo spigolo tondo */
{const US=[0,.008,.02,.05,.12,.20,.28,.35,.40,.43,.45,.46,.47],NV=34,T0=.035;
  for(const [asse,A,f0,f1] of [['x',ARCHI.sud[3],SE,SI],['x',ARCHI.sud[5],SE,SI],['z',ARCHI.est[0],EE,EI],['z',ARCHI.ovest[0],OE,OI]]){const [p,q,cima,f]=A,c=(p+q)/2,s=Math.sign(f1-f0),D=Math.abs(f1-f0)-.15,t0=Math.asin(Math.max(0,Math.min(1,(IMP+.005-(cima-f))/f)));
    const o=foglio((u,v)=>{const w=US[Math.round(u*(US.length-1))]/.47*D,j=Math.round(v*NV),k=Math.min(j,NV-j)/NV,t=j===0?t0:j===NV?Math.PI-t0:t0+(Math.PI-2*t0)*(.006+(j-1)/(NV-2)*.988),su=Math.max(0,1-k*24),
        tondo=w>D-T0?T0-Math.sqrt(Math.max(0,T0*T0-(w-D+T0)**2)):0,e=(w<.004||j===0||j===NV?-.012:.006)+.002*w/D-tondo*su,r=(q-p)/2-e,a=c+r*Math.cos(t),y=cima-f+(f-e)*Math.sin(t),d=f0+s*(.15+w+.006*Math.sin(t*9+c));return asse==='x'?[a,y,d,d]:[d,y,a,d]},US.length-1,NV,VOLTA);o.name='sottarco'}}

/* ---------- portali di pietra: una modanatura che gira attorno al vano ---------- */
/* profilo: [quanto sporge dal vano verso fuori, quanto sporge dal muro]; pt(a, e): il piano del muro, e metri davanti */
function portale(A,pt,prof,verso){const s=sagoma(A,0,30).slice(1),v=[...s,[A[0],0]],n=v.length,lato=v.map((q,i)=>{const a=v[Math.max(0,i-1)],b=v[Math.min(n-1,i+1)],x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y);return[y/l,-x/l]}),p=[],ix=[],uv=[];lato[0]=[1,0];lato[n-1]=[-1,0];
  let l=0;v.forEach((q,i)=>{if(i)l+=Math.hypot(q[0]-v[i-1][0],q[1]-v[i-1][1]);prof.forEach(([d,e],j)=>{const k=N1(i,j);p.push(...pt(q[0]+lato[i][0]*(d+k),q[1]+lato[i][1]*(d+k),e+k));uv.push(d+e,l)})});
  const m=prof.length;for(let i=0;i<n-1;i++)for(let j=0;j<m-1;j++){const a=i*m+j,b=a+m;verso>0?ix.push(a,b,a+1,a+1,b,b+1):ix.push(a,a+1,b,a+1,b+1,b)}
  let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g=toCreasedNormals(g,.5);metti(S,g,PIETRA)}
const N1=(i,j)=>.004*Math.sin(i*12.9+j*4.1);   /* la pietra non è mai dritta */
const MOD=s=>[[0,-s],[0,.042],[.012,.056],[.108,.056],[.118,.048],[.118,.034],[.128,.026],[.194,.026],[.204,.016],[.204,-.01]];
lato('sud',()=>{portale(PORT1,(a,y,e)=>[a,y,SM-e],MOD(.27),1);portale(PORT1,(a,y,e)=>[a,y,VE.z0+e],[[0,-.1],[0,.03],[.14,.03],[.14,-.01]],-1);
portale(PORT2,(a,y,e)=>[VE.x1-e,y,a],MOD(.22).map(([d,e])=>[d*.85,e*.8]),-1);
/* basi e chiave */
{const b=(x0,x1,y0,y1,z0,z1)=>metti(S,liscia(uvMetri(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0,1,1,1).translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2))),PIETRA);
  [[PORT1[0]-.235,PORT1[0]+.012],[PORT1[1]-.012,PORT1[1]+.235]].forEach(([a,c])=>{b(a,c,0,.24,SM-.095,SM+.02);b(a+.012,c-.012,.24,.275,SM-.08,SM+.02)});
  [[PORT2[0]-.19,PORT2[0]+.01],[PORT2[1]-.01,PORT2[1]+.19]].forEach(([a,c])=>{b(VE.x1-.075,VE.x1+.02,0,.22,a,c)});
  const c=(PORT1[0]+PORT1[1])/2;b(c-.085,c+.085,PORT1[2]-.03,PORT1[2]+.235,SM-.105,SM+.02)}});

/* ---------- facciate alte, terrazzo chiuso, cornice ---------- */
/* levante e sud stanno dietro il terrazzo, sopra i muri di fondo del portico (giro 209: foto triangolate e dronata). Le file basse a levante non si vedono dal cortile: dalla dronata */
const FIN={ovest:[[-1.53,-.83,5.02,6.24],[-3.05,-2.2,8.9,10.2]],sud:[[-2.09,-1.40,4.44,5.96]],est:[[-4.47,-3.53,6.15,7.42],[-.6,.34,6.15,7.42],[-4.45,-3.55,11.2,12.5],[-.6,.3,11.2,12.5],[-4.35,-3.65,4.55,5.15],[-.5,.2,4.55,5.15]],sudA:[[.0,.96,7.9,9.9],[5.41,6.37,7.9,9.9]]};
const fr=L=>L.map(f=>rett(...f)),F0={m:FACCIATA,tondo:0};
lato('ovestA',()=>muro('z',CH-.1,AS,3.9,HO,AO-.3,AO,fr(FIN.ovest),F0));lato(['sudA','ovestA'],()=>muro('x',AO,ASX,3.9,HO,SE+.02,SE+.32,fr(FIN.sud),F0));lato(['sudA','ovestA'],()=>muro('z',SE+.02,AS,3.9,HO,ASX-.3,ASX,[],F0));
lato('est',()=>muro('z',CH-.1,AS+.28,3.85,HE,AE,AE+.3,fr(FIN.est),F0));lato('sud',()=>muro('x',ASX,AE,3.85,HE,AS,AS+.28,fr(FIN.sudA),F0));
/* coperture: tetti piani dei corpi alti (il primo chiude la fessura tra questo muro e la chiesa della mappa) e solaio sopra il portico */
const TETTO=new THREE.MeshStandardNodeMaterial({roughness:.95});TETTO.colorNode=T.vec4(vec3(.15,.125,.10).mul(N(W.mul(1.6)).mul(.14).add(N(W.mul(8)).mul(.10)).add(1)),1);TETTO.userData.riflette=[.4,.35,.28];
const sopra=(id,...x)=>{const o=scatola(...x);M.lato(o,...[].concat(id));SOPRA.push(o)};
lato('chiesa',()=>scatola(AO-.3,AE+.3,HC-.12,HC+.04,CH-1.25,CH+.05,TETTO));sopra('ovest',OM,AO,HO-.05,HO+.05,CH-.1,AS+.3,TETTO);sopra(['sud','ovest'],AO,ASX,HO-.05,HO+.05,SE+.02,AS+.3,TETTO);
lato('ovest',()=>scatola(OM-.1,OM,3.84,HO,CH-.4,AS+.3,FACCIATA));sopra('ovest',CO-.4,OM,2.85,3.0,CH-.4,CS+.3,TETTO);sopra('ovest',OM-.3,AO,3.84,3.9,CH-.1,AS,TETTO);
/* il terrazzo a L: lastre di pietra, chiuso dalle facciate, con il cordolo verso il cortile. In fondo il torrino da cui esce la scala (dronata: tettuccio di cotto) */
const TERRAZZO=new THREE.MeshStandardNodeMaterial({roughness:.93});TERRAZZO.colorNode=T.vec4(M.lastreMondo(fotoTassello('pavimento_lastre.webp',2.4).map).rgb.mul(vec3(.92,.88,.80)).mul(N(W.mul(1.1)).mul(.12).add(1)),1);TERRAZZO.userData.riflette=[.5,.45,.36];
sopra('sud',ASX-.05,AE,TERR-.14,TERR,SE+.02,AS+.05,TERRAZZO);sopra('est',EE,AE,TERR-.14,TERR,CH,SE+.02,TERRAZZO);
const FUORI=new THREE.MeshStandardNodeMaterial({roughness:.95}),COPPI=M.std(0x8a4c33,{roughness:.9});FUORI.colorNode=T.vec4(vec3(.66,.58,.45).mul(N(W.mul(1.7)).mul(.10).add(N(W.mul(21)).mul(.07)).add(1)),1);FUORI.userData.riflette=[.6,.53,.42];
{const a=6.75,y=TERR,h=2.35,z=3.38,P2=[7.25,8.10];[[a,P2[0],y,y+h,z,z+.2],[P2[1],AE,y,y+h,z,z+.2],[P2[0],P2[1],y+2.05,y+h,z,z+.2],[a,a+.2,y,y+h,z+.2,AS]].forEach(b=>sopra('sud',...b,FUORI));sopra('sud',a-.08,AE,y+h,y+h+.1,z-.08,AS,COPPI)}
/* cornicione di pietra, sud e levante, con l'angolo a quartabuono */
{const pr=[[0,-.16],[.03,-.15],[.035,-.12],[.06,-.10],[.10,-.07],[.11,-.04],[.155,-.03],[.16,.03],[.15,.045],[-.16,.05]],C=new THREE.MeshStandardNodeMaterial({roughness:.95});
  C.colorNode=T.vec4(mix(vec3(.40,.31,.22),vec3(.15,.125,.10),smoothstep(-.15,.45,N(W.mul(2.2)).add(N(W.mul(11)).mul(.55)).add(T.normalWorld.y.mul(.35)))),1);C.userData.riflette=[.3,.23,.17];
  const fa=(f,a0,a1)=>{const n=60,p=[],ix=[],m=pr.length;for(let i=0;i<=n;i++)pr.forEach(([d,y],j)=>{const k=.006*Math.sin(i*1.7+j)*(j&&j<m-1?1:0);p.push(...f(a0(d)+(a1(d)-a0(d))*i/n,TERR+y+k,d+k))});
      for(let i=0;i<n;i++)for(let j=0;j<m-1;j++){const a=i*m+j,b=a+m;ix.push(a,b,a+1,a+1,b,b+1)}let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g=toCreasedNormals(uvMetri(g),.5);metti(S,g,C)};
  C.side=THREE.DoubleSide;fa((a,y,d)=>[a,y,SE-d],()=>ASX,d=>EE-d);fa((a,y,d)=>[EE-d,y,a],()=>CH,d=>SE-d)}
/* nicchia scavata nel muro della chiesa (rifatta al giro 209 sulle foto 21, 24, 38): fondo curvo e catino, smalto rosso bruno steso a pennello, consumato sugli spigoli; un filo scuro dove comincia il catino */
const ROSSO=new THREE.MeshStandardNodeMaterial({side:THREE.DoubleSide});
{const n=N(W.mul(3.1)).toVar(),cola=N(vec3(L3.x.mul(26),L3.y.mul(1.7),L3.z.mul(26))).toVar(),f=N(W.mul(58)).toVar(),davanti=smoothstep(CH-.02,CH+.01,L3.z),basso=smoothstep(1.75,1.2,L3.y),su=smoothstep(2.55,3.1,L3.y).mul(davanti.oneMinus()),
    via=smoothstep(.40,.60,N(W.mul(31)).mul(.62).add(N(W.mul(9)).mul(.30)).add(f.mul(.30)).add(davanti.mul(.06)).add(basso.mul(.08)));
  ROSSO.colorNode=T.vec4(mix(mix(vec3(.205,.074,.036),vec3(.30,.128,.066),smoothstep(-.45,.6,n.add(cola.mul(.55)))).mul(f.mul(.05).add(1)).mul(su.mul(.35).oneMinus()),vec3(.47,.33,.23),via.mul(.5)),1);
  ROSSO.roughnessNode=float(.52).add(via.mul(.35)).add(n.mul(.08));ROSSO.normalNode=T.bumpMap(cola.mul(.0011).add(f.mul(.0007)).sub(via.mul(.0016)));ROSSO.userData.riflette=[.24,.10,.055]}
const SACRO=[];
{const c=(NIC[0]+NIC[1])/2,r=.44,pr=.35,y0=1.44,top=NIC[2]-NIC[3],F=CH+.030,NR=34,nq=[],p=[],ix=[],W2=36;
  for(let i=0;i<=10;i++)nq.push([y0+(top-y0)*i/10,1]);for(let i=1;i<=NR-10;i++){const t=i/(NR-10)*Math.PI/2;nq.push([top+NIC[3]*Math.sin(t),Math.cos(t)])}
  /* ogni riga parte dal filo della cornice, entra dritta e poi gira */
  nq.forEach(([y,q])=>{p.push(c-r*q,y,F);for(let j=0;j<=W2;j++){const t=Math.PI*j/W2;p.push(c-r*q*Math.cos(t),y,CH-.012-pr*q*Math.sin(t))}p.push(c+r*q,y,F)});const w=W2+3;
  for(let i=0;i<NR;i++)for(let j=0;j<w-1;j++){const a=i*w+j,b=a+w;ix.push(a,b,a+1,a+1,b,b+1)}
  let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);SACRO.push(metti(S,toCreasedNormals(uvMetri(g),.5),ROSSO));
  /* piano della nicchia, con il bordo davanti stondato */
  const piede=new THREE.Shape([[c-r,-F],...Array.from({length:W2+1},(_,j)=>{const t=Math.PI*j/W2;return[c-r*Math.cos(t),-(CH-.012-pr*Math.sin(t))]}),[c+r,-F]].map(V2));g=new THREE.ExtrudeGeometry(piede,{depth:.02,bevelEnabled:false});g.rotateX(-Math.PI/2);g.translate(0,y0-.016,0);SACRO.push(metti(S,liscia(uvMetri(g)),ROSSO));
  /* filo all'imposta del catino */
  SACRO.push(metti(S,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({length:25},(_,j)=>{const t=Math.PI*(j/24*.96+.02);return new THREE.Vector3(c-(r-.004)*Math.cos(t),top,CH-.012-(pr-.004)*Math.sin(t))})),60,.008,7),ROSSO));
  /* cornice: fascia piatta larga 17 cm, un listello a mezzo tondo sul bordo del vano e uno più sottile fuori; sotto, la mensola */
  const fuori=sagoma([NIC[0]-.17,NIC[1]+.17,NIC[2]+.19,NIC[3]+.17],1.22,40),s=new THREE.Shape(fuori.map(V2));s.holes.push(new THREE.Path(sagoma([NIC[0],NIC[1],NIC[2],NIC[3]],y0,40).map(V2)));
  SACRO.push(metti(S,liscia(uvMetri(new THREE.ExtrudeGeometry(s,{depth:.030,bevelEnabled:true,bevelThickness:.007,bevelSize:.007,bevelOffset:-.007,bevelSegments:3}).translate(0,0,CH-.003))),ROSSO));
  const giro=(A,y1,e)=>{const L=sagoma(A,y1,40);return new THREE.CatmullRomCurve3([...L.slice(1),L[0]].map(([a,b])=>new THREE.Vector3(a,b,CH+e)),false,'catmullrom',.02)};
  SACRO.push(metti(S,new THREE.TubeGeometry(giro([NIC[0]-.022,NIC[1]+.022,NIC[2]+.022,NIC[3]+.022],y0+.005,.030),150,.013,8),ROSSO),metti(S,new THREE.TubeGeometry(giro([NIC[0]-.155,NIC[1]+.155,NIC[2]+.175,NIC[3]+.155],1.235,.031),150,.007,7),ROSSO));
  SACRO.push(metti(S,liscia(uvMetri(new THREE.ExtrudeGeometry(new THREE.Shape([[0,0],[.085,.012],[.085,.03],[.07,.042],[0,.048]].map(V2)),{depth:NIC[1]-NIC[0]+.38,bevelEnabled:false}).rotateY(-Math.PI/2).translate(NIC[1]+.19,1.178,CH))),ROSSO))}

/* ---------- pavimenti ---------- */
const piano=(x0,x1,z0,z1,y,m)=>{const g=new THREE.PlaneGeometry(x1-x0,z1-z0);g.rotateX(-Math.PI/2);g.translate((x0+x1)/2,y,(z0+z1)/2);return metti(S,uvMetri(g),m,false)};
piano(OE,EE,CH,SE,0,TERRA);piano(OM,EM,SI,SM,.002,PAV);piano(OM-.35,OI,CS,SI,.002,PAV);piano(CO-.7,OI,CH,CS,.002,PAV);piano(EI,EM+.3,CH,SI,.002,PAV);piano(PORT1[0]-.02,PORT1[1]+.02,SM,VE.z0,.002,PAV);piano(VE.x0,VE.x1+.2,VE.z0,7.45,.002,PAV);

/* sotto la chiesa e i palazzi, quando si aprono, c'è un piano di terra battuta: prima si vedeva il prato (giro 209) */
const SUOLO=new THREE.MeshStandardNodeMaterial({roughness:1});SUOLO.colorNode=T.vec4(vec3(.235,.205,.165).mul(N(W.mul(.8)).mul(.12).add(N(W.mul(6)).mul(.10)).add(1)),1);
{const o=piano(-9.9,17.4,-11.5,10.8,-.014,SUOLO);o.castShadow=false;o.userData.senzaLuce=true}

const {LUCI}=arredi(M,{LUCE,FIN,SACRO,NIC,FARETTI,ROSSO});SACRO.forEach(o=>M.lato(o,'chiesa'));

/* ---------- luce: come nelle altre stanze, calcolata su tutto il chiostro (tools/luce_sala.js); il sole è quello della mappa ---------- */
const {SERA,CHIARO,cotta,tutto}=luceFaretti({file:'chiostro_luce_volume.webp',passo:.12,ruotata:true,curva:{giorno:[1.62,.5,.25],sera:[.6,.45],metallo:.5},griglia:{origine:LUCE.CALCOLO.volume.o,passo:LUCE.CALCOLO.volume.p,n:LUCE.CALCOLO.volume.n},faretti:FARETTI,quota:.6,fascio:LUCE.CALCOLO.fascio});
{const [su,lucido]=cotta(LUCE.FILE,[ARCHI.sud[3],ARCHI.sud[5]].map(A=>({o:[A[0],.18,SE],u:[A[1]-A[0],0,0],v:[0,A[2]-.18,0],c:[.9,1,1.1]}))),G=new Set([MURO,PAV,TERRA,FACCIATA,TERRAZZO]),inv=new THREE.Matrix4();S.updateMatrixWorld(true);inv.copy(S.matrixWorld).invert();
  S.traverse(o=>{if(o.isMesh&&G.has(o.material))uvLuce(LUCE,o,THREE,inv)});tutto(new Set([...G,BUIO,TETTO,FUORI,COPPI,SUOLO,...LUCI]));[MURO,TERRA,FACCIATA,TERRAZZO].forEach(su);lucido(PAV);
  /* di sera le lampade del portico non arrivano in alto: le facciate si spengono salendo, il terrazzino quasi del tutto; i tetti prendono solo la luce di fuori, come quelli attorno */
  FACCIATA.emissiveNode=FACCIATA.emissiveNode.mul(smoothstep(6.5,1.2,L3.y).mul(.94).add(.06));TERRAZZO.emissiveNode=TERRAZZO.emissiveNode.mul(.12)}
/* la luna: l'ombra netta dei palazzi divideva la calce in due colori, e sembrava un difetto; di notte sui muri bianchi conta poco, la luce viene dalle lampade */
const LUNA=T.uniform(1);[MURO,MUROV].forEach(m=>{m.receivedShadowNode=s=>s.mul(LUNA)});
allOra(h=>{LUNA.value=h>=19.1||h<6.5?.15:1;const on=h>=17.5||h<7;SERA.value=on?.95:0;CHIARO.value=Math.max(0,Math.min(1,(h-6)/2,(20-h)/2));LUCI.forEach(m=>{m.emissiveIntensity=on?m.userData.accesa:0});sporca()});
/* visti dall'alto, con il Chiostro scelto, volte e tetti si aprono sul portico (soffitto: metri della camera da terra); da fuori l'edificio resta intero */
SOPRA.forEach(o=>M.esterno?.(o,['chiostro'],'soffitto',{soffitto:17}));
}
