"""Texture ripetibili d'intonaco rosa per l'esterno (giro 77), dalle foto già nel progetto (circa 200 pixel per metro):

  python3 tools/intonaco_da_foto.py

- esterno_intonaco_a.webp: dalla facciata sulla piazzetta (esterno_facciata.webp), il tratto tra il pluviale e la finestra,
  sotto la fila dei fori delle travi; la sirena è cancellata (inpaint).
- esterno_intonaco_b.webp: dal muro alto del patio (muro_facciata.webp), le due strisce ai lati della colonna di finestre,
  accostate con una sfumatura.
Per tutte e due: la luce della foto è spianata (diviso per una sfocatura larga, così la ripetizione non mostra il chiaro e lo
scuro della foto), poi i bordi sono sfumati sul lato opposto: la tessera si ripete senza giunta. Scrive anche le versioni -tel.
Stampa il lato in metri di ogni tessera (da usare in prova/stanze/esterno.js).
"""
import os
import cv2
import numpy as np

T = 'prova/texture/'
PXM = 200.0  # pixel per metro delle due foto


def leggi(f):
    return cv2.imread(T + f, cv2.IMREAD_COLOR)


def spiana(im, s=120):
    f = im.astype(np.float32)
    b = cv2.GaussianBlur(f, (0, 0), s, borderType=cv2.BORDER_REFLECT)
    return np.clip(f / np.maximum(b, 1) * f.reshape(-1, 3).mean(0), 0, 255)


def senza_giunta(f, o):
    """sfuma l'ultima fascia larga o sulla prima, in orizzontale e in verticale: la tessera (più piccola di o) si ripete senza bordo"""
    h, w = f.shape[:2]
    k = np.linspace(0, 1, o, dtype=np.float32)[None, :, None]
    f = f.copy()
    f[:, :o] = f[:, :o] * k + f[:, w - o:] * (1 - k)
    f = f[:, :w - o]
    k = k.transpose(1, 0, 2)
    f[:o] = f[:o] * k + f[h - o:] * (1 - k)
    return f[:h - o]


def salva(f, nome):
    im = np.clip(f, 0, 255).astype(np.uint8)
    cv2.imwrite(T + nome + '.webp', im, [cv2.IMWRITE_WEBP_QUALITY, 86])
    t = cv2.resize(im, (im.shape[1] // 2, im.shape[0] // 2), interpolation=cv2.INTER_AREA)
    cv2.imwrite(T + nome + '-tel.webp', t, [cv2.IMWRITE_WEBP_QUALITY, 84])
    print(nome, im.shape[1], 'x', im.shape[0], 'px =', round(im.shape[1] / PXM, 2), 'x', round(im.shape[0] / PXM, 2), 'm')


# A: facciata, tra il pluviale (x 1175) e la finestra (x 1625), più il tratto sopra la finestra fino al bordo; sirena cancellata
a = leggi('esterno_facciata.webp')
x0, x1, y0, y1 = 1215, 2040, 265, 930
A = a[y0:y1, x0:x1].copy()
m = np.zeros(A.shape[:2], np.uint8)
m[615 - y0:745 - y0, 1380 - x0:1495 - x0] = 255  # sirena e la sua ombra
A = cv2.inpaint(A, m, 9, cv2.INPAINT_TELEA)
salva(senza_giunta(spiana(A), 60), 'esterno_intonaco_a')

# B: muro alto del patio, strisce a sinistra (x 10–330) e a destra (x 560–940) delle finestre, da sotto la cornice a 1700
b = leggi('muro_facciata.webp')
y0, y1 = 75, 1700
S, D = b[y0:y1, 10:330].astype(np.float32), b[y0:y1, 560:940].astype(np.float32)
o = 40
k = np.linspace(0, 1, o, dtype=np.float32)[None, :, None]
B = np.concatenate([S[:, :-o], S[:, -o:] * (1 - k) + D[:, :o] * k, D[:, o:]], 1)
salva(senza_giunta(spiana(B), 60), 'esterno_intonaco_b')
