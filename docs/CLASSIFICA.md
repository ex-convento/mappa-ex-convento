# Classifica di Totore: preparare l'archivio

**Fatto il 27/12/2026:** il foglio «Classifica Totore» è nel Drive di Francesco. I passaggi restano qui se va rifatto.

Serve una volta sola, circa cinque minuti, **da un computer**. Nomi e punteggi finiscono in un tuo Foglio Google, separato dal gestionale.

1. Crea un foglio vuoto da https://docs.google.com/spreadsheets/create (va bene qualsiasi account Google) e chiamalo «Classifica Totore».
   Se poi Apps Script dice «Impossibile aprire il file», in Chrome ci sono più account: rifai tutto in una finestra in incognito, entrando solo con uno.
2. Menu **Estensioni → Apps Script**. Cancella quello che c'è e incolla tutto il testo di [`tools/classifica.gs`](https://raw.githubusercontent.com/ex-convento/mappa-ex-convento/main/tools/classifica.gs). Salva.
3. In alto a destra **Esegui il deployment → Nuovo deployment**. Con l'ingranaggio scegli **App web**, poi:
   - Esegui come: **Me**
   - Chi ha accesso: **Chiunque**
4. **Esegui il deployment** e autorizza. Google avvisa che l'app non è verificata: è lo script che hai appena incollato, quindi **Avanzate → Vai a…**. Il permesso vale solo per questo foglio.
5. Copia l'**URL dell'app web** (finisce con `/exec`) e mandalo a Claude, che lo mette in `ARCHIVIO` dentro `gatta/classifica.js` e pubblica.

## Usarla

- Foglio **Classifica**: una riga per giocatore. Per togliere un nome sconveniente scrivi `sì` nella colonna **Nascosto**. Cancellando la riga il nome tornerebbe alla partita dopo.
- Per ricominciare da zero cancella tutte le righe sotto i titoli. Chi ha già giocato rientra con il suo record appena riapre la scheda.
- Pagina da condividere: `https://ex-convento.github.io/mappa-ex-convento/gatta/classifica/`.

## Come funziona

- Si entra solo scegliendo un nome (o un soprannome), nella scheda 🐾 del gioco o nella pagina. Ognuno può cambiarlo o togliersi.
- Conta il **record di cose rotte in una sola partita**; a pari cose rotte, le scoperte. Il record resta anche nel telefono.
- Il punteggio parte aprendo la scheda e uscendo dal gioco.

## Limiti

- Il giocatore è il telefono: da un altro telefono, o cancellando i dati del browser, si ricomincia con un altro nome.
- I numeri li manda il telefono: chi è capace può imbrogliare. Lo script ferma solo i numeri impossibili (oltre 2.000 cose rotte o 10 scoperte) e più di 100 nuovi nomi all'ora.
- Prova senza salvare niente: `gatta/?prova`, `gatta/classifica/?prova`.
- Controllo automatico: `node tools/verifica/gatta_classifica.js` (con un Foglio Google finto).
