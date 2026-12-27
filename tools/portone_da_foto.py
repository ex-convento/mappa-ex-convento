"""Portone e arco di pietra della facciata dalle foto di Francesco del 27 dicembre 2026 (giro 191).

Uso: python3 tools/portone_da_foto.py <foto da vicino> <foto con l'arco> [cartella di uscita, di serie prova/texture]
     (serve: pip install opencv-python-headless scipy)

Raddrizza le due foto sulle misure della mappa e le mette in un'immagine sola: dentro il vano le ante (foto da vicino), attorno la pietra (foto con l'arco).
Coordinate: a = metri dallo spigolo sul vicolo verso la chiesa, y = quota. L'immagine copre a da A0 a A1 e y da 0 a Y1.
- Dove c'è l'ombra dell'arco e dove la foto non arriva (cima, orlo destro) il legno continua a specchio lungo le doghe.
- In basso a destra il marmo copriva lo stipite: la pietra continua a specchio da sopra.
Escono esterno_portone.webp (colore) e esterno_portone_ril.webp (rilievo: rosso e verde = normale, blu = quanto è ruvido).
Le foto originali non vanno nel repository."""
import sys
from pathlib import Path
import numpy as np, cv2
from scipy.interpolate import RBFInterpolator, PchipInterpolator

A0, A1, Y1, PX = 1.40, 4.50, 4.36, 452
W, H = round((A1 - A0) * PX), round(Y1 * PX)
C, R, YS = 2.95, 1.17, 2.72                    # vano: centro, raggio, quota dell'imposta
P0 = C - R
lin = lambda x: np.where(x <= .04045, x / 12.92, ((x + .055) / 1.055) ** 2.4)
srgb = lambda x: np.where(x <= .0031308, x * 12.92, 1.055 * np.clip(x, 0, None) ** (1 / 2.4) - .055)
aa, yy = np.meshgrid(A0 + (np.arange(W) + .5) / PX, Y1 - (np.arange(H) + .5) / PX)

def ante(foto):
    """linee verticali (orli delle ante) e righe (zoccolo, traversa, finestrella) lette sulla foto a 1450 x 2576"""
    k = foto.shape[1] / 1450
    v = np.array([0, .22, .9, 2.01, 2.65, 3.0, 3.89]); xl = [0, .274, .5128, .7521, 1]
    X = np.array([[-52, 390, 748, 1119, 1567], [-46, 397, 752, 1121, 1568], [-28, 417, 764, 1124, 1569], [5, 437, 774, 1124, 1571],
                  [22, 451, 784, 1130, 1578], [31, 458, 790, 1133, 1581], [45, 470, 797, 1139, 1586]], float)
    yb = np.array([[2423, 2432, 2445, 2448, 2457], [2287, 2295, 2300, 2305, 2314], [1812, 1815, 1816, 1814, 1812], [1074, 1072, 1066, 1055, 1045],
                   [607, 604, 600, 597, 588], [372, 370, 368, 365, 354], [-55, -57, -60, -62, -65]], float)
    # la finestrella vera è 5 cm più verso lo stipite di quella della mappa
    u, q = (aa - P0) / (2 * R), yy
    def griglia(M, righe, nodi):
        col = np.stack([PchipInterpolator(nodi, m)(np.clip(u[0], 0, 1)) for m in M])   # righe di riferimento x colonne
        return PchipInterpolator(righe, col, axis=0)(np.clip(q[:, 0], 0, 3.89))
    # sopra la traversa le ante sono altre: lì la finestrella si sposta con tutta la sua anta, e le doghe restano dritte
    s = np.array([1212, 1216, 1222, 1232, 1240, 1245, 1251]); d = np.array([1512, 1514, 1517, 1521, 1525, 1528, 1533])
    XA = np.column_stack([X[:, :4], s, d, X[:, 4]]); sopra = yy > 2.012
    mx = np.where(sopra, griglia(XA, v, [0, .274, .5128, .7521, .790, .957, 1]), griglia(X, v, xl)).astype(np.float32) * k
    my = griglia(yb, v, xl).astype(np.float32) * k
    # l'ultima doga a destra non è nella foto: si ripete quella accanto, scalata in altezza
    fuori = mx > foto.shape[1] - 10 * k; mx = np.where(fuori, mx - 141 * k, mx).astype(np.float32); my = np.where(fuori & (yy > .24) & (yy < 1.98), my - 60 * k * np.sin(yy * 1.6), np.where(fuori & (yy > 2.05), my - 45 * k, my)).astype(np.float32)
    im = cv2.remap(foto, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT_101)
    ok = (mx > 4) & (mx < foto.shape[1] - 6) & (my > 4)
    return im, ok

