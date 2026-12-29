# Come modificare i testi della mappa

Guida per Francesco e per i soci. **Non serve saper programmare**: tutti i testi che si vedono nella mappa stanno in un unico file per ogni stanza.

| Stanza | File dei testi |
|---|---|
| Laboratorio | `contenuti/laboratorio.json` |
| Zona forni | `contenuti/zona-forni.json` |
| Patio | `contenuti/patio.json` (solo da vedere: niente zone, le sezioni zone e scaffali restano vuote) |
| Deposito | `contenuti/deposito.json` (gli scaffali hanno quattro moduli: sinistro, centro sinistro, centro destro, destro) |
| Esterno (facciata, piazzetta, vicolo) | `contenuti/esterno.json` (solo da vedere: niente porte né zone, contano solo nome, descrizione, numeri e caratteristiche) |
| Catalogo della vista esplosa | `contenuti/catalogo.json` (fatto a modo suo: vedi sotto) |
| Pagina «prima e dopo» | `contenuti/storia.json` (fatto a modo suo: vedi sotto) |

Nel file trovi:
- **stanza**: il nome è quello del pulsante sotto la mappa; la descrizione apre la scheda della stanza (scrivi a cosa serve, in una o due frasi); numeri e caratteristiche stanno in fondo, sotto «Misure e dettagli»;
- **porte**: dove porta ogni porta (nel Laboratorio P1–P4; nella zona forni Ingresso, Arco, Porta; nel patio Bagno, Scala) ed eventuali note;
- **zone**: nome, descrizione e "Cosa si fa qui" di ogni zona numerata;
- **forno** (solo nelle zone dei forni): quale forno del gestionale è, `ROSSO`, `BLU`, `GRANDE` o `BIANCO`. Fa comparire nella scheda i posti liberi e il pulsante per prenotare: non cambiarlo;
- **ricerca**: la casella in alto cerca nei nomi e nelle descrizioni di stanze, zone, ripiani e oggetti. Se un socio non trova una cosa, aggiungi la parola nella descrizione giusta;
- **scaffali**: cosa c'è su ogni ripiano. Nel Laboratorio è rimasto un solo scaffale: i suoi testi sono sotto `"sinistro"` (`centrale` e `destro` servono solo alla mappa vecchia);
- **elementi**: testi delle schede di bacheca, cassa audio, quadro elettrico, estintore, striscione e finestre.

## La pagina «prima e dopo»

`contenuti/storia.json` contiene il titolo, la frase d'invito, le scritte «Agosto 2024» e «Oggi», la nota in basso e l'elenco **ambienti**: per ognuno il nome e due frasi, `prima` e `dopo`. L’ordine delle scene è quello del volo della camera e non si cambia da qui. Non cambiare `stanza`. La pagina è pubblica: niente nomi di persone né importi.

## Il catalogo della vista esplosa

`contenuti/catalogo.json` ha due parti. In **categorie** si cambiano i nomi a destra; l'ordine è quello della pagina. In **zone** si dice in quale categoria vanno gli oggetti di ogni zona: a destra va il nome breve della categoria, quello scritto a sinistra nella prima parte (per esempio `"8": "ceramiche"`).

## Come si modifica (su GitHub, dal browser)

1. Apri il file `contenuti/laboratorio.json` nel repository.
2. Tocca l'icona della **matita** (Modifica).
3. Cambia **solo il testo tra virgolette a destra** dei due punti.
4. In fondo scrivi una riga che dica cosa hai cambiato (per esempio "Porte P1 e P2") e premi **Commit changes**.
5. Dopo un minuto ricarica la mappa.

## Esempi

Dire dove porta la porta P1:
```json
"P1": { "collegaA": "Stanza dei forni", "note": "" },
```

Cambiare il contenuto del secondo ripiano dal basso del modulo sinistro:
```json
{ "titolo": "Tornietti e stecche", "descrizione": "Tornietti a mano, stecche e mirette." },
```

Correggere il "Cosa si fa qui" di una zona:
```json
"cosaSiFaQui": "tornire al tornio alto. Pulire la vasca a fine sessione."
```

## Regole per non rompere il file

- Non cambiare i **nomi a sinistra** dei due punti (`"nome"`, `"collegaA"`, `"titolo"`…).
- Non cambiare il **numero** delle zone (`"numero": "8"`): è quello che le collega al disegno.
- Ogni testo sta **tra virgolette doppie** `"…"`.
- L'apostrofo si scrive normalmente: `"l'argilla"` va bene.
- Se ti servono le virgolette dentro un testo, scrivile così: `\"a incasso\"`.
- Tra una voce e l'altra c'è una **virgola**, ma **non dopo l'ultima** voce di un elenco.
- Gli scaffali sono elencati **dal ripiano più basso al più alto**, e devono restare 5 per modulo.

## Se qualcosa va storto

Se il file ha un errore (di solito una virgola o una virgoletta mancante), la mappa continua a funzionare ma mostra un **avviso rosso nella scheda della stanza** e non mostra i testi.
Per trovare l'errore incolla il contenuto del file in un validatore JSON (cerca "JSON validator") oppure torna alla versione precedente dalla cronologia del file su GitHub (**History**).

## Cosa NON si modifica qui

Posizione e forma degli oggetti, nuove zone nel disegno e nuove stanze richiedono modifiche al codice: vedi `docs/NUOVA-STANZA.md` (con Claude Code).
