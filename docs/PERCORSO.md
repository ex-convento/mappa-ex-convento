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

## 18. Prova realistica: il patio (14 dicembre 2026)

Francesco ha chiesto una prova con i dati che già abbiamo, in un file separato, per non toccare la mappa che funziona.

- **Stanza scelta: il patio.** I due video già inviati sono del patio (IMG_3684) e della zona forni (IMG_3683): del Laboratorio non c'è un video. Il patio ha muri semplici, colori forti e luce del sole, e per questo mostra subito se il realistico funziona.
- **File separato: `prova/patio.html`.** `index.html` e `stanze/` non cambiano. La prova legge la stessa geometria della mappa (`patio.json`, con le stesse sostituzioni di `stanze/patio.js`) e ricostruisce oggetti, porte e finestre con le stesse misure.
- **three.js 0.186 solo nella prova** (decisione lasciata a Claude), come moduli ES con `importmap` da jsDelivr, sempre senza build. Si usano resa colore AgX, ombre morbide del sole, `GTAOPass` (ombreggiatura negli angoli, spegnibile con `?ao=0`) e luce ambientale da `RoomEnvironment`. Se la prova convince, il passaggio del motore alla 0.186 si concorda a parte, perché con la 0.186 vanno ritarate le luci delle stanze illustrate.
- **Texture** (CC0, in `prova/texture/`, provenienza in `FONTI.md`). Le ha scelte Francesco: `sandstone_blocks_04` per i muri, resa neutra e tinta ocra o rosa; `large_sandstone_blocks_01` per il pavimento. Le tinte vengono dai muri del video, schiarite verso il pastello come ha chiesto Francesco: ocra `#eeba8b`, rosa `#dfa99a`.
- **Posizioni della camera dal video, senza l'app.** Dai 386 fotogrammi più nitidi del video (6 al secondo, uno su due) la fotogrammetria (COLMAP, solo processore) ha agganciato tutti i fotogrammi in un solo modello, con un errore medio di 0,67 pixel. Il modello è stato allineato alla planimetria in quattro passi: verticale media della camera, piano del pavimento, scala e rotazione dalla pianta dei muri, rifinitura sulla mesh dettagliata "Spazio". La camera risulta a 1,67 m da terra; il campo visivo è di 94° (grandangolo). In questo modo si ottiene quello che l'app 3D Model Anything darebbe direttamente: ogni fotogramma ha la sua posizione e si può confrontare con il modello dalla stessa inquadratura (`posaMatrice()` nella pagina). Fotogrammi, pose e confronti restano in `data/` (solo in locale).
- **Primo confronto:** le geometrie coincidono (arco, finestre, scala, facciata). Mancano dettagli (finte finestre in rilievo, cornici in pietra, rete, targhe), i colori nel modello sono più spenti e la direzione del sole va ancora regolata.
- **Giro 2 (sole e dettagli).** Direzione del sole trovata confrontando le ombre: la pagina ha una modalità `?maschera=1` (bianco dove batte il sole, nero in ombra); sui fotogrammi 212 e 307, che hanno bordi d'ombra netti, sono state provate circa 1.300 combinazioni di direzione e altezza del sole. La migliore è azimut −120°, altezza 27°: sole basso d'inverno dal lato dell'arco, coerente con dicembre in Puglia; l'87% dei pixel concorda con il video. Luce d'ombra calda (rimbalzo dai muri al sole), pavimento più caldo e meno contrastato, cornici in pietra ocra, parapetto in tufo scuro e ruvido, finte finestre con le colature, rete, targa, sedie a guscio con braccioli, passaggio a volta oltre l'arco. Da sistemare ancora: posizione delle sedie, interno del passaggio, oggetti minori (secchio, piante, bandiera).
- **Giro 3 (metodo della skill, 14 dicembre 2026).**
  - *Posizioni misurate*: vista dall'alto dei punti del video; le sedie stavano 95 cm più verso la facciata e un bidone era nell'angolo sbagliato.
  - *Inquadrature mirate*: uno strumento trova i fotogrammi che vedono un punto da circa 2 m, per controllare un oggetto alla volta.
  - *Oggetti*: sagome tornite e tubi (bidoni con bordo e maniglie, vasi, cactus a più fusti a coste, yucca, agave, sedie a guscio con braccioli piegati, scopa, tavole, zanzariera, V in corten).
  - *Parapetto*: conci di tufo chiaro con copertina ruvida.
  - *Pavimento*: lastre irregolari con fughe scure, texture composta da quella CC0.
  - *Muri*: patina disegnata (zoccolo senza intonaco, scrostature, colature di umidità, macchie rosa), nessuna foto.
  - *Passaggi*: oltre l'arco la sala a volta della zona forni; nel passaggio verso il Laboratorio la porta aperta.
  - *Cielo*: blu come nel video.
  - *Luce*: luce riflessa catturata dal patio stesso (due rimbalzi, al posto dell'ambiente generico), ombre calcolate una volta sola, disegno solo quando la vista cambia. La cattura usa 8 bit: con la mezza precisione il browser di prova dava valori non validi.
- **Giro 4 (14 dicembre 2026).** Dal confronto del giro 3 la differenza più grande era la pietra dei muri: nelle foto la parete della scala è a conci, con filari da circa 27 cm, e il modello era liscio.
  - *Conci*: il muro della scala ha filari da 27 cm con conci di lunghezza diversa sfalsati e giunti di malta incavati (disegnati in canvas sopra la texture CC0 del tufo, più una mappa di rilievo). Nessuna foto del progetto. Giunti sottili e poco contrastati: la prima versione, più scura, era troppo grafica.
  - *Copertina del parapetto*: più scura e neutra, come nelle foto.
  - *Oggetti, un controllo per volta con la foto accanto* (14 dicembre 2026): cactus più spesso (7 fusti) in un vaso più grande; scala a pioli di legno grigio vecchio, con faretto nero e cavo; edera fatta di foglie piccole (prima erano sfere); pallet di legno più scuro; pavimento più scuro e meno rosato. Zona forni lasciata da parte per ora, per scelta di Francesco.
  - *Texture nuove da Poly Haven (CC0)*: `weathered_planks` per scala a pioli, pallet e tavole, `rust_coarse_01` per la V in corten. Il legno è più scuro del dato reale, quindi il colore si moltiplica in pagina. Scaricate da `dl.polyhaven.org` (già raggiungibile dall'ambiente). Esaminate e non usate per ora: `sandstone_cracks`, `old_sandstone_02` (intonaco e muro a conci), `worn_cracked_plaster`.
  - *Scala corretta, con i raggi delle foto* (14 dicembre 2026): Francesco ha notato che altezza della scala e distanza delle finestre non corrispondevano. Ho intersecato con il piano del parapetto i raggi dei pixel del suo bordo superiore in f00249, con le pose del video: il parapetto sale con pendenza 0,53 (z 0,31 → y 1,71; z 2,65 → y 2,94), mentre il modello saliva con 0,84. Ora la scala sale di 2,2 m in 3,96 m (16 gradini) e il parapetto sta 95 cm sopra i gradini. Le finestre del muro est sono invece nella posizione giusta (controllate con una griglia di pixel su f00217 e f00105, scarto sotto i 10 px); ho solo schiarito il vetro.
  - *Sedie*: guscio più spesso e largo, rosso più scuro e spento (0x6e2231) come nelle foto.
  - *Modelli 3D CC0 da Poly Haven* in `prova/modelli/`: `planter_pot_clay` (i vasi in terracotta: cactus, yucca, agave) e `plastic_broom` (scopa rossa). Scaricati da `dl.polyhaven.org` con `api.polyhaven.com/files/<nome>`. Valutati e non usati: `potted_plant_01/04`, `cement_bag`, `trashbag`, `wooden_ladder` (cavalletto, non una scala appoggiata).
  - *Facciata rosa, altezze misurate* (14 dicembre 2026): Francesco ha visto che le finestre alte erano troppo in alto. Misura con i raggi dei pixel su f00249, f00284, f00288 e f00296 (piano della facciata, scarto tra i fotogrammi sotto i 5 cm sulle finestre basse): la finestrella sopra il passaggio sta tra 4,13 e 4,80 m (era 3,35), la seconda tra 6,55 e 8,55 (era 7,75 con altezza 2,15), la terza tra 10,1 e 11,8 (era 11,4), il cornicione a 13,85 m (era 15). Le due finestrelle dell'ultimo piano stanno a x = ±4,7 m, fuori dal patio: non le modello perché la facciata della prova è larga come il patio.
  - *Piante e oggetti sui gradini, cactus, lastra* (14 dicembre 2026): posizioni dai raggi di f00190 contro i gradini del modello e di f00335 contro il pavimento. Sui gradini: vasetto bianco a bordo quadro (gradino 3), aloe con foglie larghe in vaso di terracotta e foglioline verdi (gradino 4), secchio bianco semitrasparente con coperchio contro il muro (gradino 6). Lastra grigia sul tombino davanti al bidone (−1,55; 2,52). Cactus: 9 fusti a 5 coste, rastremati verso la cima e leggermente storti, verde più spento.
  - *Giro 6* (14 dicembre 2026): porta a vetri del bagno con fondo scuro dietro al vetro (prima si vedeva il muro beige); secchio beige con coperchio e sacco di nylon grigio accanto alla zanzariera (posizioni dai raggi di f00450).
  - *Sedie e scala a pioli* (14 dicembre 2026): le sedie erano un po' dentro il parapetto (lo schienale arrivava a x = 1,37 con la faccia del muro a 1,34); trave e gusci spostati di 9 cm (x = 1,03), ora lo schienale tocca il muro. Scala a pioli accorciata a 2,3 m (la cima, misurata con un raggio su f00325, sta a circa 2,2 m). Aggiunto `window.picca(u,v)` in `prova/patio.html`: dice quale oggetto sta sotto un pixel, per capire da dove arriva un difetto visto nel confronto. Bidone e contenitore bianco accanto al cactus: la misura dal fotogramma f00774 non è affidabile (dà punti dentro il muro), li lascio dove sono.
  - *Giro 8* (14 dicembre 2026): presa d'aria tonda con griglia sul muro giallo sopra la porta a vetri (posizione da f00325, z 2,62, y 2,5); tolta la targa tonda che avevo messo a z 0,55 (nelle foto non c'è); scopa di nuovo fatta a mano con manico rosso e testa nera, perché il modello `plastic_broom` di Poly Haven ha il manico bianco (resta in `prova/modelli/` ma non è usato).
  - *Giro 9* (14 dicembre 2026): il fondo del passaggio sotto la scala è scuro (nelle foto è un corridoio senza luce, prima era un pannello marrone chiaro); rosso delle sedie un po' più chiaro (0x822838), a metà tra la prima prova (troppo corallo) e la seconda (troppo scura).
  - *Finte finestre del muro giallo come bassorilievi* (14 dicembre 2026, richiesta di Francesco dal telefono): tolte le righe scure sopra e sotto (le colature disegnate come scatole), ogni finestra è ora una cornice in pietra che sporge, un fondo incassato più scuro e un campo centrale in rilievo più chiaro. Nelle foto (f00400, f00575) sono in realtà nicchie rettangolari con muffa scura sopra: se servirà più fedeltà, si possono rifare come nicchie.
  - *Giro 10: inventario e punteggio* (14 dicembre 2026, piano concordato con Francesco: "Confermo tutto"). Nuovo strumento `tools/punteggio_confronto.py`: confronta 49 fotogrammi del video (uno ogni 8) con il modello dalla stessa posa e dà due numeri 0–100, *struttura* (somiglianza dei contorni) e *colore* (distanza in CIE Lab a bassa risoluzione); scrive `punteggio.csv` e `peggiori.jpg` (foto, modello, mappa dell'errore). Le pose con la camera sotto 0,5 m o fuori dal patio (f00666, f00681, f00698, f00713: primi piani delle sedie) sono segnalate come dubbie e non entrano nelle medie. **Punto di partenza: struttura 24,1, colore 63,9, totale 44,0.** Fotogrammi peggiori: f00746, f00643, f00778, f00242, f00274, f00338. Il punteggio serve a scegliere cosa correggere, non a sostituire il confronto a occhio.
  - Dall'inventario dei fotogrammi: aggiunti il pannello di legno arancione contro il muro est (z da −2,96 a −2,10, alto 1,66 m, misurato con i raggi) e il cuore di filo di ferro sul muro giallo (x −2,32, y 2,05–2,14, z −3,04). Ancora da fare: nicchie vere con muffa sopra sul muro giallo, sottovaso in terracotta dietro le sedie, bottiglia verde e sassi nel vaso del cactus, sacchi e scaffali nel passaggio, macchie di muffa in alto sul muro ovest. Texture di muri e pavimento invariate, come chiesto.
  - *Giro 11: nicchie sul muro giallo* (14 dicembre 2026). Al posto dei bassorilievi, due nicchie con piedritti, architrave e davanzale che sporgono, fondo scuro e colature di muffa verticali sul muro sopra (da f00400, f00575). Il muro giallo è lo scan e non si può bucare: la profondità è resa in sporgenza, non in incavo. Se servirà una nicchia davvero incassata, bisogna ridisegnare il muro con `parete()` e un foro. Niente bandiera sulla finestra sopra il passaggio (decisione di Francesco).
  - *Giro 12: nicchie incassate e resa delle luci* (14 dicembre 2026, richiesta di Francesco). **Nicchie**: il muro giallo dello scan (Wall_6) è sostituito da due lastre disegnate con `parete()`: una interna di 22 cm con i due vani e il foro della finestra, una esterna piena che fa da fondo; la faccia interna resta a x = −2,33. Dimensioni misurate con i raggi dei pixel su f00400 e f00575: larghe 0,8 m, alte 1,45 m, base a 2,1 m, centri a z −0,75 e −3,3 (prima le avevo messe un metro troppo in alto). Sopra ogni nicchia, colature di muffa verticali. **Luci**: tono ACES al posto di AgX (più contrasto e colore, `?tm=agx` per confrontare), sole e rimbalzo più caldi, bloom leggero (UnrealBloomPass) e un passaggio di grading (luci ambrate, ombre brune, curva a S, vignettatura, saturazione 0,82). `?pp=0` spegne bloom e grading. La prima versione era troppo arancione rispetto alle foto, che sono più spente: ho abbassato saturazione e caldo.
  - *Giro 13: foto ricostruita del muro giallo* (14 dicembre 2026). **Decisione di Francesco**, che supera per questo muro la regola "niente foto proiettate sul modello": la muffa disegnata a mano non somigliava a quella vera, quindi il muro giallo usa l'immagine vera del muro. Metodo (`tools/ricostruisci_muro.py` e `tools/ricostruisci_muro_rifinisci.py`): ogni pixel del piano del muro (x = −2,33, 5 mm per pixel) viene proiettato in tutti i fotogrammi con le pose del video; per ogni pixel si prendono i 5 fotogrammi migliori (più frontali e vicini) e se ne fa la mediana, che toglie gli oggetti che stanno davanti. Poi: luce appiattita (sole e ombre non si contano due volte), saturazione 0,6, trasparenza dove i fotogrammi non arrivano o dove ci sono oggetti 3D (porta, scala a pioli), e specchio del muro accanto dietro a V, rete e pallet. È un `ShapeGeometry` con i fori di nicchie e finestra, davanti al muro, così le nicchie restano incassate. Dimensioni delle nicchie corrette sull'immagine: larghe 0,95 m, alte 1,45 m, z −0,83 e −4,15. Nessuna persona riconoscibile nell'immagine; il file è `prova/texture/muro_giallo.png`. Limiti: sotto 1,95 m a sinistra la zona dietro V e pallet è ricostruita per specchio (qualche ripetizione); sopra 5,1 m restano le texture di prima. Da estendere agli altri muri solo se Francesco conferma.
  - *Giro 14: foto ricostruite per gli altri muri* (14 dicembre 2026, richiesta di Francesco: "fallo anche per gli altri muri"). Stesso metodo del muro giallo (`tools/ricostruisci_muro.py`, ora `tools/ricostruisci_muro_rifinisci2.py` con una configurazione per muro), per muro dell'arco, muro est e facciata rosa; i file sono in `prova/texture/muro_*.webp` (WebP, circa 50–150 kB l'uno invece di 1–3 MB in PNG). In più rispetto al giallo: **correzione dell'ombra del sole** (nel modello l'ombra c'è già, quindi la si toglie dalla foto: soglia di Otsu sulla luminanza e guadagno per canale misurato ai due lati del bordo); zone con oggetti 3D davanti riempite per inpaint o **copiando un pezzo di muro pulito accanto**; zone dove i fotogrammi non arrivano o dove le scale coprono il muro lasciate trasparenti (resta la patina disegnata di prima). **La bandiera appesa alla finestra sopra il passaggio è stata tolta dalla foto della facciata** (decisione di Francesco: niente bandiera nel modello), coprendola con un pezzo di muro. Il muro della scala (conci) non è stato rifatto: le sedie lo coprono quasi tutto e l'immagine veniva troppo sporca, resta la texture a conci. Difetti noti: qualche ripetizione dove il muro è stato copiato, colore ancora un po' più rosso del vero sulla facciata in ombra, un riquadro piatto in alto a destra sul muro est. Pavimento non toccato.
  - *Giro 15: foto ricostruita del pavimento* (14 dicembre 2026, richiesta di Francesco). Stesso metodo dei muri, sul piano y = 0 (`tools/ricostruisci_pavimento.py`, che è `ricostruisci_muro.py` con il piano orizzontale; variabili `COSMIN` e `COSP` per scartare le viste radenti), 267 fotogrammi, 6 mm per pixel; correzione dell'ombra del sole e colore quasi neutro (saturazione 0,3), perché la foto è rosata e il pavimento vero è grigio-beige. File: `prova/texture/pavimento_foto.webp` (70 kB), steso 4 mm sopra il pavimento di prima. Trasparente (resta la texture delle lastre di prima) sotto la scala e le sedie, nell'angolo dei bidoni e del pallet, vicino alle tavole e lungo il muro giallo. Difetti noti: nella zona centrale le viste sono radenti e la foto è sfocata, e dove c'era il sole le lastre sono sbiadite; il passaggio tra foto e texture di prima si nota in qualche punto. Il pavimento della scala e delle sedie resta quello vecchio.
  - *Giro 16: resa generale* (14 dicembre 2026; Francesco: texture dei punti non coperti dal video e parte alta del muro giallo non vanno bene, domani manderà foto migliori delle facciate; nel frattempo si migliora il resto per arrivare a un risultato quasi fotorealistico). **Non pubblicati** giro 15 (pavimento) e questo. Fatto: *cielo vero*, HDRI "Autumn Field (Pure Sky)" di Poly Haven (CC0, 1k, `prova/cielo/`), su una sfera attorno al patio (anche l'emisfero sotto l'orizzonte specchia quello sopra, così dall'alto non è nero) e catturato nella luce riflessa; *antialiasing* nel composer (MSAA 4× su desktop, 2× su telefono); *ombre* del sole a 4096 px su desktop (2048 su telefono); *scatole con spigoli smussati* (8 mm al massimo, `?smusso=0` per toglierli) che prendono la luce sui bordi; **correzione di un errore nel muro giallo**: il buco nero in alto veniva dal mio script, che faceva sbavare i pixel non coperti nell'inpaint; rifatto con lo script nuovo (`taglia` sopra 5 m dove la foto non è affidabile). Non ancora fatto: dettaglio degli oggetti (pallet, bidoni con nervature e manici, V con patina, cactus più folto, sedie lucide), sfocatura del pavimento al centro, texture dei punti non coperti (in attesa delle foto di Francesco). Nota: con three 0.186 `PCFSoftShadowMap` non esiste più, resta `PCFShadowMap`; `RGBELoader` è deprecato in favore di `HDRLoader`.
  - *Giro 17: cielo azzurro uniforme e resa più leggera* (14 dicembre 2026, Francesco: la pagina era molto lenta e il cielo HDRI non piaceva, meglio azzurro monotono). Tolto l'HDRI (e la cartella `prova/cielo/`); cielo azzurro uniforme 0x6fa8dc (`?cielo=` per cambiarlo). Su telefono niente MSAA e niente bloom; ombre del sole a 2048 px ovunque. Se resta lenta, i candidati sono: ombreggiatura negli angoli (`?ao=0`), spigoli smussati (`?smusso=0`), grading e bloom (`?pp=0`), da provare uno per volta sul telefono di Francesco.
  - *Giro 18: errori visti sul telefono di Francesco* (14 dicembre 2026, registrazione schermo): (1) esplosione bianca guardando verso l'alto = sole dell'HDRI con il bloom, sparisce col cielo uniforme del giro 17; (2) rettangolo azzurro e fotogramma nero = i buffer del composer non seguivano il ridimensionamento quando la barra di Safari cambia l'altezza. Ora `resize`, `orientationchange` e `visualViewport.resize` rifanno pixel ratio e buffer e ridisegnano di nuovo dopo 250 ms; gestiti anche `webglcontextlost`/`restored`; (3) striscia azzurra in cima ai muri = cielo rimasto nella foto del muro est: tagliata sopra 6,15 m. In più il riquadro piatto in alto a destra del muro est non è più una copia ma resta la texture di prima.
  - *Giro 19: bidoni, pallet, V* (14 dicembre 2026, richiesta di Francesco). **Bidoni**: corpo con nervature verticali nella metà bassa (spostamento del raggio con il coseno dell'angolo), bordo arrotondato (toro), due maniglie ad anello, plastica con velo lucido (`MeshPhysicalMaterial`, clearcoat 0,18). **Pallet**: legno più chiaro (moltiplicatore 4,2 invece di 2,6). **V di corten**: era troppo bassa e stretta, e la sua cima finiva dentro il muro per colpa dell'inclinazione. Ora è una lastra larga a due bracci (45 cm di mezza larghezza in cima, altezza 1,2 m), centrata a z −3,05, con la base 19 cm staccata dal muro e la cima che lo tocca. Altezza ricavata confrontando la distanza dal cuore di ferro in f00575 (il raggio dei pixel su quel muro, quasi radente, dava 1,33 m e non era affidabile). Colore ancora troppo rosso scuro: viene dalla texture `rust_coarse_01`, che è più rossa della ruggine vera.

### Giro 20 – cactus e sedie (prova patio)
- **Cactus:** 12 colonne (prima 9), più larghe, con spine: gruppi di 3 su ognuna delle 5 coste ogni ~6 cm, fatti con `InstancedMesh` (una sola chiamata di disegno per colonna, pesa poco sul telefono).
- **Sedie:** guscio con vernice lucida (`MeshPhysicalMaterial`, clearcoat .7) e rosso più sbiadito e rosato, come nelle foto. Il bracciolo tra i sedili c'era già.
- Restano semplici: secchio grigio col fango, secchio bianco con coperchio vicino al pallet, irregolarità del pallet.
- Non pubblicato su main: aspetta l'ok di Francesco.

### Giro 21 – prime foto nuove di Francesco (15 dicembre 2026)
- Francesco ha mandato 8 foto (arco, muro con le finestre, muro giallo con le nicchie, scala, muro rosso, esterno su strada, pavimento visto dall'alto). Restano **solo in locale**, in `data/foto-facciate/` (ignorata da git): in alcune ci sono persone.
- **Metodo:** la foto si aggancia alla texture già ricostruita con SIFT + omografia (RANSAC), poi si riproietta a doppia risoluzione sul piano del muro, si appiattisce la luce e si ritaglia dove ci sono oggetti davanti. Funziona per i muri frontali (arco: 335 punti coincidenti).
- **Muro dell'arco rifatto** con la foto nuova (`muro_arco.webp`, 1582×2210). Ritagliati: asse e pianta a destra, secchi in basso, e tutto l'interno dell'arco (nel modello è un buco, e lì nella foto ci sono persone, che non devono finire su GitHub).
- Il **pavimento** non si aggancia da solo (vista radente, texture sfocata): servono punti a mano (chiusino, sedie, bidoni) sul piano y=0.
- Le foto 6 e 7 (esterno su strada) non fanno parte del patio.

### Giro 22 – nicchie dalle foto ravvicinate (15 dicembre 2026)
- Francesco ha mandato 6 foto delle nicchie. Dalle foto: profonde circa 36 cm (prima 22), spalle che si stringono verso il fondo (da 95 a 60 cm), soffitto che scende (da 145 a 117 cm), cornice sopra il pannello di fondo, davanzale che sporge.
- Il muro giallo ora ha la lastra davanti spessa 36 cm (prima 22 + 12) e una lastra sottile dietro; l'interno di ogni nicchia è fatto di 5 facce (fondo, due spalle, soffitto, base) con le texture raddrizzate dalla foto frontale (`tools/nicchia_texture.py` → `texture/nicchia.webp`, 100 kB). La banda scura finta in alto è tolta: ora c'è la muffa vera della foto.
- Limiti: le spalle laterali vengono dalla foto di scorcio e sono un po' strisciate; le due nicchie usano la stessa texture (la seconda è quasi uguale). Le foto restano in `data/foto-facciate/` (solo in locale).

### Giro 23 – muro giallo dalla foto di Francesco (15 dicembre 2026)
- `muro_giallo.webp` rifatto dalla foto frontale (IMG_3753, solo in locale): 2427×1980 px (prima 1618×1320), 300 kB. Sparisce la chiazza nera e il tratto sfocato; compare la muffa vera del cornicione.
- **Scoperta sul metodo:** gli atlanti dei muri sono **specchiati** rispetto a come si guarda il muro da dentro il patio. La foto va ribaltata in orizzontale *prima* di agganciarla (senza, SIFT trova 9 punti; con il ribaltamento 225). Il muro dell'arco non ne aveva bisogno.
- Ritagliati (restano visibili le parti 3D e la texture di riserva): V, rete, pallet, bidoni e cornice in basso a sinistra, anta della porta aperta con scala a pioli a destra, striscia di cornicione e muro rosso. Il cuore di filo di ferro nella foto è in un punto diverso (circa 30 cm) da quello 3D: ritoccato via dalla texture.
- Da sistemare: al posto dei ritagli in basso si vede la texture procedurale, un po' più chiara.

### Giro 24 – muro est (finestre) dalla foto di Francesco (15 dicembre 2026)
- `muro_est.webp` rifatto da IMG_3752 (solo in locale), 2027×1658 px, 440 kB. Questo muro **non** è specchiato (si aggancia senza ribaltare: 180 punti; ribaltata 11).
- **Ombra tolta** (`tools/muro_est_ombra.py`): la luminanza sfocata separa sole e ombra (soglia di Otsu); il guadagno per canale si misura su due fasce ai lati del bordo (circa 1,9×) e si applica alla zona in ombra con bordo sfumato, elevato a 0,75 per non esagerare. Con il guadagno pieno (2,4×) l'ombra veniva rosa e il sole spento. Resta un leggero segno sulla diagonale.
- Ritagliati: muro della scala (oggetto 3D in basso a destra), sedie, tubo a sinistra, cielo e muro rosso. La terza finestra (a destra) non esiste nel modello 3D: resta dipinta piatta sul muro.

### Giro 25 – oggetti, toppe del muro giallo, versione delle texture (15 dicembre 2026)
- **Versione delle texture:** `VER` in `prova/motore.js` (prima in `prova/patio.html`) si aggiunge ai nomi dei file delle texture delle foto (`?v=…`): cambia a ogni pubblicazione, così Safari non riusa le vecchie.
- **Muro giallo senza toppe:** al posto dei ritagli (V, rete, pallet, bidoni, cornice, anta della porta) ora c'è muro vero clonato da zone pulite con `cv2.seamlessClone` (`tools/muro_giallo_foto.py`). Il cornicione con la muffa e il bordo alto ora vengono dalla foto (prima c'era una banda sfocata).
- **Oggetti:** secchio bianco con polvere grigia, nervature e maniglia di filo; barattolo grigio col coperchio; vasca grigia con bordo spesso, due manici e fango beige a rilievo; pallet con assi non perfette (larghezza, lunghezza, quota, angolo), un'asse spezzata e chiodi.

### Giro 26 – muro rosso dalla foto di Francesco, senza bandiera né persone (15 dicembre 2026)
- `muro_facciata.webp` rifatto da IMG_3755 (solo in locale): 1186×3500 px, 316 kB. Si aggancia **ribaltando** la foto (62 punti coincidenti contro 17), come il muro giallo.
- **Coperto con muro vero** (clonato con `cv2.seamlessClone`, senza toppe visibili): bandiera, cactus, parapetto della scala, sedie, persona, secchio e anta della porta a sinistra. Come da decisione, **nessuna bandiera** nel modello.
- **Ombra:** soglia di Otsu ×1,22 e guadagno per canale misurato ai due lati del bordo, elevato a 0,75 (`tools/muro_facciata_foto.py`). L'ombra grande a sinistra e la diagonale sono quasi sparite, restano leggeri aloni attorno alle finestre.

### Giro 27 – glitch nelle nicchie (15 dicembre 2026)
Francesco segnala difetti grafici nelle nicchie mentre si sposta l'inquadratura. Causa: il fondo della nicchia (x = −2,69) e il piano di base (y = quota della nicchia) erano sullo stesso piano delle facce della lastra del muro, quindi le due superfici si contendevano i pixel (z-fighting). Correzione: fondo spostato di 7 mm davanti alla lastra, base alzata di 4 mm, `polygonOffset` sul materiale interno. Da verificare sul telefono di Francesco dopo la pubblicazione.
Le sette nuove immagini pulite (muri, pavimento a lastre ripetibile) sono in `data/foto-facciate/nuove/` (solo in locale); aggancio ai vecchi atlanti parziale (22–59 punti): in attesa di conferma su come usarle.

### Giro 28 – foto ritoccate di Francesco al posto delle mie ricostruzioni (15 dicembre 2026)
Francesco conferma che le 7 immagini sono **ritoccate** e chiede di adattarle. Sono frontali e pulite (niente persone, bandiera, ombre), ma non sono fedeli al pixel: proporzioni leggermente diverse (il muro giallo è schiacciato in verticale di circa il 25%) e dettagli rifatti.
- Metodo: aggancio affine (SIFT per partire, poi ECC sui bordi) contro i vecchi atlanti, che erano già tarati sui fori del modello; controllo finale con i confronti foto/modello dai fotogrammi (`tools/muro_da_foto_ritoccata.py`). Dove la foto non arriva resta la texture precedente, con bordo sfumato.
- Muri sostituiti: est (due finestre), giallo (nicchie, finestra; la porta a vetri è tagliata via perché c'è quella 3D), facciata rossa (finestre e porta a posto sui fori) e arco. Muro est: la terza finestra non compare nella foto ritoccata, quindi resta muro pieno come nel modello.
- Pavimento: la texture a lastre ripetibile sostituisce la foto ricavata dal video (una tessera = 2,4 m, misura stimata, da confermare). `pavimento_*` vecchi non toccati.
- La foto 1 (portone su strada) e la 3 (scala) non servono. La facciata arriva a 13,2 m: la fascia sopra resta liscia.
- Limiti noti: la fascia scura attorno all'arco è l'ombra dello spessore del muro 3D; il fondo beige dentro l'arco c'era già.

### Giro 29 – prova con three.js 0.187 e renderer WebGPU (15 dicembre 2026)
Francesco chiede l'ultimo three.js e WebGPU per un rendering migliore. Fatto come **pagina parallela** `prova/patio-gpu.html` (la prova `patio.html` e la mappa originale non cambiano).
- three.js 0.187, `WebGPURenderer` (ripiega da solo su WebGL2 se WebGPU non c'è; `?gl=1` forza il ripiego; se il dispositivo WebGPU si perde la pagina si riapre su WebGL2). La nota in alto dice quale motore è in uso.
- Post-produzione riscritta in TSL (`RenderPipeline`): GTAO, bloom (solo desktop), tono ACES, grading caldo, vignettatura, FXAA al posto dell'antialiasing del renderer.
- **Verificato solo il ripiego WebGL2**: nel cloud la scheda WebGPU software perde il dispositivo e non disegna. Il rendering WebGPU vero va guardato sul telefono di Francesco.
- La luce riflessa "cotta" dal patio (cubo a 6 facce) non funziona con questo renderer (pavimento nero nella cattura, luce blu dal cielo): per ora si usa l'ambiente generico (la cattura `?bake=1` è stata tolta al giro 31). Risultato un po' più piatto e freddo della prova WebGL.
- Da decidere dopo averla vista su iPhone: se resta, e se conviene salvare la luce cotta come file.

### Giro 30 – texture dritte, fino in cima, niente cornici di legno; WebGPU più chiaro (15 dicembre 2026)
Francesco (dal telefono): le texture sembrano inclinate, l'arco e le finestre non combaciano, attorno alle finestre c'è una cornice "di legno", le texture non arrivano in cima; la versione WebGPU scorre molto meglio ma è scura.
- Causa dell'inclinazione: nel giro 28 le foto erano agganciate ai vecchi atlanti con una trasformazione affine (rotazione e taglio di qualche grado). Ora **la foto non si ruota mai**: in verticale si stira in modo uniforme dal cornicione (= altezza del muro) a terra, in orizzontale a tratti tra punti di controllo (centri di finestre, porta, nicchie) e fino ai bordi del muro (`tools/muro_da_foto_dritta.py`). Così le foto coprono tutto il muro, fino in cima.
- **I fori seguono la foto**: arco (centro 0,22, largo 2,405, alto 3,58), finestre del muro est (0,73 × 1,21 da quota 2,95), finestra del muro giallo (0,64 × 1,11), porta del bagno (0,86), finestre della facciata (misure dalla foto). Facciata alta 13,85 m come il muro.
- La "cornice di legno" era la cornice in pietra 3D attorno alle finestre: tolta, perché la cornice ora è nella foto; resta solo il davanzale.
- WebGPU: esposizione 1,25, cielo/rimbalzo 0,8, saturazione 0,95: ora luminoso come la prova WebGL.

### Giro 31: patio finalizzato, motore comune per le altre stanze (15 dicembre 2026)

Francesco: WebGPU scorre meglio e la luce è migliore; le ombre spariscono quando ci si avvicina; la pagina è lenta ad aprirsi. Chiede revisione del codice (errori e duplicati) e una base per rifare allo stesso modo zona forni e Laboratorio.
- **Una sola versione, WebGPU.** `prova/patio.html` è ora la versione WebGPU (con ripiego automatico su WebGL2); `prova/patio-gpu.html` rimanda lì, per i link già mandati. La vecchia versione WebGL (three 0.186) è tolta: due copie quasi uguali da tenere allineate erano il duplicato più grande.
- **Motore e stanza separati anche nella prova**, come nella mappa vera: `prova/motore.js` (renderer, luce, post-produzione, materiali, primitive, foto dei muri, spaccato, viste) e `prova/stanze/patio.js` (`costruisci(M)` con muri, foto e oggetti). Stile comune in `prova/prova.css`. È la base per `forni` e `laboratorio`.
- **Ombre che sparivano.** Il renderer WebGPU ridisegnava le ombre a ogni fotogramma con i muri nascosti dallo spaccato, che quindi non facevano più ombra. Ora lo spaccato sposta i muri su un layer che la camera non vede ma il sole sì, e le ombre si calcolano una volta sola (il sole è fermo): più stabili e più leggere.
- **Spaccato per oggetti interi**: un gruppo sparisce tutto insieme; vicino a un angolo un oggetto può appartenere a due muri. Le lastre esterne del muro giallo (nicchie) ora spariscono con il muro; il passaggio dello scan verso il Laboratorio e gli scorci oltre l'arco si vedono solo da dentro e sotto i 6,6 m.
- **Più leggera**: tolte le patine disegnate (erano nascoste sotto le foto dei muri), una texture per file condivisa da tutti i materiali (prima una copia per materiale nella memoria della scheda grafica), texture CC0 ridotte (legno, ruggine, lastre, vasi a 512 px), tolte quelle non più usate. Da scaricare: da 10,5 a 4,1 MB.
- Pavimento dello scan con la stessa foto delle lastre (più scura nel passaggio, che è sempre in ombra).

### Giro 32: pulizia (simplify), base per zona forni e Laboratorio (15 dicembre 2026)

- **Pagina unica** `prova/index.html?stanza=patio|forni|laboratorio`; la versione dei file (`V` nella pagina) vale per motore, stanza, foto e texture. `patio.html` e `patio-gpu.html` rimandano lì.
- **Motore più generale**, per le stanze al chiuso: luce per stanza (`luce:{sole, cielo, emisfero, esposizione}`: all'aperto sole fermo con ombre, al chiuso niente sole e sfondo neutro); lati dello spaccato come piani (anche obliqui e la volta, `n:[0,1,0]`), con assegnazione esplicita `M.lato(oggetto,'id')` e per posizione solo come ripiego; pulsanti delle viste dichiarati dalla stanza; `M.volta()` per le volte a botte.
- **Più veloce all'avvio** (misurato): scan chiesto in parallelo, riflessi ambientali a 64 px (a 256 bloccavano l'avvio), programmi della scheda grafica preparati in anticipo (`compileAsync`), geometrie uguali condivise (161 su 296 erano doppioni), foto dei muri opache, GTAO a metà risoluzione sul telefono. **Sul telefono le foto sono a metà risoluzione** (`*-tel.webp`, da `tools/foto_telefono.py`, da rilanciare quando cambia una foto): 2,1 MB da scaricare invece di 4,1.
- **Cielo nel vano del passaggio** (screenshot di Francesco dal telefono, guardando dall'alto da dentro il patio): lo scorcio del passaggio verso il Laboratorio spariva sopra i 6,6 m. Ora sopra quella quota sparisce solo lo scorcio della zona forni oltre l'arco, che sbucherebbe sopra il muro.
- Sedie, bidoni, vasca e secchio con il materiale normale invece di quello "lucido a due strati": sul telefono dava puntini chiari sulle sedute ed è più pesante.
- **Base di lavoro per zona forni e Laboratorio** (`prova/stanze/forni.js`, `prova/stanze/laboratorio.js`): pavimento e arredi dallo scan (arredi grigi, segnaposto), muri e volta con le misure delle stanze della mappa, intonaco e lastre CC0, luce da interno. Per arrivare al livello del patio servono, per ogni stanza, le stesse foto del patio:
  - una foto **frontale e dritta di ogni parete**, intera dal pavimento all'imposta della volta (se non entra, due o tre foto sovrapposte); per la zona forni le due pareti lunghe, la testata dell'arco e quella del portone; per il Laboratorio le pareti nord, sud, ovest ed est (obliqua);
  - una foto della **volta** dal centro della sala, guardando in alto;
  - una foto **del pavimento** dall'alto (un paio di metri quadrati), per la tessera ripetibile;
  - foto ravvicinate dei **pezzi da ridisegnare** (forni, cabina, scaffali, torni, spianatrice), con un metro appoggiato se possibile;
  - come per il patio, niente persone nelle foto (restano solo in `data/`, mai su GitHub).

### Giro 33: nuova mappa unica con il patio realistico (15 dicembre 2026)

Francesco: zona forni e Laboratorio vanno rifatti dentro la mappa unica, non come prove separate. Chiede una **copia della mappa ex convento** con il patio già rifinito, in cui poi rifinire forni e Laboratorio; prima di cominciare a rifinirli vuole il link.
- **`nuova/index.html`** è la nuova mappa: stessa pagina della mappa (intestazione, selettore delle stanze, schede, zone, porte, viste 3D / Dall'alto / Dentro, versione incorporata con `?embed=1`), motore in `nuova/motore.js`. La mappa di sempre (`index.html`) non cambia; quando la nuova sarà completa prenderà il suo posto.
- **Motore portato su three.js 0.187 con WebGPU** (ripiego automatico su WebGL2), moduli ES dall'importmap, ancora senza build: è il passo esplicito previsto da CLAUDE.md, chiesto da Francesco perché il patio rifinito ne ha bisogno. Luce della prova per tutta la mappa: sole fisso (quello del patio) con le ombre calcolate una volta sola su tutto il convento, cielo azzurro, terreno, GTAO con filtro, bloom solo sul computer, grading caldo, FXAA. Si ridisegna solo quando qualcosa si muove.
- **Laboratorio, zona forni ed esterno** sono gli stessi file della mappa (`stanze/<id>.js`) con gli stessi testi (`contenuti/<id>.json`): tutti gli oggetti, le zone, gli scaffali e le schede ci sono già. Cambiano solo i materiali: da "fumetto" con i contorni a materiali fisici con gli stessi colori e texture (niente più contorni né carta).
- **Il patio** è quello della prova (`prova/stanze/patio.js`), costruito nel gruppo della sua stanza; della stanza disegnata restano posizione, porte, viste e riquadro "dentro". Nella mappa non servono gli scorci oltre l'arco e il passaggio (`M.mappa`): lì ci sono le stanze vere. I suoi muri spariscono con lo spaccato a piani della prova; quelli delle altre stanze si dissolvono come prima.
- Gli attrezzi delle stanze realistiche (materiali, foto dei muri, primitive, sagome) sono ora in **`prova/attrezzi.js`**, usato sia dalla prova sia dalla mappa nuova: le stanze rifatte si scrivono una volta sola.
- **GTAO**: da lontano sporcava i muri che si dissolvono (ombreggiatura a puntini). Ora passa da un filtro che rispetta bordi e profondità; sul telefono è pieno solo da vicino (camera entro 14 m dal punto guardato) e si spegne oltre 22 m.
- Prossimo passo: rifare zona forni e Laboratorio con il metodo del patio (foto dritte delle pareti, volta, pavimento, oggetti), una stanza alla volta, sostituendo nella mappa nuova la stanza disegnata con il modulo realistico (`REALISTICHE` in `nuova/motore.js`).

### Giro 34: luce del cielo cotta con Blender sul pavimento del patio; prova di KTX2 (18 dicembre 2026)

Francesco ha girato i consigli di Gemini (Meshopt e KTX2, AgX, HDRI, GTAO, navigazione in prima persona, precaricare e liberare le stanze) e chiesto se hanno senso e se Blender serve. Risposta: GTAO e WebGPU ci sono già; AgX provato e sostituito da ACES (si confronta con `?tm=agx`); HDRI tolto nel giro 17 su richiesta di Francesco; Meshopt non serve (non ci sono scan `.glb` da caricare); precaricare e liberare le stanze non va con la mappa unica, dove le stanze si vedono tutte insieme. Utili: **luce cotta con Blender** e, più avanti, **texture KTX2**. Francesco: provarli intanto sul patio.
- **Luce del cielo cotta** (`tools/cuoci_luce.py`, Blender come modulo Python `bpy`, motore Cycles sul processore del server; poi `tools/luce_per_pagina.py`). Si esporta la scena dalla pagina (solo forme, senza texture; le cose piatte a terra escluse, perché nella pagina stanno sotto il pavimento-foto), Blender calcola quanta luce del cielo arriva su ogni punto del pavimento con i rimbalzi e senza il sole, e la pagina la usa come `aoMap` del pavimento (`prova/texture/pavimento_cielo.webp`, 512 × 864, 24 KB; seconda serie di UV `uv1` sul pavimento). Il sole resta dinamico con le sue ombre. Risultato: il pavimento si scurisce piano verso i muri alti, ai piedi della scala e attorno a sedie, bidoni e vasi; al centro resta com'era (normalizzato al punto più aperto). Un minuto e mezzo di calcolo.
- **Solo sul pavimento, non sui muri**: le foto dei muri hanno già la luce vera, cuocerla sopra la conterebbe due volte. Per questo nel patio il guadagno è contenuto; nelle stanze a volta (forni, Laboratorio), dove la luce viene tutta dai rimbalzi, sarà il passo più importante: lì si cuoceranno anche volta e pareti se le foto saranno fatte con luce uniforme.
- **KTX2 (Basis Universal), misurato e non ancora adottato.** Foto del muro giallo per il telefono (1213 × 990): webp 172 KB; KTX2 ETC1S 197 KB (qualità 128) o 277 KB (255); UASTC 1,4 MB. Nella memoria della scheda grafica una foto webp occupa 4 byte per pixel (con le mipmap circa 6 MB questa), una KTX2 da 4 a 8 volte meno. Oggi le texture del patio occupano circa 55 MB sul telefono, che regge; con forni e Laboratorio rifatti si triplicheranno, e allora conviene passare a KTX2 ETC1S (caricatore `KTX2Loader` con il decodificatore da jsDelivr, foto con lati multipli di 4). Si decide guardando la qualità sulle foto vere delle nuove stanze.

### Giro 35: pavimento del patio da un'immagine fatta con l'IA (18 dicembre 2026)

Francesco ha mandato un'immagine del pavimento del patio vista dall'alto, fatta con l'intelligenza artificiale: "le dimensioni potrebbero non essere accurate, ma la resa del pavimento mi piace di più rispetto a quella attuale". Decisione: usarla come **un'unica foto su tutto il pavimento** al posto della lastra ripetuta (`fotoTassello('pavimento_lastre.webp')`).
- Ritagliata sul rettangolo del pavimento (lato dell'arco in alto, facciata in basso, muro giallo a sinistra) e stesa sulla seconda serie di UV (`uv1`), la stessa della luce cotta, che resta come `aoMap`. File: `prova/texture/pavimento_patio.webp` (1024 × 1744, 470 KB) e `-tel` (512 × 872) per il telefono.
- Le misure delle lastre sono indicative (l'immagine non è un rilievo): va bene finché Francesco la preferisce. Niente più ripetizioni visibili; in cambio da vicino è un po' più morbida (circa 215 pixel per metro contro 640 della lastra).
- Eccezione alla regola "le foto restano in `data/`": l'immagine non ritrae persone né è una foto personale, ed è Francesco a volerla in pagina.
- **Pubblicazione (decisione di Francesco, 18 dicembre 2026):** da ora ogni giro si pubblica subito su main senza chiedere, così Francesco lo vede direttamente dal telefono. Si chiede prima solo per modifiche drastiche che rischiano di rovinare il modello.

### Giro 36: grana del pavimento vecchio e chiazze di muffa al centro (18 dicembre 2026)

Francesco: recuperare la grana del pavimento vecchio, meno sfocata, e aggiungere qualche chiazzetta di muffa anche al centro.
- **Grana**: dalla foto ritoccata del pavimento vecchio (`pavimento_lastre.webp`) si tiene solo il dettaglio fine (la foto meno la sua versione sfocata), in grigio, senza le fughe: i pixel delle fughe si riempiono con la grana di un punto spostato dentro una lastra, così le fughe vecchie non si sovrappongono a quelle dell'immagine IA. Risultato `pavimento_grana.webp` (1024, tassello di 2,4 m come prima; 512 sul telefono). Nella pagina il pavimento è un materiale a nodi (TSL): colore = foto IA (su `uv1`) × (1 + 0,9 × (grana − 0,5)), con la grana sulle UV in metri. Da lontano non cambia niente, da vicino la pietra ha di nuovo i forellini.
- **Muffa**: dieci chiazze in posizioni fisse sparse sul pavimento, più fitte nelle fughe, verde scuro come quella che l'immagine ha già ai bordi; dipinte direttamente nella foto.
- Tutto si rifà con `tools/pavimento_ia.py data/foto-facciate/pavimento_ia.jpg` (l'immagine originale resta in `data/`, fuori da GitHub).

### Giro 37: muffa più leggera, più vicina alla scala (18 dicembre 2026)

Francesco: chiazze un po' troppe e troppo scure; aggiungerne a contatto col muro della scala e vicino alle sedie; schiarire anche quella lungo i bordi.
- Al centro restano cinque chiazze, più chiare (verde più tenue, al massimo 60–65% di copertura).
- Cinque chiazze attorno alla panca e una striscia irregolare lungo il piede del muro della scala, dall'inizio della scala alla facciata, un po' più marcata. Sta 3–4 cm dentro la faccia del muro, perché il muro ha spessore e coprirebbe una striscia messa sulla linea del muro.
- La muffa che l'immagine IA ha già lungo i lati viene schiarita (pixel scuri e verdastri entro il 14% dai bordi, portati per metà verso il colore della pietra).
- Tutto in `tools/pavimento_ia.py`, che riparte ogni volta dall'immagine originale.

### Giro 38: primi ritocchi contro l'effetto "finto" (18 dicembre 2026)

Francesco, guardando la mappa nuova sull'iPhone: "sembra tutto ancora troppo finto". Primi ritocchi, quelli che si vedevano di più nei suoi screenshot:
- **Piastre arancioni delle porte**: nelle stanze realistiche restano invisibili (si toccano lo stesso, la porta si riconosce dall'etichetta). Nelle stanze ancora disegnate restano com'erano.
- **Grana della pietra anche sulle foto dei muri** (`grana()` in `prova/attrezzi.js`, la stessa del pavimento, forza 0,6 sui muri, UV in metri del muro): da vicino sul telefono le foto a metà risoluzione sembravano sfocate.
- **Edera**: foglie a cinque lobi con la base a cuore, appena incurvate, al posto degli ottagoni.
- **Lastra sul tombino**: pietra con texture al posto del grigio piatto.
- Diagnosi per i passi successivi: quello che fa più "finto" sono gli oggetti disegnati con forme semplici e un colore solo (cactus, secchi, edera, piante), le foto dei muri ritoccate (hanno un'aria dipinta) e la luce in ombra uniforme. Rimedi possibili: modelli 3D scansionati CC0 di Poly Haven (vasi, piante grasse, scala a pioli, sacchi, erbacce; ne usiamo già due), foto dei muri vere e non ritoccate, luce cotta anche sugli oggetti.

### Giro 39: gradini e muretto della scala in pietra lavorata (18 dicembre 2026)

Francesco: il muretto e le scale sono "troppo squadrati, non riproducono le smussature, la profondità, la texture e gli angoli del materiale reale".
- Nuovo attrezzo `Bp()` / `geoPietra()` in `prova/attrezzi.js`: un blocco di pietra suddiviso in tanti piccoli quadrati (3,5 cm, 5 cm sul telefono), con gli spigoli arrotondati, le facce che ondulano di qualche millimetro e sbeccature sugli spigoli, prese da un rumore a seme (ogni pietra diversa, sempre uguale tra un caricamento e l'altro). Serve per tutte le pietre lavorate a mano: gradini, copertine, soglie, davanzali.
- **Copertina del muretto**: non più una striscia continua ma conci da 55–75 cm in pendenza, con giunti di malta, che sporgono 3,5 cm per lato. Le teste dei conci sono verticali (come sulle scale vere, opzione `pendenza` di `geoPietra`): il primo parte a filo della fine del muro. Una prima versione con conci ruotati e un blocco orizzontale in fondo faceva un gradino sbagliato (segnalato da Francesco).
- **Fughe chiare**: su richiesta di Francesco la malta tra i conci del fianco e della copertina è più chiara (`#c4b8a2` e `#b8ae9c`).
- **Pedate dei gradini**: 4,5 cm di pietra con il naso consumato e sbeccato, ognuna un po' storta e spostata rispetto alle altre.
- **Fianco del muretto verso il patio**: conci veri di tufo (alti 27 cm, lunghi 45–80 cm, giunti sfalsati, tre tinte), sporgenti 4 cm, con una lastra di malta dietro che si vede nei giunti; in cima i conci sono tagliati lungo la pendenza della scala. Il lato verso i gradini resta la texture disegnata (si vede poco).

### Giro 40: erbacce scansionate, polvere ai piedi degli oggetti, Sketchfab (18 dicembre 2026)

Francesco ha chiesto i punti 1 (modelli scansionati al posto degli oggetti disegnati) e 3 (luce cotta sugli oggetti) della diagnosi del giro 38.
- Su Poly Haven ci sono pochi modelli uguali agli oggetti del patio (le scale sono a libretto, il sacco di cemento ha una marca stampata). Usati per ora: **erbacce** (`weed_plant_02`, ciuffi di 5–8 cm) in quindici punti nelle fughe e ai piedi dei muri, dove il pavimento ha il verde. Scaricate con il nuovo `tools/scarica_modello.py`.
- **Polvere ai piedi di oggetti e pietre** (`polvere()` in `prova/attrezzi.js`, per tutti i materiali `std` e `pietra`): negli ultimi 10 cm sopra il pavimento il colore sfuma un poco verso la polvere del patio. La prima prova (20 cm, 45%) faceva una fascia grigia finta sui bidoni neri: ridotta.
- **Sketchfab**: Francesco ha un account. È il sito con più oggetti scansionati di uso quotidiano (secchi, scale a pioli, aloe e agave in vaso, sacchi, cactus); si usano solo modelli con licenza CC0 o CC-BY, annotati in `prova/texture/FONTI.md` con autore e licenza. Megascans (Fab) escluso: la licenza non permette di pubblicare i file su GitHub. Per gli oggetti con forma riconoscibile resta la scansione con l'app (METODO-SCAN.md).

### Giro 41: scala a pioli, aloe e bidoni scansionati da Sketchfab (18 dicembre 2026)

Punto 1 della diagnosi del giro 38: tre oggetti disegnati a mano sostituiti con modelli scansionati (CC-BY, autori in `prova/texture/FONTI.md`).
- **Scala a pioli**: "A wooden ladder" (G-Box), dritta e appoggiata alla facciata come quella vera. La prima scelta ("Old Wooden Ladder") era una scala doppia a libretto: scartata. Il legno del modello era arancione; la texture è stata desaturata e schiarita (legno vecchio grigio come nel fotogramma f00325). Moltiplicare il colore in pagina non bastava.
- **Aloe in vaso di terracotta**: sul terzo gradino e al posto dell'agave disegnata davanti al muro della scala. Quella vera è più larga e bassa (a rosetta), ma la scansione è molto più vera delle foglie a cono.
- **Bidoni neri**: un secchio di plastica scansionato, scurito e scalato alle misure di ogni bidone, girato a caso. Tolte le mappe speculari (2 MB di png) che non servivano.
- Gli attrezzi: `tools/scarica_sketchfab.py` (scarica solo CC0 o CC-BY, riduce le texture, scrive `FONTE.txt`) e `tools/prepara_modello.py` (Blender: riduce i triangoli, porta il modello alla sua altezza vera con la base a terra). Restano disegnati a mano il cactus e la yucca (il cereus di Sketchfab era troppo piccolo e diverso).

### Giro 42: luce del cielo cotta anche sugli oggetti (18 dicembre 2026)

Punto 3 della diagnosi del giro 38. Finora solo il pavimento aveva la luce del cielo cotta con Blender (giro 34): gli oggetti erano illuminati uguale dappertutto, anche negli angoli e sotto la scala, e sembravano appoggiati sopra la foto.
- **Volume invece di una cottura per oggetto.** Cuocere la luce su ogni oggetto (per vertice o con una seconda serie di UV) non regge: gli oggetti sono fatti dal codice, si spostano e cambiano a ogni giro, e i modelli scansionati hanno le loro UV. Si cuoce invece una griglia 3D: un punto ogni 15 cm da 5 cm a 3,35 m di quota, e per ognuno quanta parte del cielo si vede da lì (`tools/cuoci_volume.py`, Blender, 40 secondi). I punti dentro i muri o gli oggetti prendono la media dei vicini.
- Nella pagina (`luceCielo()` in `prova/attrezzi.js`) il volume è una texture 3D di 8 kB (`patio_cielo_volume.png`). Ogni materiale `std` e `pietra` e ogni modello scansionato la legge nel punto in cui si trova e la usa come `aoNode`: scurisce solo la luce diffusa, il sole resta dinamico con le sue ombre. Le foto dei muri e il pavimento non la usano (la luce vera ce l'hanno già).
- **Taratura**: senza rimbalzi il cielo visto dal centro del patio è poco (15%). Confrontando la fetta più bassa con la luce cotta del pavimento punto per punto, pavimento ≈ 5,5 × volume (correlazione 0,95): il volume è salvato già moltiplicato per 5,5. Sugli oggetti si tiene almeno il 35%: senza, i gradini della scala (passaggio stretto) diventavano grigio scuro, mentre nella foto sono chiari per la luce rimbalzata dai muri al sole.
- Nella mappa unica la stanza è spostata e girata: la posizione si riporta nelle coordinate della stanza con l'inversa della matrice del suo gruppo.
- Il volume va rifatto quando si spostano muri o oggetti grandi: si esporta la scena dalla pagina (come per `tools/cuoci_luce.py`) e si rilancia `tools/cuoci_volume.py`.

### Giro 43: muffa sugli scalini e oggetti che non si compenetrano (18 dicembre 2026)

Francesco: riprodurre la muffa degli scalini come nella foto e fare attenzione che gli oggetti non si compenetrino.
- **Muffa dei gradini** (fotogramma f00190): verde-grigia sulle alzate, più fitta in basso, ai lati contro i muri e dal quarto gradino in su (all'ombra); sulle pedate una striscia in fondo, dove l'acqua si ferma contro l'alzata dopo. Nuovo attrezzo `muschio(materiale, quanto)` in `prova/attrezzi.js`: `quanto` è un nodo TSL calcolato con `M.posStanza` (posizione nelle coordinate della stanza, valida anche nella mappa unica), e un rumore lo spezza in chiazze.
- **Controllo delle compenetrazioni**: uno script misura le scatole di tutti gli oggetti della scena e stampa le coppie che si toccano; per gli oggetti tondi si controllano poi le distanze vere, e alla fine si guarda da vicino. Corretti:
  - le sedute della panca entravano di 2 cm nel fianco a conci della scala (i conci sporgono dal giro 39): panca 5 cm più in fuori;
  - bidone, contenitore e cactus si compenetravano e il bidone stava sotto l'ultima seduta. Nei fotogrammi f00252 e f00724 l'ordine vero lungo il muro è: panca, bidone, contenitore nero col coperchio bianco, cactus all'angolo con la facciata accanto alla porta. La panca è stata spostata di 40 cm verso l'arco (i punti del video la davano più vicina alla facciata, ma così non ci stava il resto); il vaso del cactus ristretto a 21 cm di raggio, con i fusti meno aperti (toccavano la facciata); il bidone girato con il manico lungo x (entrava nella seduta);
  - il pallet passava dentro la base della V: spostato di 12 cm, con le tazze sopra;
  - la vasca col fango toccava pallet, secchio bianco e sacco: ristretta al 90% e spostata; la zanzariera pendeva verso il patio dentro il secchio bianco: ora è appoggiata al muro;
  - il secchio lattiginoso sul quinto gradino entrava nel muro, il foglio bianco nel bidone sotto l'arco, la paletta nella scopa e nel sacco bianco (che entrava anche nel pavimento): spostati;
  - faro e cavo della scala a pioli seguivano la scala vecchia e galleggiavano dietro quella nuova: ora stanno davanti ai pioli; le foglie dell'edera non attraversano più montanti e pioli;
  - tolte le foglioline rimaste della vecchia aloe disegnata, che passavano dentro l'aloe scansionata.

### Giro 44: porta in cima alla scala, finestre in rilievo, angolo dell'arco (18 dicembre 2026)

Francesco, con cinque screenshot dal telefono:
- **Porta in cima alla scala**: era un blocco marrone dentro la foto del muro (si vedeva a triangoli, sfarfallando) e di misura sbagliata. Misurata proiettando un rettangolo sui fotogrammi 238, 240 e 243 con le loro pose: vano largo 60 cm (z da 2,22 a 2,82), alto 1,65 m sopra il pianerottolo. Ora è un vano vero nel muro, con le spalle in pietra, il telaio in legno scuro incassato 12 cm e due vetri divisi da un traverso, come nella foto. Il muro est dello scan (`Wall_7`) è stato sostituito da un muro disegnato con i fori di finestre e porta, perché lo scan copriva tutto ciò che è incassato.
- **Finestre**: le foto dei muri hanno già le finestre vere; il modello le tagliava e ci metteva un pannello marrone, un vetro blu piatto e un davanzale grigio davanti alla foto (le macchie scure sopra e sotto erano l'ombra vera della cornice nella foto, fuori posto). Nuovo attrezzo `rilievoFoto()` in `prova/attrezzi.js`: una scatola davanti (o dentro) al muro con sopra la stessa foto proiettata di fronte. Così il vetro (la foto del vetro vero, poco lucida: liscio faceva una macchia bianca col sole) sta incassato 10 cm con le spalle in pietra, e cornice e davanzale escono dal muro con i colori e i dettagli della foto. Cornici e davanzali misurati sulle foto dei muri.
- **Bidone e contenitore** accanto alla panca: troppo neri (sullo schermo erano un buco). Plastica nera sbiadita.
- **Pannello arancione** sul muro est: ora una tavola di legno dipinta (texture del legno tinta di ocra arancio, come nel fotogramma 105), inclinata di 8° con la cima contro il muro.
- **Scopa e paletta**: la scopa stava nel vano dell'arco senza appoggio. Ora tutte e due sono appoggiate alle due tavole nell'angolo a destra dell'arco. La paletta è un modello di Sketchfab (CC-BY, in FONTI.md). Tolto il sacco bianco a forma di uovo. Nota: le tavole girano attorno al loro centro, non al piede; la faccia davanti si calcola di conseguenza.

### Giro 45: ombre degli oggetti nette, sole più alto (18 dicembre 2026)

Francesco: le ombre degli oggetti non si vedono bene e sono troppo sfumate; l'angolo del sole si può cambiare.
- **Perché non si vedevano**: il sole basso d'inverno preso dalle foto (azimut −120°, altezza 27°) lasciava quasi tutto il pavimento del patio all'ombra dei muri alti (6,6 m su 4,9 m di larghezza). Gli oggetti non avevano quindi un'ombra propria da proiettare. Il sole ora sta ad azimut −100° e altezza 65°: entra nel cortile, illumina pavimento e scala, e panca, cactus, scala a pioli e bidoni proiettano un'ombra. È lo stesso sole per tutta la mappa unita. Scelto confrontando le maschere del sole viste dall'alto (`?maschera=1&sole=az,alt`). Rinunciamo alla corrispondenza con le ombre delle foto, come concordato.
- **Perché erano sfumate**: la mappa delle ombre copriva un quadrato fisso troppo grande (26 m nella prova, 52 m nella mappa unita, cioè 2,5 cm per pixel sul telefono) e in più veniva sfocata di 3 pixel.
  - Nella **prova** la camera delle ombre si stringe da sola sugli oggetti della stanza visti dal sole (`stringiOmbre()` in `prova/motore.js`). Sul computer la mappa è da 4096 pixel.
  - Nella **mappa unita** la mappa delle ombre si centra sul punto guardato e si restringe avvicinandosi: il lato va da 12 m da vicino a 52 m da lontano (`inquadraOmbre()` in `nuova/motore.js`). Si ridisegna una volta sola, quando la vista si ferma lontano da dove era stata disegnata. Il centro avanza a passi fissi, così le ombre non tremano.
  - La sfocatura scende da 3 pixel a 1, quindi bordi netti.
- Resta da sistemare (c'era già prima): nella vista d'insieme della mappa unita, su desktop, il muro dell'arco dissolto lascia una fascia scura sopra il patio.

### Giro 46: vetri che specchiano, oggetti da Sketchfab, niente sole dall'arco (18 dicembre 2026)

Francesco: vetri trasparenti dove danno su stanze arredate e riflettenti dove no; gli oggetti fatti a mano (soprattutto il cactus) vanno migliorati o presi da Sketchfab; vanno tolte la V in corten e l'"uovo" bianco accanto alla vasca dell'argilla. Poi, con due screenshot: la tavola di legno non scompare con lo zoom, la griglia per terra si incastra nel pavimento, il secchio nero non ha fondo, il cavo del faretto è a scalini. Infine: dall'arco non deve entrare luce nel patio, perché la sala forni ha il tetto.
- **Vetri**: nessun vetro del patio dà su una stanza arredata della mappa: le finestre danno sui piani di sopra, la porta in cima alla scala e quella del bagno su stanze non modellate. Quindi oggi riflettono tutti; l'attrezzo permette di farne trasparenti altri in futuro.
  - Nuovo attrezzo `riflesso()` in `prova/attrezzi.js`. Una ripresa a 360° della stanza (CubeCamera) viene fatta una volta sola quando tutto è caricato (`catturaRiflessi`, chiamata da entrambi i motori), quindi a ogni fotogramma non costa nulla.
  - La direzione riflessa si corregge con la scatola del patio, così il riflesso del muro di fronte cade al posto giusto.
  - Effetto Fresnel: di fronte resta un po' della foto del vetro, di sbieco domina lo specchio.
- **Oggetti** da Sketchfab (CC-BY, in FONTI.md):
  - cactus colonnare (solo i fusti, nel vaso di terracotta);
  - yucca in vaso;
  - due pallet EUR scansionati (schiariti verso il rossiccio delle foto);
  - vasca di plastica tinta di grigio, con l'argilla dentro.
  
  La panca resta fatta a mano: su Sketchfab non c'è una panca a sedute di plastica rossa con licenza adatta (quella metallica trovata non somigliava).
- **Tolti** la V in corten e il sacco grigio a forma di uovo.
- **Oggetti appoggiati ai muri**: ora spariscono insieme al loro muro quando la camera è dall'altra parte. Sono: la tavola arancione (est); tavole, scopa e paletta nell'angolo dell'arco; il pluviale; la lastra bianca; la zanzariera (giallo); la scala a pioli con il faro (facciata).
- **Griglia di scolo** rifatta: canaletta scura con telaio e sbarre 1–2 cm sopra il pavimento. Con pochi millimetri di distanza, da lontano il telefono la tagliava a pezzi.
- **Secchi neri**: il modello non ha il fondo, ora c'è un disco di plastica dentro.
- **Cavo del faro**: un tubo liscio al posto dei pezzetti a scalini.
- **Tetto della sala forni solo per il sole**: una lastra sul layer 31, che la camera non vede e la camera delle ombre sì. Così il sole non entra più dall'arco nel patio.

### Giro 47: sedute della panca da Sketchfab (18 dicembre 2026)

Francesco ha lasciato a me la scelta per gli oggetti ancora fatti a mano. La panca era il più visibile.
- Ho trovato una panca a sedute rosse a guscio su trave, molto simile a quella vera: "Chair" di ClearMeshStudio, CC-BY.
- Ho tenuto una sola seduta, separando i pezzi con Blender, e l'ho ingrandita al 125% (45 × 48 cm). È ripetuta quattro volte sulla trave nera fatta a mano, con i braccioli di prima.
- Rosso sbiadito e opaco, come la plastica vecchia delle foto. La fessura scura nella seduta fa parte del modello.
- Il contenitore nero col coperchio bianco e le tazze sul pallet restano fatti a mano: sono piccoli e su Sketchfab non c'era niente di più somigliante.

### Giro 48: errori di resa segnalati dal telefono (18 dicembre 2026)

Francesco ha mandato nove schermate dall'iPhone. Cause trovate e correzioni:
- **Chiazze nere sotto gli oggetti.** La luce del cielo cotta sul pavimento (`pavimento_cielo.webp`) e il volume di luce per gli oggetti (`patio_cielo_volume.png`) erano ancora calcolati con gli oggetti vecchi: vasca fatta a mano, sacco, V in corten. Dove c'era un oggetto che ora non c'è più, il pavimento restava scuro; moltiplicato per l'ombra del sole veniva quasi nero. Li ho ricalcolati tutti e due con la scena attuale. Nell'esportazione per Blender (fatta dalla pagina) ora restano fuori le erbacce e le foglie ritagliate, e gli oggetti sotto i 20 cm: con questi il calcolo faceva solo macchie. **Ogni volta che si spostano, aggiungono o tolgono oggetti grandi bisogna ricalcolare tutti e due.**
- **Sedie attraversate dalla barra nera.** La trave è abbassata sotto le sedute. I buchi del modello della seduta, da cui si vedeva la trave, sono chiusi con Blender.
- **Pallet "alterato" dalla luce.** La scansione di Spogna, ridotta da 500 000 a 12 000 triangoli, aveva la superficie rovinata. L'ho sostituita con il modello pulito "Euro-pallet" di Wittybacon (CC-BY, 15 000 triangoli), con il legno tinto verso il grigio-bruno. In più, sul telefono il GTAO (l'ombreggiatura negli angoli) è calcolato a metà risoluzione con pochi campioni e faceva una grana a puntini sugli oggetti. Nella prova ora c'è lo stesso filtro della mappa unica (`denoise`), che la liscia rispettando i bordi.
- **Griglia di scolo visibile solo da vicino.** Il materiale del pavimento aveva un `polygonOffset` che lo spingeva verso la camera: da lontano copriva gli oggetti bassi. Tolto. Tolti anche i pavimenti dello scan (`Floor_Room_1`, `Floor_Room_2`) che stavano sotto il pavimento-foto e potevano affiorare.
- **Cactus.** Nelle foto è un ciuffo di colonne sottili (8–10 cm) alte fino a 2,3 m. Il modello di AllQuad ha fusti grossi: ne uso due copie strette in pianta (40–50%), allungate e girate, con un verde più spento.
- **Scopa e paletta** da Sketchfab al posto di quelle fatte a mano: "Broom" di plzok (testa stretta al 60%, ridipinta in rosso nella texture) e "Dustpan" di KargaEntiti, grigio scuro. Tutte e due CC-BY, in `prova/texture/FONTI.md`.
- **Vetri che non riflettono sull'iPhone.** Con WebGPU i programmi delle schede grafiche si preparano in modo asincrono, quindi la prima fotografia dell'ambiente per i riflessi (la cube camera) veniva vuota. Ora la fotografia si ripete a 0,4, 1,2, 2,5 e 5 secondi dall'apertura. Durante la fotografia i vetri sono nascosti, così non riflettono se stessi.

### Giro 49: cactus dalla scansione del Cereus, scopa scelta da Francesco (18 dicembre 2026)

- **Licenza CC-BY-SA accettata** da Francesco per la scopa. Restano escluse NonCommercial e NoDerivs. Un modello CC-BY-SA modificato resta sotto la stessa licenza: va scritto in `prova/texture/FONTI.md`. `tools/scarica_sketchfab.py` ora la accetta.
- **Scopa**: "Broom" di 1-3D.com, il modello indicato da Francesco, con manico e testa ridipinti in rosso. Sostituisce quella di plzok.
- **Cactus**: dalla scansione indicata da Francesco, "Tree-like Cactus Cereus peruvianus" di matousekfoto (CC-BY).
  - Nelle sue foto la pianta vera ha un tronco chiaro e legnoso fino a metà altezza, poi 4–5 bracci verdi che salgono fino a circa 2,7 m, in un vaso grande.
  - La scansione è piccola (43 cm) ma ha la stessa forma. `tools/cactus_cereus.py` toglie il vaso e la allunga in verticale: tronco fino a 1,15 m, bracci fino a 2,3 m sopra la terra. In pianta è quasi in scala uniforme.
  - Un primo tentativo stringeva molto il tronco alla base e alterava forme e proporzioni (scartato su indicazione di Francesco). Ancora prima avevo provato due fusti singoli allungati con copie di un pezzo di fusto: si vedeva la ripetizione, scartato.
  - Il materiale della scansione era "senza luce" (unlit): lo script lo toglie, così il cactus prende sole e ombre.
  - Vaso più grande: raggio 31 cm, alto 52.

### Giro 50: luce più realistica, debug e pulizia prima delle prossime stanze (18 dicembre 2026)

**Luce** (Francesco: al sole quasi bruciato, in ombra troppo poco in ombra; più caldo, "tipo Unreal", il sole più scenografico).
- Ho provato sei direzioni del sole dalla stessa vista. Scelta −60°/52°: l'ombra taglia in diagonale il muro di fondo e il pavimento e la scala resta in ombra. Prima era −100°/65°.
- **Toni:**
  - esposizione 1 (era 1,25);
  - sole più caldo (`#ffd2a0`, 3,2);
  - luce diffusa del cielo più bassa e più fredda: emisfero 0,5 azzurro `#b4cbe8`, era 0,8; ambiente 0,25, era 0,35.
- Effetto: la pietra al sole non si brucia più, le ombre sono profonde e tendono al blu come all'aperto. Stessi valori nella prova (`stanza.luce` del patio) e nella mappa unica.
- Nella prova colore e intensità del sole e la mappa d'ambiente si possono provare dall'indirizzo: `?solec=0xffd2a0&soli=3.2&amb=.25`, oltre a `?sole=az,alt&esp=…&emi=…`.

**Cactus e contenitore.** Con il vaso grande si compenetravano. Il contenitore col coperchio bianco è spostato di 16 cm verso il muro est, il vaso di 4 cm dall'altra parte. Luce del cielo cotta di nuovo (pavimento e volume), come vuole la regola del giro 48.

**Debug.** La mappa unica dava circa 250 errori WebGL durante la ripresa dei riflessi.
- I muri trasparenti (`velato()`) hanno un `mrtNode` che scrive solo le normali: nella texture del riflesso, che ha un'uscita sola, non si disegnavano. Con WebGPU un errore del genere può far saltare tutta la ripresa: forse è il motivo per cui sull'iPhone i vetri non riflettevano.
- Durante la ripresa ora si nascondono anche gli oggetti con `mrtNode`, anche quando il materiale è un elenco. Tolto anche l'avviso su `map` non definita nei vetri. Console pulita nella prova e nella mappa unica, su desktop e telefono.

**Pulizia** (/simplify, quattro revisioni: riuso, codice morto, efficienza, livello delle correzioni). Fatto:
- **Tolto il codice inutilizzato:**
  - la vecchia scopa di plzok e le texture della ruggine (della V in corten), con la sua voce in `FONTI.md`;
  - `costa()` (cactus a coste fatto a mano);
  - i materiali `chiaro` e `gradino`;
  - `selKey` e `meshesOf()` nella mappa unica;
  - i commenti su oggetti che non ci sono più.
- **`tinta()` spostata negli attrezzi** (`M.tinta(modello, colore, {roughness, map, solo})`): un materiale ritinto condiviso da tutte le copie uguali, invece di un clone per ogni copia. Sostituisce i quattro modi diversi di ritingere che c'erano nel patio (sedute, vasca, scopa).
- **Muri fotografati:** le misure stanno solo in `FM`, e `fotoMuro` le riceve da lì.
- **Motore della prova:** `M` si costruisce con `...A`, come nella mappa unica, invece di un elenco di 40 nomi da tenere allineato a mano.
- **Ombre:** si ridisegnano una volta per fotogramma. Prima ogni modello che arrivava attraversava tutta la scena e ridisegnava la mappa delle ombre.

**Rimandato (proposto, da concordare):**
- **Motore comune:** post-produzione, renderer, luce d'ambiente, sole, spaccato e lettura dello scan sono quasi uguali in `prova/motore.js` e `nuova/motore.js`. Andrebbero spostati negli attrezzi prima delle prossime stanze, così ogni ritocco si fa una volta sola. È un cambiamento grosso al motore.
- **Riflessi senza ripetizioni:** preparare i programmi per la ripresa del cubo con `compileAsync` e riprendere una volta sola, invece delle cinque riprese nei primi 5 secondi. Si può verificare solo su un iPhone vero con WebGPU.
- **Telefono:**
  - texture dei modelli più piccole (versioni `-tel` a 512, come le foto);
  - erbacce semplificate (11 000 triangoli l'una);
  - conci del muretto uniti in poche geometrie;
  - nella mappa unica un materiale per gruppo invece che per pezzo.
- **Livello delle correzioni:**
  - una sola descrizione per muro, da cui derivano lati, parete e foto, invece di `lato(...)` a mano;
  - layer comuni (`NASCOSTO`, `SOLO_OMBRA`) negli attrezzi;
  - esportazione per la cottura della luce nel repository;
  - fondo dei secchi chiuso nel modello.

### Strumenti per gli screenshot della prova e della mappa nuova (18 dicembre 2026)
Gli script usati finora per i confronti stavano solo nella cartella temporanea della sessione. Ora sono in `tools/`, così una sessione nuova li trova pronti (decisione di Francesco: si riparte da una chat nuova per i prossimi passi).
- `tools/schermata_prova.js <pagina> <cartella> <nome> <vista|posa> [tel]`: una schermata della prova (es. `patio.html`).
- `tools/schermate_patio.js <cartella> <prefisso> [tel]`: più viste del patio in una sola apertura (pallet, cactus, scala, finestre, griglia, vasca, giallo, facciata…; `SOLO=a,b` per sceglierne alcune).
- `tools/schermata_nuova.js <query> <cartella> <nome> <vista|posa|-> [tel]`: una schermata della mappa nuova (es. `'?stanza=patio'`), con il tempo di caricamento.
- `tools/ispeziona_nuova.js`: oggetti visibili della mappa nuova raggruppati per tipo di materiale (per cercare l'origine di errori WebGL/WebGPU).
- Parti comuni in `tools/schermate_comune.js`. Serve un server locale (`python3 -m http.server 8123`, oppure `MAPPA_PORTA`). Nelle sessioni cloud three.js 0.187 si scarica con `npm pack three@0.187.0`, si scompatta e si indica la cartella `package` in `MAPPA_CDN187`.
- Gli script stampano anche gli avvisi della console. Nella prova compare un avviso `glTexSubImage3D ... Offset overflows texture dimensions` (probabilmente il volume della luce del cielo, una texture 3D): non si vede nella resa, da controllare.

**Prossimo passo:** il motore comune descritto sopra (giro 50, "Rimandato"), con screenshot prima e dopo, su desktop e telefono, della prova e della mappa nuova.

### Giro 51: motore comune negli attrezzi (18 dicembre 2026)
Il codice del motore che serve a ogni stanza realistica è ora in fondo a `prova/attrezzi.js`, e `nuova/motore.js` lo usa invece di averne una copia sua:
- `creaRenderer` (WebGPU con ripiego WebGL2, ritorno su WebGL2 se il dispositivo si perde, densità dei pixel, tono ACES, ombre);
- `cieloAzzurro` e `luceDiffusa` (riflessi d'ambiente a 64 px ed emisfero azzurro/caldo);
- `creaSole` (luce, ombre ferme, direzione da azimut e altezza, `?sole=`, `window.sole`): dove mettere la camera delle ombre lo decide il motore (`sole.cambia`);
- `postProduzione` (GTAO con filtro, bloom solo sul computer, grading caldo, vignettatura, FXAA);
- spaccato a piani: `preparaLati`, `lato`, `assegnaLati`, `spaccaLati`, `NASCOSTO`;
- `M.pezziScan` (muri e pavimenti dello scan), `attesaCaricamenti` (per `window.pronto`).

Nessun cambiamento visibile: schermate del telefono prima e dopo (patio, Laboratorio, vista "Dentro" del patio, una vista ravvicinata) uguali, a parte il rumore che c'è anche tra due riprese dello stesso codice (riflessi dei vetri ripresi in tempi diversi). Il Laboratorio, che non ha questo rumore, è identico pixel per pixel. Console pulita.
Indicazione data in chat durante questo giro: da qui in poi si lavora e si verifica **solo sulla mappa nuova e solo sul telefono**. `prova/motore.js` resta com'è (ha ancora la sua copia di queste parti); delle pagine della prova restano in uso gli attrezzi e le stanze (`prova/stanze/`).
Piccole aggiunte rese possibili: nella mappa nuova ora valgono anche `?tm=agx`, `?amb=`, `?solec=`, `?soli=`, `?sat=`, `?caldo=`, come nella prova.

### Giro 52: slider dell'ora del giorno, dall'alba alla notte (18 dicembre 2026)
Richiesta in chat: uno slider per controllare la luce del sole dall'alba alla notte. Nella mappa nuova c'è ora una barra **☀ ore ☾** sopra i pulsanti delle viste (dalle 6 alle 22, a passi di un quarto d'ora; `?ora=h` la sceglie dall'indirizzo). Indicazione data in chat: da ora si pubblica ogni volta che il cambiamento si può annullare.
- Il sole fa un arco semplice: sorge a est alle 7 (verso +x, come il muro est del Laboratorio), è a sud alle 13, tramonta a ovest alle 19, altezza massima 60°. **Alle 11 è esattamente la luce di sempre** (−60°/52°, giro 50); aprendo la pagina la luce non cambia finché non si tocca lo slider.
- Con la quota del sole cambiano insieme: colore e forza del sole, colore del cielo, luce diffusa (emisfero e riflessi d'ambiente), esposizione e il grading caldo della post-produzione (più caldo all'alba e al tramonto, spento di notte). Punti fissi: notte (−12°), crepuscolo (−4°), alba e tramonto (2°), mattino (15°), giorno (30° e oltre, i valori di sempre).
- Sotto l'orizzonte il sole si spegne e la stessa luce fa da **luna**: fredda, da sud-ovest, debole, con le ombre.
- Quando lo slider si ferma, i vetri che specchiano riprendono il riflesso con la luce nuova.
- Codice: `oraDelGiorno()` in `prova/attrezzi.js` (vale per tutta la mappa), collegato in `nuova/motore.js`; lo slider è in `nuova/index.html`.
- Da rivedere con Francesco sul telefono: quanto scura la notte, se lo slider copre troppo la vista (sta sopra i pulsanti 3D / Dall'alto / Dentro e sparisce quando è aperta una scheda).

### Giro 53: lastrine sopra la copertina del muretto della scala (18 dicembre 2026)
Screenshot di Francesco dal telefono: listelli chiari che uscivano dalla copertina del muretto della scala del patio.
- Erano i conci di tufo del fianco del muretto (lato patio), nei filari più alti. Ogni concio si taglia sotto la pendenza della scala; dove la pendenza scendeva sotto la base del filare, il concio veniva schiacciato sulla base del filare invece di sparire, e ne restava una lastrina sottile fino a 25 cm sopra la copertina.
- Ora in quel tratto il concio si accorcia anche in lunghezza, fino al punto in cui la pendenza incontra la base del filare. Controllo automatico: nessun vertice del patio sporge più sopra la copertina.
- Luce cotta non ricalcolata: le lastrine erano troppo piccole per contare (la regola del giro 48 vale per gli oggetti grandi).
- La mappa nuova espone `window.scena`, come la prova, per gli strumenti di diagnostica.

### Giro 54: il faretto sulla scala a pioli si accende la sera (18 dicembre 2026)
Foto di Francesco del patio di sera: il faretto appoggiato alla scala a pioli proietta luce calda verso l'alto, a circa 45°, verso l'angolo tra la facciata e il muro giallo; la scala resta in controluce e fa ombra sul muro.
- **Dalle 19 alle 6** (slider dell'ora, giro 52) il faretto si accende: `M.faretto({da, verso, angolo, penombra, intensita, dalle, alle})` negli attrezzi, usato in `prova/stanze/patio.js`. Luce calda `#ffc98a`, apertura ±54°, esce davanti al faro (−2; 1,03; 3,03 nella stanza).
- Ombre ferme come quelle del sole: si ridisegnano quando si accende e quando arriva un modello (la scala è un modello). Mappa delle ombre a 1024 px sul telefono: a 512 pioli e montanti si impastavano in un triangolo nero. Il faro (la scatola nera) non fa ombra alla sua luce.
- Spento ha intensità 0 ma resta nella scena, così accenderlo con lo slider non ricompila i materiali.
- Le stanze sanno l'ora con `M.allOra(fn)` (o `allOra` dagli attrezzi): servirà anche per le luci delle altre stanze.
- Provate tre direzioni: verso l'angolo a 45° con apertura stretta illuminava solo una macchia dietro la scala; troppo verso il muro giallo lasciava scura la facciata. Scelta: un po' più verso la facciata (direzione −0,42; 0,71; 0,57).
- **Rimandato (proposto): la luce che di sera arriva dalla zona forni** attraverso l'arco (le lampade a parete della foto). Conviene farla quando si rifà la zona forni: oggi nella mappa nuova la zona forni è ancora quella disegnata, e la luce va messa insieme alle sue lampade e alla volta vera.

### Giro 55: luce riflessa dal muro illuminato dal faretto (18 dicembre 2026)
Richiesta di Francesco: di sera il faretto deve schiarire un poco anche il resto del patio, almeno dove arriverebbe davvero la luce riflessa dal muro.
- `M.faretto({..., rimbalzo:{da, verso, colore, intensita}})`: con il faretto si accende una seconda luce sulla chiazza illuminata (sopra la scala a pioli, −2,05; 2,6; 3,3), rivolta verso il patio. È larghissima (quasi mezza sfera) e sfuma verso i bordi come una superficie opaca; ha ombre morbide (raggio 6), quindi arriva solo dove il muro "vede": il muro giallo vicino all'angolo e il pavimento davanti alla scala, non dietro il muretto della scala né dietro gli oggetti.
- Calda come il muro (`#f0b088`), intensità 2,5: schiarisce, non illumina.
- Prima prova scartata: una luce puntiforme davanti al muro faceva una chiazza rossa tonda sul muro stesso. La luce larga rivolta verso il patio non illumina il muro da cui parte.
- Costo: una mappa delle ombre in più (512 px sul telefono), disegnata solo quando il faretto si accende o arriva un modello.

### Giro 56: zona forni realistica, muri e volta dalle foto (18 dicembre 2026)
Sei foto di Francesco: i due muri lunghi, l'arco verso il patio, il portone, la volta da sotto e un dettaglio dei conci. Richiesta: "4 mura e soffitto zona forni".
- Nella mappa nuova la zona forni diventa una stanza realistica (`prova/stanze/forni.js`, in `REALISTICHE` di `nuova/motore.js`) **solo per muri e volta**: pavimento dello scan, forni, scaffali, zone e testi restano quelli disegnati. Il modulo lo dice con `tieni:['geo','oggetti']`; allo spaccato vanno solo le cose del modulo. Portone e porta bianca a doghe non sono più disegnati: sono nelle foto (`M.realistica` nella stanza disegnata).
- Texture fatte con `tools/forni_da_foto.py` (le foto restano fuori da GitHub, a Francesco):
  - **muri lunghi**: raddrizzati dai quattro angoli dell'intonaco a 7,0 × 3,0 m;
  - **testate** (arco e portone): profilo della volta in cima (`fotoMuro({..., cima})`, nuovo negli attrezzi); la lunetta della foto si stira colonna per colonna fino al bordo della volta, così l'intonaco della foto combacia con la pietra;
  - **volta**: foto della volta "srotolata" sulla superficie vera. La foto è un grandangolo molto deformato: la fotocamera è ricavata dai bordi delle due lunette (errore medio 13 px). La foto copre i due terzi centrali; le fasce sopra l'imposta vengono dalle foto dei muri lunghi (fotocamera ricavata dal muro, a circa 1,85 m di altezza e 3,4 m dal muro). Colori portati a quelli della volta, luce resa uniforme (la luce la fa il motore). Una giuntura leggera tra le foto si vede ancora da vicino.
- **Misure cambiate rispetto allo scan** (stime dalle foto, da controllare con il metro):
  - imposta della volta a **3,0 m** (non 3,3): l'intonaco dei muri lunghi è alto 3/7 della lunghezza;
  - chiave a circa **5,2 m** (non 4,7): la lunetta della foto dell'arco, misurata con l'arco del patio (2,40 × 3,58 m); lo scan dava i muri alti 4,65–4,77 m, ma con le volte RoomPlan sbaglia l'altezza;
  - volta **appena acuta** (due archi con i centri a ±10 cm dal mezzo): nella foto della volta la lunetta ha uno spigolo in chiave e la volta parte verticale dall'imposta;
  - arco verso il patio 2,40 × 3,58 m come visto dal patio (prima 2,2 × 3,5).
- La volta in pietra chiara, con la poca luce che entra, veniva bruna: il colore della foto è spinto del 40%.
- Prossimi passi possibili: le lampade a parete e la luce della sera verso il patio (rimandata al giro 54), il portone in rilievo (oggi è piatto nella foto), il pavimento dalle foto.

### Giro 57: pavimento come il patio e applique accese la sera nella zona forni (18 dicembre 2026)
- **Pavimento**: Francesco dice che è lo stesso del patio. Nella mappa la zona forni ha la texture a lastre del patio (`pavimento_lastre.webp`, una tessera = 2,4 m) su un piano appena sopra il pavimento dello scan.
- **Applique** (due foto della sera di Francesco): quattro lampade bianche a parete, due per muro lungo, a circa 2,65 m (posizioni misurate sulle foto: x −1,77 e 1,53 sul muro dei forni, 1,82 e −1,53 su quello dei pezzi). Dalle 19 alle 6 (slider dell'ora) si accendono: pannelli luminosi sopra e sotto, luce calda larga verso la volta e un cono più bianco in giù lungo il muro, più una luce tenue dal mezzo della stanza per quella che volta e muri rimandano.
- Sono luci senza ombre (otto mappe delle ombre in più sarebbero troppe per il telefono): `M.faretto({..., ombra:false, distanza})`. La distanza è limitata (3,5–4 m) perché senza ombre la luce passerebbe i muri: non arriva al patio né alla terrazza sopra la volta.
- Resta da fare la luce della sera che dalla zona forni passa nel patio attraverso l'arco (giro 54): con queste luci senza ombre non ci arriva.

### Giro 58: la zona forni di sera, chiara come nelle foto; luce nel patio dall'arco (18–19 dicembre 2026)
Screenshot di Francesco dal telefono alle 22 (stanza troppo buia) e sette foto della sera: muri quasi bianchi, volta dorata, luce uniforme; dall'arco esce luce sul pavimento del patio.
- Dalle 19 alle 6, oltre alle applique (giro 57):
  - le foto di muri e volta si illuminano un poco da sole (`emissive` con la foto stessa, intensità 0,6, `?lf=` per provare): fanno la parte della luce che muri e volta chiari si rimandano, che il motore non calcola;
  - due luci tenui nella stanza per forni, scaffali e pavimento (intensità 16, `?lr=`), con la distanza che non arriva al muro del patio;
  - **una luce con ombre che esce dall'arco verso il patio**: la chiazza chiara sul pavimento del patio, con la forma dell'arco (rimandata dal giro 54). È l'unica luce della zona forni con le ombre (una mappa delle ombre in più).
- Calibrata a occhio confrontando gli screenshot con le foto (muro dei forni, muro dei pezzi, arco visto dal patio). Da rivedere con Francesco sul telefono.

### Giro 59: il pavimento della zona forni di sera (19 dicembre 2026)
Screenshot di Francesco alle 22: muri e volta giusti, ma il pavimento della zona forni molto più scuro di quello del patio appena oltre l'arco.
- Le applique sono in alto e le due luci di riempimento arrivano al pavimento quasi alla fine della loro distanza: il pavimento restava al buio.
- Ora anche il pavimento, di sera, si illumina un poco da solo come muri e volta (emissive con la sua texture, intensità 0,45; `?lp=` per provare). Con 0,9 era troppo chiaro.

### Giro 60–61: un unico pavimento tra patio e zona forni (19 dicembre 2026)
- Francesco: al passaggio sotto l'arco si vedeva una linea fra le due stanze, e le lastre della zona forni erano girate di 90° e più piccole di quelle del patio. Deve sembrare un solo pavimento: stesse pietre, stessa misura, stesso verso; nel patio resta la muffa, la zona forni è un po' più pulita.
- Fatto: patio e zona forni usano la stessa texture a lastre con coordinate **del mondo** (`M.lastreMondo` in `prova/attrezzi.js`): filari lungo x del mondo, una tessera = 3,2 m (pietre di circa 40 × 30 cm). Così non c'è giunta sotto l'arco.
- Il pavimento della zona forni continua sotto l'arco fino al patio. Di sera la sua luce propria sfuma verso l'arco (parametro `lb`), e una fascia di raccordo trasparente copre il bordo.
- Nel patio la foto del pavimento intero (`pavimento_patio.webp`) non dà più le pietre. Resta solo come velatura di muffa e sporco: sfocata (mip 4), divisa per il suo colore medio al centro, tinge le lastre. Negli ultimi 60 cm verso l'arco la velatura si spegne.

### Giro 62: muffa negli angoli, niente fascia centrale ripetuta (19 dicembre 2026)
- Francesco: la fascia di muffa centrale, ripetuta, sembrava finta. La muffa va soprattutto negli angoli del patio, con qualche macchia sparsa.
- Causa: la tessera a lastre aveva una colonna scura e verde sul bordo, e la giunta cadeva proprio sull'asse del patio e dei forni. Anche la velatura presa dalla foto del pavimento intero aveva una striscia verde.
- Fatto:
  - `pavimento_lastre.webp` (con la versione `-tel`) è stata ripulita: tolte le variazioni larghe di luce e colore (flat-field con sfocatura che si ripete ai bordi), più una correzione locale sulla macchia verde del bordo.
  - La giunta della tessera è stata spostata fuori dall'asse (`LASTRE_MONDO.o`).
  - Nel patio la muffa è disegnata con `M.muschio`: forte negli angoli, più leggera lungo i muri, poche macchie sparse dal rumore, nulla davanti all'arco. La foto `pavimento_patio.webp` non si usa più per il pavimento.

### Giro 63: faro della scala senza angolo scuro; pavimento dei forni senza chiazze (19 dicembre 2026)
- Francesco: di sera, sopra la scala a pioli, restava un angolo scuro con il bordo netto. Non era l'apertura del faro: erano le ombre dei montanti e dei pioli, perché il faro sta pochi centimetri davanti alla scala e le proiettava enormi sul muro.
  - Il faro principale ora non fa ombre (`ombra:false`; con `?fo=1` si riaccendono per confronto).
  - Ha più apertura: angolo 1,2 e penombra 0,85.
  - La luce riflessa dal muro tiene le sue ombre morbide.
- Francesco: muovendo la vista, il pavimento della zona forni si riempiva di chiazze scure. Sotto il pavimento nuovo c'era ancora quello della geometria disegnata, a pochi millimetri, e da lontano i due si alternavano.
  - Nel motore (`realistica`), se il modulo crea un oggetto `pavimento_…`, il pavimento della geometria disegnata viene tolto.
  - La fascia di raccordo sotto l'arco è stata alzata a 1,2 cm.

### Giro 64: torna la muffa lungo i muri del patio (19 dicembre 2026)
- Francesco: la muffa del patio era quasi sparita, soprattutto quella lungo il perimetro.
- Fatto:
  - La fascia lungo i muri è più larga (sfuma da 10 cm a 1,1 m) e più forte (parametro `mm`, di serie 0,9). Gli angoli restano i più scuri.
  - Non si usa più `M.muschio`, che mette un colore pieno e sembrava vernice: la muffa ora moltiplica la pietra verso un verde scuro (0,5; 0,56; 0,4). La trama delle lastre resta visibile.
  - Rumore a due scale per i bordi irregolari, sempre nulla davanti all'arco.

### Giro 65: la scala a pioli di sbieco nell'angolo, con un po' d'ombra (19 dicembre 2026)
- Francesco: senza ombra la scala non sembrava vera. Vuole un poco d'ombra sul muro, ma che non copra tutto. E la scala va messa come nella foto: nell'angolo, un montante appoggiato a un muro e uno all'altro, a circa 45°.
- Fatto:
  - Scala, faro, cavo, edera e luce riflessa sono descritti come prima e portati nell'angolo da `sc()` (rotazione di −45°). La cima sta sulla diagonale fra i due punti d'appoggio: (−2,31; 2,95) sul muro giallo e (−1,90; 3,36) sulla facciata.
  - Il faro punta in alto a 45° dentro l'angolo.
  - L'ombra della scala è tornata, ma leggera: intensità 0,45 (`?fi=`) e sfocata (raggio 4). `?fo=0` la toglie.
- Francesco: il faretto non dovrebbe proiettare l'ombra della scala sul muro? A 0,45 l'ombra quasi non si vedeva. Portata a 0,75: i montanti proiettano due cunei d'ombra sui muri, ai lati della luce, senza spegnere l'angolo. A 1 i cunei diventano neri.

### Giro 66: luci dei forni dalle 18; la facciata dalla foto (19 dicembre 2026)
- Francesco: le luci della zona forni si accendono un'ora prima. Applique, luce propria di muri, volta e pavimento, luci di riempimento e luce che esce nel patio: ora dalle 18 alle 6. Il faro della scala nel patio resta dalle 19.
- Francesco ha mandato una foto frontale della facciata sulla piazzetta e ha chiesto di iniziare a lavorarci.
  - Nella mappa nuova la facciata è la sua foto, ritagliata e portata alle misure da `tools/facciata_da_foto.py` (esce `prova/texture/esterno_facciata.webp`; la foto originale resta fuori dal repository).
  - È un piano appena davanti al muro, dallo spigolo sul vicolo alla lesena, alto fino alla copertina. Non prende le ombre, perché a 1 cm dal muro prendeva quella del muro stesso.
  - Portone, cornice, finestra con inferriata, sirena, citofono, marcapiano e copertina della facciata sono già nella foto, quindi non si disegnano più (`stanze/esterno.js`, solo nella mappa nuova; dal giro 67 la facciata è un modulo realistico). Il vaso con la palma non è nella foto ed è stato tolto. La mappa vecchia resta com'era.
  - **Misure da controllare.** In orizzontale la foto torna con la mappa: il portone a x = −3,25 contro −3,22, la finestra a circa −8,7. In verticale, a scala uguale nei due sensi, la facciata sarebbe alta 7,3 m e il vano del portone 3,45 m. La mappa invece usa 8,27 m alla copertina (stima dalle foto dal drone), quindi la foto è stirata in altezza del 13%. Serve una misura vera: l'altezza del vano del portone, o quella della facciata.

### Giro 67: facciata realistica con portone e finestra veri (19 dicembre 2026)
- Francesco: la finestra della facciata è come quelle interne, con la cornice di legno, il vetro che riflette e leggermente incassata; in più ha l'inferriata esterna di barre antracite patinate, opache. Ha mandato anche una foto ravvicinata del portone.
- La facciata è passata da `stanze/esterno.js` a un modulo realistico, `prova/stanze/esterno.js` (in `REALISTICHE`, con `tieni` tutto: il resto dell'esterno resta disegnato). Il modulo ha gli attrezzi delle stanze realistiche (vetri che specchiano) e il motore gli passa `M.esterno`, così sfuma con lo zoom come il resto.
  - **Foto della facciata** con due fori. Nel muro disegnato i vani sono alle misure della foto: portone x = −3,25, largo 2,34, alto 3,89 ad arco; finestra x = −8,665, 0,93 × 1,55 da 2,16 m.
  - **Portone:** le ante sono la foto ravvicinata (`esterno_portone.webp`, il vano dentro la cornice, sempre da `tools/facciata_da_foto.py`), 12 cm dentro il muro. Spalle e intradosso sono in pietra chiara. La porticina aperta e la finestrella quadrata vengono dalla foto.
  - **Finestra:** spalle intonacate, vetro che specchia la piazzetta 13 cm dentro, telaio in legno con due ante e traverso, davanzale in pietra. Davanti, a 4 cm dal filo, l'inferriata: sei barre tonde e due piatti orizzontali, antracite opaco.
- Anche la foto del portone dà un vano alto 3,56 m a scala vera (l'altra foto 3,45 m): un altro indizio che gli 8,27 m stimati per la facciata sono troppi.

### Giro 68: porticina e finestrella del portone aperte (19 dicembre 2026)
- Francesco (con la foto del portone visto da dentro): la porticina e la finestrella, come nel modello di prima, devono essere aperte e lasciar vedere dentro e fuori.
- Le aperture sono state prese dalla foto esterna e controllate su quella interna (combaciano entro pochi centimetri):
  - porticina x da −3,28 a −3,84, alta 2 m;
  - finestrella x da −3,93 a −4,32, da 2,65 a 3,0 m.
- Fatto:
  - Da fuori (`prova/stanze/esterno.js`): le ante hanno i due fori, con lo spessore del portone in legno scuro fino al muro dei forni.
  - Da dentro (`prova/stanze/forni.js`): gli stessi fori nella testata e nella sua foto (`PORTICINA`, `FINESTRELLA`, in z della stanza). L'anta della porticina e lo sportellino sono aperti verso dentro, girati sul lato verso la chiesa.

### Giro 69: riquadri sull'anta e sullo sportellino aperti (19 dicembre 2026)
- Francesco: i riquadri anche sull'anta e sullo sportellino aperti.
- Le due facce di ciascuno mostrano la foto della testata nel punto del suo vano, ritagliata con le coordinate nel materiale (`ritaglio` in `prova/stanze/forni.js`). Copiare la texture prima che la foto fosse caricata mandava in errore la pagina.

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

