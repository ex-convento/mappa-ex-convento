# Stanza: Chiostro

Cortile con il pozzo tra la chiesa, l'ala degli Istituti e il corpo dietro, con il porticato su tre lati. Fatta al giro 204. Solo da vedere, senza zone: si toccano il pozzo e la nicchia.

- Scan: app 3D Model Anything, 30/12/2026 (foto con la posizione e mesh LiDAR). Solo riferimento, mai su GitHub: sta in `data/captures-in/chiostro/`. Nelle foto ci sono persone: quelle sono escluse (`SENZA` e `GAMBE` in `tools/chiostro/cuoci.py`).
- File: `stanze/chiostro.js` (descrizione), `prova/stanze/chiostro_luce.js` (**tutte le misure**, forma delle volte e carte di luce), `prova/stanze/chiostro.js` (muri, archi, volte, portali, scala, facciate, materiali, luce), `prova/stanze/chiostro_arredi.js` (oggetti), `prova/modelli/divano/` (Sketchfab, `tools/divano.py`), `contenuti/chiostro.json` (testi).
- Nessuna foto dello scan nella mappa (giro 206, Francesco: «sembra troppo tipo una Gaussian splat»): lo scan dà solo misure e riferimento.
- Luce: `node tools/luce_sala.js cartella 170 chiostro`, 5 minuti. Da rifare se si spostano muri, mobili grandi o lampade.

## Coordinate

Quelle dello scan, in metri: −z la chiesa, +x verso lo Studio, +z la porta antincendio e la scala, −x verso la facciata laterale. Nella mappa è girato di 90°: **x mappa = −23,9 − z ; z mappa = x − 8,25**. Orientamento dallo schizzo di Francesco.

Il pavimento vero sale di 10 cm verso est; nella mappa è in piano, come tutti gli altri. I muri veri sono storti di pochi centimetri: qui sono raddrizzati.

## Misurato (mesh)

| Cosa | Misura |
|---|---|
| Cortile | 10,1 × 6,1 m tra i muri (62 m²) |
| Porticato | tre lati: profondo circa 1,6 m su tutti; volte con imposta a 2,05 m |
| Archi | sud sei, ovest e est quattro; quelli da passare alti 2,70–2,77 m, gli altri 1,96–2,30 m con il davanzale a 40 cm |
| Muri | spessore 55–57 cm a ovest ed est, 60–92 a sud; non sono in squadra |

## Lampade (giro 209, dalle foto raddrizzate)

Riquadri di vetro incassati, 18 cm con cornice bianca da 25. Muro di fondo sud: x −1,51 (a 60 cm da terra) e 5,25 (53 cm, dietro la panca); ponente: z 2,06 (55 cm, dietro la panca); levante: z −4,42 (69 cm) e 2,46 (70 cm); corridoio: x −7,08 (70 cm). Placche cieche di metallo sui pilastri di fronte: sud x 0,81; ponente z −3,46; levante z 1,19.

## Facciate alte e terrazzo (giro 209)

Levante a x = 8,85 e sud a z = 5,08 (triangolate, errore sotto i 10 cm vicino, di più in cima); ponente a x = −3,62. Davanti a levante e sud il terrazzo a L sopra il portico, a 3,98 m, con il torrino della scala nell'angolo. In cima le facciate arrivano ai tetti misurati dal drone (13,1 e 13,6 m); le foto da terra ne darebbero circa uno in più.

## Le porte (da Francesco)

| Porta | Dove va |
|---|---|
| 1 | sala accanto allo Studio, grande più o meno come lo Studio. **Da scannerizzare** |
| 2 | porta antincendio verde acqua, verso Laboratorio e cucina. **Da scannerizzare** |
| 3 | chiesa. **Da scannerizzare** |
| 4 | disimpegno prima della facciata laterale, sul piazzale. **Da scannerizzare** |
| Scala | sale al terrazzino sopra il porticato: Francesco manderà lo scan |

## Materiali
Pavimento del portico: le piastrelle di Laboratorio, Studio e Deposito, in diagonale. Intonaco: la calce dello Studio, con parti cadute in basso verso la chiesa, muffa sul muro di ponente. Cortile: le lastre del patio con il muschio. Volte, chiesa, facciate e portali: conci disegnati dal materiale, senza immagini.

## Stimato o semplificato
- Il terrazzo è chiuso e pavimentato (lastre, cordolo, torrino con la porta): in attesa dello scan. Torrino e file basse di finestre a levante vengono dalla dronata, a occhio.
- Dietro la porta antincendio c'è un pezzo di corridoio di due metri, inventato dalle foto. Dietro le altre porte è buio.
- Il telo del pannello arrotolabile è senza loghi.

## Nicchia e rialzo (giro 212, `prova/stanze/chiostro_nicchia.js`)
- Nicchia: vano x 0,925–1,675, piano a 1,43, imposta del catino a 2,785, cima a 3,12, profondo 30 cm; cornice x 0,74–1,86, da 1,255 a 3,30, sporge 4,6 cm (7 al piede). Piedistallo x 1,06–1,55, alto 32 cm; vaso alto 24 cm, con gli anelli arriva a 2,23.
- Rialzo: x 0,06–2,43, da z = −5,42 a −4,20, alto 21–24 cm. Piano di calce x 0,27–2,24 fino a z = −4,45.
- Foto di riferimento: 7 (fronte), 10–15 (da vicino), 2, 20, 26, 28 (rialzo).
