/* Zona forni della prova realistica: BASE DI LAVORO (giro 32), da completare con le foto dei muri come il patio (PERCORSO.md §18, giro 32).
   Geometria: scan ../forni.json (pavimento e arredi come segnaposto), muri e volta ridisegnati con le misure di stanze/zona-forni.js della mappa.
   Coordinate dello scan: x da −3,5 (arco verso il patio) a 3,5 (portone), z da −2,1 (forni) a 2,1 (scaffali dei pezzi), volta con chiave a 4,7 m. */
const R=2.275,CY=2.425,W=2.1,vy=z=>CY+Math.sqrt(Math.max(0,R*R-z*z));/* sezione della volta: imposta 3,3 m, chiave 4,7 m */
export default {
  id:'forni',titolo:'Zona forni',
  nota:'Prova dello stile realistico: zona forni, base di lavoro (muri ancora senza foto). La mappa vera resta quella di sempre.',
  scan:{file:'../forni.json',pavimento:'lastre',mobili:'mobili',
    /* muri dello scan con altezze incoerenti: ridisegnati qui sotto */
    togli:['Wall_0','Wall_1','Wall_2','Wall_3']},
  /* al chiuso: niente sole, luce diffusa dall'arco e dal portone */
  luce:{cielo:false,emisfero:1.7,ambiente:.7,esposizione:1.15},
  lati:[{id:'arco',asse:'x',piano:-3.55,s:-1},{id:'portone',asse:'x',piano:3.57,s:1},{id:'forni',asse:'z',piano:-2.15,s:-1},{id:'pezzi',asse:'z',piano:2.15,s:1},
    /* la volta sparisce guardando dall'alto */
    {id:'volta',n:[0,1,0],d:3.35,banda:[-.4,2]}],
  viste:{insieme:{p:[4.6,8.5,9.5],t:[.3,.8,0],etichetta:'3D'},alto:{p:[-.01,24,0],t:[0,0,0],etichetta:"Dall'alto"},
    occhio:{p:[-2.9,1.55,.05],t:[2,1.4,0],etichetta:'Dentro',interna:true}},
  costruisci
};

function costruisci(M){
const {MAT,std,B,parete,volta,lato}=M;
/* pareti lunghe fino all'imposta, testate con il profilo della volta: arco verso il patio, portone verso l'esterno (con la porticina) */
lato(parete({da:[-3.55,-2.1],a:[3.55,-2.1],h:vy(W)+.01,sp:.1,mat:MAT.intonaco}),'forni');
lato(parete({da:[-3.55,2.1],a:[3.55,2.1],h:vy(W)+.01,sp:.1,mat:MAT.intonaco,fori:[{u:-3.005+3.55,w:.69,h:2.34}]}),'pezzi');
lato(parete({da:[-3.48,-2.1],a:[-3.48,2.1],h:u=>vy(u-W),sp:.04,mat:MAT.intonaco,fori:[{u:2.15,w:2.2,h:3.5,arco:true}]}),'arco');
lato(parete({da:[3.52,-2.1],a:[3.52,2.1],h:u=>vy(u-W),sp:.1,mat:MAT.intonaco,fori:[{u:2.1,w:2.4,h:3.5}]}),'portone');
lato(volta({x0:-3.5,x1:3.5,W,y:vy,mat:MAT.intonaco}),'volta');
/* portone in legno (segnaposto, con la porticina aperta) e porta bianca a doghe accanto all'arco */
const legno=std(0x6a4426,{roughness:.7});
lato(B(M.S,.08,3.5,1.0,legno,3.55,0,-.7),'portone');lato(B(M.S,.08,3.5,.8,legno,3.55,0,.8),'portone');lato(B(M.S,.08,1.5,.6,legno,3.55,2.0,.1),'portone');
lato(B(M.S,.69,2.34,.04,std(0xf2f0ea,{roughness:.5}),-3.005,0,2.08),'pezzi');
}
