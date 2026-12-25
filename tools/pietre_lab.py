"""Pietre dei tavoli del Laboratorio, disegnate (giro 135) guardando le foto di Francesco: nessun punto viene dalle foto.
Uso: python3 tools/pietre_lab.py prova/texture [marmo granito …]     → lab_marmo, lab_granito (onde beige), lab_granito_scuro (nero e rosa), lab_granito_fine (sale e pepe), lab_giallina
Tutte si ripetono senza giunte: il rumore nasce nelle frequenze (FFT) e le deformazioni girano attorno ai bordi."""
import sys, numpy as np
from PIL import Image
OUT = sys.argv[1] if len(sys.argv) > 1 else '.'
def rumore(N, seme, lam, esp=1.7, sx=1., sy=1., lmin=0):
    """rumore periodico: lunghezze d'onda attorno e sotto lam (frazione del lato); sx, sy allungano le forme"""
    r = np.random.default_rng(seme); f = np.fft.fftfreq(N) * N; fx, fy = np.meshgrid(f * sx, f * sy); k = np.hypot(fx, fy); k0 = 1 / lam
    a = np.where(k > 0, 1 / (1 + (k / k0) ** 2) ** (esp / 2 + .5), 0) * np.where(k < k0 * .5, k / (k0 * .5 + 1e-9), 1)
    if lmin: a *= np.exp(-(k * lmin) ** 2)
    z = np.fft.ifft2(np.fft.fft2(r.standard_normal((N, N))) * a).real; return (z - z.mean()) / z.std()
def sposta(a, dx, dy):
    """legge a nei punti spostati di dx, dy (in punti), girando attorno ai bordi"""
    N = a.shape[0]; y, x = np.mgrid[0:N, 0:N].astype(float); x = (x + dx) % N; y = (y + dy) % N; i, j = x.astype(int), y.astype(int); u, v = x - i, y - j; I, J = (i + 1) % N, (j + 1) % N
    if a.ndim == 3: u, v = u[..., None], v[..., None]
    return (a[j, i] * (1 - u) + a[j, I] * u) * (1 - v) + (a[J, i] * (1 - u) + a[J, I] * u) * v
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
mix = lambda a, b, t: a * (1 - t[..., None]) + np.asarray(b, float) * t[..., None]
def salva(im, nome, q):
    Image.fromarray((np.clip(im, 0, 1) * 255).round().astype(np.uint8)).save(f'{OUT}/{nome}.webp', quality=q, method=6)

def rete(N, seme, Mx, My, wx, wy, forza=.5):
    """vene come i bordi di cellule allungate: distanza dal bordo in punti e, per ogni bordo, un numero suo (0-1): così alcune vene sono nette, altre mancano"""
    r = np.random.default_rng(seme); jx, jy = r.random((My, Mx)) * .92, r.random((My, Mx)) * .92; nome = r.random((My, Mx)); y, x = np.mgrid[0:N, 0:N].astype(float)
    x, y = (x + wx) / N * Mx, (y + wy) / N * My; k = N / Mx, N / My; P = []
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            i, j = np.floor(x).astype(int) + a, np.floor(y).astype(int) + b; p, q = i % Mx, j % My; dx, dy = (i + jx[q, p] - x) * k[0] * forza, (j + jy[q, p] - y) * k[1]; P.append((dx, dy, nome[q, p]))
    D = np.stack([dx * dx + dy * dy for dx, dy, _ in P]); m = D.argmin(0); pr = lambda c: np.take_along_axis(np.stack([q[c] for q in P]), m[None], 0)[0]; ax, ay, an = pr(0), pr(1), pr(2)
    bi = np.full((N, N), 1e9); num = np.zeros((N, N))
    for dx, dy, n in P:
        ex, ey = dx - ax, dy - ay; l = np.hypot(ex, ey); d = np.where(l > 1e-6, ((dx + ax) * ex + (dy + ay) * ey) / (2 * l + 1e-9), 1e9); o = d < bi; bi[o] = d[o]; num[o] = (np.abs(np.sin((an + n) * 91.7)) % 1)[o]
    return bi, num
