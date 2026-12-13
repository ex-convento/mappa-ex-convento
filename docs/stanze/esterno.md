# Ambiente: Esterno del convento

Facciata, terrazza, vicolo e piazzetta attorno alla zona forni e al patio. **Non interattivo** (solo da vedere, per orientarsi). Tutto **disegnato a mano** in `stanze/esterno.js`: non c'è uno scan.

- Riferimenti: foto della facciata e viste dal drone di Francesco (non nel repository; servono solo a capire forme e colori).
- Testi: `contenuti/esterno.json` (nome, descrizione, numeri, caratteristiche).

## Coordinate

Quelle del mondo (del Laboratorio): metri, `y` verso l'alto, a terra `y = 0`. Guardando il portone dalla piazzetta si guarda verso `+z`: a sinistra (`+x`) il vicolo, a destra (`-x`) la chiesa.

| Pezzo | Dove | Note |
|---|---|---|
| Facciata | `z` da -19,13 a -19,45, `x` da -11,8 (finisce con la lesena in pietra chiara, larga 66 cm; dopo c'è la chiesa, non disegnata) a -0,8 | pietra leccese intonacata di rosa (`TX.rosa`), alta 8,2 m con il parapetto; marcapiano a 7,2 m che gira anche sul fianco del vicolo |
| Portone | centro `x = -3,22`, 2,4 m, arco fino a 3,95 m | stipiti e arco in pietra chiara con imposte e chiave; ante a doghe verticali strette a coste, legno rossiccio spento con la vernice consumata (texture disegnata ad alta risoluzione: il portone è anche nel logo), traversa a 2 m con i chiodi, piastrina bianca accanto alla porticina, porticina aperta fino alla traversa, finestrella quadrata in alto a destra (un buco, anche da dentro) |
| Finestra con inferriata, pluviale, citofono, vaso | finestra `x = -8,9` (da 2,1 a 3,55 m); pluviale `x = -6,2`; citofono `x = -5,15` a 1,7 m con il cartello rosso sotto; vaso `x = -5,6` | posizioni misurate sulle foto dal drone (il portone fa da metro); nel vaso una palma bassa a fronde aperte |
| Muro lungo il vicolo | filo interno `x = 5,08 + 0,3295·(z + 0,275)` | tutto dello stesso rosa: 8,2 m accanto ai forni, 7,5 m (parapetto della terrazza) accanto al patio, 12 m accanto al Laboratorio, e prosegue dietro la stanza accanto al Laboratorio (da disegnare) fino a `z = 10`, dove sfuma |
| Terrazza sopra i forni | quota 7,3 m, `z` da -19,13 a -11,95 | lastre grigie, rialzi tutto intorno (facciata, vicolo, parapetto in tufo verso il patio, parapetto verso destra), tre comignoli |
| Terrazza dietro la scala del patio | quota 6,6 m, tra `x = -0,85` e il vicolo, `z` da -11,95 a -3,73 | parapetto sul patio e verso la terrazza dei forni |
| Edificio del Laboratorio (terra e due piani) | facciata sul patio a `z = -3,73`, fino a 12 m | la facciata sul patio è in `stanze/patio.js` (finestre in colonna sopra P3: una piccola tra la porta e il primo piano, una per piano); qui il tratto sopra la terrazza (porta finestra sulla terrazza, una finestra in alto), il tratto verso destra che sfuma e il tetto con il parapetto |
| Vicolo | largo 3 m fuori dal muro, da `z = -19,45` a `z = 10` | asfalto scuro con rattoppi e crepe; dall'altra parte un muretto intonacato continuo (95 cm) con la copertina; sfumano in fondo |
| Strada davanti | davanti al sagrato, dove scende il vicolo | asfalto, sfuma verso destra e verso il fondo |
| Sagrato | davanti alla facciata, profondo 4,2 m, da `x = -16` (sfumato) al cordolo triangolare all'angolo col vicolo | lastre chiare rettangolari in file parallele alla facciata, giunti sfalsati, grana; una fascia di traverso, tre tombini tondi, la griglia davanti al portone, cordolo in pietra verso la strada |
| Tetti a destra dei forni | `x` da -11,8 (lesena) a -5,6 | |

Le altezze sono **stimate** dalle foto (il portone, 3,5 m, fa da metro).

## Come si comporta

- Il muro del vicolo accanto al Laboratorio (`M.esterno(oggetto, ['laboratorio'], 'muro')`) resta anche con il Laboratorio attivo e sparisce solo quando sta tra la camera e la stanza, come i muri dello scan.
- Ogni pezzo dichiara quali stanze copre (`M.esterno(oggetto, ['zona-forni'])`): si dissolve quando una di quelle è attiva o la camera è a meno di 11 m dal suo centro. Terrazze, tetti, piano alto e comignoli spariscono anche nella vista "Dall'alto".
- Piazzetta e vicolo restano sempre (sono a terra).
- Spostando la vista sulla piazzetta o sul vicolo, "Esterno" diventa l'ambiente attivo.

## Da verificare con Francesco

- Altezze di facciata, terrazza e piano alto; posizione esatta del piano alto e dei comignoli.
- Le finestre del tratto sopra la terrazza (porta finestra e finestra in alto) sono messe a occhio.
