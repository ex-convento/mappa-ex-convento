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
| Muro lungo il vicolo | filo interno del Laboratorio `x = 5,08 + 0,3295·(z + 0,275)`; faccia esterna dallo spigolo della facciata (`x = 0,5`, 2,25 m a sinistra dello stipite, come nelle foto: i muri antichi sono spessi) fino al Laboratorio, poi parallela al suo muro | tutto dello stesso rosa: 8,2 m accanto ai forni, 7,5 m (parapetto della terrazza) accanto al patio, 15 m accanto al Laboratorio, e prosegue dietro la stanza accanto al Laboratorio (da disegnare) fino a `z = 10`, dove sfuma |
| Terrazza sopra i forni | quota 7,3 m, `z` da -19,13 a -11,95 | lastre grigie, rialzi tutto intorno (facciata, vicolo, parapetto in tufo verso il patio, parapetto verso destra), tre comignoli |
| Terrazza dietro la scala del patio | quota 6,6 m, tra `x = -0,85` e il vicolo, `z` da -11,95 a -3,73 | parapetto sul patio e verso la terrazza dei forni |
| Edificio del Laboratorio (terra e due piani) | facciata sul patio a `z = -3,73`, fino a 15 m | la facciata sul patio è in `stanze/patio.js` (finestre in colonna sopra P3: una piccola tra la porta e il primo piano, una per piano); qui il resto della facciata, fino alla lesena: quattro colonne di finestre su due piani (vedi PERCORSO §14), il fianco verso la chiesa e il tetto con il parapetto |
| Vicolo | largo 3 m fuori dal muro, da `z = -19,45` a `z = 10` | asfalto scuro con rattoppi e crepe; dall'altra parte un muretto intonacato continuo (95 cm) con la copertina; sfumano in fondo |
| Asfalto davanti | fino al bordo del sagrato, dove scende il vicolo | asfalto, sfuma verso destra e verso il fondo |
| Sagrato | davanti alla facciata: profilo dalle foto dal drone. Nell'angolo il gradone triangolare (pietra chiara, 20 cm, dallo spigolo `x = -0,3` allo stipite `x = -1,72`, punta 1,7 m in fuori). Dalla punta il bordo (cordolo) va in diagonale e curva fino a **6,2 m davanti al portone**, corre parallelo alla facciata fino a `x = -6,5`, poi un blocco di pietra basso (45 cm) in diagonale verso la chiesa; il punto `E` in `esterno.js` è questo profilo. Verso destra sfuma | lastre chiare in file parallele alla facciata, giunti sfalsati, grana; una fascia di traverso, la griglia davanti al portone; **quattro luci a terra** lungo la facciata, dal gradone fino alla lesena |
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
