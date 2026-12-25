"""Luce di una stanza intera calcolata con Blender (Cycles): giro 155, prova sullo Studio. Prima: tools/luce_blender.js.
Uso (Blender come modulo Python: pip install bpy): python tools/luce_blender.py cartella [raggi=256] [cartella delle texture]
Con SOLO=1 non ricalcola: rifà solo le immagini da cartella/cotto.npz; con SOLO=vertici ricalcola solo le cose piccole. Dopo il calcolo, una seconda volta con SOLO=buio: rimisura
i punti rimasti senza luce, un centimetro più in là.

Le facce grandi (piani, muri, volta, pavimento) hanno un riquadro nell'immagine, le cose piccole un valore per vertice. Per non far nascere ombre false dove due pezzi si toccano,
la luce si misura su copie sottili delle superfici, staccate di un millimetro e invisibili ai raggi; a fare ombra e a riflettere sono i pezzi veri.
Esce studio_blender.webp (tre fasce: giorno a colori, sera rimbalzata a colori, quanto si vedono le applique) e studio_blender.bin (dove legge la luce ogni vertice)."""
import sys, os, json, re, math, time
import numpy as np
D = sys.argv[1]; RAGGI = int(sys.argv[2]) if len(sys.argv) > 2 else 256
RADICE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = sys.argv[3] if len(sys.argv) > 3 else RADICE + '/prova/texture'
STANZE = RADICE + '/prova/stanze/'
W = 1280   # larghezza dell'immagine; l'altezza viene da sé
PASSO = {'pavimento': .012, 'muro': .022, 'volta': .03, 'oggetto': .017}   # metri per punto
pz = json.load(open(D + '/pezzi.json')); CENTRO = np.array([.16, 1.8, .235]); dati = np.fromfile(D + '/pezzi.bin', np.float32); k = 0
for q in pz:
    a = dati[k:k + q['n'] * 8].reshape(-1, 8); k += q['n'] * 8; q['p'], q['nn'], q['uv'] = a[:, :3].astype(float), a[:, 3:6].astype(float), a[:, 6:].astype(float)
    q['i'] = dati[k:k + q['t']].astype(int).reshape(-1, 3) if q['t'] else np.arange(q['n']).reshape(-1, 3); k += q['t']

# ---------- riquadri: gruppi di triangoli piani, o le falde della volta ----------
def gruppi(q):
    I, P = q['i'], q['p']; e = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); A = np.linalg.norm(e, axis=1); n = e / np.maximum(A, 1e-12)[:, None]; q['tn'], q['ta'] = n, A / 2
    if q['tipo'] == 'volta' and q['t']: return [np.arange(len(I))]
    if not q['t']:   # senza indici: per piano
        d = np.round(np.concatenate([n * 50, (n * P[I[:, 0]]).sum(1, keepdims=True) * 200], 1)); _, g = np.unique(d, axis=0, return_inverse=True); g = g.ravel()
    else:
        g = np.arange(q['n'])
        while True:   # etichetta minima dei vertici collegati
            m = g[I].min(1); h = g.copy(); np.minimum.at(h, I.ravel(), np.repeat(m, 3)); h = h[h]
            if (h == g).all(): break
            g = h
        g = g[I[:, 0]]
    o = np.argsort(g, kind='stable'); t = np.flatnonzero(np.diff(g[o])) + 1; return np.split(o, t)
