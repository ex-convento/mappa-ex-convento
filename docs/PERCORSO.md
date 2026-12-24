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

### Giro 70: oggetti della zona forni, si comincia dai tre forni (19 dicembre 2026)
- Francesco ha mandato un video della zona forni (2'17", resta fuori dal repository) per iniziare a lavorare sugli oggetti.
- Inventario dal video, dal portone verso l'arco:
  - lungo il muro dei forni: forno rosso, forno bianco Protec, forno blu Colorobbia (ciascuno sul suo tavolo con il ripiano di refrattari); quadro delle prese; sacco grande; compressore giallo; cabina a spruzzo blu con la turbina sopra; due scaffali di secchi di smalti; sacchi neri tondi; tavolino giallo della smaltatura;
  - verso l'arco: porta bianca a doghe con il cartello, tavoli con sacchi di argilla, sgabelli bianchi;
  - lungo l'altro muro: scaffali metallici con i pezzi crudi e cotti, tavoli con piano scuro e gambe di legno, cassette, scatole, bidoni di cocci; accanto al portone il tavolo con i vasi di terracotta.
- Si procede una zona alla volta, a partire dai forni (zone 1–3). Restano disegnati in `stanze/zona-forni.js`, con i loro numeri e le schede; la versione nuova c'è solo nella mappa nuova (`M.realistica`).
  - **Tutti e tre:** sportello più largo del corpo, cerniere, bordo di fibra ceramica, centralina sul fianco con display e pulsante.
  - **Rosso:** chiusura a vite in alto, colature di smalto chiare, centralina rossa.
  - **Protec:** due file di feritoie a trattini, targhetta, pomello nero, centralina grigia; sopra le lastre refrattarie, sotto colonnine, piatti, scatola "fragile" e guanti.
  - **Colorobbia:** due colonne di feritoie, stemma con i colori, colonna di comando nera a sinistra; sotto i refrattari gialli.

### Giro 71: i forni con i materiali del patio (19 dicembre 2026)
- Francesco: i forni del giro 70 "sembrano molto plasticosi"; vanno fatti con lo stesso motore grafico del patio, con materiali che reagiscono alla luce in modo realistico.
- Il motore (`nuova/motore.js`) crea gli attrezzi del patio (`prova/attrezzi.js`) di una stanza realistica prima dei suoi oggetti disegnati e li passa in `M.A`. Il modulo realistico usa poi gli stessi attrezzi (`attrezziDi`).
- Con `M.A`, i forni (zone 1–3) usano le primitive degli attrezzi (spigoli smussati) e i loro materiali. Ricevono così la polvere ai piedi e la luce del cielo cotta, come gli oggetti del patio.
- Nuovo materiale `vernice(colore,{ruvido,metallo,usura,polvere,buccia})` in `prova/attrezzi.js`, per la lamiera verniciata. Una tinta unita con un lucido unico sembra plastica, quindi la vernice ha:
  - tono e lucido che cambiano a chiazze larghe;
  - colature verticali di sporco;
  - spigoli consumati, più chiari e più lisci;
  - polvere fine e opaca sulle facce in alto;
  - "buccia d'arancia" (rilievo finissimo) che rompe i riflessi;
  - colori un poco meno saturi.
- Gli altri materiali:
  - l'acciaio (cerniere, chiusure, targhette) è metallico;
  - i refrattari sono porosi e opachi;
  - le colature di smalto sono lucide.
- La stessa vernice servirà per scaffali, cabina a spruzzo e compressore, quando si rifanno.

### Giro 72: zona 4 (cabina a spruzzo, compressore, quadro prese) e ricerca dei modelli (19 dicembre 2026)
- Francesco: "Decidi tu, cerca i modelli 3d online estensivamente". Dopo i forni tocca alla zona 4, che sta accanto a loro.
- Ricerca su Sketchfab (solo modelli scaricabili CC0, CC-BY, CC-BY-SA) per tutti gli oggetti visti nel video: forni, compressore, cabina a spruzzo, turbina, pistola, tubo, prolunga, quadri e prese, scaffali metallici, secchi, sacchi, sgabelli, cassette, cartoni, bidoni, vasi.
- Presi:
  - **compressore:** "Air Compressor" di IDEANESTX. Serbatoio orizzontale con motore sopra e ruote, come il PowerX. Ridotto da 1,9 milioni a 24000 triangoli e ritinto da rosso a giallo.
  - **pistola:** "Spray Gun" di GraceLL. È la pistola a tazza appesa alla cabina, tinta alluminio.
  - Tutti e due sono in `prova/texture/FONTI.md`.
- Fatti a mano con `vernice()`, perché su Sketchfab non c'è niente che somigli:
  - forni elettrici da ceramica (nessun modello: solo fornaci antiche);
  - cabina a spruzzo: banco in tubo quadro blu, piano e ripiano zincati, cabina di alluminio aperta davanti, filtro bianco bordato d'arancio, girello sul piano;
  - turbina: tamburo blu con il motore sopra;
  - tubo dell'aria a spirale (una vera elica);
  - prolunga arancione arrotolata;
  - quadro delle prese grigio sul muro, con la presa industriale blu, quella rossa e le spine.
- Candidati annotati per le prossime zone (CC-BY, da provare):
  - sacchi neri: "Garbage bags" (9e769751), "Trash bags" (cd134204);
  - scaffali di angolari zincati: "Metal Shelf" (71680ac1), "Modular Shelving Unit (Metal)" (6a1f7193);
  - cartoni: "Set of Cardboard Boxes" (8986ba51), "Old Paper & Cardboard Boxes" (72a4804f);
  - sacco: "Sack_v2" (74f60f70);
  - vasi di terracotta: "Assorted Old Pots" (7795c6a5);
  - estintore: "Fire Extinguisher" (5676b179).

  Sgabelli bianchi traforati e secchi bianchi con il coperchio: nessun modello somigliante, vanno fatti a mano.
- Blender (per `tools/prepara_modello.py`) si installa con `pip install bpy` in un ambiente Python 3.13.

### Giro 73: compressore fatto a mano, tubo a spirale vero, pistola sopra la cabina (19 dicembre 2026)
- Francesco sulla zona 4:
  - il compressore di Sketchfab "ha delle sfaccettature fatte molto male";
  - il filo rosso per terra interseca la ruota e non dovrebbe esistere;
  - il tubo blu è fatto male;
  - la pistola è sospesa in aria, e invece va appoggiata in cima alla cabina.
- Il modello del compressore era generato in automatico e, ridotto da 1,9 milioni di facce, aveva le superfici rovinate: tolto (anche da FONTI.md). Ora è fatto a mano dal video:
  - serbatoio giallo liscio con i fondi bombati e l'asse verso la stanza;
  - maniglia a U davanti, due ruote dietro, piede di gomma;
  - motore nero con la ventola grigia sul fianco, testata alettata e filtro;
  - pressostato con due manometri.
- Tolta la prolunga arancione per terra.
- Tubo dell'aria: un'elica vera avvolta attorno a un percorso, con passo largo dove pende e stretto in basso. Parte dall'uscita del compressore, sale lungo il montante della cabina e arriva alla pistola.
- La pistola è coricata sul cielo della cabina, accanto alla turbina.
- Il cavo del quadro prese arriva al compressore.
- Il lavoro sugli scaffali degli smalti (zone 5–6) era stato interrotto: riprende nel prossimo giro.

### Giro 74: scaffali degli smalti, sacchi neri, tavolino della smaltatura, pistola fatta a mano (19 dicembre 2026)
- **Zone 5–6** (dal video), solo nella mappa nuova, con gli attrezzi del patio:
  - **Scaffali:** due scaffali di angolari zincati forati. Le asole sono righe scure nel materiale; i ripiani sono di lamiera con il bordo piegato.
  - **Secchi:** pieni di secchi bianchi col coperchio, vaschette colorate di smalto (anche una sull'altra) e barattoli. Sono tre forme fatte al tornio, ciascuna disegnata come copie in una sola chiamata, col colore per copia: decine di secchi restano leggeri sul telefono.
  - **Etichette:** carta bianca con la fascia rossa, curve sulla parete del secchio. Le etichette piatte finivano dentro la curva e se ne vedevano solo due puntini rossi.
  - **Davanti:** pile di secchi grandi; in cima, bottiglie.
  - **Sacchi neri:** non sono sacchi della spazzatura ma due pile di dischi larghi avvolti nel nylon nero, grinzoso e sporco di gesso. I modelli di Sketchfab (sacchi chiusi col nodo) non somigliavano, quindi sono fatti a mano.
  - **Tavolino della smaltatura:** piano giallino su gambe di metallo, vassoio giallo con lo smalto, brocca bianca, pennello rosso.
- **Pistola a spruzzo** (Francesco: "è blu ed è collegata al filo ed ha un piccolo serbatoio bianco"). Il modello di Sketchfab aveva solo due materiali, quindi l'ho tolto (anche da FONTI.md) e rifatto a mano:
  - corpo e impugnatura blu, tazza bianca col coperchio, ugello e cappello d'aria di metallo, grilletto;
  - in piedi sul cielo della cabina, con il tubo blu attaccato sotto l'impugnatura.

### Giro 75: l'esterno, si comincia dalla chiesa (19 dicembre 2026)
- Francesco: "iniziamo a migliorare l'esterno", con quattro foto:
  - una frontale del sagrato;
  - una dal drone;
  - una cartolina;
  - una di Street View sull'angolo del vicolo.

  Le foto trovate online servono solo per forme e misure, non entrano nel progetto.
- **Misure dalla foto frontale** (verticali dritte; il portone, largo 2,34 m come nella mappa, fa da metro):
  - la facciata sul vicolo è alta circa 7,1 m (la mappa usa 8,27 m);
  - il vano del portone è alto circa 3,3 m;
  - la chiesa è larga circa 7,1 m con le lesene, alta 8,5 m alla cornice e 10 m in cima al timpano.

  È la seconda misura indipendente (dalla foto di Francesco veniva 7,3 m) che dice che la mappa è alta il 13–16% in più. **Non corretto in questo giro**: cambierebbe anche terrazze, piano alto e le aperture del portone viste da dentro, e va deciso con Francesco. Intanto tutto il nuovo usa la scala verticale della facciata attuale (`K = ALTO/7,13` in `prova/stanze/esterno.js`), così basterà cambiare un numero.
- **Nuovo, solo nella mappa nuova** (`prova/stanze/esterno.js`, funzione `chiesa`):
  - **chiesa:** fronte tra due lesene di pietra con zoccolo e capitello, fascia, timpano con le cornici inclinate; portale con la cornice ad arco e la nicchia nella lunetta, porta di legno a riquadri; finestra a due ante con il davanzale; corpo dietro con il tetto piano;
  - **ala che viene avanti a destra:** porticina ad arco con la cornice di pietra, targa bianca, cornicione, muretto più basso verso la strada;
  - **palazzo degli Istituti dietro l'ala:** tre ordini di finestre (in alto ad arco), fascia chiara della scritta, cornicione;
  - **campanile:** fusto di tufo, cella con le arcate, cuspide a piramide;
  - **sagrato davanti alla chiesa:** lastre chiare a giunti sfalsati, gradino sul davanti.
- **Materiali procedurali** (niente foto):
  - intonaco rosa consumato: chiazze più scure e più chiare, colature, in basso l'intonaco caduto che mostra il tufo;
  - pietra leccese con la grana.
- Le cornici delle porte sono una sola sagoma a U: un foro che tocca il bordo della sagoma non si triangola e lasciava la porta coperta.

### Giro 76: cabina a spruzzo sul modello vero (19 dicembre 2026)
- Francesco ha mandato la foto del modello esatto della cabina (da un negozio online: serve solo per la forma, non è nel progetto).
- Rifatta in `stanze/zona-forni.js`, zona 4, solo nella mappa nuova:
  - **telaio:** tubo quadro blu da terra fino al cielo (1,85 m), traversi in basso, sotto il piano e in cima;
  - **cabina:** d'acciaio, aperta davanti, piano a 90 cm; fascia blu in alto con la feritoia d'aspirazione scura sotto; fondo rientrato col filtro e la vaschetta di raccolta inclinata; girello sul piano;
  - **sotto il piano:** tramoggia a piramide rovescia con lo scarico, vasca bianca a terra con la pompa blu, quadretto sul montante davanti a destra col pulsante rosso di emergenza;
  - **sopra:** cassone d'acciaio verso il fondo con il condotto tondo sul fianco sinistro, motore blu verticale alettato con il cavo nero;
  - **tubo:** corrugato bianco dal cassone giù lungo il fianco destro fino alla vasca.
- La pistola resta appoggiata sul cielo della cabina, davanti al cassone, col tubo blu a spirale.

### Giro 77 — intonaco dell'esterno dalle foto
Francesco: "per la texture dell'esterno usa le stesse della facciata esterna e del muro alto del patio".
- `tools/intonaco_da_foto.py` ricava due tessere ripetibili (circa 200 px/m) dalle foto già nel progetto: **A** dalla facciata sulla piazzetta (`esterno_facciata.webp`, tratto tra il pluviale e la finestra, sirena cancellata), 3,83 × 3,02 m; **B** dal muro alto del patio (`muro_facciata.webp`, le strisce ai lati delle finestre), 3 × 7,83 m. La luce della foto è spianata e i bordi sfumati sul lato opposto, così si ripetono senza giunta.
- In `prova/stanze/esterno.js` l'intonaco procedurale è sostituito da `rosaFoto()`: UV in metri sul piano del muro, le due tessere alternate a grandi chiazze (rumore a bassa frequenza) perché la ripetizione non si veda; il colore è quello medio delle foto, la tessera porta solo il disegno (B col contrasto al 60%, è più segnata). Resta il tufo in basso dove l'intonaco è caduto.
- Vale per chiesa, ala, Istituti e muretto e anche per i muri rosa disegnati (vicolo, terrazze, fianco): in `stanze/esterno.js` quelli fatti con `rosa` sono marcati (`userData.rosa`) e la versione realistica ne cambia il colore, tenendo la tela solo per l'opacità: sfumature ai bordi e dissolvenza con lo zoom restano le stesse. La mappa disegnata (`index.html`) non cambia.

### Giro 78 — l'altezza della facciata resta 8,27 m
- La foto frontale (con il portone di 2,34 m come metro) dava una facciata di 7,13 m. La foto del portone da dentro la zona forni, tarata sull'arco del patio dello scan, metteva invece la traversa del portone a 2,0 m, cioè la scala di 8,27 m. Le due misure non potevano essere giuste insieme.
- Francesco ha misurato la porticina: circa 2 m o poco più. Quindi la scala della mappa è giusta e la foto frontale, presa da terra, accorcia le altezze.
- Non cambia nessuna quota. `K = ALTO/7,13` in `prova/stanze/esterno.js` resta come correzione delle altezze lette sulla foto frontale (chiesa, ala, Istituti, campanile). Aggiornati i commenti e `docs/stanze/esterno.md`.

### Giro 79 — zone 7, 8 e 9 della zona forni (19 dicembre 2026)
Francesco: "continua con le zone 7–9", con il video della sala (IMG_3683) come riferimento. Nella mappa nuova (`stanze/zona-forni.js`, ramo `M.realistica && M.A`, con gli attrezzi del patio); la mappa disegnata resta com'era.
- **7, tavoli di appoggio.**
  - Accanto alla porta bianca, un tavolo col piano di lamiera grigia. Sopra: due sacchi di carta dell'argilla con l'etichetta, la busta azzurra, un vaso crudo e la spugna gialla. Sotto: cestino grigio e secchio bianco.
  - Poi un tavolo col piano di legno e le gambe arancioni. Sopra: figurine rosa, coralli e un'armatura di filo nero. Sotto: la cassetta rossa con i pezzi di terracotta, il bidone rosso e un secchio.
  - Davanti, lo sgabello bianco col sedile a buchi e le gambe a tubo.
- **8, scaffali dei pezzi.** Quattro scaffali di angolari zincati, come quelli degli smalti, con i ripiani di truciolato e qualche etichetta di nastro sul bordo.
  - Sui ripiani, file di pezzi: vasi di terracotta e crudi, tazzine bianche o smaltate, ciotole, bottiglie, portacandele bianchi, piatti. In basso scatole e cassette.
  - Sopra gli scaffali i pezzi grandi del video: il vaso a onde, le brocche, la scultura bianca accartocciata, la testa rosa coi capelli neri, il vaso bianco, il cono arancione e bianco, l'anfora con le anse, il vaso smaltato arancio e blu.
- **9, preparazione dell'infornata.** I due tavoli dello scan sono nascosti: restano solo per il tocco. Al loro posto due tavoli fatti a mano con le stesse misure e le gambe arancioni:
  - uno col piano d'ardesia scura, con la scatola col nastro nero sotto e sopra il vaso bianco con le corna, il pezzo rosso e le piastrelle bianche;
  - uno col piano di legno chiaro, pieno di tazzine e vasetti di terracotta.
- **Come sono fatti.** I pezzi di ceramica sono copie: una chiamata di disegno per zona, forma e finitura (terracotta opaca o smaltata), con il colore di ogni copia. Ogni forma è un profilo tornito al raggio e all'altezza 1, scalato copia per copia (`copie` in `prova/attrezzi.js` ora accetta anche una scala diversa per asse).
- Montanti degli scaffali (anche quelli degli smalti) un po' più chiari: le asole li facevano sembrare neri.

### Giro 80 — modelli veri per gli scaffali e gli oggetti delle zone 7–9 (19 dicembre 2026)
Francesco: "per le scaffalature non si riesce a trovare un modello più bello su Sketchfab o sugli altri siti? Così come per tutti gli oggetti di questa scena".
- **Ricerca.** Cercato su Sketchfab (solo CC0, CC-BY e CC-BY-SA) e su Poly Haven (CC0). Poly Haven ha la qualità migliore: scansioni con texture vere.
- **Scaffali.** "Worn metal rack" di Poly Haven, che ha già le proporzioni giuste (0,92 × 0,6 × 1,9 m, quattro ripiani). La texture è ricolorata: il telaio verde diventa zincato, i ripiani diventano truciolato beige. Il modello è scalato a 0,86 × 0,44 × 1,87 m, quattro affiancati.
- **Ceramiche.**
  - Sugli scaffali e sui tavoli: vasi in terracotta (Sketchfab), vasi bianchi di Poly Haven ritinti crudi, biscotto o terracotta, la fiasca bianca (Sketchfab), la brocca e la pentola smaltata (Poly Haven).
  - Sono tutti copie, con `copieModello()` in `prova/attrezzi.js`: una chiamata di disegno per modello e per zona, ogni copia con un colore che moltiplica la texture.
  - Tazzine, ciotole, piatti e portacandele restano torniti: sono forme semplici e smaltate. La tazza di Sketchfab era troppo scura e l'ho tolta.
- **Altri oggetti.**
  - Il cono stradale (Sketchfab).
  - Lo sgabello Marius (Sketchfab), ritinto bianco.
  - I sacchi dell'argilla: il sacco di cemento di Poly Haven, senza stampa. Ho tolto la scritta anche dalle mappe del rilievo e dell'ombra.
  - La cassetta rossa e quella nera (Poly Haven), le scatole di cartone (Poly Haven).
- **Cosa resta fatto a mano.** I pezzi unici del video: il vaso a onde, la scultura bianca, la testa rosa, l'anfora.
- `modello()` ora accetta il gruppo in cui mettere il modello, così gli oggetti si evidenziano con la loro zona. Crediti in `prova/texture/FONTI.md`.

### Giro 81 — ombre degli oggetti e luce che esce dal portone (19 dicembre 2026)
Francesco: "mancano le ombre degli oggetti, e le luci della zona forni dovrebbero proiettarsi anche fuori, sul piazzale, attraverso la porta".
- **Perché mancavano.** La zona forni non ha il volume della luce del cielo del patio, e le sue luci (cielo, applique) non facevano ombra.
- **Ombre dentro.** Ci sono due faretti sotto la volta (`prova/stanze/forni.js`) che fanno ombre morbide (`morbida`) di tavoli, scaffali e pezzi. Sono sempre accesi, più forti di notte e più deboli di giorno, perché di giorno la sala prende luce dal portone.
- **Luce fuori.** Di notte un faretto dentro la sala, all'altezza della porticina, punta verso il piazzale. I muri e le ante fanno ombra anche quando lo spaccato li nasconde, quindi sul piazzale esce solo la sagoma della porticina aperta.
- `faretto()` in `prova/attrezzi.js` ora accetta `lontano` (portata dell'ombra), `morbida` (sfocatura) e un'intensità che cambia con l'ora.

### Giro 82 — apertura più leggera e più sicura sul telefono (19 dicembre 2026)
Francesco: "il modello è troppo lento ad aprirsi e bugga spesso al primo caricamento, costringendo a ricaricare più volte la pagina".
- **Diagnosi** (misure in Chromium, telefono simulato). I file arrivano in pochi secondi; il peso è dopo, sulla scheda grafica.
  - Circa 0,5 GB di texture in memoria video, quasi tutte dei modelli a 1024 px.
  - Sull'iPhone, quando la memoria finisce, Safari chiude la scheda e la ricarica: è il "bug al primo caricamento".
  - Nei primi secondi, poi, le ombre di tutte le luci si ridisegnavano a ogni modello arrivato (una quarantina), e i due riflessi a 360° si riprendevano cinque volte.
- **Texture dei modelli a 512 px** (le PNG diventano JPG). La cartella dei modelli passa da 24 a 9 MB e la memoria video stimata da circa 515 a circa 220 MB. Da vicino gli oggetti piccoli non cambiano. Regola nuova in CLAUDE.md: texture dei modelli al massimo 512 px.
- **Texture disegnate dell'esterno a metà risoluzione sul telefono** (`tela()` in `stanze/esterno.js`, con `M.telefono` ora passato anche alle stanze disegnate).
- **Texture comuni a tutte le stanze.** Patio e zona forni caricavano due volte tufo, lastre e pavimento.
- **Un solo ridisegno delle ombre** (sole e faretti), 250 ms dopo l'ultimo modello arrivato (`dopoModelli` in `prova/attrezzi.js`).
- **Riflessi.** Tre riprese invece di cinque all'apertura; quando si muove lo slider dell'ora, una sola.
- **Se qualcosa si rompe**:
  - Se la mappa non parte, la pagina riprova da sola con WebGL2 (`?gl=1`). Se non basta, mostra "La mappa non si è caricata" con il pulsante Riprova, invece di restare su "Caricamento…" per sempre (`window.guasto` in `nuova/index.html`, usato anche quando la scheda grafica si perde).
  - Una stanza realistica che non si carica non ferma più tutta la mappa.
- **Preparazione.** I moduli principali (motore, attrezzi, stanze realistiche) si chiedono subito, tutti insieme.
- **Non fatto, da misurare su un iPhone vero:** avviare il caricamento delle stanze insieme alla scheda grafica, e controllare se la preparazione dei programmi (`compileAsync`) serve davvero alla post-produzione.

### Giro 83 — ombre vere nella zona forni e meno traduzioni dei materiali all'apertura (19 dicembre 2026)
Francesco (foto dal telefono): "nella zona forni l'unica ombra è quella del tavolino; tavoli grandi, forni, oggetti e scaffali non ne fanno. Vorrei ombre realistiche, anche abbastanza definite"; "è ancora lentissimo ad aprirsi, alleggeriscilo senza rinunciare alla qualità dei modelli".
- **Perché mancavano le ombre.** Gli oggetti erano impostati per proiettarle (488 su 509), ma dentro la sala quasi tutta la luce veniva dal cielo (emisfero e riflessi d'ambiente), uguale a quella di fuori e senza ombre. I due faretti del giro 81 erano larghi 130° e troppo deboli in confronto.
- **Cielo attenuato dentro la sala** (`volumeCielo()` in `prova/attrezzi.js`, la stessa idea della luce del cielo del patio): una riga lungo la sala, più luce verso il portone e l'arco, da cui entra, e poca al centro.
- **Due luci con ombre definite, mappa delle ombre a 2048 px anche sul telefono** (5 mm per pixel sul pavimento):
  - dalla chiave della volta, sempre accesa e più forte di sera: l'ombra netta sotto ogni oggetto;
  - di giorno, dal portone verso l'arco, bassa: le ombre lunghe e oblique di forni, tavoli, scaffali e pezzi.
  - I due faretti larghi del giro 81 sono tolti.
- **Apertura più veloce, a parità di qualità.** three.js traduce in programma ogni materiale che ha un grafo di nodi suo, e grafi uguali fatti di nodi nuovi contano come diversi. Erano 1420 traduzioni per 230 programmi veri, tutte prima che la mappa compaia.
  - Ora `polvere()`, `vernice()`, `grana()` e il materiale velato del motore riusano gli stessi nodi: le traduzioni scendono a 937.
  - Le restanti sono soprattutto le passate delle ombre e le varianti vere di `vernice()`.
  - Immagini identiche a prima.

### Giro 84 — luce vera nella zona forni (cotta con i rimbalzi) e apertura dalla facciata, una stanza alla volta (19 dicembre 2026)
Francesco (foto alle 6:00): "questa luce nella zona forni è assolutamente irrealistica, cerca di capire come riprodurre la luce reale, anche con Blender"; per la lentezza: "il selettore di stanza pesa, lo puoi togliere; far partire l'inquadratura da fuori, dalla facciata, un po' in alto, e caricare le stanze da quel momento, mano a mano che ci si avvicina: zona forni, patio, Laboratorio".

**Luce della zona forni.**
- **Com'è nel vero** (video IMG_3683 e foto della sera):
  - di giorno la luce è calda e diffusa, entra dall'arco verso il patio e dalla porticina e rimbalza su muri bianchi e volta. Nessuna sorgente in alto: il faretto dalla volta dei giri 81 e 83 faceva la "pozza di luce in una stanza buia";
  - di sera ci sono le quattro applique.
- **Luce diffusa cotta con i rimbalzi** (`tools/cuoci_volume_rimbalzi.py`, nuovo). `tools/cuoci_volume.py` del patio conta solo il cielo visto: in una stanza a volta darebbe quasi zero ovunque.
  - Il nuovo strumento propaga la luce sulla griglia (un punto ogni 20 cm, 96 raggi per punto, 8 rimbalzi, muri al 75%). Fuori dalla scena c'è cielo, o terreno al sole verso il basso.
  - Geometria esportata dalla pagina (triangoli nelle coordinate della stanza); 20 secondi di calcolo.
  - Risultato (`prova/texture/forni_luce_volume.png`, letto con `luceCielo()` come nel patio): piena verso l'arco, circa un quinto al centro, un terzo vicino alla porticina, più scura sotto i tavoli e negli angoli.
- **Luci dirette.**
  - Di giorno, due luci morbide con le ombre, dalla porticina e dall'arco (muri e ante tagliano il fascio). Salgono all'alba e calano al tramonto.
  - Di sera, le applique verso il basso ora fanno ombra (mappe da 512 px), e restano accese fino alle 7 (prima alle 6 la sala diventava nera).
  - Tolti i faretti dalla volta e dal portone dei giri 81 e 83.

**Apertura.**
- **Si parte da fuori**: la vista "insieme" dell'esterno (facciata con il portone, un po' dall'alto). Con `?stanza=` si parte ancora da una stanza.
- **Una stanza alla volta.** Costruire le stanze è veloce; lento è preparare i programmi della scheda grafica.
  - Si prepara e si mostra subito solo la stanza di partenza; poi, in sottofondo, zona forni, patio e Laboratorio, ognuna preparata nascosta e mostrata quando è pronta.
  - Le luci di tutte le stanze stanno in un gruppo sempre visibile: l'insieme delle luci entra in ogni programma, e una luce arrivata dopo farebbe rifare i programmi di tutta la mappa.
  - Le etichette di una stanza compaiono con la stanza.
  - Misura (Chromium senza scheda grafica): mappa visibile dopo 3,3 s invece di 5,4 s.
- **Selettore delle stanze tolto.** Ci si muove spostando la vista e con i numeri delle zone: la stanza inquadrata diventa attiva da sola, come prima.

### Giro 85 — la mappa non partiva più sul telefono: troppe luci con ombre (19 dicembre 2026)
Francesco: "il motore non carica, non si apre, non funziona proprio più" (dopo il giro 84).
- **Causa.** Nel giro 84 le quattro applique della zona forni facevano ombra: le luci con ombre in tutta la mappa erano passate da 7 a 11.
  - Ogni luce con ombre aggiunge una texture (la sua mappa delle ombre) a *ogni* materiale della mappa, perché le luci valgono per tutta la scena.
  - I materiali più ricchi (modelli con foto, rilievo, ruvidità, luce del cielo, riflessi) arrivavano a 17 texture per programma. iPhone e molti telefoni ne reggono 16, e lì i programmi non si creano e la mappa non parte.
  - Il Chromium delle prove ne regge 32, per questo negli screenshot funzionava.
- **Correzione.** Le applique tornano senza ombre: 7 luci con ombre, al massimo 13 texture per programma. Resta tutto il resto del giro 84: luce cotta con i rimbalzi, luci morbide dalla porticina e dall'arco, apertura dalla facciata.
- **Perché non succeda più.**
  - `tools/schermate_comune.js` (usato da tutti gli script di screenshot) conta le texture di ogni programma e scrive un errore sopra 16: la versione rotta ne segnala 22.
  - Regola nuova in CLAUDE.md: al massimo 7 luci con ombre in tutta la mappa.
- Nota: il Chromium delle prove con WebGPU perde la scheda grafica dopo pochi secondi anche con le versioni che sul telefono funzionano, quindi non serve per riprodurre i problemi di WebGPU.


### Giro 86 — lavoro più veloce (19 dicembre 2026)

Francesco ha notato che le sessioni erano diventate lentissime. Cercate le cause: nessuna impostazione, hook o memoria rallenta; l'unica skill (`scan-to-threejs`) si carica solo quando serve.
- **I controlli con gli screenshot** duravano circa 3 minuti l'uno: senza scheda grafica la pagina disegna tutto via software, e prima di dirsi pronta riprende 36 volte la mappa per i riflessi dei vetri. Ora la mappa accetta `?riflessi=0` (salta le riprese) e `tools/schermata_nuova.js` lo aggiunge da solo: 100 s invece di 171. Per immagini da mostrare con i riflessi: `MAPPA_RIFLESSI=1`. Abbassare la risoluzione (`MAPPA_DPR`) non cambia nulla.
- **PERCORSO.md** era di 148 KB e ogni sessione nuova lo legge tutto: i giri 1–69 sono passati in `docs/PERCORSO-archivio.md` (56 KB restano qui).
- **Conversazioni lunghissime** rallentano ogni risposta: conviene aprire una sessione nuova ogni tanto, il contesto si ricostruisce da CLAUDE.md, da qui e dalle schede.

### Giro 87 — solo luci vere nella zona forni (19 dicembre 2026)

Francesco: le luci della sala devono essere quelle che ci sono davvero. Di giorno il sole, che entra dal patio e dalla porta e poi rimbalza; di sera le 4 applique; nel patio il faretto. Prima c'erano luci finte (i fasci del giorno dalla porticina e dall'arco, la luce di sera verso il patio, quella verso il piazzale e il rimbalzo con le ombre del faretto del patio). Occupavano i 7 posti con le ombre, e così le applique non potevano farne.
- Tolte tutte. Le luci con le ombre ora sono 7: sole, faretto del patio e 4 applique (luce verso il basso, larga e lunga 10 m), (sei in tutto, una libera).
- La luce sul piazzale è quella delle applique che esce da porticina, finestrella e arco: nessuna luce apposta.
- Il rimbalzo del faretto del patio resta senza ombre (`rimbalzo.ombra:false` in `faretto`); le luci di riempimento della sala sono scese da 16 a 8, così si vedono le ombre.
- Il fascio finto della porticina era stretto: per 75 cm dalla soglia il pavimento restava buio e la chiazza sembrava tagliata.

### Giro 88 — l'edificio fa ombra tutto intero (19 dicembre 2026)

Francesco: il sole passava dal tetto, e di sera la luce usciva dalla porticina in modo strano. Considerare l'edificio come un solo blocco in muratura, con la luce che entra ed esce solo dalle aperture.
- La causa era nel motore. I pezzi dell'esterno (facciate, tetti, terrazze) avevano le ombre spente, per non lasciare ombre quando sfumano con lo zoom, e i muri dello scan (Laboratorio) non facevano ombra. Per sole e applique quei pezzi non esistevano.
- Ora fanno ombra sempre, anche quando sono sfumati alla vista: l'ombra resta quella dell'edificio vero. I pavimenti e le finestre dello scan non fanno ombra.
- Verificato con raggi dal pavimento della zona forni verso il sole (alle 8, alle 12 e alle 16): nessun punto riceve sole diretto attraverso muri o volta. Dalla porticina il sole entra solo quando arriva quasi di fronte, perché lo spessore del muro lo taglia. Dalla sala, la luce esce solo dall'arco e dalla porticina.
- Di giorno la luce diffusa della sala è quella cotta in Blender con i rimbalzi (giro 84), che arriva dalle aperture.

### Giro 89 — ombre giuste sulla facciata, portone senza ombra dipinta, luce di sera che esce dritta (19 dicembre 2026)

Dalle foto di Francesco:
- **Il rettangolo strano sulla facciata** era l'ombra del "tetto solo per il sole" del giro 46. Era una lastra invisibile sopra la sala forni, lunga 10 m, che sporgeva 2,4 m davanti alla facciata. L'ho trovato con raggi dalla facciata verso il sole e l'ho tolto: ora fa ombra il tetto vero (giro 88).
- **Il portone:** la foto delle ante aveva l'ombra dell'arco "bruciata" (una fascia scura a sinistra e lungo la curva). L'ho schiarita nella foto, mantenendo le venature. Ora l'ombra la fanno le spalle in pietra, che seguono l'arco, e si muove con il sole.
- **Di sera** le applique vicine al portone sono puntate verso il portone, quelle vicine all'arco verso il patio.
- **La luce che esce:** la sola luce diretta passa dalla porticina in due fasci diagonali, uno per applique, e fisicamente è giusto. Il fascio "dritto" che si vede dal vero è la luce rimbalzata da muri, volta e pavimento chiari della sala. È cotta in Blender (Cycles) sull'edificio vero esportato dalla mappa, con le 4 applique come sorgenti (`tools/cuoci_notte_fuori.py`). Le unità sono controllate con la luce diretta: Cycles dà E/π come three.js. Si aggiunge al pavimento di patio e piazzale solo di sera (`forni_notte_rimbalzo.png`); dentro la sala restano le luci di prima. Non è una luce in più: non usa ombre né posti del telefono.
- **Ombre della chiesa sul piazzale:** con il sole della mappa (pomeriggio da sud-ovest) la chiesa e l'ala fanno ombra soprattutto verso la facciata. I raggi dal piazzale lo confermano: ombra solo in una striscia vicino alla chiesa. Facciate e tetti fanno già ombra dal giro 88.

### Giro 90 — applique verticali e fascio dalla porticina del giro 81 (19 dicembre 2026)

Francesco: il pavimento del patio era lattiginoso e con un taglio netto sulla soglia, le applique sparavano a 45° e il fascio dalla porticina non si vedeva. Le sue foto notturne: le applique illuminano in verticale (volta sopra, muro sotto), il patio resta buio, dalla porticina esce un fascio centrato. Ha indicato come giusto il fascio del giro 81.
- Le applique tornano verticali, su e giù. Quelle verso il basso fanno le ombre (cono 0,9).
- Tolta la mappa del rimbalzo cotta al giro 89 (`forni_notte_rimbalzo.png`). Aggiungeva lo stesso grigio su lastre di colori diversi, e sbiancava il patio. Resta lo script `tools/cuoci_notte_fuori.py`, se un giorno servisse. Torna la luce propria del pavimento della sala, che sfuma verso l'arco (giro 60).
- Torna il faretto del giro 81 dentro la sala davanti al portone, con le ombre, che esce solo da porticina e finestrella. È la settima luce con le ombre: sole, faretto del patio, 4 applique, questa.

### Giro 91 — la luce delle applique esce anche dall'arco (19 dicembre 2026)

Francesco: gli oggetti del patio di sera sono troppo scuri. Nella sua foto la luce delle applique passa dall'arco, illumina il patio e si vedono le ombre per terra. Chiede che la luce delle applique non resti chiusa nella sala ed esca da porticina e arco.
- **Perché serve una luce che parte dall'apertura:** le applique sono sui muri laterali, quindi la loro luce diretta esce dalle aperture solo in diagonale. Il fascio centrato è la luce che la sala bianca rimanda fuori. Per questo è fatta come due luci dentro la sala, una davanti al portone (giro 81) e una davanti all'arco (come al giro 54), accese con le applique (18–7). Con le ombre passano solo dalle aperture, e sedie, bidoni e scala del patio fanno ombra per terra.
- **Limite del telefono:** ora le luci con le ombre sono 8. Il programma più pesante arriva a 14 texture su 16, e lo script degli screenshot non segnala errori. La regola di CLAUDE.md passa da 7 a 8.

### Giro 93 — si torna al giro 91, ombre più morbide, niente cono di faro sul portone (19 dicembre 2026)

Francesco: il giro 92 (luce rimbalzata cotta in Blender al posto delle due luci davanti alle aperture) era peggio, quindi si torna al giro 91.
- Ombre un po' più morbide (4 invece di 2) per le luci che escono dall'arco sul patio e dalla porticina sul piazzale.
- **Il cono sul portone:** da dentro si vedeva il cono della luce della porticina proiettato sul portone. Ora la luce parte dal centro della sala (prima era a 1,4 m dal portone), con il cono largo (1,1) e tutto sfumato. Il portone è illuminato in modo uniforme, e la forma del fascio sul piazzale la fa solo il vano della porticina.

### Giro 94 — fascio della porticina più largo e sfumato, ombre più morbide (19 dicembre 2026)

Francesco: il fascio dalla porticina sul piazzale è troppo stretto. Lo vuole più largo, più sfumato e anche un po' più debole. Il taglio dell'ombra dall'arco sul patio è troppo netto.
- La larghezza del fascio la decide quanto la luce è lontana dalla porticina: dal centro della sala (3,5 m) era largo circa 1 m a 3 m dalla porta. Ora la luce è a 1,2 m dalla porta, e il fascio è largo circa 2 m.
- Intensità da 40 a 13: più vicina, a parità di valore sarebbe circa 2,4 volte più forte, e così risulta un po' più debole di prima.
- Cono 1,3, con il bordo che cade fuori dal portone: da dentro non si vede il cerchio del faro (giro 93).
- Ombre con sfumatura 8 (prima 4) sia per la porticina sia per l'arco.

### Giro 95 — facciata alta del Laboratorio, terrazze e fianco sul vicolo (19 dicembre 2026)

Francesco (screenshot cerchiato e video dal drone, che non entra nel progetto): la facciata alta deve avere la texture, l'altezza e le finestre della fascia centrale (quella sul patio); poi tetti e terrazze sopra i forni e il fianco sul vicolo, "che fa schifo". Dopo la prima prova: "il fianco si vede che sono foto incollate una di fianco all'altra; il terrazzo non è così chiaro, è un grigio più scuro, antico".
- **Facciata alta (edificio del Laboratorio).** Le due fasce ai lati di quella del patio ora sono alte come lei, 13,85 m (prima 15), e anche il tetto, i fianchi e la cornice scendono. Il muro è la foto del muro alto del patio senza la colonna di finestre (`esterno_muro_lab.webp`, da `tools/muro_lab_da_foto.py`: le due strisce ai lati delle finestre a tutta altezza, accostate senza giunta), messa alla quota vera, così file dei conci e cornice continuano quelle della fascia centrale.
- **Finestre delle fasce laterali:** ritagli della stessa foto (vetro, telaio, davanzale), nei vani veri con le spalle in pietra, come sul patio. Colonne invariate (foto dal drone: x = 1,85, −8, −9,68); quote della fascia centrale: in alto da 10,41 a 12,47 m, in basso con la cima a 8,93 m. Sopra la terrazza dietro la scala la finestra bassa è una porta finestra; sopra il tetto verso la chiesa (7,3 m) le finestre basse partono 15 cm sopra il tetto (più corte).
- **Fianco sul vicolo:** la foto ripetuta lungo 30 m si vedeva incollata. Ora è intonaco consumato (Poly Haven, CC0) tinto del rosa della foto, a due scale mescolate a chiazze, con colature e l'umido che risale al piede.
- **Terrazze e tetti:** lastre di pietra vecchie (Poly Haven, CC0) grigio scuro antico, girate e mescolate perché la tessera non si ripeta, con i licheni scuri. Parapetti e comignoli con il muro del convento e le copertine in pietra leccese (anche sul parapetto della terrazza dietro la scala, lungo il vicolo); marcapiano e copertine del fianco in pietra leccese.
- Solo nella mappa nuova: in `stanze/esterno.js` i pezzi sono marcati (`terrazza`, `rosa`, `fianco`, `pietra`) e `prova/stanze/esterno.js` (funzione `convento`) cambia i materiali; la mappa disegnata non cambia.

### Giro 96 — la mappa deve essere veloce: niente riflessi a 360° sul telefono (19 dicembre 2026)

Francesco: "su PC carica ma è lento, sul telefono non carica più o è lentissimo: dev'essere veloce".
- **Misure** (Chromium, iPhone simulato, numero di programmi di disegno compilati all'apertura e tempo fino a "pronto"):
  - prima del giro 95: 233 programmi, 157 s; con il giro 95: 249 programmi, 171 s;
  - senza le riprese a 360° dei vetri: 145 programmi (prima del giro 95) e 157 con il giro 95.
  Il giro 95 aggiungeva poco (16 programmi, due texture a 1K e una ripresa in più per i vetri nuovi). Il grosso erano già le riprese a 360° dei vetri: una novantina di programmi in più e 12 disegni di tutta la mappa all'apertura. Probabilmente il giro 95 ha fatto superare all'iPhone il suo limite.
- **Sul telefono niente riprese a 360°** (`riflesso()` in `prova/attrezzi.js`): i vetri restano lucidi (riflettono la luce d'ambiente) e quelli fatti con le foto mostrano i riflessi veri delle foto. Sul computer restano.
- **Risoluzione di disegno sul telefono 1,5** (prima 2): quasi metà dei pixel da calcolare a ogni fotogramma. `?px=2` per confrontare.
- **Esterno più leggero** (`prova/stanze/esterno.js`): un solo grafo di nodi per tipo di materiale (muro, fianco, pietra, terrazze), condiviso da tutti i pezzi; meno rumori calcolati per pixel; texture nuove in WebP con la versione a 512 px per il telefono; i vetri delle finestre nuove sono la foto, senza ripresa a 360°.
- Da fare se serve ancora più velocità: ridurre i programmi (157) unendo materiali simili, e i pezzi (1528) unendo quelli fermi dello stesso materiale.

### Giro 97 — meno programmi e meno pezzi: materiali simili e pezzi fermi uniti (19 dicembre 2026)

Francesco: "unisci il grosso dei materiali simili (oggi 157 programmi), quelli con più impatto, e i pezzi fermi con lo stesso materiale".
- **Misure** (Chromium, iPhone simulato, `?riflessi=0` come il telefono): programmi da 157 a **108**, pezzi disegnati da 1508 a **742**; apertura nel simulatore da ~82 s a ~41 s.
- **Vernici in un solo programma** (`vernice()` in `prova/attrezzi.js`): ruvidezza, usura, polvere e buccia stavano scritte nel grafo dei nodi, quindi ogni combinazione (forni, scaffali, cabine) era un programma a sé: una quarantina. Ora la ruvidezza è quella del materiale e gli altri valori stanno in `userData` del materiale (letti con `materialReference`): un grafo solo per tutte. L'aspetto non cambia.
- **Intonaco rosa e pietra della chiesa** (`prova/stanze/esterno.js`): un grafo per famiglia, la tinta nel colore del materiale.
- **Pezzi fermi uniti** (`unisciFermi()` in `nuova/motore.js`, vale per tutte le stanze, prima della prima preparazione): i pezzi con lo stesso materiale, le stesse ombre e gli stessi lati dello spaccato diventano un pezzo solo, nell'antenato che conta (la stanza, una zona, un gruppo con dati propri). Due materiali con le stesse proprietà contano come uno (`mk()` del Laboratorio ne fa uno nuovo per ogni pezzo), ma non i trasparenti (sfumano) e quelli con un bagliore (selezione, luci della sera). Restano soli i pezzi cliccabili, muri e volte che sfumano, sospesi, oggetti con un nome, specchiati, con più materiali, geometrie oltre 20 000 vertici e i modelli che arrivano dopo. La selezione resta sul singolo elemento. `?unisci=0` lo spegne per confrontare: le schermate con e senza sono uguali.

### Giro 98 — mappa pulita e muri che si comportano come un edificio solo (19 dicembre 2026)

Francesco: "per il momento togli i riquadri evidenziati (arco, porta, ingresso) e i marcatori con i numeri: lascia solo la mappa pulita. Zoomando nel patio la facciata del patio non scompare e non si vede il Laboratorio: tutte le mura devono comportarsi come un'unica struttura".
- **Mappa pulita** (`nuova/motore.js`, costante `ETICHETTE`): per ora niente etichette sopra la mappa (nomi delle porte, numeri delle zone, ripiani) e niente piastre delle porte; i suggerimenti non parlano più di numeri. Le zone restano nell'elenco a lato e gli oggetti restano cliccabili. `?etichette=1` rimette tutto (la decisione "etichette solo con lo zoom" vale quando torneranno).
- **Facciata del patio**: nella mappa nuova la facciata alta del Laboratorio era solo un muro del patio, tolto dallo spaccato dal lato del Laboratorio ma sempre pieno dal lato del patio, mentre le sue fasce laterali (esterno) sfumavano con lo zoom. Ora facciata e fasce seguono la stessa regola dei muri dell'esterno addossati a una stanza (`'muro'`, copre il Laboratorio): dal lato del patio sfumano con lo zoom e lasciano vedere il Laboratorio; dal lato del Laboratorio lo spaccato del patio toglie facciata e fasce insieme (`M.lato(o,'patio:facciata')`: un pezzo di una stanza può stare sul lato di un'altra); dentro il Laboratorio e nella vista "Dentro" restano pieni.
- **Muro dell'arco** tra patio e zona forni: stessa regola da entrambe le parti (nel patio copre la zona forni, nella zona forni copre il patio). Prima, guardando la zona forni dal patio (o il patio da sud) l'arco restava pieno e copriva la stanza dietro.
- Regola unica, quindi: un muro esterno o di confine tra due stanze, visto dal lato opposto alla stanza che copre, sfuma con lo zoom; visto dall'altro lato lo toglie lo spaccato; da dentro resta.

### Giro 99 — dal patio, da vicino, la facciata resta (20 dicembre 2026)

Francesco: "dal patio da vicino la facciata non deve sparire". Facciata, fasce laterali e muro dell'arco coprono ora anche il patio (`['laboratorio','patio']`, `['zona-forni','patio']`): con la camera dentro il patio (sotto i 6,5 m, il suo riquadro "dentro") restano piene come i muri di una stanza; da sopra il patio o da fuori, avvicinandosi, sfumano ancora e lasciano vedere il Laboratorio e la zona forni (giro 98).

### Giro 100 — Totore, il gioco della gatta: primo prototipo (20 dicembre 2026)

Francesco: un minigioco in una pagina a parte in cui si è Totore, la gattina del convento, e si esplorano gli ambienti della mappa nuova a livello del pavimento, saltando su sedie, tavoli e ripiani.
- **Pagina a parte che usa il motore della mappa** (`gatta/index.html`, `gatta/gioco.js`): la pagina mette `window.GIOCO` e carica `nuova/motore.js`, che costruisce le stesse stanze con gli stessi file. Così ogni miglioramento della mappa arriva anche al gioco. Nel motore c'è solo un aggancio generico (vale per qualunque gioco): con `window.GIOCO` niente OrbitControls, clic sugli oggetti, limiti della vista, sfumature dei muri e spaccato; `GIOCO.avvia(api)` riceve scena, camera, stanze e muri prima della preparazione dei programmi (i materiali della gatta si preparano con quelli della mappa), `GIOCO.passo(t)` a ogni fotogramma. La pagina del gioco ha, nascosti, gli elementi dell'interfaccia della mappa che il motore cerca per id.
- **Movimento senza motore fisico** (`gatta/mondo.js`): la gatta è una capsula (raggio 12 cm, alta 24 cm) spinta fuori dai triangoli dei pezzi della mappa, a passi di al massimo 4 cm (non attraversa i muri sottili). Per i triangoli c'è **three-mesh-bvh** 0.10.1 (licenza MIT, da jsDelivr): un albero per pezzo, costruito solo quando la gatta ci si avvicina (all'apertura non costa nulla). Gli appoggi (normale verso l'alto) spingono solo in su, così sui pavimenti storti degli scan la gatta non scivola. Non si scontra con fasci di luce finti, piastre invisibili e vetri molto trasparenti; i modelli che arrivano dopo l'apertura entrano nel mondo man mano.
- **Salto** fino a 1 m (sedie, panche, tavoli sì; un forno alto con due salti, da un appoggio intermedio). **Gradini** fino a 22 cm si salgono camminando (la scala del patio): un raggio dall'alto controlla che oltre l'urto ci sia davvero un piano, così un muro non diventa un gradino. Se cade sotto il terreno torna all'ultimo punto sicuro.
- **Camera** in terza persona bassa (1,45 m dalla testa della gatta), torna pian piano dietro di lei quando cammina. Se tra la gatta e la camera c'è un muro, una volta o un lato dello spaccato, quel pezzo sfuma (o sparisce alla vista, se il suo materiale non sfuma: l'ombra resta); se c'è un mobile o un oggetto, la camera si ferma davanti.
- **Comandi**: telefono, levetta che nasce dove si appoggia il pollice nella metà sinistra e pulsante "Salta" a destra; trascinando nella metà destra si gira la vista. Computer: WASD o frecce, spazio, Maiusc per correre, trascinando con il mouse si gira la vista, rotella per la distanza. Sul telefono la levetta spinta fino in fondo fa correre.
- **Totore per ora** è una gattina fatta di forme (`gatta/totore.js`), con camminata, corsa, salto, seduta dopo un po' ferma e coda che ondeggia. Poi un gatto 3D animato con licenza libera, ricolorato come Totore dalle foto di Francesco (solo riferimento, mai nel repository). Il modello Sketchfab proposto ("Cat in Motion", CC-BY) non ha animazioni né scheletro ed è di 390 000 triangoli: non va bene come gatta animata.
- **Misure** (Chromium, iPhone simulato, `?riflessi=0`, `tools/schermata_gatta.js`): gioco visibile in ~4,8 s con 55 programmi, mappa completa in ~72 s con 147 programmi (come la mappa: la gatta ne aggiunge 1–2). Provati: muro del patio (si ferma a 12 cm), salto sul tavolo della zona forni (atterra a 0,87 m), scala del patio salita camminando fino a 1,5 m.
- Indirizzo: `gatta/?stanza=patio` (anche `zona-forni`, `esterno`).

### Giro 101 — la gatta senza ombra, e la ricerca del gatto animato (20 dicembre 2026)

Francesco: "cerca il gatto e rimuovi l'ombra del gatto per ora".
- **Ombra:** la gattina non fa più ombra (`gatta/totore.js`); riceve ancora quelle della mappa.
- **Gatto animato da Sketchfab** (ricerca con l'API: animati, scaricabili, CC0, CC-BY o CC-BY-SA). Quasi tutti hanno una sola animazione o sono personaggi (Cartoon Cat, Maxwell, Pop Cat…). I due adatti sono dello stesso autore (DreamNoms, CC-BY), quadrupedi realistici e leggeri:
  - *Somali Cat Animated ver 1.2* (7 600 triangoli, scheletro di 35 ossa, una texture del pelo): Idle, WalkClean, SitDown, SittingIdle, StandUp;
  - *Tuxedo Cat Animated 2.0* (6 400 triangoli, 47 ossa, nessuna texture: i colori sono materiali, si ricolora cambiando un colore): IdleNorm, WalkCycle, IdleTailSwoosh, SitDown, IdleSit, StandUp.
  Nessuno dei due ha corsa e salto: la corsa sarà la camminata più veloce, il salto una posa fatta nel codice.
- **Com'è Totore** (foto di Francesco, solo riferimento, non nel repository): tigrata "torbie", pelo bruno-grigio con strisce scure, chiazze color rame su fronte, muso, petto e fianchi, mento bianco, naso rosa, occhi verdi, corporatura snella. Il candidato giusto è quindi il **somalo**: ha una texture del pelo da ridipingere come lei (512 px). Il tuxedo ha i colori a zone nette e non farebbe le strisce.
- Intanto la gattina semplice ha i colori di Totore.

### Giro 102 — Totore diventa il gatto animato (20 dicembre 2026)

Francesco: "vai" (carica il somalo animato e ridipingilo come Totore).
- **Modello**: "Somali Cat Animated ver 1.2" di DreamNoms (Sketchfab, CC-BY 4.0, crediti in `prova/texture/FONTI.md` e `gatta/modelli/FONTE.txt`). `tools/prepara_totore.py` lo scarica (controllando la licenza) e scrive `gatta/modelli/totore.glb` (circa 900 KB, quasi tutto animazioni). Toglie la lastra sotto le zampe, il vetro trasparente degli occhi e i baffi trasparenti (ogni trasparente è un programma in più), le vernici lucide degli occhi e la luce propria del pelo.
- **Pelo ridipinto come Totore** a 512 px. Il disegno non si fa sulla texture piatta, dove le parti del corpo sono sparse e tagliate, ma sul corpo: per ogni pixel della texture lo script trova il punto del gatto in posa di riposo e lì decide il colore. Strisce trasversali sul corpo (tigrato "mackerel"), riga scura sulla schiena, anelli su zampe e coda, punta della coda scura, righe sulla fronte, chiazze rame leggere su fianchi, petto e muso. Restano quelli del disegno originale: bianchi di mento e muso, cuscinetti, ombreggiature. Occhi verde chiaro.
- **Animazioni** (`gatta/totore.js`): ferma (Idle), cammina (WalkClean, più veloce con la velocità: la corsa è la camminata accelerata), dopo 3 s ferma si siede (SitDown, poi SittingIdle). Il salto è una posa: camminata ferma a metà passo, corpo inclinato in su salendo e in giù scendendo. Alta 32 cm alle orecchie, nessuna ombra (giro 101).
- Il modello si scarica insieme alla mappa, non dopo: all'avvio del gioco di solito è già arrivato. Se non arriva, o con `?gatta=semplice`, resta la gattina fatta di forme.
- **Misure** (iPhone simulato, `?riflessi=0`): visibile in ~4,9 s con 58 programmi (3 in più, per i pezzi con le ossa), tutto pronto in ~73 s con 150 programmi.

### Giro 103 — il pelo di Francesco e proporzioni giuste (20 dicembre 2026)

Francesco: "usa questa mappa per la texture; il gatto ha il collo molto allungato e la coda un po' troppo paffuta". E sul collo: "invece di modificare ogni frame del gioco conviene modificare direttamente il modello".
- **Pelo:** la mappa fornita da Francesco, con la stessa disposizione della texture del modello (tigrato realistico, petto e mento chiari, cuscinetti rosa). Si tiene in `gatta/modelli/pelo_totore.jpg` a 512 px; `tools/prepara_totore.py` la mette nel modello con i bordi delle isole allargati (niente nero sulle cuciture). Il pelo calcolato del giro 102 resta con `--disegnato`.
- **Proporzioni nel modello, non nel gioco** (`tools/prepara_totore.py`): il collo è accorciato nello scheletro (la posizione dell'osso della testa rispetto al collo × 0,62, a riposo e in tutte le animazioni); la coda è assottigliata nella geometria (vertici avvicinati al suo asse, × 0,62, sfumando verso la radice). `gatta/totore.js` usa il modello così com'è. Altezza alle orecchie 30 cm.

### Giro 104 — niente zoom per sbaglio, partenza dall'ingresso, occhi e coda (20 dicembre 2026)

Francesco: "ho zoomato sulla pagina e mi ha zoomato pure il gioco e non riuscivo a dezoomare"; "fai partire il gatto da fuori, dall'ingresso, già in direzione della porticina"; "occhi meno verdi, sembra posseduta; coda un po' più corta".
- **Zoom della pagina bloccato** (`gatta/index.html`): `maximum-scale=1` e `user-scalable=no` (che Safari sul telefono ignora), `touch-action:none` su tutta la pagina, e in più si fermano i gesti di pizzico di Safari, i pizzichi a due dita, il doppio tocco, Ctrl + rotella e Ctrl + / −. La distanza della camera resta sulla rotella del computer.
- **Partenza:** senza `?stanza` si parte dal piazzale, 3,4 m davanti alla porticina del portone (x −3,56, z −19,09 nel mondo), girati verso di lei. Camminando dritti si entra nella zona forni.
- **Occhi** verde oliva spento e poco lucidi (i colori dei materiali glTF sono lineari: il verde di prima sullo schermo era chiaro e acceso).
- **Coda più corta** (× 0,72) nel modello: vertici e ossa della coda più vicini alla radice, nella posa di riposo, nella posa di legame (matrici inverse) e in tutte le animazioni.
- Misure con la partenza da fuori (iPhone simulato): visibile in ~5,1 s con 66 programmi (si apre per primo l'esterno, come nella mappa).

### Giro 105 — un salto da gatto (20 dicembre 2026)

Francesco: "migliora l'animazione del salto". Prima era la camminata ferma a metà passo, inclinata.
- Il modello non ha un'animazione di salto, e la camminata non ha momenti "distesi" o "raccolti" (andatura laterale: provato misurando le zampe lungo tutto il ciclo). Il salto si fa quindi nel gioco (`gatta/totore.js`, `salto()`), sopra la posa da ferma: le ossa delle gambe ruotano sul loro asse x seguendo la velocità verticale. Alla spinta le zampe davanti si piegano sotto il petto e quelle dietro si distendono all'indietro; in cima e scendendo quelle dietro si raccolgono sotto la pancia e quelle davanti si allungano verso il basso per atterrare. Il corpo si inclina seguendo la traiettoria.
- Nel modello piedi e cuscinetti sono ossa a sé (i bersagli delle animazioni), non attaccate alle gambe: nel salto vengono riportati in fondo alla gamba, altrimenti restavano a terra staccati.
- Piccolo allungamento alla spinta e schiacciamento all'atterraggio; il passaggio da terra all'aria e ritorno è sfumato.
- Verificato: pose ferme alla spinta, in cima e in caduta; salto vero sul tavolo della zona forni (atterra a 0,87 m), nessun errore. Con `window.gatta.totore.diag` si possono bloccare e fotografare le pose.

### Giro 106 — aggrapparsi, posti preferiti con le fusa, modello più leggero (20 dicembre 2026)

Francesco ha provato il gioco e approvato il piano: aggrapparsi ai bordi, posti preferiti con le fusa, modello più leggero.
- **Aggrapparsi** (`gatta/gioco.js`, `aggrappa()` e `tiraSu()`): se in aria Totore urta il fianco di un piano spingendo verso di esso, e il bordo è al massimo 30 cm sopra la sua testa, si tira su in 0,36 s (prima sale, poi avanza sul piano). Condizioni: posto per lei sul piano (sonda 28 cm oltre il fianco), niente sopra la testa, niente in mezzo (un muro più alto, una tramezza). Con il salto da 1 m arriva così a piani fino a ~1,5 m. Verificato con una cassa di prova alta 1,3 m nel patio: da vicino sale, da 60 cm non ci arriva e ricade.
- **Posti preferiti** (`gatta/posti.js`): le sedie rosse del patio, il tavolo nero della zona forni, la cima della scaffalatura del Laboratorio, il muretto dall'altra parte del vicolo. Ferma lì per un secondo, Totore si accuccia, respira piano e fa le fusa; la prima volta un avviso ("Un posto preferito di Totore… (1 di 4)"), e i posti trovati restano salvati nel telefono (localStorage). Misure prese con sonde sui piani della mappa.
- **Fusa sintetizzate** nel browser (WebAudio): rumore scuro filtrato, pulsato a 25 colpi al secondo come le fusa vere, con il respiro. Nessun file audio, quindi nessuna licenza né registrazioni con persone. L'audio si apre al primo tocco (regola dei browser) e resta acceso a volume zero (Safari sul telefono non lo riaccenderebbe fuori da un gesto); pulsante 🔊/🔇 accanto a "← Mappa", la scelta resta salvata.
- **Modello più leggero** (`tools/prepara_totore.py`, `semplifica()`): nelle animazioni si tolgono i fotogrammi chiave che si ricavano interpolando i vicini (scarto ≤ 0,0005) e i canali fermi diventano un solo valore; i tempi uguali si condividono (corretto nel giro 107: lo scarto si sommava). Fotogrammi chiave 18 006 → 4 006, file 920 → 544 KB (~240 KB compresso). Scarto massimo rispetto a prima 0,005 sui quaternioni (sotto il grado), a vista identico.

### Giro 107 — revisione del progetto (22 dicembre 2026)

Francesco: "Rivedi questo progetto". Riletti il gioco e il motore della mappa nuova, provato il gioco sul telefono simulato. Corretto:
- **Levetta indietro**: la camera inseguiva la gatta mentre veniva verso di lei, e Totore girava in tondo (cerchi di 25 cm). Ora la camera la segue sempre meno quanto più viene verso la camera: indietro torna davvero indietro.
- **Fine del terreno**: oltre il bordo dei pavimenti (vicolo, piazzale, dietro il Laboratorio) la gatta cadeva nel vuoto e riappariva altrove. Ora il terreno del motore, a −3 cm, fa da fondo ovunque (`FONDO`), con un limite invisibile attorno al convento (`CONFINI`).
- **Muretto del vicolo**: spesso 22 cm, la presa cercava il piano 28 cm avanti e non lo trovava. Seconda sonda a 23 cm: ora ci si aggrappa.
- **Fusa su iPhone**: l'audio si apriva quando il dito si appoggia, ma Safari conta il gesto quando si alza. Aggiunti `pointerup`, `touchend` e `click`, e la ripresa dopo un'interruzione (una telefonata). Da confermare sul telefono vero.
- **Salto premuto mentre si tira su**: non resta più in memoria (partiva un salto appena in piedi).
- **Animazioni di Totore**: `semplifica()` controllava solo il fotogramma corrente e l'errore si sommava (fino a 0,005, dieci volte la soglia scritta). Ora controlla tutto il tratto: scarto massimo 0,0005, 4 119 fotogrammi chiave, 546 KB.
- **GLTFLoader** si scaricava due volte (il precarico aggiungeva `?v=` all'indirizzo di jsDelivr).
- Testi vecchi: la nota nella pagina della mappa diceva realistico solo il patio; il README parlava solo del Laboratorio.
- Confermato: i muri tra camera e gatta sfumano (non era mai stato visto in uno screenshot); le fusa partono in tutti e quattro i posti; si arriva saltando su tutti e quattro (la scaffalatura dalla pressa, di corsa).

### Giro 108 — seconda revisione: tocco e ripiani (22 dicembre 2026)

Francesco: "Rivedi questo progetto con il nuovo modello". Il giro 107 aveva guardato soprattutto il gioco e i testi; qui la mappa nuova. Ogni difetto è stato riprodotto sulla versione pubblicata prima di correggerlo.
- **I ripiani della scaffalatura del Laboratorio non si accendevano più toccandoli.** Colpa dell'unione dei pezzi fermi (giro 97): il ripiano teneva i pezzi vecchi, ormai tolti dalla scena. Ora gli oggetti di un ripiano si uniscono solo tra loro e il ripiano riceve il pezzo unito. Regola: chi tiene un elenco di pezzi da usare dopo l'apertura deve dirlo a `unisciFermi()`.
- **Toccando la facciata si apriva la scheda di un oggetto dietro** (per esempio il forno rosso). Ora ciò che si vede (muri, volte, facciate con opacità sopra 0,5) copre ciò che sta dietro; quello che è sfumato o tolto dallo spaccato no.
- **Oggetti fatti di più pezzi** (`selezionabile()`): si evidenzia tutto l'oggetto, non solo il pezzo toccato (i contenitori dello smaltimento: 1 pezzo su 6).
- **Ombre da vicino (deciso nel giro 109: ombre vere):** muri, tetti e volte sfumati del tutto diventano `visible=false` e smettono di fare ombra, quindi nelle viste 3D e dall'alto entra il sole anche dove l'edificio vero fa ombra (contro la regola del giro 88). Provato a tenerli sul livello `NASCOSTO`: ombre coerenti con la vista "Dentro", ma il patio e il Laboratorio visti in 3D diventano molto più scuri (alle 11 cambia circa un terzo dell'immagine).
- Testi: il primo suggerimento parlava ancora dei numeri, tolti al giro 98; intestazione del motore aggiornata.
- **Precisazione sul giro 97:** il confronto delle immagini contava solo le differenze oltre 40 su 255, quindi "uguali" vuol dire uguali a vista, non pixel per pixel; e non provava la selezione, dove infatti c'era il guasto.

### Giro 109 — ombre sempre vere, e i muri tra le stanze restano finché si guarda la stanza (22 dicembre 2026)

Francesco, con due foto dal telefono: "non tutte le mura scompaiono e di conseguenza non tutte le ombre; mi piacerebbe che le ombre fossero realistiche, se non arriva il sole non forzarlo, mantenendo l'illuminazione che già abbiamo"; "le mura delle stanze non devono scomparire così presto: prima avvicinarsi e vedere l'interno della zona forni, poi passare al patio facendo scomparire il muro con l'arco, e lo stesso per il Laboratorio; avere un'idea della stanza in cui ti trovi".
- **Ombre:** le fa sempre l'edificio intero, anche con muri, tetti e volte sfumati. Un pezzo sfumato del tutto passa al livello `NASCOSTO` (`svanisci()`): la camera non lo vede, il sole sì. Le altre luci sono quelle di prima. Le viste 3D sono più scure di prima, com'è giusto: il sole entra solo dalle aperture e dall'alto del patio.
- **Muri di confine** (`confine:true` nei `lati`: arco e facciata del patio): regola nuova, `confini()` nel motore, al posto di quelle dei giri 98 e 99. Il muro resta in piedi finché il punto guardato è nella stanza da questa parte; si dissolve, con ciò che vi è appeso, quando il punto guardato è entrato nella stanza dietro (da 0,2 a 1,4 m) e la vista è vicina (tra 15 e 12 m sul lato corto dello schermo). Vale nei due sensi.
- **Passare di stanza:** spostando la vista con due dita, oppure da vicino con un doppio tocco sul muro di confine (la pagina non ha un selettore delle stanze, e con il solo zoom non si passerebbe mai).
- I muri laterali, il portone e il muro sul vicolo tengono le regole di prima.

### Giro 110 — pizzicare è camminare, muri netti, ombre complete anche da vicino (22 dicembre 2026)

Francesco, con due foto dal telefono: "c'è ancora qualcosa di strano con le ombre e la navigazione per arrivare al lab è difficile, quel muro quasi non scompare. Identifica tu una maniera intelligente di gestire le mura: navigare lo spazio intero, ma anche vedere la stanza nella sua interezza, con le mura e tutto".
- **Ombre:** la mappa delle ombre si stringeva attorno al punto guardato (da vicino 12 m di lato), e fuori da lì tutto risultava al sole: da vicino, patio e arco si accendevano. Ora copre un riquadro fisso, visto dal sole (`RIQUADRI`): gli edifici da vicino, anche i dintorni da lontano. Sul telefono circa 2 cm per pixel. In più non si ridisegna più a ogni spostamento.
- **Pizzicare è camminare** (`cammina()` nel motore, anche con la rotella): da lontano lo zoom avvicina; sotto i 14 m il punto guardato avanza nella direzione della vista e la camera lo segue da circa 8 m, con la stessa inclinazione. Si attraversano le stanze una dopo l'altra (portone, zona forni, patio, Laboratorio), tenendosi verso la mezzeria. Contro un muro, o guardando dall'alto in basso, si avvicina e basta.
- **Due dita** scorrono sul pavimento (`screenSpacePanning=false`): prima, da una vista bassa, andavano in su e in giù.
- **Muri di confine:** o ci sono o non ci sono. Si aprono quando il punto guardato è 40 cm oltre il muro, si richiudono tornando indietro (`CONFINE`); la dissolvenza è solo il passaggio. Entrando nel patio si vede la facciata intera, entrando nel Laboratorio si vede il Laboratorio.
- **Nome della stanza:** alzando il primo di due diti il motore dimenticava lo spostamento e il nome a volte restava indietro. Corretto.

### Giro 111 — revisione della mappa nuova e Laboratorio realistico (22 dicembre 2026)

Francesco: "migliora il modello realistico… fatti prima un audit… senza alterarne le componenti… integrità degli oggetti… leggero e altamente realistico"; poi 22 foto del Laboratorio e "trova le texture online nei domini consentiti". Oggetti, misure, posizioni e testi non cambiano.
- **Laboratorio:** restano gli oggetti di `stanze/laboratorio.js`; `vestiLaboratorio()` in `prova/stanze/laboratorio.js` cambia materiali e luce. Texture CC0 di ambientCG (`FONTI.md`), scelte e tinte guardando le foto. Intonaco caduto e umidità sono disegnati dal materiale nei punti visti nelle foto. Le foto non sono nel progetto. Provati e scartati i marmi generati da script (Francesco vuole texture vere).
- **Luce del Laboratorio:** un volume cotto (`lab_luce_volume.png`) per il giorno e per i cinque faretti di sera: nessuna luce con ombre in più (limite dei telefoni, giro 85).
- **Peso, mappa intera sul telefono simulato:** triangoli 614 603 → 537 787, programmi 155 → 86 (vista del Laboratorio), geometrie 20 → 16 MB. Texture circa uguali (198 MB). Il guadagno viene dagli spigoli dei box (un segmento), dal tubo a spirale della zona forni, dai materiali doppi disegnati in un passaggio solo e dall'ombra che non ricompila ogni materiale (`?ombrepiene=0` per confronto).
- **Errore corretto:** i programmi preparati in anticipo erano per l'uscita sbagliata (avviso WebGL "missing fragment shader outputs"): `rp.prepara()` ora tiene la destinazione della passata per ogni pezzo.
- **Ripiani e finestre toccati:** si accendevano solo al movimento successivo, perché `glow()` non chiedeva di ridisegnare (il giro 108 aveva corretto solo l'elenco dei pezzi). Ora la luce si vede subito.
- **Comignoli:** il cappello galleggiava 5 cm sopra la canna. Chiusi.
- **Controllo:** confrontati i 1882 pezzi prima e dopo (nome, posizione, ingombro, visibilità): cambiano solo i tre comignoli. Zona forni, patio ed esterno uguali a vista. Provato su telefono simulato, non su un iPhone vero.

### Giro 112 — la luce di sera del Laboratorio non è più a chiazze (22 dicembre 2026)

Francesco, con una foto dal suo iPhone alle 22: "la luce sembra un po' a chiazze". Guardando le parti una per una i difetti erano due.
- **Luce rimbalzata a nuvole:** cotta con 128 raggi per punto, coglieva a caso le macchie brillanti dei faretti. Ora 1536 raggi (50 secondi, su tutti i core) e ombre da una lente larga, non da un punto. Anche la luce del giorno è più liscia. Nel file la sera è in radice, per avere gradini fini nelle zone scure.
- **Muri bruciati sotto i faretti:** stanno a 30–50 cm dal muro e la luce calava con 1/r². Ora 1/(r² + 1), uguale nella pagina e nella cottura, e la luce rimbalzata è compressa come quella del giorno.
- Se si cambia una delle due formule va cambiata anche l'altra e il volume va ricotto.

### Giro 113 — il Deposito accanto al Laboratorio (22 dicembre 2026)

Francesco: "lo scan con la app 3dmodelanything della stanza adiacente al laboratorio… integra il deposito nel modello". Quarta stanza interna, rifatta con la skill `scan-to-threejs`. Specifiche, misure e ciò che è stimato: `docs/stanze/deposito.md`.
- **Metodo:** muri, volta, pedane e scala misurati sulla nuvola di punti; arredi dagli ingombri di RoomPlan e dalle foto. Controllo mettendo la camera della mappa nella stessa posizione di una ventina di foto e guardandole affiancate. Scan e foto non sono nel progetto (dentro ci sono persone).
- **Tante cose, pochi disegni:** centinaia di oggetti in una mesh per zona, con colore e materia nei vertici (`pezzi()` in `prova/attrezzi.js`): un solo programma e una texture da 48 KB per tutti gli arredi. Scartata l'idea di un materiale per oggetto: sarebbero stati decine di programmi in più sul telefono.
- **Luce:** volume cotto come nel Laboratorio (stessi strumenti, ora con la sala come parametro: `tools/esporta_luce_sala.js`, `tools/cuoci_volume_sala.py`). Nessuna luce con ombre in più. I faretti restano accesi anche di giorno, come nelle foto. Il volume del Laboratorio non è stato ricotto: è ancora quello con P1 e P2 aperte sull'esterno, che Francesco ha già visto.
- **Muro in comune:** `confine:true`. Entrando nel Deposito spariscono del tutto anche il muro, la volta e i morsetti dalla parte del Laboratorio (prima restava un velo). Ciò che è appeso si segna con `userData.lati=['deposito:sud']`.
- **Fuori:** il muro del vicolo, il tetto e il fianco dell'edificio continuano dietro il Deposito, con la finestra vera. Terzo riquadro delle ombre (`RIQUADRI`) per Laboratorio e Deposito: con il primo, il fondo del Deposito restava fuori e risultava al sole.
- **Strumenti:** `window.posa()` ora non fa scattare `cammina()`: la prima inquadratura di una serie veniva spostata.
- **Da confermare con Francesco:** nomi delle zone e dei ripiani, dove porta P5, faretti accesi di giorno.

### Giro 114 — il retro con il giardino, facciate e terrazze, la facciata alta sempre intera (22 dicembre 2026)

Francesco: "la porta in cima alla scala del deposito porta a un giardino retrostante… la struttura si chiude lì dietro. I ripiani per ora vanno bene… i faretti vanno bene accesi anche di giorno… le finestre sia del lab che del deposito danno sul vialetto"; poi due video dal drone; poi "già che ci sei migliora anche facciate e terrazze"; poi "c'è qualcosa di strano con la facciata alta del patio, sembra scomparire, mentre dovrebbe essere un tutt'uno".
- **Misure dai video:** calcolata la camera di alcuni fotogrammi sugli spigoli già noti, errore medio 1 pixel sul retro. Il giardino risulta a 2,64 m, cioè alla soglia di P5 misurata dallo scan (2,62): le due fonti si confermano. Pezzi, misure e incertezze in `docs/stanze/esterno.md`. Video e fotogrammi non sono nel progetto.
- **Facciate:** gli Istituti erano un blocco rosa con sette archi; ora hanno la forma, il colore, le finestre e la scritta veri. L'ala accanto alla chiesa era alta 8 m: sono 5. Dietro la chiesa c'era il vuoto: ora il convento continua.
- **Terrazze e tetti:** lastrico a filari stretti e irregolari al posto delle lastre quadrate con le chiazze nere, che dall'alto sembravano un pavimento nuovo macchiato.
- **La facciata alta del patio**, due difetti. (1) All'apertura la fascia centrale arrivava con il patio, dopo la zona forni: per parecchi secondi c'era un buco. Ora i muri in comune tra due stanze stanno nel gruppo `INTERO` e si vedono subito con l'esterno. (2) Allontanandosi dal Laboratorio restava mezza trasparente tra 15,5 e 21 m di campo, davanti a un edificio pieno. Ora è piena o aperta (`CONFINE`: apre sotto 15,5, richiude oltre 17,5), con la dissolvenza solo al passaggio. Controllate 12 inquadrature: centro e fasce laterali hanno sempre la stessa opacità.
- **Muri attorno:** ciò che sta dietro o di lato (retro, portale, chiesa, Istituti) resta pieno anche da vicino e si apre solo davanti alla stanza che si guarda, già alla distanza della sua vista d'insieme (`kMio`).
- **Peso, mappa intera sul telefono simulato:** pezzi 860 → 842 (`fondi()` unisce i blocchi per materiale), triangoli 632 000 → 664 000, programmi 92 → 99, sempre 14 texture al massimo per programma e nessuna luce con ombre in più.
- **Mappa vecchia:** dal giro 113 si fermava con un errore, perché `stanze/esterno.js` (condiviso) nominava il Deposito, che lì non c'è. Corretto nel file condiviso; la mappa vecchia non è stata toccata.

### Giro 115 — navigata tutta la mappa, difetti corretti, codice ripulito (22 dicembre 2026)

Francesco: "naviga, verifica e migliora il modello, poi applica /simplify". Guardate le stanze e l'esterno da tutti i lati, anche da dietro e dal vicolo. Difetti trovati e corretti:
- **Giardino e portale:** la terra spuntava sul vicolo oltre il muro; muro a secco, portale e muretto finivano a mezz'aria. Ora il cortile si ferma al muro, e dietro e accanto al vicolo il terreno scende fino a terra con una scarpata d'erba. La scarpata oltre il muretto è una chiusura a occhio, non una misura.
- **Vicolo:** l'asfalto disegnato da vicino sembrava ghiaia; ora è una superficie grigia a chiazze (`asfaltato()`, stessa texture dell'intonaco, nessuna in più) e arriva al portale. Chiusa la fessura tra il muro del Laboratorio e quello del Deposito.
- **Finestra del Deposito da fuori:** era un buco con un alone scuro attorno; ora ha infisso, vetro e davanzale come le altre. Il vetro non fa ombra, il sole entra ancora.
- **Tetti:** righe tratteggiate dove le lastre stavano a filo dei muri: rientrate di 5 cm.
- **Vista "Dentro":** nella zona forni guardava un forno a un metro, nel patio il muro giallo, nel Laboratorio e nel Deposito la parete corta. Ora usa le inquadrature già scritte nei moduli (`viste.occhio` in `prova/stanze/<id>.js`), che mostrano la sala per il lungo.
- **Campanile** (Francesco, con due foto: "guarda bene la forma del campanile, è un arco"; poi "piazzalo sull'edificio di istituto e non sulla chiesa, mantenendo le giuste proporzioni"): aveva quattro finte aperture nere, una punta alta e stava dietro la chiesa. Ora è un arco vero, alto e stretto, che attraversa il fusto da est a ovest, sul tetto degli Istituti vicino allo spigolo; 1,05 × 1,80 m (prima 1,75 × 1,75), gronda a 16 m. Posto e misure dalla foto del fronte, calcolando la camera sui punti già noti della facciata. Il corpo grigio più basso che si vede accanto nelle foto non c'è, per scelta di Francesco ("per il momento").
- **Proporzioni del fronte** controllate sulla stessa foto: altezze di chiesa, portale, finestre e Istituti entro circa 25 cm. Restavano la chiesa più larga di circa 60 cm e il muretto a destra più lungo: corretti al giro 116.

Pulizia del codice (`/simplify`, quattro revisioni: riuso, semplificazione, efficienza, profondità), a parità di immagine:
- **Una sola fonte per le misure del vicolo:** `M.comune` passa dalla stanza disegnata al suo modulo realistico misure, finestre e `segue()`. Prima numeri e formule erano scritti due volte.
- **`M.esterno(pezzo, copre, 'muro', {es, davanti})`:** le regole di dissolvenza sono un argomento, non più segni messi a mano sui pezzi. `userData.senzaOmbra` per terreno e vetri, che prima dipendevano dall'ordine delle istruzioni.
- **Attrezzi comuni in `prova/stanze/esterno.js`:** `finestre()`, `blocchi()`, `fondi()`, `telo()`, `scaletta()` al posto di copie quasi uguali.
- **Peso, mappa intera sul telefono simulato:** pezzi 846 → 820, triangoli 664 000 → 637 000, geometrie 25,5 → 22,8 MB, programmi 101 → 100, sempre 14 texture al massimo. Le tele di asfalto, intonaco e lastre non si disegnano più a piena grandezza per usarne solo la sfumatura.
- **Lasciato com'è:** unire anche i muri che sfumano dentro `unisciFermi()`; alleggerirebbe ancora, ma tocca tutto l'esterno e va provato a parte.
- **Controllo:** quattro inquadrature prima e dopo, meno dell'1% dei punti cambia e di poco; mappa vecchia identica. Il confronto ha fatto scoprire due guasti nati nel giro, corretti prima di pubblicare: le aperture del vecchio campanile sfarfallavano da lontano, e da dentro il Deposito la finestra era diventata nera (il vetro nuovo è visibile solo da fuori). Provato su telefono simulato, non su un iPhone vero.

### Giro 116 — il modello sovrapposto alla foto del fronte, il sagrato con la struttura in corten (22 dicembre 2026)

Francesco: "sovrapponi precisamente queste due foto e regola le dimensioni/proporzioni del modello"; poi "altre reference" (campanile, fianco della chiesa, ala, gradinata, foto dalla strada, vista aerea); poi "altra reference per il piazzale… crea anche quella struttura con la base in muratura… quello scheletro di corten… con il pannello laterale e il pannello arancione con scritto ex convento con il nostro logo sopra, fedele alla foto".
- **Metodo:** calcolata la camera della foto del fronte insieme a quelle di quattro fotogrammi dal drone, ancorate a portone, finestra, facciata e finestre alte già note. Il modello si disegna dalla stessa camera e i suoi contorni si stendono sulla foto: finestre, timpano, portale, cornici, scritta, campanile e tetti coincidono entro pochi pixel (10–20 cm). Le foto servono solo da riferimento e non sono nel progetto.
- **Fronte:** chiesa larga 7,55 m tra le lesene (da x −10,75 a −18,3), ala in fuori di 4 gradi, Istituti un metro più indietro con la gronda che sale di 60 cm verso la chiesa, scritta a lettere bianche strette, porte e finestre alle loro quote. Il lato dell'ala sulla piazzetta è liscio e arancione, come nella foto più recente.
- **Campanile:** resta sugli Istituti e senza il corpo grigio (scelta di Francesco). Ora è di conci scuriti con resti di rosso, cornice a due gradini, falde e punta spezzata.
- **Vicolo:** largo 4,5–4,8 m, non 3: il muretto di fronte sta su una retta che cinque viste danno uguale. La strada sale subito dallo spigolo della facciata e davanti al sagrato scende di 70 cm. Il fianco dell'edificio alto è crema con resti di rosa.
- **Sagrato:** gradinata di cinque alzate, muretto di conci che cresce mentre la strada scende, un blocco di pietra per lato, palo con i fari. Sul blocco verso la strada la struttura in corten (1,2 × 2 m, alta 2,9) con i due pannelli. Logo e testi sono ridisegnati, non ritagliati dalla foto. Tre cose sono di fantasia: il quadretto al posto del codice QR (non porta da nessuna parte), la parte dello striscione coperta dalla scritta sulla foto e le righe piccole del cartello di cantiere, che non si leggono.
- **Corpo basso a destra degli Istituti:** mancava. Altezza 5 m, presa incrociando la foto del fronte e la vista aerea (10 cm di scarto); in pianta l'errore può arrivare a un metro.
- **Terreno:** quello lontano (motore) è 75 cm sotto i pavimenti; quello vicino, con le pendenze, è in `prova/stanze/esterno.js` ed è solido anche nel gioco (`userData.terreno`).
- **Non fatti:** alberi e cespugli, il graffito, il palo di legno, i cavi, il quadro elettrico in strada.
- **Peso, mappa intera sul telefono simulato:** pezzi 820 → 841, triangoli 637 000 → 645 000, geometrie 22,8 → 23,6 MB, programmi 100 → 103, sempre 14 texture al massimo e nessuna luce con ombre in più. Mappa vecchia identica. Provato su telefono simulato, non su un iPhone vero.

### Giro 117 — piazzale senza sfarfallii, vista più lontana, i dintorni (22 dicembre 2026)

Francesco: disturbi davanti al portone, striscione alto quanto il telaio, muro del retro mai pieno, vista più lontana, giro di prove. Poi due video dal drone: «per non farlo sembrare in mezzo ad un deserto».

- **Disturbi davanti al portone:** il lastricato del portone e quello della chiesa si sovrapponevano a un millimetro, e l'asfalto passava a filo di tutti e due. Ora i due lastricati si toccano senza coprirsi (`PX0`) e l'asfalto lì sotto sta 4 cm più giù (`QV`). In più il piano vicino della camera si allontana con lo zoom (`NEAR` in `nuova/motore.js`): la profondità resta precisa anche da lontano. Nel gioco e nella vista "Dentro" resta fisso.
- **Striscione:** da cima a fondo del telaio (2,93 m), con il disegno ridistribuito.
- **Muro del retro:** tornava pieno solo oltre 28 m inquadrati, e sul telefono lo zoom si fermava prima. Ora sfuma tra 19 e 23 (`SFUMA.mio`).
- **Vista più lontana:** `maxDistance` da 46 a 85 m, con un quarto riquadro delle ombre che prende anche tutti gli Istituti.
- **Dintorni** (`prova/stanze/dintorni.js`), dalle riprese del drone. Strategia scelta: tre fasce, sempre più semplici, tutte in copie multiple. Vicino: cespugli di un solo modello da 244 triangoli (fico sull'ala, pineta dietro il giardino, macchia verso gli Istituti, siepi, ulivi), la casa bianca oltre il vicolo e il corpo a ovest fatti di blocchi, il tendone di fronte. A mezza distanza: chiome da 80 triangoli, uliveto in filari, teloni e casolari. Lontano: 300 blocchi per Grottaglie. Prati, strade e foschia sono calcolati nel materiale del terreno, che riusa la texture d'erba del giardino.
  - Scartati: foto o panorami proiettati (decisione già presa), un terreno fotogrammetrico (pesante, e con le persone delle riprese), alberi scansionati (da 300 000 triangoli in su).
  - **Gli alberi e le case che finirebbero tra la camera e il punto guardato si abbassano da soli** (`abbassa()`, nella scheda grafica): così si possono avere i pini dietro il giardino, esclusi al giro 115 perché coprivano la vista. Non rispondono al tocco, la gatta li attraversa, e solo il fico fa ombra.
  - Posizioni prese a occhio dalla ripresa dall'alto: qualche metro di incertezza. Il paese è un'impressione, non una pianta.
- **Peso, mappa intera sul telefono simulato:** pezzi 841 → 846, triangoli 645 000 → 728 000, programmi 103 → 108, geometrie sempre 23,6 MB, sempre 14 texture al massimo, nessuna luce con ombre in più, circa 150 kB da scaricare. Mappa vecchia identica. Provato su telefono simulato, non su un iPhone vero.
- **Visto nel giro di prove, da decidere con Francesco:** di notte l'esterno è molto buio (il palo con i fari è spento). Fatto al giro 118.

### Giro 118 — luci di notte, fessure chiuse, il muro tra Laboratorio e Deposito (22 dicembre 2026)

Francesco: «accendi di notte i fari sul palo e qualche finestra del paese»; poi cinque schermate dall'iPhone, di notte: linee di luce ai lati del portone e sopra l'arco del patio, il muro del Laboratorio che da dentro «scompare sempre», una grana grigia che si muove nel Laboratorio, il faretto sulla scala d'alluminio troppo forte.

- **Notte:** i due fari sul palo illuminano piazzetta, chiesa e ala. Una luce sola, senza ombre (sono sempre 8). Accese anche due finestre in alto e una a terra della casa bianca e circa un quarto di quelle del paese, tutte nello stesso materiale.
- **Lame di luce ai lati del portone:** la facciata era chiusa. Le foto dei muri interni erano spinte verso la camera per non sfarfallare (`polygonOffsetFactor`), e la spinta cresce con l'inclinazione: un muro visto di taglio finiva davanti alla facciata. Ora la spinta è fissa (`fotoMuro` in `prova/attrezzi.js`). Lo stesso difetto c'era ai lati dell'arco, visto dal patio.
- **Striscia sopra l'arco:** qui il buco c'era davvero. I muri del patio finiscono a 6,63 m e il solaio della terrazza parte da 7,05. Una fascia del materiale del parapetto lo chiude sopra l'arco e sopra il muro giallo (`stanze/esterno.js`, solo mappa nuova).
- **Muro tra Laboratorio e Deposito:** il confine si apriva già nello stesso modo dai due lati, ma il Laboratorio partiva con la camera dalla parte del Deposito, quindi sempre aperto. Ora la sua vista «3D» parte dal lato del patio (`insieme` nel modulo realistico): il muro resta chiuso in fondo finché non si va di là.
- **Grana grigia:** erano i muri del Laboratorio tra camera e stanza, lasciati al 10%, che facevano da velo. Ora spariscono del tutto, come nelle altre sale. Anche la volta: c'è finché la camera sta sotto l'imposta.
- **Faretto sulla scala d'alluminio:** a un quinto della forza degli altri (quinto numero in `FARETTI`), anche nel volume di luce. Del volume è cambiata solo la sera: il canale del giorno è quello di prima.
- Peso: 849 pezzi, 728 000 triangoli, 108 programmi, 14 texture al massimo. Provato su telefono simulato, non su un iPhone vero.

### Giro 119 — i fari del palo verso la strada (22 dicembre 2026)

Francesco, con uno schizzo sulla vista dall'alto: il faro ha il muretto alle spalle ed è girato di 90 gradi rispetto alla facciata. Al giro 118 era puntato in diagonale sulla chiesa.

- I due fari sono affiancati lungo il muretto e guardano verso il vicolo. A terra la luce è un mezzo cerchio di una decina di metri con il palo al centro del lato dritto: metà sul sagrato e i gradini, metà sulla strada. Il giardino dietro il muretto resta al buio, e chiesa e ala prendono solo il bordo.
- Sempre una luce sola, senza ombre.

### Giro 120 — revisione generale: niente prato nell'edificio, fessure, porte che si toccano (23 dicembre 2026)

Revisione di tutte le stanze e dell'esterno, di giorno, al tramonto e di notte, toccando gli oggetti e le zone. Francesco, letto l'elenco dei difetti: «Fai tu».

- **Prato dentro l'edificio:** con i tetti sfumati si vedeva l'erba attorno alle stanze. Ora lì c'è un battuto di malta, dalla facciata al retro. È nel colore del terreno (`dentro` in `prova/stanze/dintorni.js`): nessun pezzo in più e nessuna superficie accostata che sfarfalli. Il chiostro degli Istituti resta a prato.
- **Soglia del portone:** tra lastricato e pavimento c'era una striscia d'erba; ora una soglia in pietra.
- **P4 del Laboratorio:** si apriva sul prato. Finché non si sa com'è lo Studio c'è un vano in ombra, visibile solo da dentro.
- **Striscia rossa sul retro:** il muro verso la chiesa finiva a filo del retro. Ora si ferma 10 cm dentro.
- **Filo di luce attorno al portone, di notte:** due cause. Le spalle in pietra e il vano del muro erano sulla stessa superficie: ora il vano è 2 cm più largo. E una luce di riempimento dei forni, senza ombre, le accendeva attraverso il muro. I posti per le ombre sono finiti, quindi di sera si scurisce la pietra delle spalle.
- **Luce accanto alla finestra del Laboratorio:** il muro sul vicolo è obliquo e il vano era 6 cm di lato rispetto all'infisso (`vani()` in `stanze/esterno.js`).
- **Finestre di Laboratorio e Deposito accese di sera** viste dal vicolo, con gli orari dei faretti. È il vetro che si accende: nessuna luce in più.
- **Porte:** dal giro 98, tolte le etichette, non rispondevano più al tocco. Ora si tocca il vano (`PORTE` nel motore), e un oggetto toccato ha la precedenza sulla porta, tranne quando si è in una stanza e l'oggetto sta nella stanza dietro. Anche le finestre del patio aprono la loro scheda.
- **Zone:** per i tre forni, il tavolino, la preparazione dell'infornata, lo scaffale delle ceramiche e i tavoli da lavoro la camera finiva dietro un mobile o nella stanza accanto. Ora hanno una loro inquadratura (`visteZona`, in coordinate della stanza).
- **Lasciati:** patio, vicolo e retro molto scuri di notte (serve sapere com'è dal vero); pietra dei tetti, scelta al giro 114. La striscia nera tra Laboratorio e Deposito non si è più vista.
- **Peso, mappa intera sul telefono simulato:** pezzi 849 → 855, triangoli 728 000, programmi 108 → 109, sempre 14 texture al massimo e nessuna luce con ombre in più. Mappa vecchia identica, la gatta non cade. Provato su telefono simulato, non su un iPhone vero.

### Giro 121 — arco e finestra del Laboratorio, solai, scritta degli Istituti, avvio più svelto (23 dicembre 2026)

Francesco: la scritta degli Istituti e il suo rettangolo sono in diagonale; la finestra del Laboratorio è nera di giorno, quella del Deposito no; l'arco del Laboratorio è squadrato, dal vero è a botte come il Deposito; «cos'è questo strano riflesso di luce sulla facciata?»; le finestre dei piani alti non dovrebbero far entrare il sole nelle stanze a terra; se si può, velocizzare l'avvio, anche togliendo testi e dati.

**Decisioni di Francesco:** lo Studio dietro la P4, la porta in cima alla scala del patio e quella bianca a doghe si faranno più avanti: per ora restano così. Di notte patio e vicolo sono quasi al buio, come nella mappa: niente luci in più. La volta dei forni la scelgo io: **chiave 5,2 m, imposta 3,0 m**, dalle foto tarate sull'arco del patio (giro 56), perché lo scan sbaglia l'altezza delle volte; il modello era già così, ho corretto la scheda.

- **Scritta degli Istituti:** era in piano, ma la gronda saliva di 60 cm verso la chiesa (lettura della foto del fronte, giro 116) e la faceva sembrare storta. Ora la gronda è in piano a 13,15 m e la fascia sta a metà tra le finestre e il cornicione.
- **Muri di testa del Laboratorio:** lo scan aveva l'arco con sei lati, dritto in cima. Rifatti con la curva della volta (`testa()` in `prova/stanze/laboratorio.js`), stessi vani.
- **Finestra del Laboratorio:** il vetro aveva ancora il blu scuro della mappa disegnata; ora di giorno è chiaro come quello del Deposito.
- **Solai:** la volta del Laboratorio non faceva ombra e sopra non c'era niente, così il sole delle finestre alte arrivava in sala. Un volume che vede solo il sole riempie i piani alti (`solai` in `prova/stanze/esterno.js`). Dalla finestra a terra il sole entra davvero al mattino (controllato con raggi e alle 9); verso le 11 lo ferma lo spessore del muro.
- **Striscia chiara sulla facciata, di notte:** era il bordo del cono dei fari sul palo. Ora la luce si spegne prima della parete (`distanza` 13,6 m).
- **Avvio**, a parità di immagine:
  - three.js nella versione ridotta di jsDelivr: da 566 a 263 KB (anche nel gioco);
  - moduli, testi, dati degli scan e foto della facciata si chiedono subito, tutti insieme (`PRESTO` in `nuova/index.html`), e i caratteri non fermano più la pagina;
  - si costruisce prima la stanza di partenza; texture e modelli delle altre si scaricano quando la mappa si vede (`CARICHI` in `prova/attrezzi.js`);
  - la grana del sagrato è un tassello ripetuto.
  - Misura (telefono simulato, rete 4G simulata): mappa visibile da 5,1–5,4 a 4,3 s. Quasi 2 di questi secondi sono la luce d'ambiente calcolata senza scheda grafica: su un telefono vero dovrebbe pesare molto meno. Non misurato su un iPhone.
  - Testi e dati **non tolti**: sono circa 20 KB, non cambierebbe niente.
- **Peso:** 856 pezzi, 728 000 triangoli, 109 programmi, 14 texture al massimo, nessuna luce con ombre in più. Mappa vecchia identica, la gatta non cade.

### Giro 122 — la sala per la stand-up: una pagina a parte con i posti (23 dicembre 2026)

Francesco, con una foto della sala sgomberata: «una pagina parallela in cui c'è solamente la sala laboratorio con questa nuova disposizione, che è temporanea, e quante più sedie possibili»; in un secondo passaggio le persone prenoteranno toccando la sedia.

- **`serata/index.html` + `serata/serata.js`:** pagina a sé, senza il motore della mappa. Legge solo `lab.json` e alcune texture. Mappa classica, mappa nuova e gioco non sono toccati. Finita la serata si cancella la cartella.
- **Misure:** muri, porte e finestra dallo scan. Tavoli, mobili e pallet dalla foto: calcolata la camera sui punti noti della sala (finestra, P2, spigoli; errore di pochi pixel) e letti i piedi dei mobili sul pavimento. Incertezza 10–20 cm. I due tavoli della parete nord risultano accostati e spostati di circa 70 cm verso l'ingresso rispetto allo scan. La foto non è nel progetto.
- **Sedie:** Francesco ha indicato il modello (la classica ISO impilabile, struttura nera e cuscini in finta pelle bianca). È quello di Sketchfab, CC BY, raddrizzato di 15 gradi, senza texture e ricolorato: `serata/sedia.json`, fatto con `tools/sedia_serata.py`. Misure tipiche dei cataloghi, 53 × 57 cm e 81 di altezza: da controllare con il metro. La prima versione aveva una sedia pieghevole inventata e 50 cm a posto (43 posti).
- **Posti:** 40, in 9 file, con 55 cm a posto e 80 cm tra le file; 43 se le sedie si toccano (53 cm). Liberi: quasi 90 cm di corridoio dall'ingresso P3 alla pedana, un metro davanti al palco, il passaggio dalla P2, 25 cm per le gambe davanti a ogni sedia. Nella pagina si cambiano larghezza e distanza.
- **Non è una verifica di sicurezza** (capienza, vie di uscita): è solo quante sedie ci stanno.
- **Per la prenotazione:** ogni posto ha una sigla (fila + numero contato dal corridoio, es. C4) e si tocca già. Le misure vanno fissate prima di aprire le prenotazioni, perché cambiandole cambiano le sigle.

### Giro 123 — da fuori si disegna solo ciò che si vede; tetti e vista del Deposito (23 dicembre 2026)

Francesco: «continua con la revisione, fai tu». Prima aveva chiesto di velocizzare, se possibile.

- **Ciò che è chiuso dentro l'edificio non si disegna più.** Nella vista di partenza la scheda grafica disegnava anche tutti gli oggetti delle stanze, coperti da muri e tetti pieni. Ora, quando tutto ciò che copre una stanza è pieno, restano solo i pezzi visibili da un'apertura (`portali` nel file di ogni stanza: porticina, finestrella, arco, P3, cima del patio). `toglieCoperti()` in `nuova/motore.js`.
  - Vista di partenza: chiamate di disegno 777 → 391, triangoli 716 000 → 322 000. Dal vicolo 685 → 212, da ovest 730 → 263. Dove tetti o facciata sono sfumati non cambia niente.
  - Le ombre restano quelle dell'edificio intero: quando una luce le ridisegna, quel fotogramma è completo.
  - Controllo nuovo, `tools/verifica/coperti.js`: dieci viste con e senza il taglio, zero punti diversi in tutte.
  - Una stanza nuova va descritta con i suoi `portali`; senza, si disegna sempre (nessun errore, solo più lavoro).
- **Tetti:** la texture è un muro a filari sottili e da lontano sembrava legno. Da vicino è la stessa (scelta del giro 114); con la distanza il disegno si smorza verso il grigio medio.
- **Deposito, vista «Dentro»:** partiva con un sacco azzurro in primo piano. Ora guarda il corridoio libero con la finestra in fondo.
- Pezzi, programmi e texture come al giro 121. Mappa vecchia identica, la gatta non cade. La pagina della serata (giro 122) non è toccata. Quanto si guadagni in fluidità su un iPhone vero non è misurato.

### Giro 124 — la sala della stand-up più vera: luce, muri, faretti, striscione e roll-up (23 dicembre 2026)

Francesco: «rendi la sala più realistica e metti lo striscione ex convento sul muro… e il roll-up pubblicitario di frisa poggiato per terra dietro il palco», con i due posti segnati su una schermata; poi «migliora i faretti a binario, rendili più realistici in termini di forma, colore, numero e posizionamento». Cambia solo `serata/`.

- **Faretti e binario:** rimisurati sulla foto. I cavetti partono dalla volta, nota dallo scan: tutti e dieci danno la stessa quota, 3,35 m. Il binario sta a 1,57 m dalla mezzeria a sud e 1,52 a nord, finisce a est a x = 3,4–3,8 (non segue il muro obliquo), con un cavetto ogni 91 cm. La mappa lo ha a 3,65 m e z = ±2: non toccata, da rivedere. Faretti: 8. Sette si vedono nella foto (3 a nord, 3 a sud, 1 a est), quello a ovest viene dalla scheda. Bianchi, braccetto curvo, portalampada a bicchiere, lampada a campana grigia con la ghiera bianca, filo ad anello. Orientati come nella foto, tranne due girati verso la pedana per la serata. Nella foto ne era acceso uno solo: qui sono accesi tutti.
- **Luce calcolata prima, non dal vivo:** ombre morbide e rimbalzi con `tools/serata_luce.js` (esporta la sala dalla pagina, poi un programma in C). Sul telefono nessuna luce con ombre. Superfici grandi con una mappa di luce ciascuna, arredi nei vertici, sedie con un piccolo volume di luce (si spostano con le misure) e un'ombra a terra per ciascuna. **Se si cambia un arredo o un faretto va rifatta**; se si cambiano solo le file no. La pagina scrive un errore in console se i file sono vecchi.
- **Muri, volta e pavimento** disegnati da `tools/serata_texture.py` con macchie, intonaco caduto e lastre dove li mostra la foto: niente foto proiettate.
- **Striscione:** lo stesso disegno della mappa (`prova/stanze/esterno.js`) a grandezza vera, 1,28 × 2,93 m, sulla parete di fondo a destra della pedana. È più alto del rettangolo segnato (circa 1,1 × 2,1). Tolto dal tavolo dove era appoggiato nella foto.
- **Roll-up Frisa Comedy Club:** ridisegnato dalla foto (nel progetto solo il disegno, `serata/frisa.webp`), misura tipica 85 × 200 cm da confermare. Il codice QR è finto.
- **Sedie:** disposizione e numero invariati, 40.

### Giro 125 — anche con i tetti aperti si salta ciò che un muro nasconde (23 dicembre 2026)

Francesco: «va più fluida, continua con le stanze lontane».

- **Misura prima di tutto:** togliendo una stanza alla volta si è visto quali si disegnavano senza comparire. Dal Deposito zona forni e patio (205 pezzi), dal patio e dalla zona forni quasi tutto il Laboratorio. In mezzo c'è sempre la facciata alta del patio.
- **La facciata alta fa da schermo** (`schermi` in `stanze/patio.js`, usato da `toglieCoperti()`): quando è chiusa, un pezzo che le sta dietro si salta, a meno che si veda dalla P3 o da una finestra. Appena il muro si apre, tutto torna. Vale anche nella vista «Dentro».
- **Chiamate di disegno:** Deposito 530 → 379, dalla zona forni verso il patio 536 → 403, dentro il patio 313 → 209, patio «Dentro» 299 → 191. Laboratorio e zona forni in 3D non cambiano (314 e 290): lì quello che si disegna si vede.
- `tools/verifica/coperti.js` ora prova 21 viste. Le undici interne: zero punti diversi, di giorno e di sera. Mappa vecchia identica.
- **Se si aggiunge una finestra nella facciata alta**, va aggiunta anche ai `fori` dello schermo, o ciò che si vede da lì sparisce.

### Giro 126 — sgabelli alti, e il binario vero anche nella mappa (23 dicembre 2026)

Francesco ha indicato due modelli («le sedie nere alte sono così», «le sedie verdi alte sono così») e chiesto: «sistema binario faretti e sedie anche nella mappa principale».

- **Sgabelli:** i due modelli di Sketchfab indicati, CC BY, senza texture (`tools/sgabelli_alti.py`). Al verde: guscio verde lime invece che bianco, palo cromato sottile sotto la ciotola come nella foto, meno triangoli. Nella foto sono due neri e due verdi, una coppia per angolo di fondo.
  - Pagina della serata: negli stessi angoli, al posto di quelli inventati prima. Luce rifatta.
  - Mappa nuova: ai tavoli da lavoro, perché in fondo ci sono scaffali e spianatrice.
- **Angolo dell'ingresso, pagina della serata:** Francesco: «questo tavolo, la torretta e l'estintore non li abbiamo tolti». Non si vedono nella foto (è scattata da lì) e li avevo dati per tolti. Rimessi alle misure della mappa, con il quadro elettrico; la cassa torna davanti al tavolo. I posti restano 40.
- **Binario e faretti della mappa:** le misure del giro 124 (3,35 m e non 3,65; z −1,57 e 1,52 e non ±2; 8 faretti e non 5), stessa forma della pagina della serata. Orientati tutti come nella foto. Quattro mesh in tutto, nessuna luce né texture in più.
- **Luce della sera ricalcolata** con gli 8 faretti (`tools/cuoci_volume_sala.py`), ognuno a forza 0,5 invece di 1: sono di più, più bassi e puntati sui tavoli chiari, e a 0,8 la sala veniva slavata.
  - **Il canale del giorno è rimasto quello vecchio** (giro 113): ricalcolato oggi viene quasi buio, perché nell'esportazione non si vede più il cielo (nemmeno da 8 m di altezza). La causa non è cercata: va trovata in `tools/esporta_luce_sala.js` prima di rifare il giorno. La sera non ne risente: con i faretti vecchi il calcolo ridà il file di prima (correlazione 0,98).
- **Mappa vecchia:** tiene il binario di prima (`stanze/laboratorio.js` lo disegna solo lì).

### Giro 127 — le sedie della serata come sono davvero (23 dicembre 2026)

Francesco ha mandato due foto della sala con le sedie già messe. La pagina le aveva lungo i tavoli della P3, con il corridoio su quel lato: sbagliato.

- **41 sedie, 7 file, due blocchi con il corridoio in mezzo.** Dalla parte della P2: 3, 3, 3, 3, 1, 1, 1 (le singole stanno accanto ai due tavoli). Dalla parte della P3: 3, 3, 4, 4, 4, 4, 4. Contate in entrambe le foto.
- **Misure:** camera calcolata su porte, zoccolo e faretti noti. Una fila ogni 68,5 cm, letta dai piedi delle sedie lungo il corridoio; corridoio 60 cm davanti e 40 dietro; prima fila a 2 m dalla pedana. Incertezza circa 10 cm. Le foto non sono nel progetto.
- **Via il calcolo dei posti** e i comandi per cambiare larghezza e distanza: la disposizione adesso è una sola (`FILE` in `serata/serata.js`). **Le sigle sono cambiate**: posti contati da sinistra guardando il palco, file da A a G.
- I due tavoli della parete nord stanno 25 cm più verso l'ingresso di quanto letto nella prima foto: altrimenti la quarta fila ci finiva dentro. Cuscini un po' più avorio. Luce rifatta.
- Nelle foto ma non nella pagina: tappeto arrotolato sulla pedana, telo appeso sopra la P4, due lampade sul muro nord, aste dei microfoni, oggetti sui tavoli.

### Giro 128 — prenotare toccando le sedie (23 dicembre 2026)

Francesco: «fai la prenotazione dei posti cliccando sulle sedie».

- **Come va:** si toccano una o più sedie libere (fino a 6), «Prenota», nome e telefono facoltativo, «Conferma». Prese: cuscino scuro con la croce. Proprie: verdi, con «Disdici». In alto i posti liberi. La pagina si apre dall'alto sulla platea e si aggiorna ogni 20 secondi.
- **Dove si salvano:** il sito è statico, serve un archivio fuori. Scelto un **Foglio Google di Francesco con uno script** (`tools/prenotazioni.gs`): niente servizi nuovi, i dati restano suoi, il foglio si corregge a mano. Scartati: Firebase o Supabase (altro account), un artifact di Claude (chi non è dell'organizzazione non può scrivere), WhatsApp (non evita i doppioni).
- **Due persone sulla stessa sedia:** lo script ne serve una alla volta; la seconda lo sa subito. Se la rete cade si può riprovare: stesso codice, nessun doppione. Alla pagina arrivano solo le sigle occupate, mai i nomi.
- **Finché `ARCHIVIO` in `serata/prenota.js` è vuoto** la pagina mostra i posti e non finge di prenotare. Prova senza salvare: `serata/?prova`. Istruzioni per Francesco: `docs/PRENOTAZIONI.md`. Controllo: `tools/verifica/prenotazioni.js` (Foglio Google finto: permessi e pubblicazione veri si provano solo dopo averlo installato).

### Giro 129 — la sala con le luci dello spettacolo, e le sedie misurate sulle piastrelle (23 dicembre 2026)

Francesco: «avremo accesi solo questi due faretti, uno verso il palco e uno diffuso sulle sedie del pubblico. Aggiungi i 4 par tenui, due ai lati e due incrociati a x sul fondo. Aggiungi tappeto, kefiah, microfoni e porta», «anche la cassa e lo stativo del comico», «guarda bene dove cominciano e finiscono le sedie, le piastrelle a terra sono da 40 cm». Solo pagina `serata/`: le mappe non cambiano.

- **Misure con le piastrelle:** in ogni foto gli incroci delle fughe danno la pianta del pavimento (scarto massimo 1 cm); la griglia è ancorata a tre porte note dallo scan, che tra loro concordano entro circa 10 cm. È molto meglio della camera stimata del giro 127.
- **Sedie:** dai piedi davanti della fila A (x 2,03) ai piedi dietro della fila G (x −2,80) ci sono 4,83 m, dodici piastrelle. Prima erano 4,5: le file stanno a circa 74 cm, non 68. Sempre 41 posti, stesse sigle.
- **Corretti anche:** pedana mezzo metro più verso il pubblico (x 3,42–4,22); striscione 0,87 × 1,98 m e non 1,28 × 2,93; tavolino del grès a x 2–3. Il **roll-up** nelle foto di oggi non c'è: l'avevo spostato accanto agli sgabelli, ma Francesco lo vuole «più verso il centro, dov'era prima, tra i par e il muro». Poi: «accostalo un po' di più al muro e mettilo in diagonale, seguendo la diagonale del muro, così che la sua ombra non copre il pannello del convento». Ora è parallelo al muro, a 17 cm, con il centro a z −0,11: calcolato perché l'ombra del faretto del palco finisca a circa 5 cm dallo striscione. Il PAR di sinistra è 14 cm più avanti e 13 più a sinistra, quello di destra 23 cm più avanti: il roll-up sta tra loro e il muro.
- **Luci:** dieci faretti sul binario, due accesi (a x −4 e x 3 sul lato della P3, letti dalle foto). Quattro PAR: magenta al centro e blu sul bordo, due sui tavoli e due per terra dietro il tappeto. Il calcolo (`tools/serata_luce.*`) ora ha un colore per ogni luce, anche nel volume che illumina le sedie. Intensità regolate a occhio sulle foto, che di notte il telefono schiarisce.
- **Oggetti nuovi:** tappeto steso sul pallet (disegnato, non fotografato), due aste con giraffa e microfono, cassa sul treppiede, mixer e cavi, kefiah con la finestra cieca sopra la porta a ovest, porta del patio aperta verso fuori con maniglione rosso. Fuori dalla porta c'è un patio appena accennato.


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
