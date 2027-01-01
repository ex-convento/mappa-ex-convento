/* La nicchia del Chiostro e il rialzo di pietra sotto (rifatti da capo al giro 212, Francesco: «è una parte importante»).
   Misure lette raddrizzando sul muro la foto 7 dello scan (presa a due metri, di fronte) e in pianta le foto 2, 20, 26 e 28; il piedistallo e il vaso dalle foto 10–15, prese a mezzo metro.
   Le foto sono servite solo come riferimento: qui forme e colori sono disegnati. Coordinate della stanza, il muro della chiesa è il piano z = CH */
import {toCreasedNormals,mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
/* il vano: centro, mezza larghezza, piano, imposta del catino, alzata del catino, faccia della cornice (sporgenza dal muro), profondità */
export const VANO={c:1.30,rx:.375,y0:1.432,im:2.785,ri:.335,fuori:.046,pr:.345};
/* il foro nel muro: un dito più largo del vano, lo copre la cornice. Nella forma di sagoma(): x0, x1, cima, alzata */
export const FORO=[VANO.c-VANO.rx-.022,VANO.c+VANO.rx+.022,VANO.im+VANO.ri+.022,VANO.ri+.02];

export default function(M,{CH,SACRO,rum}){
const {THREE,S,TSL:T,metti,uvMetri,pezzi}=M,{vec3,float,mix,smoothstep}=T,N=T.mx_noise_float,L=M.posStanza,
  {c,rx,y0,im,ri,fuori,pr}=VANO,F=CH+fuori,ss=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const geo=(p,ix,piega=.7)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);return toCreasedNormals(uvMetri(g),piega)};
const maglia=(righe,w,ix=[],base=0)=>{for(let i=0;i<righe-1;i++)for(let j=0;j<w-1;j++){const a=base+i*w+j,b=a+w;ix.push(a,b,a+1,a+1,b,b+1)}return ix};

/* ---------- la tinta: intonaco liscio dipinto a pennello di rosso bruno, a mani sovrapposte ----------
   Scuro e quasi cioccolato dentro, ocra dove la mano è più sottile (a destra in alto), slavato di rosa a sinistra e in basso, con due caduci chiari a sinistra nel vano.
   spigoli: il piedistallo ha gli spigoli sbeccati, bianchi di gesso */
