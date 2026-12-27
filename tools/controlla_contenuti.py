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
    if path.endswith('catalogo.json'):   # categorie della vista esplosa
        C = d.get('categorie') or {}
        if 'varie' not in C:
            problemi.append('manca la categoria "varie"')
        for s, zone in (d.get('zone') or {}).items():
            for z, c in zone.items():
                if c not in C:
                    problemi.append(f'{s}, zona {z}: la categoria "{c}" non esiste')
        print(('✗ ' if problemi else '✓ ') + path + (':' if problemi else ': tutto in ordine'))
        for p in problemi:
            print('  -', p)
        ok = ok and not problemi
        continue
    if path.endswith('storia.json'):   # pagina «prima e dopo»: struttura sua
        for k in ('titolo', 'invito', 'prima', 'dopo', 'nota', 'ambienti'):
            if not d.get(k):
                problemi.append(f'manca "{k}"')
        STANZE = ('zona-forni', 'patio', 'laboratorio', 'deposito', 'studio', 'giardino')
        for i, a in enumerate(d.get('ambienti', [])):
            if a.get('stanza') not in STANZE:
                problemi.append(f'ambiente {i + 1}: "stanza" deve essere una tra ' + ', '.join(STANZE))
            for k in ('nome', 'prima', 'dopo'):
                if not a.get(k):
                    problemi.append(f'ambiente {i + 1}: manca "{k}"')
        if len({a.get('stanza') for a in d.get('ambienti', [])}) != len(d.get('ambienti', [])):
            problemi.append('una stanza compare due volte')
        print(('✗ ' if problemi else '✓ ') + path + (':' if problemi else ': tutto in ordine'))
        for p in problemi:
            print('  -', p)
        ok = ok and not problemi
        continue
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
