# Il modello di Totore (giro 187)

Il corpo è scolpito da noi con le formule (`forma.py`), sullo scheletro e le animazioni del gatto di DreamNoms (CC-BY 4.0).

```bash
pip install numpy scipy scikit-image trimesh rtree embreex xatlas fast-simplification opencv-python-headless pillow
mkdir lavoro && cd lavoro            # fuori dal progetto
git -C <progetto> show 6d50691:gatta/modelli/totore.glb > orig.glb    # oppure: python3 <progetto>/tools/prepara_totore.py
# le foto di Francesco, MAI su GitHub: muso.png (di fronte, 1450×2576), fianco.png (fianco destro, dritta, 1449×2576),
# lato.png (fotogramma del video a 7,2 s, 1080×1920)
python3 <progetto>/tools/totore/corpo0.py        # una volta sola: il corpo originale su una griglia
python3 <progetto>/tools/totore/costruisci.py    # circa un minuto, scrive gatta/modelli/totore.glb
```

- `forma.py`: misure e forma (occhi `OC0`, distanza dal centro del muso; orecchie; zampe; coda). `python3 forma.py testa` disegna un'anteprima in `a.png`.
- `pelo_foto.py`: il colore di ogni punto del corpo, con i punti di riscontro sulle foto. Se si spostano gli occhi, spostare anche i loro punti qui.
- `costruisci.py`: superficie, scheletro, pesi, palpebre, baffi, immagini (due da 512 px).
- I peli e l'occhio li disegna il gioco: `impelliccia` in `gatta/totore.js`.

**Com'è fatta Totore davvero:** davanti a sinistra le manca il piede, dalla nascita: la zampa finisce arrotondata e senza dita. L'orecchio destro ha la punta tagliata. Non «correggerli».
