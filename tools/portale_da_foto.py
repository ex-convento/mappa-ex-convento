"""Portale della chiesa dalla foto frontale di Francesco (dicembre 2026, giro 195): pietra, porta a riquadri, nicchia, targa.

Uso: python3 tools/portale_da_foto.py <foto del portale, 1179 x 2556> [uscita, di serie prova/texture]     (serve: pip install opencv-python-headless scipy)

Raddrizza la foto sulle misure della mappa. Coordinate: b = metri dall'asse del portale verso destra di chi guarda, y = quota; l'immagine copre b da B0 a B1 e y da 0 a Y1.
Il gatto sulla soglia si toglie con l'altra anta, a specchio. Escono esterno_portale.webp e esterno_portale_ril.webp (rosso e verde = normale, blu = ruvido).
La foto originale non va nel repository."""
import sys
from pathlib import Path
import numpy as np, cv2
from PIL import Image
from scipy.interpolate import RBFInterpolator
B0, B1, Y1, PX = -1.26, 1.74, 4.74, 340
W, H = round((B1 - B0) * PX), round(Y1 * PX)
lin = lambda x: np.clip(x, 0, 1) ** 2.2
srgb = lambda x: np.clip(x, 0, 1) ** (1 / 2.2)
bb, yy = np.meshgrid(B0 + (np.arange(W) + .5) / PX, Y1 - (np.arange(H) + .5) / PX)
F, OUT = sys.argv[1], Path(sys.argv[2] if len(sys.argv) > 2 else 'prova/texture')
foto = cv2.imread(F).astype(np.float32) / 255
# [x, y nella foto, b, y]: contorno della pietra (2,3 m, arco fino a 4,66), porta (1,4 x 2,72), nicchia (0,55 m), targa
P = [(203, 1862, -1.15, 0), (207, 1500, -1.15, 1.05), (210, 1200, -1.15, 1.92), (212, 922, -1.15, 2.72), (211, 800, -1.15, 3.08), (212, 660, -1.15, 3.51), (985, 1862, 1.15, 0), (975, 1500, 1.15, 1.05), (970, 1200, 1.15, 1.92), (967, 922, 1.15, 2.72), (967, 800, 1.15, 3.08), (971, 680, 1.15, 3.47),
     (325, 1862, -.7, 0), (334, 1500, -.7, 1.05), (337, 1200, -.7, 1.92), (339, 923, -.7, 2.72), (856, 1862, .7, 0), (846, 1500, .7, 1.05), (843, 1200, .7, 1.92), (842, 925, .7, 2.72), (592, 1850, 0, .035), (592, 1200, 0, 1.92), (592, 923, 0, 2.72), (592, 800, 0, 3.08),
     (592, 309, 0, 4.66), (500, 732, -.275, 3.31), (684, 732, .275, 3.31), (592, 398, 0, 4.36), (330, 420, -.813, 4.323), (853, 420, .813, 4.323), (1043, 1200, 1.37, 1.92), (1150, 1267, 1.70, 1.72), (60, 1862, -1.58, 0), (60, 300, -1.58, 4.69), (1100, 1862, 1.5, 0), (1100, 320, 1.5, 4.64)]
P = np.array(P, float); f = RBFInterpolator(P[:, 2:], P[:, :2], kernel='thin_plate_spline', smoothing=1e-3)
g = 8; m = f(np.stack([bb[::g, ::g].ravel(), yy[::g, ::g].ravel()], 1)).reshape(*bb[::g, ::g].shape, 2).astype(np.float32)
mx, my = (cv2.warpAffine(m[..., i], np.float32([[g, 0, 0], [0, g, 0]]), (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE) for i in (0, 1))
prendi = lambda x: cv2.remap(foto, x, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT_101)
im = prendi(mx)
gatto = cv2.GaussianBlur(((bb > -.74) & (bb < -.05) & (yy < .27) & (yy > -1)).astype(np.float32), (0, 0), 3)[..., None]
im = im * (1 - gatto) + im[:, np.clip(np.round((-bb[0] - B0) * PX).astype(int), 0, W - 1)] * gatto
L = lin(im)
arco = (np.abs(bb) < 1.15) & ((yy < 3.51) | (np.hypot(bb, yy - 3.51) < 1.15)); porta = (np.abs(bb) < .7) & (yy < 2.72)
pietra = arco & ~porta
L[pietra] *= np.array([.44, .56, .64], np.float32) / np.median(L[pietra & (yy > 1.9)], 0) * .92     # crema della leccese (blu, verde, rosso)
L[porta] *= np.array([2.0, 2.2, 2.45], np.float32)                                                      # la foto è presa all'ombra
L[~arco] *= 1.5
s = srgb(L).astype(np.float32); cv2.imwrite(str(OUT / 'p.png'), s * 255); Image.open(OUT / 'p.png').convert('RGB').save(OUT / 'esterno_portale.webp', quality=85, method=6); (OUT / 'p.png').unlink()
h = s @ np.float32([.1, .6, .3]); passa = lambda x, q: x - cv2.GaussianBlur(x, (0, 0), q)
h = np.clip(passa(h, 16), -.16, .07); h = cv2.GaussianBlur(h, (0, 0), 1.0)
gx, gy = cv2.Sobel(h, cv2.CV_32F, 1, 0, ksize=3) / 8, cv2.Sobel(h, cv2.CV_32F, 0, 1, ksize=3) / 8
k = np.where(porta, 16, 20); n = np.dstack([-gx * k, gy * k, np.ones_like(h)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
q = cv2.resize(np.dstack([n[..., 0] * .5 + .5, n[..., 1] * .5 + .5, np.where(porta, .72, .93)]).astype(np.float32), (W // 2, H // 2), interpolation=cv2.INTER_AREA)
Image.fromarray((q * 255).round().clip(0, 255).astype(np.uint8)).save(OUT / 'esterno_portale_ril.webp', quality=88, method=6)
for p in ('esterno_portale', 'esterno_portale_ril'): print(p, Image.open(OUT / (p + '.webp')).size, (OUT / (p + '.webp')).stat().st_size // 1024, 'KB')
