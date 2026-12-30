"""Quali pezzi pieni hanno parti trasparenti, letti dalle pagine 'alfa' del primo giro. Lo chiama cuoci.js"""
import sys, json, numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
D = sys.argv[1]; J = json.load(open(f'{D}/pezzi.json')); U = json.load(open(f'{D}/uv.json')); ub = open(f'{D}/uv.bin', 'rb').read()
A = [np.asarray(Image.open(f'{D}/alfa-{g}.png').convert('L')) for g in range(U['pagine'])]; out = {}
rng = np.random.default_rng(1)
for j, u in zip(J, U['p']):
    if not u or j['classe'] != 'o': continue
    I = np.frombuffer(ub, np.uint32, u['ni'], u['i']).reshape(-1, 3); uv = np.frombuffer(ub, np.float32, u['nv'] * 2, u['uv']).reshape(-1, 2); pg = np.frombuffer(ub, np.uint32, u['nv'], u['pg'])
    I = I[pg[I[:, 0]] < 999]
    if not len(I): continue
    a, b, c = uv[I[:, 0]], uv[I[:, 1]], uv[I[:, 2]]; ar = np.abs((b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (c[:, 0] - a[:, 0]))
    if ar.sum() <= 0: continue
    t = rng.choice(len(I), 1500, p=ar / ar.sum()); r = rng.random((1500, 2)); r[r.sum(1) > 1] = 1 - r[r.sum(1) > 1]; r = r * .9 + .03
    p = a[t] + (b[t] - a[t]) * r[:, :1] + (c[t] - a[t]) * r[:, 1:]; g = pg[I[t, 0]]; H = U['h']
    x = np.clip((p[:, 0] * U['w']).astype(int), 0, U['w'] - 1); y = np.clip(((1 - p[:, 1]) * H).astype(int), 0, H - 1); v = np.array([A[k][yy, xx] for k, yy, xx in zip(g, y, x)])
    out.setdefault(j['da'], []).append(((v > 0) & (v < 235)).mean())   # zero: caduto fuori dal bordo di un pezzo sottile
print(json.dumps([k for k, v in out.items() if max(v) > .04]))
