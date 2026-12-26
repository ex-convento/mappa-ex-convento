#!/usr/bin/env python3
"""Muro a secco, intonaco consumato e terreno del giardino (giro 166), da materiali CC0 di Poly Haven.
Uso: python3 tools/muri_giardino.py <cartella con i _2k.jpg scaricati, nome_diff.jpg _disp.jpg _nor_gl.jpg _ao.jpg>
Scrive in prova/texture: giardino_muro.webp e giardino_muro_nor.webp (4 x 4 m: sotto roccia, sopra pietre a secco), giardino_intonaco.webp
(2,5 m; rosso intonaco, verde pietra sotto, blu quanto resiste l'intonaco), giardino_terra.webp (2,5 m); e il rilievo per la forma in
prova/stanze/giardino_rilievo.js (64 x 64 punti su 4 x 4 m)."""
import sys, base64
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter
D = sys.argv[1]; T = 'prova/texture/'; R = np.random.default_rng(166)
def leggi(n, k, w, h=None, L=False):
    im = Image.open(f'{D}/{n}_{k}.jpg'); im = im.convert('L' if L or k in ('disp', 'ao') else 'RGB').resize((w, h or w), Image.LANCZOS); return np.asarray(im, float) / 255
lum = lambda a: a @ np.array([.3, .5, .2]); sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def rumore(n, s): q = gaussian_filter(R.standard_normal((n, n)), s, mode='wrap'); return q / q.std()
def salva(a, f, q): Image.fromarray(np.clip(a * 255 + .5, 0, 255).astype(np.uint8)).save(T + f, quality=q, method=6)
piatta = lambda a, s: a - gaussian_filter(a, s, mode='wrap') + a.mean()   # toglie le macchie larghe: ripetute si riconoscono

