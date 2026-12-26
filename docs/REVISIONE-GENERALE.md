# Revisione generale: l'edificio come una struttura sola

Riscritta dopo il giro 168 (26 dicembre 2026) per chi apre una sessione nuova. Prima versione al giro 119, prima revisione al giro 120. Le decisioni e i perché sono in `PERCORSO.md` (i giri vecchi in `PERCORSO-archivio.md`, da cercare con grep), le misure nelle schede di `stanze/`.

## Che cosa ha chiesto Francesco
«Una revisione generale, trattando adesso il modello in maniera olistica, come una unica struttura.» Finora ogni sala è stata rifatta per conto suo, da vicino e con le sue foto. Adesso conta ciò che sta **tra** le sale e ciò che le tiene insieme: chi gira la mappa deve sentire un edificio vero, non sette modelli accostati.

## Com'è adesso
- **Sette ambienti, tutti realistici:** esterno (facciata, piazzetta, vicolo, tetti, dintorni), zona forni, patio, Laboratorio, Deposito, Studio, giardino. Si passa dall'uno all'altro con lo zoom, con le porte e con la barra delle stanze.
- **Interfaccia nuova** (giro 168): ricerca, barra delle stanze, scheda in basso.
- **Peso** (giro 167): 1 592 000 triangoli, 107 programmi, al massimo 10 texture per programma (i telefoni ne reggono 16), 4 luci con ombre. Il resto della luce è calcolato prima.
- **Sull'iPhone di Francesco** ultima misura nota: 79 s per completare, prima del giro 164 che ha tolto le attese inutili. Dopo i giri 164–168 non è stato misurato.
- **Approvati da Francesco, da non cambiare:** pavimenti di Studio, Laboratorio e Deposito con ombre e riflessi; disposizione di Studio e Laboratorio; bancone del bar; barra delle stanze.

## Che cosa guardare, come edificio unico
Sono domande, non difetti accertati: prima si guarda, poi si corregge.
1. **Muri e quote.** Lo stesso muro visto dalle due parti: spessore, altezza, spigoli. Volte dentro e tetti fuori: ci stanno? Pavimenti e soglie delle porte P1–P7. Le posizioni delle sale sono in `posizione` (`stanze/<id>.js`), i fili dei muri esterni in `M.comune` (`prova/stanze/esterno.js`).
2. **Finestre e porte dentro e fuori.** Stessa posizione, misura e infisso da entrambi i lati; che cosa si vede attraverso. Al giro 167 l'infisso esterno del Deposito stava davanti a quello interno e tappava la luce.
3. **Passaggi.** Percorrere tutto il giro: piazzetta, forni, patio, Laboratorio, Studio, Deposito, scala, giardino, portale, vicolo, piazzetta. Muri che spariscono e tornano (`confini`, `aFianco`, `segue`), salti di luce o di colore sulle soglie, oggetti tagliati.
4. **Materiali.** Intonaco, tufo, pietra, legno vecchio, ferro, corten, terracotta: lo stesso materiale vero deve avere la stessa grana, scala e tinta ovunque. Contare quante versioni ce ne sono e unire quelle uguali: toglie anche programmi.
5. **Luce.** Stessa ora in tutte le sale: chiarezza, temperatura, ombre nella stessa direzione, sera. La luce calcolata del Laboratorio, dello Studio e dei forni è precedente al giardino: verificare che le loro finestre non siano tappate come quella del Deposito (`luce_sala.py` ora avvisa).
6. **Livello di dettaglio.** Una sala molto più ricca di quella accanto si nota: scegliere dove aggiungere e dove alleggerire.
7. **Struttura del codice.** Quote e misure scritte in più file (il terreno del giardino è in un posto solo dal giro 170; restano la parete obliqua, `.3295` e `.3286`, e la volta del Laboratorio, `2.77`) sono errori futuri. Portarle in un posto solo, senza cambiare ciò che si vede.
8. **Documenti.** Schede delle stanze rimaste indietro rispetto ai giri recenti.

