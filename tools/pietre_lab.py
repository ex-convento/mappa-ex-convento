"""Pietre dei tavoli del Laboratorio, disegnate (giro 135) guardando le foto di Francesco: nessun punto viene dalle foto.
Uso: python3 tools/pietre_lab.py prova/texture     → lab_marmo, lab_granito (onde beige), lab_granito_scuro (nero e rosa), lab_granito_fine (sale e pepe), lab_giallina
Tutte si ripetono senza giunte: il rumore nasce nelle frequenze (FFT) e le deformazioni girano attorno ai bordi."""
import sys, numpy as np
from PIL import Image
OUT = sys.argv[1]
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

def marmo(N=1024):
    """Carrara: bianco appena caldo, vene grigie sottili quasi tutte in un verso, che si aprono, si uniscono e spariscono"""
    wx, wy = rumore(N, 1, .40, 2.6) * N * .022 + rumore(N, 2, .05) * N * .0024 + rumore(N, 7, .012) * N * .0009, rumore(N, 3, .4, 2.6) * N * .02 + rumore(N, 4, .04) * N * .0030 + rumore(N, 5, .012) * N * .0010
    im = np.ones((N, N, 3)) * [.885, .875, .855]
    nube = sposta(rumore(N, 6, .35, 1.6, .45, 1.2), wx, wy); im = mix(im, [.80, .80, .79], sm(-.3, 2.2, nube) * .75)
    def vene(seme, lam, larg, forza, soglia, sx=.17):
        n = sposta(rumore(N, seme, lam, 3.0, sx, 1.), wx, wy); gy, gx = np.gradient(n); g = np.hypot(gx, gy) + 1e-3
        d = np.abs(n) / g; dove = sm(soglia, soglia + 1.1, rumore(N, seme + 50, .13, 1.8, .4, 1.)); w = larg * (.25 + .7 * dove + .55 * np.abs(rumore(N, seme + 70, .025)))
        return np.exp(-(d / w) ** 1.5) * dove * forza, np.exp(-(d / (w * 5)) ** 1.2) * dove * forza
    for s, l, w, f, t in ((11, .30, 1.5, .95, -.35), (12, .19, 1.05, .85, -.3), (13, .12, .8, .7, -.15), (15, .07, .6, .5, -.1)):
        v, alone = vene(s, l, w, f, t); im = mix(im, [.66, .665, .68], alone * .26); im = mix(im, [.39, .395, .42], v * .82)
    v, a = vene(14, .20, .8, .6, .3, .8); im = mix(im, [.38, .38, .41], v)   # poche vene di traverso legano le altre
    n = rumore(N, 21, .035, 2.4, .6, 1.); im = mix(im, [.50, .51, .53], sm(2.5, 3.3, n) * .75); im *= 1 + rumore(N, 22, .006)[..., None] * .008
    salva(im, 'lab_marmo', 78)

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
    """zona mista: fondo beige-rosato a grana fine, onde grigie"""
    onde, wx, wy = flusso(N, 101, .085); a, b = onde(103, .24, .14), onde(104, .085, .2); g, h = grani(N, 105, 2.4), grani(N, 106, 4.2)
    im = np.ones((N, N, 3)) * [.735, .675, .595]; im = mix(im, [.80, .75, .68], sm(.62, .7, g)); im = mix(im, [.60, .51, .43], sm(.80, .84, h) * .8)
    k = sm(-.6, 1.9, a * .8 + b * .6 + (g - .5) * .9); im = mix(im, [.53, .505, .485], k * (.3 + .45 * (g > .3))); nero = (h < .03 + .13 * k) & (g > .3); im = mix(im, [.30, .285, .28], nero * .75)
    im = mix(im, [.80, .63, .52], sm(1.0, 2.0, onde(107, .12)) * .5 * (1 - k)); salva(im, 'lab_granito', 60)
def granito_scuro(N=768):
    """zona gesso: nero e grigio a fiamme, vene rosa e chiazze crema, tutto a cristalli"""
    onde, wx, wy = flusso(N, 201, .075, .33); a, b, c = onde(203, .09, .18), onde(204, .03, .22), onde(205, .13, .3); g, h = grani(N, 206, 2.6), grani(N, 207, 4.6)
    im = np.ones((N, N, 3)) * [.155, .16, .165]; k = np.clip(.42 + .24 * a + .17 * b, .04, .96); im = mix(im, [.47, .475, .46], (g < k * .95) * .9); im = mix(im, [.70, .69, .65], ((h < k * .35) & (g > .4)) * .85)
    r = sm(.9, 1.9, c + b * .3); im = mix(im, [.66, .45, .36], r * (g > .25) * .8); q = sm(1.75, 2.4, onde(208, .06, .5)); im = mix(im, [.78, .77, .66], q * (h > .2) * .8)
    im = mix(im, [.07, .07, .075], ((h > .90) & (a < .6)) * .85); salva(im, 'lab_granito_scuro', 60)
def granito_fine(N=512):
    """sale e pepe: cristalli grigi, azzurrini, rosati e neri"""
    g, h = grani(N, 301, 5.2), grani(N, 302, 8.5); im = np.ones((N, N, 3)) * [.60, .60, .60]
    for lo, hi, c in ((0, .22, [.76, .74, .71]), (.22, .40, [.48, .50, .53]), (.40, .55, [.66, .58, .53]), (.55, .72, [.55, .56, .57])): im = mix(im, c, ((g >= lo) & (g < hi)) * .9)
    im = mix(im, [.17, .17, .19], (h > .80) * .9); im = mix(im, [.84, .82, .79], (h < .07) * .8); im *= 1 + rumore(N, 303, .004)[..., None] * .03; salva(im, 'lab_granito_fine', 64)
def giallina(N=512):
    """argilla e grès: crema giallo a macchioline ocra e brune"""
    g, h = grani(N, 401, 4.5), grani(N, 402, 9); im = np.ones((N, N, 3)) * [.80, .74, .60]; im *= 1 + rumore(N, 403, .2)[..., None] * .025
    im = mix(im, [.90, .85, .71], sm(.6, .7, g) * .8); im = mix(im, [.70, .575, .375], ((h > .74) & (g < .7)) * .75); im = mix(im, [.46, .37, .26], ((h > .955)) * .7); salva(im, 'lab_giallina', 74)
marmo(); granito(); granito_scuro(); granito_fine(); giallina()
