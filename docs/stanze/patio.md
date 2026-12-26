# Ambiente: Patio

Cortile scoperto tra la zona forni e il Laboratorio. **Non interattivo** (solo da vedere, per orientarsi), salvo decisioni diverse.

- Scan Planimetria: `raw/patio-planimetria.glb` (Polycam, 13/12/2026) → `patio.json`. Poco accurato su finestre e scale, ma le misure del cortile tornano.
- Scan Spazio: `raw/patio-spazio.glb` (mesh fotografica, 11 MB). **Non va nella mappa** (lo stile è illustrato): serve solo a leggere ciò che la Planimetria non ha registrato (porte, profondità delle aperture, scala).
- Video: un giro del cortile (IMG_3684, non nel repository).

## Coordinate (quelle dello scan Planimetria)

Metri, `y` verso l'alto, pavimento del cortile a `y = 0`.
- Cortile: `x` da -2,38 a 2,47, `z` da -4,66 (lato dell'arco) a 3,44 (lato del Laboratorio). Circa **4,85 × 8,1 m**, muri alti circa 6,6 m.
- Facciate: muri in tufo a vista e intonaco giallo; la facciata dell'edificio "rosa" (intonaco rosso-rosato, finestre su più piani) sopra il lato del Laboratorio.

## Aperture

| Apertura | Dove | Misure | Fonte |
|---|---|---|---|
| Arco verso la zona forni | lato sud, `z = -4,66`, `x` da -0,95 a 1,46 | 2,41 × 3,53 m, arco a tutto sesto | Planimetria |
| Porta verso il Laboratorio (P3) | lato nord, `z = 3,44`, `x` da -0,43 a 0,73 | 1,16 × circa 2,2 m; passaggio profondo 1,25 m con un gradino di 24 cm | Planimetria |
| Porta dei bagni | lato `x = -2,38`, `z` da 1,03 a 2,13 | circa 1,1 m di larghezza, altezza da verificare | scan Spazio |
| Finestra sopra la porta dei bagni | lato `x = -2,38`, `z` da 1,16 a 2,15 | da 3,17 a 4,51 m | Planimetria |
| Porta in fondo alla scala | lato `x = 2,47`, `z` circa da 2,6 a 3,4, sul pianerottolo a circa **+3 m** | circa 0,8 × 2 m | scan Spazio |
| Finestre del lato della scala | lato `x = 2,47`: `z` 1,09–1,89 (y 3,06–4,27) e `z` -2,61…-1,92 (y 3,04–4,24) | | Planimetria |

## Elementi

- **Scala** lungo il lato `x = 2,47`: striscia larga circa 1,1 m (`x` 1,39–2,47), da `z = -0,96` a `z = 3,44`, con muretto (parapetto) in tufo che sale; arriva al pianerottolo della porta a +3 m.
- **Sedie rosse**: panca di 4 sedute in plastica rossa su telaio nero, davanti al muretto della scala (`x` circa 0,8–1,3, `z` da -0,6 a 1,6).
- Dal video: cactus grande in vaso accanto alla porta del Laboratorio, bancali con vasi e un elemento in corten a forma di V vicino all'arco, secchi neri, scala a pioli appoggiata alla facciata rosa, griglia di scolo al centro, cuori in ferro sul muro.

## Posizione nella mappa unica

Rispetto al Laboratorio (sistema di riferimento comune, vedi `docs/PERCORSO.md` §13): **nessuna rotazione**, spostamento `x - 3,42`, `z - 7,19`.
In pratica: punto del patio `(x, z)` → Laboratorio `(x - 3,42 ; z - 7,19)`. I 24 cm dello scan nel passaggio verso il Laboratorio non sono un gradino ma una leggera pendenza (Francesco): nella mappa tutti i pavimenti sono alla stessa quota.

## Come è disegnato (13/12/2026)

- Solo da vedere: nessuna zona; porte Bagno e Scala (in cima, a +3 m).
- Muro dell'arco ridisegnato (20 cm, arco 2,41 × 3,53 m); parapetto della scala ridisegnato inclinato; muro in fondo al passaggio tolto (coincide con quello del Laboratorio); passaggio abbassato a quota 0.
- Scala di 17 gradini in tufo; muri in tufo, facciata rosa verso il Laboratorio; muri all'altezza reale (6,6 m).
- Correzioni di Francesco (13/12/2026, dai video):
  - **facciata rosa** ridisegnata come un unico muro (nello scan era spezzata in due spessori e due altezze);
  - **muro del bagno** in intonaco giallo: porta a vetri con telaio in legno e una sola traversa orizzontale, finestra sopra, tre formelle in terracotta accanto;
  - **due finte finestre a bassorilievo** sullo stesso muro, verso l'arco, con le macchie di umidità in alto; sono in alto, alla stessa quota della finestra sopra il bagno (Francesco, controllato sui video), tra la porta del bagno e la rete;
  - **pallet**: due bancali sovrapposti contro il muro del bagno, con tazze e ciotole sopra; accanto la V in corten, la rete metallica, i bidoni neri verso l'angolo e i cuori di ferro;
  - **sedie rosse**: panca di 4 sedute a guscio su una trave nera, allineate davanti al parapetto;
  - **scala a pioli in legno** nell'angolo tra la facciata rosa e il muro del bagno, con le piante ai piedi;
  - cactus alto tra il parapetto e la porta del Laboratorio.
- Codice riordinato (stesso aspetto): gruppi con `gruppo()`, coppie destra/sinistra e oggetti ripetuti scritti una volta, un materiale solo per gli oggetti uguali.

Schizzo di riferimento: `docs/insieme/schizzo-francesco.jpg`; pianta ricostruita: `docs/insieme/pianta-insieme.png`.

## Facciata sul Laboratorio

La facciata rosa verso il Laboratorio è quella dell'edificio del Laboratorio (terra e due piani): alta 15 m, con le finestre in colonna sopra P3 (una piccola tra la porta e il primo piano, poi una per piano, circa 1 × 2,1 m, in fila con quelle del resto dell'edificio); sfuma con lo zoom come l'esterno, ma resta piena con la camera dentro il patio, stessa pietra intonacata di rosa dell'esterno (`TX.rosa`). Le sue parti a destra e a sinistra e il tetto sono in `stanze/esterno.js`.

