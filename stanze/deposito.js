/* ===== Stanza: DEPOSITO =====
   Sala voltata oltre P1 e P2 del Laboratorio: corridoio al centro, pedane tutt'attorno, scala in muratura a ovest.
   I TESTI stanno in contenuti/deposito.json; le specifiche in docs/stanze/deposito.md. Muri, volta e luce in prova/stanze/deposito.js.
   Coordinate del Laboratorio (posizione 0): metri, y verso l'alto, pavimento a y = 0, pedane a y = 0,58. */
registraStanza({
  id:'deposito',
  posizione:{x:0,z:0,rot:0},
  centro:[.9,5.34],
  doors:[{id:'P1',p:[-3.55,1.1,2.9],w:.97,h:2.4,wall:'sud'},{id:'P2',p:[3.13,1.1,2.9],w:1.24,h:2.08,wall:'sud'},{id:'P5',p:[-5.475,3.6,8.9],w:.98,h:1.9,y0:2.62,wall:'in cima alla scala'}],
  etichette:{'1':[[.5,2.2,7.2]],'2':[[-3.6,1.7,6.8]],'3':[[-5.3,1.9,3.8]],'4':[[.5,1.8,3.8]],'5':[[4.5,1.6,3.3]],'6':[[6,2.4,3.6]],'7':[[6.1,1.8,5.8]],'8':[[4.3,2,7.3]],'9':[[.2,2,5.4]],'10':[[3.2,1.2,5.5]]},
  viste:{insieme:[[13.5,12.5,18],[.6,.8,5.3]],alto:[[.9,24,5.35],[.9,0,5.34]],occhio:[2.2,1.6,4.6]},
  dentro:p=>p.z>2.7&&p.z<7.7&&p.x>-5.95&&p.x<5.2+.33*(p.z+.275)&&p.y<4.7,
  ombra:{left:-8,right:9,top:6,bottom:-6},
  direzioneZoom:{'1':[.1,0,-1],'2':[.35,0,-1],'3':[1,0,.35],'4':[0,0,1],'5':[-.2,0,1],'6':[-1,0,.35],'7':[-1,0,0],'8':[-.35,0,-1],'9':[-.5,0,.8],'10':[-.2,0,-1]},
  /* tra il muretto e gli scaffali al centro, che lo coprivano (giro 120) */
  /* con l'edificio chiuso si vede solo in fila, dalla P3 e dalle porte del Laboratorio (motore, giro 123) */
  portali:[[[-3.95,0,-3.6],[-2.6,0,-3.6],[-2.6,2.7,-3.6],[-3.95,2.7,-3.6]]],
  visteZona:{'4':[[-1.2,3.2,5.3],[.9,.8,3.5]]},
  /* arredi e cose, dalle foto dello scan: posizioni e ingombri misurati, forme semplificate. Ogni gruppo è una mesh sola (M.A.pezzi) */
  oggetti(M){
    const {S,zone,ripiano,selectSlot,selezionabile,tag,rnd}=M,{pezzi}=M.A,q=rnd(113),PED=.58,PI=Math.PI;
    /* ---------- sostanze ---------- */
    const ZINCO={c:0xb9bbb8,r:.45,m:.2,u:.45,p:.5},TRUC={c:0xb58a5c,r:.8,u:.35,p:.5,g:[0,0,.35]},CART={c:0xa9804f,r:.92,u:.35,p:.4,g:[0,1,0]},CART2={c:0x94683d,r:.92,u:.4,p:.4,g:[0,1,0]},
      NASTRO={c:0xc7a878,r:.35,u:.1},ETICH={c:0xeeece6,r:.7,u:.1},NERO={c:0x1c1c1e,r:.55,u:.3},PLNERA={c:0x17171a,r:.3,u:.2,p:.3},GRIGIO={c:0x7d8082,r:.5,m:.15},
      COTTO={c:0xb27a56,r:.9,u:.3,p:.3},COTTO2={c:0xc4946f,r:.9,u:.3,p:.3},BISC={c:0xe9dfcd,r:.85,u:.15,p:.2},SMALTO={c:0xf0ede4,r:.22,u:.1,p:.3},BLUV={c:0x27405e,r:.25,u:.1},PETR={c:0x14495a,r:.22,u:.1},ROSSO={c:0xa91d17,r:.2,u:.1,p:.2},
      GESSO={c:0xe6e2d6,r:.95,u:.35,p:.1},POLI={c:0xeeede8,r:.8,u:.15,p:.2},LEGNO={c:0xb9834f,r:.7,u:.4,p:.4,g:[1,0,0]},PINO={c:0xc79a63,r:.72,u:.35,p:.4,g:[1,0,0]},SCURO={c:0x5c2c1c,r:.5,u:.5,p:.5,g:[.8,0,0]},
      BLU={c:0x21489a,r:.5,m:.1,u:.5,p:.5},SACCO={c:0xd9d4c8,r:.7,u:.3,p:.2},KRAFT={c:0xb18a5e,r:.9,u:.4,p:.2,g:[0,.8,0]},PLAST={c:0xb7ada0,r:.3,u:.4,p:.2},STOFFA={c:0xdcd6c8,r:.95,u:.3,p:.1},VERDE={c:0x2f7d56,r:.4,u:.4},OSB={c:0xb58449,r:.8,u:.2,p:.3,g:[0,0,1]},COMP={c:0xc9a57a,r:.75,u:.3,p:.3,g:[.8,0,0]};
    /* ---------- forme ricorrenti ---------- */
    const VASO=[[0,0],[.32,0],[.5,.3],[.5,.55],[.28,.82],[.24,.9],[.34,1],[.3,1],[.2,.88],[0,.8]],COPPA=[[0,0],[.35,0],[.36,.06],[.8,.35],[1,.62],[.96,.62],[.72,.34],[0,.12]],BICCH=[[0,0],[.36,0],[.44,.5],[.5,1],[.46,1],[.4,.5],[0,.12]],
      ANFORA=[[0,0],[.22,0],[.3,.1],[.5,.45],[.46,.62],[.2,.8],[.14,.86],[.22,1],[.18,1],[.1,.86],[0,.8]],PIATTO=[[0,0],[.5,0],[.62,.05],[1,.16],[.98,.2],[.6,.09],[0,.05]],CONO=[[0,0],[1,0],[1,.06],[.12,.9],[.1,1],[0,1]],SECCHIO=[[0,0],[.74,0],[1,1.6],[1.05,1.6],[1.05,1.7],[.95,1.7],[.72,.1],[0,.1]];
    /* scaffale a bulloni: montanti forati a L, due correnti per ripiano, piano in truciolato. liv: quote dei piani dal piede */
    function scaffale(p,w,d,h,liv,{ferro=ZINCO,piano=TRUC,corr=.045}={}){const a=w/2,b=d/2;
      [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([i,k])=>{p.b(.036,h,.004,ferro,i*(a-.018),0,k*(b-.002));p.b(.004,h,.036,ferro,i*(a-.002),0,k*(b-.018))});
      liv.forEach(y=>{[-1,1].forEach(k=>p.b(w-.01,corr,.012,ferro,0,y-corr,k*(b-.008)));[-1,1].forEach(i=>p.b(.012,corr,d-.02,ferro,i*(a-.008),y-corr,0));p.b(w-.03,.012,d-.03,piano,0,y-.006,0)})}
    /* scatolone: chiuso con il nastro, oppure aperto con le alette */
    function scatolone(p,w,h,d,x,y,z,ry=0,{aperto=false,s=CART,etich=true}={}){p.con(x,y,z,ry,p=>{
      if(!aperto){p.b(w,h,d,s,0,0,0);p.b(w+.002,.002,.05,NASTRO,0,h,0);[-1,1].forEach(i=>p.b(.002,.09,.05,NASTRO,i*w/2,h-.09,0))}
      else{const t=.008;p.b(w,t,d,s,0,0,0);[-1,1].forEach(i=>{p.b(w,h,t,s,0,0,i*(d/2-t/2));p.b(t,h,d-2*t,s,i*(w/2-t/2),0,0);
          p.b(w,d*.42,t,s,0,h,i*d/2,[0,i*2.1,0]);p.b(t,w*.3,d,s,i*w/2,h,0,[0,0,-i*2.0])})}
      if(etich)p.b(w*.24,h*.22,.002,ETICH,w*.22,h*.5,-d/2-.001)})}
    const cassetta=(p,w,h,d,s,x,y,z,ry=0)=>p.con(x,y,z,ry,p=>{const t=.012;p.b(w,t,d,s,0,0,0);
      [-1,1].forEach(i=>{for(let k=0;k<4;k++){p.b(w,h*.15,t,s,0,h*(.05+k*.255),i*(d/2-t/2));p.b(t,h*.15,d,s,i*(w/2-t/2),h*(.05+k*.255),0)}
        for(let k=0;k<=6;k++)p.b(.012,h*.95,t,s,-w/2+.006+k*(w-.012)/6,0,i*(d/2-t/2));for(let k=0;k<=3;k++)p.b(t,h*.95,.012,s,i*(w/2-t/2),0,-d/2+.006+k*(d-.012)/3)})});
    const stampo=(p,w,h,d,x,y,z,ry=0)=>p.con(x,y,z,ry,p=>{p.b(w,h*.5-.003,d,GESSO,0,0,0,0,.012);p.b(w*.99,h*.5,d*.99,GESSO,.004,h*.5,0,0,.012);p.b(w+.006,.024,d+.006,NERO,0,h*.42,0)});
    const polistirolo=(p,w,h,d,x,y,z,ry=0,cinghia)=>p.con(x,y,z,ry,p=>{p.b(w,h*.82,d,POLI,0,0,0,0,.02);p.b(w+.012,h*.17,d+.012,POLI,0,h*.83,0,0,.02);
      if(cinghia){const s={c:cinghia,r:.6};p.b(.045,.004,d+.02,s,0,h+.001,0);[-1,1].forEach(k=>p.b(.045,h,.004,s,0,0,k*(d/2+.008)));p.b(.07,.09,.03,{c:0xe85a1c,r:.4},0,h*.55,-d/2-.02)}});
    const pannello=(p,w,h,s,x,y,z,ry,incl,sp=.018)=>p.b(w,h,sp,s,x,y,z,[ry,incl,0]);
    const cavalletto=(p,w,h,x,z,ry=0)=>p.con(x,PED,z,ry,p=>{p.b(w,.06,.05,PINO,0,h-.06,0);[-1,1].forEach(i=>{[-1,1].forEach(k=>p.b(.05,h-.03,.028,PINO,i*(w/2-.1),0,k*.2,[0,-k*.26,0]));p.b(.03,.05,.3,PINO,i*(w/2-.1),h*.32,0)})});
    /* gruppo di oggetti di una zona: coordinate della sala */
    const Z=(n,f)=>{const g=zone(n),p=pezzi();f(p);p.mesh(g);return g};
    /* cosa che si tocca da sola: il suo materiale, così si accende solo lei */
    const COSA=(k,sz,f)=>{const p=pezzi();f(p);const o=p.mesh(S);o.material=o.material.clone();return selezionabile(o,{k,sz})};

    /* ---------- 1 · scaffali dei pezzi (nord): quattro moduli, cinque ripiani ---------- */
    {const NOMI=['sinistro','centro sinistro','centro destro','destro'],W=.9625,XM=[1.919,.956,-.006,-.969],ZC=7.52,LIV=[1.0,1.38,1.76,2.12,2.47],g=zone('1'),p=pezzi();
      XM.forEach(x=>p.con(x,PED,ZC,0,p=>scaffale(p,W-.01,.45,1.9,LIV.map(y=>y-PED),{piano:{c:0x8a7a66,r:.7,u:.4,p:.5}})));p.mesh(g);
      const Y=[PED+.002,...LIV.slice(0,4)],fila=(n,f)=>{for(let i=0;i<n;i++)f(-W/2+.1+(i+.5)*(W-.2)/n,i)},gx=()=>(q()-.5)*.1;
      const vasi=(p,n,y,sost,prof,k,z=0)=>fila(n,(x,i)=>p.t(prof,sost[i%sost.length],x,y,z+gx(),k*(.85+q()*.3),{seg:14}));
      const CONT=[
        [p=>{p.s(.42,.4,.36,PLNERA,.22,0,-.05,{seme:3});p.s(.34,.3,.3,{c:0x3a5566,r:.5},-.05,0,-.02,{seme:4});scatolone(p,.28,.24,.3,-.3,0,-.05,.1,{s:CART2});p.b(.24,.12,.16,{c:0x9ad23a,r:.4},-.3,.24,-.05,[.1],.03);fila(8,(x,i)=>p.c(.03,.09,[ROSSO,SMALTO,{c:0x4b3524,r:.3}][i%3],.05+x*.4,0,-.3+(i%2)*.07,{seg:10}))},
         p=>{for(let i=0;i<4;i++)p.t(PIATTO,[{c:0xb8c9c4,r:.25},BLUV,SMALTO][i%3],-.3,i*.022,0,.13);p.s(.2,.12,.16,{c:0x5b3f7c,r:.6},.32,0,-.05,{seme:6});for(let i=0;i<6;i++)p.t(COPPA,COTTO,.02,i*.02,.02,.1);p.t(COPPA,{c:0x8fb3b5,r:.25},.02,0,-.13,.08);p.t(VASO,SMALTO,-.12,0,-.1,.14)},
         p=>{vasi(p,7,0,[COTTO,COTTO2],BICCH,.11,.06);p.t(ANFORA,COTTO,.02,0,.02,.24);p.t(VASO,COTTO2,.18,0,-.08,.17);p.t(COPPA,COTTO,.36,0,-.06,.12);p.t(BICCH,SMALTO,-.16,0,-.12,.1)},
         p=>{p.t(COPPA,SMALTO,.26,0,0,.17);p.t(PIATTO,SMALTO,-.04,0,0,.16);p.t(PIATTO,BISC,-.04,.03,0,.15);p.s(.2,.16,.14,BISC,-.32,0,-.02,{seme:8,ammacca:.4})},
         p=>{p.t(COPPA,SMALTO,.28,0,0,.16);p.s(.26,.16,.2,STOFFA,0,0,0,{seme:9});p.b(.3,.24,.004,ETICH,-.05,-.12,-.24,[0,.05,0]);p.t(VASO,SMALTO,-.3,0,0,.2)}],
        [p=>{cassetta(p,.36,.2,.28,NERO,-.05,.0,.05);scatolone(p,.36,.18,.28,-.05,.2,.05);[[.32,.36],[.26,.3]].forEach(([x,h],i)=>p.c(.055,h+.12,CART,-.3+i*.12,0,-.13-i*.06,{seg:12}));p.c(.04,.55,{c:0xe8e6e0,r:.6},-.28,0,.05,{seg:12});p.t(BICCH,BISC,.12,0,-.2,.2);scatolone(p,.24,.26,.24,.34,0,.05,0,{s:CART2})},
         p=>{p.t(COPPA,{c:0x7fa3bd,r:.22},-.22,0,-.02,.16);for(let i=0;i<4;i++)p.t(PIATTO,i%2?SMALTO:{c:0x9c7a58,r:.4},.1,i*.02,0,.16);p.b(.34,.02,.26,PINO,.26,0,0);p.t(PIATTO,BISC,.27,.02,0,.13)},
         p=>{cassetta(p,.4,.22,.28,NERO,.12,0,0);p.b(.2,.05,.16,{c:0xc9502e,r:.5},-.22,0,-.05,0,.01);for(let i=0;i<5;i++)p.t(COPPA,COTTO,-.22,.05+i*.018,-.05,.07)},
         p=>{p.c(.15,.14,SMALTO,.24,0,0,{seg:24});p.t(CONO,{c:0x6d88a0,r:.5},.02,0,0,.0+.1);p.c(.05,.27,{c:0x5f7f9c,r:.55},.02,0,.02,{seg:14,rb:.075});p.t(CONO,BISC,-.26,0,0,.17)},
         p=>{p.t(COPPA,BLUV,.22,0,0,.18);p.t(COPPA,SMALTO,-.2,0,0,.2);p.t(COPPA,SMALTO,-.2,.03,0,.19);scatolone(p,.34,.3,.3,.24,.36,0,.05);scatolone(p,.36,.18,.3,-.2,.36,0,-.1,{aperto:true});p.s(.36,.26,.3,{c:0xe9e9e6,r:.35},-.2,.5,.02,{seme:12,ammacca:.4})}],
        [p=>{[[-.02,0],[-.02,.17],[-.22,0],[.16,.02]].forEach(([x,y],i)=>p.t(SECCHIO,{c:0x8dbb4a,r:.4,u:.3},x,y,.02+(i%2)*.06,.1));p.t(SECCHIO,{c:0xeae9e2,r:.35},-.24,.17,-.06,.12);p.c(.122,.05,{c:0x2c3f3a,r:.4},-.24,.27,-.06,{seg:16});scatolone(p,.24,.28,.26,.3,0,-.08,.1,{s:CART2})},
         p=>{vasi(p,6,0,[COTTO,COTTO2],BICCH,.17,-.02);p.t(VASO,COTTO,.05,0,-.12,.2);p.t(BICCH,BISC,-.4,0,-.05,.11)},
         p=>{scatolone(p,.3,.2,.28,.24,0,.0,0,{aperto:true});scatolone(p,.26,.15,.26,-.3,0,0,0,{s:{...POLI,r:.8}});scatolone(p,.24,.18,.24,-.04,0,.03,.05);vasi(p,2,0,[COTTO],VASO,.12,-.15)},
         p=>{vasi(p,4,0,[COTTO,{c:0xa65436,r:.9}],VASO,.15,.05);for(let i=0;i<5;i++)p.b(.03+i%2*.015,.2,.16,[CART,KRAFT,ETICH][i%3],-.08-i*.05,0,-.04);p.t(COPPA,COTTO,.34,0,-.05,.1)},
         p=>{p.t(ANFORA,COTTO,.06,0,0,.24);p.t(VASO,COTTO2,-.12,0,-.02,.17);p.t(VASO,COTTO,.26,0,0,.14);p.t(COPPA,COTTO,-.32,0,0,.13);[-.02,.12].forEach((x,i)=>p.t(BICCH,COTTO2,x+.05,0,-.13,.09));
           p.s(.75,.1,.4,{c:0xd8a013,r:.8,u:.2},.05,.355,-.02,{seme:14,ammacca:.7});p.s(.26,.2,.05,{c:0xd8a013,r:.8,u:.2},-.25,.2,-.24,{seme:15,ammacca:.5});p.s(.2,.14,.05,{c:0xd8a013,r:.8,u:.2},.22,.26,-.24,{seme:16,ammacca:.5})}],
        [p=>{p.s(.42,.24,.26,{c:0xe6e6e2,r:.5},.2,0,-.28,{seme:21});p.b(.2,.12,.004,{c:0x2a5c86,r:.5},.2,.06,-.41,[0,.1,0])},
         p=>{p.s(.7,.12,.34,PLAST,0,0,0,{seme:22,ammacca:.5});p.s(.3,.1,.2,KRAFT,.2,.05,0,{seme:23})},
         p=>{p.s(.6,.14,.32,KRAFT,.02,0,0,{seme:24,ammacca:.4});p.t(SECCHIO,SMALTO,-.36,0,0,.06)},
         p=>{[[.36,.05],[.36,-.08],[.24,.05],[.24,-.08]].forEach(([x,z],i)=>p.c(.055,.2,SMALTO,x,0,z,{seg:14}));for(let i=0;i<4;i++)p.b(.26,.028,.2,POLI,.03,i*.03,-.02,[(i%2)*.06],.004);[-.26,-.34].forEach(x=>{p.c(.032,.16,{c:0x35608e,r:.35},x,0,-.08,{seg:12});p.c(.012,.04,ROSSO,x,.16,-.08,{seg:8})});p.b(.14,.09,.1,COTTO,-.38,0,.08,[.6])},
         p=>{for(let i=0;i<7;i++)p.s(.24,.15,.3,SACCO,-.3+(i%4)*.2,i<4?0:.13,-.02,{seme:30+i,ry:.2*(q()-.5)});p.s(.22,.12,.26,SACCO,.05,.24,0,{seme:40})}]];
      const hm=new THREE.MeshBasicMaterial({visible:false});
      XM.forEach((x,u)=>CONT[u].forEach((f,i)=>{const sl=ripiano('1',NOMI[u],i),pz=pezzi();pz.con(x,Y[i],ZC,0,f);const o=pz.mesh(g);o.material=o.material.clone();sl.meshes.push(o);
        const h=i<4?Y[i+1]-Y[i]:.4,hb=new THREE.Mesh(new THREE.BoxGeometry(W-.04,h-.03,.5),hm);hb.position.set(x,Y[i]+h/2,ZC);hb.userData.slot=sl;g.add(hb);tag(sl.title,[x,Y[i]+h*.5,ZC-.3],'s',()=>selectSlot(sl),'1')}));}

    /* ---------- 2 · scaffale blu con gli attrezzi (nord-ovest) ---------- */
    Z('2',p=>{const blu={ferro:BLU,piano:{c:0x7b6a55,r:.8,u:.5,p:.5},corr:.05};
      p.con(-3.53,PED,6.98,0,p=>scaffale(p,1.86,.45,.96,[.12,.5,.95],blu));p.con(-4.47,PED,6.12,PI/2,p=>scaffale(p,1.0,.46,.93,[.12,.5,.92],blu));
      /* montanti a metà della campata lunga */
      [6.77,7.19].forEach(z=>p.b(.05,.96,.04,BLU,-3.53,PED,z));
      const roba=[[0x3e6f73,.4,.2,.3],[0x2f2f33,.3,.16,.3],[0xc7c1b4,.34,.2,.32],[0x5d6f3a,.3,.18,.26],[0x8a2f35,.24,.12,.24],[0x55585c,.34,.16,.3],[0xb9b2a6,.32,.2,.3]];
      for(let i=0;i<5;i++){const [c,w,h,d]=roba[i];p.s(w,h,d,{c,r:.55,u:.4},-2.85-i*.34,PED+.52,6.98+(q()-.5)*.08,{seme:50+i,ammacca:.35})}
      for(let i=0;i<5;i++){const [c,w,h,d]=roba[(i+3)%7];p.s(w+.04,h+.04,d,{c,r:.5,u:.4},-2.85-i*.34,PED+.13,6.96,{seme:60+i,ammacca:.35})}
      /* sul piano alto: borse petrolio, cassette, vasi */
      [[-3.72,.3],[-4.02,.28]].forEach(([x,w],i)=>p.s(w,.17,.3,{c:0x3d7276,r:.85},x,PED+.96,6.97,{seme:70+i,ammacca:.12,quadro:.35}));p.s(.26,.16,.3,PLAST,-4.28,PED+.96,6.95,{seme:73,ammacca:.4});
      p.con(-3.36,PED+.96,6.93,.1,p=>{p.b(.3,.09,.24,NERO,0,0,0);p.b(.28,.03,.22,{c:0x9b2430,r:.6},0,.07,0)});p.t(ANFORA,COTTO2,-2.86,PED+.96,6.98,.42,{seg:22});p.t([[0,0],[.3,0],[.44,.3],[.5,.6],[.36,.82],[.3,.86],[.36,1],[.3,1],[.24,.86],[0,.8]],{c:0xcfc09f,r:.95,u:.4},-3.1,PED+.96,7.02,.4,{seg:22});p.s(.2,.12,.12,GESSO,-3.06,PED+1.08,6.86,{seme:75,ammacca:.6});
      p.b(.34,.12,.26,{c:0xe9e7df,r:.6},-2.68,PED+.96,7.0,[.1]);
      /* verso la scala: gommapiuma gialla, borse, pannolini di plastica */
      p.b(.42,.1,.36,{c:0xc98a1c,r:.95,u:.3,p:0},-4.45,PED+.93,5.82,[.15],.03);p.b(.4,.07,.34,{c:0xd9b04e,r:.95,u:.3,p:0},-4.45,PED+1.03,5.83,[-.1],.03);p.s(.36,.2,.4,PLNERA,-4.47,PED+.94,6.35,{seme:80,ammacca:.4});
      p.s(.34,.24,.32,{c:0x8fa03c,r:.6},-4.45,PED+.52,5.9,{seme:81});p.s(.36,.26,.36,PLAST,-4.45,PED+.13,6.0,{seme:82});p.s(.3,.22,.3,{c:0x9b4a3c,r:.7},-4.45,PED+.52,6.35,{seme:83});
      /* a terra sulla pedana, davanti ai gradini: buste azzurre e chiare */
      p.s(.36,.3,.34,{c:0x3f86b0,r:.35},-4.4,PED,5.28,{seme:84,ammacca:.35});p.s(.3,.34,.3,PLAST,-4.33,PED,5.55,{seme:85,ammacca:.4});
      /* anta di legno e scatole appoggiate all'estremità, sgabello alto da modellazione */
      pannello(p,.62,.92,LEGNO,-1.62,PED,6.92,PI/2-.12,-.1,.022);pannello(p,.6,.86,CART2,-1.72,PED,6.95,PI/2-.1,-.06,.05);p.b(.4,.34,.3,CART2,-1.95,PED,7.38,[.15]);p.s(.3,.26,.24,{c:0xe8e8ea,r:.35},-1.92,PED+.34,7.4,{seme:86,ammacca:.4});
      p.con(-2.25,PED,7.42,.3,p=>{p.b(.32,.025,.32,PINO,0,1.02,0);p.c(.02,.3,PINO,0,.72,0,{seg:8});p.c(.12,.03,PINO,0,.72,0,{seg:16});[0,1,2].forEach(i=>{const a=i*2.094;p.b(.035,.76,.035,PINO,Math.cos(a)*.17,0,Math.sin(a)*.17,[-a+PI/2,-.12,0])});p.c(.15,.02,PINO,0,.3,0,{seg:16})})});
    /* vetro della finestra est, in fondo alla nicchia: segue l'obliquo della parete (materiale in prova/stanze/deposito.js) */
    {const v=new THREE.Mesh(new THREE.BoxGeometry(.012,.66,.9*Math.hypot(1,.3295)),new THREE.MeshStandardMaterial());v.position.set(5.23+.3295*(5.17+.275)+.22,4.1,5.17);v.rotation.y=PI/2-Math.atan2(1,.3295);S.add(v);selezionabile(v,{k:'finestra',sz:[1,.76,.1],lati:['deposito:est']})}
    /* canalina grigia sul muro nord */
    {const p=pezzi(),g={c:0x77756f,r:.6};const L=[[-2.62,1.5],[-2.62,2.42],[-3.05,2.42],[-3.05,2.05],[-4.2,1.95]];for(let i=0;i<4;i++){const [a,b]=[L[i],L[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);p.b(.035,l+.03,.03,g,a[0],a[1],7.755,[0,0,Math.atan2(-(b[0]-a[0]),b[1]-a[1])])}p.mesh(S).userData.lati=['deposito:nord']}

    /* ---------- 3 · scala in muratura e angolo dei cuscini (ovest) ---------- */
    Z('3',p=>{const T={c:0xe3dccb,r:.95,u:.35,p:.1};
      /* materassini: uno in piedi appoggiato, la pila sopra gli scatoloni */
      p.b(.74,.72,.13,T,-5.02,PED,4.42,[PI/2-.35,-.2,0],.035);p.b(.72,.7,.12,T,-5.22,PED,4.36,[PI/2-.3,-.16,0],.035);
      p.b(.7,.62,.62,NERO,-5.45,PED,3.45,[.05]);[[0,.05],[.12,-.1],[-.08,.12],[.05,-.2],[.1,.08]].forEach(([a,r],i)=>p.b(.74,.115,.6,i===3?{...T,c:0xe0c98a}:T,-5.4+a*.4,PED+.63+i*.12,3.5+a*.3,[r,(i%2-.5)*.08,(i%3-1)*.05],.035));
      /* scatolone con i cuscini a righe e damascati */
      scatolone(p,.62,.36,.46,-4.5,PED,3.62,-.35,{aperto:true});p.s(.36,.16,.34,{c:0x8d8f86,r:.95},-4.55,PED+.28,3.5,{seme:90,ammacca:.2});p.s(.34,.15,.3,{c:0xa7b0aa,r:.95},-4.4,PED+.3,3.75,{seme:91,ammacca:.2});
      p.b(.2,.66,.16,{c:0x3f6166,r:.95},-4.68,PED+.22,3.55,[.5,-.2,.75],.06);[[.05],[-.05]].forEach(([o])=>p.b(.035,.665,.165,{c:0xc48a4e,r:.95},-4.68+o,PED+.22,3.55,[.5,-.2,.75],.02));
      /* sacchi, asse, griglie e traliccio contro il muro */
      p.s(.26,.36,.24,SACCO,-4.24,PED,3.12,{seme:92});p.s(.3,.2,.28,PLAST,-4.95,PED,4.0,{seme:93,ammacca:.4});pannello(p,.3,1.1,LEGNO,-4.62,PED,3.05,0,-.08,.025);
      const G={c:0xb9b8b0,r:.5,m:.3};p.con(-4.95,PED+.02,3.0,0,p=>{for(let i=0;i<=12;i++)p.b(.006,2.0,.006,G,-.3+i*.05,0,0);for(let j=0;j<=16;j++)p.b(.606,.006,.006,G,0,j*.125,0)});
      p.con(-5.72,PED,3.05,0,p=>{[[-.1,-.06],[.1,-.06],[0,.1]].forEach(([x,z])=>p.c(.014,2.1,NERO,x,0,z,{seg:6}));for(let j=0;j<9;j++)p.b(.012,.3,.012,NERO,0,j*.23+.02,-.06,[0,0,j%2?.72:-.72])});
      /* scala d'alluminio appoggiata alla parete */
      p.con(-5.8,PED,4.78,PI/2,p=>{[-1,1].forEach(i=>p.b(.055,2.45,.03,{c:0xb4b8ba,r:.4,m:.45},i*.2,0,0,[0,-.05,0]));for(let k=0;k<8;k++)p.b(.38,.035,.05,{c:0xa8acae,r:.45,m:.25},0,.25+k*.27,-.012-k*.0135);p.b(.36,.22,.02,{c:0x77777a,r:.6},0,1.75,-.1)});
      /* lo scatolone di legno e quadro elettrico */
      });
    {const p=pezzi();p.b(.34,.42,.05,{c:0xe5e2da,r:.5},-5.3,1.75,2.93);p.b(.26,.33,.02,{c:0x5c6266,r:.3},-5.3,1.79,2.965);const o=p.mesh(S);o.userData.lati=['deposito:sud'];}
    {const o=COSA('estintore',[.16,.55,.16],p=>{const R={c:0xb3150f,r:.3,u:.2};p.con(-4.22,1.12,3.0,0,p=>{p.c(.075,.42,R,0,0,0,{seg:20});p.t([[.075,0],[.06,.04],[.025,.07],[0,.07]],R,0,.42,0);p.b(.05,.05,.1,NERO,0,.48,.02);p.b(.03,.02,.14,NERO,0,.54,.03);p.tubo([[.03,.5,.04],[.1,.46,.05],[.1,.2,.06]],.012,NERO);p.b(.002,.16,.1,ETICH,.076,.14,0)})});o.userData.lati=['deposito:sud']}

    /* ---------- 4 · scaffale lungo della parete sud: ceramiche in vista ---------- */
    Z('4',p=>{const xs=[-.72,.53,1.78];xs.forEach(x=>p.con(x,PED,3.76,0,p=>scaffale(p,1.24,.5,.96,[.5,.95],{corr:.06})));const y1=PED+.5,y2=PED+.955;
      /* sopra: scultura di tubi bianchi, pigne, coppa rossa, orcio decorato */
      [[-.13,.36],[-.02,.42],[.1,.4],[-.08,.3],[.06,.33]].forEach(([x,h],i)=>{const z=3.68+(i%3)*.07,X=.86+x;p.tubo([[X,y2+.02,z],[X+(i%2?.03:-.03),y2+h*.4,z],[X,y2+h*.6,z],[X,y2+h,z]],.022,SMALTO);p.c(.045,.025,SMALTO,X,y2+h,z,{seg:14});p.c(.04,.02,SMALTO,X,y2,z,{seg:14})});p.tubo([[.72,y2+.2,3.72],[.86,y2+.17,3.74],[1,y2+.2,3.72]],.02,SMALTO);
      const pigna=(s,x,z,k)=>{p.t([[0,0],[.3,0],[.18,.12],[.2,.2],[.46,.42],[.5,.6],[.38,.84],[0,1.05]],s,x,y2,z,k,{seg:18});for(let r=0;r<4;r++)for(let i=0;i<9;i++){const a=i*.698+r*.35,R=[.47,.5,.42,.26][r]*k,h=[.45,.62,.78,.95][r]*k;p.c(.001,.05*k*3,s,x+Math.cos(a)*R,y2+h,z+Math.sin(a)*R,{rb:.011,seg:5,rot:[-a+PI/2,.9,0]})}};
      pigna({c:0x2b211c,r:.2},1.17,3.74,.24);pigna(PETR,1.36,3.72,.29);
      p.t(COPPA,{c:0x5c7774,r:.3},1.58,y2,3.74,.15);p.t(COPPA,BISC,1.58,y2+.05,3.74,.13);p.t([[0,0],[.2,0],[.12,.2],[.1,.7],[0,1]],BISC,1.6,y2+.12,3.72,.26);
      p.t([[0,0],[.5,0],[.42,.1],[.36,.55],[.5,.66],[1.1,1.05],[1.05,1.08],[.45,.72],[0,.6]],ROSSO,1.98,y2,3.72,.17,{seg:24});[-1,1].forEach(i=>p.agg(new THREE.TorusGeometry(.045,.01,8,14),ROSSO,1.98+i*.19,y2+.2,3.72));
      p.t(VASO,{c:0x6b3522,r:.35},2.2,y2,3.78,.2,{seg:22});p.t([[.51,.3],[.52,.4],[.51,.5]],{c:0x1d1512,r:.35},2.2,y2,3.78,.2,{seg:22});p.t(PIATTO,COTTO2,2.2,y2,3.62,.12);p.t(COPPA,BISC,2.3,y2+.02,3.62,.08);
      p.t(COPPA,COTTO,-1.05,y2,3.72,.1);[-.86,-.74].forEach(x=>{p.t(BICCH,COTTO,x,y2,3.76,.15);p.agg(new THREE.TorusGeometry(.03,.008,6,12),COTTO,x+.075,y2+.08,3.76)});p.s(.2,.2,.16,PLAST,-1.16,y2,3.72,{seme:100,ammacca:.45});
      p.b(.22,.03,.12,COTTO,.42,y2,3.7,[.2],.01);p.t(COPPA,COTTO2,.42,y2+.03,3.7,.08);p.s(.1,.12,.09,COTTO2,.42,y2+.09,3.7,{seme:101});[[.2,0x4d6b34],[.12,0x7b6aa0],[.28,0x35492b]].forEach(([x,c],i)=>p.s(.12,.05,.07,{c,r:.4},x,y2,3.66+i*.04,{seme:102+i}));
      /* a metà: servizi bianchi su tavolette, piatto di pietre, tazze */
      p.t(PIATTO,{c:0xd9a62b,r:.5},-.02,y1,3.74,.2);for(let i=0;i<9;i++)p.s(.05,.035,.04,{c:0x33302e,r:.8},-.1+(i%5)*.045,y1+.03,3.7+(i>4?.05:0),{seme:110+i});
      p.b(.4,.02,.3,{c:0xcda233,r:.6},.68,y1,3.74);p.t(PIATTO,SMALTO,.66,y1+.02,3.72,.14);for(let i=0;i<14;i++)p.t(BICCH,SMALTO,.52+(i%5)*.075,y1+.03,3.64+Math.floor(i/5)*.085,.075,{seg:12});p.t(COPPA,SMALTO,.4,y1,3.66,.07);
      for(let i=0;i<8;i++)p.t([BICCH,VASO,COPPA][i%3],[COTTO,PETR,BISC,{c:0x86594a,r:.4}][i%4],1.3+(i%5)*.2,y1,3.66+(i%2)*.16,[.13,.17,.08][i%3]);p.s(.2,.22,.16,{c:0x6a4238,r:.4},2.2,y1,3.68,{seme:120,ammacca:.5});p.t(COPPA,SMALTO,-.55,y1,3.72,.15);p.t(COPPA,BLUV,-.8,y1,3.76,.12);p.t(PIATTO,BISC,-1.1,y1,3.74,.13);p.t(PIATTO,BISC,-1.1,y1+.03,3.74,.12);
      /* sotto: scatole di piastrelle, cotto, attrezzi */
      for(let i=0;i<3;i++){p.b(.36,.075,.3,CART,.02,PED+i*.078,3.74,[.05*(i-1)]);p.b(.34,.07,.28,CART2,-.72,PED+i*.073,3.72,[.08*(1-i)])}for(let i=0;i<4;i++)p.t(COPPA,COTTO,1.05,PED+i*.03,3.78,.14);scatolone(p,.3,.26,.26,1.42,PED,3.78,.2,{s:CART2});p.c(.055,.24,{c:0x4f8fb0,r:.3},1.72,PED,3.62,{seg:14});p.s(.2,.14,.16,BISC,1.95,PED,3.66,{seme:122,ammacca:.6});p.b(.16,.02,.12,{c:0x8f2438,r:.6},2.12,PED,3.62,[.3]);
      /* in fondo, verso P1: ripiani smontati, montanti appoggiati, buste */
      [-1.98,-1.5].forEach(x=>[-.12,.12].forEach(d=>p.b(.036,2.05,.036,ZINCO,x+d,PED,3.2,[0,-.12,0])));[.02,1.05,1.98].forEach(y=>p.b(.74,.05,.03,ZINCO,-1.74,PED+y,3.2-y*.125));
      pannello(p,.42,.86,{c:0x8a867c,r:.9,u:.5},-2.92,PED,3.42,PI/2+.25,-.22,.03);pannello(p,.4,.62,{c:0x77736a,r:.9,u:.5},-2.8,PED,3.6,PI/2+.3,-.28,.03);p.s(.34,.46,.32,PLAST,-2.78,PED,3.92,{seme:124,ammacca:.45});p.s(.4,.22,.28,PLNERA,-2.4,PED,3.4,{seme:125,ammacca:.5});
      scatolone(p,.42,.3,.36,2.26,PED,3.24,.1);p.s(.4,.5,.36,PLAST,1.72,PED,3.2,{seme:126,ammacca:.4})});

    /* ---------- 5 · batteria e pannelli (a est di P2) ---------- */
    const tamburo=(p,r,h,x,y,z,s={c:0x6f1016,r:.22,m:.25,u:.1,p:.2})=>{p.c(r,h,s,x,y,z,{seg:28});[0,h-.018].forEach(k=>p.c(r+.008,.022,{c:0xd6d8d9,r:.25,m:.35},x,y+k,z,{seg:28}));p.c(r-.004,.006,{c:0xe9e7e0,r:.6},x,y+h+.001,z,{seg:28});
      for(let i=0;i<8;i++){const a=i*PI/4;p.b(.02,h*.5,.018,{c:0xd6d8d9,r:.25,m:.35},x+Math.cos(a)*(r+.01),y+h*.25,z+Math.sin(a)*(r+.01),[-a])}};
    COSA('batteria',[.45,.7,.45],p=>{tamburo(p,.19,.26,4.02,PED,3.86);tamburo(p,.18,.15,4.02,PED+.27,3.86,{c:0xa8aaac,r:.25,m:.3,u:.1});tamburo(p,.165,.22,4.02,PED+.43,3.86)});
    Z('5',p=>{pannello(p,.56,1.42,COMP,4.12,PED,3.06,0,-.09);pannello(p,.6,1.3,SCURO,4.2,PED,3.0,0,-.06,.03);p.con(4.42,PED,3.2,0,p=>{const s={c:0xa8703a,r:.55,u:.3,p:.4,g:[1,0,0]};pannello(p,.86,.82,s,0,0,0,0,-.16,.02);[-.4,-.02,.02,.4].forEach(x=>p.b(.05,.82,.03,s,x,0,.012,[0,-.16,0]));for(let k=0;k<6;k++)p.b(.84,.012,.024,{c:0x6b421e,r:.7},0,.1+k*.13,.015-k*.021,[0,-.16,0])});
      pannello(p,.52,1.28,OSB,4.98,PED,3.08,0,-.1);
      /* gommapiuma bugnata, appoggiata in diagonale */
      p.con(4.5,PED+.05,3.52,0,p=>{const G={c:0xdcb95a,r:.95,u:.2,p:0};p.b(1.25,.07,.24,G,.12,.32,0,[0,0,-.5]);for(let i=0;i<16;i++)p.c(.001,.085,G,.12-.54*Math.cos(.5)*(1-i/7.5)+.03,.32+.54*Math.sin(.5)*(1-i/7.5)+.07,0,{rb:.05,seg:4,rot:[PI/4,0,-.5]})});
      scatolone(p,.6,.32,.36,4.42,PED,3.7,.05,{aperto:true});p.b(.602,.1,.362,{c:0x2a3c50,r:.8},4.42,PED,3.7,[.05]);p.b(.2,.05,.003,{c:0xb5281e,r:.7},4.42,PED+.2,3.885,[.05]);p.s(.36,.28,.2,PLNERA,4.9,PED,3.5,{seme:130});
      /* aste cromate della batteria, a terra */
      for(let i=0;i<9;i++)p.c(.011+(i%3)*.004,.5+q()*.2,{c:0x83878a,r:.25,m:.3},4.15+i*.035,PED+.02+(i%3)*.025,3.98+(i%2)*.05,{seg:8,rot:[.15*(q()-.5),0,-PI/2+.05]});for(let i=0;i<4;i++)p.c(.03,.03,NERO,4.2+i*.14,PED,4.02,{seg:10});
      /* cavo arrotolato sul muro e tubo */
      [0,1,2].forEach(i=>p.agg(new THREE.TorusGeometry(.1-i*.008,.006,6,20),{c:0xc7c5bd,r:.5},5.32,1.62,2.94+i*.01));
      /* stampi tondi in pila verso l'angolo */
      p.c(.15,.17,GESSO,5.42,PED,3.72,{seg:22});stampo(p,.34,.2,.3,5.46,PED,3.32,.2);p.c(.15,.2,GESSO,5.46,PED+.21,3.32,{seg:22})});

    /* ---------- 6 · scaffale degli stampi in gesso (angolo sud-est) ---------- */
    Z('6',p=>{const F={c:0x4f5254,r:.5,m:.5,u:.4},PG={c:0xbba56a,r:.7,u:.3,p:.5,g:[.4,0,0]};
      p.con(6.05,PED,3.6,PI/2+.318+PI,p=>{scaffale(p,1.1,.6,2.12,[.1,.78,1.45,2.11],{ferro:F,piano:PG,corr:.03});
        /* fronte dello scaffale: −z locale */
        [[-.4,.16,.2],[-.22,.12,.3],[-.02,.12,.36],[.36,.14,.26]].forEach(([x,w,h],i)=>i%2?p.c(w*.6,h,GESSO,x,.1,-.1,{seg:20}):stampo(p,w+.06,h,.22,x,.1,-.08,.1));for(let i=0;i<4;i++)p.b(.045,.34-.03*i,.26,GESSO,.12+i*.055,.1,-.05,[0,0,.05],.01);p.c(.075,.15,GESSO,-.2,.4,-.1,{seg:18});p.c(.07,.14,GESSO,-.02,.46,-.1,{seg:18});p.b(.2,.1,.2,GESSO,.36,.36,-.08,[.2],.01);
        p.c(.13,.12,GESSO,-.38,.78,-.1,{seg:22});[-.45,-.38,-.32].forEach((x,i)=>p.c(.008,.2,GESSO,x,.9,-.1+(i%2)*.04,{rb:.026,seg:10}));p.b(.18,.28,.18,GESSO,-.1,.78,.08,[.1],.01);p.b(.24,.05,.2,GESSO,-.1,1.06,.08,[.1],.01);stampo(p,.18,.13,.16,-.05,.78,-.17,-.1);p.c(.075,.2,GESSO,.14,.78,-.1,{seg:18});p.c(.07,.3,GESSO,.2,.78,.1,{seg:18});p.t([[0,0],[.5,0],[.5,.5],[.4,.55],[.4,1],[0,1]],GESSO,.36,.78,.1,.24,{seg:20});p.con(.38,.78,-.14,0,p=>stampo(p,.2,.2,.18,0,0,0,-.15));
        p.b(.3,.15,.22,{c:0xf0eee9,r:.6},-.34,1.45,-.12);p.b(.08,.08,.003,{c:0xb8281e,r:.6},-.3,1.49,-.232);p.c(.055,.11,{c:0x2c3f63,r:.35},-.1,1.45,-.14,{seg:14});p.c(.05,.1,{c:0xd79aa6,r:.35},.02,1.45,-.12,{seg:14});p.s(.12,.24,.1,{c:0xe5a9b6,r:.35},0,1.5,.02,{seme:140});
        for(let i=0;i<4;i++)p.b(.36,.014,.3,i%2?NERO:CART2,.3,1.45+i*.016,-.06,[.05*i]);[[.17,0xd5b81e],[.15,0xdfc750],[.12,0xe2cd68]].forEach(([r,c],i)=>p.b(r*2,.055,.24-i*.03,{c,r:.95,p:0},.3+i*.02,1.52+i*.056,-.06,[.15*i],.02));p.b(.17,.12,.12,{c:0xe0cd7a,r:.95,p:0},.34,1.69,-.06,[.3],.015)});
      /* a fianco: stampi legati, tubi e listelli in piedi */
      stampo(p,.36,.24,.3,5.72,PED,4.18,.3);p.c(.15,.17,GESSO,5.72,PED+.245,4.18,{seg:22});[[.03,1.0,GESSO],[.014,.95,GRIGIO],[.018,.9,LEGNO]].forEach(([r,h,s],i)=>p.c(r,h,s,5.55+i*.07,PED,3.0,{seg:8,rot:[0,-.05,.04]}))});

    /* ---------- 7 · tavolo dei gessi (est) ---------- */
    Z('7',p=>{const M1={c:0x5e3324,r:.4,u:.4,p:.5,g:[.7,0,0]},yT=1.31;p.b(.72,.035,1.5,M1,6.02,yT,5.12,[-.03]);p.b(.72,.035,1.45,M1,6.2,yT,6.55,[.03]);p.b(.62,.02,.75,{c:0x35201d,r:.35,u:.7,p:.6},6.1,yT+.036,5.98,[.05]);
      cavalletto(p,.62,yT-PED,6.02,4.62);cavalletto(p,.62,yT-PED,6.2,7.05);p.b(.62,yT-PED,.03,{c:0x86552a,r:.4,u:.3,p:.3,g:[.8,0,0]},6.08,PED,5.72);
      const y=yT+.036;p.s(.3,.44,.26,PLNERA,6.1,y,4.6,{seme:150,ammacca:.35});p.b(.34,.03,.24,{c:0xd1a51e,r:.6},6.0,y,4.62);p.con(5.98,y,4.93,0,p=>{p.b(.13,.24,.16,GESSO,0,0,0,0,.01);p.c(.055,.135,{c:0xa19b8c,r:1},-.068,.12,0,{seg:20,rot:[0,0,PI/2]})});[0,1].forEach(i=>p.c(.042,.038,GESSO,5.84,y+i*.04,4.98,{seg:18}));
      p.b(.24,.035,.3,GESSO,5.86,y,5.2,[.1],.008);p.t(COPPA,{c:0xd9cf5e,r:.4},5.86,y+.035,5.18,.06);[0,1,2].forEach(i=>p.b(.3,.006,.26,PINO,5.86,y+i*.007,5.5,[.06*i]));stampo(p,.2,.14,.15,6.08,y,5.42,.1);stampo(p,.16,.14,.14,6.14,y,5.66,-.1);
      p.con(6.2,y,5.12,.2,p=>{p.b(.16,.15,.02,{c:0x2e6b3b,r:.5},0,0,0);[-.06,0,.06].forEach(x=>p.b(.012,.2,.05,GRIGIO,x,0,0))});p.b(.2,.02,.12,NERO,6.18,y+.2,5.05,[.5,0,.25]);
      /* testa in argilla in lavorazione, con la mano */
      p.con(6.05,y+.02,6.0,-.2,p=>{const A={c:0xc9bda6,r:.95,u:.2,p:0};p.t([[0,0],[.13,0],[.14,.03],[.09,.05],[.08,.1],[0,.1]],A,0,0,0,1,{seg:24});p.s(.34,.34,.3,A,0,.08,0,{seme:160,ammacca:.55,quadro:.8,carta:true});p.s(.18,.2,.16,A,-.12,.12,-.08,{seme:161,ammacca:.6,carta:true});p.t([[0,0],[.09,0],[.1,.07],[.075,.09],[0,.08]],A,.02,.38,.02,1,{seg:20});
        p.s(.1,.1,.08,A,.03,0,.26,{seme:162,ammacca:.3});[[-.03,.12],[0,.15],[.03,.13]].forEach(([d,h],i)=>p.c(.009,h,A,.03,.07,.26+d,{rb:.014,seg:8,rot:[0,d*4,.1]}))});
      p.tubo([[6.3,y+.01,6.35],[6.1,y+.01,6.5],[6.3,y+.01,6.62],[6.05,y+.01,6.7],[6.2,y+.01,6.85],[6.5,y+.01,6.75]],.004,{c:0x9b3a2e,r:.5});p.b(.05,.035,.12,{c:0xe6e4df,r:.4},6.42,y,6.6,[.4]);
      /* sotto e davanti: bauli, scatole, cassetta gialla con gli stampi, dischi di gesso */
      p.con(6.35,PED,4.92,0,p=>{p.b(.42,.3,.72,NERO,0,0,0,0,.02);p.b(.45,.06,.75,NERO,0,.3,0,0,.015)});p.b(.4,.34,.5,CART,6.42,PED,5.45);p.b(.003,.1,.14,ETICH,6.217,PED+.14,5.45);p.con(5.98,PED,4.3,.15,p=>{p.b(.34,.28,.3,{c:0xb8bcbd,r:.2},0,0,0,0,.015);p.b(.37,.03,.33,{c:0xcfd3d4,r:.25},0,.28,0,0,.01);p.b(.09,.04,.01,{c:0x2c4ba0,r:.4},-.19,.25,0)});
      cassetta(p,.52,.25,.34,{c:0xd18a0e,r:.4,u:.3},5.78,PED,5.02,PI/2-.05);p.b(.2,.2,.18,GESSO,5.78,PED+.06,4.9,[.3],.03);p.b(.22,.16,.24,GESSO,5.78,PED+.08,5.12,[.1],.02);stampo(p,.2,.2,.19,5.76,PED,5.45,.2);stampo(p,.34,.18,.24,5.82,PED,6.3,PI/2+.2);
      p.t(SECCHIO,{c:0x3d4a56,r:.3},6.02,PED,5.98,.12);p.s(.24,.4,.24,PLAST,6.02,PED+.16,5.98,{seme:165,ammacca:.3});for(let k=0;k<3;k++)for(let i=0;i<7;i++)p.c(.115,.026,GESSO,6.1+k*.2,PED+.12+i*.029,6.72+(k%2)*.22,{seg:20});p.b(.66,.03,.5,PINO,6.3,PED+.09,6.85)});
    /* mobiletto chiaro alla parete */
    {const p=pezzi();p.b(.54,1.97,.72,{c:0xdedad0,r:.85,u:.4,p:.3},7.06,PED,6.12,[.318]);p.mesh(S)}
    /* angolo nord-est: rotolo di tappeto, tubo e cartoncino arancione */
    {const p=pezzi();p.c(.07,.75,{c:0x2c2324,r:.95},7.35,PED,7.32,{seg:14,rot:[0,0,-.06]});p.c(.022,1.95,GRIGIO,7.25,PED,7.55,{seg:10,rot:[0,.02,-.1]});p.b(.22,.62,.03,{c:0xd0742c,r:.6},6.98,PED,7.66,[0,.12,.08]);p.b(.2,.2,.032,{c:0xeceae4,r:.6},6.945,PED+.45,7.7,[0,.12,.08]);p.mesh(S)}

    /* ---------- 8 · imballaggi (nord-est) ---------- */
    Z('8',p=>{p.con(5.23,PED,7.52,0,p=>scaffale(p,1.04,.46,1.86,[.14,.52,.92,1.32,1.85]));
      scatolone(p,.68,.62,.5,4.3,PED+.28,7.42,.06);p.b(.62,.28,.46,CART2,4.32,PED,7.42,[.02]);p.b(.5,.13,.42,CART,4.33,PED+.9,7.42,[-.05]);scatolone(p,.4,.3,.34,4.28,PED+1.05,7.42,.3);
      scatolone(p,.62,.32,.42,4.62,PED,6.94,-.2,{aperto:true,s:CART2});p.con(4.62,PED+.12,6.94,-.15,p=>{p.b(.46,.22,.3,CART,0,0,0);p.b(.462,.07,.302,{c:0x22303a,r:.5},0,.1,0);p.b(.16,.002,.1,ETICH,.05,.221,0)});
      polistirolo(p,.42,.44,.3,3.35,PED,7.55);polistirolo(p,.42,.42,.3,3.35,PED+.45,7.55,0,0xb9e04a);polistirolo(p,.4,.44,.3,2.88,PED,7.6);polistirolo(p,.4,.42,.3,2.88,PED+.45,7.6,0,0xe8501c);
      pannello(p,.58,1.02,{c:0xc9ab55,r:.7,u:.3,p:.3,g:[.6,0,0]},3.02,PED,7.18,.12,.14,.04);pannello(p,.58,1.0,PINO,3.05,PED,7.26,.12,.14,.03);
      polistirolo(p,.44,.5,.24,3.55,PED,6.92,.08,0xe8621c);polistirolo(p,.4,.46,.2,3.52,PED,7.14,.08);polistirolo(p,.36,.5,.28,3.92,PED,7.5);p.s(.44,.52,.42,PLAST,4.02,PED,6.98,{seme:170,ammacca:.35});p.s(.34,.3,.34,{c:0x1f4c93,r:.35},4.05,PED,7.3,{seme:171,ammacca:.4});
      p.t(SECCHIO,PLNERA,2.62,PED+.22,7.25,.13);p.t(SECCHIO,{c:0x43256b,r:.35},2.62,PED,7.25,.13);p.s(.5,.46,.42,PLNERA,2.3,PED,7.1,{seme:172,ammacca:.45});scatolone(p,.36,.2,.24,2.62,PED,6.88,.25)});

    /* ---------- 9 · scaffali al centro ---------- */
    Z('9',p=>{p.con(-.32,0,5.41,PI/2+.05,p=>{scaffale(p,.92,.46,1.88,[.52,.86,1.2,1.54,1.87],{piano:{...TRUC,c:0xb98d5e}});p.b(.12,.001,.16,{c:0xf0d8d8,r:.7},-.3,1.208,-.12)});
      p.con(.74,0,5.43,PI/2+.05,p=>{scaffale(p,.96,.5,1.87,[.35,.74,1.12,1.5,1.86]);
        cassetta(p,.42,.24,.32,{c:0x4c2b25,r:.5},-.22,1.87,0,.1);p.s(.2,.12,.16,PLAST,-.22,2.1,0,{seme:180,ammacca:.5});p.t([[0,0],[.32,0],[.5,.4],[.3,.8],[.36,1],[.3,1],[0,.7]],{c:0x2a1a17,r:.3},.2,1.87,-.02,.26,{seg:20});p.agg(new THREE.TorusGeometry(.07,.012,8,16),{c:0x2a1a17,r:.3},.34,2.02,-.02);p.t(VASO,{c:0x99231b,r:.3},.36,1.87,.12,.2);[[.06,.18],[.02,.24],[-.02,.16]].forEach(([x,h],i)=>p.c(.03,h,[{c:0x59666c,r:.4},COTTO2,NERO][i],x,1.87,.12-i*.08,{seg:12}));
        p.tubo([[.36,2.0,.12],[.4,2.3,.1],[.34,2.5,.14]],.004,{c:0x54402e,r:.9});p.tubo([[.36,2.0,.12],[.3,2.25,.16],[.38,2.45,.2]],.004,{c:0x54402e,r:.9});for(let i=0;i<12;i++)p.s(.03,.02,.025,{c:0x7a3d2c,r:.9},.34+(q()-.5)*.14,2.2+q()*.32,.14+(q()-.5)*.12,{seme:181+i});
        [-.23,.2].forEach((x,i)=>{cassetta(p,.38,.22,.32,NERO,x,1.51,0);for(let k=0;k<5;k++)p.b(.1,.16,.1,[ETICH,{c:0xa03a46,r:.5},{c:0xc8b9a8,r:.4},{c:0x556b78,r:.4}][(k+i)%4],x-.12+(k%3)*.11,1.53,-.07+(k>2?.13:0),[.1*k],.01)});
        p.s(.3,.14,.26,PLNERA,-.1,1.12,-.02,{seme:190,ammacca:.5});for(let i=0;i<6;i++)p.b(.34,.012,.03,{c:0x8d8f90,r:.45,m:.25},.24,1.12+i*.012,-.14+i*.05,[.2*(q()-.5)]);p.b(.18,.14,.14,{c:0xd8d5a8,r:.7},-.38,1.12,.05,[.2],.02);scatolone(p,.3,.2,.3,-.3,.74,0,.1,{s:CART2});for(let i=0;i<7;i++)p.b(.4,.008,.24,i%2?ETICH:{c:0xb7bbbd,r:.35},.18,.74+i*.009,0,[.12*(q()-.5)]);p.s(.36,.22,.34,PLNERA,.1,.35,0,{seme:191});p.s(.3,.2,.3,PLAST,-.3,.35,0,{seme:192})});
      /* tavolino con il tornio e il sacco azzurro */
      p.con(-1.8,0,5.49,.05,p=>{p.b(.74,.035,.6,{c:0xe4dcc8,r:.4,u:.6,p:.4},0,.44,0,0,.012);p.b(.6,.07,.46,{c:0x1f3560,r:.4},0,.37,0);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([i,k])=>p.b(.05,.4,.05,NERO,i*.31,0,k*.24));p.t([[0,0],[.2,0],[.24,.1],[.25,.11],[.22,.1],[.18,.02],[0,.02]],{c:0xe6e0d0,r:.4,u:.6},.1,.475,-.02,1,{seg:26});p.t([[0,0],[.15,0],[.18,.4],[.15,.4],[.12,.05],[0,.05]],{c:0x34444f,r:.4},.1,.5,-.02,1,{seg:22});p.t([[.19,.02],[.2,.2],[.21,.4],[.2,.46],[.165,.47],[.15,.4]],{c:0x5d9fc4,r:.18,u:.5},.1,.49,-.02,1,{seg:14});p.s(.2,.06,.16,{c:0xb7b0a2,r:.9},-.24,.475,.1,{seme:195,ammacca:.6})});
      /* sgabelli impilati, treppiede con la lampada, carrello, sacchi, sgabellino coperto */
      p.con(-3.59,0,5.73,.2,p=>{const B={c:0xe9e4d2,r:.45,u:.4};for(let i=0;i<6;i++){p.c(.16,.022,B,0,.41+i*.045,0,{seg:22});for(let k=0;k<4;k++){const a=k*PI/2+.4+i*.06;p.b(.032,.41,.032,B,Math.cos(a)*.17,i*.045,Math.sin(a)*.17,[-a+PI/2,-.12,0])}}});
      p.con(-2.75,0,5.75,0,p=>{const F={c:0x3a3b3d,r:.4,m:.5};[0,1,2].forEach(i=>{const a=i*2.094+.4;p.tubo([[0,.5,0],[Math.cos(a)*.3,.02,Math.sin(a)*.3]],.011,F);p.tubo([[0,.2,0],[Math.cos(a)*.18,.22,Math.sin(a)*.18]],.007,F)});p.c(.013,.95,F,0,.1,0,{seg:8});p.b(.05,.06,.05,{c:0xa2201a,r:.4},0,.95,0);p.tubo([[0,1.0,0],[.3,1.35,.05],[.02,1.2,.02],[-.42,1.02,-.1]],.009,F);p.t([[.02,.13],[.04,.1],[.05,.08],[.1,0],[.095,0],[.045,.075]],{c:0x55585a,r:.35,m:.4},-.46,.9,-.11,1,{seg:20,rot:[.3,0,.4]})});
      p.con(-2.75,0,6.42,.25,p=>{const F={c:0x1f2022,r:.5,m:.2},V={c:0x2f9a3f,r:.45};[-1,1].forEach(i=>{p.tubo([[i*.17,.1,0],[i*.17,.95,.03],[i*.17,1.12,-.06]],.014,F);p.tubo([[i*.17,1.02,-.01],[i*.17,1.14,-.08]],.018,V);p.c(.09,.04,NERO,i*.2,.09,.06,{seg:20,rot:[0,0,PI/2]});p.c(.05,.045,V,i*.2,.09,.06,{seg:16,rot:[0,0,PI/2]})});[.3,.55,.8].forEach(y=>p.b(.34,.025,.02,F,0,y,.01));p.b(.36,.012,.24,F,0,.02,-.12)});
      p.con(-1.0,0,5.45,0,p=>{[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([i,k])=>p.b(.03,.4,.03,NERO,i*.13,0,k*.13));p.s(.38,.2,.36,{c:0x18181a,r:.6},0,.3,0,{seme:200,ammacca:.3});p.b(.2,.09,.003,ETICH,0,.34,-.17,[0,.2,0])});
      p.s(.3,.5,.24,KRAFT,-1.4,0,6.4,{seme:201,ammacca:.14,quadro:.4});p.s(.32,.42,.26,{c:0xdedad0,r:.8},-1.02,0,6.5,{seme:202,ammacca:.18,quadro:.4});p.s(.36,.06,.3,PLAST,-2.0,0,6.0,{seme:203,ammacca:.6})});

    /* ---------- 10 · tavoli e banco di lavoro del corridoio ---------- */
    Z('10',p=>{p.con(1.55,0,5.43,.05,p=>{/* bancale con i pannelli e le casse di polistirolo */
        for(let i=0;i<5;i++)p.b(1.18,.022,.12,PINO,0,.118,-.32+i*.16);[-.52,0,.52].forEach(x=>p.b(.1,.1,.78,PINO,x,.018,0));polistirolo(p,.56,.46,.38,-.3,.14,-.19);polistirolo(p,.56,.46,.36,-.3,.14,.2);polistirolo(p,.54,.3,.4,.3,.14,.18,0,0xe8621c);polistirolo(p,.54,.34,.36,.3,.14,-.2);
        cassetta(p,.4,.2,.3,NERO,.3,.45,.18);[[.2,.12,0xd9d5ca],[.32,.1,0xa33342],[.42,.2,0xc9a43c],[.24,.26,0x8a8f93],[.36,.24,0x3f8a5a]].forEach(([x,z,c])=>{p.c(.055,.13,{c:0xdad8d0,r:.3},x,.47,z,{seg:14});p.c(.058,.025,{c,r:.4},x,.6,z,{seg:14})});
        p.t([[0,0],[.105,0],[.14,.25],[.15,.25],[.145,.26],[.13,.25],[.1,.02],[0,.02]],{c:0x49a9c4,r:.35,u:.3},.24,.48,-.2,1,{seg:22});p.tubo([[.1,.72,-.2],[.24,.62,-.36],[.38,.72,-.2]],.005,{c:0xe8e6e0,r:.4})});
      p.con(1.2,.62,5.52,0,p=>{p.t([[0,0],[.16,0],[.2,.46],[.215,.46],[.215,.5],[.19,.5],[.15,.03],[0,.03]],{c:0x202225,r:.45,u:.6},0,0,0,1,{seg:26});p.t([[.225,0],[.225,.03],[.17,.06],[.05,.075],[0,.075]],{c:0x3f8c66,r:.45,u:.7},0,.48,0,1,{seg:26});p.b(.13,.025,.03,{c:0x3f8c66,r:.45},0,.55,0,[.3],.008);[-1,1].forEach(i=>p.b(.03,.05,.1,{c:0x202225,r:.45},i*.215,.4,0))});
      /* banco basso: trapano, valigetta delle punte, morsetti, martello */
      p.con(2.88,0,5.44,.05,p=>{for(let i=0;i<5;i++)p.b(1.18,.022,.12,PINO,0,.118,-.32+i*.16);[-.52,0,.52].forEach(x=>p.b(.1,.1,.78,PINO,x,.018,0));for(let i=0;i<4;i++)p.b(1.12-i*.02,.075,.72-(i%2)*.03,i%2?CART:{c:0xe4e1d8,r:.7,u:.4},.0,.14+i*.077,0,[.02*(i-1.5)]);p.b(1.1,.012,.4,{c:0x2c6b33,r:.45,u:.4},.02,.45,.16);p.b(.5,.02,.34,{c:0xe6e3da,r:.7},-.26,.45,-.2);
        p.con(.1,.463,.08,.35,p=>{p.b(.42,.045,.3,NERO,0,0,0,0,.01);p.b(.42,.03,.28,NERO,0,.03,.26,[0,-.25,0],.01);for(let i=0;i<22;i++)p.c(.004,.09,{c:0xb9bcbe,r:.3,m:.45},-.18+(i%11)*.034,.05,i<11?-.1:.02,{seg:6,rot:[0,PI/2,0]})});
        p.con(.42,.463,-.1,.8,p=>{const V={c:0xb3c21e,r:.45};p.c(.035,.2,V,-.1,.05,0,{seg:14,rot:[0,0,-PI/2]});p.b(.045,.13,.05,V,-.04,.0,.05,[0,1.3,0],.01);p.b(.07,.05,.09,NERO,-.04,0,.16,0,.01);p.c(.012,.07,GRIGIO,.1,.05,0,{seg:8,rot:[0,0,-PI/2]})});
        [[-.12,-.05,.5],[-.2,-.1,1.1],[-.05,-.16,.2]].forEach(([x,z,a])=>p.con(x,.47,z,a,p=>{p.b(.34,.014,.02,NERO,0,.01,0);p.b(.025,.02,.11,NERO,-.15,.01,.05);p.b(.03,.022,.11,{c:0xe2701e,r:.45},.05,.01,.05);p.b(.03,.02,.13,{c:0xd9b21c,r:.45},.09,.01,.1)}));p.con(-.38,.47,-.05,1.25,p=>{p.b(.3,.025,.035,{c:0xd8571b,r:.45},0,0,0,0,.008);p.b(.035,.035,.12,{c:0x3a3c3e,r:.4,m:.6},.16,0,0,0,.006)});p.tubo([[.5,.47,-.1],[.58,.47,-.25],[.4,.47,-.32],[.56,.46,-.36]],.006,NERO)});
      /* tavolo con la grancassa, il djembe e il pedale; il tom a terra */
      p.con(3.97,0,5.52,.05,p=>{p.b(1.0,.025,.76,{c:0x9c6a3c,r:.45,u:.4,p:.5,g:[1,0,0]},0,.62,0);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([i,k])=>{p.c(.02,.56,NERO,i*.44,.06,k*.32,{seg:10});p.c(.035,.03,GRIGIO,i*.44,.035,k*.32,{seg:12,rot:[0,0,PI/2]})});p.tubo([[-.44,.3,-.32],[.44,.12,.32]],.012,NERO);p.tubo([[.44,.3,-.32],[-.44,.12,.32]],.012,NERO);
        const y=.647;tamburo(p,.26,.36,-.12,y,.04);[0,.34].forEach(k=>p.c(.275,.03,{c:0xb98a4e,r:.4,g:[.6,0,0]},-.12,y+k,.04,{seg:32}));p.c(.255,.004,{c:0x2b3440,r:.5},-.12,y+.3695,.04,{seg:28});
        p.t([[0,0],[.1,0],[.13,.1],[.07,.2],[.075,.24],[.13,.36],[.14,.42],[.13,.42],[.06,.24],[0,.2]],{c:0x5a3524,r:.6,u:.3,g:[.6,0,0]},.32,y,.0,1,{seg:22});for(let i=0;i<14;i++){const a=i*.449;p.tubo([[.32+Math.cos(a)*.132,y+.1,Math.sin(a)*.132],[.32+Math.cos(a+.25)*.075,y+.22,Math.sin(a+.25)*.075]],.004,{c:0xd8c9a6,r:.9})}for(let i=0;i<5;i++)p.c(.009,.24,PINO,.3+i*.012,y+.32,-.02+(i%2)*.03,{seg:6,rot:[i,.25,.1*(i-2)]});p.s(.2,.16,.18,PLAST,.32,y+.42,.06,{seme:210,ammacca:.4});p.b(.1,.03,.26,{c:0xb5b7b8,r:.3,m:.45},.1,y,-.3,[.4]);p.b(.02,.18,.02,{c:0xb5b7b8,r:.3,m:.45},.05,y,-.2)});
      p.con(4.4,0,6.08,0,p=>{tamburo(p,.16,.3,0,.22,0);[0,1,2].forEach(i=>{const a=i*2.094;p.c(.007,.55,{c:0xb9bcbf,r:.25,m:.45},Math.cos(a)*.175,0,Math.sin(a)*.175,{seg:6})});p.s(.28,.16,.24,{c:0x1f4b55,r:.95},.02,.53,0,{seme:211,ammacca:.5})});
      /* cassa di legno che fa da gradino per la pedana */
      p.b(.78,.17,.4,SCURO,5.1,0,4.42,[.03],.006)});
  }
});
