/* Il catalogo dell'app «Arreda la sala Lab»: cosa si può aggiungere (TIPI) e cosa c'è già nella sala (ESISTENTI).
   k: 't' sta a terra, 'm' appeso al muro, 'a' si appoggia (mensole, mobili, tavoli o terra).
   g: misure; c: colori [nome, colore]; p: stima in euro per ogni misura (0 = fatto dai soci); piani(g): superfici dove appoggiare [quota, x da, x a, z da, z a].
   I mobili hanno il retro in z 0 e il fronte verso +z; retro:1 vuol dire che si accostano al muro da soli */
import * as THREE from 'three';
import * as O from './oggetti.js';
import {DISEGNI} from './disegni.js';
const {a,box,cil,su,tubo,tornito,liscio,gruppo,ombra,M,SM,CER,VASI,PIANTE,ATT,inVaso,mat}=O,PI=Math.PI;
const fila=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const LEGNI=[['Legno chiaro','#dcbf91'],['Bianco','#e9e5da'],['Noce','#76492a'],['Salvia','#7d9077'],['Blu','#35506b'],['Terracotta','#a8583a'],['Giallo','#cf9f3e'],['Nero','#2b2b2d']],
  SMALTI=[['Bianco','#d9d3c4'],['Verde','#2c6349'],['Blu','#24457f'],['Ocra','#b07c2f'],['Terracotta','#9c5a3b'],['Nero','#23211f'],['Celeste','#7f9fa9']],
  POT=[['Cotto','#a35c39'],['Bianco','#d9d3c4'],['Blu','#24457f'],['Verde','#2c6349'],['Ocra','#b07c2f']],
  STOFFE=[['Ruggine','#94492d'],['Verde','#4a5f45'],['Crudo','#c9bd9f'],['Ocra','#a8782e'],['Blu','#35506b'],['Grigio','#7d7f7d'],['Rosa antico','#b98476']];
const hex=(L,c)=>new THREE.Color(L[c]?.[1]??L[0][1]).getHex(),legno=c=>c?M.tinta(hex(LEGNI,c),.55):M.ply(),sm=c=>hex(SMALTI,c),st=c=>hex(STOFFE,c),vaso=(r,h,c)=>c?VASI.smaltato(r,h,hex(POT,c)):VASI.cotto(r,h);
const pomo=(x,y,z)=>su(new THREE.SphereGeometry(.013,12,8),M.ferro(),x,y,z),foro=(x,y,z)=>su(new THREE.CylinderGeometry(.016,.016,.004,18),M.tinta(0x2a1c10,1),x,y,z,0,PI/2);
const piedi=(w,d,h,m)=>[[-1,0],[1,0],[-1,1],[1,1]].map(([i,j])=>cil(.016,h,m,i*(w/2-.05),0,j?d-.05:.05,.022));
const SUB=Object.keys(DISEGNI),NSUB=SUB.map(k=>[DISEGNI[k],'#d8a24a']);
/* tinta a calce: moltiplica il muro, così restano le macchie e l'intonaco */
const CALCE=new Map(),calce=(f,c)=>{let m=CALCE.get(c);if(!m){m=new THREE.MeshBasicMaterial({color:c,blending:THREE.MultiplyBlending,premultipliedAlpha:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:-8});m.name='calce'+c;m.userData={ombra:1,calce:1};CALCE.set(c,m)}const o=new THREE.Mesh(new THREE.ShapeGeometry(f,48),m);o.userData={ombra:1,calce:1};o.position.z=.002;return o};
const TINTE=[['Terracotta','#c8714a'],['Verde','#a9bd98'],['Ocra','#dcb467'],['Celeste','#a9c3c9'],['Rosa antico','#d9aa98'],['Blu polvere','#8ea2bd'],['Salvia scuro','#8a9f7c'],['Sabbia','#dccaa6']];
const rett=(w,h)=>{const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,h);s.lineTo(-w/2,h);return s},arco=(w,h)=>{const s=new THREE.Shape(),r=w/2;s.moveTo(-r,0);s.lineTo(r,0);s.lineTo(r,h-r);s.absarc(0,h-r,r,0,PI,false);s.lineTo(-r,0);return s};

