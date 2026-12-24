/* ===== Stanza: STUDIO =====
   Annessa al Laboratorio, oltre la P4: volta a padiglione, bancone, scrivania, due nicchie ad arco.
   I TESTI stanno in contenuti/studio.json; le specifiche in docs/stanze/studio.md. Muri, luce e arredi in prova/stanze/studio.js (solo mappa nuova).
   Coordinate dello scan (metri, pavimento a y = 0): la stanza è girata di 180° rispetto al Laboratorio; la P4 sta a x = −3,2 */
registraStanza({
  id:'studio',
  posizione:{x:-9.2,z:-.52,rot:Math.PI},
  centro:[.16,.23],
  doors:[{id:'P4',p:[-2.95,1.1,.25],w:1.25,h:2.31,wall:'est',lungoZ:true},{id:'P6',p:[2.75,1.1,.25],w:1.24,h:2.2,wall:'ovest',lungoZ:true}],
  etichette:{},
  viste:{insieme:[[-.2,9,8.6],[.1,.7,.2]],alto:[[.16,17,.24],[.16,0,.23]],occhio:[1.75,1.6,-1.0]},
  /* comprende il passaggio della P4, così camminando con lo zoom si arriva nel Laboratorio */
  dentro:p=>p.y<5&&(p.x>-2.3&&p.x<2.6&&p.z>-2.6&&p.z<2.6||p.x>-3.45&&p.x<=-2.3&&p.z>-.38&&p.z<.86),
  ombra:{left:-4,right:4,top:4,bottom:-4},
  direzioneZoom:{},
  portali:[[[-3.2,0,-.4],[-3.2,0,.9],[-3.2,2.31,.9],[-3.2,2.31,-.4]]]
});
