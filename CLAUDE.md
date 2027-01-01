# Istruzioni per Claude Code

Mappa 3D dell'Ex Convento per i soci (Mena Fueco Studio / Associazione Ex Frantoio). Referente: Francesco. Tutto in **italiano** (interfaccia, documenti, risposte).

## Prima di tutto
- Leggi `docs/PERCORSO.md` (decisioni e perché) e la scheda della stanza in `docs/stanze/`. Non rimettere in discussione le decisioni prese (tra le altre: niente foto 360° né foto proiettate sul modello (provate nel Chiostro al giro 204 e tolte al 206: «sembra una Gaussian splat»), etichette solo con lo zoom (per ora tolte del tutto, giro 98: `?etichette=1`), scheda sovrapposta che si chiude trascinando, evidenziazione solo su singoli elementi, tutte le stanze in un'unica mappa con i pavimenti alla stessa quota).
- Si lavora **solo sulla mappa nuova** realistica: `nuova/index.html` + `nuova/motore.js` (three.js 0.187 WebGPU, moduli ES, nessuna build), attrezzi comuni in `prova/attrezzi.js`, stanze realistiche in `prova/stanze/<id>.js`, descrizioni e oggetti disegnati in `stanze/<id>.js`. La mappa vecchia (`index.html?vecchia`) e la prova (`prova/index.html`) non si toccano; l'indirizzo principale porta alla nuova.
- Interfaccia (ricerca, stanze, scheda, luce, viste): `nuova/pannello.js` e gli stili in `nuova/index.html` (giro 168). Il motore le parla con `window.UI`, lei comanda la mappa con `window.MAPPA`.
- Pagina «prima e dopo» (agosto 2024 → oggi, giro 188): `storia/`, testi in `contenuti/storia.json`, video da scaricare in `storia/video.js` (giro 197). Usa le stanze della mappa: dopo aver aggiunto oggetti a una sala guardarla con `tools/storia/scatti.js`.
- Vista esplosa e catalogo degli oggetti (giri 191–194): `esplosa/`, categorie in `contenuti/catalogo.json`; si apre dal pulsante nella mappa e carica una stanza per volta (giro 197); riconosce gli oggetti con `storia/scena.js`, in comune con il «prima e dopo». Prove: `tools/storia/scatti_esplosa.js`.
- Mappa incorporata nella Home del gestionale (`?embed=1`, giro 199): versione snella, stanze costruite quando servono (`serve()` in `nuova/motore.js`), memoria in `nuova/sw.js`. Se cambi una foto dell'esterno rilancia `tools/foto_snella.py`; se aggiungi un modulo in `prova/stanze/` mettilo nell'elenco in `nuova/index.html`.
- **Mappa leggera IN PAUSA dall'1/1/2027** (giro 209): finché c'è `cotta/ferma.txt` non si rifà da sola. Francesco vuole finire prima il Chiostro: **ricordargli di farla rifare** quando è a posto (cancellare il file, oppure lanciare l'azione a mano con `chiostro,esterno`).
- **Mappa leggera** (giro 201): `cotta/` e `nuova/cotta.js`, per la mappa incorporata su computer. Il motore è lo stesso; al posto dei moduli delle stanze legge i pezzi pronti. Testi e ricerca vengono da `contenuti/`; **si rifà da sola su GitHub** (giro 205, `.github/workflows/mappa-leggera.yml`): a ogni pubblicazione su `main` che tocca moduli, texture o modelli delle stanze, `tools/cottura/quali.py` sceglie quali rifare, ogni stanza ha la sua macchina, poi `prova.js` le apre e il robot pubblica `cotta/` e aumenta `VERSIONE_COTTA`. Non cuocere a mano e non aspettare: pubblicare la mappa e basta. Se cambiano l'aspetto `nuova/motore.js` o `prova/attrezzi.js` lanciarla a mano (Actions › Mappa leggera › Run workflow, «tutte»). Una stanza nuova va aggiunta in `cuoci.js` e `quali.py`. Prima di un altro commit fare Pull: nel frattempo può aver scritto il robot. Ogni rifacimento dell'esterno aggiunge circa 100 MB alla storia del repository. Se il motore comincia a usare un dato nuovo dei pezzi (`userData`, liste in `AMB`), salvarlo in `cuoci.js` e rimetterlo in `cotta.js`.
- La luce segue l'ora vera di Grottaglie (giro 199), con il sole più alto del vero perché entri nei cortili (giro 212); le prove con `?riflessi=0` restano alle 11.
- Collegamento con il gestionale (posti liberi dei forni): `nuova/gestionale.js`. Non chiedere al gestionale dati con nomi o importi: la mappa è pubblica.
- Metodo per rifare una stanza: `docs/METODO-SCAN.md` (skill `scan-to-threejs`) e `docs/NUOVA-STANZA.md`.

## Regole
- Testi visibili agli utenti nei `contenuti/*.json` (struttura: stanza, porte, zone, scaffali, elementi; i soci li modificano seguendo `COME_MODIFICARE.md`). Se cambi la struttura, aggiorna `COME_MODIFICARE.md` e `tools/controlla_contenuti.py`.
- Nel motore solo ciò che vale per tutte le stanze; ciò che è di una stanza va nel suo file.
- **Modello di riferimento per i pavimenti:** lo Studio (Francesco, 25 dicembre 2026: ombre degli oggetti e riflessi «perfetti», «spettacolari»). Laboratorio e Deposito hanno lo stesso pavimento e devono avere la stessa resa; le sale nuove partono da lì (`prova/stanze/studio.js`, `studio_luce.js`).
- `C()` e `B()` creano cilindri e box: non usare questi nomi per altro.
- Oggetti a muro qualche centimetro dentro la sala.
- Immagini trovate online solo come riferimento, mai nel progetto. Texture e modelli: CC0 (Poly Haven, ambientCG) o Sketchfab CC0/CC-BY/CC-BY-SA, con i crediti in `prova/texture/FONTI.md`. Texture dei modelli al massimo 512 px (memoria del telefono).
- Gli scan dell'app (`data/captures-in/`) e le foto e i video di Francesco contengono persone: mai su GitHub.
- Luci con ombre: al massimo 8 in tutta la mappa (sole compreso; con 8 il programma più pesante usa 14 texture). Dal giro 137 sono 4 (8 texture dal giro 152), perché dentro le sale la luce è calcolata prima (`tools/luce_sala.js`, da rifare se si spostano mobili grandi; per Laboratorio, Deposito e Studio poi `tools/cuci_porte.py`). Ognuna aggiunge una texture a ogni materiale e i telefoni ne reggono 16 per programma: oltre, la mappa non parte (giro 85). Gli script di screenshot lo segnalano come errore.
- **Prima apertura (giri 146–152):** sull'iPhone ogni programma nuovo costa mezzo secondo, e ogni *tipo* di immagine che legge circa 180 ms. Nei materiali solo immagini normali (e le ombre): niente cubi, texture 3D o array. Per provare la prima apertura `?primavolta=1`, per misurare il telefono `prova/misura/`.
- **`pow` negli shader:** mai con la base che può valere 0 se l'esponente è variabile: sull'iPhone zero alla zero è nero (giro 164).
- A ogni modifica cambia `const V` in `nuova/index.html`, `gatta/index.html`, `storia/index.html` e `esplosa/index.html` (Safari altrimenti tiene i file vecchi).

## Verifica (solo telefono)
```bash
python3 -m http.server 8123 &
python3 tools/controlla_contenuti.py
node tools/schermata_nuova.js '?stanza=zona-forni' shots prova occhio tel
```
Altri controlli (peso, tocchi, passaggi, facciate, gatta, mappa vecchia) in `tools/verifica/`, spiegati in `docs/REVISIONE-GENERALE.md`.

Lo script salta i riflessi dei vetri (`?riflessi=0`, molto più veloce); `MAPPA_RIFLESSI=1` per vederli. Sul telefono i riflessi a 360° non ci sono mai (giro 96: la mappa non partiva): niente `riflesso()` nuovi che contino su di loro, e attenzione a programmi e texture in più. Giri vecchi in `docs/PERCORSO-archivio.md`: cercarci con grep. Guarda lo screenshot: un errore JavaScript svuota la pagina e lo script lo stampa. Se jsDelivr è bloccato: `npm pack three@0.187.0`, scompatta e indica la cartella `package` in `MAPPA_CDN187` (vedi `tools/schermate_comune.js`).

## Pubblicazione
Francesco ha chiesto di pubblicare da solo ogni modifica reversibile: commit sul ramo di lavoro, PR verso `main` e merge squash, poi riallinea il ramo a `main`. Ogni decisione nuova va in `docs/PERCORSO.md` (un "giro" con il perché) e nella scheda della stanza.
