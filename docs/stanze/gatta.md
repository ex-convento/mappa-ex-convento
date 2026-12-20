# Gioco: Totore, la gattina del convento

Pagina `gatta/index.html` (giro 100). Usa le stanze della mappa nuova tramite `nuova/motore.js` con `window.GIOCO`.

- File: `gatta/gioco.js` (comandi, movimento, camera), `gatta/mondo.js` (collisioni con three-mesh-bvh), `gatta/totore.js` (la gatta).
- Partenze (coordinate del mondo): patio, zona forni, esterno, Laboratorio; `?stanza=` sceglie.
- Misure: capsula raggio 0,12 m alta 0,24 m; salto fino a 1 m; gradini fino a 22 cm; camminata 1,1 m/s, corsa 2,8 m/s.
- Prova: `node tools/schermata_gatta.js '?stanza=patio' shots gatta tel` (sequenza di comandi facoltativa in JSON, vedi lo script).
- Da fare: gatta 3D animata con licenza libera e colori di Totore; poi miagolio, fusa, posti preferiti, piccole cose da scoprire.
- Aspetto di Totore: tigrata torbie (bruno-grigio con strisce scure e chiazze rame), mento bianco, naso rosa, occhi verdi. Modello: Somali Cat Animated ver 1.2 (DreamNoms, CC-BY), con il pelo di Francesco, collo più corto e coda più sottile, preparato da `tools/prepara_totore.py` in `gatta/modelli/totore.glb` (giri 102–103); `?gatta=semplice` per la gattina di forme.
