# Stanza: Deposito

Sala voltata accanto al Laboratorio, oltre P1 e P2 (giro 113, dicembre 2026). Rifatta dallo scan dell'app 3D Model Anything (stanza "Room": RoomPlan, nuvola di punti, 323 foto con la posizione della fotocamera).
Lo scan e le foto restano sul computer di chi lavora (`data/`, ignorata da git): **mai su GitHub**.

- Zone, viste e cose da toccare: `stanze/deposito.js`. **Arredi: `prova/stanze/deposito_arredi.js`** (giro 163). Muri, volta, scala, pedane, materiali e luce: `prova/stanze/deposito.js`. Testi: `contenuti/deposito.json`.

## Coordinate

Quelle del Laboratorio (posizione 0): metri, y in alto, pavimento a 0. Lo scan comprende anche il Laboratorio: le due stanze sono state allineate sui muri e sulle porte in comune.

| Cosa | Misura |
|---|---|
| Interno | x da -5,95 alla parete est obliqua (`x = 5,23 + 0,3295·(z + 0,275)`), z da 2,90 a 7,78 |
| Volta | a botte, chiave a 4,77 m, imposta a 3,07 m, raggio 2,60, asse z = 5,34 |
| Pedane | alte 0,58 m lungo le pareti; corridoio z 4,15–6,68 |
| Scala | larga 1,05 m, 12 gradini da 0,58 a 2,62 m, lungo la parete ovest; parapetto a x = -4,85 |
| P1, P2 | vani del Laboratorio; dal lato del Deposito 0,97 × 2,40 e 1,24 × 2,08 m |
| P5 | porta scura in cima alla scala, 0,98 × 1,90 m. Dà sul giardino dietro il convento (Francesco, giro 114), dal giro 165 una stanza della mappa: `giardino.md` |
| Finestra est | nicchia a z = 5,17, vetro da 3,72 a 4,48 m; dà sul vialetto |
| Binario | bianco, a 3,63 m, cinque faretti accesi (`FARETTI`) |

## Che cosa è misurato, modellato, stimato

- **Misurato** (scan, pochi centimetri): muri, volta, pedane, scala, porte, finestra, posto e ingombro di scaffali, tavoli e oggetti grandi.
- **Modellato guardando le foto**: forma degli scaffali, vasi, tamburi, scatole, materassini, carrello, tornio da tavolo. Il numero e il posto preciso delle cose piccole sui ripiani è indicativo; scritte ed etichette non sono riportate.
- **Stimato**: chiazze di intonaco caduto (posizione a occhio), profondità dei muri dalla parte che non si vede, soffitto sopra la scala.
- **Scelte diverse dallo scan**: pavimento alla stessa quota del Laboratorio (nello scan il Laboratorio risulta 13 cm più basso); parete est circa 15 cm più in dentro, per restare allineata al muro del vicolo già disegnato.

## Zone

1 Scaffali dei pezzi (nord, 4 moduli × 5 ripiani che si toccano) · 2 Scaffale blu · 3 Scala e cuscini · 4 Scaffale delle ceramiche · 5 Batteria e pannelli · 6 Stampi in gesso · 7 Tavolo dei gessi · 8 Imballaggi · 9 Scaffali al centro · 10 Bancali e tavolo.
Si toccano da soli anche: estintore, tamburi, finestra. Nomi e descrizioni sono di Claude, dalle foto: **da correggere a cura di Francesco**.

## Materiali e luce

- **Pezzi:** ogni zona è una mesh sola fatta con `pezzi()` di `prova/attrezzi.js`: colore, ruvidezza, usura e venatura stanno nei vertici, tutti gli arredi hanno un programma e una texture (`dep_dettagli.webp`); finiture ed etichette vengono da `lab_dettagli.webp`, la plastica trasparente ha il suo materiale. Le cose che si toccano hanno una copia del materiale, per accendersi da sole.
- **Luce (giro 136):** mappa di luce `dep_luce.webp` per corridoio, pedane, muri, volta, parapetto e scala, e volume `dep_luce_volume.webp` per gli oggetti. Per rifarla (se si spostano muri, faretti o mobili grandi): `node tools/luce_sala.js cartella 300 deposito`. Le superfici sono in `prova/stanze/deposito_luce.js`: se cambiano le misure di `deposito.js` vanno corrette anche lì.
- I faretti restano accesi anche di giorno, come nelle foto: la sala ha solo una finestrella. Va bene così (Francesco, giro 114).
- Il faretto sulla scala d'alluminio ha forza 0,2 (quinto numero in `FARETTI`): era troppo forte (Francesco, giro 118).

## Da completare

- Nomi e usi veri delle zone e dei ripiani (per ora vanno bene, giro 114).

## Giro 120
- La zona 4 ha la sua inquadratura (`visteZona` in `stanze/deposito.js`), tra il muretto e gli scaffali al centro. Le porte si toccano.

## Giro 123
- Vista «Dentro» spostata nel corridoio libero; `portali` per il disegno con l'edificio chiuso.

- **Giro 150:** pavimento con lo stesso tono dello Studio, non più scurito; meno polvere sulle pedane.

- **Giro 154:** luce ricalcolata con i faretti delle sale vicine e cucita sulle porte (`tools/cuci_porte.py`): via le righe d'ombra sulle soglie.

- **Giro 163:** arredi rifatti da vicino sulle 323 foto dello scan, con posti, quote e grandezze presi dalla nuvola di punti (pianta e prospetti affiancati alla mappa). Tabella delle misure degli scaffali qui sotto. Luce ricalcolata.

## Scaffali misurati (giro 163; quote dal pavimento del corridoio, pedana a 0,58)

| Scaffale | Moduli | Piani |
|---|---|---|
| 1 pezzi (nord) | 4 da 0,925 m, x da −1,34 a 2,43 | i primi tre 1,19 · 1,46 · 1,77 · 2,08 · 2,38; quello verso la scala 0,88 · 1,18 · 1,57 · 1,97 · 2,38 |
| 2 blu | 3 da 0,9 m lungo la pedana (x −4,25…−1,55) più uno di traverso | cima 1,49; mezzo 1,10 o 1,17; basso 0,88 |
| 4 ceramiche (sud) | 4 da 0,92 m, x da −1,43 a 2,23 | cima 1,48; in mezzo 1,03 nei due centrali, 0,85 e 1,17 nei due di testa |
| 6 stampi | 1 da 1,02 m, obliquo | 0,77 · 1,42 · 2,03 · 2,64 |
| 8 vuoto (nord-est) | 1 da 0,92 m | 0,78 · 1,20 · 1,57 · 1,97 · 2,40 |
- **Giro 167:** luce ricalcolata con la finestrella di nuovo aperta nel calcolo: via le macchie di giorno su pavimento e muri.

- **Giro 170:** P5 con il telaio, scala piena sotto, ultimi due gradini sul lato nord; architravi e soglie di P1 e P2 schiarite.

- **Giro 176:** intonaco fino a terra accanto alla porta in cima alla scala.

- **Giro 177:** le ante della P5 sono due pezzi col cardine (`anteP5`): si aprono solo nel volo da drone.
