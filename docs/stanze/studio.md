# Stanza: Studio

Annessa al Laboratorio, oltre la P4. Fatta al giro 143, nella mappa di tutti dal giro 144.

- Scan: app 3D Model Anything, 24/12/2026 (264 foto con la posizione, mesh LiDAR). Solo riferimento, mai su GitHub.
- File: `stanze/studio.js` (descrizione), `prova/stanze/studio.js` (muri, volta, lampade, luce), `prova/stanze/studio_arredi.js` (arredi), `prova/stanze/studio_vetrina.js` (vetrina delle ceramiche), `prova/stanze/studio_oggetti.js` e `prova/stanze/studio_angoli.js` (oggetti rifatti da vicino), `prova/stanze/studio_smalto.js` (tornio, decorazioni, riflessi), `prova/stanze/studio_luce.js` (misure, forma della volta e carte di luce), `contenuti/studio.json` (testi).

## Coordinate

Quelle dello scan, in metri, pavimento a 0. Nella mappa: **x mappa = −9,20 − x ; z mappa = −0,52 − z** (girata di 180°). L'allineamento viene dalla P4: faccia del muro verso il Laboratorio a x = −3,20 e centro del vano a z = 0,27 (precisione stimata 5 cm).

## Misurato (mesh)

| Cosa | Misura |
|---|---|
| Sala | x da −2,29 a 2,61; z da −1,80 a 2,27 (4,9 × 4,1 m) |
| Volta a padiglione | imposta 3,60 m, centro 5,08 m; stesso profilo sui quattro lati (`quota(d)`) |
| Lunetta della finestra | parabola con la cima a 5,07 m; finestra 0,97 × 0,97 m da 3,58 m |
| P4 | 1,28 × 2,31 m (lo scan Polycam del Laboratorio diceva 1,14 × 1,91: in alto c'è una stoffa appesa); il vano nel muro del Laboratorio ha la misura nuova |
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

Il muro del Laboratorio verso il palazzo (x −11,5) e il palazzo accanto entravano di 30 cm nello Studio: ora si aprono sotto i 5,3 m (`stanze/esterno.js`, `corpo()` in `prova/stanze/esterno.js`).

## Disposizione del 24/12/2026, sera (giro 144)

Dalle foto di Francesco; lo scan era della mattina.
- **Vetrina ovale** delle ceramiche (1,0 × 0,44 m, alta 1,88: misure lette in foto) dove c'era il tavolo, tra la nicchietta e la P6. Cinque piani, cartellini senza prezzo, telecamera in cima. Dal giro 156 è in `prova/stanze/studio_vetrina.js`, con i pezzi delle foto posati uno a uno (elenco `RIPIANI`: posizione, ingombro, forma).
- **Tavolo chiaro** nella nicchia grande, davanti al telo, con due sedie rosse e i vasetti bianchi; a destra il **tavolo pieghevole** chiuso, coi cassetti verso la sala, con sopra il termoventilatore.
- **Bancone:** bauletto e alzata a un capo, tablet e terminale all'altro, bicchieri in mezzo; davanti i **due sgabelli neri** che erano nel Laboratorio.
- **Tolti:** scatolone, cassetta e lastre di faesite, la sedia tra gli appendiabiti. Non riportati: scopa e pannello appoggiati al bancone (di passaggio), computer portatile, telefono, scritta sulla vetrina.
- La parte del muro della P4 sopra l'imposta, con la finestra, va via con la volta guardando dall'alto.

## Da decidere con Francesco

- Zone e schede da toccare, o solo da vedere (oggi solo da vedere).
- Dove porta la P6 e come si chiama quella sala.

- **Giro 150:** Francesco ha approvato ombre e riflessi di questo pavimento: è il modello per le altre sale.

- **Giro 154:** luce ricalcolata con i faretti delle sale vicine e cucita sulle porte (`tools/cuci_porte.py`): via le righe d'ombra sulle soglie.

- **Giro 155, prova:** luce di tutta la stanza calcolata con Blender, con `?blender=1` (`tools/luce_blender.js` e `.py`). Francesco: «Lascia com'è». Dal giro 156 il calcolo non corrisponde più alla stanza (vetrina nuova) e la pagina usa la luce normale.
- **Giro 156:** vetrina delle ceramiche rifatta; via la striscia di luce sbagliata a terra nella P6.
- **Giro 157:** bancone, sgabelli, frigo, sedie, chitarra, schermi e vasetti rifatti dalle foto; riflessi su tutti gli oggetti. Gli sgabelli neri hanno il poggiapiedi a D **verso il bancone** (corretto da Francesco).
- **Giro 158:** finiti appendiabiti, stampante, valigia, scrivania, tavolo coi cassetti, congelatore, fiori, vaso dei cavallini; umido dei muri a grana. Volto e scritta del quadro, marchi e stampe vere non riportati.

- **Giro 174:** il buio oltre la P6 è una lastra nel vano, non più una scatola.
