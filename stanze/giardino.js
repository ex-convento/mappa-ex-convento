/* ===== Stanza: GIARDINO =====
   Dietro il convento, oltre la porta P5 del Deposito: palco, gazebo del bar, salottini di bancali, scale, muro a secco.
   I TESTI stanno in contenuti/giardino.json; le specifiche in docs/stanze/giardino.md. Muri, scale, terreno e portale sono in prova/stanze/esterno.js
   (si vedono anche da fuori), ciò che sta nel giardino in prova/stanze/giardino.js. Solo mappa nuova.
   Coordinate del mondo (quelle del Laboratorio): il terreno non è a zero, vedi suolo */
registraStanza({
  id:'giardino',
  posizione:{x:0,z:0,rot:0},
  centro:[-3,13.2],
  /* quota del terreno (2,62 davanti a P5, sale verso il portale e scende verso il fondo): in prova/stanze/giardino_muri.js, la dà il modulo */
  doors:[{id:'P5',p:[-5.475,3.6,9.38],w:.98,h:1.9,y0:2.62,wall:'nord del Deposito'},{id:'P7',p:[11.0,6,14.25],w:2.7,h:4.4,y0:4.22,wall:'est',lungoZ:true}],
  etichette:{'1':[[3.85,6,18]],'2':[[-15,4,13.5]],'3':[[0,4,11]]},
  viste:{insieme:[[8.2,16.5,21.5],[-3.6,2.4,12.4]],alto:[[-4,34,13.6],[-4,2.6,13.59]],occhio:[8.8,5.7,14.3]},
  visteZona:{'1':[[2.6,5.6,12.2],[3.85,4.5,18]],'2':[[-6.5,5.2,13.6],[-15,3,13.4]],'3':[[3.5,6.2,15.8],[1,3.6,10.4]]},
  dentro:p=>p.z>9.4&&p.z<16.7&&p.x>-21&&p.x<11.4||p.z>=16.7&&p.z<20.2&&p.x>1.5&&p.x<12,
  ombra:{left:-18,right:14,top:12,bottom:-12},
  oggetti(M){M.comune=M}
});
