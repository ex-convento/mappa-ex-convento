"""Pavimento del patio dall'immagine fatta con l'IA da Francesco (PERCORSO.md, giri 35–36).

  python3 tools/pavimento_ia.py data/foto-facciate/pavimento_ia.jpg

Scrive in prova/texture/:
  pavimento_patio.webp (+ -tel): l'immagine ritagliata sul pavimento, con qualche chiazza di muffa
      verde scura anche al centro, più fitta nelle fughe (posizioni fisse: il risultato è sempre lo stesso);
  pavimento_grana.webp (+ -tel): la grana fine del pavimento vecchio (pavimento_lastre.webp, tassello di 2,4 m),
      grigia e centrata sul medio, senza le fughe; la pagina la moltiplica sopra la foto per non vederla sfocata da vicino.
"""
import sys
import numpy as np
from PIL import Image

TEX = 'prova/texture/'
RITAGLIO = (242, 205, 1238, 1935)   # rettangolo del pavimento nell'immagine 1449 x 2576
LATO = (1024, 1744)


def sfoca(a, s):
    r = int(3 * s) + 1
    k = np.exp(-np.arange(-r, r + 1) ** 2 / (2 * s * s)); k /= k.sum()
    a = np.pad(a, r, mode='wrap')
    a = np.apply_along_axis(lambda v: np.convolve(v, k, 'valid'), 0, a)
    return np.apply_along_axis(lambda v: np.convolve(v, k, 'valid'), 1, a)


def sfoca_rgb(a, s):
    return np.stack([sfoca(a[..., c], s) for c in range(3)], -1)


def rumore(h, w, scala, seme):
    """rumore liscio: valori casuali su una griglia rada, ingranditi con interpolazione bicubica"""
    g = np.random.default_rng(seme).random((h // scala + 2, w // scala + 2))
    return np.asarray(Image.fromarray((g * 255).astype(np.uint8)).resize((w + scala * 2, h + scala * 2), Image.BICUBIC), float)[:h, :w] / 255


def muffa(im):
    a = np.asarray(im, float) / 255
    h, w, _ = a.shape
    L = a.mean(2)
    fuga = np.clip((sfoca(L, 12) - L - .02) * 8, 0, 1)            # fughe: più scure dei dintorni
    yy, xx = np.mgrid[0:h, 0:w] / np.array([h, w])[:, None, None]
    # muffa già nell'immagine lungo i bordi: schiarita (pixel scuri e verdastri vicino ai lati)
    bordo = np.clip(1 - np.minimum(xx, 1 - xx) / .14, 0, 1)
    scuro = np.clip((.62 - L) * 4, 0, 1) * np.clip((a[..., 1] - a[..., 2]) * 8 + .4, 0, 1)
    k = sfoca(bordo * scuro, 3)[..., None] * .5
    a = a * (1 - k) + (a * .45 + np.array([.62, .60, .50]) * .55) * k
    # chiazze (centro v dall'arco alla facciata, centro u dal muro giallo al muro della scala, raggio; frazioni dell'immagine):
    # poche al centro, più fitte a contatto col muro della scala (u = 0,79, v da 0,46 a 1) e attorno alla panca (v 0,63–0,90)
    chiazze = [(.24, .40, .05), (.46, .33, .04), (.55, .54, .05), (.74, .42, .04), (.86, .56, .04),
               (.52, .74, .04), (.64, .71, .045), (.75, .72, .05), (.88, .715, .045), (.97, .73, .04)]
    m = np.zeros((h, w))
    for i, (cy, cx, r) in enumerate(chiazze):
        d = np.sqrt(((yy - cy) * h / w) ** 2 + (xx - cx) ** 2) / r
        m = np.maximum(m, np.clip(1.4 - d - .7 * rumore(h, w, 24, i), 0, 1))
    # striscia a contatto col muro della scala (faccia a u = 0,77, dove la scala comincia, v = 0,46) fino alla facciata
    striscia = np.clip(1 - np.abs(xx - .752) / .03, 0, 1) * np.clip((yy - .46) / .04, 0, 1)
    s = np.clip(striscia * 1.7 - .8 * rumore(h, w, 20, 50), 0, 1)
    m = np.clip(m * (.45 + 1.0 * fuga) * (.5 + 1.0 * rumore(h, w, 5, 99)), 0, .65)
    m = np.maximum(m, np.clip(s * (.75 + .6 * fuga) * (.6 + .8 * rumore(h, w, 5, 98)), 0, .8))   # contro il muro più marcata
    verde = np.array([.36, .40, .24])                              # muschio e muffa, un po' più chiari di quelli ai bordi
    a = a * (1 - m[..., None]) + (a * verde * 1.9) * m[..., None]
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))


def grana():
    L = np.asarray(Image.open(TEX + 'pavimento_lastre.webp').convert('L'), float) / 255
    hp = L - sfoca(L, 5)
    # le fughe vecchie non devono vedersi: i loro pixel (e un bordo attorno) si riempiono con la grana
    # di un punto spostato che sta dentro una lastra
    fuga = sfoca((sfoca(L, 10) - sfoca(L, 2) > .025).astype(float), 3) > .08
    for dy, dx in [(37, 53), (-61, 29), (83, -71), (-19, -97), (113, 41), (-131, -23)]:
        f2 = np.roll(fuga, (dy, dx), (0, 1))
        usa = fuga & ~f2
        hp[usa] = np.roll(hp, (dy, dx), (0, 1))[usa]
        fuga = fuga & f2
    hp[fuga] = 0
    hp = np.clip(hp, -.12, .12) / .12
    g = Image.fromarray(((.5 + .5 * hp) * 255).astype(np.uint8), 'L').resize((1024, 1024), Image.LANCZOS)
    g.save(TEX + 'pavimento_grana.webp', quality=70)
    g.resize((512, 512), Image.LANCZOS).save(TEX + 'pavimento_grana-tel.webp', quality=70)


if __name__ == '__main__':
    im = Image.open(sys.argv[1]).convert('RGB').crop(RITAGLIO).resize(LATO, Image.LANCZOS)
    im = muffa(im)
    im.save(TEX + 'pavimento_patio.webp', quality=86)
    im.resize((LATO[0] // 2, LATO[1] // 2), Image.LANCZOS).save(TEX + 'pavimento_patio-tel.webp', quality=86)
    grana()
