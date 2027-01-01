# Ambiente: Esterno del convento

Facciata, terrazza, vicolo e piazzetta attorno alla zona forni e al patio. **Non interattivo** (solo da vedere, per orientarsi). Tutto **disegnato a mano** in `stanze/esterno.js`: non c'è uno scan.

- Riferimenti: foto della facciata e viste dal drone di Francesco (non nel repository; servono solo a capire forme e colori).
- Testi: `contenuti/esterno.json` (nome, descrizione, numeri, caratteristiche).

## Coordinate

Quelle del mondo (del Laboratorio): metri, `y` verso l'alto, a terra `y = 0`. Guardando il portone dalla piazzetta si guarda verso `+z`: a sinistra (`+x`) il vicolo, a destra (`-x`) la chiesa.

| Pezzo | Dove | Note |
|---|---|---|
| Facciata | `z` da -19,13 a -19,45, `x` da -10,97 (finisce con la lesena in pietra chiara, larga 75 cm, a destra della finestra; dopo c'è la chiesa, non disegnata) a -0,3 (spigolo sul vicolo) | pietra leccese intonacata di rosa (`TX.rosa`), alta 8,2 m con il parapetto; marcapiano a 7,2 m che gira anche sul fianco del vicolo |
| Portone | centro `x = -3,22`, 2,4 m, arco fino a 3,95 m | stipiti e arco in pietra chiara con imposte e chiave; ante a doghe verticali strette a coste, legno rossiccio spento con la vernice consumata (texture disegnata ad alta risoluzione: il portone è anche nel logo), traversa a 2 m con i chiodi, piastrina bianca accanto alla porticina, porticina aperta fino alla traversa, finestrella quadrata in alto a destra (un buco, anche da dentro) |
| Finestra con inferriata, pluviale, citofono, vaso | finestra `x = -8,9` (da 2,1 a 3,55 m); pluviale `x = -6,2`; citofono `x = -5,15` a 1,7 m con il cartello rosso sotto; vaso `x = -5,6` | posizioni misurate sulle foto dal drone (il portone fa da metro); nel vaso una palma bassa a fronde aperte |
| Muro lungo il vicolo | filo interno del Laboratorio `x = 5,08 + 0,3295·(z + 0,275)`; faccia esterna dallo spigolo della facciata (`x = 0,5`, 2,25 m a sinistra dello stipite, come nelle foto: i muri antichi sono spessi) fino al Laboratorio, poi parallela al suo muro | tutto dello stesso rosa: 8,2 m accanto ai forni, 7,5 m (parapetto della terrazza) accanto al patio, 15 m accanto al Laboratorio, e prosegue dietro il Deposito, con la sua finestra, fino a `z = 13`, dove sfuma (giro 113) |
| Terrazza sopra i forni | quota 7,3 m, `z` da -19,13 a -11,95 | lastre grigie, rialzi tutto intorno (facciata, vicolo, parapetto in tufo verso il patio, parapetto verso destra), tre comignoli |
| Terrazza dietro la scala del patio | quota 6,6 m, tra `x = -0,85` e il vicolo, `z` da -11,95 a -3,73 | parapetto sul patio e verso la terrazza dei forni |
| Edificio del Laboratorio (terra e due piani) | facciata sul patio a `z = -3,73`, fino a 15 m | la facciata sul patio è in `stanze/patio.js` (finestre in colonna sopra P3: una piccola tra la porta e il primo piano, una per piano); qui il resto della facciata, fino alla lesena: quattro colonne di finestre su due piani (vedi PERCORSO §14), il fianco verso la chiesa e il tetto con il parapetto |
| Vicolo | largo 3 m fuori dal muro, da `z = -19,45` a `z = 13` | asfalto scuro con rattoppi e crepe; dall'altra parte un muretto intonacato continuo (95 cm) con la copertina; sfumano in fondo |
| Asfalto davanti | fino al bordo del sagrato, dove scende il vicolo | asfalto, sfuma verso destra e verso il fondo |
| Sagrato | davanti alla facciata: profilo dalle foto dal drone. Nell'angolo il gradone triangolare (pietra chiara, 20 cm, dallo spigolo `x = -0,3` allo stipite `x = -1,72`, punta 1,7 m in fuori). Dalla punta il bordo (cordolo) va in diagonale e curva fino a **6,2 m davanti al portone**, corre parallelo alla facciata fino a `x = -6,5`, poi un blocco di pietra basso (45 cm) in diagonale verso la chiesa; il punto `E` in `esterno.js` è questo profilo. Verso destra sfuma | lastre chiare in file parallele alla facciata, giunti sfalsati, grana; una fascia di traverso, la griglia davanti al portone; **quattro luci a terra** lungo la facciata, dal gradone fino alla lesena (cinque nella mappa nuova, giro 131) |
| Tetti a destra dei forni | `x` da -10,97 (lesena) a -5,6, da `z` -19,13 a -3,73 | chiusi come la terrazza dietro la scala: parapetto in tufo verso il patio, muro rosa sul fianco verso la chiesa, in fondo l'edificio del Laboratorio (che finisce anche lui alla lesena, con il suo fianco) |

Le altezze sono stimate dalle foto, con una misura sul posto: la porticina del portone è alta circa 2 m da terra alla traversa (Francesco, giro 78). La facciata è alta 8,27 m.

## Come si comporta

- Il muro del vicolo accanto al Laboratorio (`M.esterno(oggetto, ['laboratorio'], 'muro')`) resta anche con il Laboratorio attivo e sparisce solo quando sta tra la camera e la stanza, come i muri dello scan.
- Ogni pezzo dichiara quali stanze copre (`M.esterno(oggetto, ['zona-forni'])`): da lontano l'esterno è pieno; avvicinando la camera (zoom) sfuma tutto insieme, da quando nello schermo entrano 21 m di mappa a quando ne entrano 15,5 (`SFUMA` in `index.html`; tetti e terrazze 4 m prima, tranne con l'Esterno attivo). `copre` serve per la vista "Dentro": lì sparisce solo ciò che copre la stanza in cui si è. Terrazze, tetti, piano alto e comignoli spariscono anche nella vista "Dall'alto".
- Piazzetta e vicolo restano sempre (sono a terra).
- Spostando la vista sulla piazzetta o sul vicolo, "Esterno" diventa l'ambiente attivo.

