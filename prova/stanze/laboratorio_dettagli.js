/* Finiture da vicino: scaffale, spianatrice e tornio alto del Laboratorio (giro 162), arredi del Deposito (giro 163). Un'immagine sola, lab_dettagli.webp, tutta disegnata da tools/dettagli_lab.py:
   acciaio sporco di argilla, montanti forati, ripiani, etichette inventate, tela. Un materiale solo; con soloMio() un clone, per i ripiani che si accendono da soli.
   foglio() prepara un pezzo piatto o curvo con la sua cella; mesh(gruppo, elenco) li unisce. */
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
/* cella: x, y, larghezza, altezza in punti nell'immagine da 1024 */
const DET={acciaio:[0,0,512,512],piatto:[512,0,256,256],tela:[768,0,256,256],sm0:[512,256,128,128],sm1:[640,256,128,128],sm2:[768,256,128,128],losanghe:[896,256,128,128],ente:[512,384,128,128],righe:[640,384,128,128],festa:[768,384,128,128],grigia:[896,384,128,128],
  montante:[0,512,64,512],trave:[64,512,448,64],ripiano:[64,576,448,224],taglio:[64,800,448,16],blu:[512,512,256,256],fascia:[768,512,256,128],scatola:[768,640,128,64],scritta:[896,640,128,64],zigrino:[768,704,128,64],quadrante:[896,704,128,64],
  /* per il Deposito (giro 163) */
  cartone:[512,768,128,128],cartone2:[640,768,128,128],cartonet:[768,768,128,64],poli:[768,832,128,64],righe_c:[896,768,128,64],damasco:[896,832,128,64],osb:[512,896,128,128],sacco:[640,896,128,128],tavolo:[768,896,128,128],pelle:[896,896,128,128],vaso:[288,816,128,104]};
export default function dettagli(M,illumina){
  const {THREE,texture,comune:{std}}=M,m4=new THREE.Matrix4(),eu=new THREE.Euler();let MAT=null;
  const mat=()=>MAT??=illumina(std({map:texture('lab_dettagli.webp',{metri:1}),roughness:.5})),
    /* le coordinate 0-1 della forma vanno nella cella k, o in una sua parte r = [u0, v0, u1, v1] (v dal basso) */
    su=(g,k,r=[0,0,1,1])=>{g=g.index?g.toNonIndexed():g;const [x,y,w,h]=DET[k],u=g.attributes.uv,b=1.5;for(let i=0;i<u.count;i++){const a=r[0]+(r[2]-r[0])*u.getX(i),c=r[1]+(r[3]-r[1])*u.getY(i);u.setXY(i,(x+b+a*(w-2*b))/1024,1-(y+b+(1-c)*(h-2*b))/1024)}return g},
    metti=(g,x,y,z,giro)=>{const [ry=0,rx=0,rz=0]=[].concat(giro||0);return g.applyMatrix4(m4.makeRotationFromEuler(eu.set(rx,ry,rz,'YXZ')).setPosition(x,y,z))},
    /* piatto w x h, centro in (x, y, z), guarda verso +z prima di girare */
    foglio=(k,w,h,x,y,z,rot,r)=>metti(su(new THREE.PlaneGeometry(w,h),k,r),x,y,z,rot),
    /* etichetta attorno a un barattolo: raggio, altezza, quanto gira (a), rivolta verso +z girata di ry; y dal basso */
    curva=(k,R,h,x,y,z,ry=0,a=2,r)=>metti(su(new THREE.CylinderGeometry(R,R,h,14,1,true,-a/2,a),k,r),x,y+h/2,z,[ry]),
    mesh=(g,L,suo=false,ombra=true)=>{const o=new THREE.Mesh(mergeGeometries(L.map(q=>{const s=new THREE.BufferGeometry();['position','normal','uv'].forEach(a=>s.setAttribute(a,q.attributes[a]));return s})),suo?mat().clone():mat());o.receiveShadow=true;o.castShadow=ombra;g.add(o);return o};
  return{su,metti,foglio,curva,mesh}}
