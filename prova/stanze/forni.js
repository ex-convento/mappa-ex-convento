/* Zona forni realistica (giro 56): muri e volta dalle foto di Francesco del 18 dicembre 2026, raddrizzate con tools/forni_da_foto.py.
   Nella mappa nuova sostituisce solo muri e volta della stanza disegnata (stanze/zona-forni.js): pavimento dello scan, forni,
   scaffali, zone e testi restano quelli di prima (tieni). Nella prova da sola c'è anche lo scan con gli arredi come segnaposto.
   Coordinate dello scan: x da −3,5 (arco verso il patio) a 3,5 (portone), z da −2,1 (forni) a 2,1 (scaffali dei pezzi).
   Volta (stime dalle foto, da controllare con il metro: docs/stanze/zona-forni.md): imposta a 3,0 m, chiave a 5,2 m, a botte appena
   acuta: due archi di raggio RA con i centri a ±CA dal mezzo, sull'imposta (tangente verticale all'imposta, spigolo leggero in chiave) */
const arredi=(await import('./forni_arredi.js'+new URL(import.meta.url).search)).default;   /* forni, cabina e il resto (giro 140) */
const scaffali=(await import('./forni_scaffali.js'+new URL(import.meta.url).search)).default;   /* scaffali e tavoli (giro 141) */
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const LUCE=await import('./forni_luce.js'+new URL(import.meta.url).search),{uvLuce}=await import('./carte_luce.js'+new URL(import.meta.url).search);   /* mappa di luce: vedi carte_luce.js */
const IMP=3.0,HK=5.2,W=2.1,CA=((HK-IMP)**2-W*W)/(2*W),RA=W+CA;
const vy=z=>IMP+Math.sqrt(Math.max(0,RA*RA-(Math.abs(z)+CA)**2));
/* arco come quello del patio (stanze/patio.js: 2,40 × 3,58 m), centro a z = 0,02 */
const ARCO=[.02,2.4,0,3.58,true];
export default {
  id:'forni',soloLuci:['sole','portone','arco'],titolo:'Zona forni',
  nota:'Prova dello stile realistico: zona forni, muri e volta dalle foto. La mappa vera resta quella di sempre.',
  /* nella mappa nuova restano pavimento dello scan (geo) e oggetti disegnati della stanza */
  tieni:['geo','oggetti'],
  scan:{file:'../forni.json',pavimento:'lastre',mobili:'mobili',
    /* muri dello scan con altezze incoerenti: ridisegnati qui sotto */
    togli:['Wall_0','Wall_1','Wall_2','Wall_3']},
  /* al chiuso: niente sole, luce diffusa dall'arco e dal portone */
  luce:{cielo:false,emisfero:1.7,ambiente:.7,esposizione:1.15},
  lati:[{id:'arco',asse:'x',piano:-3.55,s:-1,confine:true},{id:'portone',asse:'x',piano:3.57,s:1},{id:'forni',asse:'z',piano:-2.15,s:-1},{id:'pezzi',asse:'z',piano:2.15,s:1},
    /* la volta sparisce guardando dall'alto (sopra l'imposta) */
    {id:'volta',n:[0,1,0],d:IMP+.05,banda:[-.4,2.5]}],
  viste:{insieme:{p:[4.6,8.5,9.5],t:[.3,.8,0],etichetta:'3D'},alto:{p:[-.01,24,0],t:[0,0,0],etichetta:"Dall'alto"},
    occhio:{p:[-2.9,1.55,.05],t:[2,1.4,0],etichetta:'Dentro',interna:true}},
  costruisci
};

