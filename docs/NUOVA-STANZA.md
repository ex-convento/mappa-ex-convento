# Come aggiungere una nuova stanza

Metodo emerso lavorando sul Laboratorio (il perché delle scelte è in `docs/PERCORSO.md`). La prossima stanza prevista è la **stanza dei forni**.

## Cosa deve preparare Francesco

1. **Scan Polycam in modalità PLANIMETRIA** (non "Spazio", non "360"), iPhone 15 Pro.
   - **Parti da una stanza già scansionata** (per esempio il Laboratorio) e attraversa la porta nello stesso scan: le stanze restano allineate. Serve perché tutte le stanze finiranno in un'unica mappa.
   - Per gli **ambienti non interattivi** (solo per orientarsi) basta lo scan, senza video né foto di dettaglio.
   - **All'aperto** (cortili) la Planimetria registra male porte e scale: fai anche uno scan in modalità **Spazio**, che serve solo come riferimento per le misure (non va nella mappa).
   - Se lo scan non parte da una stanza già fatta, serve uno **schizzo a mano** di come sono collegate le stanze e lo spessore dei muri tra le porte in comune (esempio: `docs/insieme/schizzo-francesco.jpg`).
   - Movimenti lenti, telefono all'altezza del petto, inquadra bene porte e finestre finché l'app le riconosce.
   - Esporta in **GLB**.
2. **Video** della stanza: giro lento lungo il perimetro, telefono orizzontale, 2–3 secondi fermo su ogni oggetto fisso, scaffali ripiano per ripiano. 1–2 minuti, in 1080p.
3. **Screenshot della vista dall'alto con i numeri scritti a mano** sugli oggetti da rappresentare, più una spiegazione di cosa sono (vale come la pianta annotata del Laboratorio). Le annotazioni servono a dire cosa c'è, non le misure.
4. **Foto di dettaglio** degli oggetti principali. Per i **forni**: foto, marca e modello (con il modello si trovano le misure esatte), da che lato si aprono, se sono a carica frontale o dall'alto.
5. **Dove portano le porte** della nuova stanza.
6. Se la stanza è **interattiva** (zone e schede) o **solo da vedere**.

## Cosa fa Claude Code

1. Metti lo scan in `raw/<stanza>-planimetria.glb` ed esegui
   `python3 tools/export_scan.py raw/<stanza>-planimetria.glb <stanza>.json`.
2. Leggi le coordinate (muri, porte, finestre) dal JSON e annotale in `docs/stanze/<stanza>.md`, sullo stesso schema di `docs/stanze/laboratorio.md`.
3. Crea `contenuti/<stanza>.json` copiando la struttura di `contenuti/laboratorio.json` (stanza, porte, zone, elementi; scaffali solo se servono).
4. Estrai i fotogrammi dal video (`ffmpeg -i video.mov -vf fps=1/2 f_%03d.jpg`) e guardali.
5. Crea `stanze/<stanza>.js` copiando la struttura di `stanze/laboratorio.js` e aggiungi `'<stanza>'` all'elenco `AMBIENTI` in cima al motore in `index.html`: il selettore in alto mostrerà il nome scritto in `contenuti/<stanza>.json` → `stanza.nome`.
   Nel file della stanza vanno: `geo` (il JSON dello scan; si può omettere per un ambiente tutto disegnato, come `stanze/esterno.js`), `doors`, `etichette` (punti dei numeri delle zone), `scan` (pezzi dello scan da assegnare alle zone, sostituire o ricolorare), `viste`, `dentro`, `ombra`, `direzioneZoom`, `portali` (le aperture da cui la stanza si vede con l'edificio chiuso, giro 123), `visteZona` (camera e mira di una zona, se l'inquadratura automatica finisce dietro un mobile), e due funzioni: `struttura(M)` (volta, binari, ciò che si vede prima dello scan) e `oggetti(M)` (gli oggetti disegnati). `M` contiene gli attrezzi del motore: `B`, `C`, `mk`, `std`, `TX`, `zone`, `tag`, `pick`, `niche`, `ripiano`, `volte`, `sospesi`, `parete` (muro disegnato, con aperture), `sulMuro` (oggetto che si dissolve con il suo muro), `esterno` (pezzo esterno che sfuma con lo zoom, tutto insieme; i tetti anche dall'alto), `gruppo`, `tavolo`, `selezionabile`…
6. Costruisci gli oggetti con primitive nello stesso stile (materiali toon, texture disegnate, contorni), sulle coordinate dello scan. Gli oggetti a muro vanno qualche centimetro dentro la sala. Se un pezzo serve a più stanze, spostalo nel motore e passalo in `M`.
7. Verifica con `tools/screenshot.py` su desktop e telefono (`MAPPA_URL='http://localhost:8123/index.html?stanza=<stanza>'`) e controlla che il Laboratorio non sia cambiato; poi chiedi conferma a Francesco con screenshot.
8. Aggiorna `docs/stanze/<stanza>.md` e, se sono state prese decisioni nuove, `docs/PERCORSO.md`.

## Passaggio tecnico prima della seconda stanza

- ✅ **Motore separato dalle stanze** (13/12/2026): `index.html` contiene solo il motore (rendering, stile, interazione, schede); il Laboratorio è descritto in `stanze/laboratorio.js`. Il motore carica `stanze/<id>.js` e `contenuti/<id>.json`.
- ✅ **Selettore degli ambienti attivo**: un pulsante per ogni id in `AMBIENTI`, con il nome preso dal file contenuti. Finché c'è una sola stanza resta la scritta "altri ambienti in arrivo".
- ✅ **Deciso: stanze unite** in un'unica mappa (4–5 ambienti interattivi e 2–4 non interattivi), allineate tramite le porte in comune. Il perché e le conseguenze sono in `docs/PERCORSO.md` §12. - ✅ **Mappa unica realizzata** (13/12/2026): il motore carica tutte le stanze di `AMBIENTI` insieme, ognuna nel suo gruppo con `posizione:{x,z,rot}` rispetto al Laboratorio; il selettore porta la vista sulla stanza scelta senza ricaricare. Nel file della stanza: `centro` (punto attorno a cui si dissolvono i muri), `viste` e `dentro` nelle coordinate della stanza. Attrezzi utili in `M`: `parete({da,a,h,sp,fori,mat})` per muri con aperture (anche ad arco), `muro(mesh)` e `sulMuro(oggetto,punto)` per far dissolvere muri e cose appese. Esempi: `stanze/patio.js` (solo da vedere) e `stanze/zona-forni.js` (interattiva, ruotata di 90°).

## Collegare i forni al gestionale (dopo)

Quando la stanza dei forni esiste: ogni forno diventa un elemento cliccabile la cui scheda legge dal gestionale delle cotture (endpoint Apps Script che restituisce JSON) cosa c'è dentro e a che punto è la cottura.

- **Pianta dei muri (giro 172):** aggiungere l'interno della stanza nuova all'elenco della pianta in `prova/stanze/dintorni.js`, in coordinate della mappa.

- **Sala chiusa, luce vista da fuori (giro 175):** `chiusa:true` in `luceFaretti` e il nome della sala in `CHIUSE` (`nuova/motore.js`).