def pietra(foto):
    """la cornice: orlo interno ed esterno (filo davanti) letti sulla foto a 1450 x 2576"""
    k = foto.shape[1] / 1450
    B = .30                                    # larghezza della cornice nella mappa
    dentro = [(205, 2085, P0, 0), (215, 1700, P0, .72), (222, 1350, P0, 1.55), (229, 1010, P0, 2.60), (232, 940, P0, 2.80)]
    fuori = [(78, 2090, P0 - B, 0), (95, 1700, P0 - B, .72), (110, 1350, P0 - B, 1.55), (122, 1010, P0 - B, 2.60), (128, 940, P0 - B, 2.80)]
    dentro += [(1258, 2095, C + R, 0), (1254, 1700, C + R, .72), (1249, 1350, C + R, 1.55), (1243, 962, C + R, 2.60), (1240, 893, C + R, 2.80)]
    fuori += [(1378, 2100, C + R + B, 0), (1372, 1700, C + R + B, .72), (1367, 1350, C + R + B, 1.55), (1364, 962, C + R + B, 2.60), (1362, 893, C + R + B, 2.80)]
    # l'arco: punti a tre angoli per lato e in chiave (dentro e fuori)
    def g(t, r): return C - r * np.cos(np.radians(t)), YS + r * np.sin(np.radians(t))
    for t, i, o in [(30, (300, 742), (190, 688)), (60, (478, 582), (400, 495)), (90, (728, 499), (728, 398)), (120, (985, 556), (1050, 455)), (150, (1186, 738), (1290, 655)), (166, (1229, 815), (1343, 768))]:
        dentro.append((*i, *g(t, R))); fuori.append((*o, *g(t, R + B)))
    D = np.array(dentro + fuori, float)
    f = RBFInterpolator(D[:, 2:], D[:, :2] * k, kernel='thin_plate_spline', smoothing=1e-4)
    passo = 8; q = np.stack([aa[::passo, ::passo].ravel(), yy[::passo, ::passo].ravel()], 1)
    m = f(q).reshape(*aa[::passo, ::passo].shape, 2).astype(np.float32)
    M = np.array([[passo, 0, (passo - 1) / 2 * 0], [0, passo, 0]], np.float32)
    mx, my = (cv2.warpAffine(m[..., i], M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE) for i in (0, 1))
    return cv2.remap(foto, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT_101)

def specchia_su(im, ok):
    """sopra l'ultimo punto da rifare di ogni colonna il legno continua a specchio, avanti e indietro, senza mai pescare la traversa o lo sportello"""
    out = im.copy(); fine = round((Y1 - 2.05) * PX)
    for x in range(im.shape[1]):
        no = np.flatnonzero(~ok[:fine, x])
        if not len(no): continue
        t = no[-1] + 1; u = (aa[0, x] - P0) / (2 * R)
        n = (round((Y1 - 3.0) * PX) if u < .25 and t < round((Y1 - 3.05) * PX) else fine) - t
        k = np.arange(1, t + 1) % (2 * n); k = np.where(k >= n, 2 * n - 1 - k, k); out[:t, x] = im[t + k[::-1], x]
    return out

def in_ombra(L, vano):
    """l'ombra dell'arco in alto: la zona scura attaccata alla cima del vano, con un margine per la penombra"""
    l = L @ np.array([.07, .72, .21], np.float32)
    m = cv2.medianBlur((np.clip(srgb(l), 0, 1) * 255).astype(np.uint8), 41).astype(np.float32) / 255
    z = cv2.morphologyEx(((m < .285) & (yy > 2.6)).astype(np.uint8), cv2.MORPH_OPEN, np.ones((15, 15), np.uint8))
    n, lab = cv2.connectedComponents(z); z = np.isin(lab, list(set(np.unique(lab[(yy > 3.3) & vano])) - {0})).astype(np.uint8)
    return cv2.dilate(z, np.ones((29, 29), np.uint8)) > 0

