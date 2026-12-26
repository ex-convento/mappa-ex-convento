#!/usr/bin/env python3
"""Assi sagomate e scritta BAR del bancone in giardino (giro 166).

I contorni sono ricalcati a mano sulla foto di Francesco (la foto non è nel progetto); i colori sono dipinti qui, non presi dalla foto.
Scrive prova/texture/bar_sagome.webp (1024 x 1024: sopra lo strato davanti, sotto quello dietro, in fondo il taglio di OSB e di compensato)
e prova/stanze/giardino_sagome.js con i contorni in metri. Uso: python3 tools/sagome_bar.py [cartella dove salvare il controllo]
"""
import json, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, zoom
from scipy.spatial import cKDTree

A = lambda P: [(225 + x / 3, 490 + y / 3) for x, y in P]   # metà sinistra del ritaglio
B = lambda P: [(800 + x / 3, 490 + y / 3) for x, y in P]   # metà destra
AB = lambda a, b: A(a) + B(b)
# ogni asse: bordo 'su' e bordo 'giu' (il colore sfuma dall'uno all'altro)
ASSI = {
 'rossa': (AB([(295,93),(370,92),(450,115),(540,160),(640,178),(740,160),(850,112),(960,95),(1060,98),(1160,130),(1260,170),(1350,180),(1440,160),(1530,118),(1630,97)],
              [(-5,96),(80,110),(170,155),(260,180),(350,180),(430,150),(520,112),(620,100),(720,112),(810,150),(910,180),(1010,182),(1100,155),(1200,118),(1318,110)]),
           AB([(293,268),(370,280),(450,312),(540,340),(640,350),(740,345),(830,315),(920,278),(1010,270),(1090,285),(1180,325),(1280,350),(1370,352),(1460,335),(1560,290),(1660,265)],
              [(30,275),(110,310),(200,342),(310,350),(400,335),(490,295),(580,272),(680,270),(760,295),(850,335),(960,350),(1070,345),(1150,312),(1240,278),(1318,272)])),
 'ocra_sx': (A([(40,205),(50,290),(85,360),(115,430),(125,520),(118,610),(85,700),(60,780),(55,860),(70,960),(100,1050),(130,1120),(142,1210),(125,1320),(95,1400),(65,1470),(60,1535)]),
             A([(212,205),(218,270),(260,340),(290,430),(298,520),(292,620),(262,710),(235,790),(228,870),(240,960),(262,1030),(268,1090),(250,1180),(235,1260),(225,1350),(222,1430),(240,1535)])),
 'grigia': (A([(550,345),(680,335),(800,345),(880,420),(930,510),(945,620),(925,740),(870,840),(790,920),(700,965),(600,1000),(510,1040),(440,1100),(408,1190),(415,1270),(450,1330),(520,1380),(625,1400)]),
            A([(555,435),(640,445),(710,490),(755,560),(772,640),(755,710),(700,775),(620,815),(520,838),(420,880),(330,950),(265,1040),(232,1130),(225,1220),(245,1310),(285,1390),(350,1460),(440,1515)])),
 'scheggia': (A([(403,392),(510,430),(550,490)]), A([(340,555),(390,590),(450,600),(560,580),(585,560)])),
 'rosa': (AB([(1030,1500),(1045,1390),(1085,1290),(1150,1200),(1250,1130),(1360,1090),(1460,1095),(1560,1135),(1640,1200),(1720,1280)],[(75,1320),(130,1328),(210,1310),(290,1250),(350,1170),(385,1090),(400,1000),(400,930)]),
          AB([(1205,1500),(1215,1410),(1250,1340),(1310,1290),(1400,1270),(1480,1290),(1550,1350),(1620,1430),(1700,1475)],[(80,1482),(180,1465),(290,1430),(390,1360),(450,1270),(485,1170),(490,1080),(480,980),(470,930)])),
 'gialla': (B([(780,1455),(810,1350),(815,1250),(840,1190),(890,1155),(940,1148),(1000,1170),(1030,1230),(1045,1300),(1090,1360),(1160,1410),(1250,1440),(1330,1430)]), B([(780,1475),(950,1480),(1150,1480),(1330,1470)])),
 'ocra_dx': (B([(1425,225),(1415,300),(1375,380),(1350,460),(1348,540),(1360,630),(1395,720),(1415,800),(1410,890),(1385,980),(1368,1060),(1385,1130),(1410,1220),(1400,1320),(1400,1400),(1420,1520)]),
             B([(1585,210),(1575,300),(1545,390),(1510,470),(1500,560),(1525,640),(1560,720),(1580,810),(1575,900),(1550,990),(1515,1070),(1500,1150),(1510,1230),(1540,1330),(1570,1430),(1575,1515)])),
 'viola': (B([(785,408),(830,400),(872,415),(905,455),(960,540),(1040,660),(1140,790),(1250,930),(1370,1070),(1500,1210),(1600,1335)]),
           B([(765,425),(745,470),(752,520),(800,600),(880,710),(980,850),(1100,1020),(1220,1160),(1330,1270),(1400,1318),(1500,1335),(1590,1338)])),
 'nera': (AB([(345,1600),(400,1560),(480,1510),(560,1465),(640,1450),(760,1455),(870,1480),(980,1505),(1080,1500),(1170,1465),(1260,1430),(1380,1418),(1480,1430),(1570,1465),(1680,1490)],
             [(75,1480),(150,1445),(250,1415),(370,1410),(470,1430),(570,1465),(670,1475),(780,1450),(880,1405),(980,1390),(1090,1395),(1180,1430),(1270,1455),(1330,1455)]),
          AB([(350,1608),(700,1604),(1000,1605),(1200,1615),(1330,1600),(1480,1602),(1600,1620)],[(5,1625),(120,1610),(250,1585),(380,1585),(500,1620),(600,1630),(740,1610),(850,1570),(950,1545),(1080,1560),(1180,1580),(1260,1605),(1330,1585)])),
}
LETTERE = {
 'B': (A([(1020,520),(1040,490),(1080,485),(1140,505),(1200,505),(1270,492),(1330,505),(1365,545),(1375,590),(1410,640),(1450,680),(1465,725),(1450,780),(1410,810),(1350,820),(1300,880),(1330,940),(1390,980),(1435,1010),(1442,1060),(1415,1110),(1390,1160),(1370,1215),(1310,1250),(1200,1268),(1140,1240),(1060,1240),(1010,1200),(997,1140),(1010,1070),(1035,1010),(1030,930),(1030,840),(1020,770),(1035,700),(1040,640),(1020,580)]),
       [A([(1180,650),(1200,628),(1290,625),(1315,650),(1318,720),(1290,755),(1230,782),(1190,760),(1168,710)]), A([(1145,990),(1165,952),(1200,965),(1220,1010),(1255,1040),(1265,1090),(1240,1135),(1185,1160),(1145,1130),(1130,1080),(1145,1030)])]),
 'A': (AB([(1650,480),(1680,425)],[(10,408),(50,425),(75,480),(85,560),(103,620),(102,700),(130,770),(155,830),(155,920),(158,980),(172,1050),(150,1120),(110,1158),(60,1145),(22,1100),(15,1040),(2,990)]) + A([(1737,940),(1742,900),(1715,884),(1685,910),(1680,960),(1668,1010),(1685,1080),(1660,1130),(1590,1158),(1540,1140),(1518,1080),(1530,1010),(1545,960),(1535,890),(1560,820),(1590,760),(1590,690),(1610,620),(1630,560)]),
       [A([(1745,640),(1762,650),(1757,720),(1765,790),(1755,825),(1700,825),(1682,800),(1695,740),(1715,690)])]),
 'R': (B([(255,520),(265,465),(310,432),(360,430),(410,460),(425,478),(480,478),(530,500),(575,560),(595,640),(610,690),(660,730),(675,780),(650,840),(620,895),(560,915),(522,930),(540,980),(590,1040),(640,1090),(700,1110),(750,1145),(755,1180),(725,1225),(670,1232),(620,1200),(560,1150),(535,1110),(520,1050),(480,1010),(465,965),(430,955),(412,985),(410,1050),(380,1100),(375,1180),(340,1228),(280,1220),(245,1190),(245,1130),(280,1060),(270,960),(280,880),(275,800),(285,720),(270,620)]),
       [B([(460,605),(500,625),(508,680),(525,740),(520,780),(480,800),(420,785),(388,740),(385,690),(402,640)])]),
}
AVANTI = ['viola', 'nera', 'B', 'A', 'R']          # le altre stanno dietro
X0, X1, Y0, Y1 = 233, 1347, 514, 1040              # finestra del ritaglio riportata nell'immagine
S = 1024 / (X1 - X0); H = 484                       # punti dell'immagine per punto del ritaglio; altezza di uno strato
PX = 510.; XC, YB = 795., 1014.                    # punti del ritaglio per metro; centro e base del bancone

