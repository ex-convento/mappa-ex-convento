/* Dintorni del convento (giro 117): ciò che si vede attorno nelle riprese dal drone di Francesco, per non lasciare l'edificio nel vuoto.
   Tre fasce, sempre più semplici: vicino cespugli veri (un modello da 244 triangoli in tante copie) e case fatte di blocchi; a mezza
   distanza chiome da 80 triangoli; lontano i campi disegnati nel terreno e il paese fatto di blocchi. Poche chiamate di disegno in tutto.
   Alberi e case che finirebbero tra la camera e il punto guardato si abbassano da soli fino a sparire (abbassa), nella scheda grafica:
   il convento resta sempre in vista. Le posizioni vengono dalla ripresa dall'alto, con qualche metro di incertezza; non fanno ombra
   (tranne il fico) e la gatta li attraversa (userData.contesto).
   Assi: +x vicolo, -x Istituti, -z piazzetta e strada, +z giardino. quota(x,z) = altezza del terreno vicino; sera(ora) = 0 di giorno, 1 di notte */
const GIA=await import('./giardino_muri.js'+new URL(import.meta.url).search);
export default function dintorni(M,sera,quota,{ZE,ZT,ZR,X0,LO}){
const {THREE,TSL:T}=M,G=new THREE.Group();M.S.add(G);
const caso=(s=>()=>((s=Math.imul(s^s>>>15,0x2c1b3c6d)+0x6d2b79f5|0)>>>0)/4294967296)(117),tra=(a,b)=>a+(b-a)*caso();
const p=T.positionWorld,q=p.xz;

/* --- terreno: prati, terra chiara e roccia a chiazze, le strade, la foschia in lontananza --- */
const STRADE=[[[-7,-37],[-34,-74],[-70,-150]],[[-4,-40],[58,-54],[190,-62]],[[11.5,15],[40,28],[105,70]],[[-13.5,-36],[0,-38]]],LARGA=[3.4,2.6,2.2,5.5];
const suSegmento=(x,z,[ax,az],[bx,bz])=>{const dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));return Math.hypot(x-ax-dx*t,z-az-dz*t)};
const terreno=new THREE.MeshStandardNodeMaterial({roughness:1});
{const e=M.foto('erba_diff.webp');e.wrapS=e.wrapT=THREE.RepeatWrapping;
  const n=(f,o)=>T.mx_noise_float(T.vec3(q.x.mul(f),o,q.y.mul(f))),a=n(.013,1.3).toVar(),b=n(.06,4.1).toVar(),c=n(.31,7.7).toVar(),d0=T.length(q.sub(T.vec2(-4,-11))),
    /* erba (giro 173): la stessa immagine a due misure e girata, mescolate a chiazze; da lontano sfuma nel suo valore medio (1,37, misurato). Una sola, ogni 2,3 m, dall'alto faceva una griglia */
    r2=T.vec2(q.x.mul(.8).sub(q.y.mul(.6)),q.x.mul(.6).add(q.y.mul(.8))),ch=n(.8,2.2).toVar(),gr=T.vec3(.3,.5,.2),
    lontano=T.smoothstep(.03,.22,T.max(T.length(T.fwidth(q)),d0.mul(.0004))),
    filo=T.mix(T.mix(T.dot(T.texture(e,q.div(2.3)).rgb,gr),T.dot(T.texture(e,r2.div(3.7)).rgb,gr),T.smoothstep(-.2,.2,ch)).mul(4).add(.45),T.float(1.37),lontano).toVar(),
    d=d0;
  /* tinte del prato: verde scuro dove resta umido, verde, paglia dove il sole lo secca; più una grana larga pochi metri */
  const cf=n(2.6,6.1).mul(T.smoothstep(.45,.12,T.length(T.fwidth(q)))).toVar(),   /* ciuffi: si spengono prima di sfarfallare */
    m1=a.mul(.9).add(b.mul(.55)).add(c.mul(.28)).toVar(),m2=n(.022,9.3).add(n(.12,5.5).mul(.5)).add(ch.mul(.22)).toVar();
  let col=T.mix(T.vec3(.098,.118,.045),T.vec3(.185,.168,.082),T.smoothstep(-.1,.6,m1));
  col=T.mix(col,T.vec3(.068,.092,.038),T.smoothstep(.12,.6,m2).mul(.75));
  col=T.mix(col,T.vec3(.20,.17,.088),T.smoothstep(.2,.7,m1.sub(m2.mul(.8))).mul(.55));
  col=col.mul(ch.mul(.20).add(c.mul(.12)).add(cf.mul(.30)).add(1));
  /* terra nuda: poca, rotta ai bordi e non più chiara di quella dei campi (prima sembravano macchie di luce) */
  col=T.mix(col,T.vec3(.235,.19,.125),T.smoothstep(.40,.56,b.add(c.mul(.5)).add(ch.mul(.30)).add(cf.mul(.22))).mul(.6));
  let via=T.float(99);STRADE.forEach((S,k)=>S.slice(1).forEach((B,i)=>{const A=T.vec2(...S[i]),D=T.vec2(B[0]-S[i][0],B[1]-S[i][1]),r=q.sub(A);
    via=T.min(via,T.length(r.sub(D.mul(T.dot(r,D).div(T.dot(D,D)).clamp(0,1)))).sub(LARGA[k]))}));
  col=T.mix(T.vec3(.135,.122,.112),col.mul(filo),T.smoothstep(-.25,.35,via.add(c.mul(.5))));
  /* sotto l'edificio niente prato (giro 120): un battuto di malta, che si vede quando i tetti sfumano. La pianta: dalla facciata al retro, dalla chiesa al
     filo del vicolo (LO, due tratti dritti). Sta nel colore del terreno: nessun pezzo in più e niente superfici accostate */
  const filoV=T.mix(q.x.mul(0).add(X0).add(q.y.sub(ZE).mul((LO(ZT)-X0)/(ZT-ZE))),q.y.sub(ZT).mul(.3295).add(LO(ZT)),T.step(ZT,q.y)),
    dentro=T.step(ZE,q.y).mul(T.step(q.y,ZR-.1)).mul(T.step(T.mix(T.float(-11.2),T.float(-11.65),T.step(ZT,q.y)),q.x)).mul(T.step(q.x,filoV.sub(.1)));
  col=T.mix(col,T.vec3(.28,.235,.18).mul(c.mul(.16).add(b.mul(.12)).add(filo.sub(1).mul(.12)).add(1)),dentro);
  /* giri 171 e 172 (?pianta=0 la toglie): a terra la pianta dei muri in pietra chiara, dove i muri tolti lasciavano strisce grigie. Interni delle sale
     [x0, x1, z0, z1] in coordinate della mappa; Laboratorio e Deposito hanno la parete est obliqua (LO è la faccia di fuori). Il Deposito arriva a 8,3: dietro il suo muro è spesso un metro e mezzo. Muro = entro SPM metri da una sala, o lungo il perimetro */
  if(M.Q?.get('pianta')!=='0'){const SPM=.62,x=q.x,z=q.y,mx=(...L)=>L.reduce((a,b)=>T.max(a,b)),mn=(...L)=>L.reduce((a,b)=>T.min(a,b)),
      sala=([a,b,c,e])=>mx(b===null?x.sub(filoV.sub(.35)).mul(.95):x.sub(b),T.float(a).sub(x),T.float(c).sub(z),z.sub(e)),
      dist=mn(...[[-5.32,-1.12,-19.05,-11.9],[-5.75,-1,-11.9,-3.79],[-5.95,null,-2.5,2.5],[-6,null,2.9,8.3],[-6,-4.95,7.7,8.95],[-11.81,-6.91,-2.79,1.28],[-10.93,-7.55,1.2,2.11],[-9.81,-8.55,-3.16,-2.7]].map(sala)).toVar(),
      giro=mn(z.sub(ZE),T.float(ZR-.1).sub(z),x.sub(T.mix(T.float(-11.2),T.float(-11.65),T.step(ZT,z))),filoV.sub(.1).sub(x)).toVar(),fw=T.fwidth(x).add(T.fwidth(z)).mul(.7).add(.004).toVar(),
      m=T.min(dist.sub(SPM),giro.sub(.5)).toVar(),muro=T.smoothstep(fw,fw.negate(),m).mul(dentro).toVar(),orlo=T.smoothstep(fw.add(.05),fw.mul(.3),m.abs()).mul(muro);
    col=T.mix(col,T.vec3(.68,.56,.39).mul(cf.mul(.10).add(ch.mul(.05)).add(1)).mul(orlo.mul(-.45).add(1)),muro)}
  terreno.colorNode=T.mix(col,T.vec3(.40,.47,.52),T.smoothstep(120,600,d).mul(.7))}

