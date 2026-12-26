"""Controlla i file in contenuti/ prima di pubblicare.

Uso:  python3 tools/controlla_contenuti.py
Segnala in italiano: errori di scrittura JSON (con riga e colonna), voci mancanti,
zone senza numero, moduli degli scaffali che non hanno 5 ripiani.
"""
import json, glob, sys

ok = True
for path in sorted(glob.glob('contenuti/*.json')):
    try:
        with open(path, encoding='utf-8') as f:
            d = json.load(f)
    except json.JSONDecodeError as e:
        print(f'✗ {path}: errore di scrittura alla riga {e.lineno}, colonna {e.colno}: {e.msg}')
        print('  Di solito è una virgola mancante o in più, o una virgoletta non chiusa.')
        ok = False
        continue
    problemi = []
    for k in ('stanza', 'porte', 'zone', 'elementi'):
        if k not in d:
            problemi.append(f'manca la sezione "{k}"')
    for i, z in enumerate(d.get('zone', [])):
        if not str(z.get('numero', '')).strip():
            problemi.append(f'la zona in posizione {i + 1} non ha "numero"')
        if not z.get('nome'):
            problemi.append(f'la zona {z.get("numero", i + 1)} non ha "nome"')
    for z in d.get('zone', []):
        if z.get('forno') and z['forno'] not in ('ROSSO', 'BLU', 'GRANDE', 'BIANCO'):
            problemi.append(f'zona {z.get("numero")}: "forno" deve essere ROSSO, BLU, GRANDE o BIANCO')
    for modulo, ripiani in d.get('scaffali', {}).items():
        if modulo.startswith('_'):
            continue
        if len(ripiani) != 5:
            problemi.append(f'lo scaffale "{modulo}" ha {len(ripiani)} ripiani invece di 5')
    for porta, v in d.get('porte', {}).items():
        if not v.get('collegaA'):
            print(f'  · {path}: porta {porta} senza "collegaA" (comparirà "da indicare")')
    if problemi:
        ok = False
        print(f'✗ {path}:')
        for p in problemi:
            print('  -', p)
    else:
        print(f'✓ {path}: tutto in ordine')

sys.exit(0 if ok else 1)
