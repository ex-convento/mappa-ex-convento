"""Prepara Totore per il gioco della gatta (gatta/, giro 102): il gatto somalo animato di DreamNoms (Sketchfab, CC-BY 4.0)
ridipinto come Totore e alleggerito per il telefono.

  python3 tools/prepara_totore.py [file.glb] [--disegnato]

Il pelo è la mappa di Francesco (gatta/modelli/pelo_totore.jpg, 512 px, stessa disposizione della texture del modello; giro 103).
Con --disegnato si usa invece il pelo calcolato sul corpo (giro 102, descritto sotto).
Proporzioni (giro 103, Francesco): la coda è assottigliata nella geometria (era troppo paffuta) e il collo accorciato nello scheletro:
la testa sta più vicina alle spalle, a riposo e in tutte le animazioni.

Senza file scarica il modello con l'API di Sketchfab (nel cloud il proxy aggiunge il token) e controlla la licenza.
Dal giro 187 il modello del gioco lo fa tools/totore/costruisci.py: da qui vengono solo lo scheletro e le animazioni, e questo script
scrive orig.glb nella cartella corrente (prima scriveva gatta/modelli/totore.glb e FONTE.txt).

- Tolti: la lastra sotto le zampe, il vetro trasparente degli occhi, i baffi trasparenti (ogni trasparente è un programma in più)
  e le vernici lucide degli occhi (KHR_materials_clearcoat); il pelo non è più "luminoso" (il modello usava la texture anche come luce propria).
- Pelo ridipinto a 512 px come Totore (dalle foto di Francesco, solo riferimento, non nel progetto): tigrata "torbie", bruno-grigio
  con strisce scure, chiazze rame, mento bianco. Il disegno non si dipinge sulla texture piatta ma sul corpo: per ogni pixel della texture
  si trova il punto del gatto (posa di riposo) e lì si decide il colore. Coordinate del modello: y in alto, testa verso -z, coda verso +z.
  Strisce trasversali sul corpo (tigrato "mackerel"), riga scura sulla schiena, anelli su zampe e coda, punta della coda scura,
  righe sulla fronte. Restano quelli del disegno originale: bianchi (mento, muso, petto), cuscinetti delle zampe, ombreggiature.
- Occhi verde chiaro come i suoi.
"""
import io
import json
import os
import struct
import sys
import urllib.request

import numpy as np
from PIL import Image

UID = 'e185c3fd92b64c32b4515a32b29252fc'
FONTE = ('"Somali Cat Animated ver 1.2" di DreamNoms, https://sketchfab.com/3d-models/'
         'somali-cat-animated-ver-12-e185c3fd92b64c32b4515a32b29252fc. Licenza CC-BY 4.0 '
         '(http://creativecommons.org/licenses/by/4.0/). Modificato: pelo ridipinto come Totore, texture 512 px, '
         'tolti lastra, vetro degli occhi, baffi e vernici lucide.\n')
LATO = 512
OUT = os.path.join('gatta', 'modelli')


def scarica():
    api = lambda p: json.load(urllib.request.urlopen(f'https://api.sketchfab.com/v3/{p}'))
    lic = (api(f'models/{UID}').get('license') or {}).get('label', '')
    if lic != 'CC Attribution':
        sys.exit(f'licenza cambiata: {lic}')
    d = api(f'models/{UID}/download')
    return urllib.request.urlopen(d.get('glb', d['gltf'])['url']).read()


ARG = [a for a in sys.argv[1:] if not a.startswith('--')]
DISEGNATO = '--disegnato' in sys.argv
raw = open(ARG[0], 'rb').read() if ARG else scarica()
n = struct.unpack('<I', raw[12:16])[0]
J = json.loads(raw[20:20 + n])
BIN = raw[20 + n + 8:]
TIPI = {5126: np.float32, 5123: np.uint16, 5125: np.uint32, 5121: np.uint8}
COMP = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}


def acc(i):
    a = J['accessors'][i]
    v = J['bufferViews'][a['bufferView']]
    o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    t, k = np.dtype(TIPI[a['componentType']]), COMP[a['type']]
    passo = v.get('byteStride', t.itemsize * k)
    righe = np.frombuffer(BIN, np.uint8, (a['count'] - 1) * passo + t.itemsize * k, o)
    return np.lib.stride_tricks.as_strided(righe, (a['count'], t.itemsize * k), (passo, 1)).copy().view(t).reshape(a['count'], k)


def vista(i):
    v = J['bufferViews'][i]
    o = v.get('byteOffset', 0)
    return BIN[o:o + v['byteLength']]


