"""Rapport D03 depuis des résultats déjà calculés par C1 ; aucun raccord ni graphe ici."""
import argparse
from copy import deepcopy
import hashlib
import json
import math
import sys
from pathlib import Path


def rangs_moyens(valeurs):
    ordre = sorted(range(len(valeurs)), key=lambda i: -valeurs[i])
    resultat = [0.] * len(valeurs)
    i = 0
    while i < len(ordre):
        j = i + 1
        while j < len(ordre) and valeurs[ordre[j]] == valeurs[ordre[i]]:
            j += 1
        for k in range(i, j):
            resultat[ordre[k]] = (i + 1 + j) / 2
        i = j
    return resultat


def spearman(a, b):
    if len(a) < 2:
        return None
    x, y = rangs_moyens(a), rangs_moyens(b)
    mx, my = sum(x) / len(x), sum(y) / len(y)
    xx = sum((v - mx)**2 for v in x)
    yy = sum((v - my)**2 for v in y)
    if xx == 0 or yy == 0:
        return None
    return max(-1, min(1, sum((u - mx)*(v - my) for u, v in zip(x, y)) / math.sqrt(xx*yy)))


def tete(valeurs):
    positives = sorted((v for v in valeurs if v['paires_perdues'] is not None and v['paires_perdues'] > 0), key=lambda v: -v['paires_perdues'])
    if not positives:
        return set()
    seuil = positives[min(50, len(positives))-1]['paires_perdues']
    return {v['source_uid'] for v in positives if v['paires_perdues'] >= seuil}


def comparer(reference, variante):
    a = {v['source_uid']: v['paires_perdues'] for v in reference['valeurs']}
    b = {v['source_uid']: v['paires_perdues'] for v in variante['valeurs']}
    if (not a or a.keys() != b.keys() or any(v is None for v in [*a.values(), *b.values()])
            or not reference['reference_paires'] or not variante['reference_paires']):
        return {'jaccard': None, 'spearman': None}
    ta, tb = tete(reference['valeurs']), tete(variante['valeurs'])
    ids = sorted(uid for uid in a if a[uid] > 0 or b[uid] > 0)
    return {'jaccard': len(ta & tb) / len(ta | tb) if ta | tb else None,
            'spearman': spearman([a[uid] for uid in ids], [b[uid] for uid in ids])}


def produire(entree):
    """Conserve valeurs/rangs source ; ajoute seulement les comparaisons D03."""
    resultat = deepcopy(entree)
    ref = next(v for v in resultat['variantes'] if v['variante_id'] == resultat['reference_id'])
    for v in resultat['variantes']:
        v['comparaison'] = comparer(ref, v)
    return resultat


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--entree', required=True, type=Path)
    parser.add_argument('--sortie', required=True, type=Path)
    args = parser.parse_args()
    if str(args.sortie) != '-' and args.sortie.exists():
        parser.error('La sortie existe déjà : choisir un nouveau fichier pour préserver les preuves.')
    brut = sys.stdin.buffer.read() if str(args.entree) == '-' else args.entree.read_bytes()
    rapport = produire(json.loads(brut))
    rapport['provenance']['entree_sha256'] = hashlib.sha256(brut).hexdigest()
    texte = json.dumps(rapport, ensure_ascii=False, separators=(',', ':'), allow_nan=False)+'\n'
    if str(args.sortie) == '-':
        sys.stdout.write(texte)
    else:
        args.sortie.write_text(texte)
