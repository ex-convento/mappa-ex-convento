/* Mappa di luce del Laboratorio (giro 134): pavimento, muri, volta e piani dei tavoli hanno la luce calcolata punto per punto (circa 2 cm), a colori.
   Qui c'è solo dove sta ogni superficie nell'immagine; come funzionano le carte è in carte_luce.js, il calcolo in tools/luce_sala.js */
const {piano}=await import('./carte_luce.js'+new URL(import.meta.url).search);
export const LATO=[1024,512],FILE='lab_luce.webp';
const k=Math.hypot(1,.3286);
export const CARTE=[
  piano(-5.96,6.0,.001,-2.46,2.46,[1,1,598,246]),
  {o:[-5.96,0,-2.449],u:[1,0,0],w:10.32,v:[0,1,0],h:3.33,n:[0,0,1],r:[603,1,413,133]},
  {o:[-5.96,0,2.449],u:[1,0,0],w:11.94,v:[0,1,0],h:3.2,n:[0,0,-1],r:[1,251,477,128]},
  {o:[-5.95,0,-2.46],u:[0,0,1],w:4.92,v:[0,1,0],h:4.79,n:[1,0,0],r:[603,138,197,191]},
  {o:[5.145-.3286*2.46,0,-2.46],u:[.3286/k,0,1/k],w:4.92*k,v:[0,1,0],h:4.79,n:[-1/k,0,.3286/k],r:[804,138,207,191]},
  {volta:[2,2.77],o:[-5.96,0,0],w:12,h:2.19,r:[481,333,298,150]},
  piano(.397,1.583,.898,-.5,.566,[1,383,79,71]),piano(2.107,3.293,.898,-.635,.431,[83,383,79,71]),piano(-2.951,-1.865,.92,-.596,.406,[165,383,72,67]),
  piano(-1.211,-.174,.901,-.629,.417,[240,383,69,70]),piano(.257,1.341,.929,1.38,2.449,[312,383,72,71]),piano(1.99,2.99,.85,-2.42,-1.42,[387,383,67,67]),
  piano(-1.848,-.617,.915,1.246,2.449,[783,333,82,80]),piano(-1.741,-.56,.947,-2.449,-1.716,[868,333,79,49]),piano(-.56,.603,.947,-2.449,-1.716,[868,385,78,49])];
/* finestre e porta da cui entra il giorno: il calcolo ci manda apposta una parte dei raggi */
export const APERTURE=[{o:[-3.80,.0,-2.5],u:[1.06,0,0],v:[0,2.07,0]},{o:[5.145-.3286*.79-.005,3.08,-.79],u:[1.05*.3286,0,1.05],v:[0,1.53,0]},{o:[-5.70,2.72,-1.235],u:[0,0,.89],v:[0,.88,0]}];
/* dentro la sala? (per il calcolo: ciò che sta nei muri o fuori non vale) */
export const dentro=([x,y,z],m=0)=>Math.abs(z)<2.449-m&&x>-5.95+m&&x<5.145+.3286*z-m&&y>m&&y<2+Math.sqrt(2.77*2.77-Math.min(z*z,7))-m;
/* per il calcolo: volume degli oggetti (origine, passo, punti), griglia dei rimbalzi, luce della sala accanto vista dalle porte (giorno, sera), livelli di mezzo dell'immagine */
export const CALCOLO={file:'laboratorio',nome:'lab',volume:{o:[-5.9,.1,-2.4],p:.1,n:[119,47,49]},griglia:{o:[-5.9,.1,-2.4],n:[60,24,25]},accanto:[[.085,.072,.056],[.085,.072,.056]],livelli:[.52,.2]};
