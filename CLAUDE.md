# Istruzioni per Claude Code

Progetto: mappa 3D illustrata dell'Ex Convento per i soci (Mena Fueco Studio / Associazione Ex Frantoio). Referente: Francesco.

## Prima di tutto
- Leggi `docs/PERCORSO.md` (perché è fatto così, cosa è stato scartato) e la scheda della stanza su cui lavori in `docs/stanze/`.
- Non rimettere in discussione le decisioni già prese: stile illustrato a contorni su carta, niente foto proiettate sul modello, niente foto 360°, etichette solo con lo zoom, scheda sovrapposta alla mappa che si chiude trascinando, evidenziazione solo su singoli elementi.

## Regole
- Lingua: **italiano**, sia per l'interfaccia sia per i documenti.
- **Testi nei file `contenuti/*.json`, geometria e oggetti nel codice.** Ogni testo nuovo visibile agli utenti va nel file contenuti, non nel codice. Mantieni la struttura esistente (stanza, porte, zone, scaffali, elementi) perché i soci la modificano a mano seguendo `COME_MODIFICARE.md`.
- Se cambi la struttura di un file contenuti, aggiorna `COME_MODIFICARE.md` e `tools/controlla_contenuti.py`.
- Stack: un solo `index.html`, three.js **0.147.0** da jsDelivr (UMD, `examples/js`), nessuna build. Introdurre moduli o build solo come passo esplicito concordato.
- Attenzione: in `index.html` `C()` e `B()` sono le funzioni che creano cilindri e box. Non usare questi nomi per altro (i contenuti stanno in `CT`).
- Oggetti a muro: qualche centimetro dentro la sala, perché i muri dello scan hanno spessore.
- Le immagini di riferimento trovate online servono solo per capire le forme: non incollarle nel progetto.

## Verifica dopo ogni modifica
```bash
python3 -m http.server 8123 &
python3 tools/controlla_contenuti.py
python3 tools/screenshot.py 8 9 12 13
```
Guarda gli screenshot in `shots/` (desktop **e telefono**: Francesco usa soprattutto il telefono). Un errore JavaScript svuota la pagina: lo script stampa gli errori.

## Documentazione
- Nuova stanza: segui `docs/NUOVA-STANZA.md`. Il primo passo tecnico prima della seconda stanza è separare il motore dalla descrizione delle singole stanze.
- Quando prendi una decisione nuova, aggiungila a `docs/PERCORSO.md` (con il perché) e aggiorna la scheda della stanza.
