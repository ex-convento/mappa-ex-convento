# Mappa Ex Convento

Mappa 3D illustrata e navigabile degli ambienti dell'Ex Convento (Ex Frantoio, Grottaglie), pensata per i soci e da integrare nel gestionale.

Contiene **Laboratorio, Deposito, patio, zona forni ed esterno**, in un'unica mappa: forme e misure dagli scan LiDAR, oggetti e materiali da foto e video.

- **Mappa nuova** (`nuova/`), realistica: è quella su cui si lavora e quella che si apre dall'indirizzo principale. Nelle schede dei forni mostra i posti liberi del gestionale (`nuova/gestionale.js`). Patio, zona forni ed esterno sono rifatti dalle foto; il Laboratorio ha materiali e luce realistici sulle forme della mappa disegnata.
- **Mappa vecchia** (`index.html?vecchia`), illustrata: resta com'è. Senza `?vecchia` (o `?embed`) l'indirizzo principale porta alla nuova.
- **Arreda la sala Lab** (`arreda/`): pagina a sé per provare l'arredo del Laboratorio e mandare proposte. Non è collegata da nessuna parte: si apre solo con il link.
- **Gioco di Totore** (`gatta/`): si è la gattina del convento e si esplorano le stanze della mappa nuova.

## Da dove partire

| Se vuoi… | Leggi |
|---|---|
| cambiare testi, porte, contenuto degli scaffali | `COME_MODIFICARE.md` |
| capire perché è fatto così | `docs/PERCORSO.md` |
| conoscere i dettagli del Laboratorio | `docs/stanze/laboratorio.md` |
| conoscere i dettagli del Deposito | `docs/stanze/deposito.md` |
| aggiungere una stanza | `docs/NUOVA-STANZA.md` |
| lavorarci con Claude Code | `CLAUDE.md` |

## File

| Percorso | Cosa contiene |
|---|---|
| `nuova/index.html`, `nuova/motore.js` | Pagina e motore della **mappa nuova** (three.js WebGPU); attrezzi e stanze realistiche in `prova/attrezzi.js` e `prova/stanze/` |
| `gatta/` | Gioco di Totore (scheda: `docs/stanze/gatta.md`) |
| `index.html` | Pagina e **motore** della mappa vecchia: rendering, stile, interazione, schede, selettore degli ambienti |
| `stanze/laboratorio.js` | **Descrizione del Laboratorio**: porte, etichette delle zone, viste, volta, oggetti disegnati |
| `stanze/patio.js`, `stanze/zona-forni.js` | Descrizione del patio e della zona forni (posizione nella mappa unica, muri, oggetti) |
| `stanze/esterno.js` | Esterno del convento disegnato a mano (senza scan): facciata col portone, terrazza e piano alto, vicolo, piazzetta |
| `contenuti/<stanza>.json` | **Tutti i testi** di ogni stanza (modificabili senza toccare il codice) |
| `lab.json` | Geometria del Laboratorio estratta dallo scan |
| `forni.json`, `patio.json` | Geometria della zona forni e del patio (dagli scan) |
| `docs/insieme/` | Schizzo di Francesco e pianta d'insieme ricostruita dagli scan |
| `paper.jpg` | Grana carta sovrapposta alla mappa |
| `raw/` | Scan originali Polycam (`.glb`) |
| `tools/export_scan.py` | Converte uno scan Planimetria `.glb` nel JSON usato dalla pagina |
| `tools/controlla_contenuti.py` | Controlla che i file in `contenuti/` siano scritti correttamente |
| `tools/screenshot.py` | Verifica visiva headless (desktop e telefono) |

## Avvio in locale

```bash
python3 -m http.server 8123
# poi apri http://localhost:8123
```

Nessun passaggio di build: `index.html` con three.js 0.147 da CDN, più un file JavaScript per stanza in `stanze/`.
Laboratorio, patio e zona forni sono un'unica mappa: il selettore in alto porta la vista sulla stanza scelta; `?stanza=<id>` nell'indirizzo apre la mappa già inquadrata su quella stanza (utile anche nell'`<iframe>` del gestionale).

## Pubblicazione

GitHub Pages (Settings → Pages → branch `main`, cartella root): https://ex-convento.github.io/mappa-ex-convento/

## Incorporare la mappa in un altro sito

Con `?embed=1` la pagina mostra solo la mappa, a tutta cornice (senza titolo né colonna laterale): le stanze si scelgono con i pulsanti sopra la mappa, le schede si aprono sopra la mappa e il pulsante ⤢ apre la mappa completa in una nuova scheda. La mappa non blocca lo scorrimento della pagina che la contiene: al telefono un dito in verticale scorre la pagina, di lato ruota la vista, due dita fanno zoom e spostamento; al computer la rotella scorre la pagina e Ctrl (⌘ su Mac) + rotella fa lo zoom.

Da incollare in un blocco HTML del sito (WordPress, Wix, Squarespace…):

```html
<iframe src="https://ex-convento.github.io/mappa-ex-convento/nuova/?embed=1"
        title="Mappa 3D dell'Ex Convento"
        style="width:100%;height:600px;border:0;border-radius:8px"
        loading="lazy" allow="fullscreen"></iframe>
```

È una versione alleggerita (giro 199): costruisce subito solo l'esterno e le stanze quando servono; `&piena=1` per quella intera. C'è anche la ricerca: `&cerca=tornio` la apre già sul risultato. La luce segue l'ora vera di Grottaglie.

**Mappa leggera (giro 201):** incorporata, su computer, la mappa usa le stanze già pronte di `cotta/`: le stesse forme, con luce, ombre e materiali dipinti sopra (`nuova/cotta.js`). Si gira, si entra, si cerca e si clicca come sempre, ma un computer vecchio deve solo disegnarle. `?leggera=0` torna al 3D completo, `?leggera=1` la usa anche a pagina intera. Quando cambia l'aspetto di una stanza va rifatta: `tools/cottura/cuoci.js`, poi `tools/cottura/impacca.py`.

Per aprirla già su una stanza: `?embed=1&stanza=patio` (oppure `zona-forni`). La stessa cornice va bene anche per il gestionale.