/* ---------- mobili ---------- */
const credenza=(w,h,d,n,c)=>{const m=legno(c),k=.1,p=(w-.04)/n;return gruppo(box(w,.025,d,m,0,h-.025,d/2),box(w,.02,d-.02,m,0,k,d/2),box(.02,h-k-.025,d-.02,m,-w/2+.01,k,d/2-.01),box(.02,h-k-.025,d-.02,m,w/2-.01,k,d/2-.01),box(w-.04,h-k-.045,.01,m,0,k+.02,.01),fila(n,i=>[box(p-.006,h-k-.056,.018,m,-w/2+.02+p*(i+.5),k+.024,d-.014),pomo(-w/2+.02+p*(i+.5)+(i%2?-1:1)*(p/2-.05),h-.16,d+.004)]),piedi(w,d,k,M.pino()),ombra(w*1.12,d*1.7,0,d*.6,.004,.6))};
const cassettiera=(w,h,d,n,c)=>{const m=legno(c),k=.09,q=(h-k-.03)/n;return gruppo(box(w,.022,d,m,0,h-.022,d/2),box(w,h-k-.022,d-.02,m,0,k,d/2-.01),fila(n,i=>[box(w-.03,q-.008,.018,m,0,k+.004+q*i,d-.012),foro(0,k+q*(i+.72),d-.002)]),piedi(w,d,k,M.pino()),ombra(w*1.2,d*1.7,0,d*.6,.004,.6))};
const cubi=(co,ri,c,l=.36,d=.33)=>{const m=legno(c),w=co*l+.02,h=ri*l+.02;return gruppo(fila(co+1,i=>box(.02,h,d,m,-w/2+.01+i*l,0,d/2)),fila(ri+1,i=>box(w,.02,d,m,0,i*l,d/2)),box(w-.02,h-.01,.006,m,0,.005,.006),ombra(w*1.12,d*1.8,0,d*.6,.004,.6))};
const pianiCubi=(co,ri,l=.36)=>fila(ri+1,i=>[i*l+.02,-co*l/2+.02,co*l/2-.02,.04,.31]).reverse();
const vetrina=(w,h,d,c)=>{const m=legno(c),v=mat('vetro',{color:0xdfeaea,transparent:true,opacity:.16,roughness:.05,depthWrite:false});return gruppo(box(w,.45,d,m,0,0,d/2),box(w,.03,d,m,0,h-.03,d/2),[[-1,.012],[1,.012],[-1,d-.012],[1,d-.012]].map(([i,z])=>box(.024,h-.48,.024,m,i*(w/2-.012),.45,z)),box(w-.02,h-.46,.006,m,0,.44,.005),fila(2,i=>box(w-.05,.012,d-.05,m,0,.86+i*.4,d/2)),[0,1].map(i=>[box(w/2-.006,.4,.016,m,(i-.5)*w/2,.03,d),pomo((i-.5)*.1,.3,d+.012)]),box(w-.05,h-.5,.004,v,0,.46,d-.006),ombra(w*1.15,d*1.8,0,d*.6,.004,.6))};
const carrello=(c)=>{const m=c?M.tinta(hex(LEGNI,c),.45):M.ply(),f=M.ferro();return gruppo(fila(3,i=>[box(.56,.016,.38,m,0,.14+i*.31,.2),[[0,.39],[0,.01]].map(([,z])=>box(.56,.05,.006,m,0,.156+i*.31,z))]),[[-.28,.02],[.28,.02],[-.28,.38],[.28,.38]].map(([x,z])=>[box(.018,.74,.018,f,x,.08,z),su(new THREE.CylinderGeometry(.035,.035,.02,16),M.tinta(0x222222,.7),x,.036,z,0,0,PI/2)]),tubo([[-.28,.8,.02],[-.28,.86,.02],[.28,.86,.02],[.28,.8,.02]],.01,f,24),ombra(.75,.6,0,.2,.004,.55))};
const ferro=(w,h,d,n)=>{const z=mat('zinco',{color:0x9fa3a4,roughness:.5,metalness:.35});return gruppo(fila(n,i=>box(w,.03,d,z,0,.1+i*(h-.13)/(n-1),d/2)),[[-1,0],[1,0],[-1,1],[1,1]].map(([i,j])=>box(.03,h,.03,z,i*(w/2-.015),0,j?d-.015:.015)),ombra(w*1.1,d*1.7,0,d*.6,.004,.55))};
const tavolo=(w,d,h,c)=>{const L=M.pino();return gruppo(box(w,.03,d,legno(c),0,h-.03,d/2),box(w-.12,.08,.02,L,0,h-.11,.06),box(w-.12,.08,.02,L,0,h-.11,d-.06),[[-1,0],[1,0],[-1,1],[1,1]].map(([i,j])=>box(.055,h-.03,.055,L,i*(w/2-.05),0,j?d-.05:.05)),ombra(w*1.1,d*1.25,0,d/2,.004,.5))};
const sedia=c=>{const m=legno(c),L=M.pino();return gruppo(box(.42,.025,.42,m,0,.44,.22,0,.01),[[-.18,.04],[.18,.04]].map(([x,z])=>box(.032,.84,.032,L,x,0,z)),[[-.18,.4],[.18,.4]].map(([x,z])=>box(.032,.44,.032,L,x,0,z)),[.58,.72].map(y=>box(.34,.07,.018,m,0,y,.035)),ombra(.65,.65,0,.22,.004,.5))};
const poltrona=c=>{const s=M.tinta(st(c),.95),b=(w,h,d,x,y,z,r=.05)=>su(new O.Tondo(w,h,d,4,r),s,x,y,z);return gruppo(b(.58,.16,.56,0,.36,.36),b(.58,.5,.14,0,.6,.1),b(.1,.32,.58,-.33,.42,.34),b(.1,.32,.58,.33,.42,.34),piedi(.66,.62,.27,M.pino()),ombra(.95,.95,0,.35,.004,.6))};
const lampada=c=>{const l=mat('paralume',{color:0xf1dfb8,emissive:0xe8b868,emissiveIntensity:.5,roughness:.9,side:THREE.DoubleSide});return gruppo(cil(.13,.02,M.ferro(),0,0,0),cil(.01,1.42,M.ferro(),0,.02,0),su(new THREE.CylinderGeometry(.13,.2,.26,32,1,true),c?M.tinta(st(c-1),.9,{side:THREE.DoubleSide}):l,0,1.5,0),ombra(.42,.42,0,0,.004,.5))};
const paravento=c=>gruppo(fila(3,i=>{const p=box(.5,1.6,.025,legno(c),0,0,0);return a(gruppo(p),(i-1)*.47,0,.1+(i%2?.09:0),i===0?.38:i===2?-.38:0)}),ombra(1.7,.7,0,.12,.004,.5));
const specchio=r=>gruppo(su(new THREE.CylinderGeometry(r,r,.02,48),M.pino(),0,0,.012,0,PI/2),su(new THREE.CircleGeometry(r-.025,48),mat('specchio',{color:0xcfd6d4,roughness:.06,metalness:.9,envMapIntensity:2.2}),0,0,.024),ombra(r*2.4,r*2.5,.01,.003,-.03,.5,true));
const orologio=c=>gruppo(su(new THREE.CylinderGeometry(.16,.16,.03,40),M.smalto(sm(c)),0,0,.016,0,PI/2),su(new THREE.CircleGeometry(.14,40),M.tinta(0xf3efe4,.6),0,0,.034),fila(12,i=>{const t=i*PI/6;return su(new THREE.BoxGeometry(.006,.018,.002),M.ferro(),Math.sin(t)*.12,Math.cos(t)*.12,.037,0,0,-t)}),su(new THREE.BoxGeometry(.008,.08,.002),M.ferro(),-.018,.03,.041,0,0,.6),su(new THREE.BoxGeometry(.006,.11,.002),M.ferro(),.035,.035,.045,0,0,-.8),ombra(.42,.42,.01,.003,-.03,.45,true));
const pannelloPieno=(w,c)=>{const P=gruppo(O.pannello(w,1.22,c?LEGNI[c][1]:null)),x0=w/2-.15,met=(o,x,y)=>P.add(a(o,x,y,.05),O.piolo(x,y));[ATT.mattarello,ATT.mattarello,()=>ATT.spatola(0),()=>ATT.spatola(1),()=>ATT.spatola(0),ATT.miretta,ATT.miretta,ATT.miretta,ATT.tagliafilo,ATT.calibro].forEach((f,i)=>met(f(),x0-i*.1-(i>8?.08:0)-(i>7?.05:0),.47));P.add(a(gruppo(box(.9,.018,.14,M.pino(),0,0,.07),box(.9,.03,.008,M.pino(),0,.018,.137)),w/2-.55,-.47,.048),a(ATT.barattolo(SM.bianco,1),w/2-.2,-.452,.118),a(ATT.barattolo(SM.verde,2),w/2-.33,-.452,.118),a(ATT.barattolo(SM.ocra,3),w/2-.46,-.452,.118),a(ATT.spugna(),w/2-.62,-.452,.118));return P};
const mensolaB=(l,p,c)=>O.mensola(l,p,c?M.tinta(hex(LEGNI,c),.5):M.pino());
const cubo=c=>gruppo(box(.36,.018,.24,legno(c),0,-.18,.12),box(.36,.018,.24,legno(c),0,.162,.12),box(.018,.324,.24,legno(c),-.171,-.162,.12),box(.018,.324,.24,legno(c),.171,-.162,.12),ombra(.46,.5,0,.003,-.05,.5,true));
const fioriera=c=>{const w=.9,h=.34;return gruppo(box(w,h,.3,legno(c),0,0,.15),box(w-.05,.01,.25,M.grezzo(0x3a2a1e),0,h-.004,.15),a(PIANTE.aspidistra(.5,41,12),-.28,h,.15),a(PIANTE.falangio(.24,42),.02,h,.15),a(PIANTE.calatea(.42,43,12),.29,h,.15),ombra(w*1.1,.55,0,.17,.004,.55))};
const grembiuli=()=>gruppo(box(.62,.09,.02,M.pino(),0,-.045,.012),O.piolo(.18,0,.07),O.piolo(-.18,0,.07),a(ATT.grembiule(0x35506b),.18,.02,.03),a(ATT.grembiule(0x94492d),-.18,.02,.035));
const piattiG=(n,s)=>{const P=[[-.62,.0,.13],[-.28,.2,.17],[.06,-.03,.12],[.4,.18,.16],[.76,.0,.13],[-.9,.22,.12],[1.05,.2,.14],[-.1,.5,.13],[.62,.5,.12]].slice(0,n);return gruppo(P.map(([x,y,r],i)=>a(gruppo(O.piatto(r,i+s),ombra(r*2.5,r*2.6,.01,.002,-.03,.5,true)),x,y,0)))};