const tinta=spigoli=>{const m=new THREE.MeshStandardNodeMaterial({side:THREE.DoubleSide}),x=L.x,y=L.y,z=L.z,
    n=N(L.mul(2.7)).toVar(),n2=N(L.mul(9)).toVar(),f=N(L.mul(64)).toVar(),
    sto=N(L.mul(3.4).add(5)).mul(.16).toVar(),u=x.add(z).add(sto),v=y.add(sto.mul(1.3)),n3=N(L.mul(24)).toVar(),
    oriz=N(vec3(u.mul(11).add(v.mul(5)),v.mul(38).sub(u.mul(9)),3)).mul(smoothstep(-.1,.35,N(L.mul(4.1).add(40)))).toVar(),vert=N(vec3(u.mul(36),v.mul(6).add(u.mul(7)),8)).toVar(),pen=n2.mul(.50).add(n3.mul(.46)).add(oriz.mul(.20)).add(vert.mul(.16)).add(f.mul(.24)).toVar(),
    dentro=smoothstep(F-.012,F-.055,z).toVar(),fondo=smoothstep(F-.05,F-.33,z),
    ocra=smoothstep(.08,.72,N(L.mul(1.9).add(17)).mul(.9).add(pen.mul(.55)).add(smoothstep(1.34,1.64,x).mul(.42)).add(smoothstep(2.0,2.6,y).mul(.10))),
    base=mix(mix(vec3(.192,.080,.047),vec3(.300,.131,.074),smoothstep(-.45,.45,n.mul(.7).add(pen.mul(.9)))),vec3(.395,.195,.080),ocra.mul(.58)).toVar(),
    /* il rosa: la faccia sinistra della cornice sotto l'imposta, il piede, e l'ala sinistra del vano */
    sx=smoothstep(c-rx+.03,c-rx-.03,x).mul(smoothstep(im+.10,im+.02,y.add(n2.mul(.05)))),piede=smoothstep(1.62,1.30,y.add(n.mul(.18))).mul(dentro.oneMinus()),ala=smoothstep(1.12,.95,x).mul(dentro),
    velo=T.clamp(sx.mul(.66).add(piede.mul(.34)).add(ala.mul(.22)).mul(pen.mul(.7).add(n.mul(.35)).add(.92)),0,1),
    /* i due caduci nel vano e le scrostature piccole */
    macchia=T.max(smoothstep(.12,.0,T.length(T.vec2(x.sub(.995),y.sub(1.98).mul(.36)))),smoothstep(.055,.0,T.length(T.vec2(x.sub(1.04),y.sub(2.27).mul(.45))))).mul(dentro),
    caduto=smoothstep(.34,.66,macchia.mul(1.05).add(n2.mul(.42)).add(n3.mul(.30)).add(vert.mul(.22)).add(f.mul(.10))),
    graffi=smoothstep(.62,.74,N(L.mul(23)).mul(.62).add(f.mul(.42)).add(n.mul(.26))),
    /* il buio che si raccoglie nel fondo, nel catino, sotto il labbro e dietro il piedistallo */
    catino=smoothstep(im-.008,im+.03,y).mul(dentro),filo=smoothstep(im-.085,im-.012,y).mul(smoothstep(im-.002,im-.011,y)).mul(smoothstep(F-.02,F-.07,z)),angolo=smoothstep(y0+.46,y0,y).mul(fondo);
  let col=mix(base,vec3(.455,.285,.222),velo);col=mix(col,vec3(.60,.48,.405),caduto.mul(.75));col=mix(col,vec3(.50,.36,.29),graffi.mul(.5));
  let ril=pen.mul(.0011).add(f.mul(.0005)).sub(caduto.mul(.0016)).sub(graffi.mul(.0010)).add(n2.mul(.0011));
  if(spigoli){const q=T.abs(T.normalLocal),dado=smoothstep(1.532,1.542,y).mul(smoothstep(1.706,1.698,y)),sp=smoothstep(.992,.90,T.max(q.x,T.max(q.y,q.z))).mul(mix(float(1),float(.34),dado)),piano=smoothstep(.9,.99,T.normalLocal.y),
      sb=smoothstep(.34,.52,sp.mul(.50).add(N(L.mul(37)).mul(.55)).add(N(L.mul(13)).mul(.35)).add(piano.mul(.10))),polvere=smoothstep(1.56,1.535,y).mul(piano).add(smoothstep(.05,.0,T.fract(y.sub(1.53).div(.3)).mul(.3)).mul(.3));
    col=mix(vec3(.225,.090,.054),vec3(.345,.155,.083),smoothstep(-.5,.6,n2.add(n3.mul(.6)).add(vert.mul(.10))));col=mix(col,vec3(.62,.46,.39),sb.mul(.80));col=mix(col,vec3(.30,.235,.20),polvere.mul(.35));ril=f.mul(.0007).add(n2.mul(.0012)).sub(sb.mul(.0012))}
  const buio=spigoli?fondo.mul(.25):T.clamp(fondo.mul(.10).add(catino.mul(.20)).add(filo.mul(.50)).add(angolo.mul(.28)),0,.86);
  m.colorNode=T.vec4(col.mul(f.mul(.09).add(N(L.mul(170)).mul(.07)).add(1)).mul(buio.oneMinus()),1);m.roughnessNode=T.clamp(float(.50).add(caduto.mul(.35)).add(velo.mul(.14)).add(n2.mul(.10)),.3,1);m.normalNode=T.bumpMap(ril);m.userData.riflette=[.29,.13,.075];return m};
const ROSSO=tinta(false),ROSSOP=tinta(true);

/* ---------- il vano: mezzo cilindro, il labbro che sporge all'imposta con la sua riga d'ombra, il quarto di sfera ---------- */
{const W=56,p=[],ix=[],riga=(y,a,b,k)=>{for(let j=0;j<=W;j++){const t=Math.PI*j/W,s=Math.sin(t),d=rum(j*.21,y*5,2)*.0035*s*k;p.push(c-(a+d)*Math.cos(t),y,F-.006-(b+d)*s)}};let n=0;
  for(let i=0;i<=26;i++,n++)riga(y0-.02+(im-.010-y0+.02)*i/26,rx,pr,1);
  [[im-.012,rx-.003,pr-.010],[im-.012,rx-.008,pr-.024],[im-.007,rx-.011,pr-.031],[im,rx-.012,pr-.032]].forEach(q=>{riga(...q,1);n++});
  for(let i=1;i<=20;i++,n++){const t=i/20*Math.PI/2,k=Math.cos(t);riga(im+(ri)*Math.sin(t),(rx-.012)*k,(pr-.032)*k,k)}
  SACRO.push(metti(S,geo(p,maglia(n,W+1,ix),.9),ROSSO))}
/* piano del vano: appena in discesa, con l'intonaco che gira contro il fondo */
{const W=40,p=[];for(let i=0;i<=10;i++)for(let j=0;j<=W;j++){const t=Math.PI*j/W,x=c-rx*Math.cos(t),k=i/10,z0=F-.004,z1=F-.006-pr*Math.sin(t);p.push(x,y0+.004*k+rum(x*9,k*4,1)*.002+.016*ss(.86,1,k)*Math.sin(t),z0+(z1-z0)*k)}
  SACRO.push(metti(S,geo(p,maglia(11,W+1)),ROSSO))}

