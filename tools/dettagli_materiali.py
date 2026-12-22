"""Venature e grane di più materiali in una texture sola, una per canale (PERCORSO.md giro 113, Deposito).

Ogni canale è la luminosità di una texture CC0 divisa per la sua media (128 = la media): la pagina la moltiplica per la tinta del pezzo.
Così pino, cartone e truciolato (OSB) costano una texture e un programma soli.
Uso: python3 tools/dettagli_materiali.py uscita.webp rosso.jpg verde.jpg blu.jpg"""
import sys, numpy as np
from PIL import Image
uscita, *file = sys.argv[1:]
canali = []
for f, forza in zip(file, (1.0, 1.6, 1.0)):
    a = np.asarray(Image.open(f).convert('RGB').resize((512, 512), Image.LANCZOS), np.float32) / 255
    y = (np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4) @ [.2126, .7152, .0722])
    # via le macchie larghe: ripetute si noterebbero
    from scipy.ndimage import gaussian_filter
    y = y / gaussian_filter(y, 90, mode='wrap'); y = 1 + (y / y.mean() - 1) * forza
    print(f, 'scarto', round(float(y.std()), 3)); canali.append(np.clip(y * 128, 0, 255))
Image.fromarray(np.stack(canali, -1).astype(np.uint8)).save(uscita, quality=82, method=6)