const SML=['Piccola','Media','Grande'];
/* imbiancatura: circa 100 m² in due mani, con stucco e fondo antimuffa (stima) */
export const IMBIANCA={n:'Imbiancare le pareti',p:150};
export const CATEGORIE=[['con','Dal convento'],['mur','Muri'],['mob','Mobili'],['sca','Scaffali'],['vet','Vetrine'],['tav','Tavoli'],['sed','Sedute'],['pia','Piante'],['men','Mensole'],['cer','Ceramiche'],['qua','Quadri'],['att','Attrezzi'],['tes','Luci e tessili']];
export const TIPI={
/* mobili */
credenza:{n:'Credenza',cat:'mob',k:'t',retro:1,g:['90 cm','120 cm','160 cm'],c:LEGNI,p:[130,170,220],f:(g,c)=>credenza([.9,1.2,1.6][g],.8,.4,[2,3,4][g],c),piani:g=>[[.8,...[[-.43,.43],[-.58,.58],[-.78,.78]][g],.04,.37]]},
mobiletto:{n:'Mobiletto',cat:'mob',k:'t',retro:1,g:['Basso 60 cm','Alto 120 cm'],c:LEGNI,p:[70,110],f:(g,c)=>credenza(.45,[.6,1.2][g],.36,1,c),piani:g=>[[[.6,1.2][g],-.2,.2,.04,.33]]},
cassettiera:{n:'Cassettiera',cat:'mob',k:'t',retro:1,g:['3 cassetti','5 cassetti'],c:LEGNI,p:[110,160],f:(g,c)=>cassettiera(.6,[.66,1.02][g],.42,[3,5][g],c),piani:g=>[[[.66,1.02][g],-.28,.28,.04,.39]]},
libreria:{n:'Libreria a cubi',cat:'sca',k:'t',retro:1,g:['2 × 2','2 × 4','4 × 2','4 × 4'],c:LEGNI,p:[60,110,110,190],f:(g,c)=>cubi([2,2,4,4][g],[2,4,2,4][g],c),piani:g=>pianiCubi([2,2,4,4][g],[2,4,2,4][g])},
vetrina:{n:'Vetrina',cat:'vet',k:'t',retro:1,c:LEGNI,p:[240],f:(g,c)=>vetrina(.8,1.7,.38,c),piani:()=>[[1.7,-.38,.38,.03,.35],[1.272,-.36,.36,.05,.33],[.872,-.36,.36,.05,.33],[.45,-.36,.36,.05,.33]]},
scaffale:{n:'Scaffale di metallo',cat:'sca',k:'t',retro:1,g:['Alto 180 cm','Basso 90 cm'],p:[50,35],f:g=>ferro(.9,[1.8,.9][g],.4,[5,3][g]),piani:g=>fila([5,3][g],i=>[.13+i*([1.8,.9][g]-.13)/([5,3][g]-1),-.42,.42,.04,.37]).reverse()},
carrello:{n:'Carrello con ruote',cat:'mob',k:'t',c:LEGNI,p:[60],f:(g,c)=>carrello(c),piani:()=>[[.776,-.25,.25,.04,.36],[.466,-.25,.25,.04,.36],[.156,-.25,.25,.04,.36]]},
tavolo:{n:'Tavolo',cat:'tav',k:'t',g:['100 × 60 cm','140 × 70 cm','180 × 80 cm'],c:LEGNI,p:[90,130,180],f:(g,c)=>tavolo([1,1.4,1.8][g],[.6,.7,.8][g],.75,c),piani:g=>[[.75,-[.47,.67,.87][g],[.47,.67,.87][g],.03,[.57,.67,.77][g]]]},
tavolino:{n:'Tavolino a mosaico',cat:'tav',k:'t',p:[60],f:()=>O.tavolino(.36,.4),piani:()=>[[.402,-.24,.24,-.24,.24]]},
plinto:{n:'Plinto da mostra',cat:'mob',k:'t',g:['Basso 60 cm','Alto 95 cm'],c:[LEGNI[1],LEGNI[0],['Nero','#2b2b2d']],p:[35,45],f:(g,c)=>c===1?gruppo(box(.32,[.6,.95][g],.32,M.ply()),ombra(.6,.6)):O.plinto(.32,[.6,.95][g],c?0x2b2b2d:0xe9e4d8),piani:g=>[[[.6,.95][g],-.13,.13,-.13,.13]]},
paravento:{n:'Paravento',cat:'mob',k:'t',c:LEGNI,p:[90],f:(g,c)=>paravento(c)},
lampada:{n:'Lampada da terra',cat:'tes',k:'t',c:[['Crudo','#f1dfb8'],...STOFFE],p:[45],f:(g,c)=>lampada(c)},
/* sedute */
panca:{n:'Panca contenitore',cat:'sed',k:'t',retro:1,g:['120 cm','180 cm','240 cm'],c:STOFFE,p:[150,220,290],f:(g,c)=>{const l=[1.2,1.8,2.4][g];return O.panca(l,.44,.43,[[0,l-.04,st(c)]])},piani:g=>[[.485,-[.55,.85,1.15][g],[.55,.85,1.15][g],.06,.4]]},
poltrona:{n:'Poltroncina',cat:'sed',k:'t',c:STOFFE,p:[120],f:(g,c)=>poltrona(c)},
sedia:{n:'Sedia',cat:'sed',k:'t',c:LEGNI,p:[35],f:(g,c)=>sedia(c)},
sgabello:{n:'Sgabello',cat:'sed',k:'t',g:['62 cm','45 cm'],c:LEGNI,p:[30,25],f:(g,c)=>O.sgabello([.62,.45][g],c?M.tinta(hex(LEGNI,c),.55):M.pino()),piani:g=>[[[.62,.45][g],-.1,.1,-.1,.1]]},
pouf:{n:'Pouf',cat:'sed',k:'t',c:STOFFE,p:[40],f:(g,c)=>gruppo(su(new O.Tondo(.5,.38,.5,5,.14),M.tinta(st(c),.95),0,.19,0),ombra(.75,.75,0,0,.004,.6))},
cuscino:{n:'Cuscino',cat:'tes',k:'a',c:STOFFE,p:[12],f:(g,c)=>gruppo(su(new O.Tondo(.42,.38,.13,4,.055),M.tinta(st(c),.95),0,.19,-.04,0,-.2))},
/* piante: solo specie non tossiche per i gatti */
kentia:{n:'Kentia',cat:'pia',k:'t',g:['100 cm','130 cm','160 cm'],c:POT,p:[35,50,75],f:(g,c)=>{const r=[.16,.2,.23][g],h=[.28,.36,.42][g];return gruppo(inVaso(vaso(r,h,c),h,PIANTE.kentia([1.15,1.5,1.9][g],[7,1,4][g])),ombra(r*4.6,r*4.6))},raggio:[.18,.23,.26]},
aspidistra:{n:'Aspidistra',cat:'pia',k:'t',g:['60 cm','90 cm'],c:POT,p:[25,35],f:(g,c)=>{const r=[.12,.17][g],h=[.2,.29][g];return gruppo(inVaso(vaso(r,h,c),h,PIANTE.aspidistra([.42,.62][g],[2,8][g],[14,22][g])),ombra(r*4.5,r*4.5))},raggio:[.14,.19]},
fioriera:{n:'Fioriera',cat:'pia',k:'t',retro:1,c:LEGNI,p:[85],f:(g,c)=>fioriera(c)},
calatea:{n:'Calatea',cat:'pia',k:'a',g:['Piccola','Grande'],c:POT,p:[10,25],f:(g,c)=>{const r=[.08,.14][g],h=[.13,.22][g];return gruppo(inVaso(vaso(r,h,c),h,PIANTE.calatea([.26,.5][g],22-g*13,[13,18][g])),ombra(r*3.4,r*3.4))},raggio:[.09,.15]},
falangio:{n:'Falangio',cat:'pia',k:'a',g:['Piccolo','Grande'],c:POT,p:[6,12],f:(g,c)=>{const r=[.08,.13][g],h=[.13,.21][g];return gruppo(inVaso(vaso(r,h,c),h,PIANTE.falangio([.19,.28][g],25)),ombra(r*3.4,r*3.4))},raggio:[.09,.14]},
felce:{n:'Felce di Boston',cat:'pia',k:'a',g:['Piccola','Grande'],c:POT,p:[8,15],f:(g,c)=>{const r=[.08,.14][g],h=[.13,.22][g];return gruppo(inVaso(vaso(r,h,c),h,PIANTE.felce([.19,.36][g],26,[22,32][g])),ombra(r*3.4,r*3.4))},raggio:[.09,.15]},
hoya:{n:'Hoya ricadente',cat:'pia',k:'a',c:POT,p:[12],f:(g,c)=>gruppo(inVaso(vaso(.08,.14,c),.14,PIANTE.cadente(.5,21,9)),ombra(.26,.26)),raggio:[.09]},
peperomia:{n:'Peperomia',cat:'pia',k:'a',c:POT,p:[6],f:(g,c)=>gruppo(inVaso(vaso(.07,.12,c),.12,PIANTE.peperomia(.12,12)),ombra(.24,.24)),raggio:[.08]},
appesa:{n:'Pianta appesa',cat:'pia',k:'m',g:['Felce','Hoya','Falangio'],c:POT.slice(1),p:[28,25,22],y:2.6,f:(g,c)=>O.appeso([()=>PIANTE.felce(.34,4),()=>PIANTE.cadente(.8,16,12),()=>PIANTE.falangio(.27,27,3)][g](),.42,.32,hex(POT,c+1),.12)},
/* mensole */
mensola:{n:'Mensola',cat:'men',k:'m',g:['60 cm','90 cm','120 cm','150 cm','200 cm','300 cm'],c:LEGNI,p:[18,22,28,35,45,60],y:1.6,f:(g,c)=>mensolaB([.6,.9,1.2,1.5,2,3][g],.25,c),piani:g=>{const l=[.6,.9,1.2,1.5,2,3][g]/2-.03;return[[0,-l,l,.05,.23]]}},
mensolaq:{n:'Mensola per quadri',cat:'men',k:'m',g:['90 cm','150 cm'],c:LEGNI,p:[15,22],y:1.5,f:(g,c)=>{const l=[.9,1.5][g];return gruppo(box(l,.02,.11,legno(c),0,-.02,.058),box(l,.035,.01,legno(c),0,0,.11),ombra(l*1.02,.2,0,.003,-.08,.4,true))},piani:g=>[[0,-[.42,.72][g],[.42,.72][g],.04,.07]]},
cubo:{n:'Cubo a muro',cat:'men',k:'m',c:LEGNI,p:[20],y:1.5,f:(g,c)=>cubo(c),piani:()=>[[.18,-.16,.16,.05,.2],[-.162,-.14,.14,.05,.2]]},
/* ceramiche */
bottiglia:{n:'Bottiglia',cat:'cer',k:'a',g:SML,c:SMALTI,p:[0,0,0],f:(g,c)=>gruppo(CER.bottiglia([.2,.28,.38][g],sm(c)),ombra(.18+g*.05,.18+g*.05))},
vaso:{n:'Vaso tondo',cat:'cer',k:'a',g:SML,c:SMALTI,p:[0,0,0],f:(g,c)=>gruppo(CER.panciuto([.16,.23,.34][g],sm(c)),ombra(.2+g*.08,.2+g*.08))},
anfora:{n:'Anfora',cat:'cer',k:'a',g:SML,c:SMALTI,p:[0,0,0],f:(g,c)=>gruppo(CER.anfora([.26,.38,.6][g],sm(c)),ombra(.2+g*.1,.2+g*.1))},
brocca:{n:'Brocca',cat:'cer',k:'a',c:SMALTI,p:[0],f:(g,c)=>gruppo(CER.brocca(.22,sm(c)),ombra(.22,.22))},
ciotola:{n:'Ciotola',cat:'cer',k:'a',g:['Piccola','Grande'],c:SMALTI,p:[0,0],f:(g,c)=>gruppo(CER.ciotola([.09,.14][g],sm(c),SM.bianco),ombra(.24+g*.1,.24+g*.1))},
tazze:{n:'Tre tazze',cat:'cer',k:'a',p:[0],f:()=>gruppo(a(CER.tazza(.09,SM.blu),-.13,0,0,.6),a(CER.tazza(.09,SM.bianco),0,0,-.02,2),a(CER.tazza(.09,SM.salvia),.13,0,.01,1),ombra(.42,.16))},
pumo:{n:'Pumo',cat:'cer',k:'a',g:SML,c:SMALTI,p:[0,0,0],f:(g,c)=>gruppo(CER.pumo([.18,.26,.4][g],sm(c)),ombra(.18+g*.07,.18+g*.07))},
scultura:{n:'Scultura',cat:'cer',k:'a',g:['Sassi','Anello','Fuso'],c:[['Crema','#c4b391'],['Terracotta','#9c5a3b'],['Nero','#23211f'],['Bianco','#e6dfcf']],p:[0,0,0],f:(g,c)=>gruppo(CER.scultura([.38,.42,.5][g],[0xc4b391,0x9c5a3b,0x23211f,0xe6dfcf][c],g),ombra(.26,.26))},
piatto:{n:'Piatto a muro',cat:'cer',k:'m',g:['24 cm','32 cm','40 cm'],c:['#24457f','#2f7a55','#c98a2b','#e9e4d6','#1f4fa0','#b5643c','#8fb6c2'].map((h,i)=>['Decoro '+(i+1),h]),p:[2,2,3],y:1.9,f:(g,c)=>{const r=[.12,.16,.2][g];return gruppo(O.piatto(r,c),ombra(r*2.5,r*2.6,.01,.002,-.03,.5,true))}},
piatti:{n:'Gruppo di piatti',cat:'cer',k:'m',g:['5 piatti','9 piatti'],c:[['Misto 1','#24457f'],['Misto 2','#2f7a55'],['Misto 3','#b5643c']],p:[12,20],y:1.9,f:(g,c)=>piattiG([5,9][g],c*2)},
/* quadri */
tela:{n:'Tela',cat:'qua',k:'m',g:['30 × 40 cm','60 × 80 cm','100 × 80 cm','130 × 95 cm','70 × 70 cm','180 × 90 cm','60 × 140 cm'],c:NSUB,disegni:SUB,p:[0,0,0,0,0,0,0],y:1.65,f:(g,c)=>O.telaDip([.3,.6,1,1.3,.7,1.8,.6][g],[.4,.8,.8,.95,.7,.9,1.4][g],SUB[c])},
quadro:{n:'Disegno in cornice',cat:'qua',k:'m',g:['30 × 40 cm','50 × 70 cm'],c:['Vaso','Ramo','Arco','Cerchi','Piuma','Sole','Mano','Casa'].map(n=>[n,'#dcbf91']),disegni:[0,1,2,3,4,5,6,7],p:[10,20],y:1.6,f:(g,c)=>O.quadro([.3,.5][g],[.4,.7][g],c)},
stampa:{n:'Stampa a colori',cat:'qua',k:'m',g:['30 × 40 cm','50 × 70 cm','70 × 50 cm','40 × 40 cm'],c:NSUB,disegni:SUB,p:[10,20,20,12],y:1.6,f:(g,c)=>O.quadro([.3,.5,.7,.4][g],[.4,.7,.5,.4][g],SUB[c],c%3===1?0x2b2b2d:c%3===2?0xe9e5da:null)},
quadri:{n:'Quattro quadri',cat:'qua',k:'m',g:['In quadrato','In fila'],p:[40,40],y:1.6,f:g=>gruppo(fila(4,i=>a(O.quadro(.34,.44,i),g?(i-1.5)*.42:(i%2-.5)*.42,g?0:(i<2?.26:-.26),0)))},
specchio:{n:'Specchio tondo',cat:'qua',k:'m',g:['50 cm','80 cm'],p:[30,55],y:1.6,f:g=>specchio([.25,.4][g])},
orologio:{n:'Orologio',cat:'qua',k:'m',c:SMALTI,p:[20],y:2.1,f:(g,c)=>orologio(c)},
/* attrezzi */
pannello:{n:'Parete attrezzata',cat:'att',k:'m',g:['125 × 122 cm','250 × 122 cm'],c:LEGNI,p:[60,110],y:1.7,f:(g,c)=>pannelloPieno([1.25,2.5][g],c)},
grembiuli:{n:'Appendi grembiuli',cat:'att',k:'m',p:[25],y:2,f:grembiuli},
barattolo:{n:'Barattolo di pennelli',cat:'att',k:'a',c:SMALTI,p:[0],f:(g,c)=>gruppo(ATT.barattolo(sm(c),c+1),ombra(.14,.14))},
tenda:{n:'Tenda sotto il tavolo',cat:'att',k:'t',libero:1,g:['120 cm','230 cm'],c:[['Crudo','#c4b799'],['Salvia','#9fab8b'],['Ruggine','#94492d']],p:[25,40],f:(g,c)=>O.tenda([1.2,2.3][g],.78,[0xc4b799,0x9fab8b,0x94492d][c])},
/* muri */
arco:{n:'Arco a calce',cat:'mur',k:'m',g:['Largo 120 cm','Largo 205 cm'],c:TINTE,p:[30,45],y:0,base:1,f:(g,c)=>gruppo(calce(arco([1.2,2.05][g],[2.3,2.95][g]),TINTE[c][1]))},
fascia:{n:'Fascia a calce',cat:'mur',k:'m',g:['1 m','2 m','3 m','5,1 m'],c:TINTE,p:[12,22,32,50],y:0,base:1,f:(g,c)=>gruppo(calce(rett([1,2,3,5.1][g],1.12),TINTE[c][1]))}
};
export const AIUTI={LEGNI,SMALTI,POT,STOFFE,TINTE,hex,legno,sm,st,vaso,pomo,foro,piedi,SUB,NSUB,calce,rett,arco,fila};
/* quello che c'è già: pezzi di sala.js, posto di partenza (r: dove guarda il fronte) e superfici */
const P=(y,w,d,z=0)=>[y,-w/2,w/2,z-d/2,z+d/2];
export const ESISTENTI={
tav1:{n:'Tavolo di marmo 1',k:'t',piani:[P(.902,.94,.94)]},tav2:{n:'Tavolo di marmo 2',k:'t',piani:[P(.902,.94,.94)]},tav3:{n:'Tavolo di marmo 3',k:'t',piani:[P(.902,.94,.94)]},tav4:{n:'Tavolo di marmo 4',k:'t',piani:[P(.902,.94,.94)]},
rossa1:{n:'Sedia rossa',k:'t'},rossa2:{n:'Sedia rossa',k:'t'},vimini1:{n:'Sgabello di vimini',k:'t'},vimini2:{n:'Sgabello di vimini',k:'t'},sgab1:{n:'Sgabello verde',k:'t'},sgab2:{n:'Sgabello verde',k:'t'},
mista:{n:'Tavolo misto',k:'t',r:Math.PI,retro:1,piani:[P(.925,1,.95)]},gesso:{n:'Tavolo del gesso',k:'t',r:Math.PI,retro:1,piani:[P(.902,1.1,1.05)]},spianatrice:{n:'Spianatrice',k:'t',r:Math.PI,retro:1,pesa:1},scaffalearg:{n:'Scaffale ad asciugare',k:'t',r:Math.PI,retro:1,piani:[1.875,1.465,.995,.595,.2].map(y=>P(y,.9,.36))},lastre1:{n:'Lastre appoggiate',k:'t',r:Math.PI},lastre2:{n:'Lastre appoggiate',k:'t',r:Math.PI},
stampi:{n:'Tavoli degli stampi',k:'t',retro:1,piani:[P(.94,2.2,.6)]},argilla:{n:'Zona argilla e grès',k:'t',retro:1},bidone:{n:"Bidone dell'argilla",k:'t'},scaffalesm:{n:'Scaffale dei materiali',k:'t',retro:1,piani:[P(1.9,.9,.36)]},tattrezzi:{n:'Tavolo attrezzi',k:'t',retro:1},torretta:{n:'Torretta dei kit',k:'t',retro:1,piani:[P(1.5,.3,.3)]},bidoni:{n:'Bidoni e scarti',k:'t'},cassa:{n:'Cassa audio',k:'t',piani:[P(.63,.3,.28)]},
tornioalto:{n:'Tornio alto',k:'t',pesa:1},torniobasso:{n:'Tornio basso',k:'t',pesa:1},
nastri:{n:'Porta nastri',k:'m'},faroN:{n:'Faro a LED',k:'m'},bacheca:{n:'Bacheca',k:'m'},icona:{n:'Icona',k:'m'},morsetti:{n:'Morsetti',k:'m'},seghetti:{n:'Seghetti',k:'m'},piattoN1:{n:'Piatto appeso',k:'m'},piattoN2:{n:'Piatto appeso',k:'m'},triangolo:{n:'Foglio azzurro',k:'m'},triangolo0:{n:'Foglio grande',k:'m'},minuteria:{n:'Minuteria a muro',k:'m'},piattiS:{n:'Piatto appeso',k:'m'},foglioA:{n:'Foglio appeso',k:'m'},foglioB:{n:'Foglio appeso',k:'m'},china1:{n:'Disegno a china 1',k:'m'},china2:{n:'Disegno a china 2',k:'m'},china3:{n:'Disegno a china 3',k:'m'},china4:{n:'Disegno a china 4',k:'m'},china5:{n:'Disegno a china 5',k:'m'},striscione:{n:'Striscione Ex Convento',k:'m'}
};