/* --- si abbassa ciò che sta tra la camera e il punto guardato. F = piede (x,y,z) e cima (w): per copia, o per vertice nel tendone --- */
const mira=M.mira&&T.uniform(new THREE.Vector3()).setGroup(T.renderGroup).onRenderUpdate((_,u)=>u.value.copy(M.mira));
/* via: sotto questi metri dalla camera spariscono comunque */
function abbassa(m,via=8){if(!mira)return m;const F=T.attribute('piede','vec4'),A=T.cameraPosition,ab=mira.xz.sub(A.xz),r=F.xz.sub(A.xz),
    t=T.dot(r,ab).div(T.max(T.dot(ab,ab),1)),lato=T.length(r.sub(ab.mul(t))),vista=T.mix(A.y,mira.y,t.clamp(0,1)),
    mezzo=T.smoothstep(-.3,-.12,t).mul(T.smoothstep(1.08,.95,t)).mul(T.smoothstep(9,0,lato.sub(t.clamp(0,1).mul(12).add(6)))).mul(T.smoothstep(-2.5,1,F.w.sub(vista))),
    presso=T.smoothstep(via*1.7,via,T.length(r)).mul(T.smoothstep(-3,0,F.w.sub(A.y))).mul(T.smoothstep(-1,.6,A.y.sub(F.y)))   /* dal giardino, sotto i pini, le chiome restano (giro 165) */,k=T.max(mezzo,presso).oneMinus();
  m.positionNode=T.mix(F.xyz,T.positionLocal,k);m.castShadowPositionNode=T.positionLocal;m.userData.via=via;return m}
