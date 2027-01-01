# Sfondo oltre le porte della sala Lab (giro 210)

Da rifare solo se Deposito, patio, zona forni o Studio cambiano molto. In una cartella di lavoro con dentro questi file, `three/` (pacchetto npm 0.187.0) e `cotta/` (quella della mappa), servita su `localhost:8200`:

1. `node estrai3.js`: colori delle stanze in `r-<stanza>-<luce>-<n>.png`
2. `mkdir geo1 && node estrai4.js`: forme semplificate (errore massimo 1,3 cm)
3. `node oltre.js`: quali triangoli si vedono dalle porte, da 1.200 punti per porta
4. `python3 oltre.py 2048`: `oltre.bin` (da comprimere con gzip in `arreda/img/oltre.dat`), `oltre-giorno.webp`, `oltre-notte.webp`, `oltre-pezzi.json` (in `PEZZI` di `arreda/oltre.js`)

`imbianca.py` (giro 211): i muri imbiancati, dai file di `muri.py`. `sfarfallio.js`: cerca nel catalogo gli strati troppo vicini.
