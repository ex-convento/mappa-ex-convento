"""Facciata del convento (giri 192 e 195): colore, rilievo e grana del muro dalle foto di Francesco.

Uso: python3 tools/facciata_rilievo.py <esterno_facciata.webp del giro 66> <foto frontale del 27/12/2026> <foto di scorcio della finestra> <cartella con stucco_diff.jpg e stucco_nor_gl.jpg> [uscita, di serie prova/texture]
     (serve: pip install opencv-python-headless scipy). Dopo: python3 tools/intonaco_da_foto.py, che ne ritaglia la tessera per gli altri muri rosa.
- La foto frontale (1449 x 2576, nitida) copre dallo spigolo sul vicolo a 7,5 m; più in là, attorno alla finestra, i toni sono di quella del giro 66 (commit 5d55e51) e il
  disegno della pietra di quella di scorcio (una schermata: si usa solo il muro).
- Si toglie ciò che nella mappa è un oggetto: pluviale, cavo, matassa, sirena, palma, cornice del portone.
- Lo stucco è white_stucco_02 di Poly Haven (1K, CC0).
Escono: esterno_facciata.webp e -tel, esterno_facciata_ril.webp (rosso e verde = normale, blu = ruvido), esterno_grana.webp (rosso e verde = normale, blu = tono).
Le foto originali non vanno nel repository."""
import sys
from pathlib import Path
import numpy as np, cv2
from PIL import Image
from scipy.interpolate import RBFInterpolator
F, FOTO, SCORCIO, G = *sys.argv[1:4], Path(sys.argv[4]); OUT = Path(sys.argv[5] if len(sys.argv) > 5 else 'prova/texture')
im = cv2.cvtColor(np.array(Image.open(F).convert('RGB')), cv2.COLOR_RGB2BGR); H, W = im.shape[:2]; K = W / 9.92
X, Y = np.meshgrid(np.arange(W), np.arange(H)); a, y = X / K, 8.27 * (1 - Y / H)

def copri(im, m, dx, dy=0):
    """rimpiazza la zona m con il muro accanto, spostato di dx punti, con l'orlo sfumato e lo stesso tono"""
    src = cv2.warpAffine(im, np.float32([[1, 0, -dx], [0, 1, -dy]]), (W, H), borderMode=cv2.BORDER_REFLECT_101)
    w = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 7)[..., None]; return (im * (1 - w) + src * w).astype(np.uint8)

vecchia = im.copy(); py = lambda v: 8.27 * (1 - v / 1707); pa = lambda v: v / 2048 * 9.92
# --- la foto frontale: [x, y nella foto, a, y sul muro]
P = [(250, 333, 0, 8.27), (700, 343, 2.95, 8.27), (1140, 350, 5.61, 8.27), (1449, 353, 7.53, 8.27), (249, 430, 0, py(131)), (700, 434, 2.95, py(133.5)), (1140, 440, 5.61, py(136)), (1449, 444, 7.53, py(137)),
     (247, 460, 0, py(181)), (700, 468, 2.95, py(184)), (1140, 475, 5.61, py(187)), (1449, 478, 7.53, py(188.5)), (1140, 511, 5.61, py(238)), (1234, 512, 6.20, py(240)), (1328, 513, 6.80, py(242)), (1420, 515, 7.37, py(244)),
     (234, 700, 0, 5.80), (220, 960, 0, 4.12), (207, 1200, 0, 2.56), (197, 1420, 0, 1.20), (188, 1592, 0, .22), (250, 668, .12, py(456)), (755, 672, 3.34, 5.95),
     (1163, 692, 5.66, py(505)), (1170, 745, 5.66, py(572)), (1187, 1600, 5.75, .10), (1363, 818, 6.95, py(681)), (1035, 1438, 4.926, py(1464)), (1002, 1470, 4.735, py(1498)), (1113, 1470, 5.395, py(1500)),
     (425, 1610, 1.48, .12), (428, 1400, 1.48, 1.31), (432, 1200, 1.48, 2.52), (953, 1610, 4.42, .12), (951, 1400, 4.42, 1.31), (950, 1200, 4.42, 2.52), (508, 1017, 1.91, 3.76), (690, 943, 2.95, 4.20), (872, 1017, 3.99, 3.76),
     (1449, 1640, 7.55, 0), (1300, 1400, 6.5, 1.31), (1449, 1400, 7.5, 1.31), (1449, 1000, 7.52, 3.86)]