/* ---------- la cornice: una fascia sola, piatta, fatta a mano; in alto l'arco è un po' più stretto dei piedritti e lascia due spallette ---------- */
{const dentro=[],via=[],passo=(a,b,A,B,n)=>{for(let i=0;i<n;i++){const k=i/n;dentro.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]);via.push([A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k])}};
  const sx=c-rx,dx=c+rx,b0=[.741,1.256],b1=[1.858,1.253],s0=[.756,2.902],s1=[1.867,2.898],a0=[.797,2.926],a1=[1.829,2.922],C=(a0[0]+a1[0])/2,R=(a1[0]-a0[0])/2;
  passo([sx,y0],[sx,im-.03],b0,s0,64);passo([sx,im-.03],[sx,im],s0,a0,3);
  for(let i=0;i<72;i++){const t=Math.PI*i/72;dentro.push([c-(rx-(.011*ss(0,.05,t)*ss(0,.05,Math.PI-t)))*Math.cos(t),im+ri*Math.sin(t)]);via.push([C-R*Math.cos(t),2.924+.376*Math.sin(t)])}
  passo([dx,im],[dx,im-.03],a1,s1,3);passo([dx,im-.03],[dx,y0],s1,b1,64);passo([dx,y0],[sx,y0],b1,b0,40);dentro.push(dentro[0]);via.push(via[0]);
  /* profilo dalla luce verso fuori: [frazione della larghezza, quota sotto la faccia] */
  const P=[[0,-.040],[0,-.016],[.012,-.0085],[.035,-.0035],[.075,-.0008],[.16,0],[.30,0],[.45,0],[.60,0],[.75,0],[.90,0],[.965,-.0015],[.99,-.005],[1,-.011],[1,-.030],[1,-fuori-.008]],p=[];
  dentro.forEach((a,i)=>{const b=via[i],k0=i===dentro.length-1?0:i;P.forEach(([v,d],j)=>{const x=a[0]+(b[0]-a[0])*v,y=a[1]+(b[1]-a[1])*v,orlo=j>10?rum(x*13,y*13,5)*.0024+rum(x*60,y*60,8)*.0016:j<4?rum(x*23,y*23,9)*.0022:0,
      piede=.024*(1-ss(1.28,1.66,y));p.push(x+orlo*(Math.abs(x-c)>.3?1:.2),y+orlo*(y>2.9||y<1.3?1:.1),d<-fuori?CH-.008:F+d*(1+piede/fuori)+(j>1&&j<15?piede+rum(x*7,y*4.5,k0?3:3)*.0035+rum(x*21,y*13,4)*.0012:0))})});
  SACRO.push(metti(S,geo(p,maglia(dentro.length,P.length),.75),ROSSO))}

/* ---------- il piedistallo: zoccolo a due gradini, dado svasato con sei scanalature davanti e tre ai lati, lastra con il dietro tondo come il vano ---------- */
const sasso=(x0,x1,ya,yb,z0,z1,r,passo,amp,seme,fn)=>{const w=x1-x0,h=yb-ya,d=z1-z0,n=q=>Math.max(3,Math.round(q/passo)),g=new THREE.BoxGeometry(w,h,d,n(w),n(h),n(d)),q=g.attributes.position,mm=(v,a)=>Math.max(-a,Math.min(a,v));
    for(let i=0;i<q.count;i++){const X=q.getX(i),Y=q.getY(i),Z=q.getZ(i),a=mm(X,w/2-r),b=mm(Y,h/2-r),e=mm(Z,d/2-r),u=X-a,v=Y-b,t=Z-e,l=Math.hypot(u,v,t)||1,wx=X+(x0+x1)/2,wy=Y+(ya+yb)/2,wz=Z+(z0+z1)/2,sp=(u?1:0)+(v?1:0)+(t?1:0)>1?1:0,
        k=r+(rum(wx*7+seme,wy*7,wz*7)*.6+rum(wx*24,wy*24+seme,wz*24)*.4)*amp-sp*Math.max(0,rum(wx*15+seme,wy*15,wz*15)-.15)*amp*2.2;
      let P=[a+u/l*k+(x0+x1)/2,b+v/l*k+(ya+yb)/2,e+t/l*k+(z0+z1)/2];if(fn)P=fn(...P);q.setXYZ(i,...P)}
    g.computeVertexNormals();return g};
