# Stanza: Chiostro

Cortile con il pozzo tra la chiesa, l'ala degli Istituti e il corpo dietro, con il porticato su tre lati. Fatta al giro 204. Solo da vedere, senza zone: si toccano il pozzo e la nicchia.

- Scan: app 3D Model Anything, 30/12/2026 (foto con la posizione e mesh LiDAR). Solo riferimento, mai su GitHub: sta in `data/captures-in/chiostro/`. Nelle foto ci sono persone: quelle sono escluse (`SENZA` e `GAMBE` in `tools/chiostro/cuoci.py`).
- File: `stanze/chiostro.js` (descrizione), `prova/stanze/chiostro.js` (carica forma e materiali), `prova/modelli/chiostro/` (forma), `prova/texture/chiostro_{cortile,portico,alto,oggetti}.webp` e `-tel` (superfici), `contenuti/chiostro.json` (testi).
- **Forma e superfici non si correggono a mano:** si cambia `tools/chiostro/modello.py` (forma) o `tools/chiostro/cuoci.py` (foto sulle superfici) e si rilancia `python3 tools/chiostro/cuoci.py`. Serve lo scan in `data/`.

## Coordinate

Quelle dello scan, in metri: −z la chiesa, +x verso lo Studio, +z la porta antincendio e la scala, −x verso la facciata laterale. Nella mappa è girato di 90°: **x mappa = −23,9 − z ; z mappa = x − 8**. Orientamento dallo schizzo di Francesco.

Il pavimento vero sale di 10 cm verso est; nella mappa è riportato in piano (`alza` in `cuoci.py`), come tutti gli altri.

## Misurato (mesh)

| Cosa | Misura |
|---|---|
| Cortile | 10,1 × 6,1 m tra i muri (62 m²) |
| Porticato | tre lati: profondo circa 1,6 m su tutti; volte con imposta a 2,05 m |
| Archi | sud sei, ovest e est quattro; quelli da passare alti 2,70–2,77 m, gli altri 1,96–2,30 m con il davanzale a 40 cm |
| Muri | spessore 55–57 cm a ovest ed est, 60–92 a sud; non sono in squadra |

## Le porte (da Francesco)

| Porta | Dove va |
|---|---|
| 1 | sala accanto allo Studio, grande più o meno come lo Studio. **Da scannerizzare** |
| 2 | porta antincendio verde acqua, verso Laboratorio e cucina. **Da scannerizzare** |
| 3 | chiesa. **Da scannerizzare** |
| 4 | disimpegno prima della facciata laterale, sul piazzale. **Da scannerizzare** |
| Scala | sale al terrazzino sopra il porticato: Francesco manderà lo scan |

## Stimato o semplificato

- Il terrazzino sopra il porticato è un piano semplice, in attesa dello scan.
- I due corpi alti dietro il porticato sud sono più vicini del vero, per stare nella mappa; la parte alta della facciata sud è completata ripetendo le foto.
- Il lato est è il meno preciso: poche foto.
- Il vetro della porta a est è dipinto scuro: nelle foto rifletteva chi scattava.
