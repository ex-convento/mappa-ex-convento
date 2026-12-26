# Gioco: Totore, la gattina del convento

Pagina `gatta/index.html` (giro 100). Usa le stanze della mappa nuova tramite `nuova/motore.js` con `window.GIOCO`.

- File: `gatta/gioco.js` (comandi, movimento, aggrapparsi, camera), `gatta/mondo.js` (collisioni con three-mesh-bvh), `gatta/totore.js` (la gatta), `gatta/posti.js` (posti preferiti, fusa e suoni), `gatta/fisica.js` (oggetti che cadono).
- Partenze (coordinate del mondo): patio, zona forni, esterno, Laboratorio, Deposito, Studio, giardino (qui il terreno compare qualche secondo dopo); `?stanza=` sceglie.
- Misure: capsula raggio 0,12 m alta 0,24 m; salto fino a 1 m, aggrappandosi fino a ~1,5 m (bordo al massimo 30 cm sopra la testa, giro 106); gradini fino a 22 cm; camminata 1,1 m/s, corsa 2,8 m/s.
- Posti preferiti (giro 106, `gatta/posti.js`): sedie rosse del patio (0,4 m), tavolo nero della zona forni (0,82 m), cima della scaffalatura del Laboratorio (1,9 m), muretto oltre il vicolo (cima a 1,03 m). Fusa sintetizzate con WebAudio, pulsante 🔊/🔇. Per aggiungerne uno: quota del piano e zona (cerchio o rettangolo) in `POSTI`.
- Prova: `node tools/schermata_gatta.js '?stanza=patio' shots gatta tel` (sequenza di comandi facoltativa in JSON, vedi lo script).
- **Oggetti che cadono (giro 177):** 148 tra tazze, vasi e coccetti della zona forni (ripiani e tavoli). Fermi, sono ancora fusi nella mesh della loro zona; al primo urto uno si stacca con lo stesso materiale. Secchi, vaschette, casse e scaffali non si muovono: pieni e pesanti. Niente cocci: sono copie di pezzi veri. Ricaricando la pagina tutto torna a posto.
  - Per aggiungerne in un'altra stanza: nel suo file, avvolgere ciò che disegna l'oggetto in `p.mobile(()=>…)` (`pezzi()`, `prova/attrezzi.js`). Nella mappa normale non cambia niente.
  - Al massimo 28 in movimento insieme (`SVEGLI`).
- **Zampata:** pulsante Zampa, o tasto E o F: spinge fino a tre oggetti davanti a Totore.
- **Dove si gira:** `ZONE` in `gatta/gioco.js`, rettangoli che si toccano. Nel giardino si arriva dalla scala del Deposito: nel gioco un'anta della porta P5 è aperta (`window.GIOCO` in `deposito.js` ed `esterno.js`).
- Prova degli oggetti: `node tools/verifica/gatta_oggetti.js`.
- Da fare: oggetti che cadono nelle altre stanze (se sul telefono di Francesco è fluido), miagolio, altre piccole cose da scoprire.
- Aspetto di Totore: tigrata torbie (bruno-grigio con strisce scure e chiazze rame), mento bianco, naso rosa, occhi verdi. Modello: Somali Cat Animated ver 1.2 (DreamNoms, CC-BY), con il pelo di Francesco, collo più corto e coda più sottile, preparato da `tools/prepara_totore.py` in `gatta/modelli/totore.glb` (giri 102–103); animazioni semplificate, 544 KB (giro 106); `?gatta=semplice` per la gattina di forme.