CARTE = []
for j, q in enumerate(pz):
    q['carta'] = np.full(q['n'], -1)
    for T in gruppi(q):
        v = np.unique(q['i'][T]); ar = q['ta'][T].sum()
        if q['tipo'] == 'volta' and q['t']: uv = q['uv'][v]; n = None
        else:
            if ar < .0015: continue
            n = (q['tn'][T] * q['ta'][T][:, None]).sum(0); n /= np.linalg.norm(n) + 1e-12
            if (q['tn'][T] @ n).min() < .9995 and (q['tn'][T] @ n)[q['ta'][T] > 1e-7].min() < .999: continue
            if (q['nn'][v] @ n).min() < .97: continue   # spigoli arrotondati: un valore per vertice
            E = q['p'][q['i'][T]]; l = (np.roll(E, -1, 1) - E).reshape(-1, 3); l = l[np.argsort(-np.linalg.norm(l, axis=1))[:40]]; meglio = 1e9
            for u in l:   # il lato che dà il rettangolo più piccolo
                u = u - n * (u @ n); u = u / (np.linalg.norm(u) + 1e-12); t = np.stack([q['p'][v] @ u, q['p'][v] @ np.cross(n, u)], 1); m = np.prod(t.max(0) - t.min(0))
                if m < meglio - 1e-9: meglio, uv = m, t
        lo = uv.min(0); wh = uv.max(0) - lo
        if wh.max() < .07 or wh.min() < .012: continue
        s = PASSO[q['tipo']]
        m = q['p'][v].mean(0); dietro = n is not None and n @ (CENTRO - m) < 0
        if q['tipo'] == 'muro' and (dietro or n[1] > .9 and m[1] > 3.5): q.setdefault('fuori', []).append(v); continue   # facce esterne e cima dei muri: si vedono solo dall'alto, e la luce lì non arriva. Un valore fisso
        w, h = (max(3, int(round(x / s)) + 1) for x in wh); a = (uv - lo) / np.maximum(wh, 1e-9)
        if w < h: w, h, a = h, w, a[:, ::-1]
        if w > W - 2: w = W - 2
        q['carta'][v] = len(CARTE); CARTE.append(dict(j=j, v=v, T=T, w=w, h=h, a=a, dietro=dietro and (abs(m[0] - CENTRO[0]) > 1.9 or abs(m[2] - CENTRO[2]) > 1.6)))
o = sorted(range(len(CARTE)), key=lambda i: (-CARTE[i]['h'], -CARTE[i]['w'])); file = []; y = 0
for i in o:
    c = CARTE[i]; a, b = c['w'] + 2, c['h'] + 2; f = next((f for f in file if f[1] + a <= W and b <= f[2]), None)
    if not f: f = [y, 0, b]; file.append(f); y += b
    c['x'], c['y'] = f[1] + 1, f[0] + 1; f[1] += a
H = (y + 15) // 16 * 16; NV = sum(q['n'] for q in pz); print('riquadri', len(CARTE), 'immagine', W, 'x', H, 'vertici con riquadro', sum((q['carta'] >= 0).sum() for q in pz), 'su', NV)

FARI = eval(re.search(r'FARETTI=(\[\[[\s\S]*?\]\]);', open(STANZE + 'studio.js').read())[1]); LAB = eval(re.search(r'FARETTI=(\[\[[\s\S]*?\]\]);', open(STANZE + 'laboratorio.js').read())[1])
def faro(x, z, ax, az, f, quota, gira=False):
    d = np.array([-math.sin(az), -math.cos(ax) * math.cos(az), math.sin(ax)]); d /= np.linalg.norm(d); p = np.array([x, quota, z]) + d * .1
    return (np.array([-9.2 - p[0], p[1], -.52 - p[2]]), d * [-1, 1, -1], f) if gira else (p, d, f)
SUOI = [faro(x, z, ax, az, f, 2.88) for x, z, ax, az, f in FARI]; VICINI = [faro(*r[:5], 3.166, True) for r in LAB]
liscio = lambda x: np.clip(x, 0, 1) ** 2 * (3 - 2 * np.clip(x, 0, 1)); C0, C1 = math.cos(.95), math.cos(.3)
def diretta(P, N):
    """la stessa formula di luceFaretti in prova/attrezzi.js, senza ombre"""
    t = np.zeros(len(P))
    for p, d, f in SUOI:
        v = p - P; r = np.linalg.norm(v, axis=1); v /= r[:, None]; t += liscio((-(v @ d) - C0) / (C1 - C0)) * np.maximum((v * N).sum(1), 0) / (r * r + 1) * f
    return t