function costruisci(M){
if(window.GIOCO)M.S.userData.gioco={fermi:[[-1.369,1.041,-.561],[-1.285,1.036,-.607]]};   /* gioco della gatta (gatta/riconosci.js): tappi dei flaconi */
const {THREE,S,MAT,parete,volta,fotoMuro,foto,grana,lato,std,B,faretto,allOra,fotoTassello,uvMetri,metti,luceFaretti}=M;
/* muri: dietro le foto, con le facce interne sul filo del pavimento dello scan; esterni dove stavano i muri disegnati.
   La testata dell'arco è sottile: dietro c'è il muro del patio (faccia a x = −3,5), che sparisce guardando dalla zona forni */
lato(parete({da:[-3.55,-2.125],a:[3.57,-2.125],h:IMP+.02,sp:.05,mat:MAT.intonaco}),'forni');
lato(parete({da:[-3.55,2.125],a:[3.57,2.125],h:IMP+.02,sp:.05,mat:MAT.intonaco}),'pezzi');
lato(parete({da:[-3.47,-2.1],a:[-3.47,2.1],h:u=>vy(u-W),sp:.05,mat:MAT.intonaco,fori:[{u:ARCO[0]+W,w:ARCO[1],h:ARCO[3],arco:true}]}),'arco');
/* porticina e finestrella del portone aperte (giro 68, Francesco): vani veri, allineati con quelli delle ante viste da fuori
   (prova/stanze/esterno.js); qui in z della stanza, [centro, largo, da quota, alto] */
const PORTICINA=[-.34,.56,.01,2.0],FINESTRELLA=[-.905,.39,2.65,.35];
lato(parete({da:[3.535,-2.1],a:[3.535,2.1],h:u=>vy(u-W),sp:.07,mat:MAT.intonaco,
  fori:[PORTICINA,FINESTRELLA].map(([c,w,y0,h])=>({u:c+W,w,y0,h}))}),'portone');
/* aperte verso dentro, girate sul lato verso la chiesa (−z), un po' oltre la perpendicolare come nel video di Francesco (24/12/2026): l'anta della
   porticina e lo sportellino della finestrella. La faccia interna ha i riquadri della foto della testata (giro 69), quella esterna, che da aperte
   guarda il vano, le doghe verticali della foto del portone. Restano finché si vede il muro da una delle due parti (giro 139) */
{const ANTE=[[PORTICINA,.045,.17,[2.98,3.54]],[FINESTRELLA,.03,.12,[3.63,4.02]]],facce=(fuori,uv)=>mergeGeometries(ANTE.map(([[c,w,y0,h],sp,ang,U])=>{
    const g=fuori?new THREE.PlaneGeometry(w,h-.01).translate(0,0,sp/2+.001):new THREE.BoxGeometry(w,h-.01,sp),q=g.attributes.uv;for(let i=0;i<q.count;i++)q.setXY(i,...uv(q.getX(i),q.getY(i),[c,w,y0,h],U));
    return g.translate(-w/2,y0+h/2,sp/2+.002).rotateY(-ang).translate(3.49,0,c-w/2)})),
    dentro=(u,v,[c,w,y0,h])=>[(c-w/2+W+u*w)/(2*W),(y0+v*h)/HK],doghe=(u,v,[,,y0,h],[a0,a1])=>[(a0+u*(a1-a0)-1.4)/3.1,(y0+v*h)/4.361];
  [['forni_muro_portone.webp',facce(false,dentro)],['esterno_portone.webp',facce(true,doghe)]].forEach(([file,g])=>{
    const o=metti(S,g,new THREE.MeshStandardNodeMaterial({map:file[0]==='e'?M.texture(file,{srgb:true}):foto(file),roughness:.75}));M.infisso?M.infisso(o,'portone'):lato(o,'portone')})}
/* foto (tools/forni_da_foto.py): muri lunghi 7,0 × 3,0 m fino all'imposta, testate 4,2 × 5,2 m tagliate sul profilo della volta.
   Il portone chiuso e la porta bianca a doghe sono nella foto */
const FOTO=[lato(fotoMuro({file:'forni_muro_forni.webp',asse:'z',val:-2.098,a0:-3.5,a1:3.5,H:IMP}),'forni'),
  lato(fotoMuro({file:'forni_muro_pezzi.webp',asse:'z',val:2.098,a0:-3.5,a1:3.5,H:IMP}),'pezzi'),
  lato(fotoMuro({file:'forni_muro_arco.webp',asse:'x',val:-3.443,a0:-W,a1:W,H:HK,cima:vy,fori:[ARCO]}),'arco'),
  lato(fotoMuro({file:'forni_muro_portone.webp',asse:'x',val:3.498,a0:-W,a1:W,H:HK,cima:vy,fori:[PORTICINA,FINESTRELLA]}),'portone')];
FOTO[3].userData.vano='portone';
/* i due muri lunghi erano fotografati con una luce più calda della testata del portone: riportati allo stesso crema (foto e video di Francesco, giro 140) */
FOTO[0].material.color.setRGB(1.5,1.78,1.85);FOTO[1].material.color.setRGB(1.2,1.14,1.02);
/* volta: la foto srotolata copre una volta tutta la superficie (u = x, v = arco dal lato dei forni); uv1 in metri per la grana */
/* color 1,4: sotto la volta arriva poca luce (solo dall'arco e dal portone) e senza la spinta la pietra chiara veniva bruna */
const t=foto('forni_volta.webp'),m=grana(new THREE.MeshStandardNodeMaterial({map:t,roughness:.95,color:new THREE.Color(1.4,1.4,1.4)}),1,.6);
const v=lato(volta({x0:-3.5,x1:3.5,W,y:vy,mat:m,nz:48,nx:16}),'volta'),g=v.geometry,uv=g.attributes.uv;
let L=0;for(let i=0;i<uv.count;i++)L=Math.max(L,uv.getY(i));
g.setAttribute('uv1',uv.clone());for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)+3.5)/7,uv.getY(i)/L);
FOTO.push(v);
/* pavimento: lo stesso del patio (Francesco, 18 dicembre 2026), la texture a lastre ripetibile, una tessera = 2,4 m.
   Nella mappa copre il pavimento dello scan, che resta sotto (nella prova da sola lo scan usa lo stesso materiale) */
