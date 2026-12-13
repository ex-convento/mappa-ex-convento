# Ambiente: Esterno del convento

Facciata, terrazza, vicolo e piazzetta attorno alla zona forni e al patio. **Non interattivo** (solo da vedere, per orientarsi). Tutto **disegnato a mano** in `stanze/esterno.js`: non c'è uno scan.

- Riferimenti: foto della facciata e viste dal drone di Francesco (non nel repository; servono solo a capire forme e colori).
- Testi: `contenuti/esterno.json` (nome, descrizione, numeri, caratteristiche).

## Coordinate

Quelle del mondo (del Laboratorio): metri, `y` verso l'alto, a terra `y = 0`. Guardando il portone dalla piazzetta si guarda verso `+z`: a sinistra (`+x`) il vicolo, a destra (`-x`) la chiesa.

| Pezzo | Dove | Note |
|---|---|---|
| Facciata | `z` da -19,13 a -19,45, `x` da -9,2 (sfumata) a -0,8 | intonaco rosa, alta 8,2 m con il parapetto; marcapiano a 7,2 m |
| Portone | centro `x = -3,22`, 2,4 m, arco fino a 3,95 m | cornice in pietra chiara; porticina aperta a destra (da fuori), come dentro |
| Finestra con inferriata | `x = -6,7`, da 1,45 a 2,7 m | della stanza accanto ai forni |
| Muro lungo il vicolo | filo interno `x = 5,08 + 0,3295·(z + 0,275)` | prosegue il muro obliquo del Laboratorio; 8,2 m accanto ai forni, 6,9 m accanto al patio |
| Terrazza sopra i forni | quota 7,3 m, `z` da -19,13 a -11,95 | lastre scure, parapetto in tufo verso il patio, tre comignoli |
| Piano alto arretrato | `x` da -5,5 a -0,4, `z` da -16,6 a -12,2, fino a 11 m | quattro finestre con persiane verso la piazzetta |
| Tetto dietro la scala del patio | quota 6,6 m, tra `x = -0,85` e il vicolo, `z` da -11,95 a -3,72 | |
| Vicolo | largo 3,5 m fuori dal muro, da `z = -19,45` al Laboratorio | asfalto, parapetto bianco sul lato opposto |
| Piazzetta | davanti alla facciata, fino a `z = -30` | lastre di pietra chiara, bordi sfumati |
| Casa accanto, chiesa | `x` < -5,6 / da -17 a -9,2 | solo accennate, sfumate |

Le altezze sono **stimate** dalle foto (il portone, 3,5 m, fa da metro).

## Come si comporta

- Ogni pezzo dichiara quali stanze copre (`M.esterno(oggetto, ['zona-forni'])`): si dissolve quando una di quelle è attiva o la camera è a meno di 11 m dal suo centro. Terrazze, tetti, piano alto e comignoli spariscono anche nella vista "Dall'alto".
- Piazzetta e vicolo restano sempre (sono a terra).
- Spostando la vista sulla piazzetta o sul vicolo, "Esterno" diventa l'ambiente attivo.

## Da verificare con Francesco

- Altezze di facciata, terrazza e piano alto; posizione esatta del piano alto e dei comignoli.
- Cosa c'è sopra il patio dal lato del Laboratorio (l'edificio rosa a più piani non è disegnato: coprirebbe il Laboratorio).