# ---------- superfici di misura ----------
LV = 2; VW = 2048; per = VW // (LV + 1); VH = ((NV + per - 1) // per) * (LV + 1); VH = (VH + 15) // 16 * 16   # ogni vertice: un quadratino di 2 x 2 punti in una seconda immagine
mis_p, mis_uv, mis_n = [], [], []
for c in CARTE:
    q = pz[c['j']]; loc = np.full(q['n'], -1); loc[c['v']] = np.arange(len(c['v'])); I = q['i'][c['T']]; I = I[q['ta'][c['T']] > 1e-8]
    N = q['nn'][c['v']]
    if q['tipo'] == 'volta': N = N * np.sign((N * (CENTRO - q['p'][c['v']])).sum(1, keepdims=True))   # la volta guarda verso la stanza
    P = q['p'][c['v']] + N * (.004 if q['tipo'] == 'volta' else .0012); uv = np.stack([(c['x'] + .5 + c['a'][:, 0] * (c['w'] - 1)) / W, (c['y'] + .5 + c['a'][:, 1] * (c['h'] - 1)) / H], 1)
    # mezzo punto in più attorno, così anche i punti sul bordo si misurano
    e = .5 / np.array([max(1, c['w'] - 1), max(1, c['h'] - 1)]); s = np.sign(c['a'] - .5) * (np.abs(c['a'] - .5) > .4999); uv = uv + s * .5 / [W, H]
    t = loc[I]; giu = (np.cross(P[t[:, 1]] - P[t[:, 0]], P[t[:, 2]] - P[t[:, 0]]) * N[t].sum(1)).sum(1) < 0; t[giu] = t[giu][:, ::-1]
    mis_p.append(P[t]); mis_uv.append(uv[t]); mis_n.append(N[t])
CP, CUV, CN = (np.concatenate(x).reshape(-1, x[0].shape[-1]) for x in (mis_p, mis_uv, mis_n))
VP, VN = [], []
for q in pz:
    I = q['i']; b = q['p'][I].mean(1); s = np.zeros((q['n'], 3)); w = np.zeros(q['n']); a = np.maximum(q['ta'], 1e-9)
    for m in range(3): np.add.at(s, I[:, m], b * a[:, None]); np.add.at(w, I[:, m], a)
    cen = np.where(w[:, None] > 0, s / np.maximum(w, 1e-12)[:, None], q['p']); d = cen - q['p']; l = np.linalg.norm(d, axis=1, keepdims=True)
    # un po' verso il centro della faccia: sullo spigolo si misurerebbe l'oggetto accanto. Sulle superfici curve pochissimo e solo di lato: verso il centro si entra nello spessore (bordi di tazze e secchi)
    curva = np.zeros(q['n'], bool)
    for m in range(3): np.logical_or.at(curva, I[:, m], ((q['tn'] * q['nn'][I[:, m]]).sum(1) < .995) & (q['ta'] > 1e-8))
    curva = curva[:, None]; d = np.where(curva, d - q['nn'] * (d * q['nn']).sum(1, keepdims=True), d); l = np.linalg.norm(d, axis=1, keepdims=True)
    VP.append(q['p'] + d * np.minimum(.3, np.where(curva, .003, .02) / np.maximum(l, 1e-9)) + q['nn'] * .0018); VN.append(q['nn'])