MAT.lastre=fotoTassello('pavimento_lastre.webp',2.4);
/* nella mappa (giro 60): il pavimento continua sotto l'arco fino a quello del patio (x = −3,72), senza la striscia grigia nel
   passaggio */
let pavMappa=null,raccordo=null;
if(M.mappa){const T=M.TSL,g=new THREE.PlaneGeometry(7.22,4.2);g.rotateX(-Math.PI/2);g.translate(-.11,.002,0);
  /* le stesse lastre del patio, allineate al mondo (M.lastreMondo, giro 61): qui un po' più pulite, senza la velatura di muffa */
  const col=M.lastreMondo(MAT.lastre.map);
  pavMappa=new THREE.MeshStandardNodeMaterial({roughness:.92});pavMappa.colorNode=col;
  pavMappa.userData.riflette=[.42,.36,.28];   /* colore medio, per il calcolo della luce (tools/luce_sala.js) */
  metti(S,uvMetri(g),pavMappa,false).name='pavimento_forni';
  /* raccordo: una fascia di 40 cm appena più in alto, che dal passaggio sotto l'arco sfuma nel pavimento del patio (copre il bordo della sua foto) */
  const g2=new THREE.PlaneGeometry(.45,2.6);g2.rotateX(-Math.PI/2);g2.translate(-3.8,.012,.02);
  const mr=new THREE.MeshStandardNodeMaterial({roughness:.92,transparent:true,depthWrite:false});mr.colorNode=col;raccordo=mr;
  mr.opacityNode=T.smoothstep(-4.02,-3.62,T.positionLocal.x).mul(T.smoothstep(1.32,1.0,T.positionLocal.z.abs()));
  metti(S,uvMetri(g2),mr,false).name='raccordo_patio'}

/* applique (foto di Francesco della sera, giro 57): due per muro lungo, a 2,65 m, bianche, luce verso la volta e verso il basso lungo il muro. Accese
   dalle 18 alle 7. Dal giro 137 non sono più luci di three.js (erano 10 con quelle di riempimento, 4 con le ombre, e pesavano su ogni oggetto di tutta
   la mappa): la luce verso il basso la calcolano i materiali della stanza (FARETTI), quella verso la volta, i rimbalzi e le ombre sono nella mappa di luce */
const APPLIQUE=[[-1.77,-1],[1.53,-1],[1.82,1],[-1.53,1]],HL=2.65;
const corpo=std(0xf2f0ea,{roughness:.4}),vetro=new THREE.MeshStandardMaterial({color:0xfff6e8,emissive:0xfff0d8,emissiveIntensity:0});
APPLIQUE.forEach(([x,s])=>{const zw=s*W,zi=zw-s*.07,muro=s<0?'forni':'pezzi';
  lato(B(S,.5,.07,.13,corpo,x,HL-.035,zi),muro);
  /* pannelli luminosi sopra e sotto */
  [HL+.037,HL-.041].forEach(y=>lato(B(S,.4,.004,.08,vetro,x,y,zi),muro).castShadow=false)});