const unisci=g=>{/* le facce di BoxGeometry hanno spigoli separati: la stessa posizione prende la stessa normale */const p=g.attributes.position,n=g.attributes.normal,m=new Map(),k=i=>Math.round(p.getX(i)*4e3)+','+Math.round(p.getY(i)*4e3)+','+Math.round(p.getZ(i)*4e3);
  for(let i=0;i<p.count;i++){const e=k(i),v=m.get(e)||m.set(e,[0,0,0]).get(e);v[0]+=n.getX(i);v[1]+=n.getY(i);v[2]+=n.getZ(i)}for(let i=0;i<p.count;i++){const v=m.get(k(i)),l=Math.hypot(...v)||1;n.setXYZ(i,v[0]/l,v[1]/l,v[2]/l)}return g};
{const x=1.306,zf=F-.030,G=[];
  G.push(unisci(sasso(x-.242,x+.240,y0-.004,1.483,zf-.225,zf,.0060,.010,.0026,3)));
  G.push(unisci(sasso(x-.229,x+.227,1.478,1.531,zf-.215,zf-.010,.0065,.010,.0026,11,(a,b,d)=>{const k=1-.05*ss(1.49,1.53,b);return[x+(a-x)*k,b,d-.006*ss(1.49,1.53,b)]})));
  /* lastra: pianta con il dietro che segue il vano */
  {const s=new THREE.Shape(),hw=.2075,z0=zf-.008,n=26,orlo=(a,b)=>rum(a*31,b*31,6)*.0022;for(let i=0;i<=n;i++){const X=-hw+2*hw*i/n;s[i?'lineTo':'moveTo'](x+X,-(z0+orlo(X,1)))}for(let i=0;i<=n;i++){const X=hw-2*hw*i/n,X1=x+X-c;s.lineTo(x+X,-(F-.006-pr*Math.sqrt(Math.max(0,1-(X1/rx)**2))+.012))}
    const g=new THREE.ExtrudeGeometry(s,{depth:.041,bevelEnabled:true,bevelThickness:.007,bevelSize:.006,bevelOffset:-.006,bevelSegments:3}).rotateX(-Math.PI/2).translate(0,1.706,0);const e=toCreasedNormals(g,.9);e.deleteAttribute('uv');G.push(e)}
  /* dado: il giro della pianta (fianco, fronte, fianco) alzato a righe; ogni scanalatura ha la testa tonda */
  {const hw=.1835,prof=.182,z1=zf-.030,la=prof,lf=hw*2,tot=la*2+lf,n=300,righe=34,p=[],ya=1.529,yb=1.702;
    const gola=(a,l,num,bordo,y,seme)=>{const t=(a-bordo)/(l-2*bordo)*num;if(t<0||t>num)return 0;const i=Math.floor(t),u=Math.abs(t-i-.5)*2,cima=yb-.012-.014*u*u+rum(i*3+seme,1,1)*.004,sotto=ya+.016+.008*u*u;
      return(1-ss(.50,.86+rum(i*5+seme,y*40,2)*.10,u))*ss(cima,cima-.014,y)*ss(sotto,sotto+.014,y)*(.021+rum(i*7+seme,y*30,3)*.004)};
    for(let r=0;r<=righe;r++){const k=r/righe,y=ya+(yb-ya)*k,sv=.020*(1-k)**2.6-.004*Math.sin(Math.PI*k);
      for(let i=0;i<=n;i++){const s=i/n*tot;let X,Z,nx=0,nz=0,g;if(s<la){X=-hw;Z=z1-prof+s;nx=-1;g=gola(la-s,la,3,.040,y,20)}else if(s<la+lf){X=-hw+s-la;Z=z1;nz=1;g=gola(s-la,lf,6,.038,y,4)}else{X=hw;Z=z1-(s-la-lf);nx=1;g=gola(s-la-lf,la,3,.040,y,31)}
        const sp=Math.min(Math.abs(s-la),Math.abs(s-la-lf)),tondo=.007*(1-Math.min(1,sp/.009))**2,w=rum(X*40,y*40,Z*40)*.0012;
        p.push(x+(X+Math.sign(X)*sv*Math.min(1,Math.abs(X)/hw))+nx*(w-g)-Math.sign(X)*tondo*(sp<.009?1:0),y,Z+sv*((Z-(z1-prof))/prof)+nz*(w-g)-tondo*(sp<.009?1:0))}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const ix=maglia(righe+1,n+1);for(let i=0;i<ix.length;i+=3)[ix[i+1],ix[i+2]]=[ix[i+2],ix[i+1]];g.setIndex(ix);g.computeVertexNormals();G.push(g)}
  const g=mergeGeometries(G.map(g=>{const e=g.index?g.toNonIndexed():g;Object.keys(e.attributes).forEach(k=>{if(k!=='position'&&k!=='normal')e.deleteAttribute(k)});return e}));SACRO.push(metti(S,uvMetri(g),ROSSOP))}

/* ---------- il vaso: corpo a pera bianco con il drago rosa dipinto, e gli anelli di porcellana ---------- */
{const x=1.308,y=1.7535,z=F-.145,prof=[[0,0],[.040,0],[.0445,.0015],[.049,.006],[.060,.018],[.0695,.036],[.0745,.056],[.0752,.076],[.0718,.098],[.0645,.122],[.0555,.146],[.0470,.170],[.0405,.194],[.0368,.216],[.0355,.232],[.0358,.2405],[.0348,.2435],[.0325,.2430],[.0315,.236],[.0318,.20],[0,.17]];
  /* il drago: disegnato qui a mano libera, un nastro a esse con le squame, la cresta e le fiamme */
  const tela=document.createElement('canvas');tela.width=tela.height=512;const q=tela.getContext('2d');q.fillStyle='#ece4da';q.fillRect(0,0,512,512);q.lineCap=q.lineJoin='round';q.setTransform(.66,0,0,1.02,256-280*.66,272-300*1.02);
  const via=new THREE.CatmullRomCurve3([[420,392],[384,424],[338,408],[326,366],[352,328],[384,286],[376,232],[330,204],[280,214],[250,254],[232,306]].map(([a,b])=>new THREE.Vector3(a,512-b,0)),false,'catmullrom',.5),giri=230,
    largo=k=>31*(.22+.78*Math.min(1,k*2.1))*(1-.30*Math.max(0,(k-.72)/.28)),P2=k=>{const a=via.getPoint(k),t=via.getTangent(k);return[a.x,512-a.y,t.x,-t.y]};
  /* cresta a fiammelle, corpo, pancia chiara, squame */
  q.fillStyle='#dc7a80';for(let i=8;i<giri-30;i+=5){const [X,Y,a,b]=P2(i/giri),l=largo(i/giri);q.beginPath();q.moveTo(X+b*l*.8-a*7,Y-a*l*.8-b*7);q.quadraticCurveTo(X+b*l*1.15-a*3,Y-a*l*1.15-b*3,X+b*l*1.36-a*9,Y-a*l*1.36-b*9);q.quadraticCurveTo(X+b*l*1.1+a*4,Y-a*l*1.1+b*4,X+b*l*.8+a*6,Y-a*l*.8+b*6);q.fill()}
  [[1,'#c77780'],[.93,'#ecbdb9']].forEach(([m,col])=>{q.fillStyle=col;for(let i=0;i<=giri;i++){const [X,Y]=P2(i/giri);q.beginPath();q.arc(X,Y,largo(i/giri)*m,0,7);q.fill()}});
  q.fillStyle='#f6e4dc';for(let i=0;i<=giri;i++){const [X,Y,a,b]=P2(i/giri),l=largo(i/giri);q.beginPath();q.arc(X-b*l*.52,Y+a*l*.52,l*.36,0,7);q.fill()}
  q.lineWidth=1.3;q.strokeStyle='#c9757e';for(let i=3;i<giri-3;i+=3){const [X,Y,a,b]=P2(i/giri),l=largo(i/giri),an=Math.atan2(b,a);for(let j=0;j<3;j++){const o=(-.78+j*.42+(i%2?.2:0))*l;q.beginPath();q.arc(X-b*o,Y+a*o,l*.27,an-1.5,an+1.5);q.stroke()}if(i%6===3){q.beginPath();q.moveTo(X-b*l*.2,Y+a*l*.2);q.lineTo(X-b*l*.86,Y+a*l*.86);q.stroke()}}
  /* testa di fronte: criniera e corna rosse, muso largo con le narici, occhi, baffi */
  q.strokeStyle='#d5404a';[[196,300,150,270,162,214],[210,286,186,240,206,186],[238,282,240,236,224,206],[256,300,300,270,296,226],[186,324,138,312,120,270],[266,326,306,322,322,288],[184,348,146,356,128,338],[262,352,292,372,300,400]].forEach(([a,b,d,e,f,g],i)=>{q.lineWidth=i%3?3.5:5.5;q.beginPath();q.moveTo(a,b);q.quadraticCurveTo(d,e,f,g);q.stroke()});
  q.fillStyle='#eab2af';q.strokeStyle='#b85c67';q.lineWidth=2.6;q.beginPath();q.moveTo(224,284);q.bezierCurveTo(262,282,274,312,262,338);q.bezierCurveTo(276,352,270,388,246,392);q.bezierCurveTo(236,404,212,404,202,392);q.bezierCurveTo(178,388,172,352,186,338);q.bezierCurveTo(174,312,186,282,224,284);q.fill();q.stroke();
  [[206,326],[242,326]].forEach(([a,b])=>{q.fillStyle='#fdf6ef';q.beginPath();q.ellipse(a,b,9.5,7,0,0,7);q.fill();q.stroke();q.fillStyle='#4b2a30';q.beginPath();q.arc(a+(a<224?2:-2),b+1,3.6,0,7);q.fill();q.beginPath();q.moveTo(a-12,b-9);q.quadraticCurveTo(a,b-17,a+12,b-9);q.stroke()});
  /* canna del naso, narici a virgola, bocca con i denti */
  q.beginPath();q.moveTo(214,334);q.quadraticCurveTo(218,352,206,364);q.moveTo(234,334);q.quadraticCurveTo(230,352,242,364);q.moveTo(206,364);q.quadraticCurveTo(224,356,242,364);q.stroke();q.fillStyle='#8f3644';q.beginPath();q.moveTo(192,374);q.quadraticCurveTo(224,366,256,374);q.quadraticCurveTo(224,402,192,374);q.fill();q.fillStyle='#fdf6ef';[200,212,224,236,248].forEach(a=>{q.beginPath();q.moveTo(a-5,373);q.lineTo(a+5,373);q.lineTo(a,383);q.fill()});
  q.strokeStyle='#d5404a';q.lineWidth=2.4;[[200,364,160,384,150,424],[248,364,280,392,276,436]].forEach(([a,b,d,e,f,g])=>{q.beginPath();q.moveTo(a,b);q.quadraticCurveTo(d,e,f,g);q.stroke()});
  const tx=new THREE.CanvasTexture(tela);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=4;
  const v=new THREE.MeshStandardNodeMaterial({map:tx,roughness:.17});v.userData.riflette=[.78,.72,.67];
  const g=new THREE.LatheGeometry(prof.map(([a,b])=>new THREE.Vector2(a*(1+.13*Math.sin(Math.PI*Math.min(1,b/.19))),b)),56);{const uv=g.attributes.uv,po=g.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,.5+(uv.getX(i)-.5)*1,po.getY(i)/.243*.80+.10)}
  SACRO.push(metti(S,g.rotateY(Math.PI).translate(x,y,z),v));
  /* anelli: [centro x, centro y, raggio x, raggio y, da, a, spessore all'inizio, alla fine], angoli in radianti dal lato destro. Letti sulla foto 7 */
  const B={c:0xe9e4dc,r:.18,u:.18,p:.08},A=pezzi(),giro=(cx,cy,a,b,t0,t1,r0,r1=r0)=>{const n=Math.max(12,Math.round(Math.abs(t1-t0)*9)),chiuso=t1-t0>6.2,cv=new THREE.CatmullRomCurve3(Array.from({length:chiuso?n:n+1},(_,i)=>{const t=t0+(t1-t0)*i/n;return new THREE.Vector3(x+cx+a*Math.cos(t),cy+b*Math.sin(t),z+Math.sin(t*2+cx*40)*.0012)}),chiuso),s=n*2,w=9,g=new THREE.TubeGeometry(cv,s,1,w,chiuso),po=g.attributes.position;
    for(let i=0;i<=s;i++){const o=cv.getPointAt(chiuso?(i%s)/s:i/s),r=r0+(r1-r0)*i/s;for(let j=0;j<=w;j++){const k=i*(w+1)+j;po.setXYZ(k,o.x+(po.getX(k)-o.x)*r,o.y+(po.getY(k)-o.y)*r,o.z+(po.getZ(k)-o.z)*r)}}A.agg(g,B,0,0,0);
    if(!chiuso)[[0,r0],[1,r1]].forEach(([k,r])=>{const o=cv.getPointAt(k);A.agg(new THREE.SphereGeometry(r*1.01,10,8),B,o.x,o.y,o.z)})};
  const TAU=Math.PI*2;giro(-.002,2.1755,.0535,.0545,0,TAU,.0060);A.agg(new THREE.SphereGeometry(.0150,18,14).scale(1,1,.8),B,x,2.1440,z);
  giro(.001,2.055,.0790,.0770,-.72,Math.PI+.72,.0064);
  [1,-1].forEach(s=>{const m=(a,b)=>s>0?[a,b]:[Math.PI-b,Math.PI-a];
    giro(s*.0905,1.9745,.0500,.0475,0,TAU,.0062);
    {const [a,b]=m(-1.05,.95);giro(s*.0930,2.0530,.0265,.0345,a,b,s>0?.0066:.0046,s>0?.0046:.0066)}
    {const [a,b]=m(-.30,Math.PI-.15);giro(s*.0985,1.8985,.0285,.0265,a,b,s>0?.0046:.0062,s>0?.0062:.0046)}
    {const [a,b]=m(-1.35,1.45);giro(s*.0720,1.8480,.0270,.0300,a,b,.0062)}});
  SACRO.push(A.mesh())}
}