def marmo(N=1024):
    """Carrara dei tavoli da lavoro (giro 161, dalle foto da vicino): fondo bianco sporco a nuvole lunghe, una rete di vene sottili quasi tutte in un verso, poche più scure e
    spezzate che la attraversano, macchiette grigie"""
    w1, w2 = rumore(N, 1, .35, 2.8) * N * .02, rumore(N, 3, .35, 2.8) * N * .016; f1, f2 = rumore(N, 2, .06, 2.) * N * .0022, rumore(N, 4, .06, 2.) * N * .0022; h1, h2 = rumore(N, 5, .012, 1.8) * N * .0008, rumore(N, 7, .012, 1.8) * N * .0008; wx, wy = w1 + f1 + h1, w2 + f2 + h2
    im = np.ones((N, N, 3)) * [.862, .855, .832]; lung = lambda s, lam, sx, e=1.8: sposta(rumore(N, s, lam, e, sx, 1.), wx, wy)
    im = mix(im, [.775, .778, .775], sm(-.2, 2.3, lung(6, .16, .4)) * .6); im = mix(im, [.72, .725, .73], sm(.5, 2.8, lung(9, .05, .2)) * .5); im = mix(im, [.90, .898, .885], sm(.3, 2.2, lung(8, .1, .35)) * .5)
    zona = sm(-.9, 1.3, rumore(N, 60, .2, 2., .5, 1.)); punt = sm(-1.2, .9, rumore(N, 61, .02, 1.8, .5, 1.))
    for s, Mx, My, larg, forza, c, tagl in ((11, 6, 26, 1.15, .62, [.42, .43, .45], .2), (12, 11, 54, .8, .5, [.48, .485, .50], .3), (13, 5, 11, 1.7, .75, [.34, .345, .37], .5), (14, 16, 24, .8, .42, [.48, .485, .50], .5), (15, 7, 40, 1., .6, [.42, .43, .45], .35)):
        d, n = rete(N, s, Mx, My, wx + (h1 * 3 + f1 * 1.5) * (s == 13), wy + (h2 * 3 + f2 * 1.5) * (s == 13), min(1., 1.6 * Mx / My)); q = sm(tagl, 1., n) * (.35 + .65 * punt) * (.35 + .65 * zona); im = mix(im, [.68, .685, .69], np.exp(-d / (larg * 4)) * q * .42); im = mix(im, c, np.exp(-(d / larg) ** 1.5) * q * forza * 1.25)
    m = sposta(rumore(N, 21, .02, 2.4, .5, 1.), wx, wy); im = mix(im, [.50, .505, .51], sm(2.55, 3.0, m) * .8); im = mix(im, [.80, .76, .66], sm(1.6, 3., rumore(N, 23, .12)) * .4); im *= 1 + rumore(N, 22, .005)[..., None] * .008
    salva(im, 'lab_marmo', 76)

def grani(N, seme, px):
    """grana cristallina: a ogni cristallo un numero tra 0 e 1 (cellule irregolari di circa px punti)"""
    M = max(1, int(N / px)); r = np.random.default_rng(seme); c = r.random((M, M)); jx, jy = r.random((M, M)) * .9, r.random((M, M)) * .9
    y, x = np.mgrid[0:N, 0:N] / N * M; bi = np.full((N, N), 9.); out = np.zeros((N, N))
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            i, j = np.floor(x).astype(int) + a, np.floor(y).astype(int) + b; p, q = i % M, j % M; d = (i + jx[q, p] - x) ** 2 + (j + jy[q, p] - y) ** 2; m = d < bi; bi[m] = d[m]; out[m] = c[q, p][m]
    return out
def flusso(N, seme, forza, lam=.45):
    """onde: strisce parallele piegate da un campo largo"""
    wx, wy = rumore(N, seme, lam, 2.6) * N * forza, rumore(N, seme + 1, lam, 2.6) * N * forza
    return lambda s, l, sx=.12: sposta(rumore(N, s, l, 1.9, sx, 1.), wx, wy), wx, wy