# ---------- materiali e pezzi ----------
nomi = {m.get('name'): i for i, m in enumerate(J['materials'])}
PELO, VETRO, BAFFI, OCCHI, PUPILLE = (nomi[k] for k in ('SomaliTexture', 'Glass', 'Whiskers', 'material', 'Pupils.001'))
via = set()
for i, m in enumerate(J['meshes']):
    mats = {p.get('material') for p in m['primitives']}
    pelle = all('JOINTS_0' in p['attributes'] for p in m['primitives'])
    if mats & {VETRO, BAFFI} or not pelle:   # vetro, baffi, lastra (l'unico pezzo senza ossa)
        via.add(i)
for nd in J['nodes']:
    if nd.get('mesh') in via:
        nd.pop('mesh')
        nd.pop('skin', None)
m = J['materials']
m[PELO] = {'name': 'Pelo', 'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicFactor': 0, 'roughnessFactor': .85}}
# occhi verde spento e poco lucidi (giro 104, Francesco: "verde troppo brillante, sembra posseduta")
m[OCCHI] = {'name': 'Occhi', 'pbrMetallicRoughness': {'baseColorFactor': [.09, .12, .045, 1], 'metallicFactor': 0, 'roughnessFactor': .55}}
m[PUPILLE] = {'name': 'Pupille', 'pbrMetallicRoughness': {'baseColorFactor': [.02, .02, .02, 1], 'metallicFactor': 0, 'roughnessFactor': .5}}
J.pop('extensionsUsed', None)
J.pop('extensionsRequired', None)

dati_mod = {}
# ---------- collo più corto: la posizione dell'osso della testa (rispetto al collo) scalata, a riposo e in ogni animazione ----------
COLLO = .62
TESTA = next(i for i, nd in enumerate(J['nodes']) if nd.get('name', '').startswith('Head'))
nd = J['nodes'][TESTA]
nd['translation'] = [v * COLLO for v in nd.get('translation', [0, 0, 0])]
for an in J['animations']:
    for ch in an['channels']:
        if ch['target']['node'] == TESTA and ch['target']['path'] == 'translation':
            o = an['samplers'][ch['sampler']]['output']
            dati_mod[o] = acc(o).astype(np.float32) * COLLO

# ---------- coda più corta (giro 104): ossa della coda più vicine alla radice, a riposo, nelle animazioni e nella posa di legame ----------
LUNGA = .72
nodo = {nd.get('name'): i for i, nd in enumerate(J['nodes'])}
RADICE = nodo['TailBase_11']
SEGUENTI = [nodo[k] for k in ('TailBaseMiddle_10', 'TailTipMiddle_9', 'TailTip_8')]
for i in SEGUENTI:
    J['nodes'][i]['translation'] = [v * LUNGA for v in J['nodes'][i].get('translation', [0, 0, 0])]
for an in J['animations']:
    for ch in an['channels']:
        if ch['target']['node'] in SEGUENTI and ch['target']['path'] == 'translation':
            o = an['samplers'][ch['sampler']]['output']
            dati_mod[o] = acc(o).astype(np.float32) * LUNGA
sk = J['skins'][0]
ibm = acc(sk['inverseBindMatrices']).astype(np.float32).reshape(-1, 4, 4).copy()   # colonne (glTF): la traslazione sta in [3, :3]
legame = {j: np.linalg.inv(ibm[k].T) for k, j in enumerate(sk['joints'])}           # ossa nella posa di legame, coordinate del modello
r0 = legame[RADICE][:3, 3].copy()
for k, j in enumerate(sk['joints']):
    if j in SEGUENTI:
        B = legame[j].copy()
        B[:3, 3] = r0 + (B[:3, 3] - r0) * LUNGA
        ibm[k] = np.linalg.inv(B).T
dati_mod[sk['inverseBindMatrices']] = ibm.reshape(-1, 16)

