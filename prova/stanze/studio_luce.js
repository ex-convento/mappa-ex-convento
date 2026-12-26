/* Misure e mappa di luce dello Studio (giro 143). Come le altre sale (carte_luce.js, tools/luce_sala.js). Coordinate dello scan: vedi studio.js.
   La volta non ha una carta (è a padiglione): prende la luce dal volume, come gli oggetti */
const {piano,impacca}=await import('./carte_luce.js'+new URL(import.meta.url).search);
export const LATO=[768,448],FILE='studio_luce.webp';
export const XW=-2.29,XE=2.61,ZN=-1.80,ZS=2.27,IMP=3.6,ZL=.2;
/* profilo della volta, uguale sui quattro lati: quota a d metri dal muro (letto dalla mesh ogni 10–20 cm) */
const Q=[[0,3.6],[.1,3.78],[.2,4.0],[.35,4.24],[.6,4.5],[.8,4.67],[1,4.80],[1.2,4.9],[1.4,4.98],[1.6,5.03],[1.8,5.065],[2.04,5.08]];
const pend=Q.map((q,i)=>i===0?2:i===Q.length-1?0:(Q[i+1][1]-Q[i-1][1])/(Q[i+1][0]-Q[i-1][0]));
export function quota(d){d=Math.max(0,Math.min(2.04,d));let i=0;while(i<Q.length-2&&d>Q[i+1][0])i++;const [a,p]=Q[i],[b,q]=Q[i+1],l=b-a,t=(d-a)/l,t2=t*t,t3=t2*t;return p*(2*t3-3*t2+1)+pend[i]*l*(t3-2*t2+t)+q*(3*t2-2*t3)+pend[i+1]*l*(t3-t2)}
/* lunetta della finestra: arco parabolico con la cima a 5,07 m; entra nella volta fino a dove la incontra */
export const luna=z=>5.07-.73*(z-ZL)**2;
export function distL(z){const h=luna(z);if(h<=IMP)return 0;let a=0,b=2.04;for(let i=0;i<30;i++){const m=(a+b)/2;quota(m)<h?a=m:b=m}return a}
const muro=(o,u,w,h,n,passo=.025)=>({o,u,w,v:[0,1,0],h,n,passo});
export const CARTE=impacca([
  {...piano(-3.2,3.1,.002,-2.64,2.65),passo:.02},
  muro([XW,0,ZN],[1,0,0],XE-XW,IMP,[0,0,1]),muro([-1.66,0,ZN-.83],[1,0,0],3.4,3.0,[0,0,1]),
  muro([XW,0,ZS],[1,0,0],XE-XW,IMP,[0,0,-1]),muro([-.66,0,ZS+.37],[1,0,0],1.28,2.75,[0,0,-1]),
  muro([XE,0,ZN],[0,0,1],ZS-ZN,IMP,[-1,0,0]),muro([XW,0,ZN],[0,0,1],ZS-ZN,5.08,[1,0,0])],LATO);
/* la P4 verso il Laboratorio e la finestrella della lunetta */
export const APERTURE=[{o:[-3.18,0,-.40],u:[0,0,1.3],v:[0,2.3,0]},{o:[XW-.15,3.6,-.22],u:[0,0,.92],v:[0,.93,0]}];
const arco=(a,c,r,y,imp,b)=>Math.abs(a-c)<r&&y<imp+b*Math.sqrt(1-((a-c)/r)**2);
export const dentro=([x,y,z],m=0)=>{if(y<=m)return false;
  if(x>XW+m&&x<XE-m&&z>ZN+m&&z<ZS-m)return y<Math.max(Math.min(quota(z-ZN),quota(ZS-z),quota(XE-x),quota(x-XW)),x-XW<distL(z)?luna(z):0)-m;
  if(z<=ZN+m)return z>ZN-.83+m&&arco(x,.04,1.69-m,y+m,1.45,1.52);if(z>=ZS-m)return z<ZS+.37-m&&arco(x,-.02,.63-m,y+m,2.05,.68);
  return x<=XW+m&&(x>-2.54?arco(z,.22,1.26-m,y+m,2.2,.52):x>-3.18+m&&z>-.385+m&&z<.86-m&&y<2.31-m)||x>=XE-m&&x<3.1&&z>-.37+m&&z<.87-m&&y<2.2-m};
export const CALCOLO={file:'studio',nome:'studio',volume:{o:[-3.1,.1,-2.6],p:.1,n:[62,51,53]},griglia:{o:[-3.1,.1,-2.6],n:[32,26,27]},accanto:[[.35,.34,.32],[.02,.018,.015]],livelli:[.13,.17]};