def granito(N=768):
    """zona mista (foto da vicino, giro 161): grana finissima beige rosata, onde grigie lunghe che seguono una corrente, macchioline scure in fila"""
    onde, wx, wy = flusso(N, 101, .13, .55); a, b, c = onde(103, .17, .1), onde(104, .05, .1), onde(108, .022, .12); g, h = grani(N, 105, 1.7), grani(N, 106, 2.6)
    im = np.ones((N, N, 3)) * [.655, .59, .495]; im = mix(im, [.765, .715, .63], sm(.55, .7, g) * .85); im = mix(im, [.53, .465, .40], sm(.0, .25, .3 - g) * .8)
    k = sm(-.5, 1.9, a * .75 + b * .6 + c * .45); im = mix(im, [.435, .42, .41], k * (.42 + .4 * (h > .35))); im = mix(im, [.30, .29, .29], ((h < .05 + .06 * k)) * .6)
    fila = sm(1.3, 2.2, onde(109, .2, .16)) * (h > .80); im = mix(im, [.30, .27, .26], fila * .8); im = mix(im, [.74, .56, .44], sm(1.5, 2.6, onde(107, .1)) * .5 * (1 - k)); salva(im, 'lab_granito', 62)
def granito_scuro(N=768):
    """zona gesso (foto da vicino, giro 161): nero e grigio verde a grana fine, fiamme morbide, vene salmone e chiazze crema, briciole di gesso"""
    onde, wx, wy = flusso(N, 201, .07, .42); a, b, c, e = onde(203, .16, .22), onde(204, .055, .16), onde(205, .15, .3), onde(209, .02, .2); g, h = grani(N, 206, 1.8), grani(N, 207, 2.8)
    im = np.ones((N, N, 3)) * [.185, .187, .18]; k = np.clip(.47 + .17 * a + .13 * b + .08 * e, .06, .93); im = mix(im, [.42, .43, .395], sm(-.22, .18, k - g) * .8); im = mix(im, [.60, .605, .55], sm(-.10, .08, k * .5 - h) * .6)
    r = sm(1.0, 2.6, c + b * .45 + e * .35); im = mix(im, [.60, .43, .34], sm(-.15, .15, r - .1 - g) * .66); q = sm(1.7, 2.5, onde(208, .08, .4) + e * .25); im = mix(im, [.74, .74, .62], sm(-.15, .15, q - h) * .8)
    im = mix(im, [.83, .81, .74], sm(2.9, 3.3, rumore(N, 210, .012, 2.2)) * .85); salva(im, 'lab_granito_scuro', 60)
def granito_fine(N=512):
    """sale e pepe: cristalli grigi, azzurrini, rosati e neri"""
    g, h = grani(N, 301, 5.2), grani(N, 302, 8.5); im = np.ones((N, N, 3)) * [.60, .60, .60]
    for lo, hi, c in ((0, .22, [.76, .74, .71]), (.22, .40, [.48, .50, .53]), (.40, .55, [.66, .58, .53]), (.55, .72, [.55, .56, .57])): im = mix(im, c, ((g >= lo) & (g < hi)) * .9)
    im = mix(im, [.17, .17, .19], (h > .80) * .9); im = mix(im, [.84, .82, .79], (h < .07) * .8); im *= 1 + rumore(N, 303, .004)[..., None] * .03; salva(im, 'lab_granito_fine', 64)
def giallina(N=512):
    """argilla e grès (foto da vicino, giro 161): crema giallo a grana fine, macchie ocra allungate, briciole grigie e rosate"""
    g, h = grani(N, 401, 1.8), grani(N, 402, 3.4); l = lambda s, lam, sx=.45: rumore(N, s, lam, 1.7, sx, 1.); im = np.ones((N, N, 3)) * [.80, .73, .55]; im *= 1 + rumore(N, 403, .25)[..., None] * .03
    im = mix(im, [.88, .81, .63], sm(.6, .75, g) * .6); im = mix(im, [.70, .57, .34], sm(.6, 2.0, l(404, .03)) * .7); im = mix(im, [.62, .47, .27], sm(1.6, 2.6, l(405, .016)) * .85)
    im = mix(im, [.46, .44, .40], (h > .993 - .03 * sm(.5, 2., l(406, .15))) * .7); im = mix(im, [.70, .55, .45], (h < .02) * .7); salva(im, 'lab_giallina', 74)
TUTTE = dict(marmo=marmo, granito=granito, granito_scuro=granito_scuro, granito_fine=granito_fine, giallina=giallina)
if __name__ == '__main__':
    for k in sys.argv[2:] or TUTTE: TUTTE[k]()
