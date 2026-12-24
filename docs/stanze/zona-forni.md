# Stanza: Zona forni

Ingresso del convento (portone in legno verso l'esterno) e zona dei forni. **Interattiva** (zone e schede, come il Laboratorio). Scheda in preparazione: oggetti annotati da Francesco, zone da confermare, modello nella mappa da costruire.

- Scan Planimetria: `raw/forni-planimetria.glb` (Polycam, 13/12/2026) → `forni.json`. Lo scan è partito da solo, non dal Laboratorio: l'allineamento è ricavato dall'arco in comune con il patio.
- Video: un giro della stanza (IMG_3683, non nel repository).
- Sala di circa **7 × 4,2 m**, volta a botte appena acuta in tufo (imposta a circa 3,0 m, chiave a circa 5,2 m: stime dalle foto, giro 56; lo scan dava 4,7), pareti intonacate, pavimento in lastre di pietra.

## Coordinate (quelle dello scan)

Metri, `y` verso l'alto, pavimento a `y = 0`. `x` da -3,5 a 3,5 (lungo la volta), `z` da -2,1 a 2,1.

| Apertura | Dove | Misure | Note |
|---|---|---|---|
| Arco verso il patio | parete `x = -3,5`, centro a `z = 0,02` | 2,40 × 3,58 m (come dal patio; lo scan dava 2,2 × 3,5) | muro spesso **20 cm** (Francesco) |
| Portone in legno | parete `x = 3,5`, al centro | circa 2,4 × 3,5 m (dal video), con porticina nell'anta | **ingresso del convento**; lo scan non l'ha tagliato |
| Porta bianca a doghe | parete `z = 2,1`, `x` da -3,35 a -2,66 | 0,69 × 2,34 m | da confermare; cartello "mantenere l'area pulita" |

## Oggetti (annotazioni di Francesco, 13/12/2026)

Lettere della pianta `docs/insieme/zona-forni-da-annotare.png`. Lungo la parete `z = -2,1`, dal portone verso l'arco: forno rosso, forno bianco, forno blu, cabina a spruzzo.

| Lettera | Pezzo dello scan | Ingombro (m) | Cos'è |
|---|---|---|---|
| I | table_other_rect_0 | 0,82 × 1,01, h 0,7 (solo il supporto) | **Forno rosso** (si chiama così anche nel gestionale delle cotture). Carica frontale, centralina a lato, su supporto in metallo bianco; sotto, i **ripiani** (piastre) del forno |
| J | refrigerator_0 | 0,93 × 0,87, h 1,55 | **Forno bianco**, marca **Protec**. Su supporto nero; sotto, i **rialzini**: colonnine, tasselli per le piastrelle, supporti per i piatti e altri distanziali |
| — | non nello scan | circa x 0 … 0,9 (accanto a J), dal video | **Forno blu**, marca **Colorobbia**. Centralina nera a lato, su supporto nero; sotto, ripiani e rialzini di vario tipo |
| G | table_other_rect_2 | 1,09 × 0,93 | **Cabina a spruzzo** blu **Magnolfi Bigalli**, con motore ed espulsore (turbina blu) sopra. Accanto/sotto, il **compressore giallo PowerX** con la pistola attaccata |
| H | table_other_rect_1 | 0,6 × 0,64 | **Tavolino** con la spugna per smaltare |
| E | storage_shelf_0 | 1,98 × 0,52, h 1,83 | **Scaffalature degli stampi, degli smalti e delle cristalline** di vari colori; sotto e davanti, altri **secchi di smalti** (non nello scan) |
| D | table_other_rect_3 | 1,98 × 0,85 | **Due tavoli** di appoggio per gli oggetti da infornare o da far seccare |
| C | chair_stool_four_no_no_0 | 0,39 × 0,4 | sgabello bianco |
| B | storage_shelf_1 | 3,48 × 0,45, h 1,87 | **Scaffalature degli oggetti da cuocere o già cotti**: pezzi non più in lavorazione (secchi o smaltati), da infornare, o già usciti dal forno |
| A, F | table_dining_rect_1, table_dining_rect_0 | circa 0,9 × 0,9 | **Tavoli di lavorazione** per preparare le infornate (piano grigio, gambe arancioni) |
| — | non nello scan | angolo accanto a B, verso il portone | scatole di cartone e materiale da smaltire nei secchi (cambia spesso: solo accennato, non cliccabile) |

Altro dal video: quadro delle prese industriali tra il forno blu e la cabina, cartello dell'estintore, lampade a parete, cassoni dell'argilla coperti con teli neri.

## Zone (realizzate nella mappa, da confermare)

| N. | Zona | Lettere |
|---|---|---|
| 1 | Forno rosso | I |
| 2 | Forno bianco | J |
| 3 | Forno blu | — |
| 4 | Cabina a spruzzo e compressore | G |
| 5 | Tavolino della smaltatura | H |
| 6 | Smalti e stampi | E |
| 7 | Tavoli di appoggio | D |
| 8 | Pezzi da cuocere e cotti | B |
| 9 | Preparazione dell'infornata | A, F |

I tre forni saranno gli elementi da collegare al gestionale delle cotture (§10 di `docs/PERCORSO.md`): i nomi "forno rosso", "forno bianco", "forno blu" sono quelli del gestionale.

## Posizione nella mappa unica

Rispetto al Laboratorio (vedi `docs/PERCORSO.md` §13): **rotazione di 90°** attorno all'asse verticale (`rotation.y = π/2` in three.js) e spostamento:
punto della zona forni `(x, z)` → Laboratorio `(z - 3,22 ; -x - 15,55)`.
Ricavato facendo coincidere il centro dell'arco della zona forni con quello dell'arco del patio, con 20 cm di muro.

## Da completare (a cura di Francesco)

- confermare le zone numerate;
- marca e modello del forno rosso, modelli esatti di Protec e Colorobbia (per le misure);
- dove porta la porta bianca a doghe accanto all'arco;
- rileggere i testi in `contenuti/zona-forni.json` (scritti dalle sue descrizioni).

## Come è disegnata (13/12/2026)

- Muri dello scan sostituiti (altezze incoerenti): pareti lunghe fino all'imposta (3,3 m), testate con il profilo della volta, arco a tutto sesto 2,2 × 3,5 m verso il patio; volta a botte in intonaco chiaro con chiave a 4,7 m.
- Forni, cabina, tavolino, scaffali, tavoli D e sgabello disegnati a mano; tavoli A e F presi dallo scan (piano grigio, gambe arancioni). Il forno blu non è nello scan: messo accanto al bianco.
- Pavimento in lastre di pietra alla stessa quota del patio e del Laboratorio.
- Correzioni di Francesco (13/12/2026, dai video):
  - **portone**: si dissolve come i muri quando lo si guarda da fuori; la porticina nell'anta sinistra (vista da dentro) è aperta verso l'interno, con la luce dell'esterno;
  - **compressore giallo** tra la cabina a spruzzo e il forno blu;
  - **tavolino della smaltatura** spostato verso l'arco: prima si incrociava con la cabina;
  - **scaffali dei pezzi (zona 8)**: quattro scaffali separati, 5 ripiani ciascuno, con i pezzi più grandi in cima;
  - **scaffali degli smalti (zona 6)**: due scaffali separati, 5 ripiani più il piano in cima, pieni di secchi.
- Codice riordinato (stesso aspetto): i tavoli usano `tavolo()` del motore, l'angolo dello smaltimento usa `selezionabile()`. La porta bianca a doghe accanto all'arco si dissolve con il suo muro, come il portone.

## Muri e volta dalle foto (giro 56, 18/12/2026)

Nella mappa nuova muri e volta sono le foto di Francesco (`prova/stanze/forni.js`, texture `prova/texture/forni_*.webp` fatte con `tools/forni_da_foto.py`); tutto il resto (pavimento, forni, scaffali, zone) è ancora disegnato.
- Muri lunghi intonacati fino all'imposta (3,0 m), testate con la lunetta fino alla volta, volta in conci di tufo dalla foto della volta più le fasce basse prese dalle foto dei muri lunghi.
- Il portone (chiuso) e la porta bianca a doghe sono nella foto, piatti: niente porticina aperta. Nella foto la porta bianca sembra larga circa 0,85 m e alta 2,2 m, lo scan dice 0,69 × 2,34.
- **Da misurare con il metro**: altezza dell'imposta e della chiave della volta, larghezza del vano del portone (dalla foto circa 2,8 m con le ante di circa 2,5 m), misure della porta bianca.

- Pavimento: lo stesso del patio, un unico pavimento con le stesse lastre allineate al mondo (`M.lastreMondo`, giri 57 e 61); qui senza la velatura di muffa del patio.
- Applique: quattro, a circa 2,65 m sui muri lunghi, accese dalle 19 alle 6 (giro 57).

## Esterno

La facciata con il portone, la terrazza sopra la volta e il piano alto sono disegnati in `stanze/esterno.js` (vedi `docs/stanze/esterno.md`): coprono la zona forni da lontano e si dissolvono quando la zona forni è attiva o ci si avvicina.
- La finestrella quadrata in alto nel portone è un buco (34 × 33 cm, a 2,65 m), e la porticina arriva alla traversa a 2 m (foto del portone).

- Portone (giro 68): porticina (z da −0,06 a −0,62, alta 2 m) e finestrella (z da −0,71 a −1,10, da 2,65 a 3,0 m) sono aperte, con l'anta e lo sportellino girati verso dentro; allineate con le ante viste da fuori (`prova/stanze/esterno.js`).

- Forni (giri 70–71): rifatti dal video di Francesco, solo nella mappa nuova. Usano gli attrezzi del patio (`M.A`): spigoli smussati, polvere, luce del cielo e `vernice()` con usura, colature, spigoli consumati e polvere sopra.
- Zona 4 (giro 72): cabina a spruzzo, turbina e quadro prese sono fatti a mano con `vernice()`; il compressore è fatto a mano (giro 73), la pistola è un modello di Sketchfab (`prova/modelli/pistola`), appoggiata sopra la cabina.

## Mappa nuova: zone 7, 8 e 9 (giro 79)
Fatte a mano dal video della sala (IMG_3683), con gli attrezzi del patio:
- **7:** tavolo di lamiera grigia con i sacchi d'argilla, tavolo di legno con le gambe arancioni, sgabello bianco a buchi.
- **8:** quattro scaffali zincati con i ripiani di truciolato pieni di pezzi (copie per forma); sopra, i pezzi grandi (vaso a onde, scultura bianca, testa rosa, cono, anfora).
- **9:** i tavoli dello scan sono nascosti ma restano per il tocco. Al loro posto ci sono un tavolo d'ardesia e uno di legno chiaro, con le gambe arancioni.

Da confermare con Francesco: la disposizione dei pezzi sui ripiani è indicativa.

- Ombre e luce sul piazzale (giro 81): due faretti sotto la volta con ombre morbide; di notte la luce esce dalla porticina sul piazzale.
- Ombre (giro 83): cielo attenuato dentro la sala; due luci con ombre definite, dalla volta (sempre) e dal portone (di giorno).
- Luce (giro 137): mappa di luce `forni_luce.webp` e volume `forni_luce_volume.webp`. Per rifarle: `node tools/luce_sala.js cartella 300 zona-forni`. Le superfici e le applique verso la volta sono in `prova/stanze/forni_luce.js`, quelle verso il basso in `FARETTI` (`prova/stanze/forni.js`). Da rifare se si spostano forni, tavoli o scaffali.

## Giro 87 — solo luci vere nella zona forni (19 dicembre 2026)

Francesco: le luci della sala devono essere quelle che ci sono davvero. Di giorno il sole, che entra dal patio e dalla porta e poi rimbalza; di sera le 4 applique; nel patio il faretto. Prima c'erano luci finte (i fasci del giorno dalla porticina e dall'arco, la luce di sera verso il patio, quella verso il piazzale e il rimbalzo con le ombre del faretto del patio). Occupavano i 7 posti con le ombre, e così le applique non potevano farne.
- Tolte tutte. Le luci con le ombre ora sono 7: sole, faretto del patio e 4 applique (luce verso il basso, larga e lunga 10 m), (sei in tutto, una libera).
- La luce sul piazzale è quella delle applique che esce da porticina, finestrella e arco: nessuna luce apposta.
- Il rimbalzo del faretto del patio resta senza ombre (`rimbalzo.ombra:false` in `faretto`); le luci di riempimento della sala sono scese da 16 a 8, così si vedono le ombre.
- Il fascio finto della porticina era stretto: per 75 cm dalla soglia il pavimento restava buio e la chiazza sembrava tagliata.

