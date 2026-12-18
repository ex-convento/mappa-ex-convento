/* Zona forni realistica (giro 56): muri e volta dalle foto di Francesco del 18 dicembre 2026, raddrizzate con tools/forni_da_foto.py.
   Nella mappa nuova sostituisce solo muri e volta della stanza disegnata (stanze/zona-forni.js): pavimento dello scan, forni,
   scaffali, zone e testi restano quelli di prima (tieni). Nella prova da sola c'è anche lo scan con gli arredi come segnaposto.
   Coordinate dello scan: x da −3,5 (arco verso il patio) a 3,5 (portone), z da −2,1 (forni) a 2,1 (scaffali dei pezzi).
   Volta (stime dalle foto, da controllare con il metro: docs/stanze/zona-forni.md): imposta a 3,0 m, chiave a 5,2 m, a botte appena
   acuta: due archi di raggio RA con i centri a ±CA dal mezzo, sull'imposta (tangente verticale all'imposta, spigolo leggero in chiave) */
const IMP=3.0,HK=5.2,W=2.1,CA=((HK-IMP)**2-W*W)/(2*W),RA=W+CA;
const vy=z=>IMP+Math.sqrt(Math.max(0,RA*RA-(Math.abs(z)+CA)**2));
/* arco come quello del patio (stanze/patio.js: 2,40 × 3,58 m), centro a z = 0,02 */
const ARCO=[.02,2.4,0,3.58,true];
export default {
  id:'forni',titolo:'Zona forni',
  nota:'Prova dello stile realistico: zona forni, muri e volta dalle foto. La mappa vera resta quella di sempre.',
  /* nella mappa nuova restano pavimento dello scan (geo) e oggetti disegnati della stanza */
  tieni:['geo','oggetti'],
  scan:{file:'../forni.json',pavimento:'lastre',mobili:'mobili',
    /* muri dello scan con altezze incoerenti: ridisegnati qui sotto */
    togli:['Wall_0','Wall_1','Wall_2','Wall_3']},
  /* al chiuso: niente sole, luce diffusa dall'arco e dal portone */
  luce:{cielo:false,emisfero:1.7,ambiente:.7,esposizione:1.15},
  lati:[{id:'arco',asse:'x',piano:-3.55,s:-1},{id:'portone',asse:'x',piano:3.57,s:1},{id:'forni',asse:'z',piano:-2.15,s:-1},{id:'pezzi',asse:'z',piano:2.15,s:1},
    /* la volta sparisce guardando dall'alto (sopra l'imposta) */
    {id:'volta',n:[0,1,0],d:IMP+.05,banda:[-.4,2.5]}],
  viste:{insieme:{p:[4.6,8.5,9.5],t:[.3,.8,0],etichetta:'3D'},alto:{p:[-.01,24,0],t:[0,0,0],etichetta:"Dall'alto"},
    occhio:{p:[-2.9,1.55,.05],t:[2,1.4,0],etichetta:'Dentro',interna:true}},
  costruisci
};

function costruisci(M){
const {THREE,MAT,parete,volta,fotoMuro,foto,grana,lato}=M;
/* muri: dietro le foto, con le facce interne sul filo del pavimento dello scan; esterni dove stavano i muri disegnati.
   La testata dell'arco è sottile: dietro c'è il muro del patio (faccia a x = −3,5), che sparisce guardando dalla zona forni */
lato(parete({da:[-3.55,-2.125],a:[3.57,-2.125],h:IMP+.02,sp:.05,mat:MAT.intonaco}),'forni');
lato(parete({da:[-3.55,2.125],a:[3.57,2.125],h:IMP+.02,sp:.05,mat:MAT.intonaco}),'pezzi');
lato(parete({da:[-3.47,-2.1],a:[-3.47,2.1],h:u=>vy(u-W),sp:.05,mat:MAT.intonaco,fori:[{u:ARCO[0]+W,w:ARCO[1],h:ARCO[3],arco:true}]}),'arco');
lato(parete({da:[3.535,-2.1],a:[3.535,2.1],h:u=>vy(u-W),sp:.07,mat:MAT.intonaco}),'portone');
/* foto (tools/forni_da_foto.py): muri lunghi 7,0 × 3,0 m fino all'imposta, testate 4,2 × 5,2 m tagliate sul profilo della volta.
   Il portone chiuso e la porta bianca a doghe sono nella foto */
lato(fotoMuro({file:'forni_muro_forni.webp',asse:'z',val:-2.098,a0:-3.5,a1:3.5,H:IMP}),'forni');
lato(fotoMuro({file:'forni_muro_pezzi.webp',asse:'z',val:2.098,a0:-3.5,a1:3.5,H:IMP}),'pezzi');
lato(fotoMuro({file:'forni_muro_arco.webp',asse:'x',val:-3.443,a0:-W,a1:W,H:HK,cima:vy,fori:[ARCO]}),'arco');
lato(fotoMuro({file:'forni_muro_portone.webp',asse:'x',val:3.498,a0:-W,a1:W,H:HK,cima:vy}),'portone');
/* volta: la foto srotolata copre una volta tutta la superficie (u = x, v = arco dal lato dei forni); uv1 in metri per la grana */
/* color 1,4: sotto la volta arriva poca luce (solo dall'arco e dal portone) e senza la spinta la pietra chiara veniva bruna */
const t=foto('forni_volta.webp'),m=grana(new THREE.MeshStandardNodeMaterial({map:t,roughness:.95,color:new THREE.Color(1.4,1.4,1.4)}),1,.6);
const v=lato(volta({x0:-3.5,x1:3.5,W,y:vy,mat:m,nz:48,nx:16}),'volta'),g=v.geometry,uv=g.attributes.uv;
let L=0;for(let i=0;i<uv.count;i++)L=Math.max(L,uv.getY(i));
g.setAttribute('uv1',uv.clone());for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)+3.5)/7,uv.getY(i)/L);
}
