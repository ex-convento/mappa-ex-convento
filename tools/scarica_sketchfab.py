"""Scarica un modello da Sketchfab (glTF) in prova/modelli/<nome>/, con le texture ridotte per il telefono.

  python3 tools/scarica_sketchfab.py <uid> <nome> [lato_massimo_texture=1024]

Serve il token dell'account di Francesco: nell'ambiente cloud lo aggiunge il proxy alle richieste ad api.sketchfab.com.
Solo modelli CC0, CC-BY o CC-BY-SA (niente NonCommercial, NoDerivs): lo script si ferma se la licenza è un'altra.
CC-BY-SA accettata da Francesco (giro 49): il modello modificato resta sotto la stessa licenza, da scrivere in FONTI.md.
Autore e licenza finiscono in prova/modelli/<nome>/FONTE.txt; vanno riportati anche in prova/texture/FONTI.md.
"""
import io
import json
import os
import sys
import urllib.request
import zipfile

from PIL import Image

uid, nome = sys.argv[1], sys.argv[2]
LATO = int(sys.argv[3]) if len(sys.argv) > 3 else 1024
api = lambda p: json.load(urllib.request.urlopen(f'https://api.sketchfab.com/v3/{p}'))
info = api(f'models/{uid}')
lic = (info.get('license') or {}).get('label', '')
if not (lic.startswith('CC0') or lic in ('CC Attribution', 'CC Attribution-ShareAlike')):
    sys.exit(f'licenza non adatta: {lic}')
url = api(f'models/{uid}/download')['gltf']['url']
z = zipfile.ZipFile(io.BytesIO(urllib.request.urlopen(url).read()))
dest = os.path.join('prova', 'modelli', nome)
os.makedirs(dest, exist_ok=True)
z.extractall(dest)
# texture: lato massimo LATO, in jpg (png solo se hanno trasparenza)
g = json.load(open(os.path.join(dest, 'scene.gltf')))
for im in g.get('images', []):
    p = os.path.join(dest, im['uri'])
    t = Image.open(p)
    t.thumbnail((LATO, LATO), Image.LANCZOS)
    alfa = t.mode in ('RGBA', 'LA') and t.getchannel('A').getextrema()[0] < 250
    nuovo = os.path.splitext(im['uri'])[0] + ('.png' if alfa else '.jpg')
    (t if alfa else t.convert('RGB')).save(os.path.join(dest, nuovo), **({} if alfa else {'quality': 85}))
    if nuovo != im['uri']:
        os.remove(p)
        im['uri'] = nuovo
        im.pop('mimeType', None)
json.dump(g, open(os.path.join(dest, 'scene.gltf'), 'w'))
open(os.path.join(dest, 'FONTE.txt'), 'w').write(
    f"{info['name']}\nautore: {info['user']['displayName']} ({info['user']['profileUrl']})\nlicenza: {lic}\n{info['viewerUrl']}\n")
tot = sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(dest) for f in fs)
print(dest, lic, f'{tot / 1e6:.1f} MB')