/* ---------- il rialzo: otto blocchi di pietra murati sui tre lati, con il muschio, e dentro il piano di calce consumato ----------
   È alto un palmo (21–24 cm: il terreno del cortile sale verso la chiesa, e prima lo avevo contato come altezza sua) */
export function rialzo(M,{CH,rum}){
const {THREE,S,TSL:T,metti,uvMetri}=M,{vec3,float,mix,smoothstep}=T,N=T.mx_noise_float,L=M.posStanza,X0=.06,X1=2.43,Z1=-4.205;
const alto=(x,z)=>.204+.018*x+.010*(Z1-z);
/* un blocco: spigoli consumati e tondi, facce mosse; fuga = mezzo giunto */
const blocco=(x0,x1,z0,z1,seme,tipo,fuga=.006)=>{const ya=-.03,yb=.0,h=.25,w=x1-x0-fuga*2,d=z1-z0-fuga*2,n=(q,s)=>Math.max(4,Math.round(q/s)),g=new THREE.BoxGeometry(w,h,d,n(w,.016),n(h,.02),n(d,.016)),q=g.attributes.position,r=.030,mm=(v,a)=>Math.max(-a,Math.min(a,v)),cx=(x0+x1)/2,cz=(z0+z1)/2,dy=rum(seme,3,1)*.004,ix=rum(seme,9,2)*.010,iz=rum(seme,5,7)*.014;
  for(let i=0;i<q.count;i++){const X=q.getX(i),Y=q.getY(i),Z=q.getZ(i),a=mm(X,w/2-r),b=mm(Y,h/2-r),e=mm(Z,d/2-r),u=X-a,v=Y-b,t=Z-e,l=Math.hypot(u,v,t)||1,wx=X+cx,wz=Z+cz,sp=(Math.abs(u)>1e-4)+(Math.abs(v)>1e-4)+(Math.abs(t)>1e-4)>1?1:0,
      k=r+rum(wx*5+seme,Y*6,wz*5)*.0050+rum(wx*16,Y*16+seme,wz*16)*.0046+rum(wx*48,Y*48,wz*48+seme)*.0015-sp*Math.max(0,rum(wx*9+seme,Y*9,wz*9))*.018,
      px=a+u/l*k+cx,pz=e+t/l*k+cz,py=b+v/l*k+h/2;q.setXYZ(i,px,py-h+alto(px,pz)+dy+(px-cx)*ix+(pz-cz)*iz,pz)}
  g.computeVertexNormals();return segna(cuci(g),tipo)};
const cuci=g=>{const p=g.attributes.position,n=g.attributes.normal,m=new Map(),k=i=>Math.round(p.getX(i)*2e3)+','+Math.round(p.getY(i)*2e3)+','+Math.round(p.getZ(i)*2e3);for(let i=0;i<p.count;i++){const e=k(i),v=m.get(e)||m.set(e,[0,0,0]).get(e);v[0]+=n.getX(i);v[1]+=n.getY(i);v[2]+=n.getZ(i)}
  for(let i=0;i<p.count;i++){const v=m.get(k(i)),l=Math.hypot(...v)||1;n.setXYZ(i,v[0]/l,v[1]/l,v[2]/l)}return g};
/* tipo: 0 pietra col muschio, 1 blocco d'angolo nudo, 2 malta, 3 piano di calce */
const segna=(g,tipo)=>{g.setAttribute('tipo',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(tipo),1));return g};
const G=[blocco(X0,.305,CH-.02,-4.835,1,0),blocco(X0,.315,-4.835,Z1,2,1),blocco(.315,.885,-4.480,Z1+.004,3,0),blocco(.885,1.470,-4.485,Z1-.004,4,0),blocco(1.470,1.785,-4.478,Z1+.003,5,0),blocco(1.785,X1,-4.480,Z1,6,0),blocco(2.205,X1+.006,-4.845,-4.480,7,0),blocco(2.205,X1-.004,CH-.02,-4.845,8,0)];
/* la malta nei giunti: un corpo unico due centimetri più dentro */
{const g=new THREE.BoxGeometry(X1-X0-.034,.23,Z1-CH-.017,40,2,18),q=g.attributes.position;g.translate((X0+X1)/2,0,(CH+Z1-.017)/2);for(let i=0;i<q.count;i++){const a=q.getX(i),b=q.getY(i),d=q.getZ(i);q.setXYZ(i,a,b>0?alto(a,d)-.019+rum(a*14,1,d*14)*.004:-.03,d)}g.computeVertexNormals();G.push(segna(g,2))}
/* il piano: lastra di calce con l'orlo strappato, mezzo dito sopra i cordoli */
{const nx=110,nz=54,x0=.272,x1=2.236,z0=CH-.01,z1=-4.446,p=[],ix=[];for(let i=0;i<=nz+2;i++)for(let j=0;j<=nx+2;j++){const gi=Math.min(nz,Math.max(0,i-1)),gj=Math.min(nx,Math.max(0,j-1)),giu=i===0||j===0||i===nz+2||j===nx+2,u=gj/nx,v=gi/nz,o=.006+.010;let x=x0+(x1-x0)*u,z=z0+(z1-z0)*v;
      const bx=u===0||u===1,bz=v===1;if(bx)x+=rum(z*9,u*5,3)*.012+rum(z*38,u*5,1)*.005;if(bz)z+=rum(x*7,1,5)*.014+rum(x*34,2,2)*.006;
      const orlo=Math.min(Math.min(u,1-u)*(x1-x0),(1-v)*(z1-z0));p.push(x,alto(x,z)+.0030+rum(x*3.1,1,z*3.1)*.0035+rum(x*13,4,z*13)*.0014-.003*(1-Math.min(1,orlo/.03))-(giu?.022:0),z)}
  const w=nx+3;for(let i=0;i<nz+2;i++)for(let j=0;j<w-1;j++){const a=i*w+j,b=a+w;ix.push(a,b,a+1,a+1,b,b+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();G.push(segna(g,3))}
const g=mergeGeometries(G.map(g=>{g.deleteAttribute('uv');const e=g.index?g.toNonIndexed():g;return e}));

const m=new THREE.MeshStandardNodeMaterial({roughness:.96}),tp=T.attribute('tipo','float'),nudo0=T.step(.5,tp).mul(T.step(tp,1.5)),malta=T.step(1.5,tp).mul(T.step(tp,2.5)),calce=T.step(2.5,tp),
  n=N(L.mul(2.3)).toVar(),n2=N(L.mul(8.5)).toVar(),n3=N(L.mul(27)).toVar(),f=N(L.mul(76)).toVar(),ff=N(L.mul(190)).toVar(),su=smoothstep(.35,.85,T.normalWorld.y).toVar(),nudo=nudo0.mul(su.oneMinus()).toVar(),
  /* pietra: calcare grigio dorato, sporco a grana fine, buchi */
  buchi=smoothstep(.34,.60,n3.mul(.75).add(f.mul(.55)).sub(n.mul(.12))),licheni=smoothstep(.02,.42,n2.mul(.5).add(n3.mul(.7)).add(f.mul(.45))),
  pietra=mix(mix(vec3(.195,.180,.140),vec3(.315,.295,.240),smoothstep(-.4,.5,n2.add(f.mul(.35)))),vec3(.115,.105,.080),licheni.mul(.55)).mul(ff.mul(.16).add(1)).mul(buchi.mul(.5).oneMinus()),
  nuda=mix(mix(vec3(.37,.28,.19),vec3(.46,.38,.29),smoothstep(-.3,.5,n2.add(f.mul(.3)))),vec3(.20,.15,.095),buchi.mul(.55)).mul(ff.mul(.12).add(1)),
  /* muschio: macchie a grana fine (mai grandi chiazze): sopra a ciuffi, sulla faccia verso il cortile quasi dappertutto e più scuro */
  trama=n2.mul(.50).add(n3.mul(.62)).add(f.mul(.72)).add(ff.mul(.55)),folto=mix(float(.34),float(.06),su).add(n.mul(.45)).sub(nudo.mul(mix(float(.62),float(.05),su))),
  mus=smoothstep(-.10,.42,trama.add(folto)).mul(mix(float(.95),float(.86),su)).toVar(),
  verde=mix(mix(vec3(.022,.028,.007),vec3(.066,.080,.018),smoothstep(-.5,.7,f.add(ff.mul(.6)).add(n3.mul(.4)))),mix(vec3(.034,.048,.010),vec3(.084,.112,.024),smoothstep(-.4,.7,f.add(n3.mul(.6)))),su),
  cordolo=mix(mix(pietra,nuda,nudo),verde,mus),
  /* piano di calce: bianco sporco puntinato di grigio, strisce grigie verso il muro, due macchie dove affiora la terra, orlo giallastro */
  strisce=smoothstep(-.1,.55,N(vec3(L.x.mul(2.1),1,L.z.mul(13))).add(n2.mul(.35))).mul(smoothstep(-4.75,-5.25,L.z)),pepe=smoothstep(.16,.42,f.mul(.8).add(ff.mul(.55)).add(n2.mul(.30)).add(n.mul(.18))),
  terra=T.max(smoothstep(.115,.04,T.length(T.vec2(L.x.sub(.865),L.z.add(5.05).mul(.9)))),smoothstep(.150,.03,T.length(T.vec2(L.x.sub(1.285).add(L.z.add(5.02).mul(-.7)),L.z.add(5.02).mul(1.15))))),
  nuda2=smoothstep(.36,.60,terra.add(n2.mul(.42)).add(n3.mul(.55)).add(f.mul(.25))),orlo=smoothstep(.10,.0,T.min(T.min(L.x.sub(.272),float(2.236).sub(L.x)),float(-4.446).sub(L.z)).add(n2.mul(.035)).add(n3.mul(.02))),
  piano=mix(mix(mix(mix(vec3(.43,.42,.395),vec3(.335,.33,.31),smoothstep(-.3,.5,n.add(n2.mul(.4)))),vec3(.215,.21,.20),pepe.mul(.55)),vec3(.235,.235,.225),strisce.mul(.66)),vec3(.315,.265,.175),T.max(nuda2.mul(.72),orlo.mul(.50))).mul(ff.mul(.05).add(1)),
  colmalta=mix(vec3(.47,.38,.285),vec3(.33,.28,.20),smoothstep(-.2,.5,n2.add(f.mul(.4))));
m.colorNode=T.vec4(mix(mix(cordolo,mix(colmalta,verde,smoothstep(.12,.34,trama.add(n.mul(.4))).mul(.6)),malta),piano,calce),1);
m.normalNode=T.bumpMap(mix(mus.mul(f.mul(.45).add(ff.mul(.30)).add(1)).mul(.0055).add(n3.mul(.0030)).add(f.mul(.0012)).sub(buchi.mul(.0050)),pepe.mul(-.0009).add(f.mul(.0005)).sub(nuda2.mul(.0022)),calce));
m.userData.riflette=[.30,.29,.22];metti(S,uvMetri(g),m)}
