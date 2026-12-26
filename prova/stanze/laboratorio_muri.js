/* Laboratorio: ciò che sta appeso o appoggiato ai muri (giro 133), dalle foto di Francesco del 23/12/2026 (solo riferimento, non nel progetto).
   Fogli, cartelli e disegni sono tutti in un'immagine sola disegnata qui (canvas): una texture e un disegno per parete. Quello che è della parete del
   patio si dissolve con lei (sulMuro); quello della parete nord va via con quella del Deposito (lati). Nomi e facce di persone non si riportano */
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export default function muri(M,illumina,{OG,chiudi,faroMuro,emergenza,sost:{NERO,FERRO,PINO,NASTRO,CART}}){
  const {S,pezzi,THREE,comune:{std,sulMuro}}=M,PI=Math.PI,Q=(s=>()=>((s=Math.imul(s^s>>>15,0x2c1b3c6d)+0x6d2b79f5|0)>>>0)/4294967296)(133),z=-2.43,SUD=[-1,1.5,-2.45];
  const tela=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};

  /* ---------- fogli e cartelli: [x, y, larghezza, altezza] in punti nell'immagine da 1024 ---------- */
  const K={regole:[0,0,200,270],bagni:[210,0,190,160],bacheca:[410,0,250,380],argilla:[670,0,230,180],gres:[670,190,230,180],cartello:[910,0,114,172],etichetta:[0,280,300,250],qr:[310,390,170,220],
    d0:[0,620,160,226],d1:[170,620,160,226],d2:[340,620,160,226],d3:[510,620,160,226],d4:[680,620,160,226],quadro:[850,620,170,210],frecce:[490,390,170,130],maschera:[670,380,200,200],schizzo:[880,380,140,210],avviso:[210,170,190,100]};
  const MANO='"Marker Felt","Chalkboard SE","Comic Sans MS","Segoe Print",cursive',STAMPA='Arial,Helvetica,sans-serif';
  const atlante=tela(1024,1024,g=>{
    const in_=(k,f)=>{const [x,y,w,h]=K[k];g.save();g.beginPath();g.rect(x-3,y-3,w+6,h+6);g.clip();g.translate(x,y);f(w,h);g.restore()},carta=(w,h,c='#efece4')=>{g.fillStyle=c;g.fillRect(-3,-3,w+6,h+6);g.fillStyle='rgba(120,110,95,.05)';for(let i=0;i<14;i++)g.fillRect(Q()*w,Q()*h,20+Q()*60,10+Q()*50)},
      testo=(t,x,y,px,c,f=MANO,rot=0)=>{g.save();g.translate(x,y);g.rotate(rot);g.fillStyle=c;g.font=`${f===STAMPA?'bold ':''}${px}px ${f}`;g.textAlign='center';g.fillText(t,0,0);g.restore()},
      righe=(x,y,w,n,passo,c,s=2)=>{g.strokeStyle=c;g.lineWidth=s;for(let i=0;i<n;i++){let a=x;while(a<x+w*(.7+Q()*.3)){const l=6+Q()*22;g.beginPath();g.moveTo(a,y+i*passo);for(let b=0;b<l;b+=4)g.lineTo(a+b,y+i*passo+(Q()-.5)*s*2.4);g.stroke();a+=l+6}}};
    g.fillStyle='#d9d5cb';g.fillRect(0,0,1024,1024);
    in_('regole',(w,h)=>{carta(w,h);righe(20,28,150,1,1,'#4a3a3a',4);for(let i=0;i<6;i++){const y=62+i*34;g.fillStyle='#a32a30';g.fillRect(14,y-3,7,3);righe(28,y,150,1,1,i%2?'#a32a30':'#5a4a48',3);righe(28,y+13,110,1,1,'#7a6a66',2)}});
    in_('bagni',(w,h)=>{carta(w,h,'#e6e0d2');testo('BAGNI',w*.52,70,52,'#3a3634',MANO,-.04);g.strokeStyle='#3a3634';g.lineWidth=5;g.beginPath();g.moveTo(150,122);g.lineTo(34,114);g.moveTo(56,98);g.lineTo(34,114);g.lineTo(58,130);g.stroke()});
    in_('bacheca',(w,h)=>{g.fillStyle='#4c4d50';g.fillRect(-3,-3,w+6,h+6);g.fillStyle='#17181b';g.fillRect(12,12,w-24,h-24);g.fillStyle='#e8e5dc';g.fillRect(32,34,56,96);righe(38,46,44,9,9,'#55524c',1.4);g.fillStyle='#ece9e0';g.fillRect(104,104,46,60);
      g.fillStyle='#d9b27a';g.fillRect(138,30,78,104);g.fillStyle='#a8322a';g.beginPath();g.ellipse(177,84,26,34,0,0,7);g.fill();g.fillStyle='#efe3c4';g.beginPath();g.arc(167,76,6,0,7);g.arc(187,76,6,0,7);g.fill();g.fillStyle='#2a1c18';g.fillRect(164,96,26,6);
      testo('BACHECA',w/2,196,17,'#e8e5dc',STAMPA);righe(64,218,122,10,13,'#b9b7b0',1.6);righe(84,352,84,1,1,'#8f8d88',1.4)});
    in_('argilla',(w,h)=>{carta(w,h);testo('ZONA',72,52,38,'#4a4644');testo('ARGILLA BIANCA',w/2,102,26,'#4a4644',MANO,.02);testo('TERRAGLIA',w/2,146,26,'#4a4644',MANO,-.02)});
    in_('gres',(w,h)=>{carta(w,h);testo('ZONA',76,50,38,'#8c3444');testo('GRÈS',w*.52,100,38,'#8c3444');testo('PORCELLANATO',w/2,146,26,'#8c3444',MANO,-.03)});
    in_('cartello',(w,h)=>{g.fillStyle='#f1efe9';g.fillRect(-3,-3,w+6,h+6);g.fillStyle='#c3242b';g.fillRect(6,6,w-12,126);g.fillStyle='#f5f2ec';g.beginPath();g.roundRect(38,44,26,68,8);g.fill();g.fillRect(46,34,10,12);g.strokeStyle='#f5f2ec';g.lineWidth=5;g.beginPath();g.moveTo(51,36);g.lineTo(68,28);g.moveTo(50,38);g.quadraticCurveTo(24,40,28,78);g.stroke();
      g.beginPath();g.moveTo(88,110);g.quadraticCurveTo(70,92,84,72);g.quadraticCurveTo(88,84,92,64);g.quadraticCurveTo(106,92,88,110);g.fill();testo('ESTINTORE',w/2,157,17,'#1b1b1b',STAMPA)});
    in_('etichetta',(w,h)=>{g.fillStyle='#eceae4';g.fillRect(-3,-3,w+6,h+6);g.fillStyle='#25407e';g.fillRect(10,8,w-20,40);testo('ESTINTORE',w/2,38,30,'#f3f1ea',STAMPA);righe(40,62,220,1,1,'#25407e',4);for(let i=0;i<3;i++){g.strokeStyle='#4a5a86';g.lineWidth=2;g.strokeRect(14,78+i*24,20,18);righe(44,88+i*24,190,1,1,'#3a3a40',2.4)}
      ['A','B','C'].forEach((c,i)=>{g.strokeRect(52+i*70,152,40,28);testo(c,72+i*70,176,22,'#25407e',STAMPA)});g.fillStyle='#25407e';g.fillRect(10,188,w-20,26);righe(24,202,250,1,1,'#eceae4',3);righe(30,232,230,1,1,'#55606c',2.4)});
    in_('qr',(w,h)=>{carta(w,h,'#cfcdc7');g.fillStyle='#8f8d89';g.fillRect(52,50,68,86);g.fillStyle='#e4e2dc';g.fillRect(60,58,52,52);g.fillStyle='#3a3a3c';for(let i=0;i<13;i++)for(let j=0;j<13;j++)if(Q()<.5)g.fillRect(60+i*4,58+j*4,4,4);[[60,58],[100,58],[60,98]].forEach(([a,b])=>{g.fillStyle='#e4e2dc';g.fillRect(a,b,12,12);g.strokeStyle='#3a3a3c';g.lineWidth=2;g.strokeRect(a+1,b+1,10,10);g.fillStyle='#3a3a3c';g.fillRect(a+4,b+4,4,4)});righe(66,124,40,1,1,'#e4e2dc',2)});
    in_('frecce',(w,h)=>{carta(w,h,'#e6e1d4');testo('ARGILLA',w*.42,42,26,'#4a4644');righe(20,62,120,1,1,'#4a4644',3);g.strokeStyle='#a32a30';g.lineWidth=6;[[60,82],[112,82]].forEach(([x,y])=>{g.beginPath();g.moveTo(x-8,y);g.lineTo(x,y+34);g.moveTo(x-14,y+22);g.lineTo(x,y+36);g.lineTo(x+10,y+20);g.stroke()})});
    in_('avviso',(w,h)=>{carta(w,h,'#dcd8cd');righe(16,20,150,5,15,'#6a6662',2)});
    /* disegni a china: fragole, fichi d'India, fiori; tratto continuo, puntini e tratteggio */
    const foglia=(x,y,r,a,n=3)=>{g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,0);g.bezierCurveTo(r*.5,-r*.35,r*.95,-r*.25,r*1.1,0);g.bezierCurveTo(r*.95,r*.25,r*.5,r*.35,0,0);g.fillStyle='#efece4';g.fill();g.stroke();g.beginPath();g.moveTo(0,0);g.lineTo(r*.95,0);for(let i=1;i<=n;i++){g.moveTo(r*i/(n+1),0);g.lineTo(r*i/(n+1)+r*.12,-r*.16);g.moveTo(r*i/(n+1),0);g.lineTo(r*i/(n+1)+r*.12,r*.16)}g.stroke();g.restore()},
      fragola=(x,y,r,a)=>{g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,r*1.25);g.bezierCurveTo(-r*1.2,r*.4,-r*1.05,-r*.7,0,-r*.62);g.bezierCurveTo(r*1.05,-r*.7,r*1.2,r*.4,0,r*1.25);g.fillStyle='#efece4';g.fill();g.stroke();for(let i=0;i<22;i++){const t=Q()*6.3,k=Math.sqrt(Q())*.72;g.beginPath();g.ellipse(Math.cos(t)*k*r*.9,Math.sin(t)*k*r*.95+r*.12,1.1,2.1,0,0,7);g.stroke()}g.restore();for(let i=0;i<5;i++)foglia(x+Math.sin(a)*r*.6,y-Math.cos(a)*r*.6,r*.6,a-PI/2+(i-2)*.75,1)},
      pala=(x,y,r,a)=>{g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.ellipse(0,-r,r*.72,r,0,0,7);g.fillStyle='#efece4';g.fill();g.stroke();for(let i=0;i<16;i++){const t=Q()*6.3,k=Math.sqrt(Q())*.8,X=Math.cos(t)*k*r*.7,Y=-r+Math.sin(t)*k*r;g.beginPath();g.moveTo(X-2,Y-3);g.lineTo(X,Y);g.lineTo(X+3,Y-3);g.stroke()}g.restore();return[x+Math.sin(a)*r*1.9,y-Math.cos(a)*r*1.9]},
      fiore=(x,y,r)=>{for(let i=0;i<9;i++)foglia(x,y,r,i*PI*2/9,2);g.beginPath();g.arc(x,y,r*.28,0,7);g.fillStyle='#efece4';g.fill();g.stroke();for(let i=0;i<14;i++){g.beginPath();g.arc(x+(Q()-.5)*r*.4,y+(Q()-.5)*r*.4,.9,0,7);g.stroke()}};
    [0,1,2,3,4].forEach(n=>in_('d'+n,(w,h)=>{carta(w,h,['#efece4','#e9e4d8','#efece4','#ebe7dc','#efece4'][n]);g.strokeStyle='#2c2826';g.lineWidth=1.7;
      if(n===0||n===3){fragola(62,76,27,-.3);fragola(104,118,31,.25);fragola(66,160,24,-.1);foglia(96,60,38,-.7);foglia(48,120,30,2.6)}
      else if(n===1||n===4){const a=pala(80,206,34,0),b=pala(a[0]-6,a[1]+8,27,-.7);pala(a[0]+8,a[1]+8,29,.6);pala(b[0],b[1]+4,18,-.2);fiore(116,62,15)}
      else{fiore(74,76,40);fiore(108,150,30);foglia(60,140,42,1.9);foglia(70,186,34,.4)}
      g.font='9px '+STAMPA;g.fillStyle='#55504c';g.fillText('bozza',10,16)}));
    in_('schizzo',(w,h)=>{carta(w,h,'#ddd8cb');g.strokeStyle='#5a5650';g.lineWidth=1.8;g.beginPath();g.ellipse(70,120,40,22,0,0,7);g.moveTo(30,120);g.bezierCurveTo(34,176,106,176,110,120);g.stroke();g.fillStyle='rgba(214,196,74,.7)';g.beginPath();g.ellipse(70,128,34,17,0,0,7);g.fill();righe(36,34,70,3,13,'#8a857c',1.5)});
    /* tavola a olio e maschera: macchie di colore, niente soggetti riconoscibili */
    in_('quadro',(w,h)=>{g.fillStyle='#5a4a2c';g.fillRect(-3,-3,w+6,h+6);for(let i=0;i<260;i++){const x=Q()*w,y=Q()*h,d=Math.hypot(x-95,y-125);g.fillStyle=d<52?['#c2541e','#d9772c','#a43a18','#e39a4a'][i%4]:['#6d6a34','#8d7f45','#3f3a22','#a98f56','#77402a'][i%5];g.globalAlpha=.55;g.save();g.translate(x,y);g.rotate(Math.atan2(y-125,x-95)+1.4);g.beginPath();g.ellipse(0,0,8+Q()*18,3+Q()*6,0,0,7);g.fill();g.restore()}g.globalAlpha=1;g.strokeStyle='#2e2618';g.lineWidth=4;for(let i=0;i<6;i++){g.beginPath();g.arc(95,125,24+i*13,i*.8,i*.8+1.7);g.stroke()}});
    in_('maschera',(w,h)=>{g.fillStyle='#1c1716';g.fillRect(-3,-3,w+6,h+6);const o=(c,x,y,a,b,r=0)=>{g.fillStyle=c;[1,-1].forEach(k=>{g.beginPath();g.ellipse(100+k*x,y,a,b,k*r,0,7);g.fill()})};g.strokeStyle='#b23a2a';g.lineWidth=12;g.beginPath();g.arc(100,100,88,0,7);g.stroke();o('#c8452c',40,70,30,17,-.3);o('#dcb13c',40,72,18,10,-.3);o('#1c1716',40,72,7,8);o('#3f8c55',58,122,14,22,.4);o('#c8452c',16,138,20,13);o('#dcb13c',0,112,11,24);o('#e8dfc8',18,140,9,5);o('#dcb13c',20,38,16,7,-.5)});
    /* il bordo appena in ombra stacca la carta dal muro chiaro */
    g.strokeStyle='rgba(84,74,62,.5)';g.lineWidth=2;Object.entries(K).forEach(([k,[x,y,w,h]])=>{if(k!=='maschera'&&k!=='cartello')g.strokeRect(x+1,y+1,w-2,h-2)});
  });
  /* un foglio: cella k, centro (cx, cy), largo w; ruota nel piano di r; n = verso (1 = guarda la sala dalla parete sud, −1 dalla nord) */
  const foglio=(L,k,cx,cy,w,{r=0,zz=z,n=1,tondo=false,dy=0,imb=0}={})=>{const [x,y,a,b]=K[k],h=w*b/a,g=tondo?new THREE.CircleGeometry(w/2,30):new THREE.PlaneGeometry(w,h,imb?4:1,1),u=g.attributes.uv,p=g.attributes.position;
      for(let i=0;i<u.count;i++)u.setXY(i,(x+u.getX(i)*a)/1024,1-(y+(1-u.getY(i))*b)/1024);
      if(imb)for(let i=0;i<p.count;i++)p.setZ(i,imb*Math.abs(p.getX(i)/w*2)**2*(p.getY(i)<0?1:.4));
      g.rotateZ(r);if(n<0)g.rotateY(PI);if(dy)g.rotateY(dy);if(imb)g.computeVertexNormals();L.push((g.index?g.toNonIndexed():g).translate(cx,cy,zz));return h};
  const carta=illumina(std({map:atlante,roughness:.82})),posa=L=>{const o=new THREE.Mesh(mergeGeometries(L),carta);o.receiveShadow=true;S.add(o);return o};
  /* nastro nero o di carta ai bordi di un foglio */
  const nastri=(p,x,y,w,h,zz,s=NASTRO,l=.05)=>[[0,h/2,l,.022],[0,-h/2,l,.022],[-w/2,0,.022,l],[w/2,0,.022,l]].forEach(([a,b,c,d])=>p.b(c,d,.0014,s,x+a,y+b-d/2,zz,[0,0,(Q()-.5)*.12])),
    CARTAN={c:0xd3c08c,r:.8,u:.2,p:0};
  /* un rotolo sdraiato con l'asse che esce dal muro: raggio esterno e interno */
  const rotolo=(p,R,ri,l,s,x,y,zz,dentro=CART)=>{p.t([[ri,0],[R-.002,0],[R,.002],[R,l-.002],[R-.002,l],[ri,l]],s,x,y,zz,1,{seg:26,rot:[0,PI/2,0]});p.t([[ri,l],[ri,0]],dentro,x,y,zz,1,{seg:20,rot:[0,PI/2,0]})};
  const col=(c,r=.45,m=0)=>({c,r,m,u:.25,p:.15});

  /* ---------- parete del patio ---------- */
  {const p=pezzi(),L=[],V=[];
    /* P3: telaio di legno scuro nel vano, anta a vetri aperta verso il patio con il maniglione rosso (foto) */
    /* un pezzo a sé: resta finché si vede il muro da una delle due parti, sala o patio (giro 139) */
    const porta=pezzi(),LP=[],BRUNO={c:0x613b20,r:.42,u:.45,p:.2,g:[.35,0,0]},NE=col(0x18181a,.4),x0=-3.875,x1=-2.665,H=2.15,zt=-2.55,s=.075;
    [x0+s/2,x1-s/2].forEach(x=>porta.b(s,H,.07,BRUNO,x,0,zt));porta.b(x1-x0-2*s,s,.07,BRUNO,(x0+x1)/2,H-s,zt);
    porta.con(x1-s-.01,.012,zt-.03,-1.16,p=>{const w=1.02,h=H-s-.02,d=.05;[0,1].forEach(i=>p.b(.085,h,d,BRUNO,-(i?w-.0425:.0425),0,0,0,.006));[[0,.11],[.82,.085],[h-.085,.085]].forEach(([y,a])=>p.b(w-.17,a,d,BRUNO,-w/2,y,0,0,.005));
      /* listello fermavetro, maniglione e snodi neri */
      [[.11,.71],[.905,h-.085-.905]].forEach(([y,a])=>[-.09,-(w-.09)].forEach(X=>p.b(.012,a,d+.008,BRUNO,X,y,0)));p.c(.016,w-.16,{c:0xb02a24,r:.35,u:.2},-w+.08,1.0,.095,{rot:[0,0,-PI/2],seg:14});
      [-.05,-(w-.05)].forEach(X=>{p.b(.05,.17,.05,NE,X,.93,.05,0,.012);p.b(.04,.05,.07,NE,X,.975,.085,0,.012)});[.03,h-.1].forEach(y=>p.b(.06,.09,.05,NE,-(w-.02),y,.012,0,.014))});
    V.push([1.02,.71,.12],[1.02,H-s-.02-.085-.905,.915]);
    /* luci di emergenza, uscita, faretto */
    emergenza(p,-3.3,2.62,-2.42,0,.36);p.b(.25,.12,.045,{c:0xd9d8d0,r:.5},-4.08,2.42,z+.01,0,.008);p.b(.21,.08,.004,{c:0x5a1512,r:.25},-4.08,2.44,z+.035);faroMuro(p,-.86,2.42,-2.4,0);
    /* sopra il tavolo degli attrezzi: cartello, scatola nera della rete con il filo, avviso con il QR, pulsante d'allarme, presa */
    foglio(L,'cartello',-4.55,2.1,.2,{zz:z+.004});p.b(.206,.306,.003,{c:0xe9e7e0,r:.5},-4.55,1.946,z);p.b(.17,.115,.05,NE,-4.27,2.03,z+.01,0,.01);p.b(.05,.09,.045,NE,-4.165,2.045,z+.01,0,.008);
    p.tubo([[-4.27,2.03,z],[-4.262,1.8,z+.004],[-4.272,1.5,z+.002],[-4.26,1.2,z+.004],[-4.275,.9,z+.03]],.003,NE,16);foglio(L,'qr',-4.01,1.83,.2,{r:.015,zz:z+.003});[[-4.01,1.965,.09,.022],[-4.01,1.703,.1,.022],[-4.115,1.85,.02,.09]].forEach(([x,y,a,b])=>p.b(a,b,.0014,CARTAN,x,y-b/2,z+.0045,[0,0,.05]));
    p.b(.092,.092,.045,{c:0xb51f24,r:.35,u:.15},-4.05,1.42,z+.005,[0,-.05,0],.008);p.b(.056,.05,.004,{c:0xe9e7e0,r:.35},-4.05,1.442,z+.03);p.c(.012,.004,NE,-4.05,1.466,z+.032,{rot:[0,PI/2,0],seg:16});p.b(.12,.08,.012,{c:0xe6e4dc,r:.4},-4.13,1.02,z,0,.004);
    /* tra P3 e la bacheca */
    foglio(L,'bagni',-2.545,1.36,.175,{r:-.02,imb:.012});foglio(L,'regole',-2.31,1.5,.215,{r:.02,imb:.006});p.t([[0,0],[.1,.006],[.108,.014],[.104,.02],[0,.016]],{c:0x7a2a22,r:.3,u:.2},-2.2,1.88,z,1,{seg:30,rot:[0,PI/2,0]});foglio(L,'maschera',-2.2,1.88,.196,{zz:z+.0215,tondo:true});
    {const T={c:0x9c4a2a,r:.6,u:.6};p.b(.05,.1,.03,T,-2.5,1.8,z+.005,0,.012);p.b(.085,.028,.022,T,-2.5,1.85,z+.005,0,.008);p.b(.034,.03,.028,T,-2.5,1.9,z+.005,0,.01);p.b(.07,.02,.02,T,-2.5,1.79,z+.005,0,.006);p.c(.009,.006,NE,-2.5,1.865,z+.034,{rot:[0,PI/2,0],seg:10})}
    foglio(L,'frecce',-1.99,.98,.17,{r:-.03,imb:.01});foglio(L,'avviso',-1.68,1.5,.17,{r:.03,imb:.008});
    /* busta di plastica con la pistola del nastro, appesa a un chiodo */
p.b(.17,.4,.004,{c:0xe9e6e2,r:.5,u:.1},-1.68,1.5,z,[0,0,-.03]);p.b(.17,.022,.005,{c:0xb52a6a,r:.5},-1.674,1.508,z+.0003,[0,0,-.03]);p.c(.017,.0012,{c:0xb52a6a,r:.5},-1.655,1.84,z+.004,{rot:[0,PI/2,0],seg:18});p.b(.03,.03,.005,NE,-1.63,1.86,z+.0005,[0,0,-.03]);p.b(.07,.05,.03,{c:0x3a3b3f,r:.6},-1.715,1.855,z+.01,[0,0,.5],.008);p.c(.005,.26,PINO,-1.72,1.76,z+.03,{rot:[0,.05,-2.75],seg:8});
    for(let i=0;i<5;i++)p.b(.022,.03,.0012,{c:0xc12a2c,r:.5},-1.63+i*.028,1.515+i*.012,z+.052-i*.003,[0,0,.42]);{const V=OG.veli();V.sacco(.17,.4,.06,-1.66,1.5,z+.03,7);sulMuro(V.mesh(S),SUD)}
    /* rastrelliera blu dei nastri (laboratorio_oggetti.js, giro 161) */
    OG.nastri(p,-1.33,z,rotolo);
    /* piatto chiaro traforato, cartelli delle zone, disegni */
    p.t([[0,0],[.1,.006],[.11,.014],[.106,.02],[.09,.016],[0,.012]],{c:0xd2c6b2,r:.75,u:.5,p:.1},-.43,1.72,z,1,{seg:30,rot:[0,PI/2,0]});for(let i=0;i<22;i++){const a=i*2.4,r=.018*Math.sqrt(i)+.004;p.c(.0045+(i%3)*.0015,.0012,{c:0x7d6c5a,r:.95},-.43+Math.cos(a)*r,1.72+Math.sin(a)*r,z+.0138+r*.05,{rot:[0,PI/2,0],seg:9})}
    {const h=foglio(L,'argilla',-.02,1.6,.27,{r:.01,imb:.01});nastri(p,-.02,1.6,.27,h,z+.008);const k=foglio(L,'gres',2.17,1.42,.29,{r:-.02,imb:.012});nastri(p,2.17,1.42,.29,k,z+.009)}
    [[1.25,1.92,.02],[1.2,1.55,-.03],[1.5,1.58,.04],[1.47,1.22,-.02],[1.18,1.2,.03]].forEach(([x,y,r],i)=>foglio(L,'d'+i,x,y,.21,{r,imb:.008}));
    /* vetri della porta e i due fogli attaccati */
    const G=[...V.map(([w,h,y])=>new THREE.BoxGeometry(w-.16,h,.006).translate(-w/2,y+h/2,0))].map(g=>g.rotateY(-1.16).translate(x1-s-.01,0,zt-.03));
    const vetro=new THREE.Mesh(mergeGeometries(G),illumina(std({color:0xcfdcda,roughness:.08,transparent:true,opacity:.16,depthWrite:false})));S.add(vetro);
    {const f=(k,u,y,w)=>{const c=Math.cos(1.16),t=Math.sin(1.16),d=.012;foglio(LP,k,x1-s-.01-u*c-t*d,y,w,{zz:zt-.03-u*t+c*d,dy:-1.16})};f('bacheca',.42,1.55,.26);f('regole',.72,1.52,.2)}
    const muro=chiudi(p,S),fogli=posa(L);[muro,fogli].forEach(o=>sulMuro(o,SUD));
    [chiudi(porta,S),posa(LP),vetro].forEach(o=>M.infisso(o,'P3'));S.children.find(o=>o.userData?.id==='Wall_3').userData.vano='P3'}
  /* bacheca: si tocca (stessa scheda di prima) */
  {const p=pezzi(),L=[];p.b(.36,.547,.018,{c:0x4c4d50,r:.5,m:.2,u:.3},-1.985,1.07,z+.002,0,.003);const o=new THREE.Group();S.add(o);o.add(chiudi(p,o,true));foglio(L,'bacheca',-1.985,1.3435,.35,{zz:z+.0125});const c=new THREE.Mesh(L[0],carta.clone());o.add(c);sulMuro(M.selezionabile(o,{k:'bacheca',sz:[.36,.55,.02]}),SUD)}
  /* quadro elettrico: cornice crema, sportello fumé con i portelli dietro e la serratura */
  {const p=pezzi(),x=-5.25,CR={c:0xe2dfd4,r:.42,u:.25,p:.4};p.b(.5,.62,.07,CR,x,1.64,z+.02,0,.014);p.b(.43,.5,.012,{c:0x77797a,r:.3,u:.2},x,1.72,z+.056,0,.004);p.b(.39,.46,.006,{c:0x3c4043,r:.16,u:.15,p:.1},x,1.74,z+.062);[1.79,1.95,2.09].forEach(y=>{p.b(.33,.07,.003,{c:0x8d9092,r:.4},x,y,z+.0655);for(let i=0;i<9;i++)p.b(.012,.028,.004,i%4?NERO:{c:0x2f6fae,r:.4},x-.14+i*.035,y+.02,z+.067)});p.b(.022,.1,.014,NERO,x+.195,1.92,z+.064,0,.004);p.b(.07,.026,.002,{c:0x9a9c9a,r:.4},x+.14,1.667,z+.056);sulMuro(M.selezionabile(chiudi(p,S,true),{k:'quadro',sz:[.5,.62,.1]}),SUD)}
  /* estintore: corpo con la spalla tonda, valvola, leve rosse, tubo nero ad anello con il cono di metallo */
  {const p=pezzi(),x=-4.55,zz=-2.345,RO={c:0xb5201f,r:.28,u:.25,p:.25},y=1.17,L=[];p.t([[0,.006],[.062,0],[.074,.006],[.08,.024],[.08,.4],[.076,.43],[.06,.458],[.032,.472],[.024,.476],[.024,.49],[0,.49]],RO,x,y,zz,1,{seg:34});[.028,.405].forEach(h=>p.t([[.0803,h],[.0812,h+.003],[.0803,h+.006]],RO,x,y,zz,1,{seg:34}));
    p.c(.02,.03,{c:0xcfd0cf,r:.25,m:.8},x,y+.488,zz,{seg:18});p.b(.036,.045,.034,{c:0xb9bab8,r:.3,m:.8},x,y+.512,zz,0,.006);p.b(.13,.01,.022,RO,x+.055,y+.532,zz,[0,0,-.02],.003);p.b(.14,.01,.022,RO,x+.06,y+.563,zz,[0,0,.32],.003);p.c(.008,.02,{c:0xd8c23a,r:.4},x-.004,y+.555,zz+.01,{seg:10});
    p.agg(new THREE.TorusGeometry(.105,.0125,10,40,PI*1.42),NERO,x-.02,y+.61,zz-.012,[0,0,-.25]);p.c(.014,.045,{c:0xbfc0be,r:.25,m:.8},x+.082,y+.585,zz-.012,{seg:14,rot:[0,0,.35],rb:.018});p.b(.03,.05,.03,NERO,x+.08,y+.6,zz-.012,[0,0,.3],.006);p.b(.05,.09,.03,FERRO,x,y+.4,-2.425);
    const e=new THREE.CylinderGeometry(.0808,.0808,.235,26,1,true,-1.15,2.3).toNonIndexed(),u=e.attributes.uv,[a,b,w,h]=K.etichetta;for(let i=0;i<u.count;i++)u.setXY(i,(a+u.getX(i)*w)/1024,1-(b+(1-u.getY(i))*h)/1024);L.push(e.translate(x,y+.215,zz));
    const o=new THREE.Group();S.add(o);chiudi(p,o,true);o.add(new THREE.Mesh(L[0],carta.clone()));sulMuro(M.selezionabile(o,{k:'estintore',sz:[.16,.55,.16]}),SUD)}

  /* ---------- parete verso il Deposito ---------- */
  {const p=pezzi(),L=[],GI={c:0xd9b01e,r:.45,u:.4},zn=2.43,PI2=PI/2;
    /* morsetti a barra (giro 161, foto da vicino): cinque lunghi stretti insieme coi tamponi gialli, due corti coi tamponi rossi. Barra piatta, testa a becco in alto, ganascia che scorre con la leva */
    const becco=new THREE.Shape([[-.016,.012],[.02,.016],[.05,.002],[.088,-.022],[.086,-.036],[.05,-.034],[.02,-.03],[-.016,-.05]].map(a=>new THREE.Vector2(...a))),corpo=new THREE.Shape([[-.022,-.075],[.022,-.08],[.03,-.03],[.06,-.012],[.088,.006],[.087,.02],[.05,.016],[.022,.03],[-.022,.026]].map(a=>new THREE.Vector2(...a))),leva=new THREE.Shape([[.018,-.055],[.032,-.06],[.07,-.11],[.06,-.118],[.026,-.085],[.012,-.09]].map(a=>new THREE.Vector2(...a))),
      piatto=(s,d)=>new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:.003,bevelSize:.003,bevelOffset:-.003,bevelSegments:1}).translate(0,0,-d/2),BARRA={c:0x2a2b2e,r:.4,m:.55,u:.7,p:.4},
      morsetto=(x,y,l,g,ry,T)=>p.con(x,y,2.407,ry,p=>{p.b(.019,l,.007,BARRA,0,-l+.01,0,0,.001);p.agg(piatto(becco,.018),NERO,0,0,0);p.b(.022,.013,.022,T,.075,-.046,0,0,.004);p.b(.012,.012,.02,NERO,0,-l+.012,0,0,.002);
        p.agg(piatto(corpo,.022),NERO,0,-g,0);p.agg(piatto(leva,.012),{...NERO,c:0x2c2d30},0,-g,0);p.b(.022,.013,.022,T,.075,-g+.022,0,0,.004);p.b(.03,.014,.026,T,.0,-g+.03,0,0,.004)});
    [[.30,.78,.44],[.345,.80,.58],[.39,.79,.50],[.435,.82,.62],[.48,.80,.53]].forEach(([x,l,g],i)=>morsetto(-x,1.735+i%2*.006,l,g,PI-.95,GI));[[.60,.40,.30],[.70,.36,.25]].forEach(([x,l,g],i)=>morsetto(-x,1.76+i*.015,l,g,PI-.12,{c:0xd8432c,r:.45,u:.3}));
    /* due piatti traforati */
    [[-.98,1.71],[-2.07,1.74]].forEach(([x,y])=>{p.t([[0,0],[.1,.006],[.105,.012],[.098,.018],[0,.012]],{c:0x5a3a36,r:.45,u:.4},x,y,zn,1,{seg:28,rot:[0,-PI2,0]});for(let k=0;k<17;k++){const a=k*2.4,r=.019*Math.sqrt(k);p.c(.0055,.002,{c:0x1c1211,r:.9},x+Math.cos(a)*r,y+Math.sin(a)*r,zn-.0135-r*.055,{seg:8,rot:[0,-PI2,0]})}});
    /* due seghetti da potatura appesi (giro 161: da lontano sembravano palanchini): lama nera curva coi denti, manico giallo a uncino */
    [[-1.555,.12,1],[-1.60,.2,.86]].forEach(([x,t,k])=>p.con(x,1.60,2.418,PI,p=>{const N=26,c=i=>{const f=i/N,y=-.44*k*f;return[-t*y*.62-.035*Math.sin(f*PI)*-1,y,.0165*(1-f**4)+.0015]},a=[],b=[];for(let i=0;i<=N;i++){const [X,Y,w]=c(i);a.push([X+w,Y]);b.push([X-w,Y]);if(i<N-1){const [x2,y2,w2]=c(i+.7);b.push([x2-w2-.0065,y2])}}
      p.agg(new THREE.ExtrudeGeometry(new THREE.Shape([...a,...b.reverse()].map(q=>new THREE.Vector2(...q))),{depth:.002,bevelEnabled:false}),{c:0x1e1f22,r:.35,m:.4,u:.6,p:.3},0,0,0);
      const M=[[.004,-.05,0],[-.002,.0,0],[.004,.055,0],[.028,.09,0],[.062,.098,0],[.092,.078,0],[.104,.05,0]],q=new THREE.CatmullRomCurve3(M.map(v=>new THREE.Vector3(...v)),false,'centripetal').getSpacedPoints(26).map(v=>v.toArray());p.tubo(q,.0135,{c:0xe0981a,r:.4,u:.35,p:.2},26);p.c(.0135,.004,{c:0xe0981a,r:.4},.104,.05,0,{rot:[0,PI,0],seg:12});[-.03,-.012].forEach(y=>p.c(.004,.03,FERRO,0,y,-.015,{rot:[0,PI/2,0],seg:8}))}));
    /* fari da cantiere, luce d'emergenza, squadra azzurra, filo arrotolato, presa */
    faroMuro(p,-1.39,2.03,2.4,PI);faroMuro(p,.03,2.33,2.4,PI);emergenza(p,3.09,2.74,2.41,PI,.44);{const g=new THREE.ExtrudeGeometry(new THREE.Shape([[0,0],[.2,.26],[0,.3]].map(a=>new THREE.Vector2(...a))),{depth:.004,bevelEnabled:false});p.agg(g,{c:0x3fa9b8,r:.25,u:.15},-.05,1.5,2.42,[PI,0,0])}
    [0,1,2,3].forEach(i=>p.agg(new THREE.TorusGeometry(.085-i*.007,.003,5,30),{c:0xe2e0d8,r:.6},.03+i*.006,1.12-i*.01,2.42-i*.003));p.b(.12,.08,.012,{c:0xe6e4dc,r:.4},-.24,.5,zn,0,.004);
    /* lastre e tavole appoggiate al muro, di qua e di là dal tavolo del gesso */
    [[-2.12,.78,.34,0xb3afa4,.16],[-2.3,.66,.44,0x9a7a50,.2],[-2.52,.6,.36,0x8d8a80,.24],[-2.72,.42,.46,0xa39a86,.3],[-.1,.8,.2,0xb9bba9,.12],[-.3,.52,.24,0xc2c1b2,.2],[-.18,.34,.3,0xb5b2a4,.27]].forEach(([x,h,w,c,t],i)=>p.b(w,h,.014,{c,r:.92,u:.75,g:i===1?[.7,0,0]:[0,0,.25]},x,0,2.44-h*t-i%4*.004,[(Q()-.5)*.1,t,(Q()-.5)*.05]));
    foglio(L,'quadro',-2.64,1.9,.33,{n:-1,zz:zn-.012});p.b(.335,.412,.01,{c:0x6b5534,r:.8},-2.64,1.694,zn-.004);foglio(L,'d1',-2.03,1.56,.15,{n:-1,r:.03,zz:zn});foglio(L,'schizzo',-2.02,1.3,.19,{n:-1,r:-.03,zz:zn});
    const a=chiudi(p,M.comune.zone('11')),b=posa(L);[a,b].forEach(o=>o.userData.lati=['deposito:sud'])}

  /* ---------- pannello di truciolato imbiancato accanto a P1: mani di calce stese in verticale, truciolo che affiora, fascia sporca in basso, manifesto ---------- */
  {const t=tela(512,1024,(g,w,h)=>{g.fillStyle='#cdc4bc';g.fillRect(0,0,w,h);/* scaglie quasi tutte in piedi, a punta, con un filo d'ombra da un lato (foto da vicino, giro 161) */
      for(let i=0;i<1900;i++){const l=14+Q()*Q()*70,a=2+Q()*5.5,c=[[222,212,204],[206,190,178],[236,231,226],[190,168,150],[214,198,190],[228,220,214]][i%6],k=.35+Q()*.4;g.save();g.translate(Q()*w,Q()*h);g.rotate((Q()-.5)*(i%4?.7:2.6));g.fillStyle=`rgba(112,92,78,${k*.55})`;g.beginPath();g.moveTo(1.2,-l/2+1);g.lineTo(a/2+1.4,-l*.3);g.lineTo(a/2+1.2,l*.4);g.lineTo(.8,l/2+1);g.fill();g.fillStyle=`rgba(${c},${k+.2})`;g.beginPath();g.moveTo(0,-l/2);g.lineTo(a/2,-l*.32);g.lineTo(a/2-.6,l*.42);g.lineTo(-a*.2,l/2);g.lineTo(-a/2,l*.2);g.lineTo(-a/2+.5,-l*.4);g.fill();g.restore()}
      for(let i=0;i<420;i++){const x=Q()*w,y=Q()*h,l=60+Q()*220;g.fillStyle=i&1?'rgba(238,233,228,.07)':'rgba(160,144,136,.05)';g.fillRect(x,y,3+Q()*16,l)}
      for(let i=0;i<1500;i++){const k=(Q()+Q()+Q())/3,y=h*(.66+k*.16),x=Q()*w;g.fillStyle=['rgba(94,96,84,.28)','rgba(120,122,106,.26)','rgba(150,144,130,.3)'][i%3];g.save();g.translate(x,y);g.rotate(Q()*3);g.fillRect(-4,-1.5,4+Q()*11,2+Q()*4);g.restore()}
      const X=w*.36,Y=h*.23,W=w*.3,H=h*.185;g.fillStyle='rgba(120,104,98,.4)';g.fillRect(X-2,Y+4,W+8,H+4);g.fillStyle='#b3222b';g.fillRect(X,Y,W,H);g.fillStyle='#f0e6dc';for(let i=0;i<9;i++)g.fillRect(X+W*.14+i*W*.082,Y+H*(.17+Math.abs(i-4)*.006),W*.055,H*.1);g.fillStyle='#d98aa0';g.beginPath();g.ellipse(X+W/2,Y+H*.48,W*.24,H*.16,0,0,7);g.fill();g.fillStyle='#f0e6dc';g.beginPath();g.ellipse(X+W*.5,Y+H*.62,W*.27,H*.09,0,0,7);g.fill();
      g.strokeStyle='#4a1a22';g.lineWidth=2;for(let i=0;i<9;i++){g.beginPath();g.arc(X+W*(.28+i*.055),Y+H*(.52+(i%3)*.06),6+i%3*3,i,i+3.4);g.stroke()}g.fillStyle='#e8a08c';g.fillRect(X+W*.12,Y+H*.84,W*.76,H*.05);g.fillStyle='rgba(236,226,216,.9)';[[0,0,-.6],[1,0,.6],[0,1,.6],[1,1,-.6]].forEach(([a,b,r])=>{g.save();g.translate(X+a*W,Y+b*H);g.rotate(r);g.fillRect(-26,-6,52,12);g.fillStyle='#b3222b';for(let i=0;i<7;i++)g.fillRect(-23+i*6.8,-3.5,4.4,7);g.fillStyle='rgba(236,226,216,.9)';g.restore()})});
    const P=new THREE.Group();P.position.set(-4.02,0,2.45);P.rotation.y=PI-.56;S.add(P);const lato=illumina(std({color:0xb9a890,roughness:.95})),faccia=illumina(std({map:t,roughness:.93}));
    const o=new THREE.Mesh(new THREE.BoxGeometry(1,2.25,.025),[lato,lato,lato,lato,faccia,faccia]);o.position.set(.5,1.125,0);o.castShadow=o.receiveShadow=true;P.add(o)}

  /* ---------- battiscopa di pietra bruna (foto), come nel Deposito: si ferma alle porte ---------- */
  {const p=pezzi(),BATT={c:0x7a6048,r:.5,u:.6,p:.6},b=(x0,z0,x1,z1)=>{const l=Math.hypot(x1-x0,z1-z0);p.b(l,.085,.014,BATT,(x0+x1)/2,0,(z0+z1)/2,[-Math.atan2(z1-z0,x1-x0)])};
    b(-5.94,-2.443,-3.88,-2.443);b(-2.66,-2.443,4.33,-2.443);b(-5.94,2.443,-4.02,2.443);b(-3.02,2.443,2.475,2.443);b(3.725,2.443,5.94,2.443);b(-5.944,-2.44,-5.944,-1.36);b(-5.944,-.22,-5.944,2.44);b(4.329,-2.44,5.944,2.44);chiudi(p,S)}
}