const piedi=(g,L)=>g.setAttribute('piede',new THREE.InstancedBufferAttribute(new Float32Array(L.flat()),4));
const fuori=o=>{o.userData.contesto=true;o.raycast=()=>{};o.castShadow=false;return o};

/* --- blocchi: case, muretti, tronchi, teloni lontani, paese. [x, z, lunghezza x, altezza, lunghezza z, giro, colore, quota, cima, lume: acceso di notte] --- */
const BL=[],blocco=(x,z,lx,h,lz,ry=0,col=0xe9e4da,y=quota(x,z)-.6,cima=y+h+.6,lume=0)=>BL.push([x,z,lx,h+.6,lz,ry,col,y,cima,lume]);
const BIANCO=0xf1ede4,BUIO=0x3a3634,PIETRA=0xb9a47c;
/* casa bianca oltre il vicolo e quella accanto, con il giardino davanti */
{const y=quota(13,8)-.8,TETTO=y+8.2,da=BL.length;blocco(19,8,14,4.6,11,.1,BIANCO,y,TETTO);blocco(20.5,9.5,8,7.6,6.5,.1,BIANCO,y);blocco(12.6,3.2,3,5.2,3,.1,0xe6cdb8,y);blocco(31,14,9,4.4,9,.1,0xe4e2dc,y-.5);blocco(38,18,7,3.6,6,.1,BIANCO,y-1);
  [[14,.9],[17,1.4],[20,.9],[23,1.4]].forEach(([x,w])=>blocco(x,2.4+(19-x)*-.1,w,3.4,.2,.1,BUIO,y+.3,TETTO,x===17?1:0));blocco(19,1.6,9,.25,2.6,.1,0xd8c7ae,y+3.7,TETTO);
  [18,20.6,23].forEach(x=>blocco(x,6.15-(x-20.5)*.1,.8,.9,.2,.1,BUIO,y+5.6,TETTO,x>20?1:0));
  /* un corpo solo: piede e cima uguali per tutti i pezzi, o i muri sparivano e finestre e tettoia restavano in aria (giro 170) */
  BL.slice(da).forEach(b=>{b[8]=TETTO;b[10]=[19,8,y]})}
