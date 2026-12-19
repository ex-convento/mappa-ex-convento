"""Facciata del convento sulla piazzetta dalla foto frontale di Francesco (19 dicembre 2026).

Uso: python3 tools/facciata_da_foto.py <foto.jpg> [cartella di uscita, di serie prova/texture]

La foto è quasi frontale: basta ritagliare il muro e portarlo alle misure della mappa.
- In orizzontale va dallo spigolo sul vicolo (x = -0,3 nella mappa, 45 px nella foto) alla lesena (x = -10,22, 1668 px).
  Il portone cade a x = -3,25 (mappa: -3,22).
- In verticale va dalla base del portone (1805 px, quota 0) alla cima della copertina (605 px, quota 8,27 m come il parapetto
  della mappa). La foto, a scala uguale nei due sensi, darebbe 7,3 m: le altezze sono da misurare (docs/stanze/esterno.md).
Escono esterno_facciata.webp (2048 px di larghezza) e la versione -tel per il telefono (metà).
La foto originale non va nel repository.
"""
import sys
from pathlib import Path
from PIL import Image

X0, X1, YT, YB = 45, 1668, 605, 1805      # pixel della foto (1740 × 2317)
LARGO, ALTO = 9.92, 8.27                   # metri nella mappa

def main():
    foto = Image.open(sys.argv[1]).convert('RGB')
    out = Path(sys.argv[2] if len(sys.argv) > 2 else 'prova/texture')
    w = 2048
    h = round(w * ALTO / LARGO)
    muro = foto.crop((X0, YT, X1, YB)).resize((w, h), Image.LANCZOS)
    muro.save(out / 'esterno_facciata.webp', quality=86)
    muro.resize((w // 2, h // 2), Image.LANCZOS).save(out / 'esterno_facciata-tel.webp', quality=82)
    print(w, h)

if __name__ == '__main__':
    main()
