# Stanza: Giardino

Dietro il convento, oltre la porta P5 del Deposito (giro 165, dicembre 2026). All'aperto. Riferimenti: 16 immagini di Francesco (video dal drone e foto da terra dell'8–10 aprile), con persone: **mai su GitHub**.

- Muri, scale, terreno, portale, corpi in fondo: `prova/stanze/esterno.js`, blocco «retro e giardino» (si vedono anche da fuori). Ciò che sta nel giardino: `prova/stanze/giardino.js`. Zone, porte, viste, quota del terreno: `stanze/giardino.js`. Testi: `contenuti/giardino.json`.

## Misure
Calcolo unico delle camere di nove immagini (stessi punti visti da più posizioni), ancorato alla soglia di P5 (scan), allo spigolo del tetto e alla sua altezza. Scarto quasi sempre sotto i 10 pixel: circa 10–20 cm vicino, fino a mezzo metro sui corpi in fondo.

| Cosa | Dove (coordinate del Laboratorio) |
|---|---|
| Terreno | 2,62 m davanti a P5 (`x = -5,5`), pendenza 9,6%: 4,2 al portale, 1,8 in fondo |
| Larghezza | `z` da 9,35 (retro) a 16,8 (muro a secco); dietro il gazebo rientra fino a 20,2 |
| Scala lunga | piede `x = -11,3`, 17 alzate da 17,3 cm, pianerottolo a 4,98 m fino a `x = -17,6` |
| Scala corta | piede `x = 4,45`, 8 alzate da 18 cm, pianerottolo a 5,02 m fino a `x = 8,35`, parapetto beige |
| Finestre del retro | `x = 1,7` e `-3,5`: basse da 5,75–5,85 m, alte da 9,85–10, alte 2,3 m |
| Portale (P7) | `x` 9,6–12,6, `z` 11,4–17,3; arco largo 2,7 m, alto 4,4; cima 9,7 m; sopra è una vasca |
| Palco | `x` da -17,1 a -12,8, `z` da 11,35 a 15,6, alto 98 cm |
| Gazebo | centro `(3,85; 18,1)`, 2,9 × 2,9 m, montanti 2,1 m |
| Corpo basso in fondo | facciata `x = -21,3`, alto 5,55 m, terrazza sopra |
| Facciata alta in fondo | `x = -27,3`, 11,75 m, 12,35 verso il retro |
| Corpo alto a sud | `x` da -34 a -17,6, `z` da 16,55, 11,15 m |
| Pini | posti dalla ripresa dall'alto, in `prova/stanze/dintorni.js` |

| Barre di corten | `x` 0,95 … -8,6; a `h` metri da terra `z = 16,48 + 0,118·h`; corrente a 1,32 m; rete dal corrente a 4,97 m |
| Bancone del bar | faccia a `z = 16,7`, largo 2,4 m, piano a 1,15 m; sagome in `giardino_sagome.js` (millimetri, dalla foto) |
| Lampadario | centro del gazebo, bordo della cupola a 2,0 m da terra |
| Varco sfondato in fondo | `x = -21,3`, `z` 14,0–15,6, alto 1,95 m; contorno `VARCO` in `giardino_muri.js` |

## Come si rifà (giro 166)
- `python3 tools/sagome_bar.py`: assi sagomate e scritta BAR (contorni e immagine).
- `python3 tools/muri_giardino.py <cartella>`: muro a secco, intonaco, terreno, partendo dai file di Poly Haven elencati in `FONTI.md`.

## Come si comporta
- Guardando il Deposito dal retro, giardino, terreno e muro spariscono insieme (`via` in `giardino.js`, `segue` in `esterno.js`). `appeso: true` lascia toccabili le cose del giardino.
- Camminando con lo zoom l'altezza segue il terreno (`suolo` nella descrizione della stanza).
- Di sera le due lampade sul muro (una calda, un faretto freddo) e la cupola del bar sono un conto nei materiali di muro, terreno e oggetti: nessuna luce in più.

## Scelte e cose da confermare
- Prima palco, sdraio e gazebo erano esclusi perché temporanei (giro 114); Francesco li ha chiesti con le foto del giro 165.
- Non riportati: persone, cartelli, scritte (tranne l'insegna BAR, fatta a mano), casse e attrezzi di passaggio.
- Il lampadario del bar nelle foto non si distingue: forma e misura (44 cm) dalla descrizione di Francesco.
- Palco, gazebo e sedute ci sono sempre (Francesco, giro 167).
- **Da confermare con Francesco:** nome della porta del portale (P7); dove portano le due porte in cima alle scale; superficie (stimata).

- **Giro 170:** quota del terreno, ciglio ed estremi del retro solo in `giardino_muri.js`; chiusa la fessura accanto al portale; foglie disegnate dopo i muri.
