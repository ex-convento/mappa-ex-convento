# Metodo scan → modello realistico

Il metodo viene dalla ricostruzione della cucina fatta il 14 dicembre 2026 in una chat con Claude, seguendo la skill `scan-to-threejs` di Wes Bos (in `.claude/skills/scan-to-threejs/`). Da quel giorno la mappa passa allo **stile realistico** (vedi `docs/PERCORSO.md` §16). Questo documento spiega come applicare il metodo alle stanze del convento.

## L'idea in una riga

**Lo scan dà le misure, le foto danno l'aspetto, e il confronto foto-modello dallo stesso punto di vista dice cosa correggere.** Si lavora a giri: confronto, correzione della differenza più grande, nuovo confronto.

## 1. Lo scan: usare l'app 3D Model Anything, non Polycam

Polycam (Planimetria) dà una geometria pulita ma **nessuna foto con la posizione della camera**. L'app **3D Model Anything** (di Wes Bos, sull'iPhone di Francesco) esporta invece uno zip con:

- `rooms/room-N.json`: pareti, porte, finestre e arredi di RoomPlan, in metri;
- `mesh/room-N.ply`: la mesh LiDAR completa;
- `photos/` + `photos.json`: circa 200 foto, **ognuna con posizione, direzione e ottica della camera**;
- `depth/`: i fotogrammi di profondità.

Le foto con la posizione sono ciò che rende possibile tutto il resto. Per le stanze nuove, e per rifare quelle esistenti, si usa questa app.

Consigli di scansione:

- girare piano, perché le foto mosse sono inutili;
- inquadrare **di fronte** quadri, porte, mobili e oggetti importanti, da circa 1–1,5 m;
- chiudere tutto il perimetro, perché la parte non inquadrata resta vuota (nella cucina il lato finestra è stato stimato dalle foto).

Gli zip **non vanno su GitHub**: contengono foto di persone e della casa. Vanno in `data/captures-in/<stanza>/`, che è in `.gitignore`.

## 2. Conversione

```bash
S=.claude/skills/scan-to-threejs/scripts
python3 $S/bundle_plan.py data/captures-in/<stanza>/Room --room 0 -o data/captures/<stanza>-pianta.png
python3 $S/bundle_to_room.py data/captures-in/<stanza>/Room --room 0 -o data/scans/<stanza>.json
python3 $S/prepare_photos.py data/captures-in/<stanza>/Room data/scans/<stanza>.json data/scans/<stanza>-foto
```

`<stanza>.json` contiene, in coordinate della stanza (metri, +Y in alto, pavimento a 0): poligono del pavimento, pareti con aperture, arredi (centro, misure, rotazione, lato frontale) e **le pose delle foto** nello stesso sistema.

`photos_for.py <stanza>.json x y z` elenca le foto migliori di un punto: si usa per trovare in pochi secondi la foto giusta di ogni oggetto.

Per vedere la stanza vera serve la mesh colorata con le foto:

```bash
python3 -m venv venv && ./venv/bin/pip install open3d numpy pillow
./venv/bin/python $S/reconstruct_bundle.py data/captures-in/<stanza>/Room --mesh data/captures-in/<stanza>/Room/mesh/room-0.ply --room data/scans/<stanza>.json -o data/scans/<stanza>-mesh
```

Va bene come riferimento e come vista "Scansione". Non è il modello finale.

## 3. Modellare

