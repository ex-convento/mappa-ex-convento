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
  /* arredi e cose che si toccano: prova/stanze/deposito_arredi.js (giro 163) */
  /* qui si prestano solo gli attrezzi della stanza (zone, ripiani, cose che si toccano) */
  oggetti(M){M.comune=M}
});
