# Prenotazioni della serata: preparare l'archivio

Serve una volta sola, circa cinque minuti, meglio **da un computer** (l'editor di Google dal telefono è scomodo). Le prenotazioni finiscono in un tuo Foglio Google.

1. Apri **sheets.new** con l'account Google dell'associazione e chiama il foglio «Prenotazioni stand-up». Non condividerlo con nessuno: conterrà nomi e telefoni.
2. Menu **Estensioni → Apps Script**. Cancella quello che c'è e incolla tutto il contenuto di `tools/prenotazioni.gs`. Salva.
3. In alto a destra **Esegui il deployment → Nuovo deployment**. Con l'ingranaggio scegli **App web**, poi:
   - Esegui come: **Me**
   - Chi ha accesso: **Chiunque**
4. **Esegui il deployment** e autorizza. Google avvisa che l'app non è verificata: è lo script che hai appena incollato, quindi **Avanzate → Vai a…**.
5. Copia l'**URL dell'app web** (finisce con `/exec`) e mandalo a Claude, che lo mette in `ARCHIVIO` dentro `serata/prenota.js` e pubblica.

## Usarlo

- Foglio **Prenotazioni**: una riga per posto. Se cancelli una riga il posto torna libero. Per tenere un posto da parte aggiungi una riga con la sola sigla (es. `A1`).
- Foglio **Impostazioni**: scrivi `no` accanto a «Prenotazioni aperte» per chiuderle; si cambia lì anche il massimo di posti per prenotazione (6).
- La pagina si aggiorna da sola ogni 20 secondi. Riceve solo le sigle occupate, mai nomi e telefoni.
- Chi prenota può disdire dallo stesso telefono. Da un altro telefono no: in quel caso cancella tu la riga.
- **Finita la serata**, cancella il foglio e il deployment.

## Limiti

- Chiunque abbia il collegamento può prenotare, anche con un nome falso: non c'è una verifica.
- Prova senza salvare niente: `serata/?prova`.
- Controllo automatico: `node tools/verifica/prenotazioni.js` (con un Foglio Google finto).