P = np.array(P, float); foto = cv2.imread(FOTO)
f = RBFInterpolator(P[:, 2:], P[:, :2], kernel='thin_plate_spline', smoothing=1e-3)
g = 16; m = f(np.stack([a[::g, ::g].ravel(), y[::g, ::g].ravel()], 1)).reshape(*a[::g, ::g].shape, 2).astype(np.float32)
mx, my = (cv2.warpAffine(m[..., i], np.float32([[g, 0, 0], [0, g, 0]]), (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE) for i in (0, 1))
nuova = cv2.remap(foto, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT_101)
if '--grezza' in sys.argv: cv2.imwrite('/tmp/l/grezza.png', nuova)
lin = lambda x: (x.astype(np.float32) / 255) ** 2.2
z = (a > 6.1) & (a < 6.8) & (y > 1.3) & (y < 6.8); v = np.median(lin(vecchia)[z], 0) / np.median(lin(nuova)[z], 0)
k = np.array([.80, .755, .89], np.float32)      # tono: tra il sole della foto nuova e il cielo coperto della vecchia, che si adegua
vecchia = (np.clip(lin(vecchia) * k / v, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)
nuova = (np.clip(lin(nuova) * k, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)
def zona(a0, y0, a1, y1): return (a > a0) & (a < a1) & (y > y0) & (y < y1)
def linea(im, pts, mezza, giu):
    """un filo: si copre con il muro poco più sotto"""
    m = np.zeros((H, W), np.uint8); q = f_inv(pts); cv2.polylines(m, [np.round(q).astype(np.int32)], False, 1, int(2 * mezza * K)); src = np.roll(im, -int(giu * K), 0)
    w = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.5)[..., None]; return (im * (1 - w) + src * w).astype(np.uint8)
inv = RBFInterpolator(P[:, :2], P[:, 2:], kernel='thin_plate_spline', smoothing=1e-3)
f_inv = lambda pts: (lambda q: np.stack([q[:, 0] * K, (1 - q[:, 1] / 8.27) * H], 1))(inv(np.array(pts, float)))
nuova = linea(nuova, [(250, 484), (420, 491), (560, 505), (780, 522), (1040, 533), (1449, 523)], .055, .13)
nuova = linea(nuova, [(250, 466), (420, 478), (560, 490), (780, 505), (1040, 512), (1449, 512)], .05, .24)
nuova = copri(nuova, zona(.20, 6.05, .95, 7.34), int(.86 * K)); nuova = copri(nuova, zona(5.34, .0, 5.97, 5.98), int(.66 * K)); nuova = copri(nuova, zona(6.62, 4.50, 7.14, 5.25), 0, int(1.18 * K)); nuova = copri(nuova, zona(-1, 6.55, .16, 7.36), int(.45 * K)); nuova = copri(nuova, X < 14, 24)
nuova = copri(nuova, zona(4.55, -.1, 6.0, 1.06), int(1.45 * K))
# il contorno del portone: il muro continua a specchio da fuori verso dentro
alto = y > 2.72; r = np.where(alto, np.hypot(a - 2.95, y - 2.72), np.abs(a - 2.95)); lim = np.where(alto, 1.56, 1.55)
q = np.where((r < lim) & (r > .9), (2 * lim - r) / np.maximum(r, .3), 1); a2 = 2.95 + (a - 2.95) * q; y2 = np.where(alto, 2.72 + (y - 2.72) * q, y)
nuova = cv2.remap(nuova, (a2 * K).astype(np.float32), ((1 - y2 / 8.27) * H).astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT_101)
# zona della finestra dalla vecchia, senza il cavo; la cassetta del gas pure (nella foto nuova la copre la palma)
s = cv2.imread(SCORCIO); e = s.shape[1] / 923
Q = np.array([(210, 828, 7.90, 3.71), (286, 807, 8.83, 3.71), (287, 1000, 8.83, 2.16), (210, 1007, 7.90, 2.16), (83, 568, 5.61, 7.12), (187, 500, 7.37, 7.11), (273, 443, 8.54, 7.10), (384, 370, 9.73, 7.09),
     (150, 717, 6.95, 4.97), (72, 681, 5.66, 5.82), (455, 1313, 9.92, 0), (56, 1232, 5.75, .05), (441, 820, 9.92, 3.72)], float)
M, _ = cv2.findHomography(Q[:, 2:] * [K, -H / 8.27] + [0, H], Q[:, :2] * e, cv2.RANSAC, 9); print('scorcio, scarti in punti', np.abs(cv2.perspectiveTransform((Q[:, 2:] * [K, -H / 8.27] + [0, H])[None], M)[0] - Q[:, :2] * e).max(1).round(1))
s = lin(cv2.warpPerspective(s, M, (W, H), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REFLECT_101))
if '--grezza' in sys.argv: cv2.imwrite('/tmp/l/scorcio.png', np.clip(s, 0, 1) ** (1 / 2.2) * 255)
# via il cavo dalla vecchia; poi toni larghi suoi, disegno fine dello scorcio
vecchia = np.where((np.abs(y - 7.20) < .055)[..., None], np.roll(vecchia, -int(.12 * K), 0), vecchia); lar = lambda x: cv2.GaussianBlur(x, (0, 0), 17)
fine = np.clip(s / (lar(s) + .01), .35, 1.9); fine = np.repeat(.42 + .58 * fine @ np.float32([[.2], [.5], [.3]]), 3, 2)
libera = cv2.GaussianBlur((zona(6.4, .04, 9.86, 7.05) & ~zona(7.80, 2.02, 8.93, 3.80)).astype(np.float32), (0, 0), 6)[..., None]
vecchia = lin(vecchia); vecchia = vecchia * (1 - libera) + libera * (lar(vecchia) * .75 + vecchia * .25) * fine
z = (a > 7.0) & (a < 7.65) & (y > 1.6) & (y < 6.6); vecchia *= np.median(lin(nuova)[z], 0) / np.median(vecchia[z], 0); vecchia = (np.clip(vecchia, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)
m = (y > 7.37)[..., None]; vecchia = np.where(m, np.roll(nuova, int(3.0 * K), 1), vecchia)      # copertina e marcapiano: il tratto nitido, ripetuto
w = np.clip((a - 6.95) / .6, 0, 1); w = np.maximum(w * w * (3 - 2 * w), cv2.GaussianBlur(zona(4.72, .47, 5.41, 1.02).astype(np.float32), (0, 0), 1)).astype(np.float32)[..., None]
im = (nuova * (1 - w) + vecchia * w).astype(np.uint8)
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
