"""Tessera del muro dell'edificio del Laboratorio (giro 95), dalla foto del muro alto del patio (muro_facciata.webp, 200 pixel per metro):

  python3 tools/muro_lab_da_foto.py

Francesco: la facciata alta verso la piazzetta deve avere la texture, l'altezza e le finestre della fascia centrale (quella del patio).
Si prendono le due strisce di muro ai lati della colonna di finestre, a tutta altezza (13,85 m: le file dei conci, il chiaro della
cornice in cima e lo scuro in basso restano alla quota giusta), si accostano con una sfumatura e si sfuma il bordo destro sul sinistro:
la tessera si ripete in orizzontale senza giunta. La scatoletta elettrica e il cavo della striscia sinistra sono cancellati (inpaint).
Scrive prova/texture/esterno_muro_lab.webp e la versione -tel; stampa la larghezza in metri (da usare in prova/stanze/esterno.js).
Le finestre non sono qui: sono ritagli della stessa foto, messi nei vani veri (prova/stanze/esterno.js).
"""
import cv2
import numpy as np

T = 'prova/texture/'
PXM = 200.0
im = cv2.imread(T + 'muro_facciata.webp', cv2.IMREAD_COLOR)
h, w = im.shape[:2]
# strisce senza finestre, davanzali e passaggio (colonna delle finestre e telaio del passaggio tra 295 e 630 px)
sx, dx = im[:, 0:295].copy(), im[:, 630:w].copy()
# scatoletta elettrica e cavo orizzontale sulla striscia sinistra (circa a 2,2 e 2,6 m); il tubo verticale resta fuori (oltre 295 px)
m = np.zeros(sx.shape[:2], np.uint8)
m[2290:2370, 195:260] = 255
m[2246:2264, :] = 255
sx = cv2.inpaint(sx, m, 9, cv2.INPAINT_TELEA)
o = 40
k = np.linspace(0, 1, o, dtype=np.float32)[None, :, None]
a, b = sx.astype(np.float32), dx.astype(np.float32)
mezzo = a[:, -o:] * (1 - k) + b[:, :o] * k
f = np.concatenate([a[:, :-o], mezzo, b[:, o:]], 1)
# giunta tra il bordo destro e il sinistro: la tessera si ripete
f[:, :o] = f[:, :o] * k + f[:, -o:] * (1 - k)
f = f[:, :-o]
f = np.clip(f, 0, 255).astype(np.uint8)
cv2.imwrite(T + 'esterno_muro_lab.webp', f, [cv2.IMWRITE_WEBP_QUALITY, 82])
cv2.imwrite(T + 'esterno_muro_lab-tel.webp', cv2.resize(f, (f.shape[1] // 2, f.shape[0] // 2), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 82])
print('tessera', f.shape[1], 'x', f.shape[0], 'px =', round(f.shape[1] / PXM, 3), 'x', round(f.shape[0] / PXM, 3), 'm')