def curva(P, n=5, chiusa=False):
    P = np.array(P, float); out = []; N = len(P)
    for i in range(N if chiusa else N - 1):
        g = (lambda k: P[k % N]) if chiusa else (lambda k: P[min(max(k, 0), N - 1)])
        a, b, c, d = g(i - 1), g(i), g(i + 1), g(i + 2)
        for k in range(n):
            t = k / n; out.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    if not chiusa: out.append(P[-1])
    return np.array(out)

R = np.random.default_rng(166)
def rumore(h, w, s, sx=None):
    q = gaussian_filter(R.standard_normal((h, w)), (s, sx or s), mode='wrap'); return q / q.std()
Yg, Xg = np.mgrid[0:H, 0:1024]; PT = np.c_[Xg.ravel() / S + X0, Yg.ravel() / S + Y0]
sm = lambda a, b, x: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
def mescola(fermi, s):
    k = [f[0] for f in fermi]; return np.stack([np.interp(s, k, [f[1][c] for f in fermi]) for c in range(3)], -1)
def maschera(P, buchi=(), cresci=0):
    im = Image.new('L', (2048, H * 2)); d = ImageDraw.Draw(im); f = lambda q: [((x - X0) * S * 2, (y - Y0) * S * 2) for x, y in q]
    d.polygon(f(P), fill=255); [d.polygon(f(b), fill=0) for b in buchi]
    m = np.asarray(im.resize((1024, H), Image.BOX)) / 255.
    return m if not cresci else np.clip(gaussian_filter(m, cresci) * 6, 0, 1)
