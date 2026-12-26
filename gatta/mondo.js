/* ===== MONDO DELLA GATTA: con cosa si scontra Totore (gatta/, giro 100).
   Niente motore fisico: i pezzi della mappa restano quelli disegnati, e per ognuno three-mesh-bvh costruisce (solo quando la gatta
   ci si avvicina) un albero dei suoi triangoli, che rende veloci sul telefono i due controlli che servono:
   - urta(): la capsula della gatta contro i triangoli vicini, spinta fuori lungo la normale (pavimento, sedie, tavoli, ripiani, muri);
   - raggio(): un raggio tra la gatta e la camera (camera che non entra nei muri, muri che sfumano).
   I pezzi non si spostano: per ognuno si tengono la matrice del mondo, la sua inversa e il riquadro nel mondo.
   I modelli che arrivano dopo l'apertura entrano con aggiorna(). ===== */
import {MeshBVH,ExtendedTriangle} from 'three-mesh-bvh';

export function creaMondo(T,S,{escludi=()=>false,tolti=new Map()}={}){
  const pezzi=[],visti=new Set(),extra={};   /* extra: gli oggetti grandi che si muovono (fisica.js) */
  const tri=new ExtendedTriangle(),seg=new T.Line3(),bW=new T.Box3(),bL=new T.Box3(),pT=new T.Vector3(),pC=new T.Vector3(),d=new T.Vector3(),
    m=new T.Matrix4(),ray=new T.Ray(),rL=new T.Ray(),n=new T.Vector3();
  /* materiale "pieno"? Fasci di luce finti, piastre invisibili delle porte, vetri molto trasparenti: la gatta ci passa */
  const pieno=mat=>[].concat(mat).some(x=>x&&x.visible!==false&&x.blending===T.NormalBlending&&!(x.transparent&&(x.userData.op0??x.opacity)<.6)&&x.colorWrite!==false);
  function aggiungi(o,mw){const via=tolti.get(o),g=via?senzaMobili(o,via):o.geometry;if(!g.boundingBox)g.computeBoundingBox();
    const box=g.boundingBox.clone().applyMatrix4(mw);
    /* cielo e terreno lontano: riquadri enormi che non servono (il terreno lontano è piatto: lo fa FONDO in gioco.js); quello vicino,
       con le sue pendenze, sì (terreno, in prova/stanze/esterno.js, giro 116) */
    const sz=box.getSize(d);if((sz.x>120||sz.z>120)&&!o.userData.terreno)return;
    pezzi.push({o,g,mw,inv:mw.clone().invert(),box})}
  /* mesh con oggetti che possono cadere (riconosci.js): qui entra senza quelli, che vanno a fisica.js; la mesh disegnata non cambia */
  function senzaMobili(o,via){const g=new T.BufferGeometry(),I=o.geometry.index?.array,L=[];for(let t=0;t<via.length;t++)if(!via[t])for(let c=t*3;c<t*3+3;c++)L.push(I?I[c]:c);
    /* copia delle posizioni: quelle disegnate possono cambiare quando un oggetto si stacca */
    g.setAttribute('position',new T.BufferAttribute(o.geometry.attributes.position.array.slice(),3));g.setIndex(L);return g}
  /* raccoglie i pezzi della scena non ancora visti (anche delle stanze non ancora accese: si scontrano lo stesso) */
  function aggiorna(){S.updateMatrixWorld(true);let nuovi=0;
    S.traverse(o=>{if(!o.isMesh||visti.has(o)||o.userData.contesto)return;   /* contesto: alberi e case attorno (giro 117) */
      visti.add(o);if(tolti.has(o)&&tolti.get(o).every(x=>x))return;
      if(o.visible===false||o.isSkinnedMesh||escludi(o)||!o.geometry?.attributes?.position||!pieno(o.material)&&!/^vetri_/.test(o.name))return;   /* vetri_…: ante e vetrine, solide */
      if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);aggiungi(o,new T.Matrix4().multiplyMatrices(o.matrixWorld,m))}}
      else aggiungi(o,o.matrixWorld.clone());nuovi++});
    return nuovi}
  /* oggetti riconosciuti più tardi: le loro mesh si rifanno senza */
  function rifai(t){for(const [o,v] of t){tolti.set(o,v);visti.delete(o);for(let i=pezzi.length;i--;)if(pezzi[i].o===o)pezzi.splice(i,1)}aggiorna()}
  const albero=p=>p.g.boundsTree||(p.g.boundsTree=new MeshBVH(p.g,{indirect:true,targetLeafSize:12,verbose:false}));
  /* capsula (segmento a-b, raggio r, coordinate del mondo): la sposta fuori dai triangoli che tocca.
     Ritorna i contatti {n: direzione della spinta, y: quota del punto toccato} */
  function urta(a,b,r){const contatti=[];seg.start.copy(a);seg.end.copy(b);
    bW.makeEmpty();bW.expandByPoint(a);bW.expandByPoint(b);bW.expandByScalar(r);
    for(const p of pezzi){if(!p.box.intersectsBox(bW))continue;
      bL.copy(bW).applyMatrix4(p.inv);
      albero(p).shapecast({intersectsBounds:bb=>bb.intersectsBox(bL),
        intersectsTriangle:t=>{tri.a.copy(t.a).applyMatrix4(p.mw);tri.b.copy(t.b).applyMatrix4(p.mw);tri.c.copy(t.c).applyMatrix4(p.mw);tri.needsUpdate=true;
          const dist=tri.closestPointToSegment(seg,pT,pC);if(dist>=r)return false;
          if(dist>1e-6)d.subVectors(pC,pT).divideScalar(dist);else{tri.getNormal(d);if(d.dot(pC.sub(seg.getCenter(n)))<0)d.negate()}
          const k=r-dist;
          /* appoggio (normale verso l'alto): si spinge solo in su, così su un pavimento storto la gatta non scivola di lato */
          if(d.y>.55){const s=k/d.y;seg.start.y+=s;seg.end.y+=s}
          else{seg.start.addScaledVector(d,k);seg.end.addScaledVector(d,k)}
          contatti.push({n:d.clone(),y:pT.y,o:p.o});return false}})}
    extra.urta?.(seg,r,contatti);a.copy(seg.start);b.copy(seg.end);return contatti}
  /* i triangoli dei pezzi che toccano un riquadro del mondo (oggetti che cadono) */
  const tA=new T.Vector3(),tB=new T.Vector3(),tC=new T.Vector3();
  function triangoli(box,f){for(const p of pezzi){if(!p.box.intersectsBox(box))continue;bL.copy(box).applyMatrix4(p.inv);
    albero(p).shapecast({intersectsBounds:bb=>bb.intersectsBox(bL),intersectsTriangle:t=>{if(bL.intersectsTriangle(t))f(tA.copy(t.a).applyMatrix4(p.mw),tB.copy(t.b).applyMatrix4(p.mw),tC.copy(t.c).applyMatrix4(p.mw));return false}})}}
  /* raggio da o lungo dir (normalizzata) fino a lontano: tutti i colpi, dal più vicino */
  function raggio(o,dir,lontano){ray.set(o,dir);const out=[];
    bW.makeEmpty();bW.expandByPoint(o);bW.expandByPoint(n.copy(o).addScaledVector(dir,lontano));
    for(const p of pezzi){if(!p.box.intersectsBox(bW))continue;
      rL.copy(ray).applyMatrix4(p.inv);
      for(const h of albero(p).raycast(rL,T.DoubleSide)){const pw=h.point.applyMatrix4(p.mw),dd=pw.distanceTo(o);if(dd<=lontano)out.push({d:dd,o:p.o,p:pw})}}
    extra.raggio?.(o,dir,lontano,out);return out.sort((x,y)=>x.d-y.d)}
  aggiorna();
  /* prepara gli alberi delle collisioni, a pezzi: ritorna true quando sono finiti. Farli al primo avvicinamento costava uno scatto (43 ms il più grande) */
  function prepara(ms){const t=performance.now();for(const p of pezzi)if(!p.g.boundsTree){albero(p);if(performance.now()-t>ms)return false}return true}
  return {pezzi,prepara,aggiorna,rifai,urta,raggio,triangoli,extra}}
