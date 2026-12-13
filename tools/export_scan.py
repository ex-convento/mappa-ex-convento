"""Converte uno scan Polycam in modalità PLANIMETRIA (.glb) nel JSON usato dalla mappa.

Uso:  python3 tools/export_scan.py raw/<stanza>-planimetria.glb <stanza>.json
Richiede: pip install trimesh
Ogni pezzo ha: id (nome nello scan), k (tipo), p (vertici), i (triangoli), sz (ingombro in metri).
Tipi: wall, floor, window, door, opening, table, shelf, chair, appliance (forni, frigoriferi…), object.
Soffitti e giunti tra i muri sono esclusi.
"""
import trimesh, json, sys

def tipo(name):
    n = name.lower()
    for pref, k in (('wall', 'wall'), ('floor', 'floor'), ('window', 'window'), ('door', 'door'), ('opening', 'opening')):
        if n.startswith(pref):
            return k
    if 'shelf' in n or 'storage' in n: return 'shelf'
    if 'chair' in n or 'stool' in n or 'sofa' in n: return 'chair'
    if 'table' in n: return 'table'
    if any(a in n for a in ('refrigerator', 'oven', 'stove', 'washer', 'dishwasher')): return 'appliance'
    return 'object'

s = trimesh.load(sys.argv[1]); out = []
for name in s.graph.nodes_geometry:
    if name.startswith('Joint') or name.startswith('Ceiling'): continue
    T, g = s.graph[name]; m = s.geometry[g].copy(); m.apply_transform(T)
    b = m.bounds
    out.append({'id': name, 'k': tipo(name), 'p': [round(float(x), 3) for x in m.vertices.flatten()], 'i': [int(x) for x in m.faces.flatten()],
                'sz': [round(float(x), 2) for x in (b[1] - b[0])]})
json.dump({'parts': out}, open(sys.argv[2], 'w'), separators=(',', ':'))
print(f'{sys.argv[2]}: {len(out)} pezzi')
