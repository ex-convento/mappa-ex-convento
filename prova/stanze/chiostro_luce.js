/* Misure e mappa di luce del Chiostro (giro 206). Come le altre sale (carte_luce.js, tools/luce_sala.js). Coordinate dello scan: vedi stanze/chiostro.js.
   I muri veri sono storti di pochi centimetri; qui sono raddrizzati, come nelle altre stanze. La luce si calcola per tutto insieme: cortile, portico, vestibolo e facciate alte */
const {piano,impacca}=await import('./carte_luce.js'+new URL(import.meta.url).search);
export const LATO=[1024,1024],FILE='chiostro_luce.webp';
/* cortile: facce dei tre muri ad archi e della chiesa; *I: la faccia dalla parte del portico; *M: il muro in fondo al portico */
export const OE=-3.45,OI=-4,OM=-5.6,EE=6.62,EI=7.2,EM=8.8,SE=.75,SI=1.5,SM=3.1,CH=-5.42,CO=-8.6,CS=-4,IMP=2.05,VOL=.68,TERR=3.98;
/* facciate alte sopra il portico: ponente, sud-ovest, levante, sud; in cima. Levante e sud (giro 209): triangolate su cinque foto dello scan e ricontrollate confrontando le foto a varie profondità;
   stanno 2,2 e 4,3 m dietro il cornicione, e davanti c'è il terrazzo a L. In cima arrivano ai tetti degli Istituti e del corpo dietro la chiesa (misure dal drone) */
export const AO=-3.62,ASX=-.58,AE=8.85,AS=5.08,HC=9.63,HO=13.1,HE=13.6;
/* vestibolo della porta antincendio e scala */
export const VE={x0:1.05,x1:2.75,z0:3.35,z1:5.52,imp:2.93,h:.66},SC={x0:2.95,x1:7.9,z0:3.45,z1:4.80,tetto:3.9};
/* archi: [da, a, cima, freccia, davanzale] lungo il muro */
export const ARCHI={
  sud:[[-3.14,-2.22,2.0,.46,.40],[-1.9,-.82,1.96,.54,.40],[-.5,.6,1.97,.55,.40],[1.12,2.88,2.72,.86,.18],[3.32,4.38,1.98,.53,.40],[4.80,6.40,2.72,.78,.18]],
  ovest:[[-5.42,-3.76,2.74,.8,.15],[-3.15,-2.12,1.98,.51,.40],[-1.87,-.79,2.01,.54,.40],[-.46,.58,2.04,.52,.40]],
  est:[[-5.36,-3.82,2.73,.76,.18],[-3.32,-2.21,2.24,.55,.42],[-1.94,-.76,2.27,.56,.42],[-.54,.66,2.25,.56,.42]]};
export const PORT1=[1.14,2.72,2.41,.36],PORT2=[3.46,4.78,2.87,.60];
/* quota dell'arco in un punto a del muro (sotto: -9) */
export const arco=([p,q,cima,f],a,m=0)=>{const r=(q-p)/2-m,t=1-((a-(p+q)/2)/r)**2;return t>0?cima-m-f+f*Math.sqrt(t):-9};
const botte=t=>IMP+VOL*Math.sqrt(Math.max(0,1-(2*Math.max(0,Math.min(1,t))-1)**2)),
  /* il più alto dei due, con lo spigolo appena arrotondato */
  piu=(a,b,k=.05)=>{const h=Math.max(0,Math.min(1,.5+.5*(a-b)/k));return b+(a-b)*h+k*h*(1-h)};
/* quota della volta del portico: botte ribassata sui tre lati, con i cappucci degli archi alti; verso la chiesa incrocia il corridoio */
export function quota(x,z){const P=1.6;
  if(x<OM)return botte((z-CH)/(CS-CH));
  if(z>=SI){const u=Math.min(SM-z,x-OM,EM-x)/P;let h=botte(u);[3,5].forEach(i=>{h=piu(h,arco(ARCHI.sud[i],x,.008)>0&&u>.5?arco(ARCHI.sud[i],x,.008):-9)});if(u<.5)h=piu(h,arco([PORT1[0]-.2,PORT1[1]+.2,PORT1[2]+.2,.5],x));return h}
  if(x<=OI+.001){let h=botte((x-OM)/P);if(z<CS)h=piu(h,botte((z-CH)/(CS-CH)));if(x>OI-.8)h=piu(h,arco(ARCHI.ovest[0],z,.008));return h}
  let h=botte((EM-x)/P);if(x<EM-.8)h=piu(h,arco(ARCHI.est[0],z,.008));return h}
