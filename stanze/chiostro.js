/* ===== Stanza: CHIOSTRO =====
   Il chiostro tra la chiesa e l'ala degli Istituti: cortile con il pozzo, porticato su tre lati, muro in pietra della chiesa con la nicchia.
   Solo da vedere. I TESTI stanno in contenuti/chiostro.json, le misure in docs/stanze/chiostro.md.
   Coordinate dello scan (30 dicembre 2026, app 3D Model Anything): metri, pavimento a 0. −z è il muro della chiesa, +x il lato verso lo Studio,
   +z il lato della porta antincendio e della scala, −x il lato verso la facciata laterale. Nella mappa è girato di 90°: x mappa = −23,9 − z; z mappa = x − 8,25. */
registraStanza({
  id:'chiostro',
  posizione:{x:-23.9,z:-8.25,rot:-Math.PI/2},
  centro:[1.4,-1.7],
  doors:[
    {id:'Porta1',p:[7.9,1.1,-5.4],w:1,h:2.2,wall:'verso lo Studio'},
    {id:'Porta2',p:[1.85,1.1,5.5],w:1.2,h:2.2,wall:'antincendio'},
    {id:'Porta3',p:[-6.65,1.05,-5.4],w:.9,h:2.1,wall:'della chiesa'},
    {id:'Porta4',p:[-8.7,1.05,-4.7],w:1,h:2.1,wall:'verso il piazzale',lungoZ:true}
  ],
  etichette:{},
  viste:{insieme:[[12,38,4.1],[1.2,.8,-1.7]],alto:[[1.4,28,-1.2],[1.4,0,-1.21]],occhio:[-2.9,1.6,.2]},
  dentro:p=>p.x>-8.7&&p.x<8.6&&p.z>-5.5&&p.z<3.3&&p.y<6,
  cortile:[-3,6.2,-5,.4],
  ombra:{left:-11,right:11,top:9,bottom:-9},
  oggetti(M){M.comune=M}
});