# ---------- coda più sottile ----------
CODA = .62
for mi, mesh in enumerate(J['meshes']):
    if mi in via:
        continue
    for p in mesh['primitives']:
        ia = p['attributes']['POSITION']
        P = acc(ia).astype(np.float32).copy()
        if P[:, 2].min() <= 1.0 or ia in dati_mod:
            continue
        # asse della coda: centro di x e y a ogni quota z, poi i vertici gli si avvicinano (meno alla radice, per non fare gradini)
        zs = np.round(P[:, 2], 1)
        for zz in np.unique(zs):
            k = zs == zz
            cx, cy = P[k, 0].mean(), P[k, 1].mean()
            f = 1 - (1 - CODA) * np.clip((zz - 1.3) / .7, 0, 1)
            P[k, 0] = cx + (P[k, 0] - cx) * f
            P[k, 1] = cy + (P[k, 1] - cy) * f
        P[:, 2] = np.where(P[:, 2] > r0[2], r0[2] + (P[:, 2] - r0[2]) * LUNGA, P[:, 2])   # più corta
        dati_mod[ia] = P
        a = J['accessors'][ia]
        a['min'], a['max'] = P.min(0).tolist(), P.max(0).tolist()

# ---------- pelo: mappa dei punti del corpo per ogni pixel della texture ----------
orig = np.asarray(Image.open(io.BytesIO(vista(J['images'][0]['bufferView']))).convert('RGB').resize((LATO, LATO), Image.LANCZOS)) / 255.0
pos = np.zeros((LATO, LATO, 3))
dentro = np.zeros((LATO, LATO), bool)
pezzo = np.zeros((LATO, LATO), np.int8)   # 1 corpo e testa, 2 coda
for mi, mesh in enumerate(J['meshes']):
    if mi in via:
        continue
    for p in mesh['primitives']:
        if p.get('material') != PELO:
            continue
        P = acc(p['attributes']['POSITION']).astype(float)
        UV = acc(p['attributes']['TEXCOORD_0']).astype(float) * LATO - .5
        I = acc(p['indices']).reshape(-1, 3)
        coda = P[:, 2].min() > 1.0
        for a, b, c in I:
            ua, ub, uc = UV[a], UV[b], UV[c]
            x0, y0 = np.floor(np.minimum(np.minimum(ua, ub), uc)).astype(int)
            x1, y1 = np.ceil(np.maximum(np.maximum(ua, ub), uc)).astype(int)
            x0, y0, x1, y1 = max(x0, 0), max(y0, 0), min(x1, LATO - 1), min(y1, LATO - 1)
            if x1 < x0 or y1 < y0:
                continue
            X, Y = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1))
            d = (ub[1] - uc[1]) * (ua[0] - uc[0]) + (uc[0] - ub[0]) * (ua[1] - uc[1])
            if abs(d) < 1e-9:
                continue
            l1 = ((ub[1] - uc[1]) * (X - uc[0]) + (uc[0] - ub[0]) * (Y - uc[1])) / d
            l2 = ((uc[1] - ua[1]) * (X - uc[0]) + (ua[0] - uc[0]) * (Y - uc[1])) / d
            l3 = 1 - l1 - l2
            k = (l1 > -.02) & (l2 > -.02) & (l3 > -.02)
            if not k.any():
                continue
            q = l1[k, None] * P[a] + l2[k, None] * P[b] + l3[k, None] * P[c]
            pos[Y[k], X[k]] = q
            dentro[Y[k], X[k]] = True
            pezzo[Y[k], X[k]] = 2 if coda else 1


# rumore a valori in 3D (griglia con valori a caso, interpolata), qualche ottava
def rumore(p, scala, seme):
    g = np.random.default_rng(seme).random((64, 64, 64))
    q = p * scala + 32
    i = np.floor(q).astype(int)
    f = q - i
    f = f * f * (3 - 2 * f)
    out = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                w = (f[..., 0] if dx else 1 - f[..., 0]) * (f[..., 1] if dy else 1 - f[..., 1]) * (f[..., 2] if dz else 1 - f[..., 2])
                out = out + w * g[(i[..., 0] + dx) % 64, (i[..., 1] + dy) % 64, (i[..., 2] + dz) % 64]
    return out


def frattale(p, scala, seme):
    return (rumore(p, scala, seme) * .55 + rumore(p, scala * 2.1, seme + 1) * .3 + rumore(p, scala * 4.3, seme + 2) * .15)