## Giro 88 — l'edificio fa ombra tutto intero (19 dicembre 2026)

Francesco: il sole passava dal tetto, e di sera la luce usciva dalla porticina in modo strano. Considerare l'edificio come un solo blocco in muratura, con la luce che entra ed esce solo dalle aperture.
- La causa era nel motore. I pezzi dell'esterno (facciate, tetti, terrazze) avevano le ombre spente, per non lasciare ombre quando sfumano con lo zoom, e i muri dello scan (Laboratorio) non facevano ombra. Per sole e applique quei pezzi non esistevano.
- Ora fanno ombra sempre, anche quando sono sfumati alla vista: l'ombra resta quella dell'edificio vero. I pavimenti e le finestre dello scan non fanno ombra.
- Verificato con raggi dal pavimento della zona forni verso il sole (alle 8, alle 12 e alle 16): nessun punto riceve sole diretto attraverso muri o volta. Dalla porticina il sole entra solo quando arriva quasi di fronte, perché lo spessore del muro lo taglia. Dalla sala, la luce esce solo dall'arco e dalla porticina.
- Di giorno la luce diffusa della sala è quella cotta in Blender con i rimbalzi (giro 84), che arriva dalle aperture.

## Giro 89 — ombre giuste sulla facciata, portone senza ombra dipinta, luce di sera che esce dritta (19 dicembre 2026)

