#!/usr/bin/env python3
"""Prova realistica: per ogni foto ritoccata prova/texture/*.webp crea la versione per il telefono (nome-tel.webp) a metà risoluzione.
Il motore (prova/motore.js) la usa al posto dell'originale sui telefoni. Da rilanciare ogni volta che cambia una foto.
Uso: python3 tools/foto_telefono.py"""
from pathlib import Path
from PIL import Image
for f in sorted(Path(__file__).resolve().parent.parent.joinpath('prova/texture').glob('*.webp')):
    if f.stem.endswith(('-tel', '-snella')):
        continue
    im = Image.open(f)
    out = f.with_name(f.stem + '-tel.webp')
    im.resize((max(1, im.width // 2), max(1, im.height // 2)), Image.LANCZOS).save(out, quality=82, method=6)
    print(f.name, im.size, '->', out.name, out.stat().st_size // 1000, 'KB')