x, y, z = pos[..., 0], pos[..., 1], pos[..., 2]
col = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
BASE, CHIARO, SCURO, RAME = col('#907e67'), col('#c2b39a'), col('#2e251e'), col('#b4733c')
n1 = frattale(pos, .9, 1)
n2 = frattale(pos, 3.5, 7)
# base con il pelo "ticchettato": un po' più chiara sotto (pancia, gola)
sotto = np.clip((-.2 - y) / 1.2, 0, 1) * (np.abs(x) < .45)
c = BASE[None, None] * (.85 + .3 * n2[..., None])
c = c * (1 - sotto[..., None] * .5) + CHIARO * sotto[..., None] * .5
# strisce
testa = (z < -1.2) & (y > .55)
zampe = y < -.55
s = np.zeros_like(x)
corpo = ~testa & ~zampe & (pezzo == 1)
fase = z * 10 + (n1 - .5) * 5 + np.abs(x) * 1.5
s = np.where(corpo, np.clip((np.sin(fase) - .15) * 2.2, 0, 1) * np.clip((y + .8) / .9, 0, 1), s)
s = np.where(corpo & (np.abs(x) < .16) & (y > .35), np.maximum(s, .85), s)                    # riga sulla schiena
s = np.where(zampe & (pezzo == 1), np.clip((np.sin(y * 11 + n1 * 3) - .3) * 2.5, 0, 1) * .85, s)  # anelli sulle zampe
s = np.where(pezzo == 2, np.clip((np.sin(z * 6 + n1 * 2) - .1) * 2.2, 0, 1), s)                 # anelli sulla coda
s = np.where((pezzo == 2) & (z > 4.7), 1, s)                                                   # punta scura
s = np.where(testa & (y > 1.0), np.clip((np.sin(x * 30) - .45) * 3, 0, 1) * np.clip((y - 1.0) / .4, 0, 1), s)  # righe sulla fronte
s = s * (.6 + .35 * n2)
c = c * (1 - s[..., None]) + SCURO * s[..., None]
# chiazze rame: grandi macchie sul corpo, sul petto e sulla fronte (muso compreso)
r = np.clip((n1 - .6) * 5, 0, 1) * .55
r = np.maximum(r, testa * np.clip((n2 - .45) * 3, 0, 1) * .45)
r = np.maximum(r, ((z < -1.4) & (y < .6) & (y > -.5)) * .35 * n2)
c = c * (1 - r[..., None]) + RAME * (c.mean(-1, keepdims=True) / BASE.mean() * .9 + .1) * r[..., None]
# dal disegno originale: bianchi, cuscinetti, ombreggiature
lum = orig.mean(-1)
sat = orig.max(-1) - orig.min(-1)
bianco = np.clip((lum - .62) * 5, 0, 1) * np.clip((.35 - sat) * 5, 0, 1)
cuscinetto = (lum < .14) & (sat < .2)
ombra = np.clip((lum / .45) ** .35, .55, 1.12)
c = c * ombra[..., None]
c = c * (1 - bianco[..., None]) + np.array([.92, .9, .86]) * bianco[..., None]
c[cuscinetto] = orig[cuscinetto] * .8 + .03
if not DISEGNATO:
    c = np.asarray(Image.open(os.path.join(OUT, 'pelo_totore.jpg')).convert('RGB').resize((LATO, LATO), Image.LANCZOS)) / 255.0
c = np.where(dentro[..., None], c, 0)
# bordi delle isole allargati di qualche pixel, perché i filtri della scheda grafica non prendano il nero intorno
f = dentro.copy()
for _ in range(6):
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        sh = np.roll(np.roll(f, dy, 0), dx, 1)
        cs = np.roll(np.roll(c, dy, 0), dx, 1)
        nuovo = sh & ~f
        c[nuovo] = cs[nuovo]
        f = f | nuovo
img = Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8))
buf = io.BytesIO()
img.save(buf, 'JPEG', quality=88)
os.makedirs(OUT, exist_ok=True)
img.save(os.path.join('/tmp', 'totore_pelo.png')) if os.environ.get('ANTEPRIMA') else None

# ---------- nuovo file: solo ciò che serve (pezzi rimasti, ossa, animazioni, texture nuova) ----------
usati = set()
for i, mesh in enumerate(J['meshes']):
    if i in via:
        continue
    for p in mesh['primitives']:
        usati.update(p['attributes'].values())
        if 'indices' in p:
            usati.add(p['indices'])
for sk in J.get('skins', []):
    if 'inverseBindMatrices' in sk:
        usati.add(sk['inverseBindMatrices'])
dati = bytearray()
viste, accessori, mappa_acc = [], [], {}


def aggiungi(b, **kw):
    while len(dati) % 4:
        dati.append(0)
    viste.append({'buffer': 0, 'byteOffset': len(dati), 'byteLength': len(b), **kw})
    dati.extend(b)
    return len(viste) - 1


for i in sorted(usati):
    a = dict(J['accessors'][i])
    v = J['bufferViews'][a['bufferView']]
    ext = {k: v[k] for k in ('target',) if k in v}
    a['bufferView'] = aggiungi((dati_mod[i] if i in dati_mod else acc(i)).tobytes(), **ext)   # solo i dati di questo accessore, senza passo
    a.pop('byteOffset', None)
    mappa_acc[i] = len(accessori)
    accessori.append(a)
