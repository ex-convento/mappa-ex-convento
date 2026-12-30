"""Stende i pezzi di una stanza sulle pagine (xatlas). Lo chiama cuoci.js. Due gruppi: pieni, e quelli con parti trasparenti (foglie, vetri), su pagine loro."""
import sys, json, time, numpy as np, xatlas
D, PAG = sys.argv[1], int(sys.argv[2])
J = json.load(open(f'{D}/pezzi.json')); B = open(f'{D}/pezzi.bin', 'rb').read(); t = time.time()
out = open(f'{D}/uv.bin', 'wb'); R = [None] * len(J); o = 0; base = 0; alfa = []; W = H = PAG
for gruppo in (0, 1):
    qui = [k for k, p in enumerate(J) if not p['casella'] and (p['classe'] != 'o') == bool(gruppo)]
    if not qui: continue
    A = xatlas.Atlas()
    for k in qui:
        p = J[k]; P = np.frombuffer(B, np.float32, p['nv'] * 3, p['p']).reshape(-1, 3); N = np.frombuffer(B, np.float32, p['nv'] * 3, p['n']).reshape(-1, 3); I = np.frombuffer(B, np.uint32, p['ni'], p['i']).reshape(-1, 3)
        A.add_mesh(np.ascontiguousarray((P - P.mean(0)) * p['k']), np.ascontiguousarray(I), np.ascontiguousarray(N))   # in punti
    co = xatlas.ChartOptions(); co.max_iterations = 1; co.normal_deviation_weight = 2; co.max_cost = 4; co.fix_winding = True
    po = xatlas.PackOptions(); po.texels_per_unit = 1.0; po.resolution = PAG; po.padding = 4; po.max_chart_size = PAG - 24;   # un prato può essere più grande di una pagina: si rimpicciolisce
    po.rotate_charts = True; po.bilinear = True; po.blockAlign = True; po.create_image = False
    A.generate(co, po)
    print('  pagine', A.atlas_count, 'carte', A.chart_count, 'uso', [round(A.get_utilization(i), 2) for i in range(A.atlas_count)], round(time.time() - t), 's')
    for n, k in enumerate(qui):
        r = A.get_mesh(n); x, i, uv = r[:3]
        try: pg = np.asarray(A.get_mesh_vertex_assignment(n)[0]).astype(np.int64)
        except Exception: pg = np.zeros(len(x), np.int64)
        pg = np.where((pg < 0) | (pg > 900), 5000, pg + base).astype(np.uint32)
        rec = {'nv': len(x), 'ni': int(i.size)}
        for c, a in (('x', x.astype(np.uint32)), ('i', i.astype(np.uint32).ravel()), ('uv', uv.astype(np.float32)), ('pg', pg)):
            b = np.ascontiguousarray(a).tobytes(); rec[c] = o; out.write(b); o += len(b)
        R[k] = rec
        f = i.reshape(-1, 3); fuori = pg[f[:, 0]] > 900
        if fuori.any():
            P = np.frombuffer(B, np.float32, J[k]['nv'] * 3, J[k]['p']).reshape(-1, 3)[x]; q = f[fuori]; a = np.linalg.norm(np.cross(P[q[:, 1]] - P[q[:, 0]], P[q[:, 2]] - P[q[:, 0]]), axis=1).sum() / 2
            if a > .05: print('  ATTENZIONE: senza posto', J[k]['da'], J[k]['classe'], round(float(a), 1), 'm2')
    if gruppo: alfa = list(range(base, base + A.atlas_count))
    base += A.atlas_count
json.dump({'pagine': base, 'alfa': alfa, 'w': W, 'h': H, 'p': R}, open(f'{D}/uv.json', 'w'))
