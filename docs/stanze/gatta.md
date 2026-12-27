# Gioco: Totore, la gattina del convento

Pagina `gatta/index.html` (giro 100). Usa le stanze della mappa nuova tramite `nuova/motore.js` con `window.GIOCO`.

- File: `gatta/gioco.js` (comandi, movimento, aggrapparsi, camera), `gatta/mondo.js` (collisioni con three-mesh-bvh), `gatta/totore.js` (la gatta), `gatta/posti.js` (posti preferiti, fusa e suoni), `gatta/scoperte.js` (dieci scoperte e conto dei danni), `gatta/riconosci.js` (quali oggetti si muovono), `gatta/fisica.js` (come cadono e si rompono).
- Partenze (coordinate del mondo): patio, zona forni, esterno, Laboratorio, Deposito, Studio, giardino (qui il terreno compare qualche secondo dopo); `?stanza=` sceglie.
- Misure: capsula raggio 0,12 m alta 0,24 m; salto fino a 1 m, aggrappandosi fino a ~1,5 m (bordo al massimo 30 cm sopra la testa, giro 106); gradini fino a 22 cm; camminata 1,1 m/s, corsa 2,8 m/s.
- Posti preferiti (giro 106, `gatta/posti.js`): sedie rosse del patio (0,4 m), tavolo nero della zona forni (0,82 m), cima della scaffalatura del Laboratorio (1,9 m), muretto oltre il vicolo (cima a 1,03 m). Fusa sintetizzate con WebAudio, pulsante 🔊/🔇. Per aggiungerne uno: quota del piano e zona (cerchio o rettangolo) in `POSTI`.
- Prova: `node tools/schermata_gatta.js '?stanza=patio' shots gatta tel` (sequenza di comandi facoltativa in JSON, vedi lo script).
- **Oggetti che cadono e si rompono (giri 178 e 181):** circa 1 700 in tutte le stanze e nel patio. Fermi, sono ancora fusi nella mesh della loro zona; al primo urto uno si stacca con lo stesso materiale. Ricaricando la pagina tutto torna a posto.
  - Li trova da solo `gatta/riconosci.js`, dai pezzi che ogni mesh ricorda nel gioco (`userData.parti`; nel patio `unite` e i modelli): ciò che si compenetra è un oggetto, ciò che supera mezzo metro (65 cm i vasi) è un mobile e resta fermo con quello che gli è attaccato. Una cosa senza appoggio sotto (appesa, avvitata) non si muove.
  - Se in una stanza ne riconosce male uno: avvolgere ciò che lo disegna in `p.mobile(()=>…)`; con `{intero:true}` non si rompe (secchi, latta). Nella mappa normale non cambia niente.
  - Correzioni a mano, nel file della stanza: `M.S.userData.gioco={fermi:[[x,y,z]…],interi:[…]}` (punti dentro l'oggetto, coordinate della stanza): resta fermo, o non si rompe (giro 182).
  - Al primo tocco `posa()` (`gatta/fisica.js`) guarda su cosa poggia l'oggetto e ne fa punti di contatto: chi è in piedi ci resta, chi è solo appoggiato (scopa contro il muro) può cadere, chi non ha niente sotto è appeso e resta fermo finché non si sposta ciò che lo tiene (giro 185).
  - Le aloe: il vaso va in cocci, la pianta resta un pezzo solo. Ante e vetrine (`vetri_…`) sono solide.
  - Cocci: si rompono i pezzi torniti, non di metallo, e quelli dichiarati con `mobile`, se arrivano a più di 2,3 m/s (caduta di circa 30 cm). Sette cocci l'uno, al massimo 260 in giro (`COCCI`, `COCCI_MAX`, `ROTTURA` in `gatta/fisica.js`).
  - Scatole e secchi grandi fermano Totore, che ci può salire; sono più pesanti e si spostano meno. Al massimo 28 oggetti in movimento insieme (`SVEGLI`).
  - Restano fermi: le ceramiche nella vetrina chiusa dello Studio, le bottiglie dietro il vetro del frigo, le piante grandi del patio con il loro vaso, la vasca piena d'acqua, l'esterno. L'ombra morbida calcolata sul ripiano resta dov'era l'oggetto.
- **Zampata:** pulsante Zampa, o tasto E o F, sempre con la **sinistra**, quella senza piede, come fa davvero (giro 190): spinge fino a tre oggetti davanti a Totore.
- **Dove si gira:** `ZONE` in `gatta/gioco.js`, rettangoli che si toccano. Nel giardino si arriva dalla scala del Deposito: nel gioco un'anta della porta P5 è aperta (`anteP5` in `gatta/gioco.js`).
- Prova degli oggetti: `node tools/verifica/gatta_oggetti.js`. Prova delle scoperte: `node tools/verifica/gatta_scoperte.js`.
- Scoperte (giro 186): i posti stanno in `gatta/posti.js` (nome, indizio, zona), gomitolo e aloe in `gatta/scoperte.js`. Il gomitolo è disegnato in `prova/stanze/laboratorio_arredi.js`, solo nel gioco. Per un posto nuovo: controllare che ci si arrivi saltando (salto 1 m, presa fino a circa 1,5 m) e aggiungerlo alla prova.
- **Record e classifica (giro 190):** `gatta/classifica.js`, pagina `gatta/classifica/`, archivio in un Foglio Google (`docs/CLASSIFICA.md`). Prova: `node tools/verifica/gatta_classifica.js`.
- **«+1» e banner (giro 193):** `gatta/feste.js`; suoni in `note` di `gatta/posti.js`. Prova: `node tools/verifica/gatta_feste.js`.
- Da fare: miagolio; animazioni da ferma più vive; qualcosa da rincorrere; Totore nascosta nella mappa normale come ingresso al gioco.
- **Aspetto di Totore (giro 187):** corpo scolpito da noi e colori presi dalle foto di Francesco: tigrata bruno-grigia con chiazze arancio, macchia arancio sul petto, occhi verde grigio.
  - **Davanti a sinistra le manca il piede, dalla nascita:** la zampa finisce arrotondata, senza dita. L'orecchio destro ha la punta tagliata. Sono così nella realtà.
  - Peli veri a strati, palpebre che sbattono e si socchiudono con le fusa: `gatta/totore.js` (`GUSCI` quanti strati, `POCHI` quanti da lontano, `FITTO` quanti peli). Un solo programma per tutta la gatta.
  - Il modello si rifà con `tools/totore/` (leggere `LEGGIMI.md`). Scheletro e animazioni restano di DreamNoms (CC-BY). `?gatta=semplice` per la gattina di forme.
