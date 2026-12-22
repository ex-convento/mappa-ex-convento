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
  lati:[{id:'arco',asse:'x',piano:-3.55,s:-1,confine:true},{id:'portone',asse:'x',piano:3.57,s:1},{id:'forni',asse:'z',piano:-2.15,s:-1},{id:'pezzi',asse:'z',piano:2.15,s:1},
    /* la volta sparisce guardando dall'alto (sopra l'imposta) */
    {id:'volta',n:[0,1,0],d:IMP+.05,banda:[-.4,2.5]}],
  viste:{insieme:{p:[4.6,8.5,9.5],t:[.3,.8,0],etichetta:'3D'},alto:{p:[-.01,24,0],t:[0,0,0],etichetta:"Dall'alto"},
    occhio:{p:[-2.9,1.55,.05],t:[2,1.4,0],etichetta:'Dentro',interna:true}},
  costruisci
};

function costruisci(M){
const {THREE,S,MAT,parete,volta,fotoMuro,foto,grana,lato,std,B,faretto,allOra,fotoTassello,uvMetri,metti,luceCielo}=M;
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
/* aperte verso dentro, girate sul lato verso la chiesa (−z): l'anta della porticina e lo sportellino della finestrella */
/* sulle due facce, i riquadri presi dalla foto della testata nel punto del vano (giro 69): la stessa anta, vista da dentro */
{const T=M.TSL,ritaglio=([c,w,y0,h])=>{const m=new THREE.MeshStandardNodeMaterial({roughness:.7});
    m.colorNode=T.texture(foto('forni_muro_portone.webp'),T.uv().mul(T.vec2(w/(2*W),h/HK)).add(T.vec2((c-w/2+W)/(2*W),y0/HK)));return m},[c,w,y0,h]=PORTICINA,[c2,w2,y2,h2]=FINESTRELLA;
  lato(B(S,w,h-.01,.045,ritaglio(PORTICINA),3.49-w/2,y0,c-w/2+.025),'portone');lato(B(S,w2,h2,.03,ritaglio(FINESTRELLA),3.49-w2/2,y2,c2-w2/2+.017),'portone')}
/* foto (tools/forni_da_foto.py): muri lunghi 7,0 × 3,0 m fino all'imposta, testate 4,2 × 5,2 m tagliate sul profilo della volta.
   Il portone chiuso e la porta bianca a doghe sono nella foto */
const FOTO=[lato(fotoMuro({file:'forni_muro_forni.webp',asse:'z',val:-2.098,a0:-3.5,a1:3.5,H:IMP}),'forni'),
  lato(fotoMuro({file:'forni_muro_pezzi.webp',asse:'z',val:2.098,a0:-3.5,a1:3.5,H:IMP}),'pezzi'),
  lato(fotoMuro({file:'forni_muro_arco.webp',asse:'x',val:-3.443,a0:-W,a1:W,H:HK,cima:vy,fori:[ARCO]}),'arco'),
  lato(fotoMuro({file:'forni_muro_portone.webp',asse:'x',val:3.498,a0:-W,a1:W,H:HK,cima:vy,fori:[PORTICINA,FINESTRELLA]}),'portone')];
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
   passaggio; di sera la sua luce propria sfuma verso l'arco, così al passaggio è chiaro quanto il pavimento del patio lì davanti */
const NOTTE_PAV=M.TSL.uniform(0);let pavMappa=null;
if(M.mappa){const T=M.TSL,g=new THREE.PlaneGeometry(7.22,4.2);g.rotateX(-Math.PI/2);g.translate(-.11,.002,0);
  /* le stesse lastre del patio, allineate al mondo (M.lastreMondo, giro 61): qui un po' più pulite, senza la velatura di muffa */
  const col=M.lastreMondo(MAT.lastre.map);
  const sfuma=T.mix(T.float(+(M.Q?.get('lb')||.05)),T.float(1),T.smoothstep(-3.7,-1.4,T.positionLocal.x));
  pavMappa=new THREE.MeshStandardNodeMaterial({roughness:.92});pavMappa.colorNode=col;
  pavMappa.emissiveNode=col.rgb.mul(T.vec3(1,.94,.86)).mul(NOTTE_PAV).mul(sfuma);
  metti(S,uvMetri(g),pavMappa,false).name='pavimento_forni';
  /* raccordo: una fascia di 40 cm appena più in alto, che dal passaggio sotto l'arco sfuma nel pavimento del patio (copre il bordo della sua foto) */
  const g2=new THREE.PlaneGeometry(.45,2.6);g2.rotateX(-Math.PI/2);g2.translate(-3.8,.012,.02);
  const mr=new THREE.MeshStandardNodeMaterial({roughness:.92,transparent:true,depthWrite:false});mr.colorNode=col;mr.emissiveNode=pavMappa.emissiveNode;
  mr.opacityNode=T.smoothstep(-4.02,-3.62,T.positionLocal.x).mul(T.smoothstep(1.32,1.0,T.positionLocal.z.abs()));
  metti(S,uvMetri(g2),mr,false).name='raccordo_patio'}

/* applique (foto di Francesco della sera, giro 57): due per muro lungo, a 2,65 m, bianche, luce verso la volta e verso il basso
   lungo il muro. Accese dalle 18 alle 6 (giro 66: un'ora prima) con lo slider dell'ora. Luci senza ombre e con la distanza limitata (non passano i muri):
   in su calda e larga (la chiazza chiara sulla volta), in giù più bianca e stretta (il cono sul muro sotto la lampada) */
const LUCE={foto:+(M.Q?.get('lf')||.6),riempi:+(M.Q?.get('lr')||8),pav:+(M.Q?.get('lp')||.45)};
const APPLIQUE=[[-1.77,-1],[1.53,-1],[1.82,1],[-1.53,1]],HL=2.65;
const corpo=std(0xf2f0ea,{roughness:.4}),vetro=new THREE.MeshStandardMaterial({color:0xfff6e8,emissive:0xfff0d8,emissiveIntensity:0});
APPLIQUE.forEach(([x,s])=>{const zw=s*W,zi=zw-s*.07,muro=s<0?'forni':'pezzi';
  lato(B(S,.5,.07,.13,corpo,x,HL-.035,zi),muro);
  /* pannelli luminosi sopra e sotto */
  [HL+.037,HL-.041].forEach(y=>lato(B(S,.4,.004,.08,vetro,x,y,zi),muro).castShadow=false);
  faretto({da:[x,HL+.05,zi-s*.08],verso:[x,5,zw-s*.6],colore:0xffd3a0,intensita:7,angolo:1.05,penombra:1,ombra:false,distanza:4,dalle:18,alle:7});
  /* la luce verso il basso fa le ombre di forni, tavoli e scaffali (giro 87); su e giù in verticale, come quelle vere (giro 90): sono le sole luci della sala, con il sole */
  faretto({da:[x,HL-.06,zi-s*.04],verso:[x,0,zw-s*.45],colore:0xfff0dc,intensita:8,angolo:.9,penombra:1,distanza:6,lontano:6,morbida:3,dalle:18,alle:7})});
/* di sera la stanza è molto più chiara di quello che fanno le sole applique (foto di Francesco del 18 dicembre 2026, dopo le 19):
   muri quasi bianchi, volta dorata, luce uniforme. La luce che muri, volta e pavimento chiari si rimandano non la calcoliamo:
   - le foto di muri e volta si illuminano un poco da sole (emissive con la foto stessa), così restano chiare anche lontano dalle lampade;
   - due luci tenui nella stanza per forni, scaffali e pavimento, con la distanza che non arriva al muro del patio oltre l'arco;
   - una luce con ombre che esce dall'arco verso il patio: la chiazza chiara sul pavimento del patio davanti all'arco (giro 54) */
/* anche il pavimento (giro 59): le applique sono in alto e le luci di riempimento non ci arrivano piene, e senza questo
   restava molto più scuro del pavimento del patio appena oltre l'arco */
const pav=MAT.lastre;pav.emissiveMap=pav.map;pav.emissive=new THREE.Color(0xfff0dc);pav.emissiveIntensity=0;
FOTO.forEach(o=>{const m=o.material;m.emissiveMap=m.map;m.emissive=new THREE.Color(0xfff1e0);m.emissiveIntensity=0});
const riemp=[[-.6,2.6,0],[1.8,2.6,0]].map(p=>{const r=new THREE.PointLight(0xffe2bc,0,3,2);r.position.set(...p);S.add(r);return r});
/* luce della sala (giro 84, dal video di Francesco: di giorno luce calda e diffusa che entra dall'arco e dalla porticina e rimbalza su
   muri bianchi e volta; nessuna sorgente in alto). Tre parti:
   - luce diffusa cotta con i rimbalzi (tools/cuoci_volume_rimbalzi.py): per ogni punto della sala quanta luce arriva dalle aperture,
     piena verso l'arco, circa un quinto al centro, un terzo vicino alla porticina; scurisce cielo e riflessi d'ambiente, non le luci;
   - di giorno la luce che entra dalla porticina aperta e dall'arco, morbida e con le ombre: muri e ante tagliano il fascio, sul pavimento
     resta la sagoma delle aperture e gli oggetti fanno ombre lunghe e sfumate verso il fondo;
   - di sera le applique fanno ombra (quelle verso il basso, sotto) */
luceCielo('forni_luce_volume.png',{origine:[-3.5,.1,-2.1],passo:.2,n:[36,23,22]});
/* giro 87: tolti i fasci finti del giorno dalla porticina e dall'arco (e quello di sera verso il patio): di giorno c'è solo il sole,
   che entra dove entra davvero, più la luce rimbalzata cotta nel volume */
/* di sera la luce della sala esce dalla porticina e dalla finestrella del portone e si posa sul piazzale (giro 81, rimessa al giro 90:
   Francesco preferisce questo fascio centrato a quello calcolato con i rimbalzi): un faretto dentro, davanti al portone, con l'ombra,
   così passa solo dai due vani. È la settima luce con le ombre (sole, faretto del patio, 4 applique, questa) */
/* giro 94: più vicina alla porticina (1,2 m) perché il fascio fuori si allarghi (circa 2 m a 3 m dalla porta invece di 1), un po' più debole,
   cono larghissimo (1,3: il bordo cade fuori dal portone) e ombra più sfumata */
faretto({da:[2.3,2.2,-.45],verso:[9,0,-.45],colore:0xffe2b8,intensita:13,angolo:1.3,penombra:1,dalle:18,alle:7,distanza:14,lontano:14,morbida:8});
/* lo stesso dall'arco verso il patio (giro 91, come la luce del giro 54): la sala illuminata rimanda fuori la luce delle applique; con le ombre
   sedie, bidoni e scala fanno ombra sul pavimento del patio (foto di Francesco di sera). Ottava luce con le ombre: il programma più pesante
   arriva a 14 texture su 16 */
/* giro 93: ombre un po' più morbide (4) sul patio e sul piazzale. Il fascio della porticina parte dal centro della sala con il cono largo:
   prima, vicino al portone e stretto, sul portone si vedeva il cerchio del faro; ora la sua forma la fa solo il vano della porticina */
faretto({da:[-.4,2.3,0],verso:[-6.5,0,.02],colore:0xffe4c0,intensita:45,angolo:.7,penombra:.8,dalle:18,alle:7,distanza:12,lontano:12,morbida:8});
allOra(h=>{const on=h>=18||h<7;riemp.forEach(r=>{r.intensity=on?LUCE.riempi:0});FOTO.forEach(o=>{o.material.emissiveIntensity=on?LUCE.foto:0});pav.emissiveIntensity=on?LUCE.pav:0;NOTTE_PAV.value=on?LUCE.pav:0;
  vetro.emissiveIntensity=on?3:0;M.sporca?.()});
/* il muro dell'arco è anche del patio (giro 98, come nel patio): con la camera dal lato della zona forni sfuma con lo zoom e lascia vedere il patio */
[...S.children].forEach(o=>{if(o.userData.lati?.includes('arco'))M.esterno?.(o,['patio','zona-forni'],'muro')})
}