def lati(k, su, giu):
    a, b = cKDTree(curva(su, 12)).query(PT)[0], cKDTree(curva(giu, 12)).query(PT)[0]
    return (a / (a + b + 1e-6)).reshape(H, 1024)
fine, media, grossa = rumore(H, 1024, .7), rumore(H, 1024, 3), rumore(H, 1024, 14)
fibra = rumore(H, 1024, .8, 9)
def rovina(c, k, dove=None):                       # polvere, graffi, macchie scure
    v = 1 + .025 * fine + .03 * media + .035 * grossa; c = c * v[..., None]
    q = sm(1.5, 2.6, rumore(H, 1024, 1.6) + .5 * media) * k
    if dove is not None: q = np.maximum(q, dove)
    return c * (1 - q[..., None]) + np.array([62, 52, 40.]) * q[..., None]
gx = (Xg / S + X0); gy = (Yg / S + Y0)
COL = {
 'rossa': [(0, (158, 44, 20)), (.3, (172, 54, 25)), (.5, (186, 86, 52)), (.7, (200, 134, 100)), (.88, (208, 168, 136)), (1, (208, 174, 142))],
 'ocra_sx': [(0, (196, 134, 24)), (.3, (214, 150, 34)), (.55, (214, 176, 98)), (.8, (208, 192, 156)), (1, (200, 186, 158))],
 'grigia': [(0, (84, 87, 82)), (.2, (102, 104, 97)), (.5, (142, 140, 128)), (.78, (170, 165, 149)), (1, (156, 152, 137))],
 'scheggia': [(0, (214, 200, 206)), (.4, (196, 172, 188)), (.7, (128, 84, 122)), (1, (112, 70, 104))],
 'rosa': [(0, (188, 164, 146)), (.25, (194, 156, 140)), (.55, (184, 118, 108)), (.85, (164, 78, 80)), (1, (158, 72, 76))],
 'gialla': [(0, (200, 170, 40)), (1, (190, 158, 34))],
 'ocra_dx': [(0, (204, 190, 160)), (.35, (208, 188, 144)), (.6, (214, 168, 78)), (.8, (214, 148, 30)), (1, (196, 134, 28))],
 'viola': [(0, (78, 52, 66)), (.3, (92, 62, 78)), (.52, (112, 86, 96)), (.78, (158, 144, 138)), (1, (152, 144, 132))],
 'nera': [(0, (104, 105, 101)), (.12, (82, 84, 81)), (1, (66, 67, 65))],
}
strati = [np.tile(np.array([110, 88, 66.]), (H, 1024, 1)) for _ in range(2)]
SAG = {}
for k, (su, giu) in ASSI.items():
    s = lati(k, su, giu) + .03 * grossa * .5
    c = mescola(COL[k], np.clip(s, 0, 1)); d = None
    if k == 'rossa': d = sm(.75, 1, s) * sm(.6, 1.6, media + .4 * fine) * .5
    if k == 'ocra_sx': d = np.maximum(sm(960, 1000, gy + 8 * media) * .75 * sm(-.8, .8, media + grossa), sm(572, 556, gy) * sm(280, 292, gx) * .8)
    if k == 'ocra_dx': d = np.maximum.reduce([sm(.7, .95, s) * sm(-.1, .9, media + .5 * fine) * .85, sm(925, 960, gy) * .6 * sm(-.6, .7, media), sm(585, 560, gy) * sm(.5, .8, s) * .8])
    if k == 'rosa': s = np.clip(s + .45 * sm(905, 950, gx), 0, 1); c = mescola(COL[k], s) * (1 - .15 * sm(905, 950, gx))[..., None]
    if k == 'nera':
        v = sm(.4, 1.4, media + .7 * grossa) * .16; c = c * (1 - v[..., None]) + np.array([140, 138, 130.]) * v[..., None]; c = c * (1 + .025 * fibra)[..., None]
        o = .8 * sm(.05, .015, s) * sm(-.2, .8, rumore(H, 1024, 1.2, 6)); c = c * (1 - o[..., None]) + np.array([186, 170, 142.]) * o[..., None]
    if k == 'grigia': d = sm(940, 985, gy) * .45 * sm(-1, 1, media)
    if k == 'viola': d = sm(.8, 1, s) * sm(.6, 1.5, media + .4 * fine) * .5
    if k == 'rosa': d = sm(.7, 1, s) * sm(.9, 1.8, media + .5 * fine) * .5
    c = rovina(c, .10, d)
    c = c * (1 - .0) ; m = maschera(np.r_[curva(su), curva(giu)[::-1]], cresci=5)[..., None]
    # schizzi chiari dove la vernice è saltata
    sc = sm(3.4, 3.8, rumore(H, 1024, 1.3))[..., None]; c = c * (1 - sc) + np.array([222, 206, 180.]) * sc
    L = strati[0 if k in AVANTI else 1]; L[:] = L * (1 - m) + c * m
    SAG[k] = [np.r_[curva(su, 3), curva(giu, 3)[::-1]]]