def rilievo(h, forza):
    gx, gy = cv2.Sobel(h, cv2.CV_32F, 1, 0, ksize=3) / 8, cv2.Sobel(h, cv2.CV_32F, 0, 1, ksize=3) / 8
    n = np.dstack([-gx * forza, gy * forza, np.ones_like(h)]); return n / np.linalg.norm(n, axis=2, keepdims=True)
passa_alto = lambda x, s: x - cv2.GaussianBlur(x, (0, 0), s)

if __name__ == '__main__':
    vic, arco = (cv2.imread(p).astype(np.float32) / 255 for p in sys.argv[1:3])
    out = Path(sys.argv[3] if len(sys.argv) > 3 else 'prova/texture')
    vano = (np.abs(aa - C) < R) & ((yy < YS) | (np.hypot(aa - C, yy - YS) < R))
    # --- legno
    L, _ = ante(vic); L = lin(np.clip(L, 0, 1)).astype(np.float32); l = L @ np.array([.07, .72, .21], np.float32)
    sasso = (cv2.GaussianBlur(l, (0, 0), 5) > .3) & (yy > 2.72) & (np.hypot(aa - C, yy - YS) > R - .33) & ((yy > 3.05) | (aa < P0 + .04) | (aa > C)); sasso = cv2.dilate(sasso.astype(np.uint8), np.ones((41, 41), np.uint8)) > 0
    sasso |= in_ombra(L, vano) | (yy > 3.75)
    sasso |= (yy > 2.62) & (aa > P0 + .765 * 2 * R)      # attorno alla finestrella, che nella mappa è aperta
    L = specchia_su(L, ~sasso)
    L *= np.array([.74, .625, .60], np.float32)
    # --- pietra
    P = lin(np.clip(pietra(arco), 0, 1)).astype(np.float32)
    y0 = round((Y1 - .50) * PX); x0 = round((C + R - A0) * PX); n = H - y0; P[y0:, x0:] = P[y0 - n:y0, x0:][::-1]
    cor = (np.hypot(aa - C, yy - YS) > R + .04) & (np.hypot(aa - C, yy - YS) < R + .24) & (yy > YS); m = np.median(P[cor], 0)
    P *= np.array([.40, .545, .63], np.float32) / m      # crema della leccese, senza la dominante della foto
    im = np.where(vano[..., None], L, P)
    cv2.imwrite(str(out / 'esterno_portone.png'), np.clip(srgb(im), 0, 1) * 255)
    # --- rilievo: solchi e fessure scuri = bassi; dove la vernice è saltata il legno è chiaro ma più basso
    s = srgb(np.clip(im, 0, 1)).astype(np.float32); g = s @ np.array([.1, .6, .3], np.float32)
    sat = (s.max(2) - s.min(2)) / (s.max(2) + 1e-3); nudo = np.clip((g - cv2.GaussianBlur(g, (0, 0), 30) - .05) / .12, 0, 1) * np.clip((.62 - sat) / .25, 0, 1)
    hl = np.minimum(passa_alto(g, 18), .05) - .10 * cv2.GaussianBlur(nudo, (0, 0), 1); hp = passa_alto(g, 22)
    N = np.where(vano[..., None], rilievo(cv2.GaussianBlur(hl.astype(np.float32), (0, 0), 1.0), 26), rilievo(cv2.GaussianBlur(hp.astype(np.float32), (0, 0), 1.2), 22))
    ruv = np.where(vano, .62 + .3 * nudo + .25 * np.clip(-passa_alto(g, 18) / .1, 0, 1), .93)
    q = np.dstack([ruv, N[..., 1] * .5 + .5, N[..., 0] * .5 + .5]); q = cv2.resize(q.astype(np.float32), (W // 2, H // 2), interpolation=cv2.INTER_AREA)
    cv2.imwrite(str(out / 'esterno_portone_ril.png'), np.clip(q, 0, 1) * 255)
    from PIL import Image
    for f, qual in (('esterno_portone', 84), ('esterno_portone_ril', 88)):
        a = Image.open(out / (f + '.png')).convert('RGB'); a.save(out / (f + '.webp'), quality=qual, method=6); (out / (f + '.png')).unlink(); print(f, a.size, (out / (f + '.webp')).stat().st_size // 1024, 'KB')
