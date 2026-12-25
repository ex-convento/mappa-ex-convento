"""Finiture da vicino del Laboratorio (giro 162): un'immagine sola, tutta disegnata qui guardando le foto di Francesco (nessun punto viene dalle foto; marchi, scritte e nomi
non si riportano). Le celle sono le stesse di DET in prova/stanze/laboratorio_dettagli.js.   Uso: python3 tools/dettagli_lab.py prova/texture     → lab_dettagli.webp"""
import sys, os, numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pietre_lab import rumore, sm, mix
R = np.random.default_rng(162); A = np.full((1024, 1024, 3), .5); K = 3
def met(x, y, im): h, w = im.shape[:2]; A[y:y + h, x:x + w] = np.clip(im, 0, 1)
def pezzo(n, w, h): return n[:h, :w]
def tratti(w, h, f):
    """disegna in grande e rimpicciolisce: ritorna una maschera 0-1"""
    g = Image.new('L', (w * K, h * K)); f(ImageDraw.Draw(g)); return np.asarray(g.resize((w, h), Image.LANCZOS)) / 255.
def archi(d, cx, cy, r, a0, a1, w, f): d.arc([(cx - r) * K, (cy - r) * K, (cx + r) * K, (cy + r) * K], a0, a1, fill=f, width=max(1, int(w * K)))
def macchie(w, h, n, r0, r1, sotto=None):
    def f(d):
        for _ in range(n):
            x, y, r = R.random() * w, R.random() * h, r0 + (r1 - r0) * R.random() ** 3
            if sotto is not None and R.random() > sotto(x / w, y / h): continue
            P = [((x + np.cos(t) * r * (.7 + .5 * R.random())) * K, (y + np.sin(t) * r * (.6 + .5 * R.random())) * K) for t in np.arange(0, 6.28, .7)]; d.polygon(P, fill=255)
    return tratti(w, h, f)

# acciaio del tornio alto: 512 px = 1 m. Grigio caldo, passate di spugna a ventaglio, archi della mano, velo d'argilla asciutta
N = 512; im = np.ones((N, N, 3)) * [.50, .475, .445]; q = rumore(N, 1, .22, 1.8); im = mix(im, [.41, .385, .36], sm(-.3, 1.6, q) * .75); im = mix(im, [.58, .56, .52], sm(.2, 2., rumore(N, 2, .12, 1.8)) * .45)
y, x = np.mgrid[0:N, 0:N].astype(float)
for cx, cy, r0, r1, a, b, f in ((390, 205, 60, 330, -2.75, -1.75, .34), (300, 300, 40, 200, -.4, 1.5, .26), (120, 330, 30, 170, .6, 4.6, .2), (330, 120, 20, 260, .5, 2.2, .24), (430, 400, 30, 200, 2.4, 4.4, .24)):
    r, t = np.hypot(x - cx, y - cy), np.arctan2(y - cy, x - cx); t = np.where(t < a, t + 6.2832, t); righe = np.sin(r * .55 + q * 1.6) * .5 + np.sin(r * 1.7 + q) * .3 + np.sin(r * .19) * .6
    m = sm(r0, r0 + 25, r) * sm(r1, r1 - 45, r) * sm(a, a + .25, t) * sm(b, b - .3, t); im = mix(im, [.70, .68, .63], m * sm(-.2, 1.2, righe) * f); im = mix(im, [.36, .34, .32], m * sm(.3, 1.3, -righe) * f * .7)
def f(d):
    for _ in range(90): cx, cy = R.choice([[300, 300], [130, 320], [390, 380], [330, 130]]) + R.normal(0, 14, 2); r = 12 + R.random() * 120; a = R.random() * 360; archi(d, cx, cy, r, a, a + 40 + R.random() * 200, .5, int(60 + R.random() * 120))
    for _ in range(60): p = R.random(2) * N; a = R.normal(.9, .5); l = 15 + R.random() * 70; d.line([(p[0] * K, p[1] * K), ((p[0] + np.cos(a) * l) * K, (p[1] + np.sin(a) * l) * K)], fill=int(50 + R.random() * 110), width=2)