# lettere: OSB dipinto di bianco a rullo; le scaglie restano in rilievo e la vernice manca nei solchi; bordo di legno nudo
osb = np.zeros((H, 1024)); im = Image.new('L', (1024, H), 128); d = ImageDraw.Draw(im)
for _ in range(5200):
    x, y, a, l, w = R.uniform(0, 1024), R.uniform(0, H), R.normal(0, .8), R.uniform(8, 26), R.uniform(3, 8); ca, sa = np.cos(a), np.sin(a)
    d.polygon([(x + ca * i * l - sa * j * w, y + sa * i * l + ca * j * w) for i, j in [(-.5, -.5), (.5, -.4), (.5, .5), (-.5, .4)]], fill=int(R.uniform(70, 190)))
osb = np.asarray(im, float) / 255; bordi = np.hypot(*np.gradient(osb)); solchi = np.clip(bordi * 5, 0, 1)
for k, (P, buchi) in LETTERE.items():
    q, bq = curva(P, chiusa=True), [curva(b, chiusa=True) for b in buchi]
    dist = np.min([cKDTree(curva(z, 14, True)).query(PT)[0].reshape(H, 1024) for z in [P] + buchi], 0)
    b = np.array([214, 214, 209.]) * (1 + .05 * (osb - .5) + .012 * fine + .02 * grossa)[..., None]
    v = (solchi * sm(.2, 1.5, media + .6 * grossa) * .6)[..., None]; b = b * (1 - v) + np.array([112, 106, 98.]) * v
    legno = np.array([196, 134, 78.]) * (.75 + .5 * osb)[..., None]; e = (sm(2.0, .5, dist + .7 * media) * .85)[..., None]; b = b * (1 - e) + legno * e
    m = maschera(q, cresci=4)[..., None]; strati[0][:] = strati[0] * (1 - m) + b * m
    SAG[k] = [curva(P, 3, True)] + [curva(z, 3, True) for z in buchi]