## Facciata e arco come l'esterno (giro 98)

Nella mappa nuova la facciata rosa (lato `facciata`) e il muro dell'arco (lato `arco`) sono registrati anche come muri dell'esterno (`M.esterno(o,['laboratorio'|'zona-forni'],'muro')`, in fondo a `costruisci` in `prova/stanze/patio.js`): con la camera dal lato del patio sfumano con lo zoom e lasciano vedere Laboratorio e zona forni. Le fasce laterali della facciata (in `prova/stanze/esterno.js`) seguono la stessa regola e lo spaccato del patio (`patio:facciata`).
- Giro 99: con la camera dentro il patio (sotto i 6,5 m) facciata e arco restano pieni; sfumano solo da sopra o da fuori.

## Confini con le altre stanze (giro 109)

I lati `arco` e `facciata` sono muri di confine (`confine:true`): restano finché si guarda il patio e si dissolvono passando alla zona forni o al Laboratorio. Sostituisce la dissolvenza con lo zoom dei giri 98 e 99. Lo stesso vale per il lato `arco` della zona forni.

## Giro 120
- Si toccano le due porte e le finestre sopra il bagno e lungo la scala (testi in `contenuti/patio.json`).

## Giro 125
- La facciata alta fa da schermo per il disegno (`schermi` in `stanze/patio.js`): una finestra nuova va aggiunta ai suoi `fori`.

- **Giro 170:** soffitto del passaggio verso P3 (sotto a 2,45 m) e intonaco sopra la porta (`prova/stanze/patio.js`).

- **Giro 174:** fianco della scala in tufo, senza muffa.