- Prima le misure: pavimento, pareti, aperture e altezze del soffitto, che si leggono dalla mesh con un istogramma delle altezze. I box di RoomPlan sono **ingombri**, non mobili: forma e dettagli vengono dalle foto.
- Ogni oggetto si costruisce nel suo riferimento locale, con il fronte verso +z, e poi si piazza con centro, rotazione e base a `centro.y − altezza/2`.
- Dove lo scan non arriva si stima dalle foto e **si scrive che è stimato** (nell'interfaccia e nella scheda della stanza).

## 4. Confrontare con le foto (il cuore del metodo)

Nel motore serve una funzione che metta la camera nella posa di una foto (`position`, `forward`, `up`, `fovY`, `aspect` dal JSON della stanza). Va bloccato ogni controllo che riporta la camera verso un target, altrimenti l'inquadratura si sposta. Uno script Playwright (come `tools/screenshot.py`) poi:

1. apre la pagina, mette la camera nella posa della foto N e salva lo screenshot;
2. affianca foto e render in un foglio di confronto (foto sopra, modello sotto; aggiungere la mesh colorata come terza riga aiuta).

Ogni giro si guardano 4–5 pose diverse e si corregge **la differenza più grande** (posizioni, proporzioni, colori), poi si ripete. Va annotato cosa è misurato, cosa è modellato e cosa è stimato.

## 5. Quadri, insegne, schermi: raddrizzarli dalle foto

Per un oggetto piatto su una parete misurata:

1. si sceglie una foto quasi frontale e si leggono i pixel dei 4 angoli (aiuta una griglia sovrapposta all'immagine);
2. per ogni angolo si calcola il raggio della camera, `forward + right·(2u/W−1)·tan(fovX/2) + up·(1−2v/H)·tan(fovY/2)`, e lo si interseca con il piano della parete;
3. si ottengono **posizione e misure vere** dell'oggetto, e con una trasformazione prospettica (PIL `Image.PERSPECTIVE`) l'immagine raddrizzata.

Nella cucina così si è scoperto anche un quadro messo per errore dove non c'era. Attenzione: **mai immagini con persone riconoscibili**.

Questo **non** è la proiezione della foto 360° scartata (PERCORSO §4): qui si ritaglia un solo oggetto piatto da una foto frontale.

## 6. Materiali realistici

- Texture CC0 con `fetch_textures.py` (ambientCG e Poly Haven). Domini da consentire su claude.ai → Impostazioni → Funzionalità: `ambientcg.com`, `acg-download.struffelproductions.com`, `polyhaven.com`, `api.polyhaven.com`, `dl.polyhaven.org`.
- Sempre in **scala reale**: UV in metri con una proiezione planare per box (sull'asse dominante della normale), e `repeat = 1 / misura della texture in metri`. Le UV 0–1 di `BoxGeometry` stirano le venature.
- Tessuti, pelle e intonaco con l'opzione `neutral`: il colore lo dà `material.color`, campionato dalle foto, e la texture dà solo la grana.
- La venatura del legno va orientata come negli sportelli veri (nella cucina è stato necessario ruotarla di 90°).
- Pavimenti a piastrelle: si compone una texture di 2×2 piastrelle con le fughe nella misura vera (nella cucina 45 cm).

## 7. Luce

- Occlusione ambientale: è ciò che fa sembrare reale una stanza. Con three.js r160 o successivo si usa `GTAOPass`. Con la **0.147** attuale c'è solo `SSAOPass`/`SAOPass`, quindi aggiornare three.js va concordato con Francesco (vedi CLAUDE.md).
- Con l'occlusione ambientale il ritaglio del soffitto va fatto con `renderer.clippingPlanes` (globale), non per materiale, altrimenti il passaggio delle normali "vede" ancora il soffitto.
- Toni: AgX (r160+) oppure ACESFilmic (0.147). Le luci vanno messe dove sono i punti luce nelle foto. La skill ha `lights_from_photos.py` per stimarne posizione e colore.

## 8. Trappole incontrate

- **Il visualizzatore di Claude (artifact) blocca le `data:` URI in `fetch`**: un glTF con il buffer incorporato non carica. Si scarica il JSON, si decodifica il base64 a mano, si ricostruisce un GLB in memoria e si chiama `GLTFLoader.parse`. GitHub Pages non ha questo problema.
- Le estensioni `.glb` e `.bin` non sono servite dagli artifact: si usa `.json`. Con meshopt serve WebAssembly, quindi meglio la sola quantizzazione (`gltf-transform optimize --compress quantize`).
- Nelle sessioni cloud i siti esterni possono essere bloccati: per i test three.js va servito in locale (come già indica CLAUDE.md).
- Le pareti vicine alla camera vanno nascoste nella vista dall'alto, per esempio con la normale verso l'esterno confrontata con la direzione della camera.

## 9. Ordine consigliato per una stanza

1. Scan con 3D Model Anything e zip in `data/captures-in/`.
2. `bundle_plan.py` per guardare la pianta e la copertura delle foto.
3. `bundle_to_room.py`, `prepare_photos.py` e la mesh colorata.
4. Guscio (pavimento, pareti, aperture, soffitto) con le misure.
5. Arredi principali sugli ingombri, con forme dalle foto.
6. Primo confronto foto-modello e correzioni.
7. Materiali CC0 in scala reale, quadri e insegne raddrizzati.
8. Luce e occlusione ambientale, poi nuovo confronto.
9. Aggiornare `docs/stanze/<stanza>.md` (misurato, modellato, stimato) e `PERCORSO.md`.