# taglio: OSB (scaglie a strati) e compensato (cinque strati)
h2 = 1024 - 2 * H; T = np.zeros((h2, 1024, 3)); a = h2 // 2
t = rumore(a, 1024, .7, 7); T[:a] = np.array([178, 126, 78.]) * (1 + .16 * t + .06 * rumore(a, 1024, .6))[..., None]
y = np.arange(h2 - a) / (h2 - a); T[a:] = (np.where((y * 5).astype(int) % 2 == 0, 1., .72)[:, None] * (1 + .07 * rumore(h2 - a, 1024, .6, 5)))[..., None] * np.array([186, 150, 104.])
img = np.clip(np.concatenate(strati + [T]), 0, 255).astype(np.uint8)
Image.fromarray(img).save('prova/texture/bar_sagome.webp', quality=88, method=6)
def snellisci(P, tol=.45):
    P = [tuple(p) for p in P]
    def dp(a):
        if len(a) < 3: return a
        p, q = np.array(a[0]), np.array(a[-1]); v = q - p; n = np.hypot(*v) or 1
        d = [abs(v[0] * (r[1] - p[1]) - v[1] * (r[0] - p[0])) / n if np.hypot(*v) > 1e-6 else np.hypot(*(np.array(r) - p)) for r in a]
        i = int(np.argmax(d)); return dp(a[:i + 1])[:-1] + dp(a[i:]) if d[i] > tol else [a[0], a[-1]]
    m = len(P) // 2; return dp(P[:m + 1])[:-1] + dp(P[m:])
met = lambda P: [[int(round((x - XC) / PX * 1000)), int(round((YB - y) / PX * 1000))] for x, y in snellisci(P)]
righe = ',\n'.join(f"  {k}:{json.dumps([met(q) for q in v], separators=(',', ':'))}" for k, v in SAG.items())
open('prova/stanze/giardino_sagome.js', 'w').write(f"""/* Contorni delle assi sagomate e della scritta BAR (giro 166), scritti da tools/sagome_bar.py: non modificarli a mano. Millimetri dal centro in basso del bancone, x verso
   la destra di chi guarda il bar; il primo è il contorno, gli altri i fori. FINESTRA: la parte di bancone coperta da ogni strato di bar_sagome.webp, in metri */
export const SAGOME={{
{righe}}};
export const AVANTI={json.dumps(AVANTI)},FINESTRA={json.dumps([round(v, 4) for v in [(X0 - XC) / PX, (X1 - XC) / PX, (YB - Y0) / PX, (YB - Y0 - H / S) / PX]])},STRATO={H};
""")
print(sum(len(q) for v in SAG.values() for q in v), 'punti')
if len(sys.argv) > 1:                               # controllo: i contorni sopra il ritaglio della foto
    f = Image.open(sys.argv[1] + '/c_bar.png').convert('RGB').resize((3240, 2160), 3); d = ImageDraw.Draw(f)
    for v in SAG.values():
        for q in v: d.line([(x * 2, y * 2) for x, y in np.r_[q, q[:1]]], fill=(0, 255, 255), width=2)
    f.crop((440, 960, 2820, 2120)).save(sys.argv[1] + '/controllo.png')
