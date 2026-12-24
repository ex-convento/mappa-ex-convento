# Stanza: Studio

Annessa al Laboratorio, oltre la P4 (giro 143). **In prova:** nella mappa si vede solo con `?stanza=studio` o `?studio=1`; per i soci si accende quando Francesco dà il via (togliere la condizione in `nuova/motore.js` e `nuova/index.html`, mettendo `'studio'` negli elenchi).

- Scan: app 3D Model Anything, 24/12/2026 (264 foto con la posizione, mesh LiDAR). Solo riferimento, mai su GitHub.
- File: `stanze/studio.js` (descrizione), `prova/stanze/studio.js` (muri, volta, lampade, luce), `prova/stanze/studio_arredi.js` (arredi), `prova/stanze/studio_luce.js` (misure, forma della volta e carte di luce), `contenuti/studio.json` (testi).

## Coordinate

Quelle dello scan, in metri, pavimento a 0. Nella mappa: **x mappa = −9,20 − x ; z mappa = −0,52 − z** (girata di 180°). L'allineamento viene dalla P4: faccia del muro verso il Laboratorio a x = −3,20 e centro del vano a z = 0,27 (precisione stimata 5 cm).

## Misurato (mesh)

| Cosa | Misura |
|---|---|
| Sala | x da −2,29 a 2,61; z da −1,80 a 2,27 (4,9 × 4,1 m) |
| Volta a padiglione | imposta 3,60 m, centro 5,08 m; stesso profilo sui quattro lati (`quota(d)`) |
| Lunetta della finestra | parabola con la cima a 5,07 m; finestra 0,97 × 0,97 m da 3,58 m |
| P4 | 1,28 × 2,31 m (lo scan Polycam del Laboratorio diceva 1,14 × 1,91: in alto c'è una stoffa appesa); con lo Studio il vano nel muro del Laboratorio prende la misura nuova |
| Arco sulla P4 | da z −1,04 a 1,48, imposta 2,20, cima 2,72 m, profondo 25 cm |
| P6, verso la sala accanto | 1,24 × 2,20 m, a ponente |
| Nicchia grande (nord nella mappa) | larga 3,38, alta 2,97, profonda 0,83 m |
| Nicchia del frigo (sud) | larga 1,26, alta 2,73, profonda 0,37 m |
| Applique | quattro, a 2,85 m |

Arredi: posti e ingombri dallo scan, forme e colori dalle foto.

## Stimato

- Piastrelle da 40 cm, diritte, come nel Laboratorio (il lato non è misurato).
- Macchie dei muri e fuliggine della volta: carattere preso dalle foto, posizione no.
- Oltre la P6: un vano in ombra. Dalle foto c'è una sala con tavoli e una porta a vetri, non ancora nella mappa.

## Lasciati fuori di proposito

Il bidone nero della raccolta (Francesco: era lì solo per poco), marchi, scritte, nomi, il testo sul quadro e i ritratti sul telo (al loro posto foglie, vasi, fiori e un gatto disegnati nel codice), la stoffa sulla P4, il vetro del frigo.

## Luce

`node tools/luce_sala.js cartella 220 studio` rifà `studio_luce.webp` e `studio_luce_volume.webp` (da rifare se si spostano mobili grandi). La volta non ha una carta sua: prende la luce dal volume. Applique accese anche di giorno, come nelle foto.

## Nel resto della mappa

Il muro del Laboratorio verso il palazzo (x −11,5) e il palazzo accanto entravano di 30 cm nello Studio: con lo Studio acceso si aprono sotto i 5,3 m (`stanze/esterno.js`, `corpo()` in `prova/stanze/esterno.js`).

## Da decidere con Francesco

- Zone e schede da toccare, o solo da vedere (oggi solo da vedere).
- Dove porta la P6 e come si chiama quella sala.
