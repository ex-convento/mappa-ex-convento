/* ===== Le feste (giro 193) =====
   Il «+1» che parte da ogni cosa rotta e vola sul contatore, e il banner delle scoperte e del record. Solo HTML sopra la scena: nessun programma in più
   per la scheda grafica, si muovono soltanto posizione e trasparenza. Stili in feste.css. Chi ha chiesto meno movimento al telefono vede apparire e sparire, senza voli.
   dove(p): da un punto della scena ai pixel dello schermo; suona(che, quanto): le note (posti.js); ferme(): vero se una scheda copre il gioco. */
const nodo=(classe,testo,dentro)=>{const e=document.createElement('div');e.className=classe;if(testo!=null)e.textContent=testo;dentro?.append(e);return e};
const calmo=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const ELASTICO='cubic-bezier(.2,1.6,.4,1)',VIA='cubic-bezier(.55,0,.8,.4)';

export function creaFeste({strato,rotte,scoperte,dove,suona=()=>{},ferme=()=>false}){
  /* ---------- +1 ---------- */
  let attesa=null,fila=0,ultima=-1e9,mostrate=0,vive=0;
  const salta=e=>{if(!calmo())e.animate([{transform:'scale(1)'},{transform:'scale(1.28)'},{transform:'scale(1)'}],{duration:320,easing:'ease-out'})};
  function segna(n){if(n<=mostrate)return;mostrate=n;rotte.hidden=false;rotte.textContent=n;rotte.setAttribute('aria-label',`Cose rotte: ${n}. Apri il conto dei danni`);salta(rotte)}
  /* più cose rotte nello stesso istante fanno un numero solo (+3): meno confusione e meno lavoro */
  function rotta(p,totale){const s=dove(p);if(attesa){attesa.n++;attesa.totale=totale;return}
    if(quadro)s.y=Math.max(s.y,quadro.offsetTop+quadro.offsetHeight+110);   /* mai sopra al banner */
    attesa={n:1,s,totale};setTimeout(()=>{const a=attesa;attesa=null;lancia(a)},vive>5?260:70)}
  function lancia({n,s,totale}){const ora=performance.now();fila=ora-ultima<2200?fila+n:n;ultima=ora;const di=fila;suona('punto',di);
    if(ferme()){segna(totale);return}
    const e=nodo('piu',null,strato);e.setAttribute('aria-hidden','true');const num=nodo('piu-n','+'+n,e);if(di>=3)nodo('piu-fila',di+' di fila',e);
    const g=Math.min(1.7,1+di*.07);e.style.left=s.x+'px';e.style.top=s.y+'px';num.style.fontSize=30*g+'px';vive++;
    if(calmo()){e.animate([{opacity:0},{opacity:1,offset:.15},{opacity:1,offset:.75},{opacity:0}],{duration:1000,fill:'forwards'});setTimeout(()=>{segna(totale);e.remove();vive--},1000);return}
    /* schizza fuori un po' storto, si ferma il tempo di leggerlo, poi vola sul contatore */
    const lato=(Math.random()-.5)*56,storto=lato*.25,su=-58-Math.random()*22;rotte.hidden=false;if(!mostrate)rotte.textContent='0';
    const c=rotte.getBoundingClientRect(),dx=c.left+c.width/2-s.x,dy=c.top+c.height/2-s.y,C='translate(-50%,-50%) ';
    e.animate([{transform:C+'scale(.2)',opacity:0,easing:ELASTICO},{transform:C+`translate(${lato}px,${su}px) rotate(${storto}deg) scale(1)`,opacity:1,offset:.38},
      {transform:C+`translate(${lato}px,${su-8}px) rotate(${storto}deg) scale(1)`,opacity:1,offset:.62,easing:VIA},{transform:C+`translate(${dx}px,${dy}px) scale(.35)`,opacity:.9}],{duration:1050,fill:'forwards'});
    const o=nodo('onda',null,strato);o.style.left=s.x+'px';o.style.top=s.y+'px';o.animate([{transform:C+'scale(.2)',opacity:.9},{transform:C+`scale(${1.1*g})`,opacity:0}],{duration:420,easing:'ease-out',fill:'forwards'});
    setTimeout(()=>o.remove(),430);setTimeout(()=>{e.remove();vive--;segna(totale)},1050)}

  /* ---------- banner: uno alla volta ---------- */
  const coda=[];let inScena=false,quadro=null;
  function banner(b){coda.push(b);if(!inScena)prossimo()}
  function prossimo(){if(!coda.length){inScena=false;return}inScena=true;if(ferme()){setTimeout(prossimo,400);return}
    const b=coda.shift(),{sopra,titolo,n,su,verso,gioia=1}=b,q=calmo(),e=nodo('festa',null,strato);
    const orma=(quadro=e,nodo('festa-orma'+(b.coppa?' coppa':''),null,e)),t=nodo('festa-testo',null,e);nodo('festa-sopra',sopra,t);nodo('festa-titolo',titolo,t);
    if(su){const f=nodo('festa-fila',null,t);f.setAttribute('aria-hidden','true');for(let i=0;i<su;i++){const z=nodo(i<n?'si':'',null,f);if(!q&&i===n-1)z.animate([{transform:'scale(0) rotate(-50deg)'},{transform:'scale(1.7) rotate(8deg)',offset:.6},{transform:'none'}],{duration:480,delay:620,fill:'backwards',easing:'ease-out'})}
      nodo('festa-conta',`${n} su ${su}`,t)}
    suona(gioia>1?'gioia':'scoperta');const C='translateX(-50%) ',durata=gioia>1?4600:3700;
    if(q)e.animate([{opacity:0},{opacity:1}],{duration:250,fill:'both'});
    else{e.animate([{transform:C+'translateY(-46px) scale(.7)',opacity:0},{transform:C+'translateY(0) scale(1)',opacity:1}],{duration:520,easing:ELASTICO,fill:'both'});
      /* l'orma si stampa: arriva grande e si schiaccia */
      orma.animate([{transform:'scale(3) rotate(-35deg)',opacity:0},{transform:'scale(.86) rotate(-12deg)',opacity:1,offset:.7},{transform:'scale(1) rotate(-12deg)',opacity:1}],{duration:420,delay:200,fill:'both',easing:'ease-in'});
      setTimeout(()=>schizzi(e,gioia),540)}
    setTimeout(()=>{let fine=250;if(q)e.animate([{opacity:1},{opacity:0}],{duration:fine,fill:'forwards'});
      else{/* si raccoglie nel suo contatore */fine=380;const r=e.getBoundingClientRect(),c=verso.getBoundingClientRect(),dx=c.left+c.width/2-r.left-r.width/2,dy=c.top+c.height/2-r.top-r.height/2;
        e.animate([{transform:C+'scale(1)',opacity:1},{transform:C+`translate(${dx}px,${dy}px) scale(.12)`,opacity:.2}],{duration:fine,easing:VIA,fill:'forwards'})}
      setTimeout(()=>{e.remove();quadro=null;salta(verso);setTimeout(prossimo,150)},fine)},durata)}
  /* una manciata di orme che saltano fuori dal banner */
  function schizzi(e,gioia){const r=e.getBoundingClientRect(),K=gioia>1?26:12;for(let i=0;i<K;i++){const z=nodo('schizzo',null,strato),a=i/K*Math.PI*2+Math.random()*.4,d=(70+Math.random()*80)*(gioia>1?1.35:1),g=.5+Math.random()*.7;
      z.style.left=r.left+r.width*(.5+Math.cos(a)*.42)+'px';z.style.top=r.top+r.height*(.5+Math.sin(a)*.42)+'px';const x=Math.cos(a)*d,y=Math.sin(a)*d*.8,w=(Math.random()-.5)*240;
      z.animate([{transform:`translate(-50%,-50%) scale(${g*.3})`,opacity:1},{transform:`translate(-50%,-50%) translate(${x}px,${y-20}px) rotate(${w*.7}deg) scale(${g})`,opacity:1,offset:.45},{transform:`translate(-50%,-50%) translate(${x*1.2}px,${y+70}px) rotate(${w}deg) scale(${g*.8})`,opacity:0}],{duration:1000+Math.random()*500,easing:'cubic-bezier(.15,.7,.4,1)',fill:'forwards'});
      setTimeout(()=>z.remove(),1550)}}
  return{rotta,
    scoperta(nome,n,su){banner({sopra:'Nuova scoperta',titolo:nome,n,su,verso:scoperte});if(n===su)banner({sopra:'Tutte e dieci',titolo:'Il convento è di Totore',verso:scoperte,gioia:2})},
    record(n){banner({sopra:'Nuovo record',titolo:`${n} cose rotte in una partita`,verso:rotte,coppa:true})}}}