### Visti e non sistemati
Il giro 170 ha sistemato i punti di contatto tra le sale (elenco in `PERCORSO.md`). Restano:
- Oltre il portale del giardino la strada finisce nel prato; nella realtà prosegue verso nord-est.
- Dall'alto, tra Laboratorio e Deposito, la sezione del muro si legge come una fascia bruna scura (schermata di Francesco, 25 dicembre): capire se è un difetto.
- Con l'interfaccia nuova il telefono disegna circa un terzo di punti in più: da provare se resta fluida.

## Da chiedere a Francesco (non inventare)
- Come va l'ultima versione sul suo iPhone: fluidità, tempi (scheda di una stanza, «Misure e dettagli»), posti veri nei forni.
- Nome del portale (P7), dove portano le porte in cima alle scale del giardino, la P6 dello Studio, la porta in cima alla scala del patio e quella bianca a doghe.
- Misure e nomi segnati «da confermare» nelle schede.
- **Foto, video e scan non sono nel progetto** (contengono persone) e una sessione nuova non li ha. Se servono, chiedergli di riallegarli dicendo quali; mai metterli su GitHub.

## Come verificare
Server e three.js:
```bash
setsid nohup python3 -m http.server 8123 >/dev/null 2>&1 </dev/null &
npm pack three@0.187.0 && tar xzf three-0.187.0.tgz   # fuori dal progetto; poi:
export NODE_PATH=$(npm root -g) MAPPA_CDN187=<cartella>/package
```
Attrezzi in `tools/verifica/` (l'uso è nella prima riga di ognuno; immagini in `shots/`, fuori da Git):

| Attrezzo | Controlla |
|---|---|
| `aperta.js` | tiene aperta la mappa: 3 secondi a schermata, con `"ricarica":true` dopo una modifica |
| `volo.js` | il volo da drone: urti lungo la rotta, fotogrammi di controllo, stanze che si accendono a vista (`CONFRONTA=1`) |
| `viste.js` | schermate piccole e veloci, solo con le stanze che servono, a qualunque ora |
| `peso.js` | pezzi, triangoli, programmi, texture per programma |
| `passaggio.js` | dal Laboratorio al Deposito con lo zoom |
| `tocchi.js` | tocco, evidenziazione e schede |
| `coperti.js` | ciò che è coperto dai muri non si disegna, e l'immagine non cambia |
| `facciate.js` | la facciata alta resta un pezzo solo |
| `gatta.js` | la gatta non cade |
| `gatta_oggetti.js` | zampata e zampa che torna a posto, oggetti riconosciuti in ogni stanza, cadute e cocci, strada fino al giardino (giri 178 e 181) |
| `gatta_scoperte.js` | i posti da scoprire si raggiungono saltando, gomitolo, aloe, scheda dei danni, conto salvato (giro 186) |
| `vecchia.js` | la mappa vecchia non è cambiata (prima, dopo, `cmp`): da lanciare da solo, sotto carico la pagina non finisce in tempo |
| `iphone.js` | imita la scheda grafica dell'iPhone e conta i punti neri: devono essere 0 (giro 164) |
| `tempi.js` | tempi di apertura su un telefono lento simulato, per confrontare due versioni. Da lanciare da solo |
| `interfaccia.js` | schermate di ricerca, scheda, barra e pulsanti, chiaro e scuro, telefono e computer |
| `gesti.js` | la scheda si tira su e giù e si chiude toccando la mappa |
| `foglio.py` | più schermate in un foglio |

`viste.js` accetta camere libere (`'[[camera],[mira],apertura]'`) e `DIM=1000x750`: è il modo per guardare da vicino un punto preciso.
Con solo alcune stanze caricate mettere sempre anche `esterno`: senza, certi oggetti risultano coperti e non si disegnano.

Senza scheda grafica una mappa intera impiega 60–90 secondi: due browser insieme al massimo, e solo le stanze necessarie. Le fessure e gli sfarfallii si cercano di notte e di taglio: è così che Francesco ha trovato quelli del giro 118.

## Come lavorare con Francesco
- Segue dal telefono: risposte in italiano, corte, parole semplici, prima il risultato. Mai nomi di file o di funzioni.
- Vuole vedere: un'immagine prima/dopo vale più della spiegazione. Pubblicare da soli ciò che si può annullare.
- Se dà una foto, guardarla ingrandita prima di modellare e ricalcare la forma vera. «Precisamente come nella foto» è la sua misura.
- Dire con onestà che cosa non è stato provato sul suo iPhone.