## Da verificare con Francesco

- Altezze di facciata, terrazza e piano alto; posizione esatta del piano alto e dei comignoli.
- Le finestre del tratto sopra la terrazza (porta finestra e finestra in alto) sono messe a occhio.

## Mappa nuova: facciata dalla foto (giro 66)

- La facciata sulla piazzetta è realistica (`prova/stanze/esterno.js`, giri 66–67): la foto frontale di Francesco (`esterno_facciata.webp`, da `tools/facciata_da_foto.py`) con cornice, sirena, pluviale, targhe e marcapiano. Portone e finestra sono vani veri. Il portone ha le ante dalla foto ravvicinata (`esterno_portone.webp`), 12 cm dentro. La finestra ha telaio in legno, vetro che specchia e inferriata antracite opaca. Lesena, terrazze, vicolo e sagrato restano disegnati.
- In verticale la foto è stirata del 13% per arrivare agli 8,27 m: è giusto così. Presa da terra, la foto accorcia le altezze; la porticina misurata (circa 2 m) e la foto del portone da dentro, tarata sull'arco del patio, confermano gli 8,27 m (giro 78).

## Mappa nuova: chiesa, ala, Istituti, campanile (giro 75)

**Misure superate dal giro 116**: vedi in fondo.

- In `prova/stanze/esterno.js` (funzione `chiesa`), con le forme e le misure prese dalle foto (il portone fa da metro). La chiesa va da `x = -10,22` (lesena sinistra) a `-17,6` (lesena destra), sullo stesso filo della facciata (`z = -19,45`).
- L'ala viene avanti per 4,8 m sul filo `x = -17,9`; il palazzo degli Istituti va da `x = -17,6` a `-31,5`; il campanile è in `x = -18,6`, `z = -17,05`.
- Le quote lette sulla foto frontale sono moltiplicate per `K = ALTO/7,13`, che corregge l'accorciamento della foto presa da terra. È la scala confermata al giro 78 dalla porticina misurata (circa 2 m).

