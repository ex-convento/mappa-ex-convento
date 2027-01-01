#!/usr/bin/env python3
"""Mette in cotta/ ciò che ha fatto cuoci.js (giro 201): unisce i pezzi che non hanno un ruolo, comprime forme e immagini.
     python3 tools/cottura/impacca.py cartella-di-lavoro [stanze]      (TOKTX: il programma toktx di KTX-Software; NODI: node_modules con meshoptimizer)
   Se cambia qualcosa, aumentare VERSIONE_COTTA in nuova/index.html."""
import json, os, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
Image.MAX_IMAGE_PIXELS = None
D = Path(sys.argv[1]); QUI = Path(__file__).resolve().parents[2]; FUORI = QUI / 'cotta'; FUORI.mkdir(exist_ok=True)
TOKTX = os.environ.get('TOKTX', 'toktx')
STANZE = sys.argv[2].split(',') if len(sys.argv) > 2 else [p.name for p in D.iterdir() if (p / 'uv.json').exists()]


def lineare(x):
    x = x / 255.; return np.where(x <= .04045, x / 12.92, ((x + .055) / 1.055) ** 2.4)


def forme(st):
    d = D / st; C = json.loads((d / 'chi.json').read_text()); J = json.loads((d / 'pezzi.json').read_text()); U = json.loads((d / 'uv.json').read_text())
    ub, pb = (d / 'uv.bin').read_bytes(), (d / 'pezzi.bin').read_bytes(); G = {}
    for k, j in enumerate(J):
        c = C['pezzi'][j['da']]; rif = c['rif']; P = np.frombuffer(pb, np.float32, j['nv'] * 3, j['p']).reshape(-1, 3)
        if j['casella']:
            I = np.frombuffer(pb, np.uint32, j['ni'], j['i']); G[('casella', k)] = (rif, 'casella', 0, [(P, np.zeros((len(P), 3), np.float32), I, None)]); continue
        u = U['p'][k]; x = np.frombuffer(ub, np.uint32, u['nv'], u['x']); F = None if j.get('piede') is None else np.frombuffer(pb, np.float32, j['nv'] * 4, j['piede']).reshape(-1, 4); I = np.frombuffer(ub, np.uint32, u['ni'], u['i']).reshape(-1, 3); uv = np.frombuffer(ub, np.float32, u['nv'] * 2, u['uv']).reshape(-1, 2); pg = np.frombuffer(ub, np.uint32, u['nv'], u['pg'])
        for g in np.unique(pg[I[:, 0]]):
            if g > 999: continue
            t = I[pg[I[:, 0]] == g].ravel(); v, inv = np.unique(t, return_inverse=True)
            strato = U['alfa'].index(g) if c['classe'] != 'o' else int(g)   # le pagine di una stanza sono gli strati di una sola immagine
            firma = (json.dumps(rif, sort_keys=True), c['classe']); G.setdefault(firma, (rif, c['classe'], 0, []))[3].append((P[x[v]], np.concatenate([uv[v], np.full((len(v), 1), strato, np.float32)], 1), inv.astype(np.uint32), None if F is None else F[x[v]]))
    # i pezzi grandi si dividono in riquadri: ciò che è fuori dalla vista o dentro una stanza chiusa non si disegna
    passo = 20. if st == 'esterno' else 3.5
    def riquadri(L):
        for P, X, I, F in L:
            t = I.reshape(-1, 3); c = P[t].mean(1); k = np.floor(c / passo).astype(np.int64); k[:, 1] = np.floor(c[:, 1] / 3.6)
            if st == 'esterno':   # i dintorni a riquadri larghi
                via = np.hypot(np.maximum(np.maximum(-20 - c[:, 0], c[:, 0] - 10), 0), np.maximum(np.maximum(-36 - c[:, 2], c[:, 2] - 20), 0)) > 12; k[:, 1] = 0; k[via] = np.floor(c[via] / 70).astype(np.int64) + 1000; k[via, 1] = 0
            u, di = np.unique(k, axis=0, return_inverse=True); di = di.ravel()
            for n in range(len(u)):
                v, inv = np.unique(t[di == n].ravel(), return_inverse=True)
                yield tuple(u[n]), (P[v], X[v], inv.ravel().astype(np.uint32), None if F is None else F[v])
    H = []
    for rif, cl, g, L in G.values():
        n = sum(len(a[2]) for a in L) // 3; P = np.concatenate([a[0] for a in L])
        if cl == 'casella' or n < 1500 or (P.max(0) - P.min(0)).max() < passo * 1.3: H.append((rif, cl, g, L)); continue
        M = {}
        for q, a in riquadri(L): M.setdefault(q, []).append(a)
        H += [(rif, cl, g, a) for a in M.values()]
    pezzi, righe, bl = [], [], []
    for rif, cl, g, L in H:
        n = 0; I = []
        for P, _, i, _ in L: I.append(i + n); n += len(P)
        P = np.concatenate([a[0] for a in L]); X = np.concatenate([a[1] for a in L]); I = np.concatenate(I)
        F = None if L[0][3] is None else np.concatenate([a[3] for a in L]).astype(np.float32); bl.append((P, X, I, F)); r = {'pg': g, 'nv': len(P), 'ni': len(I)}
        if cl == 'casella': r['casella'] = 1
        if cl == 'f': r['foglia'] = 1
        if cl == 'v': r['vetro'] = 1
        if 'muro' in rif or 'volta' in rif or rif['ud'].get('infisso') or rif['ud'].get('vano'): r.update({'sfuma': 1} | ({} if c.get('doppia', True) else {'una': 1}))   # una: si disegna solo da davanti, come nella mappa vera; da sotto i solai sono neri e mentre svaniscono si vedevano
        if 'insieme' in rif or 'tocco' in rif or 'ripiano' in rif: r['tocca'] = 1
        for k in ('nome', 'intero', 'via'):
            if rif.get(k) is not None: r[k] = rif[k]
        if rif['ud']: r['ud'] = rif['ud']
        pezzi.append(r); righe.append(rif)
    def chi(k):
        m = {}
        for i, r in enumerate(righe):
            for v in (r.get(k) if isinstance(r.get(k), list) else [r[k]] if k in r else []): m.setdefault(v, []).append(i)
        return m
    muri = [dict(w, pz=chi('muro').get(i, [])) for i, w in enumerate(C['muri'])]
    caselle = chi('casella'); rip = chi('ripiano')
    fuori = {'luci': C['luci'], 'pagine': [g for g in range(U['pagine']) if g not in U['alfa']], 'alfa': U['alfa'], 'pezzi': pezzi, 'muri': [{k: v for k, v in w.items() if v is not None} for w in muri if w['pz']], 'volte': sum(chi('volta').values(), []), 'sospesi': sorted(set(sum(chi('sospeso').values(), []))),
             'lati': [[*k.split('|'), v] for k, v in chi('lato').items()], 'zone': [[*k.split('|'), sorted(set(v))] for k, v in chi('zona').items()], 'insiemi': list(chi('insieme').values()), 'tocchi': list(chi('tocco').values()),
             'ripiani': [{'amb': r['amb'], 'zona': r['zona'], 'modulo': r['modulo'], 'i': r['i'], 'pz': rip.get(r['i0'], []), 'caselle': caselle.get(r['i0'] + 1, [])} for r in C['ripiani'] if r['amb'] == st]}
    # posizioni a 16 bit dove il passo resta sotto il mezzo millimetro, uv a 16 bit
    with tempfile.TemporaryDirectory() as tmp:
        t = Path(tmp); meta = []; f = open(t / 'g.bin', 'wb'); o = 0
        for (P, X, I, F), r in zip(bl, pezzi):
            lo = P.min(0); s = float((P.max(0) - lo).max()) / 65535 or 1e-9
            if s <= .0006:
                q = np.zeros((len(P), 4), np.uint16); q[:, :3] = np.round((P - lo) / s).clip(0, 65535); q[:, 3] = X[:, 2]; r['pv'] = 8; r['o'] = [round(float(v), 5) for v in lo]; r['s'] = s; a = q.tobytes()
            else: r['pv'] = 16; a = np.concatenate([P, X[:, 2:3]], 1).astype(np.float32).tobytes()
            x = np.round(X[:, :2].clip(0, 1) * 65535).astype(np.uint16).tobytes(); i = I.astype(np.uint32).tobytes(); r['bi'] = 2 if len(P) < 65536 else 4
            e = b'' if F is None else F.tobytes(); f.write(a); f.write(x); f.write(i); f.write(e); meta.append([o, len(a), len(x), len(i), r['pv'], r['nv'], r['ni'], r['bi'], len(e)]); o += len(a) + len(x) + len(i) + len(e)
        f.close(); (t / 'm.json').write_text(json.dumps(meta))
        # scala delle posizioni; se si semplifica (non foglie, vetri, caselle); peso delle uv, in metri per pagina
        (t / 'z.json').write_text(json.dumps([[r.get('s', 1), 0 if cl_ else 1, 4096 * (.02 if st == 'esterno' else .006)] for r, cl_ in ((r, r.get('foglia') or r.get('vetro') or r.get('casella')) for r in pezzi)])); subprocess.run(['node', str(Path(__file__).with_name('stringi.mjs')), tmp], check=True)
        R = json.loads((t / 'r.json').read_text())
        for r, a in zip(pezzi, R): r['p'], r['x'], r['i'], r['nv'] = a[0], a[1], a[2], a[3]
        for r, a in zip(pezzi, R):
            if a[4]: r['f'] = a[4]
            r['ni'] = a[5][-1][0] + a[5][-1][1]; r['lod'] = a[5]
        (FUORI / f'{st}.bin').write_bytes((t / 'out.bin').read_bytes())
    (FUORI / f'{st}.json').write_text(json.dumps(fuori, separators=(',', ':'), ensure_ascii=False) + '\n')
    print(st, 'pezzi', len(pezzi), 'triangoli', [sum(r['lod'][min(k, len(r['lod']) - 1)][1] for r in pezzi) // 3 for k in range(4)], 'forme', round((FUORI / f'{st}.bin').stat().st_size / 1e6, 2), 'MB', flush=True)
    return U, C['luci']


def immagine(a):
    st, luce, g, alfa = a; d = D / st; da = d / f'{luce}-{g}.png'; fatta = FUORI / f'{st}-{luce}-{g}.ktx2'
    if fatta.exists() and fatta.stat().st_mtime > da.stat().st_mtime: return
    c = np.asarray(Image.open(da).convert('RGB')); m = np.asarray(Image.open(d / f'maschera-{g}.png').convert('L')) > 60
    if c.max() == 0: raise SystemExit(f'pagina nera: {da}')
    if alfa: al = np.asarray(Image.open(d / f'alfa-{g}.png').convert('L')); m &= al > 60
    i = nd.distance_transform_edt(~m, return_distances=False, return_indices=True); r = c[i[0], i[1]]
    im = Image.fromarray(r)
    if alfa: im.putalpha(Image.fromarray((lineare(al) * 255).round().astype(np.uint8)))
    p = d / f'_{luce}-{g}.png'; im.transpose(Image.FLIP_TOP_BOTTOM).save(p, compress_level=1)
    subprocess.run([TOKTX, '--t2', '--encode', 'etc1s', '--clevel', '1', '--qlevel', '255', '--genmipmap', '--assign_oetf', 'srgb', str(p.with_suffix('.ktx2')), str(p)], check=True); p.unlink(); os.replace(p.with_suffix('.ktx2'), fatta)
    print('  ', fatta.name, round(fatta.stat().st_size / 1e6, 2), 'MB', flush=True)


L = []
for st in STANZE:
    U, luci = forme(st)
    L += [(st, l, g, g in U['alfa']) for l in luci if (D / st / f'{l}-0.png').exists() for g in range(U['pagine'])]
(FUORI / 'indice.json').write_text(json.dumps({'cielo': json.loads((D / 'cielo.json').read_text()) if (D / 'cielo.json').exists() else json.loads((FUORI / 'indice.json').read_text())['cielo'], 'descrizioni': json.loads((D / 'descrizioni.json').read_text())}, separators=(',', ':'), ensure_ascii=False) + '\n')
with ThreadPoolExecutor(int(os.environ.get('INSIEME', 2))) as p: list(p.map(immagine, L))
print('cotta/', round(sum(f.stat().st_size for f in FUORI.iterdir()) / 1e6, 1), 'MB')