/* corpo a ovest degli Istituti, oltre il passaggio */
blocco(-44,17,8,4.4,10,.25,0xd9d2c4);blocco(-42.5,25,3.5,3.4,5,.25,0xcfc8ba);
/* muretti bianchi lungo le strade e muri di tufo dei campi verso il paese */
const muro=(a,b,h,s,col)=>{const n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/9));for(let i=0;i<n;i++){const x0=a[0]+(b[0]-a[0])*i/n,z0=a[1]+(b[1]-a[1])*i/n,x1=a[0]+(b[0]-a[0])*(i+1)/n,z1=a[1]+(b[1]-a[1])*(i+1)/n;
  blocco((x0+x1)/2,(z0+z1)/2,Math.hypot(x1-x0,z1-z0)+.1,h,s,-Math.atan2(z1-z0,x1-x0),col)}};
muro([-1,-46],[-32,-83],1.1,.25,BIANCO);muro([3,-46.5],[64,-60],1.1,.25,BIANCO);muro([10,-37.5],[60,-49.5],1,.25,BIANCO);
muro([-19.4,-39],[-39,-66],1.9,.35,PIETRA);muro([-120,92],[-30,118],4.5,1.5,0xcdbb95);muro([-30,118],[40,104],3.5,1.5,0xcdbb95);muro([-150,40],[-118,90],5,2,0xc2b18d);
/* teloni chiari e casolari nella piana (davanti e a est) */
for(let i=0;i<13;i++){const x=tra(-240,330),z=tra(-420,-150);blocco(x,z,tra(35,80),2.2,tra(25,55),tra(-.4,.4),0xdfe3e2)}
for(let i=0;i<16;i++){const a=tra(-1.9,.5),r=tra(110,260);blocco(Math.cos(a)*r,Math.sin(a)*r-11,tra(8,16),tra(3.5,7),tra(7,12),tra(0,3),caso()<.7?BIANCO:0xd8c4a0)}
/* Grottaglie: a nord-ovest, fila su fila, più alta verso il fondo */
for(let i=0;i<300;i++){const a=tra(1.35,3.0),r=390+200*Math.sqrt(caso()),h=tra(5,9)+(caso()<.12?tra(4,9):0)+(r-390)*.03;blocco(-4+Math.cos(a)*r,-11+Math.sin(a)*r,tra(11,22),h,tra(10,17),tra(-.25,.25),[0xf2ece2,0xe9ded0,0xf5f1ea,0xe3cfbd][caso()*4|0])}

/* --- verde. Vicino [x, z, altezza, tinta] con il modello; lontano chiome semplici --- */
const VERDI=[[.50,.36,.55],[.40,.30,.50],[.62,.46,.62],[.34,.27,.46]],vicini=[],chiome=[];
const cespo=(x,z,h,y=quota(x,z)-.15,t=VERDI[caso()*4|0],l=1)=>vicini.push([x,y,z,h,l,t]);
/* verde basso dietro il muretto dell'ala: il fico, spoglio come nelle foto di dicembre, è in esterno.js (giro 200) */
const FICO=[.34,.30,.36];[[-20.4,-29.0,1.5,1.05],[-21.9,-27.2,1.7,1.0],[-20.9,-31.2,1.4,1.0]].forEach(([x,z,h,y])=>cespo(x,z,h,y,FICO));const FICHI=vicini.length;
/* pineta dietro il giardino (posti dalle foto dall'alto, giro 165): quattro o cinque ciuffi l'uno; i tronchi sono in giardino.js (giro 167) */
const pino=(x,z,h)=>{const y=quota(x,z);caso();for(let i=0;i<5;i++){const a=i*1.26+caso(),r=i<4?h*.2:0;cespo(x+Math.cos(a)*r,z+Math.sin(a)*r,h*tra(.42,.52),y+h*(i<4?tra(.36,.5):.62),[.36,.30,.46],1.15)}};
GIA.PINI.forEach(a=>pino(...a));
/* macchia fitta a destra della piazzetta e lungo gli Istituti; siepi del giardino della casa; ulivi lungo i muretti bianchi */
for(let i=0;i<26;i++)cespo(tra(-38,-21.5),tra(-47,-28),tra(2.4,4.6));
for(let i=0;i<34;i++)cespo(tra(-66,-45),tra(-48,12),tra(3,5.6));
for(let i=0;i<13;i++)cespo(tra(9.5,27),tra(-15,-4),tra(1.2,2.4));
[[8.5,-26],[9.4,-29],[8,-33],[14,-31]].forEach(([x,z])=>cespo(x,z,tra(1.4,2.2)));
for(let i=0;i<8;i++){cespo(8+i*7,-51.5-i*1.55,tra(2,2.8),undefined,[.62,.50,.95]);if(i<5)cespo(1-i*6,-52-i*7.2,tra(2,2.8),undefined,[.62,.50,.95])}
/* lontano: bosco a ovest e dietro, ulivi in filari, alberi sparsi nella piana */
const TELONE={x0:-6,x1:58,z0:-104,z1:-64},libero=(x,z)=>!(x>-48&&x<44&&z>-62&&z<36)&&!(x>TELONE.x0-5&&x<TELONE.x1+5&&z>TELONE.z0-5&&z<TELONE.z1+5)&&STRADE.every((S,k)=>S.slice(1).every((B,i)=>suSegmento(x,z,S[i],B)>LARGA[k]+2.5));
const chioma=(x,z,h,t)=>{if(libero(x,z))chiome.push([x,-1.2,z,h,1,t])};
for(let i=0;i<190;i++){const a=tra(1.2,3.9),r=45+85*Math.sqrt(caso());chioma(Math.cos(a)*r-6,Math.sin(a)*r,tra(4,8.5),[tra(.05,.085),tra(.085,.12),tra(.035,.05)])}
for(let i=0;i<9;i++)for(let j=0;j<13;j++)chioma(-96+j*7+tra(-.7,.7),128+i*7+j*1.6+tra(-.7,.7),tra(3.4,4.6),[.095,.12,.065]);
for(let i=0;i<120;i++){const a=tra(-2.6,1.2),r=62+210*caso();chioma(Math.cos(a)*r,Math.sin(a)*r-11,tra(3,6.5),[tra(.07,.11),tra(.10,.135),tra(.045,.07)])}
for(let i=0;i<110;i++){const a=tra(0,6.283),r=tra(280,520);chioma(Math.cos(a)*r,Math.sin(a)*r,tra(7,13),[.10,.135,.10])}