## Mappa nuova: intonaco dalle foto (giro 77)
Tutti i muri rosa dell'esterno (chiesa, ala, Istituti, muretto, muri del vicolo, delle terrazze e del fianco) usano lo stesso intonaco della facciata sulla piazzetta e del muro alto del patio: due tessere ricavate da quelle foto con `tools/intonaco_da_foto.py` (`prova/texture/esterno_intonaco_a.webp` e `_b.webp`, più le versioni `-tel`), alternate a chiazze. Per rifarle (per esempio da una foto migliore) si cambiano i ritagli nello script e le misure delle tessere in `rosaFoto()`.

## Mappa nuova: facciata alta, terrazze e fianco (giro 95)
- L'edificio del Laboratorio verso la piazzetta è alto **13,85 m** come la fascia centrale sul patio (prima 15). Le fasce ai lati sono in `prova/stanze/esterno.js` (funzione `convento`): muro dalla foto del patio senza finestre (`esterno_muro_lab.webp`, `tools/muro_lab_da_foto.py`) e finestre ritagliate dalla stessa foto, con le quote della fascia centrale (in alto 10,41–12,47 m, in basso cima a 8,93 m).
- Fianco sul vicolo: intonaco consumato CC0 (`intonaco_diff.webp`) tinto del rosa della foto, niente foto ripetute.
- Terrazze e tetti: lastre di pietra CC0 (`chianche_diff.webp`) grigio scuro antico con i licheni; copertine in pietra leccese su parapetti e fianco.
- Giro 98: le fasce ai lati della facciata sul patio sfumano come la facciata stessa (`'muro'`, copre il Laboratorio) e dal lato del Laboratorio le toglie lo spaccato del patio (`M.lato(G,'patio:facciata')`).

## Mappa nuova: retro, giardino, Istituti e tetti (giro 114)
**Retro, giardino, portale e quota del vicolo al portale: misure superate dal giro 165**, vedi `giardino.md`.
Misure prese dai due video dal drone di Francesco (non nel progetto), calcolando la posizione della camera di alcuni fotogrammi sugli spigoli già noti; quote e posizioni con circa 10-20 cm di incertezza, il portale di più (circa mezzo metro).
| Pezzo | Dove | Note |
|---|---|---|
| Retro | `z = 9,35`, da `x = -24,5` al vicolo | grigio, non rosa; due piani di finestre, porta al primo piano (`x = 6,17`, quota 5,75) e porta a ovest (`x = -17`, quota 4,5) con le loro scalette, pluviali; P5 a `x = -5,475`, quota 2,62 |
| Giardino | da `z = 9,35` a `16,4` | quota 2,62 davanti a P5, sale fino a 5 m al portale; in fondo muro a secco e terreno erboso più alto. Senza pini, sdraio, palco e gazebo: coprono la vista o sono temporanei |
| Portale ad arco | `x` da 10,2 a 10,95, `z` da 10,95 a 16,85 | alto 9,6 m, arco largo 2,2 m; dà sul vialetto |
| Vicolo | sale da `z = -7` | 0 m alla facciata, circa 1 m sotto la finestra del Laboratorio, 5 m al portale; poi piega verso est |
| Finestre sul vicolo | Laboratorio `z = -0,275`, Deposito `z = 5,17`, tre dei piani alti | misure in `FV` (`stanze/esterno.js`), usate per i vani e per gli infissi |
| Terreno attorno (giro 115) | dietro il muro a secco e oltre il muretto del vicolo | scende fino a terra: chiusura a occhio, non misurata |
| Ala bassa accanto alla chiesa | alta **5 m** (prima 8), larga 4,3 | sul suo tetto si apre una porta degli Istituti |
| Istituti Provinciali di Beneficenza | a L: fronte `x` da -17,6 a -31,5, profondo 6 m; ala lunga fino a `z = 9,35`, larga 7 m | arancio bruciato con l'intonaco caduto, scritta consumata, volte a cuscino sul tetto |
| Campanile (giro 115) | sul tetto degli Istituti, centro `x = -18,4`, `z = -14,6`; 1,05 × 1,80 m, gronda a 16 m, punta a 17,1 | arco passante est–ovest largo 0,62, da 13,3 a 15,6 m; pieno a nord e a sud; tetto a falde incurvate. Dalla foto del fronte, circa 30 cm di incertezza. Il corpo grigio accanto è tolto per ora (Francesco) |
| Corpo dietro la chiesa | `x` da -10,97 a -24,5 | blocco della scala più basso, poi corpo color crema; con l'edificio del Laboratorio fa un solo tetto |

