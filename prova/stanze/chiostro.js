/* Chiostro (giro 204): forma misurata sullo scan del 30 dicembre 2026 e foto dello scan stese sopra, pezzo per pezzo (tools/chiostro/modello.py e cuoci.py,
   metodo docs/METODO-SCAN.md; nessuna persona). La luce delle foto è quella vera, quindi i materiali la mostrano così com'è: il sole della mappa si aggiunge,
   di sera si spegne. Per cambiare qualcosa si cambia modello.py e si rilancia cuoci.py. Coordinate in stanze/chiostro.js, misure in docs/stanze/chiostro.md */
export default {id:'chiostro',soloLuci:['sole'],titolo:'Chiostro',tieni:['oggetti'],lati:[{id:'su',n:[0,1,0],d:3}],
  viste:{occhio:{p:[-2.9,1.6,.2],t:[5,2,-2.5]}},costruisci};
const DIR=new URL('../modelli/chiostro/',import.meta.url).href,V=new URL(import.meta.url).search;
const dati=Promise.all([fetch(DIR+'chiostro.json'+V).then(r=>r.json()),fetch(DIR+'chiostro.bin'+V).then(r=>r.arrayBuffer())]);
const [PEZZI,BIN]=await dati;

function costruisci(M){
const {THREE,S,metti,foto,TSL:T,allOra,modello}=M,{vec3,float,mix}=T;
/* di giorno la foto; di sera resta poca luce di cielo nel cortile e un po' di luce calda sotto il portico */
const SERA=T.uniform(0);allOra(h=>{SERA.value=Math.max(0,Math.min(1,h-17.5),Math.min(1,7-h))});
/* il motore passa i colori nella curva ACES: qui si fa la strada al contrario, perché sullo schermo torni il colore della foto */
const inversa=y=>{const a=float(1).sub(y.mul(.983729)),b=float(.0245786).sub(y.mul(.432951)),c=y.mul(-.238081).sub(.0000905);return b.negate().add(b.mul(b).sub(a.mul(c).mul(4)).sqrt()).div(a.mul(2)).mul(.6)};
/* sul computer c'è l'alone sulle alte luci (bloom, da 0,88 in su): i muri bianchi restano appena sotto, o il cortile si riempie di nebbia */
const CHIARO=matchMedia('(pointer:coarse)').matches||innerWidth<700?[1.10,.94]:[.90,.735];
const MAT={},materiale=(at)=>MAT[at]||=(()=>{const m=new THREE.MeshStandardNodeMaterial({map:foto('chiostro_'+at+'.webp'),roughness:1,side:THREE.DoubleSide});m.name='chiostro '+at;
  const c0=T.materialColor.rgb,
    /* grana fine della pietra (tufo_diff, già nella mappa): da vicino la foto, 150 punti al metro, da sola sembra sfocata */
    P=T.positionWorld.mul(1/.7),N=T.normalWorld.abs(),uv=T.select(N.y.greaterThan(.6),P.xz,T.select(N.x.greaterThan(N.z),P.zy,P.xy)),gr=T.texture(M.texture('tufo_diff.jpg',{metri:1.4}),uv).g,
    c=c0.mul(gr.div(.61).sub(1).mul(at==='cortile'?mix(.25,.9,T.smoothstep(.55,.9,N.y)):at==='alto'?.5:.25).add(1)),notte=at==='portico'?vec3(.34,.22,.11):vec3(.060,.070,.092);
  m.emissiveNode=mix(inversa(c.mul(CHIARO[0]).min(CHIARO[1])),c.mul(notte),SERA);m.aoNode=float(0);
  m.normalNode=T.bumpMap(gr.mul(.0025));
  /* il sole della mappa si aggiunge solo nel cortile aperto: sotto il portico la luce è già tutta nella foto */
  const q=M.posStanza,aperto=T.step(-3.62,q.x).mul(T.step(q.x,6.72)).mul(T.step(-5.75,q.z)).mul(T.step(q.z,.98)).max(T.step(3.95,q.y));m.colorNode=T.vec4(c0.mul(aperto).mul(.8),1);return m})();
PEZZI.forEach(p=>{const g=new THREE.BufferGeometry(),q=new Uint16Array(BIN,p.pos,p.v*3),P=new Float32Array(p.v*3),uv=new Uint16Array(BIN,p.uv,p.v*2),U=new Float32Array(p.v*2),n=new Int8Array(BIN,p.nor,p.v*3),N=new Float32Array(p.v*3);
  for(let i=0;i<P.length;i++){P[i]=p.o[i%3]+q[i]/65535*p.d[i%3];N[i]=n[i]/127}for(let i=0;i<U.length;i++)U[i]=uv[i]/65535;
  g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));
  g.setIndex(new THREE.BufferAttribute(p.v>65535?new Uint32Array(BIN,p.ind,p.t*3):new Uint16Array(BIN,p.ind,p.t*3),1));
  const o=metti(S,g,materiale(p.atlante));if(p.strato==='su')M.lato(o,'su');
  if(p.strato==='pozzo'||p.strato==='nicchia'){o.userData.k=p.strato;M.selezionabile?.(o,p.strato)}});
/* l'erba sul ceppo del pozzo, tra i rocchi e ai piedi dei muri (foto 59, 126 e 134): il modello che la mappa ha già */
{let q=5;const r=()=>(q=q*16807%2147483647)/2147483647,E=[[-.72,.36,-1.22,1.9],[-.66,.34,-1.30,1.5],[3.98,.05,-4.62,1.3],[2.86,.03,-4.38,1.1],[4.45,.06,-5.22,1.2],[5.3,.07,-5.2,1.1],[-3.15,.0,-4.55,1.3],[-2.95,.0,-4.9,1.1],[-1.9,.0,-2.75,1.2],[-1.45,.0,-2.95,1.1],[-2.2,.0,-3.15,1.1],[.2,.03,-.75,1.0],[-3.1,.0,-2.4,1.0]];
for(let c=0;c<3;c++)modello('weed_plant_02',m=>{[...m.children].forEach((o,i)=>{const e=E[c*5+i];if(!e)return o.removeFromParent();o.position.set(e[0],e[1],e[2]);o.rotation.set(0,r()*6.3,0);o.scale.setScalar(e[3]*(.55+r()*.25));[].concat(o.material).forEach(q=>{if(!q.userData.chiostro){q.userData.chiostro=true;q.emissiveNode=T.materialColor.rgb.mul(vec3(1.5,1.9,1.1)).mul(mix(1,.06,SERA))}})})})}
}