VP, VN = np.concatenate(VP), np.concatenate(VN); T1 = np.cross(VN, np.where(np.abs(VN[:, 1:2]) < .9, [[0, 1, 0]], [[1, 0, 0]])); T1 /= np.linalg.norm(T1, axis=1, keepdims=True) + 1e-12; T2 = np.cross(VN, T1)
def al_buio(Z):
    """i vertici a cui non arriva niente: di solito facce rivolte verso l'interno di un guscio sottile (il secchio giallo), misurate dentro lo spessore"""
    i = np.arange(NV); return np.flatnonzero(sum(Z[k + '_vertici'][i // per * (LV + 1), i % per * (LV + 1), 1] for k in ('dir', 'rim', 'lab', 'giorno')) < .02)
SOLO = os.environ.get('SOLO')   # 1: solo le immagini; vertici: ricalcola solo le cose piccole; buio: solo la seconda misura dei punti al buio
if SOLO == 'buio': BUI = al_buio(np.load(D + '/cotto.npz')); print('punti al buio', len(BUI), 'su', NV)
if SOLO != '1':
    import bpy
    from mathutils import Matrix, Vector
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = RAGGI; cy.use_adaptive_sampling = False
    cy.max_bounces = 8; cy.diffuse_bounces = 8; cy.sample_clamp_indirect = 20; cy.caustics_reflective = cy.caustics_refractive = False; sc.render.threads_mode = 'AUTO'
    g2b = lambda P: np.stack([P[..., 0], -P[..., 2], P[..., 1]], -1)   # y in alto nella pagina, z in Blender
    def maglia(nome, P, uv=None, col=None, mat=None):
        n = len(P); m = bpy.data.meshes.new(nome); m.vertices.add(n); m.loops.add(n); m.polygons.add(n // 3); m.vertices.foreach_set('co', g2b(P).astype(np.float32).ravel()); m.loops.foreach_set('vertex_index', np.arange(n, dtype=np.int32)); m.polygons.foreach_set('loop_start', np.arange(0, n, 3, dtype=np.int32))
        if uv is not None: m.uv_layers.new(name='uv').data.foreach_set('uv', uv.astype(np.float32).ravel())
        if col is not None: m.color_attributes.new('col', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', col.astype(np.float32).ravel())
        m.update(); m.validate(); ob = bpy.data.objects.new(nome, m); sc.collection.objects.link(ob); m.materials.append(mat); return ob
    def materiale(nome, f):
        m = bpy.data.materials.new(nome); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); f(t); return m
    def diffuso(t):
        o, d, c = t.nodes.new('ShaderNodeOutputMaterial'), t.nodes.new('ShaderNodeBsdfDiffuse'), t.nodes.new('ShaderNodeVertexColor'); c.layer_name = 'col'; t.links.new(c.outputs['Color'], d.inputs['Color']); t.links.new(d.outputs[0], o.inputs[0])
    sce = np.fromfile(D + '/scena.bin', np.float32).reshape(-1, 12); col = np.ones((len(sce) * 3, 4)); col[:, :3] = np.repeat(sce[:, 9:12], 3, 0); maglia('stanza', sce[:, :9].reshape(-1, 3), col=col, mat=materiale('stanza', diffuso))
    imm = {}
    def misura(nome, w, h):
        im = bpy.data.images.new(nome, w, h, alpha=True, float_buffer=True); im.colorspace_settings.name = 'Non-Color'; imm[nome] = im
        def f(t):
            o, d, i = t.nodes.new('ShaderNodeOutputMaterial'), t.nodes.new('ShaderNodeBsdfDiffuse'), t.nodes.new('ShaderNodeTexImage'); i.image = im; t.links.new(d.outputs[0], o.inputs[0]); t.nodes.active = i
        return materiale(nome, f)
    q = .0012; VQ = VP.copy()
    if SOLO == 'buio': VQ[BUI] += VN[BUI] * .011
    Q = np.stack([VQ - T1 * q - T2 * q, VQ + T1 * q - T2 * q, VQ + T1 * q + T2 * q, VQ - T1 * q - T2 * q, VQ + T1 * q + T2 * q, VQ - T1 * q + T2 * q], 1)
    i = np.arange(NV); x0, y0 = i % per * (LV + 1), i // per * (LV + 1); A = np.array([[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) * LV; VU = (np.stack([x0, y0], 1)[:, None] + A) / [VW, VH]
    if SOLO == 'buio': i = np.repeat(BUI, 1); Q, VU = Q[BUI], VU[BUI]
    ob = [maglia('carte', CP, uv=CUV, mat=misura('carte', W, H)), maglia('vertici', Q.reshape(-1, 3), uv=VU.reshape(-1, 2), mat=misura('vertici', VW, VH))]
    for o in ob: o.visible_diffuse = o.visible_glossy = o.visible_transmission = o.visible_shadow = o.visible_volume_scatter = False
    # luci: applique vere (vetro di 22 x 8 cm) e faretti del Laboratorio, con lo stesso cono e la stessa caduta della pagina: 1 / (r² + 1)
    def lampada(p, d, f, w, h):
        l = bpy.data.lights.new('l', 'AREA'); l.shape = 'RECTANGLE' if h else 'DISK'; l.size = w
        if h: l.size_y = h
        l.energy = 1; l.use_nodes = True; t = l.node_tree; t.nodes.clear(); N = lambda k, **a: (lambda n: [setattr(n, x, y) for x, y in a.items()] and n or n)(t.nodes.new(k)); L = t.links.new
        o, e, fo, g, dot, mr = N('ShaderNodeOutputLight'), N('ShaderNodeEmission'), N('ShaderNodeLightFalloff'), N('ShaderNodeNewGeometry'), N('ShaderNodeVectorMath', operation='DOT_PRODUCT'), N('ShaderNodeMapRange', interpolation_type='SMOOTHSTEP')
        cosv, div = N('ShaderNodeVectorMath', operation='DOT_PRODUCT'), N('ShaderNodeMath', operation='DIVIDE')
        ax = Vector(g2b(d)); dot.inputs[1].default_value = ax; L(g.outputs['Incoming'], dot.inputs[0]); mr.inputs['From Min'].default_value, mr.inputs['From Max'].default_value = C0, C1; L(dot.outputs['Value'], mr.inputs['Value'])
        fo.inputs['Strength'].default_value = f * 100; fo.inputs['Smooth'].default_value = 1; L(mr.outputs['Result'], fo.inputs['Strength']) if 0 else None
        mu = N('ShaderNodeMath', operation='MULTIPLY'); L(fo.outputs['Quadratic'], mu.inputs[0]); L(mr.outputs['Result'], mu.inputs[1])
        # una luce ad area di sbieco si vede più stretta: si divide per il coseno, resta solo il cono della pagina
        mx = N('ShaderNodeMath', operation='MAXIMUM'); mx.inputs[1].default_value = .05; L(dot.outputs['Value'], mx.inputs[0]); L(mu.outputs[0], div.inputs[0]); L(mx.outputs[0], div.inputs[1])
        L(div.outputs[0], e.inputs['Strength']); L(e.outputs[0], o.inputs[0]); ob = bpy.data.objects.new('l', l); sc.collection.objects.link(ob)
        z = -ax; lungo = Vector((0, 1, 0)); x = (lungo - z * lungo.dot(z)).normalized(); y = z.cross(x); ob.matrix_world = Matrix.Translation(Vector(g2b(p))) @ Matrix((x, y, z)).transposed().to_4x4(); return ob
    G1, G2 = [lampada(p, d, f, .22, .08) for p, d, f in SUOI], [lampada(p, d, f, .07, 0) for p, d, f in VICINI]
    # giorno: la luce del Laboratorio dalla P4 e quella della finestrella
    def finestra(c, w, h, colore, forza):
        l = bpy.data.lights.new('g', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = w, h; l.energy = forza * w * h; l.color = colore; ob = bpy.data.objects.new('g', l); sc.collection.objects.link(ob); z = Vector((-1, 0, 0)); x = Vector((0, 1, 0)); ob.matrix_world = Matrix.Translation(Vector(g2b(np.array(c)))) @ Matrix((x, z.cross(x), z)).transposed().to_4x4(); return ob
    G3 = [finestra((-3.22, 1.15, .25), 1.26, 2.28, (1, .93, .82), 10), finestra((-2.52, 4.08, .235), .9, .9, (.9, .97, 1.08), 26)]
    sc.world = bpy.data.worlds.new('buio'); sc.world.use_nodes = True; sc.world.node_tree.nodes['Background'].inputs[1].default_value = 0
    fuori = {}
    def cuoci(nome, accese, passate):
        for o in G1 + G2 + G3: o.hide_render = o not in accese
        t = time.time(); bpy.ops.object.select_all(action='DESELECT')
        quali = ob[1:] if SOLO else ob
        for o in quali: o.select_set(True)
        bpy.context.view_layer.objects.active = quali[0]
        for im in imm.values(): im.pixels.foreach_set(np.zeros(im.size[0] * im.size[1] * 4, np.float32))
        bpy.ops.object.bake(type='DIFFUSE', pass_filter=passate, margin=0, use_clear=False, target='IMAGE_TEXTURES')
        for k, im in imm.items():
            a = np.empty(im.size[0] * im.size[1] * 4, np.float32); im.pixels.foreach_get(a); fuori[nome + '_' + k] = a.reshape(im.size[1], im.size[0], 4)
        print('cotto', nome, round(time.time() - t), 's', flush=True)
    cuoci('dir', G1, {'DIRECT'}); cuoci('rim', G1, {'INDIRECT'}); cuoci('lab', G2, {'DIRECT', 'INDIRECT'}); cuoci('giorno', G3, {'DIRECT', 'INDIRECT'})
    if SOLO == 'buio':   # si tengono solo i punti rimisurati
        y0, x0 = BUI // per * (LV + 1), BUI % per * (LV + 1); prima = dict(np.load(D + '/cotto.npz'))
        for k in ('dir', 'rim', 'lab', 'giorno'):
            for dy in range(LV):
                for dx in range(LV): prima[k + '_vertici'][y0 + dy, x0 + dx] = fuori[k + '_vertici'][y0 + dy, x0 + dx]
        fuori = prima
    elif SOLO: fuori = {**np.load(D + '/cotto.npz'), **{k: v for k, v in fuori.items() if k.endswith('_vertici')}}
    np.savez(D + '/cotto.npz', **fuori)

# ---------- dalle misure alle immagini della pagina ----------
Z = np.load(D + '/cotto.npz'); LU = np.array([.2126, .7152, .0722]); lum = lambda x: (x @ LU)[..., None]
S, S1 = lambda g: .6 * g / (g + .45), lambda x: .45 * x / (.6 - x); G, G1 = lambda v: 2.3 * v / (v + .65) + .06, lambda a: .65 * (a - .06) / (2.36 - a)   # luceS e luceG di luceFaretti, e i contrari
def sfuma(x, ok, s):
    r = int(np.ceil(s * 3)); k = np.exp(-.5 * (np.arange(-r, r + 1) / s) ** 2)
    def conv(a):
        for ax in (0, 1):
            q = np.pad(a, [(r, r) if i == ax else (0, 0) for i in range(a.ndim)], mode='edge'); a = sum(w * np.take(q, np.arange(i, i + a.shape[ax]), ax) for i, w in enumerate(k))
        return a
    w = ok[..., None].astype(float); d = conv(w); return np.where(d > 1e-6, conv(x * w) / np.maximum(d, 1e-6), 0), d[..., 0] > 1e-6
def riempi(x, ok):
    """i punti scoperti prendono i valori accanto"""
    x, ok = x.copy(), ok.copy()
    while ok.any() and not ok.all():
        q, o = np.pad(np.where(ok[..., None], x, 0), ((1, 1), (1, 1), (0, 0))), np.pad(ok, 1).astype(float); s = q[:-2, 1:-1] + q[2:, 1:-1] + q[1:-1, :-2] + q[1:-1, 2:]; n = o[:-2, 1:-1] + o[2:, 1:-1] + o[1:-1, :-2] + o[1:-1, 2:]
        m = ~ok & (n > 0); x[m] = s[m] / n[m][:, None]; ok |= m
    return x
T4 = {k: Z[k + '_carte'] for k in ('dir', 'rim', 'lab', 'giorno')}; coperto = T4['dir'][..., 3] > .5; tutti = []
for c in CARTE:
    q = pz[c['j']]; c['s'] = (slice(c['y'], c['y'] + c['h']), slice(c['x'], c['x'] + c['w'])); I = q['i'][c['T']]; loc = np.zeros(q['n'], int); loc[c['v']] = np.arange(len(c['v']))
    # luce diretta senza ombre, punto per punto: la posizione è lineare nel riquadro (sulla volta no: si prende dai vertici)
    P, N = q['p'][c['v']], q['nn'][c['v']]; X, Y = np.meshgrid(np.arange(c['w']) / (c['w'] - 1), np.arange(c['h']) / (c['h'] - 1)); A = np.stack([X.ravel(), Y.ravel()], 1)
    if q['tipo'] == 'volta':
        N = N * np.sign((N * (CENTRO - P)).sum(1, keepdims=True)); i = np.concatenate([((c['a'][None] - A[k:k + 4000, None]) ** 2).sum(-1).argmin(1) for k in range(0, len(A), 4000)]); PP, NN = P[i], N[i]
    else:
        M, *_ = np.linalg.lstsq(np.concatenate([c['a'], np.ones((len(P), 1))], 1), P, rcond=None); PP = np.concatenate([A, np.ones((len(A), 1))], 1) @ M; NN = np.repeat(N.mean(0)[None], len(A), 0)
    c['P'] = PP.reshape(c['h'], c['w'], 3); c['A'] = diretta(PP, NN).reshape(c['h'], c['w'])
PAV = next(c for c in CARTE if pz[c['j']]['tipo'] == 'pavimento'); m = coperto[PAV['s']] & (PAV['A'] > .03); x = T4['dir'][PAV['s']][..., 1][m] / PAV['A'][m]; CAL = np.percentile(x, 85)
gio = lambda k: T4['giorno'][k][..., :3]; ser = lambda k: (T4['rim'][k][..., :3] + T4['lab'][k][..., :3]) / CAL
# livelli: la metà del pavimento resta chiara com'era con tools/luce_sala.c (giorno 0–1 e sera rimbalzata), e sulla soglia della P4 combacia con il Laboratorio (tools/cuci_porte.py)
LIV_G, LIV_S, SOGLIA_G, SOGLIA_S = json.load(open(D + '/livelli.json')) if os.path.exists(D + '/livelli.json') else (.0875, .1137, 1.07, .222)
ok = coperto[PAV['s']]; KG = -np.log(1 - LIV_G) / np.median(lum(gio(PAV['s']))[ok]); KS = LIV_S / np.median(lum(ser(PAV['s']))[ok])
bg = np.concatenate([gio(c['s'])[coperto[c['s']]] for c in CARTE]).mean(0); bg /= bg @ LU; bs = np.concatenate([ser(c['s'])[coperto[c['s']]] for c in CARTE]).mean(0); bs /= bs @ LU
def giorno(x): l = np.maximum(lum(x), 1e-7); t = np.clip(x / l / (1 + (bg - 1) * .7), .2, 3); t = 1 + (t - 1) * .3; return t / lum(t) * (1 - np.exp(-l * KG))
def sera(x): l = np.maximum(lum(x), 1e-7); t = x / l / bs; t = 1 + (np.clip(t / np.maximum(lum(t), 1e-6), .2, 3) - 1) * .7; return t / lum(t) * l * KS   # lineare
print('taratura %.3f · giorno %.2f · sera %.2f' % (CAL, KG, KS))
im = np.zeros((H * 3, W, 3))
for c in CARTE:
    ok = coperto[c['s']]
    if not ok.any(): ok = np.ones_like(ok)
    vis = np.where(c['A'] > 2e-4, T4['dir'][c['s']][..., 1] / CAL / np.maximum(c['A'], 2e-4), 1).clip(0, 1)[..., None]
    s = 2.2 if pz[c['j']]['tipo'] in ('muro', 'volta') else 1.4; g, o1 = sfuma(gio(c['s']), ok, s); e, _ = sfuma(ser(c['s']), ok, s); v, _ = sfuma(vis, ok, .5); g, e = giorno(g), sera(e)
    alto = pz[c['j']]['nn'][c['v']][:, 1].min() > .9 and pz[c['j']]['p'][c['v']][:, 1].mean() > 3.4   # cima delle cornici: si vede solo dall'alto, a volta tolta
    if alto: g, e, v = np.full_like(g, .42), np.full_like(e, .16), np.ones_like(v)
    elif c['dietro']: g, e = np.maximum(g, .06), np.maximum(e, .012)   # il retro dei mobili contro il muro, che dall'alto si vede: scuro, non nero
    if c is PAV:
        P = c['P']; d = np.hypot(P[..., 0] + 3.2, np.maximum(0, np.maximum(-.385 - P[..., 2], P[..., 2] - .90))); w = (1 - liscio(d / 1.9))[..., None]; b = (d < .25) & ok
        dg, ds = SOGLIA_G - np.median(G(lum(g)[b])), SOGLIA_S - np.median(S(lum(e)[b]) + (c['A'][..., None] * v)[b]); print('soglia P4: giorno %+.2f sera %+.3f' % (dg, ds))
        g *= G1(np.clip(G(lum(g)) + w * dg, .07, 1.4)) / np.maximum(lum(g), 1e-4); e *= S1(np.clip(S(lum(e)) + w * ds, .004, .42)) / np.maximum(lum(e), 1e-5)
    b = np.pad(riempi(np.concatenate([g * .7, np.sqrt(e), np.repeat(v, 3, 2)], -1), o1), ((1, 1), (1, 1), (0, 0)), mode='edge')
    for k in range(3): im[k * H + c['y'] - 1:k * H + c['y'] + c['h'] + 1, c['x'] - 1:c['x'] + c['w'] + 1] = b[..., k * 3:k * 3 + 3]
from PIL import Image
im = np.clip(im, 0, 1) * 255 + np.random.default_rng(1).uniform(-.5, .5, im.shape); Image.fromarray(im.round().clip(0, 255).astype(np.uint8)).save(OUT + '/studio_blender.webp', quality=90, method=6)
# vertici senza riquadro: giorno, sera rimbalzata, applique viste
i = np.arange(NV); x0, y0 = i % per * (LV + 1), i // per * (LV + 1); V4 = {}
for k in ('dir', 'rim', 'lab', 'giorno'):
    a = Z[k + '_vertici']; s = 0; w = 0
    for dx in range(LV):
        for dy in range(LV): t = a[y0 + dy, x0 + dx]; s = s + t[:, :3] * t[:, 3:]; w = w + t[:, 3:]
    V4[k] = s / np.maximum(w, 1e-6)
A = diretta(VP, VN); vg, vs = giorno(V4['giorno']) @ LU, sera((V4['rim'] + V4['lab']) / CAL) @ LU; vv = np.where(A > 2e-4, V4['dir'][:, 1] / CAL / np.maximum(A, 2e-4), 1).clip(0, 1)
base = 0; righe = []
for q in pz:
    n = q['n']; g, e, v = vg[base:base + n].copy(), vs[base:base + n].copy(), vv[base:base + n].copy(); base += n
    for T in gruppi(q):   # un vertice affondato in un altro oggetto non deve annerire tutto il pezzo
        t = np.unique(q['i'][T])
        for a, k in ((g, .3), (e, .3)): a[t] = np.maximum(a[t], k * a[t].mean())
    for t in q.get('fuori', []): g[t], e[t], v[t] = .42, .16, 1
    L = np.stack([g, e, v * .9], 1).clip(0, .98)
    for i in np.unique(q['carta'][q['carta'] >= 0]): c = CARTE[i]; L[c['v'], 0] = (c['x'] + .5 + c['a'][:, 0] * (c['w'] - 1)) / W; L[c['v'], 1] = (c['y'] + .5 + c['a'][:, 1] * (c['h'] - 1)) / H; L[c['v'], 2] = 1
    righe.append(L)
with open(OUT + '/studio_blender.bin', 'wb') as f: f.write(np.array([len(pz)] + [q['n'] for q in pz], np.uint32).tobytes()); f.write((np.concatenate(righe) * 65535).round().astype(np.uint16).tobytes())
print('studio_blender: immagine', im.shape[1::-1], os.path.getsize(OUT + '/studio_blender.webp') // 1024, 'KB · vertici', os.path.getsize(OUT + '/studio_blender.bin') // 1024, 'KB')
