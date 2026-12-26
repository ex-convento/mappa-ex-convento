/* Mappa di luce del Deposito (giro 136): corridoio, pedane, muri, volta, parapetto e scala. Come nel Laboratorio (carte_luce.js, tools/luce_sala.js).
   Misure di prova/stanze/deposito.js: se cambiano là, vanno cambiate qui e la luce va ricalcolata */
const {piano,impacca}=await import('./carte_luce.js'+new URL(import.meta.url).search);
export const LATO=[1024,704],FILE='dep_luce.webp';
const Z0=2.9,Z1=7.78,ZM=5.34,RV=2.6,CV=2.17,PED=.58,X0=-6,XS=-4.95,TAGLIO=6.78,ZF=8.95,EST=z=>5.23+.3295*(z+.275),k=Math.hypot(1,.3295),vy=z=>CV+Math.sqrt(Math.max(0,RV*RV-(z-ZM)**2)),soff=z=>4.34+(z-TAGLIO)*.17;
const P=(p,c)=>({...c,passo:p}),muro=(x0,z0,x1,z1,y0,y1,n,p=.025)=>{const l=Math.hypot(x1-x0,z1-z0);return P(p,{o:[x0,y0,z0],u:[(x1-x0)/l,0,(z1-z0)/l],w:l,v:[0,1,0],h:y1-y0,n})},E=[-1/k,0,.3295/k];
const NB=6.68,EB=5.55,SB=4.15,n=12,a=(2.62-PED)/n,z0=5.12,p=(8.45-z0)/(n-1);
export const CARTE=impacca([
  P(.02,piano(-4.78,5.6,.001,2.5,6.72)),
  P(.02,piano(-4.76,7.95,PED,5.02,7.8)),P(.02,piano(3.76,7.06,PED,2.87,5.03)),P(.02,piano(-3.09,2.52,PED,2.88,SB+.01)),P(.02,piano(X0,-4.09,PED,2.88,5.51)),
  P(.02,piano(-4.72,-4.40,.39,4.12,5.02)),P(.02,piano(-4.41,-4.09,.195,4.12,5.02)),
  /* i muri partono dal pavimento, sotto le pedane: la carta comincia dove si vedono, e 'sotto' (parte di carta) li fa combaciare lo stesso */
  muro(-6.0,Z0,6.35,Z0,0,3.12,[0,0,1]),{...muro(XS,Z1,7.95,Z1,PED,3.12,[0,0,-1]),sotto:.3},{...muro(X0,Z0,X0,ZF,PED,4.8,[1,0,0]),sotto:.3},{...muro(EST(Z0),Z0,EST(Z1),Z1,PED,4.8,E),sotto:.3},
  P(.04,{volta:[CV,RV,ZM],o:[-6.02,0,0],w:14,h:2.46}),
  muro(-4.1,NB,EB,NB,0,PED,[0,0,-1]),muro(EB,SB,EB,NB,0,PED,[-1,0,0]),muro(3.77,SB,EB,SB,0,PED,[0,0,1]),muro(3.77,2.88,3.77,SB,0,PED,[-1,0,0]),muro(-3.08,SB,2.51,SB,0,PED,[0,0,1]),
  muro(2.51,2.88,2.51,SB,0,PED,[1,0,0]),muro(-3.08,2.88,-3.08,SB,0,PED,[-1,0,0]),muro(-4.1,2.88,-4.1,4.12,0,PED,[1,0,0]),muro(-4.1,5.02,-4.1,NB,0,PED,[1,0,0]),
  {...muro(-4.75,5.5,-4.75,7.79,PED,3.4,[1,0,0]),sotto:.3},{...muro(XS,5.5,XS,7.79,PED,3.4,[-1,0,0]),sotto:.3},{...muro(XS,TAGLIO,XS,ZF,3.0,4.75,[-1,0,0]),sotto:.6},muro(X0,ZF+.0,XS,ZF,2.3,4.75,[0,0,-1]),
  ...Array.from({length:n},(_,i)=>P(.025,{...piano(X0,XS,PED+a*(i+1),z0+p*i-.03,i===n-1?ZF:z0+p*(i+1)),margine:.12})),...Array.from({length:n},(_,i)=>({...muro(X0,z0+p*i,XS,z0+p*i,PED+a*i,PED+a*(i+1)-.03,[0,0,-1]),margine:.2}))],LATO);
/* la finestrella verso il vicolo */
export const APERTURE=[{o:[EST(4.62)-.005,3.42,4.62],u:[1.1*.3295,0,1.1],v:[0,1.16,0]}];
export const dentro=([x,y,z],m=0)=>y>m&&x>X0+m&&(z>Z0+m&&z<Z1-m&&x<EST(z)-m&&y<vy(z)-m||x<XS-m&&z>TAGLIO&&z<ZF-m&&y<soff(z)-m);
export const CALCOLO={file:'deposito',nome:'dep',volume:{o:[-5.9,.1,3.0],p:.1,n:[139,47,49]},griglia:{o:[-5.9,.1,3.0],n:[70,24,25]},accanto:[[.03,.029,.027],[.012,.011,.009]],livelli:[.16,.09]};