Dalle foto di Francesco:
- **Il rettangolo strano sulla facciata** era l'ombra del "tetto solo per il sole" del giro 46. Era una lastra invisibile sopra la sala forni, lunga 10 m, che sporgeva 2,4 m davanti alla facciata. L'ho trovato con raggi dalla facciata verso il sole e l'ho tolto: ora fa ombra il tetto vero (giro 88).
- **Il portone:** la foto delle ante aveva l'ombra dell'arco "bruciata" (una fascia scura a sinistra e lungo la curva). L'ho schiarita nella foto, mantenendo le venature. Ora l'ombra la fanno le spalle in pietra, che seguono l'arco, e si muove con il sole.
- **Di sera** le applique vicine al portone sono puntate verso il portone, quelle vicine all'arco verso il patio.
- **La luce che esce:** la sola luce diretta passa dalla porticina in due fasci diagonali, uno per applique, e fisicamente è giusto. Il fascio "dritto" che si vede dal vero è la luce rimbalzata da muri, volta e pavimento chiari della sala. È cotta in Blender (Cycles) sull'edificio vero esportato dalla mappa, con le 4 applique come sorgenti (`tools/cuoci_notte_fuori.py`). Le unità sono controllate con la luce diretta: Cycles dà E/π come three.js. Si aggiunge al pavimento di patio e piazzale solo di sera (`forni_notte_rimbalzo.png`); dentro la sala restano le luci di prima. Non è una luce in più: non usa ombre né posti del telefono.
- **Ombre della chiesa sul piazzale:** con il sole della mappa (pomeriggio da sud-ovest) la chiesa e l'ala fanno ombra soprattutto verso la facciata. I raggi dal piazzale lo confermano: ombra solo in una striscia vicino alla chiesa. Facciate e tetti fanno già ombra dal giro 88.

