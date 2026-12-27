#!/usr/bin/env python3
"""Mappa incorporata (nuova/?embed=1, giro 199): le foto dell'esterno che anche il telefono usa intere, in versione piccola (nome-snella.webp).
In un riquadro di 700 punti la differenza non si vede, e con la rete del telefono pesano la metà dell'attesa. L'elenco è lo stesso di PICCOLE in prova/attrezzi.js.
Da rilanciare quando cambia una di queste foto. Uso: python3 tools/foto_snella.py"""
import re
from pathlib import Path
from PIL import Image
RADICE = Path(__file__).resolve().parent.parent
elenco = re.search(r"PICCOLE=new Set\(SNELLA\?\[(.*?)\]", (RADICE / 'prova/attrezzi.js').read_text(encoding='utf8')).group(1)
tot = [0, 0]
for nome in re.findall(r"'([^']+)'", elenco):
    f = RADICE / 'prova/texture' / nome
    im = Image.open(f)
    k = 3 if im.width > 1300 else 2
    out = f.with_name(f.stem + '-snella.webp')
    im.resize((im.width // k, im.height // k), Image.LANCZOS).save(out, quality=74, method=6)
    tot[0] += f.stat().st_size; tot[1] += out.stat().st_size
    print(nome, im.size, '->', out.stat().st_size // 1000, 'KB')
print('in tutto', tot[0] // 1000, '->', tot[1] // 1000, 'KB')
