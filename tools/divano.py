#!/usr/bin/env python3
"""Divano del Chiostro (giro 206): da "Leather Sofa" di alexguerreros (Sketchfab 812492013524436788d827e100f935f8, CC BY 4.0), tre posti e color vinaccia, al divano vero: due posti, pelle marrone.
   Si taglia via il cuscino di mezzo lungo le due cuciture e si accostano le metà; la pelle cambia tinta e tiene graffi e pieghe.
     python3 tools/divano.py cartella-del-glTF-scompattato      (numpy, pillow) → prova/modelli/divano/"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image
D = Path(sys.argv[1]); OUT = Path(__file__).resolve().parents[1] / 'prova/modelli/divano'; OUT.mkdir(parents=True, exist_ok=True)
J = json.loads((D / 'scene.gltf').read_text()); B = (D / 'scene.bin').read_bytes()
def acc(i):
    a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; t = {5126: '<f4', 5125: '<u4', 5123: '<u2'}[a['componentType']]; n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
    s = v.get('byteStride', 0) or np.dtype(t).itemsize * n; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); return np.stack([np.frombuffer(B, t, n, o + k * s) for k in range(a['count'])])
TAGLIO, SCALA = .50, .555   # mezza larghezza del cuscino di mezzo; metri per unità
V, F = [], []; n = 0
for m in J['meshes']:
    p = m['primitives'][0]; A = p['attributes']; X = np.concatenate([acc(A['POSITION']), acc(A['NORMAL']), acc(A['TEXCOORD_0'])], 1).astype(float)
    for lato in (1, -1):
        for t in acc(p['indices']).reshape(-1, 3).astype(int):
            q = [X[i] for i in t]; d = [lato * a[2] - TAGLIO for a in q]; r = []   # ritaglio del triangolo sul piano della cucitura
            for i in range(3):
                a, b, da, db = q[i], q[(i + 1) % 3], d[i], d[(i + 1) % 3]
                if da >= 0: r.append(a)
                if da * db < 0: r.append(a + (b - a) * da / (da - db))
            if len(r) < 3: continue
            r = np.array(r); r[:, 2] -= lato * TAGLIO; V.append(r); F += [[n, n + i, n + i + 1] for i in range(1, len(r) - 1)]; n += len(r)
V = np.concatenate(V); _, k, w = np.unique(np.round(V, 4), axis=0, return_index=True, return_inverse=True); V = V[k]; F = w.ravel()[np.array(F)]
F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 2] != F[:, 0])]
# davanti verso +z, largo lungo x, piedi a terra, schienale a z = 0
P, N, U = V[:, :3], V[:, 3:6], V[:, 6:8]; gira = lambda a: np.stack([-a[:, 2], a[:, 1], a[:, 0]], 1)
P = gira(P) * SCALA; N = gira(N); N /= np.linalg.norm(N, axis=1, keepdims=True); P[:, 1] -= P[:, 1].min(); P[:, 2] -= P[:, 2].min()
print('misure', np.ptp(P, 0).round(2), 'vertici', len(P), 'triangoli', len(F))
buf = P.astype('<f4').tobytes() + N.astype('<f4').tobytes() + U.astype('<f4').tobytes() + F.astype('<u2').tobytes(); a, b = len(P) * 12, len(P) * 8
def tinta(im):
    x = np.asarray(im.convert('RGB').resize((1024, 1024), Image.LANCZOS)).astype(float) / 255; l = (x @ [.35, .45, .2]); rosso = np.clip((x[..., 0] - x[..., 1]) / .10, 0, 1); m = np.median(l[rosso > .5])
    pelle = np.array([.45, .335, .225]) * np.clip(l / m, .45, 1.9)[..., None] ** .8; y = np.where(rosso[..., None] > .3, pelle, np.where((l > m * 1.15)[..., None], pelle * .95, x * [.9, .8, .7])); return Image.fromarray((y.clip(0, 1) * 255).astype(np.uint8))
T = D / 'textures'; tinta(Image.open(T / 'Sofa_baseColor.png')).resize((512, 512), Image.LANCZOS).save(OUT / 'divano_baseColor.jpg', quality=88)
for f in ('metallicRoughness', 'normal'): Image.open(T / f'Sofa_{f}.png').convert('RGB').resize((512, 512), Image.LANCZOS).save(OUT / f'divano_{f}.jpg', quality=88)
(OUT / 'divano.bin').write_bytes(buf)
(OUT / 'divano.gltf').write_text(json.dumps({'asset': {'version': '2.0'}, 'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': [{'mesh': 0, 'name': 'divano'}], 'meshes': [{'primitives': [{'attributes': {'POSITION': 0, 'NORMAL': 1, 'TEXCOORD_0': 2}, 'indices': 3, 'material': 0}]}],
    'materials': [{'name': 'pelle', 'doubleSided': True, 'normalTexture': {'index': 2}, 'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicRoughnessTexture': {'index': 1}, 'metallicFactor': 0}}], 'textures': [{'source': i, 'sampler': 0} for i in range(3)], 'samplers': [{'magFilter': 9729, 'minFilter': 9987}],
    'images': [{'uri': f'divano_{f}.jpg'} for f in ('baseColor', 'metallicRoughness', 'normal')], 'buffers': [{'uri': 'divano.bin', 'byteLength': len(buf)}],
    'bufferViews': [{'buffer': 0, 'byteOffset': 0, 'byteLength': a}, {'buffer': 0, 'byteOffset': a, 'byteLength': a}, {'buffer': 0, 'byteOffset': 2 * a, 'byteLength': b}, {'buffer': 0, 'byteOffset': 2 * a + b, 'byteLength': F.size * 2}],
    'accessors': [{'bufferView': 0, 'componentType': 5126, 'count': len(P), 'type': 'VEC3', 'min': P.min(0).tolist(), 'max': P.max(0).tolist()}, {'bufferView': 1, 'componentType': 5126, 'count': len(P), 'type': 'VEC3'}, {'bufferView': 2, 'componentType': 5126, 'count': len(P), 'type': 'VEC2'}, {'bufferView': 3, 'componentType': 5123, 'count': int(F.size), 'type': 'SCALAR'}]}))
(OUT / 'FONTE.txt').write_text('"Leather Sofa" di alexguerreros, https://sketchfab.com/3d-models/leather-sofa-812492013524436788d827e100f935f8 (CC BY 4.0).\nPortato a due posti e tinto di marrone con tools/divano.py (giro 206).\n')
