# Mappa Ex Convento

Mappa 3D illustrata e navigabile degli ambienti dell'Ex Convento (Ex Frantoio, Grottaglie), pensata per i soci e da integrare nel gestionale.

Oggi contiene il **Laboratorio**: forme e misure dallo scan LiDAR (Polycam, modalità Planimetria), oggetti e materiali disegnati a partire da foto e video. Toccando una zona la vista ci zooma sopra e si apre una scheda con cosa c'è e cosa si fa lì. In arrivo: la stanza dei forni.

## Da dove partire

| Se vuoi… | Leggi |
|---|---|
| cambiare testi, porte, contenuto degli scaffali | `COME_MODIFICARE.md` |
| capire perché è fatto così | `docs/PERCORSO.md` |
| conoscere i dettagli del Laboratorio | `docs/stanze/laboratorio.md` |
| aggiungere una stanza | `docs/NUOVA-STANZA.md` |
| lavorarci con Claude Code | `CLAUDE.md` |

## File

| Percorso | Cosa contiene |
|---|---|
| `index.html` | Pagina e **motore** della mappa: rendering, stile, interazione, schede, selettore degli ambienti |
| `stanze/laboratorio.js` | **Descrizione del Laboratorio**: porte, etichette delle zone, viste, volta, oggetti disegnati |
| `contenuti/laboratorio.json` | **Tutti i testi** del Laboratorio (modificabili senza toccare il codice) |
| `lab.json` | Geometria del Laboratorio estratta dallo scan |
| `forni.json`, `patio.json` | Geometria della zona forni e del patio (in preparazione: non ancora nella mappa) |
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
Si apre il Laboratorio; le altre stanze si scelgono dal selettore in alto o con `?stanza=<id>` nell'indirizzo (utile anche nell'`<iframe>` del gestionale).

## Pubblicazione

GitHub Pages (Settings → Pages → branch `main`, cartella root). La pagina si può incorporare nel gestionale con un `<iframe>`.
