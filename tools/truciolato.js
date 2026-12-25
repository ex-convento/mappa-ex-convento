/* Disegna il truciolato (OSB) del bancone dello Studio e lo salva in prova/texture/studio_truciolato.webp (giro 157).
   Scaglie inventate dal codice, nessuna foto; la tela si ripete senza giunte.   NODE_PATH=$(npm root -g) node tools/truciolato.js */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{const b=await chromium.launch(),p=await b.newPage();const dati=await p.evaluate(()=>{
  const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');let s=9;const Q=()=>((s=(s*16807)%2147483647)/2147483647),C=['#d3ab74','#cca36b','#d8b37e','#c49a60','#bf945b','#d0a872','#ceaa77','#b88d56'],S=['#9c7547','#8c6a45','#a08a68','#7c5c3a'];
  g.fillStyle='#c1965d';g.fillRect(0,0,1024,1024);
  for(let i=0;i<4200;i++){const x=Q()*1024,y=Q()*1024,scura=Q()<.2,l=(scura?16:28)+Q()*Q()*(scura?80:135),w=(scura?2.5:5)+Q()*(scura?8:17),a=(Q()-.5)*(Q()<.7?1.5:3.1),k=scura?S[Q()*4|0]:C[Q()*8|0],al=.5+Q()*.45,n=2+w/3|0;
    /* contorno sfrangiato, fibre lungo la scaglia; le scaglie sul bordo della tela continuano dall'altra parte */
    const su=Array.from({length:5},()=>Q()),fi=Array.from({length:n},()=>[(Q()-.5)*w*.9,Q(),Q(),Q()]);
    for(const ox of [0,x<100?1024:x>924?-1024:0])for(const oy of [0,y<100?1024:y>924?-1024:0]){g.setTransform(Math.cos(a),Math.sin(a),-Math.sin(a),Math.cos(a),x+ox,y+oy);g.beginPath();
      g.moveTo(-l/2+su[0]*8,-w*.3);g.lineTo(-l*.3,-w/2);g.lineTo(l*.32,-w*.42-su[1]*w*.1);g.lineTo(l/2,-w*.2);g.lineTo(l/2-su[2]*10,w*.12);g.lineTo(l*.42,w*.36);g.lineTo(-l*.1,w/2);g.lineTo(-l*.4,w*.4);g.lineTo(-l/2,w*.1+su[3]*w*.2);g.closePath();
      g.globalAlpha=al;g.fillStyle=k;g.fill();g.globalAlpha=.3*al;g.lineWidth=1;g.strokeStyle='#5f3d1c';g.stroke();
      fi.forEach(([q,t,u,z])=>{g.globalAlpha=.10+.16*z;g.fillStyle=t<.55?'#6b431c':'#fbe6be';g.fillRect(-l*.44+l*.4*u,q,l*(.25+.35*t),.9)})}}
  g.globalAlpha=1;g.setTransform(1,0,0,1,0,0);
  return c.toDataURL('image/webp',.78)});
await b.close();const f=path.join(__dirname,'../prova/texture/studio_truciolato.webp');fs.writeFileSync(f,Buffer.from(dati.split(',')[1],'base64'));console.log(f,fs.statSync(f).size)})();