/* --- disegno --- */
/* le case non spariscono da vicino: si accorciavano passando nel vicolo; restano aperte solo se stanno in mezzo (da dentro, un cubo non si vede) */
{const m=abbassa(new THREE.MeshStandardNodeMaterial({roughness:.9}),.01),N=T.normalWorld,l=T.mix(p.x,p.z,T.step(T.abs(N.z),T.abs(N.x))),
    fin=T.step(.62,T.fract(l.div(3.7))).mul(T.step(.5,T.fract(p.y.div(3.1)))).mul(T.step(T.abs(N.y),.5)).mul(T.step(280,T.length(q)));
  m.colorNode=T.vec3(1).mul(fin.mul(-.4).add(1)).mul(T.mx_noise_float(p.mul(T.vec3(.5,.25,.5))).mul(.07).add(1))
    /* da vicino l'intonaco ha colature, grana e il piede sporco: tinte piatte sembravano plastica (giro 170) */
    .mul(T.smoothstep(.05,.6,T.mx_noise_float(T.vec3(l.mul(1.9),p.y.mul(.22),3)).add(T.mx_noise_float(p.mul(1.7)).mul(.4))).mul(-.13).add(1)).mul(T.mx_noise_float(p.mul(9)).mul(.045).add(1))
    .mul(T.smoothstep(1.3,0,p.y.sub(T.attribute('piede','vec4').y).sub(.8).add(T.mx_noise_float(p.mul(1.1)).mul(.7))).mul(-.2).add(1));
  /* di notte (giro 118) si accende una finestra ogni quattro o cinque, sempre le stesse: quasi tutte calde, qualcuna fredda. Accesi anche i
     blocchi segnati con lume (finestre della casa bianca) */
  const notte=T.uniform(0),cella=T.floor(l.div(3.7)).add(400).mul(97).add(T.floor(p.y.div(3.1)).add(9)),sorte=T.hash(cella);
  m.emissiveNode=T.mix(T.vec3(1,.62,.26),T.vec3(.75,.85,1),T.step(.84,T.hash(cella.add(7001)))).mul(fin.mul(T.step(sorte,.23)).mul(sorte.mul(5).add(1.2)).add(T.attribute('lume','float').mul(1.5))).mul(notte);
  M.allOra(h=>{notte.value=sera(h)});
  const g=new THREE.BoxGeometry(1,1,1).translate(0,.5,0);piedi(g,BL.map(([x,z,,,,,,y,cima,,C])=>C?[C[0],C[2],C[1],cima]:[x,y,z,cima]));g.setAttribute('lume',new THREE.InstancedBufferAttribute(new Float32Array(BL.map(b=>b[9])),1));
  const im=M.copie(G,g,m,BL.map(([x,z,lx,h,lz,ry,,y])=>[new THREE.Vector3(x,y,z),new THREE.Euler(0,ry,0),new THREE.Vector3(lx,h,lz)])),c=new THREE.Color();
  BL.forEach((b,i)=>im.setColorAt(i,c.set(b[6])));im.frustumCulled=false;fuori(im);
  /* tendone sull'uva di fronte alla piazzetta: teli bianchi a cunette, uno accanto all'altro */
  const {x0,x1,z0,z1}=TELONE,n=16,P=[],F=[],I=[],X=[0,.25,.5,.75,1];for(let j=0;j<=n*4;j++)X.forEach(u=>{const x=x0+(x1-x0)*u,z=z0+(z1-z0)*j/(n*4)-u*13,y=1.75+.75*Math.abs(Math.sin(Math.PI*j/4));P.push(x,y,z);F.push(x,-.9,z,y)});
  for(let j=0;j<n*4;j++)for(let i=0;i<4;i++){const a=j*5+i;I.push(a,a+5,a+1,a+1,a+5,a+6)}
  const t=new THREE.BufferGeometry();t.setAttribute('position',new THREE.Float32BufferAttribute(P,3));t.setAttribute('piede',new THREE.Float32BufferAttribute(F,4));t.setIndex(I);t.computeVertexNormals();
  const mt=abbassa(new THREE.MeshStandardNodeMaterial({color:0xd3d6d4,roughness:.55,side:THREE.DoubleSide}));fuori(M.metti(G,t,mt))}
{/* chiome lontane: una palla da 80 facce ammaccata */
  const g=new THREE.IcosahedronGeometry(.5,1),v=g.attributes.position,w=new THREE.Vector3();
  for(let i=0;i<v.count;i++){w.fromBufferAttribute(v,i);const k=1+.16*Math.sin(w.x*17+w.y*11)*Math.cos(w.z*15-w.y*7);v.setXYZ(i,w.x*k*1.15,w.y*k+.42,w.z*k*1.15);w.set(w.x,w.y+.12,w.z).normalize();g.attributes.normal.setXYZ(i,w.x,w.y,w.z)}
  const m=abbassa(new THREE.MeshStandardNodeMaterial({roughness:1}),28),f=T.mx_noise_float(p.mul(1.1));m.colorNode=T.vec3(1).mul(f.mul(.45).add(1)).mul(T.smoothstep(-1.5,4,p.y).mul(.6).add(.55));
  piedi(g,chiome.map(([x,y,z,h])=>[x,y,z,y+h]));
  const im=M.copie(G,g,m,chiome.map(([x,y,z,h])=>[new THREE.Vector3(x,y,z),new THREE.Euler(0,x*3,0),new THREE.Vector3(h*1.1,h,h*1.1)])),c=new THREE.Color();
  chiome.forEach((b,i)=>im.setColorAt(i,c.setRGB(...b[5])));im.frustumCulled=false;fuori(im)}
/* i due gruppi di cespugli: il fico fa ombra, gli altri no */
[[vicini.slice(0,FICHI),true],[vicini.slice(FICHI),false]].forEach(([L,ombra])=>M.copieModello('cespuglio',G,L.map(([x,y,z,h,l])=>[new THREE.Vector3(x,y,z),new THREE.Euler(0,x*5+z,0),new THREE.Vector3(h*l,h,h*l)]),{
  /* foglie viste da dietro: stessa luce del davanti, o la chioma si macchia di nero */
  materiale:m=>{let d=m.userData.dintorni;if(!d){d=abbassa(m.clone());d.normalNode=T.normalViewGeometry;m.userData.dintorni=d}return d},
  fatto(im){const c=new THREE.Color();L.forEach((b,i)=>im.setColorAt(i,c.setRGB(...b[5])));piedi(im.geometry,L.map(([x,y,z,h])=>[x,y,z,y+h]));im.frustumCulled=false;fuori(im);im.castShadow=ombra}}));
return terreno}