export const quotaV=(x,z)=>{const a=1-((x-(VE.x0+VE.x1)/2)/((VE.x1-VE.x0)/2))**2,b=1-((z-(VE.z0+VE.z1)/2)/((VE.z1-VE.z0)/2))**2;return piu(VE.imp+VE.h*Math.sqrt(Math.max(0,a)),VE.imp+(VE.h+.08)*Math.sqrt(Math.max(0,b)),.06)};
const muro=(o,u,w,h,n,passo=.035)=>({o,u,w,v:[0,1,0],h,n,passo});
export const CARTE=impacca([
  {...piano(OE-.05,EE+.05,0,CH,SE+.05),passo:.04},
  {...piano(OM,EM,0,SI-.05,SM),passo:.035},{...piano(OM-.35,OI+.05,0,CS,SI),passo:.035},{...piano(EI-.05,EM+.3,0,CH,SI),passo:.035},{...piano(CO-.7,OI+.05,0,CH,CS),passo:.035},{...piano(VE.x0,VE.x1+.2,0,SM,7.45),passo:.045},
  muro([OE,0,CH],[0,0,1],SI-CH,3.4,[1,0,0]),muro([EE,0,CH],[0,0,1],SI-CH,3.98,[-1,0,0]),muro([OI,0,SE],[1,0,0],EI-OI,3.98,[0,0,-1]),
  muro([OI,0,CH],[0,0,1],SI-CH,3.35,[-1,0,0]),muro([EI,0,CH],[0,0,1],SI-CH,3.9,[1,0,0]),muro([OI,0,SI],[1,0,0],EI-OI,3.9,[0,0,1]),
  muro([OM,0,CS],[0,0,1],SM-CS,3.9,[1,0,0]),muro([EM,0,CH],[0,0,1],SM-CH,3.9,[-1,0,0]),muro([OM,0,SM],[1,0,0],EM-OM,3.9,[0,0,-1]),
  muro([CO,0,CH],[1,0,0],OE-CO,2.8,[0,0,1]),muro([EE,0,CH],[1,0,0],EM-EE,3.9,[0,0,1]),muro([CO,0,CS],[1,0,0],OM-CO,2.9,[0,0,-1]),muro([CO,0,CH],[0,0,1],CS-CH,2.8,[1,0,0]),
  muro([VE.x0,0,VE.z0],[0,0,1],VE.z1-VE.z0,3.7,[1,0,0]),muro([VE.x1,0,VE.z0],[0,0,1],VE.z1-VE.z0,3.7,[-1,0,0]),muro([VE.x0,0,VE.z1],[1,0,0],VE.x1-VE.x0,3.7,[0,0,-1]),muro([VE.x0,0,VE.z0],[1,0,0],VE.x1-VE.x0,3.7,[0,0,1]),
  muro([OE,0,CH],[1,0,0],EE-OE,HC,[0,0,1],.06),muro([EE,3.9,CH],[1,0,0],AE-EE+.3,HC-3.9,[0,0,1],.1),muro([AO,3.3,CH],[0,0,1],AS-CH,HO-3.3,[1,0,0],.1),muro([AO,3.9,SE+.02],[1,0,0],ASX-AO,HO-3.9,[0,0,-1],.1),muro([ASX,3.9,SE+.02],[0,0,1],AS-SE,HO-3.9,[1,0,0],.1),
  muro([AE,3.9,CH],[0,0,1],AS-CH,HE-3.9,[-1,0,0],.1),muro([ASX,3.9,AS],[1,0,0],AE-ASX,HE-3.9,[0,0,-1],.1),{...piano(ASX,AE,TERR,SE-.2,AS),passo:.07,margine:.1},{...piano(EE-.2,AE,TERR,CH,SE-.2),passo:.07,margine:.1},
  muro([SC.x0,0,SC.z0],[1,0,0],SC.x1-SC.x0,SC.tetto,[0,0,1],.06),muro([SC.x0,0,SC.z1],[1,0,0],SC.x1-SC.x0,SC.tetto,[0,0,-1],.06),muro([SC.x1,2.5,SC.z0],[0,0,1],SC.z1-SC.z0,SC.tetto-2.5,[-1,0,0],.06)],LATO);
/* il cielo sopra il cortile */
export const APERTURE=[{o:[AO,HC+.02,CH],u:[AE-AO,0,0],v:[0,0,AS-CH]}];
const in_=(v,a,b,m)=>v>a+m&&v<b-m;
export const dentro=([x,y,z],m=0)=>{if(y<=m*.5)return false;
  if(in_(x,OE,EE,m)&&in_(z,CH,SE,m)&&y<3.9||y>=3.9&&in_(x,AO,EE,m)&&in_(z,CH,SE,m)||y>TERR+m&&(in_(x,ASX,AE,m)&&z>SE-.3&&z<AS-m||x>EE-.3&&x<AE-m&&in_(z,CH,AS,m)))return true;
  if((in_(z,SI,SM,m)&&in_(x,OM,EM,m)||in_(x,OM,OI,m)&&in_(z,CH,SM,m)||in_(x,EI,EM,m)&&in_(z,CH,SM,m)||in_(x,CO,OM+.1,m)&&in_(z,CH,CS,m))&&y<quota(x,z)-m)return true;
  if(in_(x,VE.x0,VE.x1,m)&&in_(z,VE.z0,VE.z1,m)&&y<quotaV(x,z)-m)return true;
  if(z>SM-.01&&z<VE.z0+.01&&y<arco(PORT1,x,m))return true;
  const v=(L,a)=>L.some(A=>a>A[0]+m&&a<A[1]-m&&y>A[4]+m&&y<arco(A,a,m));
  if(z>=SE-m&&z<=SI+m&&v(ARCHI.sud,x)||x>=OI-m&&x<=OE+m&&v(ARCHI.ovest,z)||x>=EE-m&&x<=EI+m&&v(ARCHI.est,z))return true;
  return in_(x,VE.x1-.01,SC.x1,m)&&in_(z,SC.z0,SC.z1,m)&&y>(x-2.78)*.5857+.25&&y<SC.tetto||x>CO-.7&&x<=CO+.01&&z>-5.17+m&&z<CS-m&&y<1.93-m||in_(x,1.24,2.33,m)&&z>=VE.z1-.01&&z<7.4&&y<2.1-m};
export const CALCOLO={file:'chiostro',nome:'chiostro',volume:{o:[-9.2,.15,-5.35],p:.15,n:[121,26,73]},griglia:{o:[-9.2,.1,-5.35],n:[92,48,55]},accanto:[[1.72,1.94,2.32],[0,0,0]],livelli:[.60,.16],solare:true,tinta:.08,
  /* lampade incassate nel muro: un quadrato di vetro opalino di 18 cm, che illumina davanti a sé da tutte le parti (stesso fascio in luceFaretti, chiostro.js) */
  fascio:[.02,1],lente:.09};
