# Percorso – archivio (giri dal patio al 129)

Giri vecchi spostati da `docs/PERCORSO.md` (giro 86) per alleggerire l'avvio delle sessioni. Le decisioni ancora valide sono riassunte in PERCORSO.md e nelle schede delle stanze: qui si cerca solo il dettaglio di come ci si è arrivati.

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