## Giro 90 — applique verticali e fascio dalla porticina del giro 81 (19 dicembre 2026)

Francesco: il pavimento del patio era lattiginoso e con un taglio netto sulla soglia, le applique sparavano a 45° e il fascio dalla porticina non si vedeva. Le sue foto notturne: le applique illuminano in verticale (volta sopra, muro sotto), il patio resta buio, dalla porticina esce un fascio centrato. Ha indicato come giusto il fascio del giro 81.
- Le applique tornano verticali, su e giù. Quelle verso il basso fanno le ombre (cono 0,9).
- Tolta la mappa del rimbalzo cotta al giro 89 (`forni_notte_rimbalzo.png`). Aggiungeva lo stesso grigio su lastre di colori diversi, e sbiancava il patio. Resta lo script `tools/cuoci_notte_fuori.py`, se un giorno servisse. Torna la luce propria del pavimento della sala, che sfuma verso l'arco (giro 60).
- Torna il faretto del giro 81 dentro la sala davanti al portone, con le ombre, che esce solo da porticina e finestrella. È la settima luce con le ombre: sole, faretto del patio, 4 applique, questa.

## Giro 91 — la luce delle applique esce anche dall'arco (19 dicembre 2026)

Francesco: gli oggetti del patio di sera sono troppo scuri. Nella sua foto la luce delle applique passa dall'arco, illumina il patio e si vedono le ombre per terra. Chiede che la luce delle applique non resti chiusa nella sala ed esca da porticina e arco.
- **Perché serve una luce che parte dall'apertura:** le applique sono sui muri laterali, quindi la loro luce diretta esce dalle aperture solo in diagonale. Il fascio centrato è la luce che la sala bianca rimanda fuori. Per questo è fatta come due luci dentro la sala, una davanti al portone (giro 81) e una davanti all'arco (come al giro 54), accese con le applique (18–7). Con le ombre passano solo dalle aperture, e sedie, bidoni e scala del patio fanno ombra per terra.
- **Limite del telefono:** ora le luci con le ombre sono 8. Il programma più pesante arriva a 14 texture su 16, e lo script degli screenshot non segnala errori. La regola di CLAUDE.md passa da 7 a 8.

