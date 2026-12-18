"""Scarica un modello 3D CC0 di Poly Haven (glTF, texture 1k) in prova/modelli/<nome>/.

  python3 tools/scarica_modello.py weed_plant_02 [1k]

Elenco dei modelli: https://polyhaven.com/models. Annota ogni modello nuovo in prova/texture/FONTI.md.
"""
import json
import os
import sys
import urllib.request

UA = {'User-Agent': 'mappa-ex-convento/1.0'}   # Poly Haven rifiuta le richieste senza User-Agent


def prendi(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA)).read()


nome = sys.argv[1]
ris = sys.argv[2] if len(sys.argv) > 2 else '1k'
info = json.loads(prendi(f'https://api.polyhaven.com/files/{nome}'))
g = info['gltf'][ris]['gltf']
dest = os.path.join('prova', 'modelli', nome)
os.makedirs(dest, exist_ok=True)
open(os.path.join(dest, nome + '.gltf'), 'wb').write(prendi(g['url']))
for rel, f in g['include'].items():
    p = os.path.join(dest, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'wb').write(prendi(f['url']))
tot = sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(dest) for f in fs)
print(dest, f'{tot / 1e6:.1f} MB')