/* x, z e direzione (inclinate appena verso la sala); uguali per tools/luce_sala.js, che le legge da qui */
const LAMPADE=3.3,FARETTI=[[-1.77,-1.99,.13,0,1],[1.53,-1.99,.13,0,1],[1.82,1.99,-.13,0,1],[-1.53,1.99,-.13,0,1]];
if(M.comune){arredi(M);scaffali(M);S.children.forEach(o=>{if(o.userData?.id?.startsWith?.('table_dining_rect'))o.visible=false})}   /* i due tavoli dello scan sono rifatti */
/* luce della sala (giri 84 e 137): di giorno il cielo e il sole che entrano da arco, porticina e finestrella e rimbalzano su muri, volta e pavimento, con i
   colori veri; di sera le applique. Muri, volta e pavimento hanno una mappa di luce (forni_luce.js), gli oggetti un volume da 10 cm. Il sole diretto resta quello
   della mappa, con le sue ombre */
const {SERA,CHIARO,cotta,tutto}=luceFaretti({file:'forni_luce_volume.webp',passo:.07,ruotata:!!M.mappa,curva:{giorno:[2.3,.65,.06],sera:[.6,.45],metallo:.5},griglia:{origine:[-3.95,.1,-2.05],passo:.1,n:[75,50,42]},faretti:FARETTI,quota:2.64});
{const [su]=cotta(LUCE.FILE),G=new Set([...FOTO.map(o=>o.material),pavMappa,raccordo].filter(Boolean)),inv=new THREE.Matrix4();S.updateMatrixWorld(true);inv.copy(S.matrixWorld).invert();
  S.traverse(o=>{if(o.isMesh&&G.has(o.material))uvLuce(LUCE,o,THREE,inv)});tutto(G);G.forEach(su)}
/* giro 87: tolti i fasci finti del giorno dalla porticina e dall'arco (e quello di sera verso il patio): di giorno c'è solo il sole,
   che entra dove entra davvero, più la luce rimbalzata cotta nel volume */
/* di sera la luce della sala esce dalla porticina e dalla finestrella del portone e si posa sul piazzale (giro 81, rimessa al giro 90:
   Francesco preferisce questo fascio centrato a quello calcolato con i rimbalzi): un faretto dentro, davanti al portone, con l'ombra,
   così passa solo dai due vani. Le luci con le ombre sono quattro: sole, faretto del patio, questa e quella dall'arco */
/* giro 94: più vicina alla porticina (1,2 m) perché il fascio fuori si allarghi (circa 2 m a 3 m dalla porta invece di 1), un po' più debole,
   cono larghissimo (1,3: il bordo cade fuori dal portone) e ombra più sfumata */
faretto({da:[2.3,2.2,-.45],verso:[9,0,-.45],colore:0xffe2b8,intensita:13,angolo:1.3,penombra:1,dalle:18,alle:7,distanza:14,lontano:14,morbida:8,nome:'portone'});
/* lo stesso dall'arco verso il patio (giro 91, come la luce del giro 54): la sala illuminata rimanda fuori la luce delle applique; con le ombre
   sedie, bidoni e scala fanno ombra sul pavimento del patio (foto di Francesco di sera). */
/* giro 93: ombre un po' più morbide (4) sul patio e sul piazzale. Il fascio della porticina parte dal centro della sala con il cono largo:
   prima, vicino al portone e stretto, sul portone si vedeva il cerchio del faro; ora la sua forma la fa solo il vano della porticina */
faretto({da:[-.4,2.3,0],verso:[-6.5,0,.02],colore:0xffe4c0,intensita:45,angolo:.7,penombra:.8,dalle:18,alle:7,distanza:12,lontano:12,morbida:8,nome:'arco'});
allOra(h=>{const on=h>=18||h<7;SERA.value=on?LAMPADE:0;CHIARO.value=Math.max(0,Math.min(1,(h-6)/2,(20-h)/2));vetro.emissiveIntensity=on?3:0;M.sporca?.()});
/* il muro dell'arco è anche del patio (giro 98, come nel patio): con la camera dal lato della zona forni sfuma con lo zoom e lascia vedere il patio */
[...S.children].forEach(o=>{if(o.userData.lati?.includes('arco'))M.esterno?.(o,['patio','zona-forni'],'muro')})
}
