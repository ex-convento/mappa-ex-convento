# Stanza: Zona forni

Ingresso del convento (portone in legno verso l'esterno) e zona dei forni. **Interattiva** (zone e schede, come il Laboratorio). Scheda **in preparazione**: mancano le annotazioni di Francesco su `docs/insieme/zona-forni-da-annotare.png`.

- Scan Planimetria: `raw/forni-planimetria.glb` (Polycam, 13/12/2026) → `forni.json`. Lo scan è partito da solo, non dal Laboratorio: l'allineamento è ricavato dall'arco in comune con il patio.
- Video: un giro della stanza (IMG_3683, non nel repository).
- Sala di circa **7 × 4,2 m**, volta a botte in tufo (chiave circa 4,7 m), pareti intonacate, pavimento in lastre di pietra.

## Coordinate (quelle dello scan)

Metri, `y` verso l'alto, pavimento a `y = 0`. `x` da -3,5 a 3,5 (lungo la volta), `z` da -2,1 a 2,1.

| Apertura | Dove | Misure | Note |
|---|---|---|---|
| Arco verso il patio | parete `x = -3,5`, `z` da -1,05 a 1,15 | circa 2,2 × 3,5 m | muro spesso **20 cm** (Francesco) |
| Portone in legno | parete `x = 3,5`, al centro | circa 2,4 × 3,5 m (dal video), con porticina nell'anta | **ingresso del convento**; lo scan non l'ha tagliato |
| Porta bianca a doghe | parete `z = 2,1`, `x` da -3,35 a -2,66 | 0,69 × 2,34 m | da confermare; cartello "mantenere l'area pulita" |

## Oggetti riconosciuti dallo scan (lettere della pianta da annotare)

| Lettera | Pezzo dello scan | Ingombro (m) | Ipotesi dal video |
|---|---|---|---|
| A | table_dining_rect_1 | 0,88 × 0,86, h 0,84 | tavolo, piano grigio e gambe arancioni |
| B | storage_shelf_1 | 3,48 × 0,45, h 1,87 | scaffali lunghi dei pezzi |
| C | chair_stool_four_no_no_0 | 0,39 × 0,4 | sgabello bianco |
| D | table_other_rect_3 | 1,98 × 0,85 | tavolo dei pezzi rosa |
| E | storage_shelf_0 | 1,98 × 0,52, h 1,83 | scaffale dei secchi di smalti |
| F | table_dining_rect_0 | 0,9 × 0,93 | tavolo, piano grigio e gambe arancioni |
| G | table_other_rect_2 | 1,09 × 0,93 | cabina di smaltatura blu (con compressore giallo) |
| H | table_other_rect_1 | 0,6 × 0,64 | tavolino accanto alla cabina |
| I | table_other_rect_0 | 0,82 × 1,01, h 0,7 | forno o supporto di un forno? |
| J | refrigerator_0 | 0,93 × 0,87, h 1,55 | forno sul suo supporto? |

Forni visti nel video, tutti **a carica frontale** su supporti in metallo con i materiali da infornata sotto: **rosso** (centralina a lato), **bianco Protec**, **blu Colorobbia**. Posizioni, marca e modello da confermare.
Altro dal video: quadro prese industriali, compressore giallo, cassoni dell'argilla coperti con teli neri, cartello dell'estintore, lampade a parete.

## Posizione nella mappa unica

Rispetto al Laboratorio (vedi `docs/PERCORSO.md` §13): **rotazione di 90°** attorno all'asse verticale (`rotation.y = π/2` in three.js) e spostamento:
punto della zona forni `(x, z)` → Laboratorio `(z - 3,22 ; -x - 15,55)`.
Ricavato facendo coincidere il centro dell'arco della zona forni con quello dell'arco del patio, con 20 cm di muro.

## Da completare (a cura di Francesco)

- annotare `docs/insieme/zona-forni-da-annotare.png` (lettere, forni, cosa manca, oggetti cliccabili numerati);
- marca e modello dei forni rosso e blu (e modello del Protec);
- testi in `contenuti/zona-forni.json` (da creare).
