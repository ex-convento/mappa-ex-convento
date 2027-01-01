# Proposte per la sala Lab: l'archivio

Le proposte fatte in `arreda/` si salvano da sole sul dispositivo e in un Foglio Google, separato dal gestionale. **Attivo dal 1/1/2027:** foglio «Proposte sala Lab» nel Drive di Francesco. Se `ARCHIVIO` in `arreda/app.js` è vuoto, le proposte restano solo sul dispositivo.

## Se va rifatto (da un computer)

1. Foglio vuoto «Proposte sala Lab» nel Drive di Francesco. Menu **Estensioni → Apps Script**, al posto di quello che c'è incollare `tools/proposte.gs` e salvare.
2. **Esegui il deployment → Nuovo deployment → App web**. Esegui come: **Me**. Chi ha accesso: **Chiunque**.
3. Autorizzare. Il permesso vale solo per quel foglio (`@OnlyCurrentDoc`).
4. L'indirizzo che finisce con `/exec` va in `ARCHIVIO`, dentro `arreda/app.js`.

## Usarlo

- Una riga per proposta. La colonna **Link** la apre: serve anche a ritrovare quella di chi ha perso il telefono.
- **Stato:** «bozza» la vede solo chi apre il foglio; «mandata» è nell'elenco della pagina; «eliminata» l'ha tolta chi l'ha fatta, qui resta.
- Per togliere una proposta dall'elenco: `sì` nella colonna **Nascosta**.

## Come funziona

- Si salva quattro secondi dopo l'ultima modifica, e quando si chiude la pagina. Senza rete resta segnata e parte alla riapertura.
- Ogni proposta ha un codice segreto sul dispositivo di chi la fa: solo da lì si può cambiare. Aprire quella di un altro non la tocca; modificandola nasce una copia propria.
- Alla pagina vanno solo le proposte mandate: mai le bozze né i codici.
- Controllo automatico con un foglio finto: `node tools/verifica/arreda_archivio.js`.