im = mix(im, [.78, .765, .72], tratti(N, N, f) * .6); im = mix(im, [.64, .62, .56], macchie(N, N, 240, .6, 5) * .7); im *= 1 + rumore(N, 3, .006, 1.4)[..., None] * .018; met(0, 0, pezzo(im, 512, 512))

# piatto del tornio dall'alto (256 px = diametro): cerchi, centro scabro, argilla asciutta
N = 256; y, x = np.mgrid[0:N, 0:N].astype(float); r = np.hypot(x - 127.5, y - 127.5); im = np.ones((N, N, 3)) * [.60, .59, .55]; im = mix(im, [.72, .71, .66], sm(-.4, .9, np.sin(r * .33 + rumore(N, 4, .3)) * .6 + np.sin(r * 1.3) * .4) * .35)
im = mix(im, [.44, .43, .40], (np.exp(-((r - 60) / 1.1) ** 2) + np.exp(-((r - 92) / .9) ** 2) + np.exp(-((r - 116) / .9) ** 2) + np.exp(-((r - 41) / .9) ** 2)) * .8); im = mix(im, [.45, .43, .38], sm(44, 24, r + rumore(N, 5, .05) * 7) * sm(-.6, .9, rumore(N, 6, .02)) * .8); im = mix(im, [.80, .79, .74], sm(1., 2.4, rumore(N, 7, .03)) * .5); met(512, 0, im)

# tela di cotone della spianatrice: trama, pieghe larghe, gore giallognole e bordo piu' scuro
im = np.ones((N, N, 3)) * [.845, .815, .735]; im = mix(im, [.93, .915, .86], sm(-.6, 1.5, rumore(N, 8, .4, 2.)) * .8); im = mix(im, [.74, .68, .54], sm(.6, 2.2, rumore(N, 9, .2, 1.8)) * .5); im = mix(im, [.70, .68, .62], sm(.9, 2.4, sm(-3, 3, rumore(N, 10, .3, 2.4, .25, 1.)) * 4 - 1.4) * .22)
im *= (1 + (np.sin(x * 2.1) * np.sin(y * 2.1)) * .035 + rumore(N, 11, .012)[..., 0:1].repeat(N, 1).reshape(N, N) * .008)[..., None]; b = np.minimum(np.minimum(x, 255 - x), np.minimum(y, 255 - y)); im = mix(im, [.66, .60, .49], sm(9, 0, b + rumore(N, 12, .03) * 2.5) * .7); met(768, 0, im)

