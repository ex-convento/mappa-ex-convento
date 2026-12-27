"""Facciata del convento, giro 191: dalla foto già ritagliata (esterno_facciata.webp del giro 66) toglie ciò che ora è un oggetto vero
(pluviale, vecchio contorno del portone, lampada) e ne ricava il rilievo; dallo stucco CC0 prepara la grana da vicino.

Uso: python3 tools/facciata_rilievo.py <esterno_facciata.webp di prima> <cartella con stucco_diff.jpg e stucco_nor_gl.jpg> [uscita, di serie prova/texture]
     (serve: pip install opencv-python-headless)
Lo stucco è white_stucco_02 di Poly Haven (1K). Per rifare tutto da capo la foto di prima è nella storia del repository (commit 5d55e51).
Escono: esterno_facciata.webp e -tel, esterno_facciata_ril.webp (rosso e verde = normale, blu = ruvido), esterno_grana.webp (rosso e verde = normale, blu = tono)."""
import sys
from pathlib import Path
import numpy as np, cv2
from PIL import Image
F, G = sys.argv[1], Path(sys.argv[2]); OUT = Path(sys.argv[3] if len(sys.argv) > 3 else 'prova/texture')
im = cv2.cvtColor(np.array(Image.open(F).convert('RGB')), cv2.COLOR_RGB2BGR); H, W = im.shape[:2]; K = W / 9.92
X, Y = np.meshgrid(np.arange(W), np.arange(H)); a, y = X / K, 8.27 * (1 - Y / H)

def copri(im, m, dx):
    """rimpiazza la zona m con il muro accanto, spostato di dx punti, con l'orlo sfumato e lo stesso tono"""
    src = cv2.warpAffine(im, np.float32([[1, 0, -dx], [0, 1, 0]]), (W, H), borderMode=cv2.BORDER_REFLECT_101)
    w = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 7)[..., None]; return (im * (1 - w) + src * w).astype(np.uint8)

# il vecchio contorno del portone, dipinto più largo di quello vero: il muro continua a specchio da fuori verso dentro
alto = y > 2.92; r = np.where(alto, np.hypot(a - 2.95, y - 2.72), np.abs(a - 2.95)); lim = np.where(alto, np.where(a < 2.95, 1.71, 1.64), np.where(a < 2.95, 1.73, 1.50))
q = np.where(r < lim, (2 * lim - r) / np.maximum(r, .3), 1); a2 = 2.95 + (a - 2.95) * q; y2 = np.where(alto, 2.72 + (y - 2.72) * q, y)
im = cv2.remap(im, (a2 * K).astype(np.float32), ((1 - y2 / 8.27) * H).astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT_101)
im = copri(im, ((X > 1120) & (X < 1232) & (Y > 478) & (Y < 1710)), 104)      # pluviale
im = copri(im, ((X > 40) & (X < 155) & (Y > 255) & (Y < 400)), 122)          # lampada
rgb = Image.fromarray(cv2.cvtColor(im, cv2.COLOR_BGR2RGB))
rgb.save(OUT / 'esterno_facciata.webp', quality=86, method=6); rgb.resize((1408, round(1408 * H / W)), Image.LANCZOS).save(OUT / 'esterno_facciata-tel.webp', quality=83, method=6)

passa = lambda x, s: x - cv2.GaussianBlur(x, (0, 0), s)
def normale(h, f):
    gx, gy = cv2.Sobel(h, cv2.CV_32F, 1, 0, ksize=3) / 8, cv2.Sobel(h, cv2.CV_32F, 0, 1, ksize=3) / 8
    n = np.dstack([-gx * f, gy * f, np.ones_like(h)]); return n / np.linalg.norm(n, axis=2, keepdims=True)
f = im.astype(np.float32) / 255; g = f @ np.array([.15, .6, .25], np.float32)
sat = (f.max(2) - f.min(2)) / (f.max(2) + 1e-3)
# buchi e giunti scuri = bassi; le colature chiare di calce stanno appena in rilievo
h = np.clip(passa(g, 14), -.12, .06) + .35 * np.clip(passa(cv2.GaussianBlur(g, (0, 0), 6), 45), -.1, .1)
n = normale(cv2.GaussianBlur(h, (0, 0), 1.3), 20)
ruv = np.clip(.93 - .12 * np.clip(passa(g, 60) * -4, 0, 1), 0, 1)
q = cv2.resize(np.dstack([n[..., 0] * .5 + .5, n[..., 1] * .5 + .5, ruv]), (W // 2, H // 2), interpolation=cv2.INTER_AREA)
Image.fromarray((q * 255).round().clip(0, 255).astype(np.uint8)).save(OUT / 'esterno_facciata_ril.webp', quality=88, method=6)

d = np.array(Image.open(G / 'stucco_diff.jpg').convert('L')).astype(np.float32) / 255; nn = np.array(Image.open(G / 'stucco_nor_gl.jpg').convert('RGB')).astype(np.float32) / 255
# il bordo si ripete: la sfocatura gira attorno
t = np.pad(d, 128, mode='wrap'); t = passa(t, 40)[128:-128, 128:-128]
q = np.dstack([nn[..., 0], nn[..., 1], np.clip(.5 + t * 1.6, 0, 1)])
Image.fromarray((q * 255).round().astype(np.uint8)).save(OUT / 'esterno_grana.webp', quality=88, method=6)
for p in ('esterno_facciata', 'esterno_facciata-tel', 'esterno_facciata_ril', 'esterno_grana'): print(p, Image.open(OUT / (p + '.webp')).size, (OUT / (p + '.webp')).stat().st_size // 1024, 'KB')