Come si comporta: retro, giardino, portale, chiesa, Istituti e corpo dietro restano pieni anche da vicino e si aprono solo se coprono la stanza che si sta guardando (`es`, `davanti`: quarto argomento di `M.esterno`, vedi `esterno()` in `nuova/motore.js`).
Da verificare con Francesco: posizione esatta del portale, finestre del fianco ovest degli Istituti (messe a occhio).

Dal giro 204 il chiostro c'è (`chiostro.md`): ala degli Istituti e corpo dietro la chiesa, da quel lato, cominciano a 4 m da terra, sopra il porticato.

## Mappa nuova: fronte, vicolo e sagrato dalla foto sovrapposta (giro 116)

Metodo e margini di errore in `docs/PERCORSO.md`, giro 116. Dove una misura qui sotto è diversa dalle tabelle sopra, vale questa.

| Pezzo | Dove | Note |
|---|---|---|
| Chiesa | lesene da `x = -10,75` a `-18,3`, cornice 10,5 m, colmo 11,62 | fianchi di conci chiari: 10,2 m fino a `z = -12,75`, poi 9,22 fino a `-3,1`, con la finestrella incassata |
| Portale e finestra | centro `x = -14,4`; porta 1,40 × 2,72, arco fino a 4,66; finestra 1,32 × 2,02 da 5,74 | ghiera con dentelli, mensoline, nicchia con davanzale |
| Ala | da `x = -18,3` verso la strada per 5,95 m, ruotata di 4 gradi, alta 5,1 | lato sulla piazzetta liscio e arancione; muretto 2,24 → 2,72, poi pietra a vista a 1,86 |
| Istituti | da `x = -17,7` a `-34,75`, filo `z = -18,3`; gronda da 13,45 a 12,85 | balconcino a `x = -31,35`; scritta 13,9 × 1,46 m a quota 11,79 |
| Corpo basso | `x` da -33,65 a -39,55, `z` da -23,3 a -11, alto 5 m | pianta incerta fino a 1 m |
| Campanile | `x = -18,27`, `z = -14,6`; 1,02 × 1,78, gronda 15,9 | arco largo 62 cm da 13,3 a 15,52 |
| Vicolo | quota `VY`: 0 allo spigolo della facciata, 1,3 a `z = -12`, 2,4 a `-4`, 5 al portale; muretto `BM(z) = 0,281·z + 10,15` | oltre il Deposito `BM` si raccorda alla curva del portale |
| Sagrato | da `x = -9,65` a `-18,4`, profondo 10,7 m; cinque alzate da 15 cm | muretto di bordo 32 cm sopra il piano dalla rientranza in poi |
| Struttura in corten | base `x` da -8,25 a -9,65, `z` da -29,75 a -31,85, alta 32 cm sul sagrato; telaio fino a 3,25 m | funzioni `piazzetta()`, `logo()`, `striscione()`, `cantiere()` in `prova/stanze/esterno.js` |

Da verificare con Francesco: le righe piccole del cartello, la parte alta dello striscione e il codice QR vero, se lo vuole.

## Mappa nuova: dintorni (giro 117)

In `prova/stanze/dintorni.js`, posizioni a occhio dalle riprese dal drone (qualche metro di incertezza).