# etichette 128 x 128: [0-2] smalti (nera con l'arcobaleno, testo finto, quadratino a puntini), 3 losanghe rosse, 4 bianca col quadrato blu, 5 bianca a righe, 6 secchiello a colori, 7 grigia
def eti(i, f, fondo): g = Image.new('RGB', (128 * K, 128 * K), fondo); f(ImageDraw.Draw(g)); met(512 + i % 4 * 128, 256 + i // 4 * 128, np.asarray(g.resize((128, 128), Image.LANCZOS)) / 255.)
s = lambda *a: [int(v * K) for v in a]
def finto(d, x, y, w, n, c, passo=5, sp=2):
    for i in range(n):
        a = x
        while a < x + w * (.65 + .35 * R.random()): l = 2 + R.random() * 8; d.rectangle(s(a, y + i * passo, min(a + l, x + w), y + i * passo + sp), fill=c); a += l + 2
def punti(d, x, y, l, c):
    for i in range(11):
        for j in range(11):
            if R.random() < .5: d.rectangle(s(x + i * l / 11, y + j * l / 11, x + (i + 1) * l / 11, y + (j + 1) * l / 11), fill=c)
def smalto(tinta):
    def f(d):
        for i, c in enumerate(('#c23a2c', '#d9742a', '#e2c23a', '#6fae46', '#3f9bb8', '#3d58a8', '#8a4a8e')): d.rectangle(s(10 + i * 15.5, 10, 10 + (i + 1) * 15.5, 17), fill=c)
        finto(d, 12, 22, 60, 1, '#e8e6e0', sp=4); d.rectangle(s(8, 36, 84, 74), fill='#eceae4'); finto(d, 12, 41, 56, 1, '#26262a', sp=6); finto(d, 12, 54, 60, 3, '#55565c'); punti(d, 58, 52, 20, '#1c1c20'); finto(d, 12, 82, 100, 7, '#a9abb0'); d.rectangle(s(90, 36, 120, 74), fill=tinta)
    return f
for i, t in enumerate(('#3f6fb0', '#c9b27a', '#8a3a34')): eti(i, smalto(t), '#1b1c21')
def losanghe(d):
    for i in range(3):
        for j in range(3):
            x, y = 30 + i * 34, 30 + j * 32; d.polygon(s(x, y - 17, x + 17, y, x, y + 17, x - 17, y), outline='#c8453c'); d.polygon(s(x, y - 12, x + 12, y, x, y + 12, x - 12, y), outline='#c8453c')
eti(3, losanghe, '#ece8e2')
def ente(d): d.rectangle(s(10, 14, 34, 32), fill='#2d4c9a'); finto(d, 38, 18, 40, 2, '#5a6f9e'); finto(d, 34, 50, 60, 1, '#4a78b0', sp=9); finto(d, 16, 74, 96, 3, '#8c93a0', passo=9, sp=3)
eti(4, ente, '#e9e8e4')
def righe(d): finto(d, 14, 14, 90, 1, '#30333a', sp=12); finto(d, 14, 38, 100, 12, '#7a7d84', passo=7, sp=2)
eti(5, righe, '#ecebe6')
def festa(d):
    d.rectangle(s(0, 84, 128, 128), fill='#33539c'); d.polygon(s(20, 104, 112, 92, 118, 122, 12, 124), fill='#e0c032'); d.polygon(s(34, 14, 112, 6, 118, 36, 30, 42), fill='#e4c62e'); d.ellipse(s(8, 26, 60, 52), fill='#c8372f')
    for x, c, e in ((58, '#8a4f96', '#2f3f74'), (84, '#c23a34', '#ece9e2')): d.ellipse(s(x - 5, 44, x + 5, 55), fill='#5a3a2c'); d.polygon(s(x - 8, 56, x + 8, 56, x + 6, 82, x - 6, 82), fill=c); d.polygon(s(x - 6, 82, x + 6, 82, x + 8, 112, x - 7, 112), fill=e)
    for _ in range(12): x, y = R.random() * 120, 30 + R.random() * 50; d.ellipse(s(x, y, x + 3, y + 3), fill='#33539c')
eti(6, festa, '#dcdcd6')
def grigia(d): finto(d, 10, 12, 100, 1, '#e6e4de', sp=9); finto(d, 10, 32, 106, 14, '#c4c4c2', passo=6, sp=2)
eti(7, grigia, '#7c7a78')

# zincato: montante forato (64 x 512 = 37 mm x 47 cm), fori a T a coppie e bottoni; trave liscia con due nervature, ammaccature e schizzi
def zinco(w, h, seme): n = max(w, h); im = np.ones((n, n, 3)) * [.60, .625, .635]; im = mix(im, [.72, .745, .755], sm(-.5, 1.4, rumore(n, seme, .10, 1.4)) * .7); im = mix(im, [.47, .49, .50], sm(.3, 2., rumore(n, seme + 1, .2, 1.6)) * .6); return im[:h, :w] * (1 + rumore(n, seme + 2, .015)[:h, :w, None] * .03)
im = zinco(64, 512, 20); o = Image.new('L', (64 * K, 512 * K)); d = ImageDraw.Draw(o); l = Image.new('L', o.size); e = ImageDraw.Draw(l)
for i in range(11):
    y0 = 6 + i * 46.5
    for D, z in ((e, 1.6), (d, 0)): D.rounded_rectangle(s(26 - z, y0 + z, 40 + z, y0 + 9 + z * 2), 2 * K, fill=255); D.rounded_rectangle(s(30 - z, y0 + z, 36 + z, y0 + 22 + z * 2), 2 * K, fill=255); D.ellipse(s(29 - z, y0 + 31 + z, 37 + z, y0 + 39 + z * 2), fill=255)
c = lambda g, w, h: np.asarray(g.resize((w, h), Image.LANCZOS)) / 255.
im = mix(im, [.86, .88, .89], c(l, 64, 512) * .8); im = mix(im, [.13, .13, .135], c(d and o, 64, 512)); x = np.mgrid[0:512, 0:64][1]; im = mix(im, [.38, .40, .41], (np.exp(-((x - 5) / 1.2) ** 2) + np.exp(-((x - 58) / 1.2) ** 2)) * .6); im = mix(im, [.86, .84, .78], macchie(64, 512, 26, .6, 3.5) * .8); met(0, 512, im)
im = zinco(448, 64, 30); y = np.mgrid[0:64, 0:448][0]; im = mix(im, [.86, .88, .89], (np.exp(-((y - 7) / 1.6) ** 2) + np.exp(-((y - 53) / 1.6) ** 2)) * .8); im = mix(im, [.36, .38, .39], (np.exp(-((y - 11) / 1.6) ** 2) + np.exp(-((y - 57) / 2.) ** 2)) * .7); im = mix(im, [.87, .85, .79], macchie(448, 64, 34, .5, 4.5) * .75)
im = mix(im, [.80, .82, .82], tratti(448, 64, lambda d: [d.line(s(a, b, a + R.normal(0, 30), b + R.normal(0, 7)), fill=int(90 + R.random() * 120), width=2) for a, b in zip(R.random(26) * 448, 8 + R.random(26) * 44)]) * .6); met(64, 512, im)

# ripiano: truciolato ingrigito dalla polvere, 448 x 224 = 95 x 43 cm; sotto, il suo taglio
N = 448; im = np.ones((N, N, 3)) * [.485, .435, .37]; g = Image.new('RGB', (N * 2, N * 2), (124, 111, 94)); d = ImageDraw.Draw(g)
for _ in range(5200):
    p = R.random(2) * N * 2; a = R.random() * 3.14; l, w = 6 + R.random() * 20, 1.5 + R.random() * 4; u = np.array([np.cos(a), np.sin(a)]); v = np.array([-u[1], u[0]]) * w / 2; b = R.normal(0, 17); d.polygon([tuple(q) for q in (p - v, p + u * l - v * .6, p + u * l + v * .6, p + v)], fill=tuple(int(np.clip(c + b + e, 0, 255)) for c, e in zip((126, 112, 93), (R.normal(0, 4), 0, 0))))
im = np.asarray(g.resize((N, N), Image.LANCZOS)) / 255.; im = mix(im, [.56, .535, .49], (.35 + .4 * sm(-.8, 1.4, rumore(N, 40, .25, 1.8)))); im = mix(im, [.36, .33, .29], sm(1.1, 2.6, rumore(N, 41, .16, 1.6)) * .5); im = mix(im, [.74, .72, .67], macchie(N, N, 160, .5, 6) * .5); met(64, 576, im[:224, :448])
im = np.ones((448, 448, 3)) * [.62, .49, .33]; n = rumore(448, 42, .012, 1.2, 1., .3); im = mix(im, [.80, .69, .50], sm(.2, 1.2, n)); im = mix(im, [.34, .24, .15], sm(.4, 1.5, -n)); met(64, 800, im[:16, :448])

# lamiera blu del tornio con schizzi e colature; fascia d'acciaio incrostata (bordi e alzatina)
N = 256; im = np.ones((N, N, 3)) * [.165, .335, .575]; im = mix(im, [.25, .40, .60], sm(-.5, 1.6, rumore(N, 50, .3)) * .6); im = mix(im, [.42, .47, .50], sm(.6, 2.4, rumore(N, 51, .25, 1.7, 1., .4)) * .5); im = mix(im, [.55, .60, .62], macchie(N, N, 170, .3, 2.6) * .7)
im = mix(im, [.70, .70, .64], tratti(N, N, lambda d: [(d.line(s(a, b, a + R.normal(0, 1.5), b + l), fill=int(120 + R.random() * 120), width=int(1.4 * K)), d.ellipse(s(a - 2, b + l - 3, a + 2, b + l + 3), fill=200)) for a, b, l in zip(R.random(9) * N, R.random(9) * 200, 8 + R.random(9) * 40)]) * .5); met(512, 512, im)
im = np.ones((N, N, 3)) * [.44, .42, .39]; n = rumore(N, 52, .16, 1.6, .5, 1.); im = mix(im, [.33, .31, .29], sm(-.2, 1.4, n) * .7); im = mix(im, [.55, .535, .485], sm(-.4, 1.6, rumore(N, 53, .14, 1.5, .5, 1.) + sm(50, 128, np.mgrid[0:N, 0:N][0].astype(float)) * .8 - .3) * .7); im = mix(im, [.68, .67, .61], macchie(N, N, 34, .5, 4.5) * .7); met(768, 512, im[:128])

# scatola di cartone col segno del riciclo e scritte finte; rotolo di carta scritto a matita; zigrinatura del rullo; quadrante graduato
g = Image.new('RGB', (128 * K, 64 * K), '#a27247'); d = ImageDraw.Draw(g); [d.arc(s(x - 9, 22, x + 9, 40), a, a + 80, fill='#3a2618', width=2 * K) for x in (22, 48) for a in (20, 140, 260)]; finto(d, 66, 26, 48, 1, '#3a2618', sp=7); met(768, 640, np.asarray(g.resize((128, 64), Image.LANCZOS)) / 255.)
g = Image.new('RGB', (128 * K, 64 * K), '#bfae8d'); d = ImageDraw.Draw(g)
for i in range(9):
    for j in range(7):
        x, y = 6 + i * 13.5, 6 + j * 8; P = [(int((x + t * 1.6) * K), int((y + R.random() * 4) * K)) for t in range(6)]; d.line(P, fill='#6b5a44', width=2)
met(896, 640, np.asarray(g.resize((128, 64), Image.LANCZOS)) / 255.)
y, x = np.mgrid[0:64, 0:128]; im = np.ones((64, 128, 3)) * [.62, .625, .62]; im = mix(im, [.80, .81, .81], np.clip(np.sin((x + y) * .785) * np.sin((x - y) * .785), 0, 1) * .8); im = mix(im, [.45, .45, .45], np.clip(-np.sin((x + y) * .785) * np.sin((x - y) * .785), 0, 1) * .7); met(768, 704, im)
def quad(d):
    for i in range(14): a = 2.0 + i * .17; d.line(s(20 + np.cos(a) * -40 + 0, 32 + np.sin(a - 1.57) * 26, 20 + np.cos(a) * -46, 32 + np.sin(a - 1.57) * 30), fill='#3a3c40', width=2)
    d.arc(s(12, 4, 60, 60), -80, 80, fill='#3a3c40', width=3)
g = Image.new('RGB', (128 * K, 64 * K), '#a9abaa'); quad(ImageDraw.Draw(g)); met(896, 704, np.asarray(g.resize((128, 64), Image.LANCZOS)) / 255.)
Image.fromarray((A * 255).round().astype(np.uint8)).save(sys.argv[1] + '/lab_dettagli.webp', quality=80, method=6)
