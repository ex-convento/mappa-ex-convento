# Il percorso: come e perché siamo arrivati qui

Questo documento racconta i ragionamenti della prima sessione di lavoro (12–13 dicembre 2026, chat con Claude). Serve a non ripartire da zero: per ogni scelta c'è cosa si è provato, cosa si è scartato e perché.
Le specifiche della singola stanza stanno in `docs/stanze/`. Il metodo per aggiungerne una nuova sta in `docs/NUOVA-STANZA.md`.

---

## 1. Il bisogno di partenza

Francesco voleva una **mappa interattiva 3D dell'Ex Convento** da far usare ai soci, da integrare poi nel gestionale già costruito (Google Apps Script e fogli). Non ha attrezzature professionali: ha un iPhone 15 Pro.

Domanda iniziale: cosa serve per costruirla? Immagini, video, planimetria o scan 3D?

## 2. Scelta dei dati di partenza

Opzioni considerate:
- **Planimetria tecnica**: non disponibile, solo uno schizzo senza misure.
- **Foto e video**: utili per i dettagli, ma non danno misure affidabili.
- **Scan 3D con Polycam**: l'iPhone 15 Pro ha il LiDAR, quindi le misure arrivano dal telefono. Scelto.

Dentro Polycam le modalità hanno usi diversi:
- **Planimetria** (basata su Apple RoomPlan): produce un modello geometrico pulito, con pareti piatte, vani porta già tagliati, finestre e arredi come blocchi riconosciuti. Leggero, misurato e "capito" dal software. **È la base giusta per una mappa.**
- **Spazio**: una "pellicola" fotografica continua di tutto. Bella da vedere ma pesante e irregolare, e non distingue un muro da un tavolo. Scartata come base.
- **360**: una foto panoramica su una sfera. Inizialmente usata come vista immersiva, poi **tolta** (vedi §4).

Consigli di scansione emersi: una stanza alla volta va bene, ma è meglio passare da una stanza all'altra nello stesso scan per tenerle allineate. I percorsi molto lunghi tendono a deformarsi. Il LiDAR arriva a circa 5 m, quindi le volte alte possono uscire incomplete.

## 3. Primo prototipo

Con lo scan del laboratorio si è costruita una pagina web in three.js:
- muri, pavimento e arredi presi direttamente dallo scan;
- la **volta a botte ricostruita** a partire dalla forma delle pareti di testa, che lo scan aveva preso ad arco (imposta 3,19 m, chiave 4,77 m);
- pareti che si dissolvono quando coprono la vista;
- tavoli e porte cliccabili con le misure.

Lo scan si è rivelato più ricco del previsto: 4 vani porta già tagliati, parete est obliqua, finestra alta.

## 4. Tentativo scartato: la foto 360° proiettata sul modello

Idea: usare la foto 360° come texture "vera" sopra il modello.

Come è stato fatto: il punto di scatto è stato ricostruito confrontando 5 elementi (4 porte e la finestra) tra foto e scan, con un errore di circa 1°. Poi la foto è stata proiettata con un test di visibilità (mappa di profondità dal punto di scatto), le persone sono state tolte dalla texture e le zone non viste ricostruite con colori plausibili.

Risultato: realistico **solo dal punto di scatto**. Da qualsiasi altro punto compaiono stiramenti, oggetti non presenti nello scan "dipinti" sul pavimento e macchie dove c'erano le persone. Francesco ha bocciato l'idea ("non rende").

**Lezione**: con una sola foto 360° la proiezione non funziona. Non riproporla.

Più tardi Francesco ha chiesto di togliere del tutto la foto 360° dall'app. Non serviva e conteneva persone riconoscibili, un problema su una mappa condivisa. È servita solo a ricavare le misure delle finestre.

## 5. Stilizzazione con materiali verosimili

Direzione scelta: **modello stilizzato e pulito, ma con materiali simili a quelli veri**. Niente fotorealismo e niente oggettini sui tavoli.
Le texture sono disegnate in codice (canvas): piastrelle, marmo, legno di pino, intonaco a calce, tufo. Francesco ha poi fornito immagini di riferimento per i marmi (bianco e grigio) e per l'intonaco. Sono state usate **solo come riferimento**, mai incollate (una aveva anche una filigrana).

Sull'intonaco l'indicazione è stata precisa: deve **accennare** a muri antichi, non sembrare sporco né ripetitivo. Per questo la texture è grande e tenue.

## 6. Gli oggetti: cosa, dove, quanto grande

Domanda di Francesco: si possono stilizzare anche gli oggetti reali (stampi, spianatrice, forni, contenuto degli scaffali)?

Risposta: sì. Disegnarli è facile, il vero lavoro è sapere **cosa c'è, quanto è grande e dove sta**. Il metodo che ha funzionato:
1. **Pianta annotata a mano** da Francesco, cioè uno screenshot della vista dall'alto con gli oggetti numerati da 1 a 14. Le annotazioni dicono **cosa** c'è, non le misure: posizioni e dimensioni si prendono dallo scan.
2. **Video del laboratorio**: un fotogramma ogni 2 secondi, guardati uno per uno per forme, colori e contenuti.
3. **Foto di dettaglio** per gli oggetti principali (torni, spianatrice, cassettiera, finestre, pareti).

Decisione: **oggetti fissi** (torni, spianatrice, scaffali, cassettiera) rappresentati con precisione; **oggetti che cambiano ogni giorno** (pezzi sui tavoli) solo come "postazione" generica, altrimenti la mappa diventa falsa il giorno dopo.

Correzioni emerse confrontando lo scan con la realtà:
- i tavoli centrali sono **4**, non 3;
- la finestra est era troppo alta e "toccava la volta";
- la sedia gialla dello scan non c'era più ed è stata tolta;
- il tornio alto ha un **piano a L con l'angolo ritagliato** per il torniante e un piccolo sedile fissato al telaio, come i vecchi torni a pedale; andava anche specchiato rispetto alla prima versione;
- la torretta dei kit ha i cassetti **verso la sala**, non verso il tavolo;
- gli oggetti appesi vanno messi qualche centimetro dentro la sala, perché i muri dello scan hanno spessore (prima sono "spariti" dentro il muro).

**Lezione**: lo scan è ottimo per le misure, ma va sempre confrontato con foto e con chi conosce lo spazio. Le correzioni più importanti sono arrivate dagli screenshot annotati di Francesco.

## 7. Interazione e interfaccia

Evoluzione delle scelte:
- **Zone numerate e cliccabili** con elenco laterale.
- **Zoom automatico** sulla zona toccata, e sugli scaffali **ripiani cliccabili** con etichetta.
- L'evidenziazione arancione delle zone intere **alterava i colori** (il blu dei torni diventava viola): ora si evidenzia solo il singolo ripiano o elemento.
- Da lontano c'erano **troppi numeri**: ora etichette e numeri compaiono **solo avvicinandosi con lo zoom**, e un suggerimento in alto spiega cosa fare.
- Su telefono la scheda finiva sotto la mappa: ora la **scheda compare sopra la mappa** al tocco e **si chiude appena si torna a trascinare**.
- Elementi selezionabili solo se utili: la **bacheca** sì (si collegherà alla bacheca del gestionale), il **pannello OSB** no (solo estetico).

## 8. Lo stile grafico

