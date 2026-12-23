# Giro di revisione generale: da dove si parte

Scritta alla fine del giro 119 (22 dicembre 2026). Serve a chi apre una sessione nuova per rivedere e migliorare tutta la mappa realistica. Le decisioni e i perché restano in `PERCORSO.md`, le misure nelle schede di `stanze/`.

## Com'è adesso
- Online, giri 111–123: Laboratorio e Deposito realistici, facciate, terrazze, giardino, chiesa e Istituti, piazzale con la struttura in corten, dintorni, luci di notte, prima revisione generale (giro 120).
- Peso della mappa intera sul telefono simulato: 856 pezzi, 728 000 triangoli, 23,7 MB di geometrie, 109 programmi, 14 texture al massimo per programma. Luci con ombre: 8 su 8, posti finiti.
- L'iPhone di Francesco apre la mappa (schermate del 22 dicembre). Velocità, fluidità e memoria su un telefono vero non sono mai state misurate.

## Da guardare: visto ma non sistemato
1. **Prato dentro l'edificio:** fatto al giro 120.
2. **Striscia scura tra Laboratorio e Deposito.** Al giro 120 non si è vista: riguardare se Francesco la segnala.
3. **Notte:** patio e vicolo quasi al buio vanno bene così (Francesco, giro 121).
4. **Da molto in alto.** Tetti smorzati al giro 123. Restano la ripetizione sul prato e le chiazze chiare dietro la chiesa e sugli Istituti: controllare se si leggono come difetti.
5. **Volume di luce del Deposito.** Il giorno è quello del giro 113, la sera del 118 (vedi la scheda): rifarlo tutto scurisce un po' il giorno.
6. **Velocità.** Avvio alleggerito al giro 121, da fuori metà del disegno al 123. Restano 109 programmi da compilare e, nelle viste con i tetti sfumati, 500-800 chiamate di disegno: si può ancora togliere ciò che sta nelle stanze lontane da quella guardata.
7. **Documenti.** `PERCORSO.md` è lungo: i giri vecchi si possono spostare nell'archivio.

## Da chiedere a Francesco (non inventare)
- Misure e nomi della zona forni segnati "da confermare" nella sua scheda; nomi delle zone e dei ripiani del Deposito; faretti del Laboratorio accesi di sera.
- Da fare più avanti (Francesco, giro 121): lo Studio dietro la P4, la porta in cima alla scala del patio, la porta bianca a doghe.
- Posizione di alberi, casa bianca e strade nei dintorni: prese a occhio dal drone.
- File grafico dello striscione e QR vero: quelli sul pannello sono ridisegnati a occhio.
- Le sue foto e i suoi video non sono nel progetto (contengono persone) e una sessione nuova non li ha: se servono, chiederli.

## Come verificare
Server e three.js:
```bash
setsid nohup python3 -m http.server 8123 >/dev/null 2>&1 </dev/null &
npm pack three@0.187.0 && tar xzf three-0.187.0.tgz   # fuori dal progetto; poi export MAPPA_CDN187=<cartella>/package
```
Attrezzi in `tools/verifica/` (l'uso è nella prima riga di ognuno; immagini in `shots/`, fuori da Git):

| Attrezzo | Controlla |
|---|---|
| `viste.js` | schermate piccole e veloci, solo con le stanze che servono, a qualunque ora |
| `peso.js` | pezzi, triangoli, programmi, texture per programma |
| `passaggio.js` | dal Laboratorio al Deposito con lo zoom |
| `tocchi.js` | tocco, evidenziazione e schede |
| `coperti.js` | ciò che è coperto dai muri non si disegna, e l'immagine non cambia |
| `facciate.js` | la facciata alta resta un pezzo solo |
| `gatta.js` | la gatta non cade |
| `vecchia.js` | la mappa vecchia non è cambiata (prima, dopo, `cmp`): da lanciare da solo, sotto carico la pagina non finisce in tempo |
| `foglio.py` | più schermate in un foglio |

Senza scheda grafica una mappa intera impiega 60–90 secondi: due browser insieme al massimo, e solo le stanze necessarie. Le fessure e gli sfarfallii si cercano di notte e di taglio: è così che Francesco ha trovato quelli del giro 118.