img_vista = aggiungi(buf.getvalue())
meshes, mappa_mesh = [], {}
for i, mesh in enumerate(J['meshes']):
    if i in via:
        continue
    for p in mesh['primitives']:
        p['attributes'] = {k: mappa_acc[v] for k, v in p['attributes'].items()}
        if 'indices' in p:
            p['indices'] = mappa_acc[p['indices']]
    mappa_mesh[i] = len(meshes)
    meshes.append(mesh)
for nd in J['nodes']:
    if 'mesh' in nd:
        nd['mesh'] = mappa_mesh[nd['mesh']]
for sk in J.get('skins', []):
    if 'inverseBindMatrices' in sk:
        sk['inverseBindMatrices'] = mappa_acc[sk['inverseBindMatrices']]
# animazioni più leggere (giro 106): via i fotogrammi chiave che si ricavano da quelli vicini (interpolazione lineare, scarto
# sotto 0,0005), un solo valore per i canali fermi, tempi uguali condivisi, tutto in un blocco solo (meno voci nell'indice del file)
def semplifica(t, v, toll=5e-4):
    if len(t) < 3 or np.all(np.abs(v - v[0]) < toll):
        return (t[:1], v[:1]) if np.all(np.abs(v - v[0]) < toll) else (t, v)
    tieni = [0]
    for i in range(1, len(t) - 1):
        # il tratto dall'ultimo tenuto al prossimo deve ridare tutti quelli saltati, non solo il corrente (giro 107: l'errore si sommava)
        a = tieni[-1]
        f = ((t[a + 1:i + 1] - t[a]) / (t[i + 1] - t[a]))[:, None]
        if np.max(np.abs(v[a] + (v[i + 1] - v[a]) * f - v[a + 1:i + 1])) > toll:
            tieni.append(i)
    tieni.append(len(t) - 1)
    return t[tieni], v[tieni]


blocco, tempi, chiavi = bytearray(), {}, [0, 0]
def nuovo_acc(arr, tipo, minmax=False):
    while len(blocco) % 4:
        blocco.append(0)
    a = {'bufferView': None, 'byteOffset': len(blocco), 'componentType': 5126, 'count': len(arr), 'type': tipo}
    if minmax:
        a.update(min=[float(arr.min())], max=[float(arr.max())])
    blocco.extend(arr.astype(np.float32).tobytes())
    accessori.append(a)
    return len(accessori) - 1


for an in J.get('animations', []):
    for sm in an['samplers']:
        t = acc(sm['input']).astype(np.float32).ravel()
        v = (dati_mod[sm['output']] if sm['output'] in dati_mod else acc(sm['output'])).astype(np.float32)
        v = v.reshape(len(t), -1)
        chiavi[0] += len(t)
        t, v = semplifica(t, v)
        chiavi[1] += len(t)
        k = t.tobytes()
        if k not in tempi:
            tempi[k] = nuovo_acc(t, 'SCALAR', True)
        sm['input'] = tempi[k]
        sm['output'] = nuovo_acc(v, {1: 'SCALAR', 3: 'VEC3', 4: 'VEC4'}[v.shape[1]])
vista_anim = aggiungi(bytes(blocco))
for a in accessori:
    if a['bufferView'] is None:
        a['bufferView'] = vista_anim
print('fotogrammi chiave', chiavi[0], '→', chiavi[1], '· tempi diversi', len(tempi))
J.update(accessors=accessori, bufferViews=viste, meshes=meshes, buffers=[{'byteLength': len(dati)}],
         images=[{'bufferView': img_vista, 'mimeType': 'image/jpeg', 'name': 'pelo_totore'}])
J['textures'] = [{'source': 0, **({'sampler': J['textures'][0]['sampler']} if 'sampler' in J['textures'][0] else {})}]
J['materials'] = [mt for mt in J['materials']]   # gli indici dei materiali restano quelli di prima
js = json.dumps(J, separators=(',', ':')).encode()
js += b' ' * (-len(js) % 4)
while len(dati) % 4:
    dati.append(0)
out = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(dati)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(dati), 0x004E4942) + bytes(dati)
open('orig.glb', 'wb').write(out)
print('orig.glb', len(out) // 1024, 'KB ·', len(meshes), 'pezzi ·', [a['name'] for a in J['animations']])
