# Istruzioni per Claude Code

Progetto: mappa 3D dell'Ex Convento per i soci (Mena Fueco Studio / Associazione Ex Frantoio). Referente: Francesco.

## Prima di tutto
- Leggi `docs/PERCORSO.md` (perché è fatto così, cosa è stato scartato) e la scheda della stanza su cui lavori in `docs/stanze/`.
- Non rimettere in discussione le decisioni già prese: niente foto 360° né foto proiettate sul modello, etichette solo con lo zoom, scheda sovrapposta alla mappa che si chiude trascinando, evidenziazione solo su singoli elementi, stanze unite in un'unica mappa.
- **Stile: dal 14 dicembre 2026 la mappa passa al realistico** (decisione di Francesco, `docs/PERCORSO.md` §16). Lo stile illustrato a contorni su carta resta finché ogni stanza non viene rifatta. Il metodo da seguire è in `docs/METODO-SCAN.md`, con la skill `scan-to-threejs` in `.claude/skills/`. Il passaggio si fa una stanza alla volta e si concorda con Francesco: prima una stanza di prova, poi le altre.

## Regole
- Lingua: **italiano**, sia per l'interfaccia sia per i documenti.
- **Testi nei file `contenuti/*.json`, geometria e oggetti nel codice.** Ogni testo nuovo visibile agli utenti va nel file contenuti, non nel codice. Mantieni la struttura esistente (stanza, porte, zone, scaffali, elementi) perché i soci la modificano a mano seguendo `COME_MODIFICARE.md`.
- Se cambi la struttura di un file contenuti, aggiorna `COME_MODIFICARE.md` e `tools/controlla_contenuti.py`.
- Stack: `index.html` (motore) più uno script per stanza in `stanze/<id>.js`, three.js **0.147.0** da jsDelivr (UMD, `examples/js`), nessuna build. Introdurre moduli ES o build solo come passo esplicito concordato.
- **Motore e stanze separati.** In `index.html` va solo ciò che vale per tutte le stanze (rendering, materiali, interazione, schede). Ciò che riguarda una stanza (porte, etichette, viste, volta, oggetti) va in `stanze/<id>.js`, che chiama `registraStanza({...})` e riceve gli attrezzi del motore nell'oggetto `M`.
- Attenzione: `C()` e `B()` sono le funzioni che creano cilindri e box (nel motore, e in `M` per le stanze). Non usare questi nomi per altro (i contenuti stanno in `CT`).
- Oggetti a muro: qualche centimetro dentro la sala, perché i muri dello scan hanno spessore.
- Le immagini di riferimento trovate online servono solo per capire le forme: non incollarle nel progetto. Le texture CC0 di ambientCG e Poly Haven si possono usare (vedi `docs/METODO-SCAN.md` §6).
- Gli scan dell'app (`data/captures-in/`) contengono foto di persone: non vanno mai su GitHub (sono in `.gitignore`).

## Verifica dopo ogni modifica
```bash
python3 -m http.server 8123 &
python3 tools/controlla_contenuti.py
python3 tools/screenshot.py 8 9 12 13
```
Guarda gli screenshot in `shots/` (desktop **e telefono**: Francesco usa soprattutto il telefono). Un errore JavaScript svuota la pagina: lo script stampa gli errori.
Per un'altra stanza: `MAPPA_URL='http://localhost:8123/index.html?stanza=<id>'`. Nelle sessioni cloud jsDelivr può essere bloccato: scarica `three@0.147.0` con `npm pack`, scompattalo e indica la cartella `package` in `MAPPA_CDN_LOCALE` (e `MAPPA_CHROMIUM=/opt/pw-browsers/chromium`); vedi l'intestazione di `tools/screenshot.py`. Nell'ambiente cloud "mappa-ex-convento" tutto questo è già pronto (three.js in `/opt/three/package`, variabili già impostate).

## Documentazione
- Nuova stanza o stanza da rifare realistica: segui `docs/METODO-SCAN.md` (scan con l'app 3D Model Anything, confronto foto-modello) e `docs/NUOVA-STANZA.md`. Il motore è già separato dalle stanze. **Tutte le stanze sono unite in un'unica mappa** (4–5 interattive, 2–4 solo da vedere), vedi `docs/PERCORSO.md` §12–14: oggi Laboratorio, patio e zona forni; ogni stanza ha `posizione` rispetto al Laboratorio e tutti i pavimenti sono alla stessa quota.
- Quando prendi una decisione nuova, aggiungila a `docs/PERCORSO.md` (con il perché) e aggiorna la scheda della stanza.
