# Stanza: Laboratorio

Specifiche tecniche della stanza così com'è oggi nella mappa. I testi visibili (nomi, descrizioni, porte, ripiani) **non stanno qui** ma in `contenuti/laboratorio.json`.

- Scan: `raw/lab-planimetria.glb` (Polycam Planimetria, 12/12/2026) → `lab.json`.
- Descrizione per il motore: `stanze/laboratorio.js` (porte, etichette delle zone, pezzi dello scan sostituiti o ricolorati, viste, volta e binario, oggetti). Si apre con `index.html` o `index.html?stanza=laboratorio`.
- Sala con volta a botte, circa 56 m², larga 5 m, lunga 10,4–12 m (parete est obliqua).

## Coordinate

Metri, `y` verso l'alto, pavimento a `y = 0`.
- `x`: da ovest (-6,0) a est (+4,37 sul lato sud, +6,02 sul lato nord: la **parete est è obliqua**, direzione (0,313; 0,95)).
- `z`: da sud (-2,5) a nord (+2,5).
- Volta a botte ribassata lungo `x`: imposta 3,19 m, chiave 4,77 m, arco di raggio 2,77 con centro a `y = 2,0`.
- Muri con spessore: gli oggetti a muro vanno a circa `z = -2,43` (parete sud), `x = -5,95` (ovest), `x ≈ 5,08` (est, all'altezza di z = -0,27).

## Posizione nella mappa unica

Il Laboratorio è il **riferimento** delle coordinate di tutta la mappa (non si sposta). Entrando dalla P3 (dal patio) la torretta dei kit, i torni e la P4 sono a destra; scaffali e spianatrice in fondo a sinistra. Pianta d'insieme: `docs/insieme/pianta-insieme.png`.

## Porte (vani già tagliati nello scan)

| Porta | Parete | Centro (x ; z) | L × H (m) | Note |
|---|---|---|---|---|
| P1 | nord | -3,52 ; 2,5 | 1,00 × 2,21 | vicino al tornio alto; pannello OSB all'angolo ovest |
| P2 | nord | 3,10 ; 2,5 | 1,25 × 2,21 | |
| P3 | sud | -3,27 ; -2,5 | 1,21 × 2,15 | ingresso, porta a vetri; **dal patio** |
| P4 | ovest | -6,0 ; -0,79 | 1,14 × 1,91 | finestrella sopra; **verso lo Studio** |

## Finestre (rifatte a mano: lo scan le metteva male)

La finestra est dà sul vialetto (Francesco): dal giro 114 si vede anche da fuori, nel muro del vicolo.

Entrambe in **nicchia a bassorilievo** (pannello a filo muro con lo sguincio dipinto in ombra; nessun rilievo sporgente, nessun davanzale).
- **Est**: centro z = -0,275; infisso in legno scuro, vetro unico con barre verticali; vetro da 3,25 a 4,35 m. La nicchia copre anche il buco lasciato dallo scan fino a 4,61 m.
- **Sopra P4**: vetro unico chiaro, da 2,90 a 3,45 m, sotto il binario dei faretti.

## Zone (oggetti nel codice, testi nel file contenuti)

| N. | Zona | Modello | Posizione (x ; z) |
|---|---|---|---|
| 1 | Torretta dei kit | cassettiera grigia, 6 cassetti trasparenti con etichetta, **aperti verso la sala** | -5,8 ; -2,28 |
| 2 | Tavolo attrezzi | piano bianco, barattoli di pennelli, vaschetta | -4,85 ; -2,07 |
| 3–4 | Zona stampi | tavolo in **legno bianco**, stampi in gesso sopra e sotto | -0,57 ; -2,08 |
| 5 | Argilla bianca | bidone nero, coperchio verde | 0,84 ; -2,2 |
| 6–7 | Argilla bianca e grès | rastrelliera a doghe (stampo ottagonale con cinghia arancione, secchio azzurro) + tavolo in **pietra giallina** con stampi grandi e bilancia | 2,0 ; -1,92 |
| 8 | Scaffale | uno, zincato, 5 ripiani cliccabili, contro la parete sud nell'angolo con quella est, girato verso la sala (giro 132) | 3,79 ; -2,24 |
| 9 | Spianatrice | tavolo crema ad angolari, piano in legno con telo di cotone, un rullo d'acciaio, volantini neri, volantone verde a 3 razze | 4,42 ; 1,65 |
| 10 | Zona mista | tavolo in **marmo grigio** | 0,8 ; 1,9 |
| 11 | Zona gesso | tavolo in **marmo grigio**, secchio, morsetti appesi alla parete nord | -1,24 ; 1,85 |
| 12 | Tornio alto | piano in acciaio **a L**, angolo verso P1 ritagliato, sedile in legno fissato al telaio, bordi rialzati lungo l'incavo (foto, giro 131), mobile blu con anta, pedale, lampada | -4,95 ; 1,4 |
| 13 | Tornio basso | corpo blu su gambe nere, vasca bianca, vassoi laterali (ciotola, barattolo attrezzi), **uno sgabello sul lato ovest**, pedale | -4,9 ; 0,3 |
| 14 | Tavoli da lavoro | **4** tavoli in marmo bianco (il quarto aggiunto a x = 2,7) | centro sala |
| 15 | Argilla ad asciugare | scaffale zincato a cinque ripiani tra P2 e la spianatrice (giro 200, solo mappa nuova) | 1,93 ; 2,20 |

Scaffale (8): i ripiani sono numerati dal basso; testi nel file contenuti sotto "sinistro". La mappa vecchia disegna ancora i tre moduli di prima (sinistro, centrale, destro).

## Altri elementi

- **A muro sopra il tavolo 2**: quadro elettrico (bianco, sportello grigio) ed estintore rosso.
- **A muro sopra il tavolo 3–4, verso P3**: bacheca nera (selezionabile, da collegare alla bacheca del gestionale) e rastrelliera blu dei nastri adesivi con mensolina.
- **A muro dietro 6–7**: fogli con disegni a china (nessun quadro incorniciato).
- **A terra davanti al tavolo 2**: cassa audio nera.
- **Binario faretti** (misurato sulla foto del 23/12/2026, giro 126): bianco, a 3,35 m, z = −1,57 e 1,52, da x = −5,5 a 3,40 (sud) e 3,81 (nord), un cavetto ogni 91 cm. 8 faretti: 3 a nord, 3 a sud, 1 a est, 1 a ovest vicino alla finestrella di P4 (quest'ultimo solo approssimato). La mappa vecchia ha ancora i valori di prima.
- **Pannello OSB** imbiancato con poster rosso all'angolo ovest di P1, girato verso il tornio alto (solo estetico, non selezionabile).
- **Finestre** (parete est e sopra P4): si dissolvono con il loro muro quando la camera guarda da fuori (13/12/2026).

## Tolti o lasciati fuori di proposito

Foto 360°, sedia gialla dello scan, sgabello nell'incavo del tornio alto, sgabelli impilati del tornio basso, quadretto tra i disegni, kefiah sotto la finestra di P4, condizionatori, oggetti che cambiano ogni giorno sui tavoli.

## Da completare (a cura di Francesco)

- dove portano P1 e P2 (`contenuti/laboratorio.json` → `porte`; P3 e P4 già indicate);
- verifica dei contenuti ripiano per ripiano;
- revisione dei testi "Cosa si fa qui".

## Pezzi uniti nella mappa nuova (giro 97)

Nella mappa nuova i pezzi fermi con materiali uguali (anche fatti da `mk()` separati) si uniscono da soli (`unisciFermi()` nel motore): da 470 pezzi a circa 200. Restano a sé tavoli, finestre, porte, ripiani e tutto ciò che è cliccabile; un oggetto che deve restare a sé va reso selezionabile o gli si dà un nome.

## Materiali e luce nella mappa nuova (giro 111)

In `prova/stanze/laboratorio.js` (`vestiLaboratorio`); oggetti e misure restano quelli di `stanze/laboratorio.js`.
- **Muri e volta:** intonaco con rilievo vero, volta grigio-oliva. Intonaco caduto e umidità nei punti visti nelle foto (`CADUTO_N`, `UMIDO_S`, `UMIDO_E`): posizione stimata a occhio.
- **Pavimento:** piastrelle diritte per x < -2,36, in diagonale oltre; fughe chiare.
- **Tavoli:** Carrara; marmo grigio nella zona mista, più scuro nella zona gesso. Texture simili, non le lastre vere.
- **Luce:** oggi si rifà con `tools/luce_sala.js` (giro 134). Va rifatto se si spostano muri, finestre, faretti o mobili grandi. I faretti sono accesi di sera (scelta da confermare).
- **Muri e vista di partenza (giro 118):** la vista «3D» parte dal lato del patio (`insieme` in `prova/stanze/laboratorio.js`), con il muro verso il Deposito chiuso in fondo; si apre andando di là. I muri tra camera e stanza spariscono del tutto: al 10% facevano una grana grigia.
- **Nelle foto ma non nel modello:** icona, morsetti diversi, bidoni gialli e blu, faretti a muro.

## Giro 121
- Muri di testa (`Wall_1`, `Wall_2`) rifatti con l'arco della volta, non più quello a sei lati dello scan. Vetro della finestra est chiaro di giorno.

## Giro 120
- Oltre la P4 un vano in ombra, provvisorio: da rifare quando si conosce lo Studio. Tolto: ora c'è lo Studio, e la P4 è 1,28 × 2,31 m (giri 143 e 144).
- La zona 14 ha la sua inquadratura (`visteZona`). Le porte si toccano.

## Giro 122
- Allestimento temporaneo per una serata di stand-up in una pagina a parte (`serata/`): questa stanza nella mappa non cambia. Posizioni degli arredi dalla foto in `serata/serata.js`.

## Giro 124

- **Pagina della serata** (`serata/`): luce calcolata, striscione e roll-up in fondo, faretti rifatti. Dettagli in `docs/PERCORSO.md`.
- **Binario dei faretti, misura nuova dalla foto del 23/12/2026:** quota 3,35 m, z = −1,57 e 1,52, estremità est a x = 3,40 (sud) e 3,81 (nord), cavetti ogni 91 cm; almeno 7 faretti (attacchi a nord x = −3,71, −1,62, 0,71; a sud −1,82, 0,62, 2,17; a est z = −0,98), più quello a ovest.

## Giro 126

- **Binario e 8 faretti veri nella mappa nuova** (`binario()` in `prova/stanze/laboratorio.js`), alle misure della foto e orientati come nella foto. La luce della sera segue i faretti nuovi: volume ricotto.
- **Quattro sgabelli alti** ai tavoli da lavoro: due neri con le gambe cromate a Z, due verdi a ciotola. Il posto preciso è una scelta (nella foto erano in fondo, con la sala sgomberata per la serata). Dimensioni lette dalla foto: 78 cm il nero, 74 il verde, da controllare con il metro.

## Giro 127

- **Pagina della serata:** 41 sedie nella disposizione vera, letta da due foto (7 file, due blocchi, corridoio in mezzo). Dettagli in `docs/PERCORSO.md`. Nella mappa non cambia niente.
- **Pagina della serata, luci e misure (giro 129):** due faretti accesi e quattro PAR, tappeto, aste, cassa, kefiah, porta aperta; sedie rimisurate sulle piastrelle da 40 cm. Prenotazione dei posti (giro 128) in `docs/PRENOTAZIONI.md`. **Utili anche per la mappa:** la griglia delle piastrelle è da 40 cm e i faretti sul binario sono 10, non 8 (altri due a x −4, z −1,57 e x −5,5, z −0,95; quello che la mappa ha a x 2,17 ora sta a x 3). La mappa non è stata cambiata.

## Giro 130
- Stampi, pennelli, secchi, bidone, morsetti e scaffali della mappa nuova sono in `arredi()` (dal giro 131 in `prova/stanze/laboratorio_arredi.js`), non più in `stanze/laboratorio.js`, che li disegna solo per la mappa vecchia. Se si sposta un oggetto va cambiato lì.
- Torretta, torni, spianatrice e cassa rifatti al giro 131; quadro elettrico e nastri al giro 133.

## Giro 131
- Sedici foto di Francesco (23/12/2026): tutte le cose di lavoro della mappa nuova sono in `prova/stanze/laboratorio_arredi.js`.
- **Zona 3–4:** due tavoli a filo. Marmo su cavalletti da x −1,74 a −0,56, granito grigio su zampe da −0,56 a 0,60.
- **Parete nord** (sparisce con quella del Deposito, `lati: ['deposito:sud']`): morsetti a barra, due seghetti da potatura, due piatti, due faretti, una luce d'emergenza, lastre appoggiate.
- **Bidoni** blu e giallo accanto a P3.
- Scaffali: ne è rimasto uno (giro 132).
- Restano fuori, come deciso: condizionatore, kefiah, sgabelli impilati, quadretto, oggetti di passaggio. I nomi sui cassetti della torretta non si scrivono.

## Giro 132
- Zona 8: posto, numero e inquadratura della mappa nuova sono in `prova/stanze/laboratorio.js` (`etichette`, `direzioneZoom`), che vincono su quelli di `stanze/laboratorio.js` (mappa vecchia).
- `lab_luce_volume.png` ritoccato dove stavano i tre scaffali: se si ricuoce la luce della sala il ritocco non serve più.

## Giro 133
- Cose ai muri, porta P3, pannello di P1 e battiscopa: `prova/stanze/laboratorio_muri.js`. I fogli sono celle (`K`) di un'immagine sola da 1024 disegnata lì.
- Facce interne dei muri: z ±2,449, x −5,95; parete est da (4,335; −2,449) a (5,95; 2,449). Le cose appese stanno a z ±2,43.
- Bacheca spostata dove sta nella foto: x −1,985, da 1,07 a 1,62 m.

## Giro 134
- **Luce:** `node tools/luce_sala.js cartella 400` (server su 8123, `MAPPA_CDN187`, Embree: `apt-get install libembree-dev`). Rifà `lab_luce.webp` e `lab_luce_volume.webp`. Da rifare se si spostano tavoli, scaffale, torni, muri o faretti.
- Le carte (superfici con la loro mappa) sono in `prova/stanze/laboratorio_luce.js`. Se si sposta un tavolo, prima va corretta la sua carta.

## Giro 135
- **Pietre:** `python3 tools/pietre_lab.py prova/texture` rifà `lab_marmo`, `lab_granito`, `lab_granito_scuro`, `lab_granito_fine`, `lab_giallina`. Zona 3–4: marmo a sinistra, sale e pepe a destra; zona 6–7: crema a macchioline.
- **Riflessi delle aperture:** rettangoli `APERTURE` in `prova/stanze/laboratorio_luce.js`, colori in `prova/stanze/laboratorio.js`.
- **P3 (giro 139):** telaio e anta sono un pezzo a sé, `M.infisso(…,'P3')`: restano finché si vede il muro dalla sala o dal patio.

## Giro 144 — disposizione del 24/12/2026
Vale solo per la mappa nuova (`prova/stanze/laboratorio_arredi.js` e `laboratorio.js`); `stanze/laboratorio.js` tiene i posti vecchi per la mappa vecchia. Posti ricavati dalle foto con la prospettiva, usando come metro il marmo da 1 × 1 m (misura di Francesco): scarto stimato 5–10 cm.
- **Tavoli da lavoro (14):** marmo 1,00 × 1,00 m, in fila al centro: x = −1,95, −0,41, 1,15, 2,78; z tra 0 e 0,05.
- **Zona mista (10):** accanto a P1, x da −2,99 a −1,91. **Zona gesso (11):** non si è mossa.
- **Spianatrice (9):** centro (0,22; 1,98), girata di 90° col volantone verso la sala.
- **Sedute:** due sedie rosse e due sgabelli di vimini ai tavoli da lavoro, i due verdi alla zona stampi; i neri sono nello Studio.
- **Finestrella sopra la P4:** vano vero da 3,60 a 4,55 m, si vede la finestra dello Studio. Prima era dipinta, più bassa e più piccola.
- Non riportati: computer portatile (Francesco: ignorarlo), zaini, mascherina, stoffa sulla P4, nastro rosso a terra. I torni non si vedono bene nelle foto: restano dove erano.

- **Giro 150:** pavimento con lo stesso tono dello Studio; faretti accesi anche di giorno (al 60% della sera), per le ombre e i lampi sulle piastrelle.

- **Giro 154:** luce ricalcolata con i faretti delle sale vicine e cucita sulle porte (`tools/cuci_porte.py`): via le righe d'ombra sulle soglie.

## Giro 161 — da vicino
- Oggetti piccoli in `prova/stanze/laboratorio_oggetti.js` (attrezzi e pezzi: `nastri`, `pistola`, `scarti`, `scopa`, `veli`…), posati da `laboratorio_arredi.js` e `laboratorio_muri.js`. Riflessi in `specchio.js`; posizioni dei tre fari a LED in `FARI` (`laboratorio.js`): se se ne sposta uno, vanno cambiate insieme a `faroMuro`.
- A muro verso il Deposito: cinque morsetti lunghi e due corti, due seghetti da potatura (prima segnati come palanchini).
- Accanto alla P3: bidone blu, due secchi di scarti d'argilla, scopa e paletta; bidone giallo davanti al tavolo di marmo (−1,86; −1,62).

## Giro 162
- Scaffale (8), spianatrice (9) e tornio alto (12) usano `lab_dettagli.webp` (`python3 tools/dettagli_lab.py prova/texture`) tramite `prova/stanze/laboratorio_dettagli.js`. Ogni ripiano è fatto di due mesh, oggetti ed etichette, tutte e due in `sl.meshes`.

- **Giro 170:** soglie e architravi senza righe scure; attacchi dei faretti grigi.

## Giro 200 — striscione e scaffale dell'argilla (foto del 29/12/2026)
- **15 · Argilla ad asciugare:** scaffale uguale a quello degli smalti (`scaffale()` in `laboratorio_arredi.js`), sulla parete nord tra P2 e la spianatrice: centro (1,93; 2,20), 0,98 × 0,45 × 1,88 m, ripiani a 0,165, 0,56, 0,96, 1,43 e 1,84 m. Sul quarto ripiano i quattro pezzi crudi della foto; gli altri sono vuoti e impolverati. Etichette e scritte a pennarello vecchie («Smalti color», «Cristallini color») lette dalla foto.
- **Striscione:** parete est, tra la finestra e l'angolo nord; centro z = 1,105, base a 30 cm, 0,87 × 2,03 m. Immagine dalla foto raddrizzata (`tools/striscione_da_foto.py`); dodici occhielli. Si tocca e sparisce insieme al muro (`M.infisso`, vano «muro est»).
- **Intonaco caduto e umido** al piede della parete est (`CADUTO_E`, `UMIDO_E`).
- **Visti nelle foto e non messi**, da chiedere a Francesco: tamburo nell'angolo, bancali sulla parete nord accanto a P2, mascherina appesa.
