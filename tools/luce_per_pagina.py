"""Prepara la luce cotta da tools/cuoci_luce.py per la pagina (PERCORSO.md giro 34).
Toglie il rumore dei campioni (sfocatura leggera, 1,5 pixel) e normalizza: il punto più aperto del pavimento (97° percentile) vale 1,
così la parte centrale resta come prima e si scuriscono solo angoli, piedi dei muri, sotto e attorno agli oggetti.
Uso: python3 tools/luce_per_pagina.py cotto.png prova/texture/pavimento_cielo.webp"""
import sys
import numpy as np
from PIL import Image
cotto, uscita = sys.argv[1:3]
a = np.array(Image.open(cotto)).astype(float)
if a.ndim == 3: a = a[..., 0]
a /= 65535 if a.max() > 255 else 255
k = np.exp(-np.arange(-4, 5) ** 2 / (2 * 1.5 ** 2)); k /= k.sum()   # sfocatura gaussiana separabile
for asse in (0, 1):
    a = np.apply_along_axis(lambda r: np.convolve(np.pad(r, 4, mode='edge'), k, 'valid'), asse, a)
a = np.clip(a / np.percentile(a, 97), 0, 1)
Image.fromarray((a * 255 + .5).astype(np.uint8), 'L').save(uscita, quality=92)
print(uscita, a.shape, 'media', round(float(a.mean()), 3))