| Pezzo | Dove |
|---|---|
| Fico | spigolo dell'ala, `x` circa -20, `z` circa -27, ricade sul muretto |
| Pineta | dietro il muro a secco, `x` da -27 a 8, `z` da 21 a 32, pini di 8–12 m |
| Casa bianca e vicina | `x` da 12 a 41, `z` da 2 a 21, oltre il vicolo |
| Corpo a ovest | centro `x = -44`, `z = 17` |
| Tendone | `x` da -6 a 58, `z` da -64 a -117, alto 2,5 m |
| Strade | tre dal piazzale e dal portale (`STRADE`) |
| Grottaglie | tra 390 e 590 m, verso +z e -x |

Striscione: 1,28 × 2,93 m, da cima a fondo del telaio. Il lastricato del portone finisce a `x = -8,9`, dove comincia quello della chiesa (tutti e due a 1,5 cm).

## Mappa nuova: notte e fessure (giro 118)
- **Verso dei fari (giro 119, schizzo di Francesco):** muretto alle spalle, a 90 gradi dalla facciata, verso il vicolo; a terra un mezzo cerchio centrato sul palo.
- **Fari sul palo:** `LUME` e `lente` in `prova/stanze/esterno.js`, un faretto senza ombre; accesi con `sera(h)`, dalle 18 alle 7.
- **Finestre accese:** attributo `lume` per la casa bianca, sorteggio per cella (`sorte`) per il paese, in `prova/stanze/dintorni.js`.
- **Fascia tra i muri del patio e il solaio della terrazza** (da 6,55 a 7,3 m, sopra l'arco e sopra il muro giallo): in `stanze/esterno.js`, solo con `M.realistica`.

## Giro 121
- Gronda degli Istituti in piano a 13,15 m (prima da 13,45 a 12,85); fascia della scritta a quota 11,775.
- `solai`: volume invisibile sopra Laboratorio e Deposito, ferma il sole delle finestre alte.
- Fari sul palo: `distanza` 13,6 m, la luce non arriva alla parete della chiesa.

## Giro 120
- Sotto l'edificio il terreno è un battuto di malta (`dentro` in `prova/stanze/dintorni.js`); soglia in pietra al portone.
- Finestre di Laboratorio e Deposito sul vicolo accese dalle 18 alle 7 (`acceso` in `prova/stanze/esterno.js`).

## Giro 123
- Tetti: con la distanza il disegno della pietra si smorza (`via` in `terrazza()`).

## Giro 131
- **Cinque lampade a terra** lungo la facciata: x −1,05, −6,25, −9,5, −12,75 e −17,35 (quest'ultima solo nella mappa nuova), in `stanze/esterno.js`. La luce sul muro è in `radente()` (`prova/stanze/esterno.js`), un conto nei materiali: nessuna luce in più.
- **Faro sul palo:** 0xfff0d8, angolo 1,45, `distanza` 15 m, bordo sfumato. Ala e muretto accanto si accendono da `radente()`.
- **Faro attenuato e tagliato (giro 138, disegno di Francesco):** mezza luna di circa 7 m davanti al muretto (`FARO()`, raggio `RF`), intensità 0,24 invece di 0,8; niente luce sul prato dietro. Sostituisce le distanze scritte sopra come limite della luce.

- **Giro 170:** casa bianca come corpo solo (`dintorni.js`); strada, scarpate e muretto restano visti dall'alto (`aTerra`).

## Giro 192: facciata vera, non più una foto piatta (`prova/stanze/facciata.js`)
- **Oggetti veri**, con spigoli consumati e ombra propria: arco di pietra (nove conci, imposte, chiave; lo stipite destro è più eroso), ante, pluviale con l'imbuto, marcapiano, copertina, cavo, targhe, sirena, cassetta. Il muro resta la foto, con il rilievo e una grana da vicino.
- **Portone dalle foto di Francesco del 27/12/2026:** due ante sopra la traversa, quattro sotto, zoccolo separato, borchie, campanello. La porticina è la terza anta, **aperta**, come la finestrella in alto a destra; dall'altra parte c'è lo sportello chiuso, solo disegnato. Quella vera a destra è 5 cm più verso lo stipite: il vano della mappa non è stato spostato, perché coincide con quello dei forni.
- **Misure:** vano 2,34 × 3,89 m (`a` da 1,78 a 4,12), cornice larga 30 cm che sporge 3,6 cm, imposte da 2,605 a 2,80 m, traversa a 2,01 m. `a` = metri dallo spigolo sul vicolo.
- **Non aggiunto:** il pezzo di marmo appoggiato a destra del portone nelle foto.

## Giro 195: chiesa, muro e dettagli dalle nuove foto
- **Muro:** dalla foto frontale nitida (conci, fughe e buchi veri); attorno alla finestra i toni vecchi con il disegno di una foto di scorcio raddrizzata. La stessa pietra, in una tessera composta di 5,81 × 3,93 m, veste chiesa, muretto e gli altri muri rosa (`TA` e `MEDIA_A` in `esterno.js`: se si rifà la tessera, lo strumento stampa i valori nuovi).
- **Portale della chiesa** (`portale()` in `facciata.js`): ghiera, mensole, nicchia incassata con la ceramica rossa, porta a riquadri con le borchie, soglia di marmo, targa. Misure del giro 116; asse `x = -14,4`.
- **Dettagli aggiunti:** faro e matassa di cavo sullo spigolo, pluviale marrone con gli adesivi (senza marchi), sirena rossa, tre tastierini, cartello rosso, vaso con la palma (`x = -5,62`), paracarro sulla punta del gradone, capitelli delle lesene a gradini. **Tolta** la targa bianca e azzurra: nelle foto nuove non c'è.
- **Lastricato** unico davanti a facciata e chiesa: lastre di circa 1 m × 47 cm, grigio beige puntinato, stuccate chiare, con il tombino.
- **Non aggiunti:** lastre di marmo appoggiate, cavi sulla chiesa, scooter. Il gatto sulla soglia è stato tolto dalla foto.

## Giro 196: muro sul vicolo
- `fianco()` in `esterno.js` usa la pietra della facciata. Lo spigolo con la facciata è un pezzo a parte (`spigolo` in `facciata.js`), costruito sull'inclinazione del muro: se cambia `LO` in `stanze/esterno.js`, va rifatto anche quello.

## Giro 198: ala e Istituti
- `arancio` (Istituti), `vetroCielo()` (finestre viste da fuori) in `prova/stanze/esterno.js`.
- Da chiedere a Francesco: una foto degli Istituti. (L'ala è rifatta al giro 200.)

## Giro 200: ala dalle foto del 29/12/2026
- **Fronte** (`ala()` in `facciata.js`, immagini di `tools/ala_da_foto.py`): 6,16 × 5,1 m. Porta ad arco 1,10 × 2,65 m con l'asse a 1,70 m dalla chiesa, cornice liscia color crema larga 24 cm con le imposte a 2,345 m, anta marrone a due riquadri, soglia di pietra. Lapide 1,32 × 0,915 m a 2,14 m da terra, cartello del finanziamento a destra della porta, sirena in alto a sinistra, scrostature vicino allo spigolo.
- **La lapide:** «Alla memoria del re filantropo Umberto I° la Deputazione provinciale ed il Consiglio amministrativo intitolando da lui questo pio istituto consacrano … giugno MCMI» (il giorno non si legge).
- **In `esterno.js`:** cornicione modanato alto 33 cm che gira lo spigolo, cavo fino al palo dei fari, telecamera sulla lesena, muro basso con il cappello nero di licheni e il dado, fico (`fico()`; spoglio fino al giro 201, dal 202 con le foglie), lampione sul palo.
- **Nella realtà la piazzetta scende** di circa 30 cm dalla chiesa alla strada; nella mappa è in piano, e la foto è stirata sotto 1,5 m per arrivare a terra.
- **Non aggiunti:** palo di legno e cabina con i graffiti sulla strada, tombini davanti alla porticina, foglie.