## Giro 93 — si torna al giro 91, ombre più morbide, niente cono di faro sul portone (19 dicembre 2026)

Francesco: il giro 92 (luce rimbalzata cotta in Blender al posto delle due luci davanti alle aperture) era peggio, quindi si torna al giro 91.
- Ombre un po' più morbide (4 invece di 2) per le luci che escono dall'arco sul patio e dalla porticina sul piazzale.
- **Il cono sul portone:** da dentro si vedeva il cono della luce della porticina proiettato sul portone. Ora la luce parte dal centro della sala (prima era a 1,4 m dal portone), con il cono largo (1,1) e tutto sfumato. Il portone è illuminato in modo uniforme, e la forma del fascio sul piazzale la fa solo il vano della porticina.

## Giro 94 — fascio della porticina più largo e sfumato, ombre più morbide (19 dicembre 2026)

Francesco: il fascio dalla porticina sul piazzale è troppo stretto. Lo vuole più largo, più sfumato e anche un po' più debole. Il taglio dell'ombra dall'arco sul patio è troppo netto.
- La larghezza del fascio la decide quanto la luce è lontana dalla porticina: dal centro della sala (3,5 m) era largo circa 1 m a 3 m dalla porta. Ora la luce è a 1,2 m dalla porta, e il fascio è largo circa 2 m.
- Intensità da 40 a 13: più vicina, a parità di valore sarebbe circa 2,4 volte più forte, e così risulta un po' più debole di prima.
- Cono 1,3, con il bordo che cade fuori dal portone: da dentro non si vede il cerchio del faro (giro 93).
- Ombre con sfumatura 8 (prima 4) sia per la porticina sia per l'arco.

## Vernici e pezzi uniti (giro 97)

- Le vernici di forni, scaffali e cabine (`vern()`/`A.vernice`) condividono un solo programma: ruvidezza, usura, polvere e buccia sono proprietà del materiale. Si scrivono come prima.
- Nella mappa nuova i pezzi fermi con lo stesso materiale si uniscono da soli (`unisciFermi()` nel motore): un oggetto che deve restare a sé (da cliccare, da spostare o nascondere) va reso selezionabile o gli si dà un nome.
- Giro 98: il muro dell'arco (lato `arco`) sfuma con lo zoom quando la camera sta dal lato della zona forni, come nel patio: si vede il patio dietro.

## Giro 121
- Volta: valgono chiave 5,2 m e imposta 3,0 m (Francesco ha lasciato la scelta; le foto sono più attendibili dello scan). Corretta anche la scheda.

## Giro 120
- Zone 1, 2, 3, 5 e 9 con la loro inquadratura (`visteZona` in `stanze/zona-forni.js`): quella automatica finiva dietro gli scaffali. Le porte si toccano.
- **Porticina e sportellino (giro 139):** `M.infisso(…,'portone')`: restano finché si vede il portone da dentro o da fuori. Verso il vano hanno le doghe della faccia esterna, come nel video del 24/12/2026.
- **Oggetti del giro 140:** zone 1–5, pila di secchi col coperchio arancio e angolo degli scarti in `prova/stanze/forni_arredi.js`, dal video di Francesco del 24/12/2026.
- **Oggetti del giro 141:** zone 6–9, cartello, ombrello e filo in `prova/stanze/forni_scaffali.js`. In `stanze/zona-forni.js` restano solo gli oggetti della mappa vecchia.
