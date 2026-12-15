/* Laboratorio della prova realistica: BASE DI LAVORO (giro 32), da completare con le foto dei muri come il patio (PERCORSO.md §18, giro 32).
   Geometria: scan ../lab.json (muri con i vani delle porte già tagliati, pavimento, arredi come segnaposto) e volta con le misure di stanze/laboratorio.js.
   Coordinate: x da −6,0 (ovest, P4) a +4,37…+6,02 (parete est obliqua), z da −2,5 (sud, P3 dal patio) a 2,5 (nord). */
/* parete est obliqua: da (4,37; −2,5) a (6,02; 2,5); normale verso l'esterno e distanza dall'origine */
const EST=(()=>{const dx=1.65,dz=5,l=Math.hypot(dx,dz),n=[dz/l,0,-dx/l];return{n,d:n[0]*4.37+n[2]*-2.5,x:z=>4.37+(z+2.5)/5*1.65}})();
export default {
  id:'laboratorio',titolo:'Laboratorio',
  nota:'Prova dello stile realistico: Laboratorio, base di lavoro (muri ancora senza foto). La mappa vera resta quella di sempre.',
  scan:{file:'../lab.json',muro:'intonaco',pavimento:'lastre',mobili:'mobili'},
  luce:{cielo:false,emisfero:1.7,ambiente:.7,esposizione:1.15},
  lati:[{id:'ovest',asse:'x',piano:-6.05,s:-1},{id:'est',n:EST.n,d:EST.d+.05},{id:'sud',asse:'z',piano:-2.55,s:-1},{id:'nord',asse:'z',piano:2.55,s:1},
    {id:'volta',n:[0,1,0],d:3.25,banda:[-.4,2]}],
  viste:{insieme:{p:[8.5,10,11.5],t:[0,1,0],etichetta:'3D'},alto:{p:[0,30,.01],t:[0,0,0],etichetta:"Dall'alto"},
    occhio:{p:[-3.27,1.55,-2.0],t:[2,1.3,1],etichetta:'Dentro',interna:true}},
  costruisci
};

function costruisci(M){
const {MAT,volta,lato}=M;
/* volta a botte ribassata lungo x: imposta 3,19 m, chiave 4,77 m (raggio 2,77 con centro a y = 2) */
lato(volta({x0:-6,x1:EST.x,W:2.5,y:z=>2+Math.sqrt(2.77*2.77-z*z),mat:MAT.intonaco,nz:28,nx:36}),'volta');
}