# --- muro a secco: 4 m = 1024 punti; pietre sopra 1,25 m, roccia scavata sotto
N = 1024; pm = N / 4
sd, sh, sa, sn = leggi('stone_wall', 'diff', N), leggi('stone_wall', 'disp', N), leggi('stone_wall', 'ao', N), leggi('stone_wall', 'nor_gl', N)
rd, rh, ra, rn = (leggi('rock_face_03', k, N) for k in ('diff', 'disp', 'ao', 'nor_gl'))
wd, wh, wn = (np.tile(leggi('worn_rock_natural_01', k, N // 2), (2, 2) + (() if k == 'disp' else (1,))) for k in ('diff', 'disp', 'nor_gl'))
sl = lum(sd); sl = piatta(sl, 90) / sl.mean(); giunto = sm(.34, .72, sh)                       # giunti: dove la superficie è lontana
tinta = np.clip((sd / lum(sd)[..., None] - 1) * .30 + 1, .7, 1.3) * np.array([1.0, .975, .93])
piet = .50 * np.clip(.5 + .5 * sl, 0, 2)[..., None] * (1 + .55 * (lum(wd) / lum(wd).mean() - 1))[..., None] * tinta
piet = piet * (1 + .055 * rumore(N, 3) + .05 * rumore(N, 1))[..., None] * (sa ** 1.3 * (.16 + .84 * giunto))[..., None]
pori = sm(1.7, 3., rumore(N, 1.4) + .5 * rumore(N, 7)) * giunto; piet *= (1 - .4 * pori)[..., None]      # calcare bucherellato
rl = lum(rd); rl = piatta(rl, 60) / rl.mean(); wl = lum(wd) / lum(wd).mean()
roc = .51 * (rl * .55 + wl * .45)[..., None] * np.array([1.03, .965, .86]) * (ra ** 1.6)[..., None] * (1 + .10 * rumore(N, 12) + .07 * rumore(N, 4) + .06 * rumore(N, 1.2))[..., None]
buchi = sm(1.7, 3.4, rumore(N, 3.2) + .8 * rumore(N, 16)); roc *= (1 - .5 * buchi)[..., None]
y = (N - np.arange(N) - .5)[:, None] / pm; bordo = 1.25 + .05 * rumore(N, 30)[0][None, :] + .16 * (.62 - giunto)   # il confine segue i giunti delle pietre
k = sm(-.03, .03, y - bordo)[..., None]; ombra = 1 - .3 * np.exp(-((y - bordo - .035) / .05) ** 2)[..., None]
salva((roc * (1 - k) + piet * k) * ombra, 'giardino_muro.webp', 84)
rilievo = rh * .55 + gaussian_filter(rh, 20, mode='wrap') * .2 + wh * .25 - .30 * gaussian_filter(buchi, 2) + .10 * sm(.25, 0, bordo - y)
kk = k[..., 0]; alt = np.clip((rilievo * .7 + .22) * (1 - kk) + (.05 + .75 * gaussian_filter(sh * giunto ** .5, 4, mode='wrap')) * kk, 0, 1)
def da_altezza(h, f): gy, gx = np.gradient(np.pad(h, 1, mode='wrap')); return np.stack([-gx[1:-1, 1:-1] * f, gy[1:-1, 1:-1] * f], -1)
xy = lambda n: n[..., :2] * 2 - 1
nn = (xy(rn) * .8 + xy(wn) * .5 - da_altezza(gaussian_filter(buchi, 1), -2.2) * -1) * (1 - k) + (xy(sn) * .85 + xy(wn) * .55 - da_altezza(gaussian_filter(pori, .8), -1.2) * -1) * k
nz = np.sqrt(np.clip(1 - (nn ** 2).sum(-1), .1, 1)); nn = np.dstack([nn, nz]); nn /= np.linalg.norm(nn, axis=-1, keepdims=True)
salva(nn * .5 + .5, 'giardino_muro_nor.webp', 82)
g = np.asarray(Image.fromarray((gaussian_filter(alt, 3, mode='wrap') * 255).astype(np.uint8)).resize((64, 64), Image.BOX)); g = g[::-1]
open('prova/stanze/giardino_rilievo.js', 'w').write("/* Rilievo del muro a secco del giardino (giro 166), scritto da tools/muri_giardino.py insieme alla sua texture: 64 x 64 punti su 4 x 4 m, dal basso, 0-255 */\n"
    f"export const RILIEVO=Uint8Array.from(atob('{base64.b64encode(g.tobytes()).decode()}'),c=>c.charCodeAt(0));\n")

# --- intonaco consumato
P = lum(leggi('plastered_stone_wall', 'diff', N)); P = piatta(P, 70); P /= P.mean(); ph = leggi('plastered_stone_wall', 'disp', N); ph = piatta(ph, 80)
W = lum(leggi('worn_rock_natural_01', 'diff', N)); W = piatta(W, 80); W /= W.mean(); W = W * leggi('worn_rock_natural_01', 'ao', N) ** 1.2; W /= W.mean()
crepe = sm(1.6, 2.6, rumore(N, 1.2)) * sm(.2, 1.5, rumore(N, 26))
pl = .5 * (1 + .75 * (P - 1) + .03 * rumore(N, 1) + .035 * rumore(N, 6)) * (1 - .4 * crepe)
sot = .5 * (1 + 1.5 * (W - 1)) * (1 - .5 * sm(1.4, 2.2, rumore(N, 3)))
salva(np.dstack([pl, sot, .5 + (ph - ph.mean()) * 1.6 + .07 * rumore(N, 5) + .03 * rumore(N, 1.5)]), 'giardino_intonaco.webp', 84)

# --- terreno: polvere chiara battuta, sassolini di calcare, paglia
due = lambda k: np.tile(leggi('rocky_trail', k, N // 2), (2, 2) + ((1,) if k == 'diff' else ()))   # la ghiaia di Poly Haven rimpicciolita: nel giardino è fine
a = due('diff'); l = piatta(lum(a), 60); l /= l.mean(); ao = due('ao')
base = np.array([.70, .615, .49]) * (1 + .21 * (l - 1) + .045 * rumore(N, 1) + .03 * rumore(N, 2.5) + .05 * rumore(N, 14) + .05 * rumore(N, 45))[..., None] * (.82 + .18 * ao)[..., None]
br = sm(.5, 1.9, rumore(N, 20) + .5 * rumore(N, 5))[..., None] * .35; base = base * (1 - br) + base * np.array([.80, .70, .60]) * br
def timbra(n, r0, r1, colori, ombra=.45):
    global base
    s = 2; col = Image.new('RGB', (N * s, N * s)); m = Image.new('L', (N * s, N * s)); sh_ = Image.new('L', (N * s, N * s)); dc, dm, ds = ImageDraw.Draw(col), ImageDraw.Draw(m), ImageDraw.Draw(sh_)
    for _ in range(n):
        x, y, r = R.random() * N * s, R.random() * N * s, s * (r0 + (r1 - r0) * R.random() ** 3); t0 = R.random() * 6; e = R.uniform(.55, .95); q = R.integers(5, 9)
        P_ = [(np.cos(t) * r * R.uniform(.8, 1.1), np.sin(t) * r * e * R.uniform(.8, 1.1)) for t in t0 + np.arange(q) / q * 6.283]; c = np.array(colori[R.integers(len(colori))]) * R.uniform(.85, 1.08)
        for dx in (0, -N * s, N * s):
            for dy in (0, -N * s, N * s):
                if not (-r * 2 < x + dx < N * s + r * 2 and -r * 2 < y + dy < N * s + r * 2): continue
                f = lambda k, o: [(x + dx + a_ * k + o, y + dy + b_ * k + o) for a_, b_ in P_]
                ds.polygon(f(1.12, r * .22), fill=255); dm.polygon(f(1, 0), fill=255); dc.polygon(f(1, 0), fill=tuple(int(v) for v in c * .78)); dc.polygon(f(.8, -r * .1), fill=tuple(int(min(255, v)) for v in c))
    g_ = lambda im: np.asarray(im.resize((N, N), Image.BOX), float) / 255
    o = gaussian_filter(g_(sh_), .8, mode='wrap')[..., None] * ombra; mm = g_(m)[..., None]; cc = g_(col); base = base * (1 - o); base = base * (1 - mm) + cc * (1 + .05 * rumore(N, 1))[..., None]
CH = [(206, 194, 170), (220, 210, 190), (188, 172, 146), (176, 164, 146), (198, 178, 144)]
timbra(5200, .8, 2.6, CH, .35); timbra(520, 2, 8, CH); timbra(26, 7, 15, CH)
pa = Image.new('L', (N * 2, N * 2)); d = ImageDraw.Draw(pa)
for _ in range(700): x, y, t, L = R.random() * N * 2, R.random() * N * 2, R.random() * 6.28, R.uniform(10, 46); d.line([(x, y), (x + np.cos(t) * L, y + np.sin(t) * L)], fill=int(R.uniform(90, 200)), width=2)
pa = np.asarray(pa.resize((N, N), Image.BOX), float)[..., None] / 255; base = base * (1 - pa) + np.array([.74, .65, .45]) * pa
salva(base, 'giardino_terra.webp', 82)