Il 3D "plasticoso" risultava freddo. Sono state renderizzate **tre anteprime sul modello vero**:
1. illustrazione a contorni (prospettiva libera, linee a inchiostro, colori piatti);
2. assonometria illustrata (vista da tavola d'architettura);
3. acquerello (anteprima indicativa: pesante sui telefoni e difficile con le etichette).

Scelta di Francesco: **la 1, resa più illustrata, con la qualità di colori della 2**. Da qui: materiali "toon" a tre toni, contorni a inchiostro, fondo carta, lente più stretta per ridurre la deformazione prospettica.

## 9. Dove continuare il lavoro

La chat è andata bene per il prototipo. Per il lungo periodo serve:
- **codice in un repository** (versionato, di proprietà dell'associazione);
- **Claude Code** per le sessioni successive, partendo da questi documenti;
- **testi separati dal codice**: per questo esiste `contenuti/laboratorio.json`, che Francesco e i soci possono modificare senza toccare il resto (guida in `COME_MODIFICARE.md`).

## 10. Integrazione futura con il gestionale

Idee emerse, non ancora fatte:
- **bacheca**: mostrare gli avvisi del gestionale nella scheda della bacheca;
- **forni** (stanza in arrivo): mostrare lo stato delle cotture dal gestionale cotture;
- **zone e tavoli**: eventuali prenotazioni degli spazi.
Strada tecnica prevista: un endpoint Apps Script che restituisce JSON, letto dalla mappa con `fetch`. La mappa incorporata nel gestionale con un `<iframe>`.

## 11. Motore e stanze separati (13 dicembre 2026)

Prima di aggiungere la stanza dei forni, `index.html` è stato diviso in due parti, senza cambiare niente di visibile (verificato confrontando gli screenshot prima e dopo):
- **motore** in `index.html`: rendering, materiali, contorni, interazione, schede, selettore;
- **descrizione della stanza** in `stanze/laboratorio.js`: porte, posizioni delle etichette, pezzi dello scan da sostituire o ricolorare, inquadrature, volta, binario dei faretti, tutti gli oggetti.

Scelte e perché:
- **Script classici, niente moduli né build**: la pagina continua a funzionare aperta da GitHub Pages e incorporata nel gestionale, e il file della stanza si legge come prima. All'epoca il motore caricava solo lo script della stanza scelta; con la mappa unica li carica tutti (§14).
- **Gli scaffali cliccabili sono un attrezzo del motore** (`ripiano()`), non più legati alla zona 8: qualunque stanza può avere ripiani con testi in `contenuti → scaffali`.
- **Il nome nel selettore viene dal file contenuti** (`stanza.nome`), così i testi restano tutti lì.
- **Cambio stanza con `?stanza=<id>`** (ricarica la pagina): è il modo più semplice e permette di incorporare nel gestionale una stanza precisa. Superato dalla mappa unica: vedi §14.

## 12. Decisione: un'unica grande mappa (13 dicembre 2026)

Francesco vuole che nella versione finale **tutte le stanze siano unite in un'unica mappa**: circa **4–5 ambienti interattivi** (con zone, schede, oggetti) e **2–4 ambienti non interattivi** (solo la forma, per orientarsi), tutti al loro posto reale.

Conseguenze:
- **Gli scan devono essere allineati.** Ogni nuovo scan parte da una stanza già scansionata e attraversa la porta in comune; in alternativa le stanze si allineano a mano facendo coincidere le porte in comune (meno preciso).
- **Un unico sistema di coordinate per tutto l'edificio.** Proposta: si tengono le coordinate del Laboratorio come riferimento; ogni stanza dichiara nel suo file `stanze/<id>.js` dove si trova (spostamento e rotazione rispetto al Laboratorio).
- **Il selettore cambierà funzione**: invece di ricaricare la pagina, porterà la vista sulla stanza scelta dentro la mappa unica (come lo zoom sulle zone). `?stanza=<id>` resterà, per aprire la mappa già inquadrata su una stanza (utile nel gestionale).
- **La separazione motore/stanze resta valida**: il motore caricherà più file di stanza insieme invece di uno solo.
- **Ambienti non interattivi**: solo muri e pavimento dallo scan, il nome e poco altro; niente zone né schede.
- Cose da verificare quando ci saranno due stanze: pareti che si dissolvono stanza per stanza, volte e soffitti, etichette che non si affollino nella vista d'insieme, peso della pagina sul telefono.

## 13. Come si collegano Laboratorio, patio e zona forni (13 dicembre 2026)

Materiale ricevuto: scan Planimetria della zona forni, scan Planimetria e scan Spazio del patio (all'aperto la Planimetria funziona male, per questo c'è anche lo Spazio), un video per ciascuno, uno schizzo a mano dell'insieme (`docs/insieme/schizzo-francesco.jpg`).
Gli scan sono stati fatti separatamente, quindi l'allineamento è stato ricostruito:
- **zona forni ↔ patio**: si fanno coincidere i centri dei due archi (2,2 m nello scan dei forni, 2,4 m in quello del patio), con un muro di 20 cm (misura di Francesco). La zona forni è ruotata di 90°;
- **patio ↔ Laboratorio**: la porta in fondo al patio porta alla P3; i centri coincidono (passaggio di 1,28 m, P3 di 1,21 m). Nessuna rotazione;
- **controllo con lo schizzo**: il Laboratorio sporge molto verso sinistra e finisce a destra in linea col patio, la P4 va verso lo Studio, la scala è sul lato sinistro del patio (con l'arco in basso). Tutto torna **senza specchiare** niente (uno scan non può uscire specchiato). Francesco ha confermato;
- attenzione nei disegni: con `y` verso l'alto, la vera vista dall'alto ha `x` a destra e `z` verso il basso. Disegnando `z` verso l'alto la pianta esce specchiata (è successo, ed è stato corretto).

Il **Laboratorio è il riferimento** delle coordinate. Trasformazioni (punto della stanza → coordinate del Laboratorio):
- patio: `(x - 3,42 ; z - 7,19)`, nessuna rotazione;
- zona forni: `(z - 3,22 ; -x - 15,55)`, rotazione di 90° (`rotation.y = π/2`).
Precisione stimata: qualche decina di centimetri. Da verificare: dislivello tra patio e Laboratorio (gradino di 24 cm nel passaggio).

Porte che la planimetria del patio non ha registrato, ritrovate nello scan Spazio su indicazione di Francesco: porta dei bagni (con la finestra sopra) e porta in fondo alla scala, sul pianerottolo a circa 3 m. Dettagli in `docs/stanze/patio.md`.

`tools/export_scan.py` ora distingue anche porte, aperture ed elettrodomestici (nello scan dei forni un forno è stato riconosciuto come "frigorifero"); sul Laboratorio produce lo stesso `lab.json` di prima.

## 14. Mappa unica realizzata (13 dicembre 2026)

- **Laboratorio, patio e zona forni in un solo modello.** Ogni stanza è un gruppo con la sua posizione e rotazione rispetto al Laboratorio (§13); tutte vengono caricate insieme.
- **Pavimenti tutti alla stessa quota.** I 24 cm misurati nel passaggio patio → Laboratorio sono una pendenza quasi impercettibile, non un gradino (Francesco): rappresentarla non aggiunge niente, quindi è stata tolta.
- **Il selettore non ricarica più la pagina**: porta la vista sulla stanza scelta; toccare un oggetto di un'altra stanza la rende attiva. `?stanza=<id>` apre la mappa già inquadrata su una stanza.
- **Patio solo da vedere** (nessuna zona), zona forni interattiva con 9 zone.
- **Muri che si dissolvono**: ora si dissolvono quando la camera guarda di lato, non quando guarda quasi dall'alto. Prima bastava che la camera fosse alta più di 20 m per tenerli pieni, e allargando la vista i muri alti del patio (6,6 m) nascondevano l'interno.
- **Finestre e porte su muri che si dissolvono** si dissolvono con il muro (`sulMuro`), altrimenti restano sospese a mezz'aria.
- **Muri disegnati con `parete()`** quando quelli dello scan sono incoerenti o manca l'apertura (arco tra patio e zona forni), o quando lo scan spezza un muro che è unico (facciata rosa del patio).
- **I muri delle altre stanze si dissolvono anche quando stanno tra la camera e la stanza attiva** (Francesco, dal telefono: girando attorno al Laboratorio, i muri alti del patio lo coprivano). Prima ogni stanza dissolveva i muri solo rispetto al proprio centro.
- **Le porte e i portoni fanno parte del muro**: si dissolvono con lui (`sulMuro`), così il portone della zona forni non copre la sala quando la si guarda da fuori.
- **Codice ripetuto raccolto in attrezzi comuni** (senza cambiare niente di visibile: 40 viste di prova, desktop e telefono, identiche pixel per pixel prima e dopo). Nel motore, in `M`: `gruppo(x,y,z,p)` (gruppo vuoto già posizionato), `tavolo(...)` (piano e quattro gambe), `selezionabile(oggetto,{k,sz})` (ogni parte apre la stessa scheda; lo usa anche `niche`). Nei file delle stanze: un materiale solo per gli oggetti uguali (secchi, pezzi, formelle, bidoni) e le coppie destra/sinistra scritte una volta. Regola: un materiale si condivide solo dentro la stessa zona o tra oggetti non cliccabili, perché l'evidenziazione colora il materiale e altrimenti si accenderebbero anche gli altri oggetti.
- **Tutto ciò che sta su un muro si dissolve con lui**, in tutte le stanze: anche la porta bianca a doghe della zona forni e le due finestre del Laboratorio (Francesco: «sistemale»).
- **La mappa si naviga anche senza il selettore** (Francesco: prima, zoomando su una stanza, comparivano i numeri; con la mappa unica comparivano solo per la stanza scelta in alto). Ora i numeri delle zone e le porte di *tutte* le stanze compaiono avvicinandosi con la camera (pieni entro 15 m, spariti oltre 18 m), così non coprono la vista d'insieme; toccare il numero di un'altra stanza la rende attiva e apre la zona. Spostando la vista a mano (trascinamento a due dita) sopra un'altra stanza, quella diventa attiva da sola: testi, elenco delle zone e selettore la seguono. Un semplice tocco non cambia stanza.
- **Versione da incorporare (`?embed=1`)** per il sito dell'Ex Convento (Francesco): la pagina intera in una cornice ripeteva titolo e colonna, al telefono le schede finivano sotto la mappa e il dito sulla mappa bloccava lo scorrimento della pagina. In questa versione c'è solo la mappa: stanze sopra la mappa, schede sovrapposte, pulsante ⤢ per la mappa completa. Al telefono un dito in verticale scorre la pagina (l'inclinazione resta ferma, si cambia con 3D / Dall'alto), di lato ruota, due dita per zoom e spostamento; al computer la rotella scorre la pagina e lo zoom è con Ctrl + rotella (o il pizzico del trackpad), come nelle mappe incorporate più comuni. La pagina normale non cambia. Codice da incollare nel `README.md`.
- **Direzioni di zoom delle zone lasciate scritte a mano** (`direzioneZoom`): calcolarle in automatico sposterebbe inquadrature che vanno già bene, senza vantaggi per chi usa la mappa. Per una stanza nuova si scrivono solo se lo zoom automatico inquadra male una zona.
- **Rimandati** (cambierebbero qualcosa di visibile): il Laboratorio ha ancora i suoi tavoli e scaffali disegnati a mano, che potrebbero passare a `tavolo()`.
- **Ambiente cloud "mappa-ex-convento"** per le sessioni di Claude Code: uno script di preparazione installa Playwright, Pillow e three.js 0.147.0 in `/opt/three/package`, e le variabili `MAPPA_CDN_LOCALE` e `MAPPA_CHROMIUM` sono già impostate, così gli screenshot funzionano subito anche se jsDelivr è bloccato.
- **L'esterno del convento entra nella mappa, disegnato** (Francesco, con le foto della facciata e le viste dal drone cerchiate in rosso): nuovo ambiente "Esterno" (`stanze/esterno.js`, senza scan) con la facciata rosa e il portone ad arco della zona forni, la terrazza in lastre scure con i parapetti in tufo e i comignoli sopra i forni, il piano alto arretrato con quattro finestre, il tetto della stanza dietro la scala del patio, il vicolo con il parapetto bianco e la piazzetta in pietra chiara; la casa accanto e la chiesa solo accennate e sfumate. Niente foto: forme e colori sono letti dalle foto e ridisegnati con le primitive e texture disegnate.
  - **Si dissolve da vicino** (scelta di Francesco): da lontano e dalla piazzetta la facciata si vede intera; quando la stanza coperta diventa attiva (scheda, numero toccato, vista spostata) o la camera le arriva a meno di 11 m, i pezzi che la coprono spariscono come i muri. Tetti e piano alto spariscono anche nella vista "Dall'alto". Ogni pezzo dichiara cosa copre con `M.esterno(oggetto, ['zona-forni'])`.
  - **Sfuma con lo zoom, tutto insieme** (Francesco: «non mi piace lasciare vuota la stanza quando è selezionata»): non conta più quale stanza è attiva né la distanza dal suo centro. Conta solo quanto la camera è lontana dal punto che guarda: oltre 36 m l'esterno è pieno, avvicinandosi sfuma tutto insieme, a poco a poco, e sotto i 24 m è quasi sparito e si vede dentro (`SFUMA` in `index.html`). Le viste d'insieme delle stanze stanno sotto i 24 m, quella dell'esterno a 35 m. Restano: i tetti spariscono nella vista "Dall'alto"; nella vista "Dentro" sparisce solo ciò che copre la stanza in cui si è; il muro sul vicolo addossato al Laboratorio sfuma solo dal lato della camera.
  - **Navigazione più chiara** (Francesco, dal telefono: «ci sono ancora problemi, migliora l'esperienza di navigazione»). Sul telefono lo schermo è stretto: a parità di distanza si vede molto meno, e i tetti restavano pieni anche quando riempivano lo schermo. Le modifiche:
    - **la sfumatura dipende da quanta mappa entra nello schermo** (metri sul lato corto, `campo()`), non più dalla distanza: pieno oltre 21 m, quasi sparito sotto 15,5 m (`SFUMA`). Così telefono e computer si comportano allo stesso modo;
    - **tetti e terrazze sfumano prima dei muri** (4 m prima), tranne quando è attivo l'Esterno, che deve restare intero;
    - **le volte delle altre stanze** restano un fantasma più leggero (0,1) di quella della stanza attiva (0,25);
    - **doppio tocco o doppio clic** fuori dagli oggetti: la vista si avvicina al punto toccato (`avvicina()`);
    - **il centro della vista non esce dal convento** (`LIMITI`), così spostando la mappa con due dita non la si perde; zoom indietro fino a 46 m, e la vista d'insieme dell'Esterno è a 40 m perché l'edificio si veda intero anche sul telefono.
  - **La facciata rosa del patio verso il Laboratorio si comporta come l'esterno** (Francesco: «è sparita questa facciata»): prima era un muro della stanza del patio e spariva sempre quando stava tra la camera e il Laboratorio attivo, anche da lontano. Ora, con le sue finestre, è un pezzo esterno in modo `'muro'`: da lontano è intera, sfuma con lo zoom quando sta dal lato della camera. Nella vista "Dentro" i pezzi in modo `'muro'` restano pieni.
  - **Il tetto a destra dei forni è chiuso come la terrazza dietro la scala** (Francesco: «chiudila speculare»): niente più sfumature verso la chiesa. In fondo l'edificio del Laboratorio arriva fino alla lesena (`x = -10,97`) con il suo tetto; verso il patio c'è un parapetto in tufo; verso la chiesa, che non è disegnata, un muro rosa fino al rialzo, e il fianco alto dell'edificio del Laboratorio.
  - **Finestre e altezza dell'edificio del Laboratorio rifatte sulla foto frontale dal drone** (Francesco: «più distanziate, con quella più piccola sotto, rivedi proporzioni e dimensioni»). La foto mostra circa 8 m dalle terrazze alla cima, quindi l'edificio arriva a **15 m** (prima 12). Ci sono quattro colonne: sopra la terrazza dietro la scala (`x = 1,85`), quella del patio (in `patio.js`) e due a 1,7 m l'una dall'altra sopra il tetto a destra dei forni (`x = -8` e `-9,68`). In ogni colonna ci sono due piani di finestre di circa 1 × 2,1 m, con la cima a 9,9 m e a 13,6 m. Al piano basso, nella prima e nella terza colonna, ci sono porte finestre sulle terrazze. Nella colonna del patio resta la finestrella piccola tra la porta e il primo piano. La facciata del patio resta piena quando la camera è dentro il patio (`dentroDi`). Corretto un errore: gli oggetti sfumati in modo `'muro'` calcolavano la loro posizione prima che la stanza fosse al suo posto, e le finestre non sfumavano con il muro.
  - **Il muro lungo il vicolo prosegue quello obliquo del Laboratorio** (circa 18°): passa esattamente per lo spigolo esterno dei forni, ed è così anche nelle viste dal drone; tra il muro della scala del patio e il vicolo c'è la stanza dietro la scala (solo il tetto).
  - **Correzioni di Francesco** (foto del portone, della facciata e delle finestre dal patio): l'edificio alto non sta sopra i forni, è quello del **Laboratorio** (terra e due piani): la sua facciata è quella rosa del patio, alzata fino a 12 m con le finestre in colonna sopra P3, e prosegue molto verso destra, sfumando sulle stanze non ancora disegnate. Tolta la chiesa (sembrava una facciata fantasma): la facciata sfuma piano, sempre dello stesso rosa. Tutto l'esterno e la facciata del patio usano la stessa **pietra leccese intonacata di rosa** (`TX.rosa`: grana fitta e corsi di conci appena visibili, niente chiazze). Portone a doghe con la porticina fino alla traversa e la finestrella quadrata che è un buco (anche da dentro). Marcapiano lungo tutta la facciata e sul fianco del vicolo; vicolo che sfuma, senza parapetto; terrazze più chiare e con i rialzi tutto intorno.
  - **Sagrato, vicolo e portone rifatti sulle foto dal drone** (Francesco): davanti alla facciata un sagrato di lastre chiare in file (con tombini, griglia e cordolo) e la strada in asfalto davanti; vicolo in asfalto scuro con un muretto intonacato continuo dall'altra parte (non a blocchi). La facciata finisce con la lesena in pietra chiara a destra della finestra (posizioni di finestra, pluviale, citofono e vaso misurate sulle foto). Il **portone è nel logo**: texture a doghe disegnata ad alta risoluzione (coste, venature, vernice consumata, chiodi, piastrina bianca).
  - **Profilo di sagrato e asfalto, gradone e luci** (foto annotate di Francesco): il gradone triangolare all'angolo è lungo 2,25 m (dallo stipite allo spigolo), quindi il muro sul vicolo è più spesso e lo spigolo sta più fuori di quanto dava il solo filo interno; il bordo del sagrato segue il profilo delle foto (gradone, tratto parallelo, diagonale con il muretto); quattro luci a terra dal gradone alla lesena.
  - **Sagrato più profondo** (Francesco: «almeno 5 metri davanti all'ingresso»): misurato confrontando la vista dal drone con la stessa inquadratura del modello. Il bordo parte dalla punta del gradone, scende in diagonale (quasi nella direzione del vicolo) e curva fino a 6,2 m davanti al portone; poi il tratto parallelo e il blocco di pietra. Spigolo sul vicolo a `x = -0,3`, lesena a `x = -10,97`.
  - **Il muro rosa del vicolo continua dietro il Laboratorio** e dietro la stanza accanto (quasi speculare, da aggiungere): accanto al Laboratorio non sparisce quando il Laboratorio è attivo (è la stanza di partenza), ma solo quando sta tra la camera e la stanza.
  - Misure dell'esterno **stimate** dalle foto (facciata circa 7,3 m fino alla terrazza, piano alto fino a circa 11 m): da correggere con Francesco se serve.

## 15. Come lavora Francesco (utile per le prossime sessioni)

- Usa soprattutto il **telefono**: tutto va controllato anche su schermo stretto.
- Dà feedback con **screenshot annotati a mano** (X per togliere, cerchi e frecce per spostare): vanno letti con attenzione all'orientamento della stanza.
- Preferisce **controllare lui i dettagli** (contenuto dei ripiani, testi, porte) e vuole che tutto sia **facile da aggiornare**, da lui e dagli altri soci.
- Lingua dell'interfaccia e dei documenti: **italiano**.

## 16. Decisione: si passa allo stile realistico (14 dicembre 2026)

Francesco ha provato il metodo della skill `scan-to-threejs` di Wes Bos sulla cucina di casa, in una chat con Claude: scan con l'app **3D Model Anything**, modello misurato, confronto con le foto dallo stesso punto di vista, quadri raddrizzati dalle foto, texture CC0 in scala reale e occlusione ambientale. Visto il risultato, ha scelto di **portare anche la mappa del convento al realistico** (prima: stile illustrato a contorni su carta, §8).

Perché: l'app salva ogni foto con la posizione della camera, e questo permette di misurare e verificare ogni oggetto sulle foto vere. Lo stile illustrato era nato anche perché con Polycam si avevano solo le forme.

Cosa resta valido: niente foto 360° né foto proiettate sull'intera stanza (§4), niente persone riconoscibili, testi in `contenuti/*.json`, mappa unica, interazione com'è.

Come procedere: una stanza alla volta, a partire da una stanza di prova concordata con Francesco, rifatta con il metodo di `docs/METODO-SCAN.md` (meglio con un nuovo scan fatto con l'app). Le altre restano illustrate finché non vengono rifatte. Il primo passo tecnico probabilmente è aggiornare three.js dalla 0.147 a una versione con `GTAOPass` e AgX: va concordato, perché tocca il motore.


## 17. Strumenti

- **Skill `scan-to-threejs`** (Francesco, dicembre 2026): copiata in `.claude/skills/scan-to-threejs` dal repository pubblico `wesbos/3d-model-anything` (licenza MIT, vedi `PROVENIENZA.md` nella cartella), così è disponibile in ogni sessione. Se ne usa il metodo: misure dalla scansione, confronto con le foto dalla stessa inquadratura, correzione delle differenze più grandi e poi di nuovo. Il suo visualizzatore (TypeScript, Vite, three.js 0.186) non sostituisce il motore della mappa: cambiare motore sarebbe un passo da concordare.
- **Tutta la cartella `data/` resta in locale** (`.gitignore`, 14 dicembre 2026): fotogrammi dei video, scan, texture scaricate e prove. Prima erano esclusi solo `data/captures-in/`, `data/scans/` e `data/captures/`; Francesco chiede che fotogrammi e foto personali non vadano mai su GitHub. Le texture che finiranno nella mappa andranno copiate in una cartella pubblicata (da decidere con il piano del Laboratorio), dopo averle controllate.
- **Domini dell'ambiente cloud "mappa-ex-convento"**: aggiunti ambientcg.com, acg-download e acg-media.struffelproductions.com, polyhaven.com, api.polyhaven.com, dl.polyhaven.org, cdn.polyhaven.com e cdn.jsdelivr.net. GitHub, npm e PyPI erano già raggiungibili. I domini consentiti nelle impostazioni di claude.ai valgono per le chat, non per questo ambiente.

## 18. Stile realistico: giri 1–69 (14–19 dicembre 2026)

Il dettaglio dei giri dalla prova del patio al giro 69 è in `docs/PERCORSO-archivio.md` (cercarci dentro con grep, non leggerlo tutto). Le decisioni che restano valide sono nelle regole di CLAUDE.md, nelle schede `docs/stanze/` e nei giri qui sotto.

I giri 70–129 (19–23 dicembre) sono anch'essi in archivio dal giro 142: prima di cambiare una parte, cercane il nome lì con grep.

### Giro 130 — le cose di lavoro del Laboratorio con le forme vere (23 dicembre 2026)

Francesco: «è fluida, continua con l'aspetto delle stanze». Guardate da vicino, le cose del Laboratorio erano le più «disegnate» della mappa: stampi come cubi, barattoli come cilindri.

- **Rifatti con `pezzi()`, come il Deposito** (`arredi()` in `prova/stanze/laboratorio.js`): stampi in gesso in due metà con la giunta, il foro di colata e qualche cinghia; barattoli con tappo ed etichetta; secchi veri con il manico; tornietti; vaschette con coperchio; latte, spugne, buste e bombolette; pennelli, mirette e spatoline; bidone dell'argilla; morsetti a vite; scaffali zincati a bulloni.
- **Posti, ingombri, zone e testi non cambiano.** Quanti pezzi e di che colore sta ancora nelle scelte di prima; i particolari (giunte, etichette, cinghie) sono verosimili, non copiati uno per uno dalle foto.
- **Pezzi:** 795 in tutta la mappa (856 al giro 125, prima degli sgabelli), perché ogni zona e ogni ripiano è una mesh sola. Triangoli 728 000 → 790 000, geometrie 23,7 → 28 MB, compresi gli sgabelli del giro 126. Programmi 111, sempre 14 texture al massimo.
- **Toccati:** nove ripiani e quattro zone. Ogni ripiano apre la sua scheda e si accende da solo.
- **Luce del giorno che non si ricalcolava più** (segnalata al giro 126): `tools/esporta_luce_sala.js` esportava anche i pannelli invisibili delle porte (giro 120) e il volume dei solai (giro 121), che chiudevano la sala. Ora li salta. Il giorno **non è stato ricotto**: quello che c'è va bene, e ricuocerlo cambierebbe l'aspetto.
- Mappa vecchia identica (tiene le forme di prima), la gatta non cade, pagina della serata non toccata.

### Giro 131 — il Laboratorio come nelle foto, e le luci a terra e il faro di notte (23 dicembre 2026)

Francesco ha mandato sedici foto del Laboratorio («Foto lab») e tre di notte («Luci perimetrali e faro»). Sono solo riferimento: non stanno nel progetto.

- **Rifatti dalle foto** (`prova/stanze/laboratorio_arredi.js`, file nuovo: `laboratorio.js` era troppo lungo): torretta dei kit, spianatrice, i due torni, la cassa audio, tutti i tavoli, bidoni della differenziata, modulo sinistro degli scaffali, morsetti, seghe, piatti e luci d'emergenza a muro.
- **Tavoli:** stessi oggetti e stessi ingombri dello scan, cambia solo la geometria (lastra sottile, fascia, zampe quadrate da 8,5 cm, traverse e listelli). La zona 3–4 sono **due tavoli affiancati**, marmo su cavalletti e granito grigio su zampe; il piano della 6–7 è pietra giallina, non marmo bianco. Corretti i testi.
- **Tornio alto:** nelle foto i bordi rialzati stanno **lungo l'incavo**, non sui lati verso P4 e P3 come diceva la scheda. Vale la foto.
- **Torretta:** i nastri sui cassetti sono bianchi: i nomi delle persone non si scrivono nel modello.
- **Scaffale sinistro:** ripiani e testi dalla foto (attrezzi, dischi, tornietti, engobbi, materiali vari); «Barbottine» non si vedeva e il titolo è tolto. Nelle foto si vede un solo scaffale: gli altri due restano finché Francesco non dice il contrario.
- **Lampade a terra (cinque):** alle quattro che c'erano si aggiunge quella davanti all'ala. Lavano il muro dal basso con un conto dentro ai materiali (`radente()` in `prova/stanze/esterno.js`), non con luci vere: ognuna sarebbe costata a tutti i materiali della mappa. Vale solo per facciata, chiesa e ala, dalle 18 alle 7.
- **Faro sul palo:** più bianco, più largo e più rivolto a terra, con il bordo sfumato; sempre con il muretto alle spalle (giro 119). L'ala e il muretto li prende quasi di taglio, quindi il loro chiarore sta nello stesso conto delle lampade.
- **Peso:** 761 pezzi (795), 853 000 triangoli (790 000), 32,9 MB di geometrie (28), 110 programmi, sempre 14 texture. Mappa vecchia uguale, la gatta non cade.

### Giro 132 — un solo scaffale nel Laboratorio (23 dicembre 2026)

Francesco: «Ne è rimasto uno, spostato a lato come nel modello della stand up. Solo lo scaffale».

- **Resta lo scaffale con le cose della sua foto,** contro la parete sud nell'angolo con quella est e girato verso la sala, dove lo mette la pagina della serata (centro x 3,79). Nient'altro della serata è passato nella mappa. Via gli altri due, con smalti, buste e spugne.
- **Verso:** nella foto del Laboratorio del 23 dicembre sembra appoggiato alla parete est; vale quello che dice Francesco.
- **Ombra rimasta sul muro:** la luce del giorno è precalcolata e teneva l'ombra dei tre vecchi scaffali. Ritoccate solo quelle celle, con i valori di quelle attorno: il resto della sala non cambia.
- **Motore:** un modulo realistico può dare `etichette`, `direzioneZoom` e `visteZona` sue, senza toccare la mappa vecchia. Uno scaffale senza modulo si chiama solo «Scaffale».
- **Testi:** la mappa vecchia disegna ancora tre scaffali e legge lo stesso file, quindi `centrale` e `destro` restano in `contenuti/laboratorio.json`; la descrizione della zona 8 ora parla di uno.
- **Totore:** il posto preferito è in cima allo scaffale nuovo; ci arriva dal tavolo del grès (provato).

### Giro 133 — le pareti del Laboratorio, il battiscopa e i sacchi (24 dicembre 2026)

Francesco: «continua con l'aspetto delle stanze». Guardate da vicino tutte e quattro: i punti più «disegnati» erano le cose appese ai muri del Laboratorio e i sacchi sfaccettati un po' ovunque. Rifatti dalle stesse foto del 23 dicembre.

- **P3:** telaio di legno scuro e anta a vetri aperta verso il patio, con il maniglione rosso. Le pareti del passaggio sono di intonaco chiaro, non rosa.
- **Parete del patio** (`prova/stanze/laboratorio_muri.js`, file nuovo): bacheca, rastrelliera di filo con i rotoli infilati nei ganci, estintore, quadro elettrico, pulsante d'allarme, cartelli, maschera, piatto traforato, disegni a china. Ora si dissolve insieme alla parete: prima, guardando da fuori, restava sospesa in aria.
- **Parete nord:** i due attrezzi con il manico arancione erano palanchini, non seghe: corretti forma e testo. Aggiunti la tavola dipinta, due schizzi, la squadra azzurra e altre lastre appoggiate.
- **Pannello accanto a P1:** mani di calce in verticale, truciolo e fascia sporca in basso, al posto delle macchie squadrate.
- **Fogli e cartelli** sono in un'immagine sola disegnata dal codice: una texture al posto di cinque. Niente nomi, volti o marchi: tavola, maschera e manifesto sono inventati, simili solo nei colori. La kefiah e il quadretto restano fuori, come deciso.
- **Battiscopa** di pietra bruna, come nel Deposito. **Piastrelle** da 40 cm (misura di Francesco, erano 42) con le fughe sottili e scure al posto di quelle bianche; vale anche per il Deposito.
- **Sacchi e buste** di tutte le stanze (`p.s()` in `prova/attrezzi.js`): pieghe morbide. `carta: true` tiene gli spigoli di prima, per la scultura accartocciata del Deposito.
- **Peso:** 719 pezzi (741), 865 000 triangoli (834 000), 112 programmi (110), sempre 14 texture. Totore passa dalla P3 aperta, in tutti e due i versi.

### Giro 134 — la luce del Laboratorio, punto per punto (24 dicembre 2026)

Francesco ha chiesto che cosa separa la mappa da un modello iperrealistico; la voce più pesante è la luce. «Parti dalla luce del Laboratorio».

- **Prima:** un solo volume in bianco e nero a passi di 20 cm. Le ombre sotto i tavoli e negli angoli non c'erano, e niente prendeva il colore di ciò che aveva accanto.
- **Adesso:** pavimento, muri, volta e piani dei tavoli hanno una **mappa di luce** a colori, un punto ogni 2 cm circa (`prova/texture/lab_luce.webp`): giorno, sera rimbalzata e ombre dei faretti. Gli oggetti leggono un volume da 10 cm, con otto volte i punti di prima.
- **Nessuna luce in più** e nessuna ombra in più per il telefono: è una texture sola, letta solo da quei materiali.
- **Come si calcola:** `tools/luce_sala.js` prende dalla pagina la sala com'è, con i colori veri; `tools/luce_sala.c` tira i raggi (Embree); `tools/luce_sala.py` scrive le immagini. Dove stanno le superfici è in `prova/stanze/laboratorio_luce.js`, letto sia dalla pagina sia dal calcolo.
- **Se si sposta un mobile grande va rifatta.** Finché non lo si fa, un piano spostato torna da solo a una luce media, ma la sua vecchia ombra resta a terra.
- **Regolazioni a occhio:** la quantità di luce a metà sala è quella di prima; del colore dei rimbalzi di giorno ne resta meno di metà, perché il rosso del patio, preso tutto, tingeva i muri come nessuna foto mostra (la fotocamera lo toglie). Contrasto un po' più alto. Le cromature di sera non sono più bianche.
- **Texture:** i muri erano saliti a 15 su 16; tolta la lettura del volume dai materiali che hanno la mappa di luce, il massimo è di nuovo 14. Pezzi, triangoli e programmi non cambiano.
- Il Deposito resta con il suo volume: gli stessi attrezzi gli si possono applicare, se piace.

### Giro 135 — i materiali del Laboratorio visti da vicino (24 dicembre 2026)

Francesco: «prima materiali e poi deposito». Dopo la luce, è la cosa che si nota di più.

- **Pietre dei tavoli disegnate da zero** (`tools/pietre_lab.py`), guardando le foto: Carrara con le vene sottili tutte in un verso, granito beige a onde (zona mista), nero e grigio con fiamme rosa (zona gesso), sale e pepe (metà destra della zona stampi), crema a macchioline (argilla e grès). Prima erano marmi simili di ambientCG. Ogni tavolo mostra un pezzo diverso, e lo spigolo è smussato di 3 mm. Nessun punto viene dalle foto: niente licenze e niente luce del flash dentro l'immagine.
- **Finestre e porta che si specchiano** nel marmo e un poco nel pavimento, di giorno: non è una ripresa a 360° (che sul telefono non parte, giro 96) ma un conto sul rettangolo dell'apertura, sfumato con la ruvidezza (`specchi` in `cotta()`, `prova/attrezzi.js`). Non sa se in mezzo c'è un mobile.
- **Legno:** la stessa tavola di ambientCG a definizione doppia, vena più netta e in rilievo, meno arancio, ingrigito e sporco in basso.
- **Muri:** grana fine sopra il rilievo del rullo, crepe sottili, schizzi d'argilla fitti dietro ai torni. **Pavimento:** marmorizzatura meno forte, velature di argilla e gesso dove si lavora. **Volta** più grigio-verde.
- **Tinta di giorno sui muri:** abbassata ancora (0,3), restava rosata dietro ai torni.
- **Peso:** pezzi, triangoli e programmi come prima, 14 texture al massimo; 480 KB di immagini in più.

### Giro 136 — la stessa luce nel Deposito (24 dicembre 2026)

- **Mappa di luce anche nel Deposito** (`prova/texture/dep_luce.webp`): corridoio, pedane e loro fronti, muri, volta, parapetto, gradini. Prima gli scaffali non facevano ombra a terra e sotto i tavoli era chiaro come sopra. Gli oggetti leggono un volume da 10 cm.
- **Attrezzi in comune:** come funzionano le carte è in `prova/stanze/carte_luce.js`; ogni sala ha il suo elenco (`laboratorio_luce.js`, `deposito_luce.js`). Nel Deposito i riquadri dell'immagine si sistemano da soli. `tools/luce_sala.js cartella raggi [laboratorio|deposito]` vale per tutte e due; tolti `cuoci_volume_sala.py` ed `esporta_luce_sala.js`, che non servono più.
- **Luce della sala accanto:** dalle porte P1 e P2 ogni sala riceve un chiarore fisso dell'altra, non un calcolo unico delle due.
- I faretti del Deposito restano accesi anche di giorno, come nelle foto.
- **Muri del Deposito** con la grana fine a due scale, come nel Laboratorio.
- **Volta del Laboratorio:** al giro 134 per un verso delle normali leggeva ancora la luce media; ora legge la sua mappa.
- **Peso:** 719 pezzi, 112 programmi, 14 texture al massimo, come prima.

### Giro 137 — luci e ombre della zona forni (24 dicembre 2026)

Francesco: «Parti da luci e ombre». Di giorno sotto i forni e i tavoli non c'era ombra; di sera le ombre erano nere e tutto il resto piatto.

- **Mappa di luce** (`prova/texture/forni_luce.webp`) per pavimento, muri e volta, e volume da 10 cm per gli oggetti, con gli stessi attrezzi di Laboratorio e Deposito. Di giorno la luce entra da arco, porticina e finestrella e rimbalza con i colori veri; di sera viene dalle quattro applique, come tubi da 40 cm: ombre morbide.
- **Dieci luci in meno in tutta la mappa.** Applique verso il basso (4, con le ombre), verso l'alto (4) e riempimento (2) erano luci di three.js: ogni oggetto di ogni stanza le calcolava. Ora la luce verso il basso è un conto nei soli materiali della stanza, il resto è nel calcolo. **Le luci con le ombre passano da 8 a 4** (sole, faretto del patio, le due che escono da porticina e arco): si liberano quattro posti.
- **Restano com'erano** il sole vero con le sue ombre e le due luci di sera verso piazzale e patio (giri 91–94, approvate da Francesco).
- **Tolto il rimedio del giro 120:** le luci di riempimento passavano il muro e accendevano la pietra del portone, che di sera si scuriva apposta. Non ci sono più.
- **Che cosa si perde:** di sera, nella zona forni, Totore non fa più ombra con le applique: quelle ombre sono calcolate prima.
- La zona forni nella mappa è girata di 90°: `luceFaretti({ruotata:true})` riporta normali e direzioni nella sala.
- **Peso:** texture al massimo da 14 a 10 per programma, 117 programmi (112). Nella prova senza scheda grafica il Laboratorio di sera si disegna in circa 0,32 s invece di 0,39; la zona forni poco meno di prima. Sull'iPhone non è misurato.
- Tolti `cuoci_volume_rimbalzi.py` e il volume del giro 84.

### Giro 138 — la luce del faro attenuata e tagliata (24 dicembre 2026)

Francesco, con una mezza luna disegnata sulla vista dall'alto di sera: «Attenua e taglia questa luce». Al giro 131 il faro era diventato troppo forte e passava oltre il muretto: accendeva il prato e gli alberi dietro.

- **Sagoma:** la luce vale solo dentro una mezza luna di circa 7 m, con il lato dritto sul muretto e il bordo tondo sfumato (`FARO()` in `prova/stanze/esterno.js`, data alla luce con `colorNode`). È un conto sulla posizione: nessuna ombra e nessuna texture in più. Dietro il muretto, sulla chiesa e sul totem non arriva più niente.
- **Più debole:** meno di un terzo di prima (0,24 invece di 0,8); in proporzione anche il chiarore del faro su ala e muretto.

### Giro 139 — le porte aperte restano finché c'è il muro (24 dicembre 2026)

Francesco: porticina del portone e porta a vetri del Laboratorio vanno bene aperte, ma si vedevano da una parte sola; devono sparire solo insieme ai rispettivi muri.

- **Perché sparivano:** il muro ha due facce, una per stanza (portone: sala dei forni e facciata; P3: Laboratorio e facciata del patio). La porta seguiva solo la faccia della sua stanza: guardando dall'altra parte quella faccia si toglie, la facciata resta e il vano rimaneva senza porta.
- **Regola nuova:** `M.infisso(oggetto, nome)` nel motore. La porta resta finché si vede almeno una delle facce segnate con `userData.vano = nome`, e se ne va quando sono sparite tutte e due. Vale anche per lo sportellino della finestrella.
- **Porticina come nel video di Francesco:** aperta poco oltre la perpendicolare, con le doghe verticali della faccia esterna verso il vano (prima aveva i riquadri interni su tutte e due le facce).
- **P3:** legno un po' più chiaro e caldo, come nella foto.

### Giro 140 — forni, cabina e compressore come nel video (24 dicembre 2026)

Francesco ha mandato un video della zona forni senza persone, uno del patio, la registrazione dello scan e la foto del portone da dentro: «usa queste altre immagini/video come reference». Sono solo riferimento, non stanno nel progetto.

- **Rifatti da zero** in `prova/stanze/forni_arredi.js`, una mesh per zona (`pezzi()`): i tre forni con i loro supporti e i refrattari sotto, la cabina a spruzzo, il compressore, il tavolino della smaltatura, l'angolo degli scarti accanto al portone.
- **Cabina:** al giro 76 era sul modello di un'altra cabina indicata allora da Francesco. Ora è quella vera del video: telaio azzurro, fianchi di policarbonato, lampada rossa, vasca su rotelle, turbina blu con il motore sopra, lavagnetta arancio e foglio con l'elenco.
- **Nuovi:** pila di secchi col coperchio arancio con la smerigliatrice, manici dei secchi, sacco lungo di plastica, quadro delle prese, vecchio quadro nel muro, cartello dell'estintore, lastre grigie nell'angolo.
- **Marchi e scritte** non riportati: targhette con righe.
- **Muri lunghi** riportati allo stesso crema della testata del portone: erano fotografati con una luce più calda e di giorno venivano marroni.
- **Mappa di luce della sala** ricalcolata con i mobili nuovi e i muri più chiari.
- **Peso:** 646 pezzi invece di 721 e 922 000 triangoli invece di 865 000; 10 texture al massimo, come prima.

### Giro 141 — scaffali e tavoli della zona forni come nel video (24 dicembre 2026)

Francesco: la zona forni del giro 140 è fluida, «continua con gli scaffali e i tavoli dei forni».

- **Rifatti** in `prova/stanze/forni_scaffali.js`, una mesh per zona: scaffali degli smalti (6), tavoli di appoggio (7), scaffali dei pezzi (8), tavoli dell'infornata (9). Prima gli oggetti erano messi a caso; ora ogni cosa sta sul ripiano dove si vede nel video: coralli, portacandele, tazze, ciotole, cono, anfora, testa con i codini, vaso con i baffi, angeli rosa, sacchi, terracotta da infornare, secchi e vaschette di smalto con l'etichetta rossa.
- **Nuovi:** cartello giallo sulla porta a doghe (scritte solo accennate), ombrello sul portone, matassa di filo, borsa di tela, bidone rosso, pedana sotto il tavolo d'ardesia.
- **Tolti i 14 modelli** di Poly Haven e Sketchfab del giro 80 (3,1 MB nel progetto): non servono più, un'attesa in meno all'apertura.
- Le sculture sono semplificate: si riconoscono, non sono copie.
- **Mappa di luce** ricalcolata con gli scaffali nuovi.
- **Peso:** 570 pezzi (646 al giro 140), 834 000 triangoli (922 000), 10 texture al massimo; geometria 44 MB (38).

### Giro 142 — la mappa parla con il gestionale (24 dicembre 2026)

Dopo la revisione generale del gestionale Francesco ha chiesto di migliorare tutto, mappa compresa.

- **Schede dei forni:** toccando il forno rosso, bianco o blu compaiono stato, primo giorno con posti liberi e il pulsante «Prenota un posto», che apre l'app Forni. Codice in `nuova/gestionale.js`, forno di ogni zona in `contenuti/zona-forni.json` (`"forno"`). Il gestionale manda solo stato, posti e gradi: mai nomi o importi. Se non risponde resta il pulsante.
- **Quarto forno:** nel gestionale c'è anche il forno grande, che nella mappa non è disegnato. Da chiedere a Francesco dove sta.
- **Indirizzo principale:** `index.html` porta alla mappa nuova; la vecchia si apre con `?vecchia` e resta per le cornici già incorporate (`?embed`).
- **Memoria offline:** il `sw.js` del sito principale (app Bar e Forni) non tocca più i file della mappa.
- **Documenti:** giri 70–129 in archivio.

### Giro 143 — lo Studio, in prova (24 dicembre 2026)

Francesco ha mandato lo scan dello Studio, la stanza oltre la P4. Prima stanza fatta con lo scan 3D Model Anything partendo da zero.

- **Costruito** tutto in codice, senza modelli scaricati: volta a padiglione con la lunetta della finestra, arco con le colonnine sulla P4, due nicchie, bancone di truciolato con i rosoni, frigo, scrivania, tavolo con le sedie rosse, nicchia grande con le sue cose. Misure e stime in `docs/stanze/studio.md`.
- **Allineato con la P4:** la stanza è girata di 180° rispetto al Laboratorio. Dalla P4 si vede l'una dall'altro e si passa camminando con lo zoom.
- **In prova:** si vede solo con `?stanza=studio` o `?studio=1`. Perché: i soci non devono trovarla prima che Francesco l'abbia guardata. Senza quell'indirizzo la mappa è quella di prima (570 pezzi).
- **Muri che entravano nella stanza:** il muro alto verso il palazzo e il palazzo stesso, disegnati quando lo Studio non si conosceva. Con lo Studio acceso si aprono in basso; da fuori non cambia niente.
- **P4 più grande** con lo Studio acceso: 1,28 × 2,31 m, misura dello scan nuovo.
- **Tolto il bidone nero** (Francesco: era lì solo temporaneamente).
- **Peso con lo Studio:** 601 pezzi (570 senza), 896 000 triangoli (834 000), 10 texture al massimo per programma, nessuna luce in più.

### Giro 144 — lo Studio nella mappa di tutti, disposizione nuova, apertura più leggera (24 dicembre 2026)

Francesco: lo Studio va bene, ma «ci mette un'eternità a caricare»; unirlo alla mappa, con la nuova disposizione di Studio e Laboratorio (sedici foto, solo riferimento) e più veloce.

- **Studio in `AMBIENTI`:** via la condizione `?studio=1`. I tetti del Laboratorio coprono anche lui, così da fuori non si disegna.
- **Disposizione nuova** delle due stanze: posti e misure in `docs/stanze/studio.md` e `docs/stanze/laboratorio.md`. Luce delle due sale ricalcolata.
- **Perché era lento:** ogni materiale di ogni stanza calcolava tutte e cinque le luci della mappa, con quattro ombre, anche dove non arrivano. Ora ogni modulo dice quali gli servono con `soloLuci` (`'sole'` e i nomi dati a `faretto()`): Laboratorio e Deposito solo il sole, Studio nessuna, le altre le loro. Chi aggiunge una luce deve darle un nome e metterla in `soloLuci` delle stanze che la ricevono.
- **Faretti delle sale** in un ciclo (`luceFaretti`) invece che ripetuti per esteso in ogni programma.
- **File di Studio e zona forni** chiesti subito all'apertura, non uno dopo l'altro.
- **Misure sul telefono simulato, senza scheda grafica:** testo dei programmi 2,8 MB invece di 3,6 pur con una stanza in più; 9 texture al massimo invece di 10. Aprendo dallo Studio: prima vista 3,5 s (era 4,2), tutto pronto 27 s (era 33). Le immagini di patio, forni e facciata sono uguali a prima. Da provare sull'iPhone di Francesco.
- **Peso:** 596 pezzi, 918 000 triangoli.
- **Provato e lasciato:** comprimere i modelli delle piante del patio (circa 1,5 MB in meno, ma arrivano dopo che la mappa si vede e si rischia di rovinarli).

### Giro 145 — si costruisce solo la stanza che si apre (24 dicembre 2026)

Francesco: lo Studio «è ancora lento ad aprirsi». Provato con il telefono simulato rallentato (processore 4 volte più lento, rete da 12 Mbit, niente in memoria): 9,3 s aprendo dallo Studio, e metà se ne andava a costruire tutte e sei le stanze prima di mostrare la prima.

- **Una stanza alla volta** (`costruisciStanza` in `nuova/motore.js`): si costruisce e si mostra quella da cui si parte, poi le altre dalla più vicina al punto guardato. L'esterno parte insieme al patio, perché la facciata alta è un muro del patio. Il gioco della gatta le vuole ancora tutte subito.
- **Luci riservate** (`riservaLuci` in `prova/attrezzi.js`): le luci dei `faretto()` esistono spente fin dall'inizio, con la mappa delle ombre già della misura giusta; altrimenti ogni stanza che arriva farebbe rifare i programmi. Una luce nuova va aggiunta a quell'elenco, oltre che a `soloLuci`.
- **Trame disegnate (`TX`)** solo quando servono.
- **Elenco dei moduli di three.js** in cima alla pagina, prima dei file chiesti in anticipo.
- **Luce riflessa del patio** (`riflesso`) rimessa in `soloLuci`: al giro 144 era rimasta fuori.
- **Tempi** in fondo alla pagina, accanto al motore grafico: aperta in…, completa in…
- **Risultato nella stessa prova:** Studio 4,1 s (era 9,3), pagina iniziale 6,0 s (era 9,9). Il resto della mappa, che si prepara mentre la si usa, nella prova finisce più tardi (38 s invece di 27). Viste di giorno e di sera confrontate con il giro 144: uguali. Da provare sull'iPhone di Francesco.

### Giro 146 — ogni programma grafico si prepara una volta sola (24 dicembre 2026)

Francesco: «è ancora lento ad aprirsi». Sul suo iPhone la riga in fondo alla pagina dice: aperta in 5,6 s, completa in 87,0 s. Prova nuova: una scheda WebGPU finta, che conta i programmi grafici chiesti al telefono. Il processore da solo finisce in 12 s: il resto sono i programmi. Aprendo dallo Studio erano 92, e più di metà fermavano la mappa.

- **Programmi buttati e rifatti:** quando arrivava una stanza cambiava la chiave delle luci e three.js scartava i programmi già pronti. Due cause: l'ordine delle luci (ora fisso in `LUCI`) e la sagoma del faro del piazzale messa dopo (ora `sagome` nel modulo, data prima del primo disegno con `sagomaLuce`). **Regola: dopo il primo fotogramma non cambiare l'ordine, il numero, le ombre o il `colorNode` delle luci.**
- **Preparazione che non serviva:** la camera non guardava ancora la stanza, quindi quasi niente veniva preparato, e il livello di disegno (`_callDepth`) era diverso da quello vero. Tutto si rifaceva al primo fotogramma, bloccandolo.
- **Una preparazione alla volta** (`rp.prepara` ha una fila): three.js non ne regge due insieme.
- **Muri in comune e modelli che arrivano tardi** si vedono solo a programmi pronti.
- **Ciò che è fuori dall'inquadratura** si prepara dopo, in sottofondo, a mappa completa.
- **Luci dell'esterno:** via quelle del patio (`patio`, `riflesso`), che lì non cambiano niente nemmeno di sera.
- **Modelli compressi** con meshopt: 5,3 MB → 1,9. Non `weed_plant_02`: il patio usa le sue foglie una per una e la compressione le rendeva enormi.
- **Tempi stanza per stanza** nella riga in fondo alla pagina.
- **Risultato con la scheda finta** (processore 3 volte più lento, 0,3 s per programma): Studio completo in 18 s invece di 27, pagina iniziale in 24 invece di 40. Il codice dei programmi che fermano la mappa scende da 1734 a 149 KB dalla pagina iniziale. «Aperta in» sale di circa un secondo e mezzo, perché ora conta anche la preparazione che prima bloccava subito dopo. La scheda finta non dice i tempi veri: da provare sull'iPhone.

### Giro 147 — l'edificio si vede subito, il resto arriva a pezzi (25 dicembre 2026)

Misura di Francesco con il giro 146, aprendo dall'esterno: aperta in 2,1 s (era 5,6 dallo Studio), completa in 31,4 (era 87,0). Ma il patio da solo prendeva 24 s, e Studio, Laboratorio e Deposito 1 o 2.

- **Perché:** l'iPhone impiega circa un secondo per ogni programma grafico che non ha mai visto, poi lo tiene in memoria. Nel patio erano 25 nuovi (il giro 146 li aveva cambiati), in Studio, Laboratorio e Deposito nessuno. Quindi chi apre la mappa per la prima volta, o dopo una modifica ai materiali, aspetta molto di più: circa 110 programmi. **Regola: ogni programma in meno vale un secondo alla prima apertura.**
- **A pezzi** (`rp.preparaAPezzi` in `prova/attrezzi.js`): i materiali restano spenti e si accendono pochi alla volta, da quelli che occupano più schermo. Prima edifici e pavimenti, poi prati e alberi. La mappa si mostra quando è pronto poco più di metà di ciò che riempie lo schermo.
- **Se i programmi sono già in memoria** i gruppetti raddoppiano e si apre come prima.
- **Risultato con la scheda finta**, che ora li fa uno alla volta come l'iPhone: dalla pagina iniziale si apre dopo 21 programmi invece di circa 50. Il tempo per completare tutto non cambia.
- **Riga in fondo alla pagina:** anche il numero dei programmi.
- **Scheda della stanza:** nelle caratteristiche il nome non finisce più sotto il testo lungo (visto nella foto di Francesco).

### Giro 148 — link di prova per la prima apertura (25 dicembre 2026)

Francesco: come sapere dal proprio telefono quanto aspetta chi non ha mai aperto la mappa? L'iPhone tiene in memoria i programmi grafici già fatti, a quanto pare anche in navigazione privata. Con `?primavolta=1` i numeri nei programmi cambiano di pochissimo a ogni apertura (meno di un decimillesimo: non si vede), così per il telefono sono tutti nuovi. In navigazione privata anche i file si scaricano da capo. La mappa normale non cambia.

### Giro 149 — l'edificio intero da subito, e WebGL2 sugli iPhone (25 dicembre 2026)

Misure di Francesco sul suo iPhone, aprendo dall'esterno:

| Motore | Prima volta: aperta / completa | Volte dopo: aperta / completa |
|---|---|---|
| WebGPU | 18 s / 140–150 s (`?primavolta=1`) | 1,8 s / 6,3 s |
| WebGL2 | 6,3 s / 63 s | 1,4 s / 10,3 s |

- **iPhone e iPad con WebGL2** (`creaRenderer` in `prova/attrezzi.js`): stesso three.js, stessi materiali, stessa resa. Gli altri dispositivi restano su WebGPU, perché non li abbiamo misurati. `?gl=0` rimette WebGPU, `?gl=1` WebGL2.
- **La bozza:** i materiali non ancora pronti si disegnano in tinta unita, con la media dei colori della loro foto e un programma uguale per tutti. All'apertura l'edificio c'è già tutto; i materiali veri prendono il posto della bozza pochi alla volta, prima quelli che occupano più schermo (`rp.abbozza` e `rp.completa`). Se i programmi sono già in memoria la bozza quasi non si vede.
- **Ordine:** tutte le stanze in bozza, poi quelle vere, a partire dalla stanza scelta con i pulsanti.
- **Senza bozza:** foglie ritagliate, vetri e muri che stanno svanendo. Il gioco della gatta non la usa.
- **`?bozza=0`** la spegne, `?primavolta=1` ora vale anche per WebGL2.
- **Provato:** a mappa completa le immagini sono uguali a quelle del giro 145. Sul telefono i tempi nuovi sono da misurare.

### Giro 150 — lo stesso pavimento nelle tre sale (25 dicembre 2026)

Francesco: ombre e riflessi del pavimento dello Studio sono perfetti; Laboratorio e Deposito hanno in realtà lo stesso pavimento e devono essere resi allo stesso modo.

- **Tono unico** dentro `piastrelle()` (`prova/attrezzi.js`), quello dello Studio: si cambia in un posto solo.
- **Deposito:** via lo scurimento che copriva le piastrelle, meno polvere sulle pedane.
- **Laboratorio:** faretti accesi anche di giorno (al 60% della sera), come nelle altre due sale: le ombre degli oggetti e i lampi sulle piastrelle vengono da lì. Meno velature di argilla sul pavimento.
- La posa resta quella delle foto (diritta o in diagonale secondo la sala).
- **Tempi alla prima apertura con WebGL2 e la bozza:** aperta in 7,8 s, completa in 73,6 s (113 programmi). Troppo per Francesco. Ogni programma costa circa mezzo secondo, corto o lungo che sia: `prova/misura/` serve a capire perché sul suo telefono, prima di scegliere come ridurli.

### Giro 151 — i programmi si chiedono a gruppi (25 dicembre 2026)

Misura sull'iPhone di Francesco con WebGL2 (`prova/misura/`): un programma vuoto 49 ms, uno corto 635, uno lungo 737, più 50–110 ms al primo disegno. Dieci lunghi chiesti insieme sono pronti in 2,8 s invece di 7,4.

- **Gruppi di almeno 10** con WebGL2 (prima si scendeva a 2, buono per WebGPU che ne fa uno alla volta).
- **Corti e lunghi costano quasi uguale:** il costo sta in qualcosa di comune a tutti. La pagina di misura ora toglie e aggiunge gli ingredienti uno per volta, per trovarlo.

### Giro 152 — via il cubo e il volume: metà dei tipi di immagine (25 dicembre 2026)

Misure sull'iPhone: con i gruppi (giro 151) la prima apertura passa da 73,6 a 62,7 s. Togliendo gli ingredienti uno alla volta da un programma corto: intero 456 ms, senza cubo 271, senza foto 283, senza tutti e due (e altre cose) 64. **Costa il tipo di immagine letta, non quante volte o quanto è lungo il programma.** La parte «si aggiunge» di quella misura non vale: il telefono riconosceva i programmi.

- **Luce d'ambiente con una formula** (`ambienteFormula` in `prova/attrezzi.js`) al posto del cubo sfocato, che era in tutti i programmi e all'apertura ne chiedeva altri 8. `?cubo=1` lo rimette per confrontare.
- **Volume della luce delle sale** in un'immagine piana con le fette affiancate, invece che in una texture 3D.
- **Risultato:** ogni programma legge al massimo 2 tipi di immagine invece di 4 (foto e ombre), e 8 texture invece di 10. Immagini di tutte le stanze e dell'esterno, giorno e sera: uguali a occhio.
- **Prossimo passo da decidere con la misura:** leggere anche le ombre come immagini normali.

### Giro 153 — via i programmi quasi doppi (25 dicembre 2026)

Misura sull'iPhone dopo il giro 152: prima apertura **aperta in 4,2 s, completa in 42,6** (109 programmi). Dodici programmi insieme: 2,5 s di preparazione più 1,4 di primo disegno. Leggere le ombre come foto farebbe risparmiare circa 75 ms per programma (8 s in tutto), ma servirebbero quattro letture al posto di una per tenerle morbide: rimandato, si perderebbe in fluidità.

- **Pieno e trasparente, un programma solo:** se un materiale scrive la sua normale lo dice un numero (`OPACO`), non più il programma. Le foglie ritagliate restano come prima, altrimenti si scuriscono.
- **Stessi ingredienti per tutti** (`stessiIngredienti` in `prova/attrezzi.js`): a chi non ha foto, ruvidezza, metallo o rilievo si dà una mappa neutra di un punto. `?pari=0` lo spegne.
- **Risultato:** 79 programmi diversi invece di 103. Stanze ed esterno, giorno e sera, e gioco della gatta: come prima.
- **Guardato e lasciato:** il lavoro del processore all'apertura è sparso tra tante funzioni, nessuna pesa più del 5%. Nell'esterno restano una quarantina di materiali che cambiano solo nel colore calcolato: si potrebbero unire, ma vanno riscritti.
- **Misurato da Francesco (25 dicembre, 11:50):** prima apertura aperta in 4,9 s, completa in 33,7, 88 programmi. Al giro 148, con WebGPU, nella stessa prova erano 18 e 140–150.

### Giro 154 — la luce passa dalle porte, meno scatti mentre si carica (25 dicembre 2026)

Francesco: a mappa caricata si muove «molto fluida», prima va a scatti; il pavimento va bene, ma ci sono «strane linee di ombra tra una sala e l'altra».

- **Le linee:** la luce di ogni sala era calcolata da sola, quindi i faretti del Laboratorio si fermavano sul filo del muro e la soglia, che fa parte del pavimento accanto, era più di due volte più scura (0,27 contro 0,72). Ora:
  - `tools/luce_sala.js` dà a ogni sala anche i **faretti delle sale vicine**, che entrano dalle porte vere;
  - `tools/cuci_porte.py` **cuce i pavimenti** attorno alle porte: misura i due lati e spalma la differenza in uno o due metri. Va lanciato ogni volta che si ricalcola una delle tre sale, con le tre cartelle.
  - Luce di Laboratorio, Deposito e Studio ricalcolata con i mobili di adesso.
- **Riga tratteggiata sulle porte del Deposito:** i due pavimenti erano sovrapposti di 2 cm alla stessa quota. Ora quello del Deposito comincia dove finisce quello del Laboratorio.
- **Scatti durante il caricamento:**
  - i materiali pronti si mostrano pochi per volta (prima dieci insieme: circa un secondo fermo sull'iPhone), uno solo se si sta toccando lo schermo;
  - mentre si trascina, le stanze nuove e i gruppi di programmi aspettano che le dita si fermino, al massimo 3 secondi (`quieto` in `nuova/motore.js`).
  - Resta un fermo breve quando nasce una stanza intera.

### Giro 155 — prova: la luce dello Studio con Blender (25 dicembre 2026)

Francesco: «Prova la luce con Blender sullo Studio». È una **prova a parte**, si vede con `?blender=1`; la mappa di tutti non cambia finché non decide lui.

- **Cosa cambia:** finora solo pavimento e muri avevano la luce calcolata punto per punto; gli oggetti la leggevano da una griglia di 10 cm e la volta pure. Qui Blender (Cycles, 128 raggi per punto, 8 rimbalzi) la calcola su **tutto**: le facce grandi in un'immagine sola, le cose piccole un valore per vertice. Le applique sono vetri veri di 22 × 8 cm, quindi le ombre hanno i bordi più morbidi.
- **Strumenti:** `tools/luce_blender.js` prende la stanza dalla pagina, `tools/luce_blender.py` calcola (circa 25 minuti su 4 processori, poi una seconda volta con `SOLO=buio`) e scrive `studio_blender.webp` e `studio_blender.bin`. Se la stanza cambia, i vertici non corrispondono più: la pagina se ne accorge, lo scrive in console e torna alla luce di sempre.
- **Luminosità generale** regolata su quella di adesso (la metà del pavimento), per un confronto onesto.
- **Risultato:** differenza **piccola**. Muri, volta e pavimento quasi uguali, perché il calcolo di prima usava già lo stesso principio. Un po' meglio colori e ombre di contatto degli oggetti (stoffe, ceramiche, chitarra) e le cornici dell'arco. Via una lama di luce sbagliata sul pavimento della P6.
- **Attenzione a non farsi ingannare:** nelle prime prove le ceramiche sembravano avere molto più volume, ma era un errore (31 000 vertici misurati dentro lo spessore dei pezzi, quindi al buio). Corretto con `SOLO=buio`.
- **Giudizio:** non vale la pena rifarlo per le altre sale solo per questo. Per un salto vero conviene lavorare sulle forme (oggetti più dettagliati), sui materiali visti da vicino e sui riflessi.
- **Costo:** circa 0,75 MB in più da scaricare e un'immagine di 1280 × 3840 punti in memoria (oggi 768 × 1344). Nessun programma con tipi di immagine nuovi.

### Giro 156 — la vetrina delle ceramiche, pezzo per pezzo (25 dicembre 2026)

Francesco, dopo la prova con Blender: «**Lascia com'è** e comincia dalla vetrina delle ceramiche». Lo Studio resta con la luce di prima; si prova la strada consigliata al giro 155 (forme, materiali da vicino, riflessi) su un oggetto solo.

- **Prima:** sette forme uguali ripetute a caso, opache come gesso, con gli spigoli in vista. **Adesso** (`prova/stanze/studio_vetrina.js`): circa ottanta pezzi scelti dalle foto e posati uno a uno, ripiano per ripiano. Brocche col beccuccio, ciotole smerlate impilate, vaso a fisarmonica, pumi, tazze nere coi fili gialli, piatti schizzati, orecchini. Misure stimate a occhio.
- **Come sono fatti:** ogni pezzo ha lo spessore vero, il labbro, il piede senza smalto e piccole irregolarità; i segni del tornio piegano la luce e da lontano spariscono. Le decorazioni sono disegnate dal codice su una tela di 1024 punti: nessuna foto nel progetto.
- **Riflessi:** smalto e vetri riflettono applique, porta del Laboratorio e finestrella con una **formula** (`stanza` nel file): niente immagini dell'ambiente, che sull'iPhone costano (giro 152). Il fondo a specchio è fatto con una copia capovolta dei pezzi dentro la base.
- **Non riportati:** la scritta sul vetro e i prezzi (i cartellini gialli sono vuoti).
- **Costo:** un programma grafico in più, circa 95 000 triangoli in più (la mappa passa da 918 000 a un milione), un decimo di secondo di costruzione su computer; nella prova con processore rallentato 4 volte lo Studio si apre 0,2–0,6 s dopo. Non ancora misurato sull'iPhone.
- **Porta buia di ponente (P6):** tolta la striscia di luce sbagliata a terra. Il pavimento usciva dalla sua carta di luce e prendeva una luce a caso: ora si ferma lì.
- **`?blender=1` non vale più:** la vetrina ha vertici diversi, la pagina se ne accorge e usa la luce normale. Per rivedere la prova va rifatto il calcolo.

### Giro 157 — il resto dello Studio come la vetrina (25 dicembre 2026)

Francesco, vista la vetrina: «Vai». Stesso metodo su bancone, frigo e nicchia.

- **Attrezzi comuni** (`prova/stanze/studio_smalto.js`, prima dentro la vetrina): tornio, tela delle decorazioni, materiale lucido, vetri, formula dei riflessi. Gli oggetti nuovi sono in `prova/stanze/studio_oggetti.js`, li posa `studio_arredi.js`.
- **Riflessi per tutta la sala:** la formula della vetrina ora vale per tutti gli oggetti fatti con `pezzi()` nello Studio (`lucida` in `studio_smalto.js`): cromo, casco, schermi, plastica. Nessun programma grafico in più.
- **Bancone:** truciolato a scaglie larghe come nella foto, rosoni con la vernice che manca nelle fessure, alzata di ceramica coi fiorellini di vetro, bicchieri di plastica, tablet acceso, bauletto.
- **Sgabelli neri** disegnati qui al posto del modello scaricato. Francesco: «li hai fatti col **poggiapiedi al contrario**». Dalla foto: poggiapiedi a D, barra dritta contro i due tubi e arco **verso il bancone**; zeta dritta col gomito quasi a terra.
- **Frigo e bottiglie:** plastica trasparente, etichette inventate senza marchi, porta di vetro con maniglia, riga di luce.
- **Nicchia e scrivania:** sedie rosse a guscio unico con le cuciture, chitarra sfumata con tasti e corde, vasetti smaltati, computer acceso, sgabello bianco con lo schienale curvo.
- **Il truciolato è un'immagine già pronta** (`prova/texture/studio_truciolato.webp`, 200 KB) disegnata da `tools/truciolato.js`: disegnarlo all'apertura costava 2 secondi con il processore rallentato 4 volte.
- **Costo misurato qui** (processore rallentato 4 volte): apertura da 2,6 a 3,1 secondi rispetto a prima della vetrina, completa uguale; stessi programmi; da 918 000 a 1 060 000 triangoli. Sull'iPhone da misurare.

### Giro 158 — Studio finito: vestiti, stampante, scrivania, muri (25 dicembre 2026)

Francesco: «Finisci lo Studio». Tutto dalle sue foto, in `prova/stanze/studio_angoli.js`.

- **Appendiabiti:** giacche e felpe con pieghe e maniche (tigrata, blu, bianca, a quadri), grembiuli neri coi lacci, borse di tela molli. I vestiti appesi per il collo cadono **a goccia**: stretti in alto, larghi in basso.
- **Stampante 3D** con colonne scanalate, vetro, testina appesa alle aste e cavi; la cassettiera ha il cassetto di mezzo mancante, come nella foto. **Valigia** con spigoli d'alluminio e chiusure.
- **Scrivania:** tastiera coi tasti, forbici, matite, fogli, scatole; ripiani pieni. **Tavolo coi cassetti** macchiato di colore, stufetta, telefono. **Congelatore** con gli adesivi, fiori secchi, bauletto (aveva il coperchio girato male). Nella nicchietta il **vaso dei cavallini**.
- **Muri:** umido e intonaco caduto erano macchie dai bordi netti; ora sono una grana morbida, come nelle foto.
- **Non riportati:** la scritta e il volto del quadro, i marchi, le scritte sulle borse e sugli adesivi. Al loro posto disegni inventati.
- **`pezzi()` riscritto per esteso** in `prova/attrezzi.js` (vale per tutte le sale): stesse forme, controllate vertice per vertice su Studio e Deposito. I file dello Studio ora si scaricano insieme.
- **Costo:** stessi programmi grafici (94); 1 105 000 triangoli in tutta la mappa. Con il processore rallentato 4 volte lo Studio si apre circa un secondo dopo rispetto a prima della vetrina (giro 155). Sull'iPhone da misurare.

### Giro 159 — via la grana grigia nelle ombre (25 dicembre 2026)

Francesco: «c'è una strana **grana grigia**, specialmente sulle ombre, che sembra muoversi quando faccio pan».

- **Causa:** l'ombreggiatura degli angoli (GTAO di three.js) usa pochi campioni e li sposta a caso per ogni punto dello schermo; il filtro che la segue, anche lui a caso, ne lasciava un po'. La grana era ferma sul vetro, quindi muovendo la vista scorreva sugli oggetti. Spegnendo l'ombreggiatura (`?ao=0`) spariva.
- **Rimedio** (`angoliLisci` in `prova/attrezzi.js`): i campioni seguono uno **schema regolare di 4 × 4 punti** e due medie della stessa misura lo cancellano. Le ombre restano, il disturbo no: sulle superfici lisce è pari a quello senza ombreggiatura (vasetto: da 1,10 a 0,54; senza ombre 0,53).
- **Oltre 25 metri** l'ombreggiatura degli angoli si spegne: sul cielo dava righe appena visibili.
- Vale per tutta la mappa, telefono e computer. Un programma piccolo in più; apertura uguale nelle prove qui. WebGPU qui non si riesce a disegnare (il browser di prova va in crash, anche con la versione di prima): il codice è stato controllato con il compilatore di Chrome, senza errori.
- Usa campi interni di `GTAONode`: **cambiando versione di three.js va ricontrollato**.
- **Misurato da Francesco (25 dicembre, 14:39, giro 158, `?stanza=studio&primavolta=1`):** aperta in 4,2 s, completa in 23,7, 73 programmi. Gli oggetti nuovi dello Studio non l'hanno rallentata.

### Giro 160 — la grana rimasta negli angoli (25 dicembre 2026)

Francesco, dopo il giro 159, con due foto: «Molto meglio, ma si vede ancora un po', specialmente negli **angoli**». Rifatta la sua inquadratura e spento un ingrediente alla volta (ombra, rilievo, umido, luce calcolata):

- **Nuvolette grigie:** l'ombreggiatura degli angoli arrivava a 60 cm, quindi i fiori a 30 cm dal muro lo sporcavano, e la macchia cambiava muovendosi. Ora arriva a **32 cm**: l'ombra larga è già nella luce calcolata delle sale.
- **Puntini:** vicino alle lampade a muro la luce sfiora l'intonaco e ogni granello passava di netto da luce a buio. Ora il rilievo conta meno quanto più la luce è radente (`radente` in `luceFaretti`); la luce media non cambia.
- **Forma, non rilievo:** ombreggiatura e volume di luce usano la normale della forma (`normalViewGeometry`, `normalWorldGeometry`), non quella con i granelli delle foto.
- **Bordi neri** sul rotolo di carta e sui gambi dei fiori: le superfici viste di taglio davano ombra piena. Corretto.
- **Provato e scartato:** la grana dell'umido del giro 158 in quei punti non c'entrava.
- Per controllare: `?ao=vedi` mostra solo l'ombreggiatura, `?ao=0` la spegne. Vale per tutta la mappa; stessi programmi.

## Giro 161 — Laboratorio rifatto da vicino (25/12/2026)
Francesco: «Ok, continua col laboratorio», poi 16 foto da vicino. Stesso metodo dello Studio: ogni foto affiancata alla stessa inquadratura della mappa. **La disposizione resta quella del 24/12** (giro 144): in alcune foto nuove i tavoli e la spianatrice sono nei posti di prima, quindi le foto valgono per le forme e i materiali, non per i posti (Francesco, lo stesso giorno: «Tieni quella del 24»).
- **Pietre** (`tools/pietre_lab.py`, ora si può rifarne una sola: `… prova/texture marmo`): Carrara con la rete di vene sottili (bordi di cellule allungate, `rete`), granito nero, granito mista e crema a grana molto più fine.
- **Riflessi:** `prova/stanze/specchio.js`, la formula dello Studio resa generale (muri, pavimento, volta, porte e finestre, fari a muro). La usano marmi e tutti gli oggetti. Nessuna immagine in più.
- **Volta** oliva più scura la sera, color sabbia di giorno; **intonaco caduto** a strati col bordo netto (rasante grigio, malta di sabbia); legno meno giallo; gessi sporchi invece che bianchi, legati con la gomma annodata.
- **Fari a LED a muro** accesi la sera, con il chiarore freddo attorno: un conto nel materiale dei muri (`CHIARORE`), nessuna luce in più.
- **Oggetti nuovi o rifatti** (`prova/stanze/laboratorio_oggetti.js`): rastrelliera blu dei nastri, pistola termica, bottiglie, vaschette, secchi degli scarti, scopa e paletta, tavolo degli attrezzi, torretta con dentro i barattoli, sedie rosse a guscio, sgabelli di vimini intrecciati, cornici e dischi sotto il tavolo, pannello di truciolato. I morsetti sono sette, a barra. I «palanchini» erano **seghetti da potatura**.
- **Plastica trasparente:** `velo`, un materiale solo per bottiglie, sacchi e cassetti: di taglio diventa coprente, così la forma si legge.
- **Non riportati:** marchi, scritte e nomi delle foto; ventilconvettore (già escluso, vedi la scheda), quadro con la figura (resta a macchie), nastro a terra.
- **Peso:** Laboratorio da 152 000 a 227 000 triangoli, 97 programmi in tutta la mappa (erano 94), al massimo 10 texture. Con il processore rallentato 4 volte l'apertura non cambia (4,8 s contro 5,1; completa 23,2 contro 22,3). Da misurare sul telefono.
- **Luce calcolata non rifatta:** i mobili grandi non si sono mossi; il bidone giallo sì (−1,86; −1,62), e a terra resta l'ombra morbida di prima.

## Giro 162 — scaffale, spianatrice e tornio alto (25/12/2026)
Francesco: «Tieni quella del 24 e rifai scaffale, spianatrice e tornio».
- **Finiture disegnate:** `lab_dettagli.webp` (1024 px, 75 KB), fatta da `tools/dettagli_lab.py`: acciaio con le passate d'argilla, piatto del tornio, lamiera blu schizzata, montanti forati, travi zincate, ripiani di truciolato impolverato, etichette, tela. Pronta prima, così all'apertura non si disegna niente. Le etichette hanno righe finte: nessun marchio, scritta o nome.
- `prova/stanze/laboratorio_dettagli.js`: un materiale solo per tutte; `foglio` e `curva` mettono una cella su un piano o attorno a un barattolo. Le celle (`DET`) vanno tenute uguali a quelle dello strumento.
- **Scaffale:** struttura e contenuto dei cinque ripiani rifatti dalla foto, con posti e misure presi da lì; ogni ripiano si tocca e si accende come prima.
- **Spianatrice:** la tela copre tutto il piano davanti, sfilacciata, con l'angolo che pende; il fianco del volantone è crema con la feritoia (prima era verde: il coperchio verde sta solo sul lato opposto); rullo zigrinato, quadrante, gancio, teli piegati dietro.
- **Tornio alto:** piano, bordi e alzatina con le finiture nuove, piatto a cerchi, lampada con molle, campana bombata e bulbo, cavo e multipresa.
- **Peso:** Laboratorio 253 000 triangoli (era 227 000), mappa 1 206 000, 96 programmi, al massimo 10 texture. Prova col processore rallentato: completa 22,7 s contro 22,0. Da misurare sul telefono.

## Giro 163 — Deposito rifatto da vicino (25/12/2026)
Francesco: «Sì, comincia il Deposito qui partendo dallo scan». Stesso metodo di Studio e Laboratorio, con in più le misure.
- **Posti e grandezze dalla nuvola di punti:** le 1684 mappe di profondità dello scan messe insieme danno una pianta e dei prospetti colorati; affiancati agli stessi della mappa hanno mostrato errori che a occhio non si vedevano: scaffale blu 90 cm troppo a ovest, scaffali delle ceramiche con tre moduli invece di quattro e piani tutti uguali, molti oggetti grandi quasi il doppio, tavolo della batteria più basso di 15 cm e con i pezzi scambiati di posto. Tutto corretto; le misure sono nella scheda della stanza.
- **Arredi nuovi** in `prova/stanze/deposito_arredi.js` (in `stanze/deposito.js` restano zone e viste): scaffali con montanti forati e travi zincate, blu con i fori, cartoni con il nastro, casse di polistirolo macchiate, cassette a listelli, gessi legati con la gomma, batteria con cerchi e tiranti, djembe con le corde, ceramiche in vista, testa di argilla, imballaggi.
- **Sacchi e buste** (`borsa`): una forma sola a pieghe, con tre finali (annodata, afflosciata, sacco di carta chiuso), anche per la plastica trasparente.
- **Riflessi** della sala su tutto quello che è lucido (`specchio.js`, come nelle altre due sale); metalli scuri dove non riflettono, non più bianchi.
- **Muri:** intonaco caduto a strati col bordo netto; il parapetto della scala è bianco con una sola macchia, come nelle foto; scaglie più minute sul muro del vicolo; fronte delle pedane rosato, con gore chiare.
- **Luce ricalcolata** con i mobili ai posti nuovi e ricucita sulle porte.
- **Non riportati:** marchi, scritte, nomi, il telefono, la gatta (ha la sua pagina). **Pavimento non toccato** (approvato).
- **Due faretti a est** girati verso la parete del vicolo: nello scan le due macchie di luce sono lì (z 4,35 e 6,3, a 2,15 m da terra), nella mappa puntavano al corridoio.
- **Peso:** Deposito da 109 000 a circa 315 000 triangoli, mappa circa 1 410 000, 100 programmi (erano 96), al massimo 10 texture. Processore rallentato 4 volte: entrando dai forni la prima immagine arriva come prima (3,6 s contro 4,0), completa 26,9 contro 23,7; entrando proprio dal Deposito 4,8 s contro 2,7. Da misurare sul telefono: se pesa, il primo posto dove tagliare è il montaggio degli arredi del Deposito.

## Giro 164 — bordi neri sull'iPhone, barre storte, attesa mentre si tocca (25/12/2026)
Francesco, con sette schermate: strisce nere che si muovono sui bordi di molti oggetti di Deposito e Laboratorio; barre al contrario sulla struttura di metallo appoggiata al muro; «completa in 79,2 s» (95 programmi).
- **Bordi neri:** nel lampo dei faretti (`diretta` in `luceFaretti`) una potenza zero alla zero: con la ruvidezza a 1 (gessi, terrecotte, stoffe impolverate, e i bordi curvi, dove three.js la alza) l'esponente è 0, e dove la luce arriva da dietro anche la base. Le schede dei computer rispondono 1, l'iPhone un numero non valido, che diventa nero. Ora la base non scende sotto 0,0001.
- **Come si prova senza iPhone:** negli script si sostituisce `pow` negli shader con una versione che dà NaN con base e esponente zero. Così sono comparse le stesse macchie, e dopo la correzione sono sparite in tutte le stanze. **Regola: mai `pow` con la base che può essere 0 se l'esponente non è un numero fisso.**
- **Struttura di metallo:** le finiture dei quattro montanti erano inclinate al contrario del telaio.
- **79 secondi:** i materiali sono più di 400 per 95 programmi, e mentre si tocca la mappa si mostravano uno alla volta, con una pausa fino a 0,7 s per ciascuno (e fino a 3 s tra un pezzo di stanza e l'altro). Ora si mostrano a gruppi con lo stesso programma, e la pausa c'è solo se l'ultimo ha fermato la mappa (0,4 s; 0,8 tra le stanze). Con il dito sempre sullo schermo: da oltre 100 s a 24 nella prova; senza toccare è uguale.


## Giro 165 — il giardino sul retro (25/12/2026)
Francesco, con 16 immagini dal drone e da terra: «Inizia ad aggiungere il giardino sul retro, connesso al deposito - correggi dimensioni e dettagli».
- **Misure rifatte tutte insieme:** le camere di nove immagini calcolate in una volta sola sugli stessi punti (finestre, spigoli del tetto, palco, gazebo, sedute), ancorate a P5 e al tetto. Errori trovati nel giro 114: il giardino al portale è a 4,2 m e non a 5; il portale è più a est e l'arco largo 2,7 m invece di 2,2; la scala lunga ha 17 alzate e non 9; in fondo non c'era niente e invece il cortile è chiuso da tre corpi.
- **In muratura** (`prova/stanze/esterno.js`): due scale con il parapetto, corpo basso con finestrelle e passaggio, facciata alta con arco, canna di camino e nicchia a punta, corpo a sud, rientranza dietro il gazebo, portale con la vasca sopra e il ventaglio di legno, muro lungo la strada. Il vicolo arriva al portale alla quota giusta.
- **Stanza nuova «Giardino»** (`prova/stanze/giardino.js`, indirizzo `?stanza=giardino`): palco, gazebo con il bancone del bar, sedute di bancali, tavolini di blocchi, bidoni, ceppi, pali di ferro con la rete, edera, siepe, fico, cycas, fichi d'India. Tre zone da toccare, porte P5 e P7.
- **Collegamento con il Deposito:** P5 ha l'anta di fuori aperta e quelle della sala dietro; camminando con lo zoom si passa dal Deposito al giardino, e l'altezza segue il terreno.
- **Pini** spostati dove sono; dal giardino le chiome non spariscono più quando ci si cammina sotto.
- **Palco, sedute e gazebo** erano esclusi al giro 114: Francesco li ha richiesti.
- **Peso:** giardino 66 000 triangoli, mappa 1 491 000, 107 programmi (erano 100), al massimo 10 texture. Processore rallentato 4 volte, partendo da fuori: aperta 4,9 s contro 4,5, completa 24,8 contro 24,2. Con l'imitazione dell'iPhone (giro 164) nessun punto nero. Da misurare sul telefono.

## Giro 166 — il giardino da vicino (25/12/2026)
Francesco: «va assolutamente migliorata la qualità dei dettagli delle texture», le barre di corten attraversavano il muro a secco, le onde del bancone e la scritta BAR sono assi e OSB sagomati e dipinti, manca il lampadario nero a cupola del bar, la porta in fondo è un muro sfondato.
- **Muro a secco:** pietre in vero rilievo (fino a 13 cm) sopra la fascia di roccia scavata, come nella foto; immagine, rilievo fine e forma escono dallo stesso script (`tools/muri_giardino.py`), quindi combaciano. Con la stessa pietra: massi del bar, sassi sparsi, bordi del varco, cornici delle finestrelle (`sassi` in `prova/stanze/giardino_muri.js`).
- **Barre di corten:** piede staccato dal muro e testa appoggiata al ciglio, su una retta sola (`zp`); corrente dietro, con i morsetti. Non entrano più nelle pietre.
- **Intonaco e terreno nuovi:** intonaco con crepe, colature e chiazze cadute dove si vede il tufo a filari; terra battuta con sassolini, erba rada, ciuffi veri, ghiaia bianca davanti al bar.
- **Bancone:** ogni asse e ogni lettera ricalcata punto per punto sulla foto (`tools/sagome_bar.py`), spessa 1,8 cm, con le sue sfumature, lo sporco e il taglio di compensato o di OSB a vista. Assi dei bancali, piano, bottiglie, secchiello, stracci, scatola, massi e corde ai posti della foto.
- **Lampadario** nero a cupola al centro del gazebo. La luce della sera è un conto nei materiali come per le due lampade sul muro (ora in un posto solo, `luce` in `giardino_muri.js`): nessuna luce in più, il bancone fa ombra davanti a sé.
- **In fondo:** varco dal contorno irregolare (`VARCO`) con le pietre rotte nello spessore del muro, buio dentro con due pali, architrave a pezzi, calcinacci; finestrelle con cornici consumate e grata fitta, porta murata a blocchi, pluviale in due pezzi. `M.parete` accetta ora un foro dal contorno qualsiasi (`punti`).
- **Texture intere anche sul telefono** (1024 punti) per le cinque nuove: si guardano da vicino, circa 1 MB in più da scaricare.
- **Peso:** 1 573 000 triangoli (erano 1 491 000), 108 programmi (erano 107), al massimo 10 texture. Apertura dal giardino con il processore rallentato 4 volte: 1,9 s, completa 24,9. Con l'imitazione dell'iPhone nessun punto nero, di giorno e di sera. Da misurare sul telefono.

## Giro 167 — revisione del giardino e macchie di luce nel Deposito (25/12/2026)
Francesco: palco, gazebo e sedute «ci sono sempre, fai un ultimo giro di review e miglioramento»; «le luci della zona deposito hanno queste macchie strane di giorno che sembrano scomparire di notte»; la rete tra i pali di corten quasi non si vede; la rete «arriva giù fino alle barre in orizzontale», si addossa al muro ma non lo attraversa.
- **Macchie del Deposito:** nel calcolo della luce (`tools/luce_sala.js`) la finestrella era tappata dal vetro scuro degli infissi del vicolo visti da fuori (gruppo in `esterno.js`). Entrava quasi zero luce del giorno, e `luce_sala.py`, che porta il valore di mezzo a un livello fisso, ingrandiva di mille volte la grana. Ora quei vetri non entrano nel calcolo (`userData.soloFuori`), luce rifatta con 400 raggi e ricucita sulle porte. **Regola:** dopo ogni calcolo controllare il «giorno, valore di mezzo» che lo script stampa: era 0,00015 con la finestra tappata, ora è 0,0012; sotto 0,0005 qualcosa chiude le aperture.
- **Rete:** elettrosaldata, fili da 1,6 cm, maglia di circa 25 cm, dal corrente orizzontale fino in cima ai pali; anche tra i due tubi verso il gazebo. Pali e rete addossati al muro: la distanza minima dalle pietre, misurata su tutta la faccia, è 5 cm.
- **Muri:** retro beige rosato in basso e grigio in alto, corpi in fondo di calce chiara con le colature nere; intonaco meno ruvido (da vicino sembrava moquette).
- **Verde:** edera folta, erba sul ciglio del muro (prima in cima la pietra era stirata), piante vere nei vasi, cycas più verdi.
- **Pini:** tronchi tondi e rastremati con i rami, al posto dei pali squadrati.
- **Scheda del bar** corretta: assi di legno sagomate, non ceramica.
- **Peso:** 1 592 000 triangoli (erano 1 573 000), 107 programmi, al massimo 10 texture. Nessun punto nero con l'imitazione dell'iPhone. Da misurare sul telefono.

## Giro 168 — interfaccia nuova (25/12/2026)
Francesco: «le schede al di sotto, il titolo, sono migliorabili: non danno nessuna informazione, nessun valore aggiunto, nessun controllo». Proposta approvata: «Sì, costruiscila così, con la barra delle stanze».
- **A cosa serve la pagina a un socio:** trovare una cosa, orientarsi, prenotare un posto nel forno. Titolo, misure e note tecniche occupavano lo spazio di queste tre.
- **Mappa a tutto schermo.** Sotto resta una striscia di scheda; la mappa finisce dove comincia (sovrapposte, Chrome senza scheda grafica lasciava una striscia vuota in cima).
- **Ricerca** su stanze, zone, ripiani e oggetti con un nome, dai testi dei `contenuti/`. Ignora accenti e singolare/plurale; la vista vola sul posto, un segnaposto blu lo indica e il ripiano si accende.
- **Barra delle stanze: torna** (tolta al giro 84 perché pesava sull'apertura, quando ogni stanza si caricava dal selettore; ora si caricano comunque tutte). Sono le linguette di un raccoglitore: quella aperta è dello stesso foglio della scheda. Nell'ordine in cui le stanze si incontrano entrando.
- **Scheda** (`foglio`): chiusa mostra le zone da toccare, e nella zona forni i posti liberi in due parole; aperta, a cosa serve la stanza, le zone con cosa si fa, le stanze accanto e in fondo «Misure e dettagli» con i tempi di apertura. Si tira con il dito; toccando la mappa si chiude (decisione vecchia, resta). Aperta, il centro della vista sale in ciò che resta scoperto (`cam.setViewOffset`).
- **Scaffali:** la scheda di una zona elenca i suoi ripiani.
- **Luce e vista** in due pulsanti a lato.
- **Colori:** calce, inchiostro e blu smalto, che si stacca dai toni caldi della mappa; un carattere solo (Familjen Grotesk), uno in meno da scaricare. Chiaro e scuro seguono il telefono.
- **Computer:** stessa cosa in una colonna a sinistra. **Incorporata** (`?embed=1`): solo la mappa e i pulsanti; la scheda compare quando si sceglie qualcosa.
- **Codice:** l'interfaccia è in `nuova/pannello.js`, fuori dal motore; il gioco della gatta usa il motore senza.
- **Descrizioni delle sette stanze** riscritte: dicono a cosa servono, non com'è fatta la volta.
- **Tempi** (processore rallentato 4 volte, da fuori): aperta 6,4 s contro 6,1, completa 34,9 contro 34,0, nell'incertezza della misura. Sul telefono la mappa disegna circa un terzo di punti in più: da provare se resta fluida.

## Giro 169 — passaggio alla revisione d'insieme (26/12/2026)
Francesco: «avviamo una nuova chat […] e facciamole fare una revisione generale, trattando adesso il modello in maniera olistica, come una unica struttura».
- `docs/REVISIONE-GENERALE.md` riscritta: stato di oggi, che cosa guardare tra una sala e l'altra, difetti già visti, domande aperte.
- Nel progetto gli strumenti di prova nati ai giri 163–168: `iphone.js`, `tempi.js`, `interfaccia.js`, `gesti.js` in `tools/verifica/`; `viste.js` con immagini di ogni misura.
- `tools/luce_sala.py` avvisa se di giorno in una sala entra quasi zero luce (era la causa delle macchie nel Deposito).

## Giro 170 — l'edificio come una struttura sola: i punti di contatto (26/12/2026)
Francesco: «una revisione generale, trattando adesso il modello in maniera olistica, come una unica struttura». Giro completo da fuori a dentro, di giorno e di sera, da vicino sulle porte e sugli spigoli. I difetti stavano quasi tutti **tra** una sala e l'altra:
- **Soglie P1 e P2, riga scura:** il pavimento del Laboratorio finisce 4 cm oltre la sua carta di luce, e lì l'immagine è nera. `orlo` in `carte_luce.js` legge l'ultimo punto buono. Pavimenti e luce calcolata non sono cambiati.
- **Architravi di P1, P2 e P4, fascia bruna:** le facce in basso senza carta prendevano la luce dei sotto-tavoli. Sopra 1,8 m ora hanno quella che torna su dal pavimento.
- **P3 vista dal patio:** sopra la porta si vedeva il bianco del Laboratorio, che di sera sembrava una lampada; mancava anche il soffitto del passaggio. Ora ci sono, dello stesso intonaco dei fianchi.
- **P5:** fessura di 3 cm accanto all'anta, chiusa dal telaio. Gli ultimi due gradini della scala, oltre il muro nord, vanno via con lui; sotto gli altri la scala è piena.
- **Portale (P7):** fessura tra il portale e il muro sulla strada, e il terreno accanto era 80 cm più basso della strada.
- **Foglie:** si disegnavano prima dei muri, e dai bordi si vedeva il cielo. **Regola:** le foglie accanto a muri che sfumano vogliono `renderOrder=1`.
- **Casa bianca oltre il vicolo:** ogni pezzo spariva per conto suo, e finestre e tettoia restavano in aria. Ora è un corpo solo, non si accorcia più passando nel vicolo e l'intonaco ha colature e piede sporco.
- **Vicolo dall'alto:** la strada spariva a tratti ed era tagliata di netto. Strada, scarpate e muretto (`aTerra`) restano guardando dall'alto; guardando il Laboratorio il tratto accanto al patio non gli sta più davanti.
- **Piccoli:** attacchi dei faretti grigi invece che neri (erano file di puntini sulla volta); via la finestra di sole disegnata sul terreno vuoto a destra dei forni; guardando il Deposito di sbieco dal retro gli oggetti del giardino restavano dopo il muro.
- **Misure in un posto solo:** quota del terreno, ciglio ed estremi del retro in `giardino_muri.js` (`terra`, `g0`, `ripa`, `RETRO`); il cammino con lo zoom prende la quota dal modulo.
- **Attrezzo:** `tools/verifica/aperta.js` tiene aperta la mappa e scatta a richiesta: 3 secondi a vista invece di 25.
- **Materiali:** contati, quasi tutte le immagini sono già condivise tra le sale (tufo, intonaco, piastrelle, finiture). Niente da unire.
- **Peso:** 1 592 800 triangoli, 108 programmi come la versione di prima misurata lo stesso giorno (la guida diceva 107), al massimo 10 texture. Nessun punto nero con l'imitazione dell'iPhone. Da provare sul telefono.

## Giro 171 — prova: la pianta dei muri a terra (26/12/2026)
Con una sala aperta, al posto dei muri tolti restavano strisce di terreno grigio e le sale sembravano staccate. Francesco ha detto sì a una prova: con `?pianta=1` il terreno mostra la pianta dei muri in pietra chiara; le stanze non disegnate restano grigie. È un conto nel colore del terreno (`prova/stanze/dintorni.js`): nessun pezzo e nessuna immagine in più; misurati 109 programmi contro 108. Senza l'indirizzo la mappa non cambia. **In attesa della sua scelta:** se piace diventa fissa, altrimenti si toglie.

## Giro 172 — la pianta dei muri per tutti (26/12/2026)
Francesco, vista la prova del giro 171: «Sì». La pianta dei muri a terra è fissa; `?pianta=0` la toglie per confrontare. Gli interni delle sale sono scritti in `prova/stanze/dintorni.js`: **se una sala cambia misura o se ne aggiunge una, va aggiornato anche quell'elenco.** Lo spessore (62 cm, perimetro 50) è indicativo.

## Giro 173 — il prato visto dall'alto (26/12/2026)
Francesco: «sistema il prato visto dall'alto». Tre cause, tutte nel colore del terreno (`prova/stanze/dintorni.js`):
- **Griglia:** la foto dell'erba si ripeteva ogni 2,3 m. Ora è letta a due misure, una girata, mescolate a chiazze; da lontano sfuma nel suo valore medio (1,37, misurato sull'immagine).
- **Verde uniforme:** tinte larghe (umido, verde, paglia) più ciuffi, che si spengono prima di sfarfallare.
- **Macchie chiare** dietro la chiesa e attorno al convento: terra nuda più scura e rotta ai bordi, prima sembravano macchie di luce.
- Nessun pezzo o immagine in più; il conto del terreno è un po' più lungo: da guardare la fluidità sul telefono.

## Giro 174 — scala del patio, rettangolo nero dello Studio, prova dell'occhio al sole (26/12/2026)
Francesco: «Vai» ai primi tre punti dell'elenco.
- **Scala del patio:** la muffa delle alzate colorava di verde anche il fianco nascosto dal muro; aprendo la sala sembrava vuota. Ora il fianco è tufo.
- **Studio, P6:** il vano buio era una scatola che dall'alto sporgeva oltre il muro; ora è una lastra nel vano.
- **Prova, `?occhio=1`:** di giorno, da patio, zona forni, giardino e piazzetta, Laboratorio, Deposito e Studio si vedono più scuri (metà luce), come fa l'occhio di chi sta al sole; entrando si torna subito alla luce piena. Non cambia niente da dentro, dall'alto e di sera. È un numero solo (`OCCHIO` in `prova/attrezzi.js`, mosso dal motore; `chiusa:true` nelle tre sale). **In attesa della scelta di Francesco.**

## Giro 175 — l'occhio al sole per tutti (26/12/2026)
Francesco, vista la prova del giro 174: «Sì, metti la luce nuova». Di giorno, da fuori, le sale chiuse si vedono più scure; `?occhio=0` lo spegne per confrontare. Una sala chiusa nuova va aggiunta a `CHIUSE` in `nuova/motore.js` e vuole `chiusa:true` in `luceFaretti`.

## Giro 176 — il filmato del convento (26/12/2026)
Francesco: «Riusciresti a fare un walk through cinematografico del convento?»
- **Il giro** (94 secondi): un piano sequenza di 42 secondi dal cielo alla porticina, zona forni, patio e Laboratorio, senza stacchi; poi Studio, Deposito, la scala, il giardino mentre scende la sera, la facciata accesa.
- **Attrezzi:** `tools/filmato/percorso.js` (inquadrature, tempi, ora del giorno) e `tools/filmato/gira.js` (disegna un fotogramma alla volta). Si gira con «da dentro», così l'edificio resta intero e i muri non sfumano. Il video non è nel progetto.
- **Difetti della mappa visti girandolo**, corretti: accanto alla porta in cima alla scala del Deposito un buco nero nel muro (ora una lastra d'intonaco fino a terra, `SOTTO` in `prova/stanze/deposito.js`) e un filo bianco sulla parete di fronte.
- Salendo la scala la volta si apriva come nelle viste dall'alto: solo nel filmato, `intero:true` nella scena.

## Giro 177 — il volo da drone, dal vivo (26/12/2026)
Francesco, sul filmato del giro 176: «uno strazio aspettare così tanto […] una dronata continua tra tutti gli spazi in maniera più dinamica?». Qui si disegna senza scheda grafica (più di un'ora per 94 secondi); il suo telefono ce l'ha.
- **`?volo=1`** (`nuova/volo.js`): 66 secondi senza stacchi: piazzetta, porticina, forni, giro in alto nel patio, Laboratorio, Studio, Deposito, scala, giardino, portale, vicolo, e la facciata che si allontana. Virate con il rollio, come un drone vero. Si sceglie la luce (giorno, tramonto, sera); un tocco ferma.
- **«Vola e salva il video»:** registra mentre vola (`MediaRecorder` sulla tela) e alla fine lo passa al telefono da salvare o condividere. Provato in Chrome (esce un MP4), **non sull'iPhone**: se lì non va, resta la registrazione schermo.
- **Rotta** in `ROTTA` (secondi e punti), punti guardati in `GUARDA`, velocità in `RITMO`. `tools/verifica/volo.js` con `URTI=1` dice dove si passa a meno di 28 cm da qualcosa: solo la porticina.
- **Porta in cima alla scala del Deposito:** le ante sono due pezzi col cardine (`anteP5`) e si aprono al passaggio; il muro dietro ha il suo vano. Fuori dal volo tutto è chiuso come prima.
- Si parte solo quando tutto è arrivato e i programmi grafici sono pronti, per non avere scatti.

## Giro 178 — Totore fa cadere le cose, e va in giardino (26/12/2026)
Francesco: «quanto sarebbe difficile fare in modo che gli oggetti, quando Totore li urta, cadano»; vista la proposta, «Vai».
- **Oggetti:** 148 pezzi della zona forni scivolano, cadono, rotolano e si urtano. Restano fusi nella loro mesh finché non si toccano, così l'apertura non costa di più; staccarne uno non aggiunge programmi. Fisica scritta apposta (`gatta/fisica.js`): una libreria pronta sarebbe stata un altro file pesante da scaricare.
- **Zampata:** pulsante nuovo, con la zampa davanti che si allunga. I colpi si sentono, sintetizzati come le fusa.
- **Senza cocci:** le cose cadono ma non si rompono, perché sono copie di ceramiche vere. Da decidere con Francesco.
- **Giardino:** i confini del gioco erano quelli di prima del giro 165 e la porta in cima alla scala del Deposito era chiusa. Ora nel gioco un'anta è aperta (quelle girevoli del giro 177); nella mappa resta chiusa come prima.
- **Mappa normale:** geometria della zona forni e del Deposito identica a prima (confrontati vertici e indici).
- Prima una stanza sola: le altre dopo la prova di fluidità sul telefono.

## Giro 179 — il volo più fluido (26/12/2026)
Francesco, dopo aver provato il volo sul suo iPhone: «Va un po' a scatti». Misurato qui che cosa si disegnava lungo la rotta:
- **Stanze che non si vedono:** da fuori e dai forni si disegnavano anche tutte le sale chiuse (fino a 1 191 000 triangoli, 524 pezzi). Ora in ogni tratto si accendono solo quelle che si vedono (`SI_VEDE` nel motore): da fuori 546 000, nelle sale per lo più 250–550 000, picco circa 830 000 tornando dallo Studio. `CONFRONTA=1 node tools/verifica/volo.js` ridisegna ogni secondo con tutto acceso e conta i punti diversi.
- **Prima volta che una sala entra in vista:** il telefono si fermava a caricarla. Ora, coperta da «Preparo il volo…», la rotta si fa una volta per intero prima di partire.
- **Ombre:** si rifacevano due volte in volo cambiando riquadro. Ora un riquadro solo (il quinto), fatto alla partenza.
- **Conti a ogni fotogramma** su muri, porte e pezzi coperti: in volo non servono, strada corta (`fotogrammaVolo`).
- **Qualità scelta dal telefono:** nei punti più pesanti si misura il tempo tra due immagini; si tiene la definizione più alta che regge i 60 al secondo, altrimenti 30 regolari. Registrando, sempre 30.
- **Alla fine** si legge quante immagini al secondo e quanti scatti: Francesco può mandare la schermata. Qui, senza scheda grafica, la fluidità vera non si può provare.

## Giro 180 — volo: meno pezzi, e il video lo disegna il telefono con calma (26/12/2026)
Francesco sul giro 179: «Peggio di prima». Due errori miei: la definizione si abbassava anche quando non serviva, e su uno schermo a 120 immagini al secondo il confronto falliva sempre, bloccando il volo a 30. Stavolta il tempo è stato misurato prima di correggere.
- **Il freno sono i pezzi, non i triangoli:** fuori quasi 400 pezzi separati (ogni muro deve poter sfumare da solo), ognuno con i suoi dati da mandare alla scheda grafica a ogni immagine. `fondiPerVolo` nel motore li fonde: da 531 a 219 blocchi in tutto, fuori da circa 380 a 92; conti per immagine circa un terzo in meno. Immagine identica (`FONDI=0 node tools/verifica/volo.js` per confrontare). I modelli compressi restano separati: con i numeri interi si deformavano.
- **«Crea il video»:** il telefono disegna un'immagine alla volta e la mette nel file (`VideoEncoder`, MP4 H.264, 1920 × 1080 o 1080 × 1920, 30 al secondo). Non può scattare, e la qualità non dipende dallo schermo. Sostituisce la registrazione in diretta. `nuova/mp4-muxer.js` (MIT) scrive il file. Provato in Chrome; non sull'iPhone (serve iOS 16.4 o più).
- **Ritmo dal vivo:** definizione piena, più bassa solo se il tempo scende davvero; 30 regolari solo se il punto più lento sta tra 22 e 34 millesimi.
- **Alla fine** la riga dice anche quanto è veloce lo schermo, il punto più lento e i blocchi.
- La pagina del volo non torna indietro: per tornare alla mappa si ricarica.

## Giro 181 — i cocci, e tutte le stanze (26/12/2026)
Francesco: «quando fai la cosa con la zampa, poi la zampa rimane sminchiata e non tutti gli oggetti ancora si muovono, e mi piacerebbe che quando cadono gli oggetti si rompano».
- **Zampa:** a gatta ferma l'animazione non riscrive gli ossi, e la rotazione aggiunta a ogni zampata si sommava. Ora si toglie prima di ogni fotogramma; valeva anche per il salto.
- **Oggetti:** da 148 a circa 1 900, in tutte le stanze e nel patio. Segnarli a mano uno per uno sarebbe stato lungo e da rifare a ogni stanza nuova: `gatta/riconosci.js` li ricava dai pezzi che si toccano. Mobili e cose appese restano fermi.
- **Cocci:** le ceramiche che cadono da circa 30 cm in su vanno in sette pezzi, tagliati sul momento con la forma e i colori veri. Decide così la domanda lasciata aperta nel giro 178. Plastica, metallo, cartone e scatole non si rompono.
- **Muri:** prima di spostare qualcosa si guarda se c'è un muro o un vetro di mezzo.
- **Mappa normale:** geometria di Laboratorio, Deposito e Studio identica a prima (confrontati vertici e indici).
- **Da provare sul telefono:** la fluidità quando se ne rompono molti insieme. Nella prova a computer un oggetto costa in media 4 millesimi di secondo a rompersi.

## Giro 182 — collaudo indipendente del gioco (26/12/2026)
Francesco: «fai fare un test a un agente indipendente e migliora tutto quello che si può migliorare». Un agente che non aveva scritto il codice ha giocato in tutte le stanze: 14 difetti, quasi tutti con una prova.
- **Partenza nella zona forni:** dal giro 100 Totore nasceva incastrata dietro il forno, e da lì usciva dal muro. Spostata al centro della sala; anche nel Deposito un po' più in là. La prova ora controlla che ogni partenza sia libera.
- **Oggetti divisi male:** sedili delle sedie di vimini, base del monitor, manici, tappi, foglie. Un pezzo il cui centro è fuori da ciò che lo regge ora conta come attaccato; per i casi rimasti c'è un elenco di punti nel file della stanza.
- **Frigo dello Studio:** si attraversava il vetro e le bottiglie si dividevano in guscio ed etichetta. Vetri solidi, bottiglie intere.
- **Vasi e secchi del patio:** si muovono; i vasi delle aloe si rompono.
- **Niente a mezz'aria:** chi stava sopra un oggetto spostato si sveglia, cocci compresi; Totore scivola giù dagli spigoli con il vuoto sotto; se finisce sotto il pavimento torna all'ultimo punto sicuro.
- **Telefono lento:** corsa e salto uguali da 10 a 120 fotogrammi al secondo (passi fissi). Le collisioni si preparano durante il caricamento, non al primo avvicinamento; una rottura per fotogramma; la memoria delle cose rotte si libera.
- **Levetta** che spariva girando il telefono: torna al suo posto.
- **Resta:** alcune bottiglie strette e cose sul bordo cadono al primo tocco; le ombre calcolate restano dov'erano. Fluidità e suoni su un iPhone vero da provare.

## Giro 183 — volo: niente stanze che si accendono a vista (26/12/2026)
Francesco sul giro 180: «Molto meglio, però nella fase iniziale fino all'ingresso in Lab si nota che le stanze stanno ancora caricando, e nella fase finale verso 1:02 le luci della zona forni sembrano spegnersi durante lo zoom out».
- **Causa, la stessa per entrambi:** non stava caricando niente. Per alleggerire, il volo accende solo le stanze vicine (`SI_VEDE` nel motore), ma dalla porticina si vede in fila fino al Deposito: Laboratorio e Deposito comparivano strada facendo, e in salita i forni si spegnevano di colpo a 12 metri di quota.
- **Correzione:** forni e giardino sempre accesi davanti al convento; Patio, Laboratorio e Deposito si accendono a 5,2 s, quando la camera non è ancora allineata alla porticina e non si vedono. Corretto anche il Deposito, che si spegneva per un attimo a 51–52 s mentre gli si passa accanto.
- **Controllo:** confronto con tutte le stanze accese appena prima e dopo ogni cambio, più l'intero inizio e l'intera fine, al tramonto; punti scelti anche di giorno e di sera. Al massimo 27 punti diversi su 90 000. `ISTANTI='5.16 5.24' CONFRONTA=1 node tools/verifica/volo.js 1 18.4` prova solo gli istanti indicati.
- **Costo:** da lontano circa 150 pezzi (tenendo tutto acceso erano 330), tra 5 e 9 secondi circa 300. Da provare sull'iPhone se lì resta fluido.

## Giro 184 — volo: il giorno è alle nove (26/12/2026)
Francesco: «Di notte adesso funziona bene. Di giorno, scegli un orario con una luce più calda e con un angolo di ombre più interessante».
- **«Giorno» passa da mezzogiorno alle 9:00.** Confrontati otto orari negli stessi punti del volo. La facciata guarda a sud: a mezzogiorno il sole la prende di fronte, piatta. Di mattina arriva di lato: muro sul vicolo arancio, ombra lungo la strada, sagoma della finestra sulla parete del Laboratorio, taglio diagonale di sole nel giardino. Alle 8:30 fuori è ancora più caldo, ma giardino e Laboratorio perdono il sole; alle 17 c'è una bella diagonale sulla chiesa, ma vicolo, giardino e sale restano spenti, e somiglia al tramonto. Il Patio di mattina è in ombra.
- **Siepe blu a 0:43** (c'era a ogni ora): le foglie, mezze trasparenti per poter sfumare con i muri, si tingevano del cielo. Nel volo niente sfuma, quindi tornano piene (`fondiPerVolo`). La mappa normale non cambia.
- **L'ora scelta ora vale subito:** «Giorno» risultava premuto, ma finché non lo si toccava il volo partiva con la luce delle 11.
- Orario di partenza della mappa normale: sempre le 11.

## Giro 185 — secondo collaudo del gioco (26/12/2026)
Francesco: «fai rigiocare la versione corretta all'agente indipendente». Esito sul giro 182: 8 difetti risolti, 6 in parte, e alcuni nuovi nati dalle correzioni (148 oggetti bloccati, unioni sbagliate, aloe da 160 ms).
- **Causa delle cose che cadevano da sole:** non era la forma, era il calcolo. I punti d'appoggio spingevano uno dopo l'altro, sempre nello stesso ordine, e una bottiglia ferma dondolava fino a cadere. Ora c'è prima una spinta sola al centro dell'appoggio. Bloccare gli oggetti (giro 182) copriva il difetto: tolto.
- **Appoggio vero:** al primo tocco si guarda su cosa poggia l'oggetto (doghe del pallet, bordo, sassi in pendenza). Spostati di oltre 10 cm al solo risveglio: 53 → 20 su 1 700; fermi perché giudicati instabili: 148 → una decina.
- **Pezzi di un oggetto:** manici dei secchi e anelli uniti al loro oggetto; barattoli in fila, piatti e ciotole impilati restano separati.
- **Chi era legato si libera** quando si sposta ciò che lo regge.
- **Patio:** secchi e vasi non riconosciuti per colpa del riquadro dell'erba, largo metri: ora si muovono. Aloe: vaso in cocci, pianta intera, 17–33 ms invece di 122–162. La vasca piena e il vaso del cactus grande restano fermi.
- **Levetta:** girando il telefono con il dito appoggiato rinasce sotto il dito. Totore non resta più in bilico tra uno spigolo e un muro.
- **Resta:** venti cose in bilico cadono al primo tocco; portapenne e scatola rossa dello Studio sono disegnati uno dentro l'altro e si muovono insieme. iPhone vero da provare.

## Giro 186 — scoperte e conto dei danni (26/12/2026)
Francesco ha approvato le prime due proposte: dare uno scopo al gioco e un finale ai disastri.
- **Dieci scoperte** in tutte le stanze (`gatta/scoperte.js`): i quattro posti di prima, più tastiera e frigo dello Studio, gran cassa del Deposito, lettini del giardino, un gomitolo nascosto e il vaso dell'aloe rotto. Contatore 🐾 in alto, salvato nel telefono (chi aveva già trovato i vecchi posti li conserva). Quelle da trovare si leggono come indovinelli.
- **I posti sono scelti da noi:** Francesco non ha indicato abitudini vere di Totore. Se arrivano, si cambiano in `gatta/posti.js`.
- **Conto dei danni:** le cose rotte prendono il nome dalla forma (piatto, ciotola, vasetto, vaso, bottiglia, aloe). La scheda si apre da sola una volta, dopo dieci cose rotte e quando Totore si ferma. Condividi manda testo e indirizzo del gioco; «Rimetti tutto a posto» ricarica. I danni non si salvano, perché ricaricando tutto torna intero.
- **Gomitolo** solo nel gioco (`window.GIOCO`), con il materiale degli altri pezzi del Laboratorio: nessun programma in più.
- **Bordi:** spingendo verso un piano mentre era in bilico, Totore restava appesa (tavolo dei forni, frigo). Ora sale.
- La riga dei comandi sta sotto i pulsanti e sparisce dopo 20 secondi.
- Prova: `tools/verifica/gatta_scoperte.js`. iPhone vero da provare, soprattutto il pulsante Condividi.

## Giro 187 — Totore rifatta da capo (26/12/2026)
Francesco: «Migliora sensibilmente il modello di Totore», con due foto e un video. Poi: occhi più vicini, e a Totore **manca la parte finale della zampa davanti a sinistra, dalla nascita**.
- **Perché da capo:** il gatto somalo ridipinto aveva un'altra testa e un'altra corporatura; altri ritocchi non bastavano. Il corpo ora è scolpito con le nostre formule; restano scheletro, animazioni e pesi del corpo dell'originale.
- **Dal vero:** la zampa davanti a sinistra finisce arrotondata e senza dita, con la punta scura; l'orecchio destro ha la punta tagliata; macchia arancio sul petto; occhi più vicini e verde grigio, con la pupilla a fessura.
- **Colore dalle foto:** muso, fianco e lato presi dalle immagini di Francesco e portati sul corpo. Nel progetto ci sono solo le due immagini del pelo (512 px), non le foto. Il fianco sinistro è quello destro specchiato: di quel lato c'è solo il video, dietro un vetro.
- **Pelo a strati** (sette) e palpebre che sbattono. Tutto in un materiale: tre programmi invece di quattro nella prova della sola gatta.
- **Peso:** 104 000 triangoli invece di 5 300, file da 750 KB invece di 546. Se sull'iPhone rallenta si scende con `GUSCI` in `gatta/totore.js`.
- Provato con i tre controlli del gioco. iPhone vero da provare.

## Giro 188 — la pagina «prima e dopo» (27/12/2026)
Francesco: far vedere «di come a poco abbiamo ridato vita a questo spazio», al Comune e ai soci. Poi: non una linea del tempo con date precise, ma **com'era ad agosto 2024 e com'è diventato**; più impolverato e trascurato prima; gli altri oggetti possono arrivare quasi tutti insieme, con «un'animazione figa».
- **Dove:** `storia/`, pagina a parte (circa un minuto). La mappa resta identica. Usa la strada del gioco: `window.GIOCO` con `storia:true`, e il motore costruisce le stesse stanze.
- **Che cosa c'era già** (Francesco; foto non ce ne sono): forno blu, cabina a spruzzo senza compressore, i quattro scaffali davanti ai forni, vuoti; nel Laboratorio la spianatrice e uno scaffale. È in `RESTA` (`storia/storia.js`). Aveva detto «di fronte ai torni»: letto come «forni», la zona 8. Muri, pavimenti, porte, quadro elettrico, rete e pali del giardino si vedono anche prima; i faretti no.
- **Animazione:** in ogni ambiente un'onda di luce parte da un punto e si allarga. Dove passa lo sporco e le foglie spariscono, le luci si accendono e gli oggetti si montano un pezzo alla volta, dal basso. Tutto dipende da un numero solo (`TEMPO`), quindi con la linea in basso si va avanti e indietro.
- **Peso:** i pezzi si fondono per materiale (circa 270 in tutto); quando e dove nasce ognuno è scritto nei vertici, e lo muove la scheda grafica.
- **Luce delle sale vuote** in `storia/luce/`: con quella di oggi restavano a terra le ombre dei tavoli. Si rifà con `tools/storia/luce_vuota.js`. Un'immagine in più nei materiali di quelle sale, solo in questa pagina.
- **Sporco e sterpaglie sono immaginati:** in basso c'è sempre scritto che il «prima» è una ricostruzione. Testi in `contenuti/storia.json`.
- **Prove:** `tools/storia/scatti.js` (immagini a istanti scelti). iPhone vero da provare: tempo di apertura e fluidità.

## Giro 189 — «prima e dopo»: una ripresa sola e gli oggetti sospesi (27/12/2026)
Francesco: «Non mi piace molto l'effetto luce e i tagli secchi da una stanza all'altra, fai qualcosa di più figo». E: quanto sarebbe difficile una vista esplosa di tutti gli oggetti di ogni stanza.
- **Via la riga di luce e le dissolvenze.** La camera segue la rotta del volo da drone (`nuova/volo.js`), senza stacchi: portone, forni, Patio, Laboratorio, Studio, Deposito, scala, giardino, e la facciata dall'alto. In ogni ambiente si ferma su un'inquadratura sua (`cam`, `mira` in `AMBIENTI`).
- **Vista esplosa al posto dell'onda:** lo sporco si scioglie a chiazze, foglie e calcinacci fanno un mulinello, gli oggetti compaiono sospesi e distanziati, poi scendono al loro posto, i mobili per primi. I faretti si accendono intanto.
- **Oggetti riconosciuti da soli** (`raggruppa`): circa 2 200, dai pezzi che si toccano; ciò che è appoggiato su un mobile è un oggetto a sé. I posti in aria (`sospendi`) si calcolano all'apertura: si spingono finché c'è spazio, dentro la stanza e lontano dalla camera.
- **Controllato:** nessun passaggio della camera attraverso muri o mobili; giri mai oltre 150 gradi al secondo.
- **Vista esplosa nella mappa:** ora è fattibile, perché oggetti e posti in aria ci sono già. Da decidere con lui se e come farla (stanza, tocco sull'oggetto per la scheda).

## Giro 190 — Totore più leggera, zampata sinistra, record e classifica (27/12/2026)
Francesco: «il modello sembra molto figo, semplificalo se possibile senza rinunciare alla qualità»; salvare il record di rotture; una pagina con la classifica; la zampata con la **sinistra**, quella senza piede, perché nella realtà usa quella.
- **Modello:** da 104 000 a 29 000 triangoli in gioco e 50 000 da vicino, file da 750 a 589 KB. Metà triangoli sul corpo, con le ombreggiature prese dalla superficie fitta; sei strati di pelo da vicino e tre oltre un metro circa dalla camera (`LONTANO` in `gatta/totore.js`). Alla distanza del gioco non si vede differenza.
- **Le rotture non si salvavano apposta:** ricaricando, gli oggetti tornano interi. Ora resta il record: più cose rotte in una sola partita.
- **Classifica** (`gatta/classifica/`, e nella scheda del gioco): nome, cose rotte, scoperte. Ordine: rotture, poi scoperte. Si entra solo scegliendo un nome, anche inventato, e ci si può togliere.
- **Archivio a parte, non nel gestionale:** chiunque può scrivere nella classifica, e non deve poter scrivere dove ci sono cassa e soci. È un Foglio Google con `tools/classifica.gs` (istruzioni: `docs/CLASSIFICA.md`). Finché `ARCHIVIO` in `gatta/classifica.js` è vuoto, la classifica non si vede.
- **Orme:** sull'iPhone l'emoji è grigio scura e sul nero non si vedeva: ora sono disegnate, arancio. «Chiudi» resta in cima mentre si scorre.
- **Difetto trovato provando:** tra due doghe Totore vibrava per sempre, quindi non si sedeva e il conto dei danni non si apriva. Ora, provate tutte le direzioni, si ferma.
- **Accesa il 27/12/2026:** il foglio è nel Drive di Francesco. Provata davvero: entrare, record, nome già preso, togliersi. iPhone vero da provare.

## Giro 191 — la vista esplosa (27/12/2026)
Francesco: «quanto sarebbe difficile creare un exploded view degli oggetti in ogni singola stanza»; poi: «continua con l'esplosione».
- **Dove:** `esplosa/` (`?stanza=laboratorio`), pagina a parte, tutte e sei le stanze. Muri e volte spariti, fondo chiaro, resta il pavimento. Pulsante «Esplodi / Ricomponi» e cursore; si gira e si ingrandisce con le dita. La mappa non cambia.
- **Tocco su un oggetto:** la camera ci va sopra, gli altri impallidiscono, compare la scheda. I nomi vengono da ciò che c'è già: `elementi` e zone di `contenuti/<stanza>.json`, più pochi modelli (`MODELLI`). Studio e Patio non hanno zone: quasi tutto dice «Oggetto senza scheda». Da decidere con Francesco quali nominare.
- **Posti:** ognuno si allontana dal centro e soprattutto sale, poi si spingono finché c'è aria (`disponi`). L'inquadratura si calcola da sola per ogni schermo (`misura`); in verticale si guarda lungo la stanza.
- **Riconoscimento degli oggetti** ora in `storia/scena.js`, comune al «prima e dopo». Non è perfetto: qualche mobile si apre in assi (palco, bancali), per questo si legge «circa … pezzi».
- **Prove:** `tools/storia/scatti_esplosa.js`. iPhone vero da provare.

## Giro 192 — verso il fotorealismo: la facciata vera (27/12/2026)
Francesco: «Vorrei arrivare ad averlo davvero fotorealistico, quindi smussando gli angoli e migliorando texture e tutto». Dopo una ricerca, «Vai» a una prova su facciata e portone; mentre la facevo ha mandato tre foto del portone, e: «Non dimenticare porticina e finestrella aperte nel portone».
- **Che cosa dice la ricerca:** nessuna skill o modello pronto fa il salto. Contano gli spigoli (mai perfetti), il rilievo, un lucido che cambia e la grana da vicino. La luce con Blender l'avevamo già provata (giro 155): cambiava poco. CHORD di Ubisoft (materiali da una foto) è solo per ricerca: scartato.
- **Difetto di partenza:** la facciata era una foto piatta. Arco, pluviale, cornici e targhe erano dipinti; il portone era una foto sfocata con dentro l'ombra dell'arco e una palma.
- **Adesso** (`prova/stanze/facciata.js`): tutto questo è oggetto vero, con spigoli consumati e ombra propria. Legno e pietra vengono dalle foto nuove, raddrizzate e ripulite dall'ombra (`tools/portone_da_foto.py`); dalle stesse foto si ricava il rilievo. Porticina e finestrella aperte come prima.
- **Trucchi da riusare nelle sale:** sui fianchi la foto continua a specchio, così lo spigolo non mostra stiramenti; foto larga per il colore più una grana ripetuta per il vicino (`esterno_grana.webp`), che sul telefono costa meno di una foto più grande; colore, normale e ruvido in due immagini sole.
- **Peso:** 2 pezzi in più (663), 13 000 triangoli in più (1 606 000), un programma in più (110), sempre 10 texture al massimo. Circa 1,2 MB in più da scaricare. Nessun punto nero con l'imitazione dell'iPhone. Fluidità e apertura da provare sul telefono vero.
- **Se piace:** la stessa cura a chiesa, muro sul vicolo e finestra, che adesso accanto sembrano più finti; poi le sale.

## Giro 193 — «+1» e banner nel gioco di Totore (27/12/2026)
Francesco: ogni volta che cade un oggetto deve uscire un «+1» con un'animazione, e per ogni nuova scoperta un banner.
- **+1:** parte dal punto della rottura e vola su un contatore nuovo in alto (vaso rotto), che apre il conto dei danni. Più rotture insieme fanno un numero solo («+3»); di fila crescono e il suono sale.
- **Conta ciò che si rompe, non ciò che cade soltanto:** è lo stesso numero del record e della classifica.
- **Scoperta:** banner con l'orma che si stampa, le dieci orme che si riempiono, orme che schizzano e una melodia. Alla decima un secondo banner. Uno anche per il record superato, una volta a partita.
- **Peso:** è tutto HTML sopra la scena (`gatta/feste.js`, `feste.css`): nessun programma in più. Con «Riduci movimento» del telefono compare e sparisce senza voli.
- Prova: `tools/verifica/gatta_feste.js`. iPhone vero da provare.

## Giro 194 — il catalogo, e tre difetti del «prima e dopo» (27/12/2026)
Francesco: la vista esplosa «è bella ma non è per niente consultabile»; oggetti «disposti in un piano immaginario», «raggruppati più o meno per categoria».
- **Tre modi per ogni stanza:** In stanza, Esplosa, **Catalogo** (quello con cui si apre). Nel catalogo gli oggetti stanno in file davanti a chi guarda, di tre quarti, sotto il titolo della categoria; si scorre con un dito come una pagina, si ingrandisce con due. In basso le categorie portano alla sezione. Il cursore è stato tolto.
- **Riconoscibili:** le cose piccole sono ingrandite e le grandi rimpicciolite (non sono in scala tra loro); quelle uguali stanno una dietro l'altra e la scheda dice quante sono; cavi, assi e schegge non ci sono.
- **Categorie** in `contenuti/catalogo.json`: nomi, ordine, e a quale categoria va ogni zona. Per ciò che non ha zona decide la forma (`categoria` in `esplosa/esplosa.js`).
- **Come si muovono:** ogni vertice ha partenza (`aria`), arrivo (`meta`) e grandezza (`scala`); cambiando modo si riscrivono, e il movimento lo fa la scheda grafica.
- **«Prima e dopo», difetti segnalati da lui:**
  - macchie nel Deposito vuoto: nel calcolo della luce la finestrella era tappata dal vetro degli infissi del vicolo, come al giro 167 (il segno `soloFuori` si perdeva fondendo i pezzi). Rifatte le quattro sale;
  - pannelli della struttura in corten che sfarfallavano: stampa a 3 mm dal supporto, ora 2 cm (`prova/stanze/esterno.js`, vale anche nella mappa), e all'aperto il piano vicino della camera si allontana;
  - facciata alta del patio che spariva nel finale: i muri in comune tra due stanze ora stanno fuori dal gruppo della stanza e si vedono sempre.
- iPhone vero da provare.

## Giro 195 — chiesa e facciata dalle nuove foto (27/12/2026)
Francesco ha mandato quattro foto («Altre reference per la facciata»): fronte nitido di giorno, tramonto dalla strada, portale della chiesa, scorcio di finestra e lesena.
- **Muro vero:** la foto del giro 66 era ammorbidita; quella nuova è nitida e dà conci, fughe e buchi. Attorno alla finestra, che nella foto frontale non c'è, si usa lo scorcio raddrizzato: di quello solo il disegno fine, i toni restano quelli vecchi.
- **Stessa pietra sulla chiesa e sugli altri muri rosa:** una tessera di 5,8 × 3,9 m composta con pezzi tranquilli della facciata. Ripetere una striscia intera non andava: le colature di malta si vedevano tornare.
- **Portale:** da sagome lisce a pietra, nicchia e porta vere (`portale()` in `prova/stanze/facciata.js`).
- **Dettagli dalle foto** e lastricato rifatto: elenco in `docs/stanze/esterno.md`. La targa bianca e azzurra è stata tolta, perché nelle foto nuove non c'è.
- **Peso:** 664 pezzi (663), 1 622 000 triangoli (1 606 000), 113 programmi (110), sempre 10 texture al massimo. Nessun punto nero con l'imitazione dell'iPhone, di sera. Apertura e fluidità da provare sul telefono vero.
- **Resta indietro:** ala arancione, Istituti, muro sul vicolo; poi le sale.

## Giro 196 — il muro sul vicolo come la facciata (27/12/2026)
Francesco: «fai matchare la qualità del muro del vicolo quantomeno a quello della facciata».
- **Pietra della facciata** (`esterno_intonaco_a.webp` più i buchi da vicino) al posto dell'intonaco liscio, su tutto il fianco. Per 30 m si ripeterebbe: due copie, una a specchio e spostata, si alternano a grandi zone. Restano chiazze slavate e annerite, umido al piede e il crema dell'edificio alto (giro 116).
- **Spigolo con la facciata:** la testa del muro obliquo sporgeva liscia. Ora una fascia di intonaco consumata lo avvolge (`facciata.js`): fino allo spigolo la foto, dopo la pietra del vicolo. Girare l'angolo con la foto a specchio faceva una «farfalla».
- **Marcapiani e copertine** hanno i buchi della pietra.
- **Peso:** 665 pezzi (664), 1 623 000 triangoli, 112 programmi (113), sempre 10 texture al massimo. Nessun punto nero con l'imitazione dell'iPhone.

## Giro 197 — vista esplosa dalla mappa, e il video del «prima e dopo» da scaricare (27/12/2026)
Francesco: «sarebbe molto figo includere l'opzione della mappa esplosa dentro quella», senza rovinare il caricamento della mappa, «al momento è molto buono»; per il prima e dopo «intanto un bottone per scaricarlo, come quello degli altri video, e poi vediamo come migliorarlo».
- **Un pulsante, non un pezzo di mappa in più:** sotto la sala dall'alto c'è il pulsante della vista esplosa. Apre `esplosa/` sulla stanza che si sta guardando, e «Mappa» riporta alla stessa stanza. Tenere le due cose nella stessa pagina avrebbe raddoppiato gli oggetti in memoria. All'apertura la mappa non chiede nessun file della vista esplosa (provato).
- **La vista esplosa si apre per tappe:** prima solo la stanza scelta, poi le altre mentre si guarda (`GIOCO.aTappe`, `stanza`, `prossima` in `nuova/motore.js`); se si tocca una stanza non ancora pronta, passa avanti. L'esterno non si costruisce. Telefono simulato: prima stanza dopo 2,2 s (prima circa 6).
- **«Scarica il video»** nel «prima e dopo» (`storia/video.js`): stesso metodo del volo (giro 180), Full HD orizzontale o verticale, 30 immagini al secondo, circa 1 minuto e 42 e intorno ai 100 MB. Data, nome della stanza, frasi e nota «ricostruito a memoria» sono disegnate dentro il video, perché nella pagina sono testo sopra la scena.
- **Prove:** file creato nei due formati e guardato a salti lungo tutto il percorso (`window.__ritmo=190`: un'immagine ogni 6 secondi). Da provare sull'iPhone: il video intero (tempo e memoria) e il salvataggio nelle foto.

## Giro 198 — ala arancione e Istituti (27/12/2026)
Francesco: «Finisci fuori con l'ala arancione e gli Istituti». Non ci sono foto nuove di questi due: forme e misure restano quelle dei giri 114–121, cambiano le superfici.
- **Ala:** intonaco dipinto da poco ma vero (cazzuola, sole, colature sotto il cornicione, sporco al piede). Porticina con l'arco di pietra e le doghe del portone, in piccolo (`porticina()` in `facciata.js`). Sullo spigolo si vedevano le teste dei muri, a strisce: la tinta ora gira l'angolo. La targa resta bianca: non sappiamo che cosa c'è scritto.
- **Istituti:** l'intonaco caduto mostra i conci, con il labbro di calce sul bordo; prima era una macchia sfumata. Rappezzo attorno alla porta sul tetto nello stesso modo, non più una sagoma ritagliata. Marcapiano vero al posto di una riga tratteggiata (due facce troppo vicine). Scritta consumata a puntini e colature.
- **Vetri di chiesa, Istituti e facciata** (`vetroCielo()`): erano buchi neri, perché sul telefono i riflessi a 360° non ci sono. Il riflesso del cielo è un conto, senza immagini, e di notte si spegne.
- **Muretti di conci:** buchi del tufo e fughe rotte.
- **Prove cavillature:** tolte, sembravano capelli.
- **Peso:** 665 pezzi, 1 638 000 triangoli (1 623 000), 116 programmi (112), sempre 10 texture al massimo. Apertura con il processore rallentato: 6,8 s contro 7,0 della versione di prima. Nessun punto nero con l'imitazione dell'iPhone.
- **Strumenti:** dopo il giro 197 `soloStanze` (`tools/verifica/comune.js`) non trovava più l'elenco delle stanze e i controlli le caricavano tutte: corretto.

## Giro 199 — la mappa nella Home del gestionale: leggera, con la luce vera e la ricerca (27/12/2026)
La mappa sta nella Home del gestionale (solo su computer, si apre al clic). Francesco: «velocizzala, è molto lenta: il computer dell'associazione è un po' una merda, e internet pure»; «se sono le 8 appare il convento alle 8, se sono le 9 alle 9»; «includere la barra di ricerca è importante».
- **Versione snella** (`VERSIONE_SNELLA` in `nuova/index.html`, `SNELLA` nei moduli): vale con `?embed=1`; `&piena=1` per quella intera. Sul computer prende la qualità del telefono (foto a metà, niente riprese a 360°, niente bagliore), senza ombreggiatura negli angoli, che da fuori non si vede.
- **Stanze quando servono:** all'apertura solo l'esterno, più la facciata alta del patio. Le altre partono scegliendo una stanza, un risultato della ricerca, o avvicinandosi fino a vedere dentro (`serve()`). Da fuori la differenza è il fondo del patio, scuro.
- **Foto piccole:** 14 foto dell'esterno che il telefono usa intere hanno la copia `-snella` (3,7 MB → 0,5; `tools/foto_snella.py`, da rilanciare se cambiano).
- **Meno attese a catena:** i moduli chiesti da altri moduli ora si chiedono subito. Vale per tutta la mappa.
- **Memoria sul computer** (`nuova/sw.js`, solo incorporata): dalla seconda apertura i file con `?v=` e three.js si leggono dal disco. Cambiando `V` i vecchi si buttano.
- **Computer lento:** se girando la mappa i fotogrammi sono pochi, in movimento si disegna con meno punti; da fermi torna nitida.
- **Misure** (processore rallentato di 3, 5 Mbit, 120 ms, 80 ms a programma; `gl` finto): esterno completo 11,8 s (era 31,8), da scaricare 2,2 MB (14,5), programmi 61 (221). Sono confronti tra versioni, non tempi del computer vero.
- **Luce vera** (`soleVero`, `oraRoma`, `window.oraVera`): il sole di oggi sopra Grottaglie, con altezza e direzione dell'almanacco; va avanti da solo ogni 4–5 minuti. Vale per tutta la mappa. Lo slider ora va da 0 a 24 e mostra la luce di oggi a quell'ora; «Adesso» torna all'ora vera. Le lampade si accendono quando il sole è a 3°, non più alle 18 fisse. `?ora=`, le prove (`?riflessi=0`), il volo e il gioco tengono l'arco semplice del giro 52: alle 11 è la luce di sempre.
- **Ricerca** anche nella versione incorporata; `?cerca=parola` apre sul risultato. Trova anche gli oggetti delle stanze non ancora costruite.
- **Rotella:** sulla mappa incorporata la pagina non scorreva (`overscroll-behavior:none`, che Chrome oggi applica anche ai riquadri). Corretto.
- **Alla pagina che la contiene** la mappa dice `{mappa:'visibile'}` e `{mappa:'pronta'}` con `postMessage`; il gestionale tiene davanti una foto fino ad allora.
- **Prove:** telefono simulato, esterno identico punto per punto alla versione di prima. Da provare: il computer Windows della sede.
- **Bozza di sera:** fuori segue il buio; nelle sale resta chiara (`userData.sala`), perché lì ci sono le lampade: con la ricerca, di sera, si vedeva un riquadro nero finché non arrivavano i materiali.

## Giro 200 — striscione e scaffale dell'argilla nel Laboratorio, ala rifatta dalle foto (29/12/2026)
Francesco, con cinque foto: «Banner ex convento appeso sul muro del Lab, nuovo scaffale con l'argilla cruda da far seccare di fianco alla spianatrice e nuove foto reference per il lato della facciata».
- **Striscione:** è la foto raddrizzata dello striscione vero, con occhielli, pieghe e ombra. Parete est, tra finestra e angolo. La stessa immagine ha sostituito il disegno sullo striscione del cantiere, in piazzetta.
- **Scaffale (zona 15):** lo stesso modello di quello degli smalti, ora fatto da una funzione sola. Sopra ci sono i quattro pezzi crudi della foto. È una zona nuova: si cerca, ha la sua scheda e sta nel catalogo tra le argille. Nel «prima e dopo» scaffale e striscione arrivano dopo.
- **Ala:** al giro 198 era inventata in parte. La foto frontale corregge quasi tutto: tinta salmone e non arancione, porta marrone a due riquadri e non a doghe, cornice liscia dipinta e non di conci, cornicione alto e modanato. La targa «bianca» è una lapide di marmo a Umberto I, che ora si legge. Tolti `pitturato()` e `porticina()`.
- **Muro basso:** rosso bruno con il cappello nero di licheni; dietro, il fico è spoglio come nella foto (prima era un cespuglio verde).
- **Lastricato:** più rosato, bocciardato a righe, qualche lastra annerita, giunti scuri con lo stucco chiaro a tratti.
- **Scelte:** la piazzetta vera scende di 30 cm verso la strada, la nostra resta in piano. Dalle foto del Laboratorio non sono stati aggiunti tamburo, bancali e mascherina: potrebbero essere di passaggio.
- **Luce del Laboratorio** ricalcolata con lo scaffale nuovo e ricucita sulle porte.
- **Deposito e Studio** tengono le loro immagini di luce: ricalcolate, cambiavano solo di grana.
- **Peso:** 673 pezzi, 1 683 000 triangoli (1 638 000), 115 programmi (116), sempre 10 texture al massimo. Nessun punto diverso con l'imitazione dell'iPhone; gatta, «prima e dopo» e vista esplosa provati. Da provare sull'iPhone vero.

## Giro 201 — mappa leggera: lo stesso 3D con la luce già dipinta (29/12/2026)
Francesco: nella Home del gestionale, sul fisso del convento, la mappa è ancora molto lenta, va a scatti e le stanze arrivano lentissime. Una prima versione a foto già pronte (si girava da una vista all'altra) è stata scartata: «voglio una mappa identica a quell'altra, esplorabile, navigabile».
- **Misura:** l'80% del tempo di ogni fotogramma era il calcolo di luci, ombre e materiali; il resto dell'attesa era costruire le stanze e preparare oltre cento programmi. Le forme pesano poco.
- **Cottura** (`tools/cottura/`): la mappa vera costruisce le stanze; `cuoci.js` toglie i triangoli che non si notano (2,5 mm dentro, 6 fuori), stende ogni pezzo su pagine da 4096 punti (xatlas) e ci disegna sopra **con i materiali e le luci della mappa stessa**: al posto della posizione sullo schermo ogni punto va al suo posto sulla pagina. `impacca.py` unisce i pezzi senza ruolo e comprime: forme meshoptimizer, immagini KTX2. Grana 5 mm nelle sale, 6,5 in patio e forni, 13 sulla facciata, poi cresce con la distanza.
- **Luci:** esterno in 6 momenti (stesse soglie della Home del gestionale), le altre stanze giorno e notte. Si scarica solo quella che serve.
- **`nuova/cotta.js`:** rimette i pezzi al loro posto nel motore di sempre. Muri che sfumano, lati, porte, zone, ripiani, oggetti da toccare, case e alberi che si abbassano davanti alla vista: tutto come prima.
- **Chi la vede:** la mappa incorporata, su computer. Telefoni e pagina intera come prima; `?leggera=0` e `?leggera=1` per confrontare.
- **Cosa si perde:** i riflessi lucidi che si muovono con la vista; la luce cambia a scatti invece che di continuo.
- **Trappole:** three.js sceglie il formato BC7, che senza scheda grafica è lentissimo e pesa il doppio (forzato BC1/BC3); colore di schermo diretto, senza passaggio finale; muri pieni disegnati da pieni e trasparenti solo mentre sfumano; le ombre spente restavano «da rifare» e il motore ridisegnava senza sosta; i dati per copia degli alberi (`piede`) vanno letti per copia e non per vertice.

## Giro 202 — partenza più lontana, fico con la chioma, dito libero nella mappa incorporata (30/12/2026)
Francesco, dopo aver provato l'anteprima della mappa leggera dal telefono:
- **Partenza più lontana** («già sfoca un po' con la facciata»): sullo schermo stretto entravano 19 metri e i muri cominciano a svanire sotto i 21–23. Ora la vista d'insieme dell'esterno si allontana finché ne entrano 29 (`DA_LONTANO` in `nuova/motore.js`), in tutte e due le mappe.
- **Fico con le fronde** («al momento è spoglio come le ultime foto, ma mi piacerebbe che avesse la fronda»): supera la scelta del giro 200. Foglie larghe a cinque punte su ogni rametto, tre verdi, circa 18 mila triangoli in tutto (`fico()` in `prova/stanze/esterno.js`); stesso materiale dei rami, nessun programma nuovo.
- **Cursore dell'ora coperto dalla ricerca:** nella mappa incorporata, sotto gli 860 punti di larghezza, i pulsanti stanno sotto la barra.
- **Col dito si inclina la vista** anche nella mappa incorporata: tolto il blocco del giro 199, che lasciava lo scorrimento verticale alla pagina.
- **Trappole della cottura:** porte e striscione nascosti con il loro muro venivano scartati come «solo ombra» (`infisso`), e un muro a metà della dissolvenza finiva tra i vetri: `piena()` ora rimette pieni anche i muri.

## Giro 203 — mappa leggera: tetti, lampade e cavo (30/12/2026)
Francesco, sull'anteprima: difetti sul tetto della zona forni («si spacca in due»), un cavo nero dalla cabina a spruzzo al soffitto, il faro della piazzola e il faretto del chiostro spenti.
- **Tetto:** mentre svaniva si disegnavano insieme sopra e sotto dei solai, e sotto sono neri. Ora prima le facce dietro e poi quelle davanti, e i pezzi che nella mappa vera hanno una faccia sola ne hanno una anche qui (`una` in `impacca.py`, `forceSinglePass` in `cotta.js`).
- **Lampade:** con `vertexNode` three.js ricava la posizione dei punti dalla pagina e non dal mondo, e i faretti veri (palo, patio, portone, arco) risultavano lontanissimi: la posizione giusta si dà con `contextNode` in `cuoci.js`. Neon e lampade che si accendono con l'ora: colore ed emissione si ricopiano dal materiale vero a ogni luce.
- **Cavo:** era il filo del motore sopra la cabina, che saliva sul muro e finiva a mezz'aria. Ora scende dietro la cabina, in tutte e due le mappe.
- **Altro:** spigoli dei gradini (le normali contano di più quando si tolgono triangoli), immagini a qualità 255, cespugli più pieni.
- **Confronti:** sempre con `oraVera(h)` in tutte e due le mappe: `?ora=` usa un sole semplificato e le ombre non coincidono.

## Giro 204 — il Chiostro (1/1/2027)
Francesco ha mandato lo scan del chiostro e uno schizzo con porte e orientamento. Una prima versione con le texture già nel progetto è stata scartata due volte («fallo bello come le altre stanze», «controlla bene e migliorarlo»); questa è approvata: «migliora e pubblica».
- **Forma misurata, superfici dalle foto.** Muri, archi, volte, scala e oggetti sono rifatti sulle sezioni della mesh, con i muri storti come sono; sopra sono stese le foto dello scan. È un'eccezione alla regola «niente foto proiettate»: pietra della chiesa, muschio e macchie sono il chiostro, e con texture ripetute non si riconosceva. La regola resta per le altre stanze.
- **Come** (`tools/chiostro/`): `modello.py` descrive ogni pezzo come una carta con la sua forma; `cuoci.py` sposta ogni punto sulla superficie vera della mesh, così la foto cade giusta, pareggia l'esposizione di tutte le foto insieme, prende il colore largo dalla media e il dettaglio dalla foto migliore. Una foto vale solo dove vede davvero quel punto.
- **Luce:** è già nelle foto. Il materiale le mostra così come sono; il sole della mappa si aggiunge solo nel cortile aperto, e di sera si scurisce il cortile e si scalda il portico (`SERA`). Nessuna luce nuova.
- **Persone:** escluse le foto dove ci sono; il vetro della porta a est è dipinto perché rifletteva chi scattava.
- **Attorno:** ala degli Istituti e corpo dietro la chiesa cominciano a 4 m, sopra il porticato.
- **Peso:** 48 mila triangoli (470 KB da scaricare); immagini 2,4 MB sul computer, 1,2 sul telefono. Quattro materiali.
- **Mappa leggera:** cotti `chiostro` (una pagina, un punto al centimetro) ed `esterno`; `VERSIONE_COTTA` 2. `cuoci.js` accetta `MAPPA_CDN187` come gli altri strumenti.
- **Trappola:** un triangolo sottile girato al contrario su un muro piatto non si vede, ma l'ombreggiatura degli angoli ci disegna righe grigie. `cuoci.py` ora li raddrizza.
- **Mancano** (Francesco li scannerizzerà): sala accanto allo Studio, cucina, chiesa, disimpegno verso il piazzale e terrazzino sopra il porticato.

## Giro 205 — la mappa leggera si rifà da sola su GitHub (1/1/2027)
Francesco: «non può richiedere tutto questo tempo ogni volta» e «non c'è un modo di usare un computer con più processori e scheda grafica?».
- **Misura del giro 204:** esterno 6 minuti per dipingere e 13 per comprimere 42 immagini, su 2 processori. Comprimere con meno cura fa guadagnare solo il 20%.
- **Ora** lo fa `.github/workflows/mappa-leggera.yml`: macchine da 4 processori, gratis perché il repository è pubblico, una per stanza e tutte insieme. La mappa normale è online subito, la leggera arriva dopo senza che nessuno aspetti.
- **Sicurezza:** prima di pubblicare apre la mappa leggera stanza per stanza (`tools/cottura/prova.js`); se c'è un errore non pubblica e resta online quella di prima. `cotta/fatta.txt` tiene il punto a cui è arrivata: se un giro va male, il successivo recupera anche quelle stanze.
- **Scheda grafica:** quelle di GitHub sono a pagamento anche per i repository pubblici e servirebbero a poco, perché due terzi del tempo sono compressione, che lavora sul processore.

## Giro 206 — il Chiostro rifatto come le altre stanze (1/1/2027)
Francesco, visto online il giro 204: «sembra troppo tipo una gaussiana», «il modello è molto confuso», «le luci sono molto strane anche di giorno», «utilizza gli stessi criteri che hai usato per le altre stanze».
- **Via le foto dello scan** dalle superfici: portavano la luce del giorno dello scatto, sbavature e riflessi. Tolti `tools/chiostro/`, le immagini e la forma esportata: la stanza è di nuovo fatta dal codice. Torna la regola «niente foto proiettate» per tutte le stanze.
- **Forme pulite:** muri come lastre vere con gli archi tagliati dentro e gli spigoli tondi dell'intonaco; volte continue con i cappucci degli archi alti; portali di pietra con una modanatura sola che gira attorno al vano; porta antincendio con telaio, battuta, serratura, maniglie e cardini.
- **Stessi materiali** (richiesta): pavimento di Laboratorio, Studio e Deposito; calce dello Studio con qualche parte sfogliata; lastre del patio nel cortile.
- **Luce da zero** con `tools/luce_sala.js`, su cortile, portico e facciate insieme. Novità nel calcolo: `solare`, il sole batte anche dentro la stanza e da lì rimbalza sotto il portico. Il sole diretto è quello della mappa. Di sera otto plafoniere, nel calcolo e non come luci di three.js.
- **Terrazzino chiuso** e pavimentato; il tetto del portico non si apre più guardando dall'alto: dentro si entra con la vista da terra.
- **Divano** di Sketchfab (CC BY), da tre a due posti: tolto il cuscino di mezzo lungo le cuciture.
- **Peso:** da 3,6 a 0,4 MB sul computer. Circa 85 mila triangoli.
- **Trappole:** un vano che tocca il bordo del muro non si taglia (il muro va allungato); i solidi di rotazione vanno disegnati dal basso in alto, o per il calcolo della luce sono rovesciati e attorno resta un alone nero; con poca luce le immagini troppo compresse fanno macchie colorate (`tinta`).
- **Corretto subito dopo, guardandolo dal vivo di sera:** tetti e facciate alte prendevano la luce del portico e restavano accesi sopra un tetto buio. Ora le facciate si spengono salendo e i tetti hanno la luce e il tono di quelli attorno.

## Giro 207 — «Arreda la sala Lab» (1/1/2027)
Francesco: «un'applicazione che mi dia la possibilità di arredarlo io o gli altri soci per presentare delle proposte», poi «pubblicala, però senza che esca sul gestionale, dammi solamente una pagina che posso condividere».
- **Pagina a sé** in `arreda/`: nessun collegamento dalla mappa o dal gestionale, e `noindex`. Non usa il motore della mappa e non la modifica.
- **Si parte dalla sala com'è oggi.** Niente idee già pronte (tolte su sua richiesta). Oggetti: `catalogo.js` e `catalogo2.js`; mobili veri del convento in `veri.js`; una figurina per oggetto in `img/figure.webp` (10 per riga, stesso ordine).
- **Proposte:** restano sul telefono di chi le fa. «Presenta» copia un link con la proposta dentro (dopo il `#`, quindi non arriva a nessun server).
- **Piante:** solo specie non tossiche per i gatti, per Totore.
- **La sala è una copia** di `cotta/laboratorio` (giro 205): se il Laboratorio cambia nella mappa, qui non si aggiorna da solo.

## Giro 208 — le proposte della sala Lab si salvano da sole (1/1/2027)
Francesco: «ho paura che il link si perda». Ora ogni proposta si salva da sola anche in un Foglio Google, e con «Manda ai soci» entra in un elenco dentro la pagina. Il link resta, ma non serve più. Le proposte fatte prima entrano nell'archivio alla prima riapertura della pagina. Come funziona: `docs/PROPOSTE-LAB.md`.

## Giro 209 — il Chiostro più curato: archi, lampade vere, facciate al loro posto, spaccato (1/1/2027)
Francesco, con quattro schermate: «problemi con tipo dei piani, delle texture sotto gli archi», via «quella tavola mezzo rosa», «la base della nicchia flickera», migliorare nicchia, colonne e porte, la luce di notte «viene da quei quadrati che vedi sotto il porticato», «le mura intorno al chiostro mi pare che non scompaiano bene». Solo nella mappa completa: la leggera dopo.
- **Archi, le cause vere:** (1) accanto ai vani le normali dello spigolo tondo piegavano anche la faccia piatta, e mezza parete finiva senza carta di luce; ora decide la faccia, non il vertice. (2) I fianchi dritti dei vani prendevano la luce media fissa della sala e si staccavano dalla curva; ora tutto il vano legge il volume, e l'intonaco ha una grana sola lungo la curva (`rivesti`). (3) Il sottarco di conci è un foglio a filo, con i bordi che rientrano nel muro, e continua nella volta. Anche pavimenti, scala e terrazzo non avevano carte.
- **Lampade:** sei riquadri di vetro incassati a 53-70 cm da terra, trovati raddrizzando le foto su tutti i muri; sui pilastri di fronte ci sono tre placche cieche. Nel calcolo e nella pagina: `fascio` (luce larga) e altezza per lampada in `luceFaretti`, `lente` in `luce_sala.c`. Dietro il lastrone e il divano altre potrebbero essere nascoste.
- **Facciate alte:** levante e sud stavano 2,2 e 1,8 m troppo avanti. Triangolate su cinque foto e ricontrollate confrontando le foto a varie profondità: davanti c'è un terrazzo a L, chiuso, con il torrino della scala. La dronata di Francesco (chat «Modello realistico mappa del convento», solo riferimento) conferma forma, finestre e tettuccio. Di conseguenza in `esterno.js` ala e corpo dietro la chiesa arretrano; fronte, ala, corpo e scala sono gruppi separati.
- **Spaccato:** sei `lati` nella stanza; per i palazzi attorno una regola nuova del motore: `cortile` nella descrizione della stanza, e si apre intero il palazzo che sta tra la camera e il cortile. `M.esterno(o,[stanza],'soffitto',{soffitto:17})`: volte e tetti si aprono solo guardando dall'alto.
- **Sfarfallii:** nicchia e muro accanto alla chiesa avevano due facce nello stesso piano.
- **Oggetti rifatti:** nicchia con cornice e catino, piedistallo e vaso, rocchi sbreccati con i licheni, lastrone, porte con fermavetro, cardini, maniglione rosso e vetri che specchiano. Via la lastra di marmo. Toccando nicchia e pozzo non si tinge più tutta la stanza, e compare il loro nome.
- **Luna** quasi spenta sulla calce: la sua ombra netta sembrava un difetto.
- **Pagina storia:** era ferma dal giro 204, perché il Chiostro non è nel suo racconto. Corretta.
- **Mappa leggera in pausa** (`cotta/ferma.txt`): va rifatta a Chiostro finito, e va ricordato a Francesco.

## Giro 210 — sala Lab: si vede oltre le porte (1/1/2027)
Francesco: «che si veda attraverso le porte un poco di deposito, un poco di patio», senza appesantire la pagina.
- **Solo quello che si vede:** 37 mila triangoli su circa 300 mila, scelti guardando da 1.200 punti per porta; una sola immagine per luce. 0,9 MB in più, caricati dopo la sala; altri 0,35 con la luce di sera. Le stanze intere pesavano 17 MB.
- **Anche lo Studio dalla P4,** altrimenti restava l'unica porta con il muro finto.
- **Dentro il vano e basta:** lo sfondo si disegna solo dove c'è la porta (stencil), così dall'alto non spunta attorno alla sala. Non si sceglie e non si sposta.
- Se il telefono è vecchio o manca la rete, restano i fondi in tinta di prima. Strumenti in `tools/arreda/`.

## Giro 211 — sala Lab: pareti imbiancate, niente più sfarfallii, proposte sempre aggiornate (1/1/2027)
Francesco, dopo la sua «Proposta Crazy»: «sia il tappeto che la parete attrezzata flickerano», «metti anche il bottone di imbiancare le pareti, che toglie la muffa, le scrostature», e vuole che i soci vedano le sue modifiche.
- **Imbianca le pareti** (scheda Muri): un velo con la stessa forma dei muri e la luce di oggi, senza macchie (`tools/arreda/imbianca.py`, 3 KB per luce). Fa parte della proposta (`w:1`) e conta 150 €, stima.
- **Sfarfallio, due cause:** le ombre finte avevano uno scarto di profondità che cresce guardando di taglio e passavano sopra i tappeti (28% dei punti); la parete attrezzata aveva due strati a 0,2 mm. Misurato su tutto il catalogo con `tools/arreda/sfarfallio.js`: negli oggetti nuovi gli strati stanno ad almeno 2 mm, e niente `polygonOffsetFactor`.
- **Aggiornamenti:** la proposta di un altro, aperta dall'elenco, prende da sola l'ultima versione quando si riapre la pagina, e non si raddoppia. Il link copiato resta invece la foto di quel momento.
- Corretto: tornietto vuoto e bilancia si appoggiavano su sé stessi.

## Giro 212 — la nicchia e il rialzo rifatti da capo, e il sole che entra nei cortili (1/1/2027)
Francesco: «questa nicchia e il rialzino sotto non mi piace per niente… guardati bene le foto in alta definizione»; poi «cambia l'arco che fa il sole per fare in modo che la luce entri un po' meglio sia nel chiostro che nel patio». Solo nella mappa completa: la leggera resta in pausa.
- **File nuovo** `prova/stanze/chiostro_nicchia.js` (nicchia, piedistallo, vaso, rialzo). Le foto buone erano le 7 e 10–15, prese fra mezzo metro e due metri: al giro 209 si erano guardate solo quelle da lontano.
- **Nicchia:** misure dalla foto 7 raddrizzata sul muro. Fascia piatta larga 18 cm, più stretta in alto con due spallette dove parte l'arco, che sporge di più al piede; vano a mezzo cilindro; catino che sporge di un dito e fa la riga d'ombra. Intonaco dipinto: rosso bruno, ocra a destra, slavato di rosa a sinistra, due caduci chiari.
- **Piedistallo e vaso:** zoccolo a due gradini, dado svasato con sei scanalature davanti e tre ai lati, lastra con il dietro tondo; spigoli sbeccati. Vaso a pera con il drago rosa disegnato (non è la foto) e gli anelli al loro posto.
- **Rialzo:** era alto 33 cm, ma lo scan contava anche il terreno che sale verso la chiesa: sono 21–24. Non è un lastrone: otto blocchi di pietra col muschio su tre lati, giunti di malta (a 31, 88, 147 e 178 cm), blocco d'angolo nudo, e dentro un piano di calce consumato. Pianta dalle foto 2, 20, 26, 28.
- **Muro della chiesa:** croste di calce con l'orlo netto, pori piccoli, malta grigia attorno alla nicchia. Muschio del cortile più verde.
- **Sole:** quello vero d'inverno sale a 26°, e con muri da 9 a 13 metri nei due cortili entrava lo 0% a tutte le ore (contato con i raggi). `AT.soleVero(d, true)`: alba, tramonto e direzione veri, altezza fino a 74° in ogni stagione. A gennaio il sole tocca il pavimento circa dalle 10 alle 14. La mappa leggera tiene l'altezza vera, perché le sue luci sono calcolate su quella: **quando si rifà, passare `true` anche in `tools/cottura/cuoci.js`** e togliere la condizione in `nuova/motore.js`.
- **Da sapere:** le prove con `?ora=` usano ancora l'arco semplice.
