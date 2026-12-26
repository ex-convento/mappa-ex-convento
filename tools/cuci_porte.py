"""Cuce la luce dei pavimenti attorno alle porte tra Laboratorio, Deposito e Studio (giro 154).
Ogni sala ha la sua luce, regolata per conto suo: sul filo del muro i due pavimenti non combaciavano e la soglia sembrava in ombra. Qui si misura quanto sono chiari i due lati lungo ogni porta
e la differenza si spalma: sale nella sala più scura, scende un po' nell'altra, e svanisce in un metro o due.
Uso, dopo tools/luce_sala.js delle tre sale: python3 tools/cuci_porte.py cartella_laboratorio cartella_deposito cartella_studio [cartella delle texture]"""
import sys, re, json, subprocess
import numpy as np
from PIL import Image
RADICE = __file__.rsplit('/', 2)[0] if '/' in __file__ else '..'
STANZE = RADICE + '/prova/stanze/'; OUT = sys.argv[4] if len(sys.argv) > 4 else RADICE + '/prova/texture'
LU = np.array([.2126, .7152, .0722])
# forza: SERA di sera nella pagina; mondo: dalla sala alla mappa (lo Studio è girato di mezzo giro)
SALE = {'laboratorio': dict(q=3.166, forza=2.3), 'deposito': dict(q=3.45, forza=2.6), 'studio': dict(q=2.88, forza=2.3, gira=(-9.2, -.52))}
# porte in coordinate della mappa: asse perpendicolare al muro, filo del muro del Laboratorio, verso dell'altra sala, da-a lungo il muro
PORTE = [('studio', 'x', -5.95, -1, -1.42, -.13), ('deposito', 'z', 2.45, 1, -4.02, -3.02), ('deposito', 'z', 2.45, 1, 2.475, 3.725)]
S, S1 = lambda g: .6 * g / (g + .45), lambda r: .45 * r / (.6 - r)              # luceS e il suo contrario (curva 'sera' di luceFaretti)
G, G1 = lambda v: 2.3 * v / (v + .65) + .06, lambda a: .65 * (a - .06) / (2.36 - a)   # luceG (curva 'giorno')
liscio = lambda x: np.clip(x, 0, 1) ** 2 * (3 - 2 * np.clip(x, 0, 1))
class Sala:
    def __init__(s, nome, D):
        s.nome, s.__dict__ = nome, {**SALE[nome], 'nome': nome, 'D': D}
        c = json.load(open(D + '/carte.json')); s.im = np.load(D + '/carta.npy'); s.file = c['nome']; s.H = c['lato'][1]
        K = json.loads(subprocess.run(['node', '--input-type=module', '-e', "const L=await import(process.argv[1]);console.log(JSON.stringify(L.CARTE.map(c=>[c.o,c.w,c.h,c.n])))", __import__('os').path.abspath(f'{D}/{nome}_luce.js')], capture_output=True, text=True, check=True).stdout)
        i = next(i for i, k in enumerate(K) if k[3] == [0, 1, 0] and k[0][1] < .01); o, w, h, _ = K[i]; x, y, W, H = c['carte'][i]; s.r = (x, y, W, H)
        X, Z = np.meshgrid(o[0] + np.arange(W) / (W - 1) * w, o[2] + np.arange(H) / (H - 1) * h)
        t = open(STANZE + nome + '.js').read(); s.dir = np.zeros(X.shape)
        for a, b, ax, az, *f in eval(re.search(r'FARETTI=(\[\[[\s\S]*?\]\]);', t)[1]):   # luce diretta: la stessa formula di luceFaretti
            d = np.array([-np.sin(az), -np.cos(ax) * np.cos(az), np.sin(ax)]); d /= np.linalg.norm(d); L = np.array([a, s.q, b]) + d * .1
            v = [L[0] - X, L[1], L[2] - Z]; r = np.sqrt(v[0] ** 2 + v[1] ** 2 + v[2] ** 2); k = liscio((-(v[0] * d[0] + v[1] * d[1] + v[2] * d[2]) / r - np.cos(.95)) / (np.cos(.3) - np.cos(.95)))
            s.dir += k * v[1] / r / (r * r + 1) * (f[0] if f else 1)
        g = s.__dict__.get('gira'); s.X, s.Z = (g[0] - X, g[1] - Z) if g else (X, Z)   # nella mappa
        s.giu = np.zeros(X.shape); s.sera = np.zeros(X.shape)
    def banda(s, k): x, y, W, H = s.r; return s.im[k * s.H + y:k * s.H + y + H, x:x + W]
    def luci(s): return G((s.banda(0) @ LU) / .7), (S((s.banda(1) @ LU) ** 2) + s.dir * s.banda(2)[..., 0]) * s.forza
    def applica(s):
        for k, piu, f, f1, scala, esp in ((0, s.giu, G, G1, .7, 1), (1, s.sera / s.forza, S, S1, 1, .5)):
            b = s.banda(k); l = np.maximum(b @ LU, 1e-4); v = (l / scala) ** (1 / esp); n = np.clip(f1(np.clip(f(v) + piu, .07 if k == 0 else .005, 1.4 if k == 0 else .42)), 1e-5, None); b *= (scala * n ** esp / l)[..., None]
        x, y, W, H = s.r
        for k in range(3):   # il punto di margine attorno alla carta
            q = s.im[k * s.H + y - 1:k * s.H + y + H + 1, x - 1:x + W + 1]; q[0], q[-1] = q[1], q[-2]; q[:, 0], q[:, -1] = q[:, 1], q[:, -2]
    def salva(s):
        im = np.clip(s.im, 0, 1) * 255 + np.random.default_rng(1).uniform(-.5, .5, s.im.shape)
        Image.fromarray(im.round().clip(0, 255).astype(np.uint8)).save(f'{OUT}/{s.file}_luce.webp', quality=93, method=6)
Q = {n: Sala(n, d) for n, d in zip(SALE, sys.argv[1:4])}; lab = Q['laboratorio']
for altra, asse, filo, verso, a, b in PORTE:
    B = Q[altra]; T = np.linspace(a + .08, b - .08, 24)
    def lato(s, d0, d1):
        """media dei due valori lungo la porta, tra d0 e d1 metri dal filo del muro (positivi verso l'altra sala)"""
        P, L = (s.X, s.Z) if asse == 'x' else (s.Z, s.X); d = (P - filo) * verso; m = (d > d0) & (d < d1) & (L > a + .05) & (L < b - .05); g, e = s.luci(); return np.median(g[m]), np.median(e[m])
    gl, el = lato(lab, -.16, -.03); gb, eb = lato(B, .04, .20); el *= .9   # di giorno i faretti del Laboratorio sono più bassi: una via di mezzo
    print(altra, asse, 'giorno %.2f | %.2f' % (gl, gb), 'sera %.2f | %.2f' % (el, eb))
    for s, quota, raggio in ((B, .65, 1.9), (lab, -.35, 1.3)):
        P, L = (s.X, s.Z) if asse == 'x' else (s.Z, s.X); d = np.hypot(P - filo, np.maximum(0, np.maximum(a - L, L - b)))
        w = 1 - liscio(d / raggio); s.giu += w * quota * (gl - gb); s.sera += w * quota * (el - eb)
for s in Q.values(): s.applica(); s.salva(); print(s.file, 'cucita')
