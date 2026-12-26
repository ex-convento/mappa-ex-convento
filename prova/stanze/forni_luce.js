/* Mappa di luce della zona forni (giro 137): pavimento, muri e volta. Come le altre sale (carte_luce.js, tools/luce_sala.js).
   Coordinate della stanza (scan): x dall'arco (−3,5) al portone (3,5), z dai forni (−2,1) ai pezzi (2,1). Misure di prova/stanze/forni.js */
const {piano,impacca}=await import('./carte_luce.js'+new URL(import.meta.url).search);
export const LATO=[1024,384],FILE='forni_luce.webp';
const IMP=3.0,HK=5.2,W=2.1,CA=((HK-IMP)**2-W*W)/(2*W),RA=W+CA,F0=Math.asin(CA/RA),vy=z=>IMP+Math.sqrt(Math.max(0,RA*RA-(Math.abs(z)+CA)**2));
const muro=(o,u,w,h,n)=>({o,u,w,v:[0,1,0],h,n,foto:true,passo:.025});
export const CARTE=impacca([
  {...piano(-4.06,3.5,.002,-2.1,2.1),passo:.02},   /* fino alla fascia che sfuma nel pavimento del patio */
  muro([-3.5,0,-2.098],[1,0,0],7,3.02,[0,0,1]),muro([-3.5,0,2.098],[1,0,0],7,3.02,[0,0,-1]),
  muro([-3.443,0,-2.1],[0,0,1],4.2,HK,[1,0,0]),muro([3.498,0,-2.1],[0,0,1],4.2,HK,[-1,0,0]),
  /* volta appena acuta: due archi, ognuno con il suo centro oltre il mezzo; angoli dalla chiave all'imposta */
  {volta:[IMP,RA,-CA],da:F0,o:[-3.5,0,0],w:7,h:Math.PI/2-F0,passo:.04},{volta:[IMP,RA,CA],da:-Math.PI/2,o:[-3.5,0,0],w:7,h:Math.PI/2-F0,passo:.04}],LATO);
/* arco verso il patio, porticina e finestrella del portone */
export const APERTURE=[{o:[-3.45,.0,-1.18],u:[0,0,2.4],v:[0,3.58,0]},{o:[3.50,.01,-.62],u:[0,0,.56],v:[0,2.0,0]},{o:[3.50,2.65,-1.10],u:[0,0,.39],v:[0,.35,0]}];
const passaggio=(x,y,z,m)=>x<=-3.43&&x>-4.08&&Math.abs(z-.02)<1.2-m&&y<2.4+Math.sqrt(Math.max(0,1.2*1.2-(z-.02)**2))-m;
export const dentro=([x,y,z],m=0)=>y>m*.5&&(Math.abs(z)<2.098-m&&x>-3.443+m&&x<3.498-m&&y<vy(z)-m||passaggio(x,y,z,m));
/* applique: tubo di 40 cm. Verso il basso la luce diretta la calcola il materiale (FARETTI in forni.js); verso l'alto (volta) sta tutta nel calcolo:
   [x, y, z, direzione, forza] */
const SU=[[-1.77,-1],[1.53,-1],[1.82,1],[-1.53,1]].map(([x,s])=>{const d=[0,2.3,-s*.47],l=Math.hypot(...d);return[x,2.76,s*1.95,...d.map(v=>v/l),.9]});
export const CALCOLO={file:'forni',nome:'forni',volume:{o:[-3.95,.1,-2.05],p:.1,n:[75,50,42]},griglia:{o:[-3.9,.1,-2.0],n:[37,26,21]},accanto:[[0,0,0],[0,0,0]],livelli:[.52,.16],solo:SU,lungo:[.2,0,0]};
