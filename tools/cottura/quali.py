#!/usr/bin/env python3
"""Dice quali stanze della mappa leggera rifare, dai file cambiati (uno per riga in ingresso). Stampa un elenco JSON.
   Motore e attrezzi comuni non contano: cambiano quasi sempre per altro. Se cambiano l'aspetto delle stanze si lancia a mano con «tutte» (vedi CLAUDE.md)."""
import json, re, sys
from pathlib import Path
QUI = Path(__file__).resolve().parents[2]
TUTTE = ['esterno', 'patio', 'zona-forni', 'laboratorio', 'deposito', 'studio', 'giardino', 'chiostro']
INIZI = {'facciata': ['esterno'], 'dintorni': ['esterno'], 'forni': ['zona-forni'], 'carte_luce': ['laboratorio', 'deposito', 'studio', 'zona-forni', 'chiostro'], 'specchio': ['laboratorio', 'deposito', 'studio'], **{s: [s] for s in TUTTE}}
DATI = {'lab.json': ['laboratorio'], 'forni.json': ['zona-forni'], 'patio.json': ['patio']}


def del_modulo(nome):
    for k, v in INIZI.items():
        if nome == k or nome.startswith(k + '_'): return v
    return [s for f in moduli() if re.search(rf"/{re.escape(nome)}\.js", f.read_text()) and f.stem != nome for s in del_modulo(f.stem)]   # specchio.js: le stanze che lo usano


def moduli(): return sorted((QUI / 'prova/stanze').glob('*.js')) + sorted((QUI / 'stanze').glob('*.js'))


def quali(file):
    R = set()
    for f in file:
        p = Path(f)
        if f in DATI: R.update(DATI[f])
        elif f.startswith(('prova/stanze/', 'stanze/')) and p.suffix == '.js': R.update(del_modulo(p.stem))
        elif f.startswith(('prova/texture/', 'prova/modelli/')) and p.suffix != '.md':
            nome = p.parts[2] if f.startswith('prova/modelli/') else re.sub(r'(-(tel|snella))+$', '', p.stem)
            base = re.sub(r'_(diff|nor|rough|ril)$', '', nome); cerca = re.compile(rf"['\"`/]({re.escape(nome)}|{re.escape(base)})['\"`/]" if 'modelli' in f else rf"{re.escape(nome)}|['\"`]{re.escape(base)}['\"`]")
            s = {x for m in moduli() if cerca.search(m.read_text()) for x in del_modulo(m.stem)}
            R.update(s or next((v for k, v in INIZI.items() if nome.startswith(k)), []))
    return [s for s in TUTTE if s in R]


if __name__ == '__main__':
    a = ' '.join(sys.argv[1:]).replace(',', ' ').split()
    if a: print(json.dumps(TUTTE if 'tutte' in a else [s for s in TUTTE if s in a]))
    else: print(json.dumps(quali([r.strip() for r in sys.stdin if r.strip()])))
