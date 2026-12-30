/* Zona forni: forni, cabina a spruzzo, compressore, tavolino della smaltatura, angolo degli scarti e cose appese al muro dei forni (giro 140), dal
   video di Francesco del 24/12/2026 (solo riferimento, non nel progetto). Marchi e scritte non si riportano: targhette con righe al posto dei nomi.
   Ogni zona è una mesh sola (pezzi, prova/attrezzi.js). Coordinate della stanza: x da −3,5 (arco) a 3,5 (portone), muro dei forni a z = −2,1 */
export default function arredi(M){
  const {S,pezzi,THREE,lato,comune:{zone,gruppo,selezionabile}}=M,PI=Math.PI,Q=(s=>()=>((s=Math.imul(s^s>>>15,0x2c1b3c6d)+0x6d2b79f5|0)>>>0)/4294967296)(140),
    chiudi=(p,g)=>{const o=p.mesh(g);o.castShadow=o.receiveShadow=true;return o},Z=(n,f)=>{const p=pezzi();f(p);return chiudi(p,zone(n))};
  /* sostanze */
  const ROSSO={c:0xd8182a,r:.24,u:.18,p:.25},CREMA={c:0xe6dfc8,r:.38,u:.3,p:.35},CREMAS={c:0xcfc8b2,r:.45,u:.4,p:.5},BLU={c:0x1c74c6,r:.24,u:.14,p:.25},BLUC={c:0x4a92d6,r:.3,u:.15,p:.5},NERO={c:0x1b1b1d,r:.4,u:.35,p:.4},NEROL={c:0x121214,r:.18,u:.1,p:.2},
    GRIGIO={c:0xb9b8b0,r:.5,u:.5,p:.4},PIASTRA={c:0x5c4a47,r:.6,u:.6,p:.5},ACC={c:0xb4b6b6,r:.3,m:.85,u:.3,p:.2},ACCS={c:0x8d8e8c,r:.45,m:.7,u:.5,p:.3},FIBRA={c:0xeadfd0,r:1,u:.55,p:0},
    GIALLO={c:0xd9ab45,r:.92,u:.35,p:.2},LASTRA={c:0xe2d2b2,r:.95,u:.4,p:.1},LASTRAG={c:0xd8c07c,r:.95,u:.4,p:.1},NIDO={c:0xb08a52,r:.95,u:.4,p:.1},BUCO={c:0x2a2018,r:1,u:0,p:0},CART={c:0xb08650,r:.92,u:.35,p:.4,g:[0,1,0]},
    BIANCO={c:0xeeece5,r:.35,u:.3,p:.2},SCHIZZO={c:0xe9e5da,r:.9,u:0,p:0},COTTO={c:0xb9693f,r:.9,u:.35,p:.1},VETRO={c:0x1d2321,r:.12,u:.05,p:.1},CIFRE={c:0xd8301c,r:.4,u:0,p:0},SCURO={c:0x2b2622,r:.95,u:.3,p:.2},
    TELAIO={c:0x4a83b4,r:.42,u:.6,p:.4},ZINCO={c:0x8d8a82,r:.5,m:.35,u:.8,p:.7},POLI={c:0xb9ae9f,r:.45,u:.75,p:.3},TURB={c:0x23437f,r:.4,u:.6,p:.55},NOCE={c:0x7a5238,r:.7,u:.4,p:.2},SHARD={c:0xd9cfc4,r:.9,u:.4,p:.2};
  const vite=(p,x,y,z,s=ACCS)=>p.c(.007,.005,s,x,y,z,{seg:8,rot:[0,PI/2,0]});
  /* pomello a stella con il bullone: asse verso z */
  const stella=(p,x,y,z,r=.034,s=NERO)=>{p.c(r*.72,.026,s,x,y,z,{seg:14,rot:[0,PI/2,0]});for(let i=0;i<6;i++){const a=i*PI/3;p.c(r*.33,.026,s,x+Math.cos(a)*r*.74,y+Math.sin(a)*r*.74,z,{seg:8,rot:[0,PI/2,0]})}p.c(r*.24,.006,ACC,x,y,z+.026,{seg:8,rot:[0,PI/2,0]})};
  /* guarnizione di fibra: un cordone irregolare */
  const cordone=(p,x,y0,y1,z,r=.017)=>{const n=16;p.tubo([...Array(n+1)].map((_,i)=>[x+(Q()-.5)*.007,y0+(y1-y0)*i/n,z+(Q()-.5)*.008]),r,FIBRA,n*2);for(let i=0;i<7;i++)p.s(.022,.03+Q()*.03,.03,FIBRA,x+(Q()-.5)*.01,y0+(y1-y0)*Q()*.94,z,{seme:i+3,ammacca:.5})};
  /* supporto di angolari neri imbullonati, macchiati di smalto */
  const banco=(p,x0,x1,z0,z1,h,yr=.17)=>{const s=.065;[[x0,z0,1,1],[x1,z0,-1,1],[x0,z1,1,-1],[x1,z1,-1,-1]].forEach(([x,z,a,b])=>{p.b(s,h,.006,NERO,x+a*s/2,0,z);p.b(.006,h,s,NERO,x,0,z+b*s/2);if(b<0){[.05,yr-.01,h-.045].forEach(y=>[-.014,.014].forEach(d=>vite(p,x+a*s/2+d,y,z+.003,ACC)));
        for(let i=0;i<14;i++){const r=.002+Q()*.004;p.b(r,r*(1+Q()*2.5),.0012,SCHIZZO,x+a*Q()*s,.05+Q()*(h-.1),z+.0034)}}});
    [h-.06,yr-.03].forEach(y=>{[z0,z1].forEach(z=>p.b(x1-x0-.01,.055,.006,NERO,(x0+x1)/2,y,z+(z===z1?-.008:.008)));[x0,x1].forEach(x=>p.b(.006,.055,z1-z0-.01,NERO,x+(x===x1?-.008:.008),y,(z0+z1)/2))});
    p.b(x1-x0-.02,.008,z1-z0-.02,NERO,(x0+x1)/2,yr,(z0+z1)/2);p.b(x1-x0-.02,.008,z1-z0-.02,NERO,(x0+x1)/2,h-.009,(z0+z1)/2)};
  /* colonnina refrattaria quadra e cava; h con il segno meno: coricata verso la sala */
  const tubo4=(p,x,y,z,h,l=.048,ry=0,s=GIALLO)=>{if(h<0){p.b(l,l,-h,s,x,y,z,[ry],.004);p.con(x,y,z,ry,p=>p.b(l*.62,l*.62,.002,BUCO,0,l*.19,-h/2))}else{p.b(l,h,l,s,x,y,z,[ry],.004);p.b(l*.64,.0016,l*.64,BUCO,x,y+h,z,[ry])}};
  /* piastra a nido d'ape: tavoletta con il bordo a righe */
  const nido=(p,w,h,d,x,y,z,ry=0,s=NIDO)=>p.con(x,y,z,ry,p=>{p.b(w,h,d,s,0,0,0);const n=Math.round(w/.024);for(let i=0;i<n;i++)p.b(.008,h*.62,.0015,BUCO,-w/2+(i+.5)*w/n,h*.19,d/2)});
  const lastre=(p,x,y,z,n,passo,inc,h,d,L=[LASTRA])=>{for(let i=0;i<n;i++)p.b(.014,h*(.92+Q()*.1),d*(.9+Q()*.12),L[i%L.length],x+i*passo,y,z+(Q()-.5)*.04,[(Q()-.5)*.05,0,inc],.003)};
  const etichetta=(p,x,y,z,w,h,s=ACC,n=2)=>{p.b(w,h,.002,s,x,y,z);p.b(h*.5,h*.55,.001,NERO,x-w*.36,y+h*.22,z+.0014);for(let i=0;i<n;i++)p.b(w*(.52-i*.1),h*(i?.12:.26),.001,NERO,x+w*.1,y+h*(i?.18:.44),z+.0014)};
  /* centralina con la faccia verso la sala */
  const centralina=(p,x,y,z,w,h,s,tasto)=>{p.b(w,h,.1,s,x,y,z,0,.004);const f=z+.0505;p.b(w*.62,.09,.003,NEROL,x,y+h*.72,f);p.b(w*.46,.03,.001,VETRO,x,y+h*.72+.05,f+.0025);p.b(w*.3,.014,.0008,CIFRE,x,y+h*.72+.058,f+.0032);for(let i=0;i<4;i++)p.b(w*.09,.009,.002,{c:0xd8b62a,r:.5},x-w*.18+i*w*.12,y+h*.72+.018,f+.0025);
    p.b(.026,.034,.006,NERO,x,y+h*.36,f);p.b(.017,.024,.004,tasto,x,y+h*.36+.005,f+.005);p.b(.03,.022,.001,BIANCO,x-w*.24,y+.02,f)};

  /* ---------- 1 · forno rosso ---------- */
  Z('1',p=>{const x0=1.99,x1=2.81,z0=-2.05,z1=-1.04,h=.71,t=.055;[[x0,z0],[x1,z0],[x0,z1],[x1,z1]].forEach(([x,z])=>p.b(t,h-.012,t,GRIGIO,x+(x<2.4?t/2:-t/2),0,z+(z<-1.5?t/2:-t/2),0,.004));
    [z0,z1].forEach(z=>p.b(x1-x0-2*t,t,t,GRIGIO,2.4,h-.012-t,z+(z===z0?t/2:-t/2),0,.004));[x0,x1].forEach(x=>p.b(t,t,z1-z0-2*t,GRIGIO,x+(x===x0?t/2:-t/2),h-.012-t,(z0+z1)/2,0,.004));p.b(x1-x0,.012,z1-z0,PIASTRA,2.4,h-.012,(z0+z1)/2);
    lastre(p,2.12,0,-1.35,2,.045,.17,.46,.42,[LASTRAG,{c:0xe9e6de,r:.8,u:.4}]);lastre(p,2.6,0,-1.3,4,.026,.2,.36,.4,[LASTRAG,LASTRA]);
    p.con(2.4,h,-1.6,0,p=>{const w=.78,d=.8,H=.86,f=d/2+.055;p.b(w,H-.05,d,ROSSO,0,.0,0,0,.004);p.b(w+.03,.055,d+.05,ROSSO,0,H-.055,.02,0,.005);p.b(w-.05,H-.12,.02,SCURO,0,.03,d/2+.005);
      cordone(p,w/2-.02,.03,H-.08,d/2+.03);cordone(p,-w/2+.022,.03,H-.08,d/2+.03);
      /* sportello: più largo del corpo e un po' più basso, con le viti lungo il bordo */
      p.b(w+.02,H-.03,.034,ROSSO,-.012,-.028,f,0,.004);const zf=f+.018;[-.36,-.012,.335].forEach(x=>[.0,H-.09].forEach(y=>vite(p,x,y,zf)));
      /* spioncino: bruciatura, bordo e tappo chiaro; da lì lo smalto è colato fino in fondo */
      [[0,0,.036],[.012,.016,.026],[-.014,.012,.024],[.004,-.024,.022],[-.02,-.01,.018]].forEach(([a,b,r],i)=>p.c(r,.0016,{c:i?0x3a1712:0x2a1512,r:.95},a,.6+b,zf+i*.0003,{seg:14,rot:[0,PI/2,0]}));
      p.t([[.012,0],[.022,0],[.025,.006],[.022,.016],[.014,.016],[.012,.006]],{c:0xcdbfae,r:.6,u:.5},0,.6,zf+.001,1,{seg:20,rot:[0,PI/2,0]});p.c(.013,.008,BUCO,0,.6,zf+.002,{seg:12,rot:[0,PI/2,0]});
      const col=[{c:0xd9796a,r:.35,u:.1},{c:0xcf5a50,r:.35,u:.1},{c:0xe0a088,r:.4,u:.1}];for(let i=0;i<13;i++){const a=(Q()-.5)*.022,b=a*2.6+(Q()-.5)*.045,l=i<7?.56:.2+Q()*.32,s=col[i%3],r=.0016+Q()*.0022;
        p.tubo([[a,.585,zf-.0002],[a+(b-a)*.3,.585-l*.33,zf],[a+(b-a)*.75+(Q()-.5)*.006,.585-l*.7,zf],[b,.585-l,zf]],r,s,10)}
      p.b(.2,.003,.0008,{c:0xd8505a,r:.6},-.03,.69,zf,[0,0,.04]);p.b(.13,.002,.0008,{c:0xd8505a,r:.6},-.02,.683,zf,[0,0,-.03]);
      /* chiusura a destra, cerniere a sinistra */
      p.b(.04,.07,.05,ACCS,w/2+.012,.3,d/2+.035,0,.004);p.b(.05,.05,.03,NERO,w/2+.01,.31,zf-.01,0,.005);stella(p,w/2+.012,.325,zf+.014,.033);p.tubo([[w/2+.02,.36,d/2+.03],[w/2+.04,.41,d/2+.035],[w/2+.032,.44,d/2+.05]],.006,ACC,8);
      [.04,H-.14].forEach(y=>{p.c(.011,.08,ACC,-w/2-.014,y,d/2+.045,{seg:12});p.b(.03,.03,.04,ACCS,-w/2-.002,y+.02,d/2+.03);p.c(.016,.012,ACC,-w/2-.014,y+.08,d/2+.045,{seg:12})});
      centralina(p,w/2+.1,.3,.12,.15,.46,ROSSO,{c:0x22a24a,r:.4});p.b(.05,.05,.03,ROSSO,w/2+.02,.5,.12);p.tubo([[w/2+.1,.3,.12],[w/2+.11,.1,.05],[w/2+.06,-.3,-.15],[w/2+.08,-.68,-.3]],.006,NOCE,18);
      /* sopra: due colonnine gialle, un barattolo, un arnese scuro */
      tubo4(p,-.12,H,.24,-.1,.05,.05);tubo4(p,-.062,H,.24,-.1,.05,-.03);p.c(.035,.05,BIANCO,-.3,H,.3,{seg:16});p.c(.038,.012,BIANCO,-.3,H+.05,.3,{seg:16});p.b(.17,.012,.03,NERO,-.2,H,.34,[.1],.005);p.s(.09,.02,.07,FIBRA,.24,H,.2,{seme:9,ammacca:.4})})});

  /* ---------- 2 · forno bianco ---------- */
  Z('2',p=>{banco(p,1.03,1.92,-1.96,-1.13,.6);
    p.con(1.475,.6,-1.56,0,p=>{const w=.88,d=.78,H=.95,f=d/2+.05;p.b(w,H,d,CREMAS,0,0,0,0,.004);p.b(w+.012,.035,d+.02,CREMAS,0,H-.03,0,0,.004);p.b(w-.03,H-.06,.03,SCURO,0,.03,d/2+.008);
      /* sportello scatolato: cornice in rilievo, lamiera incassata con le viti e due file di feritoie */
      p.b(w-.06,H-.07,.03,CREMA,0,.025,f-.01);const zf=f+.006;[[-1],[1]].forEach(([k])=>p.b(.055,H-.03,.05,CREMA,k*(w/2-.012),.005,f+.004,0,.008));[.005,H-.08].forEach(y=>p.b(w-.05,.052,.05,CREMA,0,y,f+.004,0,.008));
      [-.36,0,.36].forEach(x=>[.085,H-.105].forEach(y=>vite(p,x,y,zf)));[-.368,.368].forEach(x=>[.32,.6].forEach(y=>vite(p,x,y,zf)));
      [.125,H-.155].forEach(y=>{for(let i=0;i<9;i++)p.b(.062,.007,.0012,BUCO,-.3+i*.075,y,zf)});for(let i=0;i<5;i++)p.b(.012+Q()*.03,.003,.0006,{c:0xb8863a,r:.9},-.3+i*.02,H-.147,zf+.0004);
      etichetta(p,-.27,H-.222,zf,.125,.042,{c:0x9c8a80,r:.35,m:.5,u:.3});
      /* ruggine agli spigoli */
      for(let i=0;i<9;i++)p.b(.003+Q()*.004,.012+Q()*.05,.0008,{c:0xa9743a,r:.95},w/2-.034+Q()*.003,.05+Q()*.5,f+.0295);p.b(.05,.004,.001,{c:0xa9743a,r:.95},w/2-.08,.008,f+.0295);
      /* pomello in alto a destra; in basso l'attacco con la vite lunga che sporge */
      p.b(.055,.11,.012,ACCS,w/2+.022,H-.25,f+.01,0,.004);stella(p,w/2+.022,H-.195,f+.018,.036);p.b(.05,.06,.03,CREMA,w/2+.03,.075,f-.005,0,.005);p.b(.022,.012,.032,SCURO,w/2+.045,.1,f-.004);
      p.tubo([[w/2+.02,.16,f-.02],[w/2+.09,.12,f+.06],[w/2+.15,.09,f+.12]],.007,ACC,8);p.c(.016,.03,NERO,w/2+.15,.075,f+.12,{seg:12,rot:[.8,.9,0]});
      [.02,H-.14].forEach(y=>p.c(.01,.07,ACC,-w/2-.008,y,d/2+.03,{seg:10}));
      centralina(p,w/2+.09,.42,.0,.14,.42,{c:0xb4aea2,r:.45,u:.3},NERO);
      nido(p,.62,.02,.44,-.03,H+.006,.04,.03,{c:0x8a6538,r:.95,u:.4});p.b(.4,.02,.3,SCURO,-.03,H+.026,-.02);nido(p,.6,.02,.42,-.05,H+.046,.0,-.05,{c:0x7c5a32,r:.95,u:.4})});
    /* sul ripiano: piastre a nido d'ape, scatola con il nastro, dischi, tasselli ad H, tubi, guanti */
    const y=.18;for(let i=0;i<5;i++)nido(p,.27,.036,.2,1.36+Q()*.01,y+i*.05,-1.78,.18);p.con(1.24,y,-1.36,.35,p=>{for(let i=0;i<3;i++)p.c(.1,.009,LASTRA,-.01,i*.01,.0,{seg:22});p.b(.16,.075,.14,CART,0,.03,0);p.b(.162,.075,.142,BIANCO,0,.105,0);[-.045,.01,.06].forEach((x,i)=>p.b(.022,.05-i*.008,.001,{c:0xb8222c,r:.7},x,.115,.0715));p.b(.13,.008,.001,{c:0xb8222c,r:.7},0,.17,.0715)});
    const H2={c:0xe9dfae,r:.9,u:.3,p:.1};for(let i=0;i<14;i++){const x=1.4+(i%5)*.052,z=-1.3-(i/5|0)*.075,h=.06+(i%3)*.012;p.b(.044,h,.016,H2,x,y,z+.014);p.b(.044,h,.016,H2,x,y,z-.014);p.b(.02,h,.03,H2,x,y,z)}
    for(let i=0;i<4;i++)p.c(.027,.2,{c:0xd9c39a,r:.9},1.42+i*.056,y+.075,-1.5,{seg:14,rot:[0,PI/2,0],aperto:false}).c(.017,.002,BUCO,1.42+i*.056,y+.075,-1.299,{seg:12,rot:[0,PI/2,0]});p.b(.24,.045,.16,CART,1.5,y,-1.62);
    p.b(.15,.07,.12,BIANCO,1.7,y,-1.68,[.2]);for(let i=0;i<6;i++)p.c(.016,.06,{c:0xcfc4b0,r:.8},1.655+(i%3)*.042,y+.05,-1.7+(i/3|0)*.045,{seg:10});
    p.s(.24,.05,.24,{c:0xa9742f,r:.5,u:.3},1.7,y,-1.36,{ry:.3,seme:21,ammacca:.35});p.s(.17,.05,.24,{c:0xb99a68,r:.95,u:.5},1.69,y+.04,-1.36,{ry:.25,seme:23,ammacca:.45});[0,1,2,3].forEach(i=>p.s(.032,.026,.1,{c:0xb99a68,r:.95,u:.5},1.63+i*.038,y+.055,-1.25-Math.abs(i-1.5)*.01,{ry:(i-1.5)*.12,seme:30+i}));p.b(.12,.003,.2,{c:0xc0303a,r:.5},1.68,y+.006,-1.25,[.3]);
    lastre(p,1.83,y,-1.38,3,.018,-.2,.27,.3,[LASTRAG]);lastre(p,.965,0,-1.28,2,.03,-.14,.42,.4,[{c:0xdfc79a,r:.9,u:.7}]);lastre(p,1.95,0,-1.18,1,.02,-.1,.44,.36)});

  /* ---------- 3 · forno blu ---------- */
  Z('3',p=>{banco(p,.02,.88,-1.98,-1.2,.6);[[.1,-1.9],[.8,-1.9],[.1,-1.28],[.8,-1.28]].forEach(([x,z])=>p.c(.03,.045,NERO,x,.6,z,{seg:14}));
    p.con(.45,.645,-1.6,0,p=>{const w=.86,d=.76,H=.95,f=d/2+.045,b=.026;p.b(w-.01,H-.01,d-.01,BLU,0,.005,0);
      [-1,1].forEach(a=>{[-1,1].forEach(c=>p.b(b,H,b,NEROL,a*(w/2-b/2),0,c*(d/2-b/2)));[0,H-b].forEach(y=>p.b(b,b,d,NEROL,a*(w/2-b/2),y,0))});[0,H-b].forEach(y=>[-1,1].forEach(c=>p.b(w,b,b,NEROL,0,y,c*(d/2-b/2))));p.b(w+.004,.006,d+.004,NEROL,0,H,0);
      p.b(w-.05,H-.05,.03,FIBRA,0,.025,d/2+.012);p.b(w+.012,H+.012,.05,NEROL,0,-.006,f,0,.004);p.b(w-.05,H-.05,.006,BLU,0,.025,f+.025);const zf=f+.028;
      [-.39,.39].forEach(x=>[.055,H-.055].forEach(y=>vite(p,x,y,zf)));
      /* feritoie stampate nella lamiera: labbri inclinati che prendono la luce */
      [-.295,.295].forEach(x=>{for(let i=0;i<25;i++){const y=.12+i*.0285;p.b(.108,.013,.009,BLUC,x,y,zf-.001,[0,.55],.002);p.b(.1,.003,.0012,{c:0x07254c,r:.8},x,y-.002,zf)}});
      for(let i=0;i<20;i++){const y=.18+i*.0285;p.b(.009,.013,.09,BLUC,-w/2-.002,y,.12,[0,0,.55],.002)}
      p.con(0,.33,zf,0,p=>{p.b(.15,.034,.002,NERO,0,.03,0);p.b(.12,.013,.001,{c:0x9fc7c4,r:.5},0,.04,.0014);['c8322c','d9702a','d9b62f','6aa84a','2f8f6a'].forEach((c,i)=>p.b(.027,.02,.002,parseInt(c,16),-.054+i*.027,.008,0));p.b(.07,.02,.002,{c:0x5fa3a4,r:.5},0,.066,0)});
      for(let i=0;i<16;i++)p.b(.002+Q()*.003,.004+Q()*.007,.0006,SCHIZZO,(Q()-.5)*.7,.05+Q()*.5,zf+.0002,[0,0,Q()*3]);
      /* chiusure di metallo a sinistra, colonna dei comandi nera sul fianco */
      [.09,H-.16].forEach(y=>{p.b(.05,.05,.045,ACC,-w/2-.012,y,d/2+.0,0,.004);p.b(.014,.09,.02,ACCS,-w/2-.032,y-.02,d/2+.03,0,.004)});
      p.con(-w/2-.055,.2,.1,0,p=>{p.b(.075,.74,.2,NEROL,0,0,0,0,.004);const x=-.0385;p.b(.003,.085,.12,VETRO,x,.59,0);p.b(.0015,.03,.09,{c:0x5d6660,r:.2},x-.0016,.63,0);for(let i=0;i<6;i++)p.b(.003,.012,.022,BIANCO,x,.552+(i/3|0)*.018,-.03+(i%3)*.03);
        p.b(.008,.036,.024,{c:0xa8181c,r:.35},x,.37,.0);p.b(.008,.036,.026,{c:0xd8d4c8,r:.4},x,.17,.02);p.b(.03,.05,.05,NERO,.05,.4,0)})});
    /* ripiano: lastre appoggiate, scatole di refrattari in fondo, colonnine, piastre impilate */
    const y=.18;lastre(p,.12,y,-1.4,6,.021,.24,.38,.34,[LASTRA,LASTRAG]);for(let i=0;i<6;i++)p.b(.15,.16,.1,i%3===1?LASTRAG:{c:0xd9b27c,r:.9,u:.5},.24+(i%3)*.155,y+(i/3|0)*.165,-1.88,[(Q()-.5)*.05],.006);for(let i=0;i<4;i++)p.b(.17,.03,.12,{c:0xc98a45,r:.9,u:.4},.57+Q()*.01,y+.33-i*.04+.02,-1.77,[(Q()-.5)*.2],.004);
    [[.37,-1.62,.2],[.42,-1.6,.21],[.38,-1.68,.17],[.5,-1.66,.24],[.55,-1.66,.24],[.6,-1.64,.23],[.5,-1.48,.15],[.555,-1.46,.15],[.5,-1.54,.13],[.56,-1.53,.17],[.56,-1.38,.1],[.35,-1.5,.055],[.42,-1.46,.055],[.39,-1.31,.055],[.51,-1.3,.05]].forEach(([x,z,h],i)=>tubo4(p,x,y,z,h,.044,(Q()-.5)*.15,i%4===2?{c:0xcf9a34,r:.92,u:.35}:GIALLO));
    [[.63,-1.36],[.68,-1.4]].forEach(([x,z])=>tubo4(p,x,y,z,-.2,.036,.12));for(let i=0;i<6;i++)nido(p,.13+i*.012,.034,.16,.7,y+i*.037,-1.62,.4,{c:0xa5713c,r:.95,u:.4});for(let i=0;i<5;i++)p.b(.12,.008,.05,LASTRAG,.7,y+.225+i*.01,-1.6,[Q()*1.4,0,(Q()-.5)*.2]);
    for(let i=0;i<4;i++)nido(p,.36,.016,.3,.775+i*.02,y+.17,-1.45,0,{c:0xc79a74,r:.95,u:.4});
    /* accanto, verso la cabina: cartone appoggiato, secchio nero con dentro il sacco lungo di plastica */
    p.b(.32,.44,.006,{c:0xa06c22,r:.85,u:.4,g:[0,1,0]},-.08,0,-1.62,[.5,-.28]);
    p.t([[0,0],[.13,0],[.135,.01],[.175,.34],[.19,.345],[.19,.365],[.17,.365],[.13,.03],[0,.03]],NERO,-.3,0,-1.84,1,{seg:26});p.t([[.0,.06],[.15,.06],[.158,.22],[0,.25]],{c:0xb39a72,r:.95,u:.5},-.3,0,-1.84,1,{seg:20});
    const NY={c:0xc9c0af,r:.28,u:.45,p:.3};p.s(.25,.62,.2,NY,-.3,.2,-1.86,{seme:41,ammacca:.5,quadro:.75});p.s(.22,.55,.17,NY,-.29,.74,-1.89,{seme:44,ammacca:.5,quadro:.75});p.s(.3,.42,.13,NY,-.27,1.22,-1.93,{seme:47,ammacca:.55,quadro:.7});p.c(.004,.62,NERO,.03,1.62,-1.95,{seg:6,rot:[0,0,PI/2]});for(let i=0;i<14;i++)p.b(.05+Q()*.07,.006,.0015,{c:0x3b3630,r:.8},-.27+(Q()-.5)*.03,.8+i*.045,-1.79+i*.004)});

  /* ---------- 4 · cabina a spruzzo e compressore ---------- */
  /* tubo a spirale attorno a un percorso: r del tubo, R della spira (funzione di 0…1) */
  const spirale=(p,via,giri,r,R,s,N=giri*14)=>{const c=new THREE.CatmullRomCurve3(via.map(a=>new THREE.Vector3(...a))),f=c.computeFrenetFrames(N,false),P=[];for(let i=0;i<=N;i++){const t=i/N,a=t*giri*2*PI,k=typeof R==='function'?R(t):R;P.push(c.getPointAt(t).addScaledVector(f.normals[i],Math.cos(a)*k).addScaledVector(f.binormals[i],Math.sin(a)*k))}
    p.agg(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),N,r,5,false),s,0,0,0)};
  const pistola=(p,x,y,z,ry,s,pende=0)=>p.con(x,y,z,ry,p=>{const c=(X,Y)=>[Math.cos(pende)*X-Math.sin(pende)*Y,Math.sin(pende)*X+Math.cos(pende)*Y],R=[0,0,pende],b=(w,h,d,s,X,Y,Z=0,k=0,sm=.005)=>p.b(w,h,d,s,...c(X,Y),Z,[0,0,pende+k],sm);
    b(.13,.034,.03,s,.02,.1);b(.028,.1,.026,s,-.03,.005,0,-.12);b(.03,.026,.026,ACC,.095,.104);b(.02,.02,.03,NERO,.118,.107);b(.006,.055,.012,ACC,.02,.045,0,.25);p.c(.006,.02,ACC,...c(-.03,-.012),0,{seg:8,rot:R})});
  Z('4',p=>{const X0=-1.48,X1=-.39,Z0=-1.41,Z1=-.48,XC=(X0+X1)/2,ZC=(Z0+Z1)/2,W=X1-X0,D=Z1-Z0,YP=.88,YT=1.83,t=.045,ZP=Z0+.2;
    /* telaio di tubo quadro verniciato a mano: montanti, traversi in alto, sotto il piano e a terra */
    [[X0,Z0],[X1,Z0],[X0,Z1],[X1,Z1]].forEach(([x,z])=>p.b(t,YT,t,TELAIO,x+(x<XC?t/2:-t/2),0,z+(z<ZC?t/2:-t/2),0,.004));
    [.07,YP-.06,YT-t].forEach(y=>{[Z0,Z1].forEach(z=>{if(!(y>.5&&y<1&&z===Z1))p.b(W-2*t,t,t,TELAIO,XC,y,z+(z===Z0?t/2:-t/2),0,.004)});[X0,X1].forEach(x=>p.b(t,t,D-2*t,TELAIO,x+(x===X0?t/2:-t/2),y,ZC,0,.004))});
    p.b(W,.05,.012,TELAIO,XC,YT-.075,Z1-.004);
    /* cassone d'aspirazione dietro, cielo di lamiera impolverato, piano di zinco incrostato */
    [X0,X1].forEach(x=>p.b(.01,YT-.72,.21,TELAIO,x+(x===X0?.004:-.004),.72,Z0+.105));p.b(W,YT-.72,.01,TELAIO,XC,.72,Z0+.004);p.b(W,.012,.2,TELAIO,XC,.72,Z0+.1);p.b(W-.01,.012,D-.01,{c:0xa9a296,r:.7,m:.2,u:.8,p:1},XC,YT-.004,ZC);
    p.b(W-2*t,.02,D-.05,ZINCO,XC,YP,ZC+.02);p.b(W-.02,.035,.012,ZINCO,XC,YP-.016,Z1-.006);for(let i=0;i<26;i++){const r=.01+Q()*.045;p.s(r*2,.003,r*(1+Q()),{c:[0xa79c8a,0x8d7a66,0xb8b0a2][i%3],r:.95},X0+.12+Q()*(W-.24),YP+.0195,ZP+.1+Q()*(D-.34),{ry:Q()*3,seme:60+i,ammacca:.6})}
    /* fianchi di policarbonato appannato (le canne sono righe), fondo appeso con la fessura nera sotto, fascia in alto */
    [X0+t+.004,X1-t-.004].forEach((x,k)=>{p.b(.008,YT-YP-.05,D-2*t-.16,POLI,x,YP+.02,ZC+.08);for(let i=0;i<34;i++)p.b(.0016,YT-YP-.06,.0022,{c:0xa39786,r:.5,u:.6},x+(k?-.0045:.0045),YP+.02,ZP+.04+i*.0192)});
    p.b(W-2*t,YT-YP,.01,{c:0x14110f,r:1,u:0,p:0},XC,YP,ZP-.02);const FO={c:0x9d8872,r:.85,u:.85,p:.2};p.b(W-2*t-.05,.6,.014,FO,XC,YP+.2,ZP+.03);p.b(W-2*t-.05,.012,.03,{c:0xbfb3a2,r:.7,u:.6},XC,YP+.195,ZP+.03);[.62,.68,.74].forEach(y=>p.b(W-2*t-.02,.05,.02,FO,XC,YP+y+.12,ZP+.045,[0,.35]));
    p.s(.2,.07,.004,{c:0xb6a48f,r:.95},XC+.02,YP+.25,ZP+.038,{seme:90,ammacca:.4,quadro:.4});
    /* lampada con il coperchio rosso, targhetta, filo */
    p.b(.66,.045,.06,{c:0xb01c2e,r:.35,u:.3},XC-.04,YT-.105,Z1-.09,0,.006);p.b(.62,.012,.045,{c:0xe9e2d6,r:.3},XC-.04,YT-.117,Z1-.09);etichetta(p,XC+.1,YT-.05,Z1+.001,.13,.045,{c:0xb9bcbc,r:.3,m:.5},2);p.tubo([[XC+.3,YT-.09,Z1-.09],[X1-.16,YT-.14,Z1-.07],[X1-.05,YT-.2,Z1-.07],[X1-.03,YT-.3,Z1-.02],[X1+.03,1.2,Z1-.1]],.004,BIANCO,22);
    /* sul piano: bilancia con il girello, due pistole, la brocca coricata */
    p.b(.26,.028,.2,{c:0x57636d,r:.45,u:.6,p:.7},XC,YP+.02,ZC+.02,[.05],.005);p.b(.2,.012,.035,{c:0x27476b,r:.3},XC+.005,YP+.028,ZC+.115,[.05]);p.c(.04,.022,ZINCO,XC,YP+.048,ZC-.0,{seg:16});p.t([[0,0],[.15,0],[.155,.004],[.155,.012],[.148,.016],[0,.016]],{c:0x8f8577,r:.7,m:.2,u:.8,p:.8},XC,YP+.07,ZC-.0,1,{seg:34});
    pistola(p,X0+.2,YP+.03,Z1-.13,.5,{c:0x23407c,r:.35,u:.4},1.45);pistola(p,X0+.3,YP+.03,Z1-.1,-.25,ACCS,1.5);p.c(.042,.13,BIANCO,X0+.17,YP+.062,Z1-.25,{seg:18,rot:[.5,PI/2,0]});
    /* sotto: vasca grigia su rotelle, piena a metà d'acqua sporca, con il divisorio */
    {const VA={c:0x5f5850,r:.6,u:.7,p:.5},x=XC+.05,z=ZC-.08,w=.56,d=.38,h=.27,y=.075;p.b(w,.012,d,VA,x,y,z);[-1,1].forEach(k=>{p.b(w,h,.012,VA,x,y,z+k*(d/2-.006));p.b(.012,h,d,VA,x+k*(w/2-.006),y,z);p.b(w+.02,.016,.022,VA,x,y+h-.01,z+k*d/2);p.b(.022,.016,d+.02,VA,x+k*w/2,y+h-.01,z);[-1,1].forEach(j=>p.c(.028,.02,NERO,x+k*(w/2-.06)-.01,.03,z+j*(d/2-.05),{seg:12,rot:[0,0,-PI/2]}))});p.b(.012,h-.02,d,VA,x-.06,y,z);p.b(w-.02,.004,d-.02,{c:0x2b2621,r:.15,u:.2,p:0},x,y+h*.6,z)}
    /* interruttore con il fungo rosso, appeso sotto il piano a destra */
    p.b(.12,.17,.09,{c:0xd9d3c4,r:.5,u:.5},X1-.2,.63,Z1-.09,[.1],.008);p.b(.085,.09,.012,{c:0xe0a920,r:.45,u:.3},X1-.2,.665,Z1-.043,[.1],.004);p.c(.024,.03,{c:0xb8161c,r:.35},X1-.197,.69,Z1-.034,{seg:16,rot:[.1,PI/2,0]});p.b(.03,.03,.012,{c:0xc2c0b8,r:.4},X1-.2,.725,Z1-.036,[.1]);
    p.tubo([[X1-.16,.63,Z1-.08],[X1-.1,.52,Z1-.06],[X1-.05,.45,Z1-.2],[X1-.03,.48,Z0+.3],[X1+.01,.8,Z0+.05],[X1+.01,1.3,Z0+.02]],.007,{c:0xc9c4b8,r:.6,u:.5},26);
    /* fianco destro: foglio con l'elenco; fianco sinistro: lavagnetta con la cornice arancio */
    p.b(.003,.62,.44,{c:0xe9e6dd,r:.35,u:.25},X1+.004,1.14,ZC+.13,[0,0,.0]);for(let i=0;i<13;i++)[[.09,.1+Q()*.07],[-.11,.03+Q()*.03]].forEach(([o,l],k)=>p.b(.001,.007,l,k?{c:0x9a3a38,r:.8}:{c:0x4a4a52,r:.8},X1+.0062,1.2+i*.036,ZC+.13+o));p.b(.001,.018,.22,{c:0x3a3a44,r:.8},X1+.0062,1.7,ZC+.15);
    {const AR={c:0xc9702c,r:.6,u:.3,g:[.4,0,0]},z=ZC+.12,y=1.12,w=.34,h=.58,x=X0-.008;p.b(.006,h,w,{c:0xeeebe2,r:.2,u:.15},x,y,z);[-1,1].forEach(k=>p.b(.014,h+.03,.018,AR,x,y-.015,z+k*w/2));[y-.015,y+h-.005].forEach(v=>p.b(.014,.02,w+.02,AR,x,v,z));p.b(.001,.004,.3,{c:0x4a4a52,r:.8},x-.0036,y+h-.05,z);[.06,.13,.2].forEach((o,i)=>p.b(.001,.012,.05+Q()*.03,{c:0x4a4a52,r:.8},x-.0036,y+h-.035,z-.1+i*.09))}
    /* busta di plastica appesa al montante */
    p.c(.008,.02,ACCS,X0-.012,1.52,Z0+.1,{seg:8,rot:[0,0,PI/2]});p.s(.17,.36,.2,{c:0xb7a298,r:.22,u:.4,p:.1},X0-.1,1.16,Z0+.11,{seme:101,ammacca:.45,quadro:.8});[-.05,.05].forEach(d=>p.tubo([[X0-.09,1.44,Z0+.11+d],[X0-.05,1.5,Z0+.1+d*.4],[X0-.02,1.53,Z0+.1]],.004,{c:0xb7a298,r:.3},8));
    /* sopra: turbina (tamburo blu con i bordi chiari e il motore alettato), secchiello avorio, scatola blu, due vasi crudi, piattino, attrezzi */
    p.con(XC+.13,YT+.008,Z0+.3,0,p=>{p.c(.28,.02,{c:0xb9b2a4,r:.6,u:.6,p:.9},0,0,0,{seg:40});p.c(.268,.19,TURB,0,.02,0,{seg:40});p.c(.28,.012,{c:0xb9b2a4,r:.6,u:.6,p:1},0,.21,0,{seg:40});for(let i=0;i<12;i++){const a=i*PI/6;p.c(.007,.006,ACCS,Math.cos(a)*.25,.222,Math.sin(a)*.25,{seg:6})}
      const AL={c:0xaaa79d,r:.5,m:.4,u:.5,p:.7};p.c(.1,.014,AL,0,.222,0,{seg:24});p.c(.066,.17,AL,0,.236,0,{seg:22});for(let i=0;i<22;i++){const a=i*PI/11;p.b(.02,.13,.004,AL,Math.cos(a)*.074,.245,Math.sin(a)*.074,[-a])}p.t([[0,0],[.084,0],[.086,.01],[.084,.055],[.07,.07],[0,.074]],AL,0,.385,0,1,{seg:24});p.b(.07,.09,.05,AL,.085,.26,.05,[.6],.006);
      etichetta(p,.12,.1,.241,.09,.035,ACC);/* filo del motore: scende dietro la cabina (prima saliva sul muro e finiva a mezz'aria, giro 203) */p.tubo([[.11,.3,.06],[.15,.26,-.08],[.13,.12,-.25],[.12,-.02,-.325],[.12,-.5,-.33],[.14,-1.2,-.33]],.007,NERO,26)});
    {const AV={c:0xddcf9e,r:.4,u:.4,p:.4};p.b(.2,.18,.18,AV,X0+.15,YT+.008,ZC-.02,[.15],.02);p.b(.225,.02,.205,AV,X0+.15,YT+.185,ZC-.02,[.15],.01);p.tubo([[X0+.04,YT+.16,ZC+.05],[X0+.08,YT+.05,ZC+.1],[X0+.2,YT+.06,ZC+.09],[X0+.26,YT+.16,ZC+.03]],.004,BIANCO,14);
      p.b(.1,.004,.001,NERO,X0+.165,YT+.1,ZC+.071,[.15])}
    p.b(.32,.3,.15,{c:0x23506b,r:.5,u:.3},XC-.22,YT+.008,ZC-.02,[-.1]);p.b(.13,.045,.001,BIANCO,XC-.27,YT+.24,ZC+.056,[-.1]);p.b(.16,.1,.001,{c:0x141c22,r:.5},XC-.2,YT+.09,ZC+.0565,[-.1]);p.b(.1,.045,.001,{c:0xd0a81c,r:.5},XC-.17,YT+.05,ZC+.058,[-.1]);
    p.t([[0,0],[.045,0],[.075,.04],[.092,.1],[.095,.14],[.088,.14],[.08,.09],[0,.05]],COTTO,X0+.42,YT+.008,Z1-.14,1,{seg:24});p.t([[0,0],[.05,0],[.062,.03],[.056,.075],[.042,.095],[.055,.12],[.068,.165],[.062,.165],[.04,.11],[0,.1]],COTTO,X0+.62,YT+.008,Z1-.14,1,{seg:24});
    p.t([[0,0],[.045,0],[.07,.012],[.072,.02],[.04,.012],[0,.01]],BIANCO,X1-.2,YT+.075,Z1-.16,1,{seg:24,rot:[-.3,1.25,0]});p.b(.2,.05,.09,CART,X1-.3,YT+.008,Z1-.28,[.3]);p.b(.1,.02,.02,ACCS,X1-.1,YT+.008,Z1-.2,[.7]);
    /* pistola gialla appesa all'angolo davanti a destra, tubo blu a spirale fino al compressore, tubo arancio a spirale per terra */
    pistola(p,X1+.03,YT-.09,Z1+.02,1.2,{c:0xe0b81a,r:.35,u:.3},-1.2);const TB={c:0x2a86a8,r:.35,u:.15,p:.1},TA={c:0xd9702e,r:.4,u:.15,p:.1};
    spirale(p,[[X1+.05,YT-.16,Z1+.03],[X1+.07,1.35,Z1-.0],[X1+.09,.9,Z1-.04],[X1+.13,.55,Z1-.1],[X1+.17,.4,Z1-.22]],15,.0052,t=>.012+.045*Math.min(1,t*6,(1-t)*8),TB);spirale(p,[[X1+.17,.4,Z1-.22],[X1+.23,.3,Z1-.1],[X1+.32,.22,Z1-.1]],8,.0052,.052,TB,120);
    p.tubo([[X1-.12,YP-.0,Z1-.03],[X1-.06,YP+.02,Z1+.02],[X1-.1,.75,Z1+.03],[X1-.08,.55,Z1+.03]],.0055,TA,16);spirale(p,[[X1-.08,.55,Z1+.03],[X1-.1,.35,Z1+.06],[X1-.07,.12,Z1+.08]],7,.0055,t=>.035+t*.03,TA,110);[0,1,2,3,4].forEach(i=>p.agg(new THREE.TorusGeometry(.085+i*.006,.0055,5,30),TA,X1-.05+(Q()-.5)*.05,.012+i*.012,Z1+.09+(Q()-.5)*.04,[Q()*3,PI/2+(Q()-.5)*.35,0]));

    /* compressore: serbatoio giallo coricato verso la sala, maniglia, ruote, gruppo motore nero con il carter, testata alettata, pressostato */
    p.con(-.13,0,-1.02,-.12,p=>{const G={c:0xe0a312,r:.28,u:.35,p:.4},yc=.215,R=.145,l=.5,pr=[];for(let i=0;i<=6;i++){const a=i/6*PI/2;pr.push([Math.sin(a)*R,-Math.cos(a)*.065])}for(let i=0;i<=6;i++){const a=i/6*PI/2;pr.push([Math.cos(a)*R,l+Math.sin(a)*.065])}
      p.t(pr,G,0,yc,-l/2,1,{seg:36,rot:[0,PI/2,0]});[-.17,.17].forEach(z=>p.agg(new THREE.TorusGeometry(R+.0005,.0035,5,34),G,0,yc,z));
      [[.02,.15],[-.05,.11],[.07,.12]].forEach(([z,w],i)=>{});for(let i=0;i<6;i++)p.b(.0015,.05+(i%2)*.012,.03,{c:0x9c1f4a,r:.5},R-.001-.002*Math.abs(i-2),yc-.01,-.12+i*.045,[0,0,.0]);
      [-1,1].forEach(k=>{p.c(.075,.035,{c:0x1c1b1b,r:.9,u:.5},k*(R+.03)+.0175,.075,-.2,{seg:22,rot:[0,0,PI/2]});p.c(.04,.037,ACCS,k*(R+.03)+.0185,.075,-.2,{seg:16,rot:[0,0,PI/2]});p.b(.06,.05,.05,G,k*.08,.05,.2,0,.006)});p.c(.01,.36,ACCS,.18,.075,-.2,{seg:8,rot:[0,0,PI/2]});p.b(.2,.02,.05,{c:0x1c1b1b,r:.9},0,.03,.2,0,.005);
      p.tubo([[-.1,yc+.1,.08],[-.105,yc+.2,.17],[-.1,yc+.27,.24],[-.07,yc+.29,.27],[.07,yc+.29,.27],[.1,yc+.27,.24],[.105,yc+.2,.17],[.1,yc+.1,.08]],.0135,G,40);
      p.b(.2,.012,.32,ACCS,0,yc+R-.006,-.09);const yb=yc+R+.006,CA={c:0x232225,r:.6,u:.6,p:.8};p.b(.15,.16,.17,CA,.0,yb,-.18,0,.03);p.b(.05,.24,.27,CA,.095,yb-.01,-.13,0,.02);p.c(.062,.16,CA,0,yb+.2,-.21,{seg:22,rot:[0,PI/2,0]});p.b(.13,.03,.15,CA,0,yb+.255,-.13,0,.01);for(let i=0;i<9;i++)p.b(.1,.004,.006,{c:0x3a393c,r:.6,p:.6},0,yb+.285,-.19+i*.014);
      p.c(.05,.012,NERO,0,yb+.2,-.05,{seg:22,rot:[0,PI/2,0]});[.02,.032,.043].forEach(r=>p.agg(new THREE.TorusGeometry(r,.0025,4,22),{c:0x4a494c,r:.5},0,yb+.2,-.037));p.b(.03,.05,.002,{c:0xd8c81c,r:.6},.06,yb+.17,-.045);
      const AL={c:0x8b8a86,r:.45,m:.55,u:.5,p:.5};p.b(.09,.13,.1,AL,-.02,yb,.0,0,.008);for(let i=0;i<7;i++)p.b(.115,.005,.125,AL,-.02,yb+.02+i*.015,0);p.b(.1,.03,.11,AL,-.02,yb+.13,0,0,.006);p.tubo([[-.07,yb+.14,.0],[-.12,yb+.12,.04],[-.11,yb+.03,.1],[-.04,yb+.01,.13]],.007,{c:0xa9743a,r:.35,m:.6},14);
      p.b(.07,.075,.07,NERO,.03,yb-.01,.13,0,.008);p.b(.03,.012,.03,{c:0xb8161c,r:.4},.03,yb+.065,.13,0,.004);[[-.045,.13],[.09,.12]].forEach(([x,z],i)=>{p.c(.008,.06,ACC,x,yb-.02,z,{seg:8});p.c(.024,.014,ACC,x,yb+.055,z,{seg:18,rot:[0,PI/2,0]});p.c(.02,.002,BIANCO,x,yb+.055,z+.014,{seg:18,rot:[0,PI/2,0]});p.b(.002,.014,.001,CIFRE,x,yb+.055,z+.0165,[0,0,.6+i])});p.c(.012,.03,{c:0xc09a3a,r:.3,m:.7},-.02,yb+.02,.17,{seg:10,rot:[0,PI/2,0]});
      p.tubo([[.05,yb+.04,-.2],[.16,yb-.05,-.1],[.17,yc-.02,.08],[.12,.12,.2],[.02,.012,.34],[-.2,.012,.42]],.006,NERO,26)})});

  /* ---------- 5 · tavolino della smaltatura: piano giallino su gambe sottili incrociate ---------- */
  Z('5',p=>{const x=-1.81,z=-.7,y=.8,GA={c:0x55504a,r:.5,m:.4,u:.7,p:.3};p.b(.58,.022,.58,{c:0xe9dc9c,r:.4,u:.4,p:.2},x,y,z,[.04],.004);p.b(.584,.006,.584,{c:0xb9a878,r:.8},x,y+.004,z,[.04]);p.c(.016,.42,GA,x,.38,z,{seg:10});
    [0,1,2].forEach(i=>{const a=.5+i*2.094,c=Math.cos(a),s=Math.sin(a);p.tubo([[x+c*.02,.5,z+s*.02],[x+c*.16,.24,z+s*.16],[x+c*.31,.008,z+s*.31]],.0085,GA,8);p.tubo([[x+c*.17,.225,z+s*.17],[x,.4,z]],.005,GA,3);p.c(.013,.016,NERO,x+c*.31,0,z+s*.31,{seg:8})});[-1,1].forEach(k=>p.tubo([[x+k*.22,y,z-.2],[x,y-.09,z],[x-k*.22,y,z+.2]],.008,GA,8));
    const yp=y+.022;p.con(x-.06,yp,z+.02,.12,p=>{p.b(.4,.012,.3,BIANCO,0,0,0,0,.006);[-1,1].forEach(k=>{p.b(.4,.026,.012,BIANCO,0,0,k*.15,[0,k*.3],.005);p.b(.012,.026,.3,BIANCO,k*.2,0,0,[0,0,-k*.3],.005)});p.b(.32,.062,.24,{c:0xd98a12,r:.95,u:.4,p:0},-.01,.012,0,[.03],.014);
      [[-.03,.04,.2,.05,.5],[.02,-.02,.12,.1,-.6],[-.08,-.05,.06,.05,.2],[.09,.06,.06,.03,1]].forEach(([a,b,w,d,r],i)=>p.s(w,.004,d,{c:0x2b231a,r:.95},a,.0725,b,{ry:r,seme:120+i,ammacca:.6}));p.s(.13,.004,.05,{c:0xe9b030,r:.95},.05,.0726,-.06,{ry:.7,seme:126,ammacca:.5})});
    p.t([[0,0],[.058,0],[.062,.006],[.07,.16],[.074,.165],[.068,.168],[.055,.02],[0,.014]],{c:0xe6dccb,r:.4,u:.3},x+.13,yp,z-.2,1,{seg:26});p.tubo([[x+.195,yp+.14,z-.2],[x+.235,yp+.125,z-.2],[x+.235,yp+.06,z-.2],[x+.19,yp+.045,z-.2]],.008,{c:0xe6dccb,r:.4},12);
    p.c(.028,.055,{c:0xc99a4a,r:.25,u:.2},x+.215,yp,z-.05,{seg:16});p.c(.03,.012,{c:0xa9adb0,r:.35,m:.6},x+.215,yp+.055,z-.05,{seg:16});p.s(.06,.035,.045,COTTO,x+.12,yp,z-.05,{seme:128});
    p.con(x+.2,yp,z+.12,.35,p=>{p.b(.15,.02,.055,{c:0xe9e4d8,r:.95,u:.4},0,0,0);for(let i=0;i<9;i++)p.b(.004,.02,.057,{c:0xc9c2b2,r:.95},-.066+i*.0165,0,0);p.b(.155,.022,.06,{c:0xc01620,r:.3,u:.15},0,.02,0,0,.008);p.b(.12,.03,.026,{c:0xc01620,r:.3,u:.15},0,.045,0,0,.01)})});

  /* ---------- 6 · contro il pilastro dell'arco: quattro secchi grandi con il coperchio arancio, in cima la smerigliatrice verde con il filo ---------- */
  Z('6',p=>{const x=-3.27,z=-1.26,AC={c:0xe08a1c,r:.4,u:.3,p:.3},giro=(y,h,a,da,s,r0,r1)=>p.agg(new THREE.CylinderGeometry(r1,r0,h,14,1,true,a,da).translate(0,h/2,0),s,x,y,z);
    for(let i=0;i<4;i++){const y=i*.285,o=i*.7+.2;p.t([[0,0],[.128,0],[.132,.006],[.152,.27],[0,.27]],BIANCO,x,y,z,1,{seg:30});p.t([[.0,.262],[.156,.262],[.162,.266],[.162,.29],[.152,.296],[.146,.288],[0,.288]],AC,x,y,z,1,{seg:30});
      giro(y+.05,.17,o-.2,1.5,{c:0xe9ece6,r:.45},.1365,.1492);giro(y+.17,.045,o-.2,.9,{c:0x2d5f86,r:.45},.1457,.1492);giro(y+.06,.05,o+.7,.6,{c:0x3f8f5a,r:.45},.1375,.1413);giro(y+.12,.012,o,.8,{c:0x55605a,r:.5},.142,.1429);giro(y+.095,.02,o,.55,{c:0x3f8f5a,r:.45},.1405,.142)}
    const y=1.142;p.con(x,y,z,.5,p=>{p.c(.028,.17,{c:0x1f6b45,r:.4,u:.4},-.1,.035,0,{seg:16,rot:[0,0,-PI/2]});p.c(.031,.07,NERO,-.16,.035,0,{seg:16,rot:[0,0,-PI/2]});p.b(.05,.05,.05,ACCS,.09,.01,0,0,.01);p.c(.055,.006,NERO,.1,.004,0,{seg:22});p.c(.012,.1,NERO,.08,.035,.02,{seg:10,rot:[0,PI/2,0]})});
    p.tubo([[x-.14,y+.04,z+.07],[x-.18,y-.05,z+.12],[x-.185,.6,z+.14],[x-.17,.25,z+.16],[x-.05,.012,z+.22],[x+.12,.012,z+.3]],.005,NERO,30)});

  /* ---------- angolo accanto al portone: scatole impilate, bidoni pieni di pezzi rotti, tavole, sacco ---------- */
  {const p=pezzi(),SEC=[[0,0],[.86,0],[.9,.02],[1,1.6],[1.06,1.61],[1.06,1.7],[.96,1.7],[.86,.1],[0,.1]];
    const cocci=(x,y,z,r,n)=>{for(let i=0;i<n;i++){const a=Q()*6.3,d=Math.sqrt(Q())*r,s=[SHARD,{c:0xe6ddd2,r:.8,u:.3},{c:0xc9a58c,r:.9,u:.3}][i%3];if(i%4===0)p.t([[.7,0],[1,0],[1,1.6],[.86,1.6],[.86,.2],[.7,.2]],s,x+Math.cos(a)*d,y,z+Math.sin(a)*d,.035,{seg:14,rot:[Q()*3,Q()*1.4,Q()]});else p.b(.05+Q()*.09,.012,.05+Q()*.08,s,x+Math.cos(a)*d,y+Q()*.05,z+Math.sin(a)*d,[Q()*3,(Q()-.5)*1.6,(Q()-.5)*1.4],.004)}};
    /* cartoni uno sull'altro contro il muro, la cassetta nera in cima, storta */
    const sc=(x,y,z,w,h,d,ry,rx=0,s=CART)=>p.con(x,y,z,ry,p=>{p.b(w,h,d,s,0,0,0,[0,rx]);p.b(w*.98,.002,.05,{c:0xc9a56a,r:.35,u:.2},0,h+.0005,0,[0,rx]);p.b(w*.3,h*.3,.001,{c:0xe4dccb,r:.8},w*.15,h*.3,d/2+.0008,[0,rx])});
    sc(2.98,0,1.78,.5,.36,.48,.05);sc(2.93,.36,1.82,.46,.28,.42,-.12,.04);sc(2.99,.65,1.8,.42,.2,.36,.16,.1);sc(2.42,0,1.86,.32,.3,.3,.3);
    p.con(2.97,.9,1.76,.25,p=>{const N2={c:0x1b1b1c,r:.55,u:.4,p:.5};[0,1].forEach(k=>{const y=k*.09,r=[0,.12+k*.03,.1];p.b(.46,.012,.3,N2,0,y,0,r);[-1,1].forEach(j=>{for(let i=0;i<9;i++)p.b(.022,.12,.008,N2,-.21+i*.052,y,j*.145,r);p.b(.46,.022,.012,N2,0,y+.11,j*.147,r);for(let i=0;i<6;i++)p.b(.008,.12,.022,N2,j*.225,y,-.12+i*.048,r);p.b(.012,.022,.3,N2,j*.227,y+.11,0,r)})})});
    /* bidone nero pieno di piatti e cocci, secchio verde con dentro il bianco, cestino grigio col coperchio, cartone di tubi, sacco grigio */
    p.t(SEC,NERO,2.62,0,1.36,.2,{seg:26});cocci(2.62,.33,1.36,.13,14);for(let i=0;i<7;i++)p.t([[0,0],[.6,0],[1,.1],[1,.16],[.6,.07],[0,.07]],{c:0xddd5c8,r:.6,u:.4},2.57+Q()*.015,.4+i*.014,1.3+Q()*.012,.12,{seg:22,rot:[0,.12,.08]});p.b(.2,.09,.14,SHARD,2.72,.38,1.42,[.5,.2,.3],.01);
    p.t(SEC,{c:0x8fb49a,r:.4,u:.4},3.13,0,1.22,.145,{seg:24});p.t(SEC,BIANCO,3.13,.18,1.22,.14,{seg:24});cocci(3.13,.39,1.22,.09,10);
    p.con(3.2,0,.82,-.1,p=>{const C2={c:0x6a625c,r:.45,u:.4,p:.4};p.b(.25,.4,.24,C2,0,0,0,0,.02);p.b(.27,.045,.26,{c:0x544c4e,r:.4,u:.4,p:.6},0,.4,0,0,.012);p.tubo([[-.13,.36,.02],[-.15,.3,.1],[-.02,.27,.15],[.12,.3,.1],[.13,.36,.02]],.006,NERO,14)});
    p.con(2.98,0,.98,.4,p=>{p.b(.2,.17,.2,CART,0,0,0);for(let i=0;i<6;i++)p.t([[.6,0],[1,0],[1,5],[.6,5]],SHARD,-.05+(i%3)*.05,.1,-.04+(i/3|0)*.07,.022,{seg:12,rot:[Q()*3,.25+Q()*.4,0]})});p.s(.2,.34,.14,{c:0x8d877c,r:.4,u:.4,p:.2},2.86,0,1.12,{ry:.6,seme:140,ammacca:.45,quadro:.8});
    /* tavole appoggiate al portone: rossa, marrone, crema con il foro */
    p.b(.012,.78,.6,{c:0x9c2430,r:.6,u:.4},3.41,0,1.13,[0,0,-.09]);p.b(.012,.7,.56,CART,3.375,0,1.1,[0,0,-.1]);p.b(.014,.68,.54,{c:0xddcfae,r:.7,u:.5},3.33,0,1.14,[.02,0,-.12]);p.c(.012,.002,NERO,3.283,.42,1.14,{seg:10,rot:[0,0,PI/2]});
    const g=gruppo();chiudi(p,g);selezionabile(g,{k:'smaltimento',sz:[1.0,.8,.9]})}

  /* ---------- appesi al muro dei forni: vanno via con lui ---------- */
  {const p=pezzi(),z=-2.092;
    /* nicchia del vecchio quadro, cartello, prese industriali, tubi dei fili */
    p.b(.42,.56,.02,{c:0xd9cba6,r:.85,u:.4,p:.2},3.02,1.38,z);p.b(.35,.48,.006,{c:0x57524a,r:.7,u:.8,p:.3},3.02,1.42,z+.012);for(let i=0;i<10;i++)p.b(.03+Q()*.08,.0015,.0006,{c:0x9a9488,r:.9},2.9+Q()*.24,1.46+Q()*.4,z+.0155,[0,0,(Q()-.5)*1.6]);
    p.b(.21,.29,.003,{c:0xe9e5da,r:.45},1.96,1.88,z);p.b(.19,.22,.001,{c:0xa8202a,r:.4},1.96,1.94,z+.002);const BI={c:0xeeebe2,r:.5};p.b(.036,.1,.001,BI,1.915,1.97,z+.003,0);p.b(.014,.02,.001,BI,1.915,2.07,z+.003);p.b(.045,.007,.001,BI,1.935,2.095,z+.003,[0,0,-.3]);p.tubo([[1.905,2.085,z+.003],[1.885,2.06,z+.003],[1.89,2.01,z+.003]],.003,BI,8);[[1.99,.03,.05,.3],[2.01,.045,.08,0],[2.03,.03,.055,-.3]].forEach(([x,w,h,r],i)=>p.s(w,h,.002,BI,x,1.965,z+.003,{seme:150+i,ammacca:.4}));p.b(.13,.02,.001,{c:0x2a2a2a,r:.6},1.95,1.9,z+.002);
    p.con(-.07,1.02,z,0,p=>{const G={c:0xb9b3a5,r:.5,u:.4,p:.4};p.b(.24,.2,.1,G,0,.24,0,0,.008);p.b(.21,.11,.004,{c:0x8d8a7c,r:.25,u:.3},0,.28,.052);p.b(.05,.012,.012,G,0,.262,.055);p.b(.105,.23,.09,{c:0x2b4c98,r:.45,u:.3},-.055,0,0,0,.006);p.b(.105,.23,.09,G,.055,0,0,0,.006);
      [[-.055,.16,.026,BIANCO],[.055,.16,.026,G]].forEach(([x,y,r,s])=>{p.c(r,.016,s,x,y,.045,{seg:20,rot:[0,PI/2,0]});p.b(.01,.04,.008,s,x,y-.02,.06,[0,0,.8])});p.c(.045,.035,{c:0xb81c24,r:.4},-.055,.06,.045,{seg:24,rot:[0,PI/2,0]});p.c(.034,.05,BIANCO,-.055,.06,.05,{seg:20,rot:[0,PI/2,0]});p.c(.045,.045,{c:0x4a66a6,r:.4},.055,.06,.045,{seg:24,rot:[0,PI/2,0]});
      p.c(.034,.11,BIANCO,.055,-.07,.09,{seg:18});p.c(.04,.03,{c:0x3a4f9a,r:.4},.055,-.02,.09,{seg:18});p.c(.03,.09,{c:0x3a4f9a,r:.4},.05,-.17,.09,{seg:16});const F={c:0xd6d0c2,r:.55,u:.4};
      p.tubo([[-.055,.05,.1],[-.07,-.08,.12],[-.1,-.4,.1],[-.12,-.8,.12],[-.1,-1.0,.2]],.007,F,22);p.tubo([[.06,.0,.12],[.1,-.2,.14],[.08,-.55,.12],[.0,-.95,.14],[-.02,-1.0,.25]],.007,F,22);p.tubo([[.05,-.17,.09],[.04,-.5,.08],[.02,-1.0,.12]],.007,{c:0x8d877c,r:.6},14)});
    const TU={c:0xb9ab92,r:.6,u:.5,p:.4};p.c(.012,1.5,TU,-.07,1.46,z+.012,{seg:10});[1.7,2.2,2.7].forEach(y=>p.b(.035,.018,.02,TU,-.07,y,z+.008));p.tubo([[-.07,2.95,z+.012],[-.12,2.985,z+.012],[-.9,2.985,z+.012]],.012,TU,8);p.tubo([[3.32,3.0,z+.012],[3.32,2.05,z+.012],[3.3,2.0,z+.012],[3.2,1.99,z+.012]],.012,TU,14);
    /* lastre grigie appoggiate nell'angolo, per terra */
    lato(chiudi(p,S),'forni')}
  {const p=pezzi();[[3.2,.55,.3,.0],[3.28,.42,.36,.25],[3.12,.36,.42,-.2],[3.05,.2,.24,.4]].forEach(([x,h,w,r],i)=>p.b(w,h,.012,{c:[0x8d8378,0x9c9183,0xa89c8a,0x857a6e][i],r:.9,u:.6},x,0,-1.98+i*.07,[r,-.22,(Q()-.5)*.1]));chiudi(p,S)}
}
